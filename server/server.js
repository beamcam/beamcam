#!/usr/bin/env node

/**
 * Signaling server: WebRTC peer-to-peer connections (official `peer` package),
 * plus a TURN credential endpoint so the coturn secret never reaches clients,
 * plus anonymous ICE outcome counters for supervision.
 *
 * Settings come from the environment, or from the repository's .env file
 * (real environment variables win).
 */

const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { ExpressPeerServer } = require('peer');

// Minimal .env reader (KEY=VALUE lines): no dependency, never overrides the
// real environment
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (!m || m[1] in process.env) continue;
    let val = m[2].replace(/\s+#.*$/, '').trim();
    if (/^(["']).*\1$/.test(val)) val = val.slice(1, -1);
    process.env[m[1]] = val;
  }
}
loadEnv(path.join(__dirname, '..', '.env'));
loadEnv(path.join(__dirname, '.env'));

const env = (key, fallback) => process.env[key] || fallback;

const APP_DOMAIN = env('APP_DOMAIN', 'localhost');
const PORT = env('PORT', 9000);
const HOST = env('HOST', '127.0.0.1');
const PATH = env('PATH_PREFIX', env('SIGNALING_PATH', '/'));

// coturn `use-auth-secret` / `static-auth-secret` (TURN REST API credentials)
const TURN_SECRET_FILE = env('TURN_SECRET_FILE', path.join(__dirname, '.turn-secret'));
const TURN_SECRET = (process.env.TURN_SECRET ||
  (fs.existsSync(TURN_SECRET_FILE) ? fs.readFileSync(TURN_SECRET_FILE, 'utf8') : '')).trim();
if (!TURN_SECRET) {
  console.error('TURN_SECRET is not set (in .env, the environment, or TURN_SECRET_FILE). Refusing to start.');
  process.exit(1);
}
const TURN_HOST = env('TURN_HOST', APP_DOMAIN);
const TURN_PORT = env('TURN_PORT', 3478);
const TURN_TTL = parseInt(env('TURN_TTL', '86400'), 10); // covers a night-long session
// TURN over TLS, last resort for networks that only let HTTPS out. coturn
// can't share :443 with the web server on one IP: give it its own name/IP.
const TURNS_HOST = env('TURNS_HOST', '');
const TURNS_PORT = env('TURNS_PORT', 443);
const ALLOWED_ORIGINS = env('ALLOWED_ORIGINS', `https://${APP_DOMAIN}`).split(',').map((o) => o.trim());

const app = express();
app.set('trust proxy', true);
const server = http.createServer(app);

// Peers currently connected to this signaling server. TURN credentials only
// go to a client holding a live session: it has to open its peer first, then
// ask with its id.
const livePeers = new Set();

// Naive rate limits, per IP and per peer id, reset every 10 minutes
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();
setInterval(() => hits.clear(), RATE_WINDOW_MS).unref();
function overLimit(key, max) {
  const count = (hits.get(key) || 0) + 1;
  hits.set(key, count);
  return count > max;
}

// Browsers send Origin on cross-site requests: refuse other sites leeching
// our relay. (Non-browser clients can lie; the session check, the rate
// limits and short-lived credentials are what bound the damage.)
function foreignOrigin(req) {
  const origin = req.get('origin');
  return origin && !ALLOWED_ORIGINS.includes(origin);
}

app.get(path.posix.join(PATH, 'turn'), (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (foreignOrigin(req)) return res.status(403).json({ error: 'origin not allowed' });

  const peerId = String(req.query.peer || '');
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(peerId) || !livePeers.has(peerId)) {
    return res.status(403).json({ error: 'open a signaling session first' });
  }
  if (overLimit(`turn:${req.ip}`, 30) || overLimit(`turn-peer:${peerId}`, 10)) {
    return res.status(429).json({ error: 'too many requests' });
  }

  // TURN REST API: username = <expiry>:<opaque id>, credential = base64(HMAC-SHA1(secret, username)).
  // The id is random, not the pairing code: coturn logs it, and the code is a key.
  const username = `${Math.floor(Date.now() / 1000) + TURN_TTL}:${crypto.randomBytes(6).toString('hex')}`;
  const credential = crypto.createHmac('sha1', TURN_SECRET).update(username).digest('base64');

  // Cheapest first: STUN, TURN over UDP (then TCP) on the TURN port, TURNS last
  const iceServers = [
    { urls: `stun:${TURN_HOST}:${TURN_PORT}` },
    {
      urls: [
        `turn:${TURN_HOST}:${TURN_PORT}?transport=udp`,
        `turn:${TURN_HOST}:${TURN_PORT}?transport=tcp`
      ],
      username,
      credential
    }
  ];
  if (TURNS_HOST) {
    iceServers.push({ urls: `turns:${TURNS_HOST}:${TURNS_PORT}?transport=tcp`, username, credential });
  }
  res.json({ ttl: TURN_TTL, iceServers });
});

// ICE outcomes, reported by the clients once per connection: did the media
// go direct, through the relay, or fail? Plus the packet loss seen on relayed
// sessions. Counters only: no IP, no peer id, nothing per user is kept.
const iceOutcomes = { direct: 0, relay: 0, failed: 0 };
const relayLoss = { sum: 0, count: 0 };

app.post(path.posix.join(PATH, 'ice-report'), express.json({ limit: '256b', type: () => true }), (req, res) => {
  if (foreignOrigin(req)) return res.status(403).end();
  if (overLimit(`report:${req.ip}`, 120)) return res.status(429).end();
  const { outcome, loss } = req.body || {};
  if (Object.prototype.hasOwnProperty.call(iceOutcomes, outcome)) {
    iceOutcomes[outcome] += 1;
  } else if (outcome === 'relay-loss' && typeof loss === 'number' && loss >= 0 && loss <= 1) {
    relayLoss.sum += loss;
    relayLoss.count += 1;
  } else {
    return res.status(400).end();
  }
  res.status(204).end();
});

// Prometheus text format, for a scraper on this machine only: direct
// connections to the listen address, never through the reverse proxy
app.get(path.posix.join(PATH, 'metrics'), (req, res) => {
  const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  if (!loopback || req.get('x-forwarded-for')) return res.status(404).end();
  const lines = [
    '# HELP webrtc_ice_outcomes_total Connections by ICE outcome, as reported by clients.',
    '# TYPE webrtc_ice_outcomes_total counter',
    ...Object.entries(iceOutcomes).map(([k, v]) => `webrtc_ice_outcomes_total{outcome="${k}"} ${v}`),
    '# HELP webrtc_relay_packet_loss_ratio Packet loss over relayed sessions (0-1), as reported by clients.',
    '# TYPE webrtc_relay_packet_loss_ratio summary',
    `webrtc_relay_packet_loss_ratio_sum ${relayLoss.sum}`,
    `webrtc_relay_packet_loss_ratio_count ${relayLoss.count}`,
    '# HELP webrtc_signaling_peers Peers connected to the signaling server.',
    '# TYPE webrtc_signaling_peers gauge',
    `webrtc_signaling_peers ${livePeers.size}`
  ];
  res.type('text/plain; version=0.0.4').send(lines.join('\n') + '\n');
});

const peerServer = ExpressPeerServer(server, {
  path: PATH,
  allow_discovery: false,  // SECURITY: Disable peer enumeration
  proxied: true,
  debug: process.env.NODE_ENV !== 'production'  // Only debug in dev
});
app.use('/', peerServer);

peerServer.on('connection', (client) => {
  livePeers.add(client.getId());
  console.log(`[${new Date().toISOString()}] Client connected: ${client.getId()}`);
});

peerServer.on('disconnect', (client) => {
  livePeers.delete(client.getId());
  console.log(`[${new Date().toISOString()}] Client disconnected: ${client.getId()}`);
});

server.listen(PORT, HOST, () => {
  console.log(`Signaling server listening on ${HOST}:${PORT}, path ${PATH}, TURN credentials at ${path.posix.join(PATH, 'turn')}, metrics at ${path.posix.join(PATH, 'metrics')} (localhost)`);
});
