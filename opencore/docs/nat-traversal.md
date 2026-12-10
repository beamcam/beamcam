# NAT traversal: same Wi-Fi, mesh, 4G

**Same network** (including Wi-Fi mesh systems, which are one LAN behind several access
points): the host candidates connect directly. Video travels over your local network and
never reaches the internet. Only the initial handshake does.

**Across networks**, each device asks the STUN server for its public address, and the two
punch through their NATs. When that fails (symmetric NAT, carrier-grade NAT, corporate
firewall), TURN relays the packets. They are still **encrypted end to end**: the relay only
forwards DTLS-SRTP ciphertext.

Both peers use `iceTransportPolicy: "all"`. Forcing `"relay"` would push every byte through
your server, and it broke connections that would have worked directly. (On `localhost`,
`?relay` in the URL forces it, to test the relayed path.)

The ICE servers come cheapest first: STUN, TURN over UDP then TCP on 3478, and TURNS (TLS)
last if `TURNS_HOST` is set, for networks that only let HTTPS out. TURN credentials are only
handed to a peer that holds a live signaling session, so each client opens its peer with STUN
alone, then fetches them before it dials or answers.

## When the call is relayed

Once a connection is up, the client reads `getStats()`: the selected candidate pair (from
`transport.selectedCandidatePairId`, or on Firefox the `candidate-pair` that succeeded and is
`selected` or `nominated`). A `relay` candidate on either side means TURN carries the media.
Then:

* the video it sends is capped at `RELAY_MAX_KBPS` (1 Mbps by default) with
  `sender.setParameters()`. Adaptive bitrate stays under it, and the manual 500 kbps-5 Mbps menu
  greys out what's above, even mid-call. A direct path lifts the cap.
* a discreet badge says "Relayed connection · quality adapted".
* screen shares keep `contentHint = "detail"`: under the cap the encoder drops frames, not
  sharpness.

The route is checked again every 10 s, so a call that moves between direct and relayed follows.
Each connection reports its outcome (direct, relay, failed) and, when relayed, the packet loss
it saw, to anonymous counters on the signaling server (`/metrics`, see `server/README.md`).

## Ports

| Port | Protocol | What |
|------|----------|------|
| 443 | TCP | Static files + signaling (WebSocket) through your reverse proxy |
| 3478 | UDP + TCP | STUN / TURN |
| 443 | TCP (TLS) | TURNS, optional, on its own name/IP (`TURNS_HOST`) |
| 49152-65535 | UDP | TURN relay allocations |

If the relay ports are closed, TURN allocations succeed but carry nothing, which is a
confusing failure. Open them.

## LAN-only

Two browsers can't find each other without a rendezvous point: web pages have no
mDNS/Bonjour API. Run the whole stack (proxy, `server.js`, coturn) on a machine inside the
house, point `APP_DOMAIN` at it, and signaling, media and relay never leave your network.
Remove the `denied-peer-ip` lines from `/etc/turnserver.conf` in that case, since they forbid
relaying into private ranges. Camera access still requires HTTPS, so give that machine a
certificate (a local CA, or a real domain resolving to a private IP with a DNS-01 certificate).
