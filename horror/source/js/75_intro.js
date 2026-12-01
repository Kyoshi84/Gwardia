// ============================================================================
// STAGE 1: INTRO. The tavern (in-engine cut-scene with camera shots) and the
// departure from the transport depot. Ends by handing over to the journey.
// ============================================================================
(function () {
  const S = G.story;
  const T0 = new V3(3000, 0, 0); // the tavern lives far away from the forest
  let tav = null, boss = null;
  // ---------------- buildings ----------------
  G.props.house = function (w, d, h, seed = 1) {
    const g = new THREE.Group(), r = mulberry(seed);
    const pl = G.mat({ map: G.tex.plaster, roughness: 0.95 }), beam = G.wagon.mats.darkWood;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pl); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const b = new GB();
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / Math.round(w / 1.4)) for (const z of [-d / 2 - 0.03, d / 2 + 0.03]) b.add(new THREE.BoxGeometry(0.16, h, 0.08), G.M(x, h / 2, z));
    for (let z = -d / 2; z <= d / 2 + 0.01; z += d / Math.round(d / 1.4)) for (const x of [-w / 2 - 0.03, w / 2 + 0.03]) b.add(new THREE.BoxGeometry(0.08, h, 0.16), G.M(x, h / 2, z));
    for (const y of [0.1, h * 0.5, h - 0.08]) { b.add(new THREE.BoxGeometry(w + 0.1, 0.16, 0.1), G.M(0, y, d / 2 + 0.04)); b.add(new THREE.BoxGeometry(w + 0.1, 0.16, 0.1), G.M(0, y, -d / 2 - 0.04)); b.add(new THREE.BoxGeometry(0.1, 0.16, d + 0.1), G.M(w / 2 + 0.04, y, 0)); b.add(new THREE.BoxGeometry(0.1, 0.16, d + 0.1), G.M(-w / 2 - 0.04, y, 0)); }
    for (let x = -w / 2 + 0.7; x < w / 2 - 0.5; x += 1.4) b.add(new THREE.BoxGeometry(0.1, Math.hypot(1.4, h * 0.5) - 0.1, 0.06), G.M(x + 0.7, h * 0.25, d / 2 + 0.05, 0, 0, Math.atan2(1.4, h * 0.5) * (r() < 0.5 ? 1 : -1)));
    const bm = new THREE.Mesh(b.build(), beam); bm.castShadow = true; g.add(bm);
    const roofH = h * 0.7; const rs = new THREE.Shape(); rs.moveTo(-w / 2 - 0.5, 0); rs.lineTo(0, roofH); rs.lineTo(w / 2 + 0.5, 0); rs.closePath();
    const rg = new THREE.ExtrudeGeometry(rs, { depth: d + 1, bevelEnabled: false }); rg.translate(0, h, -d / 2 - 0.5);
    const roof = new THREE.Mesh(rg, G.mat({ color: 0x3a2c22, roughness: 1, map: G.tex.wood })); roof.castShadow = true; g.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), G.mat({ map: G.tex.wood, color: 0x5a4632 })); door.position.set(r() * w * 0.4 - w * 0.2, 1.0, d / 2 + 0.06); g.add(door);
    for (const sx of [-1, 1]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshStandardMaterial({ color: 0x1a1208, emissive: 0xffa050, emissiveIntensity: 0.25 })); win.position.set(sx * w * 0.3, h * 0.65, d / 2 + 0.06); g.add(win); }
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.5), G.mat({ map: G.tex.plaster, color: 0x6a5a50 })); ch.position.set(w * 0.25, h + roofH * 0.6, 0); g.add(ch);
    return g;
  };
  // ---------------- the depot by the road (seen at departure) ----------------
  let depot = null;
  S.buildDepot = function () {
    if (depot) return depot;
    depot = new THREE.Group(); G.scene.add(depot);
    const h1 = G.props.house(7, 5, 3.2, 3); h1.position.set(-8, 0, -6); h1.rotation.y = Math.PI / 2; depot.add(h1);
    const h2 = G.props.house(9, 6, 3.6, 5); h2.position.set(9, 0, -10); h2.rotation.y = -Math.PI / 2; depot.add(h2);
    const h3 = G.props.house(6, 5, 3.0, 7); h3.position.set(-9, 0, -18); h3.rotation.y = Math.PI / 2; depot.add(h3);
    const dw = G.wagon.mats.darkWood;
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 0.3), dw); p.position.set(sx * 3, 2.1, 0); p.castShadow = true; depot.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.3, 0.35), dw); top.position.set(0, 4.1, 0); depot.add(top);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.66), G.mat({ map: G.tex.textTex(['SKŁAD TRANSPORTOWY'], { w: 1024, h: 200, bg: '#4a3826', carve: false, ink: '#e0cfa0', font: 'bold 110px Georgia, serif', y0: 0.53, seed: 4, fitW: 0.9 }) }));
    sign.position.set(0, 3.55, 0.2); depot.add(sign); const signB = sign.clone(); signB.rotation.y = Math.PI; signB.position.z = -0.2; depot.add(signB);
    // palisade
    const pal = new GB(); for (const sx of [-1, 1]) for (let x = 3.2; x < 24; x += 0.32) pal.add(new THREE.CylinderGeometry(0.15, 0.16, 2.4 + Math.sin(x * 7) * 0.2, 6), G.M(sx * x, 1.1, Math.sin(x) * 0.08));
    const pm = new THREE.Mesh(pal.build(), dw); pm.castShadow = true; depot.add(pm);
    const P = G.wagon.parts; [[-4.5, -3], [-5.2, -2.4], [4.8, -4], [5.4, -5.2]].forEach(([x, z], i) => { const c = i % 2 ? P.barrel(0.8, 0.3) : P.crate(0.7, 0.6, 0.7); c.position.set(x, 0, z); c.rotation.y = i; depot.add(c); });
    return depot;
  };
  // ---------------- the tavern interior ----------------
  function buildTavern() {
    const g = new THREE.Group(); g.position.copy(T0); G.scene.add(g);
    const W = 8, D = 7, Hh = 3.1;
    const floorM = G.mat({ map: G.tex.wood.clone(), normalMap: G.tex.woodN, roughness: 0.85 }); floorM.map.needsUpdate = true; floorM.map.repeat.set(4, 4);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.01; fl.receiveShadow = true; g.add(fl);
    const pl = G.mat({ map: G.tex.plaster, roughness: 0.95, color: 0x8a7a66 });
    const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, Hh), pl); m.position.set(x, Hh / 2, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); };
    wall(W, 0, D / 2, Math.PI); wall(W, 0, -D / 2, 0); wall(D, W / 2, 0, -Math.PI / 2); wall(D, -W / 2, 0, Math.PI / 2);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), G.mat({ map: G.tex.wood, color: 0x50402e })); ceil.rotation.x = Math.PI / 2; ceil.position.y = Hh; g.add(ceil);
    const dw = G.wagon.mats.darkWood; const b = new GB();
    for (let x = -W / 2 + 0.6; x < W / 2; x += 1.3) b.add(new THREE.BoxGeometry(0.22, 0.25, D), G.M(x, Hh - 0.12, 0));
    for (let x = -W / 2; x <= W / 2; x += 1.6) { b.add(new THREE.BoxGeometry(0.2, Hh, 0.14), G.M(x, Hh / 2, D / 2 - 0.07)); b.add(new THREE.BoxGeometry(0.2, Hh, 0.14), G.M(x, Hh / 2, -D / 2 + 0.07)); }
    for (let z = -D / 2; z <= D / 2; z += 1.75) { b.add(new THREE.BoxGeometry(0.14, Hh, 0.2), G.M(W / 2 - 0.07, Hh / 2, z)); b.add(new THREE.BoxGeometry(0.14, Hh, 0.2), G.M(-W / 2 + 0.07, Hh / 2, z)); }
    b.add(new THREE.BoxGeometry(W, 0.16, 0.12), G.M(0, 1.1, D / 2 - 0.08)); b.add(new THREE.BoxGeometry(W, 0.16, 0.12), G.M(0, 1.1, -D / 2 + 0.08));
    // table + benches
    b.add(new THREE.BoxGeometry(2.2, 0.08, 1.0), G.M(0, 0.78, 0));
    for (const [x, z] of [[-0.95, -0.4], [0.95, -0.4], [-0.95, 0.4], [0.95, 0.4]]) b.add(new THREE.BoxGeometry(0.09, 0.78, 0.09), G.M(x, 0.39, z));
    b.add(new THREE.BoxGeometry(2.0, 0.07, 0.35), G.M(0, 0.45, -0.85)); b.add(new THREE.BoxGeometry(0.08, 0.45, 0.3), G.M(-0.8, 0.22, -0.85)); b.add(new THREE.BoxGeometry(0.08, 0.45, 0.3), G.M(0.8, 0.22, -0.85));
    // second table in the back
    b.add(new THREE.BoxGeometry(1.6, 0.08, 0.9), G.M(-2.6, 0.78, 2.0)); for (const [x, z] of [[-3.3, 1.65], [-1.9, 1.65], [-3.3, 2.35], [-1.9, 2.35]]) b.add(new THREE.BoxGeometry(0.08, 0.78, 0.08), G.M(x, 0.39, z));
    // shelf + bar counter
    b.add(new THREE.BoxGeometry(2.8, 1.05, 0.7), G.M(2.4, 0.52, 2.8)); b.add(new THREE.BoxGeometry(2.6, 0.05, 0.3), G.M(2.4, 1.9, 3.35)); b.add(new THREE.BoxGeometry(2.6, 0.05, 0.3), G.M(2.4, 2.4, 3.35));
    const bm = new THREE.Mesh(b.build(), dw); bm.castShadow = true; bm.receiveShadow = true; g.add(bm);
    // mugs (empty ones in front of Borubar)
    const mugGeo = (() => { const mb = new GB(); mb.add(new THREE.CylinderGeometry(0.05, 0.055, 0.15, 12), G.M(0, 0.075, 0)); mb.add(new THREE.TorusGeometry(0.04, 0.012, 5, 10, Math.PI), G.M(0.06, 0.08, 0, 0, 0, -Math.PI / 2)); mb.add(new THREE.CylinderGeometry(0.057, 0.057, 0.015, 12), G.M(0, 0.02, 0), [0.4, 0.4, 0.4]); mb.add(new THREE.CylinderGeometry(0.057, 0.057, 0.015, 12), G.M(0, 0.13, 0), [0.4, 0.4, 0.4]); return mb.build(); })();
    const mugM = G.mat({ map: G.tex.wood, vertexColors: true, roughness: 0.7 });
    [[-0.5, -0.2, 0.3], [-0.3, -0.05, 1], [0.15, -0.25, 2], [-0.65, 0.05, 0.5], [0.35, 0.0, 2.5], [0.05, 0.12, 1.5]].forEach(([x, z, ry], i) => { const m = new THREE.Mesh(mugGeo, mugM); m.position.set(x, 0.82, z); m.rotation.y = ry; if (i === 3) { m.rotation.z = Math.PI / 2; m.position.y = 0.87; } m.castShadow = true; g.add(m); });
    for (let i = 0; i < 8; i++) { const bt = G.wagon.parts.bottle(); bt.position.set(1.4 + i * 0.28, 1.93, 3.35); g.add(bt); }
    const P = G.wagon.parts; [[3.3, -2.8], [3.3, -2.0], [2.6, -2.9]].forEach(([x, z], i) => { const br = P.barrel(0.85, 0.32); br.position.set(x, 0, z); g.add(br); });
    // hearth with fire (back-left)
    const stone = G.mat({ map: G.tex.plaster, color: 0x6a645a });
    const hb = new GB(); hb.add(new THREE.BoxGeometry(1.9, 1.3, 0.7), G.M(-2.2, 0.65, D / 2 - 0.35)); hb.add(new THREE.BoxGeometry(1.4, 1.9, 0.6), G.M(-2.2, 2.2, D / 2 - 0.3));
    const hm = new THREE.Mesh(hb.build(), stone); g.add(hm);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.85), new THREE.MeshBasicMaterial({ color: 0x080302 })); hole.position.set(-2.2, 0.5, D / 2 - 0.71); hole.rotation.y = Math.PI; g.add(hole);
    const fire = new THREE.Group(); fire.position.set(-2.2, 0.15, D / 2 - 0.85); g.add(fire);
    const flames = []; for (let i = 0; i < 6; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.flame, color: i % 2 ? 0xff7a20 : 0xffc060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); f.position.set((i - 2.5) * 0.12, 0.2, (i % 2) * 0.06); fire.add(f); flames.push(f); }
    const fl1 = new THREE.PointLight(0xff7a30, 3.4, 12, 1.3); fl1.position.set(0, 0.5, -0.3); fl1.castShadow = G.set.q >= 1; fl1.shadow.mapSize.set(512, 512); fl1.shadow.bias = -0.004; fire.add(fl1);
    // candle on the table
    const candle = new THREE.Group(); candle.position.set(0.55, 0.82, 0.1); g.add(candle);
    candle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.14, 8), G.mat({ color: 0xd8ccb0 })).translateY(0.07));
    const cf = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.flame, color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); cf.scale.set(0.035, 0.07, 1); cf.position.y = 0.17; candle.add(cf);
    const cl = new THREE.PointLight(0xffb060, 1.4, 6, 1.4); cl.position.y = 0.2; candle.add(cl);
    // window with late-afternoon light
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); win.position.set(-W / 2 + 0.02, 1.8, -1.2); win.rotation.y = Math.PI / 2; g.add(win);
    const sp = new THREE.SpotLight(0xffc080, 1.1, 12, 0.5, 0.6, 1.2); sp.position.set(-W / 2 - 1, 2.6, -1.2); sp.target.position.set(0, 0, -0.4); g.add(sp); g.add(sp.target); sp.castShadow = G.set.q >= 1; sp.shadow.mapSize.set(512, 512);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), G.mat({ map: G.tex.wood, color: 0x6a5038 })); door.position.set(W / 2 - 0.02, 1.05, -2.2); door.rotation.y = -Math.PI / 2; g.add(door);
    g.userData = { flames, fl1, cf, cl, fire, candle };
    return g;
  }
  // ---------------- camera shot helper ----------------
  async function shot(from, to, lookA, lookB, dur, opts = {}) {
    const tok = S.token, t0 = G.time, cam = G.camera, la = new V3(), A = T0;
    await S.until(() => {
      const k = smooth((G.time - t0) / dur);
      cam.position.copy(from).lerp(to, opts.ease === false ? (G.time - t0) / dur : k).add(A);
      la.copy(lookA).lerp(lookB, k).add(A);
      cam.lookAt(la);
      return G.time - t0 >= dur || opts.stop && opts.stop();
    });
    S.check(tok);
  }
  function setShot(from, look) { G.camera.position.copy(from).add(T0); G.camera.lookAt(look.clone().add(T0)); }

  // --------------------------------------------------------------------------
  S.intro = function () {
    S.run('intro', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'intro';
      const Pl = G.player, A = G.audio, Wd = G.world;
      if (!tav) tav = buildTavern();
      if (!boss) { boss = G.makeBoss(); G.scene.add(boss); }
      tav.visible = true; boss.visible = true;
      Pl.setMode('cine');
      // Borubar is the player's own body, shown in full for the cut-scene
      const bo = Pl.body; bo.visible = true; bo.traverse(o => { if (o.isMesh && o !== bo) o.visible = true; });
      const BB = bo.userData.B; BB.head.scale.setScalar(1); BB.chest.scale.setScalar(1); BB.uarmL.scale.setScalar(1); BB.uarmR.scale.setScalar(1);
      bo.position.copy(T0).add(new V3(-0.1, -0.47, -0.86)); bo.rotation.set(0, 0, 0);
      boss.position.copy(T0).add(new V3(0.15, 0, 0.95)); boss.rotation.set(0, Math.PI, 0);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.15, 12), G.mat({ map: G.tex.wood })); G.attach(bo, 'handR', mug, [-0.37, 0.8, 0.1]);
      Wd.envTo('tavern', 0); Wd.envOverride = {};
      G.scene.fog.density = 0.03;
      G.fx.dark = 1;
      const U = tav.userData;
      const fireSnd = A.play('torch', { loop: true, pos: U.fire.getWorldPosition(new V3()), vol: 0.9, ref: 1.5 });
      const murmur = setInterval(() => { if (Math.random() < 0.5) A.play('mumS' + ((Math.random() * 4) | 0), { pos: T0.clone().add(new V3(-3, 1.2, 2.5)), vol: 0.18, rate: 0.8 + Math.random() * 0.4, rev: 0.6 }); }, 900);
      S.cleanup = () => { fireSnd && fireSnd.stop(0.5); clearInterval(murmur); BB.handR.remove(mug); };
      // animation state
      const st = { talk: null, borubarLook: new V3(0.15, 1.7, 0.95), bossLook: new V3(0, 1.2, -0.85), drink: 0, laugh: 0, stand: 0, walk: 0, point: 0 };
      S.tick = (dt) => {
        // fire and candle flicker + fog in-scatter around them
        const t = G.time;
        U.flames.forEach((f, i) => { const s = 0.28 + 0.1 * Math.sin(t * 9 + i * 2) + Math.random() * 0.05; f.scale.set(s * 0.8, s * 1.6, 1); });
        U.fl1.intensity = 2.0 + Math.sin(t * 11) * 0.25 + Math.random() * 0.25;
        U.cl.intensity = 0.9 + Math.random() * 0.1; U.cf.scale.y = 0.07 + Math.random() * 0.01;
        U.fl1.getWorldPosition(G.fogU.fogL0p.value); G.fogU.fogL0c.value.setRGB(1, 0.45, 0.15).multiplyScalar(0.01);
        U.cl.getWorldPosition(G.fogU.fogL1p.value); G.fogU.fogL1c.value.setRGB(1, 0.6, 0.3).multiplyScalar(0.003);
        // Borubar
        G.pose.reset(bo); BB.head.scale.setScalar(1);
        const sitK = 1 - smooth(st.stand);
        G.pose.sit(bo, sitK);
        bo.position.y = T0.y - 0.47 * sitK;
        if (st.walk > 0) { G.pose.walk(bo, st.walk, 1); }
        G.pose.breathe(bo, t, 1.4);
        BB.spine.rotation.x = 0.08 * sitK + Math.sin(t * 0.7) * 0.03 + (st.laugh > 0 ? Math.sin(t * 22) * 0.04 : 0);
        BB.chest.rotation.z = Math.sin(t * 0.5) * 0.04 * sitK; // drunk sway
        BB.head.rotation.z = Math.sin(t * 0.43) * 0.08;
        lookAt(bo, st.borubarLook, 0.8);
        // arm with the mug resting on the table, lifted to drink
        const dr = smooth(st.drink);
        BB.uarmR.rotation.x = -0.9 * sitK - dr * 0.5; BB.farmR.rotation.x = -0.9 * sitK - dr * 1.3; BB.uarmR.rotation.z = 0.15 * sitK;
        BB.uarmL.rotation.x = -0.75 * sitK; BB.farmL.rotation.x = -0.7 * sitK; BB.uarmL.rotation.z = -0.25 * sitK;
        if (st.laugh > 0) { st.laugh -= dt; BB.chest.rotation.x = Math.sin(t * 20) * 0.05; }
        // the boss
        G.pose.reset(boss); G.pose.breathe(boss, t, 1);
        lookAt(boss, st.bossLook, 0.9);
        const pt = smooth(st.point);
        BB && (boss.userData.B.uarmL.rotation.x = -1.4 * pt); boss.userData.B.uarmL.rotation.z = 0.2 * pt + 0.05; boss.userData.B.farmL.rotation.x = -0.3 * pt;
        boss.userData.B.uarmR.rotation.x = -0.35; boss.userData.B.farmR.rotation.x = -0.9; boss.userData.B.uarmR.rotation.z = -0.1;
        if (st.talk === 'szef') { boss.userData.B.head.rotation.x += Math.sin(t * 9) * 0.03; boss.userData.B.chest.rotation.x = 0.06; }
        if (st.talk === 'b') BB.head.rotation.x += Math.sin(t * 8) * 0.03;
      };
      function lookAt(m, p, k) {
        const B = m.userData.B; const hp = B.head.getWorldPosition(new V3()); const tp = p.clone().add(T0);
        const yawW = Math.atan2(tp.x - hp.x, tp.z - hp.z) - m.rotation.y; const pit = Math.atan2(tp.y - hp.y, Math.hypot(tp.x - hp.x, tp.z - hp.z));
        B.neck.rotation.y = angDiff(0, yawW) * 0.4 * k; B.head.rotation.y = angDiff(0, yawW) * 0.5 * k; B.head.rotation.x = -pit * 0.7 * k;
      }
      const sz = async (text, o = {}) => { st.talk = 'szef'; st.point = o.point ? 1 : st.point; await S.line('szef', text, o); st.talk = null; };
      const sb = async (text, o = {}) => { st.talk = 'b'; await S.line('b', text, o); st.talk = null; };
      // ---- shots ----
      setShot(new V3(3.3, 2.3, -2.9), new V3(0, 1.0, 0.1));
      S.fade(0, 2.5);
      G.hint('<kbd>Spacja</kbd> – dalej &nbsp; <kbd>Enter</kbd> – pomiń scenę', 6);
      st.drink = 1; setTimeout(() => { st.drink = 0; G.audio.play('gulp', { pos: T0.clone().add(new V3(0, 1.3, -0.8)), vol: 0.6 }); }, 1600);
      await shot(new V3(3.3, 2.3, -2.9), new V3(2.6, 2.0, -2.2), new V3(0, 1.0, 0.1), new V3(0, 1.1, 0.1), 4.5);
      setShot(new V3(-0.5, 1.45, -1.6), new V3(0.15, 1.65, 0.95));
      shot(new V3(-0.5, 1.45, -1.6), new V3(-0.42, 1.48, -1.45), new V3(0.15, 1.65, 0.95), new V3(0.15, 1.66, 0.95), 9);
      await sz('Borubar! Ty chyba sobie jaja robisz! W takim stanie chcesz jechać do Carroburga?!', { point: true });
      st.point = 0;
      setShot(new V3(0.45, 1.3, 0.35), new V3(-0.1, 1.18, -0.8));
      shot(new V3(0.45, 1.3, 0.35), new V3(0.38, 1.28, 0.25), new V3(-0.1, 1.18, -0.8), new V3(-0.1, 1.19, -0.8), 9);
      await sb('Ale szefie, ja wcale nie jestem pijany. To świat się trochę kiwa.');
      setShot(new V3(1.0, 1.5, -0.5), new V3(0.15, 1.65, 0.95));
      shot(new V3(1.0, 1.5, -0.5), new V3(0.9, 1.52, -0.35), new V3(0.15, 1.65, 0.95), new V3(0.15, 1.66, 0.95), 12);
      await sz('Masz przewieźć ten towar przez las. Nie zgubić drogi, nie rozbić wozu i przede wszystkim nie zasnąć!', { point: true });
      st.point = 0;
      setShot(new V3(0.45, 1.3, 0.35), new V3(-0.1, 1.18, -0.8));
      shot(new V3(0.45, 1.3, 0.35), new V3(0.4, 1.28, 0.3), new V3(-0.1, 1.18, -0.8), new V3(-0.1, 1.19, -0.8), 6);
      await sb('Spokojnie. Mam oczy dookoła głowy.');
      setShot(new V3(-0.5, 1.45, -1.6), new V3(0.15, 1.65, 0.95));
      await sz('To może przynajmniej jedne miej otwarte!');
      // laugh, stand up, leave
      setShot(new V3(-3.3, 1.75, 0.6), new V3(0, 1.0, -0.6));
      st.laugh = 1.6; G.audio.play('laugh', { pos: T0.clone().add(new V3(0, 1.3, -0.8)), vol: 0.9 });
      await S.wait(1.4);
      const tS = G.time; await S.until(() => { st.stand = (G.time - tS) / 1.1; return st.stand >= 1; }); S.check(tok);
      st.borubarLook = new V3(4, 1.5, -2.2);
      st.bossLook = new V3(2, 1.5, -1.8);
      const start = bo.position.clone(), door = T0.clone().add(new V3(3.6, 0, -2.2));
      bo.rotation.y = Math.atan2(door.x - start.x, door.z - start.z);
      shot(new V3(-3.3, 1.75, 0.6), new V3(-3.0, 1.7, 0.2), new V3(0, 1.0, -0.6), new V3(2.5, 1.2, -1.8), 4);
      const tw = G.time; await S.until(() => { const k = (G.time - tw) / 3.6; st.walk = k * 3.2; bo.position.lerpVectors(start, door, Math.min(1, k)); bo.position.x += Math.sin(G.time * 2) * 0.05; return k >= 1; }); S.check(tok);
      G.say('szef', 'Ech... Sigmarze, miej nas w opiece.', { dur: 2.6 });
      await S.fade(1, 1.2);
      st.walk = 0; S.depart();
    });
  };
  // skip the whole tavern scene
  S.skipIntro = () => { if (S.stage === 'intro') S.depart(); };

  // --------------------------------------------------------------------------
  // departure from the depot
  // --------------------------------------------------------------------------
  S.depart = function () {
    S.run('depart', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'travel';
      const W = G.wagon, Wd = G.world, Pl = G.player, A = G.audio;
      if (tav) tav.visible = false;
      G.fx.dark = 1;
      // reset the body to first-person use
      const bo = Pl.body, BB = bo.userData.B; BB.head.scale.setScalar(0.001); BB.uarmL.scale.setScalar(0.001); BB.uarmR.scale.setScalar(0.001);
      bo.traverse(o => { if (o.isMesh && o !== bo) o.visible = o === bo.userData.plate; });
      S.buildDepot(); S.buildPois(); S.showPois(true); S.setupSeatInteract();
      Wd.mode = 'road'; Wd.clear = null; Wd.seedSalt = 0; Wd.noTreesFrom = undefined;
      W.setModules(2); W.root.visible = true; W.lanternOn(false); S.attachHorse(true);
      W.s = 6; W.speed = 0; W.placeOnRoad(W.s);
      W.front.getWorldPosition(Wd.focus); Wd.updateChunks(true); Wd.resetWisps(W.root.position);
      Wd.envTo('after', 0); Wd.envOverride = {};
      Pl.setMode('seat'); Pl.yaw = 2.6; Pl.pitch = -0.05; Pl.drunk = 0.6;
      G.horse.mode = 'walk'; G.horse.restless = 0;
      // the boss stands at the gate, shouting after us
      if (!boss) { boss = G.makeBoss(); G.scene.add(boss); }
      boss.visible = true; boss.position.set(-1.2, 0, -0.5); boss.rotation.y = 0.2;
      G.audio.target.wind = 0.3; G.audio.target.leaves = 0.3;
      let shout = 0;
      S.tick = (dt) => {
        G.pose.reset(boss); G.pose.breathe(boss, G.time);
        const B = boss.userData.B; const k = smooth(shout);
        B.uarmL.rotation.x = -2.3 * k + Math.sin(G.time * 8) * 0.15 * k; B.farmL.rotation.x = -0.4 * k; B.uarmR.rotation.x = -0.3; B.farmR.rotation.x = -0.8;
        B.head.rotation.x = -0.15 * k;
        const hp = boss.position, cp = G.camera.position; boss.rotation.y = damp(boss.rotation.y, Math.atan2(cp.x - hp.x, cp.z - hp.z), 2, dt);
        if (W.speed > 0) { S.driveTick(dt); W.speed = damp(W.speed, 2.3, 0.5, dt); G.horse.speed = W.speed; }
      };
      await S.fade(0, 1.5);
      shout = 1;
      A.play('szefCall', { pos: boss.position.clone().setY(1.7), vol: 1.4, rev: 0.4 });
      await S.line('szef', 'I NIE PIJ JUŻ PO DRODZE!', { szefPos: boss.position.clone().setY(1.7) });
      shout = 0.3;
      await S.line('b', 'To jak ja mam dojechać?!');
      await S.wait(0.4);
      Pl.tug = 1; G.audio.play('snort', { pos: G.horse.bit.getWorldPosition(new V3()), vol: 0.8 });
      await S.line('b', 'Wio, koniku. Do Carroburga. Daleko nie jest. Chyba.');
      W.speed = 0.2;
      await S.wait(3);
      // title card
      const tt = G.$('title'); tt.classList.add('on'); A.play('boom', { vol: 0.7 });
      await S.wait(6.5);
      tt.classList.remove('on');
      await S.wait(2.5);
      boss.visible = false;
      S.travel(true);
    });
  };
})();
