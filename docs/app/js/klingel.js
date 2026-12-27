// Benachrichtigungen ohne PC: Das Handy gibt der Luna-Klingel (kleiner Server, Luna-Klingel/server.js) vor dem Schließen
// einen Zettel mit Uhrzeiten und Texten. Die Texte verschlüsselt das Handy selbst, der Server kann sie nicht lesen.
import * as C from "../logik/luna_chat.js";
import { toJS } from "../logik/py.js";
const enc = new TextEncoder(), jetzt = () => Math.floor(Date.now() / 1000), STD = 3600, HUNGER_STD = 12;
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };

/** Nachricht nur für dieses Handy verschlüsseln (RFC 8291) – Gegenstück: luna_push.verschluesseln */
export async function verschluesseln(o, p, a) {
  const S = crypto.subtle, P = { name: "ECDH", namedCurve: "P-256" }, ua = C.unb64url(p), ich = await S.generateKey(P, true, ["deriveBits"]), roh = new Uint8Array(await S.exportKey("raw", ich.publicKey)), salz = crypto.getRandomValues(new Uint8Array(16));
  const geheim = await S.deriveBits({ name: "ECDH", public: await S.importKey("raw", ua, P, false, []) }, ich.privateKey, 256);
  const hkdf = async (ikm, salt, info, n) => new Uint8Array(await S.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await S.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));
  const ikm = await hkdf(geheim, C.unb64url(a), cat(enc.encode("WebPush: info\0"), ua, roh), 32), key = await hkdf(ikm, salz, enc.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(ikm, salz, enc.encode("Content-Encoding: nonce\0"), 12);
  const ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, await S.importKey("raw", key, "AES-GCM", false, ["encrypt"]), cat(enc.encode(JSON.stringify(o)), new Uint8Array([2]))));
  return C.b64url(cat(salz, new Uint8Array([0, 0, 16, 0, 65]), roh, ct));
}
/** Hunger, Ernte und Sehnsucht melden sich nur von 8 bis 22 Uhr; nachts wartet Luna bis 8. */
export function tagsueber(ts) { const d = new Date(ts * 1000), h = d.getHours(); if (h >= 8 && h < 22) return ts; if (h >= 22) d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return Math.floor(d / 1000); }

export class Klingel {
  constructor(app) { this.a = app; }
  get an() { return !!this.a.d.glockeAn && Notification.permission === "granted"; }
  async ruf(weg, o) {
    let r; try { r = await fetch(C.WECKER + weg, o ? { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) } : {}); } catch { throw new Error("Lunas Klingel ist gerade nicht erreichbar. Hast du Internet?"); }
    if (!r.ok) throw new Error("Lunas Klingel hat gerade ein Problem. Versuch es später nochmal."); return r.json();
  }
  /** Browser anmelden (fragt beim ersten Mal nach der Erlaubnis) und den ersten Zettel abgeben. */
  async anmelden(test) {
    if (await Notification.requestPermission() !== "granted") throw new Error("Du hast Benachrichtigungen nicht erlaubt.");
    const { key } = await this.ruf("/"), reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, n) => setTimeout(() => n(new Error("Luna ist noch nicht fertig geladen. Schließ die App und versuch's nochmal.")), 12e3))]); let s = await reg.pushManager.getSubscription();
    if (s && (!s.options.applicationServerKey || C.b64url(new Uint8Array(s.options.applicationServerKey)) !== key)) { await s.unsubscribe(); s = null; }
    if (!s) try { s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: C.unb64url(key) }); } catch (e) { console.warn(e); throw new Error("Dein Browser konnte sich nicht für Benachrichtigungen anmelden."); }
    const d = this.a.d, j = s.toJSON(), neu = !d.glockeAn; d.wecker = { s: d.wecker?.s ?? [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, "0")).join(""), abo: { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth } };
    d.glockeAn = true; try { await this.zettel(test); } catch (e) { if (neu) d.glockeAn = false; delete d.wecker.ok; this.a.save(); throw e; }
    d.wecker.ok = 1; if (neu) this.a.zaehle("push_on"); this.a.save();
  }
  async abmelden() {
    const w = this.a.d.wecker; this.a.d.glockeAn = false; if (w) { this.ruf("/aus", { s: w.s }).catch(() => { }); delete this.a.d.wecker; } this.a.save();
    try { const r = await navigator.serviceWorker?.getRegistration(); await (await r?.pushManager?.getSubscription())?.unsubscribe(); } catch (e) { console.warn(e); }
  }
  /** Beim Start: wer noch über den PC gemeldet war, wechselt leise. Sonst Adresse prüfen und den Zettel erneuern. */
  async start() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window) || !this.an) return;
    try { const s = this.a.d.wecker?.ok && await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (s && s.endpoint === this.a.d.wecker.abo.e) await this.zettel(); else await this.anmelden(); } catch (e) { console.warn(e); }
  }
  /** Was Luna wann sagen soll, falls die App ab jetzt zu bleibt. */
  zeiten() {
    const d = this.a.d, o = this.a.netz.glockeOpt, n = jetzt(), l = [], dazu = (ts, g, t, x, u) => l.push({ ts: tagsueber(Math.ceil(ts)), g, m: { t, x, u, g } });
    if (o.luna) {
      const frei = this.a.netz.pcDa ? 0 : 6 * STD; dazu(n + (d.satt > 25 ? frei + (d.satt - 25) * HUNGER_STD * 36 : 3 * STD), "hunger", "Luna hat Hunger 🍙", "*hält sich den Bauch* Hast du was Leckeres für mich?", "laden");
      for (const [tage, x] of [[1, "*schaut aus dem Fenster* Wann kommst du mich wieder besuchen?"], [3, "*malt ein Bild von dir* Ich hab dich schon drei Tage nicht gesehen …"], [7, "*wickelt sich in den Schweif* Eine ganze Woche ohne dich! Kommst du bald?"]]) dazu(n + tage * 24 * STD, "vermisst", "Luna vermisst dich 🥺", x, "");
    }
    const saat = o.farm ? (toJS(this.a.spiel("farm"))?.fields ?? []).filter(p => p.c && p.r) : [], reif = Math.max(0, ...saat.map(p => p.r)); if (reif > n + 60) dazu(reif, "farm", "Deine Ernte ist reif 🌾", "Alle Felder auf der Drachenfarm sind fertig. Komm ernten!", "farm");
    return l;
  }
  /** Zettel abgeben. Läuft beim Start und immer, wenn die App zugeht. */
  async zettel(test) {
    const w = this.a.d.wecker; if (!w || !this.an) return; const o = this.a.netz.glockeOpt, st = this.a.netz.st, pc = this.a.netz.pc, zu = m => verschluesseln(m, w.abo.p, w.abo.a), l = this.zeiten(), ringe = [];
    if (test) l.push({ ts: jetzt() + 10, g: "test", m: { t: "Luna 💜", x: "*winkt* Hallo! So melde ich mich ab jetzt bei dir, auch wenn dein PC aus ist. 🔔", u: "", g: "test" } });
    if (o.freunde) {
      const tags = {}; for (const [pin, name] of Object.entries(st.friends).slice(0, 60)) if (!st.blocked?.includes(pin)) tags[await C.sub(st.pin, "klingel-von:" + pin)] = o.text ? { x: 1 } : { b: await zu({ t: "📨 " + String(name).slice(0, 40), x: "Tippe hier, um die Nachricht zu lesen.", u: "freund:" + pin, g: "f" + pin.slice(-4) }) };
      for (const pin of (st.blocked ?? []).slice(-60)) tags[await C.sub(st.pin, "klingel-von:" + pin)] = { stumm: 1 };
      ringe.push({ r: await C.sub(st.pin, "klingel"), tags, sonst: await zu({ t: "📨 Neue Nachricht", x: "Jemand hat dir geschrieben.", u: "freund", g: "freunde" }) });
    }
    if (pc) ringe.push({ r: await C.sub(pc.code, "klingel"), tags: { ...(o.luna ? { "pc-luna": { x: 1 } } : {}), ...(o.farm ? { "pc-farm": { x: 1 } } : {}) } });
    const plan = await Promise.all(l.map(async p => ({ ts: p.ts, g: p.g, b: await zu(p.m) }))); const r = await this.ruf("/plan", { s: w.s, abo: w.abo, plan, ringe }); if (test) w.test = jetzt(); if (r.letzt) w.letzt = r.letzt; this.zaehlen(r.war ?? {});
  }
  /** Wo hängt es? Satz zum letzten Test für die Einstellungen ("" = nichts zu sagen). */
  async befund() {
    const w = this.a.d.wecker; if (!w?.test) return ""; if (jetzt() - w.test < 20) return "⏳ Der Test klingelt gleich. Mach jetzt den Bildschirm aus.";
    try { await this.zettel(); } catch (e) { return "❌ " + e.message; }
    let da = null; try { da = await (await (await caches.open("klingel")).match("letzte"))?.json(); } catch { /* nie angekommen */ } const l = w.letzt, um = new Date(w.test * 1000).toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit" });
    if (da?.ts >= w.test) return `✅ Der Test von ${um} Uhr ist auf deinem Handy angekommen. Hast du nichts gesehen, erlaube in den Einstellungen deines Handys Benachrichtigungen für Luna und für deinen Browser und schalte „Nicht stören“ aus.`;
    if (!(l?.ts >= w.test)) return `❌ Der Test von ${um} Uhr ist nicht losgeschickt worden. Schalte die Benachrichtigungen aus und wieder ein.`;
    return l.st >= 200 && l.st < 300 ? `⚠️ Der Test von ${um} Uhr ist unterwegs, aber noch nicht angekommen. Schalte den Stromsparmodus aus und erlaube Luna und deinem Browser den Akku im Hintergrund.` : `❌ Der Push-Dienst hat den Test von ${um} Uhr abgelehnt (Fehler ${l.st}). Schalte die Benachrichtigungen aus und wieder ein.`;
  }
  /** Der Server zählt mit, was er zugestellt hat (für die Erfolge). */
  zaehlen(war) {
    const a = this.a, w = a.d.wecker, alt = w?.war ?? {}, mehr = g => Math.max(0, (war[g] ?? 0) - (alt[g] ?? 0)); if (!w) return;
    const n = Object.keys(war).filter(g => g !== "tage").reduce((s, g) => s + mehr(g), 0); w.war = war; if (n) a.zaehle("push_sent", n); if (mehr("freunde")) a.zaehle("push_friend", mehr("freunde")); if (mehr("farm")) a.zaehle("push_farm", mehr("farm")); if (mehr("hunger")) a.zaehle("push_hunger", mehr("hunger"));
    for (const t of war.tage ?? []) if (!alt.tage?.includes(t)) a.zaehle("push_days", t, "set"); a.save();
  }
}
