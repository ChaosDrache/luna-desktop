// Lunas KI direkt auf dem Handy. Läuft als eigener Prozess, damit Luna nebenher flüssig bleibt.
import { MLCEngine } from "./webllm.js";
import { holen } from "./holer.js";
const HF = "https://huggingface.co/mlc-ai/", hier = n => new URL(n, import.meta.url).href;
const MODELLE = {
  klein: { model: HF + "gemma3-1b-it-q4f16_1-MLC/resolve/0f6103ed635931ff91a95db543365f0a77cbfb7d/", model_id: "klein", model_lib: hier("klein.wasm?1"), low_resource_required: true, overrides: { context_window_size: 2048, sliding_window_size: -1 } },
  gross: { model: HF + "gemma-2-2b-it-q4f16_1-MLC/resolve/de9cc76f0d4b3a49a0f718df424944054bf1eec1/", model_id: "gross", model_lib: hier("gross.wasm?1"), low_resource_required: true, required_features: ["shader-f16"], overrides: { context_window_size: 2048 } },
};
// Größen der Dateien, die nicht in tensor-cache.json stehen
const LISTE = { klein: { "mlc-chat-config.json": 3042, "tensor-cache.json": 187747, "tokenizer.json": 33384568 }, gross: { "mlc-chat-config.json": 2063, "tensor-cache.json": 128686, "tokenizer.json": 17525357 } };
/** Alles selbst in kleinen Stücken holen und dorthin legen, wo WebLLM danach sucht: Seine eigenen Brocken sind bis 295 MB groß, das schafft kein langsames Handynetz. */
async function vorab(modell, melden) {
  const b = MODELLE[modell].model, f = n => ({ url: b + n, bytes: LISTE[modell][n], lager: n === "mlc-chat-config.json" ? "webllm/config" : "webllm/model" }), T = "webllm/teile";
  await holen([f("tensor-cache.json")], T, () => { }); const l = (await (await (await caches.open("webllm/model")).match(b + "tensor-cache.json")).json()).records;
  await holen([...Object.keys(LISTE[modell]).map(f), ...l.map(r => ({ url: b + r.dataPath, bytes: r.nbytes, lager: "webllm/model" }))], T, melden);
}
let e = null, an = null;
onmessage = async x => {
  const { id, t, modell, msgs, kurz } = x.data, zurueck = o => postMessage({ id, ...o });
  try {
    if (t === "laden") {
      if (an !== modell) { an = null; await vorab(modell, (da, alle) => postMessage({ t: "lade", p: da / alle, da, alle, x: da >= alle ? "from cache" : "" })); e ??= new MLCEngine({ appConfig: { model_list: Object.values(MODELLE) }, logLevel: "WARN" }); e.setInitProgressCallback(() => postMessage({ t: "lade", p: 1, x: "from cache" })); await e.reload(modell); an = modell; }
      zurueck({ ok: 1 });
    }
    if (t === "chat") {
      await e.resetChat(); let s = "", u = null;
      for await (const c of await e.chat.completions.create({ messages: msgs, stream: true, stream_options: { include_usage: true }, temperature: .5, top_p: .9, max_tokens: kurz ? 1 : 130 })) { s += c.choices[0]?.delta?.content ?? ""; u = c.usage ?? u; }
      zurueck({ ok: 1, s, tempo: u?.extra?.decode_tokens_per_s });
    }
  } catch (y) { zurueck({ fehler: String(y?.message ?? y) }); }
};
