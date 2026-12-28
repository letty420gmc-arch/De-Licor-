// Every fruit, ice cube and splash is generated here: no 3D files are downloaded.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const rnd = (s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296)(7);
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

let poreTex;
function pores() {
  if (poreTex) return poreTex;
  const c = canvas(256), g = c.getContext('2d');
  g.fillStyle = '#999'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const x = rnd() * 256, y = rnd() * 256, r = 1.5 + rnd() * 2.6, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(20,20,20,.75)'); k.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); }
  poreTex = tex(c, false); poreTex.wrapS = poreTex.wrapT = THREE.RepeatWrapping; poreTex.repeat.set(5, 2);
  return poreTex;
}

const CITRUS = {
  naranja: { rind: '#ff7600', pith: '#ffe9bd', a: '#ff8800', b: '#ffb52e', d: '#ee5a00', n: 10 },
  lima: { rind: '#3f9a12', pith: '#eef7c4', a: '#9fce2e', b: '#d7ee78', d: '#6fa81a', n: 9 },
  limon: { rind: '#ffd21c', pith: '#fffbe0', a: '#ffe25a', b: '#fff3a0', d: '#f2be1c', n: 9 },
};
const faceCache = {};
function citrusFace(kind) {
  if (faceCache[kind]) return faceCache[kind];
  const k = CITRUS[kind], S = 768, c = canvas(S), g = c.getContext('2d'), h = canvas(S), b = h.getContext('2d'), C = S / 2, R = C * .86;
  g.fillStyle = k.rind; g.fillRect(0, 0, S, S);
  const ring = g.createRadialGradient(C, C, R * .9, C, C, C); ring.addColorStop(0, k.pith); ring.addColorStop(.62, k.pith); ring.addColorStop(.8, k.rind); ring.addColorStop(1, k.rind);
  g.fillStyle = ring; g.beginPath(); g.arc(C, C, C, 0, 7); g.fill();
  b.fillStyle = '#777'; b.fillRect(0, 0, S, S);
  for (let i = 0; i < k.n; i++) {
    const a0 = i / k.n * Math.PI * 2, da = Math.PI * 2 / k.n, j = (rnd() - .5) * .05, m = a0 + da / 2 + j, half = da / 2 - .035;
    const wedge = q => {
      const r0 = R * .1, r1 = R * (.93 + rnd() * .01), rr = R * .09; q.beginPath();
      q.moveTo(C + Math.cos(m) * r0, C + Math.sin(m) * r0);
      q.lineTo(C + Math.cos(m - half) * (r1 - rr), C + Math.sin(m - half) * (r1 - rr));
      q.quadraticCurveTo(C + Math.cos(m - half) * r1, C + Math.sin(m - half) * r1, C + Math.cos(m - half + .1) * r1, C + Math.sin(m - half + .1) * r1);
      q.arc(C, C, r1, m - half + .1, m + half - .1);
      q.quadraticCurveTo(C + Math.cos(m + half) * r1, C + Math.sin(m + half) * r1, C + Math.cos(m + half) * (r1 - rr), C + Math.sin(m + half) * (r1 - rr));
      q.closePath();
    };
    g.save(); wedge(g); const f = g.createRadialGradient(C, C, 0, C, C, R); f.addColorStop(0, k.b); f.addColorStop(.55, k.a); f.addColorStop(1, k.d); g.fillStyle = f; g.fill(); g.clip();
    b.save(); wedge(b); b.fillStyle = '#b5b5b5'; b.fill(); b.clip();
    for (let v = 0; v < 130; v++) { // juice vesicles
      const t = m + (rnd() - .5) * half * 2, r = R * (.12 + rnd() * .82), L = R * (.1 + rnd() * .16), w = R * (.012 + rnd() * .022);
      const x = C + Math.cos(t) * r, y = C + Math.sin(t) * r;
      for (const [q, col] of [[g, rnd() > .5 ? k.b : k.d], [b, rnd() > .5 ? '#e6e6e6' : '#7d7d7d']]) { q.save(); q.translate(x, y); q.rotate(t + (rnd() - .5) * .15); q.globalAlpha = q === g ? .34 : .5; q.fillStyle = col; q.beginPath(); q.ellipse(0, 0, L / 2, w, 0, 0, 7); q.fill(); q.restore(); }
    }
    g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.35)'; wedge(g); g.stroke();
    g.restore(); b.restore();
  }
  return faceCache[kind] = { map: tex(c), bump: tex(h, false) };
}
const phys = o => new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .6, clearcoatRoughness: .18, envMapIntensity: .72, ...o });

export function slice(kind, half = false) {
  const G = new THREE.Group(), k = CITRUS[kind], f = citrusFace(kind), arc = half ? Math.PI : Math.PI * 2, H = .11;
  const face = phys({ map: f.map, color: kind === 'naranja' ? '#ffe2b8' : '#ffffff', bumpMap: f.bump, bumpScale: 2.2, roughness: .3, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: .5, emissive: '#ffffff', emissiveMap: f.map, emissiveIntensity: .3 });
  const cap = new THREE.CircleGeometry(.955, 72, 0, arc);
  const top = new THREE.Mesh(cap, face); top.position.z = H; const bot = new THREE.Mesh(cap, face); bot.rotation.x = Math.PI; bot.position.z = -H;
  const prof = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI - Math.PI / 2; prof.push(new THREE.Vector2(.955 + Math.cos(t) * .05, Math.sin(t) * H)); }
  const rind = new THREE.Mesh(new THREE.LatheGeometry(prof, 72, 0, arc), phys({ color: k.rind, bumpMap: pores(), bumpScale: 1.5, roughness: .42, side: THREE.DoubleSide }));
  rind.rotation.x = Math.PI / 2; if (half) rind.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  G.add(top, bot, rind);
  if (half) { const cut = new THREE.Mesh(new THREE.PlaneGeometry(1.92, H * 2), phys({ color: k.a, roughness: .25, side: THREE.DoubleSide })); cut.rotation.x = Math.PI / 2; G.add(cut); }
  return G;
}

export function wholeCitrus(kind) {
  const k = CITRUS[kind], g = new THREE.SphereGeometry(.85, 64, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .85, n = Math.pow(Math.max(0, Math.abs(y) - .82) / .18, 2) * (kind === 'naranja' ? -.06 : .17); p.setY(i, p.getY(i) * (kind === 'naranja' ? .97 : 1.12) + Math.sign(y) * n); }
  g.computeVertexNormals();
  const G = new THREE.Group(), m = new THREE.Mesh(g, phys({ color: k.rind, bumpMap: pores(), bumpScale: 2.4, roughness: .42, clearcoat: .3, envMapIntensity: .55 }));
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .085, .07, 9), phys({ color: '#5c7a22', roughness: .8, clearcoat: 0 })); st.position.y = kind === 'naranja' ? .79 : 1.1; G.add(m, st); return G;
}

export function strawberry() {
  const G = new THREE.Group(), prof = [], N = 60;
  const rad = t => Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .72) * .78 * (1 - .1 * t);
  for (let i = 0; i <= N; i++) { const t = i / N; prof.push(new THREE.Vector2(Math.max(.0001, i === 0 || i === N ? 0 : rad(1 - t)), -1.05 + t * 1.95)); }
  const g = new THREE.LatheGeometry(prof, 110), p = g.attributes.position, seeds = [], v = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < 135; i++) { const t = .06 + i / 135 * .86, th = i * 2.39996, r = rad(1 - t); seeds.push(new THREE.Vector3(Math.sin(th) * r, -1.05 + t * 1.95, Math.cos(th) * r)); }
  const col = [], cA = new THREE.Color('#d90a1c'), cB = new THREE.Color('#ff5a3c'), cc = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); let d = 9; for (const q of seeds) d = Math.min(d, v.distanceToSquared(q));
    const dim = Math.exp(-d / .0032), l = 1 - dim * .05 + Math.sin(v.y * 3 + Math.atan2(v.x, v.z) * 2) * .018; p.setXYZ(i, v.x * l, v.y, v.z * l);
    cc.copy(cA).lerp(cB, THREE.MathUtils.smoothstep(v.y, .45, .9) * .8).multiplyScalar(1 - dim * .4); col.push(cc.r, cc.g, cc.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  G.add(new THREE.Mesh(g, phys({ vertexColors: true, roughness: .28, clearcoat: 1, clearcoatRoughness: .1 })));
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(.034, 8, 6), phys({ color: '#ffd367', roughness: .4 }), seeds.length), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  seeds.forEach((e, i) => { s.set(e.x, e.y * .3, e.z).normalize(); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), s); inst.setMatrixAt(i, m.compose(e.clone().multiplyScalar(.985), q, new THREE.Vector3(.62, 1.15, .5))); });
  G.add(inst);
  const lm = phys({ color: '#3f9b22', roughness: .5, clearcoat: .3, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(leafGeo(.62 + rnd() * .16, .17, .35), lm); l.position.y = .86; l.rotation.set(0, i / 9 * Math.PI * 2 + rnd() * .3, 0); l.rotateX(1.42 + rnd() * .3); G.add(l); }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.035, .05, .34, 8), lm); stem.position.set(.03, 1.0, 0); stem.rotation.z = -.2; G.add(stem);
  return G;
}

function leafGeo(L, W, bend) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, w = Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, .8) * .985 + .012)), .8) * W; p.setXYZ(i, u * w, t * L, -Math.abs(u) * w * -.35 - bend * t * t * L * .6 + Math.sin(t * 9) * .008); }
  g.computeVertexNormals(); return g;
}
export function leaf(color = '#4aa52a') {
  const c = canvas(256, 512), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(225,255,170,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(215,250,160,.42)';
  for (let y = 30; y < 512; y += 44) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y + 34); g.quadraticCurveTo(128 + s * 60, y + 16, 128 + s * 128, y - 34); g.stroke(); }
  return new THREE.Mesh(leafGeo(1.9, .5, .55).translate(0, -.95, .15), phys({ map: tex(c), roughness: .4, clearcoat: .7, side: THREE.DoubleSide }));
}

export function juniper() {
  const G = new THREE.Group();
  [[0, 0, 0, .42], [.62, .3, .12, .36], [-.5, .42, -.1, .38]].forEach(([x, y, z, r]) => {
    const g = new THREE.SphereGeometry(r, 40, 32), p = g.attributes.position, col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 11 + z) * Math.sin(p.getY(i) * 9) * .5 + .5; c.set('#1d2a63').lerp(new THREE.Color('#7f93d6'), n * .55 + Math.max(0, p.getY(i) / r) * .3); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, phys({ vertexColors: true, roughness: .6, clearcoat: .25 })); m.position.set(x, y, z); G.add(m);
  });
  const nm = phys({ color: '#4f8f55', roughness: .55, clearcoat: .2 });
  for (let i = 0; i < 26; i++) { const n = new THREE.Mesh(new THREE.ConeGeometry(.035, .55 + rnd() * .2, 6), nm); const t = i / 26; n.position.set(-.3 + t * .7, .55 + t * .75, -.15); n.rotation.set(rnd() * 2 - 1, 0, (i % 2 ? -1 : 1) * (.7 + rnd() * .4)); G.add(n); }
  G.scale.setScalar(.95); return G;
}

export function peel(color = '#ff8a12') { // twist of orange peel
  const pts = 150, wide = 7, pos = [], idx = [], col = [], a = new THREE.Color(color), b = new THREE.Color('#ffe7bf');
  for (const side of [0, 1]) for (let i = 0; i <= pts; i++) for (let j = 0; j <= wide; j++) {
    const t = i / pts, th = t * Math.PI * 4.1, w = (j / wide - .5) * .4 * Math.pow(Math.sin(Math.PI * (t * .94 + .03)), .45), R = .52 + .1 * Math.sin(t * 5) - side * .055;
    pos.push(Math.cos(th) * R, (t - .5) * 2.5 + w, Math.sin(th) * R); const c = side ? b : a; col.push(c.r, c.g, c.b);
  }
  const row = wide + 1, half = (pts + 1) * row;
  for (const s of [0, 1]) for (let i = 0; i < pts; i++) for (let j = 0; j < wide; j++) { const k = s * half + i * row + j; s ? idx.push(k, k + 1, k + row, k + 1, k + row + 1, k + row) : idx.push(k, k + row, k + 1, k + 1, k + row, k + row + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, phys({ vertexColors: true, roughness: .38, clearcoat: .7, side: THREE.DoubleSide }));
}

const iceGeo = [0, 1, 2].map(k => { const g = new RoundedBoxGeometry(1.5, 1.5, 1.5, 9, .2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .035 * Math.sin(x * 2.3 + k * 2) * Math.cos(y * 2.7 + k) + .025 * Math.sin(z * 3.4 - k); p.setXYZ(i, x * n, y * (n + .02 * Math.sin(x * 3)), z * n); } g.computeVertexNormals(); return g; });
export function ice(tint, k = 0) {
  return new THREE.Mesh(iceGeo[k % 3], new THREE.ShaderMaterial({
    transparent: true, depthWrite: true, uniforms: { tint: { value: new THREE.Color(tint) }, seed: { value: k * 3.1 } },
    vertexShader: `varying vec3 vN,vV,vP,vW;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vW=normalize(mat3(modelMatrix)*normal);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec3 tint;uniform float seed;varying vec3 vN,vV,vP,vW;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float soft(vec3 r){return smoothstep(.55,.72,r.y)*smoothstep(.75,.3,abs(r.x+.15))+.8*smoothstep(.72,.86,r.x)*smoothstep(.8,.2,abs(r.y))+.5*smoothstep(.8,.92,-r.x);}
    void main(){vec3 p=vP*2.1+seed;vec3 b=vec3(n(p),n(p+7.),n(p+13.))-.5;vec3 N=normalize(vN+b*.5),V=normalize(vV);
    float f=pow(1.-max(dot(normalize(vN),V),0.),2.2);vec3 R=reflect(-V,N);vec3 T=refract(-V,N,.76);
    float s=soft(R),inn=soft(normalize(T*vec3(-1.,-1.,1.)+b*.9));
    vec3 q=vP+T*.9;float cloud=smoothstep(.46,.78,n(q*2.6+seed)*.65+n(q*6.5)*.35);float crack=smoothstep(.045,.0,abs(n(q*1.7+4.)-.5))*.55;
    float edge=smoothstep(.5,.76,max(max(min(abs(vP.x),abs(vP.y)),min(abs(vP.y),abs(vP.z))),min(abs(vP.x),abs(vP.z))));
    vec3 c=mix(tint*.86,vec3(1.),clamp(f*.75+cloud*.45+inn*.65+edge*.3,0.,1.));c+=s*.7+crack*.25;
    float a=clamp(.2+f*.6+cloud*.28+inn*.45+s*.8+crack*.3+edge*.22,0.,.97);gl_FragColor=vec4(c,a);}`,
  }));
}

// Liquid that swirls around the bottle: three strands that merge and split, plus drops thrown off the tip.
export function splash(color, deep, seed = 0) {
  const G = new THREE.Group(), T = Math.PI * 2 * 1.13, time = { value: 0 }, show = { value: 0 }, V = THREE.Vector3;
  const path = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30, th = Math.PI * 1.08 - t * T, r = 1.5 + .42 * t + .2 * Math.sin(t * 5 + seed); path.push(new V(Math.cos(th) * r, -2.28 + Math.pow(t, 1.35) * 3.1 + Math.sin(t * 8 + seed) * .1, Math.sin(th) * r * .82)); }
  const mat = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uT: time, uS: show, A: { value: new THREE.Color(color).convertLinearToSRGB() }, B: { value: new THREE.Color(deep).convertLinearToSRGB() } },
    vertexShader: `uniform float uT;attribute vec2 flow;varying vec3 vN,vV;varying vec2 vF;varying vec3 vP;
    void main(){vF=flow;vec3 p=position;p+=normal*(sin(flow.x*34.-uT*3.)*.022+sin(flow.x*71.+flow.y*6.-uT*4.6)*.012)*smoothstep(0.,.08,flow.x);p.y+=sin(flow.x*6.-uT*1.1)*.05;vP=p;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uT,uS;uniform vec3 A,B;varying vec3 vN,vV,vP;varying vec2 vF;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float soft(vec3 r){return smoothstep(.62,.74,r.y)*smoothstep(.8,.35,abs(r.x+.1))+.75*smoothstep(.76,.88,r.x)*smoothstep(.75,.2,abs(r.y))+.6*smoothstep(.84,.93,-r.x)*smoothstep(.7,.2,abs(r.y));}
    void main(){if(vF.x>uS)discard;vec3 V=normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;
    float a=vF.y*6.2832;vec2 q=vec2(vF.x*16.-uT*.5,0.)+vec2(0.,1.)*sin(a)*1.6;float s1=n(q)-.5,s2=n(q*2.3+9.)-.5;N=normalize(N+vec3(s1*.28,s2*.5+s1*.3,0.));
    float f=pow(1.-max(dot(N,V),0.),2.);vec3 R=reflect(-V,N),D=refract(-V,N,.75);float thick=pow(max(dot(N,V),0.),.7);
    vec3 c=mix(A,B,thick*.62+s1*.35);c=mix(c,A*1.25+.06,smoothstep(.2,.95,D.y*-.5+.5+s2*.5)*.55);float back=soft(normalize(vec3(-D.x,-D.y,.35)+vec3(s1,s2,0.)*.5));c+=A*back*.75;
    c=mix(c,vec3(1.),clamp(soft(R)*.92,0.,1.));c=mix(c,A*1.15+.1,f*.45);gl_FragColor=vec4(min(c,1.),clamp(.8+f*.16+soft(R)*.3-thick*.06,0.,1.));}` });
  const strand = (off, fat, t0, t1, ph) => {
    const pts = path.map((p, i) => { const t = i / 30, k = off * (.35 + .65 * Math.abs(Math.sin(t * 4.2 + ph))); return new V(p.x * (1 + k * .14), p.y + k * .62 * Math.sin(t * 6 + ph), p.z * (1 + k * .14)); });
    const c = new THREE.CatmullRomCurve3(pts), N = 260, M = 18, fr = c.computeFrenetFrames(N), pos = [], fl = [], idx = [], P = new V();
    for (let i = 0; i <= N; i++) { const t = i / N; c.getPointAt(t, P); const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); let r = fat * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .9) * (1 + .32 * Math.sin(t * 15 + ph * 2) + .2 * Math.sin(t * 37 + ph) + .1 * Math.sin(t * 71)); r = Math.max(r, .0004) + (u > 0 && u < 1 ? .05 * fat / .2 * Math.exp(-Math.pow((u - .975) / .02, 2)) : 0); const nn = fr.normals[i], b = fr.binormals[i];
      for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, x = Math.cos(a) * r * .72, y = Math.sin(a) * r * (1.12 + .2 * Math.sin(t * 13 + ph)); pos.push(P.x + nn.x * x + b.x * y, P.y + nn.y * x + b.y * y, P.z + nn.z * x + b.z * y); fl.push(t, j / M); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; idx.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(fl, 2)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, mat)); return c;
  };
  const main = strand(0, .2, 0, 1, seed), a = strand(.55, .085, .1, .8, seed + 2), b = strand(-.5, .065, .34, .97, seed + 4);
  const dg = new THREE.SphereGeometry(1, 20, 16); dg.setAttribute('flow', new THREE.Float32BufferAttribute(new Float32Array(dg.attributes.position.count * 2).fill(0), 2)); const drops = [];
  for (let i = 0; i < 24; i++) { const tip = i < 9, t = tip ? 1 : .12 + rnd() * .84, c = tip ? main : i % 2 ? a : b, o = c.getPointAt(t), tn = c.getTangentAt(t), r = (tip ? .1 - i * .008 : .022 + Math.pow(rnd(), 3) * .07) * (.75 + rnd() * .5); if (tip) o.add(tn.clone().multiplyScalar(.12 + i * .17 + rnd() * .08)).add(new V((rnd() - .5) * .3, i * .03 + (rnd() - .5) * .34, 0)); else o.add(new V((rnd() - .5) * .5, (rnd() - .25) * .85, (rnd() - .5) * .3)); const d = new THREE.Mesh(dg, mat); d.position.copy(o); d.scale.set(r, r * (1.05 + rnd() * .5), r); d.rotation.z = Math.atan2(tn.y, tn.x) - 1.57; d.userData = { y: o.y, k: rnd() * 6, t }; drops.push(d); G.add(d); }
  G.userData = { reveal: v => { show.value = v; drops.forEach(d => d.visible = v >= Math.min(1, d.userData.t)); }, tick: t => { time.value = t; drops.forEach(d => d.position.y = d.userData.y + Math.sin(t * 1.3 + d.userData.k) * .06); } };
  return G;
}

export const make = (type, w) => {
  const [t, k] = type.split(':');
  return t === 'slice' ? slice(k) : t === 'half' ? slice(k, true) : t === 'whole' ? wholeCitrus(k) : t === 'fresa' ? strawberry() : t === 'hoja' ? leaf(k && '#' + k) : t === 'enebro' ? juniper() : t === 'peel' ? peel() : ice(w.ice, +k || 0);
};
