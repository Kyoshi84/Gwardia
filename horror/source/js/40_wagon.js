// ============================================================================
// WAGON: modular cargo wagon (rear section + N bed modules + front/seat section).
// The module count can grow while the player walks along it ("the endless wagon").
// Local space: +z forward, x right, y up, rear end at z = 0.
// ============================================================================
(function () {
  const WG = G.wagon = {};
  const MOD = 1.5, REAR = 0.6, FLOOR = 0.95;
  WG.MOD = MOD;
  const woodMat = G.mat({ map: G.tex.wood, normalMap: G.tex.woodN, roughness: 0.85, vertexColors: true });
  const darkWood = G.mat({ map: G.tex.wood, normalMap: G.tex.woodN, roughness: 0.8, color: 0x6e5c48, vertexColors: true });
  const ironMat = G.mat({ map: G.tex.iron, roughness: 0.55, metalness: 0.6, color: 0x8a8580 });
  const clothMat = G.mat({ map: G.tex.cloth, roughness: 1, side: THREE.DoubleSide });
  const burlapMat = G.mat({ map: G.tex.burlap, roughness: 1 });
  const ropeMat = G.mat({ color: 0x5a4a32, roughness: 1 });
  WG.mats = { woodMat, darkWood, ironMat, clothMat, burlapMat };
  const W1 = [1, 1, 1];
  const shade = (k) => [k, k * 0.97, k * 0.93];
  // ---------- parts ----------
  function wheelGeo(R) {
    const b = new GB();
    const ring = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; ring.push(new V3(0, Math.sin(a) * (R - 0.04), Math.cos(a) * (R - 0.04))); }
    const felloe = new GB(); felloe.tube(ring, ring.map(() => 0.045), 6, () => shade(0.8)); b.add(felloe.build(), new THREE.Matrix4());
    const hub = new THREE.CylinderGeometry(0.09, 0.11, 0.26, 10); hub.rotateZ(Math.PI / 2); b.add(hub, new THREE.Matrix4(), shade(0.6));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const sp = new THREE.BoxGeometry(0.035, R - 0.1, 0.05); sp.translate(0, (R - 0.1) / 2 + 0.05, 0); b.add(sp, G.M(0, 0, 0, a, 0, 0), shade(0.85)); }
    return b.build();
  }
  function tireGeo(R) { const g = new THREE.TorusGeometry(R, 0.022, 4, 40); g.rotateY(Math.PI / 2); return g; }
  const WH = { rear: [wheelGeo(0.62), tireGeo(0.62), 0.62], front: [wheelGeo(0.5), tireGeo(0.5), 0.5] };
  WG.wheels = [];
  function addWheels(parent, z, kind, mod) {
    const [g, t, R] = WH[kind];
    for (const sx of [-1, 1]) {
      const w = new THREE.Group(); w.position.set(sx * 0.86, R, z);
      const m = new THREE.Mesh(g, woodMat); m.castShadow = true; m.receiveShadow = true; w.add(m);
      const tm = new THREE.Mesh(t, ironMat); tm.castShadow = true; w.add(tm);
      parent.add(w); WG.wheels.push({ w, R, mod });
    }
    const ax = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.1), darkWood); ax.position.set(0, R, z); ax.castShadow = true; parent.add(ax);
  }
  const box = (w, h, d, x, y, z, mat = woodMat, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; return m; };
  // plank panel with gaps (looks hand made)
  function planks(len, height, n, axis) {
    const b = new GB(), r = mulberry(len * 1000 + height * 77 + n);
    for (let i = 0; i < n; i++) { const h = height / n - 0.012; const g = new THREE.BoxGeometry(axis === 'z' ? 0.045 : len, h, axis === 'z' ? len : 0.045); const k = 0.75 + r() * 0.3; b.add(g, G.M((r() - 0.5) * 0.01, i * height / n + h / 2, 0, (r() - 0.5) * 0.02, 0, 0), shade(k), 1); }
    return b.build();
  }
  // ---------- cargo ----------
  function crate(w, h, d, label) {
    const g = new THREE.Group(); const r = mulberry(w * 991 + h * 37 + d * 13);
    const b = new GB();
    b.add(new THREE.BoxGeometry(w, h, d), G.M(0, h / 2, 0), shade(0.75 + r() * 0.2));
    for (const y of [0.06, h - 0.06]) b.add(new THREE.BoxGeometry(w + 0.02, 0.06, d + 0.02), G.M(0, y, 0), shade(0.55));
    for (const sx of [-1, 1]) b.add(new THREE.BoxGeometry(0.06, h, 0.06), G.M(sx * (w / 2 - 0.02), h / 2, d / 2 + 0.005), shade(0.55));
    const m = new THREE.Mesh(b.build(), woodMat); m.castShadow = true; m.receiveShadow = true; g.add(m);
    if (label) { const tt = G.tex.textTex([label], { w: 256, h: 128, bg: '#5c4630', carve: false, ink: '#160d06', font: 'bold 44px Georgia, serif', y0: 0.5, seed: 3 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.4), G.mat({ map: tt, roughness: 0.9 })); p.position.set(0, h * 0.5, d / 2 + 0.012); g.add(p); }
    return g;
  }
  function barrel(h = 0.8, r0 = 0.3) {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(r0 * 0.85, r0 * 0.85, h, 16, 6); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; const k = 1 + 0.18 * Math.cos(y * Math.PI); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, G.mat({ map: G.tex.wood, normalMap: G.tex.woodN, roughness: 0.8 })); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    for (const y of [0.12, 0.35, 0.65, 0.88]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r0 * 0.85 * (1 + 0.18 * Math.cos((y - 0.5) * Math.PI)) + 0.005, 0.012, 4, 24), ironMat); t.rotation.x = Math.PI / 2; t.position.y = h * y; g.add(t); }
    return g;
  }
  function sack(s = 1) {
    const geo = new THREE.SphereGeometry(0.3, 14, 10); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y = y < -0.1 ? -0.1 - (y + 0.1) * 0.15 : y; const n = vnoise3(x * 6 + s, y * 6, z * 6) * 0.08; p.setXYZ(i, x * (1.1 + n), y * 0.75 + 0.08 + n * 0.5, z * (0.85 + n)); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, burlapMat); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true; m.position.y = 0.1 * s;
    const g = new THREE.Group(); g.add(m); return g;
  }
  function bottle() {
    const pts = [[0, 0], [0.045, 0], [0.05, 0.02], [0.05, 0.14], [0.03, 0.19], [0.016, 0.22], [0.016, 0.28], [0.02, 0.285], [0, 0.29]].map(([x, y]) => new THREE.Vector2(x, y));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), G.mat({ color: 0x2a3a1c, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }));
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), G.mat({ color: 0x8a6a40 })); cork.position.y = 0.3; m.add(cork); m.castShadow = true;
    return m;
  }
  WG.parts = { crate, barrel, sack, bottle, box };
  // ---------- lantern ----------
  function lantern() {
    const g = new THREE.Group();
    const frame = new GB();
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) frame.add(new THREE.BoxGeometry(0.012, 0.2, 0.012), G.M(x * 0.06, 0, z * 0.06));
    frame.add(new THREE.CylinderGeometry(0.03, 0.09, 0.07, 4), G.M(0, 0.13, 0, 0, Math.PI / 4, 0));
    frame.add(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 4), G.M(0, -0.11, 0, 0, Math.PI / 4, 0));
    frame.add(new THREE.TorusGeometry(0.03, 0.006, 4, 10), G.M(0, 0.18, 0));
    const fm = new THREE.Mesh(frame.build(), G.mat({ color: 0x2a2622, metalness: 0.7, roughness: 0.45 })); g.add(fm);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.18, 0.115), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff9a3c, emissiveIntensity: 1.2, transparent: true, opacity: 0.45, roughness: 0.1 }));
    g.add(glass);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.flame, color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
    fl.scale.set(0.05, 0.1, 1); fl.position.y = -0.03; g.add(fl);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.glow, color: 0xff9040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35, fog: true }));
    halo.scale.set(0.9, 0.9, 1); g.add(halo);
    const light = new THREE.PointLight(0xff9a45, 1.5, 14, 1.6); light.position.y = 0.02;
    light.castShadow = G.set.q >= 2; light.shadow.mapSize.set(256, 256); light.shadow.bias = -0.004; light.shadow.camera.near = 0.15; light.shadow.camera.far = 16;
    g.add(light);
    g.userData = { glass, fl, halo, light, on: true, base: 1.5 };
    return g;
  }
  WG.makeLantern = lantern;

  // ---------- build ----------
  const root = new THREE.Group(); G.scene.add(root); WG.root = root;
  const body = new THREE.Group(); root.add(body); WG.body = body; // rocks/bobs
  WG.modules = [];
  WG.n = 2;
  // rear section
  const rear = new THREE.Group(); body.add(rear); WG.rear = rear;
  rear.add(box(1.4, 0.08, REAR, 0, FLOOR - 0.04, REAR / 2));
  const tail = new THREE.Mesh(planks(1.4, 0.42, 4, 'x'), woodMat); tail.position.set(0, FLOOR, 0.03); tail.castShadow = true; rear.add(tail);
  for (const sx of [-1, 1]) { const sb = new THREE.Mesh(planks(REAR, 0.42, 4, 'z'), woodMat); sb.position.set(sx * 0.68, FLOOR, REAR / 2); sb.castShadow = true; rear.add(sb); rear.add(box(0.08, 0.6, 0.08, sx * 0.68, FLOOR + 0.2, 0.04, darkWood)); }
  for (const sx of [-1, 1]) rear.add(box(0.12, 0.14, REAR, sx * 0.42, FLOOR - 0.15, REAR / 2, darkWood));
  // rear lamp hook + hanging bucket for character
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 10, 1, true), G.mat({ map: G.tex.wood, side: THREE.DoubleSide })); bucket.position.set(0.35, FLOOR - 0.3, -0.05); rear.add(bucket);

  function makeModule(i, kind) {
    const g = new THREE.Group(); g.position.z = REAR + i * MOD;
    g.add(box(1.4, 0.08, MOD, 0, FLOOR - 0.04, MOD / 2));
    for (const sx of [-1, 1]) {
      const sb = new THREE.Mesh(planks(MOD, 0.42, 4, 'z'), woodMat); sb.position.set(sx * 0.68, FLOOR, MOD / 2); sb.castShadow = true; sb.receiveShadow = true; g.add(sb);
      g.add(box(0.07, 0.62, 0.07, sx * 0.71, FLOOR + 0.19, 0.02, darkWood));
      g.add(box(0.12, 0.14, MOD + 0.01, sx * 0.42, FLOOR - 0.15, MOD / 2, darkWood));
    }
    g.userData = { kind, items: [] };
    return g;
  }
  // cargo per module kind
  const cargoLines = {
    crate: ['Ciekawe, czy coś tu jest warte więcej niż moja dniówka.', 'Skrzynia. Zabita na głucho. Jak mój łeb.', 'Coś grzechocze. Pewnie gwoździe. Albo czyjeś zęby.', 'Ostrożnie, kruche – pisze. Jak moje zdrowie.'],
    barrel: ['Gdybym tylko wiedział, co tam jest...', 'Beczka. Pusta brzmi inaczej. Ta nie brzmi pusto.', 'Pachnie jak piwo z Altdorfu. Albo jak smoła. Jedno i drugie dobrze pali.', 'Jak się nią dobrze zakręci, to może coś się poleje.'],
    sack: ['Worek z czymś miękkim. Mam nadzieję, że z mąką.', 'Ziemniaki? Rzepa? Czyjaś teściowa?', 'Worek jak worek. Gdyby nie ta plama, nic bym nie mówił.'],
  };
  function placeCargo(g, kind, seed) {
    const r = mulberry(seed);
    const add = (o, x, z, rot, def) => { o.position.set(x, FLOOR, z); o.rotation.y = rot; g.add(o); g.userData.items.push(o); if (def) G.inter.add(o, def); return o; };
    if (kind === 'front') {
      add(crate(0.62, 0.5, 0.55, 'CARROBURG'), -0.3, 0.42, 0.05, { name: 'Skrzynia', lines: cargoLines.crate, snd: 'wood' });
      add(crate(0.5, 0.38, 0.45), -0.32, 0.42, -0.1).position.y = FLOOR + 0.5;
      add(barrel(0.8, 0.3), 0.33, 0.45, 0, { name: 'Beczka', lines: cargoLines.barrel, snd: 'wood' });
      add(sack(1), 0.25, 1.15, 0.4, { name: 'Worek', lines: cargoLines.sack, snd: 'sack' });
      add(sack(0.9), -0.28, 1.1, 1.2);
    } else if (kind === 'back') {
      add(crate(0.6, 0.55, 0.6), 0.32, 0.4, 0.1); add(crate(0.6, 0.45, 0.6), -0.3, 0.45, -0.08);
      add(sack(1), -0.25, 1.1, 0.2); add(sack(1.1), 0.3, 1.1, 2.4);
      // canvas cover on hoops
      for (const z of [0.1, 0.75, 1.4]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.025, 4, 16, Math.PI), darkWood); hp.position.set(0, FLOOR + 0.42, z); g.add(hp); }
      const cg = new THREE.CylinderGeometry(0.72, 0.72, 1.45, 18, 4, true, -Math.PI / 2, Math.PI);
      const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const x = p.getX(i), z = p.getZ(i); const sag = (Math.abs(((y / 1.45 + 0.5) * 2) % 1 - 0.5)) * 0.06; p.setXYZ(i, x * (1 - sag), y, z * (1 - sag) + (Math.abs(x) > 0.69 ? 0 : 0)); }
      cg.computeVertexNormals(); cg.rotateX(Math.PI / 2);
      const cv = new THREE.Mesh(cg, clothMat); cv.position.set(0, FLOOR + 0.42, 0.75); cv.castShadow = true; cv.receiveShadow = true; g.add(cv);
    } else if (kind !== 'empty') addWeird(g, kind, add, r);
  }
  // ---------- the cargo that is not ours ----------
  const weird = {
    coffin: ['Trumna. Ja wiozłem trumnę? W liście przewozowym nic nie było o trumnie.', 'Nie stukaj. Proszę cię, tylko nie stukaj.'],
    name: ['Na skrzyni ktoś wypisał moje imię. Ładnym charakterem pisma. Ja tak ładnie nie piszę.', 'BORUBAR. Jak na nagrobku. Dzięki, bardzo pocieszające.'],
    bell: ['Dzwon. Z kapliczki? Kto kradnie dzwony?', 'Nie ruszam. Jeszcze zadzwoni i ktoś przyjdzie.'],
    shoes: ['Buty. Dużo butów. Wszystkie lewe.', 'Ciekawe, gdzie są właściciele. Nie, wcale nie ciekawe.'],
    crib: ['Kołyska. Pusta. I niech tak zostanie.', 'Kto wiezie kołyskę przez las w nocy? No, oprócz mnie.'],
    mirror: ['Lustro pod szmatą. Nie będę patrzył. Wiem, jak wyglądam.', 'Coś się w nim ruszyło. To ja. To na pewno ja.'],
    cage: ['Martwy kruk w klatce. Też pewnie wiózł coś do Carroburga.', 'Patrzy na mnie. Martwy, a patrzy.'],
    scratch: ['Coś drapie od środka. Ja nic nie słyszałem. Nic.', 'Szef mówił: nie otwierać towaru. Pierwszy raz się z nim zgadzam.'],
    chest: ['Skrzynia na łańcuchach. Coś tu ktoś bardzo chciał zamknąć.', 'Łańcuch zimny jak lód. W środku chyba też.'],
  };
  WG.weirdKinds = Object.keys(weird);
  function addWeird(g, kind, add, r) {
    const z = 0.75;
    if (kind === 'coffin') {
      const sh = new THREE.Shape(); sh.moveTo(-0.22, -0.95); sh.lineTo(0.22, -0.95); sh.lineTo(0.33, 0.35); sh.lineTo(0.25, 0.95); sh.lineTo(-0.25, 0.95); sh.lineTo(-0.33, 0.35); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, darkWood); m.castShadow = true; const o = new THREE.Group(); o.add(m);
      add(o, 0, z, 0.03, { name: 'Trumna', lines: weird.coffin, snd: 'knock', wake: 0.2 });
    } else if (kind === 'name') {
      add(crate(0.7, 0.55, 0.6, 'BORUBAR'), 0, z, Math.PI, { name: 'Skrzynia z napisem', lines: weird.name, snd: 'wood', wake: 0.2 });
    } else if (kind === 'bell') {
      const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.06 + 0.26 * Math.pow(t, 1.7) + (t > 0.9 ? 0.03 : 0), 0.55 - t * 0.55)); }
      const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), G.mat({ color: 0x6b5a32, metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide })); m.castShadow = true;
      const o = new THREE.Group(); o.add(m); add(o, 0.1, z, 0, { name: 'Dzwon', lines: weird.bell, wake: 0.2, use: () => G.audio.play('bell', { pos: o.getWorldPosition(new V3()), vol: 0.5 }) });
    } else if (kind === 'shoes') {
      const o = new THREE.Group();
      for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.27), G.mat({ color: new C3().setHSL(0.07, 0.4, 0.08 + r() * 0.08), roughness: 0.7 })); s.position.set((r() - 0.5) * 0.9, 0.05 + r() * 0.15, (r() - 0.5) * 1.1); s.rotation.set(r() * 0.5, r() * 6, r() * 0.5); o.add(s); }
      add(o, 0, z, 0, { name: 'Buty', lines: weird.shoes, wake: 0.2 });
    } else if (kind === 'crib') {
      const o = new THREE.Group(); const b = new GB();
      for (const sx of [-1, 1]) { b.add(new THREE.BoxGeometry(0.04, 0.4, 0.9), G.M(sx * 0.25, 0.3, 0)); for (let k = 0; k < 7; k++) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), G.M(sx * 0.25, 0.6, -0.4 + k * 0.133)); }
      for (const sz of [-1, 1]) b.add(new THREE.BoxGeometry(0.54, 0.55, 0.04), G.M(0, 0.38, sz * 0.45));
      const rk = new THREE.TorusGeometry(0.5, 0.025, 4, 16, Math.PI * 0.5); for (const sz of [-1, 1]) b.add(rk, G.M(0, 0.52, sz * 0.4, 0, Math.PI / 2, Math.PI * 1.25));
      o.add(new THREE.Mesh(b.build(), darkWood)); add(o, 0, z, 0.1, { name: 'Kołyska', lines: weird.crib, wake: 0.2, use: () => { o.userData.rock = 1.5; } });
      o.userData.tick = (dt) => { if (o.userData.rock) { o.userData.rock = Math.max(0, o.userData.rock - dt * 0.15); o.rotation.z = Math.sin(G.time * 2.4) * 0.12 * o.userData.rock; } };
      WG.tickers.push(o);
    } else if (kind === 'mirror') {
      const o = new THREE.Group();
      o.add(box(0.7, 1.1, 0.06, 0, 0.6, 0, darkWood));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.0), G.mat({ color: 0x8a9a9a, metalness: 1, roughness: 0.08 })); gl.position.set(0, 0.6, 0.032); o.add(gl);
      const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.8, 6, 6), clothMat); cl.position.set(0, 0.75, 0.05); const pp = cl.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 9) * 0.02 + (pp.getY(i) < -0.2 ? 0.03 : 0)); cl.geometry.computeVertexNormals(); o.add(cl);
      o.rotation.x = -0.25; add(o, 0, z, 0, { name: 'Lustro', lines: weird.mirror, wake: 0.2 });
    } else if (kind === 'cage') {
      const o = new THREE.Group(); const b = new GB();
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 4), G.M(Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2)); }
      b.add(new THREE.TorusGeometry(0.2, 0.012, 4, 18), G.M(0, 0.5, 0, Math.PI / 2)); b.add(new THREE.TorusGeometry(0.2, 0.012, 4, 18), G.M(0, 0.01, 0, Math.PI / 2));
      b.add(new THREE.SphereGeometry(0.2, 10, 5, 0, TAU, 0, Math.PI / 2), G.M(0, 0.5, 0, 0, 0, 0, 1, 0.5, 1));
      o.add(new THREE.Mesh(b.build(), ironMat));
      const crow = G.makeCrow ? G.makeCrow() : new THREE.Group(); crow.position.y = 0.05; crow.rotation.z = 1.4; crow.scale.setScalar(0.8); o.add(crow);
      add(o, -0.2, z, 0, { name: 'Klatka', lines: weird.cage, wake: 0.2 });
    } else if (kind === 'scratch') {
      const o = crate(0.66, 0.6, 0.7); add(o, 0.05, z, 0.2, { name: 'Skrzynia', lines: weird.scratch, wake: 0.25, use: () => { G.audio.play('scratch', { pos: o.getWorldPosition(new V3()), vol: 1.0 }); } });
      o.userData.tick = () => { if (Math.random() < 0.002 && G.audio.ready) G.audio.play('scratch', { pos: o.getWorldPosition(new V3()), vol: 0.6 }); }; WG.tickers.push(o);
    } else if (kind === 'chest') {
      const o = crate(0.8, 0.5, 0.5);
      const ch = new GB(); for (let k = 0; k < 14; k++) ch.add(new THREE.TorusGeometry(0.035, 0.01, 4, 8), G.M(-0.42 + k * 0.065, 0.25 + Math.sin(k) * 0.01, 0.26, 0, k % 2 ? Math.PI / 2 : 0, 0));
      o.add(new THREE.Mesh(ch.build(), ironMat)); add(o, 0, z, -0.1, { name: 'Skrzynia na łańcuchach', lines: weird.chest, wake: 0.2, snd: 'chain' });
    }
  }
  WG.tickers = [];

  // front section: seat, front axle, shafts, lantern, foot board
  const front = new THREE.Group(); body.add(front); WG.front = front;
  front.add(box(1.4, 0.08, 0.55, 0, FLOOR - 0.04, 0.275));
  for (const sx of [-1, 1]) { const sb = new THREE.Mesh(planks(0.55, 0.42, 4, 'z'), woodMat); sb.position.set(sx * 0.68, FLOOR, 0.275); sb.castShadow = true; front.add(sb); front.add(box(0.12, 0.14, 0.9, sx * 0.42, FLOOR - 0.15, 0.3, darkWood)); }
  // seat box (kozioł)
  front.add(box(1.4, 0.48, 0.42, 0, FLOOR + 0.24, 0.42, woodMat));
  front.add(box(1.5, 0.06, 0.48, 0, FLOOR + 0.5, 0.42, darkWood));            // bench
  front.add(box(1.5, 0.3, 0.05, 0, FLOOR + 0.68, 0.17, darkWood, -0.15));     // backrest
  const foot = box(1.45, 0.04, 0.5, 0, FLOOR + 0.02, 0.92, woodMat, 0.32); front.add(foot); // footboard
  front.add(box(1.45, 0.32, 0.04, 0, FLOOR + 0.12, 1.14, woodMat, -0.2));
  for (const sx of [-1, 1]) front.add(box(0.06, 0.5, 0.06, sx * 0.72, FLOOR + 0.25, 0.92, darkWood));
  // lantern post (left front)
  const post = box(0.06, 1.05, 0.06, -0.76, FLOOR + 0.55, 0.95, darkWood); front.add(post);
  const arm = box(0.22, 0.04, 0.04, -0.68, FLOOR + 1.06, 0.95, darkWood); front.add(arm);
  const lant = lantern(); lant.scale.setScalar(0.85); lant.position.set(-0.62, FLOOR + 0.9, 1.0); front.add(lant); WG.lantern = lant;
  // torch holder (right front)
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.18, 8, 1, true), ironMat); holder.position.set(0.76, FLOOR + 0.62, 0.9); front.add(holder);
  // bottle on the bench
  const bot = bottle(); bot.position.set(0.42, FLOOR + 0.53, 0.5); bot.rotation.z = 0.1; front.add(bot); WG.bottle = bot;
  // whip
  const whip = new GB(); whip.tube([new V3(0, 0, 0), new V3(0.02, 0.6, -0.05), new V3(0.05, 1.2, -0.2)], [0.014, 0.01, 0.005], 5); whip.tube([new V3(0.05, 1.2, -0.2), new V3(0.3, 1.05, -0.4), new V3(0.45, 0.6, -0.45), new V3(0.5, 0.2, -0.4)], [0.004, 0.003, 0.003, 0.002], 3);
  const wh = new THREE.Mesh(whip.build(), G.mat({ color: 0x3a2a1a })); wh.position.set(0.68, FLOOR + 0.55, 0.88); front.add(wh);
  // front axle with wheels
  const fwheels = new THREE.Group(); front.add(fwheels); addWheels(fwheels, 0.1, 'front', 'front');
  // shafts + harness (hidden when the horse is gone)
  const shafts = new THREE.Group(); front.add(shafts); WG.shafts = shafts;
  for (const sx of [-1, 1]) {
    const b = new GB(); b.tube([new V3(sx * 0.42, 0.55, 0.3), new V3(sx * 0.45, 0.8, 1.4), new V3(sx * 0.4, 1.08, 2.6), new V3(sx * 0.38, 1.12, 3.4)], [0.045, 0.045, 0.04, 0.03], 6);
    const s = new THREE.Mesh(b.build(), darkWood); s.castShadow = true; shafts.add(s);
  }
  WG.seat = new THREE.Object3D(); WG.seat.position.set(-0.22, FLOOR + 1.28, 0.42); front.add(WG.seat); // eye point
  WG.horseMount = new THREE.Object3D(); WG.horseMount.position.set(0, 0, 3.25); front.add(WG.horseMount);
  WG.horseAttachPoint = WG.horseMount; // fixed hitch point of the horse, in the front section's local space
  WG.dismount = new V3(-1.35, 0, 0.6); // in front local space

  // ---------- layout ----------
  const rearWheels = new THREE.Group(); body.add(rearWheels); addWheels(rearWheels, 0.95, 'rear', 'rear');
  WG.setModules = function (n, weirdFrom = 99) {
    for (const m of WG.modules) { body.remove(m); m.traverse(o => { if (o.userData && o.userData.inter) G.inter.remove(o.userData.inter); }); }
    WG.modules = []; WG.tickers.length = 0;
    WG.wheels = WG.wheels.filter(w => w.mod === 'front' || w.mod === 'rear');
    for (let i = 0; i < n; i++) WG.addModule(i < 2 ? (i === 0 ? 'back' : 'front') : 'empty');
  };
  WG.addModule = function (kind) {
    const i = WG.modules.length; const m = makeModule(i, kind); body.add(m); WG.modules.push(m);
    placeCargo(m, kind, i * 31 + 7);
    if (i >= 3 && i % 4 === 3) addWheels(m, MOD / 2, 'rear', i);
    WG.n = WG.modules.length; WG.layout();
    return m;
  };
  WG.layout = function () { WG.zf = REAR + WG.n * MOD; front.position.z = WG.zf; };
  WG.length = () => WG.zf + 1.2;
  WG.setModules(2);

  // ---------- placement on the road ----------
  WG.s = 0; WG.speed = 0; WG.dist = 0; WG.yaw = 0;
  WG.placeOnRoad = function (s) {
    const W = G.world; const x = W.roadX(s), dx = W.roadDX(s);
    WG.yaw = Math.atan2(dx, 1);
    root.rotation.set(0, WG.yaw, 0);
    // front axle sits on the road point s
    const off = new V3(0, 0, WG.zf).applyAxisAngle(new V3(0, 1, 0), WG.yaw);
    root.position.set(x - off.x, 0, s - off.z);
  };
  WG.worldFront = () => front.localToWorld(new V3(0, 0, 0));
  // distance from a world point to the wagon footprint (segment along its length)
  WG.distTo = function (p) {
    const l = root.worldToLocal(_v1.copy(p)); const z = clamp(l.z, 0, WG.zf + 1.1); const dx = Math.max(0, Math.abs(l.x) - 0.9);
    return Math.hypot(dx, l.z - z);
  };
  // push a world point (player) out of the wagon box; returns corrected point
  WG.collide = function (p, rad) {
    const l = root.worldToLocal(_v1.copy(p));
    const zmax = WG.zf + 1.25 + (WG.shafts.visible ? 0 : 0);
    if (l.z > -rad && l.z < zmax + rad && Math.abs(l.x) < 1.0 + rad) {
      const dx = (1.0 + rad) - Math.abs(l.x), dzb = l.z + rad, dzf = zmax + rad - l.z;
      const m = Math.min(dx, dzb, dzf);
      if (m === dx) l.x = Math.sign(l.x || 1) * (1.0 + rad); else if (m === dzb) l.z = -rad; else l.z = zmax + rad;
      return root.localToWorld(l);
    }
    return null;
  };
  // ---------- per-frame ----------
  let rockT = 0;
  WG.lanternOn = function (on) { const u = lant.userData; u.on = on; u.glass.material.emissiveIntensity = on ? 1.2 : 0; u.glass.material.opacity = on ? 0.45 : 0.25; u.fl.visible = on; u.halo.visible = on; u.light.visible = on; };
  WG.update = function (dt) {
    // wheels
    WG.dist += WG.speed * dt;
    for (const w of WG.wheels) w.w.rotation.x = WG.dist / w.R;
    // body rocking with speed
    rockT += dt * (0.6 + WG.speed * 1.2);
    const amp = Math.min(1, WG.speed / 2.5) * (WG.rough || 1);
    body.rotation.z = (Math.sin(rockT * 1.7) * 0.012 + vnoise3(rockT * 2, 0, 0) * 0.02 - 0.01) * amp;
    body.rotation.x = (Math.sin(rockT * 2.3 + 1) * 0.006 + (vnoise3(0, rockT * 2.5, 0) - 0.5) * 0.012) * amp;
    body.position.y = Math.abs(Math.sin(rockT * 2.1)) * 0.012 * amp;
    // lantern swing + flicker
    const u = lant.userData;
    lant.rotation.z = Math.sin(G.time * 1.9) * 0.08 * (0.3 + amp) + body.rotation.z * 2;
    lant.rotation.x = Math.sin(G.time * 1.3 + 1) * 0.06 * (0.3 + amp);
    if (u.on) {
      const fl = 0.85 + 0.1 * Math.sin(G.time * 13) + 0.08 * Math.sin(G.time * 23.7 + 1) + (Math.random() - 0.5) * 0.06;
      u.light.intensity = u.base * fl * (WG.lanternMul || 1); u.fl.scale.set(0.05, 0.1 * fl, 1); u.halo.material.opacity = 0.3 * fl;
      lant.getWorldPosition(G.fogU.fogL0p.value); G.fogU.fogL0c.value.setRGB(1, 0.55, 0.22).multiplyScalar(0.014 * fl * (WG.lanternMul || 1) * (WG.scatterMul === undefined ? 1 : WG.scatterMul));
    } else G.fogU.fogL0c.value.setRGB(0, 0, 0);
    for (const t of WG.tickers) t.userData.tick && t.userData.tick(dt);
  };
  G.onUpdate(dt => WG.update(dt), 20);
})();
