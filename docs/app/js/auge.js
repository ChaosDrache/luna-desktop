// Bilder ansehen auf dem Handy, ohne PC und (nach dem Laden) ohne Internet. Die Bild-KI beschreibt nüchtern, Luna macht daraus ihre Antwort.
import { h, wahl } from "./app.js";
import { holen } from "./fotos.js";
import { KI, NOT, NOTTEXT, TABU, NETZ, ladeText } from "./ki.js";
export const MB = 350;
const FRAGE = "Was ist auf dem Bild zu sehen? Antworte auf Deutsch in einem kurzen Satz.";
// Diese Fragen beantwortet schon die Beschreibung selbst.
const ALLGEMEIN = /^(schau|guck|sieh|hey|hallo|na|luna|[\s,!.?])*((was|wer) (ist|siehst|sind|erkennst|zeigt)( du)?( das| hier| da| dort| zu| auf| dem| diesem| bild| foto| sehen| drauf| denn)*|wie (findest|gefällt)( du)?( das| es| dir| mein| meine| mein| bild| foto| er| sie)*|gefällt( es| er| sie| das)? dir( das| es| mein| bild)*|kannst du( das)?( bild| foto| es)? (sehen|erkennen))[\s?!.]*$/i;

export class Auge extends KI {
  constructor(a) { super(a); this.mb = MB; this.nein = null; this.geht().then(g => { this.nein = g; }); }
  get d() { return this.a.d.auge ??= {}; }
  get arbeiter() { return "ki/auge.js" + (window.AUGE_TEST ? "?test=" + encodeURIComponent(window.AUGE_TEST) : ""); }
  async holen() {
    const g = await this.geht(); if (g) throw new Error(g); let wach; this.stand = "lädt"; this.p = 0; this.mbDa = ""; this.abbruch = false; this.a.ki.aus(); this.melden(); try { wach = await navigator.wakeLock?.request("screen"); } catch { /* egal */ }
    try { await navigator.storage?.persist?.(); await this.ladenZaeh("auge"); this.an = this.d.fertig = "auge"; this.kaputt = false; this.fehler = 0; this.a.save(); this.schlafen(); }
    catch (e) { console.warn(e); this.aus(); throw new Error(this.abbruch ? "Abgebrochen. Beim nächsten Mal geht es dort weiter." : /speicher/.test(e.message) ? "Dein Handy hat nicht genug freien Speicher." : /network|fetch|cache/i.test(e.message) ? "Der Download ist abgebrochen. Versuch es nochmal, er geht dort weiter." : "Die Bild-KI läuft auf diesem Handy leider nicht."); }
    finally { this.stand = ""; wach?.release?.().catch(() => { }); this.melden(); }
  }
  async loeschen() { this.aus(); delete this.d.fertig; await caches.delete("bildki-1"); this.a.save(); this.melden(); }
  /** Schon laden, während man noch den Text zum Bild schreibt. Beide KIs zugleich wären zu viel für den Arbeitsspeicher. */
  async vorbereiten() { if (!this.bereit || this.an || this.stand || this.waermt) return; this.a.ki.aus(); this.waermt = this.starten().catch(e => { console.warn(e); this.aus(); }); await this.waermt; this.waermt = null; if (this.w) this.schlafen(); }
  /** -> { ant: Lunas Antwort, seh: was auf den Bildern ist } oder null */
  async ansehen(text, blobs) {
    if (NOT.test(text)) return { ant: NOTTEXT }; if (!this.bereit) return null;
    try {
      await this.waermt; this.a.ki.aus(); await this.starten(); const seh = []; for (const bild of blobs) seh.push(satz((await this.ruf({ t: "schau", bild, text: FRAGE }, 120)).s));
      let extra = ""; const frage = /\?/.test(text) && !ALLGEMEIN.test(text); if (frage) extra = satz((await this.ruf({ t: "schau", bild: blobs.at(-1), text: text.slice(0, 300) + " Antworte auf Deutsch in einem kurzen Satz.", max: 50 }, 120)).s);
      this.fehler = 0; this.schlafen(); if (seh.concat(extra).some(s => TABU.test(s))) return { ant: "Hmm, dazu sag ich lieber nichts. *schaut weg* Zeig mir doch etwas anderes!", seh: "" };
      return { ant: lunaSatz(text, seh, extra), seh: seh.join(" Zweites Bild: ") };
    } catch (e) { console.warn(e); if (++this.fehler > 1) this.kaputt = true; this.aus(); this.melden(); return null; }
  }
}
/** Das letzte Bild, das Luna noch nicht gesehen hat (auch solche, die früher auf den PC gewartet haben). */
export const offenes = a => { const v = a.d.verlauf, i = v.findLastIndex(m => m.img?.length); return i >= 0 && !v[i].seh && (v[i].offen || v.slice(i + 1, i + 3).some(m => m.r === "luna" && m.t.startsWith("*legt das Bild ganz vorsichtig bereit*"))) ? v[i] : null; };
export async function nachholen(a) {
  const m = offenes(a); if (!m || !a.auge.bereit || a.denkt) return; a.denkt = "bild"; a.neu("chat"); let r = null; try { const b = await holen(m.img); r = b.length ? await a.auge.ansehen(m.t, b) : { ant: "Hmm, das Bild ist nicht mehr da. Zeigst du es mir nochmal?", seh: "-" }; } catch (e) { console.warn(e); }
  a.denkt = false; if (r) { delete m.offen; m.seh = r.seh || "-"; a.d.verlauf.push({ r: "luna", t: r.ant, ts: Date.now() }); } a.save(); a.neu("chat"); if (r && a.seite !== "chat") a.sagen(r.ant);
}
/** Nur ganze Sätze, höchstens zwei, und so, wie Luna es sagen würde. */
export function satz(s) {
  s = s.replace(/\s+/g, " ").replace(/\*\*/g, "").trim(); const l = s.match(/.*?[.!?](?=\s|$)/g); s = (l ? l.slice(0, 2).join("") : s + ".").trim();
  return s.replace(/^(Das|Dieses|Auf dem) (Bild|Foto) zeigt /i, "Ich sehe ").replace(/^(Auf|In) dem (Bild|Foto) (befindet sich|ist) /i, "Auf deinem Bild ist ").replace(/^(Auf|In) dem (Bild|Foto) (befinden sich|sind) /i, "Auf deinem Bild sind ").replace(/^Dies ist /, "Das ist ").replace(/^(Ein|Eine|Zwei|Drei|Mehrere) /, (_, w) => `Ich glaube, das ${/^Eine?$/.test(w) ? "ist" : "sind"} ${w.toLowerCase()} `).replace(/ zu sehen, auf dem Bild\b/i, "");
}
function lunaSatz(text, seh, extra) {
  const t = text.toLowerCase(), alles = seh.join(" "), was = seh.length === 1 ? seh[0] : seh.map((s, i) => `Bild ${i + 1}: ${s}`).join(" ");
  if (extra) return `*schaut ganz genau hin* ${extra.replace(/^Ich glaube, das (ist|sind) (.)/, (_, v, b) => b.toUpperCase())}`;
  const an = /(geschenk|gekriegt|bekommen|geschenkt)/.test(t) ? wahl(["Oh, was für ein tolles Geschenk!", "Wow, das ist ja ein schönes Geschenk!"]) : /(gemalt|gebastelt|gebaut|gezeichnet|selbst gemacht|gekocht|gebacken)/.test(t) ? "Das hast du selbst gemacht? Toll!" : /(urlaub|verreist|ausflug)/.test(t) ? "Oh, da wäre ich gern mitgekommen!" : /(traurig|kaputt|gestorben|verloren|vermisse)/.test(t) ? "Oh nein, das tut mir leid." : wahl(["Oh, zeig mal!", "Ooh, spannend!", "Danke, dass du mir das zeigst!"]);
  const traurig = an.startsWith("Oh nein"), ende = traurig ? "*legt einen Flügel um dich*" : /drache/i.test(alles) ? wahl(["Ein Drache, genau wie ich! 🐉", "Der sieht ja aus wie ein Verwandter von mir! 🐉"]) : wahl(["Magst du mir mehr davon erzählen? 💜", "Das gefällt mir! *wedelt mit dem Schweif*", "Was gefällt dir daran am besten?"]);
  return `*${wahl(["beugt sich neugierig vor", "schaut ganz genau hin", "macht große Augen"])}* ${an} ${was} ${ende}`;
}
/** Laden-Knopf mit Fortschritt, im Chat und in den Einstellungen. */
export function augeLaden(a) {
  const k = a.auge; if (k.stand === "lädt") return h("div", null, h("p", null, ladeText(k, "Fast fertig, Luna setzt die Brille auf")), h("div.balken", { style: "width:100%" }, h("i", { style: `width:${k.p * 100}%` })), h("p", null, "Lass Luna bitte offen, bis alles geladen ist."), h("button.knopf.leise", { onclick: () => k.stoppen() }, "Abbrechen"));
  return h("button.knopf.rosa.breit", { onclick: async () => { if (!confirm(`Bild-KI laden?\n\n${NETZ(MB)}`)) return; try { await k.holen(); a.toast("Fertig! Luna kann jetzt am Handy Bilder ansehen.", true); nachholen(a); } catch (e) { a.toast(e.message); } } }, `👁️ Bild-KI laden (${MB} MB)`);
}
export function augeKarte(a) {
  const k = a.auge, da = k.d.fertig, c = h("div.karte", { id: "k-auge" }, h("h2", null, "👁️ Bilder ansehen am Handy")); if (!da && k.nein) { c.append(h("p", null, k.nein), h("p", null, "Bilder kann sich hier nur deine PC-Luna ansehen.")); return c; }
  if (k.stand !== "lädt") c.append(h("p", null, da ? "Eingeschaltet. Luna sieht sich deine Bilder selbst an, auch wenn dein PC aus ist. Die Bilder bleiben auf deinem Handy." : "Damit sieht sich Luna deine Bilder selbst an, ganz ohne PC. Du lädst die Bild-KI einmal, danach geht sie ohne Internet. Deine Bilder bleiben auf dem Handy."), h("p", null, "Sie ist klein und irrt sich manchmal."));
  if (k.kaputt) c.append(h("p", null, "Die Bild-KI ist abgestürzt. Nach einem Neustart von Luna geht sie wieder.")); if (!da) c.append(augeLaden(a));
  else c.append(h("button.knopf.leise", { onclick: async () => { if (!confirm("Bild-KI vom Handy löschen?\n\nDu kannst sie später wieder laden.")) return; await k.loeschen(); a.toast("Gelöscht. Der Speicher ist wieder frei."); } }, "Vom Handy löschen"));
  c.append(h("p", { style: "font-size:12px;margin-top:10px" }, "Bild-KI: LFM2.5-VL von Liquid AI (LFM Open License v1.0). Der Download kommt von Hugging Face.")); return c;
}