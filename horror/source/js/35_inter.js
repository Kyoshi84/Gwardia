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
  VO.probe = function () {
    const ids = Object.values(G.LINES || {}); if (!ids.length) return Promise.resolve(0);
    const test = (id, ext) => new Promise(res => { const a = new Audio(); let done = false; const fin = ok => { if (done) return; done = true; res(ok ? a.duration : 0); }; a.preload = 'metadata'; a.onloadedmetadata = () => fin(true); a.onerror = () => fin(false); setTimeout(() => fin(false), 4000); a.src = 'voice/' + id.toLowerCase() + '.' + ext; });
    const testAny = (id, ext) => test(id, ext).then(d => d ? [d, id.toLowerCase()] : test2(id, ext));
    const test2 = (id, ext) => new Promise(res => { const a = new Audio(); let done = false; const fin = ok => { if (done) return; done = true; res(ok ? [a.duration, id] : [0, id]); }; a.preload = 'metadata'; a.onloadedmetadata = () => fin(true); a.onerror = () => fin(false); setTimeout(() => fin(false), 4000); a.src = 'voice/' + id + '.' + ext; });
    const scan = async (ext) => { const r = await Promise.all(ids.map(id => test(id, ext).then(d => [id, d]))); let n = 0; for (const [id, d] of r) if (d > 0) { VO.have[id] = d; n++; } return n; };
    // all formats at once; the one with the most files wins
    return Promise.all(['mp3', 'ogg', 'wav'].map(ext => { const before = {}; return Promise.all(ids.map(id => testAny(id, ext).then(([d, f]) => [id, d, f]))).then(r => ({ ext, r: r.filter(x => x[1] > 0) })); })).then(all => { all.sort((a, b) => b.r.length - a.r.length); const best = all[0]; if (!best.r.length) return 0; VO.ext = best.ext; for (const [id, d, f] of best.r) { VO.have[id] = d; VO.file[id] = f; } return best.r.length; });
  };
  VO.idOf = (text, o) => (o && o.id) || (G.LINES || {})[text];
  VO.hasText = text => { const id = VO.idOf(text); return !!(id && VO.have[id]); };
  VO.play = function (id, vol = 1) {
    const a = new Audio('voice/' + (VO.file[id] || id) + '.' + VO.ext); a.volume = clamp(G.set.vol * vol, 0, 1);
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
