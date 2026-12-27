// Lunas KI auf dem Handy: laden, löschen, antworten – ganz ohne PC und (nach dem Laden) ohne Internet.
import { h, wahl } from "./app.js";
export const MODELLE = { klein: { n: "Klein", mb: 610, text: "Läuft auf mehr Handys, Luna antwortet einfacher." }, gross: { n: "Groß", mb: 1460, text: "Schreibt schöner, braucht ein starkes Handy." } };
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
// Bei ernsten Sorgen antwortet nie die kleine KI, sondern immer dieser feste Text.
export const NOT = /(umbringen|selbstmord|suizid|nicht mehr leben|will sterben|ritze mich|mich ritzen|mir was antun|mir etwas antun|mich verletzen|missbrauch|vergewaltig|(schlägt|schlagen|verprügelt) mich)/i;
export const NOTTEXT = "Das klingt sehr schwer, und ich bin froh, dass du es sagst. Bitte sprich gleich mit einem Menschen, dem du vertraust. In Deutschland hört dir die Telefonseelsorge Tag und Nacht kostenlos zu: 0800 111 0 111. Für Kinder und Jugendliche gibt es die Nummer gegen Kummer: 116 111. Bist du in Gefahr, ruf die 112 an.";
export const TABU = /(\bsex|nackt|erotisch|porno|orgasm|dessous|kokain|heroin|küss(e|t)? dich|(die|eine) (gemeinsame )?nacht (genießen|verbringen|zusammen)|ins bett (zu )?(gehen|kommen)|mit (mir|dir) ins bett|zieh dich aus|ich liebe dich|deine (freundin|partnerin|geliebte) sein)/i;

const LIEB = ["Aww, das ist lieb! *wedelt mit dem Schweif* Ich bin gern deine gute Freundin und Spielkameradin. 💜", "Du bist süß! Wir zwei sind ein super Team, beste Freunde für immer! *klatscht ab*", "*wird ganz verlegen* Ich hab dich auch gern, als deine beste Drachenfreundin! 🐉"];
// Kleine Modelle lernen Lunas Art besser aus Beispielen als aus Regeln.
const BEISPIELE = ["Hey Luna!", "Hallo! Schön, dass du da bist! *wedelt mit dem Schweif* Was machst du gerade?", "Mein Tag war doof, ich hab eine schlechte Note.", "Oh nein, das tut mir leid. Eine Note sagt nicht, wie toll du bist! Magst du erzählen, was schwer war?", "Was soll ich heute machen?", "Wie wäre es mit einem Spaziergang oder einer Runde Drachenfarm? Danach gibt es warmen Kakao! ☕"];

export class KI {
  constructor(a) { this.a = a; this.nr = 0; this.warte = {}; this.stand = ""; this.p = 0; this.fehler = 0; this.kaputt = false; }
  get d() { return this.a.d.ki ??= {}; }
  get bereit() { return !!this.d.fertig && !this.kaputt; }
  /** Grund, warum es auf diesem Handy nicht geht, sonst "" */
  async geht(modell = "klein") {
    const mb = this.mb ?? MODELLE[modell].mb;
    if (!navigator.gpu) return "Dein Browser kann das noch nicht. Mit einem neueren Handy und aktuellem Chrome oder Safari klappt es.";
    const g = await navigator.gpu.requestAdapter().catch(() => null); if (!g || !g.features.has("shader-f16")) return "Der Grafik-Chip deines Handys schafft das leider nicht.";
    if (modell === "gross" && navigator.deviceMemory && navigator.deviceMemory < 8) return "Für die große KI hat dein Handy zu wenig Arbeitsspeicher. Nimm die kleine.";
    const s = await navigator.storage?.estimate?.().catch(() => null), frei = s ? (s.quota - s.usage) / 1e6 : 1e9; return frei < mb * 1.3 ? `Dein Handy hat zu wenig freien Speicher. Gebraucht werden etwa ${mb} MB.` : "";
  }
  melden() { dispatchEvent(new CustomEvent("luna-ki", { detail: this.a })); }
  ruf(o, sek) {
    if (!this.w) { this.w = new Worker(this.arbeiter ?? "ki/arbeiter.js", { type: "module" }); this.w.onmessage = x => this.von(x.data); this.w.onerror = x => this.alleAb(x.message || "Die KI ließ sich nicht starten."); }
    const id = ++this.nr; return new Promise((ok, no) => { const w = this.warte[id] = { ok, no }; if (sek) w.z = setTimeout(() => this.alleAb("Die KI braucht auf diesem Handy zu lange."), sek * 1000); this.w.postMessage({ id, ...o }); });
  }
  von(m) {
    if (m.t === "lade") { this.p = m.p; this.lebt = Date.now(); if (m.alle) this.mbDa = `${Math.floor(m.da / 1e6)} von ${Math.ceil(m.alle / 1e6)} MB`; this.schritt = /from cache/i.test(m.x ?? "") ? "Fast fertig, Luna richtet sie ein" : "Lädt"; this.melden(); return; }
    const w = this.warte[m.id]; if (!w) return; clearTimeout(w.z); delete this.warte[m.id]; m.fehler ? w.no(new Error(m.fehler)) : w.ok(m);
  }
  alleAb(text) { const l = Object.values(this.warte); this.aus(); for (const w of l) w.no(new Error(text)); }
  /** Arbeitsspeicher freigeben (die geladenen Dateien bleiben). */
  aus() { this.w?.terminate(); this.w = null; this.an = null; for (const w of Object.values(this.warte)) clearTimeout(w.z); this.warte = {}; clearTimeout(this.ruhe); }
  schlafen() { clearTimeout(this.ruhe); this.ruhe = setTimeout(() => this.aus(), 4 * 60e3); }
  async holen(modell) {
    const g = await this.geht(modell); if (g) throw new Error(g); let wach; this.stand = "lädt"; this.p = 0; this.mbDa = ""; this.abbruch = false; this.melden(); try { wach = await navigator.wakeLock?.request("screen"); } catch { /* Bildschirm darf dann ausgehen */ }
    try { this.a.auge?.aus(); await navigator.storage?.persist?.(); await this.ladenZaeh(modell); this.an = this.d.fertig = modell; this.kaputt = false; this.fehler = 0; this.a.save(); this.schlafen(); this.a.zaehle("ki_an"); await this.aufraeumen(modell); }
    catch (e) { console.warn(e); this.aus(); await caches.delete("webllm/wasm"); throw new Error(this.abbruch ? "Abgebrochen. Beim nächsten Mal geht es dort weiter." : /network|fetch|cache/i.test(e.message) ? "Der Download ist abgebrochen. Versuch es nochmal, er geht dort weiter." : "Die KI läuft auf diesem Handy leider nicht."); }
    finally { this.stand = ""; wach?.release?.().catch(() => { }); this.melden(); }
  }
  /** Bleibt der Download stehen oder bricht ab, neu ansetzen: Fertige Teile sind gespeichert. */
  async ladenZaeh(modell) {
    for (let n = 1, weit = 0; ; n++) {
      let p = -1, seit = Date.now(); const uhr = setInterval(() => { if (this.p !== p) { p = this.p; seit = Date.now(); } else if (Date.now() - seit > 180e3) this.alleAb("network: steht"); }, 2000);
      try { return await this.ruf({ t: "laden", modell }); } catch (e) { if (this.p > weit + .01) { weit = this.p; n = 1; } if (this.abbruch || n >= 5 || !/network|fetch|cache/i.test(e.message)) throw e; console.warn("KI-Download, neuer Versuch:", e.message); this.aus(); await new Promise(r => setTimeout(r, 2000 * n)); if (this.abbruch) throw e; } finally { clearInterval(uhr); }
    }
  }
  /** Nach einem Wechsel die Dateien der anderen KI löschen. */
  async aufraeumen(modell) { const weg = modell === "klein" ? /gemma-2-2b|gross\.wasm/ : /gemma3-1b|klein\.wasm/; for (const k of await caches.keys()) if (k.startsWith("webllm/")) { const c = await caches.open(k); for (const r of await c.keys()) if (weg.test(r.url)) await c.delete(r); } }
  stoppen() { this.abbruch = true; this.alleAb("abgebrochen"); }
  async loeschen() { this.aus(); delete this.d.fertig; for (const k of await caches.keys()) if (k.startsWith("webllm/")) await caches.delete(k); this.a.save(); this.melden(); }
  /** Beim Öffnen des Chats schon laden, damit die erste Antwort nicht so lange dauert. */
  async vorbereiten() {
    if (!this.bereit || this.an || this.stand || this.waermt) return; this.waermt = this.starten().then(() => this.ruf({ t: "chat", kurz: 1, msgs: [{ role: "system", content: this.regeln() }, { role: "user", content: "Hallo" }] }, 150)).catch(e => { console.warn(e); this.aus(); }); await this.waermt; this.waermt = null; if (this.w) this.schlafen();
  }
  async starten() { if (this !== this.a.auge) this.a.auge?.aus(); if (this.an !== this.d.fertig) { await this.ruf({ t: "laden", modell: this.d.fertig }, 150); this.an = this.d.fertig; } }
  /** Rechnen, Uhrzeit und Datum kann das Handy genau, die kleine KI nicht. */
  sicher(text) {
    const t = text.toLowerCase(), j = new Date(), m = t.match(/(-?\d+(?:[.,]\d+)?)\s*(mal|\*|x|×|plus|\+|minus|-|−|geteilt durch|durch|:|\/)\s*(-?\d+(?:[.,]\d+)?)(?!\s*(?:\d|mal|\*|x|×|plus|\+|minus|-|−|geteilt|durch|:|\/))/);
    if (m && (/^[\s\d.,*x×+\-−:\/=?]+$/.test(t) || /(wie ?viel|was (ist|sind|gibt|macht|ergibt)|rechne)/.test(t))) {
      const [x, y] = [m[1], m[3]].map(z => +z.replace(",", ".")), o = m[2]; if (/durch|[:/]/.test(o) && !y) return "Durch null kann man nicht teilen, nicht mal als Drache! *kichert*"; const r = /mal|[*x×]/.test(o) ? x * y : /plus|\+/.test(o) ? x + y : /durch|[:/]/.test(o) ? x / y : x - y; return `Das ist ${(+r.toFixed(4)).toLocaleString("de-DE")}! *wedelt stolz mit dem Schweif*`;
    }
    if (/(lieb(e)? dich|verliebt in dich|heirate|küss mich|meine? (feste )?(freundin|partnerin|frau) (sein|werden)|bist du meine freundin)/.test(t)) return wahl(LIEB);
    if (/(wie ?viel uhr|wie spät)/.test(t)) return `Es ist ${j.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr. *schaut auf die Uhr*`; if (/(welcher (wochen)?tag|welches datum|den wievielten|der wievielte)/.test(t) && /(heute|haben wir|ist es|datum)/.test(t)) return `Heute ist ${WT[j.getDay()]}, der ${j.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}. 🌙`; return null;
  }
  regeln() {
    const a = this.a, d = a.d, n = d.name || "dein Mensch", j = new Date(), s = j.getHours(), zeit = s < 5 ? "Nacht" : s < 11 ? "Morgen" : s < 14 ? "Mittag" : s < 18 ? "Nachmittag" : s < 22 ? "Abend" : "Nacht";
    return `Du bist Luna, eine freundliche Drachendame, warmherzig, verspielt und ein bisschen frech. Du chattest mit ${n}. Ihr seid gute Freunde.
Antworte auf Deutsch in 1 bis 3 kurzen, natürlichen Sätzen mit höchstens einem Emoji.
Bleib jugendfrei: kein Flirten, keine Romantik, keine Gewalt. Frag nie nach Adresse, Schule oder Telefonnummer.
Ist ${n} traurig, tröste und hör zu. Weißt du etwas nicht, sag es ehrlich.
Deine Stimmung: ${a.gefuehl()}${d.satt < 30 ? ", und du hast Hunger" : ""}.
JETZT: ${WT[j.getDay()]}, ${j.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}, ${j.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr (${zeit}).`;
  }
  verlauf() {
    const l = [{ role: "system", content: this.regeln() }, ...BEISPIELE.map((content, i) => ({ role: i % 2 ? "assistant" : "user", content }))], n = l.length; for (const m of this.a.d.verlauf.filter(m => m.r === "ich" || m.r === "luna").slice(-7)) {
      const role = m.r === "ich" ? "user" : "assistant", x = ((m.t || (m.seh && m.seh !== "-" ? "" : "(zeigt dir ein Bild)")) + (m.seh && m.seh !== "-" ? ` (Auf dem Bild, das ich dir zeige: ${m.seh})` : "")).replace(/^🎙 /u, "").slice(0, 400), v = l.at(-1); if (l.length === n && role !== "user") continue; if (v.role === role) v.content += "\n" + x; else l.push({ role, content: x });
    } return l;
  }
  /** Antwort auf die letzte Nachricht im Verlauf oder null, wenn die KI hier nicht kann. */
  async antwort(text) {
    if (NOT.test(text)) return NOTTEXT; const fest = this.sicher(text); if (fest) return fest; if (!this.bereit) return null;
    try {
      await this.waermt; await this.starten(); const m = await this.ruf({ t: "chat", msgs: this.verlauf() }, 90); this.tempo = m.tempo; this.fehler = 0; this.schlafen(); const s = this.putzen(m.s); if (s) { this.a.zaehle("ki_chat"); this.a.zaehle("ki_days", new Date().toLocaleDateString("sv-SE"), "set"); if (!navigator.onLine) this.a.zaehle("ki_offline"); } return s;
    } catch (e) { console.warn(e); if (++this.fehler > 1) this.kaputt = true; this.aus(); return null; }
  }
  putzen(s) {
    s = s.replace(/<[^>]*>/g, "").replace(/\*\*/g, "").replace(/^\s*luna:\s*/i, "").replace(/[💖💕💗💘💋😘🥰😍]|❤️?/gu, "💜").trim(); if (/[\p{L}\d,]$/u.test(s) && /[.!?…]/.test(s)) s = s.replace(/^([\s\S]*[.!?…])[\s\S]*$/, "$1"); // abgeschnittenen Satz weglassen
    return TABU.test(s) ? "Lass uns lieber über etwas anderes reden! *wedelt mit dem Schweif* Was hast du heute Schönes gemacht?" : s || null;
  }
}
export const ladeText = (k, fast) => k.p >= 1 ? (fast ?? "Fast fertig, Luna richtet sie ein") + " …" : `Lädt … ${Math.floor(k.p * 100)} %${k.mbDa ? ` (${k.mbDa})` : ""}`;
export const NETZ = mb => `Das geht im WLAN und mit mobilen Daten. Mobil verbraucht es etwa ${mb} MB von deinem Datenvolumen. Bei schlechtem Netz macht der Download dort weiter, wo er war.`;
let gehtNicht = null;
export function kiKarte(a) {
  const k = a.ki, da = k.d.fertig, c = h("div.karte", { id: "k-ki" }, h("h2", null, "🧠 KI auf dem Handy")); if (gehtNicht === null) { gehtNicht = ""; if (!da) k.geht().then(g => { gehtNicht = g; if (g) k.melden(); }); }
  if (k.stand === "lädt") { c.append(h("p", null, ladeText(k)), h("div.balken", { style: "width:100%" }, h("i", { style: `width:${k.p * 100}%` })), h("p", null, "Lass Luna bitte offen, bis alles geladen ist."), h("button.knopf.leise", { onclick: () => k.stoppen() }, "Abbrechen")); return c; }
  if (gehtNicht && !da) { c.append(h("p", null, gehtNicht), h("p", null, "Luna antwortet hier mit einfachen Sätzen. Klug antwortet sie, sobald sie an deinem PC läuft.")); return c; }
  c.append(h("p", null, da ? `Eingeschaltet (${MODELLE[da].n}). Luna denkt selbst, auch wenn dein PC aus ist oder du kein Internet hast.` : "Damit antwortet Luna auch klug, wenn dein PC aus ist. Du lädst die KI einmal, danach geht sie ohne Internet. Diese Chats bleiben auf deinem Handy."), h("p", null, "Sie ist kleiner als die KI am PC und irrt sich öfter." + (da ? "" : " Du kannst sie im WLAN oder mit mobilen Daten laden.")));
  if (k.kaputt) c.append(h("p", null, "Die KI ist abgestürzt. Bis zum nächsten Start antwortet Luna mit einfachen Sätzen."));
  const los = m => async () => { if (!confirm(`KI „${MODELLE[m].n}“ laden?\n\n${NETZ(MODELLE[m].mb)}`)) return; try { await k.holen(m); a.toast("Fertig! Luna denkt jetzt selbst.", true); } catch (e) { a.toast(e.message); } };
  for (const [m, o] of Object.entries(MODELLE)) if (m !== da) c.append(h("button.knopf.breit" + (m === "klein" ? ".rosa" : ".leise"), { style: "margin-top:8px", onclick: los(m) }, `${da ? "Wechseln zu " : ""}${o.n} (${o.mb} MB)`), h("p", { style: "font-size:14px" }, o.text));
  if (da) c.append(h("button.knopf.leise", { style: "margin-top:8px", onclick: async () => { if (!confirm("KI vom Handy löschen?\n\nDu kannst sie später wieder laden.")) return; await k.loeschen(); a.toast("Gelöscht. Der Speicher ist wieder frei."); } }, "Vom Handy löschen"));
  c.append(h("p", { style: "font-size:12px;margin-top:10px" }, "KI: Gemma von Google, es gelten die Nutzungsbedingungen auf ai.google.dev/gemma/terms. Der Download kommt von Hugging Face.")); return c;
}
