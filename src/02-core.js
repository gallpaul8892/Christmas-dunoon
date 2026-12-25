// ============================================================ set-up
const $ = s => document.querySelector(s);
const TEST = window.__TEST || null;               // used only by the local test harness
const bar = (f, t) => { $('#bar i').style.width = Math.round(f * 100) + '%'; if (t) $('#loadtxt').textContent = t; };
const tick = () => new Promise(r => setTimeout(r, 0));

const oops = m => { $('#title').hidden = false; $('#title').classList.add('solid'); $('#title').style.opacity = 1; $('#loading').hidden = false; $('#bar').hidden = true; $('#loadtxt').textContent = m; };
let ready = false; addEventListener('error', e => { if (!ready && e.message) oops('Something went wrong while building the town. Reload the page to try again.'); }); addEventListener('unhandledrejection', () => { if (!ready) oops('Something went wrong while building the town. Reload the page to try again.'); });
let THREE;
for (const u of ['https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js', 'https://unpkg.com/three@0.180.0/build/three.module.min.js']) {
  try { THREE = await import(u); break; } catch (e) { console.warn('three.js did not load from', u); }
}
if (!THREE) { $('#loadtxt').textContent = 'The 3D library could not load. Check your connection and reload.'; throw new Error('three.js missing'); }

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(1225);
const pick = (a, r = R) => a[Math.floor(r() * a.length)];
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}

const store = {
  get() { try { return JSON.parse(localStorage.getItem('dunoon-xmas-1')) || {}; } catch (e) { return {}; } },
  set(o) { try { localStorage.setItem('dunoon-xmas-1', JSON.stringify(o)); } catch (e) { } }
};
const S = Object.assign({ got: [], seen: [], done: false, music: 1, sfx: 1, q: 'auto', look: 1, coat: 0, run: 0, tip: 0, homes: {}, dry: 0, pos: null }, store.get());
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set(S), 250); };

const touch = matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('keys', !touch);

try {
  await Promise.race([Promise.all(['800 40px "Grenze Gotisch"', '600 40px "Grenze Gotisch"', '800 40px Figtree', '700 40px Figtree'].map(f => document.fonts.load(f, 'Dunoon'))), new Promise(r => setTimeout(r, 2500))]);
} catch (e) { }

// ============================================================ geometry builder
// Every solid thing in the village is written into one of these and merged,
// so a whole street costs one draw call. aMat = texture layer, glow, snow cover, twinkle phase.
const linCache = new Map();
function lin(c) {
  let v = linCache.get(c);
  if (!v) { const k = new THREE.Color(c); v = [Math.round(k.r * 255), Math.round(k.g * 255), Math.round(k.b * 255)]; linCache.set(c, v); }
  return v;
}
const L = { plain: 0, brick: 1, stone: 2, slate: 3, harl: 4, wood: 5, block: 6, knit: 7 };
const TILE = [4, 2.4, 3.2, 2.4, 3, 2, 2.4, .5];

class Grow {                                                     // a typed array that grows as you push
  constructor(T) { this.T = T; this.a = new T(256); this.length = 0; }
  push(...v) { const n = this.length + v.length; if (n > this.a.length) { const b = new this.T(Math.max(n, this.a.length * 2)); b.set(this.a); this.a = b; } for (let i = 0; i < v.length; i++) this.a[this.length + i] = v[i]; this.length = n; }
  done() { return this.a.slice(0, this.length); }
}
class Geo {
  constructor() { this.P = new Grow(Float32Array); this.N = new Grow(Int8Array); this.K = new Grow(Uint8Array); this.T = new Grow(Float32Array); this.M = new Grow(Uint8Array); this.I = new Grow(Uint32Array); this.st = []; this.t = [0, 0, 0, 1, 0]; }
  push(x, y, z, r = 0) {
    const t = this.t, c = Math.cos(r), s = Math.sin(r); this.st.push(t);
    this.t = [t[0] + x * t[3] + z * t[4], t[1] + y, t[2] - x * t[4] + z * t[3], t[3] * c - t[4] * s, t[4] * c + t[3] * s];
    return this;
  }
  pop() { this.t = this.st.pop(); return this; }
  loose(fn) { const t = this.t; this.t = [0, 0, 0, 1, 0]; fn(this); this.t = t; }   // step out of the current frame for a moment
  get fine() { const d = this.det || (this.det = new Geo()); d.t = this.t; return d; }   // small trim, only drawn close up
  world(x, y, z) { const t = this.t; return [t[0] + x * t[3] + z * t[4], t[1] + y, t[2] - x * t[4] + z * t[3]]; }
  v(p, n, u, w, k, o) {
    const t = this.t, i = this.P.length / 3;
    this.P.push(t[0] + p[0] * t[3] + p[2] * t[4], t[1] + p[1], t[2] - p[0] * t[4] + p[2] * t[3]);
    this.N.push((n[0] * t[3] + n[2] * t[4]) * 127, n[1] * 127, (-n[0] * t[4] + n[2] * t[3]) * 127, 0);
    this.K.push(k[0], k[1], k[2], 255); this.T.push(u, w);
    this.M.push(o.L || 0, Math.min(255, (o.em || 0) * 64), o.sn === undefined ? 255 : o.sn * 255, (o.ph || 0) * 255);
    return i;
  }
  face(pts, col, o = {}) {
    const [a, b] = pts, d = pts[pts.length - 1], c = pts[2];
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const f2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * f2[2] - e1[2] * f2[1], e1[2] * f2[0] - e1[0] * f2[2], e1[0] * f2[1] - e1[1] * f2[0]];
    let l = Math.hypot(...n);
    if (l < 1e-7) { n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; l = Math.hypot(...n); }
    n = l > 1e-9 ? n.map(q => q / l) : [0, 1, 0];
    const ul = Math.hypot(...e1) || 1, ux = e1.map(q => q / ul);
    const vx = [n[1] * ux[2] - n[2] * ux[1], n[2] * ux[0] - n[0] * ux[2], n[0] * ux[1] - n[1] * ux[0]];
    const ts = 1 / TILE[o.L || 0], k = lin(col), ids = [], ou = o.u0 || 0, ov = o.v0 || 0;
    for (const p of pts) {
      const q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
      ids.push(this.v(p, n, (q[0] * ux[0] + q[1] * ux[1] + q[2] * ux[2] + ou) * ts, (q[0] * vx[0] + q[1] * vx[1] + q[2] * vx[2] + ov) * ts, k, o));
    }
    for (let i = 1; i < ids.length - 1; i++) this.I.push(ids[0], ids[i], ids[i + 1]);
    return this;
  }
  box(x, y, z, w, h, d, col, o = {}) {
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h, k = o.only;
    if (!k || k.includes('f')) this.face([[a, y, e], [b, y, e], [b, t, e], [a, t, e]], col, o);
    if (!k || k.includes('r')) this.face([[b, y, e], [b, y, c], [b, t, c], [b, t, e]], col, o);
    if (!k || k.includes('b')) this.face([[b, y, c], [a, y, c], [a, t, c], [b, t, c]], col, o);
    if (!k || k.includes('l')) this.face([[a, y, c], [a, y, e], [a, t, e], [a, t, c]], col, o);
    if (!k || k.includes('t')) this.face([[a, t, e], [b, t, e], [b, t, c], [a, t, c]], o.top || col, o);
    if (o.under) this.face([[a, y, c], [b, y, c], [b, y, e], [a, y, e]], col, o);
    return this;
  }
  cyl(x, y, z, r0, r1, h, col, o = {}) {
    const n = o.seg || 10, k = lin(col), base = this.P.length / 3, sl = (r0 - r1) / h, nl = Math.hypot(1, sl), a0 = o.a0 || 0, a1 = o.a1 || TAU;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, s = Math.sin(a), c = Math.cos(a), nn = [s / nl, sl / nl, c / nl];
      this.v([x + s * r0, y, z + c * r0], nn, i / n * 2, 0, k, o); this.v([x + s * r1, y + h, z + c * r1], nn, i / n * 2, h / 2, k, o);
    }
    for (let i = 0; i < n; i++) { const q = base + i * 2; this.I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    if (r1 > .001 && !o.open) { const p = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1]); } this.face(p, o.top || col, o); }
    return this;
  }
  sph(x, y, z, rx, ry, rz, col, o = {}) {
    const n = o.seg || 10, m = o.rings || 7, k = lin(col), base = this.P.length / 3, p0 = o.p0 || 0, p1 = o.p1 || Math.PI;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const p = p0 + (p1 - p0) * j / m, a = i / n * TAU, sp = Math.sin(p), N = [sp * Math.sin(a), Math.cos(p), sp * Math.cos(a)];
      const q = [N[0] / rx, N[1] / ry, N[2] / rz], ql = Math.hypot(...q) || 1;
      this.v([x + N[0] * rx, y + N[1] * ry, z + N[2] * rz], q.map(e => e / ql), i / n * 2, j / m * 2, k, o);
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + n + 1; this.I.push(a, b, a + 1, a + 1, b, b + 1); }
    return this;
  }
  beam(a, b, r0, r1, col, o = {}) {
    const n = o.seg || 5, k = lin(col), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map(q => q / l);
    const h = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul);
    const t = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], base = this.P.length / 3;
    for (let i = 0; i <= n; i++) {
      const q = i / n * TAU, c = Math.cos(q), s = Math.sin(q), N = [u[0] * c + t[0] * s, u[1] * c + t[1] * s, u[2] * c + t[2] * s];
      this.v([a[0] + N[0] * r0, a[1] + N[1] * r0, a[2] + N[2] * r0], N, i / n, 0, k, o); this.v([b[0] + N[0] * r1, b[1] + N[1] * r1, b[2] + N[2] * r1], N, i / n, l / 2, k, o);
    }
    for (let i = 0; i < n; i++) { const q = base + i * 2; this.I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.P.done(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.N.done(), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(this.K.done(), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.T.done(), 2));
    g.setAttribute('aMat', new THREE.BufferAttribute(this.M.done(), 4, false));
    g.setIndex(this.P.length / 3 > 65535 ? new THREE.BufferAttribute(this.I.done(), 1) : new THREE.BufferAttribute(new Uint16Array(this.I.done()), 1));
    g.computeBoundingSphere(); for (const k in g.attributes) g.attributes[k].onUpload(letArrayGo); g.index.onUpload(letArrayGo); return g;
  }
}
function letArrayGo() { this.array = null; }                      // once a mesh is on the graphics card its copy here can go

// ============================================================ painted textures
// One texture array with hand-drawn, tileable cartoon surfaces.
function makeTexArray() {
  const Z = 256, n = 8, data = new Uint8Array(Z * Z * 4 * n), r = rng(77);
  const cv = document.createElement('canvas'); cv.width = cv.height = Z; const g = cv.getContext('2d', { willReadFrequently: true });
  const grey = v => `rgb(${v},${v},${v})`;
  const speck = (k, a, s) => { for (let i = 0; i < k; i++) { g.fillStyle = r() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; const q = 1 + r() * s; g.fillRect(r() * Z, r() * Z, q, q); } };
  const stoneRow = (rows, minW, maxW, gap, v0, v1, warm) => {
    g.fillStyle = grey(118); g.fillRect(0, 0, Z, Z); let y = 0;
    for (let j = 0; j < rows; j++) {
      const h = Z / rows, off = r() * Z; let x = 0; const ws = []; while (x < Z - minW) { const w = Math.min(Z - x, minW + r() * (maxW - minW)); ws.push([x, w]); x += w; } if (x < Z) ws[ws.length - 1][1] += Z - x;
      for (const [x0, w] of ws) for (const s of [0, -Z]) {
        const q = v0 + ((x0 * 7.3 + j * 31) % 1 + hash2(Math.round(x0), j)) * (v1 - v0) * .9, X = (x0 + off) % Z + s;
        g.fillStyle = `rgb(${Math.min(255, q + warm)},${q},${q - warm})`; g.beginPath(); g.roundRect(X + gap / 2, y + gap / 2, w - gap, h - gap, 4); g.fill();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X + gap, y + gap / 2 + 1, w - gap * 2, 2.500); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(X + gap, y + h - gap / 2 - 3, w - gap * 2, 2.500);
      }
      y += h;
    }
  };
  const draw = [
    () => { g.fillStyle = grey(200); g.fillRect(0, 0, Z, Z); speck(160, .025, 14); },
    () => { g.fillStyle = grey(232); g.fillRect(0, 0, Z, Z); const rows = 14, h = Z / rows, w = Z / 7; for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const q = 165 + hash2((i + 7) % 7, j) * 62; g.fillStyle = `rgb(${q + 8},${q},${q - 5})`; const X = i * w + (j % 2) * w / 2; g.fillRect(X + 1.500, j * h + 1.500, w - 3, h - 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(X + 2, j * h + 2, w - 4, 2); } },
    () => { stoneRow(7, 34, 82, 5, 165, 235, 9); speck(300, .05, 5); },
    () => { g.fillStyle = grey(110); g.fillRect(0, 0, Z, Z); const rows = 10, h = Z / rows, w = Z / 10; for (let j = 0; j < rows; j++) for (let i = -1; i < 10; i++) { const q = 160 + hash2((i + 10) % 10, j + 40) * 75; g.fillStyle = `rgb(${q},${q},${q + 9})`; g.beginPath(); g.roundRect(i * w + (j % 2) * w / 2 + 1, Z - (j + 1) * h, w - 2, h - 2, [0, 0, 5, 5]); g.fill(); } },
    () => { g.fillStyle = grey(202); g.fillRect(0, 0, Z, Z); speck(2600, .06, 3); speck(40, .035, 40); },
    () => { for (let i = 0; i < 8; i++) { const q = 172 + hash2(i, 9) * 55, w = Z / 8; g.fillStyle = `rgb(${q + 6},${q},${q - 8})`; g.fillRect(i * w, 0, w, Z); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * w, 0, 2.500, Z); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.500; for (let k = 0; k < 4; k++) { const X = i * w + 6 + r() * (w - 12); g.beginPath(); g.moveTo(X, 0); g.bezierCurveTo(X + 4, 80, X - 4, 170, X, Z); g.stroke(); } } },
    () => { stoneRow(5, 60, 100, 4, 185, 225, 4); speck(200, .04, 4); },
    () => { g.fillStyle = grey(180); g.fillRect(0, 0, Z, Z); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = grey(212); g.beginPath(); g.ellipse(i * 32 + 9, j * 32 + 16, 6, 15, .45, 0, TAU); g.fill(); g.beginPath(); g.ellipse(i * 32 + 23, j * 32 + 16, 6, 15, -.45, 0, TAU); g.fill(); } }
  ];
  for (let i = 0; i < n; i++) { g.setTransform(1, 0, 0, 1, 0, 0); draw[i](); data.set(g.getImageData(0, 0, Z, Z).data, i * Z * Z * 4); }
  const t = new THREE.DataArrayTexture(data, Z, Z, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

// Signs, posters and stained glass share one atlas.
const AH = 4096, atlas = document.createElement('canvas'); atlas.width = 2048; atlas.height = AH;
const ag = atlas.getContext('2d'); ag.fillStyle = '#888'; ag.fillRect(0, 0, 2048, AH);
let ay = 0;
const shelves = [];                                               // labels are packed on shelves of similar height
function cell(w, h, draw) {
  let f = null; for (const q of shelves) if (q.h >= h && q.h <= h * 1.3 + 6 && q.x + w <= 2048 && (!f || q.h < f.h)) f = q; if (!f) { f = { x: 0, y: ay, h: h + 1 }; ay += h + 1; shelves.push(f); if (ay > AH) console.warn('sign atlas full', w, h); }
  const x = f.x, y = f.y; f.x += w + 1;
  ag.save(); ag.translate(x, y); ag.beginPath(); ag.rect(0, 0, w, h); ag.clip(); draw(ag, w, h); ag.restore(); return [(x + 1) / 2048, 1 - (y + h - 1) / AH, (x + w - 1) / 2048, 1 - (y + 1) / AH];
}
const fit = (g, text, x, y, maxW, size, font, w = 800) => { g.font = `${w} ${size}px ${font}`; const m = g.measureText(text).width; if (m > maxW) g.font = `${w} ${size * maxW / m}px ${font}`; g.fillText(text, x, y); };
const GOTH = '"Grenze Gotisch",Georgia,serif', SANS = 'Figtree,system-ui,sans-serif';
class Signs {
  constructor() { this.P = []; this.N = []; this.T = []; this.E = []; this.I = []; }
  add(geo, x, y, z, w, h, uv, em = .5, ry = 0) {   // plane facing local +z, centred on x,y
    geo.push(x, y, z, ry); const b = this.P.length / 3, q = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], t = geo.t;
    q.forEach(([a, c], i) => { this.P.push(...geo.world(a, c, 0)); this.N.push(t[4], 0, t[3]); this.T.push(i === 0 || i === 3 ? uv[0] : uv[2], i < 2 ? uv[1] : uv[3]); this.E.push(em); });
    this.I.push(b, b + 1, b + 2, b, b + 2, b + 3); geo.pop();
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('uv', f(this.T, 2)); g.setAttribute('aEm', f(this.E, 1)); g.setIndex(this.I); return g;
  }
}
const signs = new Signs();
