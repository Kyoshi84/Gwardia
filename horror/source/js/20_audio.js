// ============================================================================
// AUDIO: every sound is synthesised at start-up (offline DSP into AudioBuffers),
// then played through HRTF panners, a fog/distance low-pass, a reverb send and a
// master "drowsiness" low-pass. Voices are a tiny formant synthesiser.
// ============================================================================
(function () {
  const AU = G.audio = { ready: false, B: {}, live: [] };
  let ctx, sr, master, muffle, sfx, revIn, revOut, comp;

  // ---------- DSP primitives ----------
  class BQ {
    constructor(type, f, q = 0.707) { this.type = type; this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(f, q); }
    set(f, q) {
      f = clamp(f, 10, sr * 0.45);
      const w = TAU * f / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
      let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
      if (this.type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
      else if (this.type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
      else { b0 = al; b1 = 0; b2 = -al; }
      this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    }
    p(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
  }
  const W = () => Math.random() * 2 - 1;
  function mkBuf(dur, fn, peak = 0.9, ch = 1) {
    const n = Math.max(1, Math.ceil(dur * sr)); const b = ctx.createBuffer(ch, n, sr);
    for (let c = 0; c < ch; c++) {
      const d = b.getChannelData(c); fn(d, n, c);
      let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i]));
      if (m > 0 && peak) { const k = peak / m; for (let i = 0; i < n; i++) d[i] *= k; }
    }
    return b;
  }
  function loopify(d, n, f) { // crossfade the last f samples into the start
    for (let i = 0; i < f; i++) { const t = i / f; d[i] = d[i] * t + d[n - f + i] * (1 - t); }
  }
  const env = (t, a, dcy) => t < a ? t / a : Math.exp(-(t - a) * dcy);
  function pink() { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0; return () => { const w = W(); b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; const o = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926; return o * 0.11; }; }
  function brown() { let l = 0; return () => { l = (l + 0.02 * W()) / 1.02; return l * 3.5; }; }

  // ---------- formant voice ----------
  const VOW = { a: [760, 1200, 2600], o: [480, 850, 2500], u: [330, 730, 2400], e: [520, 1750, 2500], i: [300, 2200, 2950], y: [420, 1500, 2400], m: [280, 1000, 2300], h: [650, 1350, 2500], r: [500, 1300, 2400] };
  // seq: [[t, vowel, amp], ...]; f0: [[t,hz],...]; trill: [[t0,t1],...]
  function voice(o) {
    const dur = o.dur, f0k = o.f0, seq = o.seq, breath = o.breath || 0.05, rough = o.rough || 0, voiced = o.voiced !== false;
    const kf = (arr, t, idx) => { if (t <= arr[0][0]) return arr[0][idx]; for (let i = 1; i < arr.length; i++) if (t <= arr[i][0]) { const a = arr[i - 1], b = arr[i]; const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return typeof a[idx] === 'number' ? lerp(a[idx], b[idx], u) : [0, 1, 2].map(j => lerp(VOW[a[idx]][j], VOW[b[idx]][j], u)); } return arr[arr.length - 1][idx]; };
    const bw = o.bw || [90, 110, 170];
    return mkBuf(dur + (o.tail || 0.05), (d, n) => {
      const f1 = new BQ('bp', 500, 5), f2 = new BQ('bp', 1200, 8), f3 = new BQ('bp', 2500, 12), lp = new BQ('lp', 4000, 0.7), hp = new BQ('hp', 80, 0.7);
      let ph = 0, jit = 0, prev = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        if ((i & 31) === 0) {
          const fv = seq ? kf(seq, t, 1) : VOW.a;
          const fm = o.fmul || 1;
          const v = typeof fv === 'string' ? VOW[fv] : fv;
          f1.set(v[0] * fm, v[0] * fm / bw[0]); f2.set(v[1] * fm, v[1] * fm / bw[1]); f3.set(v[2] * fm, v[2] * fm / bw[2]);
          jit = jit * 0.9 + W() * rough * 0.1;
        }
        let f = kf(f0k, t, 1) * (1 + jit * 0.5 + (o.vib || 0) * Math.sin(t * TAU * (o.vibf || 5.5)));
        ph += f / sr; if (ph > 1) ph -= 1;
        let src = voiced ? (ph * 2 - 1) - prev * 0.3 : 0; prev = voiced ? (ph * 2 - 1) : 0;
        if (o.sub) src += Math.sin(ph * Math.PI) * o.sub;
        src += W() * (voiced ? breath : 1);
        let a = seq ? kf(seq, t, 2) : 1;
        if (o.trill) for (const [t0, t1] of o.trill) if (t > t0 && t < t1) a *= 0.35 + 0.65 * (Math.sin(t * TAU * 26) > 0 ? 1 : 0.15);
        let y = f1.p(src) * 1.0 + f2.p(src) * 0.55 + f3.p(src) * 0.28;
        y = hp.p(lp.p(y));
        if (o.dist) y = Math.tanh(y * o.dist);
        if (o.ring) y *= 0.5 + 0.5 * Math.sin(t * TAU * o.ring);
        d[i] = y * a * Math.min(1, t / 0.01) * Math.min(1, (dur + (o.tail || 0.05) - t) / 0.03);
      }
    });
  }
  AU.voice = voice;

  // ---------- library of synthesised sounds ----------
  function build() {
    const B = AU.B;
    // hooves on dirt
    for (let v = 0; v < 4; v++) B['clop' + v] = mkBuf(0.22, (d, n) => {
      const lpn = new BQ('lp', 900 + v * 150, 0.8), bp = new BQ('bp', 2200 + v * 300, 3); const f0 = 120 + v * 12;
      let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; const f = f0 * Math.exp(-t * 9) + 45; ph += f / sr; d[i] = Math.sin(ph * TAU) * Math.exp(-t * 32) + lpn.p(W()) * Math.exp(-t * 55) * 0.9 + bp.p(W()) * Math.exp(-t * 160) * 0.25; }
    });
    // wooden creaks (stick-slip impulse train into resonators)
    for (let v = 0; v < 5; v++) B['creak' + v] = mkBuf(0.7 + v * 0.18, (d, n) => {
      const r1 = new BQ('bp', 320 + v * 60, 14), r2 = new BQ('bp', 760 + v * 90, 11), r3 = new BQ('bp', 1550 + v * 120, 9);
      let next = 0; const base = 55 + v * 22;
      for (let i = 0; i < n; i++) {
        const t = i / sr, u = t / (n / sr);
        let x = 0; if (i >= next) { x = 1; const f = base * (1 + 0.5 * Math.sin(u * Math.PI * (1 + v % 3)) + 0.15 * W()); next = i + Math.max(8, sr / f); }
        const e = Math.pow(Math.sin(Math.PI * u), 0.6);
        d[i] = (r1.p(x) * 1.0 + r2.p(x) * 0.7 + r3.p(x) * 0.35 + W() * 0.01) * e;
      }
    });
    // wheel rumble loop
    B.rumble = mkBuf(4.2, (d, n) => { const br = brown(), lp = new BQ('lp', 180, 0.7); let bump = 0; for (let i = 0; i < n; i++) { if (Math.random() < 6 / sr) bump = 1; bump *= 0.9993; d[i] = lp.p(br()) * (0.6 + bump * 1.5); } loopify(d, n, (0.2 * sr) | 0); }, 0.6);
    B.pink = mkBuf(8, (d, n) => { const p = pink(); for (let i = 0; i < n; i++) d[i] = p(); loopify(d, n, (0.4 * sr) | 0); }, 0.8);
    B.leaves = mkBuf(6, (d, n) => { const hp = new BQ('hp', 2000, 0.7), lp = new BQ('lp', 7000, 0.7); let m = 0, tgt = 0; for (let i = 0; i < n; i++) { if ((i & 1023) === 0) tgt = Math.pow(Math.random(), 2); m += (tgt - m) * 0.0005; d[i] = lp.p(hp.p(W())) * (0.15 + m) + (Math.random() < 30 / sr ? W() * 0.6 : 0); } loopify(d, n, (0.3 * sr) | 0); }, 0.5);
    // crows
    for (let v = 0; v < 2; v++) {
      const caws = 2 + v, seq = [], f0 = [];
      let t = 0; for (let c = 0; c < caws; c++) { seq.push([t, 'a', 0], [t + 0.03, 'a', 1], [t + 0.22, 'o', 0.7], [t + 0.28, 'o', 0]); f0.push([t, 560 - v * 40], [t + 0.28, 420]); t += 0.45 + Math.random() * 0.1; }
      B['crow' + v] = voice({ dur: t, f0, seq, rough: 0.9, breath: 0.4, bw: [140, 160, 220], fmul: 1.35, dist: 2 });
    }
    B.owl = mkBuf(2.0, (d, n) => {
      const hoots = [[0, 0.5], [0.85, 0.2], [1.12, 0.6]];
      for (let i = 0; i < n; i++) { const t = i / sr; let y = 0; for (const [s, l] of hoots) if (t >= s && t < s + l) { const u = (t - s) / l; y += Math.sin(TAU * (370 - u * 25) * t) * Math.sin(Math.PI * u) ** 0.5; } d[i] = y; }
    });
    for (let v = 0; v < 3; v++) B['crack' + v] = mkBuf(0.45, (d, n) => {
      const bp = new BQ('bp', 1800 + v * 700, 3), lp = new BQ('lp', 300, 0.7); const hits = [0]; for (let k = 0; k < 3 + v; k++) hits.push(hits[hits.length - 1] + 0.006 + Math.random() * 0.03);
      for (let i = 0; i < n; i++) { const t = i / sr; let x = 0; for (const h of hits) if (t >= h) x += Math.exp(-(t - h) * 90) * (Math.random() < 0.6 ? W() : 0); d[i] = bp.p(x) * 1.2 + lp.p(x) * 2; }
    });
    B.knock = mkBuf(1.2, (d, n) => { const hits = [0, 0.34, 0.66]; const bp = new BQ('bp', 2500, 2); for (let i = 0; i < n; i++) { const t = i / sr; let y = 0; for (const h of hits) if (t >= h) { const u = t - h; y += (Math.sin(TAU * 185 * u) * 0.8 + Math.sin(TAU * 415 * u) * 0.4) * Math.exp(-u * 28) + bp.p(W()) * Math.exp(-u * 300) * 0.4; } d[i] = y; } });
    B.wood = mkBuf(0.3, (d, n) => { const bp = new BQ('bp', 1800, 2); for (let i = 0; i < n; i++) { const u = i / sr; d[i] = (Math.sin(TAU * 240 * u) + Math.sin(TAU * 530 * u) * 0.4) * Math.exp(-u * 30) + bp.p(W()) * Math.exp(-u * 200) * 0.5; } });
    B.sack = mkBuf(0.3, (d, n) => { const lp = new BQ('lp', 500, 0.7); for (let i = 0; i < n; i++) { const u = i / sr; d[i] = lp.p(W()) * env(u, 0.01, 18); } });
    B.bell = mkBuf(5.5, (d, n) => { const P = [[0.5, 1, 1.2], [1, 0.8, 1.6], [1.19, 0.5, 2.1], [1.5, 0.35, 2.6], [2, 0.45, 2.9], [2.74, 0.3, 3.6], [3.01, 0.2, 4.5], [4.1, 0.15, 5.5]]; for (let i = 0; i < n; i++) { const t = i / sr; let y = 0; for (const [r, a, dc] of P) y += Math.sin(TAU * 310 * r * t) * a * Math.exp(-t * dc * 0.6); d[i] = y * Math.min(1, t / 0.004); } });
    B.heart = mkBuf(0.6, (d, n) => { for (let i = 0; i < n; i++) { const t = i / sr; let y = 0; if (t < 0.15) y += Math.sin(TAU * 52 * t) * Math.sin(Math.PI * t / 0.15); if (t > 0.22 && t < 0.34) y += 0.7 * Math.sin(TAU * 62 * (t - 0.22)) * Math.sin(Math.PI * (t - 0.22) / 0.12); d[i] = y; } });
    B.breathIn = mkBuf(1.1, (d, n) => { const bp = new BQ('bp', 1300, 0.8); for (let i = 0; i < n; i++) { const u = i / n; d[i] = bp.p(W()) * Math.sin(Math.PI * u) ** 1.5 * (0.5 + u * 0.5); } }, 0.5);
    B.breathOut = mkBuf(1.3, (d, n) => { const bp = new BQ('bp', 800, 0.7); for (let i = 0; i < n; i++) { const u = i / n; d[i] = bp.p(W()) * Math.sin(Math.PI * u) ** 1.2 * (1 - u * 0.5); } }, 0.5);
    for (let v = 0; v < 4; v++) B['step' + v] = mkBuf(0.3, (d, n) => { const hp = new BQ('hp', 1400 + v * 200, 0.7), lp = new BQ('lp', 200, 0.7); for (let i = 0; i < n; i++) { const t = i / sr; const e = env(t, 0.015, 14); d[i] = hp.p(W()) * e * (Math.random() < 0.25 ? 1.8 : 0.5) + lp.p(W()) * env(t, 0.005, 30) * 3; } });
    B.gust = mkBuf(3, (d, n) => { const p = pink(), bp = new BQ('bp', 400, 1.2); for (let i = 0; i < n; i++) { const u = i / n; if ((i & 63) === 0) bp.set(300 + Math.sin(Math.PI * u) * 700, 1.2); d[i] = bp.p(p()) * Math.sin(Math.PI * u) ** 1.4; } });
    B.torch = mkBuf(3, (d, n) => { const br = brown(), lp = new BQ('lp', 500, 0.7), bp = new BQ('bp', 3200, 4); for (let i = 0; i < n; i++) { d[i] = lp.p(br()) * 0.8 + bp.p(Math.random() < 40 / sr ? W() * 8 : 0) + W() * 0.01; } loopify(d, n, (0.2 * sr) | 0); }, 0.6);
    B.ignite = mkBuf(1.4, (d, n) => { const bp = new BQ('bp', 300, 1), br = brown(); for (let i = 0; i < n; i++) { const u = i / n; if ((i & 63) === 0) bp.set(300 + u * 1800, 1); d[i] = bp.p(W()) * Math.sin(Math.PI * Math.min(1, u * 1.6)) + br() * u * 0.6; } });
    B.flint = mkBuf(0.5, (d, n) => { const hp = new BQ('hp', 3500, 0.7); const hits = [0, 0.07, 0.11]; for (let i = 0; i < n; i++) { const t = i / sr; let y = 0; for (const h of hits) if (t > h) y += Math.exp(-(t - h) * 400) * W() * 2; y += hp.p(W()) * Math.exp(-t * 9) * 0.3; d[i] = y; } });
    // little harness bells on the horse's collar (a sound only the real horse makes)
    B.jingle = mkBuf(1.6, (d, n) => {
      const hits = []; let t = 0; for (let k = 0; k < 7; k++) { hits.push([t, 0.6 + Math.random() * 0.4, 2600 + Math.random() * 900]); t += 0.05 + Math.random() * 0.16; }
      for (let i = 0; i < n; i++) { const tt = i / sr; let y = 0; for (const [h, a, f] of hits) if (tt > h) { const u = tt - h; y += a * (Math.sin(TAU * f * u) + Math.sin(TAU * f * 2.41 * u) * 0.5 + Math.sin(TAU * f * 3.9 * u) * 0.25) * Math.exp(-u * 7); } d[i] = y; }
    });
    B.clink = mkBuf(0.6, (d, n) => { for (let i = 0; i < n; i++) { const t = i / sr; d[i] = (Math.sin(TAU * 2150 * t) + Math.sin(TAU * 3420 * t) * 0.6 + Math.sin(TAU * 5230 * t) * 0.3) * Math.exp(-t * 11); } });
    B.slosh = mkBuf(0.9, (d, n) => { const lp = new BQ('lp', 700, 2); for (let i = 0; i < n; i++) { const t = i / sr; d[i] = lp.p(W()) * (0.5 + 0.5 * Math.sin(t * TAU * 5)) * Math.sin(Math.PI * t / 0.9); } });
    B.gulp = voice({ dur: 0.7, f0: [[0, 90], [0.7, 80]], seq: [[0, 'u', 0], [0.05, 'u', 1], [0.15, 'm', 0], [0.35, 'u', 0], [0.4, 'u', 0.9], [0.5, 'm', 0]], breath: 0.3, fmul: 0.6 });
    B.snort = mkBuf(0.7, (d, n) => { const bp = new BQ('bp', 550, 1.5), bp2 = new BQ('bp', 1400, 2); for (let i = 0; i < n; i++) { const t = i / sr; const fl = 0.4 + 0.6 * (Math.sin(t * TAU * 32) > 0 ? 1 : 0.2); const x = W(); d[i] = (bp.p(x) + bp2.p(x) * 0.5) * fl * env(t, 0.03, 4.5); } });
    B.whinny = voice({ dur: 1.7, f0: [[0, 650], [0.25, 1150], [0.7, 980], [1.1, 520], [1.7, 300]], seq: [[0, 'i', 0], [0.05, 'i', 1], [0.6, 'e', 0.9], [1.2, 'a', 0.7], [1.7, 'h', 0]], vib: 0.06, vibf: 11, rough: 0.5, breath: 0.25, fmul: 1.2 });
    B.nicker = voice({ dur: 0.9, f0: [[0, 140], [0.9, 110]], seq: [[0, 'h', 0], [0.05, 'h', 1], [0.85, 'u', 0.6], [0.9, 'u', 0]], vib: 0.25, vibf: 14, breath: 0.5 });
    B.stomp = mkBuf(0.35, (d, n) => { const lp = new BQ('lp', 600, 0.7); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += (90 * Math.exp(-t * 8) + 35) / sr; d[i] = Math.sin(ph * TAU) * Math.exp(-t * 18) + lp.p(W()) * Math.exp(-t * 30); } });
    B.bang = mkBuf(2.2, (d, n) => {
      const lp = new BQ('lp', 1800, 0.7), bp = new BQ('bp', 900, 2); const knocks = [0.25, 0.38, 0.47, 0.62, 0.81, 1.05];
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += (70 * Math.exp(-t * 4) + 38) / sr; let y = Math.sin(ph * TAU) * Math.exp(-t * 3.5) * 1.4 + lp.p(W()) * Math.exp(-t * 9) * 1.2; for (const k of knocks) if (t > k) y += bp.p(W()) * Math.exp(-(t - k) * 40) * 0.6 + Math.sin(TAU * 260 * (t - k)) * Math.exp(-(t - k) * 30) * 0.4; d[i] = y; }
    });
    B.boom = mkBuf(5, (d, n) => { const br = brown(), lp = new BQ('lp', 120, 0.7); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += (48 * Math.exp(-t * 0.6) + 28) / sr; d[i] = (Math.sin(ph * TAU) * 1.2 + lp.p(br()) * 2) * env(t, 0.02, 0.9); } });
    B.sting = mkBuf(2.2, (d, n) => { const hp = new BQ('hp', 600, 0.7); const fr = [233, 247, 349, 370, 494]; for (let i = 0; i < n; i++) { const t = i / sr; const u = t / 2.2; let y = hp.p(W()) * u * u * 0.6; for (const f of fr) y += Math.sin(TAU * f * t * (1 + u * 0.03)) * u * u * 0.25; d[i] = y * (u > 0.97 ? 0 : 1); } });
    // voices from the fog
    const nameSeq = [[0, 'm', 0], [0.05, 'o', 1], [0.22, 'o', 1], [0.27, 'u', 0.9], [0.4, 'u', 0.9], [0.43, 'm', 0], [0.48, 'a', 1], [1.25, 'a', 0.9], [1.5, 'a', 0]];
    B.callName = voice({ dur: 1.55, f0: [[0, 175], [0.2, 205], [0.4, 190], [0.6, 235], [1.5, 150]], seq: nameSeq, trill: [[0.24, 0.3], [1.3, 1.5]], breath: 0.22, vib: 0.02 });
    B.callNameLow = voice({ dur: 1.9, f0: [[0, 95], [0.6, 110], [1.9, 70]], seq: nameSeq.map(([t, v, a]) => [t * 1.2, v, a]), trill: [[0.3, 0.36], [1.55, 1.8]], breath: 0.4, rough: 0.5, fmul: 0.85 });
    B.whisperName = voice({ dur: 1.2, f0: [[0, 100]], seq: nameSeq.map(([t, v, a]) => [t * 0.75, v, a]), voiced: false, bw: [200, 260, 300] }, 0.6);
    for (let v = 0; v < 4; v++) {
      const seq = []; let t = 0; const vs = 'aoueiy';
      while (t < 1.6 + v * 0.3) { const L = 0.08 + Math.random() * 0.14; seq.push([t, vs[(Math.random() * 6) | 0], 0], [t + 0.02, vs[(Math.random() * 6) | 0], 0.5 + Math.random() * 0.5], [t + L, vs[(Math.random() * 6) | 0], 0]); t += L + Math.random() * 0.06; }
      B['whisper' + v] = voice({ dur: t, f0: [[0, 100]], seq, voiced: false, bw: [220, 280, 320] });
    }
    B.szefCall = voice({ dur: 1.7, f0: [[0, 150], [0.2, 175], [0.45, 165], [0.6, 190], [0.85, 150], [1.05, 170], [1.3, 185], [1.7, 140]], seq: [[0, 'm', 0], [0.04, 'o', 1], [0.17, 'o', 1], [0.2, 'u', 1], [0.32, 'u', 1], [0.34, 'm', 0], [0.38, 'a', 1], [0.7, 'a', 0.8], [0.8, 'a', 0], [1.0, 'u', 1], [1.1, 'u', 0.2], [1.18, 'a', 1], [1.5, 'i', 0.8], [1.65, 'i', 0]], trill: [[0.18, 0.22], [0.66, 0.8]], breath: 0.12, rough: 0.2 });
    B.child = voice({ dur: 3.0, f0: [[0, 480], [0.3, 560], [0.8, 430], [1.2, 520], [1.5, 600], [2.2, 400], [3, 380]], seq: [[0, 'u', 0], [0.06, 'e', 1], [0.75, 'a', 0.8], [0.85, 'h', 0], [1.05, 'e', 0.9], [1.25, 'h', 0.1], [1.35, 'e', 1], [2.4, 'a', 0.7], [3, 'a', 0]], vib: 0.04, vibf: 7, breath: 0.15, fmul: 1.25 });
    B.help = voice({ dur: 1.3, f0: [[0, 260], [0.3, 300], [0.6, 340], [1.3, 250]], seq: [[0, 'm', 0], [0.04, 'o', 1], [0.25, 'o', 1], [0.28, 'm', 0.2], [0.34, 'o', 1], [0.55, 'o', 0.9], [0.62, 'h', 0.2], [0.7, 'y', 1], [1.2, 'y', 0.8], [1.3, 'y', 0]], breath: 0.2, vib: 0.03 });
    // the creature
    B.clicks = mkBuf(2.2, (d, n) => { const bp = new BQ('bp', 2700, 6), bp2 = new BQ('bp', 900, 4); let next = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / 2.2; let x = 0; if (i >= next) { x = 1; next = i + sr * lerp(0.13, 0.022, u * u) * (0.7 + Math.random() * 0.6); } d[i] = bp.p(x) * 1.2 + bp2.p(x) * 0.8; } });
    B.growl = voice({ dur: 2.6, f0: [[0, 58], [1.3, 50], [2.6, 44]], seq: [[0, 'o', 0], [0.3, 'o', 1], [1.6, 'u', 0.9], [2.6, 'u', 0]], rough: 1, breath: 0.6, sub: 0.6, dist: 3, fmul: 0.7 });
    B.screech = voice({ dur: 1.5, f0: [[0, 900], [0.2, 1450], [0.9, 1200], [1.5, 700]], seq: [[0, 'e', 0], [0.06, 'e', 1], [0.6, 'a', 1], [1.2, 'i', 0.8], [1.5, 'i', 0]], rough: 0.9, breath: 0.6, dist: 4, ring: 73, fmul: 1.5 });
    B.crunch = mkBuf(2.4, (d, n) => { const lp = new BQ('lp', 900, 1.5), bp = new BQ('bp', 2600, 3); const cr = []; for (let k = 0; k < 9; k++) cr.push(Math.random() * 2.2); for (let i = 0; i < n; i++) { const t = i / sr; let y = lp.p(W()) * (0.5 + 0.5 * Math.sin(t * TAU * (3 + Math.sin(t * 2) * 2))) * 0.8; for (const c of cr) if (t > c) y += bp.p(W()) * Math.exp(-(t - c) * 60) * 2.5; d[i] = y * Math.min(1, (2.4 - t) * 2); } });
    // Borubar & the boss mumbling (gives voice to subtitles)
    const babble = (v, f, len, fm) => { const seq = []; const vs = 'aoeuy'; let t = 0; while (t < len) { const L = 0.07 + Math.random() * 0.1; const a = vs[(Math.random() * 5) | 0]; seq.push([t, 'm', 0], [t + 0.02, a, 1], [t + L, a, 0.8], [t + L + 0.02, 'm', 0.1]); t += L + 0.03; } return voice({ dur: t + 0.05, f0: [[0, f * 1.1], [t * 0.5, f * 1.2], [t, f * 0.85]], seq, breath: 0.12, rough: 0.25, fmul: fm }); };
    for (let v = 0; v < 5; v++) B['mumB' + v] = babble(v, 98 + v * 6, 0.45 + Math.random() * 0.35, 0.92);
    for (let v = 0; v < 4; v++) B['mumS' + v] = babble(v, 150 + v * 8, 0.5 + Math.random() * 0.4, 1.05);
    B.laugh = voice({ dur: 1.4, f0: [[0, 135], [1.4, 100]], seq: [0, 1, 2, 3, 4].flatMap(k => [[k * 0.26, 'h', 0], [k * 0.26 + 0.04, 'a', 1 - k * 0.12], [k * 0.26 + 0.17, 'a', 0.5], [k * 0.26 + 0.22, 'h', 0.05]]), breath: 0.35, rough: 0.3 });
    B.yawn = voice({ dur: 2.2, f0: [[0, 120], [0.6, 170], [2.2, 85]], seq: [[0, 'h', 0], [0.2, 'a', 0.8], [1.4, 'a', 1], [1.9, 'o', 0.5], [2.2, 'm', 0]], breath: 0.5 });
    B.snore = voice({ dur: 2.0, f0: [[0, 55], [2, 50]], seq: [[0, 'h', 0], [0.3, 'o', 1], [1.3, 'u', 0.8], [1.7, 'h', 0]], rough: 1, breath: 0.8, dist: 2 });
    B.chain = mkBuf(1.4, (d, n) => { const bp = new BQ('bp', 2400, 9), bp2 = new BQ('bp', 3900, 9); let next = 0; for (let i = 0; i < n; i++) { const u = i / n; let x = 0; if (i > next) { x = 1; next = i + sr / (60 + 40 * Math.sin(u * 7)); } d[i] = (bp.p(x) + bp2.p(x) * 0.6) * Math.sin(Math.PI * u); } });
    B.flap = mkBuf(0.8, (d, n) => { const lp = new BQ('lp', 1400, 0.7); for (let i = 0; i < n; i++) { const t = i / sr; d[i] = lp.p(W()) * Math.max(0, Math.sin(t * TAU * 9)) ** 3 * (1 - t / 0.8); } });
    B.scratch = mkBuf(1.6, (d, n) => { const hp = new BQ('hp', 1800, 1); let a = 0, tgt = 0; for (let i = 0; i < n; i++) { if ((i & 511) === 0) tgt = Math.random() < 0.55 ? 1 : 0; a += (tgt - a) * 0.003; d[i] = hp.p(W()) * a * (0.6 + 0.4 * Math.sin(i / sr * TAU * 30)); } });
    B.drink = mkBuf(0.01, d => { });
    // impulse response for reverb (foggy forest: long, dark)
    AU.IR = mkBuf(3.2, (d, n, c) => { const lp = new BQ('lp', 3000, 0.7); for (let i = 0; i < n; i++) { const t = i / sr; if ((i & 255) === 0) lp.set(3000 * Math.exp(-t * 0.8) + 300, 0.7); d[i] = lp.p(W()) * Math.exp(-t * 1.9) * (t < 0.012 ? t / 0.012 : 1); } }, 0.6, 2);
  }

  // ---------- engine ----------
  AU.init = function () {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sr = ctx.sampleRate; AU.ctx = ctx;
    master = ctx.createGain(); master.gain.value = G.set.vol;
    muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; muffle.Q.value = 0.5;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(muffle); muffle.connect(comp); comp.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.connect(master);
    const t0 = performance.now();
    build();
    revIn = ctx.createConvolver(); revIn.buffer = AU.IR; revOut = ctx.createGain(); revOut.gain.value = 0.9; revIn.connect(revOut); revOut.connect(master);
    AU.ready = true; AU.buildMs = performance.now() - t0;
    AU.setupLoops();
  };
  AU.resume = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };
  AU.setVolume = v => { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); };
  AU.setMuffle = f => { if (muffle) muffle.frequency.setTargetAtTime(f, ctx.currentTime, 0.08); };
  AU.now = () => ctx ? ctx.currentTime : 0;

  // play a buffer. o: {vol, rate, pos:V3, follow:Object3D, off:V3, loop, rev, lp, pan, delay, ref}
  AU.play = function (name, o = {}) {
    if (!AU.ready) return null;
    const buf = typeof name === 'string' ? AU.B[name] : name; if (!buf) { console.warn('no sound', name); return null; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!o.loop;
    src.playbackRate.value = (o.rate || 1) * (o.jit ? 1 + (Math.random() - 0.5) * o.jit : 1);
    const g = ctx.createGain(); g.gain.value = o.vol !== undefined ? o.vol : 1;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp || 20000;
    src.connect(lp); lp.connect(g);
    let p = null;
    if (o.pos || o.follow) {
      p = ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.5; p.rolloffFactor = o.roll || 1; p.maxDistance = 200;
      g.connect(p); p.connect(sfx);
      if (o.rev !== 0) { const s = ctx.createGain(); s.gain.value = o.rev !== undefined ? o.rev : 0.35; p.connect(s); s.connect(revIn); }
    } else if (o.pan !== undefined && ctx.createStereoPanner) {
      const sp = ctx.createStereoPanner(); sp.pan.value = o.pan; g.connect(sp); sp.connect(sfx);
      if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; sp.connect(s); s.connect(revIn); }
    } else {
      g.connect(sfx);
      if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(revIn); }
    }
    const h = { src, g, lp, p, o, pos: o.pos ? o.pos.clone() : new V3(), dead: false, baseLp: o.lp || 20000 };
    h.stop = (fade = 0.05) => { if (h.dead) return; h.dead = true; try { g.gain.setTargetAtTime(0, ctx.currentTime, fade); src.stop(ctx.currentTime + fade * 5 + 0.05); } catch (e) { } };
    h.vol = (v, tc = 0.1) => g.gain.setTargetAtTime(v, ctx.currentTime, tc);
    src.onended = () => { h.dead = true; };
    if (p) { AU.updPanner(h); AU.live.push(h); }
    src.start(ctx.currentTime + (o.delay || 0));
    return h;
  };
  AU.updPanner = function (h) {
    if (h.o.follow) { h.pos.copy(h.o.off || _v1.set(0, 0, 0)); h.o.follow.localToWorld(h.pos); }
    const p = h.p, t = ctx.currentTime;
    if (p.positionX) { p.positionX.setTargetAtTime(h.pos.x, t, 0.02); p.positionY.setTargetAtTime(h.pos.y, t, 0.02); p.positionZ.setTargetAtTime(h.pos.z, t, 0.02); }
    else p.setPosition(h.pos.x, h.pos.y, h.pos.z);
    // fog swallows the highs of distant sounds
    const d = h.pos.distanceTo(G.camera.position);
    h.lp.frequency.setTargetAtTime(Math.min(h.baseLp, (h.o.clear ? 60000 : 18000) / (1 + d * d * 0.004 * (AU.fogMul || 1))), t, 0.05);
  };
  const fwd = new V3(), up = new V3();
  AU.update = function () {
    if (!AU.ready) return;
    const cam = G.camera, l = ctx.listener, t = ctx.currentTime;
    cam.getWorldPosition(_v2); fwd.set(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(_q1)); up.set(0, 1, 0).applyQuaternion(_q1);
    if (l.positionX) {
      l.positionX.setTargetAtTime(_v2.x, t, 0.02); l.positionY.setTargetAtTime(_v2.y, t, 0.02); l.positionZ.setTargetAtTime(_v2.z, t, 0.02);
      l.forwardX.setTargetAtTime(fwd.x, t, 0.02); l.forwardY.setTargetAtTime(fwd.y, t, 0.02); l.forwardZ.setTargetAtTime(fwd.z, t, 0.02);
      l.upX.setTargetAtTime(up.x, t, 0.02); l.upY.setTargetAtTime(up.y, t, 0.02); l.upZ.setTargetAtTime(up.z, t, 0.02);
    } else { l.setPosition(_v2.x, _v2.y, _v2.z); l.setOrientation(fwd.x, fwd.y, fwd.z, up.x, up.y, up.z); }
    for (let i = AU.live.length - 1; i >= 0; i--) { const h = AU.live[i]; if (h.dead) { AU.live.splice(i, 1); continue; } AU.updPanner(h); }
    AU.updLoops();
  };
  G.onUpdate(() => AU.update(), 80);
  AU.stopAll = () => { for (const h of AU.live) h.stop(0.2); AU.live.length = 0; };

  // ---------- ambience loops & drone ----------
  const L = AU.L = {};
  AU.setupLoops = function () {
    // wind: pink noise -> moving band-pass -> gain
    const w = ctx.createBufferSource(); w.buffer = AU.B.pink; w.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 500; wf.Q.value = 0.8;
    const wg = ctx.createGain(); wg.gain.value = 0; w.connect(wf); wf.connect(wg); wg.connect(sfx);
    const ws = ctx.createGain(); ws.gain.value = 0.3; wg.connect(ws); ws.connect(revIn);
    w.start(); L.wind = { f: wf, g: wg, level: 0 };
    const lv = ctx.createBufferSource(); lv.buffer = AU.B.leaves; lv.loop = true; const lg = ctx.createGain(); lg.gain.value = 0; lv.connect(lg); lg.connect(sfx); lv.start(); L.leaves = { g: lg, level: 0 };
    // drone: detuned low cluster + glassy beating pair
    const dg = ctx.createGain(); dg.gain.value = 0; const df = ctx.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 200; df.Q.value = 3;
    df.connect(dg); dg.connect(master); const dsend = ctx.createGain(); dsend.gain.value = 0.6; dg.connect(dsend); dsend.connect(revIn);
    const oscs = [];
    for (const [f, ty] of [[41.2, 'sawtooth'], [43.65, 'sawtooth'], [61.7, 'triangle'], [82.4, 'sawtooth']]) { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(df); o.start(); oscs.push(o); }
    const hg = ctx.createGain(); hg.gain.value = 0; hg.connect(master); const hs = ctx.createGain(); hs.gain.value = 1; hg.connect(hs); hs.connect(revIn);
    for (const f of [1567, 1580, 2349]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(hg); o.start(); }
    L.drone = { g: dg, f: df, hg, level: 0, dread: 0 };
    // tinnitus after shocks
    const tn = ctx.createOscillator(); tn.frequency.value = 6100; const tg = ctx.createGain(); tg.gain.value = 0; tn.connect(tg); tg.connect(master); tn.start(); L.tinn = tg;
  };
  AU.target = { wind: 0.3, gust: 0, leaves: 0.2, drone: 0, dread: 0 };
  AU.updLoops = function () {
    if (!L.wind) return;
    const t = ctx.currentTime, T = AU.target, tm = G.time;
    const gustMod = 0.6 + 0.4 * Math.sin(tm * 0.21) * Math.sin(tm * 0.077 + 1) + T.gust;
    L.wind.g.gain.setTargetAtTime(T.wind * clamp(gustMod, 0.15, 1.8) * 0.5, t, 0.3);
    L.wind.f.frequency.setTargetAtTime(350 + 450 * clamp(gustMod, 0, 1.6), t, 0.4);
    L.leaves.g.gain.setTargetAtTime(T.leaves * clamp(gustMod, 0, 1.5) * 0.35, t, 0.3);
    L.drone.g.gain.setTargetAtTime(T.drone * 0.22, t, 0.8);
    L.drone.f.frequency.setTargetAtTime(120 + T.dread * 500 + 60 * Math.sin(tm * 0.13), t, 0.5);
    L.drone.hg.gain.setTargetAtTime(T.dread * 0.012, t, 0.6);
  };
  AU.tinnitus = (v, tc = 0.3) => { if (L.tinn) L.tinn.gain.setTargetAtTime(v, ctx.currentTime, tc); };
  // helper: one-shot at a world position, or around the listener at a given angle/distance
  AU.at = (name, pos, o = {}) => AU.play(name, Object.assign({ pos }, o));
  AU.around = (name, yawRel, dist, o = {}) => {
    const cam = G.camera; cam.getWorldDirection(_v1); _v1.y = 0; _v1.normalize();
    const a = Math.atan2(_v1.x, _v1.z) + yawRel;
    const p = G.camera.getWorldPosition(new V3()).add(new V3(Math.sin(a) * dist, (o.dy || 0), Math.cos(a) * dist));
    return AU.play(name, Object.assign({ pos: p }, o));
  };
})();
