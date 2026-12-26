// Abgleich über den versteckten Luna-Ordner in deinem Google Drive: PC und Handy müssen nie gleichzeitig an sein.
// Das Handy legt seine Post in AN_PC ab, die PC-Luna ihren Stand in VOM_PC (Gegenstück: luna_mobile.py).
import * as C from "../logik/luna_chat.js";
import { fromJS, toJS } from "../logik/py.js";
const AN_PC = "luna_abgleich_handy.json", VOM_PC = "luna_abgleich_pc.json", API = "https://www.googleapis.com/", SPIELE = ["farm", "cafe"];
const nid = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, "0")).join("");

export class Drive {
  constructor(netz) { this.n = netz; this.a = netz.a; this.zugang = null; this.bis = 0; this.fehler = ""; this.gelesen = 0; this.geschrieben = 0; }
  get g() { return this.a.d.google ?? null; }
  get an() { return !!this.g && this.n.gekoppelt; }
  /** Einschalten: Die gekoppelte PC-Luna gibt ihren Google-Zugang (nur für Lunas Ordner) verschlüsselt weiter. */
  async einschalten() { const m = await this.n.frage({ t: "gabgleich", an: 1 }, 20); this.a.d.google = { tok: m.tok, cid: m.cid, cs: m.cs, mail: m.mail ?? "", z: 0 }; this.zugang = null; this.fehler = ""; this.a.zaehle("gsync_an"); this.a.save(); }
  ausschalten(still) { if (this.g && !still) this.n.anPc({ t: "gabgleich", an: 0 }).catch(() => { }); delete this.a.d.google; this.zugang = null; this.a.save(); }
  async kopf() {
    if (!this.zugang || Date.now() > this.bis) {
      const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: this.g.tok, client_id: this.g.cid, client_secret: this.g.cs }) });
      if (r.status === 400 || r.status === 401) { this.ausschalten(true); this.a.toast("Der Google-Abgleich wurde beendet. Schalte ihn in den Einstellungen neu ein, wenn Luna am PC läuft."); throw new Error("Google-Zugang abgelaufen"); }
      if (!r.ok) throw new Error("Google " + r.status); const t = await r.json(); this.zugang = t.access_token; this.bis = Date.now() + (t.expires_in - 90) * 1000;
    } return { Authorization: "Bearer " + this.zugang };
  }
  async ruf(pfad, o = {}) { const r = await fetch(API + pfad, { ...o, headers: { ...await this.kopf(), ...o.headers } }); if (!r.ok) throw new Error("Google Drive " + r.status); return r; }
  async datei(name) { const q = new URLSearchParams({ spaces: "appDataFolder", q: `name = '${name}'`, fields: "files(id,modifiedTime)", orderBy: "modifiedTime desc", pageSize: 5 }); return (await (await this.ruf("drive/v3/files?" + q)).json()).files?.[0] ?? null; }
  async ablegen(name, text) {
    const f = await this.datei(name), h = { "Content-Type": "application/json" }; if (f) return this.ruf(`upload/drive/v3/files/${f.id}?uploadType=media`, { method: "PATCH", headers: h, body: text });
    const b = "luna" + nid(); return this.ruf("upload/drive/v3/files?uploadType=multipart", { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: ["appDataFolder"] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${b}--` });
  }
  marke() { return C.sub(this.n.pc.code, "handy-drive"); }
  /** Beides: erst lesen, was der PC hinterlassen hat, dann die eigene Post ablegen. */
  async abgleich(sofort) {
    if (!this.an || this.laeuft || !navigator.onLine || this.n.pcDa) return; if (!sofort && Date.now() - this.gelesen < 5 * 60e3) return; this.laeuft = true;
    try { await this.lesen(); await this.schreiben(); this.fehler = ""; this.g.z = Date.now(); if (this.neues) { this.neues = false; this.a.zaehle("gsync_n"); } this.a.save(); } catch (e) { console.warn(e); this.fehler = e.message; } this.laeuft = false; this.n.melden();
  }
  async lesen() {
    this.gelesen = Date.now(); const f = await this.datei(VOM_PC); if (!f || !this.g || f.modifiedTime === this.g.mt) return; const o = await (await this.ruf(`drive/v3/files/${f.id}?alt=media`)).json(), d = this.a.d;
    if (o.v !== 1 || o.k !== await this.marke() || o.ts <= (d.pcTs ?? 0)) { this.g.mt = f.modifiedTime; return; } this.quittung(o); this.neues = true; for (const m of o.m ?? []) if (m.t === "stand") this.n.stand(m); else if (m.t === "kopie") this.n.kopie(m); d.pcTs = o.ts; this.g.mt = f.modifiedTime; this.a.save();
  }
  /** Was der PC aus unserer Ablage schon übernommen hat, muss nicht noch einmal hin. */
  quittung(o) {
    const d = this.a.d, ids = new Set(o.ids ?? []); if (d.post) d.post = d.post.filter(p => !ids.has(p.o.id));
    for (const n of SPIELE) { const g = d.gabgabe?.[n], rev = g && o.ack?.[g.id]; if (!rev) continue; d.spielRev[n] = rev; if (g.n === d.spielNeu?.[n] && this.a.buehne?.key !== n) delete d.spielNeu?.[n]; delete d.gabgabe[n]; }
  }
  async schreiben() {
    const d = this.a.d, m = [], gab = d.gabgabe ??= {}; this.n.packen(); for (const p of [d.paket, ...d.pakete ?? []]) if (p) m.push({ v: 1, id: "p" + p.b, ts: p.ts ?? Math.floor(Date.now() / 1000), t: "taten", b: p.b, l: p.l }); for (const p of d.post ?? []) m.push({ v: 1, ...p.o });
    for (const n of SPIELE) if (d.spielNeu?.[n] && d.spielRev?.[n] !== undefined && this.a.buehne?.key !== n) {
      const s = toJS(this.a.spiel(n)); if (!s) continue; const nr = d.spielNeu[n], alt = gab[n], h = JSON.stringify(s).length + ":" + nr; if (alt?.h !== h || alt.rev !== d.spielRev[n]) gab[n] = { id: nid(), h, n: nr, rev: d.spielRev[n] };
      m.push({ v: 1, id: gab[n].id, ts: Math.floor(Date.now() / 1000), t: "geben", k: n, tid: gab[n].id, i: 0, n: 1, rev: d.spielRev[n], ende: 1, x: await C.zip(s) });
    }
    const wer = m.map(x => x.id).join(); if (wer === (this.g.weg ?? "")) return; await this.ablegen(AN_PC, JSON.stringify({ v: 1, k: await this.marke(), g: d.geraet ??= nid(), ts: Math.floor(Date.now() / 1000), m })); this.g.weg = wer; this.geschrieben = Date.now(); this.neues = true; this.a.save();
  }
}
