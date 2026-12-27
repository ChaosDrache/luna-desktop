// Bilder im Luna-Chat: aussuchen, verkleinern (ohne Ort und Kameradaten), im Handy-Speicher merken
import { h } from "./app.js";
export const MAX = 4;
const LAGER = "chatbilder", SEITE = 1024, urls = new Map(), key = id => "chatbild/" + id;

/** Foto verkleinern und neu als JPEG malen: dabei fallen Ort und Kameradaten weg. */
async function klein(datei) {
  let b; try { b = await createImageBitmap(datei, { imageOrientation: "from-image" }); } catch { throw new Error("Dieses Bild kann dein Handy nicht öffnen. Versuch's mit einem anderen oder mit einem Bildschirmfoto davon."); }
  const k = Math.min(1, SEITE / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  const q = c.getContext("2d"); q.fillStyle = "#fff"; q.fillRect(0, 0, c.width, c.height); q.imageSmoothingQuality = "high"; q.drawImage(b, 0, 0, c.width, c.height); b.close();
  const r = await new Promise(ok => c.toBlob(ok, "image/jpeg", .82)); if (!r) throw new Error("Das Bild konnte nicht verkleinert werden."); return r;
}
/** Auswahl des Handys öffnen (Galerie oder Kamera) und die Bilder in die Ablage a.fotos legen. */
export function aussuchen(a) {
  const f = h("input", { type: "file", accept: "image/*", multiple: true, style: "display:none" }); document.body.append(f); f.addEventListener("cancel", () => f.remove());
  f.addEventListener("change", async () => { const l = [...f.files]; f.remove(); await dazu(a, l); }); f.click();
}
export async function dazu(a, dateien) {
  const l = a.fotos ??= [], frei = MAX - l.length; if (dateien.length > frei) a.toast(`Höchstens ${MAX} Bilder auf einmal.`);
  for (const d of dateien.slice(0, Math.max(0, frei))) try { const b = await klein(d); if (l.length < MAX) l.push({ b, url: URL.createObjectURL(b) }); } catch (e) { a.toast(e.message); }
  a.auge.vorbereiten(); a.neu("chat");
}
/** Vorschau über dem Eingabefeld. */
export const ablage = a => a.fotos?.length ? h("div.ablage", null, a.fotos.map((f, i) => h("div", null, h("img", { src: f.url, alt: `Bild ${i + 1}` }), h("button", { "aria-label": "Bild entfernen", onclick: () => { URL.revokeObjectURL(f.url); a.fotos.splice(i, 1); a.neu("chat"); } }, "✕")))) : null;
/** Bilder für den Verlauf merken. -> Nummern */
export async function merken(fotos) {
  const ids = []; for (const f of fotos) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); urls.set(id, f.url); ids.push(id); try { await (await caches.open(LAGER)).put(key(id), new Response(f.b, { headers: { "Content-Type": "image/jpeg" } })); } catch (e) { console.warn(e); } } return ids;
}
/** Gemerkte Bilder wieder holen, damit Luna sie sich ansehen kann. */
export async function holen(ids) { const c = await caches.open(LAGER), l = []; for (const id of ids) { const r = await c.match(key(id)); if (r) l.push(await r.blob()); } return l; }
export function zeigen(ids) {
  return h("div.fotos", null, ids.map(id => {
    const i = h("img", { alt: "Dein Bild", onclick: () => i.src && gross(i.src) }); const da = urls.get(id); if (da) i.src = da;
    else caches.open(LAGER).then(c => c.match(key(id))).then(r => r?.blob()).then(b => { if (!b) return i.replaceWith(h("i", null, "(Bild nicht mehr da) ")); const u = URL.createObjectURL(b); urls.set(id, u); i.src = u; }).catch(() => { }); return i;
  }));
}
function gross(src) { const w = h("div.gross", { onclick: () => w.remove(), role: "button", "aria-label": "Schließen" }, h("img", { src, alt: "Dein Bild" })); document.body.append(w); }
/** Bilder löschen, die in keiner Nachricht mehr vorkommen. */
export async function aufraeumen(verlauf) {
  try { const da = new Set(verlauf.flatMap(m => m.img ?? []).map(key)), c = await caches.open(LAGER); for (const r of await c.keys()) if (!da.has("chatbild/" + r.url.split("/").pop())) await c.delete(r); } catch { /* egal */ }
}
