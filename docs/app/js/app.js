// Luna fürs Handy: Zustand, 3D-Luna, Sprechblase, Menü
import { D, fromJS, toJS } from "../logik/py.js";
import { Feelings, FEELINGS } from "../logik/luna_feelings.js";
import * as DL from "../logik/luna_daylight.js";
import * as C from "../logik/luna_chat.js";
import { Figur, Bewegung } from "./figur.js";
import { seiten } from "./seiten.js";
import { Netz } from "./netz.js";
import { KI } from "./ki.js";
import { Auge } from "./auge.js";
import { sprich, stille } from "./stimme.js";
import { aufraeumen } from "./fotos.js";
import { Feedback, neuesMelden } from "./feedback.js";

export const $ = s => document.querySelector(s);
/** Kleine Bauhilfe: h("div.karte", {onclick}, "Text", kind …) – Text wird nie als HTML gelesen. */
export function h(tag, at, ...kids) {
  const [t, ...cl] = tag.split("."), e = document.createElement(t || "div"); if (cl.length) e.className = cl.join(" ");
  for (const [k, v] of Object.entries(at ?? {})) if (v != null && v !== false) { if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v === true ? "" : v); }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
/** „*lächelt*“ wird kursiv. */
export const geste = s => String(s).split(/(\*[^*\n]+\*)/).filter(Boolean).map(x => /^\*[^*]+\*$/.test(x) ? h("i", null, x) : x);
export const wahl = a => a[Math.floor(Math.random() * a.length)];
export const tagName = d => new Date(d ?? Date.now()).toLocaleDateString("sv");
export const slug = n => n.toLowerCase().replaceAll(" ", "-").replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue").replaceAll("ß", "ss");
const GESPERRT = /sommer|bikini|badeanzug|bademode|strand|elite zombie/i;
const HUNGER_STD = 12, MUENZ_SEK = 1800, KAUF = { "Shooter Gamerin": 200, "Detektivin": 400, "Parkour": 600, "Elite Zombie Überlebende": 5000 };
export const SPERRE = { text: "Dieses Outfit gibt es erst ab 18 – dein Alter kommt von der PC-Luna." };

class App {
  constructor() {
    let d = {}; try { d = JSON.parse(localStorage.getItem("luna.daten") ?? "{}"); } catch { /* neu anfangen */ }
    this.d = Object.assign({ coins: 10, coinSek: 0, satt: 75, vorrat: { apfel: 2, keks: 1 }, toys: {}, outfit: "Bluse und Rock", gekauft: [], verlauf: [], ach: { s: {}, sets: {}, d: {} }, gesehen: Date.now(),
      opt: { stimme: true, leiser: true, musik: true, bewegung: true }, name: "" }, d);
    this.gef = fromJS(this.d.gefuehle ? { feelings: this.d.gefuehle } : {}); this.feel = new Feelings(this.gef);
    this.s = { mood: "relaxed", look: [0, 0] }; this.seite = null; this.ui = 0;
  }
  save() { this.d.gefuehle = toJS(this.gef.get("feelings")); this.d.gesehen = Date.now(); try { localStorage.setItem("luna.daten", JSON.stringify(this.d)); } catch { this.toast("Der Speicher deines Handys ist voll."); } }
  spiel(k, v) { const n = "luna." + k; if (v === undefined) { try { return fromJS(JSON.parse(localStorage.getItem(n))); } catch { return null; } } if (v === null) localStorage.removeItem(n); else try { localStorage.setItem(n, JSON.stringify(toJS(v))); } catch { this.toast("Der Speicher deines Handys ist voll."); } }
  gutes(o) { this.feel.boost(new D(Object.entries(o))); }
  // ---------------------------------------------------------------- Start
  async start() {
    const txt = t => { $("#lade-text").textContent = t; }, bar = k => { $("#lade-balken").style.width = k * 100 + "%"; };
    $("#lade-bild").src = `bilder/outfits/${slug(this.d.outfit)}.webp`;
    if (!window.isSecureContext) { txt("Luna braucht eine sichere Adresse (https)."); return; }
    this.t = await (await fetch("daten.json")).json(); bar(.1); this.netz = new Netz(this); this.ki = new KI(this); this.auge = new Auge(this); this.feedback = new Feedback(this);
    if (!this.darf(this.d.outfit)) this.d.outfit = "Bluse und Rock";
    try {
      this.fig = new Figur($("#luna")); this.fig.area = [.2, .87]; await this.fig.init("modelle/"); bar(.2);
      await this.fig.load(`modelle/${slug(this.d.outfit)}.luna`, k => bar(.2 + .75 * k)); this.bew = new Bewegung(this.fig);
    } catch (e) { console.error(e); this.fig = null; this.toast("3D-Luna konnte nicht geladen werden: " + e.message); $("#luna").replaceWith(h("img", { id: "luna", src: `bilder/outfits/${slug(this.d.outfit)}.webp`, style: "object-fit:contain;padding:22vh 0 14vh" })); }
    bar(1); this.nachholen(); this.menue(); this.zeichnen(); this.zeit(); this.anzeige(); this.himmel(); setInterval(() => this.sekunde(), 1000); this.letzte = Date.now();
    addEventListener("resize", () => this.groesse()); this.groesse();
    document.addEventListener("visibilitychange", () => { if (document.hidden) { this.save(); stille(); if (this.netz.taten.length) this.netz.tatenSenden(); this.netz.drive.abgleich(true); this.netz.weg(); this.netz.pause(); } else { this.letzte = Date.now(); this.netz.weiter(); this.himmel(); } });
    addEventListener("pagehide", () => this.save());
    setTimeout(() => { $("#laden-schirm").classList.add("weg"); setTimeout(() => $("#laden-schirm").hidden = true, 600); this.begruessen(); if (/[?&]installieren/.test(location.search) && !this.alsApp()) { history.replaceState(null, "", location.pathname); this.geh("installieren"); } const auf = new URLSearchParams(location.search).get("auf"); if (auf !== null) { history.replaceState(null, "", location.pathname); this.auf(auf); } }, 150);
    navigator.serviceWorker?.addEventListener("message", e => { if (typeof e.data?.auf === "string") this.auf(e.data.auf); });
    this.zaehle("days", tagName(), "set"); this.netz.start(); this.feedback.start(); neuesMelden(this); aufraeumen(this.d.verlauf); navigator.storage?.persist?.();
    if ("serviceWorker" in navigator && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => { });
  }
  /** Benachrichtigung angetippt: gleich an die richtige Stelle. */
  auf(ziel) {
    this.netz.tat("klick"); this.zaehle("push_tap"); if (this.buehne) return; const [s, pin] = ziel.split(":"), p = pin && C.norm_pin(pin);
    if (s === "freund" && p && (this.netz.st.friends[p] || this.netz.st.msgs[p])) this.geh("freund", p); else if (s === "freund") this.geh("freunde"); else if (s === "farm") this.geh("spiele"); else if (["chat", "laden"].includes(s)) this.geh(s); else if (this.seite) this.zu();
  }
  alsApp() { return matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || !!navigator.standalone; }
  nachholen() {
    const weg = Math.min(30 * 864e5, Math.max(0, Date.now() - this.d.gesehen)) / 1000, frei = Math.max(0, weg - 6 * 3600);
    if (this.d.toys && Object.keys(this.d.toys).length && weg > 1800) { const std = Math.min(12, weg / 3600), t = this.t.toys.filter(t => this.d.toys[t[0]]); for (const x of t) for (const [k, v] of Object.entries(x[5])) this.feel.n.set(k, Math.min(100, this.feel.n.get(k) + Math.min(20, v * .35 * std))); this.spielSatz = wahl(this.t.toylines).replace("{toy}", this.t.with[wahl(t)[0]]); }
    this.d.satt = Math.max(0, this.d.satt - frei * 100 / (HUNGER_STD * 3600)); this.feel.decay(frei); if (frei > 60 && !this.spielSatz) this.feel.absence(frei, this.d.satt); this.weg = weg;
  }
  begruessen() {
    const n = this.d.name ? " " + this.d.name : ""; if (this.spielSatz) return this.sagen(this.spielSatz);
    const st = new Date().getHours(), g = st < 5 ? "Noch wach" : st < 11 ? "Guten Morgen" : st < 18 ? "Hallo" : "Guten Abend";
    this.s.wave = true; setTimeout(() => this.s.wave = false, 2600);
    this.sagen(this.d.erster ? `${g}${n}! *winkt* ${this.weg > 6 * 3600 ? "Schön, dass du wieder da bist!" : "Da bist du ja!"} 🌙` : "Hallo! Ich bin Luna, deine kleine Monddrachin – jetzt auch auf deinem Handy! *winkt* Streichel mich mit dem Finger oder tipp unten auf „Chat“. 💜", false); this.d.erster = true; this.save();
  }
  // ---------------------------------------------------------------- Zeit
  sekunde() {
    const n = Date.now(), dt = Math.min(5, (n - this.letzte) / 1000); this.letzte = n; if (document.hidden) return; const d = this.d;
    d.satt = Math.max(0, d.satt - dt * 100 / (HUNGER_STD * 3600)); this.feel.decay(dt);
    if (!this.netz.pc) { d.coinSek += dt; if (d.coinSek >= MUENZ_SEK) { d.coinSek -= MUENZ_SEK; this.muenzen(1); this.sagen("Ding! Du hast eine Mondmünze verdient! 🪙"); } }
    if (++this.ui % 5 === 0) this.anzeige(); if (this.ui % 60 === 0) { this.save(); this.himmel(); const f = this.gefuehl(); this.glueck = (this.glueck ?? 0) + (["glücklich", "liebevoll"].includes(f) ? 1 : 0); if (this.glueck === 15) this.zaehle("happy_days", tagName(), "tag"); }
    if (!this.seite && !this.buehne && n > (this.naechster ?? n + 1) && !this.s.sleeping) { this.naechster = n + (240 + Math.random() * 300) * 1000; const [f, l] = this.feel.line(d.satt, new Date().getHours()); this.sagen(d.satt < 28 ? wahl(this.t.hungry).replace("Im Laden", "Unten bei „Füttern“") : l ?? wahl(this.t.gefuehle["zufrieden"])); }
    this.naechster ??= n + 180e3;
    if (!this.s.sleeping && !this.seite && !this.buehne && n - (this.beruehrt ?? n) > 10 * 60e3) this.s.sleeping = true;
  }
  gefuehl() { return this.feel.current(this.d.satt, new Date().getHours()); }
  anzeige() {
    const d = this.d, g = this.gefuehl(), [f] = FEELINGS.get(g); $("#muenzen").textContent = d.coins; $("#hunger").style.width = d.satt + "%"; $("#laune").textContent = this.s.sleeping ? "schläft" : g;
    $("#laune-emo").textContent = this.s.sleeping ? "😴" : { happy: "😊", relaxed: "😌", sad: "🥺", angry: "😤", surprised: "😮" }[f]; if (!this.stimmungBis || Date.now() > this.stimmungBis) this.s.mood = f;
    $("#pc").hidden = !this.netz.gekoppelt; $("#pc").style.opacity = this.netz.pcDa ? 1 : .45;
    const fr = Object.values(d.fchat?.unread ?? {}).reduce((a, b) => a + b, 0); $("#n-freunde").hidden = !fr; $("#n-freunde").textContent = fr;
  }
  stimmung(m, sek = 4) { this.s.mood = m; this.stimmungBis = Date.now() + sek * 1000; }
  himmel() { const s = DL.state(Date.now() / 1000, this.d.ort?.lat ?? 51, this.d.ort?.lon ?? 10), c = a => `rgb(${a.map(x => Math.round((x * .75 + .06) * 255)).join()})`; $("#himmel").style.background = `linear-gradient(${c(s.get("top"))},${c(s.get("hor"))} 78%)`; }
  // ---------------------------------------------------------------- 3D
  /** Akku schonen: selbst eingeschaltet oder Akku fast leer (nur manche Browser verraten den Stand). */
  get spart() { return !!this.d.opt.sparen || !!this.akkuKnapp; }
  async akku() { try { const b = await navigator.getBattery?.(); if (!b) return; const f = () => { this.akkuKnapp = !b.charging && b.level <= .3; }; b.onlevelchange = b.onchargingchange = f; f(); } catch { /* unbekannt */ } }
  /** So viele Bilder je Sekunde braucht Luna gerade. Jedes Bild kostet Strom. */
  get takt() {
    const s = this.s, sp = this.spart; if (s.sleeping) return sp ? 5 : 8;
    if (s.talking || s.wave || s.hop || s.eating || s.pet || Date.now() - (this.beruehrt ?? 0) < 3000) return sp ? 20 : 30;
    return sp ? 10 : 20;
  }
  groesse() { const c = $("#luna"), k = this.schaerfe = Math.min(devicePixelRatio || 1, this.spart ? 1 : 1.5); if (this.fig) { c.width = Math.round(innerWidth * k); c.height = Math.round(innerHeight * k); this.fig.area = innerHeight < 480 ? [.1, .98] : [.2, .87]; } }
  zeichnen() {
    // Zwischen zwei Bildern schläft die Schleife, statt bei jedem Bildschirmtakt (bis 120-mal je Sekunde) aufzuwachen.
    let last = performance.now(); const warten = ms => setTimeout(() => requestAnimationFrame(go), ms), go = now => {
      if (this.seite || this.buehne || document.hidden || !this.fig?.m) { last = now; return warten(200); }
      const dt = Math.min(.2, Math.max(0, (now - last) / 1000)); last = now; if (this.schaerfe !== Math.min(devicePixelRatio || 1, this.spart ? 1 : 1.5)) this.groesse();
      try { this.bew.step(dt, this.s); } catch (e) { if (!this.zeichenFehler) console.error(this.zeichenFehler = e); } warten(Math.max(0, 1000 / this.takt - 8));
    }; this.akku(); requestAnimationFrame(go);
  }
  async anziehen(name) {
    if (!this.darf(name)) return; const alt = this.d.outfit; this.d.outfit = name; this.save();
    try { await this.fig?.load(`modelle/${slug(name)}.luna`); this.stimmung("happy", 6); this.zaehle("outfits", name, "set"); this.sagen(wahl(["*dreht sich im Kreis* Und? Steht mir das? 👗", "Tadaa! *präsentiert ihr neues Outfit* ✨", "Ooh, das ist gemütlich! Danke! 💜"])); }
    catch { this.d.outfit = alt; this.toast("Das Outfit konnte nicht geladen werden. Bist du online?"); }
  }
  darf(name) { return this.d.voll || !GESPERRT.test(name); }
  preis(name) { return KAUF[name] && !this.d.gekauft.includes(name) ? KAUF[name] : 0; }
  // ---------------------------------------------------------------- Berühren
  zeit() {
    const c = $("#luna"); let weg = 0, p = null, gestreichelt = false;
    c.addEventListener("pointerdown", e => { this.wach(); p = [e.clientX, e.clientY]; weg = 0; gestreichelt = false; c.setPointerCapture?.(e.pointerId); this.schau(e); });
    c.addEventListener("pointermove", e => { if (!p) return; weg += Math.hypot(e.clientX - p[0], e.clientY - p[1]); p = [e.clientX, e.clientY]; this.schau(e); if (weg > 130) { weg = 0; gestreichelt = true; this.streicheln(e.clientX, e.clientY); } });
    const los = () => { if (p && !gestreichelt) this.antippen(p); p = null; this.s.pet = false; setTimeout(() => { if (!p) this.s.look = [0, 0]; }, 900); };
    c.addEventListener("pointerup", los); c.addEventListener("pointercancel", () => { p = null; this.s.pet = false; });
    c.addEventListener("contextmenu", e => e.preventDefault());
  }
  schau(e) { this.s.look = [(e.clientX / innerWidth - .5) * 70, (e.clientY / innerHeight - .33) * 40]; }
  wach() { this.beruehrt = Date.now(); if (this.s.sleeping) { this.s.sleeping = false; this.sagen("*reibt sich die Augen* Mhm… bin wach! 🌙"); return true; } return false; }
  antippen([x, y]) { if (Date.now() - (this.tipp ?? 0) < 500) return; this.tipp = Date.now(); this.stimmung("happy", 3); this.funken("✨", x, y, 3); if (Math.random() < .5) { this.s.hop = true; setTimeout(() => this.s.hop = false, 900); } else { this.s.wave = true; setTimeout(() => this.s.wave = false, 1500); } const [, l] = this.feel.line(this.d.satt, new Date().getHours()); if (l) this.sagen(l); }
  streicheln(x, y) {
    this.s.pet = true; this.feel.on_pet(); this.stimmung("happy", 4); this.funken("💜", x, y, 4); this.zaehle("pet"); this.netz.tat("pet"); navigator.vibrate?.(15);
    if (Date.now() - (this.streichelSatz ?? 0) > 3500) { this.streichelSatz = Date.now(); this.sagen(this.gefuehl() === "verlegen" ? "*wird knallrot* H-hey, so viel Streicheln… das ist mir fast peinlich! 🙈" : wahl(this.t.pet)); } this.anzeige();
  }
  funken(z, x, y, n) { for (let i = 0; i < n; i++) { const s = h("span", { style: `left:${x - 13 + (Math.random() - .5) * 60}px;top:${y - 20}px;--dx:${(Math.random() - .5) * 80}px;--dr:${(Math.random() - .5) * 60}deg;animation-delay:${i * .08}s` }, z); $("#partikel").append(s); setTimeout(() => s.remove(), 1900); } }
  // ---------------------------------------------------------------- Sprechen
  sagen(text, laut = true) {
    const b = $("#blase"); b.replaceChildren(...geste(text)); b.hidden = false; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; clearTimeout(this.blaseZeit); const ms = Math.min(16000, 2600 + text.length * 62);
    this.blaseZeit = setTimeout(() => b.hidden = true, ms); this.s.talking = true; clearTimeout(this.redeZeit); this.redeZeit = setTimeout(() => this.s.talking = false, Math.min(9000, 500 + text.replace(/\*[^*]*\*/g, "").length * 55)); if (laut && this.d.opt.stimme) sprich(this, text);
  }
  toast(t, gold) { const e = h(gold ? "div.toast.gold" : "div.toast", null, t); $("#toasts").append(e); setTimeout(() => e.remove(), 3400); }
  // ---------------------------------------------------------------- Münzen und Erfolge
  muenzen(n, vomPc) { this.d.coins = Math.max(0, this.d.coins + n); if (n > 0 && !vomPc) this.zaehle("coins_max", this.d.coins, "max"); if (!vomPc) this.netz.tat("coins", n); this.anzeige(); }
  /** art: undefined = zählen, "max" = Höchstwert, "set" = Verschiedenes, "tag" = höchstens einmal je Tag */
  zaehle(k, n = 1, art) {
    const a = this.d.ach; let v; if (art === "set" || art === "tag") { const m = a.sets[k] ??= []; if (!m.includes(n)) m.push(n); if (m.length > 400) m.splice(0, 50); v = art === "tag" ? (a.s[k] = Math.max(a.s[k] ?? 0, m.length)) : m.length; }
    else v = a.s[k] = art === "max" ? Math.max(a.s[k] ?? 0, n) : (a.s[k] ?? 0) + n;
    for (const [id, ic, nm, , st, ziel, lohn] of this.t.ach) if (st === k && v >= ziel && !a.d[id]) { a.d[id] = Date.now(); this.muenzen(lohn, true); this.netz.tat("erfolg", id); this.toast(`${ic} Erfolg: ${nm} (+${lohn} 🪙)`, true); this.stimmung("happy", 6); }
  }
  stand(k) { const a = this.d.ach; return a.sets[k] && a.s[k] === undefined ? a.sets[k].length : a.s[k] ?? 0; }
  // ---------------------------------------------------------------- Menü
  menue() {
    document.addEventListener("click", e => { const b = e.target.closest("[data-geh]"); if (b) this.geh(b.dataset.geh); }); $("#zurueck").onclick = () => this.zu();
    addEventListener("popstate", () => { if (this.buehne) this.buehne.zurueck(); else if (this.seite) this.zu(true); });
  }
  geh(name, arg) { const alt = this.seite; this.wach(); this.seite = name; this.arg = arg; if (!alt) history.pushState({ luna: 1 }, ""); this.zeige(); }
  zeige() { const s = seiten[this.seite], i = $("#inhalt"); $("#blatt").hidden = false; $("#titel").textContent = typeof s.titel === "function" ? s.titel(this) : s.titel; $("#kopf-extra").replaceChildren(); i.className = ""; const y = this.malte === this.seite ? i.scrollTop : 0; this.malte = this.seite; i.replaceChildren(); s.bau(this, i, this.arg); i.scrollTop = y; }
  neu(name) { if (this.seite && (!name || this.seite === name)) this.zeige(); }
  zu(vonZurueck) { const ob = seiten[this.seite]?.ob; if (ob) { this.seite = ob; this.arg = undefined; this.zeige(); if (vonZurueck) history.pushState({ luna: 1 }, ""); return; } this.seite = null; this.malte = null; $("#blatt").hidden = true; $("#inhalt").replaceChildren(); this.anzeige(); if (!vonZurueck && history.state?.luna) history.back(); }
}
export const luna = new App();
window.luna = luna;
luna.start().catch(e => { console.error(e); $("#lade-text").textContent = "Luna konnte nicht starten: " + e.message; });
