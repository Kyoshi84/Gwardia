// ============================================================================
// SUBTITLES + INTERACTABLES + Borubar's comment pools
// ============================================================================
(function () {
  const box = G.$('subs');
  const live = [];
  const WHO = { b: 'Borubar', szef: 'Szef', voice: '', thought: '', guard: 'Strażnik', narr: '' };
  // show a line; resolves when it is gone. o: {dur, prio, mumble, cls}
  // ---------------- recorded voice-over (voice/<ID>.mp3|ogg|wav next to index.html) ----------------
  const VO = G.vo = { have: {}, file: {}, ext: null, playing: new Set() };
  // the list of recordings comes with the game (G.VOICE, written at build time): no searching the server
  // with hundreds of requests, which on a real connection timed out and left the game silent.
  // Lengths are refined from the file itself the first time a line plays.
  VO.probe = function () {
    const man = G.VOICE || {}, ids = Object.keys(man);
    for (const id of ids) { VO.file[id] = man[id][0]; VO.have[id] = man[id][1] || 2.5; }
    if (ids.length) return Promise.resolve(ids.length);
    // no list (e.g. files added without rebuilding): check the lines one by one, a few at a time, mp3 only
    const all = Object.values(G.LINES || {}); let next = 0, n = 0;
    const test = (f) => new Promise(res => { const a = new Audio(); let done = false; const fin = d => { if (done) return; done = true; a.removeAttribute('src'); a.load(); res(d); }; a.preload = 'metadata'; a.onloadedmetadata = () => fin(a.duration); a.onerror = () => fin(0); setTimeout(() => fin(0), 15000); a.src = 'voice/' + f; });
    const worker = async () => { while (next < all.length) { const id = all[next++]; for (const f of [id.toLowerCase() + '.mp3', id + '.mp3']) { const d = await test(f); if (d > 0) { VO.file[id] = f; VO.have[id] = d; n++; break; } } } };
    return Promise.all([0, 1, 2, 3].map(worker)).then(() => n);
  };
  // warm the browser cache in story order (3 at a time) so lines start on time over the network
  VO.prefetch = function () {
    if (location.protocol === 'file:' || !window.fetch) return;
    const q = Object.values(G.LINES || {}).filter((id, i, arr) => VO.file[id] && arr.indexOf(id) === i); let k = 0;
    const w = async () => { while (k < q.length) { const f = VO.file[q[k++]]; try { await (await fetch('voice/' + f)).blob(); } catch (e) { } } };
    for (let i = 0; i < 3; i++) w();
  };
  VO.idOf = (text, o) => (o && o.id) || (G.LINES || {})[text];
  VO.hasText = text => { const id = VO.idOf(text); return !!(id && VO.have[id]); };
  VO.play = function (id, vol = 1) {
    const a = new Audio('voice/' + (VO.file[id] || id.toLowerCase() + '.mp3')); a.volume = clamp(G.set.vol * vol, 0, 1);
    a.addEventListener('loadedmetadata', () => { if (isFinite(a.duration) && a.duration > 0) VO.have[id] = a.duration; });
    VO.playing.add(a); a.onended = () => VO.playing.delete(a); a.play().catch(() => VO.playing.delete(a));
    return a;
  };
  VO.pauseAll = () => VO.playing.forEach(a => a.pause());
  VO.resumeAll = () => VO.playing.forEach(a => a.play().catch(() => { }));
  G.say = function (who, text, o = {}) {
    const vid = VO.idOf(text, o), vdur = vid && VO.have[vid];
    if (vdur) { o = Object.assign({}, o, { mumble: false }); if (!o.dur || o.dur < vdur + 0.4) o.dur = vdur + 0.4; }
    const dur = o.dur || clamp(1.4 + text.length * 0.058, 2, 7.5);
    const prio = o.prio !== undefined ? o.prio : (who === 'b' && o.comment ? 0 : 1);
    if (who === 'voice') { for (const l of live.slice()) if (l.who === 'voice') l.kill(); }
    else if (prio === 0) { if (live.some(l => l.prio > 0 && l.who !== 'voice')) return Promise.resolve(false); for (const l of live.slice()) if (l.who !== 'voice') l.kill(); }
    else { for (const l of live.slice()) if (l.who !== 'voice') l.kill(); }
    const el = document.createElement('div');
    el.className = 'sub ' + (who === 'szef' ? 'szef' : '') + (who === 'voice' ? ' voice' : '') + (who === 'thought' ? ' thought' : '') + (o.cls ? ' ' + o.cls : '');
    const name = o.name !== undefined ? o.name : WHO[who];
    el.innerHTML = (name ? '<b>' + name + '</b>' : '') + text;
    box.appendChild(el);
    if (o.mumble !== false && G.audio.ready) {
      if (who === 'b') G.audio.play('mumB' + ((Math.random() * 5) | 0), { vol: 0.32, rate: 0.95 + Math.random() * 0.1 });
      if (who === 'szef') G.audio.play('mumS' + ((Math.random() * 4) | 0), o.szefPos ? { pos: o.szefPos, vol: 1.2, rev: 0.4 } : { vol: 0.5 });
      if (who === 'guard') G.audio.play('mumS' + ((Math.random() * 4) | 0), { vol: 0.45, rate: 0.85 });
    }
    let res; const p = new Promise(r => res = r);
    const L = { el, prio, who, t: dur, dead: false, res };
    if (vdur) L.audio = VO.play(vid, who === 'voice' ? 0.8 : 1);
    if (G.talk && who !== 'thought' && who !== 'voice' && !o.cls) G.talk[who] = G.time + (vdur || Math.max(1, dur * 0.8));
    L.kill = () => { if (L.dead) return; L.dead = true; if (G.talk && G.talk[who]) G.talk[who] = 0; if (L.audio && L.audio.currentTime < L.audio.duration - 0.05) { L.audio.pause(); VO.playing.delete(L.audio); } el.classList.remove('on'); setTimeout(() => el.remove(), 400); const i = live.indexOf(L); if (i >= 0) live.splice(i, 1); res(true); };
    live.push(L);
    requestAnimationFrame(() => { if (!L.dead) el.classList.add('on'); });
    return p;
  };
  G.subs = { live };
  G.subs.skip = () => { for (const l of live.slice()) if (l.prio > 0) l.kill(); };
  G.subs.clear = () => { for (const l of live.slice()) l.kill(); };
  G.subs.busy = () => live.some(l => l.prio > 0);
  G.onUpdate(dt => { for (const l of live.slice()) { l.t -= dt; if (l.t <= 0) l.kill(); } }, 95);

  // random line without immediate repeats
  G.bag = (arr) => { let pool = []; return () => { if (!pool.length) pool = arr.slice().sort(() => Math.random() - 0.5); return pool.pop(); }; };

  // ---------------- interactables ----------------
  const IN = G.inter = { list: [] };
  // def: {name, lines:[..] | fn, use(def), can(), range, wake (0..1), key}
  IN.add = function (obj, def) {
    def.obj = obj; def.uses = 0; def.novelty = 1; def.on = def.on !== undefined ? def.on : true;
    if (def.lines && !def.pick) def.pick = G.bag(def.lines);
    obj.traverse(m => { if (m.isMesh) { m.userData.inter = def; (m.userData.inters = m.userData.inters || []).push(def); } });
    IN.list.push(def); return def;
  };
  // the interactable a hit mesh stands for right now: registered, enabled and allowed
  IN.resolve = function (m) { const all = m.userData.inters || (m.userData.inter ? [m.userData.inter] : []); for (let i = all.length - 1; i >= 0; i--) { const d = all[i]; if (d.on && IN.list.includes(d) && (!d.can || d.can())) return d; } return null; };
  IN.remove = function (def) { const i = IN.list.indexOf(def); if (i >= 0) IN.list.splice(i, 1); };
  IN.meshes = function () { const out = []; for (const d of IN.list) if (d.on && (!d.can || d.can()) && d.obj.visible !== false) d.obj.traverse(m => { if (m.isMesh && m.visible) out.push(m); }); return out; };
  // default "examine" behaviour: comment + wake bonus with diminishing returns
  IN.use = function (def) {
    def.uses++;
    if (def.use) { const r = def.use(def); if (r === false) return; }
    if (def.pick && !def.silent) G.say('b', def.pick(), { comment: true });
    if (def.snd) G.audio.play(def.snd, { pos: def.obj.getWorldPosition(new V3()), vol: 0.8, jit: 0.1 });
    if (G.drowsy) G.drowsy.wake((def.wake !== undefined ? def.wake : 0.13) * def.novelty);
    def.novelty = Math.max(0.15, def.novelty * 0.55);
  };
  G.onUpdate(dt => { for (const d of IN.list) d.novelty = Math.min(1, d.novelty + dt / 45); }, 10);
})();
