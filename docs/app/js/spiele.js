// Bühne für die Spiele: Vollbild im Querformat, Finger-Steuerung, Knöpfe am Rand
import { $, h } from "./app.js";
import { musikAn, musikAus } from "./stimme.js";
import { Farm } from "./farm.js";
import { Cafe } from "./cafe.js";
import { Reich } from "./reich.js";
const SPIEL = { farm: [Farm, "farm", 0], cafe: [Cafe, "cafe", 1], reich: [Reich, "realm", 2] };

const bilder = new Map(), zeichen = new Map();
export function bild(src) { let b = bilder.get(src); if (!b) { b = new Image(); b.src = "bilder/" + src; bilder.set(src, b); } return b.complete && b.naturalWidth ? b : null; }
/** Emoji als fertiges Bildchen (viel schneller als jedes Mal Text zu malen). */
export function emoji(ctx, z, x, y, g, mitte = true) {
  const r = g <= 20 ? 32 : g <= 44 ? 64 : 128, k = z + r; let c = zeichen.get(k); if (!c) { c = document.createElement("canvas"); c.width = c.height = Math.round(r * 1.35); const q = c.getContext("2d"); q.font = `${r}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(z, c.width / 2, c.height / 2 + r * .05); zeichen.set(k, c); }
  const s = g * 1.35; ctx.drawImage(c, x - s / 2, mitte ? y - s / 2 : y - s, s, s);
}
export function text(ctx, t, x, y, g, farbe = "#fff", rand = "#17102acc") { ctx.font = `700 ${g}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; if (rand) { ctx.lineWidth = g * .28; ctx.lineJoin = "round"; ctx.strokeStyle = rand; ctx.strokeText(t, x, y); } ctx.fillStyle = farbe; ctx.fillText(t, x, y); }

const farmText = f => `Tier ${f.get("b")?.get("haus") ?? 1} mit ${f.get("taler") ?? 0} Talern`;
class Buehne {
  constructor(app, name) {
    this.a = app; this.name = name; const [K, key, m] = SPIEL[name]; this.key = key; this.stil = m; this.el = $("#buehne"); this.el.hidden = false; this.cv = h("canvas"); this.c = this.cv.getContext("2d"); this.innen = h("div", { style: "position:absolute;pointer-events:none" });
    this.el.replaceChildren(this.cv, this.innen, h("div.mitte", { id: "warte" }, h("div", null, "Einen Moment …"))); this.finger = new Map(); this.K = K; this.offen = true;
    this.beiGroesse = () => { clearTimeout(this.gz); this.gz = setTimeout(() => this.groesse(), 60); }; addEventListener("resize", this.beiGroesse); this.steuerung(); this.groesse();
    this.beiVersteckt = () => { if (document.hidden) this.sichern(true); else { this.t0 = performance.now(); musikAn(app, m); } }; document.addEventListener("visibilitychange", this.beiVersteckt);
  }
  async vollbild() { try { await document.documentElement.requestFullscreen?.({ navigationUI: "hide" }); await screen.orientation?.lock?.("landscape"); } catch { /* iPhone: wird unten gedreht */ } }
  async start() {
    this.vollbild(); let stand = null, woher = ""; try { stand = await this.a.netz.spielHolen(this.key, (hd, pc) => new Promise(r => this.fenster("Zwei Spielstände", `Hier wurde am Handy und am PC gespielt. Mit welchem Stand möchtest du weitermachen? Der andere wird überschrieben.${this.key === "farm" ? ` PC: ${farmText(pc)}. Handy: ${farmText(hd)}.` : ""}`, ["💻 Vom PC", () => r("pc"), "gold"], ["📱 Vom Handy", () => r("handy"), "leise"]))); } catch (e) { woher = e.message; stand = this.a.spiel(this.key); }
    if (!this.offen) return; $("#warte")?.remove(); this.s = new this.K(this, stand); this.s.start?.(); if (woher && !this.a.pcAusGesagt) { this.a.pcAusGesagt = !this.a.netz.pcDa; this.melde(this.a.netz.pcDa ? woher + " Du spielst mit dem Stand auf dem Handy." : "Dein PC ist gerade aus. Spiel ruhig weiter, er bekommt alles, sobald Luna dort läuft.", 4); } this.groesse(); musikAn(this.a, this.stil); this.t0 = performance.now(); this.auto = performance.now();
    const lauf = n => { if (!this.offen) return; if (document.hidden) { setTimeout(() => requestAnimationFrame(lauf), 300); return; } setTimeout(() => requestAnimationFrame(lauf), Math.max(0, 1000 / (this.finger.size ? 60 : this.a.spart ? 20 : 30) - 8)); const dt = Math.min(.1, (n - this.t0) / 1000); this.t0 = n; try { this.c.setTransform(this.dichte, 0, 0, this.dichte, 0, 0); this.s.bild(dt, this.c, this.W, this.H); } catch (e) { console.error(e); if (!this.krank) { this.krank = true; this.melde("Hoppla, da ging etwas schief: " + e.message, 8); } } if (n - this.auto > 15000) { this.auto = n; this.a.spiel(this.key, this.s.stand()); if (this.a.netz.pc && this.key !== "realm") (this.a.d.spielNeu ??= {})[this.key] = 1; } }; requestAnimationFrame(lauf);
  }
  groesse() {
    const w = innerWidth, g = innerHeight, quer = w >= g, W = this.W = quer ? w : g, H = this.H = quer ? g : w, cs = getComputedStyle(document.documentElement), z = n => { const e = h("div", { style: `position:fixed;padding-top:env(safe-area-inset-${n})` }); document.body.append(e); const v = parseFloat(getComputedStyle(e).paddingTop) || 0; e.remove(); return v; }, o = z("top"), r = z("right"), u = z("bottom"), l = z("left"); void cs;
    this.gedreht = !quer; Object.assign(this.el.style, { left: 0, top: 0, width: W + "px", height: H + "px", transform: quer ? "none" : `translateX(${w}px) rotate(90deg)` });
    const [io, ir, iu, il] = quer ? [o, r, u, l] : [r, u, l, o]; Object.assign(this.innen.style, { left: il + "px", right: ir + "px", top: io + "px", bottom: iu + "px" }); this.rand = { l: il, r: ir, o: io, u: iu };
    this.dichte = Math.min(devicePixelRatio || 1, this.a.spart ? 1.25 : 2); this.cv.width = Math.round(W * this.dichte); this.cv.height = Math.round(H * this.dichte); this.s?.groesse?.(W, H);
  }
  ort(e) { return this.gedreht ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]; }
  steuerung() {
    const c = this.cv, F = this.finger; let abstand = 0, zwei = false;
    c.addEventListener("pointerdown", e => { c.setPointerCapture?.(e.pointerId); const [x, y] = this.ort(e); F.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now(), weg: 0 }); if (F.size === 1) { zwei = false; this.s?.runter?.(x, y); } else { zwei = true; this.s?.abbruch?.(); const [a, b] = [...F.values()]; abstand = Math.hypot(a.x - b.x, a.y - b.y); } });
    c.addEventListener("pointermove", e => { const f = F.get(e.pointerId); if (!f || !this.s) return; const [x, y] = this.ort(e), dx = x - f.x, dy = y - f.y; f.x = x; f.y = y; f.weg += Math.hypot(dx, dy); if (F.size >= 2) { const [a, b] = [...F.values()], n = Math.hypot(a.x - b.x, a.y - b.y); if (abstand > 10) this.s.zoom?.(n / abstand, (a.x + b.x) / 2, (a.y + b.y) / 2); abstand = n; this.s.schieb?.(dx / 2, dy / 2); } else if (!zwei && f.weg > 9) { if (!f.los) { f.los = true; this.s.ziehStart?.(f.x0, f.y0); this.s.zieh?.(x - f.x0, y - f.y0, x, y); } else this.s.zieh?.(dx, dy, x, y); } });
    const hoch = e => { const f = F.get(e.pointerId); if (!f) return; F.delete(e.pointerId); if (zwei || !this.s) return; if (f.los) this.s.ziehEnde?.(f.x, f.y); else this.s.tipp?.(f.x, f.y, performance.now() - f.t); }; c.addEventListener("pointerup", hoch); c.addEventListener("pointercancel", e => { F.delete(e.pointerId); this.s?.abbruch?.(); });
    c.addEventListener("wheel", e => { e.preventDefault(); this.s?.zoom?.(e.deltaY < 0 ? 1.12 : .89, ...this.ort(e)); }, { passive: false });
    // Listen in gedrehter Ansicht selbst scrollen (Browser wischen sonst in die falsche Richtung)
    let sf = null; this.el.addEventListener("pointerdown", e => { const l = this.gedreht && e.pointerType !== "mouse" && e.target.closest(".fach,.mitte>div"); sf = l ? { l, y: this.ort(e)[1], weg: 0 } : null; }, true); this.el.addEventListener("pointermove", e => { if (!sf) return; const y = this.ort(e)[1]; sf.l.scrollTop -= y - sf.y; sf.weg += Math.abs(y - sf.y); sf.y = y; }, true); this.el.addEventListener("click", e => { if (sf?.weg > 12) { e.stopPropagation(); e.preventDefault(); } sf = null; }, true);
  }
  // ---- Bausteine für die Spiele
  hud(stil, ...k) { const e = h("div.hud", { style: stil }, k); this.innen.append(e); return e; }
  knopf(e, t, f, an) { return h("button.sk" + (an ? ".an" : ""), { onclick: f }, h("span", null, e), t && h("small", null, t)); }
  fach(titel, bau) { this.fachZu(); const e = this._f = h("div.fach.quer", { style: "pointer-events:auto;" + (this.gedreht ? "touch-action:none" : "") }); this._fb = [titel, bau]; this.innen.append(e); this.fachNeu(); }
  fachNeu() { if (!this._f) return; const y = this._f.scrollTop, [t, b] = this._fb; this._f.replaceChildren(h("h2", null, typeof t === "function" ? t() : t), h("button.zu", { onclick: () => this.fachZu(), "aria-label": "Schließen" }, "✕"), ...[b()].flat(9).filter(Boolean)); this._f.scrollTop = y; }
  fachZu() { this._f?.remove(); this._f = null; this.s?.fachWeg?.(); }
  zeile(e, titel, klein, rechts) { return h("div.zeile", null, typeof e === "string" && e.endsWith(".webp") ? h("img", { src: "bilder/" + e, alt: "" }) : h("span.emo", null, e), h("div", null, h("b", null, titel), klein && h("small", null, klein)), rechts); }
  k(t, f, art = "rosa", aus) { return h("button.knopf." + art, { onclick: f, disabled: !!aus }, t); }
  melde(t, sek = 3) { if (!t) return; this._m?.remove(); const m = this._m = h("div.meld", null, t); this.innen.append(m); clearTimeout(this._mz); this._mz = setTimeout(() => m.remove(), sek * 1000); }
  fenster(titel, txt, ...knoepfe) { this._w?.remove(); const w = this._w = h("div.mitte", { style: "pointer-events:auto" }, h("div", null, h("h2", null, titel), typeof txt === "string" ? h("p", null, txt) : txt, h("div.knoepfe", null, knoepfe.map(([t, f, art]) => h("button.knopf." + (art ?? "rosa"), { onclick: () => { w.remove(); if (this._w === w) this._w = null; f?.(); } }, t))))); this.el.append(w); return w; }
  async sichern(ende) { if (!this.s) return; const st = this.s.stand(); this.a.save(); try { if (st) await this.a.netz.spielGeben(this.key, st, ende); else this.a.spiel(this.key, null); } catch (e) { if (this.a.netz.gekoppelt && this.key !== "realm") this.a.toast(this.a.netz.pcDa ? "Spielstand ist auf dem Handy gesichert. Der PC hat ihn noch nicht: " + e.message : "Spielstand ist auf dem Handy gesichert. Der PC bekommt ihn, sobald Luna dort wieder läuft."); } }
  zurueck() { history.pushState({ luna: 1 }, ""); if (this._w) return; if (this._f) return this.fachZu(); this.fenster("Spiel verlassen?", "Dein Fortschritt wird gespeichert.", ["Weiterspielen", null], ["Verlassen", () => this.ende(), "leise"]); }
  ende() {
    if (!this.offen) return; this.s?.schluss?.(); this.offen = false; this.sichern(true); musikAus(); removeEventListener("resize", this.beiGroesse); document.removeEventListener("visibilitychange", this.beiVersteckt); this.el.replaceChildren(); this.el.hidden = true; this.a.buehne = null; try { screen.orientation?.unlock?.(); } catch { /* egal */ } if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); this.a.letzte = Date.now(); this.a.anzeige(); if (this.a.seite) this.a.neu();
  }
}
export function spielStart(a, name) { if (a.buehne) return; a.buehne = new Buehne(a, name); a.buehne.start(); }
