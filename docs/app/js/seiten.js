// Alle Seiten der Handy-Luna (außer den Spielen)
import * as F from "./fotos.js";
import { $, h, geste, wahl, slug, SPERRE } from "./app.js";
import * as C from "../logik/luna_chat.js";
import { FEELINGS } from "../logik/luna_feelings.js";
import { kannSprechen, kannHoeren, hoer, deutsch, sprich, stille, TOENE, klingelton } from "./stimme.js";
import { spielStart } from "./spiele.js";
import { kiKarte } from "./ki.js";
import { augeKarte, augeLaden, offenes } from "./auge.js";
import { bild as pbild, profilKopf, profilSeite } from "./profil.js";
import { feedbackSeite, neuesSeite } from "./feedback.js";
/** Noch nicht gekaufte Outfits bleiben geheim: Bild und Name in groben Klötzchen (wie am PC). */
const klotz = (b, k) => { const c = h("canvas.pixel", { width: b, height: k, role: "img", "aria-label": "Geheimes Outfit" }), x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; return [c, x]; };
const grob = (quelle, x, b, k) => { // schrittweise halbieren, sonst flimmern einzelne Punkte
  let q = quelle, w = q.naturalWidth || q.width, y = q.naturalHeight || q.height; while (w > b * 2 && y > k * 2) { const [n, z] = klotz(w >> 1, y >> 1); z.drawImage(q, 0, 0, w >> 1, y >> 1); q = n; w >>= 1; y >>= 1; } x.drawImage(q, 0, 0, b, k); };
const pixelBild = src => { const [c, x] = klotz(10, 13), im = new Image(); im.onload = () => { c.width = 13; c.height = Math.max(1, Math.round(13 * im.naturalHeight / im.naturalWidth)); grob(im, x, c.width, c.height); }; im.src = src; return c; };
const pixelName = n => { const [g, z] = klotz(400, 40); z.font = "600 32px system-ui, sans-serif"; const w = Math.ceil(z.measureText(n).width) + 8; g.width = w; z.font = "600 32px system-ui, sans-serif"; z.fillStyle = "#efe9ff"; z.textBaseline = "middle"; z.fillText(n, 4, 21); const [c, x] = klotz(Math.max(3, Math.round(w / 12)), 3); grob(g, x, c.width, 3); c.classList.add("name"); c.style.width = w / 2.2 + "px"; return c; };
const uhr = ts => new Date(ts).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
const kachel = (e, t, f, zahl) => h("button.kachel", { onclick: f }, h("span", null, e), t, zahl ? h("em.zahl", null, zahl) : null);
const zeile = (emo, titel, text, rechts, at) => h((at?.onclick ? "button" : "div") + ".zeile", at, h("span.emo", null, emo), h("div", null, h("b", null, titel), text && h("small", null, text)), rechts);
const reiter = (l, an, f) => h("div.reiter", null, l.map(([k, n]) => h("button" + (k === an ? ".an" : ""), { onclick: () => f(k) }, n)));
// ---- Einstellungen wie am PC: über dich, Speicher, Sicherung, Spielstände löschen
const ICH = [["m", "👦 Männlich"], ["w", "👧 Weiblich"], ["d", "🌈 Divers / keine Angabe"]], KARTEN = { pc: pcKarte, abgleich: abgleichKarte, ki: kiKarte, auge: augeKarte, ich: ichKarte, speicher: speicherKarte, google: googleKarte, loesch: loeschKarte };
let alterOffen = false, einstStand = "", einstZeit = 0;                    // einstStand: "" = noch nicht gefragt, "lädt", "da", "weg"
function karteNeu(a, ...k) { if (a.seite !== "einstellungen") return; for (const n of k.length ? k : Object.keys(KARTEN)) { const alt = document.getElementById("k-" + n); if (alt && !(alt.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName))) alt.replaceWith(KARTEN[n](a)); } }
async function einstHolen(a) {
  if (!a.netz.gekoppelt) { einstStand = ""; return; } if (einstStand === "lädt" || (einstStand === "da" && Date.now() - einstZeit < 60e3)) return; einstStand = "lädt"; karteNeu(a);
  try { await a.netz.einst(); einstStand = "da"; einstZeit = Date.now(); } catch { einstStand = "weg"; } karteNeu(a);
}
/** Etwas an der PC-Luna ändern; bei Fehlern bleibt alles, wie es war. */
async function einstTun(a, f, gut) { try { const m = await f(); einstStand = "da"; einstZeit = Date.now(); a.toast(m?.x || gut, true); return true; } catch (x) { a.toast(x.message); return false; } finally { document.activeElement?.blur?.(); karteNeu(a); } }
/** Verbindung hat sich geändert (PC an oder aus): Anzeige ohne Neuladen anpassen. */
addEventListener("luna-pc", e => { const a = e.detail, c = document.getElementById("chat-pc"); if (c) c.textContent = chatPc(a); karteNeu(a, "pc", "abgleich"); if (a.seite === "einstellungen" && a.netz.pcDa && einstStand === "weg") einstHolen(a); });
addEventListener("luna-ki", e => { karteNeu(e.detail, "ki", "auge"); const b = document.getElementById("auge-chat"); if (b) b.replaceWith(augeAngebot(e.detail)); });
/** Im Chat: Bild-KI gleich dort laden, wo man sie braucht. */
const augeAngebot = a => h("div.karte", { id: "auge-chat" }, a.auge.stand !== "lädt" && h("p", null, "Damit ich Bilder hier am Handy ansehen kann, brauche ich einmal meine Bild-KI. Danach geht es ohne PC und ohne Internet, und deine Bilder bleiben auf dem Handy."), augeLaden(a));
const chatPc = a => a.ki.bereit && a.netz.lage !== "da" ? "🧠 Luna denkt am Handy" : !a.netz.gekoppelt ? "" : { da: "💻 PC-Luna denkt mit", sucht: "💻 Suche PC …", aus: "💜 Verbunden · PC aus" }[a.netz.lage];
function pcKarte(a) {
  const n = a.netz, l = n.lage; if (!n.gekoppelt) {
    const code = h("input.feld", { placeholder: "Handy-Code vom PC", autocapitalize: "characters", autocomplete: "off", spellcheck: false });
    return h("div.karte", { id: "k-pc" }, h("h2", null, "💻 PC-Luna"), h("p", null, "Mit deiner PC-Luna antwortet Luna klug, und Münzen, Freunde, Farm und Café sind dieselben. Öffne am PC „📱 Handy-Luna“ und tippe den Code hier ein."), code, h("button.knopf.rosa.breit", { style: "margin-top:8px", onclick: async e => { const b = e.target; b.disabled = true; b.textContent = "Verbinde …"; try { await n.koppeln(code.value); a.toast("Verbunden mit deiner PC-Luna!", true); if (["aus", "app"].includes(n.glocke)) setTimeout(() => a.toast("🔔 Tipp: Schalte hier gleich die Benachrichtigungen ein."), 1800); a.stimmung("happy", 6); } catch (x) { a.toast(x.message); } a.neu(); } }, "Verbinden"));
  }
  return h("div.karte", { id: "k-pc" }, h("h2", null, "💻 PC-Luna"), h("p", null, h("i.punkt" + (l === "da" ? ".on" : ".halb")), l === "da" ? "Verbunden. Deine PC-Luna denkt mit." : l === "sucht" ? "Verbunden. Suche deine PC-Luna …" : "Verbunden. Dein PC ist gerade aus oder Luna läuft dort nicht."),
    l === "aus" && h("p", null, "Dein Handy bleibt verbunden, du musst nichts neu eingeben. Du kannst schreiben, spielen, füttern und streicheln. Sobald Luna am PC läuft, wird alles übertragen und sie beantwortet deine letzte Nachricht."),
    h("div.knoepfe", null, l === "aus" && h("button.knopf.rosa", { onclick: () => n.rufen() }, "Jetzt suchen"), h("button.knopf.leise", { onclick: () => { if (confirm("Verbindung zur PC-Luna trennen?\n\nDanach brauchst du den Handy-Code vom PC wieder.")) { n.trennen(); a.neu(); } } }, "Verbindung trennen")));
}
/** Abgleich über Google Drive: PC und Handy müssen nie gleichzeitig an sein. */
function abgleichKarte(a) {
  const D = a.netz.drive, c = h("div.karte", { id: "k-abgleich" }, h("h2", null, "🔄 Abgleich über Google Drive")); if (!a.netz.gekoppelt) { c.append(h("p", null, "Verbinde zuerst deine PC-Luna. Danach können PC und Handy ihre Spielstände austauschen, ohne gleichzeitig an zu sein.")); return c; }
  if (D.an) { const z = D.g.z; c.append(h("p", { style: "color:var(--gruen)" }, "Eingeschaltet" + (D.g.mail ? `: ${D.g.mail}` : "")), h("p", null, a.netz.pcDa ? "Dein PC ist gerade da, deshalb läuft alles direkt." : D.fehler ? "Google Drive war gerade nicht erreichbar. Luna versucht es weiter." : z ? `Zuletzt abgeglichen: ${zeitpunkt(z / 1000)}` : "Der erste Abgleich läuft, sobald dein PC aus ist."),
    h("div.knoepfe", null, !a.netz.pcDa && h("button.knopf.rosa", { onclick: async e => { e.target.disabled = true; await D.abgleich(true); a.toast(D.fehler ? "Google Drive ist gerade nicht erreichbar." : "Abgeglichen!", !D.fehler); karteNeu(a, "abgleich"); } }, "Jetzt abgleichen"), h("button.knopf.leise", { onclick: () => { D.ausschalten(); karteNeu(a, "abgleich"); } }, "Ausschalten"))); return c; }
  c.append(h("p", null, "Farm, Café, Münzen und Nachrichten gleichen sich dann ab, auch wenn PC und Handy nie gleichzeitig an sind."), a.netz.pcDa ? h("button.knopf.rosa.breit", { onclick: async e => { if (!confirm("Abgleich über Google Drive einschalten?\n\nDeine PC-Luna gibt dafür ihren Google-Zugang verschlüsselt an dieses Handy weiter. Er gilt nur für Lunas eigenen Ordner, nicht für deine anderen Dateien.")) return; e.target.disabled = true; try { await D.einschalten(); a.toast("Abgleich eingeschaltet!", true); } catch (x) { a.toast(x.message); } karteNeu(a, "abgleich"); } }, "Einschalten") : h("p", null, "Zum Einschalten muss Luna einmal am PC laufen und dort mit Google verbunden sein.")); return c;
}
const pcHinweis = () => h("p", null, einstStand === "weg" ? "Das geht wieder, sobald Luna am PC läuft." : "Frage deine PC-Luna …");
function ichKarte(a) {
  const n = a.netz, p = n.gekoppelt, e = p ? a.d.pcEinst : null, ich = e?.ich ?? a.d.ich ?? "d";
  const name = h("input.feld", { value: a.d.name, maxLength: 40, autocomplete: "off", onchange: async x => { const v = x.target.value.trim(); if (!p) { a.d.name = v; a.save(); return a.toast("Gemerkt!", true); } await einstTun(a, () => n.einst({ name: v }), v ? `Okay, ${v}! Gemerkt. 💜` : "Gespeichert!"); } });
  const wahlIch = h("div.wahl", null, ICH.map(([k, t]) => h("button" + (k === ich ? ".an" : ""), { onclick: async () => { if (k === ich) return; if (!p) { a.d.ich = k; a.save(); return karteNeu(a, "ich"); } await einstTun(a, () => n.einst({ ich: k }), "Gemerkt! 💜"); } }, t)));
  let alter; if (!p) alter = h("p", null, "Ohne PC-Luna gilt der Jugendschutz. Dein Alter kommt von der PC-Luna, sobald du sie verbindest."); else if (!e) alter = pcHinweis(); else {
    const geb = h("input.feld", { type: "date", max: new Date().toLocaleDateString("sv") }), pin = h("input.feld", { type: "password", inputMode: "numeric", placeholder: "Eltern-PIN (nur zum Älterstellen)", autocomplete: "off", maxLength: 8 });
    alter = [h("div.reihe", null, h("span", null, e.alter == null ? "Alter: nicht angegeben (Jugendschutz aktiv)" : `Alter: ${e.alter} Jahre (${e.voll ? "alle Funktionen" : "Jugendschutz aktiv"})${e.pin ? " · 🔒 PIN" : ""}`), e.alter != null && h("button.knopf.leise", { onclick: () => { alterOffen = !alterOffen; karteNeu(a, "ich"); } }, alterOffen ? "Zu" : "Ändern …")), e.alter == null && h("p", null, "Gib dein Geburtsdatum beim ersten Mal am PC ein."),
      alterOffen && e.alter != null && h("div.alter", null, h("p", null, e.pin ? "Ohne Eltern-PIN kannst du das Alter nur jünger stellen." : "Du kannst das Alter nur jünger stellen, nicht älter. Danach kannst du es nicht zurückstellen, denn am PC ist keine Eltern-PIN eingerichtet."), geb, e.pin && pin,
        h("button.knopf.rosa.breit", { onclick: async x => { if (!geb.value) return a.toast("Wähl erst dein Geburtsdatum aus."); if (!confirm(`Geburtsdatum auf ${geb.value.split("-").reverse().join(".")} ändern?`)) return; x.target.disabled = true; if (await einstTun(a, () => n.einst({ geb: geb.value, pin: pin.value.trim() }), "Dein Alter ist geändert.")) { alterOffen = false; karteNeu(a, "ich"); } } }, "Speichern"))];
  }
  return h("div.karte", { id: "k-ich" }, h("h2", null, "👤 Über dich"), h("p", null, "Wie soll Luna dich nennen?"), name, h("p", { style: "margin-top:12px" }, "Du bist:"), wahlIch, alter);
}
function speicherKarte(a) {
  const e = a.netz.gekoppelt ? a.d.pcEinst : null, hier = h("p", null, "Handy: wird gezählt …"); navigator.storage?.estimate?.().then(s => { hier.textContent = `Handy: ${((s.usage ?? 0) / 1048576).toFixed(1).replace(".", ",")} MB für Luna, ihre Outfits und Spielstände`; }).catch(() => { hier.textContent = "Handy: Dein Browser verrät es nicht."; }); if (!navigator.storage?.estimate) hier.textContent = "Handy: Dein Browser verrät es nicht.";
  return h("div.karte", { id: "k-speicher" }, h("h2", null, "💾 Speicher"), hier, a.netz.gekoppelt && (e?.gb ? h("p", null, `PC: ${e.gb[0]} von 7,5 GB (Luna ${e.gb[1]} + KI-Modell ${e.gb[2]})`) : pcHinweis()));
}
const zeitpunkt = s => s ? new Date(s * 1000).toLocaleString("de", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr" : "noch keine";
function googleKarte(a) {
  const n = a.netz, e = n.gekoppelt ? a.d.pcEinst : null;
  return h("div.karte", { id: "k-google" }, h("h2", null, "☁️ Sicherung & Google-Konto"), !n.gekoppelt ? h("p", null, "Die Sicherung macht deine PC-Luna. Verbinde sie zuerst, dann sind auch die Farm und das Café vom Handy dabei.") : !e ? pcHinweis()
    : [h("p", { style: e.google ? "color:var(--gruen)" : null }, e.google ? `Google: ${e.google}` : "Google ist nicht verbunden. Anmelden geht nur am PC: Einstellungen → „Sicherung & Google-Konto“."), h("p", null, `Letzte Sicherung: ${zeitpunkt(e.last)}`), e.google && h("p", null, `Bei Google: ${zeitpunkt(e.glast)}`),
      h("button.knopf.breit", { onclick: async x => { x.target.disabled = true; x.target.textContent = "Sichere …"; await einstTun(a, () => a.netz.sichern(), "Gesichert!"); } }, "Jetzt sichern")]);
}
function loeschKarte(a) {
  const n = a.netz, p = n.gekoppelt, e = p ? a.d.pcEinst : null, weg = k => { a.spiel(k, null); delete a.d.spielRev?.[k]; delete a.d.spielNeu?.[k]; a.save(); };
  const knopf = (k, t, pc) => h("button.knopf.rot", { disabled: pc ? !e?.da?.includes(k) : !a.spiel(k), onclick: async () => {
    if (!confirm(`${t} wirklich komplett löschen?\n\nDein ganzer Fortschritt dort ist danach weg${pc ? ", auch am PC" : ""}. Erfolge und Mondmünzen bleiben.${pc ? "\n\nDeine PC-Luna legt vorher eine Sicherung an." : "\n\nDavon gibt es keine Sicherung."}`)) return;
    if (!pc) { weg(k); a.toast(`${t} ist gelöscht.`, true); return karteNeu(a, "loesch"); } if (await einstTun(a, async () => { const m = await n.einst({ t: "loeschen", k }); if (k !== "realm") weg(k); return m; }, `${t} ist gelöscht.`)) karteNeu(a, "loesch");
  } }, t);
  return h("div.karte", { id: "k-loesch" }, h("h2", null, "🗑️ Spielstand löschen"), h("p", null, "Erfolge und Mondmünzen bleiben."), p && !e && pcHinweis(),
    h("div.wahl", null, p ? [knopf("cafe", "Drachen-Café", true), knopf("jump", "Mondsprung (PC)", true), knopf("farm", "Drachenfarm", true), knopf("realm", "Drachenreiche (PC)", true)].concat(knopf2()) : [knopf("cafe", "Drachen-Café"), knopf("farm", "Drachenfarm"), knopf2()]));
  function knopf2() { return knopf("realm", p ? "Drachenreich (Handy)" : "Drachenreich"); }
}
/** Lunas eigener Klingelton. Web-Apps dürfen den Ton nicht selbst festlegen: Android übernimmt ihn, wenn man die Datei einmal einstellt. */
function tonKarte(a) {
  const o = a.d.opt, apfel = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1), id = o.ton ?? "luna-hallo", li = (n, t) => h("p", { style: "margin:6px 0" }, h("b", null, n + ". "), t);
  const wahlen = h("select.feld", { ariaLabel: "Klingelton", onchange: e => { o.ton = e.target.value; a.save(); klingelton(o.ton).catch(console.warn); a.neu("einstellungen"); } }, TOENE.map(([k, n]) => h("option", { value: k, selected: k === id }, n)));
  return h("div.karte", { id: "klingelton" }, h("h2", null, "🎵 Lunas Klingelton"), h("p", null, "Damit du sofort hörst, dass es Luna ist und kein anderes Spiel."), wahlen,
    h("div.knoepfe", { style: "margin-top:10px" }, h("button.knopf.rosa", { onclick: () => klingelton(id).catch(() => a.toast("Der Ton konnte nicht geladen werden. Hast du Internet?")) }, "▶ Anhören"), !apfel && h("a.knopf.leise", { href: `toene/${id}.mp3`, download: id + ".mp3", style: "text-decoration:none", onclick: () => a.toast("Der Ton liegt gleich in deinen Downloads.") }, "⬇ Speichern")),
    schalter("Auch in der offenen App", "Luna ruft, wenn ein Freund dir schreibt", o.tonOffen ?? true, v => { o.tonOffen = v; a.save(); }),
    apfel ? h("p", { style: "margin-top:12px" }, "Beim iPhone klingeln Benachrichtigungen von Web-Apps immer mit dem normalen Ton, das lässt Apple nicht ändern. Lunas Ton hörst du dort nur in der offenen App.")
      : h("details", { style: "margin-top:12px" }, h("summary", null, "So klingelt es auch bei geschlossener App"), li(1, "Tippe auf „Speichern“."), li(2, "Schalte oben die Benachrichtigungen ein und tippe auf „Test schicken“."), li(3, "Halte Lunas Benachrichtigung gedrückt und tippe auf „Einstellungen“ oder das Zahnrad."), li(4, "Tippe auf „Ton“ und wähle die gespeicherte Datei, je nach Handy über „+“ oder „Eigene Töne“."),
        h("p", { style: "margin-top:8px" }, "Fehlt die Datei in der Liste, verschieb sie mit deiner Dateien-App in den Ordner „Notifications“. Installiere Luna vorher als App, sonst gilt der Ton für alle Seiten im Browser.")));
}
/** Ergebnis des letzten Tests; schaut nach, sobald man wieder in die App kommt. */
function befund(n) {
  const p = h("p", { style: "margin-top:12px" }), los = async () => { if (!p.isConnected) return document.removeEventListener("visibilitychange", los); if (document.hidden) return; p.textContent = await n.klingel.befund(); if (p.textContent.startsWith("⏳")) setTimeout(los, 6000); };
  document.addEventListener("visibilitychange", los); setTimeout(los, 50); return p;
}
/** Einstellungen: Benachrichtigungen, wenn die App zu oder der Bildschirm aus ist. */
function glockeKarte(a) {
  const n = a.netz, st = n.glocke, o = n.glockeOpt, tun = async (b, f, gut) => { b.disabled = true; try { await f(); if (gut) a.toast(gut, true); } catch (x) { a.toast(x.message); } a.neu("einstellungen"); };
  const set = k => async v => { const alt = o[k]; o[k] = v; a.save(); try { await n.glockeAnmelden(); } catch (x) { o[k] = alt; a.save(); a.toast(x.message); a.neu("einstellungen"); } };
  return h("div.karte", { id: "glocke" }, h("h2", null, "🔔 Benachrichtigungen"),
    st === "app" ? h("p", null, "Beim iPhone klappt das nur mit der installierten App (ab iOS 16.4): In Safari auf „Teilen“, dann „Zum Home-Bildschirm“. Öffne Luna danach über das neue Symbol.")
    : st === "nein" ? h("p", null, "Dein Browser kann leider keine Benachrichtigungen empfangen.")
    : st === "gesperrt" ? h("p", null, "Benachrichtigungen sind für Luna gesperrt. Erlaube sie in den Einstellungen deines Handys bei der App „Luna“ (oder in deinem Browser bei den Website-Einstellungen).")
    : st === "aus" ? [h("p", null, "Luna meldet sich, auch wenn die App zu und der Bildschirm aus ist: bei Nachrichten von Freunden, bei Hunger und bei reifer Ernte. Dein PC kann dabei aus sein."), h("button.knopf.rosa.breit", { onclick: e => tun(e.target, () => n.glockeAnmelden(true), "Benachrichtigungen sind an! In 10 Sekunden kommt ein Test.") }, "🔔 Einschalten")]
    : [h("p", null, "Eingeschaltet. Das klappt auch, wenn dein PC aus ist. Dein Handy braucht nur Internet."), schalter("Nachrichten von Freunden", "Auch nachts", o.freunde, set("freunde")), schalter("Text der Nachricht zeigen", "Aus: Auf dem Sperrbildschirm steht nur der Name", o.text, set("text")), schalter("Luna meldet sich", "Hunger, wenn sie dich vermisst, und Antworten vom PC", o.luna, set("luna")), schalter("Ernte ist reif", "Hunger und Ernte nur von 8 bis 22 Uhr", o.farm, set("farm")),
      h("div", { style: "display:flex;gap:8px;margin-top:12px;flex-wrap:wrap" }, h("button.knopf.leise", { onclick: e => tun(e.target, () => n.glockeAnmelden(true), "In 10 Sekunden klingelt es. Mach jetzt den Bildschirm aus.") }, "Test schicken"), h("button.knopf.leise", { onclick: e => tun(e.target, () => n.glockeAbmelden()) }, "Ausschalten")), befund(n)]);
}
const schalter = (t, klein, an, f) => h("label.schalter", null, h("span", null, t, klein && h("small", null, klein)), h("input", { type: "checkbox", checked: an, onchange: e => f(e.target.checked) }));
const heute = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

// ---------------------------------------------------------------- Bilder malen: das macht die PC-Luna (mit ihren Schutzregeln)
let bild = { wunsch: "", stil: "anime", form: "quadrat", url: null, text: "", malt: false };
async function malen(a) {
  const B = a.t.bild, w = bild.wunsch.trim(); if (w.length < 2) { bild.text = "Was soll ich denn malen? 🎨"; return a.neu("malen"); }
  bild.malt = true; bild.text = "*holt Pinsel und Farben* Ich male … das kann eine Minute dauern."; a.neu("malen");
  try { const [b, hinweis] = await a.netz.malen(w, bild.stil, bild.form); if (bild.url) URL.revokeObjectURL(bild.url); bild.url = URL.createObjectURL(b); bild.text = hinweis || wahl(B.DONE_LINES); if (!a.seite && !a.buehne) a.sagen(bild.text); }
  catch (e) { console.warn(e); bild.text = navigator.onLine ? e.message : B.FAIL_LINE; }
  bild.malt = false; a.neu("malen");
}

// ---------------------------------------------------------------- Wetter
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
async function wetterHolen(o) {
  const q = new URLSearchParams({ latitude: o.lat.toFixed(2), longitude: o.lon.toFixed(2), timezone: "auto", past_days: 7, forecast_days: 8, daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max" }), r = await fetch("https://api.open-meteo.com/v1/forecast?" + q); if (!r.ok) throw new Error(r.status);
  const d = (await r.json()).daily, jetzt = new Date(), mo = new Date(jetzt); mo.setDate(jetzt.getDate() - (jetzt.getDay() + 6) % 7);
  return TAGE.map((n, i) => { const x = new Date(mo); x.setDate(mo.getDate() + i); const k = d.time.indexOf(heute(x)); return k < 0 ? null : { n, datum: heute(x), code: d.weather_code[k], max: d.temperature_2m_max[k], min: d.temperature_2m_min[k], regen: d.precipitation_probability_max[k], wind: d.wind_speed_10m_max[k] }; }).filter(x => x && x.max != null);
}
const wetterSatz = (c, mx) => c >= 95 ? "Gewitter! *versteckt sich unter den Flügeln* Heute bleib ich lieber drinnen." : [71, 73, 75, 77, 85, 86].includes(c) ? "Schnee! ❄️ Ich will eine Schneeballschlacht machen!" : c >= 51 ? "Nimm einen Regenschirm mit! ☔ Meine Flügel werden sonst ganz nass." : mx >= 28 ? "Puh, ganz schön heiß! Viel trinken nicht vergessen! 🥤" : mx <= 2 ? "Brrr, eiskalt! Zieh dich warm an – Schal und Mütze! 🧣" : c <= 1 ? "Perfektes Wetter zum Fliegen! *breitet die Flügel aus*" : "Ganz okayes Wetter heute. 🌥️";

let ohr = null, erfolgBereich = null;
/** Luna Bilder zeigen: Das Handy sieht selbst hin. Nur wenn es das (noch) nicht kann, hilft die PC-Luna, falls sie gerade läuft. */
async function bilderSenden(a, text) {
  const selbst = a.auge.bereit, kann = a.auge.nein === "", nein = selbst || kann ? "" : a.netz.bilderNein; if (nein) return a.toast(nein); if (a.denkt) return a.toast("Luna überlegt noch. Einen Moment!"); const fotos = a.fotos, v = a.d.verlauf; a.fotos = []; a.denkt = "bild"; a.entwurf = "";
  const m = { r: "ich", t: text, ts: Date.now(), img: await F.merken(fotos) }; v.push(m); if (v.length > 200) v.splice(0, v.length - 200); a.feel.on_chat(); a.zaehle("chat"); a.save(); a.neu("chat"); let ant, sys;
  if (selbst) {
    const r = await a.auge.ansehen(text, fotos.map(f => f.b)); if (r) { ant = r.ant; m.seh = r.seh || "-"; a.zaehle("photo", fotos.length); a.zaehle("photo_multi", fotos.length, "max"); a.zaehle("photo_days", new Date().toLocaleDateString("sv-SE"), "set"); if (/\?/.test(text)) a.zaehle("photo_ask"); } else sys = "Das hat nicht geklappt. Versuch es nochmal oder starte Luna neu.";
  } else if (kann && (a.netz.lage !== "da" || a.netz.bilderNein)) m.offen = 1; // der Chat bietet die Bild-KI zum Laden an
  else try { ant = await a.netz.chatBilder(text, fotos); a.d.pcAus = 0; m.seh = "-"; }
  catch (e) { console.warn(e); if (kann) { m.offen = 1; if (e.frage) a.d.selbst = [...a.d.selbst ?? [], e.frage].slice(-20); } else if (e.frage) { sys = "Dein PC ist gerade aus. Luna schaut sich das Bild an, wenn sie dort in den nächsten 3 Stunden startet."; ant = "*legt das Bild ganz vorsichtig bereit* Das schau ich mir an, sobald ich am PC wach bin! 💜"; } else sys = e.message; }
  a.denkt = false; if (sys) v.push({ r: "sys", t: sys, ts: Date.now() }); if (ant) v.push({ r: "luna", t: ant, ts: Date.now() }); a.save(); a.neu("chat"); if (!ant) return; if (a.seite !== "chat") a.sagen(ant); else if (a.d.opt.stimme) sprich(a, ant);
}
async function chatSenden(a, text, gesprochen) {
  const v = a.d.verlauf, neu = (r, t) => { v.push({ r, t, ts: Date.now() }); if (v.length > 200) v.splice(0, v.length - 200); a.neu("chat"); }; neu("ich", (gesprochen ? "🎙 " : "") + text); a.feel.on_chat(); a.zaehle("chat"); a.denkt = true; a.neu("chat"); let ant;
  const ki = a.ki.bereit, pc = a.netz.gekoppelt && !(ki && a.netz.lage === "aus"); let frage;
  if (pc) { try { ant = await a.netz.chat(text); } catch (e) { frage = e.frage; if (!ki && (!a.d.pcAus || Date.now() - a.d.pcAus > 36e5)) { a.d.pcAus = Date.now(); neu("sys", navigator.onLine ? "Dein PC ist gerade aus, ihr bleibt aber verbunden. Luna antwortet erst mal kurz. Auf deine letzte Nachricht antwortet sie richtig, sobald sie am PC läuft." : "Dein Handy hat gerade kein Internet. Luna antwortet erst mal kurz."); } } }
  if (!ant && (ant = await a.ki.antwort(text)) && frage) a.d.selbst = [...a.d.selbst ?? [], frage].slice(-20); // der PC soll diese Frage später nicht noch einmal beantworten
  if (!ant) { await new Promise(r => setTimeout(r, 700)); ant = a.netz.einfach(text); } else if (pc && !frage) a.d.pcAus = 0; a.denkt = false; neu("luna", ant); a.save(); if (a.seite === "chat") { if (a.d.opt.stimme) sprich(a, ant); } else a.sagen(ant);
}
function eingabe(at, senden, extra) {
  const f = h("textarea.feld", { rows: 1, maxLength: at.max, placeholder: at.text, enterKeyHint: "send", value: at.wert ?? "", oninput: e => at.merk?.(e.target.value) }), los = () => { const t = f.value.trim(); if (!t && !at.leer?.()) return; f.value = ""; at.merk?.(""); senden(t); };
  f.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); los(); } }); return [h("div.eingabe", null, extra?.(f), f, h("button.rund.rosa", { onclick: los, "aria-label": "Senden" }, "➤")), f];
}

export const seiten = {
  chat: { titel: "Chat mit Luna", bau(a, i) {
    i.className = "chat"; if (a.fotos?.length) a.auge.vorbereiten(); else if (a.netz.lage !== "da" && a.denkt !== "bild") a.ki.vorbereiten(); $("#kopf-extra").append(h("small", { id: "chat-pc", style: "color:var(--leise)" }, chatPc(a)));
    const v = h("div.verlauf"), l = a.d.verlauf; if (!l.length) v.append(h("div.msg.sys", null, a.netz.gekoppelt ? "Schreib Luna etwas! Deine PC-Luna denkt mit." : "Schreib Luna etwas! Für kluge Antworten lade in den Einstellungen die „KI auf dem Handy“ oder verbinde deine PC-Luna."));
    for (const m of l) v.append(h("div.msg" + (m.r === "ich" ? ".ich" : m.r === "sys" ? ".sys" : ""), null, m.img?.length ? F.zeigen(m.img) : null, geste(m.t), m.r !== "sys" && h("small", null, uhr(m.ts)))); if (a.denkt) v.append(h("div.msg", null, h("i", null, a.denkt === "bild" ? a.auge.bereit ? "Luna schaut genau hin …" : "Luna schaut genau hin … das kann ein paar Minuten dauern." : "Luna überlegt …")));
    if (!a.denkt && a.auge.nein === "" && !a.auge.bereit && offenes(a)) v.append(augeAngebot(a));
    const alt = document.activeElement?.closest?.(".eingabe"), [e, f] = eingabe({ max: 1000, text: a.fotos?.length ? "Frag etwas dazu …" : "Schreib Luna …", wert: a.entwurf, merk: t => a.entwurf = t, leer: () => a.fotos?.length }, t => { stille(); if (a.fotos?.length) { a.entwurf = t; bilderSenden(a, t); a.neu("chat"); return; } a.entwurf = ""; chatSenden(a, t); }, feld => [h("button.rund", { "aria-label": "Bild schicken", onclick: () => { const n = a.auge.bereit || a.auge.nein === "" ? "" : a.netz.bilderNein; if (n) a.toast(n); else if ((a.fotos?.length ?? 0) >= F.MAX) a.toast(`Höchstens ${F.MAX} Bilder auf einmal.`); else F.aussuchen(a); } }, "🖼️"), kannHoeren() && h("button.rund" + (ohr ? ".an" : ""), { "aria-label": "Sprechen", onclick: ev => { if (ohr) { ohr.stop(); return; } stille(); const b = ev.currentTarget; b.classList.add("an"); ohr = hoer((t, warum) => { ohr = null; b.classList.remove("an"); feld.value = a.entwurf ?? ""; if (warum) a.toast(warum); else if (t) chatSenden(a, t, true); }, t => feld.value = t); } }, "🎙")]);
    i.append(v, F.ablage(a) ?? "", e); v.scrollTop = 1e9; const auf = Date.now(); v.addEventListener("load", () => { if (Date.now() - auf < 3000) v.scrollTop = 1e9; }, true); if (a.offenerChat || alt) f.focus({ preventScroll: true }); a.offenerChat = true;
  } },
  laden: { titel: "Füttern & Laden", bau(a, i) {
    const d = a.d; i.append(h("div.karte", null, h("h2", null, `🪙 ${d.coins} Mondmünzen`), h("p", null, `Luna ist zu ${Math.round(d.satt)} % satt. ${a.netz.gekoppelt ? "Münzen und Vorrat sind dieselben wie am PC." : "Für jede halbe Stunde mit Luna gibt es eine Münze, für Erfolge mehr."}`), h("div.balken", { style: "width:100%" }, h("i", { style: `width:${d.satt}%` }))), h("button.zeile", { onclick: () => a.geh("spielzeug") }, h("span.emo", null, "🧸"), h("div", null, h("b", null, "Spielzeug-Laden"), h("small", null, "Damit Luna sich nicht langweilt")), "›"));
    for (const [id, n, e, preis, fuellt, satz] of a.t.foods) {
      const hat = d.vorrat[id] ?? 0; i.append(zeile(e, n, `macht ${fuellt} % satt · Vorrat: ${hat}`, h("div.knoepfe", { style: "flex:none" }, h("button.knopf.gold", { disabled: d.coins < preis || hat >= 10, onclick: () => { d.vorrat[id] = hat + 1; d.coins -= preis; a.netz.tat("kauf", id); a.save(); a.anzeige(); a.neu(); } }, `${preis} 🪙`),
        h("button.knopf.rosa", { disabled: !hat, onclick: () => { if (d.satt >= 95) return a.toast(wahl(a.t.full).replace(/\*/g, "")); d.vorrat[id] = hat - 1; a.feel.on_feed(d.satt, fuellt); d.satt = Math.min(100, d.satt + fuellt); a.netz.tat("futter", id); a.zaehle("feed"); a.zu(); a.s.eating = true; a.stimmung("happy", 7); a.funken(e, innerWidth / 2, innerHeight * .4, 5); a.sagen(satz); setTimeout(() => a.s.eating = false, 3200); a.save(); a.anzeige(); } }, "Füttern"))));
    }
  } },
  spielzeug: { titel: "Spielzeug-Laden", ob: "laden", bau(a, i) {
    const d = a.d; i.append(h("div.karte", null, h("h2", null, `🪙 ${d.coins} Mondmünzen`), h("p", null, "Mit eigenem Spielzeug wird Luna nicht einsam, wenn du weg bist. Verkaufen bringt die Hälfte vom Kaufpreis zurück."))); for (const [id, n, e, preis, text, plus, saetze] of a.t.toys) {
      const hat = d.toys[id]; i.append(zeile(e, n, text, hat ? h("div", { style: "flex:none;display:flex;flex-direction:column;gap:6px" }, h("button.knopf.rosa", { onclick: () => { if (Date.now() - (a.gespielt ?? 0) < 20e3) return a.toast("Luna muss kurz verschnaufen."); a.gespielt = Date.now(); a.gutes(plus); a.netz.tat("spiel", id); a.zu(); a.zu(); a.s.hop = true; a.stimmung("happy", 7); a.funken(e, innerWidth / 2, innerHeight * .55, 6); a.sagen(wahl(saetze)); setTimeout(() => a.s.hop = false, 3000); } }, "Spielen"), h("button.knopf.leise", { style: "font-size:13px;padding:7px 10px", ariaLabel: `${n} verkaufen`, onclick: () => spielzeugWeg(a, id, n, e, preis) }, `Verkaufen +${preis >> 1} 🪙`))
        : h("button.knopf.gold", { disabled: d.coins < preis, onclick: () => { d.toys[id] = 1; d.coins -= preis; if (d.ach.sets.toy_sold_set?.includes(id)) a.zaehle("toy_rebuy"); a.netz.tat("spielzeug", id); a.save(); a.anzeige(); a.toast(`${e} ${n} gehört jetzt Luna!`, true); a.neu(); } }, `${preis} 🪙`)));
    }
  } },
  laune: { titel: "Lunas Laune", bau(a, i) {
    const st = new Date().getHours(), g = a.gefuehl(), m = a.feel.moods(a.d.satt, st), n = a.feel.n, b = (t, v, e) => h("div.zeile", null, h("span.emo", null, e), h("div", null, h("b", null, `${t} · ${Math.round(v)} %`), h("div.balken", { style: "width:100%;margin-top:5px" }, h("i", { style: `width:${v}%` }))));
    i.append(h("div.karte", null, h("h2", null, `Luna ist gerade ${g}.`), h("p", null, a.feel.tip(a.d.satt, st).replace("„Füttern & Laden“", "„Füttern“"))), b("Fröhlich", m.get("fröhlich"), "😊"), b("Traurig", m.get("traurig"), "🥺"), b("Wütend", m.get("wütend"), "😤"), h("h2", { style: "font-size:17px;margin-top:18px" }, "Was sie braucht"), b("Freude", n.get("freude"), "🌞"), b("Nähe", n.get("naehe"), "💜"), b("Spaß", n.get("spass"), "🎈"), b("Satt", a.d.satt, "🍙"));
  } },
  spiele: { titel: "Spiele", bau(a, i) {
    const s = (id, n, t, img, c1, c2) => h("button.spiel", { style: `--a:${c1};--b:${c2}`, onclick: () => spielStart(a, id) }, h("img", { src: img, alt: "" }), h("div", null, h("b", null, n), h("small", null, t)));
    i.append(s("farm", "Drachenfarm", "Säen, ernten, Tiere, Fabriken und Markt", "bilder/farm/haus.webp", "#3f7a4a", "#2b5a52"), s("reich", "Drachenreiche", "Drachennest ausbauen, Armee führen, Monster besiegen", "bilder/reich/gross.webp", "#7a3148", "#3d2a63"), s("cafe", "Drachen-Café", "Gäste bedienen, neue Rezepte und Deko", "bilder/farm/baeckerei.webp", "#8a5a33", "#5a3358"), h("p", { style: "color:var(--leise);font-size:14px" }, "Die Spiele laufen im Querformat – dreh dein Handy einfach. " + (a.netz.gekoppelt ? "Farm und Café kommen von der PC-Luna und gehen danach zurück. Drachenreiche hat auf dem Handy ein eigenes Reich." : "")));
  } },
  freunde: { titel: "Freunde-Chat", bau(a, i) {
    const st = a.netz.st, c = i; a.netz.freundeSehen(); if (!a.netz.gekoppelt) { c.append(h("div.karte", null, h("h2", null, "💻 Dafür brauche ich deinen PC"), h("p", null, "Deine Freunde, ihr Chat und dein Freundes-PIN kommen von der PC-Luna. Verbinde dein Handy in den Einstellungen, dann kannst du hier mit ihnen schreiben."), h("button.knopf.rosa.breit", { onclick: () => a.geh("einstellungen") }, "Zu den Einstellungen"))); return; }
    c.append(h("div.karte", null, profilKopf(a), h("h2", null, "Dein Freundes-PIN"), h("div.code", null, st.pin), h("div.knoepfe", { style: "justify-content:center;margin-top:8px" }, h("button.knopf.leise", { onclick: async () => { try { await navigator.clipboard.writeText(st.pin); a.toast("PIN kopiert."); } catch { a.toast("Halte den PIN gedrückt, um ihn zu kopieren."); } } }, "Kopieren"), navigator.share && h("button.knopf.leise", { onclick: () => navigator.share({ text: "Mein Luna-Freundes-PIN: " + st.pin }).catch(() => { }) }, "Teilen"))));
    for (const [p, n] of Object.entries(st.requests)) c.append(zeile("✉️", n, "möchte dir schreiben", h("div.knoepfe", { style: "flex:none" }, h("button.knopf.rosa", { onclick: () => { a.netz.freundNeu(p, n); a.geh("freund", p); } }, "Ja"), h("button.knopf.leise", { onclick: () => { a.netz.freundWeg(p, true); a.neu(); } }, "Nein"))));
    for (const [p, n] of Object.entries(st.friends)) { const pr = st.presence[p], on = C.isOnline(pr), l = st.msgs[p]?.at(-1), u = st.unread[p]; c.append(zeile(pbild(a, p, n), n, h("span", null, h("i.punkt" + (on ? ".on" : "")), on ? "online" : "offline", l ? ` · ${l.me ? "Du: " : ""}${l.text.slice(0, 40)}` : ""), u ? h("em.zahl", { style: "position:static" }, u) : "›", { onclick: () => a.geh("freund", p) })); }
    const pin = h("input.feld", { placeholder: "PIN, z. B. K7QX-M2RT-PA4N", autocapitalize: "characters", autocomplete: "off", spellcheck: false }), nm = h("input.feld", { placeholder: "Name", maxLength: 40, autocomplete: "off", style: "margin-top:8px" });
    c.append(h("div.karte", { style: "margin-top:16px" }, h("h2", null, "Freund hinzufügen"), pin, nm, h("button.knopf.rosa.breit", { style: "margin-top:8px", onclick: () => { const p = C.norm_pin(pin.value), n = nm.value.trim(); if (!p) return a.toast("Der PIN hat 12 Zeichen."); if (p === st.pin) return a.toast("Das ist dein eigener PIN."); if (!n) return a.toast("Wie heißt dein Freund?"); a.netz.freundNeu(p, n); a.neu(); } }, "Hinzufügen")));
  } },
  freund: { titel: a => a.netz.st.friends[a.arg] ?? "Freund", ob: "freunde", bau(a, i, pin) {
    i.className = "chat"; const st = a.netz.st, v = h("div.verlauf"); st.unread[pin] = 0; a.anzeige(); $("#kopf-extra").append(pbild(a, pin, st.friends[pin], 36), h("button.knopf.leise", { onclick: () => { if (confirm("Diesen Freund entfernen?")) { a.netz.freundWeg(pin); a.zu(); } } }, "Entfernen"));
    if (!st.msgs[pin]?.length) v.append(h("div.msg.sys", null, "Noch keine Nachrichten. Sag Hallo!")); for (const m of st.msgs[pin] ?? []) v.append(h("div.msg" + (m.me ? ".ich" : ""), null, m.text, h("small", null, uhr(m.ts * 1000))));
    const [e, f] = eingabe({ max: 1000, text: "Nachricht …", wert: a.fEntwurf, merk: t => a.fEntwurf = t }, async t => { try { await a.netz.freundSenden(pin, t); a.neu("freund"); } catch (x) { a.toast(x.message); f.value = a.fEntwurf = t; } }); i.append(v, e); v.scrollTop = 1e9;
  } },
  profil: profilSeite,
  mehr: { titel: "Mehr", bau(a, i) {
    const g = n => () => a.geh(n); i.append(h("div.gitter", null, kachel("👗", "Kleiderschrank", g("schrank")), kachel("⛅", "Wetter", g("wetter")), kachel("🎨", "Bilder malen", g("malen")), kachel("🏆", "Erfolge", g("erfolge")), kachel("🧸", "Spielzeug", g("spielzeug")), kachel("😊", "Lunas Laune", g("laune")), kachel("⚙️", "Einstellungen", g("einstellungen")), kachel("💌", "Feedback", g("feedback")), kachel("📰", "Update-Info", g("neues")), kachel("🚪", "Beenden", () => beenden(a))), h("p", { style: "text-align:center;color:var(--leise);font-size:14px;margin-top:20px" }, `Handy-Luna ${a.t.version}`));
  } },
  feedback: feedbackSeite, neues: neuesSeite,
  schrank: { titel: "Kleiderschrank", ob: "mehr", bau(a, i) {
    i.append(h("div.karte", null, h("p", null, `🪙 ${a.d.coins} Mondmünzen. Feiertags-Outfits kosten nichts.`))); const g = h("div.gitter", { style: "grid-template-columns:repeat(auto-fill,minmax(140px,1fr))" });
    for (const n of a.t.outfits) { const zu = !a.darf(n), p = a.preis(n); g.append(h("button.kachel.outfit" + (a.d.outfit === n ? ".an" : ""), { onclick: () => { if (zu) return a.toast(SPERRE.text); if (p) { if (a.d.coins < p) return a.toast(`Dafür brauchst du ${p} Mondmünzen.`); if (!confirm(`Geheimes Outfit für ${p} Mondmünzen kaufen?`)) return; a.d.gekauft.push(n); a.d.coins -= p; a.netz.tat("outfit", n); a.anzeige(); } a.zu(); a.zu(); a.anziehen(n); } }, zu ? h("span", null, "🔒") : p ? pixelBild(`bilder/outfits/${slug(n)}.webp`) : h("img", { src: `bilder/outfits/${slug(n)}.webp`, alt: "", loading: "lazy" }), p && !zu ? pixelName(n) : n, zu ? h("small", null, "ab 18") : p ? h("small", { style: "color:var(--gold)" }, `${p} 🪙`) : null)); } i.append(g);
  } },
  wetter: { titel: "Wetter (Mo–So)", ob: "mehr", bau(a, i) {
    const o = a.d.ort, l = h("div"), f = h("input.feld", { placeholder: "Stadt suchen", enterKeyHint: "search", autocomplete: "off" }), such = async () => { if (!f.value.trim()) return; l.replaceChildren("Suche …"); try { const r = await (await fetch("https://geocoding-api.open-meteo.com/v1/search?" + new URLSearchParams({ name: f.value.trim(), count: 5, language: "de", format: "json" }))).json(); l.replaceChildren(...(r.results ?? []).map(x => zeile("📍", x.name, [x.admin1, x.country].filter(Boolean).join(", "), null, { onclick: () => { a.d.ort = { name: x.name, lat: x.latitude, lon: x.longitude }; a.d.wetter = null; a.save(); a.himmel(); a.neu(); } })), r.results ? "" : "Diese Stadt finde ich nicht."); } catch { l.replaceChildren("Keine Verbindung."); } };
    f.addEventListener("keydown", e => { if (e.key === "Enter") such(); }); const suche = h("div.karte", null, h("div", { style: "display:flex;gap:8px;margin-bottom:8px" }, f, h("button.knopf.rosa", { onclick: such }, "Suchen")), l); if (!o) { i.append(h("p", null, "Für welche Stadt möchtest du das Wetter sehen?"), suche); return; }
    const liste = h("div", null, "Lade Wetter …"); i.append(h("h2", { style: "margin-top:0" }, o.name), liste, suche); const zeig = w => { const t = w.find(x => x.datum === heute(new Date())); liste.replaceChildren(t ? h("div.karte", null, h("p", { style: "color:var(--text)" }, geste(wetterSatz(t.code, t.max)))) : "", ...w.map(x => h("div.tag" + (x === t ? ".heute" : x.datum < heute(new Date()) ? ".weg" : ""), null, h("b", null, x === t ? "Heute" : x.n), h("span.e", null, (a.t.wmo[x.code] ?? ["🌡️"])[0]), h("div", null, (a.t.wmo[x.code] ?? ["", "wechselhaft"])[1], h("small", null, `${x.regen != null ? `💧 ${x.regen} %  ` : ""}💨 ${Math.round(x.wind)} km/h`)), h("div.g", null, `${Math.round(x.max)}°`, h("small", null, `${Math.round(x.min)}°`))))); };
    const c = a.d.wetter; if (c && Date.now() - c.zeit < 30 * 6e4) zeig(c.w); else wetterHolen(o).then(w => { a.d.wetter = { zeit: Date.now(), w }; a.save(); zeig(w); }).catch(() => c ? zeig(c.w) : liste.replaceChildren("Das Wetter konnte nicht geladen werden. Bist du online?"));
  } },
  malen: { titel: "Bilder malen", ob: "mehr", bau(a, i) {
    const B = a.t.bild; if (!a.netz.gekoppelt) { i.append(h("div.karte", null, h("h2", null, "💻 Dafür brauche ich deinen PC"), h("p", null, "Der kostenlose Mal-Dienst arbeitet nur mit der PC-Luna zusammen. Verbinde dein Handy in den Einstellungen, dann malt sie auch für dich hier."), h("button.knopf.rosa.breit", { onclick: () => a.geh("einstellungen") }, "Zu den Einstellungen"))); return; }
    i.append(h("textarea.feld", { rows: 3, placeholder: "Was soll Luna malen? Z. B. ein Drache am Strand", value: bild.wunsch, maxLength: 300, oninput: e => bild.wunsch = e.target.value }), h("div", { style: "height:10px" }), reiter(B.STYLES, bild.stil, k => { bild.stil = k; a.neu(); }), reiter(B.SIZES, bild.form, k => { bild.form = k; a.neu(); }), h("button.knopf.rosa.breit", { disabled: bild.malt, onclick: () => malen(a) }, bild.malt ? "Luna malt …" : "🎨 Malen"), bild.text && h("p", null, geste(bild.text)));
    if (bild.url) i.append(h("img", { src: bild.url, alt: "Lunas Bild", style: "width:100%;border-radius:18px;display:block;-webkit-user-select:auto" }), h("a.knopf.leise", { href: bild.url, download: "Luna-Bild.jpg", style: "display:block;margin-top:10px;text-align:center;text-decoration:none;color:inherit;line-height:28px" }, "Bild speichern")); i.append(h("p", { style: "color:var(--leise);font-size:13px" }, "Deine PC-Luna schickt den Bildwunsch an den kostenlosen Dienst pollinations.ai. Schreib keine persönlichen Daten hinein. Die Bilder liegen auch am PC im Ordner „Luna-Bilder“."));
  } },
  erfolge: { titel: a => erfolgBereich ? a.t.cats.find(c => c[0] === erfolgBereich)[1] : "Erfolge", get ob() { if (erfolgBereich) { erfolgBereich = null; return "erfolge"; } return "mehr"; }, bau(a, i) {
    const d = a.d.ach.d, A = Object.fromEntries(a.t.ach.map(x => [x[0], x])); if (!erfolgBereich) { const n = a.t.ach.filter(x => d[x[0]]).length; i.append(h("div.karte", null, h("h2", null, `🏆 ${n} von ${a.t.ach.length}`), h("p", null, "Diese Erfolge zählen auf dem Handy.")), ...a.t.cats.map(([k, t, ids]) => zeile(t.split(" ")[0], t.split(" ").slice(1).join(" "), `${ids.filter(x => d[x]).length} von ${ids.length}`, "›", { onclick: () => { erfolgBereich = k; a.neu(); } }))); return; }
    for (const id of a.t.cats.find(c => c[0] === erfolgBereich)[2]) { const [, e, n, t, k, ziel, lohn] = A[id], hat = d[id], v = Math.min(ziel, a.stand(k)); i.append(h("div.zeile", { style: hat ? "" : "opacity:.72" }, h("span.emo", null, hat ? e : "🔒"), h("div", null, h("b", null, n), h("small", null, t), !hat && h("div.balken", { style: "width:100%;margin-top:6px" }, h("i", { style: `width:${v / ziel * 100}%` }))), h("small", { style: "white-space:nowrap" }, hat ? "✓" : `${Math.floor(v)}/${ziel}`, h("br"), `${lohn} 🪙`))); }
  } },
  installieren: { titel: "Luna installieren", bau(a, i) {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1), schritt = (n, t) => h("div.zeile", null, h("span.emo", null, n), h("div", null, h("b", null, t)));
    i.append(h("div.karte", { style: "text-align:center" }, h("img", { src: "bilder/app-192.png", alt: "", style: "width:112px;border-radius:26px;margin:6px auto 10px;display:block" }), h("h2", null, "Luna für dein Handy"), h("p", null, "Kostenlos, ohne App-Store, etwa 20 MB."),
      !ios && a.instFrage && h("button.knopf.rosa.breit", { style: "font-size:18px;padding:14px", onclick: async () => { const f = a.instFrage; a.instFrage = null; await f.prompt(); const { outcome } = await f.userChoice; if (outcome === "accepted") { a.installiert = true; } a.neu("installieren"); } }, "📲 Installieren"),
      a.installiert && h("p", { style: "color:var(--gold)" }, "Fertig! Öffne Luna jetzt über das neue Symbol auf deinem Startbildschirm.")));
    if (ios) i.append(h("p", null, "Beim iPhone geht das Installieren über Safari:"), schritt("1️⃣", "Tippe auf „Teilen“ (Kästchen mit Pfeil nach oben)."), schritt("2️⃣", "Wähle „Zum Home-Bildschirm“."), schritt("3️⃣", "Tippe auf „Hinzufügen“ und öffne Luna über das neue Symbol."));
    else if (!a.instFrage && !a.installiert) i.append(h("p", null, "So geht es in deinem Browser:"), schritt("1️⃣", "Tippe oben rechts auf das Menü ⋮."), schritt("2️⃣", "Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“."), schritt("3️⃣", "Öffne Luna über das neue Symbol."));
    i.append(h("p", { style: "color:var(--leise);font-size:14px" }, "Danach kannst du sie in den Einstellungen mit deiner PC-Luna verbinden."), h("button.knopf.leise.breit", { onclick: () => a.zu() }, "Erst mal im Browser ansehen"));
  } },
  einstellungen: { titel: "Einstellungen", ob: "mehr", bau(a, i) {
    const o = a.d.opt, set = k => v => { o[k] = v; a.save(); if (!v && k === "stimme") stille(); };
    i.append(pcKarte(a), kiKarte(a), augeKarte(a), abgleichKarte(a));
    i.append(ichKarte(a), glockeKarte(a), tonKarte(a));
    const w = h("select.feld", { onchange: e => { o.stimmeId = e.target.value; a.save(); sprich(a, "Hallo! So klinge ich jetzt."); } }, h("option", { value: "" }, "Automatisch"), deutsch().map(s => h("option", { value: s.voiceURI, selected: s.voiceURI === o.stimmeId }, s.name)));
    i.append(h("div.karte", null, h("h2", null, "🔊 Stimme und Ton"), kannSprechen() ? [schalter("Stimme", "Luna spricht mit der deutschen Stimme deines Handys", o.stimme, set("stimme")), schalter("Musik leiser beim Sprechen", "Bei Musik aus anderen Apps entscheidet dein Handy mit", o.leiser, set("leiser")), h("p", { style: "margin-top:10px" }, "Welche Stimme?"), w] : h("p", null, "Dein Browser kann leider nicht sprechen."), schalter("Musik und Töne in den Spielen", null, o.musik, set("musik"))));
    i.append(h("div.karte", null, schalter("Akku sparen", "Weniger Bilder und weniger Schärfe. Bei höchstens 30 % Akku macht Luna das auf manchen Handys von selbst.", !!o.sparen, set("sparen"))));
    const inst = a.alsApp(); if (!inst) i.append(h("div.karte", null, h("h2", null, "📲 Als App anlegen"), h("p", null, /iphone|ipad/i.test(navigator.userAgent) ? "Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Gib den Handy-Code erst danach in der neuen App ein." : "Tippe im Browser-Menü (⋮) auf „App installieren“ oder „Zum Startbildschirm hinzufügen“."), a.instFrage && h("button.knopf.rosa", { onclick: async () => { await a.instFrage.prompt(); a.instFrage = null; a.neu(); } }, "Jetzt installieren")));
    i.append(speicherKarte(a), googleKarte(a), loeschKarte(a)); einstHolen(a);
    i.append(h("div.karte", null, h("h2", null, "ℹ️ Version"), h("p", null, `Handy-Luna ${a.t.version}${a.d.pcVersion ? ` · PC-Luna ${a.d.pcVersion}` : ""}. Von ChaosDrache.`), h("button.knopf.leise", { onclick: async () => { const r = await navigator.serviceWorker?.getRegistration(); if (!r) return a.toast("Du hast die neueste Version."); await r.update(); a.toast(r.installing || r.waiting ? "Update gefunden – Luna startet neu …" : "Du hast die neueste Version."); if (r.installing || r.waiting) setTimeout(() => location.reload(), 2500); } }, "Nach Update suchen")));
  } },
};
addEventListener("beforeinstallprompt", e => { e.preventDefault(); if (window.luna) { window.luna.instFrage = e; window.luna.neu("installieren"); } });

/** Verkaufen: die Hälfte zurück (wie luna_toys.sell_price am PC). */
function spielzeugWeg(a, id, n, e, preis) {
  const d = a.d, z = preis >> 1; if (!d.toys[id] || !confirm(`${n} für ${z} Mondmünzen verkaufen?\n\nGekauft hast du es für ${preis}.`)) return;
  delete d.toys[id]; d.coins += z; a.netz.tat("spielzeugweg", id); a.zaehle("toy_sold"); a.zaehle("toy_sold_coins", z); a.zaehle("toy_sold_set", id, "set"); if (z >= 30) a.zaehle("toy_sold_big"); if (!Object.keys(d.toys).length) a.zaehle("toy_sold_all");
  a.save(); a.anzeige(); a.toast(`${e} ${n} ist verkauft: +${z} 🪙`, true); a.neu();
}
function beenden(a) {
  a.save(); a.netz.tatenSenden(); a.zu(); a.sagen(wahl(["Bis bald! *winkt mit dem Schweif* 🌙", "Tschüss! Ich halte hier die Stellung. 💜", "Schlaf gut – oder bis später! *gähnt*"])); a.s.wave = true;
  setTimeout(() => { a.s.wave = false; a.s.sleeping = true; stille(); a.netz.pause(); const s = $("#laden-schirm"); s.hidden = false; $("#lade-text").textContent = "Luna schläft jetzt. Du kannst die App schließen."; $("#lade-balken").style.width = 0; requestAnimationFrame(() => s.classList.remove("weg")); s.onclick = () => location.reload(); s.append($("#wecken") ?? h("p", { id: "wecken", style: "color:var(--leise)" }, "Antippen weckt sie wieder auf.")); window.close(); }, 2600);
}
