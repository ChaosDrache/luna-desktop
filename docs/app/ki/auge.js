// Lunas Augen: beschreibt Bilder direkt auf dem Handy. Kein Bild verlässt das Gerät.
import { holen } from "./holer.js";
import { AutoProcessor, AutoModelForImageTextToText, RawImage, env } from "./transformers.js";
const hier = n => new URL(n, import.meta.url).href, STAND = "24e63007ff1aaafbde27c89eb01a0513f4f61482", LAGER = "bildki-1";
const TEST = new URL(self.location).searchParams.get("test"), BASIS = TEST ?? `https://huggingface.co/onnx-community/LFM2.5-VL-450M-ONNX/resolve/${STAND}/`; // ?test= nur für den Prüfstand
const DATEIEN = { "chat_template.jinja": 3836, "config.json": 2637, "generation_config.json": 136, "preprocessor_config.json": 729, "processor_config.json": 824, "tokenizer.json": 3297554, "tokenizer_config.json": 5440, "onnx/decoder_model_merged_q4f16.onnx": 187056, "onnx/decoder_model_merged_q4f16.onnx_data": 221411328, "onnx/embed_tokens_q4f16.onnx": 1060, "onnx/embed_tokens_q4f16.onnx_data": 38797312, "onnx/vision_encoder_q4f16.onnx": 186719, "onnx/vision_encoder_q4f16.onnx_data": 55330304 };
env.allowLocalModels = false; env.useBrowserCache = false; env.remoteHost = "https://luna.lokal/"; env.remotePathTemplate = "";
env.backends.onnx.wasm.wasmPaths = { mjs: hier("ort-lauf.js"), wasm: hier("ort.wasm") }; env.backends.onnx.wasm.numThreads = 1;
let p = null, m = null;
const key = n => `https://luna.lokal/${STAND}/${n}`;

/** Die Bibliothek bekommt ihre Dateien nur aus dem Speicher des Handys. */
env.fetch = async (url, o = {}) => {
  const u = String(url?.url ?? url); if (!u.startsWith("https://luna.lokal/")) return fetch(url, o);
  const n = Object.keys(DATEIEN).find(d => u.split("?")[0].endsWith("/" + d)); if (!n) return new Response("", { status: 404 });
  const c = await caches.open(LAGER), lang = DATEIEN[n], r = new Headers(o.headers).get("range");
  if (r) return new Response(new Uint8Array(1), { status: 206, headers: { "content-range": `bytes 0-0/${lang}`, "content-length": "1" } });
  const t = await c.match(key(n)); if (!t) throw new Error("cache: Datei fehlt"); return new Response(t.body, { headers: { "content-length": String(lang) } });
};
async function laden(melden) {
  if (m) return; await holen(Object.entries(DATEIEN).map(([n, bytes]) => ({ url: key(n), holUrl: BASIS + n, bytes, lager: LAGER })), LAGER, melden); p = await AutoProcessor.from_pretrained("auge"); m = await AutoModelForImageTextToText.from_pretrained("auge", { device: "webgpu", dtype: "q4f16" });
}
async function schau(blob, text, max) {
  let b = await RawImage.fromBlob(blob); b = b.rgb(); const k = 512 / Math.max(b.width, b.height); if (k < 1) b = await b.resize(Math.max(32, Math.round(b.width * k)), Math.max(32, Math.round(b.height * k)));
  const e = await p(b, p.apply_chat_template([{ role: "user", content: [{ type: "image" }, { type: "text", text }] }], { add_generation_prompt: true }), { add_special_tokens: false });
  const o = await m.generate({ ...e, do_sample: false, repetition_penalty: 1.05, max_new_tokens: max }); return p.batch_decode(o.slice(null, [e.input_ids.dims.at(-1), null]), { skip_special_tokens: true })[0].trim();
}
let kette = Promise.resolve();
onmessage = x => { kette = kette.then(async () => {
  const { id, t, bild, text, max } = x.data, zurueck = o => postMessage({ id, ...o });
  try { if (t === "laden") { await laden((da, alle) => postMessage({ t: "lade", p: da / alle, da, alle, x: da >= alle ? "from cache" : "" })); zurueck({ ok: 1 }); } if (t === "schau") zurueck({ ok: 1, s: await schau(bild, text, max ?? 70) }); }
  catch (y) { zurueck({ fehler: String(y?.message ?? y) }); }
}); };