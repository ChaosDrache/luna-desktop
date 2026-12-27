// Lunas Stimme am Handy (deutsche Stimme des Geräts), Zuhören und leise Spielmusik
let stimmen = [], ruhe = 0, ctx = null, laut = null, spielt = null;
const holen = () => { stimmen = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)); };
if ("speechSynthesis" in window) { holen(); speechSynthesis.addEventListener?.("voiceschanged", holen); }
export const kannSprechen = () => "speechSynthesis" in window;
const NATUR = /natural|online|neural|premium|enhanced|erweitert/i, FRAU = /anna|katja|petra|helena|vicki|marlene|hedda|amala|tanja|seraphina|female|google deutsch|de-de-x-(nfh|dea|deb)/i;
export function deutsch() { return [...stimmen].sort((a, b) => (NATUR.test(b.name) * 2 + FRAU.test(b.name)) - (NATUR.test(a.name) * 2 + FRAU.test(a.name))); }
export function sprich(app, text) {
  if (!kannSprechen()) return; const t = text.replace(/\*[^*]*\*/g, " ").replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/[„“»«]/g, "").replace(/~/g, "").trim(); if (!t) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.slice(0, 900)); u.lang = "de-DE"; u.voice = stimmen.find(v => v.voiceURI === app.d.opt.stimmeId) ?? deutsch()[0] ?? null; u.rate = 1.05; u.pitch = 1.3;
  // iPhone: andere Musik wird währenddessen leiser statt angehalten; Android entscheidet selbst
  if (navigator.audioSession) try { navigator.audioSession.type = app.d.opt.leiser ? "transient" : "ambient"; } catch { /* alt */ }
  u.onstart = () => { if (app.d.opt.leiser) leiser(true); app.s.talking = true; }; u.onend = u.onerror = () => { leiser(false); app.s.talking = false; }; speechSynthesis.speak(u);
}
export const stille = () => { if (kannSprechen()) speechSynthesis.cancel(); musikAus(); };
function leiser(an) { if (laut) laut.gain.setTargetAtTime(an ? .012 : .07, ctx.currentTime, .15); }
// ---------------------------------------------------------------- Klingeltöne (app/toene, erzeugt von werkzeug/toene_machen.py)
export const TOENE = [["luna-hallo", "„Hallo!“"], ["luna-hier-ist-luna", "„Hier ist Luna!“"], ["luna-huhu", "„Huhu! Schau mal her!“"], ["luna-psst", "„Psst! Luna hat was für dich.“"], ["luna-mondglocke", "Mondglocke (ohne Stimme)"]];
const tonCache = {}; let tonLauf = null;
/** Klingelton abspielen, solange die App offen ist. */
export async function klingelton(id) {
  if (!TOENE.some(t => t[0] === id)) return; const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; clearTimeout(ruhe); ctx ??= new A(); await ctx.resume();
  const b = tonCache[id] ??= await ctx.decodeAudioData(await (await fetch(`toene/${id}.mp3`)).arrayBuffer()); try { tonLauf?.stop(); } catch { /* schon zu Ende */ }
  const q = tonLauf = ctx.createBufferSource(); q.buffer = b; q.connect(ctx.destination); q.start(); if (!spielt) ruhe = setTimeout(() => ctx.suspend().catch(() => { }), b.duration * 1000 + 800); return b.duration;
}
// ---------------------------------------------------------------- Zuhören
const Ohr = window.SpeechRecognition ?? window.webkitSpeechRecognition;
export const kannHoeren = () => !!Ohr;
export function hoer(fertig, zwischen) { const o = new Ohr(); o.lang = "de-DE"; o.interimResults = true; let t = ""; o.onresult = e => { t = [...e.results].map(r => r[0].transcript).join(""); zwischen?.(t); }; o.onend = () => fertig(t.trim()); o.onerror = e => { if (e.error === "not-allowed") fertig("", "Luna darf das Mikrofon nicht benutzen."); }; o.start(); return o; }
// ---------------------------------------------------------------- Kleine Melodie für die Spiele (selbst erzeugt)
const TON = [0, 2, 4, 7, 9, 12, 14, 16];
export function musikAn(app, stil = 0) {
  musikAus(); if (!app.d.opt.musik) return; const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; clearTimeout(ruhe); ctx ??= new A(); ctx.resume(); laut = ctx.createGain(); laut.gain.value = .07; laut.connect(ctx.destination);
  const g = [220, 261.6, 196][stil], tempo = [.42, .34, .5][stil]; let z = ctx.currentTime + .1, i = 0, n = 3;
  const ton = (f, t, d, v, typ) => { const o = ctx.createOscillator(), k = ctx.createGain(); o.type = typ; o.frequency.value = f; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .03); k.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(k).connect(laut); o.start(t); o.stop(t + d + .05); };
  spielt = setInterval(() => { while (z < ctx.currentTime + .6) { if (i % 8 === 0) ton(g / 2 * 2 ** ([0, 9, 5, 7][(i >> 3) % 4] / 12), z, tempo * 7, .5, "sine"); if (Math.random() < .72) { n = Math.max(0, Math.min(7, n + Math.floor(Math.random() * 5) - 2)); ton(g * 2 ** (TON[n] / 12), z, tempo * 2.2, .3, "triangle"); } z += tempo; i++; } }, 200);
}
export function musikAus() { clearInterval(spielt); spielt = null; if (laut) { laut.gain.setTargetAtTime(0, ctx.currentTime, .1); laut = null; } clearTimeout(ruhe); if (ctx) ruhe = setTimeout(() => ctx.suspend().catch(() => { }), 800); }
export function klang(app, f = 660, d = .12) { if (!app.d.opt.musik || !ctx) return; const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = f; k.gain.setValueAtTime(.08, ctx.currentTime); k.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + d); o.connect(k).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d); }
