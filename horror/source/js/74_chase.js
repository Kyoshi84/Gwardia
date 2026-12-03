// ============================================================================
// STAGE 7: the chase to the forest edge, the dawn at Carroburg's gate,
// and death by Czarnoki.
// ============================================================================
(function () {
  const S = G.story;
  const CH_LEN = 560;
  // ---------------- Carroburg gate ----------------
  function carroburg() {
    const g = new THREE.Group();
    const stone = G.mat({ map: G.tex.plaster, color: 0x8a8478, roughness: 0.95 });
    const dark = G.mat({ color: 0x0a0806, roughness: 1 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(120, 8, 3), stone); wall.position.set(0, 4, 0); wall.castShadow = true; wall.receiveShadow = true;
    const L = new THREE.Mesh(new THREE.BoxGeometry(56, 8, 3), stone); L.position.set(-32, 4, 0); g.add(L);
    const Rw = L.clone(); Rw.position.x = 32; g.add(Rw);
    const mer = new GB(); for (let x = -60; x <= 60; x += 1.6) if (Math.abs(x) > 5) mer.add(new THREE.BoxGeometry(0.9, 0.9, 3), G.M(x, 8.45, 0));
    g.add(new THREE.Mesh(mer.build({ colors: false }), stone));
    for (const sx of [-1, 1]) { const tw = new THREE.Mesh(new THREE.BoxGeometry(4, 13, 5), stone); tw.position.set(sx * 5, 6.5, 0.5); tw.castShadow = true; g.add(tw); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4, 4), G.mat({ color: 0x2a1f1a })); roof.position.set(sx * 5, 15, 0.5); roof.rotation.y = Math.PI / 4; g.add(roof); }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 3.2), stone); lintel.position.set(0, 9, 0); g.add(lintel);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), dark); hole.position.set(0, 3.5, -1.2); g.add(hole);
    const bars = new GB(); for (let x = -2.7; x <= 2.7; x += 0.45) bars.add(new THREE.BoxGeometry(0.08, 3, 0.08), G.M(x, 5.6, 1.3)); for (let y = 4.3; y < 7; y += 0.6) bars.add(new THREE.BoxGeometry(6, 0.08, 0.08), G.M(0, y, 1.3));
    g.add(new THREE.Mesh(bars.build({ colors: false }), G.wagon.mats.ironMat));
    for (const sx of [-1, 1]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.5, 2, 6), G.mat({ color: 0x6a0e0a, side: THREE.DoubleSide, roughness: 0.9 })); ban.position.set(sx * 5, 8, 3.05); g.add(ban); ban.userData.wave = true;
      const tg = new THREE.Group(); tg.position.set(sx * 3.4, 3.2, 1.8); g.add(tg);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.flame, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fl.scale.set(0.3, 0.6, 1); tg.add(fl);
      const pl = new THREE.PointLight(0xff8a30, 1.6, 12, 1.6); tg.add(pl); tg.userData.fl = fl; tg.userData.pl = pl; g.userData.torches = (g.userData.torches || []).concat([tg]);
    }
    const guard = G.makeBoss({ coat: [0.28, 0.02, 0.015], cap: [0.02, 0.015, 0.012], hair: [0.08, 0.05, 0.03], ledger: false });
    guard.position.set(-2.6, 0, -3.5); guard.rotation.y = Math.PI + 0.35; g.add(guard);
    const hal = new GB(); hal.add(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), G.M(0, 1.2, 0)); hal.add(new THREE.BoxGeometry(0.03, 0.35, 0.22), G.M(0, 2.3, 0.08)); hal.add(new THREE.ConeGeometry(0.03, 0.3, 4), G.M(0, 2.55, 0));
    const hm = new THREE.Mesh(hal.build({ colors: false }), G.wagon.mats.ironMat); G.attach(guard, 'handR', hm, [-0.34, 0.85, 0.04]); hm.position.y -= 1.0;
    g.userData.guard = guard;
    return g;
  }
  let gate = null;

  // ---------------- chase ----------------
  S.chase = function () {
    S.run('chase', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'chase';
      const W = G.wagon, Wd = G.world, Pl = G.player, Hh = G.horse, M = G.monster, A = G.audio;
      G.fx.dark = 1;
      if (!S.stop) S.wakeLayoutOnly();
      W.setModules(2); S.attachHorse(true); W.lanternOn(true); W.root.visible = true; W.bottle.visible = true;
      W.root.position.set(S.stop.x, 0, S.stop.z); W.root.rotation.y = 0;
      W.s = S.stop.z + W.zf; W.placeOnRoad(W.s);
      const s0 = W.s, sEnd = s0 + CH_LEN;
      Wd.mode = 'roadFrom'; Wd.roadFrom = s0 - 6; Wd.clear = null; Wd.noTreesFrom = sEnd - 60; Wd.seedSalt = 7;
      W.front.getWorldPosition(Wd.focus); Wd.rebuild(); Wd.resetWisps(W.root.position);
      if (gate) G.scene.remove(gate);
      gate = carroburg(); gate.position.set(Wd.roadX(sEnd), 0, sEnd); G.scene.add(gate);
      Wd.envOverride = {}; Wd.envTo('milk', 0); W.scatterMul = 1;
      Pl.setMode('seat'); Pl.yaw = 0; Pl.pitch = 0; Pl.lookYawLimit = 2.95;
      Pl.torch.have = true; Pl.torch.fuel = 1; Pl.torch.burn = 1 / 400; Pl.drawTorch(true); Pl.torch.lit = true; Pl.torch.k = 1;
      Hh.mode = 'gallop'; Hh.restless = 0; W.speed = 0;
      Wd.placeHandTrees(s0 + 35, 25);
      A.target.drone = 0.8; A.target.dread = 0.6; A.target.wind = 0.6;
      const rumble = A.play('rumble', { loop: true, vol: 0.5, follow: W.body, off: new V3(0, 0.4, 1.5), ref: 2, rate: 1.4 });
      S.cleanup = () => { rumble && rumble.stop(0.3); Pl.lookYawLimit = 2.7; Pl.torch.burn = 1 / 150; Wd.envOverride = {}; };
      const C = { attack: null, n: 0, next: G.time + 11, boost: 0, cd: 0, done: false, side: 1, lastSay: 0 };
      S.chaseState = C;
      S.tick = (dt) => {
        const p = (W.s - s0) / CH_LEN;
        // whip: W
        C.cd -= dt;
        if ((G.pressed('KeyW') || G.pressed('ArrowUp')) && C.cd <= 0) { C.cd = 3.5; C.boost = 2; A.play('whinny', { pos: Hh.bit.getWorldPosition(new V3()), vol: 0.9 }); G.say('b', pick(['Wio! WIO!', 'Dawaj, koniku! Dawaj!', 'Szybciej, do cholery!']), { prio: 0, comment: true }); Pl.tug = 1; }
        C.boost = Math.max(0, C.boost - dt);
        const target = C.done && p > 0.9 ? 1.2 : (C.boost > 0 ? 9 : 7);
        W.speed = damp(W.speed, p >= 0.965 ? 0 : target, p > 0.9 ? 0.7 : 1.2, dt);
        W.rough = 2.2; W.shake = 0.25 + (C.attack ? 0.2 : 0);
        S.driveTick(dt);
        Wd.updateHandTrees(dt, G.camera.position, 1.3);
        for (const t of Wd.handTrees) if (t.visible && t.position.z < W.s - 25 && t.position.z + 250 < sEnd - 70) { t.position.z += 250; t.position.x = Wd.roadX(t.position.z) + t.userData.side * (Wd.roadW / 2 + 5.4); }
        // fog lifts, dawn comes
        if (p < 0.55) Wd.envOverride = { dens: lerp(0.12, 0.07, p / 0.55) };
        else { Wd.envOverride = {}; Wd.envMix('milk', 'dawn', smooth((p - 0.55) / 0.4)); }
        if (gate) gate.userData.torches.forEach(t => { const f = 0.85 + Math.random() * 0.3; t.userData.pl.intensity = 1.6 * f; t.userData.fl.scale.set(0.3, 0.6 * f, 1); });
        if (Math.random() < dt * 1.5) A.play('creak' + ((Math.random() * 5) | 0), { follow: W.body, off: new V3(0, 1, 2), vol: 0.4 });
        // ---- attacks ----
        // looking back for too long: it leaps at you from the front, over the horse
        const back = G.camera.getWorldDirection(new V3()).dot(new V3(Math.sin(W.yaw), 0, Math.cos(W.yaw))) < -0.25;
        C.lookBack = back && !C.jump ? (C.lookBack || 0) + dt : Math.max(0, (C.lookBack || 0) - dt * 2);
        if (!C.jump && C.lookBack > 3.2 && (C.jumps || 0) < 2 && G.time > (C.jumpCd || 0) && p > 0.08 && p < 0.85) startJump(C);
        if (C.jump) { runJump(C, dt); return; }
        if (!C.done && !C.attack && G.time > C.next && p < 0.8) startAttack(C);
        if (C.attack) runAttack(C, dt);
        if (!C.done && (C.n >= 6 || p >= 0.8) && !C.attack) { C.done = true; finalWatch(sEnd); }
        G.fx.fear = damp(G.fx.fear, C.attack ? 0.75 : 0.25 * (1 - p), 3, dt);
        A.target.dread = C.done ? 0.1 : 0.6; A.target.drone = C.done ? 0.2 : 0.8;
        if (p >= 0.965 && W.speed < 0.15 && !C.ended) { C.ended = true; S.ending(); }
      };
      // go!
      G.audio.play('whinny', { pos: Hh.bit.getWorldPosition(new V3()), vol: 1.2 });
      S.fade(0, 0.6);
      await S.line('b', 'WIO! Gnaj, koniu! GNAJ!');
      G.hint('<kbd>W</kbd> – popędź konia. Gdy to coś się zbliży – <b>spójrz na nie z ogniem</b>.', 8);
      await S.wait(3);
      await S.line('b', 'Jest droga! Skąd tu droga? Nieważne! Jedziemy!');
    });
  };
  function startAttack(C) {
    const W = G.wagon, M = G.monster, A = G.audio;
    C.n++; C.side = -C.side;
    const back = W.root.localToWorld(new V3(C.side * 3.5, 0, -18));
    M.appear(back, W.seat.getWorldPosition(new V3()), 'chase', 0.4);
    M.runSpeed = W.speed + 4; M.target = new V3();
    C.attack = { t: 0, grab: 0, phase: 'approach' };
    A.play('growl', { pos: back.clone().setY(2), vol: 1.4 });
    A.play('clicks', { pos: back.clone().setY(2.5), vol: 1.2 });
    setTimeout(() => { if (S.stage === 'chase' && C.attack) G.say('b', C.side > 0 ? pick(['Z PRAWEJ! Z prawej idzie!', 'Po prawej! Biegnie!']) : pick(['Z LEWEJ! Z lewej!', 'Lewa strona! Szybkie jest!']), { prio: 1 }); }, 900);
  }
  function runAttack(C, dt) {
    const W = G.wagon, M = G.monster, Pl = G.player, A = G.audio, a = C.attack;
    a.t += dt;
    const beside = W.root.localToWorld(new V3(C.side * 1.7, 0, W.zf + 0.2));
    if (a.phase !== 'repelled') { if (!M.target) M.target = new V3(); M.target.copy(beside); }
    const d = M.distTo(beside);
    M.runSpeed = W.speed + (d > 3 ? 5 : d * 1.2);
    const seat = W.seat.getWorldPosition(new V3());
    const dSeat = Math.hypot(M.pos.x - seat.x, M.pos.z - seat.z);
    if (a.phase === 'approach' && dSeat < 2.6) { a.phase = 'reach'; M.state = 'lunge'; M.t = 0; M.face = seat; A.play('screech', { pos: M.pos.clone().setY(2.5), vol: 1.2 }); }
    if (a.phase === 'reach') {
      // keep pace beside the seat
      M.pos.lerp(beside, Math.min(1, dt * 6)); M.yaw += angDiff(M.yaw, Math.atan2(seat.x - M.pos.x, seat.z - M.pos.z)) * Math.min(1, dt * 8);
      a.grab += dt;
      G.fx.fear = 1;
    }
    const torch = Pl.torchLight();
    if (M.lookedAt(0.88) && torch > 0.4 && dSeat < 4.5 && a.phase !== 'repelled') {
      a.phase = 'repelled'; S.repel(); M.state = 'recoil'; M.t = 0;
      G.say('b', pick(['Ognia chcesz?! MASZ OGNIA!', 'Precz od mojego wozu!', 'Nie dziś, bydlaku! Nie dziś!', 'Jeszcze raz! No chodź! ...Nie, nie chodź.']), { prio: 1 });
      a.fall = 0;
    }
    if (a.phase === 'repelled') { a.fall = (a.fall || 0) + dt; M.pos.addScaledVector(new V3(Math.sin(W.yaw), 0, Math.cos(W.yaw)), (W.speed - 6) * dt); if (a.fall > 1.5) { M.hide(); C.attack = null; C.next = G.time + rnd(5, 8); } return; }
    if (a.grab > 2.8) { S.death('chase'); return; }
    if (a.t > 16) { M.vanish(0.4); C.attack = null; C.next = G.time + 4; }
  }
  // ---- jump scare: from ~7 m ahead of the horse, an arc over its back, face to face with Borubar ----
  function startJump(C) {
    const M = G.monster, A = G.audio;
    if (C.attack) { C.attack = null; }
    C.jumps = (C.jumps || 0) + 1; C.lookBack = 0;
    C.jump = { t: 0, hit: false };
    const W = G.wagon;
    M.appear(W.front.localToWorld(new V3(0, 0, 10)), G.camera.position, 'lunge', 0.05); M.op = 1; M.target = null; M.face = G.camera.position;
    A.play('growl', { follow: W.front, off: new V3(0, 1.5, 9), vol: 1.6 });
  }
  function runJump(C, dt) {
    const M = G.monster, W = G.wagon, Pl = G.player, A = G.audio, J = C.jump;
    J.t += dt;
    const T = 0.75;                                  // flight time
    const cam = G.camera.position;
    const start = W.front.localToWorld(new V3(0, 0, 10));
    const camLocal = W.front.worldToLocal(cam.clone());
    const end = W.front.localToWorld(new V3(camLocal.x, 0, camLocal.z + 1.15));
    const u = clamp(J.t / T, 0, 1);
    const pos = start.clone().lerp(end, u * u * (3 - 2 * u));
    const endY = cam.y - 2.0;                        // crouched in the lunge, its face ends level with Borubar's eyes
    pos.y = lerp(0, endY, u) + Math.sin(u * Math.PI) * 2.9;   // high enough to clear the horse's back
    if (!J.gone) { M.pos.copy(pos); M.obj.position.copy(pos); M.yaw = Math.atan2(cam.x - pos.x, cam.z - pos.z); if (!J.hit) { M.state = 'lunge'; M.t = Math.max(M.t, 0.3); } }
    if (J.t > 0.05 && !J.screech) { J.screech = true; A.play('screech', { vol: 1.7 }); A.play('sting', { vol: 0.6 }); }
    // the head snaps forward – reflex
    Pl.lookEnabled = false;
    // ...and the eyes follow it over the horse into its face
    const fp = M.B.head.getWorldPosition(new V3()); const dv = fp.sub(cam);
    const tgtYaw = Math.atan2(dv.x, dv.z) - Pl.seatYaw(), tgtPitch = Math.atan2(dv.y, Math.hypot(dv.x, dv.z));
    Pl.yaw += angDiff(Pl.yaw, J.t < 0.25 ? 0 : tgtYaw) * Math.min(1, dt * 10); Pl.pitch = damp(Pl.pitch, J.gone ? 0 : clamp(tgtPitch, -0.6, 0.9), 10, dt);
    G.fx.fear = 1;
    if (u >= 1 && !J.hit) {
      J.hit = true; J.hitT = J.t;
      A.play('bang', { vol: 1.1, rate: 1.4 }); G.fx.white = 0.35; G.fx.pulse = 1; W.shake = 1.6; Pl.rollExtra = 0.12;
      setTimeout(() => { G.fx.white = 0; }, 90);
      C.jump = null; S.death('jump');                   // it got him
      return;
    }
    if (J.hit && J.t - J.hitT > 0.55 && !J.gone) {
      J.gone = true; S.repel(); M.state = 'recoil'; M.t = 0;      // the torch flares, it is thrown off the wagon
      J.off = W.front.worldToLocal(M.pos.clone()); J.side = Math.random() < 0.5 ? -1 : 1;
    }
    if (J.gone) { // tumbles off to the side, keeping pace with the wagon so it never slides through Borubar
      J.off.x += J.side * dt * 5.5; J.off.y = Math.max(0, J.off.y - dt * 4); J.off.z -= dt * 1.5;
      M.pos.copy(W.front.localToWorld(J.off.clone())); M.obj.position.copy(M.pos);
    }
    if (J.gone && J.t - J.hitT > 1.4) {
      M.hide(); Pl.lookEnabled = true; Pl.rollExtra = 0; W.shake = 0.25;
      C.jump = null; C.jumpCd = G.time + 15; C.next = Math.max(C.next, G.time + 6);
    }
  }
  function finalWatch(sEnd) {
    // it stops at the tree line and watches you leave
    const M = G.monster, W = G.wagon;
    setTimeout(() => {
      if (S.stage !== 'chase') return;
      const z = sEnd - 120; const pos = new V3(G.world.roadX(z) + 4, 0, z);
      if (W.s < z + 10) return;
      M.appear(pos, W.seat.getWorldPosition(new V3()), 'stand', 2); M.face = G.camera.position;
      G.say('b', 'Zostaje... zostaje w lesie. Nie wychodzi. Ha! NIE WYCHODZI!', { prio: 1 });
      setTimeout(() => M.vanish(3), 9000);
    }, 2500);
  }

  // ---------------- ending ----------------
  S.ending = function () {
    if (S.stage === 'ending' || S.stage === 'end') return;   // only once
    S.run('ending', async () => {
      const tok = S.token;
      const W = G.wagon, Pl = G.player, A = G.audio, guard = gate.userData.guard;
      G.monster.vanish(1); G.fx.fear = 0; A.target.drone = 0; A.target.dread = 0; A.target.wind = 0.25;
      Pl.drawTorch(false);
      const gpos = () => guard.getWorldPosition(new V3()).setY(1.7);
      S.tick = (dt) => { W.speed = 0; G.horse.speed = 0; G.pose.breathe(guard, G.time); guard.userData.B.head.rotation.y = 0.3 + Math.sin(G.time * 0.4) * 0.1; };
      await S.wait(1.5);
      await S.line('guard', 'Stój! Kto jedzie o takiej porze?!', { mumble: true });
      await S.line('b', 'Borubar. Transport. Towar do Carroburga.');
      await S.line('guard', 'Przez las? Nocą? Nikt nie jeździ nocą przez ten las, człowieku.');
      await S.line('b', 'No... ja jeździłem. Chyba.');
      await S.line('guard', 'Blady jesteś jak trup. I czemu ten koń tak się trzęsie?');
      await S.wait(0.6);
      await S.line('b', 'Kurwa, ja już nigdy nie pojadę nocą przez ten las.', { dur: 4.5 });
      await S.wait(1.2);
      // a knock from the cargo
      A.play('knock', { follow: W.body, off: new V3(0.2, 1.2, 0.6), vol: 1.2 });
      await S.wait(1.6);
      await S.line('b', '...Co znowu?');
      A.play('scratch', { follow: W.body, off: new V3(0.2, 1.2, 0.6), vol: 1.3 });
      await S.wait(1.4);
      await S.fade(1, 1.5);
      A.play('boom', { vol: 0.6 });
      G.ui.showEnd();
    });
  };

  // ---------------- death ----------------
  const epitaphs = ['Towar dotarł. Borubar nie.', 'Szef potrąci mu to z dniówki.', 'Przynajmniej nie zasnął. Tym razem.', 'Pił, bo się bał. Bał się słusznie.', 'Koń wrócił sam. Koń zawsze wraca sam.', 'W liście przewozowym dopisano: „ubytek naturalny”.'];
  const tips = {
    far: 'Odszedłeś za daleko od wozu. Wóz i jego latarnia to jedyne bezpieczne miejsce – wracaj do nich, gdy robi się gęsto.',
    dark: 'Bez ognia nie masz szans. Pilnuj pochodni: przytrzymaj F, żeby skrzesać ogień; zapasowe pochodnie są w skrzynce przy koźle.',
    late: 'Gdy słyszysz klikanie i warczenie – odwróć się w stronę dźwięku i patrz na to z zapaloną pochodnią.',
    chase: 'W pościgu nadbiega z boku i od tyłu. Odwróć głowę i spójrz na nie z ogniem w ręku. W – popędź konia.',
    jump: 'Nie oglądaj się za długo do tyłu – kto patrzy za siebie, ten nie widzi, co czeka przed koniem.',
  };
  S.death = function (cause) {
    if (S.stage === 'death') return;
    const cp = S.checkpoint;
    S.stats.deaths++;
    S.run('death', async () => {
      const Pl = G.player, M = G.monster, A = G.audio;
      Pl.lookEnabled = false; Pl.interactEnabled = false; Pl.canMove = false; Pl.body.visible = false;
      // it is right in front of you
      const cam = G.camera; const fw = cam.getWorldDirection(new V3()); fw.y = 0; fw.normalize();
      const cpos = cam.getWorldPosition(new V3());
      if (!M.isVisible() || M.distTo(cpos) > 3) { M.appear(cpos.clone().addScaledVector(fw, 1.6).setY(0), cpos, 'lunge', 0.05); M.op = 1; }
      M.state = 'lunge'; M.t = 0; M.target = null; M.face = cpos; M.yaw = Math.atan2(cpos.x - M.pos.x, cpos.z - M.pos.z);
      A.play('screech', { vol: 1.6 }); A.play('sting', { vol: 0.5 });
      G.fx.fear = 1; G.fx.pulse = 1;
      const t0 = G.time;
      const face = () => M.pos.clone().setY(2.45);
      S.tick = (dt) => {
        const k = G.time - t0;
        // camera locks onto its face
        const f = face(); const d = f.clone().sub(G.camera.position); const h = Math.atan2(d.x, d.z), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
        const tgtYaw = Pl.mode === 'seat' ? h - Pl.seatYaw() : h;
        Pl.yaw += angDiff(Pl.yaw, tgtYaw) * Math.min(1, dt * 7); Pl.pitch = damp(Pl.pitch, pitch, 7, dt);
        // it closes in
        const toCam = cpos.clone().sub(M.pos).setY(0); const dd = toCam.length();
        if (dd > 0.75) M.pos.addScaledVector(toCam.normalize(), Math.min(dd - 0.75, dt * 4));
        G.wagon.shake = 0.6; Pl.rollExtra = Math.sin(k * 20) * 0.02 * Math.min(1, k);
        G.fx.red = k > 1.0 ? Math.min(0.85, (k - 1.0) * 3) : 0;
      };
      await S.wait(1.05);
      A.play('crunch', { vol: 1.5 }); G.fx.white = 0.3; setTimeout(() => G.fx.white = 0, 90);
      Pl.rollExtra = 0.6;
      await S.fade(1, 0.9);
      A.tinnitus(0.02, 0.2);
      await S.wait(1.2);
      A.tinnitus(0, 1.5);
      G.ui.showDeath(pick(epitaphs), tips[cause] || tips.late, cp);
    });
  };
})();
