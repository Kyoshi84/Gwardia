// ============================================================================
// CZARNOKI: a 2.8 m tall, impossibly thin black thing with a pale, warped human
// mask for a face, glossy black eyes, needle teeth, 30 cm fingers and hanging
// strands. Procedural animation: stand/twitch, creep, run, lunge, recoil.
// ============================================================================
(function () {
  const M = G.monster = { state: 'hidden', op: 0, opT: 0, pos: new V3(), yaw: 0, speed: 0, phase: 0, target: null, t: 0, jaw: 0 };
  function sculpt() {
    const S = new G.Sculpt();
    S.bone('hips', null, [0, 1.45, 0]).bone('spine', 'hips', [0, 1.75, 0]).bone('chest', 'spine', [0, 2.18, 0]).bone('neck', 'chest', [0, 2.36, 0]).bone('head', 'neck', [0, 2.55, 0.05]).bone('jaw', 'head', [0, 2.59, 0.08]);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      S.bone('uarm' + s, 'chest', [k * 0.29, 2.33, -0.02]).bone('farm' + s, 'uarm' + s, [k * 0.36, 1.78, 0]).bone('hand' + s, 'farm' + s, [k * 0.4, 1.14, 0.06]).bone('fing' + s, 'hand' + s, [k * 0.405, 1.02, 0.07]);
      S.bone('thigh' + s, 'hips', [k * 0.11, 1.42, 0]).bone('shin' + s, 'thigh' + s, [k * 0.13, 0.78, 0.02]).bone('foot' + s, 'shin' + s, [k * 0.14, 0.08, -0.05]);
    }
    const blk = [0.011, 0.011, 0.013], mask = [0.3, 0.285, 0.26], claw = [0.03, 0.022, 0.016], gum = [0.05, 0.004, 0.004];
    const N = { n: 0.006, nf: 24 };
    S.ell([0, 1.45, 0], [0.15, 0.11, 0.1], Object.assign({ b: 'hips', c: blk, k: 0.05 }, N));
    S.cap([0, 1.48, 0], [0, 1.98, 0.02], 0.07, 0.09, Object.assign({ b: 'spine', c: blk, k: 0.05 }, N));
    S.ell([0, 2.15, 0], [0.18, 0.16, 0.115], Object.assign({ b: 'chest', c: blk, k: 0.06 }, N));
    for (let i = 0; i < 6; i++) { const y = 1.97 + i * 0.048; S.capM([0.03, y, 0.105], [0.165, y - 0.035, 0.02], 0.016, 0.013, { b: 'chest', c: blk, k: 0.018 }); }
    for (let i = 0; i < 9; i++) S.sph([0, 1.55 + i * 0.09, -0.1 + Math.sin(i * 0.5) * 0.01], 0.024, { b: i < 5 ? 'spine' : 'chest', c: blk, k: 0.02 });
    S.capM([0.06, 2.29, -0.01], [0.29, 2.34, -0.02], 0.06, 0.05, { b: 'chest', c: blk, k: 0.04 });
    S.cap([0, 2.28, 0], [0, 2.53, 0.05], 0.05, 0.043, Object.assign({ b: 'neck', c: blk, k: 0.03 }, N));
    // head + mask
    S.ell([0, 2.66, 0.0], [0.105, 0.15, 0.125], { b: 'head', c: blk, k: 0.04 });
    S.ell([0, 2.74, -0.07], [0.085, 0.13, 0.1], { b: 'head', c: blk, k: 0.04 });
    S.ell([0, 2.635, 0.1], [0.095, 0.125, 0.055], { b: 'head', c: mask, k: 0.03, cw: 2 });
    S.sph([0.06, 2.595, 0.115], 0.032, { b: 'head', c: mask, k: 0.025, cw: 2 });
    S.sph([-0.055, 2.615, 0.12], 0.037, { b: 'head', c: mask, k: 0.025, cw: 2 });
    S.capM([0.015, 2.7, 0.145], [0.075, 2.705, 0.115], 0.021, 0.016, { b: 'head', c: mask, k: 0.02, cw: 2 });
    S.cap([0, 2.675, 0.15], [0.004, 2.605, 0.165], 0.014, 0.019, { b: 'head', c: mask, k: 0.015, cw: 2 });
    S.ell([0, 2.55, 0.1], [0.07, 0.042, 0.065], { b: 'jaw', c: mask, k: 0.03, cw: 2 });
    S.cap([0, 2.53, 0.12], [0, 2.51, 0.14], 0.03, 0.022, { b: 'jaw', c: mask, k: 0.02, cw: 2 });
    S.sphM([0.045, 2.652, 0.152], 0.031, { sub: true, k: 0.014 });
    S.sph([0.05, 2.648, 0.15], 0.028, { sub: true, k: 0.01 });
    S.cap([-0.05, 2.578, 0.148], [0.05, 2.583, 0.148], 0.009, 0.009, { sub: true, k: 0.008 });
    // arms & fingers
    S.capM([0.29, 2.33, -0.02], [0.36, 1.78, 0], 0.05, 0.036, Object.assign({ b: 'uarm#', c: blk, k: 0.03 }, N));
    S.sphM([0.36, 1.78, 0], 0.043, { b: 'farm#', c: blk, k: 0.02 });
    S.capM([0.36, 1.78, 0], [0.4, 1.16, 0.06], 0.038, 0.03, Object.assign({ b: 'farm#', c: blk, k: 0.025 }, N));
    S.ellM([0.405, 1.08, 0.066], [0.034, 0.068, 0.028], { b: 'hand#', c: blk, k: 0.02 });
    for (let f = 0; f < 4; f++) {
      const ox = -0.024 + f * 0.016, oz = (f - 1.5) * 0.012, L = f === 1 || f === 2 ? 0.3 : 0.24;
      S.capM([0.405 + ox, 1.03, 0.066 + oz], [0.4 + ox * 1.6, 1.03 - L, 0.09 + oz * 1.8], 0.011, 0.006, { b: 'fing#', c: blk, k: 0.008 });
      S.capM([0.4 + ox * 1.6, 1.03 - L + 0.05, 0.09 + oz * 1.8], [0.4 + ox * 1.7, 1.03 - L - 0.03, 0.1 + oz * 1.8], 0.006, 0.0015, { b: 'fing#', c: claw, k: 0.004, cw: 2 });
    }
    S.capM([0.375, 1.06, 0.07], [0.35, 0.92, 0.12], 0.01, 0.005, { b: 'hand#', c: blk, k: 0.008 });
    // legs
    S.capM([0.11, 1.42, 0], [0.13, 0.78, 0.02], 0.068, 0.043, Object.assign({ b: 'thigh#', c: blk, k: 0.04 }, N));
    S.sphM([0.13, 0.78, 0.03], 0.048, { b: 'shin#', c: blk, k: 0.02 });
    S.capM([0.13, 0.78, 0.02], [0.14, 0.12, -0.05], 0.04, 0.028, Object.assign({ b: 'shin#', c: blk, k: 0.03 }, N));
    S.capM([0.14, 0.08, -0.07], [0.15, 0.03, 0.17], 0.038, 0.024, { b: 'foot#', c: blk, k: 0.02 });
    for (let t = -1; t <= 1; t++) S.capM([0.15 + t * 0.022, 0.03, 0.16], [0.15 + t * 0.035, 0.01, 0.31], 0.012, 0.006, { b: 'foot#', c: claw, k: 0.008 });
    const mat = G.mat({ vertexColors: true, roughness: 0.42, transparent: true, opacity: 1 });
    const m = S.build({ h: G.set.q === 0 ? 0.02 : 0.0135, mat, ao: true });
    // eyes: deep glossy black
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.03, metalness: 0.2, transparent: true });
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.027, 14, 10), eyeM); e.scale.set(1, 1.15, 0.8); G.attach(m, 'head', e, [s * 0.045, 2.652, 0.142]); }
    // needle teeth (upper on head, lower on jaw)
    const toothM = new THREE.MeshStandardMaterial({ color: 0x8c8470, roughness: 0.4, transparent: true });
    const tu = new GB(), tl = new GB();
    for (let i = 0; i < 13; i++) { const x = -0.048 + i * 0.008; const L = 0.02 + Math.random() * 0.018; tu.add(new THREE.ConeGeometry(0.0035, L, 4), G.M(x, 2.578 - L / 2, 0.138 - Math.abs(x) * 0.4, Math.PI, 0, 0)); tl.add(new THREE.ConeGeometry(0.0035, L, 4), G.M(x, 2.585 + L / 2 - 0.02, 0.135 - Math.abs(x) * 0.4)); }
    const tuM = new THREE.Mesh(tu.build({ colors: false }), toothM); G.attach(m, 'head', tuM, [0, 0, 0]); tuM.position.copy(m.userData.rest.head).negate();
    const tlM = new THREE.Mesh(tl.build({ colors: false }), toothM); G.attach(m, 'jaw', tlM, [0, 0, 0]); tlM.position.copy(m.userData.rest.jaw).negate();
    const mouthM = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0x0a0000, transparent: true })); mouthM.scale.set(1, 0.7, 0.8); G.attach(m, 'head', mouthM, [0, 2.575, 0.1]);
    // hanging strands
    const strandMat = G.mat({ color: 0x050506, roughness: 0.7, side: THREE.DoubleSide, transparent: true });
    strandMat.onBeforeCompile = (sh) => { G.fogInject(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float fogTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n float sw = uv.y * uv.y; transformed.x += sin(fogTime * 2.3 + position.y * 9.0 + position.x * 13.0) * 0.035 * sw; transformed.z += cos(fogTime * 1.9 + position.y * 7.0) * 0.03 * sw;'); };
    strandMat.customProgramCacheKey = () => 'strand';
    const anchors = { chest: [[0.2, 2.33, 0], [-0.2, 2.33, 0], [0, 2.3, -0.1], [0.12, 2.2, -0.1], [-0.12, 2.2, -0.1], [0, 2.05, -0.1]], uarmL: [[0.31, 2.15, 0], [0.33, 1.95, 0]], uarmR: [[-0.31, 2.15, 0], [-0.33, 1.95, 0]], farmL: [[0.37, 1.65, 0], [0.38, 1.45, 0.02]], farmR: [[-0.37, 1.65, 0], [-0.38, 1.45, 0.02]], hips: [[0.12, 1.45, -0.06], [-0.12, 1.45, -0.06], [0, 1.4, -0.09]], head: [[0, 2.76, -0.12], [0.06, 2.7, -0.1], [-0.06, 2.7, -0.1]], thighL: [[0.14, 1.2, 0]], thighR: [[-0.14, 1.2, 0]] };
    for (const bn in anchors) {
      const b = new GB(); const rest = m.userData.rest[bn];
      for (const a of anchors[bn]) for (let k = 0; k < 6; k++) {
        const L = 0.18 + Math.random() * (bn === 'head' ? 0.55 : 0.4), w = 0.012 + Math.random() * 0.02;
        const x0 = a[0] + (Math.random() - 0.5) * 0.08, z0 = a[2] + (Math.random() - 0.5) * 0.08, y0 = a[1] + (Math.random() - 0.5) * 0.05;
        const pg = new THREE.PlaneGeometry(w, L, 1, 4); pg.translate(0, -L / 2, 0);
        const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
        b.add(pg, G.M(x0 - rest.x, y0 - rest.y, z0 - rest.z, (Math.random() - 0.5) * 0.4, Math.random() * 3, (Math.random() - 0.5) * 0.3));
      }
      const sm = new THREE.Mesh(b.build({ colors: false }), strandMat); sm.castShadow = true; m.userData.B[bn].add(sm);
    }
    m.userData.mats = [mat, eyeM, toothM, mouthM.material, strandMat];
    return m;
  }
  M.init = function () {
    M.mesh = sculpt(); M.B = M.mesh.userData.B;
    M.obj = new THREE.Group(); M.obj.add(M.mesh); M.obj.visible = false; G.scene.add(M.obj);
    M.rest = {}; for (const k in M.B) M.rest[k] = M.B[k].position.clone();
  };
  // ------------- api -------------
  M.appear = function (pos, face, state = 'stand', fade = 0.6) {
    M.pos.copy(pos); M.pos.y = 0; M.obj.position.copy(M.pos);
    if (face) M.yaw = Math.atan2(face.x - pos.x, face.z - pos.z);
    M.obj.rotation.y = M.yaw; M.state = state; M.t = 0; M.obj.visible = true; M.opT = 1; if (fade <= 0) M.op = 1; M.fadeRate = fade > 0 ? 1 / fade : 99;
    M.seenT = 0;
  };
  M.vanish = function (fade = 0.8) { M.opT = 0; M.fadeRate = 1 / Math.max(0.05, fade); M.state = M.state === 'hidden' ? 'hidden' : 'fading'; };
  M.hide = function () { M.obj.visible = false; M.op = 0; M.opT = 0; M.state = 'hidden'; };
  M.isVisible = () => M.obj.visible && M.op > 0.05;
  // is it inside the view cone (independent of fog)
  M.inView = function (margin = 0.9) {
    if (!M.isVisible()) return false;
    const cam = G.camera; cam.getWorldPosition(_v1); cam.getWorldDirection(_v2);
    const to = _v3.set(M.pos.x - _v1.x, 1.9 - _v1.y, M.pos.z - _v1.z); const d = to.length(); to.divideScalar(d);
    return to.dot(_v2) > Math.cos((G.camera.fov * 0.5 * G.camera.aspect * DEG) * margin) * 0.92 && to.dot(_v2) > 0.5;
  };
  M.lookedAt = function (cosMin = 0.94) {
    if (!M.isVisible()) return false;
    const cam = G.camera; cam.getWorldPosition(_v1); cam.getWorldDirection(_v2);
    const to = _v3.set(M.pos.x - _v1.x, 2.0 - _v1.y, M.pos.z - _v1.z).normalize();
    return to.dot(_v2) > cosMin;
  };
  M.distTo = p => Math.hypot(p.x - M.pos.x, p.z - M.pos.z);
  // ------------- animation -------------
  function pose(dt) {
    const B = M.B, t = G.time, s = M.state;
    for (const k in B) if (k !== 'hips') B[k].rotation.set(0, 0, 0);
    B.hips.rotation.set(0, 0, 0); B.hips.position.copy(M.rest.hips);
    let jaw = 0;
    if (s === 'stand' || s === 'fading' || s === 'watch') {
      const tw = M.twitch || 0;
      B.spine.rotation.x = 0.12 + Math.sin(t * 0.7) * 0.02; B.chest.rotation.x = 0.1;
      B.neck.rotation.x = -0.15; B.head.rotation.z = Math.sin(t * 0.31) * 0.25 + tw * 0.6; B.head.rotation.y = Math.sin(t * 0.17) * 0.15;
      B.head.rotation.x = 0.1 + tw * 0.2;
      for (const sd of ['L', 'R']) { const k = sd === 'L' ? 1 : -1; B['uarm' + sd].rotation.z = k * 0.04; B['uarm' + sd].rotation.x = 0.06; B['fing' + sd].rotation.x = 0.25 + Math.max(0, Math.sin(t * 7 + k)) ** 8 * 0.4; B['farm' + sd].rotation.x = -0.12; }
      B.hips.position.y += Math.sin(t * 0.9) * 0.01;
      if (Math.random() < dt * 0.25) M.twitch = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5);
      M.twitch = (M.twitch || 0) * Math.exp(-dt * 3);
    } else if (s === 'creep' || s === 'run' || s === 'chase') {
      const run = s !== 'creep';
      const ph = M.phase, sn = Math.sin(ph * TAU), cs = Math.cos(ph * TAU);
      B.spine.rotation.x = run ? 0.55 : 0.3; B.chest.rotation.x = run ? 0.3 : 0.18; B.neck.rotation.x = run ? -0.65 : -0.35; B.head.rotation.x = run ? -0.25 : -0.1;
      B.thighL.rotation.x = -sn * (run ? 0.9 : 0.5); B.thighR.rotation.x = sn * (run ? 0.9 : 0.5);
      B.shinL.rotation.x = Math.max(0, -cs) * (run ? 1.6 : 0.9); B.shinR.rotation.x = Math.max(0, cs) * (run ? 1.6 : 0.9);
      if (run) { B.uarmL.rotation.x = -1.1 + sn * 0.5; B.uarmR.rotation.x = -1.1 - sn * 0.5; B.farmL.rotation.x = -0.5; B.farmR.rotation.x = -0.5; B.uarmL.rotation.z = 0.25; B.uarmR.rotation.z = -0.25; B.fingL.rotation.x = -0.4; B.fingR.rotation.x = -0.4; }
      else { B.uarmL.rotation.x = sn * 0.25 - 0.2; B.uarmR.rotation.x = -sn * 0.25 - 0.2; B.fingL.rotation.x = 0.3; B.fingR.rotation.x = 0.3; }
      B.hips.position.y += -Math.abs(cs) * (run ? 0.12 : 0.04) - (run ? 0.18 : 0.06);
      B.hips.rotation.y = sn * 0.12; B.head.rotation.z = Math.sin(t * 9) * (run ? 0.12 : 0.03);
      jaw = run ? 0.25 + Math.sin(t * 13) * 0.1 : 0;
    } else if (s === 'lunge' || s === 'attack') {
      const k = Math.min(1, M.t * 4);
      B.spine.rotation.x = 0.5 * k; B.chest.rotation.x = 0.25 * k; B.neck.rotation.x = -0.75 * k; B.head.rotation.x = -0.35 * k; B.head.rotation.z = 0.35 * k;
      B.uarmL.rotation.set(-1.5 * k, 0, 0.75 * k); B.uarmR.rotation.set(-1.5 * k, 0, -0.75 * k); B.farmL.rotation.x = -0.25 * k; B.farmR.rotation.x = -0.25 * k;
      B.fingL.rotation.x = -0.6 * k + Math.sin(t * 20) * 0.1; B.fingR.rotation.x = -0.6 * k + Math.sin(t * 21) * 0.1;
      B.thighL.rotation.x = -0.5 * k; B.shinL.rotation.x = 0.8 * k; B.thighR.rotation.x = 0.3 * k; B.hips.position.y -= 0.3 * k;
      jaw = 0.95 * k + Math.sin(t * 30) * 0.05;
    } else if (s === 'recoil') {
      const k = Math.min(1, M.t * 5);
      B.spine.rotation.x = -0.25 * k; B.neck.rotation.x = 0.3 * k; B.head.rotation.y = 0.9 * k; B.head.rotation.z = -0.4 * k;
      B.uarmL.rotation.set(-2.3 * k, 0, -0.5 * k); B.uarmR.rotation.set(-2.1 * k, 0, 0.6 * k); B.farmL.rotation.x = -1.6 * k; B.farmR.rotation.x = -1.5 * k;
      B.fingL.rotation.x = 0.8 * k; B.fingR.rotation.x = 0.8 * k;
      jaw = 0.6 * k;
    }
    M.jaw = damp(M.jaw, jaw, 12, dt);
    B.jaw.rotation.x = M.jaw;
  }
  M.update = function (dt) {
    if (!M.obj) return;
    M.t += dt;
    M.op = M.opT > M.op ? Math.min(M.opT, M.op + dt * (M.fadeRate || 2)) : Math.max(M.opT, M.op - dt * (M.fadeRate || 2));
    if (M.state === 'fading' && M.op <= 0.01) M.hide();
    if (!M.obj.visible) return;
    const mats = M.mesh.userData.mats; for (const m of mats) { m.opacity = M.op; m.depthWrite = M.op > 0.95; }
    // locomotion toward target
    if (M.target && (M.state === 'creep' || M.state === 'run' || M.state === 'chase')) {
      const dx = M.target.x - M.pos.x, dz = M.target.z - M.pos.z, d = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz); M.yaw += angDiff(M.yaw, want) * Math.min(1, dt * 6);
      const sp = M.state === 'creep' ? 1.3 : (M.runSpeed || 8.5);
      if (d > 0.4) { M.pos.x += Math.sin(M.yaw) * sp * dt; M.pos.z += Math.cos(M.yaw) * sp * dt; }
      M.phase = (M.phase + dt * sp / (M.state === 'creep' ? 1.6 : 2.4)) % 1;
      if (M.state !== 'creep' && Math.random() < dt * 4 && G.audio.ready) G.audio.play('step' + ((Math.random() * 4) | 0), { pos: M.pos.clone(), vol: 1.4, rate: 0.6 });
    } else if (M.face) { const want = Math.atan2(M.face.x - M.pos.x, M.face.z - M.pos.z); M.yaw += angDiff(M.yaw, want) * Math.min(1, dt * 3); }
    if (M.state === 'recoil') { M.pos.x -= Math.sin(M.yaw) * dt * 3 * Math.max(0, 1 - M.t); M.pos.z -= Math.cos(M.yaw) * dt * 3 * Math.max(0, 1 - M.t); }
    M.obj.position.copy(M.pos); M.obj.rotation.y = M.yaw;
    pose(dt);
  };
  G.onUpdate(dt => M.update(dt), 30);
})();
