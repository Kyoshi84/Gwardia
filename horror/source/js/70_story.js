// ============================================================================
// STORY FRAMEWORK + STAGE 2/3: the journey through the forest at dusk.
// Sequences are async functions; S.wait/S.until reject when the story restarts
// (death, retry, menu), so a stale sequence can never act on a new one.
// ============================================================================
(function () {
  const S = G.story = { token: 0, waiters: [], stage: '', tick: null, checkpoint: 'travel', stats: { comments: 0, micros: 0, start: 0, deaths: 0 } };
  class Cancel extends Error { }
  S.Cancel = Cancel;
  S.wait = sec => new Promise((res, rej) => S.waiters.push({ t: G.time + sec, res, rej, tok: S.token }));
  S.until = (fn, timeout) => new Promise((res, rej) => S.waiters.push({ fn, t: timeout ? G.time + timeout : Infinity, res, rej, tok: S.token }));
  S.check = (tok) => { if (tok !== S.token) throw new Cancel(); };
  S.line = async (who, text, o) => { const tok = S.token; await G.say(who, text, o); S.check(tok); };
  S.lines = async (arr) => { for (const [w, t, o] of arr) await S.line(w, t, o); };
  S.run = function (name, fn) {
    S.token++; S.waiters.forEach(w => w.rej(new Cancel())); S.waiters = []; S.tick = null; S.stage = name;
    G.subs.clear();
    const tok = S.token;
    Promise.resolve().then(fn).catch(e => { if (!(e instanceof Cancel)) console.error(e); });
    return tok;
  };
  G.onUpdate(dt => {
    if (!G.state || !G.state.running) return;
    for (let i = S.waiters.length - 1; i >= 0; i--) {
      const w = S.waiters[i];
      if (w.tok !== S.token) { S.waiters.splice(i, 1); w.rej(new Cancel()); continue; }
      let done = G.time >= w.t; if (!done && w.fn) { try { done = !!w.fn(); } catch (e) { console.error(e); done = true; } }
      if (done) { S.waiters.splice(i, 1); w.res(); }
    }
    if (S.tick) S.tick(dt);
  }, 15);

  // fades via the post-process
  S.fade = async (to, sec) => { const from = G.fx.dark, t0 = G.time, tok = S.token; await S.until(() => { G.fx.dark = lerp(from, to, smooth((G.time - t0) / sec)); return G.time - t0 >= sec; }); S.check(tok); };

  // --------------------------------------------------------------------------
  // common setup
  // --------------------------------------------------------------------------
  const WG = () => G.wagon, H = () => G.horse, P = () => G.player;
  S.resetCommon = function () {
    const M = G.monster; M.hide(); M.target = null; M.face = null;
    G.fx.fear = 0; G.fx.red = 0; G.fx.white = 0; G.fx.lid = 0; G.fx.blur = 0; G.fx.chroma = 0; G.fx.wobble = 0; G.fx.muffle = 0;
    G.audio.target.drone = 0; G.audio.target.dread = 0; G.audio.target.gust = 0; G.audio.tinnitus(0);
    G.audio.stopAll && G.audio.stopAll();
    G.player.torch.snd = null;
    G.world.hideHandTrees();
    G.drowsy.active = false; G.drowsy.reset(0.1);
    G.wagon.shake = 0; G.wagon.lanternMul = 1; G.wagon.scatterMul = 1;
    if (S.cleanup) { S.cleanup(); S.cleanup = null; }
    G.horse.restless = 0; G.horse.mode = 'walk'; G.horse.speed = 0;
    G.player.lookEnabled = true; G.player.interactEnabled = true; G.player.canMove = true; G.player.speedMul = 1; G.player.rollExtra = 0; G.player.extraCollide = null;
  };
  S.attachHorse = function (on) {
    const h = G.horse;
    if (on) { G.wagon.horseMount.add(h.g); h.g.position.set(0, 0, 0); h.g.rotation.set(0, 0, 0); }
    h.g.visible = on; G.wagon.shafts.visible = on;
  };
  S.driveTick = function (dt, opts = {}) {
    const W = G.wagon;
    W.s += W.speed * dt;
    if (opts.straight) { const x = W.root.position.x; W.root.position.z += W.speed * dt; W.root.position.x = x; }
    else W.placeOnRoad(W.s);
    G.horse.speed = W.speed;
    W.front.getWorldPosition(G.world.focus);
  };

  // --------------------------------------------------------------------------
  // interactables that belong to the seat
  // --------------------------------------------------------------------------
  S.setupSeatInteract = function () {
    if (S._seatInter) return;
    S._seatInter = true;
    const W = G.wagon, Hh = G.horse;
    const L = {
      horse: ['No, przynajmniej jeden z nas wie, dokąd jedzie.', 'Dobry konik. Lepszy ode mnie. Nie pije.', 'Jak ty się nazywasz? Nie pamiętam. Będziesz... Koń.', 'Ty też byś się napił, co? Nie? Abstynent jeden.', 'Prowadź, koniku. Ja tu tylko siedzę.', 'Uszy mu chodzą. Coś słyszy. Albo mnie.'],
      reins: ['Trzymaj się, chłopie. Ja też nie wiem, co robię.', 'Lejce. Trzymam. Mniej więcej.', 'Jakby co, to ja prowadzę. Oficjalnie.', 'Ciągnę w lewo, jedzie prosto. Demokracja.'],
      wheel: ['Koło się kręci. Dopóki się kręci, jest dobrze.', 'Skrzypi jak moje kolano.', 'Szef mówił, żeby nie rozbić wozu. Koła całe. Na razie.'],
      boots: ['Buty. Lewy i prawy. Przynajmniej tyle się zgadza.', 'Dziura w podeszwie. Ale za to wentylacja.', 'Te buty widziały więcej karczm niż kościołów.', 'Jak zdejmę, to koń zemdleje. Lepiej nie.'],
      whip: ['Bat. Nie używam. Koń i tak wie lepiej.', 'Mógłbym strzelić z bata. Ale po co psuć koniowi humor.'],
      lantDay: ['Latarnia. Jeszcze za jasno na latarnię.', 'Na noc się przyda. Oby nie była potrzebna.'],
      lantOn: ['Świeci. Dobrze. Niech świeci.', 'Bez niej to bym nawet konia nie widział.', 'Ciepła. Jedyna ciepła rzecz w tym lesie.'],
    };
    G.inter.add(Hh.proxy, { name: 'Koń', lines: L.horse, wake: 0.16, use: () => { G.audio.play('nicker', { pos: Hh.bit.getWorldPosition(new V3()), vol: 0.7 }); Hh.toss = 0.6; }, can: () => G.player.mode === 'seat' && Hh.g.visible });
    const reinsProxy = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.5), new THREE.MeshBasicMaterial({ visible: false })); reinsProxy.position.set(-0.22, 1.55, 0.95); W.front.add(reinsProxy);
    S.reinsDef = G.inter.add(reinsProxy, { name: 'Lejce', lines: L.reins, wake: 0.12, use: (d) => { G.player.tug = 1; G.audio.play('snort', { pos: Hh.bit.getWorldPosition(new V3()), vol: 0.6 }); if (S.onReins) { const f = S.onReins; return f(d); } }, can: () => G.player.mode === 'seat' && Hh.g.visible });
    const wheelProxy = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 1.0), new THREE.MeshBasicMaterial({ visible: false })); wheelProxy.position.set(0.86, 0.5, 0.1); W.front.add(wheelProxy);
    G.inter.add(wheelProxy, { name: 'Koło', lines: L.wheel, wake: 0.12, snd: 'creak2', can: () => G.player.mode === 'seat' });
    const bootProxy = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.35), new THREE.MeshBasicMaterial({ visible: false })); bootProxy.position.set(-0.22, 1.05, 0.95); W.front.add(bootProxy);
    G.inter.add(bootProxy, { name: 'Buty', lines: L.boots, wake: 0.12, can: () => G.player.mode === 'seat' });
    const whipProxy = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.9, 0.15), new THREE.MeshBasicMaterial({ visible: false })); whipProxy.position.set(0.68, 1.9, 0.8); W.front.add(whipProxy);
    G.inter.add(whipProxy, { name: 'Bat', lines: L.whip, wake: 0.1, can: () => G.player.mode === 'seat' });
    S.lanternDef = G.inter.add(W.lantern, {
      name: 'Latarnia', wake: 0.12, silent: true, can: () => G.player.mode === 'seat' || G.player.mode === 'walk',
      use: () => {
        const lu = W.lantern.userData;
        if (!lu.on && (S.stage === 'travel' && G.world.env.sunI > 1.4)) { G.say('b', pick(L.lantDay), { comment: true }); return; }
        if (!lu.on) {
          if (S.stage !== 'travel' && !(G.player.torch.lit && G.player.torch.drawn)) { G.say('b', 'Zgasła. Potrzebuję ognia. Pochodnia by się przydała.', { comment: true }); return; }
          G.audio.play('flint', { pos: W.lantern.getWorldPosition(new V3()) }); setTimeout(() => { W.lanternOn(true); G.audio.play('ignite', { pos: W.lantern.getWorldPosition(new V3()), vol: 0.4 }); }, 450);
          G.say('b', S.stage === 'travel' ? 'No. Od razu raźniej. Trochę.' : 'Pali się. Nie gaśnij mi więcej, słyszysz?', { comment: true }); G.emit('lanternLit'); return;
        }
        G.say('b', pick(L.lantOn), { comment: true });
      }
    });
    // the bottle: a running gag with consequences
    S.bottleDef = G.inter.add(W.bottle, {
      name: 'Butelka', wake: 0, silent: true, can: () => G.player.mode === 'seat' && W.bottle.visible,
      use: (d) => {
        const n = d.uses;
        const drink = () => { G.audio.play('slosh', { vol: 0.6 }); setTimeout(() => G.audio.play('gulp', { vol: 0.8 }), 600); G.player.drunk = Math.min(1.3, G.player.drunk + 0.18); G.drowsy.wake(0.35); G.drowsy.baseRate *= 1.12; G.fx.pulse = 1; };
        if (n === 1) G.say('b', 'Nie. Nie teraz. Po robocie.', { comment: true });
        else if (n === 2) { G.say('b', 'Powiedziałem: nie. ...No dobra. Łyczek. Dla zdrowia.', { comment: true }); drink(); }
        else if (n === 3) {
          // the last one: he empties the whole bottle and passes out on the spot
          G.say('b', 'Ostatni. Słowo woźnicy.', { comment: true });
          G.audio.play('slosh', { vol: 0.7 }); setTimeout(() => G.audio.play('gulp', { vol: 0.9 }), 500); setTimeout(() => G.audio.play('gulp', { vol: 0.9, rate: 0.9 }), 1100);
          G.player.drunk = Math.min(1.3, G.player.drunk + 0.25); W.bottle.userData.empty = true;
          W.bottle.material.opacity = 0.45; W.bottle.rotation.z = 0.6;
          setTimeout(() => { if (G.player.mode === 'seat') G.drowsy.passOut(3.2, 'Co...? Gdzie... A, butelka. Pusta. Słowo woźnicy jest nic niewarte. Każdy to wie.'); }, 1600);
        }
        else G.say('b', pick(['Pusta. Kto wypił?! ...A, ja.', 'Pusta jak mój łeb. I jak moja sakiewka.', 'Wącham. Samo wąchanie też się liczy.']), { comment: true });
        G.audio.play('clink', { pos: W.bottle.getWorldPosition(new V3()), vol: 0.5 });
      }
    });
  };

  // --------------------------------------------------------------------------
  // roadside points of interest
  // --------------------------------------------------------------------------
  S.buildPois = function () {
    if (S._pois) { G.world.pois.forEach(p => { p.done = false; p.gaze = 0; p.obj.visible = true; }); return; }
    S._pois = true;
    const W = G.world;
    const place = (o, s, side, off = 3.4, rot = 0) => { const x = W.roadX(s) + side * (W.roadW / 2 + off); o.position.set(x, 0, s); o.rotation.y = (side > 0 ? -Math.PI / 2 : Math.PI / 2) + rot; G.scene.add(o); return o; };
    const ms1 = place(G.props.milestone(['CARROBURG', 'XII MIL']), 46, 1, 1.0);
    W.addPoi({ obj: ms1, h: 0.5, r: 0.6, lines: ['Carroburg, dwanaście mil. Dwanaście! Do rana będę.'], wake: 0.3 });
    const sh = place(G.props.shrine(), 118, -1, 1.6);
    W.addPoi({ obj: sh, h: 1.8, r: 0.6, lines: ['Kapliczka Sigmara. Sigmarze, chroń pijaków i woźniców. Zwłaszcza tych, co są jednym i drugim.'], wake: 0.3 });
    const gb = place(G.props.gibbet(), 188, 1, 2.2);
    const crowsG = []; for (let i = 0; i < 2; i++) { const c = G.makeCrow(); c.position.set(0.15 - i * 0.3, 3.15 - 1.1 + 0.02, 0); gb.userData.swing.add(c); crowsG.push(c); }
    W.addPoi({ obj: gb, h: 2.4, r: 0.8, lines: ['Wisielec w klatce. No, ten już nie dojedzie.', 'Ciekawe, co zrobił. Może też zasnął na wozie.'], wake: 0.3, onSpot: () => G.audio.play('chain', { pos: gb.position.clone().setY(3), vol: 1.2 }) });
    S.gibbet = gb;
    const wr = place(G.props.wreck(), 258, -1, 2.4, 0.4);
    W.addPoi({ obj: wr, h: 0.6, r: 1.6, lines: ['Ktoś tu się rozbił. Szef by się ucieszył. Znaczy – nie ucieszył.', 'Wóz w rowie. Woźnicy nie widać. To dobrze. Chyba.'], wake: 0.3 });
    const cc = place(G.props.carcass(), 322, 1, 1.6, 0.8);
    S.carcassCrows = [];
    for (let i = 0; i < 4; i++) { const c = G.makeCrow(); c.position.set((Math.random() - 0.5) * 0.8, 0.45, (Math.random() - 0.5) * 1.2); c.rotation.y = Math.random() * 6; cc.add(c); c.userData.home = c.position.clone(); S.carcassCrows.push(c); }
    W.addPoi({ obj: cc, h: 0.3, r: 1.2, lines: ['Padły jeleń. Coś go zjadło. Do połowy. Najlepszą połowę.', 'Kruki mają kolację. Ja nie miałem.'], wake: 0.3 });
    S.carcass = cc;
    const tt = place(G.props.totem(), 382, -1, 1.8);
    W.addPoi({ obj: tt, h: 2.4, r: 0.6, lines: ['Totem zwierzoludzi... Rogate łby. To już nie jest dobry las.', 'Nie patrz na to, Borubar. Nie patrz. ...Za późno.'], wake: 0.35, onSpot: () => { G.audio.target.drone = 0.4; } });
    const owlPost = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 3.2, 7), W.mats.logMat); pole.position.y = 1.6; owlPost.add(pole);
    const owl = G.makeOwl(); owl.position.y = 3.2; owlPost.add(owl); S.owl = owl;
    place(owlPost, 446, 1, 2.2);
    W.addPoi({ obj: owlPost, h: 3.4, r: 0.5, need: 0.5, lines: ['Sowa. Patrzy. Wszystko dziś na mnie patrzy.', 'Hu-hu. Też cię lubię.'], wake: 0.3, onSpot: () => G.audio.play('owl', { pos: owl.getWorldPosition(new V3()), vol: 1 }) });
    const ms2 = place(G.props.milestone(['CARROBURG', 'XII MIL']), 506, 1, 1.0, 0.1);
    W.addPoi({ obj: ms2, h: 0.5, r: 0.6, need: 0.5, lines: ['Carroburg... dwanaście mil? Przecież mijałem już ten kamień... Albo to inny kamień. Wszystkie kamienie wyglądają tak samo.'], wake: 0.35, onSpot: () => { G.audio.target.drone = 0.6; G.audio.target.dread = 0.2; G.audio.play('sting', { vol: 0.25 }); } });
    S.poiObjs = [ms1, sh, gb, wr, cc, tt, owlPost, ms2];
  };
  S.showPois = on => { (S.poiObjs || []).forEach(o => o.visible = on); };

  // --------------------------------------------------------------------------
  // STAGE 2+3: TRAVEL (late afternoon -> night), ends with Borubar falling asleep
  // --------------------------------------------------------------------------
  const SLEEP_S = 610;
  S.travel = function (fromIntro) {
    S.run('travel', async () => {
      const tok = S.token;
      S.resetCommon(); S.checkpoint = 'travel';
      const W = G.wagon, Wd = G.world, Pl = G.player, D = G.drowsy;
      Wd.mode = 'road'; Wd.clear = null; Wd.noTreesFrom = undefined; Wd.seedSalt = 0;
      W.setModules(2); W.lanternOn(false); W.bottle.visible = true; W.root.visible = true;
      S.attachHorse(true); G.horse.mode = 'walk';
      S.buildPois(); S.showPois(true); S.setupSeatInteract();
      if (S.bottleDef) S.bottleDef.uses = 0;
      W.bottle.userData.empty = false; W.bottle.material.opacity = 0.85; W.bottle.rotation.z = 0.1;
      if (!fromIntro) { W.s = 6; W.speed = 2.3; Pl.yaw = 0; Pl.pitch = -0.08; Wd.envTo('after', 0); }
      W.placeOnRoad(W.s); W.front.getWorldPosition(Wd.focus); Wd.updateChunks(true); Wd.resetWisps(G.camera.position);
      Pl.setMode('seat'); Pl.drunk = 0.6;
      Pl.torch.have = false; Pl.torch.drawn = false; Pl.torch.lit = false;
      D.active = true; D.reset(0.12); D.baseRate = 1 / 170; D.cap = 1;
      G.audio.target.wind = 0.35; G.audio.target.leaves = 0.25;
      if (S.carcassCrows) S.carcassCrows.forEach(c => { c.position.copy(c.userData.home); c.userData.fly = null; c.visible = true; });
      let rumble = G.audio.play('rumble', { loop: true, vol: 0.0, follow: W.body, off: new V3(0, 0.4, 1.5), ref: 2 });
      let nextCreak = 1, nextAmb = 4, lit = false;
      S.cleanup = () => { if (rumble) rumble.stop(0.3); };
      // per-frame
      S.tick = (dt) => {
        const target = W.s < SLEEP_S - 10 ? 2.35 : 1.6;
        W.speed = damp(W.speed, target + (W.swerve ? 0.6 : 0), 0.8, dt);
        S.driveTick(dt);
        if (W.swerve) { W.swerve.t += dt; W.root.rotation.y += Math.sin(W.swerve.t * 3) * 0.12 * Math.max(0, 1 - W.swerve.t / 1.6); if (W.swerve.t > 1.6) W.swerve = null; }
        if (rumble) rumble.vol(0.35 * Math.min(1, W.speed / 2), 0.2);
        const s = W.s;
        // light: afternoon -> dusk -> night
        if (s < 230) Wd.envMix('after', 'dusk', smooth((s - 60) / 170));
        else Wd.envMix('dusk', 'night', smooth((s - 230) / 220));
        D.baseRate = lerp(1 / 170, 1 / 95, smooth((s - 40) / 520));
        G.audio.target.wind = 0.3 + 0.2 * smooth((s - 200) / 200); G.audio.target.leaves = 0.25 - 0.15 * smooth((s - 300) / 100);
        // creaks of the wagon
        nextCreak -= dt; if (nextCreak <= 0) { nextCreak = 0.8 + Math.random() * 2.4; G.audio.play('creak' + ((Math.random() * 5) | 0), { follow: W.body, off: new V3((Math.random() - 0.5) * 1.4, 1, Math.random() * W.zf), vol: 0.32 + Math.random() * 0.25, jit: 0.2, rev: 0.15 }); }
        // forest ambience: crows by day, owls by night, cracks and knocks
        nextAmb -= dt; if (nextAmb <= 0) {
          nextAmb = 3 + Math.random() * 6;
          const night = smooth((s - 250) / 200);
          const r = Math.random();
          if (r < 0.45 * (1 - night)) G.audio.around('crow' + ((Math.random() * 2) | 0), rnd(-3, 3), rnd(18, 40), { vol: 0.9, dy: 6, rev: 0.4 });
          else if (r < 0.6) G.audio.around('crack' + ((Math.random() * 3) | 0), rnd(-3, 3), rnd(10, 30), { vol: 0.8 + night, rev: 0.4 });
          else if (night > 0.3 && r < 0.75) G.audio.around('owl', rnd(-3, 3), rnd(20, 40), { vol: 0.6, dy: 5, rev: 0.5 });
          else if (night > 0.5 && r < 0.85) G.audio.around('knock', rnd(-3, 3), rnd(15, 30), { vol: 0.7, rev: 0.6 });
          else if (night > 0.6 && r < 0.92) G.audio.around('whisper' + ((Math.random() * 4) | 0), rnd(-3, 3), rnd(6, 14), { vol: 0.4, rev: 0.6 });
        }
        // swinging gibbet and owl head
        if (S.gibbet) { S.gibbet.userData.swing.rotation.z = Math.sin(G.time * 0.7) * 0.06; S.gibbet.userData.swing.rotation.x = Math.sin(G.time * 0.5) * 0.04; }
        if (S.owl) { const op = S.owl.getWorldPosition(new V3()); const cp = G.camera.position; S.owl.userData.head.rotation.y = clamp(Math.atan2(cp.x - op.x, cp.z - op.z) - S.owl.parent.rotation.y, -2.4, 2.4); }
        // crows flee the carcass as the wagon passes
        if (S.carcassCrows && Math.abs(s - 322) < 14) S.carcassCrows.forEach((c, i) => { if (!c.userData.fly) { c.userData.fly = { t: 0, d: new V3(rnd(-1, 1), 1, rnd(-1, 1)).normalize() }; if (i === 0) { G.audio.play('flap', { pos: c.getWorldPosition(new V3()), vol: 1 }); G.audio.play('crow0', { pos: c.getWorldPosition(new V3()), vol: 1 }); } } });
        if (S.carcassCrows) S.carcassCrows.forEach(c => { const f = c.userData.fly; if (!f) return; f.t += dt; c.position.addScaledVector(f.d, dt * 4); c.userData.wings.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * Math.sin(G.time * 25) * 0.9); if (f.t > 5) c.visible = false; });
        // lantern reminder
        if (!lit && W.lantern.userData.on) lit = true;
      };
      // ---------- scripted beats ----------
      await S.until(() => W.s > 22); S.check(tok);
      G.hint('Rozglądaj się <b>myszą</b>. Oglądaj rzeczy na wozie i przy drodze: <kbd>LPM</kbd> / <kbd>E</kbd>.', 9);
      await S.wait(5);
      await S.line('b', 'Las. Dużo lasu. Coraz więcej lasu.');
      await S.until(() => D.level > 0.45 || W.s > 150);
      await S.line('thought', 'Oczy mi się kleją... Muszę się czymś zająć.');
      G.hint('Senność rośnie, gdy gapisz się w jeden punkt. <b>Zmieniaj punkt patrzenia</b>, wypatruj rzeczy przy drodze, zagaduj konia.', 9);
      await S.until(() => W.s > 235);
      if (!W.lantern.userData.on) { await S.line('b', 'Ciemno się robi. Trzeba zapalić latarnię.'); G.hint('Latarnia wisi po prawej stronie kozła: <kbd>E</kbd>', 7); }
      await S.until(() => W.lantern.userData.on || W.s > 300);
      if (!W.lantern.userData.on) { G.audio.play('flint', { vol: 0.6 }); W.lanternOn(true); await S.line('b', 'Dobra, sam zapalę. Jak zawsze wszystko sam.'); }
      await S.until(() => W.s > 340);
      G.audio.around('knock', -1.9, 18, { vol: 1.1, rev: 0.6 });
      await S.wait(1.6);
      await S.line('b', 'Kto tam puka? W lesie? Dzięcioł. Na pewno dzięcioł. Nocny dzięcioł.');
      await S.until(() => W.s > 400);
      G.audio.around('whisperName', Math.PI * 0.85, 1.2, { vol: 0.55, rev: 0.2 });
      await S.wait(1.5);
      await S.line('b', 'Co...? Ktoś coś mówił? ...Koniu, to ty?');
      G.horse.restless = 0.3;
      // first glimpse of Czarnoki among the trees
      await S.until(() => W.s > 540);
      S.glimpse();
      await S.until(() => W.s > 562);
      if (!G.vo.hasText('„Boruuubaaar...”')) G.audio.around('callName', 1.2, 35, { vol: 0.9, rev: 0.9 });
      G.say('voice', '„Boruuubaaar...”', { dur: 3 });
      await S.wait(3);
      await S.line('b', 'Ktoś mnie woła? Tu? Zdawało mi się. Za dużo piwa. Albo za mało.');
      G.horse.restless = 0.5; G.audio.play('snort', { pos: G.horse.bit.getWorldPosition(new V3()), vol: 1 });
      // falling asleep (scripted, cannot be avoided)
      await S.until(() => W.s > SLEEP_S);
      G.audio.target.drone = 0.25; D.cap = 1;
      await S.line('b', 'Dobra... nikt nie woła. Nikt nie puka. Wszystko w porządku.');
      G.audio.play('yawn', { vol: 0.7 });
      await S.wait(1.5);
      const sleep = D.forceSleep(14);
      await S.wait(3); await S.line('thought', 'Tylko... na chwilkę... zamknę oczy...', { dur: 4 });
      G.audio.play('snore', { vol: 0.5 });
      await sleep; S.check(tok);
      G.fx.dark = 1; G.fx.muffle = 1;
      G.audio.play('whisperName', { vol: 0.35, rev: 0.9 });
      await S.wait(1.5);
      G.say('szef', '„...i przede wszystkim nie zasnąć...”', { dur: 3, name: '', cls: 'voice', mumble: false });
      G.audio.play('mumS1', { vol: 0.2, rate: 0.7, rev: 1 });
      await S.wait(3.5);
      S.wake();
    });
  };
  // Czarnoki standing between trees: gone when looked at, or when passed
  S.glimpse = function () {
    const W = G.wagon, M = G.monster;
    const ahead = W.s + 34; const side = -1;
    const pos = new V3(G.world.roadX(ahead) + side * 13, 0, ahead);
    M.appear(pos, G.camera.position, 'stand', 1.2); M.face = G.camera.position;
    let seen = 0;
    const prevTick = S.tick;
    S.tick = (dt) => {
      prevTick(dt);
      if (M.state === 'hidden') return;
      if (M.lookedAt(0.97)) seen += dt;
      if (seen > 0.35 && M.opT > 0) { M.vanish(0.15); G.audio.play('sting', { vol: 0.5 }); G.fx.pulse = 1; G.drowsy.wake(0.5); setTimeout(() => G.say('b', 'Co to... Widziałeś to, koniku? Nie widziałeś. Ja też nie.', { prio: 1 }), 900); G.horse.restless = 0.6; }
      if (W.s > ahead + 4 && M.opT > 0) M.vanish(0.6);
    };
  };
})();
