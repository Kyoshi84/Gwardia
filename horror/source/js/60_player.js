// ============================================================================
// PLAYER: first-person controller (seat on the wagon / walking), body you can
// see when looking down, hands on the reins, torch, interaction ray.
// ============================================================================
(function () {
  const P = G.player = { mode: 'cine', yaw: 0, pitch: 0, pos: new V3(), vel: new V3(), roll: 0, bob: 0, stepPh: 0, drunk: 0.6, lookYawLimit: 2.7, canMove: true, speedMul: 1, eye: 1.7 };
  const cam = G.camera;
  const ray = new THREE.Raycaster();
  let body, fistL, fistR, reins, reinPts;
  P.init = function () {
    // body seen when looking down (head + arms hidden)
    body = G.makeBorubar(); P.body = body; G.scene.add(body);
    const B = body.userData.B; B.head.scale.setScalar(0.001);
    for (const s of ['L', 'R']) B['uarm' + s].scale.setScalar(0.001);
    body.traverse(o => { if (o.isMesh && o !== body) o.visible = o === body.userData.plate; });
    body.visible = false;
    fistL = G.makeFist(); fistR = G.makeFist(); fistL.castShadow = fistR.castShadow = true;
    fistR.scale.x = -1;
    G.scene.add(fistL); G.scene.add(fistR); fistL.visible = fistR.visible = false;
    // reins: two thin ribbons hand -> bit, updated every frame
    reinPts = new Float32Array(2 * 13 * 2 * 3);
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(reinPts, 3));
    const idx = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const a = r * 26 + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    rg.setIndex(idx);
    reins = new THREE.Mesh(rg, G.mat({ color: 0x2a1a0e, roughness: 0.7, side: THREE.DoubleSide })); reins.frustumCulled = false; G.scene.add(reins); reins.visible = false;
    // torch (viewmodel)
    P.torch = makeTorch();
  };
  function makeTorch() {
    const g = new THREE.Group();
    const stick = new GB(); stick.tube([new V3(0, -0.45, 0), new V3(0.005, 0, 0), new V3(0, 0.12, 0)], [0.022, 0.024, 0.03], 7, () => [0.5, 0.4, 0.3]);
    stick.add(new THREE.CylinderGeometry(0.045, 0.035, 0.12, 8), G.M(0, 0.16, 0), [0.15, 0.1, 0.06]);
    const sm = new THREE.Mesh(stick.build(), G.mat({ map: G.tex.wood, vertexColors: true, roughness: 0.9 })); g.add(sm);
    const flames = [];
    for (let i = 0; i < 3; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.flame, color: i ? 0xff8a30 : 0xffd080, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); f.position.y = 0.28 + i * 0.03; g.add(f); flames.push(f); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.glow, color: 0xff7a2a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.25, fog: false })); halo.scale.set(1.4, 1.4, 1); halo.position.y = 0.3; g.add(halo);
    const light = new THREE.PointLight(0xff8c3a, 0, 13, 1.5); light.position.y = 0.35; light.castShadow = G.set.q >= 2; light.shadow.mapSize.set(512, 512); light.shadow.bias = -0.003; light.shadow.camera.near = 0.2; light.shadow.camera.far = 14; g.add(light);
    // embers
    const embers = []; for (let i = 0; i < 10; i++) { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.glow, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); e.scale.setScalar(0.02); e.userData = { t: Math.random(), v: new V3() }; g.add(e); embers.push(e); }
    g.visible = false; G.scene.add(g);
    return { g, flames, halo, light, embers, have: false, drawn: false, lit: false, fuel: 1, burn: 1 / 150, sway: new V3(), snd: null, k: 0 };
  }
  // ------------------------------------------------------------------
  P.setMode = function (m) {
    P.mode = m;
    const seat = m === 'seat';
    body.visible = seat || m === 'walk';
    fistL.visible = seat; fistR.visible = seat && !(P.torch.drawn);
    reins.visible = seat && G.wagon.shafts.visible && G.horse && G.horse.g.visible;
    if (m === 'walk') { P.pitch = clamp(P.pitch, -1.2, 1.2); }
  };
  P.placeAt = function (pos, yaw) { P.pos.copy(pos); P.pos.y = 0; P.yaw = yaw; P.pitch = 0; };
  // world yaw of the seat (wagon heading); seat mode yaw is relative to it
  P.seatYaw = () => G.wagon.root.rotation.y;
  P.lookDir = (out = new V3()) => G.camera.getWorldDirection(out);
  P.feet = () => P.mode === 'seat' ? G.wagon.seat.getWorldPosition(new V3()).setY(0) : P.pos;
  // ------------------------------------------------------------------
  P.update = function (dt) {
    const I = G.input, sens = 0.0022 * G.set.sens;
    const D = G.drowsy || { nod: 0, level: 0 };
    if (P.mode === 'seat' || P.mode === 'walk') {
      if (P.lookEnabled !== false) { P.yaw -= I.mdx * sens; P.pitch -= I.mdy * sens; }
      P.pitch = clamp(P.pitch, -1.35, 1.25);
    }
    const t = G.time;
    P.drunkSway = Math.sin(t * 0.37) * 0.02 + Math.sin(t * 0.61 + 1) * 0.012;
    if (P.mode === 'seat') {
      P.yaw = clamp(P.yaw, -P.lookYawLimit, P.lookYawLimit);
      const W = G.wagon; W.seat.updateWorldMatrix(true, false);
      W.seat.getWorldPosition(cam.position);
      const sway = W.speed * 0.006;
      cam.position.y += Math.sin(t * 4.2 * (0.5 + W.speed * 0.3)) * sway + (W.shake || 0) * (Math.random() - 0.5) * 0.05;
      cam.quaternion.setFromEuler(new THREE.Euler(P.pitch - (D.nod || 0) + (W.shake || 0) * (Math.random() - 0.5) * 0.03, P.seatYaw() + P.yaw + Math.PI, P.drunk * P.drunkSway + G.wagon.body.rotation.z * 0.6 + (P.rollExtra || 0), 'YXZ'));
      // body under the camera
      W.seat.getWorldPosition(body.position); body.position.y -= 1.64; body.rotation.set(0, P.seatYaw(), 0);
      body.translateZ(-0.12);
      G.pose.reset(body); body.userData.B.head.scale.setScalar(0.001); body.userData.B.chest.scale.setScalar(0.001); G.pose.sit(body, 1);
      body.userData.B.hips.rotation.x = -0.08;
      // hands on the reins, resting on the knees
      const f = W.front; fistL.position.set(-0.42, 1.52, 0.86); fistR.position.set(-0.02, 1.5, 0.88);
      const tug = (P.tug || 0) * 0.12;
      fistL.position.z -= tug; fistR.position.z -= tug; fistL.position.y += tug * 0.6; fistR.position.y += tug * 0.6;
      f.localToWorld(fistL.position); f.localToWorld(fistR.position);
      const q = f.getWorldQuaternion(_q1);
      fistL.quaternion.copy(q).multiply(new Q().setFromEuler(new THREE.Euler(0.35, 0.25, 0.2))); fistR.quaternion.copy(q).multiply(new Q().setFromEuler(new THREE.Euler(0.35, -0.2, -0.2)));
      P.tug = Math.max(0, (P.tug || 0) - dt * 2);
      updateReins();
    } else if (P.mode === 'walk') {
      // movement
      const fw = (I.keys.KeyW || I.keys.ArrowUp ? 1 : 0) - (I.keys.KeyS || I.keys.ArrowDown ? 1 : 0);
      const st = (I.keys.KeyD || I.keys.ArrowRight ? 1 : 0) - (I.keys.KeyA || I.keys.ArrowLeft ? 1 : 0);
      const run = I.keys.ShiftLeft || I.keys.ShiftRight;
      const spd = (run ? 3.1 : 1.65) * P.speedMul * (P.canMove ? 1 : 0);
      const dir = new V3();
      dir.set(Math.sin(P.yaw) * fw - Math.cos(P.yaw) * st, 0, Math.cos(P.yaw) * fw + Math.sin(P.yaw) * st);
      if (dir.lengthSq() > 1) dir.normalize();
      // drunk drift
      dir.x += Math.sin(t * 0.7) * 0.12 * P.drunk * (fw || st ? 1 : 0); dir.z += Math.cos(t * 0.53) * 0.08 * P.drunk * (fw || st ? 1 : 0);
      P.vel.x = damp(P.vel.x, dir.x * spd, 8, dt); P.vel.z = damp(P.vel.z, dir.z * spd, 8, dt);
      const nx = P.pos.x + P.vel.x * dt, nz = P.pos.z + P.vel.z * dt;
      P.pos.x = nx; P.pos.z = nz;
      // collisions: trees, wagon, horse
      for (const c of G.world.colliders) { const dx = P.pos.x - c.x, dz = P.pos.z - c.z, rr = c.r + 0.3; const d2 = dx * dx + dz * dz; if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); P.pos.x = c.x + dx / d * rr; P.pos.z = c.z + dz / d * rr; } }
      const wc = G.wagon.root.visible ? G.wagon.collide(P.pos, 0.3) : null; if (wc) { P.pos.x = wc.x; P.pos.z = wc.z; }
      if (P.extraCollide) P.extraCollide(P.pos);
      const sp = Math.hypot(P.vel.x, P.vel.z);
      const prevPh = P.stepPh; P.stepPh += dt * sp * 0.95;
      if (Math.floor(P.stepPh) !== Math.floor(prevPh) && sp > 0.4) { G.audio.play('step' + ((Math.random() * 4) | 0), { pos: P.pos.clone(), vol: run ? 0.7 : 0.45, jit: 0.15, rev: 0.15 }); G.emit('step'); }
      const bob = Math.sin(P.stepPh * Math.PI) * 0.035 * Math.min(1, sp / 1.6);
      cam.position.set(P.pos.x, P.eye + Math.abs(bob) - 0.02 - (D.nod || 0) * 0.1, P.pos.z);
      P.roll = damp(P.roll, P.drunk * P.drunkSway * 1.5 + Math.sin(P.stepPh * Math.PI) * 0.01 + (P.rollExtra || 0), 4, dt);
      cam.quaternion.setFromEuler(new THREE.Euler(P.pitch - (D.nod || 0), P.yaw + Math.PI, P.roll, 'YXZ'));
      // body: walks along, a bit behind the eye
      body.position.set(P.pos.x - Math.sin(P.yaw) * 0.18, 0, P.pos.z - Math.cos(P.yaw) * 0.18); body.rotation.set(0, P.yaw, 0);
      G.pose.reset(body); body.userData.B.head.scale.setScalar(0.001); body.userData.B.chest.scale.setScalar(0.001);
      G.pose.walk(body, P.stepPh * 0.5, Math.min(1, sp / 1.4));
      P.speed = sp;
    }
    // torch viewmodel (walk + seat)
    updateTorch(dt);
    // interaction ray
    updateInteract();
  };
  function updateReins() {
    const H = G.horse; reins.visible = P.mode === 'seat' && !!H && G.wagon.shafts.visible && H.g.visible && H.g.parent === G.wagon.horseMount; if (!reins.visible) return;
    const bit = H.bit.getWorldPosition(_v1);
    for (let r = 0; r < 2; r++) {
      const hand = (r ? fistR : fistL).localToWorld(_v2.set(0, 0, 0.05));
      const side = new V3(r ? 0.12 : -0.12, 0, 0).applyQuaternion(G.wagon.root.quaternion);
      const tip = bit.clone().add(side);
      for (let i = 0; i <= 12; i++) {
        const u = i / 12; const p = hand.clone().lerp(tip, u); p.y -= Math.sin(u * Math.PI) * (0.22 - (P.tug || 0) * 0.2);
        const o = (r * 13 + i) * 6;
        const w = 0.012; const n = new V3(0, 1, 0);
        reinPts[o] = p.x - n.x * w; reinPts[o + 1] = p.y - w; reinPts[o + 2] = p.z;
        reinPts[o + 3] = p.x + n.x * w; reinPts[o + 4] = p.y + w; reinPts[o + 5] = p.z;
      }
    }
    reins.geometry.attributes.position.needsUpdate = true; reins.geometry.computeBoundingSphere();
  }
  // ------------------------------------------------------------------
  P.drawTorch = function (on) {
    const T = P.torch; if (!T.have) return false;
    T.drawn = on; if (on && !T.lit && T.fuel > 0) { /* still unlit */ }
    if (P.mode === 'seat') fistR.visible = !on;
    if (on) G.audio.play('ignite', { vol: T.lit ? 0.15 : 0.0 });
    return true;
  };
  P.lightTorch = function () {
    const T = P.torch; T.lit = true; T.k = 0; if (T.fuel <= 0.02) T.fuel = 1;
    G.audio.play('ignite', { vol: 0.8 });
  };
  P.douse = function (why) { const T = P.torch; if (!T.lit) return; T.lit = false; G.audio.play('gust', { vol: 0.4 }); G.emit('torchOut', why); };
  function updateTorch(dt) {
    const T = P.torch, g = T.g;
    const show = T.have && T.drawn && (P.mode === 'walk' || P.mode === 'seat');
    g.visible = show;
    const target = show && T.lit ? 1 : 0;
    T.k = damp(T.k, target, 6, dt);
    if (show) {
      // viewmodel: lower right of the view, lagging behind camera motion
      const off = new V3(0.24, -0.33 + (P.torchRaise || 0) * 0.12, -0.5);
      const sway = T.sway; sway.x = damp(sway.x, G.input.mdx * 0.0006, 10, dt); sway.y = damp(sway.y, -G.input.mdy * 0.0006, 10, dt);
      off.x -= sway.x; off.y -= sway.y; off.y += Math.sin(P.stepPh * Math.PI * 2) * 0.012;
      g.position.copy(off).applyQuaternion(cam.quaternion).add(cam.position);
      g.quaternion.copy(cam.quaternion).multiply(new Q().setFromEuler(new THREE.Euler(0.15, 0, -0.25)));
      if (P.mode === 'walk' || P.mode === 'seat') { fistR.visible = true; fistR.position.copy(new V3(0.24, -0.38, -0.5).sub(new V3(sway.x, sway.y, 0)).applyQuaternion(cam.quaternion).add(cam.position)); fistR.quaternion.copy(cam.quaternion).multiply(new Q().setFromEuler(new THREE.Euler(-1.4, 0.1, -0.25))); }
    } else if (P.mode === 'walk') fistR.visible = false;
    // burn
    if (T.lit && show) {
      T.fuel -= dt * T.burn * (P.fastBurn ? 3 : 1);
      if (T.fuel <= 0) { T.fuel = 0; T.lit = false; G.emit('torchOut', 'fuel'); }
    }
    const lowK = T.lit ? clamp(T.fuel * 5, 0.25, 1) : 0;
    const fl = 0.85 + 0.12 * Math.sin(G.time * 15) + 0.08 * Math.sin(G.time * 27 + 2) + (Math.random() - 0.5) * 0.1;
    T.light.intensity = 2.4 * T.k * fl * lowK * (P.torchGutter ? 0.4 + Math.random() * 0.5 : 1);
    T.light.visible = T.k > 0.01;
    T.flames.forEach((f, i) => { const s = (0.12 + i * 0.02) * T.k * lowK * fl; f.scale.set(s, s * 2.2, 1); f.material.rotation = Math.sin(G.time * 3 + i) * 0.15; f.visible = T.k > 0.02; });
    T.halo.material.opacity = 0.22 * T.k * lowK;
    for (const e of T.embers) { const u = e.userData; u.t += dt * (0.8 + Math.random() * 0.4); if (u.t > 1) { u.t = 0; e.position.set((Math.random() - 0.5) * 0.06, 0.3, (Math.random() - 0.5) * 0.06); u.v.set((Math.random() - 0.5) * 0.3, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 0.3); } e.position.addScaledVector(u.v, dt); e.material.opacity = (1 - u.t) * T.k * lowK; }
    if (T.k > 0.02) { T.light.getWorldPosition(G.fogU.fogL1p.value); G.fogU.fogL1c.value.setRGB(1, 0.5, 0.2).multiplyScalar(0.012 * T.k * lowK * fl); }
    else G.fogU.fogL1c.value.setRGB(0, 0, 0);
    // crackle loop
    if (G.audio.ready) {
      if (T.k > 0.05 && !T.snd) T.snd = G.audio.play('torch', { loop: true, vol: 0, follow: T.g, off: new V3(0, 0.3, 0), ref: 0.6 });
      if (T.snd) { T.snd.vol(0.35 * T.k * lowK, 0.1); if (T.k < 0.02) { T.snd.stop(); T.snd = null; } }
    }
  }
  P.torchLight = () => P.torch.k * (P.torch.lit ? clamp(P.torch.fuel * 5, 0.25, 1) : 0);
  // ------------------------------------------------------------------
  P.hover = null;
  const prompt = G.$('prompt'), dot = G.$('dot');
  function updateInteract() {
    let hov = null;
    if ((P.mode === 'seat' || P.mode === 'walk') && P.interactEnabled !== false) {
      ray.setFromCamera({ x: 0, y: 0 }, cam); ray.far = 4.2; const lim0 = P.mode === 'seat' ? 3.4 : 2.6;
      const hits = ray.intersectObjects(G.inter.meshes(), false);
      for (const h of hits) { const d = G.inter.resolve(h.object); if (d && h.distance < (d.range || lim0)) { hov = d; break; } }
    }
    P.hover = hov;
    dot.classList.toggle('on', !!hov);
    if (hov) { prompt.innerHTML = hov.name + '<kbd>' + (hov.key || 'E') + '</kbd>'; prompt.classList.add('on'); }
    else prompt.classList.remove('on');
    if (hov && (G.pressed('KeyE') || G.input.clicked)) G.inter.use(hov);
  }
  G.onUpdate(dt => { if (G.state && G.state.running) P.update(dt); }, 40);
})();
