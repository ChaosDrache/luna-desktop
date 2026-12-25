// Drachen-Café im Querformat (Regeln: logik/luna_cafe.js, dieselben wie am PC)
import * as C from "../logik/luna_cafe.js";
import { D, gi, has } from "../logik/py.js";
import { h, slug } from "./app.js";
import { bild, emoji, text } from "./spiele.js";
import { klang } from "./stimme.js";
const DEKO_AT = { pflanze: [.9, 1.3], regal: [15.2, .9], aquarium: [15, 3.2], kamin: [15, 6.3], klavier: [14.8, 9.6], statue: [.95, 9.5] };
const GROSS = { pflanze: [1.4, 2.1], regal: [1.5, 2.7], aquarium: [1.9, 2], kamin: [1.9, 2.3], klavier: [2.2, 1.9], statue: [1.7, 2.3] };
const rgb = (c, a = 1) => `rgba(${c.join()},${a})`, mix = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k)), WEISS = [255, 255, 255], BRAUN = [90, 50, 40];
const TON = { bell: 1320, cook: 360, ready: 1040, pick: 620, served: 780, paid: 1400, wrong: 200, lost: 240, closed: 880 };

/** Kleine Zeichenhilfe: Ellipse aus Ecken, Kasten, Vieleck, Linie – alles in Raum-Einheiten. */
function stift(c) {
  return {
    o(x0, y0, x1, y1, f) { c.fillStyle = f; c.beginPath(); c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, 0, 0, 7); c.fill(); },
    r(x0, y0, x1, y1, f, q = .05) { c.fillStyle = f; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, q); c.fill(); },
    p(f, ...z) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < z.length; i += 2) c.lineTo(z[i], z[i + 1]); c.closePath(); c.fill(); },
    l(f, w, ...z) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); for (let i = 0; i < z.length; i += 2) c.lineTo(z[i], z[i + 1]); c.stroke(); },
    b(f, w, x, y, rx, ry, a, e) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, 0, a, e); c.stroke(); },
  };
}
/** Gast: 1,7 × 2 Einheiten, Füße unten in der Mitte, Blick nach rechts. mood: 0 ruhig, 1 fröhlich, 2 sauer */
function malGast(c, art, schritt, mood) {
  const [, fell, bauch, ohren, extra] = C.GUESTS.get(art), dunkel = mix(fell, [30, 20, 40], .35), s = stift(c), X = .82, Y = 2, F = rgb(fell), B = rgb(bauch), K = rgb(dunkel), AUGE = "#281a2e";
  const e = (x, y, w, g, f) => s.o(X + x - w / 2, Y - y - g / 2, X + x + w / 2, Y - y + g / 2, f), p = (f, ...z) => s.p(f, ...z.map((v, i) => i % 2 ? Y - v : X + v)), sw = Math.sin(schritt * Math.PI / 2) * .12;
  if (extra === "schweif") { e(-.48, .42, .5, .3, K); e(-.62, .56, .3, .34, B); }
  if (extra === "stachel") { for (let i = 0; i < 9; i++) { const a = 1.5 + i * .27; p(K, Math.cos(a) * .4 - .02, .55 + Math.sin(a) * .42, Math.cos(a) * .72 - .05, .6 + Math.sin(a) * .72, Math.cos(a + .24) * .4 - .02, .55 + Math.sin(a + .24) * .42); } for (let i = 0; i < 6; i++) { const a = 1.3 + i * .3; p(K, Math.cos(a) * .36, 1.3 + Math.sin(a) * .3, Math.cos(a) * .6, 1.32 + Math.sin(a) * .56, Math.cos(a + .26) * .36, 1.3 + Math.sin(a + .26) * .3); } }
  if (extra === "fluegel") p(rgb(mix(fell, WEISS, .4)), -.2, .8, -.78, 1.18, -.66, .8, -.74, .58, -.4, .52);
  e(-.17 + sw, .08, .3, .17, K); e(.17 - sw, .08, .3, .17, K); e(0, .52, .82, .92, F); e(.1, .48, .52, .68, B); e(-.3, .62, .2, .42, K);
  if (ohren === "lang") for (const x of [-.16, .14]) { e(x, 1.78, .17, .44, F); e(x + .01, 1.77, .08, .32, "#fabec8"); }
  else if (ohren === "rund") for (const x of [-.28, .28]) { e(x, 1.56, .26, .26, F); e(x, 1.56, .14, .14, B); }
  else if (ohren === "spitz") for (const x of [-.24, .24]) { p(F, x - .16, 1.46, x + .02, 1.84, x + .16, 1.46); p("#fabebe", x - .07, 1.5, x + .02, 1.72, x + .08, 1.5); }
  else if (ohren === "augen") for (const x of [-.2, .24]) e(x, 1.56, .3, .3, F);
  else if (ohren === "horn") for (const x of [-.18, .2]) p("#ffe6aa", x - .08, 1.5, x - .06, 1.86, x + .08, 1.5);
  else if (ohren === "feder") for (const x of [-.26, .28]) p(K, x - .1, 1.44, x + (x > 0 ? .08 : -.08), 1.86, x + .12, 1.46);
  e(0, 1.24, .92, .76, F); e(.12, 1.14, .62, .46, B); const ay = ohren === "augen" ? 1.56 : 1.32;
  for (const x of [-.1, .3]) {
    if (art === "fidibus") e(x, ay, .32, .32, "#fff8e2");
    if (mood === 1) s.b(AUGE, .045, X + x, Y - ay + .03, .09, .1, Math.PI * 1.06, Math.PI * 1.94); else { e(x, ay, .13, .18, AUGE); e(x + .025, ay + .045, .05, .06, "#fff"); }
    if (mood === 2) s.l(AUGE, .05, X + x - .1, Y - ay - (x > 0 ? .18 : .1), X + x + .1, Y - ay - (x > 0 ? .1 : .18));
  }
  if (extra === "schnabel") p("#ffb042", .08, 1.2, .34, 1.12, .08, 1.04); else { e(.12, 1.19, .1, .07, "#462832"); mood === 2 ? s.b("#462832", .035, X + .12, Y - 1.04, .1, .06, Math.PI * 1.1, Math.PI * 1.9) : s.b("#462832", .035, X + .12, Y - 1.09, .1, .06, Math.PI * .1, Math.PI * .9); }
  if (mood !== 2) for (const x of [-.24, .42]) e(x, 1.13, .14, .09, "#faa0a0"); if (art === "fidibus") s.r(X - .3, Y - .9, X + .34, Y - .76, "#785ad2");
}
function malTisch(c) { const s = stift(c); s.o(.1, 1.02, 1.6, 1.3, "#3c221e5a"); s.r(.76, .5, .94, 1.12, "#683e2c"); s.o(.5, 1, 1.2, 1.2, "#683e2c"); s.o(.02, .14, 1.68, .78, "#865236"); s.o(.02, .05, 1.68, .69, "#ce925c"); s.o(.2, .12, 1.5, .62, "#faf0f6"); s.b("#e4a0c4", .03, .85, .365, .59, .225, 0, 7); }
function malStuhl(c) { const s = stift(c); s.r(.62, 0, .78, 1.2, "#7a4a34"); s.r(.06, .62, .76, .8, "#a86cbe", .06); for (const x of [.1, .62]) s.r(x, .78, x + .1, 1.22, "#683e2c", 0); }
function malGeraet(c, id) {
  const s = stift(c), { r, o, p, l } = s; r(.05, 1.35, 2.35, 2.6, "#966042"); r(0, 1.22, 2.4, 1.44, "#f0e2d6"); for (const x of [.16, 1.26]) { r(x, 1.56, x + .98, 2.48, "#b07652"); o(x + .42, 1.94, x + .56, 2.08, "#fad678"); }
  if (id === "kessel") { s.b("#5464b4", .1, .5, .82, .3, .32, Math.PI / 2, Math.PI * 1.5); p("#6e82d6", 1.5, .9, 2, .46, 2.04, .58, 1.55, 1.12); o(.5, .38, 1.6, 1.28, "#6e82d6"); o(.66, .46, 1, .74, "#aabaf6"); o(.9, .24, 1.18, .46, "#fad678"); }
  else if (id === "ofen") { r(.35, .1, 2.05, 1.26, "#c45c54", .16); r(.56, .42, 1.84, 1.12, "#42262e", .1); r(.66, .52, 1.74, 1.02, "#ffaa50", .08); for (const x of [.7, 1.2, 1.7]) o(x - .07, .18, x + .07, .32, "#fae0be"); }
  else if (id === "herd") { r(.3, 1.02, 2.1, 1.26, "#464256"); for (const x of [.5, 1.3]) o(x, .98, x + .6, 1.12, "#ff7e42"); r(.46, .52, 1.14, 1.04, "#bec4d6", .1); r(.38, .46, 1.22, .6, "#dee2ee", .06); o(1.24, .84, 1.96, 1.06, "#3c3a4a"); l("#3c3a4a", .09, 1.9, .92, 2.3, .74); }
  else { r(.2, .62, 2.2, 1.26, "#96d6ec", .08); ["#fab4ce", "#faf4dc", "#b2e8be", "#beaaf6"].forEach((f, i) => o(.34 + i * .46, .5, .74 + i * .46, .9, f)); r(.2, .84, 2.2, 1.26, "#d6f0fad2", .08); }
}
function malDeko(c, id) {
  const { r, o, p, l } = stift(c);
  if (id === "pflanze") { [[.2, .9], [.7, .3], [1.2, .9], [.4, .5], [1, .5]].forEach(([x, y], i) => { l("#468c5a", .07, .7, 1.55, x, y); o(x - .2, y - .2, x + .2, y + .2, i % 2 ? "#b096f6" : "#96dca0"); o(x - .06, y - .06, x + .06, y + .06, "#fff0b4"); }); p("#ce785a", .35, 1.5, 1.05, 1.5, .95, 2.1, .45, 2.1); }
  else if (id === "regal") { r(0, 0, 1.5, 2.7, "#784a34"); for (let j = 0; j < 4; j++) { const u = .68 + j * .65; r(.1, .1 + j * .65, 1.4, u, "#543228"); let x = .14, i = j * 3; while (x < 1.26) { const w = .09 + (i * 37 % 8) / 100, g = .34 + (i * 53 % 18) / 100; r(x, u - g, x + w, u, ["#d66060", "#6096d6", "#e8be60", "#82be82", "#aa82dc"][i % 5], .01); x += w + .015; i++; } } }
  else if (id === "aquarium") { r(0, 1.1, 1.9, 2, "#784a34"); r(.05, .1, 1.85, 1.14, "#5ab4e6", .06); r(.05, .96, 1.85, 1.14, "#ecd496"); for (const x of [.3, 1.55]) l("#46a064", .06, x, .98, x - .06, .7, x + .06, .5); for (const [x, y, f] of [[.5, .4, "#ffa046"], [1.2, .6, "#ffdc5a"], [.8, .78, "#fa82b4"]]) { p(f, x - .12, y, x - .26, y - .1, x - .26, y + .1); o(x - .15, y - .08, x + .15, y + .08, f); } }
  else if (id === "kamin") { r(0, .1, 1.9, 2.3, "#9c8080"); r(0, 0, 1.9, .24, "#6e4634"); r(.3, .7, 1.6, 2.3, "#322028", .3); p("#ff8232", .5, 2.2, .6, 1.5, .8, 1.8, .98, 1.15, 1.16, 1.75, 1.34, 1.45, 1.42, 2.2); p("#ffdc6e", .7, 2.2, .82, 1.8, .98, 1.55, 1.14, 1.85, 1.22, 2.2); }
  else if (id === "klavier") { r(0, .3, 2.2, 1.9, "#3e2c4a", .08); r(0, .95, 2.2, 1.25, "#543c62"); r(.12, 1, 2.08, 1.18, "#faf8fa", .01); for (let i = 0; i < 13; i++) r(.2 + i * .14, 1, .26 + i * .14, 1.1, "#1e1828", .005); r(.7, .45, 1.5, .85, "#f0e8d6", .01); }
  else { r(.2, 1.9, 1.5, 2.3, "#9692aa"); p("#3e7474", .6, 1.1, .05, .5, .2, 1.3); p("#3e7474", 1.1, 1.1, 1.65, .5, 1.5, 1.3); o(.45, .9, 1.25, 1.98, "#569892"); o(.5, .3, 1.2, .95, "#569892"); for (const x of [.6, 1]) { p("#b0e2d2", x - .06, .4, x + .05, 0, x + .14, .4); o(x - .04, .56, x + .08, .7, "#965adc"); } }
}

export class Cafe {
  constructor(b, stand) {
    this.b = b; this.a = b.a; this.data = new D([]); if (stand) this.data.set("cafe", stand); this.c = C.state(this.data); this.t = 0; this.fx = []; this.cache = new Map(); this.s = null; this.ort = [8, 3]; this.oben = b.hud("left:8px;top:8px"); this.rechts = b.hud("right:8px;top:8px;flex-direction:column"); this.links = b.hud("left:8px;top:58px;flex-direction:column;align-items:flex-start"); this.unten = b.hud("left:0;right:0;bottom:6px;justify-content:center"); this.menue();
  }
  stand() { return this.c; }
  groesse(W, H) { const { l, r, u } = this.b.rand; this.k = Math.min((W - l - r) / 16.3, (H - 62 - u) / (3.3 + 10 * .5 + .15)); this.x0 = l + (W - l - r) / 2 - 8 * this.k; this.y0 = 3.3 * this.k + 4; this.cache.clear(); this.grund = null; }
  px(x, z, y = 0) { return [this.x0 + x * this.k, this.y0 + (z * .5 - y) * this.k]; }
  /** Zeichnung einmal malen, danach nur noch als Bild benutzen. */
  form(key, w, g, malen) { let q = this.cache.get(key); if (!q) { const m = this.k * this.b.dichte; q = document.createElement("canvas"); q.width = Math.ceil(w * m); q.height = Math.ceil(g * m); const c = q.getContext("2d"); c.scale(m, m); malen(c); this.cache.set(key, q); } return q; }
  setz(c, q, x, z, y = 0) { const [a, b] = this.px(x, z, y), w = q.width / this.b.dichte, g = q.height / this.b.dichte; c.drawImage(q, a - w / 2, b - g, w, g); }
  // ---------------------------------------------------------------- Menü zwischen den Tagen
  kopf() { const c = this.c, lv = c.get("lv"); this.oben.replaceChildren(h("span.p", null, `🪙 ${Math.round(c.get("taler"))}`), h("span.p", null, `☕ Stufe ${lv}` + (lv < C.LV_MAX ? ` · ${c.get("xp")}/${C.xp_need(lv)}` : ""))); }
  menue() {
    const b = this.b; this.s = null; this.fx = []; this.kopf(); this.links.replaceChildren(); this.rechts.replaceChildren(b.knopf("✕", "", () => b.ende()));
    this.unten.replaceChildren(b.knopf("🛠️", "Ausbauen", () => this.laden()), b.knopf("🪴", "Deko", () => this.deko()), h("button.sk.an", { onclick: () => this.oeffnen(), style: "min-width:150px" }, h("span", null, "🔔"), h("small", null, "Café öffnen")), b.knopf("📖", "Rezepte", () => this.buch()));
  }
  kauf(ok) { if (ok) { klang(this.a, 780); this.grund = null; this.a.zaehle("cafe_deko", this.c.get("deko").length, "max"); this.kopf(); } else { klang(this.a, 200); this.b.melde("Dafür reichen die Taler noch nicht."); } this.b.fachNeu(); }
  laden() { this.b.fach("Ausbauen", () => C.UPGRADES.items().map(([k, [n, e, t, max]]) => { const zu = has(C.STATIONS, k) && !C.station_open(this.c, k), p = C.up_cost(this.c, k); return this.b.zeile(zu ? "🔒" : e, `${n} ${C.up(this.c, k)}/${max}`, zu ? `ab Café-Stufe ${gi(C.STATIONS, k)[3]}` : t, !zu && (p == null ? "✓" : this.b.k(`${p} 🪙`, () => this.kauf(C.buy_up(this.c, k)), "gold"))); })); }
  deko() {
    const c = this.c, stil = (art, l, titel) => [h("h2", { style: "margin-top:10px" }, titel), l.map(([n, f, p], i) => { const da = has(c.get(art + "s"), i), an = c.get(art) === i; return this.b.zeile(h("i", { style: `display:block;width:26px;height:26px;border-radius:8px;background:${rgb(f)}` }), n, null, an ? "✓" : this.b.k(da ? "Nehmen" : `${p} 🪙`, () => this.kauf(C.pick_style(c, art, i)), da ? "rosa" : "gold")); })];
    this.b.fach("Deko", () => [h("p", null, "Je gemütlicher das Café, desto länger warten die Gäste."), C.DEKO.items().map(([k, [n, e, p, g]]) => this.b.zeile(e, n, `Gemütlichkeit +${g}`, has(c.get("deko"), k) ? "✓" : this.b.k(`${p} 🪙`, () => this.kauf(C.buy_deko(c, k)), "gold"))), stil("wall", C.WALLS, "Wände"), stil("floor", C.FLOORS, "Boden")]);
  }
  buch() { this.b.fach("Rezeptbuch", () => C.RECIPES.map(([id, n, e, g, sek, , lv]) => lv <= this.c.get("lv") ? this.b.zeile(e, n, `${gi(C.STATIONS, g)[0]} · ${sek} s`, `${Math.round(C.price(this.c, id))} 🪙`) : this.b.zeile("🔒", n, `ab Café-Stufe ${lv}`))); }
  // ---------------------------------------------------------------- Ein Tag im Café
  oeffnen() {
    const b = this.b; b.fachZu(); this.s = new C.Shift(this.c, null, Math.floor(Math.random() * 2 ** 31)); this.pause = false; this.fx = []; klang(this.a, TON.bell); this.rechts.replaceChildren(b.knopf("⏸", "", () => this.anhalten()));
    this.unten.replaceChildren(h("div", { style: "display:flex;gap:5px;overflow-x:auto;max-width:100%;padding:0 6px;touch-action:pan-x;pointer-events:auto" }, C.recipes(this.c).map(r => h("button.sk", { onclick: () => this.auftrag("cook", r[0]), "aria-label": r[1] + " kochen", style: "min-width:44px;padding:3px 7px;flex:none" }, h("span", null, r[2]), h("small", { style: "font-size:10px" }, gi(C.STATIONS, r[3])[1])))));
    if (!this.c.get("days")) b.melde("1. Unten ein Rezept antippen  2. Fertiges am Gerät abholen  3. Den Gast antippen", 11); this.tablettZeichen = null;
  }
  auftrag(art, was) { const m = this.s?.order(art, was); if (m) this.b.melde(m, 1.8); else klang(this.a, 600); }
  anhalten() { if (!this.s || this.pause) return; this.pause = true; this.b.fenster("Pause", "Die Gäste warten geduldig.", ["Weiter", () => this.pause = false], ["Tag abbrechen", () => { this.pause = false; this.menue(); }, "leise"]); }
  tipp(x, y) {
    if (!this.s) return this.b.fachZu(); if (this.pause) return; let best = null, bd = 1.15 * this.k;
    for (const g of this.s.guests) if (g.state === "wait") for (const [dx, dy] of [[0, 1], [-1, .5], [0, 2.3]]) { const [a, b] = this.px(g.x + dx, g.z, dy), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = g; } }
    if (best) return this.auftrag("serve", best); for (const [id, st] of C.STATIONS.items()) { const [a, b] = this.px(st[2], 1.35, 1.3); if (Math.abs(a - x) < 1.4 * this.k && Math.abs(b - y) < 1.6 * this.k) return C.station_open(this.c, id) ? this.auftrag("pick", id) : this.b.melde(`${st[0]}: ab Café-Stufe ${st[3]}`); }
  }
  plus(t, g, y = 2.2, farbe = "#ffd27a") { this.fx.push({ t, x: g.x, z: g.z, y, farbe, a: 0 }); }
  ereignis([k, g, n]) {
    if (TON[k]) klang(this.a, TON[k]); if (k === "served") this.plus(n < 3 ? "Lecker! 💜" : `${n}× Serie! 💜`, g, 2.2, "#ff9ec7"); else if (k === "part") this.plus("Und noch eins!", g, 2.2, "#fff"); else if (k === "paid") this.plus(`+${n} 🪙`, g, 2); else if (k === "lost") this.plus("Zu langsam … 💢", g, 2.2, "#ff8a8a");
    else if (k === "wrong") this.b.melde("Das hat der Gast nicht bestellt. Schau auf seine Sprechblase!", 2); else if (k === "tray") this.b.melde("Das Tablett ist voll! Erst servieren oder ein Teil links antippen und weglegen.", 2.4); else if (k === "closed") this.feierabend();
  }
  feierabend() {
    const r = C.finish(this.c, this.s), g = k => r.get(k), a = this.a, c = this.c, m = (k, v) => a.zaehle(k, v, "max"); this.s = null; m("cafe_days", c.get("days")); m("cafe_served", c.get("served")); m("cafe_lv", c.get("lv")); m("cafe_combo", g("combo")); m("cafe_total", g("total")); if (g("stars") === 3) a.zaehle("cafe_perfect"); if (g("coins")) a.muenzen(g("coins")); a.gutes({ spass: 6 }); this.menue(); this.b.sichern(false);
    this.b.fenster("Feierabend! " + ("⭐".repeat(g("stars")) || "🌙"), `${g("happy")} Gäste glücklich, ${g("lost")} gegangen\nVerkauf ${g("earned")} + Trinkgeld ${g("tips")} = ${g("total")} Taler${g("record") ? " (neuer Rekord!)" : ""}\n+${g("coins")} Mondmünzen${g("up") ? `\nDein Café ist jetzt Stufe ${c.get("lv")}!` : ""}${g("new").length ? "\nNeues Rezept: " + g("new").map(x => `${x[2]} ${x[1]}`).join(", ") : ""}`, ["Super!", null]);
  }
  tablett() { const s = this.s, z = s ? s.tray.map(t => t[0]).join() + "|" + s.queue.length : ""; if (z === this.tablettZeichen) return; this.tablettZeichen = z; if (!s) return; this.links.replaceChildren(h("span.p", null, `🍽️ ${s.tray.length}/${s.cap}`), ...s.tray.map(([id], i) => h("button.sk", { onclick: () => s.toss(i), "aria-label": gi(C.REC, id)[1] + " weglegen" }, h("span", null, gi(C.REC, id)[2])))); if (s.queue.length) this.links.append(h("span.p", null, `⏳ ${s.queue.length}`)); }
  schluss() { this.s = null; }
  // ---------------------------------------------------------------- Malen
  nacht() { const st = new Date().getHours(); return st >= 20 || st < 6; }
  raum() {
    const c0 = this.c, nacht = this.nacht(), key = [c0.get("wall"), c0.get("floor"), nacht, c0.get("lv"), c0.get("deko").length].join(); if (this.grund?.key === key) return this.grund; const q = document.createElement("canvas"), m = this.b.dichte, { W, H } = this.b, k = this.k; q.width = W * m; q.height = H * m; q.key = key; const c = q.getContext("2d"); c.scale(m, m); const wand = C.WALLS[c0.get("wall")][1], boden = C.FLOORS[c0.get("floor")][1], [x0, y0] = this.px(0, 0), [x1, y1] = this.px(16, 10), yo = y0 - 3.3 * k;
    c.fillStyle = rgb(mix(wand, [30, 18, 40], .72)); c.fillRect(0, 0, W, H); c.fillStyle = rgb(wand); c.fillRect(x0, yo, x1 - x0, y0 - yo); c.fillStyle = rgb(mix(wand, WEISS, .16)); for (let i = 0; i < 32; i += 2) c.fillRect(x0 + i * k / 2, yo, k / 2, y0 - yo); c.fillStyle = rgb(mix(wand, BRAUN, .55)); c.fillRect(x0, yo, x1 - x0, .16 * k);
    [1.55, 4.65, 8, 11.35].forEach((x, i) => { const [a, b] = this.px(x, 0, 2.95), g = c.createLinearGradient(0, b, 0, b + 1.4 * k); g.addColorStop(0, nacht ? "#1a1842" : "#78bef6"); g.addColorStop(1, nacht ? "#4a468c" : "#dcf0ff"); c.fillStyle = "#faf0e2"; c.beginPath(); c.roundRect(a - .62 * k, b, 1.24 * k, 1.5 * k, .1 * k); c.fill(); c.fillStyle = g; c.fillRect(a - .52 * k, b + .1 * k, 1.04 * k, 1.3 * k); const s = stift(c); if (nacht) { for (const [u, v] of [[-.3, .4], [.1, .25], [.34, .7], [-.12, .9]]) s.o(a + u * k - 1.5, b + v * k - 1.5, a + u * k + 1.5, b + v * k + 1.5, "#fff6c8"); if (i === 2) s.o(a - .24 * k, b + .3 * k, a + .16 * k, b + .7 * k, "#fff0be"); } else s.o(a - .4 * k, b + (.4 + .1 * i) * k, a + .2 * k, b + (.66 + .1 * i) * k, "#fff"); c.fillStyle = "#faf0e2"; c.fillRect(a - .03 * k, b + .1 * k, .06 * k, 1.3 * k); });
    for (let j = 0; j < 20; j++) { const a = this.px(0, j / 2)[1], b = this.px(0, (j + 1) / 2)[1]; if (c0.get("floor") === 3) for (let i = 0; i < 32; i++) { c.fillStyle = (i + j) % 2 ? rgb(boden) : "#7c6892"; c.fillRect(x0 + i * k / 2, a, k / 2 + .5, b - a + .5); } else { c.fillStyle = rgb(mix(boden, [60, 34, 40], [0, .07, .03, .1][j % 4])); c.fillRect(x0, a, x1 - x0, b - a + .5); c.strokeStyle = rgb(mix(boden, [60, 34, 40], .25)); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 6; i++) { const x = x0 + (i * 3 + j % 3) % 16 * k; c.moveTo(x, a); c.lineTo(x, b); } c.moveTo(x0, a); c.lineTo(x1, a); c.stroke(); } }
    c.fillStyle = rgb(mix(wand, BRAUN, .5)); c.fillRect(x0, y0 - .14 * k, x1 - x0, .18 * k); const deko = c0.get("deko"), s = stift(c);
    if (has(deko, "teppich")) { const a = this.px(5.2, 5), b = this.px(10.8, 7.4); s.o(...a, ...b, "#6e50b4"); s.b("#ffd66b", 3, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2 - 9, (b[1] - a[1]) / 2 - 6, 0, 7); }
    const [dx, dy] = this.px(0, C.DOOR[1] - .75), du = this.px(0, C.DOOR[1] + .75)[1]; s.r(dx - .12 * k, dy - 2.2 * k, dx + .14 * k, du, "#784a34", 4);
    if (has(deko, "lichter")) for (let i = 0; i < 33; i++) { const x = x0 + (i + .5) * (x1 - x0) / 33, y = yo + (.3 + .16 * Math.abs(Math.sin(i * .55))) * k, f = ["255,210,110", "255,150,190", "150,220,255", "170,240,170"][i % 4]; s.o(x - 8, y - 8, x + 8, y + 8, `rgba(${f},.4)`); s.o(x - 3.5, y - 3.5, x + 3.5, y + 3.5, `rgb(${f})`); }
    for (const [id, st] of C.STATIONS.items()) { c.globalAlpha = C.station_open(c0, id) ? 1 : .3; this.setz(c, this.form("g" + id, 2.4, 2.62, z => malGeraet(z, id)), st[2], 1.35); c.globalAlpha = 1; } for (const id of ["regal", "pflanze"]) if (has(deko, id)) this.setz(c, this.form("d" + id, ...GROSS[id], z => malDeko(z, id)), ...DEKO_AT[id]);
    return this.grund = q;
  }
  bild(dt, c, W, H) {
    this.t += dt; const s = this.s, k = this.k, T = this.t; if (s && !this.pause && !document.hidden) { const n = Math.max(1, Math.ceil(dt * 40)); for (let i = 0; i < n; i++) s.step(dt / n); const ev = s.events; s.events = []; for (const e of ev) this.ereignis(e); } this.tablett(); c.drawImage(this.raum(), 0, 0, W, H); const L = [], dazu = (z, f) => L.push([z, f]);
    for (const id of this.c.get("deko")) if (["aquarium", "kamin", "klavier", "statue"].includes(id)) dazu(DEKO_AT[id][1], () => this.setz(c, this.form("d" + id, ...GROSS[id], z => malDeko(z, id)), ...DEKO_AT[id]));
    for (let i = 0; i < C.up(this.c, "tische"); i++) { const [x, z] = C.TABLES[i]; dazu(z + .4, () => this.setz(c, this.form("tisch", 1.7, 1.32, malTisch), x, z + .3)); dazu(z - .05, () => this.setz(c, this.form("stuhl", .85, 1.25, malStuhl), x + 1.15, z + .2)); }
    const S = this.s; if (S) for (const g of S.guests) {
      const geht = ["in", "out", "angry"].includes(g.state), mood = g.state === "angry" || g.state === "wait" && g.left < g.total * .25 ? 2 : g.state === "eat" || g.state === "out" ? 1 : 0, sch = geht ? Math.floor(T * 9) % 4 : 0;
      dazu(g.z, () => { const q = this.form(["gast", g.kind, sch, mood].join(), 1.7, 2, z => malGast(z, g.kind, sch, mood)), [a, b] = this.px(g.x, g.z, geht ? 0 : .32 + (g.state === "eat" ? .05 * Math.abs(Math.sin(T * 7)) : 0)), w = q.width / this.b.dichte, y = q.height / this.b.dichte; c.save(); c.translate(a, b); if (g.face < 0) c.scale(-1, 1); c.drawImage(q, -w / 2, -y, w, y); c.restore(); });
      g.got.forEach((id, i) => dazu(C.TABLES[g.table][1] + .5, () => { const [x, z] = C.TABLES[g.table]; emoji(c, gi(C.REC, id)[2], ...this.px(x + .1 - i * .5, z + .3, .95), k * .6); }));
    }
    if (S) this.ort = [S.x, S.z]; const [lx, lz] = this.ort, im = bild(`outfits/${slug(this.a.d.outfit)}.webp`); dazu(lz, () => { if (!im) return; const g = 2.5 * k, w = g * im.naturalWidth / im.naturalHeight, [a, b] = this.px(lx, lz), geht = S?.moving, hop = geht ? Math.abs(Math.sin(S.walk * 11)) * .09 * k : Math.sin(T * 2) * .012 * k; c.fillStyle = "#0000002e"; c.beginPath(); c.ellipse(a, b, .42 * k, .15 * k, 0, 0, 7); c.fill(); c.save(); c.translate(a, b - hop); if (geht) c.rotate(Math.sin(S.walk * 11) * .05); if (S?.face < 0) c.scale(-1, 1); c.drawImage(im, -w / 2, -g, w, g); c.restore(); S?.tray.forEach(([id], i) => emoji(c, gi(C.REC, id)[2], a + (.6 + .3 * (i % 2)) * (S.face || 1) * k, b - (1.15 + .32 * (i >> 1)) * k, k * .5)); });
    L.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
    if (S) {
      for (const [id, l] of S.cook.items()) l.forEach((x, i) => { const [a, b] = this.px(gi(C.STATIONS, id)[2] + (i - (l.length - 1) / 2) * .85, 1.35, 2.75), fertig = x[1] <= 0, r = .42 * k, y = b + (fertig ? Math.sin(T * 6) * 2 : 0); c.fillStyle = fertig ? "#fffaf0" : "#17102ad0"; c.beginPath(); c.arc(a, y, r, 0, 7); c.fill(); c.strokeStyle = fertig ? "#6fdc7f" : "#ffb25e"; c.lineWidth = 3; c.beginPath(); c.arc(a, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (fertig ? 1 : 1 - x[1] / x[2])); c.stroke(); emoji(c, gi(C.REC, x[0])[2], a, y, k * .5); });
      for (const g of S.guests) if (g.state === "wait") { const n = g.wants.length, [a, b] = this.px(g.x, g.z, 2.95), w = (.75 * n + .25) * k, q = Math.max(0, g.left / g.total); c.fillStyle = "#fffaf0f2"; c.beginPath(); c.roundRect(a - w / 2, b - .5 * k, w, .98 * k, .25 * k); c.fill(); g.wants.forEach((id, i) => emoji(c, gi(C.REC, id)[2], a + (i - (n - 1) / 2) * .75 * k, b - .08 * k, k * .56)); c.fillStyle = "#0000002a"; c.fillRect(a - w / 2 + 5, b + .3 * k, w - 10, 3.5); c.fillStyle = q > .5 ? "#5cc46c" : q > .25 ? "#f0a93c" : "#e8503c"; c.fillRect(a - w / 2 + 5, b + .3 * k, (w - 10) * q, 3.5); }
      const rest = Math.max(0, 1 - S.t / C.DAY), bw = 150, bx = W / 2 - bw / 2; c.fillStyle = "#17102ac0"; c.beginPath(); c.roundRect(bx, 9, bw, 12, 6); c.fill(); c.fillStyle = rest > .2 ? "#ffd27a" : "#ff8a8a"; c.beginPath(); c.roundRect(bx + 2, 11, Math.max(0, (bw - 4) * rest), 8, 4); c.fill(); if (!rest) text(c, "Letzte Gäste …", W / 2, 32, 13);
    }
    for (const e of this.fx) { e.a += dt; c.globalAlpha = Math.max(0, 1 - e.a / 1.5); text(c, e.t, ...this.px(e.x, e.z, e.y + e.a * .7), 15, e.farbe); c.globalAlpha = 1; } this.fx = this.fx.filter(e => e.a < 1.5);
  }
}
