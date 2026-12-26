// Luna in 3D im Browser: gleicher Zeichner, gleiche Physik und gleiche Bewegungen wie luna3d.py am PC
const RAD = Math.PI / 180;
// ------------------------------------------------------------------ Mathe (3×3 zeilenweise)
const mul = (a, b) => [a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(dot(a, a)), scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => scale(a, 1 / (len(a) || 1));
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const quat = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
  2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const rx = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rz = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const euler = (x = 0, y = 0, z = 0) => mul(mul(ry(y), rx(x)), rz(z));
function fromTo(a, b) {
  a = unit(a); b = unit(b); const v = cross(a, b), c = dot(a, b), s2 = dot(v, v);
  if (s2 < 1e-18) return I3;
  const f = (1 - c) / s2, [x, y, z] = v;
  return [1 - f * (y * y + z * z), -z + f * x * y, y + f * x * z, z + f * x * y, 1 - f * (x * x + z * z), -x + f * y * z, -y + f * x * z, x + f * y * z, 1 - f * (x * x + y * y)];
}
function mat4mul(a, b) { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; }

// ------------------------------------------------------------------ Datei lesen
const KIND = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, f4: Float32Array };
export async function loadLuna(url, onProgress) {
  const res = await fetch(url); if (!res.ok) throw new Error("Datei fehlt: " + url);
  let buf; const total = +res.headers.get("content-length");
  if (onProgress && total && res.body) {
    const rd = res.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress(Math.min(1, n / total)); }
    const all = new Uint8Array(n); n = 0; for (const p of parts) { all.set(p, n); n += p.length; } buf = all.buffer;
  } else buf = await res.arrayBuffer();
  const hl = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
  return { h, arr: ([off, n, k]) => new KIND[k](buf, base + off, n), raw: ([off, n]) => new Uint8Array(buf, base + off, n) };
}
// ------------------------------------------------------------------ Shader (wie am PC)
const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 in_pos; layout(location=1) in vec3 in_nrm; layout(location=2) in vec2 in_uv; layout(location=3) in vec4 in_j; layout(location=4) in vec4 in_w;
uniform sampler2D bones; uniform mat4 vp; uniform float outline; uniform vec3 eye; out vec3 v_n; out vec2 v_uv; out vec3 v_wp;
mat4 bone(float i){ int r=int(i); return mat4(texelFetch(bones,ivec2(0,r),0),texelFetch(bones,ivec2(1,r),0),texelFetch(bones,ivec2(2,r),0),texelFetch(bones,ivec2(3,r),0)); }
void main(){ mat4 M=bone(in_j.x)*in_w.x+bone(in_j.y)*in_w.y+bone(in_j.z)*in_w.z+bone(in_j.w)*in_w.w; vec4 wp=M*vec4(in_pos,1.0); vec3 n=normalize(mat3(M)*in_nrm);
 if(outline>0.0){ float d=length(eye-wp.xyz); wp.xyz+=n*outline*clamp(d/1.6,0.6,2.0); } v_n=n; v_uv=in_uv; v_wp=wp.xyz; gl_Position=vp*wp; }`;
const FS = `#version 300 es
precision highp float; in vec3 v_n; in vec2 v_uv; in vec3 v_wp;
uniform sampler2D tex,shadetex,matcap,emistex; uniform int has_tex,has_shade,has_matcap,has_emis,mode; uniform vec4 base_col,uv_tr;
uniform vec3 shade_col,rim_col,matcap_col,emis,ol_col,light_dir,eye; uniform float toony,shift,rim_pow,rim_lift,cutoff,outline; uniform mat3 view3; out vec4 frag;
void main(){ vec2 uv=v_uv*uv_tr.zw+uv_tr.xy; vec4 c=base_col; if(has_tex==1) c*=texture(tex,uv); if(mode==1&&c.a<cutoff) discard; if(mode<2) c.a=1.0;
 vec3 n=normalize(v_n), v=normalize(eye-v_wp); if(!gl_FrontFacing&&outline<=0.0) n=-n; if(outline>0.0){ frag=vec4(ol_col*c.rgb*0.5+ol_col*0.5,1.0); return; }
 float t=smoothstep(-1.0+toony,1.0-toony,dot(n,normalize(light_dir))+shift); vec3 sc=shade_col; if(has_shade==1) sc*=texture(shadetex,uv).rgb;
 vec3 lit=mix(sc,c.rgb,t); lit*=0.92+0.08*max(dot(n,vec3(0,1,0)),0.0); if(has_matcap==1){ vec3 vn=normalize(view3*n); lit+=texture(matcap,vn.xy*0.495+0.5).rgb*matcap_col; }
 float rim=pow(clamp(1.0-dot(n,v)+rim_lift,0.0,1.0),max(rim_pow,0.001)); vec3 em=emis; if(has_emis==1) em*=texture(emistex,uv).rgb; else em=vec3(0.0);
 lit+=rim*rim_col+em; frag=vec4(lit*c.a,c.a); }`;
const AVS = `#version 300 es
precision highp float; layout(location=0) in vec3 in_pos; layout(location=1) in vec3 in_nrm; layout(location=2) in vec3 in_col; layout(location=3) in float in_t;
uniform mat4 vp; uniform mat4 bonesA[12]; uniform int nb; uniform float outline; out vec3 v_n; out vec3 v_c; out vec3 v_wp;
void main(){ mat4 M; if(nb<=1) M=bonesA[0]; else { float f=in_t*float(nb-1); int i=int(floor(f)); int k=min(i+1,nb-1); float w=f-float(i); M=bonesA[i]*(1.0-w)+bonesA[k]*w; }
 vec4 wp=M*vec4(in_pos,1.0); vec3 n=normalize(mat3(M)*in_nrm); if(outline>0.0) wp.xyz+=n*outline; v_n=n; v_c=in_col; v_wp=wp.xyz; gl_Position=vp*wp; }`;
const AFS = `#version 300 es
precision highp float; in vec3 v_n; in vec3 v_c; in vec3 v_wp; uniform vec3 light_dir,eye; uniform float outline; out vec4 frag;
void main(){ if(outline>0.0){ frag=vec4(0.11,0.07,0.2,1.0); return; } vec3 n=normalize(v_n), v=normalize(eye-v_wp); if(!gl_FrontFacing) n=-n; vec3 L=normalize(light_dir);
 vec3 c=mix(v_c*0.62,v_c,smoothstep(-0.25,0.25,dot(n,L))); c+=pow(max(dot(n,normalize(L+v)),0.0),40.0)*0.35; c+=pow(clamp(1.0-dot(n,v),0.0,1.0),3.0)*vec3(0.35,0.25,0.5); frag=vec4(c,1.0); }`;
function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); }
  return { p, u };
}

// ------------------------------------------------------------------ Figur
export class Figur {
  constructor(canvas) {
    this.c = canvas; this.gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!this.gl) throw new Error("Dieses Gerät kann Luna nicht in 3D zeichnen (WebGL 2 fehlt).");
    this.light = [-.35, .55, .75]; this.camShift = 0; this.yaw = -14; this.wing = [0, 0]; this.wag = 0; this.m = null; this.setup();
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.setup(); if (this.last) this.show(this.last); });
  }
  setup() { const gl = this.gl; this.P = program(gl, VS, FS); this.A = program(gl, AVS, AFS); this.boneTex = gl.createTexture(); this.acc = null; if (this.dr) this.initAcc(); }
  async init(base) { this.dr = await loadLuna(base + "drache.luna"); this.initAcc(); }
  initAcc() {
    const gl = this.gl, d = this.dr; this.acc = {}; this.rest = d.h.rest;
    for (const k of ["horns", "tail", "wr", "wl"]) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.arr(d.h[k].v), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); });
      const ib = gl.createBuffer(), ix = d.arr(d.h[k].i); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); this.acc[k] = { vao, n: ix.length };
    }
    gl.bindVertexArray(null);
  }
  /** Datei laden, Bilder entpacken – erst wenn alles fertig ist, wechselt Luna das Outfit. */
  async load(url, onProgress) {
    const f = await loadLuna(url, onProgress);
    f.img = await Promise.all(f.h.tex.map(t => createImageBitmap(new Blob([f.raw(t)], { type: "image/webp" }), { premultiplyAlpha: "none", colorSpaceConversion: "none" })));
    this.show(f); this.last = f;
  }
  free() { const gl = this.gl, m = this.m; if (!m) return; m.tex.forEach(t => gl.deleteTexture(t)); m.buf.forEach(b => gl.deleteBuffer(b)); m.prims.forEach(p => gl.deleteVertexArray(p.vao)); this.m = null; }
  show(f) {
    this.free(); const gl = this.gl, h = f.h, m = { h, buf: [], tex: [] }, an = gl.getExtension("EXT_texture_filter_anisotropic");
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const im of f.img) {
      const t = gl.createTexture(); m.tex.push(t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    const buffer = (t, d, u) => { const b = gl.createBuffer(); m.buf.push(b); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b; };
    m.meshes = h.meshes.map(q => {
      const p = f.arr(q.pos), n = f.arr(q.nrm), dyn = new Float32Array(q.n * 6), uv = f.arr(q.uv), u = new Float32Array(q.n * 2);
      for (let i = 0; i < q.n; i++) { for (let k = 0; k < 3; k++) { dyn[i * 6 + k] = p[i * 3 + k] * q.pst[k] + q.plo[k]; dyn[i * 6 + 3 + k] = n[i * 3 + k] / 127; } u[i * 2] = uv[i * 2] * q.ust[0] + q.ulo[0]; u[i * 2 + 1] = uv[i * 2 + 1] * q.ust[1] + q.ulo[1]; }
      const jo = f.arr(q.jo), mo = Object.fromEntries(Object.entries(q.mo).map(([k, e]) => [k, { ix: f.arr(e.ix), dp: f.arr(e.dp), dn: f.arr(e.dn), st: e.st }]));
      return { base: dyn, cur: dyn.slice(), mo, key: "", bd: buffer(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW), bu: buffer(gl.ARRAY_BUFFER, u, gl.STATIC_DRAW), bj: buffer(gl.ARRAY_BUFFER, jo, gl.STATIC_DRAW),
        jt: jo.BYTES_PER_ELEMENT === 1 ? gl.UNSIGNED_BYTE : gl.UNSIGNED_SHORT, bw: buffer(gl.ARRAY_BUFFER, f.arr(q.we), gl.STATIC_DRAW) };
    });
    m.prims = h.prims.map(q => {
      const vao = gl.createVertexArray(), g = m.meshes[q.m]; gl.bindVertexArray(vao);
      const at = (l, b, n, t, nz, s, o) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nz, s, o); };
      at(0, g.bd, 3, gl.FLOAT, false, 24, 0); at(1, g.bd, 3, gl.FLOAT, false, 24, 12); at(2, g.bu, 2, gl.FLOAT, false, 0, 0); at(3, g.bj, 4, g.jt, false, 0, 0); at(4, g.bw, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      const ix = f.arr(q.i); buffer(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return { ...q, vao, n: ix.length, it: ix.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT };
    });
    gl.bindVertexArray(null);
    // Knochen
    const nd = h.nodes, N = nd.length; m.par = new Array(N).fill(-1); nd.forEach((n, i) => n[0].forEach(c => { m.par[c] = i; }));
    m.rt = nd.map(n => n[1]); m.rr = nd.map(n => quat(n[2])); m.order = []; const seen = new Set(), go = i => { if (seen.has(i)) return; seen.add(i); m.order.push(i); nd[i][0].forEach(go); }; h.roots.forEach(go); nd.forEach((_, i) => go(i));
    m.lr = m.rr.slice(); m.lt = m.rt.slice(); m.R = new Array(N); m.X = new Array(N); this.m = m; this.world(); m.rw = m.R.slice(); m.ibm = f.arr(h.ibm); m.bones = new Float32Array(h.joints.length * 16);
    m.springs = h.springs.map(s => ({ cols: s.cols, ch: s.j.slice(0, -1).map((a, i) => {
      const hd = a[0], tl = s.j[i + 1][0], L = len(minus(m.X[tl], m.X[hd])); if (L < 1e-6) return null;
      return { h: hd, t: tl, L, r0: m.rr[hd], ax: app(m.rr[hd], unit(m.rt[tl])), cur: m.X[tl], prev: m.X[tl], stiff: a[1], g: scale(a[3], a[2]), drag: a[4], hit: a[5] };
    }).filter(Boolean) }));
    gl.bindTexture(gl.TEXTURE_2D, this.boneTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4, h.joints.length, 0, gl.RGBA, gl.FLOAT, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    this.headY = m.X[h.hb.head][1]; this.pose({}, {}, 0, 0);
  }
  world() { const m = this.m; for (const i of m.order) { const p = m.par[i]; if (p >= 0) { m.R[i] = mul(m.R[p], m.lr[i]); m.X[i] = plus(app(m.R[p], m.lt[i]), m.X[p]); } else { m.R[i] = m.lr[i]; m.X[i] = m.lt[i]; } } }
  pose(rots, ex, dt, t) {
    const m = this.m; if (!m) return; const hb = m.h.hb; for (let i = 0; i < m.lr.length; i++) { m.lr[i] = m.rr[i]; m.lt[i] = m.rt[i]; }
    if (rots._dy) m.lt[hb.hips] = plus(m.lt[hb.hips], [0, rots._dy, 0]);
    for (const k in rots) { const i = hb[k]; if (i !== undefined) m.lr[i] = mul(m.rr[i], mul(tr(m.rw[i]), mul(rots[k], m.rw[i]))); }
    this.world(); if (dt > 0) { const n = Math.min(3, Math.ceil(dt / .04)); for (let i = 0; i < n; i++) this.springs(Math.min(dt / n, .04)); this.world(); }
    this.face(ex); this.tail(t);
  }
  springs(dt) {
    const m = this.m, cw = m.h.cols.map(([n, o, t, r]) => [plus(app(m.R[n], o), m.X[n]), t ? plus(app(m.R[n], t), m.X[n]) : null, r]);
    for (const s of m.springs) for (const j of s.ch) {
      const p = m.par[j.h], pr = m.R[p], head = plus(app(pr, m.lt[j.h]), m.X[p]), rd = app(pr, j.ax), k = 1 - j.drag, c0 = j.cur;
      let nx = [c0[0] + (c0[0] - j.prev[0]) * k + (rd[0] * j.stiff + j.g[0]) * dt, c0[1] + (c0[1] - j.prev[1]) * k + (rd[1] * j.stiff + j.g[1]) * dt, c0[2] + (c0[2] - j.prev[2]) * k + (rd[2] * j.stiff + j.g[2]) * dt];
      const fix = () => { const d = minus(nx, head); nx = plus(head, scale(d, j.L / (len(d) || 1))); }; fix();
      for (const ci of s.cols) {
        let [c, t, r] = cw[ci]; if (t) { const sg = minus(t, c), ss = dot(sg, sg); c = plus(c, scale(sg, ss > 0 ? Math.min(1, Math.max(0, dot(minus(nx, c), sg) / ss)) : 0)); }
        const v = minus(nx, c), d = len(v), rr = r + j.hit; if (d > 1e-6 && d < rr) { nx = plus(c, scale(v, rr / d)); fix(); }
      }
      j.prev = c0; j.cur = nx; const wr = mul(fromTo(rd, minus(nx, head)), mul(pr, j.r0));
      m.lr[j.h] = mul(tr(pr), wr); m.R[j.h] = wr; m.X[j.h] = head; m.R[j.t] = mul(wr, m.lr[j.t]); m.X[j.t] = plus(app(wr, m.lt[j.t]), head);
    }
  }
  face(ex) {
    const gl = this.gl;
    for (const g of this.m.meshes) {
      const on = Object.keys(g.mo).filter(k => (ex[k] ?? 0) > .005), key = on.map(k => k + ex[k].toFixed(2)).join(); if (key === g.key) continue; g.key = key; g.cur.set(g.base);
      for (const k of on) { const e = g.mo[k], w = Math.min(1, ex[k]), a = e.st * w, b = w / 16000; for (let i = 0; i < e.ix.length; i++) { const o = e.ix[i] * 6; for (let c = 0; c < 3; c++) { g.cur[o + c] += e.dp[i * 3 + c] * a; g.cur[o + 3 + c] += e.dn[i * 3 + c] * b; } } }
      gl.bindBuffer(gl.ARRAY_BUFFER, g.bd); gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.cur);
    }
  }
  tail(t) {
    const m = this.m; if (!this.rest) return; const hr = m.R[m.h.hb.hips], r = this.rest, w = this.wag, out = new Float32Array(192); let acc = I3, pos = plus(m.X[m.h.hb.hips], app(hr, r[0]));
    for (let i = 0; i < 9; i++) {
      const f = i / 8; acc = mul(acc, mul(ry(w * Math.sin(t * (2.2 + 4 * Math.min(1, Math.abs(w) / 20)) - f * 2.4) * (.35 + f)), rx(-(this.lift ?? 6) * f)));
      const R = mul(hr, acc); put4(out, i, R, minus(pos, app(R, r[i]))); pos = plus(pos, app(R, minus(r[i + 1], r[i])));
    }
    for (let i = 9; i < 12; i++) out.copyWithin(i * 16, 128, 144); this.tailM = out;
  }
  // ---------------------------------------------------------------- Zeichnen
  camera() {
    const w = this.c.width, h = this.c.height, asp = w / h, top = this.headY + .42, bot = -.05, fov = 22, tan = Math.tan(fov / 2 * RAD);
    const area = this.area ?? [0, 1], span = area[1] - area[0], need = Math.max((top - bot) / span, 1.06 / asp);   // area: Bildbereich (von oben) für Luna
    const dist = need / 2 / tan * 1.03, mid = (area[0] + area[1]) / 2, cy = (top + bot) / 2 + (mid - .5) * need, y = this.yaw * RAD;
    const target = [this.camShift, cy, 0], eye = plus(target, [Math.sin(y) * dist, .03, Math.cos(y) * dist]), f = unit(minus(target, eye)), s = unit(cross(f, [0, 1, 0])), u = cross(s, f), k = 1 / tan, n = .1, F = 40;
    const view = new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]);
    const proj = new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]);
    this.eye = eye; this.v3 = new Float32Array([s[0], u[0], -f[0], s[1], u[1], -f[1], s[2], u[2], -f[2]]); this.vp = mat4mul(proj, view);
  }
  project(p) { const v = this.vp, w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; return [(v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w * .5 + .5, .5 - (v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13]) / w * .5]; }
  bone(name, off = [0, 0, 0]) { const i = this.m.h.hb[name]; return plus(app(this.m.R[i], off), this.m.X[i]); }
  draw() {
    const m = this.m, gl = this.gl; if (!m || this.lost) return; this.camera(); const { p, u } = this.P, B = m.bones, J = m.h.joints, ib = m.ibm;
    for (let k = 0; k < J.length; k++) { const R = m.R[J[k]], X = m.X[J[k]], o = k * 16; for (let c = 0; c < 4; c++) { const a = ib[o + c * 4], b = ib[o + c * 4 + 1], d = ib[o + c * 4 + 2], e = ib[o + c * 4 + 3]; for (let r = 0; r < 3; r++) B[o + c * 4 + r] = R[r * 3] * a + R[r * 3 + 1] * b + R[r * 3 + 2] * d + X[r] * e; B[o + c * 4 + 3] = e; } }
    gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.boneTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, J.length, gl.RGBA, gl.FLOAT, B);
    ["bones", "tex", "shadetex", "matcap", "emistex"].forEach((n, i) => gl.uniform1i(u[n], i)); gl.uniformMatrix4fv(u.vp, false, this.vp); gl.uniform3fv(u.eye, this.eye); gl.uniform3fv(u.light_dir, this.light); gl.uniformMatrix3fv(u.view3, false, this.v3);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const one = (q, ol) => {
      gl.uniform1f(u.outline, ol); gl.uniform1i(u.mode, q.alpha); gl.uniform1f(u.cutoff, q.cut); gl.uniform4fv(u.base_col, q.base); gl.uniform4fv(u.uv_tr, q.tr);
      [["has_tex", q.tex], ["has_shade", q.shadetex], ["has_matcap", q.matcap], ["has_emis", q.emistex]].forEach(([n, t], i) => { gl.uniform1i(u[n], t >= 0 ? 1 : 0); if (t >= 0) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, m.tex[t]); } });
      gl.uniform3fv(u.shade_col, q.shade); gl.uniform1f(u.toony, q.toony); gl.uniform1f(u.shift, q.shift); gl.uniform3fv(u.rim_col, q.rim); gl.uniform1f(u.rim_pow, q.rimpow); gl.uniform1f(u.rim_lift, q.rimlift);
      gl.uniform3fv(u.matcap_col, q.mccol); gl.uniform3fv(u.emis, q.emis); gl.uniform3fv(u.ol_col, q.olcol); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, q.it, 0);
    };
    gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); for (const q of m.prims) if (q.ol > 0) one(q, q.ol); gl.frontFace(gl.CCW);
    for (const q of m.prims) { if (q.alpha === 2) continue; q.dbl ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE); one(q, 0); }
    if (this.acc) this.drawAcc();
    gl.useProgram(p); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); for (const q of m.prims) if (q.alpha === 2) { gl.depthMask(!!q.zw); one(q, 0); } gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  drawAcc() {
    const gl = this.gl, m = this.m, { p, u } = this.A, hb = m.h.hb; gl.useProgram(p); gl.uniformMatrix4fv(u.vp, false, this.vp); gl.uniform3fv(u.eye, this.eye); gl.uniform3fv(u.light_dir, this.light);
    const go = (a, nb, M) => { gl.uniform1i(u.nb, nb); gl.uniformMatrix4fv(u.bonesA, false, M); gl.bindVertexArray(a.vao); gl.drawElements(gl.TRIANGLES, a.n, gl.UNSIGNED_SHORT, 0); };
    const H = new Float32Array(192); for (let i = 0; i < 12; i++) put4(H, i, m.R[hb.head], m.X[hb.head]); gl.enable(gl.CULL_FACE);
    for (const o of [.0012, 0]) { gl.frontFace(o ? gl.CW : gl.CCW); gl.uniform1f(u.outline, o); go(this.acc.horns, 1, H); go(this.acc.tail, 9, this.tailM); }
    gl.disable(gl.CULL_FACE); const wb = hb.upperChest ?? hb.chest, rn = mul(m.R[wb], tr(m.rw[wb]));
    for (const [s, a] of [[1, this.acc.wr], [-1, this.acc.wl]]) { const W = new Float32Array(192), x = plus(m.X[wb], app(rn, [.045 * s, .03, -.085])); for (let i = 0; i < 12; i++) { const g = this.wing[Math.min(i, 1)]; put4(W, i, mul(rn, mul(ry(s * g), rz(s * g * .45))), x); } go(a, 2, W); }
  }
}
function put4(o, i, R, x) { i *= 16; o[i] = R[0]; o[i + 1] = R[3]; o[i + 2] = R[6]; o[i + 4] = R[1]; o[i + 5] = R[4]; o[i + 6] = R[7]; o[i + 8] = R[2]; o[i + 9] = R[5]; o[i + 10] = R[8]; o[i + 12] = x[0]; o[i + 13] = x[1]; o[i + 14] = x[2]; o[i + 15] = 1; }

// ------------------------------------------------------------------ Bewegungen und Gesicht
export class Bewegung {
  constructor(fig) { this.f = fig; this.t = 0; this.look = [0, 0]; this.mouth = 0; this.ex = {}; this.bl = 2.5; this.bu = 0; this.w = {}; }
  soft(k, v, dt, sp) { const o = this.w[k] ?? 0; return this.w[k] = o + (v - o) * Math.min(1, dt * sp); }
  /** s: {mood, talking, sleeping, eating, wave, hop, pet, look:[x,y]} */
  step(dt, s) {
    const t = this.t += dt, S = Math.sin, br = S(t * 2.1), R = {}, arm = 72, happy = s.mood === "happy", E = {};
    R.leftUpperArm = euler(-4, 0, -arm); R.rightUpperArm = euler(-4, 0, arm); R.leftLowerArm = euler(0, -12); R.rightLowerArm = euler(0, 12); R.leftHand = euler(0, 0, -6); R.rightHand = euler(0, 0, 6);
    for (const [sd, sg] of [["left", -1], ["right", 1]]) { for (const [f, b] of [["Index", 10], ["Middle", 14], ["Ring", 17], ["Little", 20]]) for (const [g, m] of [["Proximal", 1], ["Intermediate", 1.3], ["Distal", 1.1]]) R[sd + f + g] = rz(sg * b * m); R[sd + "ThumbProximal"] = ry(sg * 8); }
    R.spine = euler(br * .8, 0, S(t * .6) * .8); R.chest = rx(br * 1.2); R.hips = rz(S(t * .5)); R.leftUpperLeg = rz(2); R.rightUpperLeg = rz(-2);
    const eat = this.soft("eat", s.eating ? 1 : 0, dt, 5), wv = this.soft("wave", s.wave ? 1 : 0, dt, 7), hop = this.soft("hop", s.hop ? 1 : 0, dt, 12), pet = this.soft("pet", s.pet ? 1 : 0, dt, 5);
    if (eat > .01) { const b = .5 + .5 * S(t * 5); R.rightUpperArm = euler(-40 * eat * b, -58 * eat * b, arm + 4 * eat - 16 * eat * b); R.rightLowerArm = euler(0, 12 + (58 + 70 * b) * eat, (-10 + 22 * b) * eat); R.leftUpperArm = euler(-6 * eat, -30 * eat, -arm - 4 * eat); R.leftLowerArm = euler(0, -12 - 58 * eat, 10 * eat); }
    if (wv > .01) { R.rightUpperArm = euler(-12 * wv, 0, arm - 125 * wv); R.rightLowerArm = euler(0, 70 * wv, S(t * 9) * 22 * wv); }
    if (hop > .01) { const c = hop * (.5 + .5 * S(t * 11)); R.leftUpperLeg = euler(-38 * c, 0, 3); R.rightUpperLeg = euler(-38 * c, 0, -3); R.leftLowerLeg = rx(76 * c); R.rightLowerLeg = rx(76 * c); R.leftFoot = rx(-38 * c); R.rightFoot = rx(-38 * c); R._dy = -.085 * c + .05 * hop * (1 - c); }
    const lk = s.look ?? [0, 0]; for (const i of [0, 1]) this.look[i] += (lk[i] - this.look[i]) * Math.min(1, dt * 6); const [yw, pt] = this.look;
    if (s.sleeping) { R.neck = euler(10, 0, 6); R.head = euler(12, 0, 10); } else { R.neck = euler(pt * .4 + 5 * pet, yw * .4); R.head = euler(pt * .6 + 6 * pet, yw * .6, S(t * .7) * 1.5 + 9 * pet * S(t * 2.4)); }
    R.leftEye = R.rightEye = euler(Math.max(-8, Math.min(8, pt * .5)), Math.max(-12, Math.min(12, yw * .5)));
    if (t > this.bl) { this.bu = t + .14; this.bl = t + 2 + Math.random() * 4; }
    if (s.sleeping) { E.blink = 1; E.relaxed = .6; } else if (happy) E.happy = 1; else { if (t < this.bu) E.blink = 1; Object.assign(E, { sad: { sad: .6 }, angry: { angry: .55 }, surprised: { surprised: .6 }, relaxed: { relaxed: .45 }, tired: { sad: .55, relaxed: .5 } }[s.mood] ?? { relaxed: .25 }); }
    const tm = s.eating ? .5 + .5 * S(t * 14) : s.talking ? .3 + .5 * Math.abs(S(t * 11)) * (.6 + .4 * S(t * 3.1)) : 0; this.mouth += (tm - this.mouth) * Math.min(1, dt * 18);
    if (this.mouth > .02) { E.aa = this.mouth * .55 * (.7 + .3 * S(t * 5)); E.oh = this.mouth * .25 * (1 + S(t * 3.3)); }
    const out = {}; for (const k of new Set([...Object.keys(this.ex), ...Object.keys(E)])) { const c = this.ex[k] ?? 0; this.ex[k] = c + ((E[k] ?? 0) - c) * Math.min(1, dt * (["blink", "aa", "oh"].includes(k) ? 30 : 6)); if (this.ex[k] > .005) out[k] = this.ex[k]; }
    this.f.wag = s.sleeping ? 4 : happy ? 26 : 12; this.f.lift = 6 + (happy ? 10 : 0);
    const [a, b, ph] = s.sleeping ? [2, .8, 0] : happy ? [13, 3.2, .7] : [5, 1.5, .6]; this.f.wing = [a * S(t * b), a * S(t * b - ph) * 1.35];
    this.f.pose(R, out, dt, t); this.f.draw();
  }
}
