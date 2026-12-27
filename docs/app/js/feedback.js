// Feedback an ChaosDrache und Update-Info (Gegenstück am PC: luna_feedback.py und luna_neues.py)
import { h } from "./app.js";
import { sha256, hex } from "../logik/py.js";
import * as C from "../logik/luna_chat.js";
// Öffentlicher Schlüssel: Damit kann man nur verschlüsseln. Öffnen kann es nur ChaosDrache.
const PUB = "BDTxC_fB1eSYuBVut9Doh_dobdesPcDvo1c5Df3YZ-7z3cpOhB_pmxyuoCUJg8Cc4IteeD5ZXkHO7xDuoZhbIT0";
const MAX = 1000, MAX_BYTES = 2400, MAX_TAG = 5, NOCHMAL = 2 * 3600, enc = new TextEncoder(), jetzt = () => Math.floor(Date.now() / 1000);
export const ARTEN = { wunsch: ["💡", "Wunsch"], meinung: ["💬", "Meinung"], fehler: ["🐞", "Fehler"] };
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
const thema = (was, b) => `luna-${was}-${hex(sha256(b)).slice(0, 32)}`;

export async function packen(obj) {
  const S = crypto.subtle, K = { name: "ECDH", namedCurve: "P-256" }, ziel = await S.importKey("raw", C.unb64url(PUB), K, false, []), e = await S.generateKey(K, true, ["deriveBits"]);
  const epub = new Uint8Array(await S.exportKey("raw", e.publicKey)), x = new Uint8Array(await S.deriveBits({ name: "ECDH", public: ziel }, e.privateKey, 256)), d = sha256(cat(enc.encode("luna-feedback-v1"), x, epub));
  const k = await S.importKey("raw", d.slice(0, 16), "AES-GCM", false, ["encrypt"]); return C.b64url(cat(epub, new Uint8Array(await S.encrypt({ name: "AES-GCM", iv: d.slice(16, 28) }, k, enc.encode(JSON.stringify(obj))))));
}

export class Feedback {
  constructor(a) { this.a = a; this.naechste = {}; }
  get liste() { return this.a.d.feedback ??= []; }
  start() { setTimeout(() => this.runde(), 8000); setInterval(() => { if (!document.hidden) this.runde(); }, 30e3); }
  /** -> "" oder Hinweis, warum es nicht geht */
  neu(art, text, name, sterne) {
    text = text.trim(); if (text.length < 3) return "Schreib bitte erst etwas."; if ([...text].length > MAX || enc.encode(text).length > MAX_BYTES) return `Das ist zu lang. Höchstens ${MAX} Zeichen.`;
    if (this.liste.filter(e => e.ts > jetzt() - 86400).length >= MAX_TAG) return `Du hast heute schon ${MAX_TAG}-mal Feedback geschickt. Morgen geht es weiter.`;
    this.liste.push({ id: hex(crypto.getRandomValues(new Uint8Array(16))), art, text, name: name.trim().replace(/\s+/g, " ").slice(0, 40), sterne, ts: jetzt(), ver: this.a.t.version, raus: 0, ok: 0 }); if (this.liste.length > 50) this.liste.splice(0, this.liste.length - 50);
    const Z = { wunsch: "fb_wunsch", meinung: "fb_meinung", fehler: "fb_fehler" }; this.a.zaehle("fb_n"); this.a.zaehle(Z[art]); if (sterne) this.a.zaehle("fb_stern"); this.a.save(); this.runde(); return "";
  }
  /** Offenes verschicken und Bestätigungen abholen. Der Dienst hebt nichts lange auf, deshalb später nochmal, bis es angekommen ist. */
  async runde() {
    if (this.laeuft || !this.a.d.feedback?.some(e => !e.ok)) return; this.laeuft = true; let anders = false;
    try {
      for (const e of [...this.liste]) {
        if (e.ok || (this.naechste[e.id] ?? 0) > jetzt()) continue;
        try {
          if (e.raus && await this.bestaetigt(e)) { e.ok = jetzt(); anders = true; this.a.zaehle("fb_ok"); this.a.toast("💌 Dein Feedback ist bei ChaosDrache angekommen!", true); continue; }
          if (jetzt() - e.raus > NOCHMAL) { await C.post(thema("fb", C.unb64url(PUB)), await packen({ v: 1, id: e.id, art: e.art, text: e.text, name: e.name, sterne: e.sterne, ts: e.ts, ver: e.ver, wo: "Handy" })); e.raus = jetzt(); anders = true; }
          this.naechste[e.id] = jetzt() + (jetzt() - e.raus < 600 ? 60 : 1200);
        } catch (x) { console.warn("Feedback:", x.message); this.naechste[e.id] = jetzt() + 300; }
      }
    } finally { this.laeuft = false; } if (anders) { this.a.save(); if (this.a.seite === "feedback") this.zeigen(); }
  }
  async bestaetigt(e) { const r = await fetch(`${C.PC_SERVER}/${thema("fq", enc.encode(e.id))}/json?poll=1&since=all`); if (!r.ok) throw new C.NetError(r.status); return (await r.text()).split("\n").some(z => { try { const m = JSON.parse(z); return m.event === "message" && m.message === "ok"; } catch { return false; } }); }
  zeigen() { const l = document.getElementById("fb-liste"); l?.replaceChildren(...this.liste.slice(-5).reverse().map(e => h("div.zeile", null, h("span.emo", null, ARTEN[e.art][0]), h("div", null, h("b", null, e.text.length > 60 ? e.text.slice(0, 60) + "…" : e.text), h("small", null, e.ok ? "✓ angekommen" : e.raus ? "unterwegs …" : "wartet auf Internet …"))))); }
}

export const feedbackSeite = { titel: "Feedback", ob: "mehr", bau(a, i) {
  let art = "wunsch", sterne = 0; const f = a.feedback, zahl = h("small", { style: "display:block;text-align:right;color:var(--leise)" }), hinweis = h("p", { style: "margin:10px 0 0", role: "status" });
  const text = h("textarea.feld", { rows: 6, style: "resize:vertical", placeholder: "Was gefällt dir, was wünschst du dir, was klappt nicht?", ariaLabel: "Dein Feedback", oninput: () => { const n = [...text.value].length; zahl.textContent = `${n} / ${MAX}`; zahl.style.color = n > MAX ? "var(--rosa)" : "var(--leise)"; } });
  const name = h("input.feld", { maxLength: 40, autocomplete: "off", placeholder: "Dein Name (freiwillig)", ariaLabel: "Dein Name (freiwillig)", style: "margin:8px 0" });
  const arten = h("div.reiter", { style: "flex-wrap:wrap" }), malA = () => arten.replaceChildren(...Object.entries(ARTEN).map(([k, [e, n]]) => h("button" + (k === art ? ".an" : ""), { onclick: () => { art = k; malA(); } }, `${e} ${n}`)));
  const st = h("div", { style: "display:flex;gap:2px;margin-bottom:8px" }), malS = () => st.replaceChildren(...[1, 2, 3, 4, 5].map(n => h("button", { style: "min-width:44px;min-height:44px;font-size:28px;color:var(--gold);background:none", ariaLabel: `${n} von 5 Sternen`, ariaPressed: n === sterne, onclick: () => { sterne = n === sterne ? 0 : n; malS(); } }, n <= sterne ? "★" : "☆")));
  const los = () => { const x = f.neu(art, text.value, name.value, sterne); hinweis.textContent = x || "✓ Danke! Ich bringe es gleich zu ChaosDrache."; if (!x) { text.value = ""; text.oninput?.(); text.dispatchEvent(new Event("input")); sterne = 0; malS(); f.zeigen(); } };
  malA(); malS(); i.append(h("div.karte", null, h("h2", null, "💌 Feedback an ChaosDrache"), arten, h("p", { style: "margin:4px 0 0" }, "Wie findest du Luna? (freiwillig)"), st, text, zahl, name, h("button.knopf.rosa.breit", { onclick: los }, "Abschicken"), hinweis, h("p", { style: "margin-top:10px;font-size:13px" }, "🔒 Verschlüsselt, nur ChaosDrache kann es lesen. Mitgeschickt wird nur deine Luna-Version. Schreib keine Adresse, Telefonnummer oder Passwörter hinein.")), h("div", { id: "fb-liste" }));
  text.dispatchEvent(new Event("input")); f.zeigen();
} };

const FARBE = { "+": ["✨ Neu", "var(--gold)"], "*": ["⬆ Verbessert", "#9fe6ff"], "-": ["🔧 Behoben", "#9be7a8"] }; let filter = "";
export const neuesSeite = { titel: "Update-Info", ob: "mehr", bau(a, i) {
  a.d.neuesGesehen = a.t.version; a.zaehle("nw_blick"); a.zaehle("nw_vers", a.t.version, "set"); a.save(); const liste = h("div"), wahl = h("div.reiter", { style: "flex-wrap:wrap" });
  const mal = () => {
    wahl.replaceChildren(...[["", "Alles"], ["+", "✨ Neu"], ["*", "⬆ Verbessert"], ["-", "🔧 Bugfixes"]].map(([k, n]) => h("button" + (k === filter ? ".an" : ""), { onclick: () => { filter = k; mal(); } }, n)));
    liste.replaceChildren(...a.t.neues.map(([v, d, p]) => [v, d, p.filter(x => !filter || x[0] === filter)]).filter(x => x[2].length).map(([v, d, p]) => h("div.karte", null, h("h2", null, `Version ${v}`), h("p", { style: "font-size:13px" }, d + (v === a.t.version ? " · deine Version" : "")), p.map(([z, hand, t]) => h("p", { style: "color:var(--text)" }, h("b", { style: `color:${FARBE[z][1]};font-size:13px;display:block` }, FARBE[z][0] + (hand ? " · 📱 Handy" : "")), t)))));
  }; mal(); i.append(h("p", { style: "color:var(--leise);margin:0 0 10px" }, "Was Luna bekommen hat und welche Fehler behoben sind, am PC und am Handy."), wahl, liste);
} };
/** Nach einem Update einmal Bescheid sagen. */
export function neuesMelden(a) { const v = a.t.version; if (a.d.neuesVer === v) return; const alt = a.d.neuesVer || (a.d.ach.sets.days?.length ?? 0) > 1; a.d.neuesVer = v; a.save(); if (alt) setTimeout(() => a.toast(`✨ Luna hat ein Update bekommen (${v}). Mehr → Update-Info`, true), 6000); }
