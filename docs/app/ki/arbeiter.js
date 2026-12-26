// Lunas KI direkt auf dem Handy. Läuft als eigener Prozess, damit Luna nebenher flüssig bleibt.
import { MLCEngine } from "./webllm.js";
const HF = "https://huggingface.co/mlc-ai/", hier = n => new URL(n, import.meta.url).href;
const MODELLE = {
  klein: { model: HF + "gemma3-1b-it-q4f16_1-MLC/resolve/0f6103ed635931ff91a95db543365f0a77cbfb7d/", model_id: "klein", model_lib: hier("klein.wasm?1"), low_resource_required: true, overrides: { context_window_size: 2048, sliding_window_size: -1 } },
  gross: { model: HF + "gemma-2-2b-it-q4f16_1-MLC/resolve/de9cc76f0d4b3a49a0f718df424944054bf1eec1/", model_id: "gross", model_lib: hier("gross.wasm?1"), low_resource_required: true, required_features: ["shader-f16"], overrides: { context_window_size: 2048 } },
};
let e = null, an = null;
onmessage = async x => {
  const { id, t, modell, msgs, kurz } = x.data, zurueck = o => postMessage({ id, ...o });
  try {
    if (t === "laden") {
      if (an !== modell) { an = null; e ??= new MLCEngine({ appConfig: { model_list: Object.values(MODELLE) }, logLevel: "WARN" }); e.setInitProgressCallback(p => postMessage({ t: "lade", p: p.progress, x: p.text })); await e.reload(modell); an = modell; }
      zurueck({ ok: 1 });
    }
    if (t === "chat") {
      await e.resetChat(); let s = "", u = null;
      for await (const c of await e.chat.completions.create({ messages: msgs, stream: true, stream_options: { include_usage: true }, temperature: .5, top_p: .9, max_tokens: kurz ? 1 : 130 })) { s += c.choices[0]?.delta?.content ?? ""; u = c.usage ?? u; }
      zurueck({ ok: 1, s, tempo: u?.extra?.decode_tokens_per_s });
    }
  } catch (y) { zurueck({ fehler: String(y?.message ?? y) }); }
};
