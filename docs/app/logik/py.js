// Python-Verhalten für die übersetzte Spiellogik (logik/luna_*.js): Wörterbücher, Mengen, Zufall, Format …

// ------------------------------------------------------------------ Schlüssel: Tupel werden zu Text
const nk = k => (k !== null && typeof k === "object") ? tkey(k) : k;
function tkey(a) {
  let s = "\u0001";
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    s += (i ? "," : "") + (x !== null && typeof x === "object" ? tkey(x) : typeof x === "string" ? "'" + x : x);
  }
  return s + ")";
}

export class D {                                    // dict
  constructor(pairs) { this.m = new Map(); this.o = null; if (pairs) for (const p of pairs) this.set(p[0], p[1]); }
  set(k, v) {
    if (k !== null && typeof k === "object") { const t = tkey(k); (this.o ??= new Map()).set(t, k); this.m.set(t, v); }
    else this.m.set(k, v);
  }
  get(k, d = null) { const v = this.m.get(nk(k)); return v === undefined ? d : v; }
  has(k) { return this.m.has(nk(k)); }
  del(k) { k = nk(k); if (this.o) this.o.delete(k); return this.m.delete(k); }
  get length() { return this.m.size; }
  keys() { const r = [...this.m.keys()]; if (this.o) for (let i = 0; i < r.length; i++) { const t = this.o.get(r[i]); if (t !== undefined) r[i] = t; } return r; }
  values() { return [...this.m.values()]; }
  items() { const r = []; for (const [k, v] of this.m) r.push([this.o ? (this.o.get(k) ?? k) : k, v]); return r; }
  setdefault(k, d = null) { const n = nk(k); const v = this.m.get(n); if (v !== undefined) return v; this.set(k, d); return d; }
  update(o) { for (const [k, v] of (o instanceof D ? o.items() : it(o))) this.set(k, v); }
  clear() { this.m.clear(); this.o = null; }
  copy() { return new D(this.items()); }
}
export class S {                                    // set
  constructor(xs) { this.m = new Map(); if (xs) for (const x of xs) this.m.set(nk(x), x); }
  add(x) { this.m.set(nk(x), x); }
  has(x) { return this.m.has(nk(x)); }
  discard(x) { this.m.delete(nk(x)); }
  remove(x) { if (!this.m.delete(nk(x))) throw new Error("KeyError"); }
  update(xs) { for (const x of it(xs)) this.add(x); }
  clear() { this.m.clear(); }
  copy() { return new S(this.m.values()); }
  get length() { return this.m.size; }
}
const def = (n, f) => Object.defineProperty(Array.prototype, n, { value: f, enumerable: false, configurable: true, writable: true });
def("append", function (x) { this.push(x); });
def("extend", function (xs) { for (const x of [...it(xs)]) this.push(x); });
def("insert", function (i, x) { this.splice(i, 0, x); });
def("remove", function (x) { const i = this.index(x); this.splice(i, 1); });
def("index", function (x) { for (let i = 0; i < this.length; i++) if (eq(this[i], x)) return i; throw new Error("ValueError"); });
def("count", function (x) { let n = 0; for (const y of this) if (eq(x, y)) n++; return n; });
def("clear", function () { this.length = 0; });
def("copy", function () { return this.slice(); });

// ------------------------------------------------------------------ Zugriff
export function gi(o, k) {
  if (typeof k === "number" && !(o instanceof D)) {
    const v = o[k < 0 ? o.length + k : k];
    if (v === undefined) throw new Error("IndexError " + k + "/" + o.length);
    return v;
  }
  const v = o.m.get(nk(k));
  if (v === undefined) throw new Error("KeyError " + String(k));
  return v;
}
export function si(o, k, v) { if (o instanceof D) o.set(k, v); else o[k < 0 ? o.length + k : k] = v; }
export function di(o, k) { if (o instanceof D) { if (!o.del(k)) throw new Error("KeyError " + String(k)); } else o.splice(k < 0 ? o.length + k : k, 1); }
export const sl = (o, a, b) => typeof o === "string" ? [...o].slice(a ?? 0, b ?? undefined).join("") : o.slice(a ?? 0, b ?? undefined);
export function delslice(o, a, b) { const n = o.length, f = x => x < 0 ? Math.max(0, n + x) : Math.min(n, x); const i = f(a ?? 0), j = f(b ?? n); if (j > i) o.splice(i, j - i); }
export function eq(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return a == b;
  if (typeof a !== "object" || typeof b !== "object") return typeof a === "boolean" || typeof b === "boolean" ? Number(a) === Number(b) : false;
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false; return true; }
  if (a instanceof D) { if (!(b instanceof D) || a.length !== b.length) return false; for (const [k, v] of a.m) if (!b.m.has(k) || !eq(v, b.m.get(k))) return false; return true; }
  if (a instanceof S) { if (!(b instanceof S) || a.length !== b.length) return false; for (const k of a.m.keys()) if (!b.m.has(k)) return false; return true; }
  return false;
}
export function has(o, x) {
  if (Array.isArray(o)) { if (x !== null && typeof x === "object") { for (const y of o) if (eq(x, y)) return true; return false; } return o.includes(x); }
  if (typeof o === "string") return o.includes(x);
  return o.has(x);
}
export const T = x => x == null || x === false || x === 0 || x === "" ? false : typeof x === "object" && x.length !== undefined ? x.length > 0 : x === x;
export function it(o) {
  if (o instanceof D) return o.keys();
  if (o instanceof S) return [...o.m.values()];
  return o;
}
// ------------------------------------------------------------------ Rechnen
export function add(a, b) {
  if (typeof a === "number" || typeof a === "string") return a + b;
  if (Array.isArray(a)) return a.concat(b);
  return Number(a) + Number(b);
}
export function iadd(a, b) { if (Array.isArray(a)) { a.extend(b); return a; } return add(a, b); }
export function mul(a, b) {
  if (typeof a === "number") [a, b] = [b, a];
  if (typeof a === "string") return a.repeat(Math.max(0, b));
  if (a.length === 1) return new Array(Math.max(0, b)).fill(a[0]);
  const r = []; for (let i = 0; i < b; i++) r.push(...a); return r;
}
export function mod(a, b) { if (typeof a === "string") return fmt(a, Array.isArray(b) ? b : [b]); const r = a % b; return r !== 0 && (r < 0) !== (b < 0) ? r + b : r; }
export function bset(op, a, b) {
  if (typeof a === "number") return op === "|" ? a | b : op === "&" ? a & b : a ^ b;
  if (a instanceof D) { const r = a.copy(); r.update(b); return r; }
  const r = new S();
  if (op === "|") { r.update(a); r.update(b); }
  else for (const x of it(a)) if (op === "&" ? b.has(x) : !b.has(x)) r.add(x);
  if (op === "^") for (const x of it(b)) if (!a.has(x)) r.add(x);
  return r;
}
export function int(x, base) {
  if (typeof x === "number") return Math.trunc(x);
  if (typeof x === "boolean") return x ? 1 : 0;
  if (typeof x === "string" && (base ? /^[0-9a-f]+$/i : /^\s*[-+]?\d+\s*$/).test(x)) return parseInt(x, base ?? 10);
  if (x === undefined) return 0;
  throw new Error("ValueError int " + x);
}
export function float(x) {
  if (typeof x === "number") return x;
  if (typeof x === "boolean") return x ? 1 : 0;
  if (typeof x === "string" && x.trim() !== "" && !isNaN(+x)) return +x;
  throw new Error("ValueError float " + x);
}
export function round(x, n) {
  if (!n) { const r = Math.round(x); return Math.abs(x % 1) === .5 && r % 2 !== 0 ? r - 1 : r; }
  return +(+x).toFixed(n);
}
export const len = o => o.length;
export const str = x => x === undefined ? "" : x === null ? "None" : x === true ? "True" : x === false ? "False" : String(x);
export function fmt(s, a) {
  let i = 0;
  return s.replace(/%(%|([-0+ ]*)(\d*)(?:\.(\d+))?([sdfxgr]))/g, (m, w, fl, wd, pr, t) => {
    if (w === "%") return "%";
    const v = a[i++];
    let r = t === "s" || t === "r" ? str(v) : t === "d" ? String(Math.trunc(v)) : t === "x" ? Math.trunc(v).toString(16) :
      t === "f" ? Number(v).toFixed(pr === undefined ? 6 : +pr) : String(+Number(v).toPrecision(pr === undefined ? 6 : +pr));
    if (fl.includes("+") && v >= 0) r = "+" + r;
    if (wd) r = fl.includes("-") ? r.padEnd(+wd) : r.padStart(+wd, fl.includes("0") ? "0" : " ");
    return r;
  });
}
// ------------------------------------------------------------------ Listen
export function cmp(a, b) {
  if (Array.isArray(a)) { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) { const c = cmp(a[i], b[i]); if (c) return c; } return a.length - b.length; }
  if (typeof a === "boolean") a = +a;
  if (typeof b === "boolean") b = +b;
  return a < b ? -1 : a > b ? 1 : 0;
}
export const list = x => x === undefined ? [] : Array.from(it(x));
export const mkset = x => new S(x === undefined ? null : it(x));
export function mkdict(src, kws) { const r = new D(); if (src) r.update(src); if (kws) for (const [k, v] of kws) r.set(k, v); return r; }
export const bytearray = x => typeof x === "number" ? new Uint8Array(x) : Uint8Array.from(x);
export function sort(a, { key, reverse } = {}) {
  const k = key ? a.map(x => [key(x), x]) : a.map(x => [x, x]);
  k.sort((p, q) => reverse ? cmp(q[0], p[0]) : cmp(p[0], q[0]));
  for (let i = 0; i < k.length; i++) a[i] = k[i][1];
}
export function sorted(x, o) { const a = list(x); sort(a, o); return a; }
export const reversed = x => list(x).reverse();
export const enumerate = (x, s = 0) => list(x).map((v, i) => [i + s, v]);
export function zip(...a) { a = a.map(list); const r = [], n = Math.min(...a.map(x => x.length)); for (let i = 0; i < n; i++) r.push(a.map(x => x[i])); return r; }
export function range(a, b, s = 1) { if (b === undefined) { b = a; a = 0; } const r = []; for (let i = a; s > 0 ? i < b : i > b; i += s) r.push(i); return r; }
export const map = (f, x) => list(x).map(v => f(v));
export const sum = (x, s = 0) => { for (const v of it(x)) s += Number(v); return s; };
function best(x, { key, dflt }, sg) {
  let b, bk, f = false;
  for (const v of it(x)) { const k = key ? key(v) : v; if (!f || cmp(k, bk) * sg > 0) { b = v; bk = k; f = true; } }
  if (!f) { if (dflt === undefined) throw new Error("ValueError leer"); return dflt; }
  return b;
}
export const min = (x, o = {}) => best(x, o, -1);
export const max = (x, o = {}) => best(x, o, 1);
export const any = x => { for (const v of it(x)) if (T(v)) return true; return false; };
export const all = x => { for (const v of it(x)) if (!T(v)) return false; return true; };
export const next = (x, d) => { const a = list(x); return a.length ? a[0] : d; };
export function pop(o, k, d) {
  if (o instanceof D) { const v = o.m.get(nk(k)); if (v === undefined) { if (d === undefined) throw new Error("KeyError"); return d; } o.del(k); return v; }
  if (o instanceof S) { const [n, v] = o.m.entries().next().value; o.m.delete(n); return v; }
  if (!o.length) throw new Error("IndexError pop");
  if (k === undefined) return o.pop();
  if (k === 0) return o.shift();
  return o.splice(k < 0 ? o.length + k : k, 1)[0];
}
export const join = (s, x) => list(x).join(s);
export function call(o, m, ...a) {
  switch (m) {
    case "strip": if (a.length) { let i = 0, j = o.length; while (i < j && a[0].includes(o[i])) i++; while (j > i && a[0].includes(o[j - 1])) j--; return o.slice(i, j); } return o.trim();
    case "lower": return o.toLowerCase();
    case "upper": return o.toUpperCase();
    case "split": return a.length && a[0] != null ? (a[1] != null ? splitn(o, a[0], a[1]) : o.split(a[0])) : o.trim().split(/\s+/);
    case "startswith": return Array.isArray(a[0]) ? a[0].some(x => o.startsWith(x)) : o.startsWith(a[0]);
    case "endswith": return o.endsWith(a[0]);
    case "replace": return typeof o === "string" ? o.replaceAll(a[0], a[1]) : o.replace(...a);
    case "encode": return typeof o === "string" ? new TextEncoder().encode(o) : o.encode(...a);
    case "decode": return o instanceof Uint8Array ? new TextDecoder().decode(o) : o.decode(...a);
    case "format": { let i = 0; return o.replace(/\{(\w*)\}/g, () => str(a[i++])); }
    default: return o[m](...a);
  }
}
function splitn(s, sep, n) { const p = s.split(sep); return p.length <= n + 1 ? p : [...p.slice(0, n), p.slice(n).join(sep)]; }
export function getattr(o, n, d) { const v = o[n]; return v === undefined ? d : v; }
export const hasattr = (o, n) => o[n] !== undefined;
export const setattr = (o, n, v) => { o[n] = v; };
export function isinstance(x, t) {
  const one = n => n === "int" ? Number.isInteger(x) || typeof x === "boolean" : n === "float" ? typeof x === "number" : n === "str" ? typeof x === "string" :
    n === "bool" ? typeof x === "boolean" : n === "dict" ? x instanceof D : n === "set" ? x instanceof S : n === "list" || n === "tuple" ? Array.isArray(x) : false;
  return t.replace(/[()\s]/g, "").split(",").some(one);
}
// ------------------------------------------------------------------ JSON <-> Wörterbücher
export function fromJS(x) {
  if (Array.isArray(x)) return x.map(fromJS);
  if (x && typeof x === "object") return new D(Object.entries(x).map(([k, v]) => [k, fromJS(v)]));
  return x;
}
export function toJS(x) {
  if (Array.isArray(x)) return x.map(toJS);
  if (x instanceof D) { const r = {}; for (const [k, v] of x.items()) r[k] = toJS(v); return r; }
  if (x instanceof S) return [...x.m.values()].map(toJS);
  return x === undefined ? null : x;
}
export const json = { dumps: x => JSON.stringify(toJS(x)), loads: s => fromJS(JSON.parse(s)) };

// ------------------------------------------------------------------ Module
export const math = {
  pi: Math.PI, inf: Infinity, tau: 2 * Math.PI, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan2: Math.atan2,
  sqrt: Math.sqrt, floor: Math.floor, ceil: Math.ceil, exp: Math.exp, log: Math.log, pow: Math.pow, hypot: (x, y) => Math.sqrt(x * x + y * y),
  radians: d => d * Math.PI / 180, degrees: r => r * 180 / Math.PI,
};
class Random {                                     // Mersenne-Twister wie in Python: gleiche Zahl -> gleiche Karte
  constructor(seed) { this.mt = new Uint32Array(624); this.seed(seed ?? Math.floor(Math.random() * 2 ** 32)); }
  seed(n) {
    const key = []; do { key.push(n % 4294967296 >>> 0); n = Math.floor(n / 4294967296); } while (n > 0);
    const mt = this.mt; mt[0] = 19650218;
    for (let i = 1; i < 624; i++) { const s = mt[i - 1] ^ (mt[i - 1] >>> 30); mt[i] = Math.imul(1812433253, s) + i; }
    let i = 1, j = 0;
    for (let k = Math.max(624, key.length); k; k--) {
      const s = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = (mt[i] ^ Math.imul(s, 1664525)) + key[j] + j; i++; j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; } if (j >= key.length) j = 0;
    }
    for (let k = 623; k; k--) { const s = mt[i - 1] ^ (mt[i - 1] >>> 30); mt[i] = (mt[i] ^ Math.imul(s, 1566083941)) - i; i++; if (i >= 624) { mt[0] = mt[623]; i = 1; } }
    mt[0] = 0x80000000; this.p = 624;
  }
  u32() {
    const mt = this.mt;
    if (this.p >= 624) {
      for (let k = 0; k < 624; k++) { const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff); mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); }
      this.p = 0;
    }
    let y = mt[this.p++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18; return y >>> 0;
  }
  random() { const a = this.u32() >>> 5, b = this.u32() >>> 6; return (a * 67108864 + b) / 9007199254740992; }
  below(n) { const k = 32 - Math.clz32(n); let r = this.u32() >>> (32 - k); while (r >= n) r = this.u32() >>> (32 - k); return r; }
  randrange(a, b) { return b === undefined ? this.below(a) : a + this.below(b - a); }
  randint(a, b) { return a + this.below(b - a + 1); }
  uniform(a, b) { return a + (b - a) * this.random(); }
  choice(x) { return x[this.below(x.length)]; }
  shuffle(x) { for (let i = x.length - 1; i > 0; i--) { const j = this.below(i + 1); [x[i], x[j]] = [x[j], x[i]]; } }
}
const R0 = new Random();
export const random = { Random: function (s) { return new Random(s); }, random: () => R0.random(), uniform: (a, b) => R0.uniform(a, b), choice: x => R0.choice(x),
  randint: (a, b) => R0.randint(a, b), randrange: (a, b) => R0.randrange(a, b), seed: n => R0.seed(n), shuffle: x => R0.shuffle(x) };
export const heapq = {
  heappush(h, x) { let i = h.length; h.push(x); while (i) { const p = (i - 1) >> 1; if (cmp(x, h[p]) >= 0) break; h[i] = h[p]; i = p; } h[i] = x; },
  heappop(h) {
    const top = h[0], x = h.pop(), n = h.length; if (!n) return top;
    let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && cmp(h[c + 1], h[c]) < 0) c++; if (cmp(h[c], x) >= 0) break; h[i] = h[c]; i = c; }
    h[i] = x; return top;
  },
};
const p2 = n => String(n).padStart(2, "0");
const lt = ts => { const d = ts === undefined ? new Date(time.time() * 1000) : new Date(ts * 1000); const y0 = new Date(d.getFullYear(), 0, 1);
  return { d, tm_year: d.getFullYear(), tm_mon: d.getMonth() + 1, tm_mday: d.getDate(), tm_hour: d.getHours(), tm_min: d.getMinutes(), tm_sec: d.getSeconds(),
    tm_wday: (d.getDay() + 6) % 7, tm_yday: Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - y0) / 864e5) + 1 }; };
export const time = {
  time: () => Date.now() / 1000, localtime: lt,
  timezone: new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() * 60,
  mktime: t => new Date(t[0], t[1] - 1, t[2], t[3], t[4], t[5]).getTime() / 1000,
  strftime: (f, t) => { t = t ?? lt(); return f.replace(/%([YmdHMS])/g, (_, c) => ({ Y: t.tm_year, m: p2(t.tm_mon), d: p2(t.tm_mday), H: p2(t.tm_hour), M: p2(t.tm_min), S: p2(t.tm_sec) })[c]); },
};
// ---- SHA-256 (sofort, ohne Warten)
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 0; for (let c = 2; n < 64; c++) { let pr = true; for (let i = 2; i * i <= c; i++) if (c % i === 0) { pr = false; break; }
  if (pr) { const f = x => ((x - Math.floor(x)) * 4294967296) >>> 0; if (n < 8) H0[n] = f(Math.sqrt(c)); K[n++] = f(Math.cbrt(c)); } } }
export function sha256(b) {
  const l = b.length, n = ((l + 8) >> 6) + 1, m = new Uint8Array(n * 64), h = H0.slice(), w = new Uint32Array(64), v = new DataView(m.buffer);
  m.set(b); m[l] = 128; v.setUint32(n * 64 - 8, Math.floor(l / 536870912)); v.setUint32(n * 64 - 4, l * 8);
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10)); }
    let [a, b2, c, d, e, f, g, q] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (q + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b2) ^ (a & c) ^ (b2 & c))) | 0;
      q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b2; b2 = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b2; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += q;
  }
  const out = new Uint8Array(32), ov = new DataView(out.buffer); h.forEach((x, i) => ov.setUint32(i * 4, x)); return out;
}
export const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
export const hashlib = { sha256: b => ({ hexdigest: () => hex(sha256(b)), digest: () => sha256(b) }) };
export const secrets = { token_hex: n => hex(crypto.getRandomValues(new Uint8Array(n))), choice: x => x[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * x.length)] };
export function b64(b) { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); }
export const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const base64 = { b64encode: b => new TextEncoder().encode(b64(b)), b64decode: s => unb64(typeof s === "string" ? s : new TextDecoder().decode(s)) };
// ---- zlib: Packen (einfache Wiederholungen, feste Huffman-Tabelle) und Entpacken (vollständig)
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = DB.map((_, i) => i < 2 ? 0 : (i >> 1) - 1);
function table(ls) { const c = new Uint16Array(16), o = new Uint16Array(16), s = []; for (const l of ls) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; ls.forEach((l, i) => { if (l) s[o[l]++] = i; }); return { c, s }; }
const FIXL = [...Array(144).fill(8), ...Array(112).fill(9), ...Array(24).fill(7), ...Array(8).fill(8)];
function adler(b) { let a = 1, c = 0; for (let i = 0; i < b.length; i++) { a = (a + b[i]) % 65521; c = (c + a) % 65521; } return ((c << 16) | a) >>> 0; }
export const zlib = {
  decompress(b) {
    let p = 16, out = new Uint8Array(65536), n = 0;
    const bits = k => { let v = 0; for (let i = 0; i < k; i++, p++) v |= ((b[p >> 3] >> (p & 7)) & 1) << i; return v; };
    const put = x => { if (n === out.length) { const o = new Uint8Array(n * 2); o.set(out); out = o; } out[n++] = x; };
    const sym = t => { let code = 0, first = 0, ix = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.c[l]; if (code - c < first) return t.s[ix + code - first]; ix += c; first = (first + c) << 1; code <<= 1; } throw new Error("zlib"); };
    for (let last = 0; !last;) {
      last = bits(1); const ty = bits(2);
      if (ty === 0) { p = (p + 7) & ~7; const l = bits(16); bits(16); for (let i = 0; i < l; i++) put(bits(8)); continue; }
      let L, Q;
      if (ty === 1) { L = table(FIXL); Q = table(Array(30).fill(5)); }
      else {
        const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = Array(19).fill(0), ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        for (let i = 0; i < hc; i++) cl[ord[i]] = bits(3);
        const ct = table(cl), ls = []; while (ls.length < hl + hd) { const s = sym(ct); if (s < 16) ls.push(s); else { const v = s === 16 ? ls[ls.length - 1] : 0, r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); for (let i = 0; i < r; i++) ls.push(v); } }
        L = table(ls.slice(0, hl)); Q = table(ls.slice(hl));
      }
      for (;;) { const s = sym(L); if (s < 256) put(s); else if (s === 256) break; else { const l = LB[s - 257] + bits(LE[s - 257]), ds = sym(Q), d = DB[ds] + bits(DE[ds]); for (let i = 0; i < l; i++) put(out[n - d]); } }
    }
    return out.slice(0, n);
  },
  compress(b) {
    let out = new Uint8Array(b.length * 2 + 64), p = 16; out[0] = 0x78; out[1] = 0x9c;
    const bits = (v, k) => { for (let i = 0; i < k; i++, p++) if ((v >> i) & 1) out[p >> 3] |= 1 << (p & 7); };
    const rev = (v, k) => { for (let i = k - 1; i >= 0; i--, p++) if ((v >> i) & 1) out[p >> 3] |= 1 << (p & 7); };
    const lit = s => s < 144 ? rev(48 + s, 8) : s < 256 ? rev(400 + s - 144, 9) : s < 280 ? rev(s - 256, 7) : rev(192 + s - 280, 8);
    bits(1, 1); bits(1, 2);
    const hd = new Int32Array(32768).fill(-1), pv = new Int32Array(b.length);
    const hs = i => ((b[i] << 10) ^ (b[i + 1] << 5) ^ b[i + 2]) & 32767;
    for (let i = 0; i < b.length;) {
      let bl = 0, bd = 0;
      if (i + 2 < b.length) { let j = hd[hs(i)]; for (let t = 0; j >= 0 && i - j <= 32768 && t < 24; t++, j = pv[j]) { let l = 0; while (l < 258 && i + l < b.length && b[j + l] === b[i + l]) l++; if (l > bl) { bl = l; bd = i - j; if (l === 258) break; } } }
      const st = bl > 2 ? bl : 1;
      if (bl > 2) { let k = 28; while (LB[k] > bl) k--; lit(257 + k); bits(bl - LB[k], LE[k]); let q = 29; while (DB[q] > bd) q--; rev(q, 5); bits(bd - DB[q], DE[q]); } else lit(b[i]);
      for (let e = i + st; i < e; i++) if (i + 2 < b.length) { const h = hs(i); pv[i] = hd[h]; hd[h] = i; }
    }
    lit(256); p = (p + 7) & ~7; const a = adler(b), o = p >> 3; out[o] = a >>> 24; out[o + 1] = a >>> 16; out[o + 2] = a >>> 8; out[o + 3] = a; return out.slice(0, o + 4);
  },
};
export const bound = (o, n) => typeof o[n] === "function" ? o[n].bind(o) : o[n];
