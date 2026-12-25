// ============================================================ the look: light, fog, sky, ink lines
const W = { x: -490, z: -862, w: 880, h: 1360 };                 // the mapped rectangle of ground
const HC = 2.5, HX = W.w / HC, HZ = W.h / HC;                    // height grid
const sunset = new THREE.Vector3(-.83, .02, .56).normalize();    // where the afterglow sits (south-west)
const moonDir = new THREE.Vector3(.5, .52, -.62).normalize();
const col = c => ({ value: new THREE.Color(c) });
const U = {
  uTime: { value: 0 }, uTex: { value: makeTexArray() }, uLM: { value: null }, uLMr: { value: new THREE.Vector4(W.x, W.z, 1 / W.w, 1 / W.h) },
  uGH: { value: null }, uInside: { value: 0 }, uLocal: { value: 1.35 }, uFogD: { value: 380 }, uFogK: { value: 1 },
  uSunset: { value: sunset }, uMoon: { value: moonDir }, uAurora: { value: 0 },
  uTop: col('#1c2160'), uMid: col('#4a4aa6'), uLow: col('#9a78c4'), uGlow: col('#ffa56e'), uSnow: col('#eef2ff'), uMask: { value: null }
};
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
const GLSL_SKY = `
uniform vec3 uTop,uMid,uLow,uGlow,uSunset;
vec3 skyCol(vec3 d){
  float y=max(d.y,0.); float s=max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSunset.x,0.,uSunset.z))),0.);
  vec3 c=mix(uLow,uMid,smoothstep(0.,.24,y)); c=mix(c,uTop,smoothstep(.16,.75,y));
  c=mix(c,uGlow,pow(s,3.)*exp(-y*6.5)*.92);
  c+=uGlow*.35*pow(s,22.)*exp(-y*9.);
  return c;}
`;
const ramp = (() => { const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; d[i] = 255 * (.05 + .38 * smooth((t - .02) / .06) + .57 * smooth((t - .4) / .07)); } const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

function dress(mat, kind) {      // adds our lamplight, snow, texture array and fog to a toon material
  mat.gradientMap = ramp;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    const sign = kind === 'sign', land = kind === 'land', far = kind === 'far';
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      ${sign ? 'attribute float aEm; varying float vEm;' : land || far ? '' : 'attribute vec4 aMat; varying vec4 vM;'}
      varying vec3 vWP; varying vec3 vWN; varying float vGH; varying vec2 vTuv; uniform sampler2D uGH; uniform float uInside;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 w4=vec4(transformed,1.); vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
        w4=instanceMatrix*w4; wn=mat3(instanceMatrix)*wn;
      #endif
      w4=modelMatrix*w4; vWP=w4.xyz; vWN=normalize(mat3(modelMatrix)*wn); vTuv=uv;
      vGH=uInside>.5?0.:texture2D(uGH,((w4.xz-vec2(${W.x}.,${W.z}.))/${HC.toFixed(3)}+.5)/vec2(${HX + 1}.,${HZ + 1}.)).r;
      ${sign ? 'vEm=aEm;' : land || far ? '' : 'vM=aMat;'}`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray;
      varying vec3 vWP; varying vec3 vWN; varying float vGH; varying vec2 vTuv; ${sign ? 'varying float vEm;' : land || far ? '' : 'varying vec4 vM;'}
      uniform sampler2DArray uTex; uniform sampler2D uLM,uMask; uniform vec4 uLMr; uniform vec3 uSnow,uMoon; uniform float uTime,uInside,uLocal,uFogD,uFogK;
      ${GLSL_NOISE}${GLSL_SKY}`);
    if (land) f = f.replace('#include <color_fragment>', `
      vec4 mk=texture2D(uMask,(vWP.xz-vec2(${W.x}.,${W.z}.))/vec2(${W.w}.,${W.h}.));
      float n1=vn(vWP.xz*.85),n2=vn(vWP.xz*3.6),n3=vn(vWP.xz*.16);
      float nd=length(vWP-cameraPosition);
      float road=smoothstep(.40,.56,mk.r+(n1-.5)*.2+(n2-.5)*.16);
      float pav=smoothstep(.36,.58,mk.g+(n2-.5)*.36)*(1.-road);
      float trk=smoothstep(.30,.62,mk.b+(n2-.5)*.34)*road;
      float pit=smoothstep(.40,.6,mk.b)*(1.-road);
      vec3 gc=uSnow*(.90+.09*n1+.05*n3);
      gc=mix(gc,vec3(.62,.66,.86),pav*.62);
      gc=mix(gc,vec3(.44,.48,.70),road*.9);
      gc=mix(gc,vec3(.115,.125,.25),trk*.88);
      gc=mix(gc,vec3(.36,.52,.62),pit*.55);
      float bch=smoothstep(1.05,.55,vWP.y+(n2-.5)*.45+(n1-.5)*.5); vec3 peb=mix(vec3(.30,.29,.40),vec3(.55,.52,.62),vn(vWP.xz*9.)); peb=mix(peb,vec3(.13,.14,.26),smoothstep(.45,.05,vWP.y)); gc=mix(gc,peb,bch*(1.-smoothstep(.35,.7,n1*.6+n3*.5)*.45));
      float qy=smoothstep(.80,.62,vWN.y+(n2-.5)*.12)*(1.-smoothstep(3.1,3.5,vWP.y)); vec2 bk=vec2((abs(vWN.x)>abs(vWN.z)?vWP.z:vWP.x)*.62,vWP.y*1.5); bk.x+=.5*mod(floor(bk.y),2.); vec2 bf=fract(bk); float mor=step(.06,bf.x)*step(.09,bf.y); vec3 stn=mix(vec3(.17,.16,.26),vec3(.42,.39,.50)*(.8+.4*h21(floor(bk))),mor); stn=mix(stn,vec3(.10,.15,.20),smoothstep(1.1,.2,vWP.y)*.7); gc=mix(gc,stn,qy);
      vec2 sc=vWP.xz*7.,si=floor(sc); float s0=fract(sin(dot(si,vec2(127.1,311.7)))*43758.5453),s1=fract(s0*91.7),s2=fract(s0*317.3); float sp=step(.9,s0)*smoothstep(.13,.03,length(fract(sc)-vec2(.2+.6*s1,.2+.6*s2)))*(.55+.45*sin(uTime*2.+s1*40.))*smoothstep(26.,6.,nd)*(1.-road);
      diffuseColor.rgb=gc;`);
    else if (far) f = f.replace('#include <color_fragment>', `
      float fn=vn(vWP.xz*.012)*.6+vn(vWP.xz*.045)*.4; float wood=smoothstep(.56,.62,fn)*smoothstep(150.,40.,vWP.y);
      diffuseColor.rgb=mix(uSnow*.95,vec3(.12,.17,.30),wood*.8);`);
    else if (!sign) f = f.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=texture(uTex,vec3(vTuv.x,-vTuv.y,floor(vM.x+.5))).rgb*1.27;
      float nz=vn(vWP.xz*1.7),sk=vM.z/255.;
      float top=smoothstep(.5,.72,vWN.y+(nz-.5)*.25);
      float dr=(1.-smoothstep(.02,.34,vWP.y-vGH+(nz-.5)*.42))*(1.-uInside);
      diffuseColor.rgb=mix(diffuseColor.rgb,uSnow,max(top,dr*.92)*sk);`);
    f = f.replace('#include <opaque_fragment>', `
      vec3 lm=texture2D(uLM,(vWP.xz+vWN.xz*1.9-uLMr.xy)*uLMr.zw).rgb; float hh=max(0.,vWP.y-vGH);
      lm*=exp(-hh*hh/62.)*uLocal*(vWN.y<-.5?.5:1.);
      outgoingLight+=diffuseColor.rgb*lm;
      ${sign ? 'outgoingLight+=diffuseColor.rgb*vEm;' : land || far ? '' : `float em=vM.y/64.; if(vM.w>.5) em*=.55+.45*sin(uTime*(1.5+vM.w*.011)+vM.w*1.7); outgoingLight+=diffuseColor.rgb*em;`}
      vec3 vd=vWP-cameraPosition; float fd=length(vd); vd/=fd;
      float rim=pow(clamp(1.-dot(normalize(vWN),-vd),0.,1.),3.); outgoingLight+=mix(uMid,uLow,.6)*rim*${land ? '.10' : '.26'}*(1.-uInside*.6)*(.6+.4*vWN.y);
      ${land ? 'outgoingLight+=vec3(1.,.95,.85)*sp*(.9+2.*lm.r);' : ''}
      #include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float ff=.86*(1.-exp(-pow(fd/uFogD,1.4)))*uFogK;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,skyCol(vec3(vd.x,max(vd.y,0.)*.5+.015,vd.z)),ff);`);
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'dt-' + kind; return mat;
}
const M = {
  solid: dress(new THREE.MeshToonMaterial({ vertexColors: true }), 'solid'),
  land: dress(new THREE.MeshToonMaterial(), 'land'),
  far: dress(new THREE.MeshToonMaterial(), 'far'),
  sign: null
};

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: !!TEST }); } catch (e) { ready = true; oops('This game needs WebGL, and this browser has it switched off. Try the latest Chrome, Edge, Firefox or Safari.'); throw e; }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;           // we finish colour ourselves in the last pass
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
const outdoors = new THREE.Group(); scene.add(outdoors);
const camera = new THREE.PerspectiveCamera(58, 1, .25, 2400);
const hemi = new THREE.HemisphereLight('#8f95ec', '#6d5a94', 1.55); scene.add(hemi);
const moon = new THREE.DirectionalLight('#c3ceff', 1.75); scene.add(moon, moon.target);
moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -.0006; moon.shadow.normalBias = .06; moon.shadow.radius = 1.6;
const SH = 48; Object.assign(moon.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 5, far: 260 });

// --- sky dome
const sky = new THREE.Mesh(new THREE.SphereGeometry(1900, 40, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
  vertexShader: `varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p;}`,
  fragmentShader: `varying vec3 vD; uniform vec3 uMoon; uniform float uTime,uAurora; ${GLSL_NOISE}${GLSL_SKY}
  void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d);
    float m=dot(d,uMoon); vec3 up=normalize(cross(uMoon,vec3(0,1,0))),vv=cross(up,uMoon); vec2 q=vec2(dot(d,up),dot(d,vv))/.052; float r=length(q);
    float disc=smoothstep(1.02,.97,r)*step(0.,m);
    float cr=smoothstep(.30,.26,length(q-vec2(.32,.28)))+smoothstep(.2,.17,length(q-vec2(-.4,.12)))+smoothstep(.26,.22,length(q-vec2(-.06,-.46)))+smoothstep(.12,.1,length(q-vec2(.5,-.3)));
    c+=vec3(.55,.6,1.)*(.34*exp(-max(r-1.,0.)*1.1)+.16*exp(-r*.16))*step(0.,m);
    if(d.y>0.){ vec2 w=d.xz/(d.y+.16); float t=uTime*.004;
      float cl=vn(w*vec2(1.1,2.6)+t)*.55+vn(w*vec2(2.6,6.)+7.-t*2.)*.3+vn(w*vec2(6.,13.)+3.)*.15;
      float k=smoothstep(.52,.72,cl)*smoothstep(.02,.12,d.y)*(1.-smoothstep(.45,.8,d.y));
      float s=max(dot(normalize(d.xz),normalize(uSunset.xz)),0.);
      c=mix(c,mix(vec3(.30,.27,.58),vec3(1.,.50,.42),pow(s,2.)*exp(-d.y*2.)),k*.62);
      if(uAurora>0.){ float a=atan(d.x,-d.z); float b=sin(a*5.+uTime*.12+vn(vec2(a*4.,uTime*.05))*5.)*.05+.33; float g=exp(-pow(max(d.y-b,0.)*5.,1.))*smoothstep(b-.05,b+.01,d.y)*(.55+.45*vn(vec2(a*42.,uTime*.4)));
        c+=mix(vec3(.10,.95,.55),vec3(.6,.2,.9),clamp((d.y-b)*4.,0.,1.))*g*uAurora*.75*smoothstep(-.2,.4,-d.z); } }
    c=mix(c,vec3(1.35,1.3,1.12)*(1.-.17*min(cr,1.)),disc);
    gl_FragColor=vec4(c,1.); }`
})); sky.renderOrder = -10; sky.frustumCulled = false; outdoors.add(sky);

// ============================================================ points of light: stars, fairy lights, lamp halos
const lights = [];                                                // {x,y,z,c,s,p} p = twinkle phase
function pointsMesh(list, o) {
  const n = list.length, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), K = new Float32Array(n * 3), D = new Float32Array(n * 2), k = new THREE.Color();
  list.forEach((l, i) => { P.set([l.x, l.y, l.z], i * 3); k.set(l.c); K.set([k.r, k.g, k.b], i * 3); D.set([l.s, l.p || 0], i * 2); });
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(K, 3)); g.setAttribute('aD', new THREE.BufferAttribute(D, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx, uGain: { value: o.gain || 1 } },
    vertexShader: `attribute vec3 aC; attribute vec2 aD; varying vec3 vC; varying float vK; uniform float uTime,uPx;
      void main(){ vC=aC; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_Position.z-=${(o.pull || .02).toFixed(3)}*gl_Position.w*0.02;
      float s=aD.x*uPx*${o.star ? '1.' : `1./max(-v.z,.5)`}; gl_PointSize=clamp(s,${o.star ? '1.' : '1.3'},${o.max || 90}.); vK=${o.star ? '1.' : 'min(1.,s/1.3)'}*smoothstep(${o.star ? '4000.,3000.' : '420.,260.'},-v.z);
      if(aD.y>0.) vK*=.25+.75*smoothstep(-.35,.5,sin(uTime*(1.2+fract(aD.y*7.7)*2.2)+aD.y*40.)); }`,
    fragmentShader: `varying vec3 vC; varying float vK; uniform float uGain; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard;
      float a=${o.soft ? 'pow(max(1.-r,0.),2.6)' : 'smoothstep(1.,.55,r)*.55+smoothstep(.62,.3,r)'}; gl_FragColor=vec4(vC*a*vK*uGain,1.); }`
  }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}
const uPx = { value: 800 };

// ============================================================ last pass: bloom, ink outline, grade
const fsq = new THREE.Mesh(new THREE.BufferGeometry(), null);
fsq.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); fsq.frustumCulled = false;
const fscene = new THREE.Scene(); fscene.add(fsq); const fcam = new THREE.Camera();
const VS = `varying vec2 v; void main(){v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}`;
const fmat = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
const mDown = fmat({ t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 0 } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p; uniform float k;
  void main(){ vec3 c=(texture2D(t,v+p*vec2(1,1)).rgb+texture2D(t,v+p*vec2(-1,1)).rgb+texture2D(t,v+p*vec2(1,-1)).rgb+texture2D(t,v+p*vec2(-1,-1)).rgb)*.25;
  if(k>.5){ c=min(c,vec3(6.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.85,1.7,l); } gl_FragColor=vec4(c,1.); }`);
const mUp = fmat({ t: { value: null }, p: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p;
  void main(){ vec3 c=texture2D(t,v).rgb*.25; c+=(texture2D(t,v+p*vec2(1.2,0)).rgb+texture2D(t,v-p*vec2(1.2,0)).rgb+texture2D(t,v+p*vec2(0,1.2)).rgb+texture2D(t,v-p*vec2(0,1.2)).rgb)*.125;
  c+=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+p*vec2(1,-1)).rgb+texture2D(t,v+p*vec2(-1,1)).rgb)*.0625; gl_FragColor=vec4(c,1.); }`);
mUp.blending = THREE.AdditiveBlending; mUp.transparent = true;
const mFin = fmat({ t: { value: null }, d: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(.25, 2400) }, ink: { value: 1 }, uTime: U.uTime, uInside: U.uInside }, `
  varying vec2 v; uniform sampler2D t,d,b; uniform vec2 p,nf; uniform float ink,uTime,uInside;
  float iz(vec2 q){ float z=texture2D(d,q).r; return (1.-z)/nf.x+z/nf.y; }          // 1/depth is flat across flat surfaces, so only real edges show
  float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  void main(){ vec3 c=texture2D(t,v).rgb;
    if(ink>0.){ float a=iz(v),l=iz(v-vec2(p.x,0.)),r=iz(v+vec2(p.x,0.)),u=iz(v+vec2(0.,p.y)),w=iz(v-vec2(0.,p.y));
      float e=max(abs(l+r-2.*a),abs(u+w-2.*a))/max(a,max(max(l,r),max(u,w))); float z=1./max(a,max(max(l,r),max(u,w)));
      e=smoothstep(.028,.085,e)*ink*mix(.82,.0,smoothstep(18.,150.,z)); c=mix(c,c*vec3(.16,.13,.30)+vec3(.012,.008,.03),e); }
    c+=texture2D(b,v).rgb*mix(.42,.34,uInside);
    vec2 q=v-.5; c*=1.-dot(q,q)*.62;
    float mx=max(max(c.r,c.g),c.b); c*=mx>.62?(.62+.42*(1.-exp(-(mx-.62)/.62)))/mx:1.;
    float g=dot(c,vec3(.3,.59,.11)); c=max(mix(vec3(g),c,1.14),0.);
    c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
    c+=(h(gl_FragCoord.xy+fract(uTime))-.5)/255.;
    gl_FragColor=vec4(c,1.); }`);
let rtS, rtB = [], view = { w: 1, h: 1, pr: 1 };
const Q = { tier: 'high', scale: 1 };
function resize() {
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1;
  const cap = Q.tier === 'high' ? (touch ? 1.75 : 1.5) : 1.15, pr = Math.min(dpr, cap) * Q.scale;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  const pw = Math.max(2, Math.floor(w * pr)), ph = Math.max(2, Math.floor(h * pr)); if (rtS && view.w === pw && view.h === ph && view.tier === Q.tier) return; view = { w: pw, h: ph, pr, tier: Q.tier };
  rtS?.depthTexture?.dispose(); rtS?.dispose(); rtB.forEach(r => r.dispose()); rtB = [];
  rtS = new THREE.WebGLRenderTarget(pw, ph, { type: THREE.HalfFloatType, samples: Q.tier === 'high' ? 4 : 0, depthTexture: new THREE.DepthTexture(pw, ph, THREE.UnsignedIntType) });
  for (let i = 1; i <= 5; i++) rtB.push(new THREE.WebGLRenderTarget(Math.max(1, pw >> i), Math.max(1, ph >> i), { type: THREE.HalfFloatType, depthBuffer: false }));
  camera.aspect = w / h; camera.fov = w < h ? 68 : 55; camera.updateProjectionMatrix();
  uPx.value = ph / (2 * Math.tan(camera.fov * Math.PI / 360));
}
function pass(m, target) { fsq.material = m; renderer.setRenderTarget(target); renderer.render(fscene, fcam); }
function draw() {
  renderer.info.reset();
  renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
  let src = rtS;
  renderer.autoClear = false;
  rtB.forEach((r, i) => { mDown.uniforms.t.value = src.texture; mDown.uniforms.p.value.set(.5 / r.width * 1.0, .5 / r.height * 1.0); mDown.uniforms.k.value = i === 0 ? 1 : 0; pass(mDown, r); src = r; });
  for (let i = rtB.length - 1; i > 0; i--) { mUp.uniforms.t.value = rtB[i].texture; mUp.uniforms.p.value.set(1 / rtB[i].width, 1 / rtB[i].height); pass(mUp, rtB[i - 1]); }
  const u = mFin.uniforms; u.t.value = rtS.texture; u.d.value = rtS.depthTexture; u.b.value = rtB[0].texture; u.ink.value = 1;
  const px = Math.max(1, view.pr * .8); u.p.value.set(px / view.w, px / view.h); pass(mFin, null);
  renderer.autoClear = true;
}
