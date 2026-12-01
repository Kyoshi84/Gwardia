// ============================================================================
// FACES: a painted decal shell over each sculpted face (brows, eye lines, bags,
// wrinkles, folds, blush), real upper eyelids that blink and droop (drunk,
// stern), and a mouth that moves while the character speaks a line.
// G.talk[who] is set by G.say (subtitles / recordings).
// ============================================================================
(function () {
  G.faces = []; G.talk = {};
  const P0 = Math.PI * 0.08, PL = Math.PI * 0.84, T0 = Math.PI * 0.12, TL = Math.PI * 0.76;
  // paint a face texture in the shell's UV space using model-space coordinates
  function paint(hc, r, fn) {
    const W = 512, H = 512, c = G.tex.mkCanvas(W, H), x = c.getContext('2d');
    const K = W / (PL * (r[0] + r[2]) / 2); // pixels per metre (roughly)
    const pr = (p) => {
      let dx = (p[0] - hc[0]) / r[0], dy = (p[1] - hc[1]) / r[1], dz = (p[2] - hc[2]) / r[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      const th = Math.acos(clamp(dy, -1, 1)), ph = Math.atan2(dz, -dx);
      return [(ph - P0) / PL * W, (th - T0) / TL * H];
    };
    // z on the head ellipsoid for (x,y), so features sit on the surface
    const onHead = (px, py) => { const u = 1 - ((px - hc[0]) / r[0]) ** 2 - ((py - hc[1]) / r[1]) ** 2; return hc[2] + r[2] * Math.sqrt(Math.max(0.02, u)); };
    const P = (px, py) => pr([px, py, onHead(px, py)]);
    const api = {
      line(pts, w, col) { x.strokeStyle = col; x.lineWidth = Math.max(1, w * K); x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => { const [u, v] = P(a, b); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke(); },
      curve(a, m, b, w, col, n = 8) { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * m[0] + t * t * b[0], s * s * a[1] + 2 * s * t * m[1] + t * t * b[1]]); } api.line(pts, w, col); },
      blob(px, py, rad, col) { const [u, v] = P(px, py), R = rad * K; const g = x.createRadialGradient(u, v, 0, u, v, R); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.beginPath(); x.arc(u, v, R, 0, TAU); x.fill(); },
      hairs(a, b, n, len, w, col, jit = 0.3) { // short strokes along a brow, slanting outward/up
        for (let i = 0; i < n; i++) { const t = i / (n - 1); const px = lerp(a[0], b[0], t), py = lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * 0.004; const ang = (a[0] < b[0] ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * jit; api.line([[px, py - 0.002], [px + Math.cos(ang) * len, py + Math.sin(ang) * len * 0.6]], w, col); }
      },
      K, x,
    };
    fn(api);
    const t = G.tex.toTex(c, true, false); t.anisotropy = 4;
    return t;
  }
  function shell(m, hc, r, tex) {
    const g = new THREE.SphereGeometry(1, 48, 32, P0, PL, T0, TL);
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const s = new THREE.Mesh(g, mat); s.scale.set(r[0] * 1.01, r[1] * 1.01, r[2] * 1.01); s.renderOrder = 1;
    G.attach(m, 'head', s, hc);
    return s;
  }
  function lids(m, skin, scale) {
    const out = [];
    m.userData.B.head.children.forEach(e => {
      if (!e.isMesh || !e.geometry.parameters || !(e.geometry.parameters.radius > 0.014 && e.geometry.parameters.radius < 0.021) || !e.children.length) return;
      const rr = e.geometry.parameters.radius;
      const lid = new THREE.Mesh(new THREE.SphereGeometry(rr * 1.2, 16, 8, 0, TAU, 0, Math.PI * 0.55), G.mat({ color: new C3().setRGB(...skin), roughness: 0.7 }));
      e.add(lid); out.push(lid);
      const low = new THREE.Mesh(new THREE.TorusGeometry(rr * 1.08, rr * 0.18, 5, 14, Math.PI * 0.9), G.mat({ color: new C3().setRGB(...skin.map(v => v * 0.8)), roughness: 0.7 }));
      low.rotation.set(0, 0, Math.PI * 1.05); low.position.z = rr * 0.1; e.add(low);
    });
    return out;
  }
  function mouth(m, p, w, h) {
    const g = new THREE.Group(); G.attach(m, 'head', g, p);
    const md = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshStandardMaterial({ color: 0x1a0705, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 }));
    md.scale.set(w, h, 1); g.add(md);
    const teeth = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.2, h * 0.5), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.5 })); teeth.position.set(0, h * 0.55, -0.002); g.add(teeth);
    return { g, md, teeth, h };
  }
  function addFace(m, cfg) {
    const F = { m, who: cfg.who, lidBase: cfg.lidBase, lids: lids(m, cfg.skin), mouth: mouth(m, cfg.mouth, cfg.mw, cfg.mh), blinkT: 0, next: 1 + Math.random() * 3, open: 0, seed: Math.random() * 10 };
    shell(m, cfg.hc, cfg.r, paint(cfg.hc, cfg.r, cfg.paint));
    G.faces.push(F);
    return F;
  }
  // ---------------- per character paint ----------------
  const BORU = {
    who: 'b', skin: [0.5, 0.27, 0.19], lidBase: 0.42, hc: [0, 1.69, 0.02], r: [0.115, 0.13, 0.125], mouth: [0, 1.597, 0.163], mw: 0.024, mh: 0.012,
    paint(a) {
      for (const s of [-1, 1]) {
        a.blob(s * 0.042, 1.703, 0.03, 'rgba(70,30,25,0.42)');                         // tired, sunken sockets
        a.curve([s * 0.024, 1.69], [s * 0.044, 1.683], [s * 0.064, 1.69], 0.004, 'rgba(95,40,55,0.45)'); // bags
        a.curve([s * 0.027, 1.684], [s * 0.045, 1.676], [s * 0.062, 1.684], 0.003, 'rgba(90,40,45,0.3)');
        a.curve([s * 0.022, 1.716], [s * 0.042, 1.727], [s * 0.064, 1.716], 0.0035, 'rgba(35,15,10,0.85)'); // upper lash line
        for (let k = 0; k < 3; k++) a.line([[s * 0.07, 1.708 - k * 0.006], [s * 0.084, 1.712 - k * 0.012]], 0.0018, 'rgba(90,40,30,0.45)'); // crow's feet
        a.hairs([s * 0.018, 1.737], [s * 0.078, 1.733], 26, 0.012, 0.0028, 'rgba(110,48,18,0.95)');      // bushy ginger brows
        a.hairs([s * 0.022, 1.742], [s * 0.07, 1.739], 14, 0.01, 0.0022, 'rgba(150,70,30,0.8)');
        a.blob(s * 0.072, 1.652, 0.038, 'rgba(210,55,45,0.42)');                       // drinker's cheeks
        for (let k = 0; k < 5; k++) { const px = s * (0.06 + Math.random() * 0.025), py = 1.645 + Math.random() * 0.02; a.line([[px, py], [px + s * 0.008, py + 0.004]], 0.0012, 'rgba(170,30,35,0.5)'); } // broken veins
        a.curve([s * 0.03, 1.665], [s * 0.05, 1.64], [s * 0.058, 1.615], 0.003, 'rgba(90,40,30,0.35)'); // fold into the beard
      }
      a.line([[-0.004, 1.735], [-0.003, 1.748]], 0.002, 'rgba(90,40,30,0.4)'); a.line([[0.005, 1.735], [0.004, 1.748]], 0.002, 'rgba(90,40,30,0.4)');
    },
  };
  const bossPaint = (brow, old) => (a) => {
    for (const s of [-1, 1]) {
      a.blob(s * 0.038, 1.712, 0.026, 'rgba(55,25,20,0.5)');
      a.curve([s * 0.022, 1.703], [s * 0.039, 1.697], [s * 0.056, 1.703], 0.003, 'rgba(80,40,40,0.45)');
      a.curve([s * 0.02, 1.724], [s * 0.038, 1.733], [s * 0.057, 1.723], 0.003, 'rgba(30,15,10,0.85)');
      a.hairs([s * 0.012, 1.736], [s * 0.068, 1.752], 22, 0.011, 0.003, brow);       // stern brows, low in the middle
      a.curve([s * 0.022, 1.69], [s * 0.04, 1.65], [s * 0.052, 1.612], 0.0035, 'rgba(75,35,25,0.55)'); // nasolabial folds
      a.blob(s * 0.06, 1.665, 0.03, 'rgba(60,30,25,0.3)');                             // hollow cheeks
      if (old) for (let k = 0; k < 3; k++) a.line([[s * 0.06, 1.718 - k * 0.006], [s * 0.074, 1.722 - k * 0.011]], 0.0016, 'rgba(80,40,30,0.45)');
    }
    a.line([[-0.007, 1.737], [-0.006, 1.756]], 0.0022, 'rgba(70,32,24,0.6)'); a.line([[0.007, 1.737], [0.006, 1.756]], 0.0022, 'rgba(70,32,24,0.6)'); // frown
    if (old) for (const y of [1.761, 1.771]) a.curve([-0.05, y - 0.002], [0, y + 0.003], [0.05, y - 0.002], 0.0022, 'rgba(80,40,30,0.4)');
    a.curve([-0.022, 1.604], [0, 1.6], [0.022, 1.604], 0.004, 'rgba(110,40,35,0.6)');  // thin lower lip
  };
  const BOSS = { who: 'szef', skin: [0.42, 0.25, 0.18], lidBase: 0.22, hc: [0, 1.7, 0.01], r: [0.1, 0.125, 0.11], mouth: [0, 1.607, 0.093], mw: 0.02, mh: 0.009, paint: bossPaint('rgba(120,115,108,0.95)', true) };
  // wrap the character builders
  const mkB = G.makeBorubar, mkS = G.makeBoss;
  G.makeBorubar = function () { const m = mkB(); addFace(m, BORU); return m; };
  G.makeBoss = function (o = {}) {
    const m = mkS(o);
    const guard = o.coat && o.coat[0] > 0.2;
    addFace(m, Object.assign({}, BOSS, guard ? { who: 'guard', lidBase: 0.3, skin: o.skin || BOSS.skin, paint: bossPaint('rgba(45,30,20,0.95)', false) } : {}));
    return m;
  };
  // ---------------- animation ----------------
  G.onUpdate((dt) => {
    const t = G.time;
    for (const F of G.faces) {
      if (!F.m.visible) continue;
      // blinks
      F.next -= dt; if (F.next <= 0) { F.blinkT = 0.0001; F.next = 2 + Math.random() * 4; }
      let blink = 0; if (F.blinkT > 0) { F.blinkT += dt; const u = F.blinkT / 0.16; blink = u < 1 ? Math.sin(u * Math.PI) : 0; if (u >= 1) F.blinkT = 0; }
      let base = F.lidBase;
      if (F.who === 'b') base = clamp(0.12 + (G.player.drunk || 0.6) * 0.15 + Math.max(0, Math.sin(t * 0.5 + F.seed)) ** 6 * 0.3, 0, 0.9); // heavy, drunk lids
      const L = Math.max(base, blink);
      const ang = lerp(-0.78, 0.18, L);
      for (const l of F.lids) l.rotation.x = ang;
      // mouth: syllable-like flapping while this speaker has a line on screen
      const talking = (G.talk[F.who] || 0) > t;
      const syl = Math.abs(Math.sin(t * 10.5 + F.seed)) * (0.55 + 0.45 * Math.sin(t * 3.7 + F.seed * 2)) * (Math.sin(t * 1.9) > -0.85 ? 1 : 0.1);
      F.open = damp(F.open, talking ? 0.25 + 0.75 * syl : 0.12, talking ? 18 : 8, dt);
      F.mouth.md.scale.y = F.mouth.h * F.open; F.mouth.teeth.visible = F.open > 0.45;
    }
  }, 35);
})();
