// ============================================================================
// DROWSINESS: no bar on screen. Sleepiness is felt: heavier and longer blinks,
// eyelids that sag, blur that grows from the edges, head nods, muffled sound,
// micro-sleeps. Staring at one spot makes it worse; looking around, spotting
// things by the road and fiddling with the cargo keeps Borubar awake.
// Also: the post-processing aggregator (G.fx) that merges every screen effect.
// ============================================================================
(function () {
  const D = G.drowsy = { level: 0.1, active: false, baseRate: 1 / 150, still: 0, angVel: 0, nod: 0, nodV: 0, nodPhase: 0, blink: 0, nextBlink: 3, micro: null, forced: null, prev: new V3(0, 0, 1), lid: 0, blur: 0, micros: 0, cap: 1 };
  const nodLines = G.bag(['Hę?! Nie śpię! Nie śpię...', 'Co? Kto? A, to ja.', 'Spokojnie, koniku. Ja tylko... sprawdzałem powieki.', 'Ojej. Mało brakowało.', 'Nie spać, Borubar. Nie spać, cholera.', 'Kurwa, przysnąłem. Nikt nie widział. Nikt.']);
  const microLines = G.bag(['Hę?! Gdzie... A, droga. Jest droga. Dobrze.', 'Ja tylko mrugnąłem! Trochę dłużej.', 'Koniu, czemu mnie nie obudziłeś?!', 'Psia mać... Szef by mnie zabił. Jakby wiedział.']);
  D.wake = function (a) { if (D.forced || !D.active) return; D.level = Math.max(0, D.level - a); if (a > 0.05) { D.nodV = -2; } };
  // instant black-out (the bottle): works on the seat in any stage, wagon drifts like in a micro-sleep
  D.passOut = function (dur, line) { if (D.micro || D.forced) return; D.micro = { t: 0, dur, line }; G.audio.play('snore', { vol: 0.35 }); G.emit('microStart'); };
  D.forceSleep = function (sec) { return new Promise(res => { D.forced = { t: 0, dur: sec, res }; }); };
  D.cancelForce = () => { D.forced = null; };
  D.reset = (l = 0.1) => { D.level = l; D.micro = null; D.forced = null; D.nod = 0; D.still = 0; };
  D.update = function (dt) {
    const t = G.time;
    // angular speed of the gaze
    const dir = G.camera.getWorldDirection(_v1);
    const ang = Math.acos(clamp(dir.dot(D.prev), -1, 1));
    D.prev.copy(dir);
    D.angVel = damp(D.angVel, ang / Math.max(dt, 1e-3), 5, dt);
    if (D.active && !D.micro && !D.forced) {
      if (D.angVel < 0.12) D.still += dt; else D.still = Math.max(0, D.still - dt * 3);
      let rate = D.baseRate * (1 + G.player.drunk * 0.25);
      if (D.still > 2.5) rate += (Math.min(D.still, 10) - 2.5) / 7.5 * 0.014;
      D.level += rate * dt;
      if (D.angVel > 0.5) D.level -= dt * 0.0045 * Math.min(D.angVel, 2.5);
      D.level = clamp(D.level, 0, D.cap);
      if (D.level >= 1) { D.micro = { t: 0, dur: 2.0 + Math.random() * 0.8 }; G.emit('microStart'); }
    }
    // micro-sleep
    let lidExtra = 0, muffle = 0;
    if (D.micro) {
      const m = D.micro; m.t += dt;
      lidExtra = smooth(m.t / 0.7); muffle = smooth(m.t / 0.9);
      D.nod = lerp(D.nod, 0.55, dt * 1.5);
      if (m.t >= m.dur) {
        D.micro = null; D.micros++; D.level = 0.5; D.nod = -0.12; D.nodV = -3;
        G.audio.play('breathIn', { vol: 0.9, rate: 1.4 });
        G.say('b', m.line || microLines(), { prio: 1 });
        G.emit('microEnd');
      }
    }
    // story-driven falling asleep
    if (D.forced) {
      const f = D.forced; f.t += dt; const k = clamp(f.t / f.dur, 0, 1);
      D.level = Math.max(D.level, lerp(D.level, 1, k));
      lidExtra = Math.max(lidExtra, smooth((k - 0.15) / 0.85) * (0.75 + 0.25 * Math.sin(f.t * 1.7) ** 2) + (k > 0.85 ? 1 : 0));
      muffle = Math.max(muffle, smooth((k - 0.3) / 0.7));
      D.nod = lerp(D.nod, 0.25 + 0.5 * k, dt);
      if (k >= 1 && f.res) { const r = f.res; f.res = null; r(); }
    }
    // head nods when very sleepy
    const L = D.level;
    if (!D.micro && !D.forced) {
      if (L > 0.72) {
        D.nodPhase += dt;
        D.nodV += (0.6 * smooth((L - 0.7) / 0.3)) * dt * 0.6;
        if (D.nod > 0.42 || (D.nod > 0.2 && Math.random() < dt * 0.15)) { D.nodV = -2.4; if (G.audio.ready) G.audio.play('breathIn', { vol: 0.6, rate: 1.3 }); if (Math.random() < 0.6) G.say('b', nodLines(), { comment: true }); }
      } else D.nodV += (-D.nod * 3) * dt;
      D.nodV *= Math.exp(-dt * 1.2);
      D.nod += D.nodV * dt * 0.35;
      D.nod = clamp(D.nod, -0.15, 0.55);
      if (L <= 0.72) D.nod = damp(D.nod, 0, 3, dt);
    }
    // blinks (longer when tired)
    if (G.player.mode !== 'cine') D.nextBlink -= dt;
    if (D.nextBlink <= 0) { D.blinkT = 0; D.blinkDur = 0.12 + L * L * 0.6; D.nextBlink = lerp(4.5, 1.8, L) * (0.6 + Math.random() * 0.8); }
    let blink = 0;
    if (D.blinkT !== undefined) { D.blinkT += dt; const u = D.blinkT / D.blinkDur; blink = u < 1 ? Math.sin(u * Math.PI) : 0; if (u >= 1) D.blinkT = undefined; }
    const heavy = Math.pow(Math.max(0, Math.sin(t * 0.8)), 10) * smooth((L - 0.6) / 0.4) * 0.55;
    D.lid = clamp(Math.max(smooth((L - 0.5) / 0.5) * 0.42 + heavy, blink, lidExtra), 0, 1);
    D.blur = smooth((L - 0.3) / 0.7) * 0.85 + lidExtra * 0.4;
    D.muffle = Math.max(smooth((L - 0.6) / 0.4) * 0.65, muffle);
    D.updateGaze(dt);
  };
  // ---------------- spotting things by the road ----------------
  D.updateGaze = function (dt) {
    const W = G.world; if (!W.pois.length) return;
    const cp = G.camera.getWorldPosition(_v2), dir = G.camera.getWorldDirection(_v3);
    let best = null;
    for (const p of W.pois) {
      if (p.done || !p.obj.visible || (p.when && !p.when())) continue;
      const wp = p.obj.localToWorld(new V3(0, p.h || 1, 0));
      const to = wp.sub(cp); const d = to.length(); if (d > (p.range || 34)) { p.gaze = 0; continue; }
      to.divideScalar(d);
      const cone = Math.max(Math.atan((p.r || 1.2) / d), 5 * DEG);
      if (Math.acos(clamp(to.dot(dir), -1, 1)) < cone) { p.gaze = (p.gaze || 0) + dt; best = p; } else p.gaze = Math.max(0, (p.gaze || 0) - dt * 2);
      if (p.gaze > (p.need || 0.6)) {
        p.done = true; D.wake(p.wake !== undefined ? p.wake : 0.28);
        if (p.lines) G.say('b', pick(p.lines), { prio: p.prio || 1 });
        if (p.onSpot) p.onSpot(p);
      }
    }
  };
  G.onUpdate(dt => { if (G.state && G.state.running) D.update(dt); }, 45);

  // ---------------- effects aggregator ----------------
  const FX = G.fx = { dark: 0, lid: 0, blur: 0, white: 0, red: 0, fear: 0, chroma: 0, wobble: 0, drunk: 0.6, sat: 0.8, vig: 0.45, lidTint: 1, pulse: 0, muffle: 0 };
  FX.apply = function (dt) {
    const U = G.post.u, Dd = G.drowsy;
    const fear = FX.fear;
    const drunkFx = G.player.mode === 'cine' ? 0 : G.player.drunk;
    U.uLid.value = Math.max(Dd.lid, FX.lid);
    U.uBlur.value = clamp(Math.max(Dd.blur, FX.blur) + fear * 0.15, 0, 1);
    U.uVig.value = FX.vig + Dd.level * 0.35 + fear * 0.35;
    U.uDark.value = FX.dark;
    U.uWhite.value = FX.white; U.uRed.value = FX.red;
    U.uChroma.value = FX.chroma + fear * 0.9 + drunkFx * 0.1;
    U.uWob.value = FX.wobble + fear * 0.6 + drunkFx * 0.25;
    U.uDbl.value = drunkFx * 0.28 + Dd.level * 0.25;
    const env = G.world.env || {};
    U.uSat.value = FX.sat - fear * 0.25 - (env.desat || 0);
    U.uBlur.value = clamp(U.uBlur.value + (env.mblur || 0), 0, 1);
    U.uLidTint.value = FX.lidTint;
    U.uPulse.value = FX.pulse; FX.pulse = Math.max(0, FX.pulse - dt * 3);
    U.uGrain.value = 0.045 + fear * 0.04;
    const m = Math.max(Dd.muffle || 0, FX.muffle);
    if (G.audio.ready) G.audio.setMuffle(lerp(20000, 450, m));
  };
})();
