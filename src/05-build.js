// ============================================================ building kit
bar(.36, 'Building houses…'); await tick();
const smoke = [];                                                 // chimney tops
const WARM = ['#ffc56e', '#ffb552', '#ffd48c', '#ffbe5e', '#ffcf7a'];
const FAIRY = ['#ff4b5c', '#ffd24a', '#4fe07a', '#4aa8ff', '#ff7ad9', '#ffb14a'];
const SNOWC = '#f2f5ff', SLATE = '#5b6180', FRAME = '#f4f1ea';
const SIDES = { f: [0, 'd'], r: [Math.PI / 2, 'w'], b: [Math.PI, 'd'], l: [-Math.PI / 2, 'w'] };
// work on one wall of a w x d block: local x runs along the wall, z points out from it
function onWall(g, side, w, d, fn) { const s = SIDES[side]; g.push(0, 0, 0, s[0]); g.push(0, 0, (s[1] === 'd' ? d : w) / 2); fn(s[1] === 'd' ? w : d); g.pop(); g.pop(); }
function pane(g, x, y, w, h, o = {}) {
  const lit = o.lit === undefined ? R() < .74 : o.lit, fr = o.frame || FRAME, c = lit ? (o.c || pick(WARM)) : '#39457a', nx = o.nx || (w > 1.1 ? 2 : 1), ny = o.ny || 2, b = .09;
  g.box(x, y - .1, .03, w + b * 2, h + b * 2 + .1, .08, fr, { sn: 0, only: 'flrt' });
  g.face([[x - w / 2, y, .075], [x + w / 2, y, .075], [x + w / 2, y + h, .075], [x - w / 2, y + h, .075]], c, { em: lit ? (o.em || 1.35) : .10, sn: 0, ph: lit && !o.still && R() < .06 ? .35 : 0 });
  if (lit && !o.bare) { const k = pick(['#c4554d', '#8f6bb0', '#e9d8b4', '#4d7a86']), q = w * .17; for (const s of [-1, 1]) g.fine.face([[x + s * w / 2 - (s > 0 ? q : 0), y, .08], [x + s * w / 2 + (s < 0 ? q : 0), y, .08], [x + s * w / 2 + (s < 0 ? q * .7 : 0), y + h, .08], [x + s * w / 2 - (s > 0 ? q * .7 : 0), y + h, .08]], k, { em: .5, sn: 0 }); }
  if (o.tree) { const t = h * .86; for (let i = 0; i < 3; i++) g.face([[x - .34 + i * .08, y + i * t * .24, .085 + i * .003], [x + .34 - i * .08, y + i * t * .24, .085 + i * .003], [x, y + t * (.5 + i * .25), .085 + i * .003]], '#1f7a47', { em: .3, sn: 0 }); for (let i = 0; i < 7; i++) { const p = g.world(x + (R() - .5) * .36 * (1 - i / 9), y + .12 + i * t * .125, .12); lights.push({ x: p[0], y: p[1], z: p[2], c: pick(FAIRY), s: .16, p: R() }); } }
  for (let i = 1; i < nx; i++) g.fine.box(x - w / 2 + w * i / nx, y, .09, .06, h, .05, fr, { sn: 0, only: 'flr' });
  for (let i = 1; i < ny; i++) g.fine.box(x, y + h * i / ny - .03, .09, w, .06, .05, fr, { sn: 0, only: 'ft' });
  if (o.sill !== 0) { g.fine.box(x, y - .2, .12, w + .34, .1, .26, o.sillc || '#cfc9bd', { sn: 0, only: 'flr' }); g.fine.box(x, y - .1, .13, w + .28, .1, .22, SNOWC, { only: 'flrt' }); }
}
const HOUSES = []; let doorKind = null;                            // every front door on a house is noted here as it's hung
function door(g, x, y, w, h, c, o = {}) {
  if (doorKind) { const p = g.world(x, 0, .1); HOUSES.push({ x: p[0], z: p[2], ry: Math.atan2(g.t[4], g.t[3]), k: doorKind }); }
  g.box(x, y, .04, w + .34, h + .24, .1, o.sur || '#d9d2c4', { sn: 0, only: 'flrt' });
  g.box(x, y, .08, w, h, .08, c, { L: L.wood, sn: 0, only: 'f' });
  if (o.glass !== 0) g.box(x, y + h * .56, .1, w * .5, h * .3, .06, '#ffd48c', { em: 1.2, sn: 0, only: 'f' });
  g.fine.sph(x + w * .36, y + h * .45, .15, .05, .05, .05, '#ffd86b', { seg: 6, rings: 4, sn: 0, em: .3 });
  if (o.wreath) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.fine.sph(x + Math.sin(a) * .2, y + h * .72 + Math.cos(a) * .2, .2, .085, .085, .06, i % 3 ? '#2f8a4e' : '#d23a4b', { seg: 5, rings: 4, sn: 0, em: .15 }); } }
  if (o.step !== 0) { g.box(x, y - .9, .55, w + .6, .75 + .1, 1.1, '#a9a4ad', { L: L.block }); }
}
// snow lying on one roof slope between ridge r0-r1 and eave e0-e1, with a lumpy lower edge
function snowSlope(g, r0, r1, e0, e1, th = .17) {
  const l = Math.hypot(e1[0] - e0[0], e1[2] - e0[2]), n = Math.max(3, Math.round(l / .95)), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const u = [e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2]], v = [r0[0] - e0[0], r0[1] - e0[1], r0[2] - e0[2]]; let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...N) || 1; N = N.map(q => q / nl);
  const up = (p, k) => [p[0] + N[0] * k, p[1] + N[1] * k, p[2] + N[2] * k], T = [], B = [], F = [];
  for (let i = 0; i <= n; i++) { const a = mix(r0, r1, i / n), b = mix(e0, e1, i / n), c = mix(a, b, .84 + .13 * R()); T.push(up(a, th)); B.push(up(c, th * .92)); F.push(up(mix(a, b, .99), .01)); F[i] = up(c, 0); }
  for (let i = 0; i < n; i++) { g.face([B[i], B[i + 1], T[i + 1], T[i]], SNOWC); g.face([F[i], F[i + 1], B[i + 1], B[i]], '#dfe5fb'); }
  g.face([up(r0, 0), F[0], B[0], T[0]], '#e6ebfd'); g.face([F[n], up(r1, 0), T[n], B[n]], '#e6ebfd');
}
function gable(g, w, d, y, h, o = {}) {                            // ridge along local x
  const ov = o.over === undefined ? .45 : o.over, x = w / 2 + (o.side === undefined ? .3 : o.side), ez = d / 2 + ov, ey = y - ov * h / (d / 2), c = o.c || SLATE, t = .16, k = { L: o.L === undefined ? L.slate : o.L, sn: 0 }, wc = o.wall, wl = { L: o.wL || 0, sn: 1 };
  for (const s of [1, -1]) {
    const a = [-x * s, ey + t, ez * s], b = [x * s, ey + t, ez * s], r0 = [-x * s, y + h + t, 0], r1 = [x * s, y + h + t, 0];
    g.face([a, b, r1, r0], c, k); g.face([[-x * s, ey - .06, ez * s], [x * s, ey - .06, ez * s], b, a], o.trim || '#e9e5dc', { sn: 0 });
    g.face([[-x * s, ey - .06, ez * s], [-x * s, y + h - .06, 0], [x * s, y + h - .06, 0], [x * s, ey - .06, ez * s]], '#6d6884', { sn: 0 });
    if (o.snow !== 0) snowSlope(g, r0, r1, a, b);
    for (const e of [1, -1]) { const X = x * e, p = [[X, ey - .06, ez * s], [X, y + h - .06, 0], [X, y + h + t, 0], [X, ey + t, ez * s]]; g.face(e * s > 0 ? p : p.reverse(), o.trim || '#e9e5dc', { sn: 0 }); }
  }
  if (wc) for (const e of [1, -1]) { const X = w / 2 * e; g.face(e > 0 ? [[X, y, d / 2], [X, y, -d / 2], [X, y + h, 0]] : [[X, y, -d / 2], [X, y, d / 2], [X, y + h, 0]], wc, wl); }
}
function hip(g, w, d, y, h, o = {}) {
  const ov = .45, X = w / 2 + ov, Z = d / 2 + ov, rx = Math.max(0, w / 2 - d / 2 * (o.k || .9)), c = o.c || SLATE, k = { L: o.L === undefined ? L.slate : o.L, sn: 0 }, ey = y - .12, t = y + h, tr = o.trim || '#e9e5dc';
  const q = [[[-X, ey, Z], [X, ey, Z], [rx, t, 0], [-rx, t, 0]], [[X, ey, -Z], [-X, ey, -Z], [-rx, t, 0], [rx, t, 0]], [[X, ey, Z], [X, ey, -Z], [rx, t, 0], [rx, t, 0]], [[-X, ey, -Z], [-X, ey, Z], [-rx, t, 0], [-rx, t, 0]]];
  q.forEach((p, i) => { g.face(i < 2 && rx > .01 ? p : p.slice(0, 3), c, k); g.face([[p[0][0], ey - .2, p[0][2]], [p[1][0], ey - .2, p[1][2]], p[1], p[0]], tr, { sn: 0 }); if (o.snow !== 0) snowSlope(g, p[3], p[2], p[0], p[1]); });
  g.face([[-X, ey - .2, -Z], [X, ey - .2, -Z], [X, ey - .2, Z], [-X, ey - .2, Z]], '#6d6884', { sn: 0 });
}
function chimney(g, x, z, y0, y1, c, L0, pots = 2, puff = .5) {
  g.box(x, y0, z, .62 + pots * .28, y1 - y0, .72, c, { L: L0 }); g.box(x, y1, z, .8 + pots * .28, .16, .9, '#b9b2a8', { L: L.block });
  for (let i = 0; i < pots; i++) { const px = x + (i - (pots - 1) / 2) * .42; g.cyl(px, y1 + .14, z, .15, .12, .5, '#b8694a', { seg: 7, sn: .4 }); if (i === 0 && R() < puff) { const p = g.world(px, y1 + .7, z); smoke.push([p[0], p[1], p[2], R()]); } }
}
function eaveLights(g, x0, x1, y, z, mode = 0) { const n = Math.round(Math.abs(x1 - x0) / .42); for (let i = 0; i <= n; i++) { const t = i / n, p = g.world(lerp(x0, x1, t), y - .12 - Math.abs(Math.sin(i * .8)) * .12, z); lights.push({ x: p[0], y: p[1], z: p[2], c: mode === 1 ? '#ffe2a8' : mode === 2 ? '#8fd0ff' : FAIRY[i % 5], s: .2, p: mode === 1 ? 0 : R() }); } }
function spill(g, x, z, r, a = .5, c = '#ffb456') { const p = g.world(x, 0, z); glow(p[0], p[2], r, c, a); }

// ---------------- houses, modelled on what lines the streets here: harled villas with bays, dormer cottages, stone tenements
const DOORS = ['#b3293e', '#2c5b8f', '#2f7a55', '#f0ece2', '#5c3f86', '#c9642f', '#334067', '#0d6270'];
const STONE = [['#cfb58c', L.stone], ['#b9aeb2', L.stone], ['#c9a48c', L.stone], ['#d8c39c', L.block], ['#a9a3ae', L.stone]], HARL = [['#f4f1ea', L.harl], ['#f3e7cf', L.harl], ['#e8edf3', L.harl], ['#f1dcc0', L.harl], ['#dde8e6', L.harl], ['#f6e3a9', L.harl]];
const ROOFS = ['#5b6180', '#676079', '#525a72', '#6f5a62', '#5a6076'];
const ridge = (g, w, d, y, h, o) => { if (d > w * 1.15) { g.push(0, 0, 0, Math.PI / 2); gable(g, d, w, y, h, o); g.pop(); } else gable(g, w, d, y, h, o); };
const spread = (wd, gap, fn) => { const n = Math.max(1, Math.round(wd / gap)); for (let i = 0; i < n; i++) fn(((i + .5) / n - .5) * wd, i, n); };
function home(g, k, w, d) {
  const roof = pick(ROOFS), lit = R() < .42, trim = pick(['#f4f1ea', '#e9e5dc', '#3c4468', '#5a3d33', '#e9e5dc']), up = Math.min(3.8, Math.min(w, d) * .42), [c, La] = pick(k === 'v' ? (R() < .5 ? STONE : HARL) : k === 'm' ? STONE : HARL);
  const base = (W0, D0, h) => { g.box(0, -5, 0, W0, h + 5, D0, c, { L: La, only: 'frbl' }); g.box(0, -5, 0, W0 + .14, 5.32, D0 + .14, '#8d8798', { L: L.block, sn: .5, only: 'frblt' }); wall(g, 0, 0, W0, D0, -5, h + 1.4); };
  const rest = (n, gap = 3.8) => { onWall(g, 'b', w, d, wd => { for (let j = 0; j < n; j++) spread(wd, gap, x => { if (R() < .85) pane(g, x, .95 + j * 2.65, Math.min(1.35, wd * .34), 1.2, { bare: 1 }); }); }); for (const f of ['l', 'r']) onWall(g, f, w, d, wd => { if (wd > 4) for (let j = 0; j < n; j++) spread(wd, 5, x => { if (R() < .55) pane(g, x, .95 + j * 2.65, 1, 1.2, { bare: 1 }); }); }); };
  const o = { c: roof, wall: c, wL: La, trim, over: .32, side: .22 };
  if (k === 'g') { const h = 2.3; g.box(0, -3, 0, w, h + 3, d, c, { L: La, only: 'frbl' }); wall(g, 0, 0, w, d, -4, h + 1); ridge(g, w, d, h, Math.min(1.5, w * .3), { ...o, over: .15, side: .1 }); onWall(g, 'f', w, d, wd => { const q = Math.min(2.4, wd * .7); g.box(0, 0, .02, q, 1.95, .06, pick(['#e9e5dc', '#5f7a9a', '#7a8a7a', '#8a5a48']), { sn: 0, only: 'flrt', L: L.wood }); }); return; }
  if (k === 'v') {                  // two-storey villa with bay windows
    const h = 5.35; base(w, d, h); ridge(g, w, d, h, up, o); const two = w > 8, bw = Math.min(2.7, w * .32), bays = w > 6 ? (two ? [-1, 1] : [pick([-1, 1])]) : [], out = d > w * 1.15 ? .7 : .8;
    for (const s of bays) { const x = s * w * .28; g.box(x, -5, d / 2 + out / 2, bw, h + 5 - .1, out, c, { L: La, only: 'frl' }); g.push(x, 0, d / 2 - .55); g.push(0, 0, 0, Math.PI / 2); gable(g, 2.7, bw + .1, h - .1, 1.35, { ...o, over: .16, side: .08 }); g.pop(); g.pop(); }
    onWall(g, 'f', w, d, wd => { const slots = w > 6 ? [-1, 1].map(s => s * w * .28) : [0]; slots.forEach((x, i) => { const z = bays.length === 2 || bays[0] === (i ? 1 : -1) ? out : 0; g.push(0, 0, z); pane(g, x, .85, Math.min(1.9, wd * .3), 1.5, { nx: 2, tree: R() < .4 }); pane(g, x, 3.5, Math.min(1.8, wd * .28), 1.3, { nx: 2 }); g.pop(); }); if (w > 6) { pane(g, 0, 3.55, .85, 1.2); door(g, 0, .3, 1, 2.05, pick(DOORS), { wreath: R() < .6 }); } else door(g, wd * .34, .3, .85, 2, pick(DOORS), { wreath: R() < .5 }); });
    rest(2); if (d <= w * 1.15) { chimney(g, -w / 2 + .75, 0, h + up - 1.1, h + up + 1.2, c, La, 3, .5); if (w > 8) chimney(g, w / 2 - .75, 0, h + up - 1.1, h + up + 1.2, c, La, 3, .4); } else chimney(g, 0, -d / 2 + .8, h + up - 1, h + up + 1.2, c, La, 2, .5);
    if (lit) eaveLights(g, -w / 2, w / 2, h - .2, d / 2 + .42, pick([0, 1, 1, 2])); return;
  }
  if (k === 'c') {                  // a storey and a half, with dormers
    const h = 3; base(w, d, h); const rh = Math.min(3.9, Math.min(w, d) * .5), rot = d > w * 1.15; ridge(g, w, d, h, rh, o); chimney(g, rot ? 0 : -w / 2 + .7, rot ? -d / 2 + .7 : 0, h + rh - .9, h + rh + 1.2, c, La, 2, .6);
    if (!rot && w > 6) for (const s of [-1, 1]) { const x = s * w * .26, z = d * .24; g.box(x, h + .2, z, 1.75, rh * .62, d * .34, trim === '#3c4468' ? '#e9e5dc' : c, { L: La, only: 'frl', sn: .4 }); g.box(x, h + .2 + rh * .62, z + .05, 2.05, .2, d * .36, SNOWC); g.push(x, h + .1, z + d * .17); pane(g, 0, .45, 1.15, Math.max(.7, rh * .62 - .75), { nx: 2 }); g.pop(); }
    onWall(g, 'f', w, d, wd => { if (wd > 5.4) { for (const s of [-1, 1]) pane(g, s * wd * .31, .85, Math.min(2, wd * .24), 1.35, { nx: 2, tree: R() < .45 }); door(g, 0, .3, .98, 2, pick(DOORS), { wreath: R() < .7 }); } else { pane(g, -wd * .2, .85, wd * .34, 1.35, { tree: R() < .4 }); door(g, wd * .26, .3, .85, 2, pick(DOORS)); } if (rot) pane(g, 0, h + .35, 1.1, 1.1); });
    rest(1); if (lit) eaveLights(g, -w / 2, w / 2, h - .15, d / 2 + .42, pick([0, 1, 2])); return;
  }
  if (k === 'b') {
    const h = 2.75, rot = d > w * 1.2; base(w, d, h); if (rot) g.push(0, 0, 0, Math.PI / 2); hip(g, rot ? d : w, rot ? w : d, h, Math.min(3.1, Math.min(w, d) * .4), { c: roof, trim }); if (rot) g.pop(); chimney(g, rot ? 0 : -w * .24, rot ? -d * .2 : .2, h + 1, h + 3.4, c, La, 1, .6);
    onWall(g, 'f', w, d, wd => { if (wd > 5.6) { for (const s of [-1, 1]) { const q = Math.min(2.3, wd * .27); pane(g, s * wd * .31, .8, q, 1.4, { nx: 3, tree: R() < .5 }); } door(g, 0, .3, 1, 2, pick(DOORS), { wreath: R() < .7 }); } else { pane(g, -wd * .2, .8, wd * .36, 1.4, { nx: 2, tree: R() < .5 }); door(g, wd * .27, .3, .85, 2, pick(DOORS)); } });
    rest(1); if (lit) eaveLights(g, -w / 2 - .2, w / 2 + .2, h - .15, d / 2 + .5, pick([0, 1, 2])); return;
  }
  if (k === 's' || k === 't') {     // semis and terraces: a run of front doors
    const h = 5.2, n = Math.max(k === 's' ? 2 : 1, Math.round(w / (k === 's' ? 6 : 5.6))), u = w / n; base(w, d, h); ridge(g, w, d, h, Math.min(2.9, up), o); if (d <= w * 1.15) for (let i = n > 2 ? 1 : 0; i <= n; i += 2) chimney(g, clamp(-w / 2 + i * u, -w / 2 + .8, w / 2 - .8), 0, h + Math.min(2.9, up) - .9, h + Math.min(2.9, up) + 1.2, c, La, 2, .5);
    onWall(g, 'f', w, d, () => { for (let i = 0; i < n; i++) { const x = (i + .5) * u - w / 2, s = i % 2 ? -1 : 1, q = Math.min(1.7, u * .34); pane(g, x - s * u * .17, .85, q, 1.35, { nx: 2, tree: R() < .4 }); pane(g, x - s * u * .17, 3.45, q * .95, 1.2, { nx: 2 }); door(g, x + s * u * .28, .3, .88, 2, pick(DOORS), { wreath: R() < .5 }); if (u > 4.4) pane(g, x + s * u * .28, 3.45, .8, 1.1); } });
    rest(2, 3.4); if (lit) eaveLights(g, -w / 2, w / 2, h - .2, d / 2 + .42, pick([0, 1])); return;
  }
  if (k === 'm') { const h = 8, rh = Math.min(3, up); base(w, d, h); ridge(g, w, d, h, rh, o); if (d <= w * 1.15) for (const x of [-w / 2 + .8, w / 2 - .8]) chimney(g, x, 0, h + rh - 1, h + rh + 1.4, c, La, 4, .5); onWall(g, 'f', w, d, wd => { for (let j = 0; j < 3; j++) spread(wd, 2.9, (x, i, n) => { if (j === 0 && i === (n >> 1)) return door(g, x, .3, 1.1, 2.2, pick(DOORS), { wreath: 1 }); pane(g, x, .9 + j * 2.65, 1.25, 1.45, { tree: j === 0 && R() < .3 }); }); }); rest(3); return; }
  { const h = 4.2; base(w, d, h); flatRoof(g, w, d, h, trim); onWall(g, 'f', w, d, wd => { spread(wd, 3.6, (x, i, n) => { if (i === (n >> 1)) door(g, x, .1, 1.7, 2.3, pick(DOORS)); else pane(g, x, .9, 2.3, 1.6, { nx: 3, ny: 1, bare: 1 }); }); }); rest(1, 3.8); }
}
const homes = [];
bar(.42, 'Building 1,300 houses…'); await tick();
for (const q of D_HOMES.split(';')) { const v = q.split(','); homes.push([+v[0], +v[1], +v[2], +v[3], v[4] / 100, v[5]]); }
const footprint = (x, z, w, d, r, m = .6) => { const n = Math.max(1, Math.round(Math.max(w, d) / Math.min(w, d))), a = Math.min(w, d) / 2 + m, cr = Math.cos(r), sr = Math.sin(r); for (let i = 0; i < n; i++) { const t = ((i + .5) / n - .5) * Math.max(w, d), lx = w >= d ? t : 0, lz = w >= d ? 0 : t; taken.push([x + lx * cr + lz * sr, z - lx * sr + lz * cr, a]); } };
for (const [x, z, w, d, r] of homes) footprint(x, z, w, d, r);
// a few houses are built so tight to a neighbour or the edge of the map that nobody could reach the front door, so they get one at the side too
const SIDE_DOOR = new Set('10,-391 -475,209 33,-90 -350,243 55,-51 248,-405 -475,383 -321,38 289,-474 -478,-68 350,-689 -85,171 -37,-198 180,-725 186,-726 -246,-122 -354,-717 -359,-718 -364,-719 7,-351 15,-345 11,-348'.split(' '));
function place([x, z, w, d, ry, k]) {
  const cr = Math.cos(ry), sr = Math.sin(ry), at = (lx, lz) => [x + lx * cr + lz * sr, z - lx * sr + lz * cr], hAt = (a, b) => { const p = at(a, b); return H(p[0], p[1]); };
  let hi = -1e9, lo = 1e9; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) { const h = hAt(a * w / 2, c * d / 2); hi = Math.max(hi, h); lo = Math.min(lo, h); }
  const y = Math.max(lo + (hi - lo) * .6, hAt(0, d / 2 + .4) - .12), g = tile(x, z); g.push(x, y, z, ry); doorKind = k === 'h' || k === 'g' ? null : k; home(g, k, w, d); if (SIDE_DOOR.has(`${Math.round(x)},${Math.round(z)}`)) onWall(g, 'r', w, d, wd => door(g, Math.round(wd / 5) > 1 ? 0 : 1.3, .3, .95, 2, '#2f7a55', { wreath: 1 })); doorKind = null;
  spill(g, 0, d / 2 + 1.5, 7.5, k === 'g' ? .05 : .32); if (k !== 'g') spill(g, 0, -d / 2 - 1, 5, .12);
  const f = at(0, d / 2); let own = null, od = 18; for (const r of roadsAt(f[0], f[1])) { const n = r.path.near(f[0], f[1], 18); if (n && n.d < od) { od = n.d; own = [r, n]; } }
  if (own && k !== 'g') {
    const [rd, n] = own, set = od - rd.w / 2 - 2.35, gy = (lx, lz) => hAt(lx, lz) - y;
    if (set > 1.4 && set < 10 && k !== 'h') {
      const fz = d / 2 + set - .1, half = Math.min(w / 2 + .9, 10), kind = pick(['wall', 'wall', 'hedge', 'fence']), e1 = at(-half, fz), e2 = at(half, fz), a = at(0, d / 2), b2 = at(0, fz + 1.6), clear = p => roadGap(p[0], p[1]) > 1.8 && !near(p[0], p[1]).some(c => c.hd > .5 && inBox(c, p[0], p[1], .4)); line(mg, [a, b2], '#0c0', 1.4);
      if (R() < .8 && k !== 't') { if (clear(e1)) edge(g, -half, -.95, fz, kind); if (clear(e2)) edge(g, .95, half, fz, kind); }
      if (R() < .13 && w > 6) { const X = pick([-1, 1]) * w * .32, Z = d / 2 + set * .55; snowman(g, X, gy(X, Z) - .05, Z, { r: R() - .5 }); }
      if (R() < .3 && w > 5) { const X = w / 2 - 1.6; g.push(0, gy(X, d / 2 + .8), 0); bins(g, X, d / 2 + .75, 1 + Math.floor(R() * 3)); g.pop(); }
    }
    if (R() < .17 && rd.w < 6.1 && n.s > 8 && n.s < rd.path.len - 10) { const q = rd.path.at(n.s + 3), sd = (f[0] - q.x) * -q.dz + (f[1] - q.z) * q.dx > 0 ? 1 : -1, o2 = rd.w / 2 - .1, X = q.x - q.dz * sd * o2, Z = q.z + q.dx * sd * o2; if (roadGap(X, Z, rd) > 5 && !parked.some(p => Math.hypot(p[0] - X, p[1] - Z) < 6)) { parked.push([X, Z]); tile(X, Z).loose(g2 => { g2.push(X, H(X, Z) - .03, Z, Math.atan2(q.dx, q.dz) + (R() < .5 ? Math.PI : 0)); car(g2, pick(CARS)); g2.pop(); }); } }
  }
  g.pop();
}
const parked = [], CARS = ['#b3293e', '#2c5b8f', '#d9dde8', '#38405e', '#5f8f7a', '#e3b23c'];

// ---------------- Argyll Street and Ferry Brae: shops built up from their exact outlines
const shopNames = D_SHOPS.filter(s => !/Morrisons$|Co-op|Lorne|Boat House|Rock Cafe|Top Shop|RBS|Funeral|SM Brow/.test(s[2])).map(s => [...s, 0]), spare = ['Gift Shop', 'Toys and Games', 'Fishmonger', 'Tearoom', 'Records', 'Knitwear', 'Sweet Shop', 'Framing'];
const FRONTS = [['#0d6270', '#ffffff'], ['#8d1737', '#ffe9c0'], ['#1f2c55', '#ffffff'], ['#1f6f4f', '#ffe9a8'], ['#5c3f86', '#ffe3a3'], ['#f2b8c6', '#6a1230'], ['#26233f', '#ffd071'], ['#e0912f', '#2a1530'], ['#c4213a', '#ffffff'], ['#dfe6ef', '#1f3563']];
function shopFront(g, x, w, name, i) {
  const [bg, fg] = FRONTS[i % FRONTS.length], W1 = w - .5, dw = 1.05, gw = W1 - dw - .9, gx = x - W1 / 2 + gw / 2 + .3; g.box(x, -.4, .02, W1, 3.6, .12, bg, { sn: 0, only: 'flrt' }); g.face([[gx - gw / 2, .62, .2], [gx + gw / 2, .62, .2], [gx + gw / 2, 2.5, .2], [gx - gw / 2, 2.5, .2]], '#ffd996', { em: 1.4, sn: 0 });
  for (let q = 1; q < Math.round(gw / 1.5); q++) g.box(gx - gw / 2 + q * gw / Math.round(gw / 1.5), .62, .22, .07, 1.88, .05, '#fff4df', { sn: 0, only: 'flr' });
  const n = Math.floor(gw / .62); for (let k = 0; k < n; k++) { const q = gx - gw / 2 + .32 + k * .62, c = pick(FAIRY); if (k % 2) g.fine.box(q, .63, .3, .32, .22 + R() * .5, .18, c, { em: .5, sn: 0 }); else g.fine.sph(q, .8, .3, .16, .19, .11, c, { em: .5, sn: 0, seg: 7, rings: 5 }); }
  door(g, x + W1 / 2 - dw / 2 - .25, .15, dw - .1, 2.2, bg, { sur: '#2a2140', wreath: i % 2 }); signs.add(g, x, 2.92, .24, Math.min(W1 - .3, 6.2), .58, label(420, 42, bg, fg, [name], { size: .76, span: 1, dy: 3, font: i % 3 ? SANS : GOTH }), .9);
  if (i % 4 === 1) { const m = Math.max(4, Math.round(W1 / .62)); for (let k = 0; k < m; k++) { const a = x - W1 / 2 + k * W1 / m, b = a + W1 / m, cc = k % 2 ? '#fff4e2' : bg; g.face([[a, 2.12, 1.3], [b, 2.12, 1.3], [b, 2.6, .15], [a, 2.6, .15]], cc, { sn: .5 }); g.face([[a, 1.92, 1.31], [b, 1.92, 1.31], [b, 2.12, 1.3], [a, 2.12, 1.3]], cc, { sn: 0 }); } }
  spill(g, x, 2, 7, .5);
}
const blocks = many(D_POLY); let shopI = 0;
for (const P of blocks) for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const l = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); for (let s = 0; s <= l; s += 4) { const x = lerp(P[j][0], P[i][0], s / l), z = lerp(P[j][1], P[i][1], s / l); taken.push([x, z, 2.6]); } }
function block0(P) {
  let y = -1e9, lo = 1e9; for (const p of P) { const h = H(p[0], p[1]); lo = Math.min(lo, h); y = Math.max(y, h); } y = Math.max(lo + .2, Math.min(y, lo + 1.6));
  const h = R() < .3 ? 8.4 : 5.9, cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[1], 0) / P.length, G0 = tile(cx, cz), back = pick(HARL);
  for (const t of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), [])) { const f = t.map(i => [P[i][0], y + h, P[i][1]]), up = (f[1][2] - f[0][2]) * (f[2][0] - f[0][0]) - (f[1][0] - f[0][0]) * (f[2][2] - f[0][2]) > 0; G0.face(up ? f : f.reverse(), SNOWC); }
  for (let i = 0; i < P.length; i++) {
    let a = P[i], b = P[(i + 1) % P.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .4) continue; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (inPoly(P, mx + nx * .15, mz + nz * .15)) { [a, b] = [b, a]; nx = -nx; nz = -nz; }
    const g = tile(mx, mz), ry = Math.atan2(nx, nz), gap = roadGap(mx + nx * 1.5, mz + nz * 1.5), street = gap < 5.6 && l > 4.2 && !inPoly(P, mx + nx * 3, mz + nz * 3) && roadGap(mx + nx * 3.2, mz + nz * 3.2) < gap - .9; g.push(mx, y, mz, ry); wall(g, 0, -.6, l, 1.2, -5, h + 1);
    const n = street ? Math.max(1, Math.round(l / 6.6)) : 1, u = l / n;
    for (let q = 0; q < n; q++) {
      const x = (q + .5) * u - l / 2, [c, La] = street ? pick(R() < .62 ? STONE : HARL) : back, e = street ? h + (R() < .3 ? .9 : 0) : h + .35, hw = u / 2; g.face([[x - hw, -5, 0], [x + hw, -5, 0], [x + hw, e, 0], [x - hw, e, 0]], c, { L: La }); g.box(x, e, -.12, u, .22, .5, street ? '#e9e0cc' : c, { sn: .9 });
      if (!street) { spread(l, 4.2, X => { for (let j = 0; j < (h > 6 ? 3 : 2); j++) if (R() < .5 && l > 2.6) pane(g, X, .95 + j * 2.6, 1.15, 1.25, { bare: 1 }); }); continue; }
      const wx = g.world(x, 0, 1.5), gy = clamp(H(wx[0], wx[2]) - y, -2.2, 1.5); let nm = null, bd = 13; for (const s of shopNames) { const D = Math.hypot(s[0] - wx[0], s[1] - wx[2]) + s[3] * 99; if (D < bd) { bd = D; nm = s; } } if (nm) nm[3] = 1; g.push(0, gy, 0); if (u > 3.6) shopFront(g, x, u, nm ? nm[2] : spare[shopI % spare.length], nm ? Math.abs(Math.round(nm[0] * 3 + nm[1])) : shopI); shopI++; g.pop();
      for (let j = 1; 1.1 + j * 2.65 + 1.4 < e + .3; j++) spread(u - .6, 2.2, X => pane(g, x + X, 1.1 + j * 2.6, 1.05, 1.4, { bare: j > 1 }));
      const rh = 2.5, rd = Math.min(7, 5.5); g.push(x, 0, -rd / 2 - .1); gable(g, u, rd, e + .15, rh, { c: pick(ROOFS), wall: c, wL: La, over: .22, side: 0, trim: '#d9d2c4' }); g.pop(); if (q === 0 || R() < .5) chimney(g, x - hw + .7, -rd / 2, e + 1.4, e + rh + 1.7, c, La, 4, .7);
      if (R() < .75) eaveLights(g, x - hw + .1, x + hw - .1, e - .1, .34, pick([0, 1, 0, 2]));
    }
    g.pop();
  }
}
function snowman(g, x, y, z, o = {}) {
  g.sph(x, y + .5, z, .62, .56, .62, SNOWC, { rings: 8, seg: 12 }); g.sph(x, y + 1.28, z, .44, .42, .44, SNOWC, { rings: 8, seg: 12 }); g.sph(x, y + 1.88, z, .32, .31, .32, SNOWC, { rings: 8, seg: 12 });
  g.push(x, y, z, o.r || 0); for (const s of [-1, 1]) g.sph(s * .11, 1.95, .29, .042, .05, .03, '#1c1a30', { seg: 6, rings: 4, sn: 0 }); g.beam([0, 1.87, .28], [0, 1.84, .66], .06, .008, '#ff8a2a', { sn: 0, em: .2 });
  for (let i = 0; i < 3; i++) g.sph(0, 1.1 + i * .16, .43 - Math.abs(i - 1) * .02, .035, .035, .03, '#1c1a30', { seg: 5, rings: 4, sn: 0 });
  for (const s of [-1, 1]) { g.beam([s * .36, 1.36, 0], [s * .98, 1.72, .1], .035, .02, '#5a3c2c', { sn: .5 }); g.beam([s * .78, 1.6, .06], [s * .92, 1.9, .02], .02, .012, '#5a3c2c', { sn: .5 }); }
  const sc = o.scarf || pick(['#d2364b', '#2f8a5a', '#3567b5', '#e0912f']); g.cyl(0, 1.56, 0, .34, .3, .16, sc, { seg: 12, sn: 0, L: L.knit }); g.box(.2, 1.12, .33, .15, .5, .07, sc, { sn: 0, L: L.knit });
  if (o.hat === 'roman') { g.sph(0, 2.0, 0, .36, .33, .36, '#d9a441', { p1: 1.7, sn: 0, em: .15 }); g.box(0, 2.22, 0, .1, .42, .74, '#c8283c', { sn: 0 }); for (const s of [-1, 1]) g.box(s * .3, 1.72, .1, .05, .34, .2, '#d9a441', { sn: 0 }); }
  else { g.cyl(0, 2.1, 0, .42, .42, .05, '#26233f', { seg: 12, sn: .3 }); g.cyl(0, 2.14, 0, .27, .25, .42, '#26233f', { seg: 12, sn: .6 }); g.cyl(0, 2.17, 0, .28, .275, .09, '#d2364b', { seg: 12, sn: 0 }); }
  g.pop(); const p = g.world(x, y, z); post(p[0], p[2], .6, p[1] + 2.2);
}
function car(g, c) {                                               // parked and snowed in; faces local +z
  const b = { sn: .8 }; g.box(0, .34, 0, 1.76, .56, 4.1, c, b); g.box(0, .5, 2.02, 1.6, .34, .16, c, b);
  const y = .9, h = .62, z0 = -1.55, z1 = 1.0, t0 = -1.15, t1 = .35, w = .84, v = .66;
  g.face([[-w, y, z1], [w, y, z1], [v, y + h, t1], [-v, y + h, t1]], '#46568c', { sn: .15, em: .1 }); g.face([[w, y, z0], [-w, y, z0], [-v, y + h, t0], [v, y + h, t0]], '#46568c', { sn: .15, em: .1 });
  g.face([[w, y, z1], [w, y, z0], [v, y + h, t0], [v, y + h, t1]], '#3b4779', { sn: 0, em: .1 }); g.face([[-w, y, z0], [-w, y, z1], [-v, y + h, t1], [-v, y + h, t0]], '#3b4779', { sn: 0, em: .1 });
  g.box(0, y + h, (t0 + t1) / 2, v * 2 + .06, .17, t1 - t0 + .1, SNOWC); g.box(0, .9, 1.55, 1.5, .1, .95, SNOWC);
  for (const s of [-1, 1]) for (const z of [-1.28, 1.3]) { g.push(s * .84, .34, z, s > 0 ? Math.PI / 2 : -Math.PI / 2); for (let i = 0; i < 1; i++) { const p = []; for (let k = 0; k < 12; k++) { const a = -k / 12 * TAU; p.push([Math.sin(a) * .34, Math.cos(a) * .34, .07]); } g.face(p, '#23223a', { sn: 0 }); g.face(p.map(q => [q[0] * .55, q[1] * .55, .08]), '#a9b0cc', { sn: 0 }); } g.pop(); }
  for (const s of [-1, 1]) { g.sph(s * .62, .66, 2.08, .16, .12, .05, '#f4f0dd', { seg: 8, rings: 5, sn: 0, em: .25 }); g.box(s * .7, .6, -2.06, .26, .18, .05, '#c42739', { sn: 0, em: .3 }); }
  wall(g, 0, 0, 1.8, 4.2, -.5, 1.5);
}
const BINS = ['#2f4ba0', '#7a4a2c', '#2f7a46', '#4d5168'];
function bins(g0, x, z, n) { const g = g0.fine; for (let i = 0; i < n; i++) { const X = x + i * .72; g.box(X, 0, z, .56, .95, .6, BINS[(i + Math.floor(R() * 4)) % 4], { sn: .3 }); g.box(X, .95, z + .02, .62, .14, .68, SNOWC); } }
// low garden wall or hedge along local x, dipping with the ground
function edge(g, x0, x1, z, kind) {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 3)); if (Math.abs(x1 - x0) < .5) return;
  for (let i = 0; i < n; i++) {
    const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), m = (a + b) / 2, p = g.world(m, 0, z), y = H(p[0], p[2]) - p[1], w = b - a;
    if (kind === 'wall') { g.box(m, y - 1.4, z, w + .02, 2.15, .26, '#a5876f', { L: L.brick }); g.box(m, y + .75, z, w + .08, .13, .4, SNOWC); }
    else if (kind === 'hedge') { g.box(m, y - 1.2, z, w + .02, 2.1, .7, '#2c5f4a', { sn: .5, L: L.harl }); for (let k = 0; k < 3; k++) g.fine.sph(lerp(a, b, (k + .5) / 3), y + .9, z, w / 5, .2 + R() * .1, .46, SNOWC, { seg: 7, rings: 4, p1: 1.7 }); }
    else { for (let k = 0; k < 4; k++) g.fine.box(lerp(a, b, k / 4), y - 1.4, z, .08, 2.4, .08, '#3a4163', { sn: .3, only: 'flrt' }); g.box(m, y + .85, z, w, .07, .07, '#3a4163', { sn: .9 }); g.box(m, y + .35, z, w, .05, .05, '#3a4163', { sn: .9 }); }
    wall(g, m, z, w, kind === 'hedge' ? .8 : .34, y - .5, y + (kind === 'hedge' ? 1.1 : .92));
  }
}
