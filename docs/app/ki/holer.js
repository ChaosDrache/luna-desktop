// Zäher Download für Lunas KIs: kleine Stücke, die sofort gespeichert werden. Klappt auch mit langsamem Handynetz und Funklöchern.
const STUECK = 4e6, STILLE = 30e3, warte = ms => new Promise(r => setTimeout(r, ms));

/** Ein Stück holen. Reißt die Verbindung ab, geht es beim letzten angekommenen Byte weiter. */
async function stueck(url, a, b, dazu) {
  const lang = b - a, d = new Uint8Array(lang); let n = 0;
  for (let leer = 0; n < lang;) {
    const vor = n, ab = new AbortController(); let uhr = setTimeout(() => ab.abort(), STILLE);
    try {
      const r = await fetch(url, { headers: { Range: `bytes=${a + n}-${b - 1}` }, signal: ab.signal, cache: "no-store" }); if (!r.ok) throw new Error("network " + r.status);
      let weg = r.status === 200 ? a + n : 0; const l = r.body.getReader(); // 200: der Server schickt die ganze Datei, den Anfang überspringen
      while (n < lang) { const { done, value } = await l.read(); if (done) break; clearTimeout(uhr); uhr = setTimeout(() => ab.abort(), STILLE); let v = value; if (weg) { const w = Math.min(weg, v.length); weg -= w; v = v.subarray(w); } v = v.subarray(0, lang - n); d.set(v, n); n += v.length; if (v.length) dazu(v.length); }
      l.cancel().catch(() => { });
    } catch (e) { if (n < lang && leer >= 7) throw new Error("network: " + (e?.message ?? e)); }
    finally { clearTimeout(uhr); }
    if (n >= lang) break; if (n > vor) leer = 0; else if (++leer > 7) throw new Error("network: keine Daten"); await warte(Math.min(10e3, 1000 * 2 ** leer));
  } return d;
}
/** dateien: [{ url, bytes, lager, holUrl? }]. Was schon da ist, wird nicht noch einmal geladen. melden(Bytes da, Bytes gesamt) */
export async function holen(dateien, teileLager, melden) {
  const tc = await caches.open(teileLager), teil = (f, i) => `${f.url}?teil=${i}`, teile = new Set((await tc.keys()).map(r => r.url)), alle = dateien.reduce((s, f) => s + f.bytes, 0); let da = 0, letzte = 0;
  const dazu = n => { da += n; const t = Date.now(); if (t - letzte > 250 || da >= alle) { letzte = t; melden(da, alle); } }, sichern = async f => { try { return await f(); } catch (e) { throw e?.name === "QuotaExceededError" ? new Error("speicher") : e; } };
  for (const f of dateien) {
    const c = await caches.open(f.lager); if (await c.match(f.url)) { f.fertig = 1; da += f.bytes; continue; }
    f.n = Math.ceil(f.bytes / STUECK); f.offen = []; for (let i = 0; i < f.n; i++) if (teile.has(teil(f, i))) da += Math.min(f.bytes, (i + 1) * STUECK) - i * STUECK; else f.offen.push(i);
  } melden(da, alle);
  const zusammen = async f => { // fertige Datei aus den Stücken bauen, danach die Stücke löschen
    let i = 0; const s = new ReadableStream({ async pull(z) { if (i >= f.n) return z.close(); const t = await tc.match(teil(f, i++)); if (!t) return z.error(new Error("cache: Teil fehlt")); z.enqueue(new Uint8Array(await t.arrayBuffer())); } });
    await sichern(async () => (await caches.open(f.lager)).put(f.url, new Response(s, { headers: { "content-length": String(f.bytes) } }))); for (let k = 0; k < f.n; k++) await tc.delete(teil(f, k)); f.fertig = 1;
  };
  const liste = dateien.filter(f => !f.fertig), arbeit = liste.flatMap(f => f.offen.map(i => [f, i])); for (const f of liste) if (!f.offen.length) await zusammen(f);
  const einer = async () => { for (let x; x = arbeit.shift();) { const [f, i] = x, a = i * STUECK, d = await stueck(f.holUrl ?? f.url, a, Math.min(f.bytes, a + STUECK), dazu); await sichern(() => tc.put(teil(f, i), new Response(d))); f.offen.splice(f.offen.indexOf(i), 1); if (!f.offen.length) await zusammen(f); } };
  await Promise.all([einer(), einer(), einer()]);
}