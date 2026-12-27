// Profilbilder: eigenes Bild wählen, verschlüsselt auf Lunas Server legen und die Bilder der Freunde holen – Gegenstück: luna_profil.py
import * as C from "../logik/luna_chat.js";
import { h, tagName } from "./app.js";
const GR = 160, SYMBOLE = ["🐲", "🦊", "🐱", "🐼", "🦉", "🐺", "🦄", "🐸", "🐰", "🦋", "🌙", "⭐", "🔥", "🌸", "🎮", "🎧"], FARBEN = [["#ff6fa5", "#7d3cc2"], ["#4fb3ff", "#2a3fa8"], ["#7ad97a", "#157a6a"], ["#ffd27a", "#d9642e"], ["#ff8f8f", "#a8243f"], ["#b9a8e8", "#3a2f55"]];
const url = b => "data:image/jpeg;base64," + b, zufall = () => [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, "0")).join("");
const leinwand = () => { const c = document.createElement("canvas"); c.width = c.height = GR; return c; };

/** Rundes Bild zu einem PIN; ohne Bild der Anfangsbuchstabe auf einer festen Farbe. */
export function bild(a, pin, name, px = 44) {
  const b = pin === a.netz.st.pin ? a.d.profil?.b : a.d.bilder?.[pin]?.b, st = `width:${px}px;height:${px}px;font-size:${Math.round(px * .45)}px`; if (b) return h("img.pb", { src: url(b), alt: "", style: st });
  const f = FARBEN[[...pin].reduce((s, c) => s + c.charCodeAt(0), 0) % FARBEN.length]; return h("span.pb", { style: `${st};background:linear-gradient(135deg,${f[0]},${f[1]})` }, ([...String(name ?? "").trim()][0] ?? "?").toUpperCase());
}
export class Profil {
  constructor(app) { this.a = app; }
  get da() { return !!this.a.d.profil?.b; }
  async ruf(o) { return this.a.netz.klingel.ruf("/bild", o); }
  async ring(pin) { return C.sub(pin, "profil"); }
  /** Neues eigenes Bild (Base64-JPEG oder null). Ohne Internet geht es später raus. */
  async setzen(b, art, was) {
    const a = this.a, p = a.d.profil ??= {}; p.w ??= zufall(); p.b = b; p.offen = 1; p.seit = b ? Date.now() : 0; a.save();
    if (b) { a.zaehle("prof_set"); a.zaehle(art === "foto" ? "prof_foto" : "prof_sym"); if (was) a.zaehle("prof_symbole", was, "set"); }
    a.netz.post({ t: "profil", w: p.w }).catch(console.warn);
    try { await this.hoch(); a.toast(b ? "Dein neues Profilbild ist da!" : "Dein Profilbild ist gelöscht."); } catch (e) { a.toast(e.message); }
  }
  async hoch() {
    const p = this.a.d.profil, pin = this.a.netz.st.pin, b = p.b; const r = await this.ruf({ r: await this.ring(pin), w: p.w, b: b ? await C.seal(pin, { v: 1, type: "profil", b }) : "" });
    if (r.nein) throw new Error(r.nein === "oft" ? "Du hast dein Bild sehr oft geändert. Ich schicke es später los." : "Dein Bild gehört noch zu einem anderen Handy. Starte kurz deine PC-Luna, dann klappt es.");
    if (p.b === b) delete p.offen; p.v = r.v; p.pin = pin; this.a.save(); this.a.netz.anPc({ t: "profil", w: p.w }).catch(() => { });
  }
  /** Die PC-Luna verwahrt den Schreibschlüssel: gilt auch nach einem Handywechsel. */
  vomPc(w) { if (!w) return; const p = this.a.d.profil ??= {}; if (p.w !== w) { p.w = w; this.zeit = 0; this.a.save(); } }
  async holen(sofort) {
    const a = this.a, d = a.d, st = a.netz.st, L = d.bilder ??= {}, pins = Object.keys(st.friends), kenn = pins.join(); if (!a.netz.gekoppelt || this.laeuft || (!sofort && kenn === this.kenn && Date.now() - (this.zeit ?? 0) < 5 * 60e3)) return;
    this.laeuft = true; this.zeit = Date.now(); this.kenn = kenn; let neu = false;
    try {
      const p = d.profil; if (p && (p.offen || (p.b && p.pin !== st.pin))) await this.hoch().catch(console.warn);
      else if (p?.w) { const m = await this.eins(st.pin, p.v); if (m === null && p.b) await this.hoch().catch(console.warn); else if (m && !p.offen) { p.b = m.b; p.v = m.v; p.pin = st.pin; p.seit ??= Date.now(); neu = true; } }
      if (p?.b && p.seit) a.zaehle("prof_tage", Math.floor((Date.now() - p.seit) / 864e5), "max");
      for (const q of Object.keys(L)) if (!st.friends[q]) { delete L[q]; neu = true; }
      for (const q of pins) { const m = await this.eins(q, L[q]?.v); if (m) { L[q] = m; neu = true; } else if (m === null && L[q]) { delete L[q]; neu = true; } }
    } catch (e) { console.warn(e); } this.laeuft = false; if (!neu) return;
    const n = Object.values(L).filter(x => x.b).length; if (n) a.zaehle("prof_freunde", n, "max"); a.save(); a.neu("freunde");
  }
  /** -> {v, b}, undefined = unverändert, null = kein Bild auf dem Server */
  async eins(pin, v) {
    const r = await this.ruf({ r: await this.ring(pin), v: v ?? 0 }); if (!r.v) return null; if (r.v === v) return undefined; if (!r.b) return { v: r.v, b: "" };
    const o = await C.unseal(pin, r.b); return { v: r.v, b: o?.type === "profil" && /^\/9j\/[A-Za-z0-9+/=]{100,24000}$/.test(o.b) ? o.b : "" };
  }
}
const alsJpeg = c => { for (const q of [.86, .7, .5]) { const s = c.toDataURL("image/jpeg", q).split(",")[1]; if (s.length < 22000) return s; } throw new Error("Dieses Bild ist zu groß."); };
function symbol(z, [f, g]) { const c = leinwand(), q = c.getContext("2d"), v = q.createLinearGradient(0, 0, GR, GR); v.addColorStop(0, f); v.addColorStop(1, g); q.fillStyle = v; q.fillRect(0, 0, GR, GR); q.font = `${GR * .56}px system-ui, sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(z, GR / 2, GR * .54); return c; }
/** Foto wählen und den Ausschnitt mit Finger und Regler einstellen. Es wird neu gemalt, Ort und Kameradaten fallen dabei weg. */
function fotoWaehlen(a, platz) {
  const f = h("input", { type: "file", accept: "image/*", style: "display:none" }); document.body.append(f); f.addEventListener("cancel", () => f.remove());
  f.addEventListener("change", async () => { const d = f.files[0]; f.remove(); if (d) try { zuschneiden(a, platz, await createImageBitmap(d, { imageOrientation: "from-image" })); } catch { a.toast("Dieses Bild kann dein Handy nicht öffnen. Versuch's mit einem anderen."); } }); f.click();
}
export function zuschneiden(a, platz, b) {
  const c = leinwand(), q = c.getContext("2d"), min = GR / Math.min(b.width, b.height); let k = 1, x = b.width / 2, y = b.height / 2, p = null; q.imageSmoothingQuality = "high"; c.className = "pb-schnitt";
  const mal = () => { const s = min * k, r = GR / 2 / s; x = Math.max(r, Math.min(b.width - r, x)); y = Math.max(r, Math.min(b.height - r, y)); q.fillStyle = "#fff"; q.fillRect(0, 0, GR, GR); q.drawImage(b, GR / 2 - x * s, GR / 2 - y * s, b.width * s, b.height * s); };
  c.onpointerdown = e => { p = [e.clientX, e.clientY]; c.setPointerCapture?.(e.pointerId); }; c.onpointerup = c.onpointercancel = () => { p = null; };
  c.onpointermove = e => { if (!p) return; const s = min * k * c.clientWidth / GR; x -= (e.clientX - p[0]) / s; y -= (e.clientY - p[1]) / s; p = [e.clientX, e.clientY]; mal(); }; mal();
  platz.replaceChildren(h("h2", null, "Ausschnitt wählen"), h("p", null, "Schieb das Bild mit dem Finger, bis es passt."), c, h("input", { type: "range", min: "1", max: "4", step: "0.02", value: "1", ariaLabel: "Größer oder kleiner", style: "width:100%;margin:12px 0", oninput: e => { k = +e.target.value; mal(); } }),
    h("div.knoepfe", null, h("button.knopf.rosa", { onclick: () => { let s; try { s = alsJpeg(c); } catch (e) { return a.toast(e.message); } b.close(); a.profil.setzen(s, "foto"); a.neu("profil"); } }, "Fertig"), h("button.knopf.leise", { onclick: () => { b.close(); a.neu("profil"); } }, "Abbrechen"))); platz.scrollIntoView({ block: "nearest" });
}
/** Karte oben im Freunde-Chat. */
export const profilKopf = a => h("button.zeile", { onclick: () => a.geh("profil"), style: "background:none;padding:0;margin-bottom:12px" }, bild(a, a.netz.st.pin, a.d.name || "Du", 60), h("div", null, h("b", null, a.d.name || "Dein Profil"), h("small", null, a.profil.da ? "Tippe hier, um dein Bild zu ändern" : "Tippe hier für ein eigenes Profilbild")), "›");
export const profilSeite = { titel: "Dein Profil", ob: "freunde", bau(a, i) {
  if (!a.netz.gekoppelt) { i.append(h("div.karte", null, h("p", null, "Verbinde zuerst dein Handy mit deiner PC-Luna. Von dort kommen deine Freunde und dein PIN."))); return; }
  const platz = h("div.karte"), gitter = h("div.pb-wahl"); let farbe = a.pbFarbe ?? 0;
  const reihe = h("div.pb-farben", null, FARBEN.map((f, n) => h("button" + (n === farbe ? ".an" : ""), { ariaLabel: `Farbe ${n + 1}`, style: `background:linear-gradient(135deg,${f[0]},${f[1]})`, onclick: () => { a.pbFarbe = farbe = n; [...reihe.children].forEach((e, j) => e.classList.toggle("an", j === n)); mal(); } }))), mal = () => gitter.replaceChildren(...SYMBOLE.map(z => h("button", { ariaLabel: "Symbol " + z, style: `background:linear-gradient(135deg,${FARBEN[farbe][0]},${FARBEN[farbe][1]})`, onclick: () => { a.profil.setzen(alsJpeg(symbol(z, FARBEN[farbe])), "sym", z); a.neu("profil"); } }, z))); mal();
  platz.append(h("h2", null, "Oder ein Symbol"), reihe, gitter);
  i.append(h("div.karte", { style: "text-align:center" }, bild(a, a.netz.st.pin, a.d.name || "Du", 120), h("h2", { style: "margin-top:8px" }, a.d.name || "Du"), h("div.knoepfe", { style: "justify-content:center" }, h("button.knopf.rosa", { onclick: () => fotoWaehlen(a, platz) }, "📷 Foto aussuchen"), a.profil.da && h("button.knopf.leise", { onclick: () => { if (confirm("Dein Profilbild löschen?")) { a.profil.setzen(null); a.neu("profil"); } } }, "Löschen"))), platz,
    h("p", { style: "color:var(--leise);font-size:14px" }, "Dein Bild sehen alle, die deinen Freundes-PIN haben. Es liegt verschlüsselt auf Lunas Server, dort kann es niemand ansehen. Nimm lieber ein Symbol, wenn du dein Gesicht nicht zeigen möchtest."));
} };
