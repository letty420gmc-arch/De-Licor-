import * as THREE from 'three';
import { gsap } from 'gsap';
import { make, splash } from './ingredients.js';

const blurCache = {};
export function createHero(canvas, worlds, { lite, reduced }) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.6 : 1.75)); R.toneMapping = THREE.NoToneMapping;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 13;

  // Studio: big softboxes baked into an environment map
  const env = new THREE.Scene(), box = (w, h, x, y, z, i, c = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20), new THREE.MeshBasicMaterial({ color: '#8f8a86', side: THREE.BackSide })));
  box(7, 3, -3, 9, 5, 9); box(2, 10, -10, 1, 3, 7); box(1.6, 9, 10, 0, 2, 5, '#fff2dd'); box(10, 2, 0, -9, 2, .8); box(5, 5, 2, 3, -10, 3);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(env, .02).texture;
  const key = new THREE.DirectionalLight('#fff6e6', 1.9); key.position.set(-4, 6, 7); const rim = new THREE.DirectionalLight('#ffe8c8', 1.2); rim.position.set(6, 1, -3); S.add(key, rim);

  const stage = new THREE.Group(); S.add(stage);
  const loader = new THREE.TextureLoader(), light = new THREE.Vector2(-.4, .4), ptr = { x: 0, y: 0, sx: 0, sy: 0, on: 0 };
  let W = 1, H = 1, mobile = false, cur = -1, active = true, scroll = 0, drag = 0, vis = true;

  function bottle(w) {
    const u = { map: { value: null }, edge: { value: null }, L: { value: light }, rimc: { value: new THREE.Color(w.light) }, glass: { value: w.glass || 0 }, tint: { value: new THREE.Color(w.tint || '#fff').convertLinearToSRGB() }, op: { value: 1 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // The photo is relit: silhouette width per row gives a cylinder normal, so highlights travel with the pointer.
      fragmentShader: `uniform sampler2D map,edge;uniform vec2 L;uniform vec3 rimc,tint;uniform float glass,op;varying vec2 v;
      void main(){vec4 t=texture2D(map,v);if(t.a<.04)discard;vec2 e=texture2D(edge,vec2(.5,v.y)).rg;float x=clamp((v.x-e.x)/max(.01,e.y-e.x)*2.-1.,-1.,1.);
      vec3 c=t.rgb*tint;float hl=exp(-pow((x-L.x*.86)/.085,2.))*.42+exp(-pow((x-L.x*.86-.2)/.03,2.))*.2;hl*=.55+.45*smoothstep(-.7,.8,1.-abs(v.y-.5-L.y*.25)*2.);
      float ed=pow(abs(x),7.);c=mix(c,c*c*.8,ed*.45);c+=rimc*ed*.32*smoothstep(-.2,1.,x*sign(-L.x)*1.);
      c=1.-(1.-c)*(1.-vec3(hl)*.62);float lum=min(t.r,min(t.g,t.b));float a=t.a*(1.-glass*smoothstep(.72,.97,lum)*(1.-ed));
      gl_FragColor=vec4(c,a*op);}`,
    }));
    m.renderOrder = 1; m.userData.u = u;
    m.userData.ready = new Promise(res => loader.load(`./img/hero/${w.id}.webp`, t => {
      t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; const im = t.image, c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 128, 256);
      const d = g.getImageData(0, 0, 128, 256).data, e = new Uint8Array(256 * 4); for (let y = 0; y < 256; y++) { let a = 127, b = 0; for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3] > 100) { a = Math.min(a, x); b = Math.max(b, x); } const k = (255 - y) * 4; e[k] = a * 2; e[k + 1] = b * 2 + 1; e[k + 3] = 255; }
      const et = new THREE.DataTexture(e, 1, 256); et.magFilter = et.minFilter = THREE.LinearFilter; et.needsUpdate = true; u.map.value = t; u.edge.value = et; m.scale.set(im.width / im.height, 1, 1); res();
    }, undefined, res));
    return m;
  }

  // Foreground fruit is photographed once off screen, then drawn with a lens blur.
  const rtScene = new THREE.Scene(); rtScene.environment = S.environment; rtScene.add(key.clone());
  const rtCam = new THREE.PerspectiveCamera(20, 1, .1, 30); rtCam.position.z = 7.4;
  function blurred(type, w) {
    const id = type + w.ice; if (!blurCache[id]) {
      const rt = new THREE.WebGLRenderTarget(256, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4 }), o = make(type, w); o.rotation.set(.5, -.5, .3); rtScene.add(o); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(rtScene, rtCam); R.setRenderTarget(null); R.toneMapping = tm; rtScene.remove(o); blurCache[id] = rt.texture;
    }
    return new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: blurCache[id] } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D m;varying vec2 v;void main(){vec4 s=vec4(0.);float w=0.;for(int i=0;i<28;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/28.)*.055;s+=texture2D(m,v+vec2(cos(a),sin(a))*r,2.);w+=1.;}s/=w;gl_FragColor=vec4(pow(max(s.rgb/max(s.a,.001),0.),vec3(1./2.2)),s.a);}` }));
  }

  const built = new Map();
  function build(i) {
    if (built.has(i)) return built.get(i);
    const w = worlds[i], G = new THREE.Group(), b = bottle(w), liq = splash(w.liquid[0], w.liquid[1], i * 1.7), items = [];
    G.add(b, liq);
    w.items.forEach((it, k) => {
      const [type, x, y, z, s, blur] = it; const o = blur ? blurred(type, w) : make(type, w); if (blur) o.renderOrder = 5;
      const h = new THREE.Group(); h.add(o); G.add(h);
      if (!blur) o.rotation.set(Math.sin(k * 2.1) * .55 + .2, Math.cos(k * 1.7) * .75, k * 1.3);
      items.push({ h, o, x, y, z, s, blur, k: k * 1.37, vx: 0, vy: 0, ox: 0, oy: 0, spin: 0 });
    });
    const st = { p: 0, x: 0, rz: 0, sc: 1 }; const e = { G, b, liq, items, st, w }; G.visible = false; stage.add(G); built.set(i, e); return e;
  }

  function layout() {
    const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; mobile = W < 900; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  const view = () => { const h = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360); return [h * cam.aspect, h]; };

  function enter(e, dir) {
    e.G.visible = true; gsap.killTweensOf(e.st);
    if (reduced) { Object.assign(e.st, { p: 1, x: 0, rz: 0, sc: 1 }); return; }
    Object.assign(e.st, { p: 0, x: dir * 1.1, rz: -dir * .55, sc: .72 });
    gsap.to(e.st, { x: 0, rz: 0, sc: 1, duration: 1.25, ease: 'expo.out', delay: .08 }); gsap.to(e.st, { p: 1, duration: 1.7, ease: 'power3.out', delay: .12 });
  }
  function leave(e, dir) { gsap.killTweensOf(e.st); if (reduced) { e.G.visible = false; return; } gsap.to(e.st, { x: -dir * 1.15, rz: dir * .5, sc: .7, duration: .62, ease: 'power3.in', onComplete: () => e.G.visible = false }); gsap.to(e.st, { p: 0, duration: .55, ease: 'power2.in' }); }

  let last = performance.now(), T = 0;
  function frame(now) {
    if (!active || !vis) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!reduced) T += dt;
    const k = 1 - Math.pow(.002, dt); ptr.sx += (ptr.x - ptr.sx) * k; ptr.sy += (ptr.y - ptr.sy) * k;
    const auto = Math.sin(T * .7) * .55; light.set(ptr.on ? ptr.sx : auto, ptr.on ? ptr.sy : .3);
    const [vw, vh] = view(); cam.position.x = ptr.sx * .32; cam.position.y = ptr.sy * .2; cam.lookAt(0, 0, 0);
    const bh = mobile ? Math.min(vh * (W > 600 ? .585 : .475), vw * 1.5) : Math.min(vh * .735, vw * .42), by = mobile ? -vh * .045 : -vh * .005;
    for (const e of built.values()) {
      if (!e.G.visible) continue; const s = e.st, off = s.x * vw * .75 + drag * vw * .28, b = e.b, ar = b.scale.x / b.scale.y || .3;
      const bs = bh * (e.w.size || 1); b.scale.set(ar * bs, bs, 1); b.position.set(off, by + Math.sin(T * 1.1) * .05 - scroll * 1.2, 0); b.rotation.set(-ptr.sy * .06, ptr.sx * .34 + s.x * 1.1, s.rz + Math.sin(T * .8) * .012 + (e.w.tilt || 0) - drag * .22); b.scale.multiplyScalar(s.sc);
      const ls = bh / 4.75; e.liq.scale.setScalar(ls * (mobile ? .86 : 1)); e.liq.position.set(off * .9, by - scroll * .9, 0); e.liq.rotation.y = -.25 + ptr.sx * .25 + Math.sin(T * .3) * .1; e.liq.userData.reveal(s.p * 1.06); e.liq.userData.tick(T);
      for (const it of e.items) {
        const nz = it.blur ? (13 - it.z) / 13 : 1, lx = it.x * vw * .5 * nz * (mobile && !it.blur ? 1.75 : 1), ly = (mobile && !it.blur ? it.y * bh * .62 + by : it.y * vh * .5 * nz); const pop = gsap.utils.clamp(0, 1, s.p * 1.5 - (it.k % 1) * .45), q = 1 - Math.pow(1 - pop, 3);
        const px = ptr.sx * vw / 2, py = ptr.sy * vh / 2, dx = lx + it.ox - px, dy = ly + it.oy - py, d = Math.hypot(dx, dy); if (ptr.on && !it.blur && d < 1.5) { const f = (1.5 - d) * 16 * dt; it.vx += dx / (d + .01) * f; it.vy += dy / (d + .01) * f; it.spin += f * .5; }
        it.vx += -it.ox * 9 * dt; it.vy += -it.oy * 9 * dt; it.vx *= Math.pow(.04, dt); it.vy *= Math.pow(.04, dt); it.ox += it.vx * dt * 6; it.oy += it.vy * dt * 6; it.spin *= Math.pow(.2, dt);
        it.h.position.set(lx * (.25 + .75 * q) + it.ox + off * (1 + it.z * .12) - ptr.sx * it.z * .16, ly * (.25 + .75 * q) + it.oy + Math.sin(T * .75 + it.k * 2) * .09 - scroll * (1.5 + it.z * .9) - ptr.sy * it.z * .1, it.z);
        const ss = it.s * (mobile ? .52 : .8) * bh / (mobile ? 3.4 : 4.75) * q; it.h.scale.setScalar(Math.max(.0001, ss));
        it.h.visible = !(mobile && it.blur); if (it.blur) it.o.rotation.z = it.k + Math.sin(T * .3 + it.k) * .15; else { it.o.rotation.x += dt * (.1 + it.spin); it.o.rotation.y += dt * (.16 + it.spin * 1.4) * Math.cos(it.k); it.h.rotation.z = Math.sin(T * .5 + it.k) * .1; }
      }
    }
    R.render(S, cam);
  }
  layout(); R.setAnimationLoop(frame);
  new ResizeObserver(layout).observe(canvas.parentElement); new IntersectionObserver(x => vis = x.at(-1).isIntersecting).observe(canvas);
  return {
    async go(i, dir = 1) { if (i === cur) return; const prev = built.get(cur), e = build(i); cur = i; await e.b.userData.ready; if (cur !== i) return; if (prev) leave(prev, dir); enter(e, dir); const n = (i + 1) % worlds.length; setTimeout(() => build(n), 1900); },
    pointer(x, y, on) { ptr.x = x; ptr.y = y; ptr.on = on ? 1 : 0; if (!on) ptr.x = ptr.y = 0; },
    scroll(v) { scroll = v; }, drag(v) { drag = v; }, release() { gsap.to({ v: drag }, { v: 0, duration: .7, ease: 'elastic.out(1,.6)', onUpdate() { drag = this.targets()[0].v; } }); },
    set active(v) { active = v; },
  };
}
