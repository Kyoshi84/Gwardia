// ============================================================================
// MAIN: boot, menus, pause, death/end screens, keys, game loop.
// ============================================================================
(function () {
  const $ = G.$, S = G.story;
  G.state = { running: false, booted: false };
  const ui = G.ui = {};
  // ---------------- settings UI ----------------
  function syncSettings() {
    document.querySelectorAll('#qSeg button').forEach(b => b.classList.toggle('on', +b.dataset.q === G.set.q));
    for (const id of ['sensR', 'sensR2']) $(id).value = G.set.sens;
    for (const id of ['volR', 'volR2']) $(id).value = G.set.vol;
    $('skipI').checked = !!G.set.skipIntro;
  }
  syncSettings();
  document.querySelectorAll('#qSeg button').forEach(b => b.onclick = () => { if (G.state.booted) return; G.set.q = +b.dataset.q; G.saveSet(); syncSettings(); });
  for (const id of ['sensR', 'sensR2']) $(id).oninput = e => { G.set.sens = +e.target.value; G.saveSet(); syncSettings(); };
  for (const id of ['volR', 'volR2']) $(id).oninput = e => { G.set.vol = +e.target.value; G.saveSet(); G.audio.setVolume(G.set.vol); syncSettings(); };
  $('skipI').onchange = e => { G.set.skipIntro = e.target.checked; G.saveSet(); };

  // ---------------- boot ----------------
  const tick = () => new Promise(r => setTimeout(r, 20));
  async function boot() {
    const lt = $('loadT');
    $('goB').disabled = true;
    lt.textContent = 'Strojenie dźwięków lasu…'; await tick();
    try { G.audio.init(); G.audio.resume(); } catch (e) { console.warn('audio', e); }
    lt.textContent = 'Sadzenie drzew…'; await tick();
    G.world.init();
    lt.textContent = 'Zaprzęganie konia…'; await tick();
    G.horse = G.makeHorse();
    G.onUpdate(dt => G.horse.update(dt), 25);
    lt.textContent = 'Budzenie Borubara…'; await tick();
    G.player.init();
    lt.textContent = 'Coś się porusza w mgle…'; await tick();
    G.monster.init();
    G.vo.probe().then(n => { if (n) { console.log('voice-over: ' + n + ' nagrań'); G.vo.prefetch(); } }).catch(() => { });
    G.post.rebuild();
    G.resize();
    G.state.booted = true;
    lt.textContent = '';
  }
  // which stage to start (URL ?stage=… for testing)
  function startStage(name) {
    G.fx.dark = 1;
    G.world.envOverride = {};
    const map = { intro: () => S.intro(), depart: () => S.depart(), travel: () => S.travel(false), dusk: () => { S.travel(false); setTimeout(() => { G.wagon.s = 520; }, 60); }, sleep: () => { S.travel(false); setTimeout(() => { G.wagon.s = 596; }, 60); }, wake: () => S.wake(), anomaly: () => { S.wakeLayoutOnly(); G.wagon.root.position.set(S.stop.x, 0, S.stop.z); S.anomaly(); }, survival: () => { S.wakeLayoutOnly(); S.survival(false); }, chase: () => { S.wakeLayoutOnly(); S.chase(); }, ending: () => { S.wakeLayoutOnly(); S.chase(); setTimeout(() => { G.wagon.s += 545; }, 200); } };
    (map[name] || map.intro)();
    if (name !== 'intro' && name !== 'depart' && name !== 'wake' && name !== 'chase' && name !== 'ending') setTimeout(() => { if (G.fx.dark > 0.9) S.fade(0, 1).catch(() => { }); }, 300);
  }
  G.startStage = startStage;
  $('goB').onclick = async () => {
    if (!G.state.booted) await boot();
    $('startP').hidden = true; $('endP').hidden = true;
    G.wantLock = true; G.requestLock();
    $('dot').hidden = false;
    G.state.running = true; G.paused = false;
    S.stats.start = G.time;
    const st = G.params.get('stage') || (G.set.skipIntro ? 'depart' : 'intro');
    startStage(st);
  };

  // ---------------- pause ----------------
  const names = { intro: 'Karczma', depart: 'Skład transportowy', travel: 'Droga przez las', wake: 'Mgła', anomaly: 'Wóz', survival: 'Mgła', chase: 'Ucieczka', ending: 'Carroburg', death: '' };
  function pause() {
    if (!G.state.running || G.paused || !$('deadP').hidden || !$('endP').hidden) return;
    G.paused = true; $('pauseP').hidden = false; $('pauseWhere').textContent = 'Etap: ' + (names[S.stage] || S.stage);
    if (G.audio.ctx) G.audio.ctx.suspend(); G.vo.pauseAll();
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function resume() {
    $('pauseP').hidden = true; G.paused = false; if (G.audio.ctx) G.audio.ctx.resume(); G.vo.resumeAll();
    G.wantLock = true; G.requestLock();
  }
  G.on('lockLost', pause);
  $('resumeB').onclick = resume;
  $('retryB').onclick = () => { resume(); restart(S.checkpoint); };
  $('menuB').onclick = () => { resume(); restart('intro'); };
  function restart(cp) {
    G.fx.dark = 1; G.fx.red = 0; G.fx.white = 0;
    G.player.rollExtra = 0;
    const map = { intro: 'intro', travel: 'travel', wake: 'wake', survival: 'survival', chase: 'chase' };
    startStage(map[cp] || 'intro');
  }
  G.restart = restart;
  // ---------------- death / end ----------------
  ui.showDeath = (ep, tip, cp) => {
    $('deadEp').textContent = ep; $('deadTip').textContent = tip; $('deadP').hidden = false;
    G.wantLock = false; if (document.pointerLockElement) document.exitPointerLock();
    $('deadRetryB').onclick = () => { $('deadP').hidden = true; G.wantLock = true; G.requestLock(); restart(cp); };
    $('deadMenuB').onclick = () => { $('deadP').hidden = true; G.wantLock = true; G.requestLock(); restart('intro'); };
    $('deadRetryB').focus();
  };
  // end of the story: freeze the game, free the mouse, fade in the epilogue line by line (no sound)
  let ending = false;
  ui.showEnd = () => {
    if (ending) return; ending = true;
    S.run('end', () => { });                      // no more story events or ticks
    G.state.running = false;                       // no updates: monster, survival, drowsiness, input
    G.monster.hide(); G.drowsy.active = false; G.fx.dark = 1;
    G.audio.stopAll(); G.vo.pauseAll(); G.vo.playing.clear();
    Object.assign(G.audio.target, { wind: 0, leaves: 0, drone: 0, dread: 0, gust: 0 }); G.audio.updLoops && G.audio.updLoops(); G.audio.tinnitus(0);
    G.wantLock = false; if (document.pointerLockElement) document.exitPointerLock();
    G.$('dot').hidden = true; G.$('prompt').classList.remove('on'); G.subs.clear();
    const P = $('endP'), items = [...P.querySelectorAll('.rise')];
    items.forEach(e => e.classList.remove('in')); P.hidden = false;
    requestAnimationFrame(() => P.classList.add('on'));
    items.forEach((e, i) => setTimeout(() => e.classList.add('in'), 1800 + i * 1100));
    $('endB').onclick = () => { closeEnd(); G.state.running = true; G.paused = false; G.wantLock = true; G.requestLock(); $('dot').hidden = false; restart(G.set.skipIntro ? 'travel' : 'intro'); };
    $('endMenuB').onclick = () => { closeEnd(); $('startP').hidden = false; $('goB').disabled = false; $('goB').focus(); };
  };
  function closeEnd() { const P = $('endP'); P.classList.remove('on'); P.hidden = true; ending = false; S.stats = { comments: 0, micros: 0, start: G.time, deaths: 0 }; }


  // ---------------- keys ----------------
  function keys() {
    const P = G.player, T = P.torch;
    if (G.pressed('Escape')) { if (G.paused) resume(); else pause(); }
    if (G.paused) return;
    if (G.pressed('Space') && ['intro', 'depart', 'ending', 'anomaly', 'wake'].includes(S.stage)) G.subs.skip();
    if (G.pressed('Enter') && S.stage === 'intro') S.skipIntro();
    if (G.pressed('KeyF') && T.have && (P.mode === 'walk' || P.mode === 'seat')) {
      if (!T.drawn) { P.drawTorch(true); }
      else if (T.lit || T.fuel <= 0) { if (S.stage !== 'chase') P.drawTorch(false); }
    }
    if (G.debug) {
      const D = { Digit1: 'intro', Digit2: 'travel', Digit3: 'sleep', Digit4: 'wake', Digit5: 'anomaly', Digit6: 'survival', Digit7: 'chase', Digit8: 'ending' };
      for (const k in D) if (G.pressed(k)) startStage(D[k]);
      if (G.pressed('KeyK')) S.death('late');
      if (G.pressed('KeyM') && S.dir) S.dir.menace = 1;
      if (G.pressed('KeyN') && S.stage === 'travel') G.wagon.s += 60;
    }
  }

  // ---------------- loop ----------------
  let last = performance.now(), lastCi = null, fpsT = 0, fpsN = 0, fps = 0;
  const dbg = $('debug'); if (G.debug) dbg.hidden = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const rdt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G.state.running) keys();
    if (G.state.running && !G.paused) {
      G.dt = rdt; G.time += rdt;
      for (const u of G._upd) u.fn(rdt, G.time);
      // forest streaming around the point of interest
      const W = G.world; const ci = Math.floor(W.focus.z / W.CH);
      if (ci !== lastCi || W.chunks.size === 0) { lastCi = ci; W.updateChunks(); }
      G.fx.apply(rdt);
    }
    G.endInputFrame();
    if (G.state.booted && !G.params.has('norender')) G.post.render(G.scene, G.camera);
    fpsT += rdt; fpsN++; if (fpsT > 0.5) { fps = Math.round(fpsN / fpsT); fpsT = 0; fpsN = 0; if (G.debug) dbg.textContent = `${fps} fps · ${S.stage} · s=${G.wagon.s.toFixed(0)} · senność=${G.drowsy.level.toFixed(2)} · groza=${(S.dir ? S.dir.menace : 0).toFixed(2)} · tri=${G.renderer.info.render.triangles}`; }
    G.renderer.info.reset && 0;
  }
  // test helper: advance the simulation without rendering
  G.sim = function (sec, dt = 1 / 30) {
    for (let t = 0; t < sec; t += dt) {
      G.dt = dt; G.time += dt;
      for (const u of G._upd) u.fn(dt, G.time);
      const W = G.world; const ci = Math.floor(W.focus.z / W.CH);
      if (ci !== lastCi) { lastCi = ci; W.updateChunks(); }
      G.fx.apply(dt); G.endInputFrame();
    }
  };
  G.resize();
  requestAnimationFrame(frame);
  if (G.params.has('autostart')) { G.set.q = +(G.params.get('q') || G.set.q); setTimeout(() => $('goB').click(), 50); }
})();
