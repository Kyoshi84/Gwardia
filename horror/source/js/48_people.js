// ============================================================================
// PEOPLE: Borubar (fat, red-nosed, ginger beard, felt hat), the transport boss
// (thin, grey moustache, long coat, ledger) and first-person hands.
// Linear-space vertex colours.
// ============================================================================
(function () {
  function skeleton(S, sx = 1) {
    S.bone('hips', null, [0, 0.95, 0]).bone('spine', 'hips', [0, 1.15, 0]).bone('chest', 'spine', [0, 1.38, 0]).bone('neck', 'chest', [0, 1.55, 0]).bone('head', 'neck', [0, 1.66, 0.01]);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      S.bone('uarm' + s, 'chest', [k * 0.24 * sx, 1.44, 0]).bone('farm' + s, 'uarm' + s, [k * 0.31 * sx, 1.14, 0]).bone('hand' + s, 'farm' + s, [k * 0.34 * sx, 0.87, 0.03]);
      S.bone('thigh' + s, 'hips', [k * 0.11, 0.9, 0]).bone('shin' + s, 'thigh' + s, [k * 0.12, 0.5, 0.01]).bone('foot' + s, 'shin' + s, [k * 0.12, 0.09, 0]);
    }
  }
  const eyeWhite = G.mat({ color: 0xcfc6b4, roughness: 0.25 }), iris = G.mat({ color: 0x1a120c, roughness: 0.1 });
  function eyes(m, y, z, dx, scale = 1) {
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.019 * scale, 10, 8), eyeWhite); G.attach(m, 'head', e, [s * dx, y, z]);
      const i = new THREE.Mesh(new THREE.SphereGeometry(0.0095 * scale, 8, 6), iris); i.position.set(0, 0, 0.014 * scale); e.add(i);
    }
  }
  // Borubar in the uniform of the Scarlet Guard of Carroburg (worn out, stretched over the belly):
  // slashed red/black doublet, steel breastplate, puffed striped breeches, red bonnet with a feather, high boots
  G.makeBorubar = function () {
    const S = new G.Sculpt(); skeleton(S, 1.08);
    const skin = [0.5, 0.27, 0.19], nose = [0.6, 0.17, 0.13], beard = [0.1, 0.035, 0.012];
    const red = [0.26, 0.013, 0.009], dred = [0.15, 0.008, 0.006], blk = [0.013, 0.011, 0.01], boot = [0.012, 0.01, 0.009], belt = [0.03, 0.02, 0.012], gold = [0.4, 0.26, 0.07], linen = [0.55, 0.5, 0.42];
    S.ell([0, 0.93, 0], [0.24, 0.15, 0.17], { b: 'hips', c: red, k: 0.06 });
    S.ell([0, 1.07, 0.07], [0.29, 0.3, 0.28], { b: 'spine', c: red, k: 0.08 });                 // the belly (doublet)
    S.ell([0, 1.35, 0], [0.27, 0.2, 0.19], { b: 'chest', c: red, k: 0.08 });
    for (const x of [-0.17, -0.06, 0.06, 0.17]) S.cap([x, 1.5, -0.12], [x, 1.0, -0.17], 0.035, 0.04, { b: 'spine', c: blk, k: 0.03, cw: 1.4 }); // black slashes on the back
    S.ell([0, 0.94, 0.05], [0.275, 0.045, 0.245], { b: 'hips', c: belt, k: 0.02, cw: 2 });        // belt
    S.ell([0, 0.94, 0.29], [0.04, 0.032, 0.02], { b: 'hips', c: gold, k: 0.01, cw: 3 });             // buckle
    S.cap([0, 1.5, 0], [0, 1.6, 0.01], 0.08, 0.075, { b: 'neck', c: skin, k: 0.04 });
    S.ell([0, 1.53, 0.02], [0.12, 0.03, 0.11], { b: 'neck', c: linen, k: 0.02, cw: 1.5 });          // shirt collar
    S.ell([0, 1.69, 0.02], [0.115, 0.13, 0.125], { b: 'head', c: skin, k: 0.04 });
    S.sph([0, 1.67, 0.14], 0.036, { b: 'head', c: nose, k: 0.02, cw: 2 });
    S.sphM([0.06, 1.645, 0.11], 0.042, { b: 'head', c: [0.55, 0.23, 0.17], k: 0.03 });
    S.ell([0, 1.575, 0.075], [0.115, 0.11, 0.085], { b: 'head', c: beard, k: 0.04, n: 0.012, nf: 32, cw: 1.5 });
    S.cap([-0.065, 1.615, 0.13], [0.065, 1.615, 0.13], 0.021, 0.021, { b: 'head', c: beard, k: 0.015, n: 0.006, nf: 40 });
    S.capM([0.025, 1.725, 0.12], [0.065, 1.72, 0.105], 0.012, 0.01, { b: 'head', c: beard, k: 0.01 });
    S.sphM([0.115, 1.68, 0.0], 0.03, { b: 'head', c: skin, k: 0.02 });
    // floppy red bonnet, tilted, with a rolled brim
    S.ell([0.02, 1.8, -0.01], [0.16, 0.07, 0.15], { b: 'head', c: red, k: 0.03, rot: [0, 0, 0.18], n: 0.006, nf: 20 });
    S.ell([0, 1.77, 0.0], [0.135, 0.03, 0.135], { b: 'head', c: dred, k: 0.02 });
    // puffed and slashed sleeves: red puffs with black bands
    S.capM([0.25, 1.43, 0], [0.33, 1.14, 0], 0.085, 0.07, { b: 'uarm#', c: blk, k: 0.04 });
    S.sphM([0.27, 1.39, 0], 0.095, { b: 'uarm#', c: red, k: 0.03 });
    S.sphM([0.31, 1.24, 0], 0.085, { b: 'uarm#', c: red, k: 0.03 });
    S.capM([0.33, 1.14, 0], [0.36, 0.9, 0.04], 0.06, 0.052, { b: 'farm#', c: blk, k: 0.04 });
    S.sphM([0.335, 1.1, 0.01], 0.07, { b: 'farm#', c: red, k: 0.03 });
    S.ellM([0.36, 0.91, 0.04], [0.06, 0.025, 0.06], { b: 'farm#', c: red, k: 0.02, cw: 1.5 });
    S.ellM([0.365, 0.84, 0.045], [0.04, 0.06, 0.05], { b: 'hand#', c: skin, k: 0.02 });
    // puffed breeches (pludry) with black stripes, black boots up to the knee
    S.capM([0.11, 0.9, 0], [0.12, 0.55, 0.02], 0.12, 0.1, { b: 'thigh#', c: red, k: 0.06 });
    for (const a of [0.6, 1.9, 3.2, 4.5]) S.capM([0.11 + Math.cos(a) * 0.1, 0.88, Math.sin(a) * 0.1], [0.12 + Math.cos(a) * 0.09, 0.57, 0.02 + Math.sin(a) * 0.09], 0.022, 0.022, { b: 'thigh#', c: blk, k: 0.02, cw: 1.3 });
    S.capM([0.12, 0.56, 0.02], [0.12, 0.42, 0.02], 0.065, 0.06, { b: 'shin#', c: red, k: 0.03 });
    S.capM([0.12, 0.44, 0.02], [0.12, 0.13, 0], 0.075, 0.07, { b: 'shin#', c: boot, k: 0.04 });
    S.ellM([0.12, 0.05, 0.06], [0.065, 0.055, 0.13], { b: 'foot#', c: boot, k: 0.03 });
    const m = S.build({ h: G.set.q === 0 ? 0.016 : 0.012, rough: 0.75, ao: true });
    eyes(m, 1.706, 0.127, 0.043, 1.08);
    // steel breastplate curving over the belly
    const steel = G.mat({ color: 0x6a6e74, metalness: 0.6, roughness: 0.42 });
    const pg = new THREE.SphereGeometry(1, 24, 16, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.2, Math.PI * 0.56);
    const plate = new THREE.Mesh(pg, steel); plate.scale.set(0.305, 0.33, 0.295); plate.castShadow = true;
    G.attach(m, 'spine', plate, [0, 1.13, 0.07]);
    // white plume on the bonnet
    const fb = new GB(); fb.tube([new V3(0, 0, 0), new V3(0.04, 0.12, -0.04), new V3(0.1, 0.22, -0.12), new V3(0.18, 0.25, -0.22)], [0.03, 0.035, 0.025, 0.004], 6);
    const plume = new THREE.Mesh(fb.build(), G.mat({ color: 0xdcd3c0, roughness: 0.9 })); plume.scale.setScalar(0.6); G.attach(m, 'head', plume, [0.12, 1.82, -0.04]);
    m.userData.plate = plate;
    return m;
  };
  G.makeBoss = function (o = {}) {
    const S = new G.Sculpt(); skeleton(S, 1);
    const skin = o.skin || [0.42, 0.25, 0.18], hair = o.hair || [0.28, 0.27, 0.25], coat = o.coat || [0.035, 0.045, 0.035], shirt = [0.3, 0.27, 0.22], trou = [0.05, 0.04, 0.035], boot = [0.025, 0.017, 0.01], cap = o.cap || [0.03, 0.025, 0.02];
    S.ell([0, 0.95, 0], [0.18, 0.14, 0.13], { b: 'hips', c: coat, k: 0.05 });
    S.ell([0, 1.15, 0.02], [0.17, 0.2, 0.14], { b: 'spine', c: coat, k: 0.06 });
    S.ell([0, 1.37, 0], [0.2, 0.18, 0.13], { b: 'chest', c: coat, k: 0.06 });
    S.ell([0, 1.4, 0.07], [0.07, 0.12, 0.07], { b: 'chest', c: shirt, k: 0.02, cw: 1.5 });
    S.cap([0, 1.05, 0], [0, 0.55, -0.02], 0.2, 0.25, { b: 'hips', c: coat, k: 0.05 });   // coat skirt
    S.cap([0, 1.5, 0], [0, 1.6, 0.01], 0.06, 0.055, { b: 'neck', c: skin, k: 0.03 });
    S.ell([0, 1.7, 0.01], [0.1, 0.125, 0.11], { b: 'head', c: skin, k: 0.03 });
    S.ell([0, 1.67, 0.1], [0.025, 0.04, 0.035], { b: 'head', c: skin, k: 0.02 });
    S.capM([0.0, 1.635, 0.11], [0.085, 1.6, 0.085], 0.022, 0.012, { b: 'head', c: hair, k: 0.015, n: 0.005, nf: 50, cw: 2 }); // moustache
    S.ellM([0.09, 1.7, -0.02], [0.03, 0.05, 0.07], { b: 'head', c: hair, k: 0.02, n: 0.006, nf: 40 });
    S.capM([0.03, 1.755, 0.098], [0.07, 1.75, 0.09], 0.01, 0.008, { b: 'head', c: hair, k: 0.008 });
    S.ell([0, 1.8, -0.01], [0.105, 0.05, 0.115], { b: 'head', c: cap, k: 0.02 });
    S.ell([0, 1.785, 0.08], [0.09, 0.012, 0.06], { b: 'head', c: cap, k: 0.01 });
    S.capM([0.22, 1.43, 0], [0.31, 1.14, 0], 0.06, 0.05, { b: 'uarm#', c: coat, k: 0.04 });
    S.capM([0.31, 1.14, 0], [0.34, 0.9, 0.03], 0.048, 0.042, { b: 'farm#', c: coat, k: 0.03 });
    S.ellM([0.345, 0.84, 0.035], [0.035, 0.055, 0.045], { b: 'hand#', c: skin, k: 0.02 });
    S.capM([0.1, 0.9, 0], [0.12, 0.5, 0.02], 0.08, 0.06, { b: 'thigh#', c: trou, k: 0.05 });
    S.capM([0.12, 0.5, 0.02], [0.12, 0.12, 0], 0.06, 0.055, { b: 'shin#', c: boot, k: 0.03 });
    S.ellM([0.12, 0.05, 0.06], [0.055, 0.05, 0.12], { b: 'foot#', c: boot, k: 0.03 });
    const m = S.build({ h: G.set.q === 0 ? 0.016 : 0.012, rough: 0.85, ao: true });
    eyes(m, 1.715, 0.095, 0.038, 0.9);
    if (o.ledger !== false) { const book = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.04), G.mat({ color: 0x3a1a10 })); G.attach(m, 'handR', book, [-0.35, 0.8, 0.08]); m.userData.book = book; }
    return m;
  };
  // ---------------- pose helpers ----------------
  G.pose = {
    reset(m) { for (const k in m.userData.B) m.userData.B[k].rotation.set(0, 0, 0); },
    sit(m, k = 1) {
      const B = m.userData.B;
      B.thighL.rotation.x = B.thighR.rotation.x = -1.45 * k;
      B.shinL.rotation.x = B.shinR.rotation.x = 1.4 * k;
      B.thighL.rotation.z = 0.12 * k; B.thighR.rotation.z = -0.12 * k;
    },
    walk(m, ph, amp = 1) {
      const B = m.userData.B, s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
      B.thighL.rotation.x = -s * 0.45 * amp; B.thighR.rotation.x = s * 0.45 * amp;
      B.shinL.rotation.x = Math.max(0, -c) * 0.7 * amp; B.shinR.rotation.x = Math.max(0, c) * 0.7 * amp;
      B.uarmL.rotation.x = s * 0.3 * amp; B.uarmR.rotation.x = -s * 0.3 * amp;
      B.hips.rotation.y = s * 0.08 * amp; B.chest.rotation.y = -s * 0.1 * amp;
      B.hips.position.y = (m.userData.rest.hips.y) + Math.abs(c) * 0.03 * amp;
    },
    breathe(m, t, k = 1) { const B = m.userData.B; B.chest.rotation.x = Math.sin(t * 1.4) * 0.02 * k; B.neck.rotation.x = Math.sin(t * 1.4 + 0.5) * 0.015 * k; },
  };
  // ---------------- first-person hands (fists gripping reins / torch) ----------------
  G.makeFist = function () {
    const S = new G.Sculpt();
    const skin = [0.26, 0.13, 0.085], sleeve = [0.012, 0.01, 0.009], cuff = [0.22, 0.011, 0.008];
    S.cap([0, -0.02, -0.4], [0, 0, -0.07], 0.065, 0.055, { c: sleeve, k: 0.03, n: 0.004, nf: 30 });
    S.cap([0, 0, -0.1], [0, 0, -0.05], 0.068, 0.068, { c: cuff, k: 0.015, cw: 2 });
    S.sph([0, -0.01, -0.26], 0.078, { c: cuff, k: 0.03 });
    S.ell([0, 0, 0.02], [0.05, 0.034, 0.06], { c: skin, k: 0.02 });
    for (let i = 0; i < 4; i++) { const x = -0.033 + i * 0.022; S.cap([x, 0.012, 0.065], [x, -0.012, 0.09], 0.012, 0.011, { c: skin, k: 0.012 }); S.cap([x, -0.012, 0.09], [x, -0.03, 0.065], 0.011, 0.01, { c: skin, k: 0.01 }); }
    S.cap([-0.045, 0.0, 0.0], [-0.03, 0.02, 0.07], 0.015, 0.012, { c: skin, k: 0.012 });
    return S.build({ h: 0.006, rough: 0.7 });
  };
})();
