// ============================================================ places, presents and the plot
bar(.97, 'Wrapping the presents…'); await tick();
const inFront = (id, k = 2.6) => { const d = roomDoors[id]; return [d.x + Math.sin(d.ry) * k, d.z + Math.cos(d.ry) * k, d.ry + Math.PI]; }, facing0 = (x, z, tx, tz) => [x, z, Math.atan2(tx - x, tz - z)];
const START = [...byTree(1.2, -11), TREE.r];
const PLACES = [
  { id: 'tree', n: 'Argyll Gardens', x: TREE.x, z: TREE.z, r: 15, f: 'The town tree. Tablet on the left, hot chocolate on the right.', tp: START },
  { id: 'pier', n: 'Dunoon Pier', x: 200, z: 108, r: 30, f: 'Rebuilt in 1898 for the Clyde steamers. There’s no better timber pier left in Scotland.', tp: facing0(146, 66.5, 197, 100) },
  { id: 'hall', n: 'The Queen’s Hall', x: roomDoors.hall.x, z: roomDoors.hall.z, r: 13, f: 'There’s a Christmas ceilidh on, and you’re invited.', tp: inFront('hall'), room: 1 },
  { id: 'museum', n: 'Castle House Museum', x: roomDoors.museum.x, z: roomDoors.museum.z, r: 12, f: 'Built in the 1820s as a holiday home for the Lord Provost of Glasgow. It’s quiz night.', tp: inFront('museum'), room: 1 },
  { id: 'church', n: 'St John’s Church', x: roomDoors.church.x, z: roomDoors.church.z, r: 16, f: 'Finished in 1877. Look up, the spire’s a big one.', tp: inFront('church', 3), room: 1 },
  { id: 'lorne', n: 'The Lorne', x: roomDoors.lorne.x, z: roomDoors.lorne.z, r: 12, f: 'A warm fire and a fiddler, up Argyll Street.', tp: inFront('lorne'), room: 1 },
  { id: 'mary', n: 'Highland Mary', x: 121, z: 187, r: 9, f: 'Mary Campbell, loved by Robert Burns. She’s watched the Firth since 1896.', tp: facing0(125.5, 189, 121, 187) },
  { id: 'castle', n: 'Castle Hill', x: HILL.x, z: HILL.z, r: 13, f: 'Mary, Queen of Scots came to Dunoon Castle in 1563. The sledging’s better now.', tp: facing0(101, 169, 101, 120) },
  { id: 'burgh', n: 'The Burgh Hall', x: LM.burgh[0], z: LM.burgh[1] - 6, r: 15, f: 'Crowsteps, a turret and a rose window, from 1874.', tp: facing0(LM.burgh[0] - 2, LM.burgh[1] - 15, LM.burgh[0], LM.burgh[1]) },
  { id: 'kirk', n: 'The High Kirk', x: LM.highkirk[0], z: LM.highkirk[1] - 6, r: 14, f: 'Finished in 1816, in a kirkyard far older than that.', tp: facing0(LM.highkirk[0] - 1, LM.highkirk[1] - 14, LM.highkirk[0], LM.highkirk[1]) },
  { id: 'ferry', n: 'The Ferry Terminal', x: 172, z: 190, r: 19, f: 'Boats across the Firth to Gourock, right through Christmas Eve.', tp: facing0(158, 201, 206, 191) },
  { id: 'stadium', n: 'Dunoon Stadium', x: 37, z: -805, r: 38, f: 'Home of the Cowal Highland Gathering every August. Have a go at the caber.', tp: facing0(PAD.stadium.x + 18, PAD.stadium.z + 14, PAD.stadium.x - 4, PAD.stadium.z) },
  { id: 'westbay', n: 'West Bay', x: PAD.swings.x, z: PAD.swings.z, r: 26, f: 'Shingle, swings and a long view down the Clyde.', tp: facing0(PAD.swings.x + 8, PAD.swings.z - 18, PAD.swings.x, PAD.swings.z) },
  { id: 'bridge', n: 'The Red Bridge', x: BRIDGE.x, z: BRIDGE.z, r: 10, f: 'Over the Balgie Burn, a step back from the shore.', tp: facing0(-359, 325.5, BRIDGE.x, BRIDGE.z) },
  { id: 'eastbay', n: 'East Bay', x: 74, z: -222, r: 20, f: 'The prom runs from here all the way to Kirn.', tp: facing0(62, -214, 110, -240) }
];
const COLS = ['#c3263f', '#2566b8', '#1f8a5b', '#e8a92e', '#7a4cc0', '#e8638f'];
const beamUp = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 v; varying float d; varying float e; void main(){v=uv; vec4 m=modelViewMatrix*vec4(position,1.); d=-m.z; e=abs(normalize(normalMatrix*normal).z); gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 v; varying float d; varying float e; uniform float uTime; void main(){ float a=pow(clamp(1.-v.y,0.,1.),1.7)*(.75+.25*sin(uTime*2.+v.y*14.))*smoothstep(1.5,7.,d)*pow(clamp(e,0.,1.),2.2); gl_FragColor=vec4(vec3(1.,.72,.26)*a*.40,1.); }' });
const GIFTS = [
  { x: 217.6, z: 65.5, y: DECKS[0].y }, { x: 118.5, z: 183 }, { x: -352, z: 455, h: 'on the beach' }, { x: PAD.stadium.x - 22, z: PAD.stadium.z - 10 }, { x: -101, z: -391 }, { x: 113, z: 239 }, { x: 16, z: 82 }, { x: 118, z: -272 }, { room: 'hall', x: 8.4, z: -4.2 },
  { room: 'lorne', x: -5.6, z: 2.2 }, { room: 'church', x: 3.4, z: -11.7, y: .48 }, { quiz: 1 }
];
GIFTS.forEach((p, i) => {
  p.i = i; if (p.quiz) return; const g = new Geo(), c = COLS[i % 6], rb = ['#ffd257', '#ffffff'][i % 2], O = { sn: 0, em: .28 }; g.box(0, -.35, 0, .72, .62, .72, c, O); g.box(0, .2, 0, .8, .18, .8, c, { sn: 0, em: .42 }); g.box(0, -.36, 0, .16, .76, .83, rb, O); g.box(0, -.36, 0, .83, .76, .16, rb, O); for (const s of [-1, 1]) { g.sph(s * .17, .5, 0, .17, .11, .07, rb, O); } g.sph(0, .46, 0, .07, .07, .07, rb, O);
  p.m = new THREE.Group(); p.m.add(mesh(g)); const rm = p.room && rooms[p.room]; p.wx = rm ? rm.x + p.x : p.x; p.wz = rm ? rm.z + p.z : p.z; p.wy = (rm ? (p.y || 0) : p.y || H(p.x, p.z)) + .85; p.m.position.set(p.wx, p.wy, p.wz); p.m.add(pointsMesh([{ x: 0, y: .1, z: 0, c: '#ffe08a', s: 3.6, halo: 1 }], { gain: .32, soft: 1, max: 300, pull: 2 }));
  if (!rm) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .75, 26, 14, 1, true), beamUp); b.position.y = 12; b.renderOrder = 7; p.m.add(b); } (rm ? rm.grp : outdoors).add(p.m); p.m.visible = !S.got.includes(i);
});
const TOTAL = GIFTS.length;
// presents gathered so far sit under the town tree
const under = COLS.concat(COLS).map((c, i) => { const g = new Geo(), a = i / 12 * TAU, s = .55 + (i % 3) * .16; g.box(0, 0, 0, s, s * .8, s, c, { sn: 0, em: .35 }); g.box(0, 0, 0, s * .2, s * .82, s * 1.03, '#ffd257', { sn: 0, em: .45 }); g.box(0, 0, 0, s * 1.03, s * .82, s * .2, '#ffd257', { sn: 0, em: .45 }); const m = mesh(g); m.position.set(TREE.x + Math.sin(a) * 2.6, PAD.tree.y, TREE.z + Math.cos(a) * 2.6); m.rotation.y = a * 3; outdoors.add(m); return m; });
const refreshUnder = () => under.forEach((m, i) => m.visible = i < S.got.length); refreshUnder();

// ============================================================ player
const me = person({ coat: COATS[S.coat] || COATS[0], hatc: '#2566b8', scarf: '#ffd257', skin: '#f3c7a4', hair: '#6a4128' }); scene.add(me.grp);
const pl = { x: START[0], y: 0, z: START[1], vx: 0, vz: 0, vy: 0, yaw: START[2], safe: null, wet: 0, ground: true, room: null, throwT: 0, sled: null, warm: 0 };
const cam = { yaw: START[2] + Math.PI, pitch: .20, dist: 6.4, d: 6.4, held: false, keep: null, x: 0, y: 0, z: 0, shake: 0 };   // yaw = direction from player back to camera
function recolour() { const n = person({ coat: COATS[S.coat], hatc: S.coat === 1 ? '#c3263f' : '#2566b8', scarf: S.coat === 3 ? '#c3263f' : '#ffd257', skin: '#f3c7a4', hair: '#6a4128' }); for (const k of ['body', 'head', 'aL', 'aR', 'lL', 'lR']) me[k].geometry = n[k].geometry; }
if (S.coat) recolour();
const sled = (() => { const g = new Geo(), O = { sn: 0, L: L.wood }; for (const s of [-1, 1]) { g.box(s * .26, .02, 0, .05, .07, 1.4, '#c81e33', N0); g.beam([s * .26, .05, .7], [s * .26, .34, .98], .035, .035, '#c81e33', N0); for (const z of [-.45, .35]) g.box(s * .26, .06, z, .05, .2, .06, '#c81e33', N0); } for (let i = 0; i < 4; i++) g.box(-.24 + i * .16, .26, 0, .13, .05, 1.3, '#d9a05a', O); g.beam([-.26, .34, .98], [.26, .34, .98], .03, .03, '#c81e33', N0); const m = mesh(g); m.visible = false; outdoors.add(m); return { m, geo: m.geometry }; })();
{ const g = tile(0, 0); for (const [x, z, r] of [[101, 165, .4], [102.8, 165.6, .9], [99.6, 164.4, -.2]]) { const m = new THREE.Mesh(sled.geo, M.solid); m.position.set(x, H(x, z) + .02, z); m.rotation.y = r; m.castShadow = true; outdoors.add(m); } }

function groundAt(x, z, feet) {
  let y = pl.room ? 0 : H(x, z); if (!pl.room) { const d = deckAt(x, z); if (d !== null && feet > d - 1.4 && d > y) y = d; } for (const c of near(x, z)) if (!c.npc && c.y1 <= feet + .62 && c.y1 > y && inBox(c, x, z, .12)) y = c.y1; return y;
}
function pushOut(o, rad) {                                        // slide round anything solid
  for (let k = 0; k < 2; k++) for (const c of near(o.x, o.z)) {
    if (c.y1 <= o.y + .62 || c.y0 > o.y + 1.65 || c.off) continue;
    if (c.r !== undefined) { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz), m = c.r + rad; if (d < m) { const q = d || 1e-4; o.x = c.x + dx / q * m; o.z = c.z + dz / q * m; } continue; }
    const dx = o.x - c.x, dz = o.z - c.z, lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, ox = c.hw + rad - Math.abs(lx), oz = c.hd + rad - Math.abs(lz); if (ox <= 0 || oz <= 0) continue;
    let nx = lx, nz = lz; const inX = Math.abs(lx) < c.hw, inZ = Math.abs(lz) < c.hd;
    if (!inX && !inZ) { const ex = Math.abs(lx) - c.hw, ez = Math.abs(lz) - c.hd, d = Math.hypot(ex, ez); if (d >= rad) continue; const q = rad / (d || 1e-4); nx = Math.sign(lx) * (c.hw + ex * q); nz = Math.sign(lz) * (c.hd + ez * q); }
    else if (ox < oz) nx = (Math.sign(lx) || 1) * (c.hw + rad); else nz = (Math.sign(lz) || 1) * (c.hd + rad);
    o.x = c.x + nx * c.c + nz * c.s; o.z = c.z - nx * c.s + nz * c.c;
  }
}

// ============================================================ sound: everything is synthesised
const AU = { ctx: null, mode: 'out' };
const NOTE = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n), k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * 2 ** ((k - 9 + (m[3] - 4) * 12) / 12); };
const tune = s => s.trim().split(/\s+/).map(q => { const [n, d] = q.split(':'); return [n === '-' ? 0 : NOTE(n), +d]; });
const TUNES = {                                                   // all long out of copyright
  silent: { bpm: 84, n: tune('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:5 -:4') },
  manger: { bpm: 80, n: tune('C5:1 C5:1.5 Bb4:.5 A4:1 A4:1.5 G4:.5 F4:1 F4:1 E4:1 D4:1 C4:2 C4:1 C4:1.5 D4:.5 C4:1 C4:1 G4:1 E4:1 D4:1 C4:1 F4:1 A4:2 C5:1 C5:1.5 Bb4:.5 A4:1 A4:1.5 G4:.5 F4:1 F4:1 E4:1 D4:1 C4:2 C4:1 Bb4:1.5 A4:.5 G4:1 A4:1 G4:1 F4:1 G4:1 D4:1 E4:1 F4:4 -:4') },
  auld: { bpm: 112, n: tune('C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 -:3') },
  jingle: { bpm: 176, n: tune('E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4 -:4') },
  faithful: { bpm: 92, n: tune('G4:1 G4:2 D4:1 G4:1 A4:2 D4:2 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 G4:1 G4:2 F#4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 F#4:2 E4:1.5 D4:.5 D4:4 D5:2 C5:1 B4:1 C5:2 B4:2 A4:1 B4:1 G4:1 A4:1 F#4:1.5 E4:.5 D4:1 G4:1 G4:1 F#4:1 G4:1 A4:1 G4:2 D4:1 B4:1 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 B4:1 C5:1 B4:1 A4:1 G4:1 F#4:2 G4:1 C5:1 B4:2 A4:1.5 G4:.5 G4:4 -:4') }
};
const SETS = { home0: ['silent', 'manger'], home1: ['jingle'], home2: ['jingle', 'manger'], home3: ['auld', 'silent'], home4: ['manger', 'faithful'], hush: ['silent'], out: ['silent', 'manger'], lorne: ['auld'], hall: ['jingle', 'auld'], museum: ['manger'], church: ['faithful', 'silent'] };
function audioOn() {
  if (AU.ctx) { AU.ctx.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = AU.ctx = new C(); AU.out = c.createGain(); AU.out.gain.value = .9; const cp = c.createDynamicsCompressor(); AU.out.connect(cp).connect(c.destination);
  const len = c.sampleRate * 2.6, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); } AU.rev = c.createConvolver(); AU.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .5; AU.rev.connect(rg).connect(AU.out);
  AU.mus = c.createGain(); AU.mus.gain.value = S.music ? 1 : 0; AU.mus.connect(AU.out); AU.mus.connect(AU.rev); AU.sfx = c.createGain(); AU.sfx.gain.value = S.sfx ? 1 : 0; AU.sfx.connect(AU.out); AU.sfxR = c.createGain(); AU.sfxR.gain.value = 1; AU.sfxR.connect(AU.rev); AU.sfx.connect(AU.sfxR);
  const nb = AU.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const w = c.createBufferSource(); w.buffer = nb; w.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; AU.wind = c.createGain(); AU.wind.gain.value = .035; const l = c.createOscillator(), lg2 = c.createGain(); l.frequency.value = .11; lg2.gain.value = 190; l.connect(lg2).connect(f.frequency); l.start(); w.connect(f).connect(AU.wind).connect(AU.out); w.start(); AU.next = c.currentTime + .6; AU.i = 0; AU.k = 0;
}
function voice(kind, f, t, d, v = 1) {
  const c = AU.ctx, g = c.createGain(); g.connect(AU.mus); const osc = (type, fr, a, det = 0) => { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.value = fr; o.detune.value = det; q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + d + 2.2); return o; };
  if (kind === 'box') { osc('sine', f * 2, .5); osc('sine', f * 4.01, .18); osc('sine', f * 6.02, .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.115 * v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + 1.9); }
  else if (kind === 'fiddle') { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; g.disconnect(); g.connect(lp); lp.connect(AU.mus); const o = osc('sawtooth', f * 2, .34), vb = c.createOscillator(), vg = c.createGain(); vb.frequency.value = 5.6; vg.gain.value = f * .012; vb.connect(vg).connect(o.frequency); vb.start(t); vb.stop(t + d + 1); osc('sawtooth', f, .13, 5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.085 * v, t + .05); g.gain.setValueAtTime(.075 * v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d * .99); }
  else if (kind === 'organ') { [[1, .4], [2, .3], [3, .1], [4, .12], [.5, .3]].forEach(([m, a]) => osc('sine', f * m, a, m)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.085 * v, t + .06); g.gain.setValueAtTime(.085 * v, t + d * .92); g.gain.linearRampToValueAtTime(0, t + d + .12); }
  else { osc('triangle', f, .5); osc('sine', f * 2, .25); osc('triangle', f / 2, .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12 * v, t + .01); g.gain.exponentialRampToValueAtTime(.0006, t + Math.max(.4, d * 1.3)); }
}
function musicTick() {
  if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, mode = pl.room ? (pl.room.hush ? 'hush' : pl.room.id) : 'out'; if (mode !== AU.mode) { AU.mode = mode; AU.i = 0; AU.k = 0; AU.next = c.currentTime + .7; }
  while (AU.next < c.currentTime + .25) { const set = SETS[mode], t = TUNES[set[AU.k % set.length]]; if (AU.next < c.currentTime) AU.next = c.currentTime + .05; const [f, d] = t.n[AU.i], sec = d * 60 / t.bpm; if (f) { const kind = { out: 'box', lorne: 'fiddle', hall: 'fiddle', museum: 'keys', church: 'organ' }[mode] || (mode === 'hush' || mode === 'home0' ? 'box' : 'keys'), soft = mode.startsWith('home') ? .6 : mode === 'hush' ? .5 : 1; voice(kind, f, AU.next, sec, soft); if (kind === 'organ' || kind === 'keys') voice(kind, f * .5, AU.next, sec, .45 * soft); if (mode === 'hall') { voice('keys', f * .5, AU.next, sec * .6, .5); if (d >= 1) thud(150, .09, .16, 3); } if (kind === 'box' && AU.i % 3 === 0) voice('box', f * .5, AU.next, sec, .45 * soft); } AU.next += sec; if (++AU.i >= t.n.length) { AU.i = 0; AU.k++; AU.next += mode === 'out' ? 5 : 1; } }
}
function thud(f = 1700, d = .07, v = .22, q = 1) { if (!AU.ctx || !S.sfx) return; const c = AU.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = AU.noise; b.type = 'bandpass'; b.frequency.value = f * (.85 + Math.random() * .3); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(AU.sfx); s.start(t, Math.random() * 2); s.stop(t + d + .05); }
function ding(fs, gap = .09, v = .16, d = 1.3) { if (!AU.ctx || !S.sfx) return; const c = AU.ctx; fs.forEach((f, i) => { const t = c.currentTime + i * gap, g = c.createGain(); g.connect(AU.sfx); for (const [m, a] of [[1, 1], [2, .4], [3.01, .15]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * m; q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + d); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + d); }); }
function toll(t0 = 0, v = .3, f = 196) { if (!AU.ctx || !S.sfx) return; const c = AU.ctx, t = c.currentTime + t0, g = c.createGain(); g.connect(AU.sfx); [[.5, .5, 6], [1, .9, 5], [1.19, .55, 4], [1.5, .3, 3.2], [2, .5, 3], [2.52, .22, 2], [3.01, .16, 1.4], [4.1, .1, .9]].forEach(([m, a, d]) => { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * m; q.gain.setValueAtTime(a, t); q.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(q).connect(g); o.start(t); o.stop(t + d); }); g.gain.value = v; }

// ============================================================ words on screen
let toastT = 0, banT = 0;
const toast = (t, s = 2.6) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); toastT = s; };
const banner = (h, p = '', s = 4.5) => { const e = $('#banner'); e.querySelector('h2').textContent = h; e.querySelector('p').textContent = p; e.classList.add('on'); banT = s; };
let talk = null, facing = null;
function say(name, lines, end, opts) { talk = { name, lines: [].concat(lines), i: 0, end, opts }; keys.clear(); stick.x = stick.y = 0; showLine(); }
function showLine() {
  const t = talk, box = $('#talk'); box.hidden = false; box.querySelector('b').textContent = t.name; box.querySelector('p').textContent = t.lines[t.i]; const last = t.i === t.lines.length - 1, o = $('#opts'); o.replaceChildren();
  if (last && t.opts) { t.opts.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q; b.onclick = () => t.pick(i, b); o.append(b); }); $('#more').hidden = true; document.exitPointerLock?.(); } else { $('#more').hidden = false; $('#more').textContent = last ? 'Cheers' : 'Next'; } $('#act').hidden = true;
}
function nextLine() { const t = talk; if (!t || (t.opts && t.i === t.lines.length - 1)) return; if (++t.i < t.lines.length) showLine(); else { closeTalk(); t.end?.(); } }
const quiet = () => { if (talk) closeTalk(); facing = null; cam.t = 0; if (cam.keep) { [cam.yaw, cam.pitch] = cam.keep; cam.keep = null; } };
function closeTalk() { talk = null; $('#talk').hidden = true; }
$('#more').onclick = nextLine;
function hud() { $('#num').textContent = S.done ? 'All 12 home' : `${S.got.length} of ${TOTAL}`; }
function collect(i, quiet) { if (S.got.includes(i)) return; S.got.push(i); const p = GIFTS[i]; if (p.m) p.m.visible = false; ding([784, 988, 1175, 1568]); burst(pl.x, pl.y + 1.1, pl.z, 26, '#ffd257'); hud(); refreshUnder(); save(); if (S.got.length === TOTAL) { banner('That’s all twelve!', 'Take them back to Pip at the town tree.', 6); target = null; } else if (!quiet) toast(`Present found. ${TOTAL - S.got.length} to go.`); }

const QUIZ = [
  ['Whose sweetheart was Highland Mary?', ['Robert Burns', 'Walter Scott', 'Bonnie Prince Charlie'], 0, 'Robert Burns. Her statue has stood on Castle Hill since 1896.'],
  ['Which queen came to Dunoon Castle in 1563?', ['Queen Victoria', 'Mary, Queen of Scots', 'Queen Anne'], 1, 'Mary, Queen of Scots. She was here that July.'],
  ['What did Glaswegians call a trip down the Clyde by steamer?', ['Ower the hill', 'Up the road', 'Doon the watter'], 2, 'Doon the watter. Dunoon was one of the big stops.'],
  ['What happens at Dunoon Stadium every August?', ['The Cowal Highland Gathering', 'A sandcastle contest', 'The Scottish Cup final'], 0, 'The Cowal Highland Gathering. Pipers and dancers come from all over the world.'],
  ['Which navy had submarines in the nearby Holy Loch from 1961 to 1992?', ['The French', 'The American', 'The Norwegian'], 1, 'The American. Thousands of sailors and their families lived round here.']
];
function quiz() {
  const N = 'Ishbel'; if (S.got.includes(11)) return say(N, ['You’ve already cleaned me out. Go and give somebody else a chance!']);
  let q = 0, right = 0; const ask = () => { say(N, [QUIZ[q][0]], null, QUIZ[q][1]); talk.pick = (i, b) => { const ok = i === QUIZ[q][2]; [...$('#opts').children].forEach((e, k) => { e.disabled = true; if (k === QUIZ[q][2]) e.classList.add('ok'); }); if (!ok) b.classList.add('no'); else right++; ding(ok ? [880, 1175] : [220, 196], .1, .14, .5); setTimeout(() => { closeTalk(); say(N, [(ok ? 'Correct! ' : 'Not this time. ') + QUIZ[q][3]], () => { if (++q < QUIZ.length) ask(); else if (right >= 3) say(N, [`${right} out of 5. A proper Dunoon scholar! This parcel came down our chimney, so it must be for you.`], () => collect(11)); else say(N, [`${right} out of 5. You need three for the prize. Have a look round the cases, talk to folk, and come back.`]); }); }, 850); }; };
  say(N, ['Welcome to the Dunoon quiz! Five questions, all about the town. Get three and there’s a prize.'], ask);
}
const SPECIAL = {
  elf: () => {
    if (S.done) return say('Pip the elf', ['You saved Christmas in Dunoon! Santa’s still doing laps to say thank you. Look up, he’s round every minute.']);
    if (S.got.length === TOTAL) return say('Pip the elf', ['All twelve! You found every single one!', 'Stand back and look up at the sky…'], finale);
    if (!S.met) { S.met = 1; save(); return say('Pip the elf', ['Oh, thank goodness. Santa hit a gust over the Firth and twelve presents fell off the sleigh!', 'That’s him going round and round up there, looking for them.', 'They’re all over Dunoon. Look for the golden light, and follow the arrow at the top of the screen.', 'Some folk have picked them up already, so look inside the Lorne, the church, the museum and the Queen’s Hall too.', 'Bring all twelve back here to the tree. And hurry, it’s nearly time!']); }
    const left = TOTAL - S.got.length; say('Pip the elf', [`${left} still missing. ${!S.got.includes(11) ? 'I heard one’s a prize at the quiz in Castle House Museum.' : !S.got.includes(8) ? 'Try beside the stage in the Queen’s Hall.' : !S.got.includes(9) ? 'Try by the fire in the Lorne.' : !S.got.includes(10) ? 'There’s one near the big tree inside St John’s.' : 'Follow the arrow and look for the golden light.'}`]);
  },
  cocoa: () => say('Moira', [pick(['Hot chocolate? On the house tonight. Extra marshmallows, don’t tell Tam.', 'There you go. Careful, it’s roasting.'], Math.random)], () => { pl.warm = 75; ding([523, 659, 784], .1, .1); toast('Warmed through! You can run faster for a while.'); }),
  pint: () => say('Agnes', ['What can I get you?'], null, ['A pint of the usual', 'A mulled wine', 'A hot orange']) || (talk.pick = i => { closeTalk(); say('Agnes', [['There you are. The fiddler’s taking requests if you’re brave.', 'Good choice. Smells like Christmas, that.', 'Very sensible. It’s a long walk back to the pier.'][i]], () => { pl.warm = 60; ding([523, 659, 784], .1, .1); toast('Warmed through! You can run faster for a while.'); }); }),
  caller: () => say('Big Morna', [pick(['Take your partners! In for four, out for four, and birl!', 'You’re doing great! Mind the wee ones and keep turning to your left.'], Math.random)], () => { pl.warm = 60; ding([523, 659, 784, 1047], .08, .1); toast('You’ve got your dancing legs on. Faster for a while!'); }),
  quiz
};
function chat(n) { n.p.wave = 1.2; facing = n; if (SPECIAL[n.id]) return SPECIAL[n.id](); const l = n.lines[n.i % n.lines.length]; n.i++; say(n.name, [l]); }
function ringBell() { toll(0, .3); toll(1.5, .3); toll(3, .3); toast('The bell rings out over the town and away across the water.'); }
function lightCandle() { S.candles = (S.candles || 0) + 1; save(); ding([659, 784, 1047], .18, .1, 2); const r = rooms.church, k = (S.candles - 1) % 6, spots = [1, 4, 5, 2, 6, 3]; burst(r.x - 5.2, 1.2, r.z + 11.600, 10, '#ffc23d'); toast('You light a candle.'); const f = new THREE.Mesh(flameG, M.solid); f.position.set(r.x - 4.85, 1.02 + k * .0, r.z + 12.3 - spots[k] * .22); r.grp.add(f); }
const flameG = (() => { const g = new Geo(); g.cyl(0, -.14, 0, .04, .04, .12, '#fff1d8', { seg: 6, sn: 0, em: .4 }); g.sph(0, .03, 0, .026, .06, .026, '#ffc23d', { em: 4, sn: 0, seg: 6, rings: 5, ph: .4 }); return g.build(); })();

// ============================================================ going in and out
let busy = false; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fadeTo = async fn => { if (busy) return; busy = true; $('#fade').classList.add('on'); await new Promise(r => setTimeout(r, TEST ? 0 : 380)); fn(); lastT = performance.now(); setTimeout(() => { $('#fade').classList.remove('on'); busy = false; }, TEST ? 0 : 120); };
const MOOD = { out: ['#8f95ec', '#6d5a94', 1.55, '#c3ceff', 1.75, 1.35], in: ['#ffe2c8', '#75525c', 1.4, '#ffe3c0', .95, 1.02], hush: ['#c2b9ee', '#40335a', 1.15, '#c9bfff', .7, .78] };
function mood(k) { const m = MOOD[k]; hemi.color.set(m[0]); hemi.groundColor.set(m[1]); hemi.intensity = m[2]; moon.color.set(m[3]); moon.intensity = m[4]; U.uLocal.value = m[5]; }
function enter(id, d) { fadeTo(() => { const r = rooms[id]; quiet(); dismount(); if (d) { r.back = [pl.x, pl.z]; moveIn(r, d); } pl.room = r; outdoors.visible = false; r.grp.visible = true; U.uInside.value = 1; U.uFogK.value = 0; U.uLM.value = r.lm; U.uLMr.value.set(r.x - 22, r.z - 22, 1 / 44, 1 / 44); mood(r.hush ? 'hush' : 'in'); const s = r.spawn; Object.assign(pl, { x: r.x + s[0], z: r.z + s[1], y: 0, vx: 0, vz: 0, vy: 0, yaw: s[2] }); cam.yaw = 0; cam.d = 5; if (AU.wind) AU.wind.gain.value = .006; thud(300, .25, .3); banner(r.name || { lorne: 'The Lorne', museum: 'Castle House Museum', hall: 'The Queen’s Hall', church: 'St John’s Church' }[id], r.sub || '', r.sub ? 3.4 : 2.5); }); }
function leave() { fadeTo(() => { quiet(); const r = pl.room, d = roomDoors[r.id]; r.grp.visible = false; outside(); Object.assign(pl, { x: r.back ? r.back[0] : d.x + Math.sin(d.ry) * 1.1, z: r.back ? r.back[1] : d.z + Math.cos(d.ry) * 1.1, yaw: d.ry, vx: 0, vz: 0, vy: 0 }); pl.y = H(pl.x, pl.z); cam.yaw = d.ry + Math.PI; cam.d = 3; thud(300, .25, .3); banT = .01; }); }
// Every house shares one of five interiors. What changes from door to door is the wallpaper, who's in, and whether Santa is due.
// S.homes: 1 = the family's still up, 2 = all asleep and Santa's on his way, 3 = he's been. He comes to a house once.
function moveIn(r, d) {
  roomDoors[r.id] = d; const hv = n => hash2(Math.round(d.x * 3) + n * 7, Math.round(d.z * 3) - n * 13); let st = S.homes[d.key];
  if (!st) { const p = [.34, .55, 1][S.dry] ?? 1; if (Math.random() < p) { st = 2; S.dry = 0; } else { st = 1; S.dry++; } S.homes[d.key] = st; save(); }
  const up = st === 1, n = r.folk.length, k = up ? 1 + Math.floor(hv(1) * n) : 0, f0 = Math.floor(hv(2) * n), sk = Math.floor(hv(3) * r.skins.length); r.hush = st === 2; r.sub = st === 2 ? 'Everybody’s in bed.' : st === 3 ? 'Santa’s been here already.' : '';
  r.skins.forEach((m, i) => m.visible = i === sk); r.folk.forEach((q, i) => { const on = (i - f0 + n) % n < k; q.away = !on; q.p.grp.visible = on; q.c.off = on ? 0 : 1; q.i = Math.floor(hv(4 + i) * 9); });
  r.fire.visible = st !== 2; r.snack.visible = st !== 3; r.gifts.forEach(m => { m.visible = st === 3; m.scale.setScalar(1); }); if (r.go !== undefined) r.go = up ? 1 : 0; if (st === 2) startVisit(r, d);
}
// ---- Santa comes down the chimney
const nick = (() => {
  const P = person({ coat: '#c81e33', trim: '#ffffff', hat: 'santa', beard: '#ffffff', hair: '#ffffff', legs: '#c81e33', scarf: '#c81e33', skin: '#f3c7a4' }), b = new Geo(), s = new Geo(), O = { sn: 0 }; b.sph(0, .72, .05, .37, .31, .33, '#c81e33', { ...O, seg: 14, rings: 9 }); b.cyl(0, .6, .045, .372, .37, .09, '#26202e', { seg: 16, ...O, open: 1 }); b.box(0, .585, .395, .15, .12, .04, '#ffd257', { sn: 0, em: .4 }); b.sph(0, 1.16, .16, .22, .15, .14, '#ffffff', { ...O, seg: 10, rings: 7 });
  s.sph(0, .36, 0, .42, .4, .4, '#a9713f', { sn: 0, L: L.harl, seg: 13, rings: 9 }); s.cyl(0, .68, 0, .2, .13, .1, '#a9713f', { sn: 0, L: L.harl, seg: 9 }); s.cyl(0, .76, 0, .14, .24, .14, '#c08a54', { sn: 0, L: L.harl, seg: 9 }); s.cyl(0, .735, 0, .16, .16, .05, '#c3263f', { sn: 0, seg: 9 });
  const grp = new THREE.Group(), sack = mesh(s); P.grp.add(mesh(b)); grp.add(P.grp, sack); grp.visible = false; scene.add(grp); return { P, sack, grp, x: 0, z: 0, yaw: 0 };
})();
let eve = null;
function startVisit(r, d) { eve = { r, d, t: 0, done: {}, bell: 0 }; if (fly) land(); lap = Math.max(lap, 5); nick.grp.visible = true; nick.P.grp.visible = nick.sack.visible = false; }
function endVisit() { eve = null; nick.grp.visible = false; }
function hoho() { if (!AU.ctx || !S.sfx) return; const c = AU.ctx; for (let i = 0; i < 3; i++) { const t = c.currentTime + i * .34, o = c.createOscillator(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(), g2 = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(128 - i * 7, t); o.frequency.linearRampToValueAtTime(96 - i * 6, t + .26); f.type = f2.type = 'bandpass'; f.frequency.value = 430; f.Q.value = 5; f2.frequency.value = 820; f2.Q.value = 7; g2.gain.value = .45; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.62, t + .045); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(f).connect(g); o.connect(f2).connect(g2).connect(g); g.connect(AU.sfx); o.start(t); o.stop(t + .34); thud(620, .06, .1, 2); } }
function eveStep(dt) {
  const E = eve, r = E.r, t = E.t += dt, P = nick.P, hx = r.x + r.fx, hz = r.z - r.d / 2 + .5, on = (at, k, fn) => { if (t >= at && !E.done[k]) { E.done[k] = 1; fn(); } }, soot = (n, y = .3) => { burst(hx, y, hz + .45, n, '#6d6480'); burst(hx, y, hz + .35, Math.ceil(n / 3), '#b8b0cc'); };
  const tx = r.x + r.gx - .15, tz = r.z + r.gz - .62, sx = r.x + r.sx - .12, sz = r.z + r.sz + .72, fz = hz + 1.15, bells = (a, b, v) => { if (t > a && t < b && (E.bell -= dt) <= 0) { E.bell = .165; jingle(v, 0); } };
  let y = 0, sq = 1, v = 0, yaw = 0, x = hx, z = hz, o = {}, lean = 0; const go = (a, b, ax, az, bx, bz) => { const q = clamp((t - a) / (b - a)); x = lerp(ax, bx, q); z = lerp(az, bz, q); yaw = Math.atan2(bx - ax, bz - az); v = q > 0 && q < 1 ? Math.hypot(bx - ax, bz - az) / (b - a) * 1.6 : 0; };
  bells(.7, 2.3, .55); on(.6, 1, () => toast('Listen…', 1.6)); on(2.1, 2, () => { thud(110, .3, .6); cam.shake = .18; toast('Something’s landed on the roof!', 2.2); }); [2.5, 2.72, 2.94, 3.2].forEach((a, i) => on(a, 'c' + i, () => thud(700, .06, .28, 3)));
  [3.3, 3.6, 3.85].forEach((a, i) => on(a, 's' + i, () => { soot(5, 1.4); thud(2400, .12, .08); }));
  const sk = nick.sack, held = t > 9.1 && t < 15.7; if (t > 4) { sk.visible = t < 19.5; let a = clamp((t - 4) / .3), b = smooth((t - 4.36) / .45); sk.position.set(hx + b * .72, (1 - a * a) * 2.6 + Math.sin(b * Math.PI) * .35, hz + b * 1.02); sk.rotation.set(0, b * 2, 0); sk.scale.setScalar(.9); }
  on(4.28, 5, () => { thud(190, .2, .5); soot(16); cam.shake = .12; });
  const T0 = 4.95, T1 = 6.7; if (t > T0) {
    P.grp.visible = true;
    if (t < T1 + .22) { const a = clamp((t - T0) / .3); y = t < T1 ? lerp(3, .78, 1 - (1 - a) * (1 - a)) : lerp(.78, 0, clamp((t - T1) / .2) ** 2); o.air = 1; if (a >= 1 && t < T1) { lean = Math.sin(t * 15) * .09; y += Math.sin(t * 19) * .025; } }
    else if (t < 7.7) { const q = t - T1 - .22; sq = .72 - Math.sin(clamp(q / .5) * Math.PI) * .12; }
    else if (t < 8.4) { go(7.7, 8.4, hx, hz, hx, fz); sq = lerp(.72, 1, smooth((t - 7.95) / .4)); }
    else if (t < 9.1) { z = fz; lean = Math.sin(t * 34) * .07 * (1 - clamp((t - 8.9) / .2)); yaw = Math.sin(t * 20) * .16; }
    else if (t < 10.7) go(9.1, 10.7, hx, fz, tx, tz + .95);
    else if (t < 13.7) { x = tx; z = tz + .95; yaw = Math.atan2(r.x + r.gx - x, r.z + r.gz - z); o.stoop = Math.abs(Math.sin((t - 10.7) * Math.PI / .5)); }
    else if (t < 14.9) go(13.7, 14.9, tx, tz + .95, sx, sz);
    else if (t < 16.2) { x = sx; z = sz; yaw = Math.PI + Math.atan2(sx - r.x - r.sx, sz - r.z - r.sz); o.eat = 1; }
    else if (t < 17) go(16.2, 17, sx, sz, hx, fz);
    else if (t < 19.3) { z = fz; yaw = Math.atan2(pl.x - x, pl.z - z); o.wave = t > 17.2 && t < 19.1; }
    else if (t < 20) { go(19.3, 20, hx, fz, hx, hz); sq = lerp(1, .72, smooth((t - 19.4) / .35)); }
    else { yaw = 0; sq = lerp(.72, 1, clamp((t - 21) / .2)); y = t < 21 ? 0 : Math.pow((t - 21) / .75, 2) * 3; o.air = t > 21; if (y > 2.4) P.grp.visible = false; }
  }
  on(5.3, 6, () => { thud(300, .16, .5); soot(10, 1.1); }); on(5.6, 7, () => toast('“Oof! One too many mince pies.”', 2.2)); [5.75, 6.05, 6.35].forEach((a, i) => on(a, 'w' + i, () => { thud(900, .08, .14, 4); soot(4, 1); }));
  on(T1 + .2, 8, () => { thud(130, .35, .6); soot(40); cam.shake = .3; S.homes[E.d.key] = 3; save(); });
  on(8.45, 9, () => { for (let i = 0; i < 3; i++) burst(hx, .6 + i * .5, fz, 8, '#8f86a8'); thud(1600, .25, .12); });
  r.gifts.forEach((m, i) => { const a = 10.95 + i * .46; on(a, 'g' + i, () => { m.visible = true; ding([[659, 784, 880, 988, 1175, 1319][i]], 0, .12, .7); burst(m.position.x, m.position.y + .3, m.position.z, 6, '#ffd98a'); }); if (t >= a) { const q = clamp((t - a) / .3); m.scale.setScalar(q < 1 ? q * (1 + Math.sin(q * Math.PI) * .35) + .001 : 1); } });
  [15.2, 15.45, 15.7].forEach((a, i) => on(a, 'm' + i, () => thud(1500, .05, .16))); on(15.6, 10, () => { r.snack.visible = false; toast('“Mmm. That’s what I came for.”', 2); });
  on(17.1, 11, () => { hoho(); toast('“Ho ho ho! You never saw me.”', 3); }); on(20.2, 12, () => { ding([1047, 1319, 1568, 2093], .06, .1); for (let i = 0; i < 3; i++) burst(hx, .5 + i * .4, hz + .5, 9, '#ffe28a'); }); bells(21, 23.4, .4);
  on(21.9, 13, () => { r.fire.visible = true; r.hush = false; mood('in'); burst(hx, .5, hz + .4, 20, '#ffb14a'); thud(420, .4, .2); }); on(22.3, 14, () => toast('And away up the chimney. There are new presents under the tree!', 4));
  nick.x = x; nick.z = z; nick.yaw += angDiff(nick.yaw, yaw) * (1 - Math.exp(-11 * dt)); const G = P.grp; G.position.set(x, y + .04, z); G.rotation.set(0, nick.yaw, lean); const fat = 1.16 * (2 - sq) ** .3 * (o.air ? .8 : 1); if (o.air) G.position.z -= .06; G.scale.set(fat, 1.08 * sq, fat); pose(P, dt, v, { air: o.air, wave: o.wave });
  if (o.air && t < 7) { P.lL.rotation.x = Math.sin(t * 17) * .5; P.lR.rotation.x = -Math.sin(t * 17) * .5; } if (o.stoop !== undefined) { P.body.rotation.x = .12 + o.stoop * .22; P.head.rotation.x = .2; P.aL.rotation.x = P.aR.rotation.x = -.7 - o.stoop * .5; } if (o.eat) { P.aR.rotation.x = -2.1 + Math.sin(t * 13) * .16; P.head.rotation.x = Math.sin(t * 13) * .07; }
  if (held) { const c = Math.cos(nick.yaw), s = Math.sin(nick.yaw), b = smooth((t - 9.1) / .35), e = smooth((t - 10.6) / .25); sk.rotation.set(0, nick.yaw, 0); const bx = x - s * .5 - c * .1, bz = z - c * .5 + s * .1; if (t < 10.6) sk.position.set(lerp(hx + .72, bx, b), b * .62, lerp(hz + 1.02, bz, b)); else { const gx = tx - .62, gz = tz + .62; sk.position.set(lerp(bx, gx, e), .62 * (1 - e), lerp(bz, gz, e)); sk.scale.setScalar(.9 - clamp((t - 11) / 3) * .42); } if (t > 13.7) sk.visible = false; } else if (t >= 15.7) sk.visible = false;
  if (P.grp.visible && t > 7.7 && t < 20) { const dx = pl.x - x, dz = pl.z - z, d = Math.hypot(dx, dz); if (d < .85) { pl.x += (dx / (d || 1) || 1) * (.85 - d); pl.z += (dz / (d || 1)) * (.85 - d); pushOut(pl, .3); } }
  if (t > 23.6) { endVisit(); lap = 3; }
}
function outside() { if (pl.room) pl.room.grp.visible = false; if (eve) endVisit(); pl.room = null; outdoors.visible = true; U.uInside.value = 0; U.uFogK.value = 1; U.uLM.value = LMout; U.uLMr.value.set(W.x, W.z, 1 / W.w, 1 / W.h); mood('out'); if (AU.wind) AU.wind.gain.value = .035; }
const LMout = U.uLM.value; renderer.setClearColor('#1a0f1c', 1);
for (const [id, l] of [['museum', 'Go into the museum'], ['lorne', 'Go into the Lorne'], ['hall', 'Go into the Queen’s Hall'], ['church', 'Go into St John’s']]) interact.push({ x: roomDoors[id].x, z: roomDoors[id].z, r: 2.7, label: l, fn: () => enter(id) });
interact.push({ x: 101, z: 165, r: 3.8, label: 'Grab a sledge', fn: () => mount(), when: () => !pl.sled });

// ---- sledging
function mount() { pl.sled = { v: 1.5, t: 0, top: 0 }; pl.yaw = Math.PI; cam.yaw = pl.yaw + Math.PI; sled.m.visible = true; toast(touch ? 'Steer with the stick. Jump to get off.' : 'Steer with A and D. Space to get off.', 3.5); ding([392, 523], .1, .1); }
function dismount() { if (!pl.sled) return; const s = pl.sled; pl.sled = null; sled.m.visible = false; me.grp.rotation.x = 0; if (s.top > 9) { const k = Math.round(s.top * 2.237); toast(`Top speed ${k} mph${k > (S.best || 0) ? '. Your best yet!' : '.'}`, 3.5); if (k > (S.best || 0)) { S.best = k; save(); } } }

// ---- tossing the caber
const caber = { t: 0, res: null, p: [0, 0, 0], a: 0, dev: 0, m: (() => { const g = new Geo(); g.beam([0, -2.75, 0], [0, 2.75, 0], .13, .2, '#b57c48', { L: L.wood, seg: 9, sn: .1 }); const m = mesh(g); m.visible = false; outdoors.add(m); return m; })() };
function tossCaber() { caber.t = .001; caber.a = pl.yaw; caber.dev = (Math.random() + Math.random() - 1) * 1.15; if (Math.abs(caber.dev) < .13) caber.dev = 0; caber.p = [pl.x + Math.sin(pl.yaw) * .62, pl.y, pl.z + Math.cos(pl.yaw) * .62]; caber.m.visible = true; caber.res = null; thud(260, .2, .3); }
const cq = new THREE.Vector3(), cup = new THREE.Vector3(0, 1, 0);
function caberStep(dt) {
  if (!caber.t) return; caber.t += dt; const t = caber.t, [x, y, z] = caber.p, sx = Math.sin(caber.a), sz = Math.cos(caber.a), m = caber.m; let th, d, h;
  if (t < 1.1) { th = .06 + Math.sin(t * 5) * .05 + smooth((t - .7) / .4) * .3; d = 0; h = 3.35; pl.vx = pl.vz = 0; pl.x = x - sx * .62; pl.z = z - sz * .62; pl.yaw = caber.a; me.aL.rotation.x = me.aR.rotation.x = -1.3; }
  else { const u = clamp((t - 1.1) / 1.5); th = lerp(.36, Math.PI * 1.5, u < .6 ? u / .6 * .667 : .667 + smooth((u - .6) / .4) * .333); d = 1 + smooth(u * 1.15) * 5.4 + smooth((u - .6) / .4) * 2.6; h = u < .6 ? 3.35 + Math.sin(u / .6 * Math.PI) * 1.5 - u : lerp(2.75, .25, Math.pow((u - .6) / .4, 1.7)); if (u >= .6 && !caber.hit) { caber.hit = 1; thud(180, .3, .5); burst(x + sx * d, y + .3, z + sz * d, 18, '#eef2ff'); } if (u >= 1 && !caber.res) { caber.res = 1; caber.hit = 0; thud(140, .35, .5); const hr = Math.round(12 - caber.dev / (Math.PI / 6) + 24) % 12 || 12, best = Math.abs(caber.dev); toast(caber.dev === 0 ? 'Twelve o’clock! A perfect toss!' : `${hr === 12 ? 'Just off twelve' : hr + ' o’clock'}. ${best < .4 ? 'That’s a good one.' : best < .8 ? 'Not bad at all.' : 'Have another go!'}`, 4); if (caber.dev === 0) { ding([784, 988, 1175, 1568]); burst(pl.x, pl.y + 1.4, pl.z, 26, '#ffd257'); } } }
  const k = caber.a - (t > 1.1 ? caber.dev * smooth((t - 1.1 - .85) / .65) : 0), fx = Math.sin(k), fz = Math.cos(k); m.position.set(x + sx * d, y + h, z + sz * d); cq.set(fx * Math.sin(th), Math.cos(th), fz * Math.sin(th)); m.quaternion.setFromUnitVectors(cup, cq); if (t > 6.5) { caber.t = 0; m.visible = false; }
}

// ---- the ferry
function ferryHorn() { if (!AU.ctx || !S.sfx) return; const d = Math.hypot(ferry.grp.position.x - pl.x, ferry.grp.position.z - pl.z), v = clamp(1 - d / 420) * (pl.room ? .2 : 1); if (v < .03) return; const c = AU.ctx, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * v, t + .12); g.gain.setValueAtTime(.16 * v, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 2); g.connect(AU.sfx); for (const [f, a] of [[98, .6], [123.5, .5], [147, .3]]) { const o = c.createOscillator(), q = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; o.type = 'sawtooth'; o.frequency.value = f; q.gain.value = a; o.connect(q).connect(lp).connect(g); o.start(t); o.stop(t + 2.1); } }
function ferryStep(dt) {
  const F = ferry, L1 = F.path.len; let want = 0; if (F.wait > 0) { F.wait -= dt; if (F.wait <= 0) { F.dir = 1; ferryHorn(); } } else { const left = F.dir < 0 ? F.s : 999; want = F.dir < 0 ? Math.min(11, .5 + left * .13) : F.s < 40 ? 3.2 : F.s < 110 ? 5.5 : 11; }
  F.v = lerp(F.v, want * F.dir, 1 - Math.exp(-.7 * dt)); F.s += F.v * dt; if (F.dir < 0 && F.s < .4) { F.s = 0; F.v = 0; if (F.wait <= 0) { F.wait = 34; ferryHorn(); } } if (F.s > L1 - 6) { F.s = L1 - 6; F.dir = -1; F.v = 0; }
  const q = F.path.at(F.s), inb = Math.atan2(-q.dx, -q.dz), out = Math.atan2(q.dx, q.dz), goal = F.dir > 0 && F.s > 46 ? out : inb; if (F.yaw === null) F.yaw = inb; F.yaw += clamp(angDiff(F.yaw, goal), -.26 * dt, .26 * dt); if (F.s > L1 - 30) F.yaw = inb;
  const t = U.uTime.value, g = F.grp; g.position.set(q.x, .12 + Math.sin(t * .8) * .09, q.z); g.rotation.order = 'YXZ'; g.rotation.set(Math.sin(t * .7) * .008, F.yaw, Math.sin(t * .93) * .016); F.wake.material.uniforms.k.value = clamp(Math.abs(F.v) / 9) * (Math.abs(angDiff(F.yaw, F.dir > 0 ? out : inb)) < .5 ? 1 : .2);
}

// ---- snowballs and sparkles
const balls = [], ballG = (() => { const g = new Geo(); g.sph(0, 0, 0, .12, .12, .12, SNOWC, { seg: 8, rings: 6, sn: 0, em: .15 }); return g.build(); })(); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(ballG, M.solid); m.visible = false; m.castShadow = true; scene.add(m); balls.push({ m, t: 0 }); }
const BN = 220, bp = { p: new Float32Array(BN * 3), k: new Float32Array(BN * 3), v: [], i: 0 }; for (let i = 0; i < BN; i++) bp.v.push([0, 0, 0, 0, 1]); const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bp.p, 3)); bGeo.setAttribute('aC', new THREE.BufferAttribute(bp.k, 3)); const bMesh = new THREE.Points(bGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx }, vertexShader: 'attribute vec3 aC; varying vec3 c; uniform float uPx; void main(){c=aC; vec4 m=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(.13*uPx/max(-m.z,.4),40.);}', fragmentShader: 'varying vec3 c; void main(){float r=length(gl_PointCoord-.5)*2.; if(r>1.||c.r+c.g+c.b<.01) discard; gl_FragColor=vec4(c,smoothstep(1.,.3,r));}' })); bMesh.frustumCulled = false; bMesh.renderOrder = 9; scene.add(bMesh);
const kc = new THREE.Color(); function burst(x, y, z, n, c) { kc.set(c); for (let j = 0; j < n; j++) { const i = bp.i = (bp.i + 1) % BN, a = Math.random() * TAU, e = Math.random() * 2.6; bp.p.set([x, y, z], i * 3); bp.k.set([kc.r * 1.6, kc.g * 1.6, kc.b * 1.6], i * 3); bp.v[i] = [Math.sin(a) * e, 1 + Math.random() * 3, Math.cos(a) * e, .5 + Math.random() * .5, 1]; } }
function throwBall() { if (talk || pl.throwT > .05 || pl.sled) return; pl.throwT = .45; const b = balls.find(q => q.t <= 0) || balls[0], a = cam.yaw + Math.PI; pl.yaw = a; const p = .30 - cam.pitch * .45, v = 17; b.t = 3; b.x = pl.x + Math.cos(a) * -.0 + Math.sin(a) * .5; b.y = pl.y + 1.5; b.z = pl.z + Math.cos(a) * .5; b.vx = Math.sin(a) * v * Math.cos(p) + pl.vx * .5; b.vy = Math.sin(p) * v; b.vz = Math.cos(a) * v * Math.cos(p) + pl.vz * .5; b.m.visible = true; thud(900, .12, .12); }
const OUCH = ['Hoi! Right in the hat!', 'Right, you’ve started it now.', 'Good shot, to be fair.', 'My good scarf!', 'I’m telling Santa.'];
function ballStep(dt) { for (const b of balls) if (b.t > 0) { b.t -= dt; b.vy -= 13 * dt; const n = 2; let hit = null; for (let i = 0; i < n && !hit; i++) { b.x += b.vx * dt / n; b.y += b.vy * dt / n; b.z += b.vz * dt / n; for (const q of NPC) if (q.p.grp.visible && q.room === (pl.room || undefined) && Math.hypot(q.p.grp.position.x - b.x, q.p.grp.position.z - b.z) < .5 && b.y > q.p.grp.position.y && b.y < q.p.grp.position.y + 1.95 * (q.p.grp.scale.y)) hit = q; if (!hit) for (const c of near(b.x, b.z)) if (!c.npc && b.y > c.y0 && b.y < c.y1 && inBox(c, b.x, b.z, .05)) hit = 1; if (!hit && b.y < (pl.room ? 0 : Math.max(0, H(b.x, b.z)))) hit = 1; if (!hit && !pl.room && b.vy < 0) { const k = deckAt(b.x, b.z); if (k !== null && b.y < k && b.y > k - .8) hit = 1; } } b.m.position.set(b.x, b.y, b.z); if (hit || b.t <= 0) { b.t = 0; b.m.visible = false; burst(b.x, b.y, b.z, 14, '#dfe6ff'); thud(700, .12, .2); if (hit.p) { hit.p.wave = 1; toast(`${hit.name}: “${pick(OUCH, Math.random)}”`); } } } let live = false; for (let i = 0; i < BN; i++) { const v = bp.v[i]; if (v[3] > 0) { live = true; v[3] -= dt; v[1] -= 7 * dt; bp.p[i * 3] += v[0] * dt; bp.p[i * 3 + 1] += v[1] * dt; bp.p[i * 3 + 2] += v[2] * dt; if (v[3] <= 0) bp.k.fill(0, i * 3, i * 3 + 3); } } if (live || bp.dirty) { bGeo.attributes.position.needsUpdate = bGeo.attributes.aC.needsUpdate = true; bp.dirty = live; } }

// ---- footprints
const FP = 170, foot = new THREE.InstancedMesh((() => { const g = new THREE.CircleGeometry(.13, 9); g.scale(.72, 1.25, 1); g.rotateX(-Math.PI / 2); return g; })(), new THREE.MeshBasicMaterial({ color: '#4c5596', transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), FP); foot.frustumCulled = false; foot.renderOrder = 1; outdoors.add(foot); { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < FP; i++) foot.setMatrixAt(i, z); } let fpI = 0; const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fq2 = new THREE.Quaternion(), fv = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
function print(side) { const x = pl.x + Math.cos(pl.yaw) * .13 * side, z = pl.z - Math.sin(pl.yaw) * .13 * side, s = slope(x, z); fv.set(-s[0], 1, -s[1]).normalize(); fq.setFromUnitVectors(UP, fv); fq2.setFromAxisAngle(UP, pl.yaw); fq.multiply(fq2); fm.compose(fv.set(x, H(x, z) + .025, z), fq, ONE); foot.setMatrixAt(fpI = (fpI + 1) % FP, fm); foot.instanceMatrix.needsUpdate = true; }

// ============================================================ controls
const keys = new Set(), stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 }; let playing = false, wantJump = 0, sheet = null, target = null;
const canvas = $('#c'), stickE = $('#stick'), knob = $('#stick i');
// Fingers are read from touch events, because each one lists every finger really on the glass. If iOS drops the
// "lifted" event (a system swipe, a call, a notification), the next event shows the finger is gone and we let go.
function dropStick() { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickE.style.cssText = ''; }
function letGo() { dropStick(); look.id = null; keys.clear(); }
function moveStick(cx, cy) { const r = 48, dx = cx - stick.ox, dy = cy - stick.oy, l = Math.hypot(dx, dy), k = l > r ? r / l : 1; stick.x = dx * k / r; stick.y = dy * k / r; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
const turn = (dx, dy, k) => { cam.yaw -= dx * k * S.look; cam.pitch = clamp(cam.pitch + dy * k * .8 * S.look, -.28, 1.15); cam.held = true; };
function fingers(e) { const on = new Set([...e.touches].map(t => t.identifier)); if (stick.id !== null && !on.has(stick.id)) dropStick(); if (look.id !== null && look.id !== 'mouse' && !on.has(look.id)) look.id = null; }
canvas.addEventListener('touchstart', e => {
  if (!playing) return; e.preventDefault(); fingers(e); canvas.focus({ preventScroll: true }); if (talk && !talk.opts) return nextLine();
  for (const t of e.changedTouches) {
    if (stick.id === null && t.clientX < innerWidth * .46 && t.clientY > innerHeight * .34) { stick.id = t.identifier; stick.ox = clamp(t.clientX, 66, innerWidth); stick.oy = clamp(t.clientY, 66, innerHeight - 66); const r = stickE.offsetWidth / 2; stickE.style.cssText = `left:${stick.ox - r}px;top:${stick.oy - r}px;bottom:auto`; moveStick(t.clientX, t.clientY); }
    else if (look.id === null) { look.id = t.identifier; look.x = t.clientX; look.y = t.clientY; }
  }
}, { passive: false });
canvas.addEventListener('touchmove', e => { if (!playing) return; e.preventDefault(); fingers(e); for (const t of e.changedTouches) if (t.identifier === stick.id) moveStick(t.clientX, t.clientY); else if (t.identifier === look.id) { turn(t.clientX - look.x, t.clientY - look.y, .0062); look.x = t.clientX; look.y = t.clientY; } }, { passive: false });
for (const n of ['touchstart', 'touchend', 'touchcancel']) addEventListener(n, fingers, { capture: true, passive: true });
for (const n of ['blur', 'pagehide', 'orientationchange']) addEventListener(n, letGo); document.addEventListener('visibilitychange', letGo); document.addEventListener('gesturestart', e => e.preventDefault());
// the mouse
canvas.addEventListener('pointerdown', e => { if (!playing || e.pointerType === 'touch') return; canvas.focus({ preventScroll: true }); e.preventDefault(); if (talk && !talk.opts) return nextLine(); look.id = 'mouse'; look.x = e.clientX; look.y = e.clientY; try { canvas.requestPointerLock?.()?.catch?.(() => { }); } catch (q) { } });
addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !playing) return; if (document.pointerLockElement === canvas) return turn(e.movementX, e.movementY, .0026); if (look.id === 'mouse') { turn(e.clientX - look.x, e.clientY - look.y, .0062); look.x = e.clientX; look.y = e.clientY; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch' && look.id === 'mouse') look.id = null; });
canvas.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + Math.sign(e.deltaY) * .6, 3, 12); }, { passive: true }); canvas.addEventListener('contextmenu', e => e.preventDefault());
const press = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
const setRun = v => { S.run = v; save(); $('#run').setAttribute('aria-pressed', String(!!v)); }; setRun(S.run ? 1 : 0); let runAt = 0; const flipRun = () => { if (performance.now() - runAt < 250) return; runAt = performance.now(); setRun(S.run ? 0 : 1); ding(S.run ? [523, 784] : [523, 392], .07, .08); }; press($('#run'), flipRun); $('#run').onclick = e => { if (e.detail === 0) flipRun(); };
press($('#jump'), () => wantJump = .15); press($('#ball'), throwBall); let near1 = null; let actAt = 0; const doAct = () => { if (performance.now() - actAt < 350 && !TEST) return; actAt = performance.now(); if (near1 && !talk && !busy && !$('#act').hidden) near1.fn(); canvas.focus({ preventScroll: true }); }; press($('#act'), doAct); $('#act').onclick = doAct;
addEventListener('keydown', e => {
  if (!playing || e.ctrlKey || e.metaKey) return; const k = e.code; if (sheet) { if (k === 'Escape' || k === 'KeyM' || k === 'KeyT') closeSheet(); return; }
  if (talk) { if (['Enter', 'Space', 'KeyE'].includes(k) && document.activeElement?.parentElement?.id !== 'opts') { e.preventDefault(); if (!e.repeat) nextLine(); } if (talk.opts && /^Digit[1-3]$/.test(k)) $('#opts').children[+k[5] - 1]?.click(); return; }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) e.preventDefault(); keys.add(k); if (e.repeat) return;
  if (k === 'Space') wantJump = .15; if (k === 'KeyF') throwBall(); if (k === 'KeyE' || k === 'Enter') { e.preventDefault(); doAct(); } if (k === 'KeyM') openMap(); if (k === 'KeyT') openTravel(); if (k === 'KeyR') { flipRun(); toast(S.run ? 'Running. Press R to walk.' : 'Walking. Press R to run.', 2); }
});
addEventListener('keyup', e => keys.delete(e.code)); 

// ============================================================ map and settings
const MB = { x: -478, z: -850, w: 850, h: 1336 }; let mapReady = false, picked = null;
function paintMap() {
  const s = 2, c = document.createElement('canvas'); c.width = MB.w * s; c.height = MB.h * s; const g = c.getContext('2d'); g.scale(s, s); g.translate(-MB.x, -MB.z); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#a5c2f2'; g.fillRect(MB.x, MB.z, MB.w, MB.h);
  const poly = (p, f, st, lw) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }, bx = (x, z, w, d, r, f) => { g.save(); g.translate(x, z); g.rotate(-r); g.fillStyle = f; g.fillRect(-w / 2, -d / 2, w, d); g.restore(); };
  poly(SHORE, '#e6ecfc', '#c9d6f4', 9); poly(SHORE, '#e6ecfc'); for (const p of PARKS) poly(p, '#cfe3da'); for (const p of WOODS) poly(p, '#c3dccf'); poly(PIER, '#c9a98f', '#9a7a62', 1); bx(PAD.stadium.x, PAD.stadium.z, 70, 42, -.45, '#bfd9cf'); bx(26.5, -707.6, 40, 78, 0, '#bfd9cf'); for (const [x, z, w, d, r] of D_CARS) bx(x, z, w, d, r, '#d9def0');
  for (const b of BURNS) line(g, b.p, '#86a6ea', 4.5); for (const l of LANES) line(g, l.p, '#f6f8ff', 2.6); for (const f of FOOT) { g.setLineDash([2, 3]); line(g, f.p, '#a08bb8', 1.1); g.setLineDash([]); } for (const r of ROADS) line(g, r.path.p, '#aab4dc', r.w + 2.6); for (const r of ROADS) line(g, r.path.p, r.w > 6 ? '#ffd98a' : r.w > 5.2 ? '#fff0c9' : '#ffffff', r.w);
  for (const [x, z, w, d, r] of homes) bx(x, z, w, d, r, '#b9a9c8'); for (const p of blocks) poly(p, '#a995bb'); for (const k in LM) if (k !== 'bandstand') bx(...LM[k], '#0d6270'); for (const t of trees) if (t.s > .6 && t.k !== 'bush') { g.fillStyle = '#8fbaa9'; g.beginPath(); g.arc(t.x, t.z, 1.6 * t.s, 0, TAU); g.fill(); }
  g.save(); g.fillStyle = '#5f7fc4'; g.font = '800 17px ' + SANS; g.textAlign = 'center'; g.fillText('East Bay', 215, -290); g.fillText('West Bay', -150, 330); g.fillText('Firth of Clyde', 290, 20); g.restore();
  g.fillStyle = '#4b5590'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 7px ' + SANS; const named = new Set(); for (const r of ROADS) { if (!r.n || r.path.len < 48 || named.has(r.n)) continue; named.add(r.n); g.font = (r.w > 6 ? '800 8px ' : '700 6.2px ') + SANS; const q = r.path.at(r.path.len * ({ 'Argyll Street': .3, 'Alexandra Parade': .6 }[r.n] || .5)); g.save(); g.translate(q.x, q.z); let a = Math.atan2(q.dz, q.dx); if (Math.abs(a) > Math.PI / 2) a += Math.PI; g.rotate(a); g.strokeStyle = '#ffffffe0'; g.lineWidth = 2; g.strokeText(r.n, 0, 0); g.fillText(r.n, 0, 0); g.restore(); }
  const w = $('#mapin'); w.append(c); for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p.n.replace(/^The /, '').replace(' Church', '').replace(' Museum', '').replace('Dunoon ', ''); b.style.left = (p.x - MB.x) / MB.w * 100 + '%'; b.style.top = (p.z - MB.z) / MB.h * 100 + '%'; b.onclick = () => pickPlace(p); p.b = b; w.append(b); }
  const bump = { tree: [0, -3], hall: [6, 1.4], museum: [-12, 0], castle: [-12, -.6], mary: [2, 4], kirk: [-7, 0], burgh: [9, 0], church: [-7, -2], ferry: [12, -1.4], pier: [4, -1] }; for (const p of PLACES) if (bump[p.id]) { p.b.style.marginLeft = bump[p.id][0] * 5 + 'px'; p.b.style.marginTop = bump[p.id][1] * 7 + 'px'; } const m = document.createElement('div'); m.id = 'me'; m.innerHTML = '<svg viewBox="0 0 22 22"><path d="M11 1l8 19-8-4.500L3 20z" fill="#d8365c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'; w.append(m); mapReady = true;
}
function pickPlace(p) { picked = p; PLACES.forEach(q => q.b.classList.toggle('pick', q === p)); $('#mapfoot p').textContent = p.f; $('#mapfoot div').hidden = false; }
function openMap() {
  if (show) return; if (talk) closeTalk();
  if (!mapReady) paintMap(); sheet = $('#map'); sheet.hidden = false; keys.clear(); document.exitPointerLock?.(); PLACES.forEach(p => p.b.classList.toggle('seen', S.seen.includes(p.id))); const wr = $('#mapwrap'), w = Math.max(wr.clientWidth, Math.min(wr.clientHeight * MB.w / MB.h, 1700), 1350); $('#mapin').style.cssText = `width:${w}px;height:${w * MB.h / MB.w}px`;
  const p = pl.room ? roomDoors[pl.room.id] : pl, u = (p.x - MB.x) / MB.w, v = (p.z - MB.z) / MB.h; $('#me').style.cssText = `left:${u * 100}%;top:${v * 100}%;transform:rotate(${Math.PI - pl.yaw}rad)`; wr.scrollLeft = u * w - wr.clientWidth / 2; wr.scrollTop = v * w * MB.h / MB.w - wr.clientHeight / 2; if (!picked) { $('#mapfoot p').textContent = `Tap a place to see more. You’ve visited ${S.seen.length} of ${PLACES.length}.`; } $('#mapx').focus();
}
function closeSheet() { if (sheet) sheet.hidden = true; sheet = null; canvas.focus({ preventScroll: true }); lastT = performance.now(); }
function openTravel() {
  if (show || busy) return; if (talk) closeTalk(); sheet = $('#trav'); sheet.hidden = false; keys.clear(); document.exitPointerLock?.();
  const me0 = pl.room ? roomDoors[pl.room.id] : pl, L = $('#trav .list'); L.textContent = ''; for (const p of PLACES) { const b = document.createElement('button'), n = document.createElement('b'), i = document.createElement('i'), f = document.createElement('span'), d = Math.hypot(p.x - me0.x, p.z - me0.z), here = pl.room ? pl.room.id === p.id : d < p.r * .8; n.textContent = p.n; i.textContent = here ? 'You’re here' : `${Math.max(10, Math.round(d / 10) * 10)} m`; f.textContent = p.f; b.append(n, i, f); if (here) b.setAttribute('aria-disabled', 'true'); b.onclick = () => { if (here) return; closeSheet(); hop(p); }; L.append(b); } L.scrollTop = 0; $('#travx').focus();
}
$('#btrav').onclick = openTravel; $('#bmap').onclick = openMap; $('#mapx').onclick = $('#setx').onclick = $('#travx').onclick = closeSheet;
$('#guide').onclick = () => { target = picked; closeSheet(); toast(`Follow the arrow to ${picked.n.replace(/^The /, 'the ')}.`); };
$('#hop').onclick = () => { const p = picked; closeSheet(); hop(p); };
function hop(p) { fadeTo(() => { quiet(); dismount(); outside(); const [x, z, a] = p.tp; Object.assign(pl, { x, z, yaw: a, vx: 0, vz: 0, vy: 0 }); pl.y = groundAt(x, z, 99); cam.yaw = a + Math.PI; banT = .01; lod(x, z); placeNow = null; ding([784, 988, 1319], .07, .08); for (let i = 0; i < 3; i++) burst(x, pl.y + .4 + i * .5, z, 9, i % 2 ? '#ffd98a' : '#eef3ff'); if (dog.follow) { dog.x = x + 1.4; dog.z = z + 1; } }); }
$('#bset').onclick = () => { sheet = $('#set'); sheet.hidden = false; keys.clear(); document.exitPointerLock?.(); syncSet(); $('#setx').focus(); };
$('#scoat').innerHTML = COATS.map((c, i) => `<button class="sw" data-v="${i}" style="background:${c}" aria-label="Coat colour ${i + 1}"></button>`).join('');
const segs = { smus: 'music', ssfx: 'sfx', sq: 'q', slook: 'look', scoat: 'coat' };
function syncSet() { for (const id in segs) for (const b of $('#' + id).children) b.setAttribute('aria-pressed', String(S[segs[id]]) === b.dataset.v); }
for (const id in segs) $('#' + id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = segs[id]; S[k] = k === 'q' ? b.dataset.v : +b.dataset.v; save(); syncSet(); if (AU.ctx) { AU.mus.gain.value = S.music ? 1 : 0; AU.sfx.gain.value = S.sfx ? 1 : 0; } if (k === 'q') { Q.tier = S.q === 'low' ? 'low' : 'high'; Q.scale = 1; resize(); } if (k === 'coat') recolour(); });
$('#keyhelp').textContent = touch ? 'Left thumb walks, right thumb looks around. The Run button keeps you running until you tap it again. The signpost at the top takes you straight to any place.' : 'W A S D to walk, hold Shift to run or press R to keep running, mouse to look, Space to jump, E to talk or go in, F to throw a snowball, T for fast travel, M for the map.';

// ============================================================ finale
let show = null;
function finale() { fly = null; sleigh.scale.setScalar(1.5); show = { t: 0 }; S.done = true; save(); hud(); sleigh.visible = true; for (let i = 0; i < 7; i++) toll(1 + i * 1.6, .22, i % 2 ? 247 : 196); $('#hud').classList.remove('on'); }
const SP = new THREE.CatmullRomCurve3([[-260, 60, 130], [-150, 48, 60], [-70, 34, 20], [-10, 30, -10], [60, 40, -30], [170, 70, -120], [330, 130, -330]].map(p => new THREE.Vector3(p[0] + 79, p[1], p[2] - 19))), sv = new THREE.Vector3();
function sleighAt(t) { SP.getPointAt(clamp(t), sv); sleigh.position.copy(sv); sleigh.position.y += Math.sin(U.uTime.value * 3) * .5; SP.getTangentAt(clamp(t), sv); sleigh.lookAt(sleigh.position.x + sv.x, sleigh.position.y + sv.y, sleigh.position.z + sv.z); }
function gallop() { const t = U.uTime.value * 9; sleigh.team.forEach((q, i) => { const a = t - i * .9; q.pair.position.y = Math.sin(a) * .16; q.pair.rotation.x = Math.cos(a) * .07; q.F.rotation.x = Math.sin(a) * .75; q.B.rotation.x = -Math.sin(a + .5) * .75; }); sleigh.arm.rotation.z = Math.sin(U.uTime.value * 7) * .38; }
// Santa flies over once a minute, crossing the sky in front of wherever the player is looking
const LAP = 60, FLY = 17; let lap = 10, fly = null, flySide = 1, bellT = 0;
function takeOff() {
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw) * (flySide = -flySide), rz = -Math.sin(cam.yaw) * flySide;
  const P = [[210, -190, 60], [120, -80, 35], [62, -6, 26], [-4, 58, 31], [-90, 190, 78]].map(([f, r, h]) => new THREE.Vector3(pl.x + fx * f + rx * r, h, pl.z + fz * f + rz * r));
  let base = pl.y; for (const p of P.slice(1, 4)) base = Math.max(base, Math.min(H(p.x, p.z), pl.y + 14)); for (const p of P) p.y += base;
  fly = { t: 0, x: pl.x, z: pl.z, c: new THREE.CatmullRomCurve3(P) }; lap = LAP; bellT = 0; sleigh.visible = true; if (!takeOff.told) { takeOff.told = 1; toast('Sleigh bells! Look up!', 3.5); }
}
function land() { fly = null; sleigh.visible = false; sleigh.scale.setScalar(1.5); }
function flyStep(dt) {
  if (!fly) { if (pl.room) { lap = Math.max(lap - dt, 3); return; } if ((lap -= dt) <= 0) takeOff(); return; }      // if he's due while you're indoors, he waits till you come out
  lap -= dt; fly.t += dt; const t = fly.t / FLY; if (t >= 1) return land(); if (!pl.room && Math.hypot(pl.x - fly.x, pl.z - fly.z) > 150) { land(); lap = 4; return; }
  fly.c.getPointAt(t, sv); sleigh.position.copy(sv); sleigh.position.y += Math.sin(U.uTime.value * 2.2) * .7; fly.c.getTangentAt(t, sv); sleigh.lookAt(sleigh.position.x + sv.x, sleigh.position.y + sv.y, sleigh.position.z + sv.z); sleigh.scale.setScalar(1.7 * smooth(t / .06) * smooth((1 - t) / .06) + .001); gallop();
  if ((bellT -= dt) <= 0) { bellT = .165; const dx = sleigh.position.x - camera.position.x, dz = sleigh.position.z - camera.position.z, d = Math.hypot(dx, dz, sleigh.position.y - camera.position.y); jingle(clamp(1.25 - d / 210, 0, 1) * (pl.room ? .25 : 1), clamp((dx * Math.cos(cam.yaw) - dz * Math.sin(cam.yaw)) / d, -1, 1)); }
}
function jingle(v, pan) {                                         // one shake of the harness bells
  if (v < .02 || !AU.ctx || !S.sfx) return; const c = AU.ctx, t = c.currentTime, g = c.createGain(), k = .75 + Math.random() * .5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075 * v * k, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + .26);
  if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan * .8; g.connect(p).connect(AU.sfx); } else g.connect(AU.sfx); for (const [f, a] of [[2637, .5], [3520, .4], [4186, .3], [5588, .22]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * (1 + (Math.random() - .5) * .012); q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + .3); }
}

// ============================================================ every frame
let lastT = 0, stepT = 0, placeNow = null, hintT = 0, frame = 0, ft = 16, slow = 0, qT = 0;
const v3 = new THREE.Vector3(), camP = new THREE.Vector3(), edgeMsg = { t: 0 };
const byDeck = (x, z) => deckAt(x, z) !== null || deckAt(x + 1.6, z) !== null || deckAt(x - 1.6, z) !== null || deckAt(x, z + 1.6) !== null || deckAt(x, z - 1.6) !== null;
function shore(dt) {                                              // the sea is far too cold: you can walk the beach, but not swim
  if (byDeck(pl.x, pl.z)) { if (deckAt(pl.x, pl.z) === null || pl.y > 2.6) { if (pl.ground) pl.safe = [pl.x, pl.z]; return; } }
  const c = coastD(pl.x, pl.z), q = quay(pl.x, pl.z); if (pl.ground && c > (q ? 1.4 : -9)) pl.safe = [pl.x, pl.z];
  if (pl.y < .3 && (c < -17 || (q && c < -1.4)) && pl.safe && H(pl.x, pl.z) < -.8) { burst(pl.x, .3, pl.z, 40, '#dfe6ff'); thud(500, .5, .5); [pl.x, pl.z] = pl.safe; pl.vx = pl.vz = pl.vy = 0; pl.y = groundAt(pl.x, pl.z, 99); pl.ground = true; toast('Baltic! You scramble straight back out.', 3); return; }
  const lim = q ? 1.2 : -11.6; if (c < lim && (pl.ground || !q)) { const e = 1.5, gx = coastD(pl.x + e, pl.z) - coastD(pl.x - e, pl.z), gz = coastD(pl.x, pl.z + e) - coastD(pl.x, pl.z - e), l = Math.hypot(gx, gz) || 1, k = Math.min(lim - c, .6); pl.x += gx / l * k; pl.z += gz / l * k; if (!q && pl.wet <= 0) { pl.wet = 9; toast('Far too cold for a paddle.'); } }
  pl.wet -= dt;
}
function movePlayer(dt) {
  let ix = stick.x, iy = stick.y; if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1; if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) iy += 1; if (keys.has('KeyW') || keys.has('ArrowUp')) iy -= 1; let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; } if (talk || show || sheet || busy) { ix = iy = m = 0; }
  if (pl.sled) return sledge(dt, ix);
  const run = S.run || keys.has('ShiftLeft') || keys.has('ShiftRight'), sp = m < .12 ? 0 : (run ? (pl.warm > 0 ? 13 : 11) : 5) * Math.max(.4, m) * (pl.room ? .55 : 1), a = cam.yaw, fx = -Math.sin(a), fz = -Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a);
  let wx = 0, wz = 0; if (sp) { wx = (fx * -iy + rx * ix) / (m || 1) * sp; wz = (fz * -iy + rz * ix) / (m || 1) * sp; pl.yaw += angDiff(pl.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-13 * dt)); }
  const k = 1 - Math.exp(-(pl.ground ? 11 : 3) * dt); pl.vx = lerp(pl.vx, wx, k); pl.vz = lerp(pl.vz, wz, k); pl.x += pl.vx * dt; pl.z += pl.vz * dt; pushOut(pl, .36);
  const nx = clamp(pl.x, W.x + 14, W.x + W.w - 12), nz = clamp(pl.z, W.z + 9, W.z + W.h - 12); if (!pl.room) { if (Math.abs(nx - pl.x) + Math.abs(nz - pl.z) > .001 && edgeMsg.t <= 0) { edgeMsg.t = 8; toast(pl.x > nx ? 'That way’s Kirn and Hunters Quay. Save it for Boxing Day.' : pl.x < nx ? 'That’s the hill road up to the Bishop’s Glen. No place to be after dark.' : pl.z > nz ? 'That way’s Innellan and Toward. Too far on a night like this.' : 'That way’s Sandbank and the Holy Loch. Too far on a night like this.', 3.5); } pl.x = nx; pl.z = nz; shore(dt); }
  const gy = groundAt(pl.x, pl.z, pl.y); if (wantJump > 0 && pl.ground && !talk && !show) { pl.vy = 6.7; pl.ground = false; wantJump = 0; thud(600, .08, .12); } wantJump -= dt;
  if (pl.ground) { if (gy < pl.y - .7) pl.ground = false; else pl.y = lerp(pl.y, gy, 1 - Math.exp(-22 * dt)); } if (!pl.ground) { pl.vy -= 18.500 * dt; pl.y += pl.vy * dt; if (pl.y <= gy && pl.vy < 0) { pl.y = gy; pl.ground = true; thud(900, .1, .25); if (!pl.room) burst(pl.x, pl.y + .1, pl.z, 7, '#dfe6ff'); pl.vy = 0; } }
  const v = Math.hypot(pl.vx, pl.vz); if (pl.ground && v > .8) { stepT += v * dt; if (stepT > (v > 8 ? 1.9 : v > 6 ? 1.45 : .95)) { stepT = 0; pl.foot = -(pl.foot || 1); if (pl.room) thud(420, .05, .12, 2); else { thud(2100, .055, .13); setTimeout(() => thud(1500, .05, .09), 45); if (Math.abs(pl.y - H(pl.x, pl.z)) < .2) print(pl.foot); if (v > 8) burst(pl.x - Math.sin(pl.yaw) * .35, pl.y + .06, pl.z - Math.cos(pl.yaw) * .35, 3, '#e6ecff'); } } }
  pl.throwT = Math.max(0, pl.throwT - dt); pose(me, dt, v, { air: !pl.ground && pl.vy !== 0, throwing: pl.throwT > 0 ? 1 - pl.throwT / .45 : 0, nod: talk ? .05 : 0 }); me.grp.position.set(pl.x, pl.y + .06, pl.z); me.grp.rotation.set(0, pl.yaw, 0);
}
function sledge(dt, ix) {
  const s = pl.sled, g = slope(pl.x, pl.z), hx = Math.sin(pl.yaw), hz = Math.cos(pl.yaw), down = -(g[0] * hx + g[1] * hz); const tw = ix * dt * clamp(1.9 - s.v * .05, .9, 2); pl.yaw -= tw; cam.yaw -= tw; s.v += (down * 16 - .35 - s.v * s.v * .010 - Math.abs(ix) * s.v * .10) * dt; s.v = clamp(s.v, 0, 24); s.top = Math.max(s.top, s.v); s.t += dt;
  const ox = pl.x, oz = pl.z; pl.x += hx * s.v * dt; pl.z += hz * s.v * dt; const ex = pl.x, ez = pl.z; pushOut(pl, .5); if (Math.hypot(pl.x - ex, pl.z - ez) > .02) { if (s.v > 5) { burst(pl.x, pl.y + .5, pl.z, 24, '#eef2ff'); thud(300, .3, .5); cam.shake = calm ? 0 : .3; } s.v *= .25; } pl.x = clamp(pl.x, W.x + 14, W.x + W.w - 12); pl.z = clamp(pl.z, W.z + 9, W.z + W.h - 12); shore(dt);
  const y = groundAt(pl.x, pl.z, pl.y); if (pl.y > y + .06 && pl.vy > -30) { pl.vy -= 18 * dt; pl.y = Math.max(y, pl.y + pl.vy * dt); if (pl.y === y) { if (pl.vy < -5) { thud(300, .2, .4); burst(pl.x, y, pl.z, 12, '#eef2ff'); } pl.vy = 0; } } else { pl.vy = clamp((y - pl.y) / Math.max(dt, .001), -9, 9); pl.y = y; }
  if (Math.random() < s.v * dt * 1.6) burst(pl.x - hx * .6, pl.y + .08, pl.z - hz * .6, 1, '#dfe6ff'); if (AU.ctx && Math.random() < dt * 14) thud(1100 + s.v * 60, .12, clamp(s.v * .012, 0, .16)); pl.vx = hx * s.v; pl.vz = hz * s.v;
  const pit = Math.atan(-(g[0] * hx + g[1] * hz)); sled.m.position.set(pl.x, pl.y + .03, pl.z); sled.m.rotation.set(0, 0, 0); sled.m.rotation.order = 'YXZ'; sled.m.rotation.y = pl.yaw; sled.m.rotation.x = pit; sled.m.rotation.z = -ix * .16; pose(me, dt, 0, { sit: 1 }); me.grp.rotation.order = 'YXZ'; me.grp.position.set(pl.x, pl.y - .16, pl.z); me.grp.rotation.set(pit, pl.yaw, -ix * .2);
  if (wantJump > 0 || (s.t > 1.5 && s.v < .35)) { wantJump = 0; dismount(); }
}
let rush = 0;
function moveCamera(dt) {
  const rw = calm || pl.room || pl.sled ? 0 : clamp((Math.hypot(pl.vx, pl.vz) - 6) / 5); if (Math.abs(rw - rush) > .003) { rush = lerp(rush, rw, 1 - Math.exp(-4 * dt)); camera.fov = (innerWidth < innerHeight ? 68 : 55) + rush * 6; camera.updateProjectionMatrix(); }
  if (talk && facing) {                                           // step round to see both faces
    const n = facing, a = Math.atan2(n.x - pl.x, n.z - pl.z), side = cam.side || (cam.side = angDiff(a + Math.PI, cam.yaw) >= 0 ? 1 : -1), k = 1 - Math.exp(-4.5 * dt); if (!cam.keep) { cam.keep = [cam.yaw, cam.pitch]; cam.held = false; } if (!cam.held) { cam.yaw += angDiff(cam.yaw, a + Math.PI + side * .95) * k; cam.pitch = lerp(cam.pitch, .10, k); } pl.yaw += angDiff(pl.yaw, a) * k; cam.t = lerp(cam.t || 0, 1, k);
  } else {                                                        // and put the camera back where the player had it, unless they've moved it since
    cam.side = 0; cam.t = lerp(cam.t || 0, 0, 1 - Math.exp(-6 * dt)); if (cam.t < .01) facing = null;
    if (cam.keep) { const k = 1 - Math.exp(-6 * dt), d = angDiff(cam.yaw, cam.keep[0]); if (cam.held) cam.keep = null; else { cam.yaw += d * k; cam.pitch = lerp(cam.pitch, cam.keep[1], k); if (Math.abs(d) < .004) { cam.pitch = cam.keep[1]; cam.keep = null; } } }
  }
  const want = lerp(pl.room ? (pl.room.id === 'church' || pl.room.id === 'hall' ? 6 : 5.4) : pl.sled ? 7 : cam.dist, 4.4, cam.t), hy = pl.y + (pl.sled ? 1.15 : 1.42), cp = Math.cos(cam.pitch), sy = Math.sin(cam.pitch), dx = Math.sin(cam.yaw) * cp, dz = Math.cos(cam.yaw) * cp; let d = want;
  for (let t = .7; t < want; t += .3) { const x = pl.x + dx * t, y = hy + sy * t, z = pl.z + dz * t; if (!pl.room && y < H(x, z) + .35) { d = t - .3; break; } let b = false; for (const c of near(x, z)) { if (c.npc || (c.r !== undefined && c.r < .9) || c.y1 - Math.max(c.y0, pl.y) < 1.9 || y > c.y1 || y < c.y0) continue; if (pl.room && (Math.abs(c.x - pl.room.x) > pl.room.w / 2 || Math.abs(c.z - pl.room.z) > pl.room.d / 2)) continue; if (inBox(c, x, z, .22)) { b = true; break; } } if (b) { d = t - .35; break; } }
  d = Math.max(.9, d); cam.d = d < cam.d ? lerp(cam.d, d, 1 - Math.exp(-18 * dt)) : lerp(cam.d, d, 1 - Math.exp(-3.5 * dt)); camP.set(pl.x + dx * cam.d, hy + sy * cam.d + .1, pl.z + dz * cam.d); if (!pl.room) { camP.y = Math.max(camP.y, H(camP.x, camP.z) + .3, .7); const k = deckAt(camP.x, camP.z); if (k !== null && pl.y > k - .5) camP.y = Math.max(camP.y, k + .25); } if (cam.shake > 0) { cam.shake -= dt; camP.y += Math.sin(U.uTime.value * 60) * cam.shake * .25; }
  me.grp.visible = cam.d > 1.25; const ox = facing ? (facing.x - pl.x) * .5 * cam.t : 0, oz = facing ? (facing.z - pl.z) * .5 * cam.t : 0; camera.position.copy(camP); camera.position.x += ox; camera.position.z += oz; camera.lookAt(pl.x - dx * 2 + ox, hy - sy * 2 + (innerHeight > innerWidth ? .1 : .25) - cam.t * (innerHeight > innerWidth ? 1.1 : 1.25), pl.z - dz * 2 + oz);
}
function folkStep(dt) {
  for (const n of NPC) {
    if (n.away || (n.room ? n.room !== pl.room : pl.room)) { continue; } const g = n.p.grp; let v = 0;
    if (n.walk) { const w = n.walk, q = w.path.at(w.s), sx = q.x - q.dz * w.off, sz = q.z + q.dx * w.off; const dp = Math.hypot(sx - pl.x, sz - pl.z); if (dp > 1.9 && !(talk && talk.name === n.name)) { w.s += w.dir * w.v * dt; if (w.s > w.a1) w.dir = -1; if (w.s < w.a0) w.dir = 1; v = w.v; n.yaw = Math.atan2(q.dx * w.dir, q.dz * w.dir); } else n.yaw = Math.atan2(pl.x - sx, pl.z - sz); n.x = sx; n.z = sz; }
    if (n.dance && !(talk && talk.name === n.name)) { const D = n.dance, t = U.uTime.value * .34, beat = Math.sin(U.uTime.value * 1.15) * .9, a = D.i / 12 * TAU + t, r = 4.6 + (D.i % 2 ? .75 : -.75) * beat; const ox = n.x, oz = n.z; n.x = D.cx + Math.sin(a) * r * 1.25; n.z = D.cz + Math.cos(a) * r * .8; n.yaw = Math.sin(U.uTime.value * .57 + D.i) > .72 ? n.yaw + dt * 7 : a + Math.PI / 2; v = clamp(Math.hypot(n.x - ox, n.z - oz) / Math.max(dt, .001), 0, 5) + 1; n.c.x = n.x; n.c.z = n.z; }
    const d = Math.hypot(n.x - pl.x, n.z - pl.z); g.visible = d < 120; if (!g.visible) continue; let yaw = n.yaw; if (!n.walk && !n.sit && !n.fiddle && !n.dance && !n.drum && !n.squeeze && d < 4.5) yaw = Math.atan2(pl.x - n.x, pl.z - n.z); g.rotation.y += angDiff(g.rotation.y, yaw) * (1 - Math.exp(-(n.dance ? 9 : 6) * dt)); g.position.set(n.x, (n.y !== undefined ? n.y : groundAt2(n)) + .06 + (n.dance ? Math.abs(Math.sin(U.uTime.value * 5.8 + n.dance.i)) * .13 : 0), n.z); if (n.p.wave > 0) n.p.wave -= dt; if (d < 60) pose(n.p, dt, v, { sing: n.sing && !(n.p.wave > 0), fiddle: n.fiddle, sit: n.sit, wave: n.p.wave > 0 || (n.dance && Math.sin(U.uTime.value * .9 + n.dance.i * 2) > .8) }); if (n.drum) { const t = U.uTime.value * 11; n.p.aL.rotation.x = -1 + Math.sin(t) * .45; n.p.aR.rotation.x = -1 - Math.sin(t) * .45; } if (n.squeeze) { const k = Math.sin(U.uTime.value * 4); n.squeeze.scale.x = 1 + k * .22; n.p.aL.rotation.set(-1.05, 0, .12 - k * .12); n.p.aR.rotation.set(-1.05, 0, -.12 + k * .12); }
  }
}
const groundAt2 = n => { const f = n.fy; if (f !== undefined && !n.walk) return f; let y = H(n.x, n.z); const dk = deckAt(n.x, n.z); if (dk !== null && dk > y) y = dk; if (!n.walk) { for (const c of near(n.x, n.z)) if (!c.npc && c.y1 < y + .9 && c.y1 > y && inBox(c, n.x, n.z, 0)) y = c.y1; n.fy = y; } return y; };
function dogStep(dt) {
  if (pl.room) return; const D = dog; let v = 0; if (D.follow) { const a = pl.yaw + 2.5, tx = pl.x + Math.sin(a) * 1.6, tz = pl.z + Math.cos(a) * 1.6, dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz); if (d > 60) { D.x = tx; D.z = tz; } else if (d > .5) { v = clamp(d * 2.2, 0, 10); D.x += dx / d * v * dt; D.z += dz / d * v * dt; D.yaw += angDiff(D.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-9 * dt)); const o = { x: D.x, z: D.z, y: H(D.x, D.z) }; pushOut(o, .25); D.x = o.x; D.z = o.z; } }
  D.phase += dt * (v > .2 ? 6 + v * 2.2 : 3); D.grp.position.set(D.x, groundAt(D.x, D.z, Math.max(H(D.x, D.z) + .3, pl.y + .3)) + .02 + (v > 3 ? Math.abs(Math.sin(D.phase)) * .09 : 0), D.z); D.grp.rotation.y = D.yaw; D.legs.forEach((l, i) => l.rotation.x = v > .2 ? Math.sin(D.phase + (i === 0 || i === 3 ? 0 : Math.PI)) * .7 : 0); D.head.rotation.z = Math.sin(D.phase * .3) * .1; D.body.rotation.z = v < .2 ? Math.sin(U.uTime.value * 14) * .02 : 0;
}
function trafficStep(dt) {
  if (pl.room) return; for (const T of traffic) {
    const p = T.path; let stop = false; const q0 = p.at(T.s), hx = q0.dx * T.dir, hz = q0.dz * T.dir, ox = hz * 1.5, oz = -hx * 1.5, x = q0.x + ox, z = q0.z + oz; const rx = pl.x - x, rz = pl.z - z, f = rx * hx + rz * hz, sd = Math.abs(rx * hz - rz * hx); if (f > 0 && f < T.len / 2 + 8 && sd < T.hw + 1.1 && pl.y < H(pl.x, pl.z) + 2) stop = true; for (const O of traffic) if (O !== T && O.dir === T.dir && O.path === T.path) { const g = (O.s - T.s) * T.dir; if (g > 0 && g < (O.len + T.len) / 2 + 5) stop = true; }
    T.v = lerp(T.v, stop ? 0 : T.v0, 1 - Math.exp(-(stop ? 5 : .9) * dt)); if (stop && T.v < .5 && !T.horn && f > 0) { T.horn = 5; if (AU.ctx && S.sfx) ding([392, 330], .02, .1, .35); } T.horn = Math.max(0, (T.horn || 0) - dt) || 0; T.s += T.dir * T.v * dt; if (T.s > p.len - 6) { T.s = 6; T.init = 0; } if (T.s < 6) { T.s = p.len - 6; T.init = 0; }
    if (Math.abs(f) < T.len / 2 + .35 && sd < T.hw + .35 && pl.y < H(pl.x, pl.z) + 2.5) { const side = (rx * hz - rz * hx) >= 0 ? 1 : -1, k = T.hw + .37 - sd; pl.x += hz * side * k; pl.z -= hx * side * k; }
    const y = H(x, z), y2 = H(x + hx * 2, z + hz * 2), g = T.grp; g.position.set(x, y + .02, z); g.rotation.order = 'YXZ'; g.rotation.y += angDiff(g.rotation.y, Math.atan2(hx, hz)) * (T.init ? 1 - Math.exp(-6 * dt) : 1); T.init = 1; g.rotation.x = -Math.atan2(y2 - y, 2); g.visible = Math.hypot(x - camera.position.x, z - camera.position.z) < 330;
  }
}
function interactStep() {
  let best = null, bd = 1e9; const tryIt = (x, z, r, label, fn) => { const d = Math.hypot(x - pl.x, z - pl.z); if (d < r && d < bd) { bd = d; best = { label, fn }; } };
  if (!talk && !show && !sheet && !pl.sled && !busy) {
    if (pl.room) { for (const a of pl.room.act) tryIt(a.x, a.z, a.r, a.label, a.fn); } else { for (const a of interact) if (!a.when || a.when()) tryIt(a.x, a.z, a.r, a.label, a.fn); if (!dog.follow) tryIt(dog.x, dog.z, 2.2, 'Pet Bosun', () => { dog.follow = true; ding([880, 1175], .08, .1, .4); toast('Bosun wants to come with you.'); }); }
    if (!pl.room) for (const d of HOMES) { const a = d.x - pl.x, b = d.z - pl.z; if (a < 2 && a > -2 && b < 2 && b > -2) tryIt(d.x, d.z, 1.9, 'Go inside', () => enter('home' + d.room, d)); }
    for (const n of NPC) if (!n.away && n.room === (pl.room || undefined)) tryIt(n.x, n.z, n.id === 'cocoa' || n.name === 'Big Tam' || n.id === 'pint' || n.id === 'quiz' ? 3.7 : 2.8, `Talk to ${n.name === 'Choir' ? 'the choir' : n.name === 'Carol singer' ? 'the carol singers' : n.dance ? 'the dancers' : n.name.replace(/^The /, 'the ')}`, () => chat(n));
  } near1 = best; const a = $('#act'); if (best) { const t = best.label + (touch ? '' : '  (E)'); if (a.textContent !== t) a.textContent = t; } if (a.hidden === !!best) a.hidden = !best;
}
function questStep(dt) {
  for (const p of GIFTS) if (p.m && p.m.visible && (p.room ? pl.room?.id === p.room : !pl.room)) { p.m.children[0].rotation.y += dt * 1.4; p.m.children[0].position.y = Math.sin(U.uTime.value * 2 + p.i) * .12; if (Math.hypot(p.wx - pl.x, p.wz - pl.z) < 1.5 && Math.abs(p.wy - pl.y) < 2.4) collect(p.i); }
  if (!pl.room && (hintT -= dt) < 0) { hintT = .4; let b = null, bd = 1e9; for (const p of PLACES) { const d = Math.hypot(p.x - pl.x, p.z - pl.z); if (d < p.r && d < bd) { bd = d; b = p; } } if (b !== placeNow) { placeNow = b; if (b && !show) { const first = !S.seen.includes(b.id); if (first) { S.seen.push(b.id); save(); ding([659, 988], .12, .08, 1); } banner(b.n, first ? b.f : '', first ? 5.5 : 2.6); if (target === b) target = null; if (first && S.seen.length === PLACES.length) setTimeout(() => toast('You’ve visited every place in Dunoon!', 4), 3500); } } S.pos = [pl.x, pl.z, pl.yaw]; S.cam = cam.keep ? [...cam.keep, cam.dist] : [cam.yaw, cam.pitch, cam.dist]; if (frame % 5 === 0) save(); }
  // arrow: chosen place, else nearest present, else the tree
  let tx, tz, lab = ''; if (target) { tx = target.x; tz = target.z; } else if (S.done) { } else if (S.got.length === TOTAL) { [tx, tz] = byTree(-3, -5); } else { let bd = 1e9; for (const p of GIFTS) { if (S.got.includes(p.i)) continue; const q = p.quiz ? roomDoors.museum : p.room ? roomDoors[p.room] : p, X = q.x, Z = q.z, d = pl.room ? 1 : Math.hypot(X - pl.x, Z - pl.z); if (d < bd) { bd = d; tx = X; tz = Z; } } }
  const ar = $('#arrow'), show1 = tx !== undefined && !pl.room; ar.style.display = $('#dist').style.display = show1 ? '' : 'none'; if (show1) { const a = Math.atan2(tx - pl.x, tz - pl.z), rel = angDiff(cam.yaw + Math.PI, a); ar.style.transform = `rotate(${-rel}rad)`; const d = Math.round(Math.hypot(tx - pl.x, tz - pl.z) / 5) * 5, t = d < 6 ? 'here' : `${d} m`; if ($('#dist').textContent !== t) $('#dist').textContent = t; }
}
function showStep(dt) {
  if (show) {
    show.t += dt; const t = show.t; U.uAurora.value = smooth((t - 2) / 6); sleighAt(clamp((t - 2) / 15)); gallop(); const a = .9 + t * .035, P0 = v3.set(TREE.x - 17 * Math.sin(a) * .8 - 3, PAD.tree.y + 3 + t * .12, TREE.z + 13 * Math.cos(a) * .4 + 13); P0.y = Math.max(P0.y, H(P0.x, P0.z) + 1.4); camera.position.lerp(P0, 1 - Math.exp(-2 * dt)); const k = smooth((t - 1.5) / 3) * (1 - smooth((t - 16) / 2)), lx = lerp(TREE.x, sleigh.position.x, k), ly = lerp(PAD.tree.y + 7, sleigh.position.y, k), lz = lerp(TREE.z, sleigh.position.z, k); show.l = show.l || new THREE.Vector3(TREE.x, 5, TREE.z); show.l.lerp(v3.set(lx, ly, lz), 1 - Math.exp(-3 * dt)); camera.lookAt(show.l);
    if (t > 5 && !show.b) { show.b = 1; banner('Merry Christmas, Dunoon', 'Every present is home.', 11); } if (Math.random() < dt * 6) burst(TREE.x + (Math.random() - .5) * 9, PAD.tree.y + 5 + Math.random() * 10, TREE.z + (Math.random() - .5) * 9, 3, pick(FAIRY, Math.random)); if (t > 19) { show = null; sleigh.visible = false; $('#hud').classList.add('on'); toast('The town is yours. Keep exploring!', 4); lap = 45; } return true;
  }
  U.uAurora.value = S.done ? .8 : 0; flyStep(dt); return false;
}
const TC = { p: [byTree(4, -21)[0], PAD.tree.y + 4.2, byTree(4, -21)[1]], q: [byTree(-1, 0)[0], PAD.tree.y + 6, byTree(-1, 0)[1]] };
function titleCam(t) { const a = t * .05, tall = innerHeight > innerWidth, p = TC.p, q = TC.q; camera.position.set(p[0] + Math.sin(a) * 1.6, p[1] + Math.sin(a * .7) * .3, p[2] + Math.cos(a) * 1.4); camera.lookAt(q[0], q[1] + (tall ? 1 : 0), q[2]); }
function lightsAndSnow() {
  if (!pl.room && frame % 6 === 1) lod(camera.position.x, camera.position.z);
  const f = playing ? pl : { x: TREE.x - 4, y: PAD.tree.y, z: TREE.z }, k = pl.room ? v3.set(.22, 1, .3).normalize() : v3.copy(moonDir), tx = SH * 2 / 2048 * 4; let fx = f.x, fz = f.z; if (playing && !pl.room) { fx -= Math.sin(cam.yaw) * 14; fz -= Math.cos(cam.yaw) * 14; } const x = Math.round(fx / tx) * tx, z = Math.round(fz / tx) * tx, y = Math.round(f.y / 2) * 2; moon.target.position.set(x, y, z); moon.position.set(x + k.x * 120, y + k.y * 120, z + k.z * 120); sky.position.copy(camera.position); sky.stars.position.copy(camera.position); snowU.uC.value.copy(camera.position); foot.visible = true;
}
function perf(dt) {
  if (S.q !== 'auto' || TEST) return; ft = lerp(ft, dt * 1000, .05); qT += dt; if (qT < 3) return; if (ft > 23) { qT = 0; if (Q.scale > .62) Q.scale *= .85; else if (Q.tier === 'high') { Q.tier = 'low'; Q.scale = 1; } else return; ft = 16; resize(); } else if (ft < 12 && Q.scale < 1 && qT > 14) { qT = 0; Q.scale = Math.min(1, Q.scale * 1.12); resize(); }
}
function step(dt) {
  U.uTime.value += dt; frame++; if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').classList.remove('on'); if (banT > 0 && (banT -= dt) <= 0) $('#banner').classList.remove('on'); pl.warm = Math.max(0, pl.warm - dt); edgeMsg.t -= dt;
  if (!playing) { titleCam(U.uTime.value); folkStep(dt); trafficStep(dt); ferryStep(dt); dogStep(dt); lightsAndSnow(); return; }
  if (!sheet) { movePlayer(dt); folkStep(dt); dogStep(dt); trafficStep(dt); ferryStep(dt); caberStep(dt); ballStep(dt); interactStep(); questStep(dt); pl.room?.tick?.(dt); if (eve) eveStep(dt); if (!showStep(dt)) moveCamera(dt); } musicTick(); lightsAndSnow();
}
function loop(t) { requestAnimationFrame(loop); if (document.hidden) { lastT = t; return; } const raw = (t - lastT) / 1000, dt = clamp(raw, .001, .05); lastT = t; if (sheet && frame % 6) { frame++; musicTick(); return; } step(dt); if (raw < .2) perf(raw); renderer.shadowMap.needsUpdate = Q.tier === 'high' || frame % 2 === 0; draw(); }

// ============================================================ off we go
if (S.q === 'low') Q.tier = 'low'; resize(); addEventListener('resize', resize); new ResizeObserver(resize).observe(document.documentElement); hud(); $('#hud').classList.toggle('keys', !touch);
if (S.pos && isFinite(S.pos[0])) { const [x, z, a] = S.pos; if (x > W.x && x < W.x + W.w && z > W.z && z < W.z + W.h && (coastD(x, z) > -11 || deckAt(x, z) !== null)) Object.assign(pl, { x, z, yaw: a }), cam.yaw = a + Math.PI; }
if (S.cam?.every(isFinite)) { if (S.pos) cam.yaw = S.cam[0]; cam.pitch = clamp(S.cam[1], -.28, 1.15); cam.dist = clamp(S.cam[2], 3, 12); }
pl.y = groundAt(pl.x, pl.z, 99); pushOut(pl, .4); mood('out');
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#title').hidden = false; $('#title').classList.add('solid'); $('#loading').hidden = false; oops('The graphics stopped. Reload the page to carry on. Your presents are saved.'); });
for (const q of Object.values(rooms)) q.grp.visible = false; step(.016); lod(camera.position.x, camera.position.z); renderer.shadowMap.needsUpdate = true; draw(); bar(1, 'Ready'); await tick(); ready = true;
function start() { if (playing) return; if (!S.tip) { S.tip = 1; setTimeout(() => toast(touch ? 'Tap Run to run, and the signpost to travel. Every house is open!' : 'Hold Shift to run, press T to travel. Every house is open!', 5.5), TEST ? 0 : 7500); } audioOn(); playing = true; $('#title').style.opacity = 0; $('#title').style.pointerEvents = 'none'; setTimeout(() => $('#title').hidden = true, 700); $('#hud').classList.add('on'); canvas.focus({ preventScroll: true }); ft = 16; qT = -2; if (!S.met) setTimeout(() => { if (!talk && !S.met) banner('Christmas Eve, Dunoon', 'Pip the elf is by the town tree. He looks worried.', 6); }, TEST ? 0 : 900); placeNow = PLACES.find(p => p.id === 'tree'); }
$('#start').onclick = start; $('#fresh').onclick = () => { S.got = []; S.seen = []; S.done = false; S.met = 0; S.homes = {}; S.dry = 0; S.pos = null; store.set(S); GIFTS.forEach(p => p.m && (p.m.visible = true)); refreshUnder(); hud(); Object.assign(pl, { x: START[0], z: START[1], yaw: START[2] }); pl.y = groundAt(START[0], START[1], 99); cam.yaw = START[2] + Math.PI; cam.pitch = .2; cam.dist = 6.4; start(); };
$('#title').classList.remove('solid'); $('#loading').hidden = true; $('#startrow').hidden = false; $('#howto').hidden = false; $('#howto').textContent = touch ? 'Left thumb to walk, right thumb to look around. Tap Run to run, and the signpost to travel. Sound on is best.' : 'W A S D to walk, mouse to look, Shift to run, E to talk and go in, T for fast travel. Sound on is best.'; if (S.got.length || S.done) { $('#start').textContent = 'Carry on'; $('#fresh').hidden = false; }
window.claude?.hot?.snapshot?.(() => ({ s: S }));
if (TEST) window.__G = { openTravel, setRun, HOMES, nick, get eve() { return eve; }, TC, ferry, caber, tossCaber, coastD, deckAt, CROSS, BURNS, FOOT, LANES, LM, PAD, COAST, blocks, ROUTES, START, sleigh, get fly() { return fly; }, stick, look, get lap() { return lap; }, set lap(v) { lap = v; }, THREE, ROADS, BRIDGE, PIER, S, pl, cam, camera, scene, renderer, step, draw, start, enter, leave, hop, PLACES, NPC, GIFTS, rooms, U, Q, resize, H, solid, near, inBox, talk: () => talk, finale, tiles, lights, trees, homes, traffic, moon, quiz, collect, openMap, mount, keys, dog, roomGap: roadGap, get show() { return show; }, set play(v) { playing = v; }, me, pushOut, groundAt, view: () => view };
else { lastT = performance.now(); requestAnimationFrame(loop); }
