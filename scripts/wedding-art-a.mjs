#!/usr/bin/env node
/**
 * The carved art of the wedding page "Inside the palace" (components/wedding-a): public/wedding-a/*.webp.
 *
 * Everything is modelled here as a height field (stone, brass, flowers, cloth: shapes with a real thickness) and lit by a
 * small path tracer on the GPU of a headless Chrome: a soft key light, the light of the sky, shadows, reflections in the
 * gold and light bouncing between the pieces. Nothing is downloaded and no picture is used, so there is nothing to license.
 *
 *   node scripts/wedding-art-a.mjs [--only=hero-*,icon-haldi] [--out=public/wedding-a] [--draft] [--png]
 */
import puppeteer from "puppeteer";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/* ================================================================== *
 * The studio: runs inside the page
 * ================================================================== */
function studio() {
  const lin1 = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const hexes = {};
  const hex = (s) => (Array.isArray(s) ? s : (hexes[s] ??= [1, 3, 5].map((i) => lin1(parseInt(s.slice(i, i + 2), 16) / 255))));
  const mix = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => { a = hex(a); b = hex(b); t = Math.max(0, Math.min(1, t)); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
  // value noise
  const P = new Uint8Array(512);
  for (let i = 0; i < 256; i++) P[i] = P[i + 256] = Math.floor(rnd(i, 9) * 256);
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const g = (a, b) => P[P[a & 255] + (b & 255)] / 255;
    return mix(mix(g(xi, yi), g(xi + 1, yi), u), mix(g(xi, yi + 1), g(xi + 1, yi + 1), u), v);
  };
  const fbm = (x, y, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return s; };

  /* ---- paths: absolute M L H V C Q Z, flattened after the transform ---- */
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const inv = (m) => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
  function flat(path, m = [1, 0, 0, 1, 0, 0]) {
    const tok = path.match(/[MLHVCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi), out = [];
    let i = 0, c = "M", x = 0, y = 0, cur = null;
    const n = () => parseFloat(tok[i++]);
    const put = (a, b) => { x = a; y = b; cur.push([m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]]); };
    while (i < tok.length) {
      if (/[A-Z]/i.test(tok[i][0]) && tok[i].length === 1) c = tok[i++];
      if (c === "M") { cur = []; out.push(cur); put(n(), n()); c = "L"; }
      else if (c === "L") put(n(), n());
      else if (c === "H") put(n(), y);
      else if (c === "V") put(x, n());
      else if (c === "Q") { const x0 = x, y0 = y, a = n(), b = n(), d = n(), e = n(); for (let k = 1; k <= 18; k++) { const t = k / 18, s = 1 - t; put(s * s * x0 + 2 * s * t * a + t * t * d, s * s * y0 + 2 * s * t * b + t * t * e); } }
      else if (c === "C") { const x0 = x, y0 = y, a = n(), b = n(), d = n(), e = n(), f = n(), g = n(); for (let k = 1; k <= 24; k++) { const t = k / 24, s = 1 - t; put(s * s * s * x0 + 3 * s * s * t * a + 3 * s * t * t * d + t * t * t * f, s * s * s * y0 + 3 * s * s * t * b + 3 * s * t * t * e + t * t * t * g); } }
      else if (c === "Z") { cur.closed = true; const f = cur[0]; if (tok[i] && !/[A-Z]/i.test(tok[i])) throw new Error("path after Z"); x = f[0]; y = f[1]; }
    }
    return out;
  }
  /** Points every `gap` along a path, with the direction there. */
  function along(path, gap, off = 0) {
    const out = [];
    for (const p of flat(path)) {
      const q = p.closed ? [...p, p[0]] : p;
      let need = off;
      for (let i = 1; i < q.length; i++) {
        const [ax, ay] = q[i - 1], dx = q[i][0] - ax, dy = q[i][1] - ay, l = Math.hypot(dx, dy);
        let at = need;
        while (at <= l && l > 0) { out.push({ x: ax + (dx * at) / l, y: ay + (dy * at) / l, a: Math.atan2(dy, dx) }); at += gap; }
        need = at - l;
      }
    }
    return out;
  }
  const circle = (x, y, r, ry = r) => { const k = 0.5523; return `M${x - r} ${y}C${x - r} ${y - ry * k} ${x - r * k} ${y - ry} ${x} ${y - ry}C${x + r * k} ${y - ry} ${x + r} ${y - ry * k} ${x + r} ${y}C${x + r} ${y + ry * k} ${x + r * k} ${y + ry} ${x} ${y + ry}C${x - r * k} ${y + ry} ${x - r} ${y + ry * k} ${x - r} ${y}Z`; };
  const rect = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

  /* ---- exact distance to the edge (Felzenszwalb), sub-pixel from the antialiased mask ---- */
  let f = new Float64Array(0), d = new Float64Array(0), v = new Int32Array(0), z = new Float64Array(0);
  function edt1(g, o, step, n) {
    for (let q = 0; q < n; q++) f[q] = g[o + q * step];
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s;
      do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
    for (let q = 0; q < n; q++) g[o + q * step] = d[q];
  }
  function edt(mask, w, h) {
    const n = Math.max(w, h) + 2;
    if (f.length < n) { f = new Float64Array(n); d = new Float64Array(n); v = new Int32Array(n); z = new Float64Array(n + 1); }
    const g = new Float64Array(w * h);
    for (let i = 0; i < g.length; i++) { const a = mask[i * 4 + 3] / 255; g[i] = a >= 1 ? 1e20 : a <= 0 ? 0 : Math.pow(Math.max(0, a - 0.5), 2); }
    for (let x = 0; x < w; x++) edt1(g, x, w, h);
    for (let y = 0; y < h; y++) edt1(g, y * w, 1, w);
    for (let i = 0; i < g.length; i++) g[i] = Math.sqrt(g[i]);
    return g;
  }
  const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });

  const PROF = {
    round: (t) => Math.sqrt(1 - (1 - t) * (1 - t)),
    bevel: (t) => t * t * (3 - 2 * t),
    slope: (t) => t,
    flat: () => 1,
    petal: (t) => Math.sqrt(1 - (1 - Math.min(1, t * 2.2)) ** 2) * (1 - 0.35 * t * t),
    soft: (t) => Math.sin((t * Math.PI) / 2),
  };
  /* metal, rough, sss */
  const MAT = {
    marble: [0, 0.34, 0.75], stone: [0, 0.75, 0.25], gold: [1, 0.27, 0], brass: [1, 0.36, 0], petal: [0, 0.6, 0.7], leaf: [0, 0.45, 0.35],
    cloth: [0, 0.85, 0.35], silk: [0.12, 0.42, 0.25], clay: [0, 0.7, 0.3], skin: [0, 0.48, 0.8], glass: [0, 0.05, 0.9], pearl: [0, 0.16, 0.7], wood: [0, 0.5, 0.2],
  };
  const GOLD = "#E3B25A", BRASS = "#D09A48";

  class Board {
    /** w x h design units, k = output pixels per unit, s = supersampling. */
    constructor(w, h, k = 1, s = 2) {
      this.k = k * s; this.s = s; this.W = Math.round(w * k) * s; this.H = Math.round(h * k) * s; this.w = w; this.h = h;
      const n = this.W * this.H;
      this.z = new Float32Array(n); this.col = new Float32Array(n * 4); this.mat = new Float32Array(n * 4);
      this.m = [this.k, 0, 0, this.k, 0, 0]; this.z0 = 0;
    }
    at(x, y, o, fn) {
      if (typeof o === "function") { fn = o; o = {}; }
      const m = this.m, z0 = this.z0, a = ((o.rot ?? 0) * Math.PI) / 180, s = o.s ?? 1, sx = s * (o.sx ?? 1), sy = s * (o.sy ?? 1);
      this.z0 += (o.z ?? 0) * this.kk();
      this.m = mul(m, [Math.cos(a) * sx, Math.sin(a) * sx, -Math.sin(a) * sy, Math.cos(a) * sy, x, y]);
      fn(); this.m = m; this.z0 = z0;
    }
    kk() { return Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])); }
    /** The height already there, in local units over z0. */
    peek(x, y) {
      const m = this.m, X = Math.round(m[0] * x + m[2] * y + m[4]), Y = Math.round(m[1] * x + m[3] * y + m[5]);
      return X < 0 || Y < 0 || X >= this.W || Y >= this.H ? 0 : (this.z[Y * this.W + X] - this.z0) / this.kk();
    }
    set(i, zz, o, c, extra) {
      const M = typeof o.m === "string" ? MAT[o.m] : o.m ?? MAT.stone, j = i * 4;
      this.z[i] = zz;
      this.col[j] = c[0]; this.col[j + 1] = c[1]; this.col[j + 2] = c[2]; this.col[j + 3] = o.sss ?? M[2];
      this.mat[j] = o.metal ?? M[0]; this.mat[j + 1] = o.rough ?? M[1]; this.mat[j + 2] = extra ?? o.emit ?? 0; this.mat[j + 3] = 1;
    }
    /** A shape with thickness. o: h height, r edge radius, p profile, c colour | (u,v,t)=>rgb, m material, z base | on, w stroke
        width, add (u,v,t)=>more height, mode max | over | add | cut | paint */
    piece(path, o) {
      const m = this.m, k = this.kk(), polys = flat(path, m), lw = o.w ? o.w * k : 0;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of polys) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const pad = 2 + lw / 2;
      x0 = Math.floor(x0 - pad); y0 = Math.floor(y0 - pad); x1 = Math.ceil(x1 + pad); y1 = Math.ceil(y1 + pad);
      // Shapes may hang over the board's edge: cut, but keep a margin so the edge gets no false bevel.
      x0 = Math.max(x0, -40); y0 = Math.max(y0, -40); x1 = Math.min(x1, this.W + 40); y1 = Math.min(y1, this.H + 40);
      const bw = x1 - x0, bh = y1 - y0;
      if (bw <= 0 || bh <= 0) return;
      if (cv.width < bw || cv.height < bh) { cv.width = Math.max(cv.width, bw); cv.height = Math.max(cv.height, bh); }
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, bw, bh); cx.beginPath();
      for (const p of polys) { p.forEach(([x, y], i) => (i ? cx.lineTo(x - x0, y - y0) : cx.moveTo(x - x0, y - y0))); if (p.closed) cx.closePath(); }
      if (o.w) { cx.lineWidth = lw; cx.lineCap = o.cap ?? "round"; cx.lineJoin = "round"; cx.stroke(); } else cx.fill(o.rule ?? "evenodd");
      const mask = cx.getImageData(0, 0, bw, bh).data, D = edt(mask, bw, bh);
      let max = 0; for (let i = 0; i < D.length; i++) if (D[i] < 1e9 && D[i] > max) max = D[i];
      const r = Math.min(o.r ? o.r * k : max, Math.max(max, 0.01)), h = (o.h ?? 0) * k, prof = typeof o.p === "function" ? o.p : PROF[o.p ?? "round"], im = inv(m);
      const mode = o.mode ?? "max", cf = typeof o.c === "function" ? o.c : null, c0 = cf ? null : hex(o.c ?? "#ffffff");
      let base = this.z0 + (o.z ?? 0) * k;
      if (o.on) { const c = o.on === true ? [(x0 + x1) / 2, (y0 + y1) / 2] : [m[0] * o.on[0] + m[2] * o.on[1] + m[4], m[1] * o.on[0] + m[3] * o.on[1] + m[5]]; base += this.z[clamp(Math.round(c[1]), 0, this.H - 1) * this.W + clamp(Math.round(c[0]), 0, this.W - 1)] - this.z0; }
      for (let y = Math.max(0, y0); y < Math.min(this.H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(this.W, x1); x++) {
        const q = (y - y0) * bw + (x - x0);
        if (mask[q * 4 + 3] < 128) continue;
        const i = y * this.W + x, t = Math.min(1, D[q] / r), u = im[0] * x + im[2] * y + im[4], vv = im[1] * x + im[3] * y + im[5];
        const hh = h * prof(t) + (o.add ? o.add(u, vv, t, D[q] / k) * k : 0);
        if (mode === "cut") { if (this.mat[i * 4 + 3]) { this.z[i] -= hh; if (o.c) this.set(i, this.z[i], o, cf ? cf(u, vv, t) : c0); } continue; }
        if (mode === "paint") { if (this.mat[i * 4 + 3]) this.set(i, this.z[i] + hh, o, cf ? cf(u, vv, t) : c0); continue; }
        if (mode === "clear") { this.z[i] = 0; this.mat[i * 4 + 3] = 0; continue; }
        const nz = mode === "add" ? this.z[i] + hh : base + hh;
        if (mode === "max" && this.mat[i * 4 + 3] && nz < this.z[i]) continue;
        this.set(i, nz, o, cf ? cf(u, vv, t) : c0, o.glow ? o.glow(u, vv, t) : undefined);
      }
    }
    /** A turned form (dome, column, lamp): R(v) is its radius at height v, for v0 < v < v1. o.flat squashes the depth. */
    lathe(v0, v1, R, o) {
      const m = this.m, k = this.kk(), im = inv(m);
      let rm = 0; for (let i = 0; i <= 60; i++) rm = Math.max(rm, R(mix(v0, v1, i / 60)));
      const c = [[-rm, v0], [rm, v0], [-rm, v1], [rm, v1]].map(([a, b]) => [m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]]);
      const x0 = Math.max(0, Math.floor(Math.min(...c.map((p) => p[0])))), x1 = Math.min(this.W, Math.ceil(Math.max(...c.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...c.map((p) => p[1])))), y1 = Math.min(this.H, Math.ceil(Math.max(...c.map((p) => p[1]))));
      const base = this.z0 + (o.z ?? 0) * k, depth = o.flat ?? 1, cf = typeof o.c === "function" ? o.c : null, c0 = cf ? null : hex(o.c);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const u = im[0] * x + im[2] * y + im[4], w = im[1] * x + im[3] * y + im[5];
        if (w < v0 || w > v1) continue;
        const r = R(w); if (r <= 0 || Math.abs(u) >= r) continue;
        const th = Math.asin(u / r), cs = Math.cos(th), i = y * this.W + x;
        let hh = r * cs * depth; if (o.add) hh += o.add(th, w, cs, r);
        const nz = base + hh * k;
        if (this.mat[i * 4 + 3] && nz < this.z[i] && o.mode !== "over") continue;
        this.set(i, nz, o, cf ? cf(th, w, cs) : c0, o.glow ? o.glow(th, w) : undefined);
      }
    }
    ball(x, y, r, o) { this.at(x, y, () => this.lathe(-r, r, (q) => Math.sqrt(Math.max(0, r * r - q * q)), { ...o, z: (o.on ? this.peek(0, 0) - r * 0.35 : 0) + (o.z ?? 0) })); }
    beads(path, r, gap, o) { for (const p of along(path, gap)) this.ball(p.x, p.y, r, typeof o === "function" ? o(p) : o); }
    /** Rounds off what is already there (joins a hand's fingers, softens cloth). */
    smooth(x, y, w, h, rad, times = 2) {
      const k = this.kk(), m = this.m, X0 = clamp(Math.round(m[0] * x + m[4]), 0, this.W), Y0 = clamp(Math.round(m[3] * y + m[5]), 0, this.H), X1 = clamp(Math.round(m[0] * (x + w) + m[4]), 0, this.W), Y1 = clamp(Math.round(m[3] * (y + h) + m[5]), 0, this.H), R = Math.max(1, Math.round(rad * k));
      const line = (o, st, n) => {
        const a = new Float32Array(n), c = new Uint8Array(n);
        for (let i = 0; i < n; i++) { a[i] = this.z[o + i * st]; c[i] = this.mat[(o + i * st) * 4 + 3] ? 1 : 0; }
        let s = 0, q = 0;
        for (let i = -R; i < n; i++) { const hi = i + R, lo = i - R - 1; if (hi < n && c[hi]) { s += a[hi]; q++; } if (lo >= 0 && c[lo]) { s -= a[lo]; q--; } if (i >= 0 && c[i] && q) this.z[o + i * st] = s / q; }
      };
      for (let t = 0; t < times; t++) { for (let j = Y0; j < Y1; j++) line(j * this.W + X0, 1, X1 - X0); for (let i = X0; i < X1; i++) line(Y0 * this.W + i, this.W, Y1 - Y0); }
    }
    /** Fine grain on every stone surface, so nothing looks like plastic. */
    grain(amt = 0.25, f = 1.6) {
      for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { const i = y * this.W + x, r = this.mat[i * 4 + 1]; if (this.mat[i * 4 + 3] && r > 0.3 && !this.mat[i * 4]) this.z[i] += (fbm((x / this.s) * f * 0.5, (y / this.s) * f * 0.5, 3) - 0.45) * amt * this.s * (r > 0.6 ? 2 : 0.7); }
    }
  }

  /* ---- the light: a path tracer over the height field ---- */
  const VS = `#version 300 es
  void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  uniform sampler2D uH,uA,uM,uP; uniform vec2 uS; uniform float uMax; uniform int uF; uniform vec3 uL,uKey,uTop,uBot,uFront,uShC; uniform float uSoft,uGlow,uSh,uRim;
  out vec4 o;
  uint s; uint pcg(){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
  float R(){ return float(pcg())/4294967296.; }
  float H(vec2 p){ return textureLod(uH,p/uS,0.).r; }
  vec3 N(vec2 p,float l){ float e=exp2(l); vec2 a=vec2(e,0.); return normalize(vec3(textureLod(uH,(p-a)/uS,l).r-textureLod(uH,(p+a)/uS,l).r,textureLod(uH,(p-a.yx)/uS,l).r-textureLod(uH,(p+a.yx)/uS,l).r,2.*e)); }
  bool hit(vec3 p,vec3 d,out vec2 q){ float t=1.+R()*1.2; for(int i=0;i<34;i++){ vec3 x=p+d*t; q=x.xy; if(x.z>uMax||x.x<0.||x.y<0.||x.x>uS.x||x.y>uS.y) return false; if(H(x.xy)>x.z+.35) return true; t*=1.15+R()*.1; t+=.35; } return false; }
  vec3 env(vec3 d){ vec3 c=mix(uTop,uBot,smoothstep(-.8,.8,d.y)); c=mix(c,uFront,smoothstep(.35,1.,d.z)); float k=max(0.,dot(d,uL)); c+=uKey*(.35*pow(k,6.)+2.2*smoothstep(.93,.985,k)); c+=uKey*uRim*smoothstep(.55,.9,d.x)*smoothstep(.75,.2,abs(d.y)); return c; }
  vec3 envM(vec3 d){ vec3 c=mix(uTop,uBot,smoothstep(-.5,.6,d.y))*.55; float k=max(0.,dot(d,uL)); c+=uKey*(1.5*smoothstep(.72,.95,k)+3.*smoothstep(.95,.99,k)); c+=uKey*.9*smoothstep(.5,.72,d.x)*smoothstep(.5,.1,abs(d.y+.1)); c+=(uTop+uKey*.3)*1.1*smoothstep(.5,.85,-d.y); c+=uKey*vec3(.6,.47,.32)*smoothstep(.25,.8,d.y); return c+uFront*.55*smoothstep(.6,1.,d.z); }
  vec3 back(vec2 q){ vec4 a=texelFetch(uA,ivec2(q),0),m=texelFetch(uM,ivec2(q),0); if(m.w<.5) return (uFront+uTop)*.18; return a.rgb*(uFront*.42+uKey*.16)+a.rgb*m.z*uGlow; }
  mat3 B(vec3 n){ vec3 u=normalize(cross(abs(n.z)<.99?vec3(0,0,1):vec3(1,0,0),n)); return mat3(u,cross(n,u),n); }
  void main(){
    vec2 p=vec2(gl_FragCoord.x,uS.y-gl_FragCoord.y); ivec2 ip=ivec2(p); s=uint(ip.x)*1973u+uint(ip.y)*9277u+uint(uF)*26699u|1u; pcg(); pcg();
    vec4 a=texelFetch(uA,ip,0),m=texelFetch(uM,ip,0); vec3 n=N(p,0.); vec3 P=vec3(p,H(p))+n*.8; vec4 acc=vec4(0.); mat3 T=B(n); vec2 q;
    bool on=m.w>.5; if(!on){ n=vec3(0,0,1); P=vec3(p,.8); T=B(n); }
    vec3 nr=n,ng=n,nb=n; if(a.a>.01&&on){ nr=normalize(mix(n,N(p,3.2),a.a)); ng=normalize(mix(n,N(p,2.),a.a*.8)); nb=normalize(mix(n,N(p,1.),a.a*.5)); }
    mat3 LB=B(uL); const int K=6;
    for(int i=0;i<K;i++){
      float r1=R(),r2=R()*6.2831853; float rr=sqrt(r1)*uSoft; vec3 l=normalize(LB*vec3(cos(r2)*rr,sin(r2)*rr,1.));
      float vis=(dot(n,l)>0.&&!hit(P,l,q))?1.:0.;
      float c1=sqrt(R()),c2=R()*6.2831853; vec3 dv=T*vec3(cos(c2)*sqrt(1.-c1*c1),sin(c2)*sqrt(1.-c1*c1),c1); vec3 sky=hit(P,dv,q)?back(q):env(dv)*step(0.,dv.z);
      if(!on){ float e=dot(uKey,vec3(.33))*uL.z*vis+dot(sky,vec3(.33)); vec3 e0v=env(dv); float e0=dot(uKey,vec3(.33))*uL.z+dot(e0v,vec3(.33)); acc+=vec4(uShC,1.)*(1.-e/max(e0,1e-3)); continue; }
      vec3 nl=max(vec3(0.),vec3(dot(nr,l),dot(ng,l),dot(nb,l))); vec3 vz=vec3(mix(vis,1.,a.a*.16),mix(vis,1.,a.a*.07),vis);
      vec3 c=a.rgb*(1.-m.x)*(uKey*nl*vz+sky);
      float al=max(m.y*m.y,.002),u1=R(),u2=R()*6.2831853; float ct=sqrt((1.-u1)/(1.+(al*al-1.)*u1)),st=sqrt(max(0.,1.-ct*ct)); vec3 h=T*vec3(cos(u2)*st,sin(u2)*st,ct); float vh=max(0.,h.z); vec3 rd=reflect(vec3(0,0,-1),h);
      if(dot(rd,n)>0.){ vec3 F0=mix(vec3(.045),a.rgb,m.x); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); vec3 sp=hit(P,rd,q)?back(q)*1.2:(m.x>.4?envM(rd):env(rd)); c+=F*min(sp,vec3(5.)); }
      c+=a.rgb*m.z*uGlow; acc+=vec4(min(c,vec3(12.)),1.);
    }
    o=texelFetch(uP,ivec2(gl_FragCoord.xy),0)+acc/float(K);
  }`;
  const FR = `#version 300 es
  precision highp float; precision highp sampler2D; uniform sampler2D uP,uM; uniform int uN; uniform vec2 uO,uS; uniform float uE,uC,uX,uSh; out vec4 o;
  vec3 tm(vec3 x){ x*=uX; x=(x*(2.2*x+.05))/(x*(2.1*x+.62)+.13); return clamp(x,0.,1.); }
  void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*uN; vec4 c=vec4(0.); for(int j=0;j<uN;j++)for(int i=0;i<uN;i++){ ivec2 q=b+ivec2(i,j); vec4 v=texelFetch(uP,q,0)/uC; float on=texelFetch(uM,ivec2(q.x,int(uS.y)-1-q.y),0).w; vec3 r; float a; if(on>.5){ r=tm(max(v.rgb,0.)); a=1.; } else { a=clamp(v.a*uSh,0.,.92); r=v.a>1e-4?v.rgb/v.a:vec3(0.); } r=mix(r*12.92,1.055*pow(max(r,1e-5),vec3(1./2.4))-.055,step(.0031308,r)); c+=vec4(r*a,a); } c/=float(uN*uN); o=vec4(c.a>0.?c.rgb/c.a:vec3(0.),c.a); }`;
  const DAY = { L: [-0.42, -0.6, 0.78], key: [1.95, 1.8, 1.58], top: [0.7, 0.76, 0.86], bot: [0.52, 0.45, 0.4], front: [0.6, 0.58, 0.58], soft: 0.24, glow: 3, sh: 0.62, shc: "#4A2E1E", rim: 0.3, x: 0.62 };
  const G = {};
  function gl() {
    if (G.gl) return G;
    const c = document.createElement("canvas"), g = (G.gl = c.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false }));
    g.getExtension("EXT_color_buffer_float"); g.getExtension("OES_texture_float_linear");
    const prog = (fs) => { const p = g.createProgram(); for (const [t, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(p, s); } g.linkProgram(p); return p; };
    G.c = c; G.trace = prog(FS); G.res = prog(FR); g.bindVertexArray(g.createVertexArray());
    return G;
  }
  /** Lights a board: a canvas in output pixels, with alpha (the shadows it casts are in it too). */
  async function light(b, look = {}, spp = 16) {
    const L = { ...DAY, ...look }, { gl: g, c, trace, res } = gl(), W = b.W, H = b.H;
    const tex = (fi, fmt, type, data, mip) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, fi, W, H, 0, fmt, type, data); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, mip ? g.LINEAR : g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (mip) g.generateMipmap(g.TEXTURE_2D); return t; };
    let max = 0; for (let i = 0; i < b.z.length; i++) if (b.z[i] > max) max = b.z[i];
    const tH = tex(g.R32F, g.RED, g.FLOAT, b.z, true), tA = tex(g.RGBA32F, g.RGBA, g.FLOAT, b.col), tM = tex(g.RGBA32F, g.RGBA, g.FLOAT, b.mat);
    const P = [0, 1].map(() => { const t = tex(g.RGBA32F, g.RGBA, g.FLOAT, null), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return { t, fb }; });
    const bind = (p, list) => { g.useProgram(p); list.forEach(([n, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(g.getUniformLocation(p, n), i); }); };
    const U = (p, n) => g.getUniformLocation(p, n), ln = Math.hypot(...L.L);
    g.viewport(0, 0, W, H); g.enable(g.SCISSOR_TEST);
    let a = 0;
    for (let f = 0; f < spp; f++) {
      bind(trace, [["uH", tH], ["uA", tA], ["uM", tM], ["uP", P[a].t]]);
      g.uniform2f(U(trace, "uS"), W, H); g.uniform1f(U(trace, "uMax"), max + 1); g.uniform1i(U(trace, "uF"), f + 1);
      g.uniform3f(U(trace, "uL"), ...L.L.map((q) => q / ln)); for (const [n, k] of [["uKey", "key"], ["uTop", "top"], ["uBot", "bot"], ["uFront", "front"]]) g.uniform3f(U(trace, n), ...L[k]);
      g.uniform3f(U(trace, "uShC"), ...hex(L.shc)); g.uniform1f(U(trace, "uSoft"), L.soft); g.uniform1f(U(trace, "uGlow"), L.glow); g.uniform1f(U(trace, "uRim"), L.rim);
      g.bindFramebuffer(g.FRAMEBUFFER, P[1 - a].fb);
      for (let y = 0; y < H; y += 400) { g.scissor(0, y, W, 400); g.drawArrays(g.TRIANGLES, 0, 3); g.flush(); }
      g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, new Float32Array(4)); // wait for the GPU: a long queue is killed
      await new Promise((r) => setTimeout(r, 0));
      a = 1 - a;
    }
    const w = W / b.s, h = H / b.s; c.width = w; c.height = h; g.disable(g.SCISSOR_TEST); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h);
    bind(res, [["uP", P[a].t], ["uM", tM]]); g.uniform1i(U(res, "uN"), b.s); g.uniform1f(U(res, "uC"), spp); g.uniform1f(U(res, "uX"), L.x); g.uniform1f(U(res, "uSh"), L.sh); g.uniform2f(U(res, "uS"), W, H); g.disable(g.BLEND); g.drawArrays(g.TRIANGLES, 0, 3);
    const out = document.createElement("canvas"); out.width = w; out.height = h; const og = out.getContext("2d"); og.drawImage(c, 0, 0);
    if (L.sh > 0) { // quiet, flat steps in the shadows: they are stored without loss, and noise there is most of a file
      const im = og.getImageData(0, 0, w, h), D = im.data, n = w * h, un = new Uint8Array(n), sh = hex(L.shc).map((q) => Math.round(255 * (q <= 0.0031308 ? q * 12.92 : 1.055 * Math.pow(q, 1 / 2.4) - 0.055)));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let on = 0; for (let j = 0; j < b.s; j++) for (let i = 0; i < b.s; i++) on += b.mat[((y * b.s + j) * W + x * b.s + i) * 4 + 3]; un[y * w + x] = on ? 0 : 1; }
      let A = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = D[i * 4 + 3];
      for (const [step, len, m] of [[1, w, h], [w, h, w], [1, w, h], [w, h, w]]) { const o2 = new Float32Array(A), R = 4; for (let k = 0; k < m; k++) { const o = step === 1 ? k * w : k; let s = 0, q = 0; for (let i = -R; i < len; i++) { const a = i + R, z = i - R - 1; if (a < len && un[o + a * step]) { s += A[o + a * step]; q++; } if (z >= 0 && un[o + z * step]) { s -= A[o + z * step]; q--; } if (i >= 0 && un[o + i * step] && q) o2[o + i * step] = s / q; } } A = o2; }
      for (let i = 0; i < n; i++) if (un[i]) { const x = i % w, y = (i - x) / w, e = L.fade === 0 ? 1 : ss(0, L.fade ?? 16, Math.min(x, y, w - 1 - x, h - 1 - y)); D[i * 4 + 3] = Math.round((Math.max(0, A[i] - 7) * 1.05 * e) / 3) * 3; for (let k = 0; k < 3; k++) D[i * 4 + k] = sh[k]; }
      og.putImageData(im, 0, 0);
    }
    [tH, tA, tM, P[0].t, P[1].t].forEach((t) => g.deleteTexture(t)); P.forEach((q) => g.deleteFramebuffer(q.fb));
    return out;
  }

  window.S = { hex, mix, mix3, clamp, ss, rnd, noise, fbm, flat, along, circle, rect, rrect, MAT, GOLD, BRASS, Board, light, DAY };
}

/* ================================================================== *
 * The pieces
 * ================================================================== */
function pieces() {
  const { hex, mix, mix3, clamp, ss, rnd, noise, fbm, flat, along, circle, rect, rrect, GOLD, BRASS, Board, light } = window.S;
  const f1 = (n) => (+n).toFixed(2);
  const MG = { orange: ["#8E2F06", "#DD6A10", "#F79A2E"], yellow: ["#A85F06", "#EBA21C", "#FFD063"], ivory: ["#B79A62", "#F2E3BE", "#FFFBEE"] };

  /* ---- flowers and leaves ---- */
  const petal = (l, w) => `M0 0C${w * 0.75} ${-l * 0.18} ${w * 0.62} ${-l * 0.74} 0 ${-l}C${-w * 0.62} ${-l * 0.74} ${-w * 0.75} ${-l * 0.18} 0 0Z`;
  function leaf(b, x, y, rot, l, w, o = {}) {
    const a = o.c ?? "#34502F", c = o.c2 ?? "#7E9A5B";
    b.at(x, y, { rot, z: o.z ?? 0 }, () => b.piece(petal(l, w), { h: o.h ?? w * 0.3, p: "soft", m: o.m ?? "leaf", rough: o.rough, c: o.plain ? a : (u, v, t) => mix3(a, c, 0.15 + 0.5 * Math.abs(u) / (w / 2) + 0.35 * Math.max(0, Math.cos((v - Math.abs(u) * 1.2) * (22 / l) * 3.14)) * 0.4 ),
      add: (u, v) => -w * 0.09 * Math.exp(-Math.abs(u) / (w * 0.035)) + w * 0.025 * Math.cos((v - Math.abs(u) * 1.25) * (22 / l) * 3.14) + (o.lift ?? 0) * (-v / l) }));
  }
  /** Genda phool: rings of ruffled petals, dark in their folds. */
  function marigold(b, x, y, r, o = {}) {
    const c = o.c ?? MG.orange, seed = o.seed ?? x * 0.37 + y * 0.71, rings = o.rings ?? (r * b.kk() > 34 ? [[1, 13, 0], [0.82, 12, 0.2], [0.63, 10, 0.36], [0.44, 7, 0.49], [0.25, 5, 0.58]] : [[1, 10, 0], [0.7, 8, 0.28], [0.4, 5, 0.5]]);
    b.at(x, y, { z: o.z ?? 0, rot: seed * 57 }, () => {
      b.piece(circle(0, 0, r * 0.7), { h: r * 0.5, m: "petal", c: c[0] });
      rings.forEach(([q, n, z], k) => { for (let i = 0; i < n; i++) {
        const l = r * q * (0.94 + 0.12 * rnd(i, k + seed)), w = ((6.283 * r * q) / n) * 0.78;
        b.at(0, 0, { rot: (i * 360) / n + k * 17 + 8 * rnd(i, k * 3 + seed) }, () => b.piece(`M0 ${-l * 0.25}C${w * 0.5} ${-l * 0.4} ${w * 0.78} ${-l * 0.86} ${w * 0.5} ${-l * 0.95}Q${w * 0.28} ${-l * 1.02} ${w * 0.16} ${-l * 0.95}Q0 ${-l * 1.05} ${-w * 0.16} ${-l * 0.95}Q${-w * 0.28} ${-l * 1.02} ${-w * 0.5} ${-l * 0.95}C${-w * 0.78} ${-l * 0.86} ${-w * 0.5} ${-l * 0.4} 0 ${-l * 0.25}Z`, { z: z * r, h: r * 0.09, r: r * 0.09, m: "petal", c: (u, v) => { const t = -v / l; return t < 0.72 ? mix3(c[0], c[1], ss(0.35, 0.72, t)) : mix3(c[1], c[2], ss(0.72, 1, t)); }, add: (u, v) => r * (0.3 * ss(0.3, 0.95, -v / l) * (0.55 + 0.45 * q) - 0.16 * ss(0.85, 1.05, -v / l) + 0.02 * Math.cos((u / w) * 14)) }));
      } });
      if (rings.length > 3) b.piece(circle(0, 0, r * 0.12), { z: r * 0.78, h: r * 0.08, m: "petal", c: c[1] });
    });
  }
  /** Mogra bud. */
  const bud = (b, x, y, rot, l, o = {}) => b.at(x, y, { rot, z: o.z ?? 0 }, () => { b.piece(petal(l, l * 0.62), { h: l * 0.26, m: "petal", rough: 0.45, c: (u, v) => mix3("#C9D3A2", "#FFFCF1", ss(0, 0.45, -v / l)) }); });
  /** A five petal flower, seen from the front. */
  function blossom(b, x, y, r, o = {}) {
    const n = o.n ?? 5, c = o.c ?? ["#E9C6BE", "#FFF6EE"], rot = o.rot ?? 0;
    for (let ring = 0; ring < (o.rings ?? 1); ring++) for (let i = 0; i < n; i++) {
      const l = r * (1 - ring * 0.32), w = l * (o.wide ?? 0.95);
      b.at(x, y, { rot: rot + (i * 360) / n + ring * (180 / n), z: (o.z ?? 0) + ring * r * 0.16 }, () => b.piece(`M0 0C${w * 0.6} ${-l * 0.25} ${w * 0.7} ${-l * 0.92} ${w * 0.12} ${-l}Q0 ${-l * 0.93} ${-w * 0.12} ${-l}C${-w * 0.7} ${-l * 0.92} ${-w * 0.6} ${-l * 0.25} 0 0Z`, { h: r * 0.12, r: r * 0.16, m: o.m ?? "petal", metal: o.metal, rough: o.rough, c: o.plain ?? ((u, v) => mix3(c[0], c[1], ss(0.05, 0.75, -v / l))), add: (u, v) => r * (0.24 * Math.pow(-v / l, 1.5) - 0.05 * Math.exp(-Math.abs(u) / (w * 0.05)) + (i % 2) * 0.02) }));
    }
    for (let i = 0; i < 7; i++) b.ball(x + (i ? Math.cos(i * 1.047) * r * 0.12 : 0), y + (i ? Math.sin(i * 1.047) * r * 0.12 : 0), r * 0.075, { z: (o.z ?? 0) + r * (0.16 + 0.14 * (o.rings ?? 1) - (i ? 0.03 : 0)), m: "gold", c: GOLD });
  }
  /** A lotus from the side: layers of cupped petals. */
  function lotus(b, x, y, s, o = {}) {
    const c = o.c ?? ["#F9E4DC", "#D9728A"], paint = (l) => o.plain ?? ((u, v) => mix3(c[0], c[1], ss(0.35, 1.05, -v / l) * 0.9 + 0.06 * Math.cos(u * 60 / s)));
    const row = (n, spread, l, w, z, lift) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, a = t * spread, sc = 1 - Math.abs(t) * 0.12; b.at(x + t * s * 0.12, y, { rot: a, z: z * s + (o.z ?? 0) - Math.abs(t) * s * 0.03 }, () => b.piece(petal(l * s * sc, w * s), { h: s * 0.055, r: s * 0.07, m: o.m ?? "petal", metal: o.metal, rough: o.rough, c: paint(l * s), add: (u, v) => s * (lift * Math.pow(-v / (l * s), 1.4) - 0.05 * (1 - Math.min(1, Math.abs(u) / (w * s * 0.42))) * Math.min(1, -v / (l * s) * 2.5)) })); } };
    row(6, 78, 0.92, 0.4, 0, 0.05); row(5, 58, 1, 0.42, 0.08, 0.06); row(4, 38, 0.94, 0.42, 0.16, 0.07); row(3, 24, 0.76, 0.4, 0.25, 0.05); row(1, 0, 0.6, 0.38, 0.34, 0.03);
  }
  const flame = (b, x, y, s, z = 0) => b.at(x, y, { s, z }, () => {
    b.piece("M0 0C-9 -4 -10 -16 -4 -25C-1 -30 0 -35 1 -40C4 -32 11 -22 9 -12C8 -5 5 -1 0 0Z", { h: 5, m: [0, 0.9, 0], c: "#FF8A1E", emit: 1.2, glow: (u, v) => 1.1 + ss(-34, -8, v) });
    b.piece("M0 -1C-5 -5 -5 -13 -1 -20C1 -24 1 -26 1 -28C4 -21 6 -15 5 -8C4 -4 3 -1 0 -1Z", { h: 4, z: 3, m: [0, 0.9, 0], c: "#FFE28A", emit: 2.2 });
  });
  /** A cut stone: flat table, sloping facets. */
  function gem(b, x, y, r, z = 0, c = "#E9F3F8", o = {}) {
    const n = 8, at = (k) => [Math.cos((k + 0.5) * 6.2832 / n) * r, Math.sin((k + 0.5) * 6.2832 / n) * r];
    b.at(x, y, () => b.piece("M" + Array.from({ length: n }, (_, k) => at(k).map(f1).join(" ")).join("L") + "Z", { z, h: 0.1, p: "flat", m: o.m ?? [0.35, 0.03, 0], c, add: (u, v) => { let q = 0; for (let k = 0; k < 16; k++) { const a = (k * 6.2832) / 16, dd = (u * Math.cos(a) + v * Math.sin(a)) * (k % 2 ? 0.97 : 1.04); if (dd > q) q = dd; } return Math.min(r * 0.36, (r - q) * 0.95 + 0.6); } }));
  }
  const ellipse = (rx, ry) => circle(0, 0, rx, ry);
  const GOLDS = { m: "gold", c: GOLD }, BR = { m: "brass", c: BRASS };

  /* ---- function icons: 200 x 200, sculpted objects ---- */
  const ICON = {
    haldi(b) {
      leaf(b, 58, 92, -62, 70, 26); leaf(b, 142, 92, 62, 70, 26); leaf(b, 74, 76, -30, 66, 24); leaf(b, 126, 76, 30, 66, 24); leaf(b, 100, 70, 0, 62, 24);
      // the heap of turmeric
      b.at(100, 104, () => b.piece("M-56 4C-46 -20 -24 -40 0 -44C24 -40 46 -20 56 4Q0 18 -56 4Z", { h: 34, z: 10, m: [0, 0.95, 0.4], c: (u, v) => mix3("#B86B04", "#EFA912", 0.35 + 0.65 * fbm(u * 0.22, v * 0.22)), add: (u, v) => 5 * fbm(u * 0.16, v * 0.16) }));
      b.at(100, 104, () => {
        // brass bowl: rim, belly, foot
        b.lathe(0, 62, (v) => (v < 52 ? 62 * Math.pow(Math.max(0, 1 - Math.pow(v / 58, 2.4)), 0.55) : 24 + (v - 52) * 0.9), { ...BR, z: 8, add: (th, v, cs) => (v > 14 && v < 36 ? 1.6 * Math.max(0, Math.cos(th * 18)) * ss(14, 18, v) * ss(36, 32, v) : 0) + (Math.abs(v - 12) < 1.6 ? 1.6 : 0) + (Math.abs(v - 38) < 1.6 ? 1.6 : 0) });
        b.piece("M-64 0Q0 16 64 0", { w: 8, h: 6, z: 66, ...BR });
        b.beads("M-60 7Q0 23 60 7", 2.2, 6, { ...GOLDS, on: true, z: 1 });
      });
      marigold(b, 40, 158, 25, { z: 6 }); marigold(b, 84, 172, 19, { z: 16, c: MG.yellow }); marigold(b, 160, 160, 23, { z: 8, c: MG.yellow }); marigold(b, 126, 174, 15, { z: 10 });
    },
    diya(b) {
      for (let i = 0; i < 9; i++) leaf(b, 100, 150, -80 + i * 20, 80 - Math.abs(i - 4) * 3, 24, { z: i % 2 ? 0 : 3 });
      b.at(100, 128, () => {
        b.lathe(0, 48, (v) => (v < 38 ? 66 * Math.pow(Math.max(0, 1 - Math.pow(v / 42, 2)), 0.6) : 20 + (v - 38) * 1.4), { ...BR, z: 14, add: (th, v) => (v > 9 ? 1.8 * Math.max(0, Math.cos(th * 14)) * ss(9, 14, v) * ss(34, 28, v) : 0) });
        b.piece("M-70 -4Q0 -26 70 -4Q0 22 -70 -4Z", { h: 6, r: 6, z: 62, ...BR });
        b.piece("M-58 -4Q0 -19 58 -4Q0 13 -58 -4Z", { h: 1, z: 60, mode: "over", m: [0, 0.12, 0.2], c: "#7A3E08" });
        b.beads("M-64 2Q0 25 64 2", 2.3, 6.4, { ...GOLDS, on: true, z: 1 });
      });
      b.piece("M100 122V108", { w: 5, h: 3, z: 74, m: "cloth", c: "#F3E3C4" });
      flame(b, 100, 114, 1.7, 80);
      marigold(b, 38, 170, 20, { z: 8 }); marigold(b, 162, 170, 20, { z: 8 }); marigold(b, 72, 180, 14, { z: 18, c: MG.yellow }); marigold(b, 128, 180, 14, { z: 18, c: MG.yellow });
    },
    mehendi(b) {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(b, 100 + s * 30, 150 - i * 6, s * (100 - i * 24), 62 - i * 3, 22, { z: i * 2 });
      const sk = { m: "skin", c: "#C98F68", p: "round" };
      b.at(100, 104, { z: 10 }, () => {
        const fin = (x0, y0, x1, y1, w) => b.piece(`M${x0} ${y0}L${x1} ${y1}`, { ...sk, w, h: w * 0.42, z: 8 });
        fin(-22, 0, -29, -50, 15); fin(-7, -4, -10, -68, 16); fin(8, -4, 9, -64, 15.5); fin(22, 2, 27, -44, 13.5);
        b.piece("M-22 38C-34 28 -43 16 -50 -2", { ...sk, w: 15, h: 7.5, z: 7 });
        b.piece("M-31 -6Q0 -18 30 -4C34 14 30 34 22 48L22 78H-22L-22 50C-32 36 -35 14 -31 -6Z", { ...sk, h: 15, r: 18, z: 2 });
        b.smooth(-70, -90, 140, 170, 1.6, 3);
        // henna: a mandala in the palm, caps on the fingers, vines
        const he = { mode: "paint", h: 1.1, m: [0, 0.6, 0.1], c: "#6A1F10" };
        b.piece(circle(-1, 16, 15), { ...he, w: 1.8 }); b.piece(circle(-1, 16, 10.5), { ...he, w: 1.1 }); b.piece(circle(-1, 16, 4), he);
        for (let i = 0; i < 12; i++) b.at(-1, 16, { rot: i * 30 }, () => { b.piece("M0 -16C3.4 -18 3 -22 0 -25C-3 -22 -3.4 -18 0 -16Z", he); b.piece(circle(0, -8, 1.2), he); });
        for (const [x0, y0, x1, y1] of [[-22, 0, -29, -50], [-7, -4, -10, -68], [8, -4, 9, -64], [22, 2, 27, -44]]) { const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90, l = Math.hypot(x1 - x0, y1 - y0); b.at(x1, y1, { rot: a }, () => { b.piece("M-9 -10H9V6Q4.5 11 0 6Q-4.5 11 -9 6Z", he); for (let q = 14; q < l - 12; q += 9) b.piece(`M0 ${q}C3 ${q + 2} 3 ${q + 5} 0 ${q + 7}C-3 ${q + 5} -3 ${q + 2} 0 ${q}Z`, he); }); }
        b.piece("M-20 48Q0 42 20 48M-21 52Q0 46 21 52", { ...he, w: 1.4 });
        for (let i = 0; i < 9; i++) b.piece(circle(-17 + i * 4.3, 44 - 3 * Math.sin((i / 8) * 3.14), 1.1), he);
        // bangles
        for (const [y, o] of [[62, GOLDS], [68, { m: [0, 0.2, 0.3], c: "#8E1230" }], [73, GOLDS], [78, { m: [0, 0.2, 0.3], c: "#0F5B45" }], [83, GOLDS]]) b.piece(`M-24 ${y - 3}Q0 ${y + 4} 24 ${y - 3}`, { ...o, w: 5, h: 5, z: 17 });
      });
      marigold(b, 46, 172, 17, { z: 12 }); marigold(b, 154, 172, 17, { z: 12 });
    },
    sangeet(b) {
      // a dhol on its side, ropes and tassels
      b.at(100, 104, { rot: -14 }, () => {
        const R = (v) => 36 + 13 * Math.cos((v / 62) * 1.35);
        b.at(0, 0, { rot: 90 }, () => {
          b.lathe(-62, 62, R, { m: "wood", rough: 0.32, z: 6, c: (th, v) => mix3("#430910", "#7C1420", 0.4 + 0.5 * fbm(th * 2, v * 0.3)) });
          for (const v of [-62, -52, 52, 62]) b.lathe(v - 3.6, v + 3.6, () => R(v) + 3.4, { ...GOLDS, z: 6, add: (th, w) => -Math.pow(Math.abs(w - v) / 3.6, 2) * 2 });
          const rope = []; for (let i = 0; i <= 10; i++) { const th = (i / 10 - 0.5) * 2.9, v = i % 2 ? 48 : -48; rope.push([Math.sin(th) * R(v), v]); }
          for (let i = 1; i < rope.length; i++) { const [a, c] = [rope[i - 1], rope[i]]; for (let q = 0; q <= 1; q += 0.02) { const v = mix(a[1], c[1], q), th = mix((i - 1) / 10 - 0.5, i / 10 - 0.5, q) * 2.9; b.ball(Math.sin(th) * R(v), v, 1.5, { m: "cloth", c: "#F4E3BE", z: 6 + Math.cos(th) * R(v) }); } }
          for (let i = 1; i < 10; i += 2) { const th = (i / 10 - 0.5) * 2.9; b.ball(Math.sin(th) * R(30), 30, 3, { ...GOLDS, z: 5 + Math.cos(th) * R(30) }); }
        });
        b.at(-66, 0, () => { b.piece(ellipse(12, 41), { h: 5, r: 5, z: 32, ...GOLDS }); b.piece(ellipse(8.5, 35), { h: 1, z: 33, mode: "over", m: "cloth", c: "#F3E4C8" }); b.piece(ellipse(4.5, 17), { h: 0.6, z: 34.4, mode: "over", m: "cloth", c: "#3A1A16" }); });
      });
      for (const [x, y, c] of [[40, 152, "#A92018"], [58, 150, "#F0A92B"]]) { b.piece(`M${x + 6} ${y - 30}Q${x - 4} ${y - 14} ${x} ${y}`, { w: 2.4, h: 2, z: 14, m: "cloth", c: "#F4E3BE" }); b.ball(x, y, 5, { ...GOLDS, z: 10 }); b.piece(`M${x - 5} ${y + 3}Q${x - 10} ${y + 20} ${x - 9} ${y + 30}H${x + 9}Q${x + 10} ${y + 20} ${x + 5} ${y + 3}Z`, { h: 6, z: 8, m: "cloth", c, add: (u) => Math.sin(u * 2.4) * 0.8 }); }
      for (const [x, y, rot] of [[154, 160, 34], [166, 150, 24]]) b.at(x, y, { rot }, () => b.lathe(-58, 26, (v) => (v < -52 ? 4.6 : 3), { m: "wood", c: "#B98148", z: 40 }));
      marigold(b, 118, 176, 15, { z: 6 }); marigold(b, 92, 180, 12, { z: 6, c: MG.yellow });
    },
    rings(b) {
      for (let i = 0; i < 9; i++) leaf(b, 100, 160, -88 + i * 22, 72, 25, { z: 0 });
      lotus(b, 100, 176, 82, { z: 4 });
      const ring = (x, y, r, z, s) => { const o = { ...GOLDS, z, add: (u, v) => s * 7 * Math.tanh((y - v) / 9) }; b.piece(circle(x, y, r), { ...o, w: 9, h: 7.5, rough: 0.17 }); b.beads(circle(x, y, r), 1.3, 4.4, (p) => ({ ...GOLDS, z: z + 6.6 + s * 7 * Math.tanh((y - p.y) / 9) })); };
      ring(80, 96, 37, 62, 1); ring(124, 96, 37, 62, -1);
      b.at(80, 55, () => { b.piece(circle(0, 0, 9), { ...GOLDS, h: 5, z: 72 }); gem(b, 0, -3, 12, 76); });
      b.at(124, 59, () => { b.piece(rrect(-6, -5, 12, 10, 3), { ...GOLDS, h: 5, z: 58 }); });
    },
    wedding(b) {
      const st = { m: "marble", c: "#EFE3D0" };
      for (const [i, w] of [[0, 178], [1, 162], [2, 146]].entries()) b.piece(rect(100 - w[1] / 2, 164 - i * 8 + 8, w[1], 10), { ...st, h: 3, r: 2, z: 34 - i * 10 });
      const pil = (x, y0, y1, r, z) => { b.at(x, 0, () => b.lathe(y0, y1, (v) => { const q = (v - y0) / (y1 - y0); return r * (q < 0.05 || q > 0.93 ? 1.6 : q < 0.1 || q > 0.88 ? 1.25 : 1); }, { ...GOLDS, rough: 0.34, z, add: (th, v) => 0.5 * Math.cos(th * 9) })); };
      pil(58, 84, 156, 4, 0); pil(142, 84, 156, 4, 0);
      // drapes behind
      for (const s of [-1, 1]) b.piece(`M${100 + s * 2} 78H${100 + s * 46}V152Q${100 + s * 40} 154 ${100 + s * 34} 150C${100 + s * 40} 120 ${100 + s * 26} 96 ${100 + s * 2} 78Z`, { h: 5, r: 7, z: 2, m: "cloth", c: "#6E0F20", add: (u, v) => 1.6 * Math.cos((u + (v - 78) * 0.12 * s) * 1.1) });
      // the fire
      b.piece("M80 156H120L114 142H86Z", { h: 7, r: 4, z: 30, ...BR }); b.piece("M82 146H118", { w: 1.5, h: 1.5, z: 37, ...GOLDS });
      flame(b, 100, 144, 0.95, 34); flame(b, 91, 144, 0.6, 33); flame(b, 110, 144, 0.64, 33);
      for (const x of [66, 134]) { b.piece(rrect(x - 13, 146, 26, 11, 5), { h: 7, z: 24, m: "silk", c: "#7A0F22" }); b.piece(`M${x - 12} 151H${x + 12}`, { w: 1.6, h: 1, z: 31, ...GOLDS }); }
      pil(36, 82, 160, 5.6, 26); pil(164, 82, 160, 5.6, 26);
      // canopy
      b.at(100, 74, () => { b.lathe(-46, 0, (v) => { const q = -v / 46; return 40 * Math.pow(Math.max(0, 1 - Math.pow(q, 2.2)), 0.55) * (1 + 0.1 * Math.sin(q * 3.1)); }, { m: "silk", z: 6, c: (th) => mix3("#5E0B1C", "#A3202F", 0.5 + 0.5 * Math.cos(th * 11)), add: (th, v, cs) => 1.4 * Math.cos(th * 11) * cs }); b.lathe(-64, -44, (v) => (v < -56 ? 1.3 : v < -50 ? 3.4 : 5), { ...GOLDS, z: 14 }); b.ball(0, -58, 3.2, { ...GOLDS, z: 14 }); });
      for (const s of [-1, 1]) b.at(100 + s * 58, 74, () => { b.lathe(-22, 0, (v) => 15 * Math.pow(Math.max(0, 1 - Math.pow(-v / 22, 2.2)), 0.55), { m: "silk", z: 16, c: (th) => mix3("#5E0B1C", "#A3202F", 0.5 + 0.5 * Math.cos(th * 9)) }); b.lathe(-32, -20, (v) => (v < -26 ? 0.9 : 2.2), { ...GOLDS, z: 18 }); });
      b.piece(rect(22, 72, 156, 11), { ...GOLDS, h: 5, r: 3, z: 32 }); b.beads("M26 77.5H174", 1.7, 5.4, { ...GOLDS, on: true });
      let val = "M22 82H178V88"; for (let i = 12; i > 0; i--) val += `Q${22 + (i - 0.5) * 13} 102 ${22 + (i - 1) * 13} 88`; b.piece(val + "Z", { h: 3, r: 4, z: 30, m: "silk", c: "#8A1527" });
      for (let i = 0; i < 12; i++) b.ball(28.5 + i * 13, 96, 1.9, { ...GOLDS, z: 33 });
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) marigold(b, 100 + s * (64 + (i > 0 ? 0 : 0)), 92 + i * 7.6, 4.8, { z: 40, c: i % 3 === 2 ? MG.ivory : i % 3 ? MG.orange : MG.yellow });
      const sw = along("M36 88Q68 122 100 90Q132 122 164 88", 6.6); sw.forEach((p, i) => marigold(b, p.x, p.y, 4.3, { z: 42, c: i % 4 === 3 ? MG.ivory : i % 4 === 1 ? MG.yellow : MG.orange }));
    },
    reception(b) {
      const G = GOLDS;
      b.beads("M100 4V40", 2.2, 5, { ...G, z: 26 });
      b.at(100, 0, () => b.lathe(38, 150, (v) => { const q = (v - 38) / 112; return 3 + 9 * Math.exp(-(((q - 0.22) / 0.07) ** 2)) + 13 * Math.exp(-(((q - 0.62) / 0.13) ** 2)) + 6 * Math.exp(-(((q - 0.88) / 0.05) ** 2)); }, { ...G, z: 22, add: (th, v, cs, r) => (r > 8 ? 0.8 * Math.cos(th * 12) : 0) }));
      gem(b, 100, 158, 9, 26, "#DCEAF0");
      const arm = (x, y, z, s) => { const d = x - 100; b.piece(`M100 112C${100 + d * 0.3} 142 ${100 + d * 0.95} 134 ${x} ${y}`, { ...G, w: 4.4 * s, h: 3.4 * s, z }); b.piece(`M${100 + d * 0.45} 127C${100 + d * 0.52} 112 ${100 + d * 0.36} 106 ${100 + d * 0.34} 116`, { ...G, w: 2.6 * s, h: 2.2, z: z + 1 });
        b.at(x, y, { s, z }, () => { b.lathe(-7, 2, (v) => 4 + (v < -4 ? 7 : 3 * (1 + v / 9)), { ...G, z: 0 }); b.lathe(-32, -6, () => 3.4, { m: "marble", c: "#FFF6E3", z: 2, glow: (th, v) => 0.25 * ss(-14, -32, v) }); flame(b, 0, -31, 0.62, 3); });
        b.beads(`M${x} ${y + 3}V${y + 19}`, 1.7, 4, { m: "glass", c: "#E6F1F4", z: z + 3 }); gem(b, x, y + 24, 5.4, z + 3, "#DCEAF0"); };
      arm(66, 104, 8, 0.8); arm(134, 104, 8, 0.8); arm(24, 104, 18, 1); arm(176, 104, 18, 1); arm(48, 116, 28, 1.02); arm(152, 116, 28, 1.02);
      b.at(100, 116, { z: 34, s: 1.02 }, () => { b.lathe(-7, 2, (v) => 4 + (v < -4 ? 7 : 3 * (1 + v / 9)), G); b.lathe(-32, -6, () => 3.4, { m: "marble", c: "#FFF6E3", z: 2, glow: (th, v) => 0.25 * ss(-14, -32, v) }); flame(b, 0, -31, 0.62, 3); });
      for (const [d, z] of [["M92 52C70 62 36 78 26 96", 10], ["M108 52C130 62 164 78 174 96", 10], ["M26 110Q36 142 50 122", 26], ["M174 110Q164 142 150 122", 26], ["M50 124Q76 168 99 142", 30], ["M150 124Q124 168 101 142", 30]]) b.beads(d, 1.8, 4.3, { m: "pearl", c: "#EEF4F4", z });
    },
    baraat(b) {
      b.at(100, 0, () => b.lathe(30, 188, (v) => (v > 180 ? 4.4 : 2.7), { ...GOLDS, z: 14, add: (th, v) => 0.5 * Math.cos(v * 0.9 + th * 2) }));
      b.at(100, 100, () => {
        b.lathe(-66, 0, (v) => { const q = -v / 66; return 78 * Math.pow(Math.max(0, 1 - Math.pow(q, 1.9)), 0.6); }, { m: "silk", z: 6, flat: 0.6, c: (th) => (Math.cos(th * 8) > 0 ? hex("#7A0F22") : hex("#C9861E")), add: (th, v, cs) => 3.2 * Math.abs(Math.cos(th * 4)) * cs + 1.2 });
        for (let i = -3; i <= 3; i++) { const th = (i / 4) * 1.5708; const pts = []; for (let q = 0; q <= 24; q++) { const v = -66 + q * 2.75, r = 78 * Math.pow(Math.max(0, 1 - Math.pow(-v / 66, 1.9)), 0.6); pts.push([Math.sin(th) * r, v, Math.cos(th) * r * 0.6]); } for (let q = 1; q < pts.length; q++) for (let e = 0; e < 1; e += 0.34) b.ball(mix(pts[q - 1][0], pts[q][0], e), mix(pts[q - 1][1], pts[q][1], e), 1.3, { ...GOLDS, z: 8 + mix(pts[q - 1][2], pts[q][2], e) }); }
        let d = "M-79 -5Q0 9 79 -5L79 8"; for (let i = 13; i > 0; i--) d += `Q${-79 + (i - 0.5) * 12.15} 26 ${-79 + (i - 1) * 12.15} ${8}`; b.piece(d + "Z", { h: 4, r: 4, z: 34, m: "silk", c: "#8A1527", add: (u) => 10 * Math.sqrt(Math.max(0, 1 - (u / 80) ** 2)) });
        for (const y of [-4, 4]) b.beads(`M-78 ${y}Q0 ${y + 13} 78 ${y}`, 1.7, 4.2, (p) => ({ ...GOLDS, z: 38 + 10 * Math.sqrt(Math.max(0, 1 - (p.x / 80) ** 2)) }));
        for (let i = 0; i < 13; i++) { const x = -73 + i * 12.15, z = 34 + 10 * Math.sqrt(Math.max(0, 1 - (x / 80) ** 2)); b.beads(`M${x} 18V32`, 1.4, 3.4, { m: "pearl", c: "#FFF9EC", z }); b.ball(x, 35, 2.6, { ...GOLDS, z }); }
        b.lathe(-88, -62, (v) => (v < -80 ? 1.5 : v < -72 ? 4.6 : 7), { ...GOLDS, z: 14 });
      });
      marigold(b, 78, 180, 15, { z: 4 }); marigold(b, 122, 182, 13, { z: 4, c: MG.yellow }); leaf(b, 66, 184, -78, 40, 16); leaf(b, 134, 186, 78, 40, 16);
    },
  };
  /* ---- stone ---- */
  /** Marble with a few soft veins. */
  const marble = (c, vein, f = 0.018, amt = 0.55) => { c = hex(c); vein = hex(vein); return (u, v) => { const n = fbm(u * f, v * f, 4), q = Math.abs(Math.sin((u * 0.6 + v) * f * 1.7 + n * 7.5)); return mix3(c, vein, amt * (Math.pow(1 - q, 9) * 0.7 + 0.22 * fbm(u * f * 3 + 9, v * f * 3, 3))); }; };
  /** Sandstone: warm, in beds. */
  const sand = (c, dark) => { c = hex(c); dark = hex(dark); return (u, v) => mix3(c, dark, 0.55 * fbm(u * 0.03, v * 0.012, 4) + 0.18 * noise(u * 0.7, v * 0.7)); };
  /** A pointed arch with n lobes a side: x its centre, y its foot, h its height, k how much of h is the arch itself. */
  function foils(x, y, w, h, n = 4, k = 0.42, o = {}) {
    const a = w / 2, sy = y - h * (1 - k), H = h * k, pts = [];
    for (let i = 0; i <= n; i++) { const t = (i / n) * 1.5708; pts.push([-a * Math.pow(Math.cos(t), 0.92), -H * 0.86 * Math.pow(Math.sin(t), 0.92)]); }
    pts[n] = [0, -H * 0.86];
    let l = "", bulge = o.bulge ?? 0.46;
    const seg = (p, q, tip) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], nx = dy, ny = -dx; return tip ? `C${f1(x + p[0] + nx * 0.5)} ${f1(sy + p[1] + ny * 0.5)} ${f1(x - a * 0.07)} ${f1(sy - H * 0.9)} ${f1(x)} ${f1(sy - H)}` : `Q${f1(x + mx + nx * bulge)} ${f1(sy + my + ny * bulge)} ${f1(x + q[0])} ${f1(sy + q[1])}`; };
    for (let i = 0; i < n; i++) l += seg(pts[i], pts[i + 1], i === n - 1);
    let r = "";
    for (let i = n - 1; i >= 0; i--) { const p = pts[i], q = pts[i + 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], nx = dy, ny = -dx; r += i === n - 1 ? `C${f1(x + a * 0.07)} ${f1(sy - H * 0.9)} ${f1(x - p[0] - nx * 0.5)} ${f1(sy + p[1] + ny * 0.5)} ${f1(x - p[0])} ${f1(sy + p[1])}` : `Q${f1(x - mx - nx * bulge)} ${f1(sy + my + ny * bulge)} ${f1(x - p[0])} ${f1(sy + p[1])}`; }
    return o.open ? `M${f1(x - a)} ${y}V${f1(sy)}${l}${r}V${y}` : `M${f1(x - a)} ${y}V${f1(sy)}${l}${r}V${y}Z`;
  }
  /** An onion dome with ribs, a lotus collar and a finial: r its widest radius, standing on y = 0. */
  function dome(b, x, y, r, o) {
    const h = r * (o.tall ?? 1.18), R = (v) => { const q = -v / h; return q < 0.28 ? r * (0.9 + 0.1 * Math.sin((q / 0.28) * 1.5708)) : r * Math.pow(Math.max(0, Math.cos(((q - 0.28) / 0.72) * 1.5708)), 0.62) * (1 - 0.13 * ss(0.55, 0.95, q)); };
    b.at(x, y, { z: o.z ?? 0 }, () => {
      b.lathe(-h, 0, R, { m: o.m, c: o.c, flat: o.flat ?? 0.8, add: (th, v, cs) => r * 0.028 * Math.cos(th * (o.ribs ?? 14)) * cs * ss(0, 0.2, -v / h) });
      b.lathe(-r * 0.02, r * 0.16, () => r * 0.97, { m: o.m, c: o.c, flat: 0.82, add: (th) => r * 0.02 * Math.cos(th * 24) });
      b.lathe(r * 0.13, r * 0.24, () => r * 1.08, { m: o.m, c: o.trim, flat: 0.82 });
      // lotus at the crown, finial
      b.lathe(-h - r * 0.1, -h + r * 0.1, (v) => r * (0.2 - 0.9 * Math.abs(v + h) / r * 0.9), { ...GOLDS, z: r * 0.1 });
      b.lathe(-h - r * 0.62, -h - r * 0.05, (v) => { const q = (-v - h) / r; return r * (0.028 + 0.085 * Math.exp(-(((q - 0.17) / 0.055) ** 2)) + 0.055 * Math.exp(-(((q - 0.32) / 0.04) ** 2)) + 0.03 * Math.exp(-(((q - 0.43) / 0.03) ** 2))) * (q > 0.5 ? (0.62 - q) / 0.12 : 1); }, { ...GOLDS, z: r * 0.12 });
    });
  }
  /** A chhatri: a domed pavilion on slim columns. */
  function chhatri(b, x, y, w, o) {
    const h = w * 0.8, z = o.z ?? 0;
    b.at(x, y, { z }, () => {
      b.piece(foils(0, 0, w * 0.86, h, 3, 0.4), { h: 0.2, z: 0.5, m: [0, 0.9, 0], c: o.dark, emit: o.lamp ?? 0.35, glow: (u, v) => (o.lamp ?? 0.35) * (0.45 + 0.8 * ss(-h, 0, v)) });
      b.piece(rect(-w * 0.52, -h, w * 1.04, h) + [-1, 0, 1].map((i) => foils(i * w * 0.31, 0, w * 0.25, h * 0.86, 2, 0.4)).join(""), { h: w * 0.06, r: w * 0.03, z: w * 0.12, m: o.m, c: o.c });
      for (const k of [-0.47, -0.155, 0.155, 0.47]) b.at(k * w, 0, () => b.lathe(-h, 0, (v) => w * 0.035 * (v > -h * 0.12 || v < -h * 0.84 ? 1.6 : 1), { m: o.m, c: o.c, z: w * 0.15 }));
      b.piece(`M${-w * 0.7} ${-h + w * 0.05}L${-w * 0.52} ${-h - w * 0.09}H${w * 0.52}L${w * 0.7} ${-h + w * 0.05}Z`, { h: w * 0.05, r: w * 0.03, z: w * 0.26, m: o.m, c: o.trim, add: (u, v) => (v + h) * 0.9 });
      b.piece(rect(-w * 0.55, -w * 0.06, w * 1.1, w * 0.1), { h: w * 0.04, r: w * 0.02, z: w * 0.18, m: o.m, c: o.trim });
      dome(b, 0, -h - w * 0.17, w * 0.42, { ...o, z: w * 0.02, ribs: 12 });
    });
  }

  /* ---- the palace: 1200 x 800, standing on y = 800 ---- */
  function palace(b, o) {
    const st = { m: "stone", c: sand(o.stone, o.dark) }, tr = { m: "stone", c: sand(o.trim, o.stone) }, both = { m: "stone", c: st.c, trim: tr.c, dark: "#FF8E2C", lamp: o.lamp * 0.5 };
    let id = 0;
    const lit = () => { const r = rnd(id++, 5); return o.lamp * (r < 0.14 ? 0.12 : 0.62 + 0.5 * r); };
    const win = (x, y, w, h, z, style = 0) => {
      const e = lit();
      b.piece(foils(x, y + 2, w * 1.32, h * 1.17, 3), { ...tr, h: w * 0.12, r: w * 0.07, z });
      b.piece(foils(x, y, w, h, 3), { mode: "over", h: 0.1, z: z - w * 0.16, m: [0, 0.9, 0], c: "#FF8E2C", glow: (u, v) => 0.62 * e * (0.5 + 0.75 * ss(y - h, y - h * 0.15, v)) * (1 - 0.35 * Math.abs(u - x) / w) });
      if (style !== 1) { // shutters of pierced stone
        const g = w / 5; let d = ""; for (let i = -2; i <= 2; i++) d += `M${f1(x + i * g)} ${y - h * 0.72}V${y}`; for (let j = 0; j < 5; j++) d += `M${x - w / 2} ${f1(y - j * g * 1.35)}H${x + w / 2}`;
        b.piece(d, { w: w * 0.055, h: w * 0.05, z: z - w * 0.06, ...st });
      }
      b.piece(rect(x - w * 0.8, y, w * 1.6, w * 0.16), { ...tr, h: w * 0.16, r: w * 0.06, z });
    };
    const merlons = (x, y, w, z, m = 24) => { const n = Math.round(w / m), s = w / n; for (let i = 0; i < n; i++) { const a = x + (i + 0.14) * s, c = s * 0.72; b.piece(`M${f1(a)} ${y + 2}V${f1(y - s * 0.5)}Q${f1(a)} ${f1(y - s * 0.85)} ${f1(a + c / 2)} ${f1(y - s * 1.15)}Q${f1(a + c)} ${f1(y - s * 0.85)} ${f1(a + c)} ${f1(y - s * 0.5)}V${y + 2}Z`, { ...tr, h: 4, r: 3, z }); } };
    const eave = (x, y, w, z, d = 16) => { b.piece(`M${x} ${y}H${x + w}L${x + w + d * 0.8} ${y + d}H${x - d * 0.8}Z`, { ...tr, h: 3, r: 2, z: z + 4, add: (u, v) => (v - y) * 1.1 }); for (let i = 0; i <= w / 22; i++) b.piece(rect(x + 2 + i * ((w - 8) / Math.round(w / 22)), y + d, 5, 9), { ...st, h: 6, r: 2, z: z + 2 }); };
    const wall = (x, y, w, h, z) => { b.piece(rect(x, y, w, h), { ...st, h: 3, r: 2, z }); b.piece(rect(x - 2, y, w + 4, 7), { ...tr, h: 4, r: 2, z: z + 3 }); b.piece(rect(x - 2, y + 14, w + 4, 3), { ...tr, h: 3, r: 1.5, z: z + 2 }); };
    const T = 800;
    // wings
    for (const s of [0, 1]) { const X = (x) => (s ? 1200 - x : x), L = (x, w) => (s ? 1200 - x - w : x);
      wall(L(22, 238), 478, 238, 322, 8); merlons(L(22, 238), 478, 238, 9); eave(L(22, 238), 604, 238, 11); 
      for (const x of [70, 128, 186]) { win(X(x), 584, 32, 66, 11); win(X(x), 760, 36, 88, 11, 1); }
      chhatri(b, X(66), 460, 74, { ...both, z: 10 }); chhatri(b, X(176), 462, 58, { ...both, z: 10 });
    }
    // the main block
    wall(285, 348, 630, 452, 30); merlons(285, 348, 630, 32); eave(285, 480, 630, 33); eave(285, 622, 630, 33);
    for (const x of [352, 414]) for (const X of [x, 1200 - x]) { win(X, 462, 32, 66, 33); win(X, 602, 36, 78, 33); win(X, 768, 40, 98, 33, 1); }
    dome(b, 382, 326, 46, { ...both, z: 34 }); dome(b, 818, 326, 46, { ...both, z: 34 });
    for (const x of [382, 818]) b.piece(rect(x - 46, 326, 92, 24), { ...st, h: 4, r: 3, z: 40 });
    // round towers
    for (const x of [270, 930]) {
      b.at(x, 0, () => { b.lathe(306, 800, () => 41, { ...st, z: 30, flat: 0.8, add: (th, v) => (Math.abs(v - 312) < 6 || Math.abs(v - 476) < 7 || Math.abs(v - 618) < 7 || Math.abs(v - 786) < 12 ? 4 : 0) + 0.7 * Math.cos(th * 16) * (v > 640 && v < 770 ? 1 : 0) }); });
      for (const [y, h] of [[452, 74], [592, 80], [758, 92]]) win(x, y, 26, h, 64);
      b.at(x, 0, () => b.lathe(292, 312, (v) => 41 + (312 - v) * 0.6, { ...tr, z: 30, flat: 0.8 }));
      chhatri(b, x, 294, 92, { ...both, z: 44 });
    }
    // the tall centre
    wall(452, 214, 296, 586, 74); merlons(452, 214, 296, 76, 27);
    for (const y of [340, 484]) eave(440, y, 320, 80, 18);
    for (const x of [500, 552]) for (const X of [x, 1200 - x]) { win(X, 326, 30, 62, 78); win(X, 470, 34, 80, 78); }
    // two hanging balconies (jharokhas)
    for (const [y, w, h] of [[326, 58, 78], [470, 66, 92]]) {
      b.piece(rect(600 - w * 0.68, y - h * 1.1, w * 1.36, h * 1.2), { ...st, h: 5, r: 3, z: 92 }); win(600, y, w * 0.78, h, 100, 1);
      b.piece(`M${600 - w * 0.86} ${y - h * 1.06}L${600 - w * 0.6} ${y - h * 1.3}H${600 + w * 0.6}L${600 + w * 0.86} ${y - h * 1.06}Z`, { ...tr, h: 4, r: 3, z: 100, add: (u, v) => 0.6 * (v - y + h * 1.3) });
      b.piece(rect(600 - w * 0.78, y, w * 1.56, 9), { ...tr, h: 6, r: 3, z: 104 }); for (let i = 0; i < 7; i++) b.at(600 - w * 0.6 + i * w * 0.2, 0, () => b.lathe(y - 15, y + 1, (v) => 2.2 + 1.3 * Math.sin((v - y) * 0.4), { ...tr, z: 104 })); b.piece(rect(600 - w * 0.74, y - 18, w * 1.48, 4), { ...tr, h: 4, r: 2, z: 105 });
      b.piece(`M${600 - w * 0.7} ${y + 9}H${600 + w * 0.7}Q${600 + w * 0.4} ${y + 24} ${600} ${y + 30}Q${600 - w * 0.4} ${y + 24} ${600 - w * 0.7} ${y + 9}Z`, { ...st, h: 14, z: 86 });
    }
    chhatri(b, 492, 204, 56, { ...both, z: 78 }); chhatri(b, 708, 204, 56, { ...both, z: 78 });
    b.at(600, 0, () => b.lathe(166, 214, () => 84, { ...st, z: 50, flat: 0.7, add: (th) => (Math.abs(Math.cos(th * 9)) > 0.5 ? 1.6 : 0) })); 
    dome(b, 600, 158, 88, { ...both, z: 50, ribs: 18 });
    // the gate
    b.piece(rect(486, 508, 228, 292), { ...st, h: 5, r: 4, z: 92 }); b.piece(rect(486, 508, 228, 8), { ...tr, h: 5, r: 3, z: 95 });
    b.piece(foils(600, 800, 186, 270, 5), { ...tr, h: 6, r: 4, z: 98 }); b.piece(foils(600, 800, 160, 246, 5), { ...st, h: 3, r: 3, z: 90, mode: "over" });
    b.piece(foils(600, 800, 132, 220, 5), { mode: "over", z: 76, h: 0.1, m: [0, 0.9, 0], c: "#FF9A3A", glow: (u, v) => 0.62 * o.lamp * (0.4 + 0.9 * ss(600, 790, v)) * (1.15 - Math.abs(u - 600) / 90) });
    b.piece(foils(600, 800, 62, 150, 4), { mode: "over", z: 77, h: 1, m: [0, 0.9, 0], c: "#FFC065", emit: o.lamp * 1 });
    b.piece(foils(600, 800, 82, 172, 4, 0.42, { open: 1 }), { w: 5, h: 5, z: 78, ...tr });
    for (const x of [508, 692]) { b.piece(circle(x, 556, 13), { ...tr, h: 4, r: 3, z: 97 }); for (let i = 0; i < 8; i++) b.at(x, 556, { rot: i * 45, z: 100 }, () => b.piece(petal(11, 6), { ...tr, h: 2 })); }
    // the steps to the water
    for (const [i, w] of [250, 300, 356, 420, 490].entries()) b.piece(rect(600 - w / 2, 758 + i * 9, w, 10), { ...tr, h: 3, r: 2, z: 104 + i * 9 });
    b.piece(rect(0, 788, 1200, 12), { ...tr, h: 3, r: 2, z: 96 });
    b.grain(0.16, 1.4);
  }

  /* ---- ornament ---- */
  /** A curling stem: from (x, y), r wide, `turns` round, inwards. */
  const curl = (x, y, r, a0, turns, dir = 1) => { let d = ""; for (let i = 0; i <= 40; i++) { const t = i / 40, a = a0 + dir * turns * 6.2832 * t, q = r * Math.pow(1 - t, 0.8); d += (i ? "L" : "M") + f1(x + Math.cos(a) * q) + " " + f1(y + Math.sin(a) * q); } return d; };
  /** Leaves either side of a stem, smaller towards its end. */
  function vine(b, path, o) {
    const pts = along(path, o.gap ?? 9, o.off ?? 4), w = o.w ?? 1.8;
    b.piece(path, { w, h: w * 0.7, z: o.z ?? 0, m: o.sm ?? o.m, c: o.stem ?? o.c, metal: o.stemMetal });
    pts.forEach((p, i) => { const q = 1 - (o.taper ?? 0.45) * (i / pts.length), sd = i % 2 ? 1 : -1; leaf(b, p.x, p.y, (p.a * 180) / Math.PI + 90 + sd * (o.open ?? 48), (o.l ?? 12) * q, (o.lw ?? 6) * q, { z: (o.z ?? 0) + (o.lz ?? 0.4), m: o.m, plain: o.flat, c: o.c, c2: o.c2, h: o.h, lift: o.lift ?? 1.5 }); });
  }
  /** A row of standing lotus petals (the oldest border there is): from x0 to x1 on y, h high; up = 1 points up. */
  function petals(b, x0, x1, y, w, h, o) {
    const n = Math.round((x1 - x0) / w), s = (x1 - x0) / n, up = o.up ?? 1;
    for (let k = 0; k < 2; k++) for (let i = -1; i <= n; i++) {
      const x = x0 + (i + (k ? 0.5 : 1)) * s, a = s * (k ? 0.5 : 0.42);
      b.at(x, y, { sy: up, z: (o.z ?? 0) + k * h * 0.12 }, () => { const d = `M${f1(-a)} 0C${f1(-a * 1.1)} ${f1(-h * 0.55)} ${f1(-a * 0.5)} ${f1(-h * 0.8)} 0 ${f1(-h * (k ? 0.94 : 1))}C${f1(a * 0.5)} ${f1(-h * 0.8)} ${f1(a * 1.1)} ${f1(-h * 0.55)} ${f1(a)} 0Z`; b.piece(d, { m: o.m, c: o.c, h: h * 0.13, r: h * 0.11, add: (u, v) => h * (0.2 * Math.pow(Math.max(0, -v / h), 1.6) - 0.05 * Math.exp(-Math.abs(u) / (a * 0.1))) });
        if (k && o.gold) b.at(0, -h * 0.05, { s: 0.52, z: h * 0.13 }, () => b.piece(d, { ...GOLDS, h: h * 0.05, r: h * 0.08, add: (u, v) => h * 0.36 * Math.pow(Math.max(0, -v / h), 1.6) })); });
    }
  }
  /** Marigolds, mogra and mango leaves threaded along a path. */
  function toran(b, path, r, o = {}) {
    const pts = along(path, r * 1.62), z = o.z ?? 0;
    pts.forEach((p, i) => {
      const k = i % 9, nx = Math.cos(p.a + 1.5708), ny = Math.sin(p.a + 1.5708);
      if (k === 4) { for (const sd of [-1, 1]) for (const da of [-26, 0, 26]) leaf(b, p.x, p.y, (p.a * 180) / Math.PI + (sd > 0 ? 180 : 0) + da, r * (o.leaf ?? 2.5), r * 0.95, { z: z - r * 0.1, lift: r * 0.3 }); }
      void nx; void ny;
      marigold(b, p.x, p.y, r * (0.94 + 0.12 * rnd(i, 2)), { z: z + r * 0.3, c: k === 4 ? MG.ivory : k < 4 ? MG.orange : MG.yellow, rings: r * b.kk() > 26 ? undefined : [[1, 10, 0], [0.68, 8, 0.3], [0.38, 5, 0.5]] });
    });
  }
  /** A small clay lamp with its flame; returns nothing, but remember where it burns. */
  function diya(b, x, y, s, z, flames) {
    b.at(x, y, { s, z }, () => {
      b.lathe(0, 15, (v) => (v < 12 ? 17 * Math.pow(Math.max(0, 1 - Math.pow(v / 13.5, 2)), 0.55) : 6 + (v - 12) * 1.2), { ...BR, z: 4, add: (th, v) => (v > 3 ? 0.6 * Math.max(0, Math.cos(th * 12)) : 0) });
      b.piece("M-18.5 -1Q0 -7 18.5 -1Q0 6 -18.5 -1Z", { ...BR, h: 2, r: 2, z: 20 }); b.piece("M-14 -1Q0 -5 14 -1Q0 3.4 -14 -1Z", { h: 0.3, z: 19.5, mode: "over", m: [0, 0.1, 0.2], c: "#6E3406" });
      flame(b, 0, -1, 0.62, 21);
    });
    flames?.push([x, y - 13 * s, s]);
  }

  /** The palace arcade guests stand in: a wall with cusped openings, columns, a cornice, a carved ledge with lamps. */
  function arcade(b, W, H, o) {
    const c = marble(o.stone, o.vein, 0.02, 0.2), t = marble(o.trim, o.vein, 0.02, 0.16), st = { m: "marble", rough: 0.5, c }, tr = { m: "marble", rough: 0.42, c: t }, { foot, arches } = o, all = rect(-60, -60, W + 120, H + 120);
    const holes = (d) => arches.map((a) => foils(a.x, foot + 60, a.w + d * 2, a.h + 60 + d, a.n ?? 5, a.k ?? 0.4)).join("");
    b.piece(all + holes(17), { ...st, h: 5, r: 4, z: 34 });
    b.piece(all + holes(9), { ...tr, h: 5, r: 4, z: 20 });
    b.piece(all + holes(0), { ...st, h: 5, r: 4, z: 6 });
    for (const a of arches) b.beads(foils(a.x, foot + 40, a.w + 26, a.h + 53, a.n ?? 5, a.k ?? 0.4, { open: 1 }), 2.1, 5.2, { ...GOLDS, z: 24.5 });
    // the cornice
    b.piece(rect(-60, -60, W + 120, 76), { ...tr, h: 6, r: 5, z: 58 }); b.piece(rect(-60, 12, W + 120, 5), { ...GOLDS, h: 2.5, r: 2.5, z: 58 });
    petals(b, 0, W, 17, 26, 24, { up: -1, z: 42, ...tr, gold: true });
    b.beads(`M3 47H${W}`, 2.4, 7.8, { ...tr, z: 38 });
    // spandrels: a lotus rosette and vines
    for (const a of arches) for (const sd of [-1, 1]) {
      const cx = a.x + sd * (a.w / 2 - (a.sx ?? 24)), top = foot - a.h, y = top + (a.sy ?? 26);
      b.at(cx, y, { sx: sd, z: 38 }, () => {
        const R = a.sr ?? 23;
        b.piece(circle(0, 0, R * 1.18), { ...tr, h: 3, r: 2.5 }); b.piece(circle(0, 0, R * 1.03), { ...st, h: 0.5, z: 1, mode: "over" });
        for (let i = 0; i < 12; i++) b.at(0, 0, { rot: i * 30, z: 1.4 }, () => b.piece(petal(R * 0.96, R * 0.44), { ...tr, h: 2.4, add: (u, v) => 2.2 * Math.pow(-v / R, 2) })); for (let i = 0; i < 8; i++) b.at(0, 0, { rot: i * 45 + 22, z: 4 }, () => b.piece(petal(R * 0.6, R * 0.36), { ...GOLDS, h: 2, add: (u, v) => 2 * Math.pow(-v / R, 2) })); gem(b, 0, 0, R * 0.17, 7, o.gem);
        const vo = { ...tr, w: 3, l: R * 0.72, lw: R * 0.36, gap: R * 0.42, z: 1.4, lz: 0.6, flat: true, c: o.trim, stem: o.trim, lift: 3, h: 2.6 };
        if (!a.bare) {
          vine(b, `M${R * 0.75} ${R * 0.95}C${R * 1.5} ${R * 1.9} ${R * 1.05} ${R * 3} ${R * 1.62} ${R * 4.2}`, vo);
          vine(b, curl(R * 0.62, R * 3.1, R * 0.62, 0.2, 1.05, -1), { ...vo, w: 2.4, l: R * 0.4, lw: R * 0.24, gap: R * 0.4 });
          vine(b, `M${-R * 0.95} ${-R * 0.55}C${-R * 1.9} ${-R * 1.25} ${-R * 2.9} ${-R * 0.35} ${-R * 4} ${-R * 0.95}`, vo);
          vine(b, curl(-R * 2.35, R * 0.35, R * 0.6, -1.5, 1.05, -1), { ...vo, w: 2.4, l: R * 0.4, lw: R * 0.24, gap: R * 0.4 });
          for (const [x, y, r] of [[-R * 4.15, -R * 1, 0.42], [R * 1.68, R * 4.45, 0.36], [-R * 2.35, R * 0.35, 0.26], [R * 0.62, R * 3.1, 0.26]]) blossom(b, x, y, R * r, { z: 2.4, c: [o.stone, o.trim], m: "marble" });
        }
      });
    }
    // columns
    for (const x of o.columns) b.at(x, 0, { z: 30 }, () => { const y0 = o.colTop, y1 = foot + 4, r = o.colR ?? 11;
      b.lathe(y0, y1, (v) => { const q = v - y0, e = y1 - v; return r * (q < 7 ? 1.65 : q < 26 ? 1.05 + 0.55 * Math.pow(1 - (q - 7) / 19, 1.5) : e < 8 ? 1.65 : e < 24 ? 1.05 + 0.5 * Math.sin(((24 - e) / 16) * 3.14) : 0.92 + 0.06 * Math.sin(((q - 26) / (y1 - y0 - 50)) * 3.14)); }, { ...tr, flat: 0.95, add: (th, v) => (v - y0 > 28 && y1 - v > 26 ? 0.9 * Math.cos(th * 10) : v - y0 > 7 && v - y0 < 26 ? 1.3 * Math.abs(Math.cos(th * 5)) : 0) });
      for (const v of [y0 + 28, y1 - 26]) b.lathe(v - 2, v + 2, () => r * 1.12, { ...GOLDS });
    });
    // garlands
    for (const a of arches) if (a.garland) {
      const r = o.flower ?? 6.4; toran(b, a.garland, r, { z: 40 });
      const e = flat(a.garland)[0]; for (const [x, y] of [e[0], e[e.length - 1]]) { for (const [dx, l] of [[-5, 26], [0, 34], [5, 26]]) for (let i = 0; i < l / 5; i++) bud(b, x + dx * (0.4 + i * 0.12), y + 8 + i * 5.2, 180, 7.5, { z: 44 }); marigold(b, x, y + 4, r * 1.35, { z: 44, c: MG.ivory }); b.ball(x, y + 50, 3.4, { ...GOLDS, z: 46 }); }
    }
    // the ledge
    b.piece(rect(-60, foot, W + 120, H), { ...st, h: 4, r: 3, z: 44 });
    const n = o.panels ?? Math.round(W / 98), pw = W / n;
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * pw, y = foot + 34, w = pw - 20, h = o.jali ?? 78; if (o.solid?.includes(i)) continue; b.piece(rrect(x - w / 2, y, w, h, 3), { h: 9, r: 1, p: "flat", mode: "cut", ...st, c: o.deep });
      let d = ""; const g = w / 6; for (let r = 0; r < h / g + 1; r++) for (let q = 0; q <= 6; q++) { const px = x - w / 2 + q * g, py = y + r * g * 1; if ((r + q) % 2 === 0 && px <= x + w / 2 - 1 && py <= y + h) d += circle(px, py, g * 0.98); }
      b.at(0, 0, () => { b.piece(d, { w: 2.5, h: 3.6, z: 38, ...tr }); }); b.piece(rrect(x - w / 2 - 3, y - 3, w + 6, h + 6, 4) + rrect(x - w / 2 + 1.5, y + 1.5, w - 3, h - 3, 3), { ...tr, h: 4, r: 3, z: 45 });
    }
    for (let i = 0; i <= n; i++) if (!o.solid || !(o.solid.includes(i) && o.solid.includes(i - 1))) b.piece(rrect(i * pw - 5, foot + 22, 10, (o.jali ?? 78) + 20, 4), { ...tr, h: 5, r: 5, z: 46 });
    b.piece(rect(-60, foot - 8, W + 120, 16), { ...tr, h: 7, r: 6, z: 52 }); b.beads(`M4 ${foot + 13}H${W}`, 2, 6.5, { ...GOLDS, z: 47 }); b.piece(rect(-60, foot + (o.jali ?? 78) + 46, W + 120, 14), { ...tr, h: 6, r: 6, z: 50 });
    if (o.plaque) { const [x, y, w, h] = o.plaque; b.piece(rrect(x - 4, y - 4, w + 8, h + 8, 14), { ...GOLDS, h: 5, r: 4, z: 52 }); b.piece(rrect(x, y, w, h, 11), { h: 3, r: 3, z: 57, mode: "over", m: "marble", c: marble(o.tablet, o.vein, 0.02, 0.35) }); }
  }

  /* ---- cloth and clothes: white, tinted on the page with the couple's own colours ---- */
  const CL = { m: "cloth", c: "#F4F1EC" };
  /** A dupatta over a rail: 90 x 190. */
  function drape(b) {
    const w = (v) => 33 - 5 * Math.sin(ss(0, 60, v) * 3.14) + v * 0.03;
    let d = ""; for (let i = 0; i <= 20; i++) d += (i ? "L" : "M") + f1(45 - w(i * 8.6)) + " " + f1(8 + i * 8.6); for (let i = 20; i >= 0; i--) d += "L" + f1(45 + w(i * 8.6)) + " " + f1(8 + i * 8.6 + 1.6 * Math.sin(i)); d += "Z";
    const fold = (u, v) => { const x = (u - 45) / w(v - 8), q = ss(8, 50, v); return 8.5 * (Math.abs(Math.sin(x * 5.4 + 0.5 + 0.25 * Math.sin(v * 0.03))) * (0.55 + 0.45 * q) + 0.5 * Math.sin(x * 11 + v * 0.02) * q + 0.4 * Math.sin(x * 2.1 + 1)); };
    b.piece(d, { ...CL, h: 5, r: 4, z: 6, add: fold });
    for (const [y, hh] of [[142, 3], [149, 16], [169, 3]]) b.piece(`M10 ${y}H80V${y + hh}H10Z`, { ...GOLDS, rough: 0.42, mode: "paint", h: 0.5, r: 0.6 });
    for (let i = 0; i < 8; i++) b.at(17 + i * 8, 157, () => b.piece("M0 -6C5 -2 4 4 0 6C-4 4 -5 -2 0 -6Z", { mode: "paint", h: 0.9, m: "cloth", c: "#F4F1EC" }));
    for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) b.at(21 + i * 16 + (r % 2) * 8, 34 + r * 23, { s: 0.55 }, () => { for (let k = 0; k < 4; k++) b.at(0, 0, { rot: k * 90 }, () => b.piece(petal(7, 5), { ...GOLDS, rough: 0.4, mode: "paint", h: 0.9 })); });
    for (let i = 0; i < 17; i++) { const x = 12 + i * 4.15; b.piece(`M${x} 178Q${x + 0.8} 184 ${x + 0.3} 189`, { ...GOLDS, rough: 0.45, w: 1.7, h: 1.4, z: 6 }); }
  }
  const hanger = (b, w) => { b.piece(`M0 -16C8 -20 8 -30 0 -30C-6 -30 -8 -25 -6 -21`, { ...GOLDS, w: 2, h: 1.8, z: 6 }); b.piece(`M${-w} 4Q${-w * 0.4} -12 0 -14Q${w * 0.4} -12 ${w} 4`, { ...GOLDS, w: 3.4, h: 3, z: 3 }); };
  const buti = (b, x, y, s, rot = 0) => b.at(x, y, { s, rot }, () => { for (const k of [-34, 0, 34]) b.at(0, 0, { rot: k }, () => b.piece(petal(7, 4), { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 })); b.piece(circle(0, 2, 1.3), { ...GOLDS, mode: "paint", h: 0.8 }); });
  /** A sherwani with a stole: 130 x 215, hung at the top. */
  function sherwani(b) {
    b.at(65, 34, () => {
      hanger(b, 34);
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => b.piece("M24 0C38 3 46 12 48 26C51 52 50 84 47 112L31 111C31 84 31 56 26 36Z", { ...CL, h: 9, r: 9, z: 3, add: (u, v) => 0.9 * Math.sin(v * 0.21 + u * 0.12) * ss(10, 60, v) }));
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => b.piece("M31 104H47.5L47 113H31Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 }));
      b.piece("M-12 -8Q0 -3 12 -8L30 1C34 30 32 56 33 78C38 116 42 140 43 166Q0 176 -43 166C-42 140 -38 116 -33 78C-32 56 -34 30 -30 1Z", { ...CL, h: 11, r: 15, z: 5, add: (u, v) => 3.4 * ss(84, 160, v) * Math.sin(u * 0.32 + 1.2) + 0.7 * Math.sin((v + Math.abs(u)) * 0.13) * ss(55, 75, v) * ss(100, 85, v) });
      b.piece("M0 -4V170", { w: 1.6, h: 1.6, r: 0.8, mode: "cut" });
      b.piece("M-43 158Q0 168 43 158L43.4 167Q0 177 -43.4 167Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.9 }); b.piece("M-7 -5V170H-3.4V-4Z", { ...GOLDS, rough: 0.42, mode: "paint", h: 0.5 });
      b.piece("M-12 -9Q0 -4 12 -9L13 -1Q0 5 -13 -1Z", { ...GOLDS, rough: 0.36, h: 4, r: 3, z: 15 });
      for (let i = 0; i < 8; i++) b.ball(2.6, 10 + i * 12, 2, { ...GOLDS, on: true, z: 1 });
      for (let r = 0; r < 8; r++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) buti(b, s * (13 + k * 11 + (r % 2) * 4 + r * 0.5), 18 + r * 17.5, 0.72);
      // the stole over one shoulder
      b.piece("M14 -6L31 1C33 34 28 70 30 104C31 120 32 134 32 148H13C13 120 15 96 14 70C12 40 10 20 14 -6Z", { m: "cloth", c: "#EFE7DA", h: 6, r: 3, z: 15, add: (u, v) => 1.9 * Math.sin((u - v * 0.02) * 0.95) });
      b.piece("M12.9 132H32.2V136H12.9Z M12.9 139H32.2V146H12.9Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 }); for (let i = 0; i < 7; i++) b.piece(`M${14 + i * 2.8} 148V155`, { ...GOLDS, w: 1.4, h: 1.2, z: 13 });
    });
  }
  /** A lehenga with its blouse and dupatta: 170 x 215. */
  function lehenga(b) {
    b.at(85, 34, () => {
      hanger(b, 30);
      // blouse
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => { b.piece("M20 -1C31 2 38 9 41 22L29 28C27 20 24 15 19 13Z", { ...CL, h: 7, r: 7, z: 4 }); b.piece("M29.6 28.4L41.4 22.4L40 17.6L28.6 23.4Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 }); });
      b.piece("M-13 -6Q0 16 13 -6L25 1C27 14 25 26 24 38Q0 45 -24 38C-25 26 -27 14 -25 1Z", { ...CL, h: 9, r: 9, z: 5, add: (u, v) => 1.6 * Math.exp(-(((Math.abs(u) - 11) / 8) ** 2) - ((v - 21) / 8) ** 2) });
      b.piece("M-24.4 33Q0 40 24.4 33V39Q0 46 -24.4 39Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.9 }); b.piece("M-13 -6Q0 16 13 -6", { ...GOLDS, w: 2.4, h: 2.4, z: 9 }); for (const [x, y] of [[-12, 20], [12, 20], [0, 24], [-18, 10], [18, 10]]) buti(b, x, y, 0.6);
      // skirt
      const top = 52, bot = 172, hw = (v) => 21 + 55 * Math.pow(ss(top - 26, bot + 26, v), 0.86);
      const fold = (u, v) => { const x = u / hw(v), q = ss(top, bot, v); return (2 + 8.5 * q) * Math.abs(Math.sin(x * 8.4 + 0.4)) + 2 * q * Math.sin(x * 15); };
      let d = ""; for (let i = 0; i <= 24; i++) { const v = top + ((bot - top) * i) / 24; d += (i ? "L" : "M") + f1(-hw(v)) + " " + f1(v); } for (let i = 0; i <= 30; i++) { const x = -1 + i / 15; d += "L" + f1(x * hw(bot)) + " " + f1(bot + 8 * (1 - x * x) + 1.5 * Math.cos(x * 16.8)); } for (let i = 24; i >= 0; i--) { const v = top + ((bot - top) * i) / 24; d += "L" + f1(hw(v)) + " " + f1(v); }
      b.piece(d + "Z", { ...CL, h: 9, r: 11, z: 3, add: fold });
      const band = (v, h) => { let q = ""; for (let i = 0; i <= 30; i++) { const x = -1.02 + i * 0.068; q += (i ? "L" : "M") + f1(x * hw(v)) + " " + f1(v + 8 * (1 - x * x) * ss(top, bot, v)); } for (let i = 30; i >= 0; i--) { const x = -1.02 + i * 0.068; q += "L" + f1(x * hw(v + h)) + " " + f1(v + h + 8 * (1 - x * x) * ss(top, bot, v + h)); } b.piece(q + "Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 }); };
      band(top - 1, 8); band(139, 2); band(144, 13); band(161, 3); band(167, 7);
      for (let i = 0; i < 11; i++) { const x = -0.92 + i * 0.184, v = 151; b.at(x * hw(v), v + 8 * (1 - x * x) * 0.9, { rot: x * 14 }, () => b.piece("M0 -5C4.4 -2 3.6 3 0 5C-3.6 3 -4.4 -2 0 -5Z", { mode: "paint", h: 0.9, ...CL })); }
      for (let r = 0; r < 4; r++) { const v = 76 + r * 17, n = 4 + r; for (let i = 0; i < n; i++) { const x = (-1 + (2 * (i + 0.5)) / n) * 0.9; buti(b, x * hw(v), v + 6 * (1 - x * x) * ss(top, bot, v), 0.85, x * 16); } }
      // tassels at the waist
      for (const [x, l] of [[9, 24], [13, 32]]) { b.piece(`M7 57Q${x + 2} ${57 + l * 0.5} ${x} ${57 + l}`, { ...GOLDS, w: 1.2, h: 1.2, z: 17 }); b.ball(x, 57 + l, 2.6, { ...GOLDS, z: 17 }); b.piece(`M${x - 2.4} ${59 + l}L${x - 3.6} ${69 + l}H${x + 3.6}L${x + 2.4} ${59 + l}Z`, { ...GOLDS, rough: 0.45, h: 3, z: 17 }); }
      // dupatta falling from one side of the hanger
      b.piece("M-22 -4C-36 8 -44 34 -48 62C-54 100 -58 128 -58 150L-38 153C-38 126 -36 104 -30 76C-26 48 -20 24 -12 -2Z", { m: "cloth", c: "#EAE4DA", h: 5, r: 3, z: 15, add: (u, v) => 2.2 * Math.sin((u + v * 0.26) * 0.8) });
      b.piece("M-57.6 136L-37.8 139L-37.9 145L-58 142Z M-58 145L-38 148L-38 153L-58 150Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 });
    });
  }
  /** A saree, folded over a hanger: 120 x 215. */
  function saree(b) {
    b.at(60, 34, () => {
      hanger(b, 32);
      const f = (u, v) => 4.6 * Math.abs(Math.sin(u * 0.27 + 0.3)) + 1.4 * Math.sin(u * 0.61 + v * 0.01);
      b.piece("M-38 6Q0 -4 38 6L40 150Q0 156 -40 150Z", { ...CL, h: 5, r: 4, z: 3, add: f });
      b.piece("M-36 4Q0 -7 36 4L34 118Q0 125 -34 118Z", { ...CL, h: 5, r: 4, z: 10, add: (u, v) => f(u * 0.9 + 3, v) });
      for (const s of [-1, 1]) b.piece(`M${s * 36} 4L${s * 29} 1L${s * 27} 120L${s * 34} 119Z`, { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 });
      b.piece("M-40 128Q0 134 40 128V131Q0 137 -40 131Z M-40 135Q0 141 40 135V147Q0 153 -40 147Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 });
      b.piece("M-34 92Q0 99 34 92V95Q0 102 -34 95Z M-34 99Q0 106 34 99V113Q0 120 -34 113Z", { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 });
      for (let i = 0; i < 7; i++) b.at(-24 + i * 8, 109 + 2.6 * Math.cos((i - 3) * 0.5), () => b.piece("M0 -5C4.4 -2 3.6 3 0 5C-3.6 3 -4.4 -2 0 -5Z", { mode: "paint", h: 0.9, ...CL }));
      for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) buti(b, -15 + i * 15 + (r % 2 ? 4 : -4), 20 + r * 19, 0.9);
      for (let i = 0; i < 17; i++) { const x = -38.5 + i * 4.8; b.piece(`M${x} ${151 + 3 * (1 - (x / 40) ** 2)}V161`, { ...GOLDS, w: 1.6, h: 1.4, z: 4 }); }
    });
  }

  /* ---- the reading rooms: ivory marble, gold and inlaid stones ---- */
  /** A spray of flowers set in stone (parchin kari), growing from the corner at 0, 0: about 170 x 190. */
  function spray(b, o) {
    const lf = { m: "leaf", c: "#3A5034", c2: "#8A9C6B", stem: GOLD, sm: "gold", w: 2, l: 19, lw: 8.5, gap: 13, z: 0, lift: 2.4 };
    vine(b, "M10 6C44 16 58 44 92 44C122 44 132 24 160 32", lf); vine(b, "M6 10C16 46 44 60 44 96C44 128 24 142 32 176", { ...lf, off: 9 });
    vine(b, "M44 60C66 66 70 88 90 92", { ...lf, l: 14, lw: 6.5, gap: 10 }); vine(b, "M112 38C124 50 122 64 110 66", { ...lf, l: 9, lw: 4.5, gap: 8, w: 1.4 }); vine(b, "M42 112C54 124 68 122 68 110", { ...lf, l: 9, lw: 4.5, gap: 8, w: 1.4 });
    const fl = (x, y, r, c, z = 4, rot = 0) => blossom(b, x, y, r, { c, z, rot, rings: 2, n: 5 });
    fl(40, 38, 25, o.f1, 6, 10); fl(92, 42, 17, o.f2, 5, 30); fl(43, 92, 18, o.f2, 5, 50); fl(92, 94, 12, o.f1, 4); fl(136, 32, 12, o.f1, 4, 20); fl(33, 140, 13, o.f1, 4, 40);
    for (const [x, y, r] of [[160, 32, 80], [32, 176, 172], [104, 100, 122]]) { bud(b, x, y, r, 12, { z: 3 }); bud(b, x, y, r - 34, 9, { z: 2 }); bud(b, x, y, r + 34, 9, { z: 2 }); }
  }
  /** The rule under a title: a lotus with a vine to each side. 300 x 46. */
  function rule(b, o) {
    for (const sd of [-1, 1]) b.at(150, 28, { sx: sd }, () => { vine(b, "M20 0C48 -9 62 9 90 0C108 -6 118 2 134 0", { m: "gold", c: GOLD, plain: true, flat: true, stem: GOLD, sm: "gold", w: 1.7, l: 11, lw: 5, gap: 9.5, h: 1.3, lift: 1.4, rough: 0.3, taper: 0.6 }); b.ball(139, 0, 2.6, { ...GOLDS }); b.ball(145, 0, 1.6, { ...GOLDS }); });
    lotus(b, 150, 38, 26, { c: [o.f2[1], o.f1[1]] });
  }
  /** A marble moulding with a gold line and a lotus on each corner, cut in nine by the page: 240 x 240, corners 60. */
  function frame(b, o) {
    const m = { m: "marble", c: o.paper }, S = 240, ring = (d, e) => rrect(d, d, S - 2 * d, S - 2 * d, Math.max(2, 20 - d)) + rrect(e, e, S - 2 * e, S - 2 * e, Math.max(2, 20 - e));
    b.piece(ring(8, 32), { ...m, h: 6, r: 5 }); b.piece(ring(9.5, 17), { ...m, h: 4.4, r: 3.75, z: 5 }); b.piece(ring(19.4, 22), { ...GOLDS, h: 2, r: 1.3, z: 5.6 }); b.piece(ring(26, 32), { ...m, h: 3, r: 3, z: 3 });
    for (const [x, y, a] of [[0, 0, 0], [S, 0, 90], [S, S, 180], [0, S, 270]]) b.at(x, y, { rot: a }, () => b.at(30, 30, { rot: 135, z: 5 }, () => {
      b.piece(circle(0, 0, 19), { ...m, h: 3, r: 3, z: 1 });
      for (const [i, q] of [-76, 76, -50, 50, -25, 25, 0].entries()) b.at(0, 9, { rot: q, z: 3.4 + i * 0.5 }, () => b.piece(petal(23 - Math.abs(q) * 0.05, 10.5), { m: "petal", h: 2.4, r: 2.6, c: (u, v) => mix3(o.f2[1], o.f1[1], ss(0.3, 1.05, -v / 23)), add: (u, v) => 3 * Math.pow(Math.max(0, -v / 23), 1.4) })); 
      b.piece(circle(0, 9, 5), { ...GOLDS, h: 3, z: 9 });
    }));
  }
  /** The top or the foot of a marble room: lotus petals over what lies behind. One repeat = 156 wide. */
  function skirt(b, o, W) { // petals up, standing on y = 40; the page fades the rest into its paper
    const m = { m: "marble", c: o.paper }; petals(b, 0, W, 34, 26, 27, { up: 1, z: 4, ...m, gold: true }); b.piece(rect(-60, 32, W + 120, 80), { ...m, h: 5, r: 4, z: 6 }); b.piece(rect(-60, 38.5, W + 120, 2.4), { ...GOLDS, h: 1.4, r: 1.2, z: 10.6 });
  }
  /** A palace window with a balcony and a dome, for the couple's photo: 340 x 520, the opening is foils(170, 438, 226, 290, 5, 0.42). */
  function jharokha(b, o) {
    const m = { m: "marble", c: o.paper }, d = { m: "marble", c: o.paper2 }, X = 170, foot = 418;
    // dome over the eave
    dome(b, X, 74, 40, { ...m, trim: o.paper2, z: 6, tall: 0.92, ribs: 14 }); for (const s of [-1, 1]) { dome(b, X + s * 104, 80, 17, { ...m, trim: o.paper2, z: 6, tall: 0.95, ribs: 10 }); }
    b.piece(rect(X - 128, 80, 256, 14), { ...m, h: 5, r: 4, z: 10 }); petals(b, X - 126, X + 126, 81, 14, 11, { ...m, z: 14, up: 1 });
    b.piece(`M${X - 132} 92H${X + 132}L${X + 156} 116H${X - 156}Z`, { ...m, h: 4, r: 3, z: 14, add: (u, v) => (v - 92) * 0.9 }); b.piece(`M${X - 154} 114H${X + 154}`, { w: 4, h: 3, z: 37, ...GOLDS });
    for (let i = 0; i < 13; i++) b.piece(rrect(X - 126 + i * 20.4, 117, 8, 16, 3), { ...m, h: 9, r: 4, z: 12 });
    // wall
    const wall = rect(X - 134, 116, 268, 306);
    b.piece(wall + foils(X, foot + 20, 262, 310, 5, 0.42), { ...d, h: 5, r: 3, z: 14 }); b.piece(rect(X - 131, 120, 262, 300) + foils(X, foot + 20, 244, 300, 5, 0.42), { ...m, h: 5, r: 4, z: 6 }); b.piece(rect(X - 128, 124, 256, 296) + foils(X, foot + 20, 226, 290, 5, 0.42), { ...d, h: 4, r: 3 });
    b.beads(foils(X, foot + 20, 253, 305, 5, 0.42, { open: 1 }), 1.8, 4.6, { ...GOLDS, z: 9.6 });
    // stones inlaid in the spandrels
    for (const s of [-1, 1]) b.at(X + s * 100, 150, { sx: s, z: 19 }, () => { vine(b, "M4 8C10 24 13 36 18 58", { m: "leaf", c: "#41583A", c2: "#93A673", stem: GOLD, sm: "gold", w: 1.6, l: 11, lw: 5, gap: 9 }); vine(b, "M-8 -4C-24 -12 -40 0 -60 -8", { m: "leaf", c: "#41583A", c2: "#93A673", stem: GOLD, sm: "gold", w: 1.6, l: 11, lw: 5, gap: 9 }); blossom(b, 0, 0, 13, { c: o.f1, z: 2, rings: 2 }); blossom(b, -62, -9, 6, { c: o.f2, z: 1 }); blossom(b, 19, 60, 6, { c: o.f2, z: 1 }); });
    // columns
    for (const s of [-1, 1]) b.at(X + s * 134, 0, { z: 12 }, () => { const y0 = 134, y1 = 422, r = 9; b.lathe(y0, y1, (v) => { const q = v - y0, e = y1 - v; return r * (q < 6 ? 1.6 : q < 22 ? 1.05 + 0.5 * Math.pow(1 - (q - 6) / 16, 1.5) : e < 7 ? 1.6 : e < 22 ? 1.05 + 0.45 * Math.sin(((22 - e) / 15) * 3.14) : 0.95); }, { ...m, add: (th, v) => (v - y0 > 24 && y1 - v > 24 ? 0.8 * Math.cos(th * 9) : 0) }); for (const v of [y0 + 24, y1 - 24]) b.lathe(v - 1.8, v + 1.8, () => r * 1.12, GOLDS); });
    // the balcony
    b.piece(rect(X - 152, foot, 304, 10), { ...m, h: 7, r: 4, z: 32 }); b.piece(rect(X - 146, foot + 10, 292, 42), { ...d, h: 3, r: 2, z: 22 });
    for (let i = 0; i < 9; i++) { const w = 29, x = X - 139 + i * 31; b.piece(rrect(x, foot + 14, w, 34, 3) + foils(x + w / 2, foot + 46, w * 0.74, 28, 2, 0.45), { ...m, h: 4, r: 3, z: 25 }); for (let k = 0; k < 4; k++) b.at(x + w / 2, foot + 34, { rot: k * 90, z: 25 }, () => b.piece(petal(8, 6), { ...GOLDS, h: 2 })); }
    b.piece(rect(X - 152, foot + 50, 304, 10), { ...m, h: 7, r: 4, z: 32 }); b.beads(`M${X - 148} ${foot + 55}H${X + 150}`, 1.9, 6, { ...GOLDS, z: 38 });
    b.piece(`M${X - 146} ${foot + 60}H${X + 146}C${X + 110} ${foot + 72} ${X + 60} ${foot + 72} ${X} ${foot + 92}C${X - 60} ${foot + 72} ${X - 110} ${foot + 72} ${X - 146} ${foot + 60}Z`, { ...d, h: 18, z: 12 }); lotus(b, X, foot + 90, 24, { z: 28, c: [o.f2[1], o.f1[1]] });
  }
  /** The place on a map, as an inlaid table top: 340 x 200. */
  function plan(b, o) {
    const m = { m: "marble", rough: 0.3, c: o.paper }; b.piece(rect(-40, -40, 420, 280), { ...m, h: 0, p: "flat", z: 4 });
    const jade = (a) => ({ m: "marble", rough: 0.22, c: (u, v) => mix3(a, "#DCE6CC", 0.45 * fbm(u * 0.05, v * 0.05)), h: 1.2, r: 1.4, z: 4 });
    const plots = ["M-20 -20H62L48 44H-20Z", "M78 -20H160L152 36L62 46Z", "M176 -20H262L256 30L168 36Z", "M280 -20H380V40L272 32Z", "M-20 60H46L34 128H-20Z", "M60 60L150 50L142 118L48 128Z", "M288 46L380 54V128L276 112Z", "M-20 144H32L22 230H-20Z", "M46 144L138 132L130 230H36Z", "M154 132L176 134L262 124L270 230H146Z", "M284 126L380 144V230H290Z"];
    plots.forEach((d, i) => b.piece(d, i % 3 === 1 ? jade(o.map) : i % 3 === 2 ? { ...m, h: 1.2, r: 1.4, z: 4, c: o.paper2 } : jade("#B9C7A4")));
    b.piece("M166 50L274 44L262 110L176 120L158 118Z", { ...jade(o.map), h: 1.4 });
    for (const d of ["M-20 52L70 52L166 43L268 38L380 47", "M-20 136L40 136L146 125L268 117L380 136", "M70 -20L54 52L40 136L28 230", "M168 -20L158 43L148 125L138 230", "M271 -20L264 38L278 117L278 230"]) b.piece(d, { w: 2.6, h: 1.3, z: 4.4, ...GOLDS, rough: 0.34 });
    // trees
    for (let i = 0; i < 46; i++) { const x = 340 * rnd(i, 1), y = 200 * rnd(i, 2), near = Math.hypot(x - 214, y - 84) < 38; if (near) continue; const q = b.peek(x, y); if (q < 5) continue; b.ball(x, y, 3 + 3 * rnd(i, 3), { m: "leaf", rough: 0.6, z: 4, c: mix3("#4C6540", "#8FA56C", rnd(i, 4)), flat: 0.9, add: (th, v, cs) => 0.7 * Math.cos(th * 7) * Math.sin(v * 2.4) }); }
    // the venue: a small lotus medallion, and a brass pin
    b.piece(circle(214, 84, 27), { ...m, h: 2.4, r: 2.4, z: 5 }); b.piece(circle(214, 84, 23.5), { ...GOLDS, w: 1.8, h: 1.6, z: 7 });
    for (let i = 0; i < 12; i++) b.at(214, 84, { rot: i * 30, z: 7 }, () => b.piece(petal(20, 8.5), { m: "petal", h: 1.8, c: (u, v) => mix3(o.f2[1], o.f1[1], ss(0.3, 1, -v / 20)), add: (u, v) => 1.6 * Math.pow(-v / 20, 2) }));
    b.at(214, 84, { z: 10 }, () => { b.piece("M0 0C-5 -14 -19 -24 -19 -40C-19 -52 -10 -59 0 -59C10 -59 19 -52 19 -40C19 -24 5 -14 0 0Z", { h: 15, m: [0, 0.18, 0.3], c: o.f1[1], z: 6 }); b.piece(circle(0, -40, 9.5), { ...GOLDS, h: 4, z: 19 }); b.piece(circle(0, -40, 6), { h: 2, z: 21.5, mode: "over", m: "marble", c: "#FFF8EA" }); });
  }
  /** A brass rail for clothes: 380 x 30. */
  function rail(b) {
    b.at(190, 13, { rot: 90 }, () => b.lathe(-172, 172, () => 4.2, { ...GOLDS, z: 6 }));
    for (const s of [-1, 1]) { b.at(190 + s * 172, 13, { rot: s * 90 }, () => b.lathe(-15, 6, (v) => (v < -9 ? 3 + 3 * ss(-15, -11, v) * ss(-9, -11, v) + 0.4 : v < -3 ? 6.5 : 5.2), { ...GOLDS, z: 6 })); b.piece(circle(190 + s * 150, 13, 7), { ...GOLDS, h: 3, r: 3, z: 0 }); }
  }
  ICON.letter = (b) => {
    const pa = (c) => ({ m: "cloth", rough: 0.62, c: (u, v) => mix3(c, "#E9D9BC", 0.3 * fbm(u * 0.4, v * 0.4)) });
    b.at(100, 108, { rot: -5 }, () => {
      b.piece(rect(-62, -74, 124, 96), { ...pa("#FFFAF0"), h: 2, r: 1.5, z: 4 }); b.piece(rect(-56, -68, 112, 84) + rect(-54, -66, 108, 80), { ...GOLDS, h: 0.8, r: 0.6, z: 6 });
      for (let i = 0; i < 3; i++) b.piece(`M${-36 + i * 6} ${-46 + i * 10}H${36 - i * 6}`, { w: 1.6, h: 0.6, z: 5.6, ...GOLDS });
      b.piece(rrect(-74, -34, 148, 96, 4), { ...pa("#F3E3C6"), h: 3, r: 2.5, z: 0 }); 
      b.piece("M-74 -32L-4 26Q0 29 4 26L74 -32V58Q74 62 70 62H-70Q-74 62 -74 58Z", { ...pa("#F6E8CE"), h: 2.4, r: 2, z: 8 }); b.piece("M-72 60L-6 12Q0 8 6 12L72 60Z", { ...pa("#FBF0DB"), h: 2.4, r: 2, z: 11 }); b.piece("M-67 56L-5 15.6Q0 12 5 15.6L67 56", { ...GOLDS, w: 1.3, h: 0.8, z: 13 });
      // the seal
      const wax = { m: [0, 0.24, 0.35], c: "#7C0E20" }; let d = ""; for (let i = 0; i <= 60; i++) { const a = (i / 60) * 6.2832, r = 20 + 1.6 * Math.sin(a * 5 + 1) + 0.9 * Math.sin(a * 9); d += (i ? "L" : "M") + f1(Math.cos(a) * r) + " " + f1(16 + Math.sin(a) * r); } b.piece(d + "Z", { ...wax, h: 6, r: 5, z: 13 }); b.piece(circle(0, 16, 14.5), { ...wax, mode: "cut", h: 1.8, r: 1.5 }); b.at(0, 24, { z: 17 }, () => { for (const [i, q] of [-70, 70, -46, 46, -22, 22, 0].entries()) b.at(0, 0, { rot: q, z: i * 0.3 }, () => b.piece(petal(17 - Math.abs(q) * 0.05, 7.4), { ...wax, h: 1.8, c: "#971A2C" })); });
    });
    leaf(b, 42, 172, -70, 38, 15); leaf(b, 62, 182, -100, 30, 12); marigold(b, 56, 170, 15, { z: 10 }); marigold(b, 82, 178, 11, { z: 8, c: MG.ivory });
  };

  window.ART = { rail, spray, rule, frame, skirt, jharokha, plan, curl, vine, petals, toran, diya, arcade, drape, sherwani, lehenga, saree, marble, sand, foils, dome, chhatri, palace, ICON, MG, gem, petal, leaf, marigold, bud, blossom, lotus, flame, GOLDS, BR, ellipse, f1 };
}

/* ================================================================== *
 * What is rendered
 * ================================================================== */
function jobs() {
  /* The four palettes: sky and water as in lib/templates/art/sandhya-mahal.tsx, the stone, and the light on it. */
  window.PAL = {
    sandhya: { room: { paper: '#F8F0E4', stone: '#ECDCC5', shade: '#DBC3A6', vein: '#B08A6A', f1: ['#4E0714', '#A32237'], f2: ['#E3A64A', '#FBE3B4'], map: '#7E9A74' }, id: 's', arch: { stone: '#D3A08C', trim: '#EFD0BA', vein: '#8E4A56', deep: '#6E2F48', gem: '#8E0F24', tablet: '#FBF1E2' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.25, 0.85, 0.62], top: [0.34, 0.24, 0.5], bot: [0.62, 0.3, 0.26], front: [0.24, 0.14, 0.27], glow: 3, rim: 0.5, x: 0.7 }, sky: ["#170F3A", "#41205F", "#93345F", "#E5774F", "#FBC177"], water: ["#A84B5B", "#3A1C4B", "#150D30"], hill: ["#6E2F58", "#4B2450"], stone: { stone: "#CFA592", dark: "#94646C", trim: "#E8CBB6", lamp: 1 }, night: { L: [-0.75, -0.3, 0.42], key: [1.25, 0.66, 0.46], top: [0.2, 0.13, 0.36], bot: [0.42, 0.2, 0.22], front: [0.12, 0.07, 0.17], glow: 3.4, rim: 0.5, x: 0.72 } },
    chandni: { room: { paper: '#F1F4F6', stone: '#E2E6E6', shade: '#C6D0D6', vein: '#7F95A6', f1: ['#0F2C57', '#3F6FA6'], f2: ['#C9A24E', '#F4E6BF'], map: '#7FA0A0' }, id: 'c', arch: { stone: '#B9C6D2', trim: '#DEE6EB', vein: '#6F879C', deep: '#24405C', gem: '#12407A', tablet: '#F5F7F7' }, inside: { L: [-0.5, -0.62, 0.62], key: [0.72, 0.86, 1.02], top: [0.2, 0.32, 0.52], bot: [0.42, 0.3, 0.24], front: [0.11, 0.16, 0.25], glow: 3, rim: 0.4, x: 0.74 }, sky: ["#050B1F", "#0C1E40", "#1B4063", "#47758C", "#9DBFBF"], water: ["#37647C", "#0F2944", "#050D20"], hill: ["#24506A", "#17384F"], stone: { stone: "#C9D3DA", dark: "#93A6B5", trim: "#E8EEF0", lamp: 1 }, night: { L: [-0.7, -0.5, 0.42], key: [0.62, 0.8, 1.02], top: [0.1, 0.17, 0.32], bot: [0.12, 0.14, 0.2], front: [0.05, 0.08, 0.15], glow: 3.4, rim: 0.4, x: 0.74 } },
    gulabi: { room: { paper: '#FCF0EA', stone: '#F0D6CA', shade: '#E2B9AC', vein: '#BC7A80', f1: ['#650428', '#BE2A62'], f2: ['#EBA25A', '#FFE3C0'], map: '#8FA780' }, id: 'g', arch: { stone: '#E79C8E', trim: '#F9D6C6', vein: '#B0506A', deep: '#7E2850', gem: '#A00F4A', tablet: '#FFF3EA' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.4, 0.98, 0.82], top: [0.46, 0.26, 0.42], bot: [0.66, 0.34, 0.32], front: [0.3, 0.17, 0.24], glow: 3, rim: 0.5, x: 0.68 }, sky: ["#4A0B36", "#93164F", "#D34270", "#F48E84", "#FFD3A8"], water: ["#D9647B", "#7C2050", "#360A2A"], hill: ["#A83C66", "#7C2453"], stone: { stone: "#E08F7E", dark: "#B4566A", trim: "#F6D2BE", lamp: 1 }, night: { L: [-0.75, -0.35, 0.45], key: [1.55, 0.86, 0.66], top: [0.36, 0.15, 0.3], bot: [0.5, 0.22, 0.24], front: [0.18, 0.08, 0.14], glow: 3.4, rim: 0.5, x: 0.72 } },
    subah: { room: { paper: '#FBF5EA', stone: '#F0E1CB', shade: '#E0CAAC', vein: '#B98E6E', f1: ['#6E0F26', '#C44A56'], f2: ['#E8964E', '#FFE2BC'], map: '#8CA37C' }, id: 'm', day: 1, arch: { stone: '#F1DEC8', trim: '#FBF1E3', vein: '#C99E82', deep: '#A8745E', gem: '#A5213F', tablet: '#FFFBF3' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.7, 1.42, 1.12], top: [0.55, 0.52, 0.56], bot: [0.62, 0.46, 0.38], front: [0.4, 0.35, 0.34], glow: 2.6, rim: 0.4, x: 0.6 }, sky: ["#FFF3E2", "#FEE6CF", "#FBD0B4", "#F6B296", "#FBDDB4"], water: ["#F3B79E", "#DE9A8C", "#B96F70"], hill: ["#E3A08D", "#CF8580"], stone: { stone: "#F2DCC4", dark: "#D9B496", trim: "#FBF0E0", lamp: 0.34 }, night: { L: [-0.75, -0.42, 0.5], key: [2.1, 1.6, 1.16], top: [0.5, 0.44, 0.52], bot: [0.6, 0.4, 0.34], front: [0.3, 0.24, 0.26], glow: 2.2, rim: 0.4, x: 0.6 } },
  };
  const { Board, light } = window.S, { ICON } = window.ART, J = {};
  for (const n of Object.keys(ICON)) J["icon-" + n] = { q: 0.82, run: async (draft) => { const b = new Board(200, 200, 1.2, 3); b.at(100, 100, { s: 0.93 }, () => b.at(-100, -100, () => ICON[n](b))); b.grain(); return light(b, {}, draft ? 8 : 40); } };
  const { palace } = window.ART, PAL = window.PAL;
  const memo = {};
  /** The lit palace, a cut-out: 1200 x 1000 units, its foot at y = 1000. */
  const castle = (p, k, spp) => (memo[p + k] ??= (async () => { const b = new Board(1200, 1000, k, 2); b.at(0, 200, () => palace(b, PAL[p].stone)); return light(b, { ...PAL[p].night, sh: 0 }, spp); })());
  for (const p of Object.keys(PAL)) J["palace-" + p] = { q: 0.8, test: true, run: (draft) => castle(p, draft ? 0.8 : 1, draft ? 6 : 30) };

  /* ---- painted: sky, hills, water ---- */
  const { rnd, fbm, ss, mix, clamp } = window.S, { arcade, foils, diya, drape, sherwani, lehenga, saree } = window.ART;
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext("2d")]; };
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, col + Math.round(255 * Math.pow(1 - i / 10, 2.6)).toString(16).padStart(2, "0")); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  /** The evening: hor = the waterline, o.castle stands at o.cx, o.cw wide. Units are pixels. */
  function evening(W, H, hor, P, o) {
    const [c, g] = canvas(W, H), u = o.u, day = P.day;
    const G = (y0, y1, cols, at) => { const q = g.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => q.addColorStop(at ? at[i] : i / (cols.length - 1), k)); return q; };
    g.fillStyle = G(0, hor, P.sky, o.at ?? [0, 0.36, 0.66, 0.9, 1]); g.fillRect(0, 0, W, hor + 1);
    // the last light behind the hills
    g.globalCompositeOperation = "screen"; glow(g, o.sun ?? W / 2, hor - 20 * u, 300 * u, day ? "#FFF0C8" : P.sky[4], day ? 0.8 : 0.5); g.globalCompositeOperation = "source-over";
    // thin cloud, from noise
    { const w = Math.ceil(W / 4), h = Math.ceil(hor / 4), [k, kg] = canvas(w, h), im = kg.createImageData(w, h), a = [1, 3, 5].map((i) => parseInt(P.sky[day ? 0 : 4].slice(i, i + 2), 16)), z = 4 / u;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = y / h, n = fbm(x * z * 0.007 + 3, y * z * 0.034 + f * 2, 5), q = ss(0.5, 0.74, n) * ss(0.2, 0.75, f) * (1 - 0.6 * ss(0.85, 1, f)); const i = (y * w + x) * 4; im.data[i] = a[0]; im.data[i + 1] = a[1]; im.data[i + 2] = a[2]; im.data[i + 3] = 150 * q * (day ? 1 : 0.8); }
      kg.putImageData(im, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(k, 0, 0, W, hor); }
    if (!day) for (let i = 0; i < (W * hor) / (u * u) / 900; i++) { const x = rnd(i, 1) * W, y = Math.pow(rnd(i, 2), 1.3) * hor * 0.72, r = (0.35 + Math.pow(rnd(i, 3), 5) * 0.95) * u; g.fillStyle = "#fff"; g.globalAlpha = (0.25 + 0.65 * rnd(i, 4)) * (1 - y / hor); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (r > 1.12 * u) { g.globalCompositeOperation = "screen"; glow(g, x, y, r * 6, "#FFE9C8", 0.5); g.globalCompositeOperation = "source-over"; } }
    g.globalAlpha = 1;
    if (o.moon) { const [x, y, r] = o.moon; g.globalCompositeOperation = "screen"; glow(g, x, y, r * 7, day ? "#FFF6D8" : "#F6E3BE", 0.55); g.globalCompositeOperation = "source-over"; const q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, "#FFFDF4"); q.addColorStop(1, "#F2DFB8"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#C9B08A"; for (let i = 0; i < 9; i++) { g.globalAlpha = 0.13; g.beginPath(); g.arc(x + (rnd(i, 7) - 0.5) * r * 1.2, y + (rnd(i, 8) - 0.5) * r * 1.2, r * (0.08 + rnd(i, 9) * 0.2), 0, 7); g.fill(); } g.globalAlpha = 1; }
    // hills, each ridge nearer and darker
    [[70, 0.0032, 0.42, 0], [46, 0.006, 0.7, 40], [26, 0.011, 1, 90]].forEach(([h, f, a, s], k) => { g.beginPath(); g.moveTo(0, hor); for (let x = 0; x <= W; x += 2) g.lineTo(x, hor - (h * (0.25 + 1.25 * fbm((x / u) * f + s, k * 7 + 1, 5)) - 4) * u * (o.hills ?? 1)); g.lineTo(W, hor); g.closePath(); g.fillStyle = G(hor - h * 1.3 * u, hor + h * 0.35 * u, [P.hill[k ? 1 : 0], P.sky[3]], [0.2, 1]); g.globalAlpha = a; g.fill(); }); g.globalAlpha = 1;
    g.fillStyle = G(hor - 34 * u, hor, [P.sky[4] + "00", P.sky[4] + "66"]); g.fillRect(0, hor - 34 * u, W, 34 * u);
    // the palace, its light on the air
    let cast = null, ch = 0;
    if (o.castle) {
      ch = (o.cw * o.castle.height) / o.castle.width; const [k, kg] = canvas(o.cw, ch); kg.imageSmoothingQuality = "high"; kg.drawImage(o.castle, 0, 0, o.cw, ch);
      kg.globalCompositeOperation = "source-atop"; const q = kg.createLinearGradient(0, ch * 0.2, 0, ch); q.addColorStop(0, P.sky[day ? 1 : 1] + (day ? "00" : "88")); q.addColorStop(0.75, P.sky[2] + "00"); kg.fillStyle = q; kg.fillRect(0, 0, o.cw, ch);
      cast = k; g.globalCompositeOperation = "screen"; glow(g, o.cx, hor - ch * 0.22, o.cw * 0.62, "#FF9A45", day ? 0.12 : 0.42); g.globalCompositeOperation = "source-over";
      g.drawImage(k, o.cx - o.cw / 2, hor - ch + 1);
      if (!day) { g.globalCompositeOperation = "screen"; g.filter = "blur(" + 9 * u * (o.cw / u / 460) + "px) brightness(0.85) contrast(1.5)"; g.globalAlpha = 0.42; g.drawImage(k, o.cx - o.cw / 2, hor - ch + 1); g.filter = "none"; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    }
    // the lake: what stands above it, upside down and broken by ripples
    const [m, mg] = canvas(W, H - hor); mg.filter = "blur(" + 0.7 * u + "px)"; mg.scale(1, -1); mg.drawImage(c, 0, Math.max(0, hor - (H - hor) * 1.5), W, Math.min(hor, (H - hor) * 1.5), 0, -(H - hor), W, H - hor); mg.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = P.water[2]; g.fillRect(0, hor, W, H - hor);
    for (let y = 0; y < H - hor; y++) { const f = y / u, amp = (0.3 + f * 0.034) * u, off = Math.sin(f * 1.15 / (1 + f * 0.012)) * amp + (fbm(f * 0.35, 3, 3) - 0.5) * amp * 5; const e = Math.ceil(Math.abs(off)) + 1; g.drawImage(m, 0, y, W, 1, off, hor + y, W, 1.6); if (off > 0) g.drawImage(m, 0, y, e, 1, 0, hor + y, e, 1.6); else g.drawImage(m, W - e, y, e, 1, W - e, hor + y, e, 1.6); }
    const w0 = P.water; g.fillStyle = G(hor, H, [w0[0] + (day ? "44" : "3a"), w0[1] + "9c", w0[2] + (day ? "a8" : "e6")], [0, 0.45, 1]); g.fillRect(0, hor, W, H - hor);
    // light on the ripples
    g.globalCompositeOperation = "screen"; for (let i = 0; i < 150 * (W / u / 390); i++) { const f = Math.pow(rnd(i, 21), 1.5), y = hor + 3 * u + f * (H - hor), mid = rnd(i, 24) < 0.6, x = mid && o.castle ? o.cx + (rnd(i, 22) - 0.5) * o.cw * (0.25 + f * 0.5) : rnd(i, 22) * W, w = (5 + rnd(i, 23) * 30) * (0.5 + f) * u; const q = g.createLinearGradient(x - w, 0, x + w, 0), k = mid && o.castle && !day ? "#FFB765" : P.sky[4]; q.addColorStop(0, k + "00"); q.addColorStop(0.5, k); q.addColorStop(1, k + "00"); g.fillStyle = q; g.globalAlpha = (mid ? 0.4 : 0.2) * (0.4 + 0.6 * rnd(i, 25)) * (1 - f * 0.5); g.beginPath(); g.ellipse(x, y, w, (0.5 + f * 0.9) * u, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.fillStyle = P.sky[4]; g.globalAlpha = 0.35; g.fillRect(0, hor - 0.4 * u, W, 0.9 * u); g.globalAlpha = 1;
    return [c, g];
  }
  const lampBoard = {};
  /** A floating lamp on a lotus leaf, lit once and reused. */
  const lamp = async (P, spp) => (lampBoard[P.id] ??= await (async () => { const b = new Board(80, 70, 3, 2); for (let i = 0; i < 9; i++) window.ART.leaf(b, 40, 52, -84 + i * 21, 30, 15, { z: i % 2, c: "#C4607A", plain: true, m: "petal" }); diya(b, 40, 42, 0.95, 8); return light(b, { ...P.night, x: 0.9, sh: 0 }, spp); })());
  async function float(g, P, u, list, hor, H, spp) {
    const l = await lamp(P, spp); g.imageSmoothingQuality = "high";
    for (const [x, y, s] of list) { const w = 80 * s * u, h = 70 * s * u; g.save(); g.globalAlpha = 0.38; g.translate(x, y); g.scale(1, -0.7); g.filter = "blur(" + 1.2 * u + "px)"; g.drawImage(l, -w / 2, -h * 0.8, w, h); g.restore(); g.drawImage(l, x - w / 2, y - h * 0.8, w, h); g.globalCompositeOperation = "screen"; glow(g, x, y - 26 * s * u, 46 * s * u, "#FF9C3C", P.day ? 0.4 : 0.8); g.globalCompositeOperation = "source-over"; }
  }
  /** Film grain, so a night sky never bands. */
  const dither = (g, W, H, a = 5) => { const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const n = (rnd(i * 0.013, i % 97) - 0.5) * a; D[i] += n; D[i + 1] += n; D[i + 2] += n; } g.putImageData(im, 0, 0); };

  const end = (p, W, H, o) => async (draft) => {
    const P = PAL[p], u = o.k, k = await castle(p, draft ? 0.8 : (o.cw * u) / 1200 > 0.9 ? 1.25 : 1, draft ? 6 : 36), [c, g] = evening(W * u, H * u, o.hor * u, P, { u, castle: k, cx: o.cx * u, cw: o.cw * u, moon: o.moon?.map((q) => q * u), hills: o.hills });
    await float(g, P, u, o.lamps.map(([x, y, s]) => [x * u, y * u, s]), o.hor * u, H * u, draft ? 6 : 24); dither(g, W * u, H * u); return c;
  };
  const hero = (p, W, H, o) => async (draft) => {
    const P = PAL[p], u = o.k, k = await castle(p, draft ? 0.8 : 1, draft ? 6 : 36), [c, g] = evening(W * u, H * u, o.hor * u, P, { u, castle: k, cx: o.cx * u, cw: o.cw * u, at: o.at });
    await float(g, P, u, (o.lamps ?? []).map(([x, y, s]) => [x * u, y * u, s]), o.hor * u, H * u, draft ? 6 : 24);
    const b = new Board(W, H, u, 2), fl = []; arcade(b, W, H, { ...P.arch, ...o.arc }); o.dress(b, fl); b.grain(0.12);
    g.drawImage(await light(b, { ...P.inside, sh: 0.5, fade: 0 }, draft ? 6 : 40), 0, 0);
    g.globalCompositeOperation = "screen"; for (const [x, y, s] of fl) { glow(g, x * u, y * u, 74 * s * u, "#FF9436", P.day ? 0.28 : 0.6); glow(g, x * u, y * u, 20 * s * u, "#FFD08A", P.day ? 0.25 : 0.5); } g.globalCompositeOperation = "source-over";
    dither(g, W * u, H * u, 3); return c;
  };
  const { marigold, MG, leaf, lotus, bud } = window.ART;
  for (const p of Object.keys(PAL)) {
    const foot = 668;
    J["hero-" + p] = { q: 0.8, run: hero(p, 390, 820, { k: 2, hor: 596, cx: 195, cw: 156, lamps: [[92, 640, 0.36], [286, 628, 0.3], [160, 622, 0.24]], arc: { foot, colTop: 330, columns: [11, 379], colR: 9.5, panels: 5, solid: [1, 2, 3], plaque: [88, 716, 214, 50], arches: [{ x: 195, w: 312, h: 556, k: 0.42, sx: 10, sy: 0, sr: 19, garland: foils(195, 372, 352, 270, 5, 0.86, { open: 1 }) }] },
      dress: (b, fl) => { for (const [x, s] of [[52, 1], [110, 0.86], [280, 0.86], [338, 1]]) diya(b, x, foot - 18 * s, s, 58, fl); for (const [x, y, r, c] of [[24, 660, 10, "orange"], [80, 663, 7, "ivory"], [136, 663, 7, "orange"], [254, 663, 7, "yellow"], [309, 663, 7, "ivory"], [366, 660, 10, "orange"], [10, 664, 8, "yellow"], [381, 664, 8, "yellow"]]) marigold(b, x, y, r, { z: 60, c: MG[c] }); } }) };
    J["end-" + p] = { q: 0.8, run: end(p, 390, 760, { k: 2, hor: 590, cx: 195, cw: 452, moon: [334, 74, 15], hills: 1.3, lamps: [[62, 640, 0.42], [330, 652, 0.46], [120, 700, 0.66], [288, 712, 0.72], [196, 668, 0.4], [30, 728, 0.8], [372, 738, 0.8]] }) };
    J["hero-wide-" + p] = { q: 0.7, run: hero(p, 1440, 820, { k: 1.4, hor: 600, cx: 720, cw: 206, lamps: [[180, 634, 0.4], [300, 648, 0.5], [600, 640, 0.42], [860, 650, 0.5], [1160, 640, 0.44], [1260, 630, 0.36]], arc: { foot, colTop: 300, columns: [28, 408, 1032, 1412], colR: 14, panels: 15, solid: [6, 7, 8], plaque: [596, 716, 248, 50], arches: [{ x: 218, w: 296, h: 500, k: 0.42, sx: 6, sy: -4, sr: 19 }, { x: 720, w: 540, h: 580, k: 0.5, n: 7, sx: 62, sy: 4, sr: 26, garland: foils(720, 420, 584, 352, 7, 0.86, { open: 1 }) }, { x: 1222, w: 296, h: 500, k: 0.42, sx: 6, sy: -4, sr: 19 }] },
      dress: (b, fl) => { for (const [x, s] of [[110, 1], [218, 1.15], [326, 1], [500, 1.15], [590, 0.95], [850, 0.95], [940, 1.15], [1114, 1], [1222, 1.15], [1330, 1]]) diya(b, x, foot - 18 * s, s, 58, fl); for (let i = 0; i < 26; i++) { const x = 40 + i * 54.4; if (Math.abs(x - 720) > 90) marigold(b, x + rnd(i, 3) * 14, 662, 6 + rnd(i, 4) * 4, { z: 60, c: MG[["orange", "ivory", "yellow"][i % 3]] }); } } }) };
    J["end-wide-" + p] = { q: 0.72, run: end(p, 1440, 820, { k: 1.4, hor: 636, cx: 1000, cw: 800, moon: [300, 120, 24], hills: 1.8, lamps: [[120, 700, 0.6], [330, 690, 0.5], [560, 730, 0.8], [760, 700, 0.55], [900, 760, 0.95], [1120, 716, 0.6], [1300, 750, 0.9], [240, 780, 1], [1010, 690, 0.4]] }) };
  }
  /* ---- the reading rooms ---- */
  const { spray, rule, frame, skirt, jharokha, plan, marble } = window.ART;
  for (const p of Object.keys(PAL)) {
    const R = PAL[p].room, o = { ...R, paper: marble(R.stone, R.vein, 0.02, 0.22), paper2: marble(R.shade, R.vein, 0.02, 0.3) }, lit = (b, d, L = {}) => (b.grain(0.08), light(b, { key: [2.0, 1.8, 1.52], top: [0.7, 0.7, 0.74], x: 0.57, ...L }, d ? 8 : 48));
    J["window-" + p] = { q: 0.74, run: (d) => { const b = new Board(340, 520, 2, 2); jharokha(b, o); return lit(b, d); } };
    J["frame-" + p] = { q: 0.84, run: (d) => { const b = new Board(240, 240, 1.5, 3); frame(b, o); return lit(b, d); } };
    J["spray-" + p] = { q: 0.76, run: (d) => { const b = new Board(184, 200, 1.7, 3); spray(b, o); return lit(b, d); } };
    J["rule-" + p] = { q: 0.84, run: (d) => { const b = new Board(300, 48, 2, 3); rule(b, o); return lit(b, d); } };
    J["map-" + p] = { q: 0.76, run: (d) => { const b = new Board(340, 200, 2, 2); plan(b, o); return lit(b, d); } };
    // a strip that repeats: the middle of three, faded into the paper
    for (const [n, L] of [["skirt", {}], ["hem", { L: [-0.42, 0.6, 0.78], top: [0.52, 0.45, 0.4], bot: [0.7, 0.76, 0.86] }]]) J[n + "-" + p] = { q: 0.84, run: async (d) => { const b = new Board(468, 64, 2, 2); skirt(b, o, 468); const c = await lit(b, d, { ...L, sh: 0.75, fade: 0 }), [k, g] = canvas(312, 128); if (n === "hem") { g.translate(0, 128); g.scale(1, -1); } g.drawImage(c, -312, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; const q = n === "hem" ? g.createLinearGradient(0, 40, 0, 4) : g.createLinearGradient(0, 88, 0, 124); q.addColorStop(0, "#0000"); q.addColorStop(1, "#000"); g.fillStyle = q; g.fillRect(0, 0, 312, 128); return k; } };
    // the paper itself: marble that tiles
    J["paper-" + p] = { q: 0.82, run: async () => { const N = 512, [c, g] = canvas(N, N), im = g.createImageData(N, N), [a, v] = [R.paper, R.vein].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
      const nz = (x, y, f, k) => { const w = x / N, h = y / N, t = (dx, dy) => fbm((w + dx) * f + k, (h + dy) * f + k, 4), sx = ss(0, 1, w), sy = ss(0, 1, h); return mix(mix(t(1, 1), t(0, 1), sx), mix(t(1, 0), t(0, 0), sx), sy); };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = nz(x, y, 4, 3), m2 = nz(x, y, 7, 31), q = 1 - Math.abs(Math.sin(((x + y * 2) / N) * 3.14159 + n * 9)), r = 1 - Math.abs(Math.sin(((x * 2 - y) / N) * 3.14159 + m2 * 8)), t = clamp(0.09 * Math.pow(q, 14) + 0.06 * Math.pow(r, 18) + 0.1 * (m2 - 0.45)), i = (y * N + x) * 4; for (let k = 0; k < 3; k++) im.data[i + k] = mix(a[k], v[k], t) + (n - 0.47) * 7; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c; } };
  }
  // a string of gold beads, standing and lying; one repeat of each
  for (const [n, W, H, d] of [["thread", 16, 144, "M8 -3V150"], ["thread-wide", 144, 16, "M-3 8H150"]]) J[n] = { q: 0.84, run: async (q) => { const b = new Board(W, H, 3, 3); b.beads(d, 2.7, 6, { ...window.ART.GOLDS, z: 0.6 }); b.piece(d, { ...window.ART.GOLDS, w: 1.2, h: 1, z: 1 }); const c = await light(b, { sh: 0.6, fade: 0 }, q ? 8 : 40), [k, g] = canvas(W > H ? 144 : 48, W > H ? 48 : 144); g.drawImage(c, W > H ? -144 : 0, W > H ? 0 : -144); return k; } };
  J["wear-rail"] = { q: 0.8, run: (d) => { const b = new Board(380, 30, 2, 2); window.ART.rail(b); return light(b, { sh: 0.5 }, d ? 8 : 40); } };
  /** Cloth: the picture, and (over it) only its gold. */
  const wear = (w, h, fn) => ["", "-zari"].map((x) => async (draft) => {
    const b = new Board(w, h, 2, 2); fn(b); b.grain(0.14, 2.4); const c = await light(b, { L: [-0.62, -0.5, 0.6], front: [0.42, 0.42, 0.42], sh: 0.5, x: 0.56, shc: "#4A2E1E" }, draft ? 8 : 40), g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height);
    for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { let au = 0; for (let j = 0; j < 4; j++) au += b.mat[((y * 2 + (j >> 1)) * b.W + k * 2 + (j & 1)) * 4] > 0.5 ? 0.25 : 0; const i = (y * c.width + k) * 4; if (x) im.data[i + 3] *= au; else { const l = Math.min(255, (im.data[i] * 0.3 + im.data[i + 1] * 0.59 + im.data[i + 2] * 0.11) * 1.04); if (au < 0.5) im.data[i] = im.data[i + 1] = im.data[i + 2] = l; else im.data[i] = im.data[i + 1] = im.data[i + 2] = 170; } } g.putImageData(im, 0, 0); return c;
  });
  for (const [n, w, h, fn] of [["drape", 90, 196, drape], ["sherwani", 130, 212, sherwani], ["lehenga", 170, 222, lehenga], ["saree", 120, 202, saree]]) wear(w, h, fn).forEach((run, i) => (J["wear-" + n + (i ? "-zari" : "")] = { q: 0.8, run }));
  window.JOBS = J;
}

const args = process.argv.slice(2), opt = (n) => args.find((a) => a.startsWith("--" + n + "="))?.split("=")[1], has = (n) => args.includes("--" + n);
const only = opt("only")?.split(","), out = path.resolve(opt("out") ?? "public/wedding-a");
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 600000, args: ["--no-sandbox", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => console.log("  " + m.text()));
  for (const fn of [studio, pieces, jobs]) await page.evaluate("(" + fn + ")()");
  const names = (await page.evaluate("Object.entries(window.JOBS).filter(([, j]) => !j.test || " + !!only + ").map(([n]) => n)")).filter((n) => !only || only.some((p) => new RegExp("^" + p.replace(/\*/g, ".*") + "$").test(n)));
  let sum = 0;
  for (const n of names) {
    const t = Date.now();
    const url = await page.evaluate(async (n, draft, png) => { const j = window.JOBS[n], c = await j.run(draft); return c.toDataURL(png ? "image/png" : "image/webp", j.q); }, n, has("draft"), has("png"));
    const buf = Buffer.from(url.split(",")[1], "base64"); sum += buf.length;
    await writeFile(path.join(out, n + (has("png") ? ".png" : ".webp")), buf);
    console.log(n, (buf.length / 1024).toFixed(1) + " KB", ((Date.now() - t) / 1000).toFixed(1) + " s");
  }
  console.log("total", (sum / 1024).toFixed(0) + " KB");
} finally { await browser.close(); }
