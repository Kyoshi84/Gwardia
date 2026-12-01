// ============================================================================
// TEXTURES: everything procedural (canvas). Colour maps are sRGB, data maps linear.
// ============================================================================
G.tex = {};
(function () {
  const T = G.tex;
  const aniso = Math.min(8, G.renderer.capabilities.getMaxAnisotropy());
  function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function toTex(c, srgb = true, rep = true) {
    const t = new THREE.CanvasTexture(c);
    t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  }
  T.toTex = toTex; T.mkCanvas = mkCanvas;
  // pixel painter: fn(u,v,x,y) -> [r,g,b,a?] (0..1 floats); also returns height for normal map via hfn
  function paint(w, h, fn) {
    const c = mkCanvas(w, h), ctx = c.getContext('2d'), id = ctx.createImageData(w, h), d = id.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const col = fn(x / w, y / h, x, y), i = (y * w + x) * 4;
      d[i] = clamp(col[0], 0, 1) * 255; d[i + 1] = clamp(col[1], 0, 1) * 255; d[i + 2] = clamp(col[2], 0, 1) * 255; d[i + 3] = (col.length > 3 ? clamp(col[3], 0, 1) : 1) * 255;
    }
    ctx.putImageData(id, 0, 0);
    return c;
  }
  function normalFromHeight(hm, w, h, strength) {
    const c = mkCanvas(w, h), ctx = c.getContext('2d'), id = ctx.createImageData(w, h), d = id.data;
    const at = (x, y) => hm[((y + h) % h) * w + ((x + w) % w)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let nx = (at(x - 1, y) - at(x + 1, y)) * strength, ny = (at(x, y + 1) - at(x, y - 1)) * strength, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
    return toTex(c, false);
  }
  function heightFromCanvas(c) {
    const ctx = c.getContext('2d'), d = ctx.getImageData(0, 0, c.width, c.height).data, hm = new Float32Array(c.width * c.height);
    for (let i = 0; i < hm.length; i++) hm[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) / 255;
    return hm;
  }
  T.normalFromHeight = normalFromHeight;

  // ---- wood planks (u = across, v = along grain) ----
  {
    const S = 512, hm = new Float32Array(S * S);
    const c = paint(S, S, (u, v, x, y) => {
      const plank = Math.floor(u * 4), pu = u * 4 - plank;
      const seed = plank * 7.3;
      const g = tfbm2(u * 24 + seed, v * 3, 24, 3, plank) * 0.6 + tfbm2(u * 90, v * 6, 90, 2, 3) * 0.4;
      const ring = Math.sin((g * 9 + u * 40) * 3.0) * 0.5 + 0.5;
      const seam = smooth(Math.min(pu, 1 - pu) * 30);
      const knot = Math.max(0, 1 - Math.hypot((pu - 0.5) * 3, ((v * 3 + plank * 0.37) % 1) - 0.5) * 6);
      let k = 0.55 + g * 0.5 - ring * 0.12 - knot * 0.3;
      k *= 0.55 + 0.45 * seam;
      const tint = tnoise2(plank * 3.1, 0.5, 64, 9) * 0.25;
      hm[y * S + x] = seam * (0.5 + ring * 0.2 + g * 0.3) - knot * 0.2;
      return [k * (0.36 + tint * 0.3), k * (0.26 + tint * 0.15), k * (0.17 + tint * 0.05)];
    });
    T.wood = toTex(c); T.woodN = normalFromHeight(hm, S, S, 2.2);
  }
  // ---- bark ----
  {
    const S = 512, hm = new Float32Array(S * S);
    const c = paint(S, S, (u, v, x, y) => {
      const fis = tfbm2(u * 10, v * 2, 10, 4, 11);
      const ridge = 1 - Math.abs(fis * 2 - 1);
      const fine = tfbm2(u * 40, v * 12, 40, 3, 12);
      const h = Math.pow(ridge, 2.2) * 0.8 + fine * 0.2;
      hm[y * S + x] = h;
      const moss = smooth((tfbm2(u * 4, v * 3, 4, 3, 13) - 0.5) * 4) * smooth(v * 2 - 0.6);
      const k = 0.18 + h * 0.32;
      let col = [k * 1.05, k * 0.95, k * 0.82];
      col = col.map((cc, i) => lerp(cc, [0.16, 0.2, 0.09][i] * (0.6 + h * 0.6), moss * 0.7));
      return col;
    });
    T.bark = toTex(c); T.barkN = normalFromHeight(hm, S, S, 4);
  }
  // ---- forest floor: dirt + leaf litter + twigs ----
  {
    const S = 1024;
    const c = paint(S, S, (u, v) => {
      const n = tfbm2(u * 8, v * 8, 8, 5, 21), m = tfbm2(u * 3, v * 3, 3, 3, 22);
      const k = 0.12 + n * 0.12;
      const moss = smooth((m - 0.55) * 5);
      return [lerp(k * 1.1, 0.09, moss), lerp(k * 0.9, 0.12, moss), lerp(k * 0.65, 0.05, moss)];
    });
    const ctx = c.getContext('2d');
    const r = mulberry(31);
    const leafCols = ['#5a3a1c', '#6b4421', '#4a2e17', '#7a5326', '#3e2a16', '#5c4a24', '#6a3018', '#4c4422', '#2e2212'];
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 2600; i++) {
      const x = r() * S, y = r() * S, s = 5 + r() * 11, a = r() * TAU;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        if (x + ox < -20 || x + ox > S + 20 || y + oy < -20 || y + oy > S + 20) continue;
        ctx.save(); ctx.translate(x + ox, y + oy); ctx.rotate(a);
        ctx.globalAlpha = 0.55 + r() * 0.4;
        ctx.fillStyle = leafCols[(r() * leafCols.length) | 0];
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * (0.35 + r() * 0.25), 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(20,12,6,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s * 1.25, 0); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 260; i++) {
      let x = r() * S, y = r() * S, a = r() * TAU; const L = 10 + r() * 50;
      ctx.strokeStyle = r() < 0.5 ? '#2a1d12' : '#3b2b1b'; ctx.lineWidth = 1 + r() * 2.5;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * L / 4; y += Math.sin(a) * L / 4; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    T.ground = toTex(c); T.groundN = normalFromHeight(heightFromCanvas(c), S, S, 3);
  }
  // ---- road: mud with two wheel ruts and puddles; u across (clamped), v along ----
  {
    const S = 512, hm = new Float32Array(S * S);
    const rough = mkCanvas(S, S);
    const rctx = rough.getContext('2d'), rid = rctx.createImageData(S, S);
    const c = paint(S, S, (u, v, x, y) => {
      const n = tfbm2(u * 6, v * 12, 6, 5, 41) , f = tfbm2(u * 40, v * 80, 40, 2, 42);
      const rut = Math.exp(-Math.pow((u - 0.31) / 0.05, 2)) + Math.exp(-Math.pow((u - 0.69) / 0.05, 2));
      const crown = Math.exp(-Math.pow((u - 0.5) / 0.12, 2));
      const puddle = smooth((tfbm2(u * 3, v * 5, 3, 3, 43) - 0.62) * 9) * (0.3 + rut);
      const edge = Math.min(u, 1 - u);
      const alpha = smooth((edge - 0.02) / 0.16) * (0.8 + n * 0.4);
      const h = n * 0.5 + f * 0.2 - rut * 0.4 + crown * 0.15 - puddle * 0.3;
      hm[y * S + x] = h;
      const wet = clamp(rut * 0.6 + puddle, 0, 1);
      let k = 0.17 + n * 0.12 + f * 0.05 - wet * 0.06;
      const ro = clamp(0.92 - wet * 0.75, 0.08, 1);
      const i = (y * S + x) * 4; rid.data[i] = rid.data[i + 1] = rid.data[i + 2] = ro * 255; rid.data[i + 3] = 255;
      return [k * 1.02, k * 0.86, k * 0.66, alpha];
    });
    rctx.putImageData(rid, 0, 0);
    // stones
    const ctx = c.getContext('2d'); const r = mulberry(44);
    for (let i = 0; i < 160; i++) {
      const x = (0.12 + r() * 0.76) * S, y = r() * S, s = 1.5 + r() * 4;
      const g = 60 + r() * 50 | 0; ctx.fillStyle = `rgba(${g},${g - 6},${g - 14},0.9)`;
      ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); ctx.fill();
    }
    T.road = toTex(c); T.road.wrapS = THREE.ClampToEdgeWrapping;
    T.roadN = normalFromHeight(hm, S, S, 3); T.roadN.wrapS = THREE.ClampToEdgeWrapping;
    T.roadR = toTex(rough, false); T.roadR.wrapS = THREE.ClampToEdgeWrapping;
  }
  // ---- canvas cloth ----
  T.cloth = toTex(paint(256, 256, (u, v) => {
    const w = (Math.sin(u * 256 * Math.PI) * Math.sin(v * 256 * Math.PI)) * 0.04;
    const stain = tfbm2(u * 4, v * 4, 4, 4, 51), dirt = smooth((stain - 0.5) * 3);
    const k = 0.48 + w - dirt * 0.22 + tfbm2(u * 30, v * 30, 30, 2, 52) * 0.06;
    return [k * 0.95, k * 0.88, k * 0.72];
  }));
  T.burlap = toTex(paint(256, 256, (u, v) => {
    const wx = Math.abs(Math.sin(u * 64 * Math.PI)), wy = Math.abs(Math.sin(v * 64 * Math.PI));
    const k = 0.32 + (wx * 0.5 + wy * 0.5) * 0.1 + tfbm2(u * 8, v * 8, 8, 3, 53) * 0.12;
    return [k * 1.0, k * 0.84, k * 0.58];
  }));
  T.iron = toTex(paint(128, 128, (u, v) => { const n = tfbm2(u * 8, v * 8, 8, 4, 61); const rust = smooth((n - 0.55) * 6); const k = 0.12 + n * 0.08; return [lerp(k, 0.28, rust), lerp(k, 0.14, rust), lerp(k * 1.1, 0.07, rust)]; }));
  T.plaster = toTex(paint(256, 256, (u, v) => { const n = tfbm2(u * 6, v * 6, 6, 5, 71); const k = 0.5 + n * 0.25 - smooth((tfbm2(u * 2, v * 2, 2, 3, 72) - 0.6) * 5) * 0.2; return [k * 0.92, k * 0.85, k * 0.72]; }));
  // ---- dead fern / grass card (alpha) ----
  {
    const S = 256, c = mkCanvas(S, S), ctx = c.getContext('2d'), r = mulberry(81);
    for (let i = 0; i < 18; i++) {
      const x0 = S * (0.3 + r() * 0.4), len = S * (0.55 + r() * 0.4); let a = -Math.PI / 2 + (r() - 0.5) * 1.3;
      const col = ['#5b4426', '#6d5530', '#4a3a20', '#3f3a1c', '#7a6038'][(r() * 5) | 0];
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      let x = x0, y = S; ctx.beginPath(); ctx.moveTo(x, y);
      const pts = [];
      for (let k = 0; k < 10; k++) { a += (r() - 0.5) * 0.15 + 0.03 * Math.sign(Math.cos(a)); x += Math.cos(a) * len / 10; y += Math.sin(a) * len / 10; ctx.lineTo(x, y); pts.push([x, y, a]); }
      ctx.stroke();
      ctx.lineWidth = 1.2;
      for (let k = 1; k < pts.length; k++) {
        const [px, py, pa] = pts[k], l = (1 - k / pts.length) * 22 + 4;
        for (const s of [-1, 1]) { const b = pa + s * (1.1 + r() * 0.3); ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + Math.cos(b) * l * 0.6, py + Math.sin(b) * l * 0.6 - 3, px + Math.cos(b + s * 0.4) * l, py + Math.sin(b + s * 0.4) * l + 4); ctx.stroke(); }
      }
    }
    T.fern = toTex(c, true, false);
  }
  // ---- grass tuft card ----
  {
    const S = 128, c = mkCanvas(S, S), ctx = c.getContext('2d'), r = mulberry(82);
    for (let i = 0; i < 40; i++) {
      const x0 = S * (0.2 + r() * 0.6); const h = S * (0.4 + r() * 0.55); const bend = (r() - 0.5) * 40;
      ctx.strokeStyle = ['#56502e', '#6b6038', '#4a452a', '#7c6d44', '#3c3a22'][(r() * 5) | 0]; ctx.lineWidth = 1 + r() * 1.5;
      ctx.beginPath(); ctx.moveTo(x0, S); ctx.quadraticCurveTo(x0 + bend * 0.3, S - h * 0.6, x0 + bend, S - h); ctx.stroke();
    }
    T.grass = toTex(c, true, false);
  }
  // ---- carved text on stone / painted stencil on wood ----
  T.textTex = function (lines, opt = {}) {
    const W = opt.w || 256, H = opt.h || 256, c = mkCanvas(W, H), ctx = c.getContext('2d');
    ctx.fillStyle = opt.bg || '#6a665c'; ctx.fillRect(0, 0, W, H);
    const id = ctx.getImageData(0, 0, W, H), d = id.data, seed = opt.seed || 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = tfbm2(x / W * 8, y / H * 8, 8, 4, seed) - 0.5; const i = (y * W + x) * 4; d[i] += n * 90; d[i + 1] += n * 85; d[i + 2] += n * 80; }
    ctx.putImageData(id, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => {
      const y = H * (opt.y0 || 0.32) + i * (opt.lh || 0.24) * H;
      ctx.font = (opt.font || 'bold 40px Georgia, serif');
      // shrink the font until the line fits inside the texture (with a margin) – long words were clipped before
      for (let px = parseInt((ctx.font.match(/(\d+)px/) || [0, 40])[1], 10); px > 8 && ctx.measureText(l).width > W * (opt.fitW || 0.9); px -= 2) ctx.font = ctx.font.replace(/\d+px/, px + 'px');
      if (opt.carve !== false) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillText(l, W / 2 + 1.5, y + 1.5); ctx.fillStyle = opt.ink || 'rgba(20,18,15,0.85)'; ctx.fillText(l, W / 2, y); }
      else { ctx.globalAlpha = 0.85; ctx.fillStyle = opt.ink || '#1a120b'; ctx.fillText(l, W / 2, y); ctx.globalAlpha = 1; }
    });
    return toTex(c, true, false);
  };
  // soft round sprite (glows, embers)
  T.glow = toTex(paint(64, 64, (u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2; const a = Math.pow(Math.max(0, 1 - d), 2.2); return [1, 1, 1, a]; }), false, false);
  // flame sprite
  T.flame = toTex(paint(64, 128, (u, v) => {
    const x = (u - 0.5) * 2, y = 1 - v; const w = 0.55 * Math.pow(Math.max(0, 1 - y), 0.7) * Math.min(1, y * 5);
    const a = smooth(1 - Math.abs(x) / Math.max(w, 1e-3)) * smooth(y * 6) * smooth((1 - y) * 3);
    return [1, 0.75 + 0.25 * (1 - y), 0.45 + 0.5 * Math.max(0, 1 - y * 2.5) * (1 - Math.abs(x)), a];
  }), false, false);
})();
