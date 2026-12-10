// Production mode detection (disable logs for privacy)
const DEBUG = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const log = {
	debug: DEBUG ? console.log.bind(console) : () => {},
	info: console.info.bind(console),
	error: console.error.bind(console)
};

// Deployment settings: dist/config.js, generated from .env by bin/build.sh.
// Public values only (name, hosts, enabled apps); secrets never reach it.
const CONFIG = window.APP_CONFIG || {};
const APP_NAME = CONFIG.name || "Cam";
const SIGNALING = Object.assign(
	{ host: window.location.hostname, port: 443, path: "/peerjs", secure: true },
	CONFIG.signaling
);
const SIGNALING_URL = `${SIGNALING.secure ? "https" : "http"}://${SIGNALING.host}:${SIGNALING.port}${SIGNALING.path}`;
const STUN_URL = CONFIG.stun || `stun:${SIGNALING.host}:3478`;
const APPS = Object.assign({ live: true, videocall: true, audiocall: true, editor: true }, CONFIG.apps);

// ==========================================
// LANGUAGE: English by default, French when the browser asks for it.
// Strings are written in English in the HTML and the code; t() looks them up.
// translateDom() swaps text nodes and title/placeholder/aria-label in place,
// remembering the English so the switch in the header can go back and forth.
// ==========================================

const FR = {
	// home
	"About": "À propos",
	"Not connected": "Non connecté",
	"or": "ou",
	"Join": "Rejoindre",
	"Join with a code": "Rejoindre avec un code",
	"live": "en direct",
	"One device films, the other watches.": "Un appareil filme, l'autre regarde.",
	"Be the camera": "Faire la caméra",
	"Shows a QR code. Baby monitor, pet cam, second angle.": "Affiche un QR code. Babyphone, caméra pour l'animal, deuxième angle.",
	"Watch a camera": "Regarder une caméra",
	"Scan its QR code or type its code. Hold to talk back.": "Scannez son QR code ou tapez son code. Maintenez pour lui parler.",
	"one-to-one": "en tête-à-tête",
	"Call someone, just the two of you.": "Appelez quelqu'un, rien que vous deux.",
	"Video call": "Appel vidéo",
	"Camera, or share your screen. You send a link.": "Caméra ou partage d'écran. Vous envoyez un lien.",
	"Audio call": "Appel audio",
	"Just voices. Light on any connection.": "Juste la voix. Léger, même sur une petite connexion.",
	"offline": "hors ligne",
	"Record the camera or the screen.": "Enregistrez la caméra ou l'écran.",
	"Start the recorder": "Lancer l'enregistreur",
	"Saved as a video file on this device. Nothing is uploaded.": "Un fichier vidéo sur cet appareil. Rien n'est envoyé.",
	"Screens": "Écrans",
	"Previous": "Précédent",
	"Next": "Suivant",
	"your usual": "comme d'hab'",
	// camera phone
	"Scan to watch": "Scannez pour regarder",
	"Open the camera app on another device": "Avec l'appareil photo d'un autre appareil",
	"Hide": "Masquer",
	"Pairing code": "Code d'appairage",
	"Generating…": "Génération…",
	"Copy link": "Copier le lien",
	"Image & quality": "Image et qualité",
	"Bitrate": "Débit",
	"Auto (adaptive)": "Auto (adaptatif)",
	"Frame rate": "Images par seconde",
	"Brightness": "Luminosité",
	"Contrast": "Contraste",
	"Grayscale": "Niveaux de gris",
	"Reset image": "Réinitialiser l'image",
	"Show pairing code & settings": "Afficher le code et les réglages",
	"Camera, screen or off": "Caméra, écran ou coupé",
	"Toggle Microphone": "Activer ou couper le micro",
	"Toggle Speaker (viewer's voice)": "Activer ou couper le haut-parleur (voix du spectateur)",
	"Switch Camera": "Changer de caméra",
	"Lock Focus": "Verrouiller la mise au point",
	"Lock Exposure": "Verrouiller l'exposition",
	"Stop": "Arrêter",
	"Camera": "Caméra",
	"Share screen": "Partager l'écran",
	"Not available on this device": "Indisponible sur cet appareil",
	"Turn video off": "Couper la vidéo",
	"Sharing your screen": "Partage de votre écran",
	"Warning: PeerJS server unreachable. Broadcaster may not work without connection.": "Attention : serveur de connexion injoignable, la caméra risque de ne pas fonctionner.",
	"Camera not ready": "La caméra n'est pas encore prête",
	"Ready (Waiting for viewer)": "Prête, en attente d'un spectateur",
	"Connecting to Viewer...": "Connexion au spectateur…",
	"Connected to Viewer": "Spectateur connecté",
	"Viewer connected!": "Un spectateur est connecté !",
	"Viewer disconnected": "Spectateur déconnecté",
	"Connection error with viewer": "Erreur de connexion avec le spectateur",
	"Error accessing camera. Please ensure permissions are granted.": "Impossible d'accéder à la caméra. Vérifiez les autorisations du navigateur.",
	"Screen sharing failed": "Le partage d'écran a échoué",
	"Camera unavailable": "Caméra indisponible",
	"Image filters are not supported in this browser": "Ce navigateur ne gère pas les filtres d'image",
	"Adaptive bitrate on": "Débit adaptatif activé",
	"Relayed connection · quality adapted": "Connexion relayée · qualité adaptée",
	"No direct path between the two devices: the stream goes through the relay server, still encrypted, and its quality is capped.": "Pas de chemin direct entre les deux appareils\u202f: le flux passe par le serveur relais, toujours chiffré, et sa qualité est plafonnée.",
	"Failed to update framerate": "Impossible de changer le nombre d'images par seconde",
	"Speaker off": "Haut-parleur coupé",
	"Speaker on": "Haut-parleur activé",
	"Focus lock not supported on this device": "Verrouillage de la mise au point indisponible sur cet appareil",
	"Focus locked": "Mise au point verrouillée",
	"Focus unlocked": "Mise au point déverrouillée",
	"Failed to lock focus": "Impossible de verrouiller la mise au point",
	"Exposure lock not supported on this device": "Verrouillage de l'exposition indisponible sur cet appareil",
	"Exposure locked": "Exposition verrouillée",
	"Exposure unlocked": "Exposition déverrouillée",
	"Failed to lock exposure": "Impossible de verrouiller l'exposition",
	"Link copied to clipboard!": "Lien copié !",
	// viewer
	"Connect to Camera": "Se connecter à une caméra",
	"Enter the pairing code displayed on your phone, or a call code.": "Saisissez le code affiché sur le téléphone, ou un code d'appel.",
	"Connect": "Connexion",
	"Click unmute to hear audio": "Activez le son pour entendre",
	"Unmute": "Activer le son",
	"Unmute Audio": "Activer le son",
	"Mute Audio": "Couper le son",
	"Hold to talk (or hold Space)": "Maintenez pour parler (ou la barre d'espace)",
	"Disconnected": "Non connecté",
	"Cannot start viewer: PeerJS server unreachable": "Impossible de regarder : serveur de connexion injoignable",
	"Initializing...": "Initialisation…",
	"Ready (Enter code)": "Prêt, saisissez un code",
	"Error - Try again": "Erreur, réessayez",
	"Please enter a pairing code": "Saisissez un code",
	"Invalid pairing code format": "Ce code n'est pas valide",
	"Peer not ready, please wait...": "Pas encore prêt, patientez…",
	"Connecting...": "Connexion…",
	"Connection failed": "Échec de la connexion",
	"Failed to initiate call": "Impossible d'établir la connexion",
	"Connection timeout - check the pairing code": "Délai dépassé : vérifiez le code",
	"Connected to Camera": "Connecté à la caméra",
	"Connected successfully!": "Connecté !",
	"Camera disconnected": "Caméra déconnectée",
	"Microphone unavailable. Please grant permission.": "Micro indisponible. Autorisez-le dans le navigateur.",
	"Requires internet connection to PeerJS server": "Nécessite une connexion au serveur",
	"Viewer mode unavailable: PeerJS server unreachable": "Mode spectateur indisponible : serveur injoignable",
	"Offline: Viewer mode disabled": "Hors ligne : mode spectateur désactivé",
	"That doesn't look like a code. They start with cam- or call-": "Ce n'est pas un code. Ils commencent par cam- ou call-",
	// recorder
	"Recording...": "Enregistrement…",
	"Local Recorder Setup": "Enregistreur",
	"Error accessing media.": "Impossible d'accéder à la caméra ou à l'écran.",
	"Download started!": "Téléchargement lancé !",
	// calls
	"Camera off": "Caméra coupée",
	"Waiting for someone to join…": "En attente de votre correspondant…",
	"Muted": "Micro coupé",
	"Tap to enable sound": "Touchez pour activer le son",
	"Scan or send the link to the other person": "Faites scanner le code ou envoyez le lien",
	"Call code": "Code d'appel",
	"Join the call": "Rejoindre l'appel",
	"Join with video": "Rejoindre en vidéo",
	"Camera and microphone": "Caméra et micro",
	"Join audio only": "Rejoindre en audio seulement",
	"Microphone, camera stays off": "Le micro, la caméra reste coupée",
	"Microphone": "Micro",
	"Speaker": "Haut-parleur",
	"Fullscreen": "Plein écran",
	"Hang up": "Raccrocher",
	"In call": "En appel",
	"Starting call…": "Démarrage de l'appel…",
	"Waiting for the other person": "En attente de votre correspondant",
	"Ready to join": "Prêt à rejoindre",
	"Connecting…": "Connexion…",
	"Call ended": "Appel terminé",
	"Call failed": "L'appel a échoué",
	"Connection lost": "Connexion perdue",
	"The other person hung up": "Votre correspondant a raccroché",
	"No answer: check the code, or the call has ended": "Pas de réponse : vérifiez le code, ou l'appel est terminé",
	"That call doesn't exist (anymore)": "Cet appel n'existe pas (ou plus)",
	"Microphone unavailable: you can listen but not talk": "Micro indisponible : vous pouvez écouter, pas parler",
	"Camera unavailable: continuing with audio only": "Caméra indisponible : on continue en audio",
	"Could not switch camera": "Impossible de changer de caméra",
	"No microphone available": "Aucun micro disponible",
	"Call link copied!": "Lien de l'appel copié !"
};

// Strings with a variable part
const FR_PATTERNS = [
	[/^(.*) · About$/, (m, status) => `${t(status)} · À propos`],
	[/^Connection error: (.*)$/, "Erreur de connexion : $1"],
	[/^Call error: (.*)$/, "Erreur d'appel : $1"],
	[/^Bitrate updated to (.*)$/, "Débit réglé sur $1"],
	[/^Relayed connection: capped at (.*)$/, "Connexion relayée\u202f: plafonnée à $1"],
	[/^Framerate updated to (\d+) fps$/, "$1 images par seconde"]
];

function pickLang() {
	try {
		const saved = localStorage.getItem("lang");
		if (saved === "en" || saved === "fr") return saved;
	} catch (e) { /* storage blocked: follow the browser */ }
	const langs = navigator.languages || [navigator.language || "en"];
	return langs.some((l) => /^fr\b/i.test(l)) ? "fr" : "en";
}
let LANG = pickLang();

function t(text) {
	if (LANG !== "fr" || text == null) return text;
	if (Object.prototype.hasOwnProperty.call(FR, text)) return FR[text];
	for (const [re, out] of FR_PATTERNS) if (re.test(text)) return text.replace(re, out);
	return text;
}

const I18N_ATTRS = ["title", "placeholder", "aria-label"];
const englishText = new WeakMap(); // node -> its original English

function translateDom(root = document.body) {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		if (node.parentElement.closest("script, style, code, select option[value]:not([value='auto'])")) continue;
		if (!englishText.has(node)) englishText.set(node, node.nodeValue);
		const en = englishText.get(node);
		const key = en.trim();
		if (key) node.nodeValue = en.replace(key, t(key));
	}
	root.querySelectorAll("[title], [placeholder], [aria-label]").forEach((el) => {
		I18N_ATTRS.forEach((attr) => {
			if (!el.hasAttribute(attr)) return;
			const store = `en${attr.replace(/(^|-)(\w)/g, (m, d, c) => c.toUpperCase())}`;
			if (!(store in el.dataset)) el.dataset[store] = el.getAttribute(attr);
			el.setAttribute(attr, t(el.dataset[store]));
		});
	});
	// The status light links to the about page in the reader's language
	const about = document.getElementById("status-badge");
	if (about && about.dataset.hrefFr) {
		if (!about.dataset.hrefEn) about.dataset.hrefEn = about.getAttribute("href");
		about.setAttribute("href", LANG === "fr" ? about.dataset.hrefFr : about.dataset.hrefEn);
	}
	document.documentElement.lang = LANG;
	const sw = document.getElementById("lang-switch");
	if (sw) {
		sw.textContent = LANG === "fr" ? "EN" : "FR";
		sw.title = LANG === "fr" ? "English" : "Français";
		sw.setAttribute("lang", LANG === "fr" ? "en" : "fr");
	}
}

function setLang(lang) {
	LANG = lang;
	try { localStorage.setItem("lang", lang); } catch (e) { /* not remembered, fine */ }
	translateDom();
	applyAppFlags(); // the code field's placeholder
	markPick();      // its note
}

// State
let peer = null;
let localStream = null;
let currentCall = null;
let currentFacingMode = "environment"; // default to back camera
let mediaRecorder = null;
let recordedChunks = [];
let recordingStartTime = 0;
let recordingInterval = null;
let focusLocked = false;
let exposureLocked = false;
let currentBitrate = 1500; // kbps, manual cap (ignored while autoBitrate is on)
let autoBitrate = true;
let adaptiveTimer = null;
let currentFramerate = 30;
let wakeLock = null;
let pendingTargetId = null; // pairing code to call as soon as the viewer peer is open
let talkTrack = null; // viewer's real mic track, swapped in for push-to-talk
let filters = { brightness: 1, contrast: 1, grayscale: 0 };
let filterPipeline = null; // WebGL processing, only alive while a filter is set
let broadcastSource = "camera"; // what the camera phone sends: "camera" | "screen" | "off"

// DOM Elements
const views = {
	selection: document.getElementById("selection-view"),
	broadcaster: document.getElementById("broadcaster-view"),
	viewer: document.getElementById("viewer-view"),
	local: document.getElementById("local-view"),
	call: document.getElementById("call-view")
};

const UI = {
	statusBadge: document.getElementById("status-badge"),
	pairingCode: document.getElementById("pairing-code"),
	localVideo: document.getElementById("local-video"),
	remoteVideo: document.getElementById("remote-video"),
	remoteVideoContainer: document.getElementById("remote-video-container"),
	inputPeerId: document.getElementById("input-peer-id"),
	viewerControls: document.getElementById("viewer-controls"),
	connectPrompt: document.querySelector(".connect-prompt"),
	recorderVideo: document.getElementById("recorder-video"),
	recordingIndicator: document.getElementById("recording-indicator"),
	recordingTime: document.getElementById("recording-time"),
	localSetupControls: document.getElementById("local-setup-controls"),
	localRecordingControls: document.getElementById("local-recording-controls"),
	localPlaybackControls: document.getElementById("local-playback-controls"),
	btnLocalStartRecord: document.getElementById("btn-local-start-record"),
	btnLocalCamera: document.getElementById("btn-local-camera"),
	btnLocalScreen: document.getElementById("btn-local-screen"),
	btnTalk: document.getElementById("btn-talk"),
	pairingCard: document.getElementById("pairing-card"),
	pairingPill: document.getElementById("pairing-pill"),
	pairingPillCode: document.getElementById("pairing-pill-code"),
	talkbackAudio: document.getElementById("talkback-audio")
};

// Toast utility
function showToast(message) {
	const container = document.getElementById("toast-container");
	const toast = document.createElement("div");
	toast.className = "toast";
	toast.textContent = t(message);
	container.appendChild(toast);

	setTimeout(() => {
		toast.style.opacity = "0";
		toast.style.transform = "translateX(100%)";
		setTimeout(() => toast.remove(), 300);
	}, 3000);
}

// Swap a button's Lucide icon. createIcons() replaces <i data-lucide> with an
// <svg>, so the original <i> is gone after the first render.
function setIcon(btn, name) {
	const icon = btn.querySelector("i, svg");
	if (icon) icon.outerHTML = `<i data-lucide="${name}"></i>`;
	lucide.createIcons();
}

// View Management
function switchView(viewName) {
	Object.values(views).forEach((v) => v.classList.remove("active"));
	views[viewName].classList.add("active");
	if (viewName === "selection") markPick();
}

// Generate a cryptographically secure random ID
function generatePeerId(prefix = "cam") {
	const array = new Uint8Array(8); // 8 bytes = 64 bits of entropy
	crypto.getRandomValues(array);
	const id = Array.from(array, byte => byte.toString(36)).join('').substring(0, 12);
	return `${prefix}-${id}`;
}

// Update status UI: a light in the header, the text lives in its tooltip
function updateStatus(status, isConnected = false) {
	const en = (status === "Disconnected" ? "Not connected" : status) + " · About";
	UI.statusBadge.dataset.enTitle = UI.statusBadge.dataset.enAriaLabel = en; // what translateDom() restores
	UI.statusBadge.title = t(en);
	UI.statusBadge.setAttribute("aria-label", t(en));
	if (isConnected) {
		UI.statusBadge.classList.add("connected");
		UI.statusBadge.classList.remove("disconnected");
	} else {
		UI.statusBadge.classList.add("disconnected");
		UI.statusBadge.classList.remove("connected");
	}
}

// Keep the screen on: mobile browsers suspend the camera when the device sleeps
async function requestWakeLock() {
	if (!("wakeLock" in navigator)) return;
	try {
		wakeLock = await navigator.wakeLock.request("screen");
		wakeLock.addEventListener("release", () => { wakeLock = null; });
	} catch (err) {
		log.debug("Wake lock unavailable:", err.name);
	}
}

function releaseWakeLock() {
	if (wakeLock) wakeLock.release();
	wakeLock = null;
}

// The lock is dropped whenever the tab is hidden, so take it back on return
document.addEventListener("visibilitychange", () => {
	const streaming = views.broadcaster.classList.contains("active") || !!UI.remoteVideo.srcObject ||
		views.call.classList.contains("active");
	if (document.visibilityState === "visible" && streaming && !wakeLock) {
		requestWakeLock();
	}
});

// ICE servers. TURN credentials are short-lived HMACs minted by the
// signaling server (/peerjs/turn): the coturn secret never ships to clients,
// and the server only hands them to a client holding a live session. So a
// peer starts with STUN alone, and armIce() fetches the TURN entries as soon
// as the peer is open. PeerJS reads peer.options.config for every new
// RTCPeerConnection, so the next call already uses them. Callers wait on the
// promise armIce() returns before dialling or answering.
// The browser always picks the route (iceTransportPolicy "all": direct first,
// relay last). On localhost, ?relay forces TURN, to test the relayed path.
const FORCE_RELAY = DEBUG && new URLSearchParams(location.search).has("relay");
let iceConfigCache = null;
let iceConfigExpiry = 0;

function baseIceConfig() {
	return { iceServers: [{ urls: STUN_URL }], iceTransportPolicy: FORCE_RELAY ? "relay" : "all" };
}

async function getIceConfig(peerId) {
	const now = Date.now() / 1000;
	if (iceConfigCache && now < iceConfigExpiry) return iceConfigCache;

	try {
		const response = await fetch(`${SIGNALING_URL}/turn?peer=${encodeURIComponent(peerId)}`, { cache: "no-store" });
		if (!response.ok) throw new Error("HTTP " + response.status);
		const data = await response.json();
		iceConfigCache = { iceServers: data.iceServers, iceTransportPolicy: FORCE_RELAY ? "relay" : "all" };
		iceConfigExpiry = now + data.ttl / 2; // refresh well before coturn rejects them
		return iceConfigCache;
	} catch (err) {
		log.error("TURN credentials unavailable, falling back to STUN only:", err.message);
		return baseIceConfig();
	}
}

// Resolves once the peer is open and its TURN entries are in place
function armIce(p) {
	return new Promise((resolve) => {
		p.on("open", async (id) => {
			const config = await getIceConfig(id);
			if (!p.destroyed) p.options.config = config;
			resolve();
		});
	});
}

// ==========================================
// ICE ROUTE: direct or relayed
// ==========================================
// Once a connection is up, getStats() tells which candidate pair carries the
// media. A relay candidate on either side means the stream goes through
// TURN: then the video we send is capped (RELAY_MAX_KBPS, set per deployment
// in .env), the manual bitrate menu can't go above it, and a discreet badge
// says so. Each connection reports its outcome once (direct, relay, failed)
// and, if relayed, the packet loss it saw: anonymous counters on the
// signaling server, for supervision.

const RELAY_MAX_KBPS = CONFIG.relayMaxKbps > 0 ? CONFIG.relayMaxKbps : 1000;
let relayActive = false;
let routePc = null; // the connection whose route the badge and the cap follow
const routeWatches = new Set(); // flush() of every watched connection

async function iceRoute(pc) {
	const stats = await pc.getStats();
	let pair = null;
	stats.forEach((r) => {
		if (r.type === "transport" && r.selectedCandidatePairId) pair = stats.get(r.selectedCandidatePairId);
	});
	// Firefox: no selectedCandidatePairId on the transport. Take the pair
	// marked selected (or nominated) that succeeded.
	if (!pair) {
		stats.forEach((r) => {
			if (r.type !== "candidate-pair" || r.state !== "succeeded") return;
			if (r.selected || (r.nominated && !(pair && pair.selected))) pair = r;
		});
	}
	if (!pair) return null;
	const local = stats.get(pair.localCandidateId);
	const remote = stats.get(pair.remoteCandidateId);
	let lost = 0, received = 0;
	stats.forEach((r) => {
		if (r.type === "inbound-rtp") {
			lost += Math.max(0, r.packetsLost || 0);
			received += r.packetsReceived || 0;
		}
	});
	return {
		relay: (local && local.candidateType === "relay") || (remote && remote.candidateType === "relay"),
		loss: lost + received ? lost / (lost + received) : 0
	};
}

function effectiveKbps(kbps) {
	return relayActive ? Math.min(kbps, RELAY_MAX_KBPS) : kbps;
}

function setRelay(on, pc) {
	on = !!on;
	if (on === relayActive) return;
	relayActive = on;
	document.getElementById("relay-badge").classList.toggle("hidden", !on);
	syncBitrateMenu();
	// Apply (or lift) the cap on what this connection sends right now
	const sender = pc && pc.getSenders().find((s) => s.track && s.track.kind === "video");
	if (sender) applyBitrateToSender(sender, autoBitrate ? ADAPT_LEVELS[adaptLevel][1] : 1);
	log.info(on ? `Relayed connection: video capped at ${RELAY_MAX_KBPS} kbps` : "Direct connection: no cap");
}

// Manual bitrates above the relay cap can't be picked while relayed
function kbpsLabel(kbps) {
	return kbps >= 1000 ? `${kbps / 1000} Mbps` : `${kbps} kbps`;
}

function syncBitrateMenu() {
	const select = document.getElementById("bitrate-select");
	[...select.options].forEach((o) => {
		const kbps = parseInt(o.value, 10);
		o.disabled = relayActive && kbps > RELAY_MAX_KBPS;
	});
}

function reportIce(data) {
	const url = `${SIGNALING_URL}/ice-report`;
	const body = JSON.stringify(data);
	try {
		if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))) return;
	} catch (err) { /* fall back to fetch */ }
	fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
}

// Follow one RTCPeerConnection: route on every (re)connection, a check every
// 10 s for route changes and for the end, one report per outcome
function watchRoute(pc) {
	let reported = false, relayed = false, loss = null, done = false;
	routePc = pc;

	const flush = () => {
		if (done) return;
		done = true;
		clearInterval(timer);
		routeWatches.delete(flush);
		if (relayed && loss !== null) reportIce({ outcome: "relay-loss", loss: Math.min(1, loss) });
		if (routePc === pc) {
			routePc = null;
			setRelay(false);
		}
	};

	const check = async () => {
		if (done) return;
		const state = pc.connectionState || pc.iceConnectionState;
		if (state === "connected" || state === "completed") {
			const route = await iceRoute(pc).catch(() => null);
			if (!route || done) return;
			relayed = route.relay;
			if (relayed) loss = route.loss;
			if (routePc === pc) setRelay(relayed, pc);
			if (!reported) {
				reported = true;
				reportIce({ outcome: relayed ? "relay" : "direct" });
			}
		} else if (state === "failed") {
			if (!reported) {
				reported = true;
				reportIce({ outcome: "failed" });
			}
			flush();
		} else if (state === "closed") {
			flush();
		}
	};

	pc.addEventListener("connectionstatechange", check);
	pc.addEventListener("iceconnectionstatechange", check);
	const timer = setInterval(check, 10000);
	routeWatches.add(flush);
	check();
}

// PeerJS creates the RTCPeerConnection inside call()/answer(): wait for it
function watchMedia(mediaConnection, tries = 50) {
	if (mediaConnection.peerConnection) return watchRoute(mediaConnection.peerConnection);
	if (tries > 0) setTimeout(() => watchMedia(mediaConnection, tries - 1), 200);
}

// A session ends (hang-up, stop, tab closed): last reports out, badge off
function endRoutes() {
	[...routeWatches].forEach((flush) => flush());
	setRelay(false);
}
window.addEventListener("pagehide", endRoutes);

// ==========================================
// BROADCASTER LOGIC
// ==========================================

async function startBroadcaster() {
	switchView("broadcaster");

	// Check if PeerJS server is available
	if (!peerServerAvailable) {
		showToast("Warning: PeerJS server unreachable. Broadcaster may not work without connection.");
	}

	// 1. Initialize Peer
	const peerId = generatePeerId();
	UI.pairingCode.textContent = peerId;
	UI.pairingPillCode.textContent = peerId;
	showPairingCard(true);

	peer = new Peer(peerId, peerOptions(baseIceConfig()));
	const iceReady = armIce(peer);

	peer.on("open", (id) => {
		log.debug("✅ Broadcaster peer opened with ID:", id);
		updateStatus("Ready (Waiting for viewer)");

		// Generate QR code with full URL
		const url = `${window.location.origin}${window.location.pathname}#${id}`;
		const qrContainer = document.getElementById("qrcode-container");
		qrContainer.innerHTML = ""; // Clear previous QR code
		new QRCode(qrContainer, {
			text: url,
			width: 180,
			height: 180,
			colorDark: "#000000",
			colorLight: "#ffffff",
			correctLevel: QRCode.CorrectLevel.M
		});
	});

	peer.on("error", (err) => {
		log.error("❌ Broadcaster peer error:", err.type);
		showToast("Connection error: " + err.type);
	});

	peer.on("disconnected", () => {
		log.debug("⚠️ Broadcaster peer disconnected, attempting reconnect...");
		if (!peer.destroyed) {
			peer.reconnect();
		}
	});

	peer.on("close", () => {
		log.debug("🔴 Broadcaster peer closed");
	});

	peer.on("connection", (conn) => {
		log.debug("Broadcaster received data connection:", conn);
	});

	// 2. Start Camera. Not awaited: the call handler below must be attached
	// right away, or a viewer who scans the QR code while the permission
	// prompt is still up gets dropped (PeerJS doesn't replay missed events).
	broadcastSource = "camera";
	const cameraReady = initCamera().then(refreshBroadcastControls);
	requestWakeLock();

	// 3. Answer incoming calls automatically
	peer.on("call", async (call) => {
		await Promise.all([cameraReady, iceReady]);
		log.debug("🔥 BROADCASTER RECEIVED CALL EVENT");
		log.debug("Incoming call from viewer:", call.peer);
		currentCall = call;

		if (!localStream) {
			log.error("No local stream available!");
			showToast("Camera not ready");
			return;
		}

		log.debug("Local stream tracks:", localStream.getTracks().length);

		// Answer the call with our local video stream (filtered if a filter is set)
		call.answer(getOutgoingStream());
		watchMedia(call);
		log.debug("Answered call with local stream");

		updateStatus("Connecting to Viewer...");

		// Play the viewer's audio (push-to-talk); silent until they hold the talk button
		call.on("stream", (viewerStream) => {
			UI.talkbackAudio.srcObject = viewerStream;
			UI.talkbackAudio.play().catch((err) => log.debug("Talk-back autoplay blocked:", err.name));
		});

		// Apply bitrate to the outgoing video sender once connection is ready
		setTimeout(() => {
			if (call && call.peerConnection) {
				const sender = call.peerConnection.getSenders().find(s => s.track && s.track.kind === "video");
				if (sender) {
					applyBitrateToSender(sender, autoBitrate ? ADAPT_LEVELS[adaptLevel][1] : 1);
				}
			}
		}, 1000);

		// Poll WebRTC stats to detect when connection is established
		const checkConnectionStats = async () => {
			if (!call || !call.peerConnection) {
				log.debug("No peerConnection available yet");
				return;
			}

			const pc = call.peerConnection;
			const state = pc.iceConnectionState;
			log.debug("📊 Polling ICE state:", state);

			if (state === "connected" || state === "completed") {
				log.debug("🎉 Connection established!");
				updateStatus("Connected to Viewer", true);
				showPairingCard(false); // get out of the way of the picture
				showToast("Viewer connected!");
				return; // Stop polling
			}

			if (state === "failed" || state === "closed") {
				log.error("❌ Connection failed");
				updateStatus("Connection failed");
				return; // Stop polling
			}

			// Continue polling
			setTimeout(checkConnectionStats, 500);
		};

		// Start polling after a short delay to let peerConnection initialize
		setTimeout(checkConnectionStats, 1000);

		startAdaptiveBitrate(call);

		call.on("close", () => {
			stopAdaptiveBitrate();
			log.debug("Call closed");
			currentCall = null;
			UI.talkbackAudio.srcObject = null;
			updateStatus("Ready (Waiting for viewer)");
			showToast("Viewer disconnected");
			showPairingCard(true);
		});

		call.on("error", (err) => {
			log.error("Call error:", err);
			showToast("Connection error with viewer");
			currentCall = null;
			updateStatus("Ready (Waiting for viewer)");
		});
	});
}

async function initCamera() {
	if (localStream) {
		localStream.getTracks().forEach((t) => t.stop());
	}

	try {
		const constraints = {
			video: {
				facingMode: currentFacingMode,
				width: { ideal: 1280 },
				height: { ideal: 720 },
				frameRate: { ideal: currentFramerate }
			},
			audio: true
		};

		localStream = await navigator.mediaDevices.getUserMedia(constraints);
		if (filterPipeline) filterPipeline.setSource(localStream);
		UI.localVideo.srcObject = getOutgoingStream();

		// Apply bitrate constraint to video track
		const videoTrack = localStream.getVideoTracks()[0];
		if (videoTrack) {
			try {
				await videoTrack.applyConstraints({
					advanced: [{ frameRate: currentFramerate }]
				});
			} catch (e) {
				log.debug("Could not apply framerate constraint:", e);
			}
		}

		// If we are currently in a call, replace the video track
		if (currentCall) {
			const sender = currentCall.peerConnection
				.getSenders()
				.find((s) => s.track && s.track.kind === "video");
			if (sender) {
				await sender.replaceTrack(filterPipeline ? filterPipeline.track : videoTrack);
				// Apply encoding parameters for bitrate
				applyBitrateToSender(sender, autoBitrate ? ADAPT_LEVELS[adaptLevel][1] : 1);
			}
		}
	} catch (err) {
		log.error("Camera error:", err.name);
		showToast("Error accessing camera. Please ensure permissions are granted.");
	}
}

function applyBitrateToSender(sender, scaleDown = 1) {
	if (isScreenSharing()) scaleDown = 1; // text must stay sharp; fps gives way instead
	const parameters = sender.getParameters();
	if (!parameters.encodings || parameters.encodings.length === 0) {
		parameters.encodings = [{}];
	}
	parameters.encodings[0].maxBitrate = effectiveKbps(currentBitrate) * 1000; // kbps -> bps, capped when relayed
	parameters.encodings[0].scaleResolutionDownBy = scaleDown;
	sender.setParameters(parameters).catch((err) => {
		log.error("Failed to set bitrate:", err);
	});
}

function showPairingCard(show) {
	UI.pairingCard.classList.toggle("hidden", !show);
	UI.pairingPill.classList.toggle("hidden", show);
}

// ==========================================
// VIDEO SOURCE: camera / screen / off
// ==========================================
// Wherever we send live video, the camera button opens a menu to switch
// between the camera, a screen share and nothing. The swap is a
// replaceTrack() on the existing video sender: no renegotiation, the call
// stays up. Screen tracks get contentHint "detail" so the encoder keeps
// resolution (sharp text) and drops frame rate instead, and the adaptive
// bitrate never scales them down.

const SCREEN_SHARE_SUPPORTED = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);

async function openScreenTrack() {
	const stream = await navigator.mediaDevices.getDisplayMedia({
		video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 15, max: 30 } },
		audio: false
	});
	const track = stream.getVideoTracks()[0];
	if ("contentHint" in track) track.contentHint = "detail";
	return track;
}

function isScreenSharing() {
	return broadcastSource === "screen" || callSession.source === "screen";
}

// The picker. A "cancelled" screen prompt is not an error worth a toast.
function sourceError(kind, err) {
	if (err && err.name === "NotAllowedError" && kind === "screen") return;
	showToast(kind === "screen" ? "Screen sharing failed" : "Camera unavailable");
}

function closeSourceMenu() {
	const menu = document.getElementById("source-menu");
	if (menu) menu.remove();
	document.removeEventListener("pointerdown", onSourceMenuOutside, true);
	document.removeEventListener("keydown", onSourceMenuKey);
}

function onSourceMenuOutside(e) {
	const menu = document.getElementById("source-menu");
	if (menu && !menu.contains(e.target) && !e.target.closest("[data-source-anchor]")) closeSourceMenu();
}

function onSourceMenuKey(e) {
	if (e.key === "Escape") closeSourceMenu();
}

function openSourceMenu(anchor, current, onPick) {
	if (document.getElementById("source-menu")) return closeSourceMenu(); // second click closes
	const items = [
		{ kind: "camera", icon: "video", label: "Camera" },
		{ kind: "screen", icon: "monitor-up", label: "Share screen", disabled: !SCREEN_SHARE_SUPPORTED, note: "Not available on this device" },
		{ kind: "off", icon: "video-off", label: "Turn video off" }
	];
	const menu = document.createElement("div");
	menu.id = "source-menu";
	menu.className = "source-menu glass-panel";
	menu.setAttribute("role", "menu");
	items.forEach((it) => {
		const b = document.createElement("button");
		b.className = "source-item" + (it.kind === current ? " current" : "");
		b.disabled = !!it.disabled;
		b.setAttribute("role", "menuitemradio");
		b.setAttribute("aria-checked", it.kind === current);
		b.innerHTML = `<i data-lucide="${it.icon}"></i><span>${t(it.label)}${it.disabled ? `<small>${t(it.note)}</small>` : ""}</span>` +
			(it.kind === current ? `<i data-lucide="check" class="source-check"></i>` : "");
		b.addEventListener("click", () => {
			closeSourceMenu();
			if (it.kind !== current) onPick(it.kind);
		});
		menu.appendChild(b);
	});
	// In fullscreen only the fullscreen element is painted
	(document.fullscreenElement || document.body).appendChild(menu);
	lucide.createIcons();

	const r = anchor.getBoundingClientRect();
	const w = menu.offsetWidth;
	menu.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
	menu.style.bottom = (window.innerHeight - r.top + 10) + "px";

	document.addEventListener("pointerdown", onSourceMenuOutside, true);
	document.addEventListener("keydown", onSourceMenuKey);
}

function sourceIcon(kind) {
	return kind === "screen" ? "monitor-up" : kind === "camera" ? "video" : "video-off";
}

// --- camera phone (broadcaster)

function refreshBroadcastControls() {
	const btn = document.getElementById("btn-toggle-camera");
	btn.classList.toggle("active", broadcastSource !== "off");
	setIcon(btn, sourceIcon(broadcastSource));
	document.getElementById("btn-switch-camera").classList.toggle("hidden", broadcastSource !== "camera");
	UI.localVideo.classList.toggle("screen", broadcastSource === "screen");
}

async function setBroadcastSource(kind) {
	if (!localStream) return;
	let track;
	try {
		if (kind === "camera") {
			track = (await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: currentFacingMode,
					width: { ideal: 1280 },
					height: { ideal: 720 },
					frameRate: { ideal: currentFramerate }
				}
			})).getVideoTracks()[0];
		} else if (kind === "screen") {
			track = await openScreenTrack();
		} else {
			track = placeholderVideoTrack(); // viewer sees black, hardware released
		}
	} catch (err) {
		log.error("Source switch failed:", err.name);
		return sourceError(kind, err);
	}

	const old = localStream.getVideoTracks()[0];
	if (old) {
		localStream.removeTrack(old);
		old.stop();
	}
	localStream.addTrack(track);
	broadcastSource = kind;

	// The browser's own "Stop sharing" button: fall back to the camera
	if (kind === "screen") {
		track.addEventListener("ended", () => {
			if (localStream && localStream.getVideoTracks()[0] === track) setBroadcastSource("camera");
		});
	}

	if (filterPipeline) filterPipeline.setSource(localStream);
	UI.localVideo.srcObject = null;
	UI.localVideo.srcObject = getOutgoingStream();

	const sender = currentCall && currentCall.peerConnection &&
		currentCall.peerConnection.getSenders().find((s) => s.track && s.track.kind === "video");
	if (sender) {
		await sender.replaceTrack(filterPipeline ? filterPipeline.track : track);
		applyBitrateToSender(sender, autoBitrate ? ADAPT_LEVELS[adaptLevel][1] : 1);
	}
	refreshBroadcastControls();
	if (kind === "screen") showToast("Sharing your screen");
}

// ==========================================
// IMAGE FILTERS (brightness / contrast / grayscale)
// ==========================================
// Applied to what is *sent*, not just the preview: camera -> hidden <video>
// -> canvas (2D ctx.filter, or a WebGL shader where that's missing)
// -> canvas.captureStream(). GPU work, no per-pixel JS. Grayscale also saves bits: flat chroma planes
// compress to almost nothing. The pipeline only exists while a filter is
// set; at neutral values the raw camera track is sent untouched.

const FILTER_VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() {
	uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
	gl_Position = vec4(p, 0.0, 1.0);
}`;

const FILTER_FRAGMENT = `
precision mediump float;
uniform sampler2D tex;
uniform float brightness;
uniform float contrast;
uniform float grayscale;
varying vec2 uv;
void main() {
	vec3 c = texture2D(tex, uv).rgb;
	float luma = dot(c, vec3(0.299, 0.587, 0.114));
	c = mix(c, vec3(luma), grayscale);
	c = (c - 0.5) * contrast + 0.5;
	c *= brightness;
	gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

function filtersActive() {
	return filters.brightness !== 1 || filters.contrast !== 1 || filters.grayscale !== 0;
}

// Renderer A: Canvas 2D with ctx.filter (Chrome, Edge, Firefox; GPU-backed)
function create2dRenderer(canvas) {
	const ctx = canvas.getContext("2d");
	if (!ctx || !("filter" in ctx)) return null;
	return (video) => {
		ctx.filter = `grayscale(${filters.grayscale}) contrast(${filters.contrast}) brightness(${filters.brightness})`;
		ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
	};
}

// Renderer B: WebGL fragment shader (browsers without ctx.filter, e.g. older Safari)
function createGlRenderer(canvas) {
	const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
	if (!gl) return null;

	const compile = (type, src) => {
		const shader = gl.createShader(type);
		gl.shaderSource(shader, src);
		gl.compileShader(shader);
		return shader;
	};
	const program = gl.createProgram();
	gl.attachShader(program, compile(gl.VERTEX_SHADER, FILTER_VERTEX));
	gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FILTER_FRAGMENT));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const loc = gl.getAttribLocation(program, "p");
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	const u = {
		brightness: gl.getUniformLocation(program, "brightness"),
		contrast: gl.getUniformLocation(program, "contrast"),
		grayscale: gl.getUniformLocation(program, "grayscale")
	};

	return (video) => {
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
		gl.uniform1f(u.brightness, filters.brightness);
		gl.uniform1f(u.contrast, filters.contrast);
		gl.uniform1f(u.grayscale, filters.grayscale);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
}

function createFilterPipeline(sourceStream) {
	// A canvas can only ever get one context type, so try each on its own canvas
	let canvas = document.createElement("canvas");
	let render = create2dRenderer(canvas);
	if (!render) {
		canvas = document.createElement("canvas");
		render = createGlRenderer(canvas);
	}
	if (!render) return null;

	// iOS only decodes frames for a video element that is in the document
	const video = document.createElement("video");
	video.muted = true;
	video.playsInline = true;
	video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;";
	document.body.appendChild(video);

	let running = true;
	const draw = () => {
		if (!running) return;
		if (video.readyState >= 2 && video.videoWidth) {
			if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
				canvas.width = video.videoWidth;
				canvas.height = video.videoHeight;
			}
			render(video);
		}
		schedule();
	};
	// One draw per camera frame where supported, else per display frame
	const schedule = () => video.requestVideoFrameCallback
		? video.requestVideoFrameCallback(draw)
		: requestAnimationFrame(draw);

	const setSource = (stream) => {
		video.srcObject = new MediaStream(stream.getVideoTracks());
		video.play().catch(() => {});
	};
	setSource(sourceStream);
	schedule();

	const track = canvas.captureStream().getVideoTracks()[0];
	return {
		track,
		setSource,
		stop() {
			running = false;
			track.stop();
			video.srcObject = null;
			video.remove();
		}
	};
}

// The stream we show and send: raw camera, or camera through the filters
function getOutgoingStream() {
	if (!localStream) return null;
	if (!filterPipeline) return localStream;
	return new MediaStream([filterPipeline.track, ...localStream.getAudioTracks()]);
}

async function updateFilters() {
	if (!localStream) return;
	const wanted = filtersActive();
	if (wanted === !!filterPipeline) return; // uniforms are read on every frame

	if (wanted) {
		filterPipeline = createFilterPipeline(localStream);
		if (!filterPipeline) {
			showToast("Image filters are not supported in this browser");
			return;
		}
	} else {
		filterPipeline.stop();
		filterPipeline = null;
	}

	UI.localVideo.srcObject = getOutgoingStream();
	const sender = currentCall && currentCall.peerConnection &&
		currentCall.peerConnection.getSenders().find((s) => s.track && s.track.kind === "video");
	if (sender) {
		await sender.replaceTrack(filterPipeline ? filterPipeline.track : localStream.getVideoTracks()[0]);
	}
}

// ==========================================
// ADAPTIVE BITRATE
// ==========================================
// WebRTC congestion control already reacts within seconds. This sits on top
// and picks a cap the link has *sustained*: sample getStats() every 2 s, keep
// a 3-minute window, and budget on a low percentile of measured bandwidth so
// a flaky link settles on a quality it can actually hold instead of
// oscillating. Everything is measured locally on the broadcaster.

const ADAPT_INTERVAL_MS = 2000;
const ADAPT_WINDOW = 90; // samples -> 3 minutes
const ADAPT_LEVELS = [ // [cap kbps, resolution divider]
	[300, 2],   // ~360p
	[600, 2],
	[1000, 1.5], // ~480p
	[1500, 1],  // 720p
	[2500, 1],
	[4000, 1]
];

let adaptSamples = [];
let adaptLevel = 3; // start at 1.5 Mbps / 720p
let adaptWarmup = 0;
let lastBytesSent = 0;
let lastStatsTime = 0;

function startAdaptiveBitrate(call) {
	stopAdaptiveBitrate();
	adaptSamples = [];
	adaptLevel = 3;
	adaptWarmup = 0;
	lastBytesSent = 0;
	lastStatsTime = 0;
	adaptiveTimer = setInterval(() => sampleAndAdapt(call), ADAPT_INTERVAL_MS);
}

function stopAdaptiveBitrate() {
	clearInterval(adaptiveTimer);
	adaptiveTimer = null;
}

async function sampleAndAdapt(call) {
	if (!autoBitrate || !call || !call.peerConnection) return;
	const pc = call.peerConnection;
	const sender = pc.getSenders().find((s) => s.track && s.track.kind === "video");
	if (!sender) return;

	const stats = await pc.getStats();
	let available = 0, loss = 0, rtt = 0, bytesSent = 0;
	stats.forEach((r) => {
		if (r.type === "candidate-pair" && r.nominated && r.availableOutgoingBitrate) {
			available = r.availableOutgoingBitrate / 1000;
			rtt = r.currentRoundTripTime || 0;
		}
		if (r.type === "remote-inbound-rtp" && r.kind === "video") {
			loss = r.fractionLost || 0;
		}
		if (r.type === "outbound-rtp" && r.kind === "video") {
			bytesSent = r.bytesSent;
		}
	});

	// Firefox has no availableOutgoingBitrate: fall back to what we really push
	const now = Date.now();
	if (!available && lastStatsTime && bytesSent > lastBytesSent) {
		available = ((bytesSent - lastBytesSent) * 8) / (now - lastStatsTime) * 1.2;
	}
	lastBytesSent = bytesSent;
	lastStatsTime = now;
	if (!available) return;

	// Skip the first 10 s: the bandwidth estimator starts low and ramps up
	if (++adaptWarmup <= 5) return;

	adaptSamples.push({ available, loss, rtt });
	if (adaptSamples.length > ADAPT_WINDOW) adaptSamples.shift();
	if (adaptSamples.length < 5) return; // need ~10 s of history first

	// Sustained budget: 20th percentile of measured bandwidth
	const sorted = adaptSamples.map((s) => s.available).sort((a, b) => a - b);
	let budget = sorted[Math.floor(sorted.length * 0.2)];

	// Recent instability (last 30 s) costs extra headroom
	const recent = adaptSamples.slice(-15);
	const avgLoss = recent.reduce((a, s) => a + s.loss, 0) / recent.length;
	if (avgLoss > 0.05) budget *= 0.7;
	else if (avgLoss > 0.02) budget *= 0.85;

	// Hysteresis band. The estimate tends to sit near what we already send,
	// so "budget below the current cap" alone would ratchet us down forever.
	//   down: sustained budget < 90% of the current cap -> straight to the
	//         highest level that fits in 85% of the budget
	//   up:   sustained budget > 125% of the next level and a clean link -> +1
	const current = ADAPT_LEVELS[adaptLevel][0];
	const next = ADAPT_LEVELS[adaptLevel + 1];
	if (budget < current * 0.9) {
		let target = 0;
		ADAPT_LEVELS.forEach(([kbps], i) => { if (kbps <= budget * 0.85) target = i; });
		if (target >= adaptLevel) return;
		adaptLevel = target;
	} else if (next && budget > next[0] * 1.25 && avgLoss < 0.02 && (!relayActive || next[0] <= RELAY_MAX_KBPS)) {
		adaptLevel += 1;
	} else {
		return;
	}

	const [kbps, scale] = ADAPT_LEVELS[adaptLevel];
	currentBitrate = kbps;
	applyBitrateToSender(sender, scale);
	log.debug(`Adaptive: budget ${Math.round(budget)} kbps, loss ${(avgLoss * 100).toFixed(1)}% -> ${kbps} kbps, scale 1/${scale}`);
}

function stopBroadcaster() {
	endRoutes();
	if (localStream) localStream.getTracks().forEach((t) => t.stop());
	if (currentCall) currentCall.close();
	if (peer) peer.destroy();
	UI.talkbackAudio.srcObject = null;
	stopAdaptiveBitrate();
	releaseWakeLock();
	if (filterPipeline) filterPipeline.stop();
	filterPipeline = null;

	updateStatus("Disconnected");
	switchView("selection");
}

// ==========================================
// VIEWER LOGIC
// ==========================================

let viewerIceReady = Promise.resolve();

async function startViewer() {
	// Double-check connectivity
	if (!peerServerAvailable) {
		showToast("Cannot start viewer: PeerJS server unreachable");
		return;
	}

	switchView("viewer");
	updateStatus("Initializing...");

	peer = new Peer(peerOptions(baseIceConfig()));
	viewerIceReady = armIce(peer);

	peer.on("open", (id) => {
		log.debug("Viewer peer initialized with ID:", id);
		updateStatus("Ready (Enter code)");
		if (pendingTargetId) {
			UI.inputPeerId.value = pendingTargetId;
			pendingTargetId = null;
			connectToCamera();
		}
	});

	peer.on("error", (err) => {
		log.error("Peer error:", err.type);
		showToast("Connection error: " + err.type);
		updateStatus("Error - Try again");
	});
}

async function connectToCamera() {
	const targetId = UI.inputPeerId.value.trim();

	// Validation: empty input
	if (!targetId) {
		showToast("Please enter a pairing code");
		return;
	}

	// A call code typed here: hand over to the call lobby
	if (/^call-[a-z0-9]{4,16}$/i.test(targetId) && (APPS.videocall || APPS.audiocall)) {
		if (peer) peer.destroy();
		openJoinLobby(targetId);
		return;
	}

	// Validation: format check (cam-XXXX where X is alphanumeric, length 4-16)
	if (!APPS.live || !/^cam-[a-z0-9]{4,16}$/i.test(targetId)) {
		showToast("Invalid pairing code format");
		return;
	}

	if (!peer || !peer.id) {
		showToast("Peer not ready, please wait...");
		return;
	}

	updateStatus("Connecting...");
	log.debug("🔥 VIEWER ATTEMPTING TO CALL:", targetId);

	try {
		// Create a dummy video stream (black frame) so the offer includes video
		const canvas = document.createElement('canvas');
		canvas.width = 640;
		canvas.height = 480;
		const canvasStream = canvas.captureStream(1);

		// Add silent audio
		const audioContext = new AudioContext();
		const destination = audioContext.createMediaStreamDestination();

		// Combine video and audio into one stream
		const dummyStream = new MediaStream([
			...canvasStream.getVideoTracks(),
			...destination.stream.getAudioTracks()
		]);
		log.debug("Created dummy stream for viewer");

		// Initiate call, once the TURN entries are in
		await viewerIceReady;
		currentCall = peer.call(targetId, dummyStream);

		if (!currentCall) {
			showToast("Failed to initiate call");
			updateStatus("Connection failed");
			return;
		}

		watchMedia(currentCall);
		log.debug("Call initiated, waiting for stream...");

		// Set a timeout for connection
		const connectionTimeout = setTimeout(() => {
			if (currentCall && !UI.remoteVideo.srcObject) {
				log.error("Connection timeout");
				showToast("Connection timeout - check the pairing code");
				disconnectViewer();
			}
		}, 15000);

		currentCall.on("stream", (remoteStream) => {
			clearTimeout(connectionTimeout);
			if (UI.remoteVideo.srcObject === remoteStream) return; // fired again for the second track
			log.debug("Received remote stream with", remoteStream.getTracks().length, "tracks");

			// Simply attach the stream - autoplay will handle the rest
			UI.remoteVideo.srcObject = remoteStream;

			UI.connectPrompt.classList.add("hidden");
			UI.remoteVideoContainer.classList.remove("hidden");
			UI.viewerControls.classList.remove("hidden");
			updateStatus("Connected to Camera", true);
			showToast("Connected successfully!");
			requestWakeLock();

			// Recreate lucide icons for the unmute hint
			setTimeout(() => lucide.createIcons(), 100);
		});

		currentCall.on("close", () => {
			clearTimeout(connectionTimeout);
			log.debug("Call closed by remote peer");
			disconnectViewer();
			showToast("Camera disconnected");
		});

		currentCall.on("error", (err) => {
			clearTimeout(connectionTimeout);
			log.error("Call error:", err);
			showToast("Call error: " + err);
			disconnectViewer();
		});
	} catch (err) {
		log.error("Error creating connection:", err.name);
		showToast("Connection error: " + err.message);
		updateStatus("Connection failed");
	}
}

function disconnectViewer() {
	endRoutes();
	if (currentCall) currentCall.close();
	stopTalking();
	if (talkTrack) talkTrack.stop();
	talkTrack = null;
	releaseWakeLock();
	if (UI.remoteVideo.srcObject) {
		UI.remoteVideo.srcObject.getTracks().forEach((t) => t.stop());
		UI.remoteVideo.srcObject = null;
	}

	// Reset audio to muted state
	UI.remoteVideo.muted = true;
	const audioBtn = document.getElementById("btn-toggle-audio");
	audioBtn.classList.remove("active");
	setIcon(audioBtn, "volume-x");
	const overlay = document.querySelector("#remote-video-container .video-overlay");
	if (overlay) overlay.classList.remove("hidden");

	UI.connectPrompt.classList.remove("hidden");
	UI.remoteVideoContainer.classList.add("hidden");
	UI.viewerControls.classList.add("hidden");
	updateStatus("Disconnected");
}

// Push-to-talk: the call was opened with a silent audio track, so the
// audio transceiver is already negotiated. Swapping in the real mic is a
// replaceTrack() away - no renegotiation needed.
async function startTalking() {
	if (!currentCall || !currentCall.peerConnection) return;
	const sender = currentCall.peerConnection
		.getSenders()
		.find((s) => s.track && s.track.kind === "audio");
	if (!sender) return;

	try {
		if (!talkTrack || talkTrack.readyState === "ended") {
			const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
			talkTrack = micStream.getAudioTracks()[0];
			await sender.replaceTrack(talkTrack);
		}
		talkTrack.enabled = true;
		UI.btnTalk.classList.add("talking");
	} catch (err) {
		log.error("Mic error:", err.name);
		showToast("Microphone unavailable. Please grant permission.");
	}
}

function stopTalking() {
	if (talkTrack) talkTrack.enabled = false;
	UI.btnTalk.classList.remove("talking");
}

// ==========================================
// LOCAL RECORDER LOGIC
// ==========================================

async function startLocalRecorder() {
	switchView("local");
	updateStatus("Local Recorder Setup");
	resetLocalState();
}

function resetLocalState() {
	if (localStream) localStream.getTracks().forEach((t) => t.stop());
	localStream = null;
	UI.recorderVideo.srcObject = null;
	UI.recorderVideo.src = "";
	UI.recorderVideo.controls = false;
	recordedChunks = [];
	clearInterval(recordingInterval);

	UI.localSetupControls.classList.remove("hidden");
	UI.localRecordingControls.classList.add("hidden");
	UI.localPlaybackControls.classList.add("hidden");
	UI.recordingIndicator.classList.add("hidden");
	UI.btnLocalStartRecord.classList.add("hidden");

	UI.btnLocalCamera.classList.remove("active");
	UI.btnLocalScreen.classList.remove("active");
}

async function setupLocalMedia(type) {
	if (localStream) localStream.getTracks().forEach((t) => t.stop());

	try {
		if (type === "camera") {
			localStream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: currentFacingMode,
					width: { ideal: 1920 },
					height: { ideal: 1080 }
				},
				audio: true
			});
			UI.btnLocalCamera.classList.add("active");
			UI.btnLocalScreen.classList.remove("active");
		} else if (type === "screen") {
			localStream = await navigator.mediaDevices.getDisplayMedia({
				video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
				audio: true
			});
			UI.btnLocalScreen.classList.add("active");
			UI.btnLocalCamera.classList.remove("active");
		}

		UI.recorderVideo.srcObject = localStream;
		UI.recorderVideo.muted = true; // Mute locally to avoid feedback
		UI.btnLocalStartRecord.classList.remove("hidden");
	} catch (err) {
		log.error("Media error:", err.name);
		showToast("Error accessing media.");
	}
}

function startRecording() {
	if (!localStream) return;

	recordedChunks = [];
	try {
		mediaRecorder = new MediaRecorder(localStream, {
			mimeType: "video/webm; codecs=vp9"
		});
	} catch (e) {
		mediaRecorder = new MediaRecorder(localStream); // fallback
	}

	mediaRecorder.ondataavailable = (event) => {
		if (event.data.size > 0) {
			recordedChunks.push(event.data);
		}
	};

	mediaRecorder.onstop = () => {
		const blob = new Blob(recordedChunks, { type: "video/webm" });
		UI.recorderVideo.srcObject = null;
		UI.recorderVideo.src = URL.createObjectURL(blob);
		UI.recorderVideo.controls = true;
		UI.recorderVideo.muted = false; // Unmute for playback

		UI.localRecordingControls.classList.add("hidden");
		UI.localPlaybackControls.classList.remove("hidden");
		UI.recordingIndicator.classList.add("hidden");
		clearInterval(recordingInterval);
	};

	mediaRecorder.start(100); // harvest every 100ms
	UI.localSetupControls.classList.add("hidden");
	UI.localRecordingControls.classList.remove("hidden");
	UI.recordingIndicator.classList.remove("hidden");

	recordingStartTime = Date.now();
	updateRecordingTime();
	recordingInterval = setInterval(updateRecordingTime, 1000);
}

function updateRecordingTime() {
	const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
	const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
	const secs = String(elapsed % 60).padStart(2, "0");
	UI.recordingTime.textContent = `${mins}:${secs}`;
}

function stopRecording() {
	if (mediaRecorder && mediaRecorder.state !== "inactive") {
		mediaRecorder.stop();
		if (localStream) localStream.getTracks().forEach((t) => t.stop());
	}
}

function downloadRecording() {
	if (recordedChunks.length === 0) return;

	const blob = new Blob(recordedChunks, { type: "video/webm" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	document.body.appendChild(a);
	a.style = "display: none";
	a.href = url;
	a.download = `${APP_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}_recording_${new Date().getTime()}.webm`;
	a.click();
	window.URL.revokeObjectURL(url);
	showToast("Download started!");
}

// ==========================================
// 1-TO-1 CALL
// ==========================================
// Same plumbing as camera/viewer, but both ends send. The host shows a
// call-xxxx code; the joiner dials it. Both m-lines (audio + video) are
// always negotiated - with a 1 fps black placeholder when the camera is off -
// so the camera can be switched on and off later with replaceTrack(), no
// renegotiation. "Off" really is off: the sender gets a null track (zero
// bitrate) and the camera hardware is released. A small data channel carries
// cam/mic state so the other side shows an avatar instead of a black frame.

const CALL_AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

const callSession = {
	role: null,        // "host" | "joiner"
	media: null,       // MediaConnection
	conn: null,        // DataConnection (state messages)
	mic: null,         // our mic track
	cam: null,         // our outgoing video track (camera or screen), null when off
	source: null,      // "camera" | "screen" | null
	prevSource: null,  // where to go back to when a screen share ends
	facing: "user",
	placeholder: null, // black video track used for negotiation only
	silence: null,     // silent audio track if the mic is unavailable
	remoteCam: true,
	timeout: null
};

const CallUI = {
	remote: document.getElementById("call-remote"),
	self: document.getElementById("call-self"),
	remoteOff: document.getElementById("call-remote-off"),
	waiting: document.getElementById("call-waiting"),
	waitingText: document.getElementById("call-waiting-text"),
	muted: document.getElementById("call-remote-muted"),
	sound: document.getElementById("btn-call-sound"),
	card: document.getElementById("call-card"),
	cardTitle: document.getElementById("call-card-title"),
	code: document.getElementById("call-code"),
	lobby: document.getElementById("call-lobby"),
	lobbyCode: document.getElementById("call-lobby-code"),
	controls: document.getElementById("call-controls"),
	btnMic: document.getElementById("btn-call-mic"),
	btnCam: document.getElementById("btn-call-cam"),
	btnSwitch: document.getElementById("btn-call-switch"),
	btnSpeaker: document.getElementById("btn-call-speaker")
};

function placeholderVideoTrack() {
	const canvas = document.createElement("canvas");
	canvas.width = 640;
	canvas.height = 480;
	canvas.getContext("2d").fillRect(0, 0, 640, 480);
	return canvas.captureStream(1).getVideoTracks()[0];
}

function silentAudioTrack() {
	const ctx = new AudioContext();
	return ctx.createMediaStreamDestination().stream.getAudioTracks()[0];
}

async function openCallCamera() {
	const stream = await navigator.mediaDevices.getUserMedia({
		video: { facingMode: callSession.facing, width: { ideal: 1280 }, height: { ideal: 720 } }
	});
	return stream.getVideoTracks()[0];
}

async function setupCallMedia(withVideo) {
	try {
		const stream = await navigator.mediaDevices.getUserMedia({ audio: CALL_AUDIO });
		callSession.mic = stream.getAudioTracks()[0];
	} catch (err) {
		log.error("Mic error:", err.name);
		showToast("Microphone unavailable: you can listen but not talk");
	}
	if (withVideo) {
		try {
			callSession.cam = await openCallCamera();
			callSession.source = "camera";
		} catch (err) {
			log.error("Camera error:", err.name);
			showToast("Camera unavailable: continuing with audio only");
		}
	}
	refreshCallControls();
	showSelfView();
}

// The stream handed to PeerJS: always one video + one audio track
function negotiationStream() {
	if (!callSession.placeholder) callSession.placeholder = placeholderVideoTrack();
	if (!callSession.mic && !callSession.silence) callSession.silence = silentAudioTrack();
	return new MediaStream([callSession.cam || callSession.placeholder, callSession.mic || callSession.silence]);
}

function callSender(kind) {
	const pc = callSession.media && callSession.media.peerConnection;
	if (!pc) return null;
	const t = pc.getTransceivers().find((tr) => tr.receiver.track && tr.receiver.track.kind === kind);
	return t ? t.sender : null;
}

// Push the real camera state to the video sender (null = send nothing)
async function syncCamSender() {
	const sender = callSender("video");
	if (sender) await sender.replaceTrack(callSession.cam || null).catch((e) => log.debug("replaceTrack:", e));
}

function sendCallState() {
	if (callSession.conn && callSession.conn.open) {
		callSession.conn.send({
			cam: !!callSession.cam,
			screen: callSession.source === "screen",
			mic: !!(callSession.mic && callSession.mic.enabled)
		});
	}
}

function showSelfView() {
	CallUI.self.classList.toggle("hidden", !callSession.cam);
	CallUI.self.classList.toggle("mirror", callSession.source === "camera" && callSession.facing === "user");
	CallUI.self.classList.toggle("screen", callSession.source === "screen");
	CallUI.self.srcObject = callSession.cam ? new MediaStream([callSession.cam]) : null;
}

function refreshCallControls() {
	const micOn = !!(callSession.mic && callSession.mic.enabled);
	CallUI.btnMic.classList.toggle("active", micOn);
	setIcon(CallUI.btnMic, micOn ? "mic" : "mic-off");
	CallUI.btnCam.classList.toggle("active", !!callSession.cam);
	setIcon(CallUI.btnCam, sourceIcon(callSession.source || "off"));
	CallUI.btnSwitch.classList.toggle("hidden", callSession.source !== "camera");
}

function updateRemoteView() {
	const connected = !!CallUI.remote.srcObject;
	CallUI.waiting.classList.toggle("hidden", connected);
	CallUI.remoteOff.classList.toggle("hidden", !connected || callSession.remoteCam);
}

function playRemote() {
	CallUI.remote.play().then(() => {
		CallUI.sound.classList.add("hidden");
	}).catch(() => {
		// Autoplay with sound refused: one tap fixes it
		CallUI.sound.classList.remove("hidden");
	});
}

function resetCallStage(waitingText) {
	CallUI.remote.srcObject = null;
	callSession.remoteCam = true;
	CallUI.remote.classList.remove("screen");
	CallUI.muted.classList.add("hidden");
	CallUI.sound.classList.add("hidden");
	CallUI.waitingText.textContent = t(waitingText);
	updateRemoteView();
}

function attachCallMedia(mediaConnection) {
	callSession.media = mediaConnection;
	watchMedia(mediaConnection);

	mediaConnection.on("stream", (remoteStream) => {
		if (CallUI.remote.srcObject === remoteStream) return; // fired once per track
		clearTimeout(callSession.timeout);
		CallUI.remote.srcObject = remoteStream;
		playRemote();
		updateRemoteView();
		CallUI.card.classList.add("hidden");
		updateStatus("In call", true);
		syncCamSender();
		startAdaptiveBitrate(mediaConnection);
		requestWakeLock();
	});

	// Late events from a call we already ended must not end the next one
	const current = () => callSession.media === mediaConnection;
	mediaConnection.on("close", () => current() && endCall("Call ended"));
	mediaConnection.on("error", (err) => {
		log.error("Call error:", err);
		if (current()) endCall("Call failed");
	});

	// PeerJS doesn't always fire "close" on the far side: watch ICE too
	const watchIce = () => {
		const pc = mediaConnection.peerConnection;
		if (!pc) return setTimeout(watchIce, 500);
		pc.addEventListener("iceconnectionstatechange", () => {
			if ((pc.iceConnectionState === "failed" || pc.iceConnectionState === "closed") && current()) {
				endCall("Connection lost");
			}
		});
	};
	watchIce();

	// Drop the placeholder as soon as the sender exists, if the camera is off
	setTimeout(syncCamSender, 0);
}

function attachCallData(conn) {
	callSession.conn = conn;
	conn.on("open", sendCallState);
	conn.on("data", (msg) => {
		if (!msg || typeof msg !== "object" || callSession.conn !== conn) return;
		if (msg.bye) return endCall("The other person hung up");
		if (typeof msg.cam === "boolean") {
			callSession.remoteCam = msg.cam;
			updateRemoteView();
		}
		if (typeof msg.screen === "boolean") {
			// A shared screen must be shown whole, never cropped
			CallUI.remote.classList.toggle("screen", msg.screen);
		}
		if (typeof msg.mic === "boolean") {
			CallUI.muted.classList.toggle("hidden", msg.mic);
		}
	});
	conn.on("close", () => {
		if (callSession.conn === conn) endCall("Call ended");
	});
}

function peerOptions(iceConfig) {
	return { ...SIGNALING, debug: DEBUG ? 2 : 0, config: iceConfig };
}

async function startCallHost(withVideo) {
	switchView("call");
	callSession.role = "host";
	callSession.facing = "user";
	CallUI.lobby.classList.add("hidden");
	CallUI.controls.classList.remove("hidden");
	CallUI.cardTitle.textContent = t(withVideo ? "Video call" : "Audio call");
	CallUI.card.classList.remove("hidden");
	resetCallStage("Waiting for someone to join…");
	updateStatus("Starting call…");

	await setupCallMedia(withVideo);

	const id = generatePeerId("call");
	CallUI.code.textContent = id;
	peer = new Peer(id, peerOptions(baseIceConfig()));
	const iceReady = armIce(peer);

	peer.on("open", () => {
		updateStatus("Waiting for the other person");
		const qr = document.getElementById("call-qrcode");
		qr.innerHTML = "";
		new QRCode(qr, {
			text: `${window.location.origin}${window.location.pathname}#${id}`,
			width: 180,
			height: 180,
			colorDark: "#000000",
			colorLight: "#ffffff",
			correctLevel: QRCode.CorrectLevel.M
		});
	});

	// 1 to 1: anyone else knocking while we're busy is turned away
	peer.on("call", async (incoming) => {
		if (callSession.media) return incoming.close();
		await iceReady;
		if (callSession.media) return incoming.close();
		incoming.answer(negotiationStream());
		attachCallMedia(incoming);
	});
	peer.on("connection", (conn) => {
		if (callSession.conn && callSession.conn.open) return conn.close();
		attachCallData(conn);
	});
	peer.on("disconnected", () => { if (!peer.destroyed) peer.reconnect(); });
	peer.on("error", (err) => {
		log.error("Call peer error:", err.type);
		showToast("Connection error: " + err.type);
	});
}

function openJoinLobby(targetId) {
	switchView("call");
	callSession.role = "joiner";
	CallUI.card.classList.add("hidden");
	CallUI.controls.classList.add("hidden");
	CallUI.lobbyCode.textContent = targetId;
	CallUI.lobby.dataset.target = targetId;
	CallUI.lobby.classList.remove("hidden");
	resetCallStage("Connecting…");
	updateStatus("Ready to join");
}

async function joinCall(withVideo) {
	const targetId = CallUI.lobby.dataset.target;
	CallUI.lobby.classList.add("hidden");
	CallUI.controls.classList.remove("hidden");
	callSession.facing = "user";
	updateStatus("Connecting…");

	await setupCallMedia(withVideo);

	peer = new Peer(peerOptions(baseIceConfig()));
	const iceReady = armIce(peer);
	peer.on("open", async () => {
		await iceReady;
		attachCallMedia(peer.call(targetId, negotiationStream()));
		attachCallData(peer.connect(targetId, { reliable: true }));
		callSession.timeout = setTimeout(() => {
			if (!CallUI.remote.srcObject) endCall("No answer: check the code, or the call has ended");
		}, 15000);
	});
	peer.on("error", (err) => {
		log.error("Join error:", err.type);
		endCall(err.type === "peer-unavailable" ? "That call doesn't exist (anymore)" : "Connection error: " + err.type);
	});
}

// Ends the conversation. The host keeps its code and waits for the next
// caller; the joiner goes home.
function endCall(reason) {
	if (!callSession.role) return;
	clearTimeout(callSession.timeout);
	stopAdaptiveBitrate();
	const media = callSession.media, conn = callSession.conn;
	callSession.media = null;
	callSession.conn = null;
	if (conn && conn.open) {
		try { conn.send({ bye: true }); } catch (e) { /* closing anyway */ }
	}
	setTimeout(() => {
		if (media) media.close();
		if (conn) conn.close();
	}, 100);

	if (reason) showToast(reason);
	endRoutes();

	if (callSession.role === "host" && peer && !peer.destroyed) {
		resetCallStage("Waiting for someone to join…");
		CallUI.card.classList.remove("hidden");
		updateStatus("Waiting for the other person");
	} else {
		leaveCall();
	}
}

// Full teardown: release camera/mic, drop the peer, back to the menu
function leaveCall() {
	endRoutes();
	const role = callSession.role;
	callSession.role = null;
	clearTimeout(callSession.timeout);
	stopAdaptiveBitrate();
	[callSession.mic, callSession.cam, callSession.placeholder, callSession.silence].forEach((t) => t && t.stop());
	Object.assign(callSession, { media: null, conn: null, mic: null, cam: null, source: null, prevSource: null, placeholder: null, silence: null, remoteCam: true });
	CallUI.remote.classList.remove("screen");
	if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
	CallUI.remote.srcObject = null;
	CallUI.self.srcObject = null;
	// Give the "bye" message a moment to leave before tearing the peer down
	const oldPeer = peer;
	if (oldPeer && role) setTimeout(() => oldPeer.destroy(), 200);
	releaseWakeLock();
	updateStatus("Disconnected");
	switchView("selection");
}

async function setCallSource(kind) {
	let track = null;
	try {
		if (kind === "camera") track = await openCallCamera();
		else if (kind === "screen") track = await openScreenTrack();
	} catch (err) {
		log.error("Source switch failed:", err.name);
		return sourceError(kind, err);
	}

	if (callSession.cam) callSession.cam.stop(); // releases the hardware, camera light goes off
	if (kind === "screen") callSession.prevSource = callSession.source;
	callSession.cam = track;
	callSession.source = track ? kind : null;

	// The browser's own "Stop sharing" button: back to what we had before
	if (kind === "screen") {
		track.addEventListener("ended", () => {
			if (callSession.cam === track) setCallSource(callSession.prevSource || "off");
		});
	}

	await syncCamSender();
	const sender = callSender("video");
	if (sender && track) applyBitrateToSender(sender, ADAPT_LEVELS[adaptLevel][1]);
	showSelfView();
	refreshCallControls();
	sendCallState();
}

async function switchCallCamera() {
	if (callSession.source !== "camera") return;
	callSession.facing = callSession.facing === "user" ? "environment" : "user";
	const old = callSession.cam;
	try {
		old.stop(); // some phones can't open both cameras at once
		callSession.cam = await openCallCamera();
	} catch (err) {
		showToast("Could not switch camera");
		callSession.cam = null;
	}
	await syncCamSender();
	showSelfView();
	refreshCallControls();
	sendCallState();
}

function toggleCallMic() {
	if (!callSession.mic) return showToast("No microphone available");
	callSession.mic.enabled = !callSession.mic.enabled;
	refreshCallControls();
	sendCallState();
}

// ==========================================
// HOME: the block used last wears a living halo
// ==========================================
// A first-party cookie remembers which function was picked last (nothing
// else, never sent anywhere but here). That function's drawing gets a note
// and a halo: a small WebGL canvas behind it, drawing a glow that flows along
// the drawing's rounded edge (signed distance to a rounded box, modulated by noise along the
// perimeter). No WebGL: a CSS glow. Reduced motion: one still frame.

const PICK_COOKIE = "home_pick";
const PICK_KEYS = ["film", "watch", "video", "audio", "record", "join"];

function readPick() {
	const m = document.cookie.match(new RegExp(`(?:^|; )${PICK_COOKIE}=(\\w+)`));
	return m && PICK_KEYS.includes(m[1]) ? m[1] : null;
}

function savePick(key) {
	const secure = location.protocol === "https:" ? "; Secure" : "";
	document.cookie = `${PICK_COOKIE}=${key}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
}

function markPick() {
	const key = readPick();
	document.querySelectorAll(".opt.is-pref").forEach((el) => {
		el.classList.remove("is-pref");
		el.querySelector(".halo-css")?.classList.remove("halo-css");
		el.querySelector(".opt-note")?.remove();
	});
	const el = key && document.querySelector(`.opt[data-pick="${key}"]`);
	if (!el || el.classList.contains("hidden") || el.disabled) return Halo.attach(null);
	el.classList.add("is-pref");
	const art = el.querySelector(".opt-art");
	const note = document.createElement("span");
	note.className = "opt-note";
	note.setAttribute("aria-hidden", "true");
	note.innerHTML = `<span>${t("your usual")}</span>` +
		'<svg viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
		'<path d="M3 3c8 1 15 6 17 15M14 14l6 5 3-7"/></svg>';
	art.appendChild(note);
	Slides.show(el, false); // the home opens on the screen of the usual function
	Halo.attach(art);
}

// ==========================================
// HOME SCREENS: one per app, side by side
// ==========================================
// On phones and tablets the track is a native horizontal scroller with snap
// points, so touch swipes and trackpads work as they do everywhere. On top:
// the arrows, the dots, ← → on the keyboard, and the mouse wheel (one notch,
// one screen; a trackpad's inertia counts as one gesture). On desktop
// (DESKTOP, same breakpoint as style.css) all three screens sit side by side
// as columns: nothing slides, nothing is inert.

const Slides = (() => {
	const track = document.getElementById("home-slides");
	const dots = document.getElementById("slide-dots");
	const prev = document.getElementById("slide-prev");
	const next = document.getElementById("slide-next");
	const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const DESKTOP = window.matchMedia("(min-width: 960px)");
	let index = 0, wheelLock = 0;

	const list = () => [...track.querySelectorAll(".slide:not(.hidden)")];
	const at = () => Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));

	function go(i, smooth = true) {
		const slides = list();
		if (!slides.length) return;
		index = Math.max(0, Math.min(slides.length - 1, i));
		track.scrollTo({ left: slides[index].offsetLeft, behavior: smooth && !motion.matches ? "smooth" : "auto" });
		sync(index);
	}

	function sync(i = at()) {
		const slides = list();
		if (DESKTOP.matches) {
			slides.forEach((sl) => sl.removeAttribute("inert"));
			return;
		}
		index = Math.max(0, Math.min(slides.length - 1, i));
		[...dots.children].forEach((d, n) => d.setAttribute("aria-current", n === index ? "true" : "false"));
		prev.disabled = index === 0;
		next.disabled = index >= slides.length - 1;
		slides.forEach((sl, n) => sl.toggleAttribute("inert", n !== index)); // tab stays on the visible screen
	}

	function build() {
		dots.innerHTML = "";
		list().forEach((sl, n) => {
			const d = document.createElement("button");
			d.type = "button";
			d.setAttribute("aria-label", sl.querySelector("h1, h2").textContent);
			d.addEventListener("click", () => go(n));
			dots.appendChild(d);
		});
		document.querySelector(".pager").classList.toggle("hidden", list().length < 2);
		sync(index);
	}

	let ticking = false;
	track.addEventListener("scroll", () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => { ticking = false; sync(); });
	}, { passive: true });
	prev.addEventListener("click", () => go(index - 1));
	next.addEventListener("click", () => go(index + 1));

	document.addEventListener("keydown", (e) => {
		if (DESKTOP.matches || !views.selection.classList.contains("active") || e.altKey || e.ctrlKey || e.metaKey) return;
		if (e.target.closest("input, textarea, select")) return;
		if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
			e.preventDefault();
			go(index + (e.key === "ArrowRight" ? 1 : -1));
		}
	});

	track.addEventListener("wheel", (e) => {
		if (DESKTOP.matches || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // columns, or sideways already: native
		const slide = list()[index];
		const down = e.deltaY > 0;
		if (slide && (down ? slide.scrollTop + slide.clientHeight < slide.scrollHeight - 1 : slide.scrollTop > 0)) return; // let a tall screen scroll first
		e.preventDefault();
		const now = performance.now();
		if (now < wheelLock) {
			wheelLock = Math.max(wheelLock, now + 250); // still the same gesture
			return;
		}
		if (Math.abs(e.deltaY) < 4) return;
		wheelLock = now + 700;
		go(index + (down ? 1 : -1));
	}, { passive: false });

	window.addEventListener("resize", () => go(index, false));
	DESKTOP.addEventListener("change", () => go(index, false));

	return {
		go,
		build,
		show(el, smooth = true) {
			const i = list().indexOf(el.closest(".slide"));
			if (i >= 0) go(i, smooth);
		}
	};
})();

const Halo = (() => {
	const PAD = 64; // CSS px of glow around the drawing
	const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let canvas = null, gl = null, loc = null, target = null, raf = 0, failed = false;
	let size = { w: 0, h: 0, dpr: 1, r: 20 };
	const t0 = performance.now();

	const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
	const FRAG = `
		#ifdef GL_FRAGMENT_PRECISION_HIGH
		precision highp float;
		#else
		precision mediump float;
		#endif
		uniform vec2 uHalf;     // block half size, device px
		uniform vec2 uCenter;   // block center, device px
		uniform float uR, uDpr, uT, uPad;
		uniform vec3 uA, uB;

		float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
		float noise(vec2 p) {
			vec2 i = floor(p), f = fract(p);
			f = f * f * (3.0 - 2.0 * f);
			return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
			           mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
		}
		float fbm(vec2 p) {
			float v = 0.0, a = 0.5;
			for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
			return v;
		}
		float soft(vec2 p) { return 0.65 * noise(p) + 0.35 * noise(p * 2.03 + 17.1); } // no fine octaves: no streaks
		float sdBox(vec2 p, vec2 b, float r) {
			vec2 q = abs(p) - b + r;
			return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
		}
		void main() {
			vec2 p = gl_FragCoord.xy - uCenter;
			float d = sdBox(p, uHalf, uR) / uDpr;           // CSS px outside the edge
			float ang = atan(p.y / uHalf.y, p.x / uHalf.x);   // even speed on long sides
			// two noise fields travel around the edge in opposite directions,
			// sampled on circles so the loop has no seam where the angle wraps
			float a1 = ang + uT * 0.30, a2 = 2.0 * ang - uT * 0.45;
			float n = soft(vec2(cos(a1), sin(a1)) * 1.1 + uT * 0.06);
			float m = fbm(vec2(cos(a2), sin(a2)) * 2.4 + vec2(7.0, 3.0) + uT * 0.09);
			float reach = 8.0 + 30.0 * n * n * 1.6;
			float glow = exp(-max(d, 0.0) / reach) * (1.0 - smoothstep(uPad * 0.35, uPad, d)); // gone before the canvas edge
			float rim = exp(-abs(d) / 1.4) * (0.25 + 0.75 * m);
			float breathe = 0.86 + 0.14 * sin(uT * 1.25);
			float hue = 0.5 + 0.5 * sin(ang + uT * 0.55 + n * 2.0); // colour drifts slowly round the block
			vec3 col = mix(uA, uB, smoothstep(0.15, 0.85, hue));
			float a = clamp(glow * 0.62 * breathe + rim * 0.85, 0.0, 1.0) * smoothstep(-3.0, 0.0, d);
			gl_FragColor = vec4(col * a, a);
		}`;

	function init() {
		canvas = document.createElement("canvas");
		canvas.className = "halo";
		canvas.setAttribute("aria-hidden", "true");
		gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
		if (!gl) return false;
		const shader = (type, src) => {
			const sh = gl.createShader(type);
			gl.shaderSource(sh, src);
			gl.compileShader(sh);
			return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
		};
		const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
		if (!vs || !fs) return false;
		const prog = gl.createProgram();
		gl.attachShader(prog, vs);
		gl.attachShader(prog, fs);
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
		gl.useProgram(prog);
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
		const p = gl.getAttribLocation(prog, "p");
		gl.enableVertexAttribArray(p);
		gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
		loc = {};
		["uHalf", "uCenter", "uR", "uDpr", "uT", "uPad", "uA", "uB"].forEach((n) => (loc[n] = gl.getUniformLocation(prog, n)));
		gl.uniform3f(loc.uA, 0.388, 0.4, 0.945);  // #6366f1
		gl.uniform3f(loc.uB, 0.063, 0.725, 0.506); // #10b981
		canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); });
		return true;
	}

	// Follow the block: it moves while it animates in and on hover
	function place() {
		const grid = target.parentElement;
		if (canvas.parentElement !== grid) grid.append(canvas); // last: keeps the blocks' :nth-child
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = target.offsetWidth, h = target.offsetHeight;
		const g = grid.getBoundingClientRect(), r = target.getBoundingClientRect();
		canvas.style.left = `${r.left - g.left - PAD}px`;
		canvas.style.top = `${r.top - g.top - PAD}px`;
		if (w !== size.w || h !== size.h || dpr !== size.dpr) {
			size = { w, h, dpr, r: parseFloat(getComputedStyle(target).borderTopLeftRadius) || 20 };
			canvas.style.width = `${w + PAD * 2}px`;
			canvas.style.height = `${h + PAD * 2}px`;
			canvas.width = Math.round((w + PAD * 2) * dpr);
			canvas.height = Math.round((h + PAD * 2) * dpr);
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(loc.uHalf, (w / 2) * dpr, (h / 2) * dpr);
			gl.uniform2f(loc.uCenter, canvas.width / 2, canvas.height / 2);
			gl.uniform1f(loc.uR, size.r * dpr);
			gl.uniform1f(loc.uDpr, dpr);
			gl.uniform1f(loc.uPad, PAD);
		}
	}

	function draw(now) {
		place();
		gl.uniform1f(loc.uT, motion.matches ? 4.0 : (now - t0) / 1000);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	}

	function frame(now) {
		raf = 0;
		if (!target || !views.selection.classList.contains("active") || document.hidden) return;
		draw(now);
		if (!motion.matches) raf = requestAnimationFrame(frame);
	}

	function start() {
		if (!raf) raf = requestAnimationFrame(frame);
	}

	function stop() {
		cancelAnimationFrame(raf);
		raf = 0;
	}

	document.addEventListener("visibilitychange", start);
	window.addEventListener("resize", start); // a still frame (reduced motion) must follow too
	motion.addEventListener("change", start);

	return {
		attach(el) {
			target = el;
			if (!el) {
				stop();
				if (canvas) canvas.classList.remove("on");
				return;
			}
			if (!gl && !failed && !init()) failed = true;
			if (failed) return el.classList.add("halo-css");
			start();
			requestAnimationFrame(() => canvas.classList.add("on"));
		}
	};
})();

// ==========================================
// UPDATES
// ==========================================
// Every build has a number (bin/build.sh: config.js and version.json). iOS
// keeps home-screen apps alive for days and caches without being told to, so
// the app asks for version.json (never cached) when it starts and whenever it
// comes back to the foreground. A newer build: reload, under a new URL so the
// page itself can't come from the cache. Only from the home screen, never
// in the middle of a call.

const APP_VERSION = CONFIG.version || "";
document.getElementById("app-version").textContent = APP_VERSION && `v${APP_VERSION}`;

async function checkForUpdate() {
	if (!APP_VERSION || !views.selection.classList.contains("active")) return;
	try {
		const res = await fetch("./version.json", { cache: "no-store" });
		if (!res.ok) return;
		const { version } = await res.json();
		if (!version || version === APP_VERSION) return;
		if (new URLSearchParams(location.search).get("v") === version) return; // tried already: don't loop
		log.info("New build", version, "replacing", APP_VERSION);
		location.replace(`${location.pathname}?v=${encodeURIComponent(version)}${location.hash}`);
	} catch (err) {
		log.debug("Update check failed:", err.message);
	}
}
checkForUpdate();
document.addEventListener("visibilitychange", () => {
	if (!document.hidden) checkForUpdate();
});

document.querySelectorAll("button.opt[data-pick]").forEach((btn) =>
	btn.addEventListener("click", () => savePick(btn.dataset.pick))
);

// ==========================================
// EVENT LISTENERS
// ==========================================

document
	.getElementById("btn-broadcaster")
	.addEventListener("click", startBroadcaster);
document.getElementById("btn-viewer").addEventListener("click", startViewer);
document
	.getElementById("btn-local")
	.addEventListener("click", startLocalRecorder);

document.getElementById("btn-copy-code").addEventListener("click", () => {
	const peerId = UI.pairingCode.textContent;
	const url = `${window.location.origin}${window.location.pathname}#${peerId}`;
	navigator.clipboard.writeText(url);
	showToast("Link copied to clipboard!");
});

document.getElementById("bitrate-select").addEventListener("change", (e) => {
	autoBitrate = e.target.value === "auto";
	if (autoBitrate) {
		adaptSamples = [];
		showToast("Adaptive bitrate on");
		return;
	}
	currentBitrate = parseInt(e.target.value);
	log.debug("Bitrate changed to:", currentBitrate, "kbps");
	if (relayActive && currentBitrate > RELAY_MAX_KBPS) {
		showToast(`Relayed connection: capped at ${kbpsLabel(RELAY_MAX_KBPS)}`);
	}

	// Apply to active call if exists
	if (currentCall && currentCall.peerConnection) {
		const sender = currentCall.peerConnection.getSenders().find(s => s.track && s.track.kind === "video");
		if (sender) {
			applyBitrateToSender(sender);
			showToast(`Bitrate updated to ${kbpsLabel(effectiveKbps(currentBitrate))}`);
		}
	}
});

document.getElementById("framerate-select").addEventListener("change", async (e) => {
	currentFramerate = parseInt(e.target.value);
	log.debug("Framerate changed to:", currentFramerate, "fps");

	// Apply to local stream
	if (localStream) {
		const videoTrack = localStream.getVideoTracks()[0];
		if (videoTrack) {
			try {
				await videoTrack.applyConstraints({
					frameRate: { ideal: currentFramerate }
				});
				showToast(`Framerate updated to ${currentFramerate} fps`);
			} catch (err) {
				log.error("Failed to apply framerate:", err);
				showToast("Failed to update framerate");
			}
		}
	}
});

// Image filter sliders
const FILTER_INPUTS = {
	brightness: document.getElementById("filter-brightness"),
	contrast: document.getElementById("filter-contrast"),
	grayscale: document.getElementById("filter-grayscale")
};

function syncFilterOutputs() {
	Object.entries(FILTER_INPUTS).forEach(([key, input]) => {
		filters[key] = parseInt(input.value, 10) / 100;
		const out = document.querySelector(`output[data-for="${input.id}"]`);
		if (out) out.textContent = `${input.value}%`;
	});
}

Object.values(FILTER_INPUTS).forEach((input) =>
	input.addEventListener("input", () => {
		syncFilterOutputs();
		updateFilters();
	})
);

document.getElementById("btn-reset-filters").addEventListener("click", () => {
	FILTER_INPUTS.brightness.value = 100;
	FILTER_INPUTS.contrast.value = 100;
	FILTER_INPUTS.grayscale.value = 0;
	syncFilterOutputs();
	updateFilters();
});

// Pairing card collapse / expand
document.getElementById("btn-collapse-card").addEventListener("click", () => showPairingCard(false));
UI.pairingPill.addEventListener("click", () => showPairingCard(true));

// Speaker: the viewer's push-to-talk voice on the camera phone
document.getElementById("btn-toggle-speaker").addEventListener("click", (e) => {
	const btn = e.currentTarget;
	UI.talkbackAudio.muted = !UI.talkbackAudio.muted;
	btn.classList.toggle("active", !UI.talkbackAudio.muted);
	setIcon(btn, UI.talkbackAudio.muted ? "volume-x" : "volume-2");
	showToast(UI.talkbackAudio.muted ? "Speaker off" : "Speaker on");
});

document.getElementById("btn-toggle-camera").addEventListener("click", (e) => {
	openSourceMenu(e.currentTarget, broadcastSource, setBroadcastSource);
});

document.getElementById("btn-toggle-mic").addEventListener("click", (e) => {
	const btn = e.currentTarget;
	if (localStream) {
		const audioTrack = localStream.getAudioTracks()[0];
		if (audioTrack) {
			audioTrack.enabled = !audioTrack.enabled;
			btn.classList.toggle("active", audioTrack.enabled);
			setIcon(btn, audioTrack.enabled ? "mic" : "mic-off");
		}
	}
});

document.getElementById("btn-switch-camera").addEventListener("click", () => {
	currentFacingMode =
		currentFacingMode === "environment" ? "user" : "environment";
	initCamera();
});

document.getElementById("btn-lock-focus").addEventListener("click", async (e) => {
	const btn = e.currentTarget;
	if (!localStream) return;

	const videoTrack = localStream.getVideoTracks()[0];
	if (!videoTrack) return;

	try {
		const capabilities = videoTrack.getCapabilities();
		if (!capabilities.focusMode || !capabilities.focusMode.includes("manual")) {
			showToast("Focus lock not supported on this device");
			return;
		}

		focusLocked = !focusLocked;
		await videoTrack.applyConstraints({
			advanced: [{ focusMode: focusLocked ? "manual" : "continuous" }]
		});

		btn.classList.toggle("active", focusLocked);
		showToast(focusLocked ? "Focus locked" : "Focus unlocked");
	} catch (err) {
		log.error("Focus lock error:", err);
		showToast("Failed to lock focus");
	}
});

document.getElementById("btn-lock-exposure").addEventListener("click", async (e) => {
	const btn = e.currentTarget;
	if (!localStream) return;

	const videoTrack = localStream.getVideoTracks()[0];
	if (!videoTrack) return;

	try {
		const capabilities = videoTrack.getCapabilities();
		if (!capabilities.exposureMode || !capabilities.exposureMode.includes("manual")) {
			showToast("Exposure lock not supported on this device");
			return;
		}

		exposureLocked = !exposureLocked;
		await videoTrack.applyConstraints({
			advanced: [{ exposureMode: exposureLocked ? "manual" : "continuous" }]
		});

		btn.classList.toggle("active", exposureLocked);
		showToast(exposureLocked ? "Exposure locked" : "Exposure unlocked");
	} catch (err) {
		log.error("Exposure lock error:", err);
		showToast("Failed to lock exposure");
	}
});

document
	.getElementById("btn-stop-broadcast")
	.addEventListener("click", stopBroadcaster);

// Viewer Controls
document
	.getElementById("btn-connect")
	.addEventListener("click", connectToCamera);
UI.inputPeerId.addEventListener("keypress", (e) => {
	if (e.key === "Enter") connectToCamera();
});

document.getElementById("btn-stop-viewing").addEventListener("click", () => {
	disconnectViewer();
	if (peer) peer.destroy();
	switchView("selection");
});

// Audio toggle for viewer
function toggleViewerAudio() {
	const video = UI.remoteVideo;
	const btn = document.getElementById("btn-toggle-audio");
	const overlay = document.querySelector("#remote-video-container .video-overlay");

	video.muted = !video.muted;

	setIcon(btn, video.muted ? "volume-x" : "volume-2");
	btn.title = t(video.muted ? "Unmute Audio" : "Mute Audio");
	btn.classList.toggle("active", !video.muted);
	if (overlay) overlay.classList.toggle("hidden", !video.muted);
}

document.getElementById("btn-toggle-audio").addEventListener("click", toggleViewerAudio);

// Unmute hint button (in overlay)
document.getElementById("btn-unmute-hint").addEventListener("click", () => {
	toggleViewerAudio();
});

document.getElementById("btn-fullscreen").addEventListener("click", () => {
	if (UI.remoteVideoContainer.requestFullscreen) {
		UI.remoteVideoContainer.requestFullscreen();
	} else if (UI.remoteVideoContainer.webkitRequestFullscreen) {
		/* Safari */
		UI.remoteVideoContainer.webkitRequestFullscreen();
	}
});

// Push-to-talk (hold). Space bar works too on desktop.
UI.btnTalk.addEventListener("pointerdown", (e) => {
	e.preventDefault();
	UI.btnTalk.setPointerCapture(e.pointerId);
	startTalking();
});
["pointerup", "pointercancel", "lostpointercapture"].forEach((evt) =>
	UI.btnTalk.addEventListener(evt, stopTalking)
);
UI.btnTalk.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("keydown", (e) => {
	if (e.code === "Space" && !e.repeat && e.target === document.body && UI.remoteVideo.srcObject) {
		e.preventDefault();
		startTalking();
	}
});
document.addEventListener("keyup", (e) => {
	if (e.code === "Space") stopTalking();
});

// Call controls
document.getElementById("btn-call-video").addEventListener("click", () => startCallHost(true));
document.getElementById("btn-call-audio").addEventListener("click", () => startCallHost(false));
document.getElementById("btn-join-video").addEventListener("click", () => joinCall(true));
document.getElementById("btn-join-audio").addEventListener("click", () => joinCall(false));
CallUI.btnMic.addEventListener("click", toggleCallMic);
CallUI.btnCam.addEventListener("click", (e) => openSourceMenu(e.currentTarget, callSession.source || "off", setCallSource));
function toggleFullscreen(el) {
	if (document.fullscreenElement) return document.exitFullscreen().catch(() => {});
	if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
	else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); // Safari
}
document.getElementById("btn-call-fullscreen").addEventListener("click", () => toggleFullscreen(views.call));
CallUI.remote.addEventListener("dblclick", () => toggleFullscreen(views.call));
UI.remoteVideo.addEventListener("dblclick", () => toggleFullscreen(UI.remoteVideoContainer));
CallUI.btnSwitch.addEventListener("click", switchCallCamera);
CallUI.btnSpeaker.addEventListener("click", () => {
	CallUI.remote.muted = !CallUI.remote.muted;
	CallUI.btnSpeaker.classList.toggle("active", !CallUI.remote.muted);
	setIcon(CallUI.btnSpeaker, CallUI.remote.muted ? "volume-x" : "volume-2");
});
CallUI.sound.addEventListener("click", playRemote);
document.getElementById("btn-call-hangup").addEventListener("click", () => {
	endCall(null);
	leaveCall();
});
document.getElementById("btn-call-copy").addEventListener("click", () => {
	const url = `${window.location.origin}${window.location.pathname}#${CallUI.code.textContent}`;
	navigator.clipboard.writeText(url);
	showToast("Call link copied!");
});

// Local Recorder Controls
document
	.getElementById("btn-local-camera")
	.addEventListener("click", () => setupLocalMedia("camera"));
document
	.getElementById("btn-local-screen")
	.addEventListener("click", () => setupLocalMedia("screen"));
document
	.getElementById("btn-local-start-record")
	.addEventListener("click", startRecording);
document
	.getElementById("btn-local-stop-record")
	.addEventListener("click", stopRecording);
document
	.getElementById("btn-local-download")
	.addEventListener("click", downloadRecording);
document
	.getElementById("btn-local-discard")
	.addEventListener("click", resetLocalState);
document.getElementById("btn-local-close").addEventListener("click", () => {
	resetLocalState();
	switchView("selection");
	updateStatus("Disconnected");
});

lucide.createIcons();

// Connectivity check: Test PeerJS server availability
let peerServerAvailable = true;

async function checkPeerServerConnectivity() {
	try {
		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(), 3000);

		// Not /peers: discovery is disabled server-side, so it always answers 401
		const response = await fetch(`${SIGNALING_URL}/`, {
			signal: controller.signal,
			cache: 'no-store'
		});
		clearTimeout(timeoutId);

		peerServerAvailable = response.ok;
	} catch (err) {
		log.debug("PeerJS server unreachable:", err.message);
		peerServerAvailable = false;
	}

	const viewerBtn = document.getElementById("btn-viewer");
	if (!peerServerAvailable) {
		viewerBtn.disabled = true;
		viewerBtn.style.opacity = "0.4";
		viewerBtn.style.cursor = "not-allowed";
		viewerBtn.title = t("Requires internet connection to PeerJS server");
		showToast("Viewer mode unavailable: PeerJS server unreachable");
	} else {
		viewerBtn.disabled = false;
		viewerBtn.style.opacity = "1";
		viewerBtn.style.cursor = "pointer";
		viewerBtn.title = "";
	}

	log.debug("PeerJS server available:", peerServerAvailable);
}

// Check connectivity on page load
checkPeerServerConnectivity();

// Recheck on online/offline events
window.addEventListener('online', checkPeerServerConnectivity);
window.addEventListener('offline', () => {
	peerServerAvailable = false;
	const viewerBtn = document.getElementById("btn-viewer");
	viewerBtn.disabled = true;
	viewerBtn.style.opacity = "0.4";
	viewerBtn.style.cursor = "not-allowed";
	showToast("Offline: Viewer mode disabled");
});

// Hash-based routing:
//   #cam-xxxx  -> open viewer and connect (QR codes / shared links)
//   #camera, #viewer, #record -> open that mode directly (landing page buttons)
// Apps switched off in .env (APP_LIVE, APP_VIDEOCALL, APP_AUDIOCALL,
// APP_EDITOR): their tiles disappear and their links stop working.
function applyAppFlags() {
	const show = (id, on) => document.getElementById(id).classList.toggle("hidden", !on);
	const calls = APPS.videocall || APPS.audiocall;
	show("btn-broadcaster", APPS.live);
	show("btn-viewer", APPS.live);
	show("btn-call-video", APPS.videocall);
	show("btn-call-audio", APPS.audiocall);
	show("btn-local", APPS.editor);
	show("slide-live", APPS.live);
	show("slide-call", calls);
	show("slide-record", APPS.editor);
	show("home-join", APPS.live || calls);
	show("btn-join-video", APPS.videocall);
	show("btn-join-audio", APPS.audiocall);
	show("btn-call-cam", APPS.videocall); // audio-only deployments never send video
	document.getElementById("home-code").placeholder =
		[APPS.live && "cam-…", calls && "call-…"].filter(Boolean).join(` ${t("or")} `);
	Slides.build();
}

// Home "Join with a code" field (header): takes a bare code or a whole shared link,
// then goes where the link would have gone
document.getElementById("home-join").addEventListener("submit", (e) => {
	e.preventDefault();
	const input = document.getElementById("home-code");
	const m = input.value.match(/\b(cam|call)-[a-z0-9]{4,16}\b/i);
	if (!m) {
		showToast("That doesn't look like a code. They start with cam- or call-");
		input.focus();
		return;
	}
	input.value = "";
	savePick("join");
	history.replaceState(null, "", "#" + m[0].toLowerCase());
	routeFromHash();
});

function routeFromHash() {
	const hash = window.location.hash.substring(1);
	const allowed = {
		camera: APPS.live, viewer: APPS.live, record: APPS.editor,
		videocall: APPS.videocall, audiocall: APPS.audiocall
	};
	if (hash in allowed && !allowed[hash]) return;
	if (/^cam-/i.test(hash) && !APPS.live) return;
	if (/^call-/i.test(hash) && !APPS.videocall && !APPS.audiocall) return;

	if (/^cam-[a-z0-9]{4,16}$/i.test(hash)) {
		log.debug("Auto-connecting to:", hash);
		pendingTargetId = hash;
		startViewer();
	} else if (hash === "camera") {
		startBroadcaster();
	} else if (hash === "viewer") {
		startViewer();
	} else if (hash === "record") {
		startLocalRecorder();
	} else if (hash === "videocall") {
		startCallHost(true);
	} else if (hash === "audiocall") {
		startCallHost(false);
	} else if (/^call-[a-z0-9]{4,16}$/i.test(hash)) {
		openJoinLobby(hash);
	}
}

translateDom();
applyAppFlags();
markPick();
document.getElementById("lang-switch").addEventListener("click", () => setLang(LANG === "fr" ? "en" : "fr"));
window.addEventListener("load", routeFromHash);

// Service Worker: DISABLED. An earlier one intercepted the PeerJS signaling
// WebSocket. Unregister any worker left over from earlier versions.
if ("serviceWorker" in navigator) {
	navigator.serviceWorker.getRegistrations().then((registrations) => {
		for (let registration of registrations) {
			log.debug("Unregistering SW:", registration.scope);
			registration.unregister();
		}
	});
}
