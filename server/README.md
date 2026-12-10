# Signaling server

`server.js` does three small jobs:

1. **PeerJS signaling** over HTTP + WebSocket: browsers exchange SDP offers/answers and
   ICE candidates through it. It never sees audio or video. Discovery (listing who is
   online) is disabled.
2. **TURN credentials** at `GET <SIGNALING_PATH>/turn?peer=<peer id>`: short-lived coturn
   REST-API credentials, `username = <expiry>:<random id>`,
   `credential = base64(HMAC-SHA1(TURN_SECRET, username))`, valid `TURN_TTL` seconds (24 h by
   default). Only for a peer id **currently connected** to this signaling server: a client opens
   its peer first, then asks (403 otherwise). The id in `username` is random, never the pairing
   code, since coturn logs it. Other origins get a 403; limits: 30 requests per IP and 10 per
   peer id per 10 minutes. The list is ordered cheapest first: STUN, TURN over UDP then TCP on
   `TURN_PORT`, then TURNS (TLS) on `TURNS_HOST:TURNS_PORT` if set.
3. **ICE outcome counters**: clients `POST <SIGNALING_PATH>/ice-report` once per connection
   (`{"outcome": "direct" | "relay" | "failed"}`, and `{"outcome": "relay-loss", "loss": 0-1}` when
   a relayed session ends). Counters only, nothing per user. `GET <SIGNALING_PATH>/metrics`
   serves them in Prometheus text format, to direct connections from this machine only (404
   through the proxy).

## Settings

Read from the repository's `.env` (real environment variables win):

| Key | Default | Meaning |
|-----|---------|---------|
| `APP_DOMAIN` | `localhost` | Public hostname; default for `TURN_HOST` and `ALLOWED_ORIGINS` |
| `PORT` / `HOST` | `9000` / `127.0.0.1` | Listen address. Keep it on localhost, behind the reverse proxy |
| `SIGNALING_PATH` | `/` | Mount path, must match the proxy (`/peerjs` in the samples) |
| `TURN_SECRET` | none | coturn `static-auth-secret`. **Required**: the server refuses to start without it |
| `TURN_HOST` / `TURN_PORT` | `APP_DOMAIN` / `3478` | Advertised STUN/TURN address |
| `TURN_TTL` | `86400` | Credential lifetime, in seconds |
| `TURNS_HOST` / `TURNS_PORT` | empty / `443` | TURN over TLS, listed last. Empty = not offered. coturn can't share :443 with the web server on one IP: give it its own name/IP |
| `ALLOWED_ORIGINS` | `https://APP_DOMAIN` | Comma-separated origins allowed to request credentials |

## Install

```bash
./install.sh                  # npm dependencies
sudo ./install-coturn.sh      # coturn + writes TURN_SECRET into ../.env
sudo ./install-service.sh     # systemd unit (SERVICE_NAME=webrtc-signaling by default)
```

## Check

```bash
curl -s https://<APP_DOMAIN>/peerjs/          # {"name":"PeerJS Server",...}
curl -s https://<APP_DOMAIN>/peerjs/turn      # 403: credentials need a live peer id (?peer=...)
curl -s http://127.0.0.1:9000/peerjs/metrics  # on the server: webrtc_ice_outcomes_total{outcome="direct"} ...

# real TURN allocation with those credentials (package coturn-utils / coturn)
turnutils_uclient -y -n 1 -c -u '<username>' -w '<credential>' <TURN_HOST>
```
