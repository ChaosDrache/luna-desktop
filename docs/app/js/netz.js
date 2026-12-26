// Verbindung zur PC-Luna und zu Freunden (verschlüsselt, über öffentliche ntfy-Server) – Gegenstück: luna_mobile.py
import * as C from "../logik/luna_chat.js";
import { fromJS, toJS } from "../logik/py.js";
import { wahl } from "./app.js";
import { Drive } from "./drive.js";
const jetzt = () => Math.floor(Date.now() / 1000), TEIL = 2300, SPIELE = ["farm", "cafe"];
const nid = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, "0")).join("");

export class Netz {
  constructor(app) {
    this.a = app; const d = app.d; this.warte = {}; this.teile = {}; this.neu = []; this.seen = new Set(d.gesehenIds ?? []); this.pc = d.pc ?? null; this.pcZeit = 0;
    d.fchat ??= { pin: C.new_pin(), since: jetzt(), friends: {}, requests: {}, msgs: {}, unread: {}, presence: {}, blocked: [] }; this.taten = d.taten ?? []; this.pause429 = 0; this.drive = new Drive(this);
  }
  get gekoppelt() { return !!this.pc; }
  get pcDa() { return !!this.pc && Date.now() - this.pcZeit < 20 * 60e3; }
  get st() { return this.a.d.fchat; }
  async start() { this.weiter(); setInterval(() => this.puls(), 60e3); }
  pause() { this.lauf = null; for (const e of this.es ?? []) e.close(); this.es = []; }
  async weiter() { await this.verbinden(); this.rufen(); this.freundeSehen(); }
  /** PC-Luna suchen. Antwortet sie nicht, bleibt das Handy gekoppelt; sie meldet sich selbst, sobald sie wieder läuft. */
  async rufen() {
    if (!this.pc || this.sucht) return; this.sucht = true; this.ruf = Date.now(); this.melden();
    try { await this.frage({ t: "hallo", r: this.revs }, 15); } catch { /* frage() merkt sich, dass der PC aus ist */ } this.sucht = false; this.melden(); if (this.lage === "aus") this.drive.abgleich(true);
  }
  get revs() { return Object.fromEntries(SPIELE.map(n => [n, (this.a.spiel(n) && this.a.d.spielRev?.[n]) || "-"])); }
  /** Vorsorgliche Kopie von Farm oder Café: damit geht es weiter, wenn der PC aus ist. */
  kopie(m) {
    const d = this.a.d, n = m.k; if (!SPIELE.includes(n) || !m.s || this.a.buehne?.key === n) return;
    if (d.spielNeu?.[n]) { if (m.rev !== d.spielRev?.[n]) { this.a.spiel(n + "_pc", fromJS(m.s)); (d.spielPc ??= {})[n] = m.rev; this.a.save(); } return; } // an beiden gespielt: beim Öffnen fragen
    if (m.rev === d.spielRev?.[n] && this.a.spiel(n)) return;
    const alt = this.a.spiel(n); if (alt && d.spielRev?.[n] === undefined) this.a.spiel(n + "_alt", alt); this.a.spiel(n, fromJS(m.s)); (d.spielRev ??= {})[n] = m.rev; this.a.save();
  }
  melden() { dispatchEvent(new CustomEvent("luna-pc", { detail: this.a })); this.a.anzeige(); }
  /** "da", "sucht" oder "aus" */
  get lage() { return this.pcDa ? "da" : this.sucht ? "sucht" : "aus"; }
  /** Zwei Leitungen: der eigene Freunde-Briefkasten und (gekoppelt) der Kanal der PC-Luna. */
  async verbinden() {
    this.pause(); const lauf = this.lauf = nid(), box = (await C.keys(this.st.pin)).topic, k = this.pc ? await C.sub(this.pc.code, "handy") : null; if (lauf !== this.lauf) return;
    this.leitung(lauf, C.SERVER, box, () => this.st, m => this.brief(m)); if (k) { this.pc.since ??= jetzt(); this.leitung(lauf, C.PC_SERVER, k, () => this.pc, m => this.vomPcBrief(m)); }
  }
  leitung(lauf, server, thema, wo, f, fehler = 0) {
    if (lauf !== this.lauf || !wo()) return; const es = new EventSource(`${server}/${thema}/sse?since=${encodeURIComponent(wo().since)}`); this.es.push(es); es.onopen = () => { fehler = 0; };
    es.onmessage = x => { try { const e = JSON.parse(x.data); if (e.event !== "message" || this.seen.has(e.id) || !wo()) return; this.seen.add(e.id); if (this.seen.size > 300) this.seen = new Set([...this.seen].slice(-150)); this.a.d.gesehenIds = [...this.seen]; wo().since = e.id; f(e.message).catch(console.warn); } catch (y) { console.warn(y); } };
    es.onerror = () => { es.close(); if (lauf !== this.lauf) return; fehler = Math.min(6, fehler + 1); setTimeout(() => this.leitung(lauf, server, thema, wo, f, fehler), 3000 * 2 ** fehler); };
  }
  async vomPcBrief(x) { const m = await C.unseal(this.pc.code, x); if (m && Math.abs(jetzt() - m.ts) < 12 * 3600) await this.vomPc(m); }
  async brief(x) { const m = await C.unseal(this.st.pin, x); if (m && m.v === 1 && C.norm_pin(m.from) && String(m.text ?? "").trim()) this.freundSchreibt(m); }
  async senden(thema, text) {
    if (Date.now() < this.pause429) throw new C.NetError(429);
    try { await C.post(thema, text); } catch (e) { if (e.status === 429) this.pause429 = Date.now() + 60e3; throw e; }
  }
  // ---------------------------------------------------------------- PC-Luna
  async anPc(o) { if (!this.pc) throw new Error("Nicht gekoppelt."); const m = { v: 1, id: nid(), ts: jetzt(), g: this.a.d.geraet ??= nid(), ...o }; await this.senden(await C.sub(this.pc.code, "handy-pc"), await C.seal(this.pc.code, m)); return m.id; }
  frage(o, sek = 15) { return new Promise((ok, no) => { this.anPc(o).then(id => { let z = setTimeout(() => { delete this.warte[id]; if (!document.hidden) { this.pcZeit = 0; this.melden(); } no(Object.assign(new Error("Deine PC-Luna antwortet nicht. Ist sie an?"), { frage: id })); }, sek * 1000); this.warte[id] = { ok: x => { clearTimeout(z); ok(x); }, no: x => { clearTimeout(z); no(x); }, mehr: sek => { clearTimeout(z); z = setTimeout(() => { if (this.warte[id]) { delete this.warte[id]; no(new Error("Deine PC-Luna braucht zu lange.")); } }, (sek ?? 170) * 1000); } }; }, no); }); }
  async koppeln(code) {
    code = C.norm_pin(code); if (!code) throw new Error("Der Code hat 12 Zeichen, z. B. K7QX-M2RT-PA4N."); const alt = this.pc, altPin = this.st;
    if (!alt) this.a.d.allein = { coins: this.a.d.coins, fchat: this.a.d.fchat }; this.pc = this.a.d.pc = { code };
    try { await this.verbinden(); await new Promise(r => setTimeout(r, 1200)); await this.frage({ t: "hallo", neu: 1, r: {} }, 20); this.a.save(); await this.verbinden(); }
    catch (e) { this.pc = this.a.d.pc = alt; this.a.d.fchat = altPin; this.verbinden(); throw e; }
  }
  // ---------------------------------------------------------------- Benachrichtigungen (Web Push), wenn Luna zu ist
  /** "ok", "aus", "pc" (nicht gekoppelt), "app" (iPhone: erst installieren), "nein" (geht nicht), "gesperrt" */
  get glocke() {
    if (!this.pc) return "pc"; if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? (this.a.alsApp() ? "nein" : "app") : "nein";
    return Notification.permission === "denied" ? "gesperrt" : this.a.d.glockeAn && Notification.permission === "granted" ? "ok" : "aus";
  }
  get glockeOpt() { return this.a.d.glockeOpt ??= { freunde: true, text: true, luna: true, farm: true }; }
  async glockeAnmelden(test) {
    if (await Notification.requestPermission() !== "granted") throw new Error("Du hast Benachrichtigungen nicht erlaubt.");
    if (!this.vapid) { await this.frage({ t: "hallo" }, 15); if (!this.vapid) throw new Error("Deine PC-Luna ist zu alt. Starte sie neu, damit sie sich aktualisiert."); }
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, n) => setTimeout(() => n(new Error("Luna ist noch nicht fertig geladen. Schließ die App und versuch's nochmal.")), 12e3))]), key = C.unb64url(this.vapid); let s = await reg.pushManager.getSubscription();
    if (s && (!s.options.applicationServerKey || C.b64url(new Uint8Array(s.options.applicationServerKey)) !== this.vapid)) { await s.unsubscribe(); s = null; }
    if (!s) try { s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); } catch (e) { console.warn(e); throw new Error("Dein Browser konnte sich nicht für Benachrichtigungen anmelden."); }
    const j = s.toJSON(); await this.frage({ t: "melden", abo: { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth }, opt: this.glockeOpt, test: test ? 1 : 0 }, 20); this.a.d.glockeAn = true; this.a.save();
  }
  async glockeAbmelden(still) {
    this.a.d.glockeAn = false; this.a.save(); if (!still) this.anPc({ t: "meldenaus" }).catch(() => { });
    try { const r = await navigator.serviceWorker?.getRegistration(); await (await r?.pushManager?.getSubscription())?.unsubscribe(); } catch (e) { console.warn(e); }
  }
  /** Kennt der PC dieses Handy noch? Sonst leise neu anmelden (höchstens einmal pro Start). */
  glockePruefen(m) { if (m.vapid) this.vapid = m.vapid; if (m.glocke && this.glocke === "ok" && !m.glocke.includes(this.a.d.geraet) && !this.glockeLief) { this.glockeLief = true; this.glockeAnmelden().catch(console.warn); } }
  /** App geht zu: ab jetzt darf der PC klingeln. */
  weg() { if (this.pc && this.a.d.glockeAn) this.anPc({ t: "weg" }).catch(() => { }); }
  trennen() { this.glockeAbmelden(true); this.anPc({ t: "tschuess" }).catch(() => { }); const d = this.a.d; this.pc = null; delete d.pc; delete d.pcEinst; d.voll = false; this.drive.ausschalten(true); delete d.pakete; delete d.gabgabe; delete d.spielPc; delete d.pcTs; this.taten = d.taten = []; delete d.paket; delete d.spielNeu; delete d.post; if (d.allein) { d.fchat = d.allein.fchat; d.coins = d.allein.coins; } delete d.spielRev; if (!this.a.darf(d.outfit)) this.a.anziehen("Bluse und Rock"); this.a.save(); this.verbinden(); this.a.anzeige(); }
  /** Kleinigkeiten (Streicheln, Füttern, Münzen) sammeln und gebündelt an den PC schicken. */
  tat(art, n = 1) {
    if (!this.pc) return; const l = this.taten.find(t => t[0] === art && typeof n === "number"); if (l) l[1] += n; else this.taten.push([art, n]); this.a.d.taten = this.taten; clearTimeout(this.tz); this.tz = setTimeout(() => this.tatenSenden(), 45e3); // wenige, gebündelte Nachrichten (der Server ist kostenlos und für alle da)
  }
  /** Ein Paket behält seine Nummer b, bis der PC es bestätigt hat – so wird nichts doppelt gezählt. */
  async tatenSenden() {
    const d = this.a.d; clearTimeout(this.tz); if (!this.pc || this.laeuft) return; if (!d.paket) { if (!d.pakete?.length) this.packen(); if (!d.pakete?.length) return; d.paket = d.pakete.shift(); this.a.save(); }
    this.laeuft = true; const p = d.paket; try { await this.frage({ t: "taten", b: p.b, l: p.l }, 25); } catch { /* bleibt liegen, puls() versucht es wieder */ } this.laeuft = false; if (!d.paket && (this.taten.length || d.pakete?.length)) this.tatenSenden();
  }
  packen() { const d = this.a.d; if (!this.taten.length) return; (d.pakete ??= []).push({ b: nid(), ts: jetzt(), l: this.taten }); this.taten = d.taten = []; this.a.save(); }
  async vomPc(m) {
    if (m.t === "teil") { const p = this.teile[m.tid] ??= []; p[m.i] = m.x; if (p.filter(x => x != null).length < m.n) return; delete this.teile[m.tid]; m = { ...await C.unzip(p.join("")), ts: m.ts }; }
    const war = this.pcDa; this.pcZeit = m.ts * 1000; this.a.d.pcTs = Math.max(this.a.d.pcTs ?? 0, m.ts); if (!war && this.pcDa) { this.melden(); if (m.t !== "tschuess") setTimeout(() => this.nachreichen(), 1500); } const w = this.warte[m.re], a = this.a, d = a.d;
    if (m.t === "stand") this.stand(m); if (m.t === "tschuess") { this.pcZeit = 0; this.melden(); return; }
    if (m.t === "getrennt") { a.toast("Deine PC-Luna hat die Verbindung getrennt."); this.trennen(); return; }
    if (m.t === "da") { w?.mehr(m.l); return; } if (m.t === "kopie") return this.kopie(m);
    if (m.t === "antwort" && !w) { if (d.selbst?.includes(m.re)) return; d.verlauf.push({ r: "luna", t: m.x, ts: Date.now() }); a.save(); if (a.seite === "chat") a.neu("chat"); else a.sagen(m.x); return; }
    if (w) { delete this.warte[m.re]; m.t === "nein" ? w.no(new Error(m.x || "Das hat nicht geklappt.")) : w.ok(m); }
  }
  /** Der PC ist wieder da: alles übertragen, was inzwischen am Handy passiert ist. */
  async nachreichen() {
    const d = this.a.d; if (!this.pcDa || this.reicht) return; this.reicht = true;
    try {
      for (const p of [...d.post ?? []]) { if (!p.ts || jetzt() - p.ts > 11 * 3600) await this.anPc(p.o); d.post.splice(d.post.indexOf(p), 1); } // jüngere hat der Server aufgehoben
      for (const n of SPIELE) if (d.spielNeu?.[n] && d.spielRev?.[n] !== undefined && this.a.buehne?.key !== n) { const s = this.a.spiel(n); if (s) try { await this.spielGeben(n, s, true); } catch (e) { console.warn(e); } } // am PC weitergespielt: Frage beim Öffnen
      this.a.save(); await this.tatenSenden();
    } catch (e) { console.warn(e); } this.reicht = false;
  }
  /** Nachricht, die auch ankommen muss, wenn der PC lange aus ist: Der Server hebt sie 12 Stunden auf, das Handy länger. */
  async post(o) {
    const m = { id: nid(), ts: jetzt(), ...o }; let ts = 0; try { await this.anPc(m); ts = jetzt(); } catch (e) { console.warn(e); }
    if (!ts || Date.now() - this.pcZeit > 90e3) { const l = this.a.d.post ??= []; l.push({ o: m, ts }); if (l.length > 100) l.shift(); this.a.save(); } return !!ts;
  }
  stand(m) {
    this.glockePruefen(m);
    const a = this.a, d = a.d; if (d.paket && m.b?.includes(d.paket.b)) delete d.paket; if (d.pakete) d.pakete = d.pakete.filter(p => !m.b?.includes(p.b)); const lohn = i => a.t.ach.find(x => x[0] === i)?.[6] ?? 0, offen = [...this.taten, ...(d.paket?.l ?? []), ...(d.pakete ?? []).flatMap(p => p.l)], delta = offen.reduce((s, [k, n]) => s + (k === "coins" ? n : k === "erfolg" ? lohn(n) : 0), 0);
    if (m.coins != null) { d.coins = Math.max(0, m.coins + delta); d.satt = m.satt; d.vorrat = m.vorrat ?? {}; d.toys = Object.fromEntries((m.toys ?? []).map(t => [t, 1])); d.gekauft = m.gekauft ?? []; d.name = m.name ?? ""; d.voll = !!m.voll; if (!a.darf(d.outfit)) a.anziehen("Bluse und Rock"); if (m.gef) for (const k of ["freude", "naehe", "spass"]) if (m.gef[k] != null) a.feel.n.set(k, m.gef[k]); if (m.ort) d.ort ??= m.ort; this.lehrer = !!m.lehrer; d.pcVersion = m.ver; }
    if (m.pin && m.pin !== this.st.pin) { d.fchat = { pin: m.pin, since: jetzt(), friends: m.friends ?? {}, requests: {}, msgs: {}, unread: {}, presence: {}, blocked: m.blocked ?? [] }; this.verbinden(); } else if (m.friends) { this.st.friends = m.friends; this.st.blocked = m.blocked ?? []; }
    a.anzeige(); a.neu("laden"); a.neu("spielzeug"); a.neu("freunde");
  }
  // ---------------------------------------------------------------- Einstellungen der PC-Luna
  async einst(o = {}, sek = 20) { const m = await this.frage({ t: "einst", ...o }, sek); this.a.d.pcEinst = { ...m, id: undefined, re: undefined }; this.a.d.name = m.name; this.a.save(); return m; }
  async sichern() { return this.einst({ t: "sichern" }, 60); }
  async chat(text) { const m = await this.frage({ t: "chat", x: text.slice(0, 1200) }, this.lage === "aus" ? 4 : 14); return m.x; }
  /** Bilder zeigen: jedes geht verschlüsselt auf den Nachrichten-Server (löscht es nach etwa 3 Stunden), der PC holt es ab. */
  async chatBilder(text, fotos) {
    const b = []; for (const f of fotos) b.push(await this.bildHoch(f.b)); const m = await this.frage({ t: "chat", x: text.slice(0, 1200), b }, this.lage === "aus" ? 6 : 20); return m.x;
  }
  async bildHoch(blob) {
    const roh = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < roh.length; i += 8192) s += String.fromCharCode(...roh.subarray(i, i + 8192)); const body = await C.seal(this.pc.code, { b: btoa(s) }); let r;
    try { r = await fetch(`${C.PC_SERVER}/${await C.sub(this.pc.code, "bild")}`, { method: "PUT", body, headers: { Filename: "b.txt" } }); } catch { throw new Error("Das Bild konnte nicht verschickt werden. Hast du Internet?"); }
    if (!r.ok) throw new Error(r.status === 429 || r.status === 413 ? "Der kostenlose Server nimmt gerade keine Bilder mehr an. Versuch es später nochmal." : "Das Bild konnte nicht verschickt werden."); const u = (await r.json()).attachment?.url; if (!u) throw new Error("Das Bild konnte nicht verschickt werden."); return u;
  }
  /** Bilder ansehen kann die PC-Luna ab 1.95.0. -> Grund, warum es nicht geht, sonst "" */
  get bilderNein() {
    if (!this.pc) return "Bilder ansehen kann nur deine PC-Luna. Verbinde sie zuerst in den Einstellungen."; const v = String(this.a.d.pcVersion ?? "0").split(".").map(Number);
    return v[0] > 1 || (v[0] === 1 && v[1] >= 95) ? "" : "Deine PC-Luna ist dafür noch zu alt. Starte sie am PC neu, damit sie sich aktualisiert.";
  }
  /** Die PC-Luna malt und legt das Bild verschlüsselt ab. -> [Blob, Hinweis] */
  async malen(x, stil, form) {
    const m = await this.frage({ t: "malen", x, stil, form }, 20); if (!String(m.u).startsWith(C.PC_SERVER + "/file/")) throw new Error("Das Bild ist nicht angekommen."); const r = await fetch(m.u); if (!r.ok) throw new Error("Das Bild ist nicht angekommen.");
    const o = await C.unseal(this.pc.code, await r.text()); if (!o) throw new Error("Das Bild ist nicht angekommen."); return [new Blob([Uint8Array.from(atob(o.b), c => c.charCodeAt(0))], { type: "image/jpeg" }), m.x];
  }
  // ---------------------------------------------------------------- Spielstände (Farm, Café) teilen
  /** frage(): zwei verschiedene Stände, der Spieler wählt "pc" oder "handy". */
  async spielHolen(name, frage) {
    if (!this.pc || !SPIELE.includes(name)) return this.a.spiel(name); let m; const D = this.a.d; try { m = await this.frage({ t: "holen", k: name }, this.lage === "aus" ? 3 : 14); } catch (e) {
      const r = D.spielPc?.[name], pc = r && this.a.spiel(name + "_pc"), hd = this.a.spiel(name); if (!pc || this.lage === "da") throw e; if (D.spielNeu?.[name] && await frage?.(hd, pc) === "handy") { D.spielRev[name] = r; } else { this.a.spiel(name + "_alt", hd); this.a.spiel(name, pc); D.spielRev[name] = r; delete D.spielNeu?.[name]; }
      delete D.spielPc[name]; this.a.spiel(name + "_pc", null); this.a.save(); throw e;
    }
    if (D.spielPc?.[name]) { delete D.spielPc[name]; this.a.spiel(name + "_pc", null); } const rev = this.a.d.spielRev ??= {}, gleich = rev[name] === m.rev, hier = this.a.d.spielNeu?.[name] ? this.a.spiel(name) : null; rev[name] = m.rev;
    if (hier && (gleich || !m.s)) return hier; // am Handy weitergespielt, während der PC aus war: hier ist der neuere Stand
    if (hier) { if (await frage?.(hier, fromJS(m.s)) === "handy") return hier; this.a.spiel(name + "_alt", hier); } delete this.a.d.spielNeu?.[name];
    const s = m.s ? fromJS(m.s) : null; this.a.spiel(name, s); return s;
  }
  async spielGeben(name, stand, ende) {
    this.a.spiel(name, stand); if (!this.pc || !SPIELE.includes(name)) return; (this.a.d.spielNeu ??= {})[name] = Date.now(); const rev = this.a.d.spielRev?.[name]; if (rev === undefined) return this.a.save(); const x = await C.zip(toJS(stand)), n = Math.ceil(x.length / TEIL), id = nid(); let m;
    for (let i = 0; i < n; i++) { const o = { t: "geben", k: name, tid: id, i, n, rev, ende: ende ? 1 : 0, x: x.slice(i * TEIL, (i + 1) * TEIL) }; if (i < n - 1) await this.anPc(o); else m = await this.frage(o, 20); }
    this.a.d.spielRev[name] = m.rev; delete this.a.d.spielNeu[name]; this.a.save();
  }
  // ---------------------------------------------------------------- Freunde
  freundSchreibt(m) {
    const st = this.st, von = C.norm_pin(m.from); if (von === st.pin || st.blocked?.includes(von)) return; let text = String(m.text).slice(0, C.MAX_TEXT); if (m.gift || m.invite) text += this.pc ? "\n(Das wartet an deinem PC auf dich.)" : "\n(Das geht nur mit der PC-Luna.)";
    this.merken(von, false, text, m.ts); const kennt = st.friends[von]; if (!kennt) st.requests[von] = String(m.name ?? "Unbekannt").slice(0, 40); if (!(this.a.seite === "freund" && this.a.arg === von)) st.unread[von] = (st.unread[von] ?? 0) + 1;
    const n = kennt ?? st.requests[von]; this.a.gutes({ naehe: 2 }); if (this.a.seite || this.a.buehne) { if (!(this.a.seite === "freund" && this.a.arg === von)) this.a.toast(`📨 ${n}: ${text.slice(0, 80)}`); } else this.a.sagen(`*bringt dir einen Brief* 📨 ${n} schreibt: „${text.slice(0, 80)}“`);
    this.a.anzeige(); this.a.neu("freunde"); if (this.a.seite === "freund" && this.a.arg === von) this.a.neu("freund"); this.a.save();
  }
  merken(pin, me, text, ts) { const l = this.st.msgs[pin] ??= []; l.push({ me, text, ts: ts ?? jetzt() }); if (l.length > 200) l.splice(0, l.length - 200); }
  /** Der PC verschickt die Nachricht. Ist er aus, holt er sie ab, sobald er wieder läuft (bis zu 12 Stunden). */
  async freundSenden(pin, text) {
    if (!this.pc) throw new Error("Zum Schreiben brauche ich deine PC-Luna."); const ok = await this.post({ t: "fsenden", an: pin, x: text.slice(0, C.MAX_TEXT) }); this.merken(pin, true, text); this.a.save();
    if (!ok) this.a.toast("Kein Internet. Die Nachricht geht raus, sobald Handy und PC wieder online sind."); else if (!this.pcDa) this.a.toast("Dein PC ist aus. Die Nachricht geht raus, sobald Luna dort wieder läuft.");
  }
  freundNeu(pin, name) { this.st.friends[pin] = name; delete this.st.requests[pin]; if (this.pc) this.post({ t: "freund", pin, name }); this.a.save(); this.freundeSehen(true); }
  freundWeg(pin, block) { delete this.st.friends[pin]; delete this.st.requests[pin]; delete this.st.unread[pin]; if (block) (this.st.blocked ??= []).push(pin); if (this.pc) this.post({ t: "freundweg", pin, block: block ? 1 : 0 }); this.a.save(); this.a.anzeige(); }
  async freundeSehen(sofort) { if (!sofort && Date.now() - (this.gesehenZeit ?? 0) < 60e3) return; this.gesehenZeit = Date.now(); for (const p of Object.keys(this.st.friends)) try { const x = await C.getPresence(p); if (x) this.st.presence[p] = { state: x.state, ts: x.ts }; } catch { break; } this.a.neu("freunde"); }
  puls() { if (document.hidden) return; if (["freunde", "freund"].includes(this.a.seite)) this.freundeSehen(); if (this.pcDa && (this.a.d.paket || this.taten.length)) this.tatenSenden(); if (this.pc && !this.pcDa && Date.now() - (this.ruf ?? 0) > 3 * 60e3) this.rufen(); this.drive.abgleich(); }
  /** Feste Sätze, wenn der PC aus ist (immer jugendfrei). */
  einfach(text) {
    const t = text.replace(/\*[^*]*\*/g, " ").toLowerCase(), T = this.a.t, tun = (text.match(/\*[^*]+\*/g) ?? []).join(" ").toLowerCase(); if (/(lieb dich|liebe dich|hab dich|vermiss)/.test(t)) return wahl(T.love);
    if (/(schweif|schwanz)/.test(tun)) return wahl(["Hey! *zieht den Schweif weg und kichert* Der ist kitzlig! 💜", "*quiekt* Nicht am Schweif ziehen, du Frechdachs! *wedelt trotzdem*"]); if (/(streichel|umarm|knuddel|kuschel|kraul)/.test(tun)) return wahl(["*schnurrt leise und kuschelt sich an* 💜", "*schließt die Augen* Mmh, das ist schön."]); for (const [p, l] of T.rules) if (new RegExp(p, "iu").test(t)) return wahl(l); return wahl(["Mhm, erzähl mir mehr! *spitzt die Ohren* 🌙", "Oh, wirklich? *legt den Kopf schief*", "Das merk ich mir! *nickt eifrig* 💜", "Hihi, mit dir zu reden ist schön. *wedelt mit dem Schweif*", "Hmm… *denkt nach* Da bin ich ganz bei dir!"]); }
}
