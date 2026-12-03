// ============================================================================
// STAGES 4-6: waking up in the fog, the impact, the endless wagon, the missing
// horse, survival with the torch. Includes the menace director that decides
// when Czarnoki shows itself, creeps closer, or charges.
// ============================================================================
(function () {
  const S = G.story;
  const WG = () => G.wagon;

  // microsleep during travel -> the wagon drifts, hits the verge, the horse protests
  G.on('microEnd', () => {
    if (S.stage !== 'travel') return;
    const W = G.wagon; W.swerve = { t: 0 }; W.shake = 1;
    G.audio.play('bang', { follow: W.body, off: new V3(0.9, 0.4, 1), vol: 0.35, rate: 1.3 });
    G.audio.play('whinny', { pos: G.horse.bit.getWorldPosition(new V3()), vol: 0.8 });
    setTimeout(() => { W.shake = 0; }, 900);
    G.story.stats.micros++;
  });

  // ---------------- hoofprints: visible only in torchlight ----------------
  let prints = null;
  function buildPrints(path) {
    if (prints) { G.scene.remove(prints); prints.geometry.dispose(); }
    const c = G.tex.mkCanvas(64, 64), x = c.getContext('2d');
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(32, 34, 22, 26, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(32, 44, 11, 18, 0, 0, TAU); x.fill(); x.fillRect(26, 40, 12, 30);
    const tex = G.tex.toTex(c, false, false);
    const mat = new THREE.MeshStandardMaterial({ color: 0x050302, roughness: 0.25, transparent: true, alphaMap: tex, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    const uTorch = { value: new V3() }, uK = { value: 0 };
    mat.onBeforeCompile = (sh) => {
      G.fogInject(sh); sh.uniforms.uTorch = uTorch; sh.uniforms.uK = uK;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * instanceMatrix * vec4(transformed,1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 uTorch; uniform float uK;').replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n diffuseColor.a *= smoothstep(9.0, 2.5, distance(vWP.xz, uTorch.xz)) * uK;');
    };
    mat.customProgramCacheKey = () => 'prints';
    const pts = []; let total = 0;
    for (let i = 1; i < path.length; i++) total += path[i].distanceTo(path[i - 1]);
    const N = Math.floor(total / 0.55);
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.22).rotateX(-Math.PI / 2), mat, N);
    let seg = 0, acc = 0;
    for (let k = 0; k < N; k++) {
      const d = k * 0.55; while (seg < path.length - 2 && acc + path[seg + 1].distanceTo(path[seg]) < d) { acc += path[seg + 1].distanceTo(path[seg]); seg++; }
      const a = path[seg], b = path[seg + 1], u = clamp((d - acc) / a.distanceTo(b), 0, 1);
      const p = a.clone().lerp(b, u); const dir = Math.atan2(b.x - a.x, b.z - a.z); const side = (k % 2 ? 1 : -1) * 0.16;
      p.x += Math.cos(dir) * side; p.z -= Math.sin(dir) * side;
      im.setMatrixAt(k, new THREE.Matrix4().compose(new V3(p.x, 0.02, p.z), new Q().setFromEuler(new THREE.Euler(0, dir + Math.PI, 0)), new V3(1, 1, 1)));
      pts.push(p);
    }
    im.frustumCulled = false; im.renderOrder = 2; G.scene.add(im); prints = im;
    prints.userData = { uTorch, uK, pts };
  }
  function updatePrints() {
    if (!prints) return;
    const T = G.player.torch; T.g.getWorldPosition(prints.userData.uTorch.value); prints.userData.uK.value = G.player.torchLight();
  }

  // --------------------------------------------------------------------------
  // STAGE 4: wake up in the fog
  // --------------------------------------------------------------------------
  S.wake = function () {
    S.run('wake', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'wake';
      const W = G.wagon, Wd = G.world, Pl = G.player, Hh = G.horse;
      G.fx.dark = 1; G.fx.muffle = 1;
      // straight corridor through the trees, no road: the world is no longer the one we fell asleep in
      const s0 = W.s > 100 ? W.s : 640;
      W.s = s0; W.setModules(2); W.root.visible = true; W.bottle.visible = true;
      W.placeOnRoad(s0); W.root.rotation.y = 0; W.yaw = 0;
      const x0 = W.root.position.x, z0 = W.root.position.z;
      const stopZ = z0 + 22;                                   // where the impact will happen (wagon root z)
      S.stop = { x: x0, z: stopZ };
      // the hoofprint path, starting at the front of the stopped wagon and wandering off into the forest
      const fz = stopZ + 0.6 + 2 * WG().MOD + 0.8;
      const path = [new V3(x0 - 0.2, 0, fz + 1.5)]; let a = -0.6, p = path[0].clone();
      for (let i = 0; i < 10; i++) { a += (Math.sin(i * 1.7) * 0.35) - 0.08; p = p.clone().add(new V3(Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6)); path.push(p); }
      S.hoofPath = path;
      Wd.mode = 'clear'; Wd.clear = { cx: x0, cz: z0, len: 70, path }; Wd.seedSalt = 3;
      W.front.getWorldPosition(Wd.focus); Wd.rebuild(); Wd.resetWisps(G.camera.position);
      S.showPois(false);
      S.attachHorse(true); Hh.restless = 1; Hh.mode = 'walk'; W.speed = 0; W.lanternOn(true);
      Wd.envTo('fog', 0); Wd.envOverride = { dens: 0.05 };
      Pl.setMode('seat'); Pl.yaw = 0; Pl.pitch = 0.05; Pl.drunk = 0.45;
      G.drowsy.reset(0); G.drowsy.active = false;
      G.audio.target.wind = 0.25; G.audio.target.leaves = 0.05; G.audio.target.drone = 0.35; G.audio.target.dread = 0.2;
      let nextAmb = 5;
      S.tick = (dt) => {
        S.driveTick(dt, { straight: true });
        nextAmb -= dt; if (nextAmb <= 0) { nextAmb = 4 + Math.random() * 6; const r = Math.random(); if (r < 0.35) G.audio.around('whisper' + ((Math.random() * 4) | 0), rnd(-3, 3), rnd(5, 12), { vol: 0.45 }); else if (r < 0.6) G.audio.around('crack' + ((Math.random() * 3) | 0), rnd(-3, 3), rnd(8, 25), { vol: 1 }); else if (r < 0.8) G.audio.around('knock', rnd(-3, 3), rnd(15, 30), { vol: 0.7 }); }
        if (W.speed > 0.1 && Math.random() < dt * 0.6) G.audio.play('creak' + ((Math.random() * 5) | 0), { follow: W.body, off: new V3(0, 1, 2), vol: 0.35 });
      };
      // jolt awake
      await S.wait(0.6);
      G.audio.play('breathIn', { vol: 1, rate: 1.5 }); G.audio.play('whinny', { pos: Hh.bit.getWorldPosition(new V3()), vol: 1 });
      G.fx.muffle = 0; G.fx.dark = 0; G.fx.lid = 1; Pl.pitch = -0.5;
      const t0 = G.time; await S.until(() => { G.fx.lid = 1 - smooth((G.time - t0) / 1.2); Pl.pitch = lerp(-0.5, 0.05, smooth((G.time - t0) / 0.9)); return G.time - t0 > 1.2; }); S.check(tok);
      await S.line('b', 'Co jest, do cholery...?');
      await S.line('b', 'Przecież jeszcze przed chwilą było jasno...');
      G.hint('Rozejrzyj się.', 4);
      await S.wait(4);
      await S.line('b', 'Gdzie droga? Była tu droga. Drogi tak po prostu nie znikają.');
      Hh.restless = 0.8;
      await S.wait(1.5);
      await S.line('b', 'Spokojnie, koniku, spokojnie... Dobra. Jedziemy. Powoli. Byle przed siebie.');
      // the horse moves on by itself
      const drive = S.until(() => { W.speed = damp(W.speed, 1.1, 0.8, G.dt); return W.root.position.z >= stopZ - 0.6; });
      Hh.restless = 0.0;
      await S.wait(6); G.audio.around('whisper2', Math.PI, 2, { vol: 0.5 });
      await S.wait(4); await S.line('b', 'Słyszysz? Nic nie słyszysz. Szczęściarz.');
      await drive; S.check(tok);
      // BANG
      // hard stop, like running onto an obstacle (≈0.6 s); the drive tick keeps running so the brake is visible
      W.speed = 0.9; W.shake = 2; G.fx.pulse = 1;
      const tB = G.time, v0 = W.speed;
      const brake = S.until(() => { W.speed = v0 * Math.max(0, 1 - (G.time - tB) / 0.6); return G.time - tB >= 0.6; });
      G.audio.play('bang', { follow: W.body, off: new V3(0.3, 0.6, 0), vol: 1.2 });
      G.audio.play('whinny', { pos: Hh.bit.getWorldPosition(new V3()), vol: 1.1 });
      Hh.restless = 1;
      await brake; S.check(tok);
      W.speed = 0; W.shake = 0.3; Hh.speed = 0;
      // the way down is available as soon as the wagon stands (it waits only for the lines already being spoken)
      const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 1.3), new THREE.MeshBasicMaterial({ visible: false })); proxy.position.set(-0.9, 1.3, 0.5); W.front.add(proxy);
      let off = false;
      const def = G.inter.add(proxy, { name: 'Zejdź z wozu', silent: true, wake: 0, use: () => { off = true; }, can: () => Pl.mode === 'seat' && !off });
      G.hint('Spójrz w prawo, w dół – <kbd>E</kbd> zejdź z wozu.', 8);
      await S.line('b', 'Kurwa! W coś przywaliłem!');
      W.shake = 0;
      await S.line('b', 'Prrr! Stój! ...Stoimy.');
      await S.line('b', 'Coś walnęło z tyłu. Trzeba zejść i zobaczyć. Szef mnie zabije, jak to tylne koło.');
      await S.until(() => off); S.check(tok);
      G.inter.remove(def); W.front.remove(proxy);
      S.anomaly();
    });
  };

  // phantom steps behind the player (echo that is not an echo)
  G.on('step', () => {
    if (S.stage !== 'anomaly' && S.stage !== 'survival') return;
    const Pl = G.player;
    if (Math.random() < 0.35) { const back = new V3(-Math.sin(Pl.yaw) * 3, 0, -Math.cos(Pl.yaw) * 3).add(Pl.pos); setTimeout(() => G.audio.play('step' + ((Math.random() * 4) | 0), { pos: back, vol: 0.55, rate: 0.9 }), 260); }
  });
  // --------------------------------------------------------------------------
  // STAGE 5: the wagon that goes on forever
  // --------------------------------------------------------------------------
  S.anomaly = function () {
    S.run('anomaly', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'wake';
      const W = G.wagon, Wd = G.world, Pl = G.player, Hh = G.horse;
      Wd.envOverride = {}; Wd.envTo('milk', 2.5); W.scatterMul = 0;   // the lantern at the far end must not shine through
      G.audio.target.drone = 0.45; G.audio.target.dread = 0.3; G.audio.target.wind = 0.2;
      S.attachHorse(true); Hh.restless = 1; W.lanternOn(true);
      // climb down on the left, facing the rear
      const dp = W.front.localToWorld(new V3(-1.35, 0, 0.4));
      Pl.placeAt(dp, Math.PI + 0.25); Pl.setMode('walk'); Pl.drunk = 0.45;
      G.audio.play('step1', { pos: dp, vol: 1.2, rate: 0.7 });
      G.hint('<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> – chodzenie, <kbd>Shift</kbd> – szybciej', 6);
      // something tangled in the rear wheel: long black hair
      const hair = new THREE.Group(); const hb = new GB();
      for (let i = 0; i < 40; i++) { const pg = new THREE.PlaneGeometry(0.012, 0.3 + Math.random() * 0.5, 1, 3); pg.translate(0, -0.25, 0); hb.add(pg, G.M((Math.random() - 0.5) * 0.15, 0, (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.6, Math.random() * 3, (Math.random() - 0.5) * 0.6)); }
      hair.add(new THREE.Mesh(hb.build({ colors: false }), G.mat({ color: 0x030303, side: THREE.DoubleSide, roughness: 0.5 })));
      hair.position.set(-0.86, 1.0, 0.95); W.body.add(hair);
      const scratches = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshBasicMaterial({ map: (() => { const c = G.tex.mkCanvas(128, 96), x = c.getContext('2d'); x.strokeStyle = 'rgba(200,180,150,0.9)'; x.lineWidth = 2.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(20 + k * 22, 10); x.bezierCurveTo(30 + k * 22, 40, 26 + k * 22, 60, 40 + k * 22, 90); x.stroke(); } return G.tex.toTex(c, true, false); })(), transparent: true }));
      scratches.position.set(0.1, 1.15, -0.03); scratches.rotation.y = Math.PI; W.body.add(scratches);
      S.cleanup = () => { W.body.remove(hair); W.body.remove(scratches); Pl.extraCollide = null; };
      let checked = false;
      const def = G.inter.add(hair, { name: 'Tylne koło', silent: true, wake: 0, use: () => { checked = true; } });
      // phantom steps behind the player
      // soft leash: the fog does not let him wander off yet
      S.tick = (dt) => {
        const d = W.distTo(Pl.pos);
        Pl.speedMul = d > 14 ? Math.max(0, 1 - (d - 14) / 6) : 1;
        if (d > 16 && !S._leashSaid) { S._leashSaid = true; G.say('b', 'Nie... nie tędy. Bez wozu to ja tu zginę.', { prio: 1 }); }
        if (d < 10) S._leashSaid = false;
      };
      await S.wait(1);
      await S.line('thought', 'Tył wozu. Tylne koło.');
      await S.until(() => checked); S.check(tok); G.inter.remove(def);
      // ---- the stretch ----
      const kinds = ['empty', 'coffin', 'name', 'empty', 'shoes', 'bell', 'crib', 'empty', 'mirror', 'cage', 'scratch', 'chest', 'empty', 'coffin'];
      let ki = 0, added = 0; const MAXADD = 13;
      const frontVisible = () => { const fp = W.front.getWorldPosition(new V3()).setY(1.5); const cp = G.camera.position; const to = fp.clone().sub(cp); const dist = to.length(); to.normalize(); return G.camera.getWorldDirection(new V3()).dot(to) > 0.55 && dist < 7.5; };   // milky fog hides more than ~7.5 m
      const said = {}; let linesDone = false;   // the walking lines come only after the two wheel lines, as before
      const startZ = W.root.worldToLocal(Pl.pos.clone()).z; let walked = 0;
      S.tick = (dt) => {
        const fpos = W.front.getWorldPosition(new V3());
        const fd = Math.hypot(fpos.x - Pl.pos.x, fpos.z - Pl.pos.z);
        if (added < MAXADD && fd < 12 && (!frontVisible() || fd > 7.5)) { W.addModule(kinds[ki++ % kinds.length]); added++; Hh.g.visible = false; W.shafts.visible = false; }
        walked = W.root.worldToLocal(Pl.pos.clone()).z - startZ;
        if (linesDone && !G.subs.busy() && walked > 7 && !said.a) { said.a = 1; G.say('b', 'Hm. Ten wóz był chyba krótszy.', { prio: 1 }); }
        if (linesDone && !G.subs.busy() && walked > 13 && !said.b) { said.b = 1; G.say('b', 'Dwadzieścia metrów wozu. Kto to, kurwa, zamawiał?', { prio: 1 }); G.audio.play('knock', { follow: W.body, off: new V3(0, 1.2, Pl.pos.z - W.root.position.z - 3), vol: 0.9 }); }
        if (linesDone && !G.subs.busy() && walked > 19 && !said.c) { said.c = 1; G.say('b', 'Ile to ma kół?! Tego nie było w liście przewozowym.', { prio: 1 }); }
        const d = W.distTo(Pl.pos); Pl.speedMul = d > 10 ? Math.max(0, 1 - (d - 10) / 5) : 1;
        if (Math.random() < dt * 0.08) G.audio.around('whisper' + ((Math.random() * 4) | 0), rnd(-3, 3), rnd(3, 8), { vol: 0.4 });
      };
      G.audio.play('sting', { vol: 0.3 });
      await S.line('b', 'Koło całe. Ale co to za kłaki...? Wygląda jak włosy. Długie. Czarne.');
      await S.line('b', 'I te rysy na desce... Jakby pazurami. Nie, nie, nie. Wracam na kozioł i spadam stąd.');
      linesDone = true;
      await S.until(() => W.front.getWorldPosition(new V3()).distanceTo(Pl.pos.clone().setY(0)) < 3.2 && (added >= MAXADD || (added > 0 && walked > 8)) && linesDone && !G.subs.busy() && (walked <= 7 || said.a) && (walked <= 13 || said.b) && (walked <= 19 || said.c)); S.check(tok);
      Hh.g.visible = false; W.shafts.visible = false;
      S.tick = null;
      G.audio.target.drone = 0.6; G.audio.play('sting', { vol: 0.35 });
      await S.line('b', '...No nie. To już chyba przesada.');
      await S.line('b', 'Nie ma konia. Nie ma dyszla. Nie ma drogi.');
      await S.line('b', 'Ale za to jest mgła. Fantastycznie.');
      // when he turns around, the wagon is normal again
      await S.until(() => { const rp = W.rear.getWorldPosition(new V3()).setY(1); const to = rp.sub(G.camera.position).normalize(); return G.camera.getWorldDirection(new V3()).dot(to) < 0.2 || W.rear.getWorldPosition(new V3()).distanceTo(G.camera.position) > 12; });
      const fBefore = W.front.getWorldPosition(new V3());
      W.setModules(2);
      const fAfter = W.front.getWorldPosition(new V3());
      W.root.position.add(fBefore.sub(fAfter));
      W.shafts.visible = false; Hh.g.visible = false;
      await S.until(() => { const rp = W.rear.getWorldPosition(new V3()).setY(1); const to = rp.sub(G.camera.position).normalize(); return G.camera.getWorldDirection(new V3()).dot(to) > 0.8; }, 8);
      await S.wait(0.4);
      G.audio.play('creak3', { pos: W.root.position.clone().setY(1), vol: 0.6 });
      await S.line('b', 'Szef mówił, żeby nie zgubić wozu. Technicznie rzecz biorąc... jeszcze go mam.');
      S.survival(true);
    });
  };

  // --------------------------------------------------------------------------
  // STAGE 6: survival. Find the horse by its tracks, keep the torch burning,
  // stay close to the wagon, don't follow the voices.
  // --------------------------------------------------------------------------
  const DIR = S.dir = { menace: 0, nextEvent: 0, charge: null, repels: 0, lure: null, lanternGone: false, stalkT: 0 };
  S.survival = function (keepPos) {
    S.run('survival', async () => {
      const tok = S.token; S.resetCommon(); S.checkpoint = 'survival';
      const W = G.wagon, Wd = G.world, Pl = G.player, Hh = G.horse, M = G.monster;
      if (!S.stop) { S.stop = { x: 0, z: 700 }; }
      // ensure layout (also when restarting from this checkpoint)
      if (Wd.mode !== 'clear' || !S.hoofPath) { S.wakeLayoutOnly(); }
      W.setModules(2); W.root.position.set(S.stop.x, 0, S.stop.z); W.root.rotation.y = 0; W.speed = 0; W.root.visible = true;
      S.attachHorse(false); W.lanternOn(true); W.bottle.visible = true;
      Wd.envOverride = {}; Wd.envTo('milk', 0); W.scatterMul = 1;
      buildPrints(S.hoofPath);
      if (!keepPos) { const fp = W.front.localToWorld(new V3(-1.2, 0, 1.4)); Pl.placeAt(fp, Math.PI * 0.85); } Pl.setMode('walk');
      Pl.drunk = 0.35; Pl.torch.have = false; Pl.torch.drawn = false; Pl.torch.lit = false; Pl.torch.fuel = 1; Pl.torch.spares = 2;
      G.audio.target.drone = 0.5; G.audio.target.dread = 0.25; G.audio.target.wind = 0.3;
      Object.assign(DIR, { menace: 0.05, nextEvent: G.time + 12, charge: null, repels: 0, lure: null, lanternGone: false, phase: 'torch', horseFound: false, encounter: 'none', fakeHorse: null, echoT: 0, heart: 0 });
      // the real horse stands at the end of the tracks
      const end = S.hoofPath[S.hoofPath.length - 1];
      Hh.g.visible = true; G.scene.add(Hh.g); Hh.g.position.copy(end); Hh.g.rotation.y = Math.atan2(end.x - S.hoofPath[S.hoofPath.length - 3].x, end.z - S.hoofPath[S.hoofPath.length - 3].z); Hh.mode = 'graze'; Hh.speed = 0; Hh.restless = 0.2;
      // a fake horse made from the bind pose: a lure that is never there when you arrive
      if (!S.fakeHorse) { S.fakeHorse = new THREE.Mesh(Hh.m.geometry, G.mat({ color: 0x0b0a09, roughness: 1, transparent: true, opacity: 0.85 })); G.scene.add(S.fakeHorse); }
      S.fakeHorse.visible = false;
      // torch on the wagon
      const torchProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 6), G.mat({ color: 0x4a3420 })); torchProxy.position.set(0.76, 0.95 + 0.85, 0.9); W.front.add(torchProxy);
      const tHead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8), G.mat({ color: 0x1a1008 })); tHead.position.y = 0.32; torchProxy.add(tHead);
      const spareBox = WG().parts.crate(0.45, 0.25, 0.3); spareBox.position.set(0.35, 0.95, 0.25); W.front.add(spareBox);
      S.cleanup = () => { W.front.remove(torchProxy); W.front.remove(spareBox); G.inter.remove(tDef); G.inter.remove(sDef); G.inter.remove(hDef); if (S.fakeHorse) S.fakeHorse.visible = false; Pl.extraCollide = null; };
      const tDef = G.inter.add(torchProxy, { name: 'Pochodnia', silent: true, wake: 0, use: () => { Pl.torch.have = true; Pl.torch.fuel = 1; torchProxy.visible = false; G.inter.remove(tDef); Pl.drawTorch(true); G.audio.play('flint', { vol: 0.6 }); setTimeout(() => Pl.lightTorch(), 500); G.emit('gotTorch'); } });
      const sDef = G.inter.add(spareBox, { name: 'Skrzynka z pochodniami', silent: true, wake: 0, can: () => Pl.torch.have, use: () => {
        if (Pl.torch.fuel > 0.35 && Pl.torch.lit) { G.say('b', 'Jeszcze się pali. Zapasowe są w skrzynce. Oszczędzaj, Borubar.', { comment: true }); return; }
        if (Pl.torch.spares <= 0) { G.say('b', 'Pusto. Ostatnią spaliłem. Dobrze mi tak.', { comment: true }); return; }
        Pl.torch.spares--; Pl.torch.fuel = 1; Pl.drawTorch(true); Pl.lightTorch(); G.say('b', 'Nowa pochodnia. Ta musi wystarczyć.', { comment: true });
      } });
      // the horse: lead it back by the bridle
      let leading = false;
      const hDef = G.inter.add(Hh.proxy, { name: 'Weź konia za uzdę', silent: true, wake: 0, can: () => Pl.mode === 'walk' && !leading && DIR.horseFound, use: () => { leading = true; G.audio.play('nicker', { pos: Hh.bit.getWorldPosition(new V3()), vol: 0.9 }); G.emit('leadHorse'); } });
      Pl.extraCollide = (p) => { if (!Hh.g.visible) return; const hp = Hh.g.position; const dx = p.x - hp.x, dz = p.z - hp.z, d = Math.hypot(dx, dz); if (d < 1.0 && d > 1e-4) { p.x = hp.x + dx / d * 1.0; p.z = hp.z + dz / d * 1.0; } };
      // ------- per-frame: director -------
      S.tick = (dt) => { director(dt, leading); updatePrints(); };
      // ------- beats -------
      await S.line('thought', 'Potrzebuję światła. Pochodnia była przy koźle. Po lewej.');
      G.hint('Pochodnia w uchwycie po lewej stronie kozła: <kbd>E</kbd>', 8);
      await S.until(() => Pl.torch.have); S.check(tok);
      G.hint('<kbd>F</kbd> – schowaj / wyciągnij pochodnię. Ogień pokazuje to, czego nie widać we mgle.', 8);
      await S.wait(1.2);
      await S.line('b', 'Koń nie mógł daleko odejść. Konie tak nie znikają. Ludzie tak... znikają. Konie nie.');
      DIR.phase = 'search';
      await S.until(() => prints && prints.userData.pts.some(p => p.distanceTo(Pl.pos) < 4) && Pl.torchLight() > 0.5); S.check(tok);
      await S.line('b', 'Ślady kopyt. Prowadzą w las. No oczywiście, że w las.');
      await S.line('thought', 'Wóz to jedyne pewne miejsce. Nie odchodź za daleko. I nie gaś ognia.');
      await S.until(() => Hh.g.position.distanceTo(Pl.pos) < 9); S.check(tok);
      DIR.horseFound = true; Hh.mode = 'idle'; Hh.toss = 1; Hh.restless = 0.7; G.audio.play('whinny', { pos: Hh.bit.getWorldPosition(new V3()), vol: 1 });
      await S.line('b', 'Koniu! Ty draniu! Chodź tu. Nie bój się. Ja się boję za nas dwóch.');
      G.hint('<kbd>E</kbd> na koniu – weź go za uzdę i zaprowadź do wozu.', 7);
      await S.until(() => leading); S.check(tok);
      DIR.phase = 'return'; Hh.mode = 'walk';
      await S.line('b', 'Dobra. Wracamy. Gdzie był wóz? Tam. Chyba tam. Na pewno tam.');
      await S.until(() => DIR.encounter === 'done' || W.distTo(Pl.pos) < 3.5); S.check(tok);
      if (DIR.encounter !== 'done') DIR.encounter = 'done';
      await S.until(() => W.distTo(Pl.pos) < 3.5); S.check(tok);
      DIR.phase = 'hitch';
      await S.line('b', 'O, dyszel wrócił. Nie pytam. Nie chcę wiedzieć.');
      W.shafts.visible = true;
      // click the shafts -> the horse snaps to W.horseAttachPoint. One-shot, no hold, no positioning.
      const hp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 3.6), new THREE.MeshBasicMaterial({ visible: false })); hp.position.set(0, 1.0, 2.1); W.front.add(hp);
      let hitched = false;
      const hitchDef = G.inter.add(hp, { name: 'Zaprzęgnij konia', silent: true, wake: 0, range: 4, can: () => !hitched, use: () => { if (hitched) return false; hitched = true; S.hitchHorse(); } });
      G.hint('Kliknij dyszel (<kbd>LPM</kbd> / <kbd>E</kbd>), żeby zaprzęgnąć konia.', 8);
      DIR.menaceFloor = 0.45;
      await S.until(() => hitched); S.check(tok);
      G.inter.remove(hitchDef); W.front.remove(hp);
      leading = false; DIR.phase = 'hitched'; DIR.menaceFloor = 0; DIR.charge = null; M.vanish(0.3);
      G.audio.play('screech', { pos: G.camera.position.clone().add(new V3(0, 0, -25)), vol: 0.8 });
      await S.line('b', 'Jest! Zaprzęgnięty! Na kozioł, Borubar! JUŻ!');
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 1.0), new THREE.MeshBasicMaterial({ visible: false })); sp.position.set(-0.85, 1.3, 0.45); sp.scale.set(1.6, 1.4, 1.6); W.front.add(sp);
      let up = false; const upDef = G.inter.add(sp, { name: 'Wskocz na kozioł', silent: true, wake: 0, use: () => { up = true; } });
      await S.until(() => up || W.distTo(Pl.pos) < 0.7); S.check(tok);
      G.inter.remove(upDef); W.front.remove(sp);
      S.chase();
    });
  };
  // put the horse on its attach point in the shafts (wagon-local), stop every other mover
  S.hitchHorse = function () {
    const Hh = G.horse, W = G.wagon;
    Hh.speed = 0; Hh.stop = null; Hh.mode = 'idle'; Hh.restless = 1;
    if (Hh.g.parent) Hh.g.parent.remove(Hh.g);
    S.attachHorse(true);                                    // parent = W.horseAttachPoint, local pos/rot zero
    Hh.g.updateMatrixWorld(true);
    G.player.extraCollide = null;
    G.audio.play('clink', { pos: Hh.bit.getWorldPosition(new V3()), vol: 0.6 });
  };
  // layout of the clearing without replaying the wake stage (retry from checkpoint)
  S.wakeLayoutOnly = function () {
    const W = G.wagon, Wd = G.world;
    const s0 = 640; W.s = s0; W.placeOnRoad(s0); W.root.rotation.y = 0;
    const x0 = W.root.position.x, z0 = W.root.position.z, stopZ = z0 + 22;
    S.stop = { x: x0, z: stopZ };
    const fz = stopZ + 0.6 + 2 * WG().MOD + 0.8;
    const path = [new V3(x0 - 0.2, 0, fz + 1.5)]; let a = -0.6, p = path[0].clone();
    for (let i = 0; i < 10; i++) { a += (Math.sin(i * 1.7) * 0.35) - 0.08; p = p.clone().add(new V3(Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6)); path.push(p); }
    S.hoofPath = path;
    Wd.mode = 'clear'; Wd.clear = { cx: x0, cz: z0, len: 70, path }; Wd.seedSalt = 3;
    W.root.position.set(x0, 0, stopZ); W.front.getWorldPosition(Wd.focus); Wd.rebuild(); Wd.resetWisps(new V3(x0, 0, stopZ));
    S.showPois(false);
  };

  // ---------------- the director ----------------
  const voices = [
    { snd: 'callName', text: '„Boruuubaaar...!”', vol: 1.0 },
    { snd: 'szefCall', text: '„Borubar! Tutaj! Zostaw ten wóz, idioto!”', vol: 1.0, who: 'szef' },
    { snd: 'child', text: '(płacz dziecka)', vol: 0.8 },
    { snd: 'help', text: '„Pomocy...!”', vol: 0.9 },
    { snd: 'bell', text: '(dzwonek, gdzieś daleko)', vol: 0.5 },
  ];
  const voiceLines = G.bag(['Jak ktoś mnie teraz woła, to niech podejdzie. Ja już nie mam siły.', 'Nie idę. Nie idę. Znam takie bajki. Wszystkie źle się kończą.', 'Szef? Tutaj? Szef nie wychodzi z kantoru nawet po wypłatę.', 'Dziecko w lesie, w nocy. Nie. Po prostu nie.', 'Wołaj sobie. Ja stoję przy wozie.']);
  const scaredLines = G.bag(['Coś tam stoi. Między drzewami. Nie patrz. Patrz. Nie patrz!', 'Było bliżej. Przysięgam, że było bliżej.', 'To tylko drzewo. Drzewa nie mają oczu. Prawda?', 'Czarne oczy. Czemu one są takie czarne?']);
  function director(dt, leading) {
    const Pl = G.player, W = G.wagon, M = G.monster, Hh = G.horse, A = G.audio;
    const dW = W.distTo(Pl.pos), torch = Pl.torchLight(), lant = W.lantern.userData.on;
    const far = Math.max(0, dW - 12);
    // distance to the nearest hoofprint: following the tracks with fire is the safe way
    let dPath = 99; if (prints) for (const q of prints.userData.pts) { const d = Math.hypot(q.x - Pl.pos.x, q.z - Pl.pos.z); if (d < dPath) dPath = d; }
    const onTrack = dPath < 4 && torch > 0.3;
    // menace rises away from the wagon and in the dark
    let dm = 0;
    if (DIR.phase === 'torch') dm = -0.02;
    else {
      dm += far > 0 ? (onTrack ? 0.003 + far * 0.0004 : 0.006 + far * 0.0009) : (lant ? -0.03 : 0.004);
      dm += torch > 0.3 ? -0.006 : 0.022;
      if (DIR.lure && DIR.lure.approach) dm += 0.03;
      if (DIR.phase === 'return') dm += 0.012; if (DIR.phase === 'hitch') dm += 0.005;
    }
    DIR.menace = clamp(DIR.menace + dm * dt, DIR.menaceFloor || 0, 1);
    if (DIR.phase === 'search' && onTrack) DIR.menace = Math.min(DIR.menace, 0.8);   // no charge while you honestly follow the tracks with fire
    // lost? Borubar says what to do
    if (DIR.phase === 'search') {
      DIR.searchT = (DIR.searchT || 0) + dt;
      DIR.lostT = dPath > 7 ? (DIR.lostT || 0) + dt : 0;
      if (DIR.lostT > 8 && G.time > (DIR.tipAt || 0)) { DIR.tipAt = G.time + 25; DIR.lostT = 0; G.say('b', torch > 0.3 ? 'Zgubiłem ślady. Wróć do wozu, Borubar. Ślady zaczynają się przed dyszlem.' : 'Po ciemku śladów nie zobaczę. Ogień. Najpierw ogień.', { prio: 1 }); G.hint('Ślady kopyt zaczynają się <b>przed przodem wozu</b> i są widoczne tylko w świetle pochodni. Idź po nich i słuchaj <b>dzwoneczków</b>.', 8); }
      if (DIR.searchT > 45 && !DIR.tip2) { DIR.tip2 = true; DIR.horseT = 0; G.say('b', 'Dzwoneczki... Tam! Z tamtej strony. Za śladami.', { prio: 1 }); }
    }
    const m = DIR.menace;
    G.fx.fear = damp(G.fx.fear, smooth((m - 0.45) / 0.55) * 0.8 + (DIR.charge ? 0.4 : 0), 3, dt);
    A.target.dread = 0.2 + m * 0.8; A.target.drone = 0.4 + m * 0.5;
    // heartbeat
    DIR.heart -= dt; if (m > 0.55 && DIR.heart <= 0) { DIR.heart = lerp(1.1, 0.45, (m - 0.55) / 0.45); A.play('heart', { vol: 0.25 + m * 0.5 }); G.fx.pulse = 0.4 * m; }
    // the real horse can be heard: harness bells, snorts and stamping from where it stands
    if (!DIR.horseFound && DIR.phase !== 'torch') {
      DIR.horseT = (DIR.horseT === undefined ? 2 : DIR.horseT) - dt;
      if (DIR.horseT <= 0) {
        DIR.horseT = DIR.searchT > 45 ? rnd(2.5, 3.5) : rnd(4, 6.5);
        const hp = Hh.bit.getWorldPosition(new V3());
        A.play('jingle', { pos: hp, vol: 1.6, ref: 6, roll: 0.8, rev: 0.5, clear: true });
        const r = Math.random();
        if (r < 0.4) setTimeout(() => A.play('snort', { pos: hp, vol: 1.4, ref: 5, roll: 0.8 }), 700);
        else if (r < 0.7) setTimeout(() => A.play('stomp', { pos: hp.clone().setY(0.2), vol: 1.5, ref: 5, roll: 0.8 }), 500);
        else setTimeout(() => A.play('nicker', { pos: hp, vol: 1.3, ref: 5, roll: 0.8 }), 600);
        if (!DIR.heardHorse) { DIR.heardHorse = true; setTimeout(() => { if (S.stage === 'survival') { G.say('b', 'Słyszysz? Dzwoneczki od uprzęży! To on! Gdzieś tam...', { prio: 1 }); G.hint('Idź za <b>dzwoneczkami uprzęży</b> i śladami kopyt. Prawdziwy koń dzwoni – to, co tylko rży w mgle, nim nie jest.', 9); } }, 1500); }
      }
    }
    // horse follows when led
    if (leading && !W.shafts.visible) {
      const tgt = Pl.pos.clone().add(new V3(-Math.sin(Pl.yaw) * 1.8, 0, -Math.cos(Pl.yaw) * 1.8));
      const hp = Hh.g.position; const dx = tgt.x - hp.x, dz = tgt.z - hp.z, d = Math.hypot(dx, dz);
      const sp = d > 0.5 ? Math.min(2.4, d * 1.4) : 0;
      if (d > 0.3) { const want = Math.atan2(dx, dz); Hh.g.rotation.y += angDiff(Hh.g.rotation.y, want) * Math.min(1, dt * 3); }
      hp.x += Math.sin(Hh.g.rotation.y) * sp * dt; hp.z += Math.cos(Hh.g.rotation.y) * sp * dt; Hh.speed = sp;
    }
    // torch blown out by gusts now and then (warned by the wind)
    if (Pl.torch.lit && DIR.phase !== 'torch' && !DIR.gust && Math.random() < dt / 40) { DIR.gust = { t: 0 }; A.play('gust', { vol: 0.9 }); A.target.gust = 0.8; }
    if (DIR.gust) { DIR.gust.t += dt; Pl.torchGutter = DIR.gust.t > 0.8 && DIR.gust.t < 2.4; if (DIR.gust.t > 2.4) { A.target.gust = 0; if (Math.random() < (dW > 6 ? 0.45 : 0.15)) { Pl.douse('wind'); G.say('b', 'Nie! Zgasła! Krzesiwo, gdzie krzesiwo...', { prio: 1 }); G.hint('Przytrzymaj <kbd>F</kbd>, żeby skrzesać ogień.', 5); } DIR.gust = null; Pl.torchGutter = false; } }
    // relight with flint: hold F while torch is drawn but unlit
    if (Pl.torch.have && Pl.torch.drawn && !Pl.torch.lit && Pl.torch.fuel > 0) {
      if (G.input.keys.KeyF) { DIR.flint = (DIR.flint || 0) + dt; if (Math.random() < dt * 5) A.play('flint', { vol: 0.5, jit: 0.2 }); if (DIR.flint > 2.2) { DIR.flint = 0; Pl.lightTorch(); } }
      else DIR.flint = 0;
    }
    // the lantern goes out once while nobody watches it
    if (!DIR.lanternGone && dW > 9 && DIR.phase === 'search') {
      const lp = W.lantern.getWorldPosition(new V3()); const to = lp.sub(G.camera.position).normalize();
      if (G.camera.getWorldDirection(new V3()).dot(to) < 0) { DIR.lanternGone = true; W.lanternOn(false); setTimeout(() => { if (S.stage === 'survival') G.say('b', 'Latarnia... zgasła. Sama. Latarnie same nie gasną.', { prio: 1 }); }, 1500); }
    }
    // ---- scripted encounter on the way back: it stands between you and the wagon ----
    if (DIR.phase === 'return' && DIR.encounter === 'none' && torch > 0.4 && dW > 10 && dW < 30) {
      const wp = W.front.getWorldPosition(new V3()); const dir = wp.clone().sub(Pl.pos).setY(0).normalize();
      const pos = Pl.pos.clone().addScaledVector(dir, Math.min(8, dW - 3));
      M.appear(pos, Pl.pos, 'stand', 1.0); M.face = Pl.pos; DIR.encounter = 'stand'; DIR.encT = 0;
      A.play('clicks', { pos: pos.clone().setY(2.5), vol: 1.2 }); A.play('sting', { vol: 0.4 });
      setTimeout(() => { if (S.stage === 'survival') G.say('b', '...O kurwa.', { prio: 1 }); }, 1600);
      setTimeout(() => G.hint('Unieś ogień przed siebie – <b>patrz na to</b> z zapaloną pochodnią.', 6), 3500);
    }
    if (DIR.encounter === 'stand' || DIR.encounter === 'creep') {
      DIR.encT += dt; const d = M.distTo(Pl.pos);
      if (DIR.encT > 4 && DIR.encounter === 'stand') { DIR.encounter = 'creep'; M.state = 'creep'; M.target = Pl.pos; A.play('growl', { pos: M.pos.clone().setY(2.5), vol: 1 }); }
      if (M.lookedAt(0.9) && torch > 0.4 && d < 3.5) { repel(); DIR.encounter = 'done'; G.say('b', 'Precz! PRECZ! ...Poszło. Na razie poszło.', { prio: 1 }); DIR.menace = 0.35; }
      else if (d < 1.3 && DIR.encounter === 'creep') { S.death('dark'); return; }
      else if (torch < 0.2 && DIR.encT > 3) { DIR.encounter = 'charge'; startCharge(true); }
    }
    // ---- charges ----
    if (DIR.charge) {
      const c = DIR.charge; c.t += dt; const d = M.distTo(Pl.pos);
      if (c.t > c.wait && M.state === 'stand') { M.state = 'run'; M.target = Pl.pos; M.runSpeed = 7.5; A.play('screech', { pos: M.pos.clone().setY(2.4), vol: 1.2 }); }
      if (M.state === 'run') M.runSpeed = d > 6 ? 7.5 : 2.3;   // last metres: slow, deliberate steps toward the light
      if (M.state === 'run' && M.lookedAt(0.88) && torch > 0.4 && d < 3.5) { repel(); DIR.charge = null; DIR.menace = 0.5; G.say('b', pick(['Wynoś się! Ogień! Masz ogień!', 'Nie dziś! NIE DZIŚ!', 'A masz! I jeszcze raz!']), { prio: 1 }); Pl.torch.fuel = Math.max(0.05, Pl.torch.fuel - 0.1); }
      else if (M.state === 'run' && d < 1.2) { S.death(torch < 0.3 ? 'dark' : (dW > 12 ? 'far' : 'late')); return; }
      else if (c.t > 14) { M.vanish(0.5); DIR.charge = null; }
      return;
    }
    if (DIR.phase === 'torch' || DIR.phase === 'hitched') return;
    if (m >= 1 && DIR.encounter !== 'stand' && DIR.encounter !== 'creep') { startCharge(false); return; }
    // ---- stalking: glimpses at the fog's edge ----
    if (!DIR.charge && DIR.encounter !== 'stand' && DIR.encounter !== 'creep') {
      if (M.state === 'hidden') {
        DIR.stalkT -= dt;
        if (DIR.stalkT <= 0 && m > 0.2) {
          DIR.stalkT = lerp(14, 5, m) * (0.7 + Math.random() * 0.6);
          const back = Math.random() < 0.5 ? Math.PI : (Math.random() < 0.5 ? 1.3 : -1.3);
          const fw = G.camera.getWorldDirection(new V3()); const a = Math.atan2(fw.x, fw.z) + back + rnd(-0.3, 0.3);
          const r = lerp(13, 7, m);
          const pos = Pl.pos.clone().add(new V3(Math.sin(a) * r, 0, Math.cos(a) * r));
          M.appear(pos, Pl.pos, 'stand', 1.5); M.face = Pl.pos; M.seenT = 0; M.lifeT = 0;
          if (Math.random() < 0.6) A.play('clicks', { pos: pos.clone().setY(2.5), vol: 0.8 });
        }
      } else if (M.state === 'stand' || M.state === 'creep') {
        M.lifeT = (M.lifeT || 0) + dt;
        const d = M.distTo(Pl.pos);
        if (M.lookedAt(0.95)) { M.seenT += dt; if (M.state === 'creep') { M.state = 'stand'; M.target = null; } }
        else if (m > 0.6 && M.state === 'stand' && M.lifeT > 2) { M.state = 'creep'; M.target = Pl.pos; }
        if (M.seenT > 0.25 && !M.saidScared) { M.saidScared = true; if (Math.random() < 0.6) G.say('b', scaredLines(), { prio: 1 }); G.fx.pulse = 1; }
        if (M.seenT > 2.2 || (torch > 0.4 && d < 3.5) || M.lifeT > 18) { M.vanish(M.seenT > 2.2 ? 0.35 : 0.8); M.saidScared = false; }
        if (M.state === 'creep' && d < 3.5) startCharge(true);
      }
    }
    // ---- events: voices, lures, footsteps, the fake horse ----
    if (G.time > DIR.nextEvent && DIR.phase !== 'hitch') {
      DIR.nextEvent = G.time + rnd(9, 16);
      const r = Math.random();
      if (r < 0.45) {
        const v = pick(voices); const a = rnd(0, TAU), dist = rnd(22, 32);
        const pos = Pl.pos.clone().add(new V3(Math.sin(a) * dist, 1.6, Math.cos(a) * dist));
        if (!G.vo.hasText(v.text)) A.play(v.snd, { pos, vol: v.vol * 1.6, rev: 0.9, ref: 4 });
        G.say('voice', v.text, { dur: 3.5 });
        DIR.lure = { pos, d0: Pl.pos.distanceTo(pos), t: 0, approach: false };
        setTimeout(() => { if (S.stage === 'survival' && Math.random() < 0.7) G.say('b', voiceLines(), { prio: 1 }); }, 3800);
      } else if (r < 0.65) {
        // footsteps right behind
        const back = Pl.pos.clone().add(new V3(-Math.sin(Pl.yaw) * 2.2, 0, -Math.cos(Pl.yaw) * 2.2));
        for (let k = 0; k < 4; k++) setTimeout(() => A.play('step' + k, { pos: back, vol: 0.9, rate: 0.85 }), k * 420);
        DIR.menace += 0.05;
      } else if (r < 0.8 && DIR.phase === 'search') {
        // a horse in the distance... that is not your horse
        const fw = G.camera.getWorldDirection(new V3()); const a = Math.atan2(fw.x, fw.z) + rnd(-0.5, 0.5); const dist = rnd(9, 12);
        const fh = S.fakeHorse; fh.position.copy(Pl.pos).add(new V3(Math.sin(a) * dist, 0, Math.cos(a) * dist)); fh.rotation.y = a + Math.PI / 2; fh.visible = true; fh.userData.t = 0;
        A.play('nicker', { pos: fh.position.clone().setY(1.6), vol: 1.1, rate: 0.62 });
      } else {
        A.around('knock', rnd(-3, 3), rnd(8, 16), { vol: 1 }); A.around('crack' + ((Math.random() * 3) | 0), rnd(-3, 3), rnd(6, 12), { vol: 1.2 });
      }
    }
    if (DIR.lure) { DIR.lure.t += dt; const d = Pl.pos.distanceTo(DIR.lure.pos); DIR.lure.approach = d < DIR.lure.d0 - 4 && dW > 8; if (DIR.lure.t > 18) DIR.lure = null; }
    const fh = S.fakeHorse;
    if (fh && fh.visible) { fh.userData.t += dt; const d = fh.position.distanceTo(Pl.pos); fh.material.opacity = 0.85 * Math.min(1, fh.userData.t); if (d < 5 || fh.userData.t > 12 || (torch > 0.4 && d < 6.5)) { fh.visible = false; if (d < 7) { G.say('b', 'Gdzie... Przecież tu stał. Stał tu koń!', { prio: 1 }); DIR.menace += 0.15; } } }
  }
  function startCharge(close) {
    const Pl = G.player, M = G.monster;
    const fw = G.camera.getWorldDirection(new V3()); const a = Math.atan2(fw.x, fw.z) + Math.PI + rnd(-0.7, 0.7);
    const r = close ? 9 : 16;
    const pos = Pl.pos.clone().add(new V3(Math.sin(a) * r, 0, Math.cos(a) * r));
    M.appear(pos, Pl.pos, 'stand', 0.3); M.face = Pl.pos;
    DIR.charge = { t: 0, wait: close ? 0.6 : 1.6 };
    G.audio.play('clicks', { pos: pos.clone().setY(2.5), vol: 1.5 });
    G.audio.play('growl', { pos: pos.clone().setY(2.3), vol: 1.3 });
    G.fx.pulse = 1;
    setTimeout(() => { if (S.stage === 'survival' && DIR.charge) G.say('b', 'Coś... coś biegnie! ZA MNĄ!', { prio: 1 }); }, 700);
  }
  function repel() {
    const M = G.monster;
    M.state = 'recoil'; M.t = 0; M.target = null;
    G.audio.play('screech', { pos: M.pos.clone().setY(2.5), vol: 1.4 });
    G.fx.pulse = 1; G.fx.white = 0.12; setTimeout(() => G.fx.white = 0, 120);
    setTimeout(() => M.vanish(0.4), 700);
    DIR.repels++; G.story.stats.repels = (G.story.stats.repels || 0) + 1;
    G.player.torchGutter = true; setTimeout(() => G.player.torchGutter = false, 900);
  }
  S.repel = repel;
})();
