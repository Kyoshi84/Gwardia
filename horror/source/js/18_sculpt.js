// ============================================================================
// SCULPT: organic characters from signed distance fields.
// Primitives (round cones, ellipsoids) are blended with smooth-min, meshed with
// Surface Nets, coloured per nearest primitive and skinned to procedural bones.
// Used for the horse, Borubar, the boss and Czarnoki.
// ============================================================================
(function () {
  function sdRoundCone(px, py, pz, P) {
    const { ax, ay, az, bax, bay, baz, l2, rr, a2, il2, r1, r2 } = P;
    const pax = px - ax, pay = py - ay, paz = pz - az;
    const y = pax * bax + pay * bay + paz * baz;
    const z = y - l2;
    const qx = pax * l2 - bax * y, qy = pay * l2 - bay * y, qz = paz * l2 - baz * y;
    const x2 = qx * qx + qy * qy + qz * qz;
    const y2 = y * y * l2, z2 = z * z * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
  }
  function sdEll(px, py, pz, P) {
    let x = px - P.cx, y = py - P.cy, z = pz - P.cz;
    if (P.m) { const m = P.m; const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z, Z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; z = Z; }
    const k0 = Math.sqrt((x / P.rx) ** 2 + (y / P.ry) ** 2 + (z / P.rz) ** 2);
    const k1 = Math.sqrt((x / (P.rx * P.rx)) ** 2 + (y / (P.ry * P.ry)) ** 2 + (z / (P.rz * P.rz)) ** 2);
    return k1 < 1e-9 ? -Math.min(P.rx, P.ry, P.rz) : k0 * (k0 - 1) / k1;
  }
  const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);

  class Sculpt {
    constructor() { this.prims = []; this.bones = []; this.bi = {}; }
    bone(name, parent, pos) { this.bi[name] = this.bones.length; this.bones.push({ name, parent, pos: new V3(...pos) }); return this; }
    _o(P, o) {
      if (o.b !== undefined && this.bi[o.b] === undefined) console.warn('sculpt: unknown bone', o.b);
      P.k = o.k !== undefined ? o.k : 0.03; P.sub = !!o.sub; P.col = o.c || [0.5, 0.5, 0.5]; P.bone = o.b !== undefined ? this.bi[o.b] : 0;
      P.na = o.n || 0; P.nf = o.nf || 20; P.cw = o.cw || 1; P.R += P.na + P.k; this.prims.push(P); return this;
    }
    cap(a, b, r1, r2, o = {}) {
      const P = { t: 0, ax: a[0], ay: a[1], az: a[2], r1, r2 };
      P.bax = b[0] - a[0]; P.bay = b[1] - a[1]; P.baz = b[2] - a[2];
      P.l2 = Math.max(1e-8, P.bax ** 2 + P.bay ** 2 + P.baz ** 2); P.rr = r1 - r2; P.a2 = P.l2 - P.rr * P.rr; P.il2 = 1 / P.l2;
      P.cx = (a[0] + b[0]) / 2; P.cy = (a[1] + b[1]) / 2; P.cz = (a[2] + b[2]) / 2; P.R = Math.sqrt(P.l2) / 2 + Math.max(r1, r2);
      return this._o(P, o);
    }
    ell(c, r, o = {}) {
      const P = { t: 1, cx: c[0], cy: c[1], cz: c[2], rx: r[0], ry: r[1], rz: r[2], R: Math.max(...r) };
      if (o.rot) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot)).invert(); const e = m.elements; P.m = [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; }
      return this._o(P, o);
    }
    sph(c, r, o = {}) { return this.ell(c, [r, r, r], o); }
    // mirrored helpers (x -> -x)
    capM(a, b, r1, r2, o = {}) { this.cap(a, b, r1, r2, Object.assign({}, o, { b: o.b && o.b.replace('#', 'L') })); return this.cap([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r1, r2, Object.assign({}, o, { b: o.b && o.b.replace('#', 'R') })); }
    ellM(c, r, o = {}) { const rot = o.rot; this.ell(c, r, Object.assign({}, o, { b: o.b && o.b.replace('#', 'L') })); return this.ell([-c[0], c[1], c[2]], r, Object.assign({}, o, { b: o.b && o.b.replace('#', 'R'), rot: rot ? [rot[0], -rot[1], -rot[2]] : undefined })); }
    sphM(c, r, o = {}) { return this.ellM(c, [r, r, r], o); }
    pd(P, x, y, z) {
      let d = P.t === 0 ? sdRoundCone(x, y, z, P) : sdEll(x, y, z, P);
      if (P.na) d += (vnoise3(x * P.nf, y * P.nf, z * P.nf) - 0.5) * 2 * P.na;
      return d;
    }
    eval(x, y, z) {
      let d = 1e9;
      const pr = this.prims;
      for (let i = 0; i < pr.length; i++) {
        const P = pr[i];
        const lb = Math.sqrt((x - P.cx) ** 2 + (y - P.cy) ** 2 + (z - P.cz) ** 2) - P.R;
        if (!P.sub) { if (lb > d + P.k) continue; d = smin(d, this.pd(P, x, y, z), P.k); }
        else { if (lb > -d + P.k) continue; d = smax(d, -this.pd(P, x, y, z), P.k); }
      }
      return d;
    }
    // Surface Nets mesher
    mesh(h) {
      const mn = new V3(1e9, 1e9, 1e9), mx = new V3(-1e9, -1e9, -1e9);
      for (const P of this.prims) if (!P.sub) { mn.min(new V3(P.cx - P.R, P.cy - P.R, P.cz - P.R)); mx.max(new V3(P.cx + P.R, P.cy + P.R, P.cz + P.R)); }
      mn.subScalar(h * 2); mx.addScalar(h * 2);
      const nx = Math.ceil((mx.x - mn.x) / h) + 1, ny = Math.ceil((mx.y - mn.y) / h) + 1, nz = Math.ceil((mx.z - mn.z) / h) + 1;
      const F = new Float32Array(nx * ny * nz);
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[i + nx * (j + ny * k)] = this.eval(mn.x + i * h, mn.y + j * h, mn.z + k * h);
      const cx = nx - 1, cy = ny - 1, cz = nz - 1;
      const cellV = new Int32Array(cx * cy * cz).fill(-1);
      const pos = [];
      const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      const co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
      const v = new Float32Array(8);
      for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) { v[c] = F[(i + co[c][0]) + nx * ((j + co[c][1]) + ny * (k + co[c][2]))]; if (v[c] < 0) mask |= 1 << c; }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of E) {
          if ((v[a] < 0) === (v[b] < 0)) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++;
        }
        cellV[i + cx * (j + cy * k)] = pos.length / 3;
        pos.push(mn.x + (i + sx / n) * h, mn.y + (j + sy / n) * h, mn.z + (k + sz / n) * h);
      }
      const idx = [];
      const C = (i, j, k) => cellV[i + cx * (j + cy * k)];
      const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
      for (let k = 1; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 0; i < cx; i++) { // x edges
        const a = F[i + nx * (j + ny * k)], b = F[i + 1 + nx * (j + ny * k)]; if ((a < 0) === (b < 0)) continue;
        quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), a >= 0);
      }
      for (let k = 1; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 1; i < cx; i++) { // y edges
        const a = F[i + nx * (j + ny * k)], b = F[i + nx * (j + 1 + ny * k)]; if ((a < 0) === (b < 0)) continue;
        quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), a >= 0);
      }
      for (let k = 0; k < cz; k++) for (let j = 1; j < cy; j++) for (let i = 1; i < cx; i++) { // z edges
        const a = F[i + nx * (j + ny * k)], b = F[i + nx * (j + ny * (k + 1))]; if ((a < 0) === (b < 0)) continue;
        quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), a >= 0);
      }
      return { pos, idx };
    }
    build(opt = {}) {
      const h = opt.h || 0.02;
      const { pos, idx } = this.mesh(h);
      const nv = pos.length / 3;
      // orientation check against SDF gradient (robust against winding mistakes)
      const nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
      const e = h * 0.5;
      for (let i = 0; i < nv; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        let gx = this.eval(x + e, y, z) - this.eval(x - e, y, z), gy = this.eval(x, y + e, z) - this.eval(x, y - e, z), gz = this.eval(x, y, z + e) - this.eval(x, y, z - e);
        const l = Math.hypot(gx, gy, gz) || 1; nor[i * 3] = gx / l; nor[i * 3 + 1] = gy / l; nor[i * 3 + 2] = gz / l;
      }
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], c = idx[t + 2];
        const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
        const vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
        const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
        const dot = fx * (nor[a * 3] + nor[b * 3] + nor[c * 3]) + fy * (nor[a * 3 + 1] + nor[b * 3 + 1] + nor[c * 3 + 1]) + fz * (nor[a * 3 + 2] + nor[b * 3 + 2] + nor[c * 3 + 2]);
        if (dot < 0) { idx[t + 1] = c; idx[t + 2] = b; }
      }
      // colours + skin weights
      const nb = Math.max(1, this.bones.length);
      const sIdx = new Uint16Array(nv * 4), sW = new Float32Array(nv * 4);
      const bd = new Float32Array(nb);
      const adds = this.prims.filter(P => !P.sub);
      const cb = opt.colorBlend || 0.008, sb = opt.skinBlend || 0.025;
      for (let i = 0; i < nv; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        bd.fill(1e9);
        let dmin = 1e9; const ds = [];
        for (const P of adds) { const d = this.pd(P, x, y, z); ds.push(d); if (d < dmin) dmin = d; if (d < bd[P.bone]) bd[P.bone] = d; }
        let r = 0, g = 0, b = 0, ws = 0;
        for (let p = 0; p < adds.length; p++) { const w = Math.exp(-(ds[p] - dmin) / cb) * adds[p].cw; if (w < 1e-4) continue; r += adds[p].col[0] * w; g += adds[p].col[1] * w; b += adds[p].col[2] * w; ws += w; }
        col[i * 3] = r / ws; col[i * 3 + 1] = g / ws; col[i * 3 + 2] = b / ws;
        if (opt.ao) { const ao = clamp(0.55 + (this.eval(x + nor[i * 3] * 0.04, y + nor[i * 3 + 1] * 0.04, z + nor[i * 3 + 2] * 0.04) / 0.04) * 0.45, 0.35, 1); col[i * 3] *= ao; col[i * 3 + 1] *= ao; col[i * 3 + 2] *= ao; }
        // top 4 bones
        const order = [];
        let bmin = 1e9; for (let q = 0; q < nb; q++) if (bd[q] < bmin) bmin = bd[q];
        for (let q = 0; q < nb; q++) if (bd[q] < 1e8) order.push([q, Math.exp(-(bd[q] - bmin) / sb)]);
        order.sort((A, B) => B[1] - A[1]);
        let tw = 0; for (let q = 0; q < 4 && q < order.length; q++) tw += order[q][1];
        for (let q = 0; q < 4; q++) { if (q < order.length) { sIdx[i * 4 + q] = order[q][0]; sW[i * 4 + q] = order[q][1] / tw; } }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setIndex(nv > 65000 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      const mat = opt.mat || G.mat({ vertexColors: true, roughness: opt.rough !== undefined ? opt.rough : 0.8 });
      if (!this.bones.length) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
      geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sW, 4));
      mat.skinning = true;
      const mesh = new THREE.SkinnedMesh(geo, mat);
      const bones = this.bones.map(b => { const B = new THREE.Bone(); B.name = b.name; return B; });
      this.bones.forEach((b, i) => {
        if (b.parent) { const pi = this.bi[b.parent]; bones[pi].add(bones[i]); bones[i].position.copy(b.pos).sub(this.bones[pi].pos); }
        else { mesh.add(bones[i]); bones[i].position.copy(b.pos); }
      });
      mesh.updateMatrixWorld(true);
      mesh.bind(new THREE.Skeleton(bones));
      mesh.castShadow = true; mesh.frustumCulled = false;
      mesh.userData.B = {}; bones.forEach(B => mesh.userData.B[B.name] = B);
      mesh.userData.rest = {}; this.bones.forEach(b => mesh.userData.rest[b.name] = b.pos.clone());
      return mesh;
    }
  }
  G.Sculpt = Sculpt;
  // attach obj to a bone of sculpted mesh, given a position in rest-pose model space
  G.attach = (mesh, bone, obj, p) => { const B = mesh.userData.B[bone]; obj.position.set(p[0], p[1], p[2]).sub(mesh.userData.rest[bone]); B.add(obj); return obj; };
})();
