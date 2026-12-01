// ============================================================================
// GEOMETRY KIT: a growable builder (tubes, merged primitives, vertex colours)
// ============================================================================
class GB {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; this.vc = 0; }
  // merge a THREE.BufferGeometry transformed by matrix m, tinted by colour col [r,g,b]
  add(g, m, col = [1, 1, 1], uvScale = 1) {
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const nm = new THREE.Matrix3().getNormalMatrix(m), v = new V3(), nn = new V3();
    const base = this.vc;
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      if (nor) { nn.fromBufferAttribute(nor, k).applyMatrix3(nm).normalize(); this.n.push(nn.x, nn.y, nn.z); } else this.n.push(0, 1, 0);
      if (uv) this.uv.push(uv.getX(k) * uvScale, uv.getY(k) * uvScale); else this.uv.push(0, 0);
      const cc = typeof col === 'function' ? col(v) : col; this.c.push(cc[0], cc[1], cc[2]);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(base + g.index.getX(k));
    else for (let k = 0; k < pos.count; k++) this.i.push(base + k);
    this.vc += pos.count;
    return this;
  }
  // tapered tube along points with radii; sides = ring vertex count. colFn(t) -> [r,g,b]
  tube(pts, rad, sides, colFn, vScale = 1, capEnd = false) {
    const n = pts.length; if (n < 2) return;
    const T = [], N = [], B = [];
    for (let k = 0; k < n; k++) { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)]; T.push(new V3().subVectors(b, a).normalize()); }
    let up = Math.abs(T[0].y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
    let nrm = new V3().crossVectors(T[0], up).normalize();
    for (let k = 0; k < n; k++) {
      if (k > 0) { // parallel transport
        const ax = new V3().crossVectors(T[k - 1], T[k]); const s = ax.length();
        if (s > 1e-6) { ax.divideScalar(s); const ang = Math.asin(clamp(s, -1, 1)); nrm.applyAxisAngle(ax, ang); }
      }
      N.push(nrm.clone()); B.push(new V3().crossVectors(T[k], nrm).normalize());
    }
    const base = this.vc; let len = 0;
    for (let k = 0; k < n; k++) {
      if (k > 0) len += pts[k].distanceTo(pts[k - 1]);
      const col = colFn ? colFn(k / (n - 1)) : [1, 1, 1];
      for (let s = 0; s <= sides; s++) {
        const a = s / sides * TAU, ca = Math.cos(a), sa = Math.sin(a);
        const dx = N[k].x * ca + B[k].x * sa, dy = N[k].y * ca + B[k].y * sa, dz = N[k].z * ca + B[k].z * sa;
        this.p.push(pts[k].x + dx * rad[k], pts[k].y + dy * rad[k], pts[k].z + dz * rad[k]);
        this.n.push(dx, dy, dz);
        this.uv.push(s / sides * Math.max(1, Math.round(rad[0] * 8)), len * vScale);
        this.c.push(col[0], col[1], col[2]);
      }
    }
    for (let k = 0; k < n - 1; k++) for (let s = 0; s < sides; s++) {
      const a = base + k * (sides + 1) + s, b = a + sides + 1;
      this.i.push(a, b, a + 1, b, b + 1, a + 1);
    }
    this.vc += n * (sides + 1);
    if (capEnd) { // flat cap at end
      const c0 = this.vc; const e = pts[n - 1], t = T[n - 1];
      this.p.push(e.x, e.y, e.z); this.n.push(t.x, t.y, t.z); this.uv.push(0.5, 0.5); const col = colFn ? colFn(1) : [1, 1, 1]; this.c.push(col[0], col[1], col[2]);
      this.vc++;
      const ringStart = base + (n - 1) * (sides + 1);
      for (let s = 0; s < sides; s++) this.i.push(ringStart + s, ringStart + s + 1, c0);
    }
  }
  build(opt = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (opt.colors !== false) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.vc > 65000 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}
G.GB = GB;
// matrix helper: position, euler (x,y,z), scale
G.M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new Q().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
// geometry that shares attributes with g but has its own bounding sphere (for culling instanced chunks)
G.shareGeo = (g, sphere) => { const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(g.index); n.boundingSphere = sphere; return n; };
// displaced rock
G.rockGeo = (seed, detail = 1) => {
  const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = vnoise3(v.x * 1.7 + seed, v.y * 1.7, v.z * 1.7) * 0.5 + vnoise3(v.x * 4 + seed, v.y * 4, v.z * 4) * 0.2; v.multiplyScalar(0.7 + n); v.y *= 0.65; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
};
// standard material factory
G.mat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0 }, o));
