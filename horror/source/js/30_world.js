// ============================================================================
// WORLD: road curve, sky, lights, day->night environment, forest chunks,
// undergrowth, fog wisps, hand-trees and roadside points of interest.
// ============================================================================
(function () {
  const W = G.world = { mode: 'road', chunks: new Map(), CH: 36 };
  const scene = G.scene;

  // ---------------- road ----------------
  const ramp = z => smooth((z - 25) / 60);
  W.roadX = z => (5.5 * Math.sin(z * 0.012) + 2.6 * Math.sin(z * 0.031 + 1.3) - 2.6 * Math.sin(1.3)) * ramp(z);
  W.roadDX = z => (W.roadX(z + 0.5) - W.roadX(z - 0.5));
  W.roadW = 3.8;

  // ---------------- lights ----------------
  const hemi = new THREE.HemisphereLight(0x8899aa, 0x332211, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffaa66, 2); sun.castShadow = G.set.q > 0;
  const ss = [512, 1024, 2048][G.set.q];
  sun.shadow.mapSize.set(ss, ss); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera; sc.left = -32; sc.right = 32; sc.top = 32; sc.bottom = -32; sc.near = 1; sc.far = 140;
  scene.add(sun); scene.add(sun.target);
  W.sun = sun; W.hemi = hemi;

  // ---------------- sky ----------------
  const skyU = {
    top: { value: new C3() }, hor: { value: new C3() }, sunDir: { value: new V3(0, 0.2, 1) }, sunCol: { value: new C3() },
    moonDir: { value: new V3(0.3, 0.5, 0.8).normalize() }, moonI: { value: 0 }, stars: { value: 0 }, haze: { value: 0 }, time: { value: 0 }
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top, hor, sunDir, sunCol, moonDir; uniform float moonI, stars, haze, time; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 c = mix(hor, top, pow(y, 0.55));
        float sd = max(dot(d, sunDir), 0.0);
        c += sunCol * (pow(sd, 10.0) * 0.25 + pow(sd, 600.0) * 2.0);
        float md = dot(d, moonDir);
        float disc = smoothstep(0.99935, 0.99955, md);
        vec3 mp = d * 300.0;
        float crat = n3(mp * 0.9) * 0.5 + n3(mp * 2.3) * 0.3;
        c += vec3(0.85, 0.9, 1.0) * moonI * (disc * (0.75 + 0.35 * crat) * 2.2 + pow(max(md, 0.0), 60.0) * (0.25 + haze*0.6) + pow(max(md,0.0), 6.0) * 0.06 * (1.0 + haze * 3.0));
        vec3 sp = floor(d * 420.0);
        float st = step(0.9965, h(sp)) * smoothstep(0.05, 0.4, y) * (0.6 + 0.4 * sin(time * 2.0 + h(sp + 1.0) * 40.0));
        c += vec3(0.8, 0.85, 1.0) * st * stars * 0.9;
        float cl = n3(vec3(d.xz / max(d.y + 0.15, 0.05) * 1.6, time * 0.01)) ;
        c = mix(c, hor * 1.1 + moonI * 0.02, smoothstep(0.45, 0.9, cl) * 0.5 * (1.0 - y * 0.5));
        c = mix(c, hor, haze * 0.75);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  W.sky = sky; W.skyU = skyU;

  // ---------------- environment presets ----------------
  const P = {
    after: { sunDir: [-0.5, 0.2, 0.85], sunCol: [1, 0.66, 0.4], sunI: 1.6, hemiS: [0.5, 0.55, 0.62], hemiG: [0.22, 0.17, 0.12], hemiI: 0.6, fog: [0.40, 0.37, 0.32], dens: 0.011, fogP: [1.6, 0.35, 0.35, 0], mie: [0.55, 0.32, 0.14], top: [0.24, 0.32, 0.45], hor: [0.6, 0.48, 0.36], moonI: 0, stars: 0, haze: 0.1, scat: 0.2, green: 0, exp: 1.0, wind: 0.5 , wisp: 0, desat: 0, mblur: 0 },
    dusk: { sunDir: [-0.62, 0.035, 0.78], sunCol: [1, 0.36, 0.16], sunI: 0.8, hemiS: [0.27, 0.28, 0.4], hemiG: [0.1, 0.08, 0.07], hemiI: 0.45, fog: [0.16, 0.14, 0.16], dens: 0.017, fogP: [1.8, 0.4, 0.45, 0], mie: [0.55, 0.2, 0.08], top: [0.09, 0.11, 0.2], hor: [0.4, 0.22, 0.18], moonI: 0.3, stars: 0.2, haze: 0.2, scat: 0.6, green: 0.2, exp: 1.05, wind: 0.6 , wisp: 0, desat: 0, mblur: 0 },
    night: { sunDir: [0.35, 0.55, 0.75], sunCol: [0.5, 0.62, 0.9], sunI: 0.42, hemiS: [0.16, 0.2, 0.3], hemiG: [0.03, 0.03, 0.035], hemiI: 0.4, fog: [0.045, 0.055, 0.068], dens: 0.024, fogP: [1.8, 0.45, 0.55, 0], mie: [0.1, 0.13, 0.18], top: [0.008, 0.012, 0.025], hor: [0.04, 0.05, 0.065], moonI: 1, stars: 1, haze: 0.15, scat: 1.0, green: 0.4, exp: 1.1, wind: 0.7 , wisp: 0, desat: 0, mblur: 0 },
    fog: { sunDir: [0.15, 0.55, 0.82], sunCol: [0.42, 0.58, 0.6], sunI: 0.32, hemiS: [0.2, 0.27, 0.27], hemiG: [0.04, 0.05, 0.045], hemiI: 0.5, fog: [0.05, 0.066, 0.061], dens: 0.045, fogP: [1.6, 0.45, 0.75, 0], mie: [0.1, 0.13, 0.12], top: [0.03, 0.04, 0.04], hor: [0.055, 0.07, 0.066], moonI: 0.5, stars: 0, haze: 1, scat: 1.2, green: 1, exp: 1.05, wind: 0.45 , wisp: 0, desat: 0, mblur: 0 },
    dawn: { sunDir: [0.3, 0.08, 0.95], sunCol: [1, 0.6, 0.42], sunI: 1.5, hemiS: [0.45, 0.48, 0.55], hemiG: [0.18, 0.15, 0.12], hemiI: 0.6, fog: [0.5, 0.48, 0.47], dens: 0.016, fogP: [2.0, 0.3, 0.4, 0], mie: [0.9, 0.6, 0.4], top: [0.33, 0.42, 0.56], hor: [0.85, 0.66, 0.55], moonI: 0.1, stars: 0, haze: 0.3, scat: 0.2, green: 0, exp: 1.0, wind: 0.3 , wisp: 0, desat: 0, mblur: 0 },
    // after Borubar climbs down: thick milky fog, almost no colour – the world between waking and dreaming
    milk: { sunDir: [0.1, 0.85, 0.3], sunCol: [0.8, 0.82, 0.85], sunI: 0.35, hemiS: [0.55, 0.57, 0.58], hemiG: [0.25, 0.25, 0.24], hemiI: 0.75, fog: [0.55, 0.57, 0.56], dens: 0.17, fogP: [0.3, 0.3, 0.3, 0], mie: [0.0, 0.0, 0.0], top: [0.55, 0.57, 0.56], hor: [0.55, 0.57, 0.56], moonI: 0, stars: 0, haze: 1, scat: 0.9, green: 0, exp: 1.0, wind: 0.3, wisp: 0.85, desat: 0.5, mblur: 0.1 },
    tavern: { sunDir: [-0.5, 0.2, 0.85], sunCol: [1, 0.66, 0.4], sunI: 0.0, hemiS: [0.4, 0.32, 0.25], hemiG: [0.15, 0.1, 0.07], hemiI: 0.35, fog: [0.12, 0.08, 0.05], dens: 0.03, fogP: [0, 1, 0.3, 0], mie: [0, 0, 0], top: [0, 0, 0], hor: [0, 0, 0], moonI: 0, stars: 0, haze: 0, scat: 0.5, green: 0, exp: 1.0, wind: 0 , wisp: 0, desat: 0, mblur: 0 },
  };
  W.P = P;
  const cur = JSON.parse(JSON.stringify(P.after));
  W.env = cur;
  let from = null, to = null, tT = 0, tD = 1;
  W.envTo = (name, sec = 0) => { to = typeof name === 'string' ? P[name] : name; from = JSON.parse(JSON.stringify(cur)); tT = 0; tD = sec; if (sec <= 0) { mixInto(cur, from, to, 1); } };
  W.envMix = (a, b, t) => { mixInto(cur, P[a], P[b], t); to = null; };
  W.envOverride = {};
  function mixInto(o, a, b, t) { for (const k in a) { if (Array.isArray(a[k])) o[k] = a[k].map((v, i) => lerp(v, b[k][i], t)); else o[k] = lerp(a[k], b[k], t); } }
  function applyEnv() {
    const e = Object.assign({}, cur, W.envOverride);
    const sd = new V3(...e.sunDir).normalize();
    sun.color.setRGB(...e.sunCol); sun.intensity = e.sunI;
    hemi.color.setRGB(...e.hemiS); hemi.groundColor.setRGB(...e.hemiG); hemi.intensity = e.hemiI;
    G.scene.fog.color.setRGB(...e.fog); G.scene.fog.density = e.dens;
    G.fogU.fogP.value.set(...e.fogP); G.fogU.fogSunDir.value.copy(sd); G.fogU.fogSunCol.value.setRGB(...e.mie);
    G.fogU.fogP2.value.x = e.scat; G.fogU.fogP2.value.z = e.green;
    skyU.top.value.setRGB(...e.top); skyU.hor.value.setRGB(...e.hor).lerp(G.scene.fog.color, 0.35);
    skyU.sunDir.value.copy(sd); skyU.sunCol.value.setRGB(...e.mie).multiplyScalar(e.moonI > 0.5 ? 0 : 1);
    skyU.moonDir.value.copy(e.moonI > 0.5 ? sd : new V3(0.35, 0.5, 0.78).normalize()); skyU.moonI.value = e.moonI; skyU.stars.value = e.stars; skyU.haze.value = e.haze;
    G.renderer.toneMappingExposure = e.exp;
    AU_wind = e.wind;
    W.sunDirV = sd;
  }
  let AU_wind = 0.5;
  W.windLevel = () => AU_wind;

  // shared wind uniform for tree sway
  G.windU = { value: 0.6 };

  // ---------------- materials ----------------
  const barkMat = G.mat({ map: G.tex.bark, normalMap: G.tex.barkN, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.95 });
  barkMat.onBeforeCompile = (sh) => {
    G.fogInject(sh); sh.uniforms.uWind = G.windU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; uniform float fogTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float hh = max(position.y - 2.0, 0.0);
        #ifdef USE_INSTANCING
          vec2 io = instanceMatrix[3].xz;
        #else
          vec2 io = vec2(0.0);
        #endif
        float sw = hh * hh * 0.0018 * uWind;
        transformed.x += sin(fogTime * 0.8 + io.x * 0.21 + position.y * 0.15) * sw;
        transformed.z += cos(fogTime * 0.63 + io.y * 0.17 + position.x * 0.2) * sw;`);
  };
  barkMat.customProgramCacheKey = () => 'bark';
  W.barkMat = barkMat;
  const needleMat = G.mat({ color: 0x141b12, roughness: 1, side: THREE.DoubleSide, vertexColors: true });
  needleMat.onBeforeCompile = barkMat.onBeforeCompile; needleMat.customProgramCacheKey = () => 'needle';
  const groundMat = G.mat({ map: G.tex.ground, normalMap: G.tex.groundN, roughness: 0.97 });
  const roadMat = G.mat({ map: G.tex.road, normalMap: G.tex.roadN, roughnessMap: G.tex.roadR, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fernMat = G.mat({ map: G.tex.fern, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  const grassMat = G.mat({ map: G.tex.grass, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1 });
  const rockMat = G.mat({ color: 0x4a4a44, roughness: 0.95, map: G.tex.plaster, vertexColors: false });
  const logMat = G.mat({ map: G.tex.bark, normalMap: G.tex.barkN, roughness: 0.95, vertexColors: true });
  W.mats = { barkMat, groundMat, roadMat, rockMat, logMat };

  // ---------------- tree prototypes ----------------
  function growTree(seed, o) {
    const r = mulberry(seed), b = new GB();
    const rn = (a, c) => a + (c - a) * r();
    const colAt = (y, depth) => t => { const k = 0.75 + 0.25 * r(); const base = clamp(y / 3, 0, 1); return [k * (0.6 + 0.4 * base), k * (0.62 + 0.38 * base), k * (0.55 + 0.45 * base)]; };
    function branch(p0, dir, len, r0, depth) {
      const segs = depth === 0 ? 9 : depth < 2 ? 6 : depth < 4 ? 4 : 3;
      const sides = [9, 7, 5, 4, 3, 3][Math.min(depth, 5)];
      const pts = [p0.clone()], rad = [r0];
      let p = p0.clone(); const d = dir.clone();
      for (let i = 1; i <= segs; i++) {
        d.x += (r() - 0.5) * o.gnarl; d.z += (r() - 0.5) * o.gnarl; d.y += (r() - 0.5) * o.gnarl * 0.5;
        if (depth > 0) d.y += o.up * 0.15 - o.droop * (depth / o.depth) * 0.25;
        if (depth === 0 && o.lean) { d.x += o.lean.x * 0.03; d.z += o.lean.z * 0.03; }
        d.normalize(); p = p.clone().addScaledVector(d, len / segs);
        pts.push(p); rad.push(r0 * lerp(1, o.taper, Math.pow(i / segs, 0.8)));
      }
      if (depth === 0) for (let i = 0; i < 2; i++) rad[i] *= 1 + (1 - i * 0.5) * 0.35;
      b.tube(pts, rad, sides, colAt(p0.y, depth), 0.6);
      if (depth >= o.depth) {
        if (o.hands && r() < o.hands) { // finger-like twig fans at tips
          const tip = pts[pts.length - 1], td = new V3().subVectors(tip, pts[pts.length - 2]).normalize();
          const side = new V3().crossVectors(td, new V3(0, 1, 0)).normalize();
          for (let f = 0; f < 5; f++) {
            const fa = (f - 2) * 0.28 + rn(-0.08, 0.08); const fd = td.clone().applyAxisAngle(new V3(0, 1, 0).cross(td).normalize().lengthSq() > 0 ? new V3().crossVectors(td, side).normalize() : new V3(0, 1, 0), fa);
            const fp = [tip.clone()], fr = [rad[rad.length - 1] * 0.9]; let q = tip.clone(); const fdd = fd.clone();
            const fl = len * rn(0.35, 0.55) * (f === 0 || f === 4 ? 0.7 : 1);
            for (let k = 1; k <= 4; k++) { fdd.addScaledVector(new V3(0, -1, 0), 0.18).normalize(); q = q.clone().addScaledVector(fdd, fl / 4); fp.push(q); fr.push(fr[0] * (1 - k / 4.6)); }
            b.tube(fp, fr, 3, () => [0.55, 0.52, 0.48], 0.6);
          }
        }
        return;
      }
      const nc = depth === 0 ? o.trunkKids : o.kids;
      for (let c = 0; c < nc; c++) {
        const t = rn(depth === 0 ? 0.45 : 0.3, 0.95);
        const fi = t * (pts.length - 1), i0 = Math.floor(fi), i1 = Math.min(pts.length - 1, i0 + 1), u = fi - i0;
        const cp = pts[i0].clone().lerp(pts[i1], u), cr = lerp(rad[i0], rad[i1], u);
        const pd = new V3().subVectors(pts[i1], pts[i0]).normalize();
        let perp = new V3().crossVectors(pd, new V3(r() - 0.5, r() - 0.5, r() - 0.5)).normalize();
        const ang = rn(o.angMin, o.angMax) * DEG;
        const nd = pd.clone().multiplyScalar(Math.cos(ang)).addScaledVector(perp, Math.sin(ang)).normalize();
        branch(cp, nd, len * rn(0.55, 0.75) * (depth === 0 ? o.limb : 1), cr * rn(0.55, 0.72), depth + 1);
      }
    }
    branch(new V3(0, -0.3, 0), new V3(0, 1, 0), o.h, o.r, 0);
    for (let k = 0; k < o.roots; k++) { // root flare
      const a = k / o.roots * TAU + rn(-0.3, 0.3); const d = new V3(Math.cos(a), -0.22, Math.sin(a));
      const pts = [new V3(0, 0.5, 0), new V3(d.x * 0.35, 0.2, d.z * 0.35), new V3(d.x * 0.9, -0.02, d.z * 0.9), new V3(d.x * 1.6, -0.25, d.z * 1.6)];
      b.tube(pts, [o.r * 0.5, o.r * 0.45, o.r * 0.3, o.r * 0.1], 5, () => [0.5, 0.48, 0.42], 0.6);
    }
    return b.build();
  }
  function spruce(seed, h) {
    const r = mulberry(seed), b = new GB();
    b.tube([new V3(0, -0.3, 0), new V3(0.05, h * 0.5, 0), new V3(0, h, 0)], [0.24, 0.15, 0.03], 7, () => [0.45, 0.4, 0.36]);
    // whorls of drooping, ragged branch fans
    const layers = 15;
    for (let i = 0; i < layers; i++) {
      const t = i / layers, y = h * (0.16 + t * 0.84);
      const len = (1 - t) * h * 0.3 + 0.35, nb = 7 + ((r() * 3) | 0);
      for (let k = 0; k < nb; k++) {
        const a = (k + r() * 0.6) / nb * TAU + i * 0.7;
        const dir = new V3(Math.cos(a), 0, Math.sin(a));
        const pts = [], rad = [];
        for (let q = 0; q <= 3; q++) { const u = q / 3; pts.push(new V3(dir.x * len * u, y - u * u * len * (0.35 + r() * 0.2) + u * 0.12, dir.z * len * u)); rad.push(0.03 * (1 - u) + 0.008); }
        b.tube(pts, rad, 3, () => [0.4, 0.35, 0.3]);
        // needle card: a bent, jagged quad hanging from the branch
        const w = len * 0.45, segs = 4, base = b.vc;
        const side = new V3(-dir.z, 0, dir.x);
        const k0 = 0.55 + r() * 0.3;
        for (let q = 0; q <= segs; q++) {
          const u = q / segs, p = new V3(dir.x * len * u, y - u * u * len * 0.45 + 0.1, dir.z * len * u);
          const ww = w * (1 - u * 0.7) * (0.8 + 0.4 * r());
          for (const s of [-1, 1]) { const v = p.clone().addScaledVector(side, s * ww).add(new V3(0, -0.12 - r() * 0.15 * (1 - u), 0)); b.p.push(v.x, v.y, v.z); b.n.push(0, 1, 0); b.uv.push(0, 0); b.c.push(k0 * 0.85, k0, k0 * 0.8); }
        }
        for (let q = 0; q < segs; q++) { const a0 = base + q * 2; b.i.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3); }
        b.vc += (segs + 1) * 2;
      }
    }
    return b.build();
  }
  W.protos = [];
  W.protoKinds = [];
  const deciduous = (seed, h, r0, extra = {}) => growTree(seed, Object.assign({ h, r: r0, depth: 4, gnarl: 0.55, up: 0.3, droop: 0.5, taper: 0.28, trunkKids: 4, kids: 3, angMin: 25, angMax: 58, limb: 1.25, roots: 5, hands: 0 }, extra));
  function buildProtos() {
    const q = G.set.q;
    W.protos = [
      deciduous(11, 7.5, 0.42, { depth: q === 0 ? 3 : 4 }),
      deciduous(23, 8.5, 0.5, { gnarl: 0.8, depth: q === 0 ? 3 : 4, hands: 0.25 }),
      deciduous(37, 6.5, 0.38, { droop: 0.9, depth: q === 0 ? 3 : 4, limb: 1.4 }),
      deciduous(41, 9.5, 0.55, { gnarl: 0.4, depth: 4, trunkKids: 5 }),
      deciduous(53, 5, 0.25, { depth: 3, kids: 3 }),
      spruce(61, 13), spruce(67, 9.5),
      deciduous(71, 5.5, 0.32, { depth: 2, trunkKids: 3, kids: 2, gnarl: 0.9, roots: 4 }),
    ];
    W.protoKinds = ['d', 'd', 'd', 'd', 'd', 's', 's', 'x'];
    W.protoPts = W.protos.map(g => { const p = g.attributes.position, out = []; const step = Math.max(1, Math.floor(p.count / 8000)); for (let i = 0; i < p.count; i += step) { const y = p.getY(i); if (y > 0.05 && y < 7.5) out.push(p.getX(i), y, p.getZ(i)); } return new Float32Array(out); });
  }

  // ---------------- undergrowth geometry ----------------
  const crossQuad = (w, h) => { const b = new GB(); const pl = new THREE.PlaneGeometry(w, h); pl.translate(0, h / 2, 0); for (let i = 0; i < 3; i++) b.add(pl, G.M(0, 0, 0, 0, i * Math.PI / 3, 0)); return b.build({ colors: false }); };
  const fernGeo = crossQuad(1.4, 1.0), grassGeo = crossQuad(0.8, 0.6);
  const rockGeos = [G.rockGeo(1.3), G.rockGeo(7.7)];
  const logGeo = (() => { const b = new GB(); const pts = []; for (let i = 0; i <= 6; i++) pts.push(new V3((i - 3) * 0.7, 0.25 + Math.sin(i) * 0.05, Math.sin(i * 1.3) * 0.15)); b.tube(pts, pts.map((_, i) => 0.28 - i * 0.015), 7, () => [0.6, 0.55, 0.45], 0.6, true); return b.build(); })();
  const stumpGeo = (() => { const b = new GB(); b.tube([new V3(0, -0.2, 0), new V3(0, 0.3, 0), new V3(0.03, 0.55, 0)], [0.45, 0.35, 0.33], 8, () => [0.6, 0.55, 0.5], 0.6, true); return b.build(); })();
  const bushGeo = (() => { const b = new GB(), r = mulberry(91); for (let i = 0; i < 14; i++) { const a = r() * TAU; const pts = [new V3(0, 0, 0)]; let p = new V3(0, 0, 0), d = new V3(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize(); for (let k = 0; k < 4; k++) { d.x += (r() - 0.5) * 0.6; d.z += (r() - 0.5) * 0.6; d.normalize(); p = p.clone().addScaledVector(d, 0.35); pts.push(p); } b.tube(pts, pts.map((_, k) => 0.03 * (1 - k / 5) + 0.004), 3, () => [0.45, 0.4, 0.35]); } return b.build(); })();

  // ---------------- chunks ----------------
  W.clear = null; // {cx, cz, dir, len, path:[V3]}: area kept free of trees in clearing mode
  W.colliders = []; // filled per chunk: {x,z,r}
  function blocked(x, z, rad) {
    if (W.mode === 'road' || W.mode === 'roadFrom') {
      const rx = W.roadX(z);
      if (W.mode === 'road' || z > W.roadFrom - 4) if (Math.abs(x - rx) < W.roadW / 2 + 1.0 + rad) return true;
    }
    if (W.clear) {
      const c = W.clear; const dx = x - c.cx, dz = z - c.cz;
      if (Math.abs(dx) < 3.6 + rad && dz > -10 && dz < c.len) return true;
      if (dx * dx + dz * dz < (9 + rad) * (9 + rad)) return true;
      for (const p of c.path) if ((x - p.x) ** 2 + (z - p.z) ** 2 < (2.6 + rad) ** 2) return true;
    }
    if (z < 14 && z > -60 && Math.abs(x) < 26) return true; // depot clearing
    if (W.noTreesFrom !== undefined && z > W.noTreesFrom) return true;
    return false;
  }
  W.blocked = blocked;
  const CORR_HALF = 1.95, CORR_TOP = 4.5;
  W.inCorridor = function (x, y, z) {
    if (y > CORR_TOP || y < 0.05) return false;
    if (W.mode === 'road' || (W.mode === 'roadFrom' && z > W.roadFrom - 8)) { if (Math.abs(x - W.roadX(z)) < CORR_HALF) return true; }
    if (W.clear) { const c = W.clear; if (z > c.cz - 12 && z < c.cz + c.len && Math.abs(x - c.cx) < CORR_HALF) return true; }
    return false;
  };
  // does any branch of prototype k under matrix m reach into the corridor?
  W.intrudes = function (k, m) {
    const pts = W.protoPts[k], e = m.elements;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (W.inCorridor(wx, wy, wz)) return true;
    }
    return false;
  };
  function makeChunk(ci) {
    const CH = W.CH, z0 = ci * CH, r = mulberry(ci * 7919 + (W.mode === 'road' ? 0 : 104729) + (W.seedSalt || 0));
    const g = new THREE.Group(); g.position.set(0, 0, 0); scene.add(g);
    const rc = W.roadX(z0 + CH / 2);
    const sphere = new THREE.Sphere(new V3(rc, 6, z0 + CH / 2), 62);
    const per = W.protos.map(() => []);
    const cols = [];
    const cell = [6.2, 5.2, 4.6][G.set.q];
    for (let z = z0; z < z0 + CH; z += cell) for (let x = rc - 46; x < rc + 46; x += cell) {
      const px = x + (r() - 0.5) * cell * 0.9, pz = z + (r() - 0.5) * cell * 0.9;
      const lat = Math.abs(px - W.roadX(pz));
      if (r() > (lat < 9 ? 0.85 : 0.65)) continue;
      if (blocked(px, pz, 0.5)) continue;
      let k;
      const u = r();
      if (lat < 10) k = u < 0.75 ? (r() * 4) | 0 : (u < 0.9 ? 7 : 4);
      else if (lat < 22) k = u < 0.45 ? (r() * 5) | 0 : u < 0.85 ? 5 + ((r() * 2) | 0) : 7;
      else k = u < 0.6 ? 5 + ((r() * 2) | 0) : (r() * 5) | 0;
      let sc = 0.8 + r() * 0.55;
      const leanT = W.mode === 'road' && lat < 9 && W.protoKinds[k] === 'd';
      let lean = leanT ? Math.sign(W.roadX(pz) - px) * (0.08 + r() * 0.12) : (r() - 0.5) * 0.08;
      const sy = 0.9 + r() * 0.25;
      const build = (rotY) => {
        const m = new THREE.Matrix4();
        if (leanT) { // lean toward the road: rotate around z in world, about the trunk base
          const rot = new THREE.Matrix4().makeRotationZ(-lean * 0.9), t1 = new THREE.Matrix4().makeTranslation(px, 0, pz), t2 = new THREE.Matrix4().makeTranslation(-px, 0, -pz);
          m.compose(new V3(px, 0, pz), new Q().setFromEuler(new THREE.Euler(0, rotY, 0)), new V3(sc, sc, sc)); m.premultiply(t2).premultiply(rot).premultiply(t1);
        } else m.compose(new V3(px, 0, pz), new Q().setFromEuler(new THREE.Euler(0, rotY, lean, 'YXZ')), new V3(sc, sc * sy, sc));
        return m;
      };
      // keep branches out of the travel corridor: try other turns, then less lean, then smaller, else drop the tree
      let m = build(r() * TAU);
      if ((lat < 16 || (W.clear && Math.abs(px - W.clear.cx) < 16)) && W.intrudes(k, m)) {
        let ok = false;
        for (let at = 0; at < 10 && !ok; at++) {
          if (at === 4) lean *= 0.3;
          if (at === 7) sc *= 0.85;
          m = build(r() * TAU); ok = !W.intrudes(k, m);
        }
        if (!ok) continue;
      }
      per[k].push(m);
      cols.push({ x: px, z: pz, r: (W.protoKinds[k] === 's' ? 0.3 : 0.45) * sc });
    }
    const meshes = [];
    per.forEach((ms, k) => {
      if (!ms.length) return;
      const im = new THREE.InstancedMesh(G.shareGeo(W.protos[k], sphere), W.protoKinds[k] === 's' ? needleMat : barkMat, ms.length);
      ms.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = true; im.receiveShadow = true;
      g.add(im); meshes.push(im);
    });
    // undergrowth
    const und = (geo, mat, n, scl, test, shadow) => {
      const ms = [];
      for (let i = 0; i < n * 3 && ms.length < n; i++) {
        const pz = z0 + r() * CH, px = rc + (r() - 0.5) * 80; if (!test(px, pz)) continue;
        const s = scl[0] + r() * (scl[1] - scl[0]);
        ms.push(new THREE.Matrix4().compose(new V3(px, 0, pz), new Q().setFromEuler(new THREE.Euler(0, r() * TAU, 0)), new V3(s, s * (0.7 + r() * 0.5), s)));
      }
      if (!ms.length) return;
      const im = new THREE.InstancedMesh(G.shareGeo(geo, sphere), mat, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = !!shadow; im.receiveShadow = true; g.add(im); meshes.push(im);
    };
    const offRoad = (px, pz) => { const l = Math.abs(px - W.roadX(pz)); return (W.mode !== 'road' || l > W.roadW / 2 + 0.2) && !(z0 < 14 && z0 > -60 && Math.abs(px) < 5 && W.mode === 'road'); };
    const qn = [0.5, 0.8, 1][G.set.q];
    und(fernGeo, fernMat, 160 * qn, [0.6, 1.3], (x, z) => offRoad(x, z) && !(W.clear && blocked(x, z, -2.2)), false);
    und(grassGeo, grassMat, 260 * qn, [0.6, 1.4], (x, z) => offRoad(x, z), false);
    und(rockGeos[ci & 1], rockMat, 18, [0.15, 0.7], (x, z) => offRoad(x, z) && !blocked(x, z, 0.6), true);
    und(logGeo, logMat, 3, [0.8, 1.2], (x, z) => !blocked(x, z, 2.2), true);
    und(stumpGeo, logMat, 6, [0.7, 1.2], (x, z) => !blocked(x, z, 0.6), true);
    und(bushGeo, barkMat, 40 * qn, [0.7, 1.6], (x, z) => offRoad(x, z) && !blocked(x, z, -0.5), false);
    // road ribbon
    if (W.mode === 'road' || W.mode === 'roadFrom') {
      const zs = Math.max(z0, W.mode === 'roadFrom' ? W.roadFrom - 4 : -1e9);
      if (zs < z0 + CH) {
        const b = new GB(), N = Math.ceil((z0 + CH - zs) / 1.0);
        const pos = [], uv = [], nor = [], idx = [];
        for (let i = 0; i <= N; i++) {
          const z = zs + (z0 + CH - zs) * i / N, x = W.roadX(z), dx = W.roadDX(z); const nx = 1 / Math.hypot(1, dx), nz = -dx / Math.hypot(1, dx);
          for (let s = 0; s <= 4; s++) { const u = s / 4, o = (u - 0.5) * (W.roadW + 1.4); pos.push(x + nx * o, 0.015 + Math.sin(u * Math.PI) * 0.01, z + nz * o); uv.push(u, z / 5); nor.push(0, 1, 0); }
        }
        for (let i = 0; i < N; i++) for (let s = 0; s < 4; s++) { const a = i * 5 + s, c = a + 5; idx.push(a, a + 1, c, c, a + 1, c + 1); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
        const rm = new THREE.Mesh(geo, roadMat); rm.receiveShadow = true; rm.renderOrder = 1; g.add(rm); meshes.push(rm);
      }
    }
    return { g, meshes, cols, ci };
  }
  function dropChunk(c) { scene.remove(c.g); c.meshes.forEach(m => { if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); }); }
  W.focus = new V3();
  W.updateChunks = function (force) {
    const ci = Math.floor(W.focus.z / W.CH);
    const want = new Set(); for (let c = ci - 2; c <= ci + 4; c++) want.add(c);
    for (const [k, c] of W.chunks) if (!want.has(k) || force) { dropChunk(c); W.chunks.delete(k); }
    for (const k of want) if (!W.chunks.has(k)) W.chunks.set(k, makeChunk(k));
    W.colliders = []; for (const c of W.chunks.values()) W.colliders.push(...c.cols);
  };
  W.rebuild = () => W.updateChunks(true);

  // ---------------- ground ----------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 320, 1, 1), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  G.tex.ground.repeat.set(320 / 7, 320 / 7); G.tex.groundN.repeat.copy(G.tex.ground.repeat);
  W.ground = ground;

  // ---------------- fog wisps (instanced billboards) ----------------
  const NW = [40, 70, 110][G.set.q];
  const wg = new THREE.InstancedBufferGeometry();
  const base = new THREE.PlaneGeometry(1, 1, 1, 1); base.translate(0, 0.5, 0);
  wg.index = base.index; wg.setAttribute('position', base.attributes.position); wg.setAttribute('uv', base.attributes.uv);
  const offs = new Float32Array(NW * 4), sz = new Float32Array(NW * 2);
  wg.setAttribute('offs', new THREE.InstancedBufferAttribute(offs, 4)); wg.setAttribute('sz', new THREE.InstancedBufferAttribute(sz, 2));
  wg.instanceCount = NW;
  const wispU = { uCol: { value: new C3() }, uOp: { value: 0 }, uT: G.fogU.fogTime, uL0p: G.fogU.fogL0p, uL0c: G.fogU.fogL0c, uL1p: G.fogU.fogL1p, uL1c: G.fogU.fogL1c, uGreen: { value: 0 }, uSun: G.fogU.fogSunCol, uSunDir: G.fogU.fogSunDir };
  const wispMat = new THREE.ShaderMaterial({
    uniforms: wispU, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 offs; attribute vec2 sz; varying vec2 vUv; varying vec3 vW; varying float vSeed; varying float vFade;
      void main(){
        vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
        vec3 wp = offs.xyz + right * position.x * sz.x + vec3(0.0, 1.0, 0.0) * position.y * sz.y;
        vW = wp; vUv = uv; vSeed = offs.w;
        float d = distance(cameraPosition, offs.xyz);
        vFade = smoothstep(1.5, 6.0, d) * (1.0 - smoothstep(38.0, 52.0, d));
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: `uniform vec3 uCol; uniform float uOp, uT, uGreen; uniform vec3 uL0p, uL0c, uL1p, uL1c, uSun, uSunDir; varying vec2 vUv; varying vec3 vW; varying float vSeed; varying float vFade;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
      void main(){
        vec2 p = vUv * vec2(3.0, 1.2) + vec2(vSeed * 13.0 + uT * 0.05, vSeed * 7.0);
        float w = fbm(p + vec2(fbm(p * 1.7 + uT * 0.08), 0.0) * 1.4);
        float edge = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.45, vUv.y) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
        float a = smoothstep(0.38, 0.85, w) * edge * vFade * uOp;
        vec3 c = uCol;
        float d0 = distance(vW, uL0p), d1 = distance(vW, uL1p);
        c += uL0c * 1.6 / (1.0 + d0 * d0 * 0.35) + uL1c * 1.6 / (1.0 + d1 * d1 * 0.35);
        float sw = smoothstep(0.55, 0.9, fbm(p * 2.3 - uT * 0.1));
        c += vec3(-0.01, 0.035, 0.012) * uGreen * sw;
        c += uSun * 0.25 * pow(max(dot(normalize(vW - cameraPosition), uSunDir), 0.0), 6.0);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  });
  const wisps = new THREE.Mesh(wg, wispMat); wisps.frustumCulled = false; wisps.renderOrder = 5; scene.add(wisps);
  W.wispU = wispU;
  function placeWisp(i, around, far) {
    const a = Math.random() * TAU, d = far ? 25 + Math.random() * 20 : 3 + Math.random() * 42;
    offs[i * 4] = around.x + Math.cos(a) * d; offs[i * 4 + 1] = -0.4 - Math.random() * 0.5; offs[i * 4 + 2] = around.z + Math.sin(a) * d; offs[i * 4 + 3] = Math.random();
    sz[i * 2] = 6 + Math.random() * 10; sz[i * 2 + 1] = 1.8 + Math.random() * 2.4;
  }
  for (let i = 0; i < NW; i++) placeWisp(i, new V3(0, 0, 0), false);
  W.resetWisps = (c) => { for (let i = 0; i < NW; i++) placeWisp(i, c, false); wg.attributes.offs.needsUpdate = true; wg.attributes.sz.needsUpdate = true; };

  // ---------------- hand trees: big gnarled trees whose limbs end in claws and reach for the road ----------------
  W.handTrees = [];
  function makeHandTree(seed) {
    const r = mulberry(seed);
    const g = new THREE.Group();
    const trunk = growTree(seed, { h: 6.5, r: 0.55, depth: 1, gnarl: 0.5, up: 0.3, droop: 0.3, taper: 0.45, trunkKids: 2, kids: 2, angMin: 20, angMax: 40, limb: 0.8, roots: 6, hands: 0 });
    const tm = new THREE.Mesh(trunk, barkMat); tm.castShadow = true; g.add(tm);
    const limbs = [];
    for (let i = 0; i < 3; i++) {
      const piv = new THREE.Group(); piv.position.set(0, 3.2 + i * 1.3, 0); g.add(piv);
      const b = new GB(); const L = 2.4 + r() * 0.8; const pts = [], rad = [];
      for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(new V3(Math.sin(t * 3 + i) * 0.25, Math.sin(t * Math.PI) * 0.9 - t * 0.4, t * L)); rad.push(0.2 * (1 - t * 0.75)); }
      b.tube(pts, rad, 6, () => [0.6, 0.57, 0.52], 0.6);
      const tip = pts[6], palm = tip.clone();
      for (let f = 0; f < 5; f++) { // fingers
        const fa = (f - 2) * 0.32; const fp = [palm.clone()], fr = [0.07]; let q = palm.clone(); let d = new V3(Math.sin(fa), -0.15, Math.cos(fa)).normalize();
        const fl = (f === 0 ? 0.6 : 1) * (0.9 + r() * 0.4);
        for (let k = 1; k <= 5; k++) { d.y -= 0.16; d.normalize(); q = q.clone().addScaledVector(d, fl / 5); fp.push(q); fr.push(0.07 * (1 - k / 5.5)); }
        b.tube(fp, fr, 4, () => [0.52, 0.5, 0.46], 0.6);
      }
      const lm = new THREE.Mesh(b.build(), barkMat); lm.castShadow = true; piv.add(lm);
      piv.rotation.y = (i - 1) * 0.6; piv.userData.base = piv.rotation.clone(); piv.userData.ph = r() * 10;
      limbs.push(piv);
    }
    g.userData.limbs = limbs; g.visible = false; scene.add(g);
    return g;
  }
  W.initHandTrees = function () { for (let i = 0; i < 10; i++) W.handTrees.push(makeHandTree(500 + i * 13)); };
  // place hand trees along the road ahead of z0
  W.placeHandTrees = function (z0, spacing = 22) {
    W.handTrees.forEach((t, i) => { const z = z0 + i * spacing + Math.random() * 6; const side = i % 2 ? 1 : -1; const x = W.roadX(z) + side * (W.roadW / 2 + 5.4 + Math.random() * 1.0); t.position.set(x, 0, z); t.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; t.userData.side = side; t.visible = true; t.userData.reach = 0; });
  };
  W.hideHandTrees = () => W.handTrees.forEach(t => t.visible = false);
  W.updateHandTrees = function (dt, target, reachMul = 1) {
    for (const t of W.handTrees) {
      if (!t.visible) continue;
      const d = t.position.distanceTo(target);
      t.userData.reach = damp(t.userData.reach, (d < 16 ? 1 : 0) * reachMul, 1.5, dt);
      for (const l of t.userData.limbs) {
        const b = l.userData.base, ph = l.userData.ph; const R = t.userData.reach;
        l.rotation.x = b.x + Math.sin(G.time * 0.7 + ph) * 0.05 + R * (0.35 + Math.sin(G.time * 3 + ph) * 0.05);
        l.rotation.y = b.y * (1 - R * 0.6);
        l.rotation.z = Math.sin(G.time * 0.5 + ph) * 0.04;
      }
    }
  };

  // ---------------- update ----------------
  W.update = function (dt) {
    if (to) { tT += dt; mixInto(cur, from, to, smooth(tT / Math.max(tD, 1e-3))); if (tT >= tD) to = null; }
    applyEnv();
    const cam = G.camera; cam.getWorldPosition(_v3);
    sky.position.copy(_v3); skyU.time.value = G.time;
    // sun/moon light follows the camera, snapped to shadow texels to avoid shimmering
    const tx = 64 / ss; const fx = Math.round(_v3.x / tx) * tx, fz = Math.round(_v3.z / tx) * tx;
    sun.target.position.set(fx, 0, fz); sun.position.set(fx, 0, fz).addScaledVector(W.sunDirV, 70);
    // ground follows in texture-size steps
    ground.position.set(Math.round(_v3.x / 7) * 7, 0, Math.round(_v3.z / 7) * 7);
    G.windU.value = 0.4 + AU_wind * 0.8 + (G.audio.target.gust || 0);
    // recycle wisps that drifted too far
    let ch = false;
    for (let i = 0; i < NW; i++) { const dx = offs[i * 4] - _v3.x, dz = offs[i * 4 + 2] - _v3.z; offs[i * 4] += dt * 0.25; if (dx * dx + dz * dz > 52 * 52) { placeWisp(i, _v3, true); ch = true; } }
    wg.attributes.offs.needsUpdate = true; if (ch) wg.attributes.sz.needsUpdate = true;
    wispU.uCol.value.copy(G.scene.fog.color).multiplyScalar(1.25); wispU.uGreen.value = cur.green; wispU.uOp.value = cur.wisp || 0;
  };
  G.onUpdate(dt => W.update(dt), 50);

  // ---------------- points of interest along the road ----------------
  W.pois = [];
  W.addPoi = (o) => { W.pois.push(o); return o; };
  W.init = function () { buildProtos(); W.initHandTrees(); };
})();
