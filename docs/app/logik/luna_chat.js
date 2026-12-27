// Freunde-Chat: gleiche Verschlüsselung und gleiches Postfach (ntfy.sh) wie luna_chat.py am PC
import { sha256, hex, b64, unb64 } from "./py.js";
// PC_SERVER: Strecke Handy <-> PC (ntfy.sh nimmt keine Nachrichten von fremden Web-Apps an). Auf ntfy.sh wird nur gelesen.
export const SERVER = "https://ntfy.sh", PC_SERVER = "https://ntfy.adminforge.de", MAX_TEXT = 1000, WECKER = "https://luna-klingel.iljagaag99.workers.dev", ONLINE_FOR = 20 * 60, HEARTBEAT = 15 * 60, MAX_BODY = 3900;
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", enc = new TextEncoder(), dec = new TextDecoder();
export const now = () => Date.now() / 1000;

export function new_pin() {
  const s = [...crypto.getRandomValues(new Uint8Array(12))].map(x => ALPH[x & 31]).join("");
  return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8);
}
export function norm_pin(p) {
  p = [...String(p ?? "").toUpperCase()].filter(c => ALPH.includes(c)).join("");
  return p.length === 12 ? p.slice(0, 4) + "-" + p.slice(4, 8) + "-" + p.slice(8) : null;
}
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
function hmac(key, msg) {
  const k = new Uint8Array(64); k.set(key.length > 64 ? sha256(key) : key);
  return sha256(cat(k.map(x => x ^ 0x5c), sha256(cat(k.map(x => x ^ 0x36), msg))));
}
const cache = new Map();
export async function keys(pin) {
  pin = norm_pin(pin);
  if (!cache.has(pin)) cache.set(pin, (async () => {
    const base = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
    const k = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("luna-chat-v1"), iterations: 60000 }, base, 768));
    return { topic: "luna-" + hex(sha256(cat(enc.encode("topic"), k.slice(0, 32)))).slice(0, 40), ek: k.slice(32, 64), mk: k.slice(64) };
  })());
  return cache.get(pin);
}
/** Eigener Kanal für etwas anderes als Chat-Nachrichten (z. B. "presence", "farm", "handy-pc"). */
export const sub = async (pin, what) => "luna-" + hex(sha256(cat(enc.encode(what), (await keys(pin)).ek))).slice(0, 40);

function crypt(key, nonce, data) {
  const out = new Uint8Array(data.length), ctr = new Uint8Array(8), v = new DataView(ctr.buffer);
  for (let i = 0; i * 32 < data.length; i++) {
    v.setUint32(4, i); const s = hmac(key, cat(nonce, ctr));
    for (let j = 0; j < 32 && i * 32 + j < data.length; j++) out[i * 32 + j] = data[i * 32 + j] ^ s[j];
  }
  return out;
}
export async function seal(pin, obj) {
  const { ek, mk } = await keys(pin), nonce = crypto.getRandomValues(new Uint8Array(16)), ct = crypt(ek, nonce, enc.encode(JSON.stringify(obj)));
  return b64(cat(new Uint8Array([1]), nonce, ct, hmac(mk, cat(nonce, ct)).slice(0, 16)));
}
export async function unseal(pin, text) {
  try {
    const raw = unb64(text); if (raw[0] !== 1 || raw.length < 34) return null;
    const { ek, mk } = await keys(pin), nonce = raw.slice(1, 17), ct = raw.slice(17, -16), tag = raw.slice(-16), t = hmac(mk, cat(nonce, ct));
    let d = 0; for (let i = 0; i < 16; i++) d |= t[i] ^ tag[i];
    return d ? null : JSON.parse(dec.decode(crypt(ek, nonce, ct)));
  } catch { return null; }
}
// ------------------------------------------------------------------ Netz
export class NetError extends Error { constructor(st) { super(st === 429 ? "Zu viele Nachrichten – der kostenlose Dienst macht eine Pause." : "Keine Verbindung."); this.status = st; } }
export async function post(topic, body) {
  let r; try { r = await fetch(PC_SERVER + "/" + topic, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }); } catch { throw new NetError(0); }
  if (!r.ok) throw new NetError(r.status);
}
export async function poll(topic, since) {
  let r; try { r = await fetch(`${SERVER}/${topic}/json?poll=1&since=${encodeURIComponent(since)}`); } catch { throw new NetError(0); }
  if (!r.ok) throw new NetError(r.status);
  const out = []; for (const l of (await r.text()).split("\n")) { try { const e = JSON.parse(l); if (e.event === "message") out.push(e); } catch { /* leere Zeile */ } }
  return out;
}
export async function latest(pin, topic, type, since = "latest") {
  let b = null; for (const e of await poll(topic, since)) { const m = await unseal(pin, e.message); if (m && m.type === type && (!b || (m.ts || 0) >= (b.ts || 0))) b = m; }
  return b;
}
export async function fetchBox(pin, since) {
  const out = []; let last = since;
  for (const e of await poll((await keys(pin)).topic, since)) {
    last = e.id ?? last; const m = await unseal(pin, e.message);
    if (m && m.v === 1 && norm_pin(m.from) && String(m.text ?? "").trim()) out.push({ ...m, id: e.id });
  }
  return [out, last];
}
export const getPresence = async pin => latest(pin, await sub(pin, "presence"), "presence");
export const isOnline = p => !!p && p.state === "online" && now() - p.ts < ONLINE_FOR;
export const b64url = b => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), unb64url = s => unb64(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - s.length % 4) % 4));
// ------------------------------------------------------------------ Packen (wie zlib am PC)
async function pipe(b, s) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer()); }
export const zip = async obj => b64(await pipe(enc.encode(JSON.stringify(obj)), new CompressionStream("deflate")));
export const unzip = async z => JSON.parse(dec.decode(await pipe(unb64(z), new DecompressionStream("deflate"))));
