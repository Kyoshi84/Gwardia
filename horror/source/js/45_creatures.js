// ============================================================================
// CREATURES & ROADSIDE PROPS: horse (sculpted + procedural gait), crows, owl,
// milestone, Sigmar shrine, gibbet, wreck, carcass, beastmen totem.
// ============================================================================
(function () {
  // ---------------- horse ----------------
  function sculptHorse() {
    const S = new G.Sculpt();
    S.bone('hips', null, [0, 1.3, -0.5]).bone('chest', 'hips', [0, 1.3, 0.45]).bone('neck', 'chest', [0, 1.5, 0.68]).bone('neck2', 'neck', [0, 1.76, 0.95]).bone('head', 'neck2', [0, 1.93, 1.1]).bone('tail', 'hips', [0, 1.4, -0.9]);
    for (const [s, x] of [['L', 0.17], ['R', -0.17]]) {
      S.bone('F' + s + 'u', 'chest', [x, 1.12, 0.55]).bone('F' + s + 'l', 'F' + s + 'u', [x, 0.6, 0.58]).bone('F' + s + 'h', 'F' + s + 'l', [x, 0.13, 0.6]);
      S.bone('H' + s + 'u', 'hips', [x, 1.18, -0.6]).bone('H' + s + 'l', 'H' + s + 'u', [x, 0.56, -0.8]).bone('H' + s + 'h', 'H' + s + 'l', [x, 0.13, -0.73]);
    }
    const coat = [0.045, 0.022, 0.011], dark = [0.016, 0.011, 0.008], mane = [0.025, 0.02, 0.018], hoof = [0.07, 0.06, 0.05], muzz = [0.09, 0.06, 0.045], star = [0.55, 0.5, 0.45];
    S.ell([0, 1.24, 0.02], [0.33, 0.37, 0.72], { b: 'hips', c: coat, k: 0.08 });
    S.ell([0, 1.27, 0.5], [0.31, 0.38, 0.32], { b: 'chest', c: coat, k: 0.1 });
    S.ell([0, 1.31, -0.52], [0.35, 0.34, 0.36], { b: 'hips', c: coat, k: 0.1 });
    S.ellM([0.14, 1.2, -0.62], [0.17, 0.31, 0.3], { b: 'hips', c: coat, k: 0.08 });
    S.cap([0, 1.5, 0.42], [0, 1.55, 0.68], 0.14, 0.13, { b: 'chest', c: coat, k: 0.08 });
    S.cap([0, 1.48, 0.66], [0, 1.78, 0.98], 0.21, 0.13, { b: 'neck', c: coat, k: 0.08 });
    S.cap([0, 1.78, 0.98], [0, 1.94, 1.1], 0.13, 0.11, { b: 'neck2', c: coat, k: 0.06 });
    S.cap([0, 1.62, 0.6], [0, 2.0, 1.04], 0.06, 0.04, { b: 'neck', c: mane, k: 0.06, n: 0.025, nf: 22 }); // mane
    S.cap([0, 1.96, 1.1], [0, 1.52, 1.47], 0.12, 0.085, { b: 'head', c: coat, k: 0.05 });
    S.ell([0, 1.82, 1.13], [0.09, 0.12, 0.13], { b: 'head', c: coat, k: 0.05 });
    S.sph([0, 1.5, 1.49], 0.09, { b: 'head', c: muzz, k: 0.05 });
    S.ell([0, 1.86, 1.21], [0.04, 0.05, 0.02], { b: 'head', c: star, k: 0.02, cw: 3 });
    S.capM([0.055, 1.99, 1.06], [0.075, 2.14, 1.02], 0.035, 0.01, { b: 'head', c: coat, k: 0.03 });
    S.sphM([0.035, 1.47, 1.56], 0.018, { sub: true, k: 0.02 });
    // legs
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? 0.17 : -0.17;
      S.cap([x, 1.15, 0.52], [x, 0.62, 0.58], 0.12, 0.065, { b: 'F' + s + 'u', c: coat, k: 0.06 });
      S.sph([x, 0.6, 0.59], 0.06, { b: 'F' + s + 'l', c: dark, k: 0.03 });
      S.cap([x, 0.6, 0.59], [x, 0.15, 0.6], 0.045, 0.04, { b: 'F' + s + 'l', c: dark, k: 0.03 });
      S.sph([x, 0.13, 0.61], 0.052, { b: 'F' + s + 'h', c: dark, k: 0.03 });
      S.cap([x, 0.1, 0.63], [x, 0.0, 0.66], 0.055, 0.068, { b: 'F' + s + 'h', c: hoof, k: 0.02 });
      S.cap([x, 1.2, -0.58], [x, 0.78, -0.76], 0.16, 0.09, { b: 'H' + s + 'u', c: coat, k: 0.07 });
      S.cap([x, 0.78, -0.76], [x, 0.56, -0.82], 0.085, 0.06, { b: 'H' + s + 'u', c: coat, k: 0.05 });
      S.sph([x, 0.56, -0.82], 0.06, { b: 'H' + s + 'l', c: dark, k: 0.03 });
      S.cap([x, 0.56, -0.82], [x, 0.15, -0.73], 0.045, 0.04, { b: 'H' + s + 'l', c: dark, k: 0.03 });
      S.sph([x, 0.13, -0.72], 0.05, { b: 'H' + s + 'h', c: dark, k: 0.03 });
      S.cap([x, 0.1, -0.7], [x, 0.0, -0.67], 0.055, 0.066, { b: 'H' + s + 'h', c: hoof, k: 0.02 });
    }
    S.cap([0, 1.42, -0.86], [0, 0.75, -1.0], 0.07, 0.11, { b: 'tail', c: mane, k: 0.06, n: 0.03, nf: 18 });
    const m = S.build({ h: G.set.q === 0 ? 0.034 : 0.026, rough: 0.5, ao: true });
    return m;
  }
  G.makeHorse = function () {
    const g = new THREE.Group();
    const m = sculptHorse(); g.add(m);
    const B = m.userData.B;
    // tack: collar, saddle pad, bridle, eyes
    const leather = G.mat({ color: 0x2a1a10, roughness: 0.55 }), brass = G.mat({ color: 0x9a7a3a, metalness: 0.8, roughness: 0.35 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 18), leather); collar.rotation.x = -0.75; collar.scale.set(1, 1.25, 1); G.attach(m, 'neck', collar, [0, 1.56, 0.74]); collar.castShadow = true;
    const girth = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 5, 20), leather); girth.scale.set(1, 1.08, 1); girth.rotation.y = Math.PI / 2; G.attach(m, 'chest', girth, [0, 1.25, 0.25]);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 4, 14), leather); band.rotation.x = 0.7; G.attach(m, 'head', band, [0, 1.62, 1.38]);
    const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 4, 14), leather); band2.rotation.x = -0.4; G.attach(m, 'head', band2, [0, 1.9, 1.07]);
    for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 4, 10), brass); ring.rotation.y = Math.PI / 2; G.attach(m, 'head', ring, [sx * 0.1, 1.53, 1.42]); }
    const eyeM = G.mat({ color: 0x050403, roughness: 0.08 });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), eyeM); G.attach(m, 'head', e, [sx * 0.105, 1.83, 1.17]); }
    const bit = new THREE.Object3D(); G.attach(m, 'head', bit, [0, 1.52, 1.43]);
    const H = { g, m, B, bit, phase: 0, mode: 'idle', speed: 0, restless: 0, toss: 0, stomp: null, legs: [], lastFoot: {} };
    // legs: [upper, lower, hoof, phaseOffset, front?]
    H.legs = [['HL', 0.0, false], ['FL', 0.25, true], ['HR', 0.5, false], ['FR', 0.75, true]].map(([n, o, f]) => ({ u: B[n + 'u'], l: B[n + 'l'], h: B[n + 'h'], off: o, front: f, n, prevS: 0 }));
    H.proxy = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 2.4), new THREE.MeshBasicMaterial({ visible: false })); H.proxy.position.set(0, 1.4, 0.2); g.add(H.proxy);
    const rest = {}; for (const k in B) rest[k] = B[k].rotation.clone();
    H.update = function (dt) {
      const sp = H.speed, gallop = H.mode === 'gallop';
      const stride = gallop ? 3.2 : 1.7;
      H.phase = (H.phase + dt * sp / stride) % 1;
      const moving = sp > 0.15;
      const amp = moving ? Math.min(1, sp / 1.2) : 0;
      for (const L of H.legs) {
        let ph = (H.phase + (gallop ? [0, 0.12, 0.55, 0.62][H.legs.indexOf(L)] : L.off)) % 1;
        const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
        const A = gallop ? 0.55 : 0.32;
        L.u.rotation.x = -s * A * amp;
        const lift = Math.max(0, c) * amp;
        L.l.rotation.x = (L.front ? 1 : 0.6) * lift * (gallop ? 1.3 : 0.9);
        L.h.rotation.x = lift * 0.6;
        // footfall: phase where the hoof plants (sin crosses -> start of stance)
        const stance = s > 0;
        if (moving && stance && !L.prevS && G.audio.ready && H.sound !== false) {
          const p = L.h.getWorldPosition(new V3());
          G.audio.play('clop' + ((Math.random() * 4) | 0), { pos: p, vol: gallop ? 1.1 : 0.7, jit: 0.15, rev: 0.25, ref: 2 });
        }
        L.prevS = stance;
      }
      // stomp (restless) overrides a front leg
      if (H.stomp) {
        H.stomp.t += dt; const t = H.stomp.t, L = H.legs[1];
        const k = t < 0.35 ? Math.sin(t / 0.35 * Math.PI / 2) : Math.max(0, 1 - (t - 0.35) / 0.12);
        L.u.rotation.x = -0.5 * k; L.l.rotation.x = 1.4 * k;
        if (t > 0.45 && !H.stomp.hit) { H.stomp.hit = true; G.audio.play('stomp', { pos: L.h.getWorldPosition(new V3()), vol: 1.2 }); }
        if (t > 0.6) H.stomp = null;
      }
      const t = G.time;
      // breathing, head bob, restless toss
      H.toss = Math.max(0, H.toss - dt * 1.5);
      const tossK = Math.sin(Math.min(1, H.toss) * Math.PI);
      B.neck.rotation.x = (moving ? Math.sin(H.phase * TAU * 2) * 0.05 * amp : Math.sin(t * 0.4) * 0.03) - tossK * 0.55 + (H.restless * 0.15) * Math.sin(t * 1.7);
      B.neck.rotation.y = Math.sin(t * 0.23) * 0.08 + H.restless * Math.sin(t * 2.3) * 0.25;
      B.head.rotation.x = (H.mode === 'graze' ? 0.4 : 0) + tossK * 0.3 + Math.sin(t * 0.6) * 0.04;
      B.neck2.rotation.x = H.mode === 'graze' ? 0.7 : 0;
      B.tail.rotation.x = 0.15 + Math.sin(t * 1.3) * 0.06; B.tail.rotation.z = Math.sin(t * 0.9) * 0.15 + H.restless * Math.sin(t * 5) * 0.2;
      B.chest.rotation.z = Math.sin(H.phase * TAU) * 0.02 * amp;
      B.hips.position.y = rest.hipsY + Math.abs(Math.sin(H.phase * TAU * (gallop ? 1 : 2))) * (gallop ? 0.09 : 0.025) * amp + Math.sin(t * 1.5) * 0.004;
      B.hips.rotation.x = gallop ? Math.sin(H.phase * TAU) * 0.08 : 0;
      // spontaneous restlessness
      if (H.restless > 0.2 && !moving) {
        if (Math.random() < dt * 0.25 * H.restless && !H.stomp) H.stomp = { t: 0 };
        if (Math.random() < dt * 0.15 * H.restless) { H.toss = 1; G.audio.play('snort', { pos: H.bit.getWorldPosition(new V3()), vol: 0.9 }); }
        if (Math.random() < dt * 0.04 * H.restless) G.audio.play('nicker', { pos: H.bit.getWorldPosition(new V3()), vol: 0.7 });
      } else if (!moving && Math.random() < dt * 0.02) { G.audio.play('snort', { pos: H.bit.getWorldPosition(new V3()), vol: 0.5 }); H.toss = 0.6; }
    };
    rest.hipsY = B.hips.position.y;
    return H;
  };

  // ---------------- crow ----------------
  const crowMat = G.mat({ color: 0x0c0c10, roughness: 0.45, metalness: 0.15 });
  G.makeCrow = function () {
    const g = new THREE.Group(); const b = new GB();
    b.add(new THREE.SphereGeometry(0.1, 10, 8), G.M(0, 0.12, 0, 0, 0, 0, 0.75, 0.7, 1.35));
    b.add(new THREE.SphereGeometry(0.06, 8, 6), G.M(0, 0.2, 0.12));
    b.add(new THREE.ConeGeometry(0.018, 0.08, 5), G.M(0, 0.195, 0.2, Math.PI / 2, 0, 0));
    b.add(new THREE.BoxGeometry(0.08, 0.01, 0.14), G.M(0, 0.13, -0.17, 0.2, 0, 0));
    for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.005, 0.005, 0.08, 3), G.M(sx * 0.03, 0.04, 0.0));
    const m = new THREE.Mesh(b.build({ colors: false }), crowMat); m.castShadow = true; g.add(m);
    const wings = [];
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.06, 0.15, 0.0); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshStandardMaterial({ color: 0x0b0b0e, side: THREE.DoubleSide, roughness: 0.6 })); w.position.x = sx * 0.14; w.rotation.x = -Math.PI / 2; piv.add(w); piv.rotation.z = sx * 0.1; g.add(piv); wings.push(piv); }
    g.userData.wings = wings;
    return g;
  };
  // ---------------- owl ----------------
  G.makeOwl = function () {
    const g = new THREE.Group(); const b = new GB();
    b.add(new THREE.SphereGeometry(0.14, 12, 10), G.M(0, 0.18, 0, 0, 0, 0, 0.9, 1.3, 0.85), [0.32, 0.25, 0.18]);
    const body = new THREE.Mesh(b.build(), G.mat({ vertexColors: true, roughness: 1 })); g.add(body);
    const head = new THREE.Group(); head.position.y = 0.38; g.add(head);
    const hb = new GB(); hb.add(new THREE.SphereGeometry(0.12, 12, 10), G.M(0, 0, 0, 0, 0, 0, 1.1, 0.95, 0.9), [0.34, 0.27, 0.2]);
    hb.add(new THREE.ConeGeometry(0.03, 0.08, 4), G.M(-0.07, 0.11, 0, 0, 0, 0.3), [0.25, 0.2, 0.15]); hb.add(new THREE.ConeGeometry(0.03, 0.08, 4), G.M(0.07, 0.11, 0, 0, 0, -0.3), [0.25, 0.2, 0.15]);
    hb.add(new THREE.CircleGeometry(0.05, 12), G.M(-0.045, 0, 0.1), [0.55, 0.48, 0.38]); hb.add(new THREE.CircleGeometry(0.05, 12), G.M(0.045, 0, 0.1), [0.55, 0.48, 0.38]);
    head.add(new THREE.Mesh(hb.build(), G.mat({ vertexColors: true, roughness: 1 })));
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x110800, emissive: 0xffaa20, emissiveIntensity: 0.6, roughness: 0.1 });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), eyeM); e.position.set(sx * 0.045, 0.005, 0.11); head.add(e); }
    g.userData.head = head;
    return g;
  };

  // ---------------- props ----------------
  const stoneMat = G.mat({ map: G.tex.plaster, color: 0x77746a, roughness: 0.95 });
  G.props = {};
  G.props.milestone = function (text) {
    const g = new THREE.Group();
    const geo = new THREE.BoxGeometry(0.5, 1.0, 0.25, 2, 4, 1); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.3) { const k = 1 - (y - 0.3) * 0.9; p.setX(i, p.getX(i) * k); } p.setXYZ(i, p.getX(i) + (Math.random() - 0.5) * 0.02, y, p.getZ(i) + (Math.random() - 0.5) * 0.02); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, stoneMat); m.position.y = 0.4; m.rotation.z = 0.06; m.castShadow = true; g.add(m);
    const t = G.tex.textTex(text, { w: 256, h: 320, bg: '#6a675e', font: 'bold 46px Georgia, serif', y0: 0.3, lh: 0.22, seed: 8 });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52), G.mat({ map: t, roughness: 0.95 })); plate.position.set(0, 0.42, 0.127); m.add(plate); plate.position.y = 0.02;
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), G.mat({ color: 0x2c3518, roughness: 1 })); moss.scale.set(1.6, 0.3, 1); moss.position.set(0.05, 0.02, 0); g.add(moss);
    return g;
  };
  G.props.shrine = function () {
    const g = new THREE.Group(); const wm = G.wagon.mats.darkWood;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), wm); post.position.y = 0.8; post.castShadow = true; g.add(post);
    const boxm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.35), wm); boxm.position.y = 1.8; boxm.castShadow = true; g.add(boxm);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.35, 4), wm); roof.position.y = 2.22; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; roof.castShadow = true; g.add(roof);
    const niche = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.05), G.mat({ color: 0x0b0806 })); niche.position.set(0, 1.8, 0.16); g.add(niche);
    // twin-tailed comet / hammer of Sigmar carved in metal
    const ham = new GB(); ham.add(new THREE.BoxGeometry(0.035, 0.22, 0.03), G.M(0, 0, 0)); ham.add(new THREE.BoxGeometry(0.16, 0.07, 0.05), G.M(0, 0.12, 0));
    const hm = new THREE.Mesh(ham.build(), G.mat({ color: 0x8a7a50, metalness: 0.8, roughness: 0.4 })); hm.position.set(0, 1.78, 0.19); g.add(hm);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.08 + i * 0.03, 6), G.mat({ color: 0xc8bea0, roughness: 0.6 })); c.position.set(-0.15 + i * 0.15, 1.6, 0.2); g.add(c); }
    return g;
  };
  // hanging cage with a skeleton
  G.props.gibbet = function () {
    const g = new THREE.Group(); const ironMat = G.wagon.mats.ironMat;
    const swing = new THREE.Group(); swing.position.y = 4.2; g.add(swing); g.userData.swing = swing;
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 4), ironMat); chain.position.y = -0.55; swing.add(chain);
    const cage = new GB(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; cage.add(new THREE.CylinderGeometry(0.012, 0.012, 1.7, 4), G.M(Math.cos(a) * 0.32, -1.95, Math.sin(a) * 0.32)); }
    for (const y of [-1.1, -1.95, -2.8]) cage.add(new THREE.TorusGeometry(0.32, 0.018, 4, 16), G.M(0, y, 0, Math.PI / 2));
    const cm = new THREE.Mesh(cage.build(), ironMat); cm.castShadow = true; swing.add(cm);
    const bone = G.mat({ color: 0x9a9078, roughness: 0.8 }); const sk = new GB();
    sk.add(new THREE.SphereGeometry(0.1, 10, 8), G.M(0.03, -1.35, 0.02, 0.4, 0, 0.3, 0.9, 1.05, 1));
    sk.add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), G.M(0, -1.75, 0, 0.1, 0, 0.05));
    for (let r = 0; r < 5; r++) sk.add(new THREE.TorusGeometry(0.12 - r * 0.008, 0.012, 4, 12, Math.PI * 1.6), G.M(0, -1.55 - r * 0.07, 0.02, Math.PI / 2 + 0.2, 0, Math.PI * 0.2));
    for (const sx of [-1, 1]) { sk.add(new THREE.CylinderGeometry(0.018, 0.015, 0.55, 5), G.M(sx * 0.17, -1.8, 0.04, 0.2, 0, sx * 0.15)); sk.add(new THREE.CylinderGeometry(0.022, 0.018, 0.8, 5), G.M(sx * 0.1, -2.45, 0.1, -0.5, 0, sx * 0.1)); }
    const skm = new THREE.Mesh(sk.build({ colors: false }), bone); skm.castShadow = true; swing.add(skm);
    const rag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.6, 3, 4), G.mat({ color: 0x2a241c, side: THREE.DoubleSide, roughness: 1 })); rag.position.set(0, -1.95, 0.06); swing.add(rag);
    return g;
  };
  G.props.wreck = function () {
    const g = new THREE.Group(); const wm = G.wagon.mats.darkWood;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 3.2), wm); bed.position.set(0, 0.4, 0); bed.rotation.set(0.1, 0.2, 1.2); bed.castShadow = true; g.add(bed);
    const P = G.wagon.parts; const c = P.crate(0.6, 0.5, 0.6); c.position.set(1.2, 0, 1); c.rotation.set(0.3, 0.6, 0.2); g.add(c);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 5, 20), wm); wheel.position.set(-1.2, 0.08, -0.6); wheel.rotation.x = Math.PI / 2 - 0.1; g.add(wheel);
    return g;
  };
  G.props.carcass = function () {
    const S = new G.Sculpt(); const fur = [0.22, 0.15, 0.1], dark = [0.08, 0.04, 0.03], bone = [0.5, 0.45, 0.38];
    S.ell([0, 0.25, 0], [0.32, 0.25, 0.65], { c: fur, k: 0.1 });
    S.cap([0, 0.25, 0.55], [0.15, 0.2, 0.95], 0.13, 0.07, { c: fur });
    S.ell([0.2, 0.14, 1.05], [0.07, 0.07, 0.15], { c: fur });
    for (const [a, b] of [[[0.15, 0.15, 0.4], [0.7, 0.05, 0.6]], [[0.15, 0.15, 0.3], [0.65, 0.06, 0.15]], [[0.15, 0.15, -0.45], [0.75, 0.05, -0.35]], [[0.12, 0.15, -0.5], [0.6, 0.06, -0.8]]]) S.cap(a, b, 0.05, 0.025, { c: fur, k: 0.03 });
    S.ell([-0.15, 0.32, 0.0], [0.15, 0.12, 0.35], { c: dark, k: 0.05 });
    for (let i = 0; i < 6; i++) S.cap([-0.15, 0.3, -0.25 + i * 0.1], [-0.32, 0.45, -0.25 + i * 0.1], 0.015, 0.012, { c: bone, k: 0.01 });
    const m = S.build({ h: 0.025, rough: 0.7 });
    const g = new THREE.Group(); g.add(m);
    const ant = new GB(); for (const sx of [-1, 1]) ant.tube([new V3(0.2 + sx * 0.05, 0.2, 1.0), new V3(0.25 + sx * 0.15, 0.45, 0.95), new V3(0.3 + sx * 0.28, 0.6, 1.0), new V3(0.32 + sx * 0.35, 0.75, 0.92)], [0.02, 0.016, 0.012, 0.006], 4);
    g.add(new THREE.Mesh(ant.build(), G.mat({ color: 0x6e6252 })));
    return g;
  };
  G.props.totem = function () {
    const g = new THREE.Group(); const wm = G.wagon.mats.darkWood;
    const pole = new GB(); pole.tube([new V3(0, -0.3, 0), new V3(0.05, 1.2, 0), new V3(-0.04, 2.6, 0.03)], [0.09, 0.08, 0.06], 6);
    const pm = new THREE.Mesh(pole.build(), wm); pm.castShadow = true; g.add(pm);
    const S = new G.Sculpt(); const bone = [0.62, 0.58, 0.5];
    S.ell([0, 0, 0], [0.12, 0.14, 0.16], { c: bone, k: 0.04 }); S.cap([0, -0.05, 0.12], [0, -0.1, 0.3], 0.07, 0.04, { c: bone });
    S.sphM([0.055, 0.03, 0.12], 0.035, { sub: true, k: 0.01 });
    S.capM([0.08, 0.08, 0], [0.25, 0.22, -0.1], 0.04, 0.03, { c: bone }); S.capM([0.25, 0.22, -0.1], [0.32, 0.45, 0.05], 0.03, 0.01, { c: bone });
    const sk = S.build({ h: 0.012, rough: 0.6 }); sk.position.set(0, 2.55, 0.06); g.add(sk);
    for (let i = 0; i < 4; i++) { const rag = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.7, 1, 4), G.mat({ color: [0x3a1c12, 0x2a2018, 0x4a3a28][i % 3], side: THREE.DoubleSide, roughness: 1 })); rag.position.set(Math.cos(i * 1.6) * 0.08, 1.95, Math.sin(i * 1.6) * 0.08); rag.rotation.y = i * 1.6; g.add(rag); }
    const ring = new GB(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ring.add(new THREE.SphereGeometry(0.05 + Math.random() * 0.03, 6, 4), G.M(Math.cos(a) * 0.6, 0.02, Math.sin(a) * 0.6, 0, 0, 0, 1, 0.7, 1)); }
    g.add(new THREE.Mesh(ring.build({ colors: false }), G.mat({ color: 0x8f8775, roughness: 0.8 })));
    return g;
  };
})();
