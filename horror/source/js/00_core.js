'use strict';
// ============================================================================
// CORE: globals, math helpers, renderer, camera, input, update registry
// ============================================================================
const G = {};
window.G = G;
const V3 = THREE.Vector3, Q = THREE.Quaternion, C3 = THREE.Color;
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = mulberry(20261120);
const rnd = (a = 0, b = 1) => a + (b - a) * Math.random();
const pick = a => a[(Math.random() * a.length) | 0];
const v3 = (x = 0, y = 0, z = 0) => new V3(x, y, z);
const _v1 = new V3(), _v2 = new V3(), _v3 = new V3(), _q1 = new Q(), _m1 = new THREE.Matrix4();

// value noise (2D/3D) for textures and procedural shapes
function hash3(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let xf = x - xi, yf = y - yi, zf = z - zi;
  xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf); zf = zf * zf * (3 - 2 * zf);
  const a = lerp(lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), xf), lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), xf), yf);
  const b = lerp(lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), xf), lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), xf), yf);
  return lerp(a, b, zf);
}
// tileable 2D value noise (period p)
function tnoise2(x, y, p, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let xf = x - xi, yf = y - yi;
  xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
  const m = (v) => ((v % p) + p) % p;
  const h = (a, b) => hash3(m(a), m(b), s);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), xf), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), xf), yf);
}
function tfbm2(x, y, p, oct = 4, s = 0) { let v = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { v += a * tnoise2(x * f, y * f, p * f, s + i * 17); n += a; a *= 0.5; f *= 2; } return v / n; }

// ---------------------------------------------------------------------------
// settings
// ---------------------------------------------------------------------------
G.set = { q: 1, sens: 1, vol: 0.85, skipIntro: false };
try { Object.assign(G.set, JSON.parse(localStorage.getItem('borubar3d.set') || '{}')); } catch (e) { }
G.saveSet = () => { try { localStorage.setItem('borubar3d.set', JSON.stringify(G.set)); } catch (e) { } };
G.params = new URLSearchParams(location.search);
G.debug = G.params.has('debug');

// ---------------------------------------------------------------------------
// renderer & camera
// ---------------------------------------------------------------------------
const canvas = document.getElementById('c');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
} catch (e) {
  document.getElementById('warn').hidden = false;
  document.getElementById('warn').textContent = 'Ta przeglądarka nie obsługuje WebGL – gra nie może się uruchomić.';
  throw e;
}
G.renderer = renderer;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.physicallyCorrectLights = false;
G.scene = new THREE.Scene();
G.camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.04, 260);
G.scene.add(G.camera);
G.time = 0; G.dt = 0; G.paused = true;

// update registry: fn(dt, t). Ordered by priority.
G._upd = [];
G.onUpdate = (fn, prio = 0) => { G._upd.push({ fn, prio }); G._upd.sort((a, b) => a.prio - b.prio); };

// tiny event bus
G._ev = {};
G.on = (n, f) => (G._ev[n] = G._ev[n] || []).push(f);
G.emit = (n, ...a) => (G._ev[n] || []).forEach(f => f(...a));

// ---------------------------------------------------------------------------
// input
// ---------------------------------------------------------------------------
const I = G.input = { keys: {}, down: {}, mdx: 0, mdy: 0, locked: false, mouseDown: false, clicked: false, dragging: false, lastX: 0, lastY: 0 };
addEventListener('keydown', e => {
  if (e.repeat) { if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); return; }
  I.keys[e.code] = true; I.down[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { I.keys[e.code] = false; });
addEventListener('blur', () => { I.keys = {}; });
canvas.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  if (!I.locked && G.wantLock) { G.requestLock(); }
  I.mouseDown = true; I.clicked = true; I.lastX = e.clientX; I.lastY = e.clientY;
});
addEventListener('mouseup', () => { I.mouseDown = false; });
addEventListener('mousemove', e => {
  if (I.locked) { I.mdx += e.movementX || 0; I.mdy += e.movementY || 0; }
  else if (I.mouseDown && G.wantLock) { I.mdx += e.clientX - I.lastX; I.mdy += e.clientY - I.lastY; I.lastX = e.clientX; I.lastY = e.clientY; }
});
G.wantLock = false;
G.requestLock = () => { try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
document.addEventListener('pointerlockchange', () => {
  I.locked = document.pointerLockElement === canvas;
  if (!I.locked && G.wantLock && !G.paused && G.state && G.state.running) G.emit('lockLost');
});
G.pressed = code => !!I.down[code];
G.endInputFrame = () => { I.down = {}; I.mdx = 0; I.mdy = 0; I.clicked = false; };

// ---------------------------------------------------------------------------
// resize
// ---------------------------------------------------------------------------
G.pixelRatio = () => Math.min(devicePixelRatio || 1, [0.75, 1, 1.5][G.set.q]);
function onResize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(G.pixelRatio());
  renderer.setSize(w, h, false);
  G.camera.aspect = w / h; G.camera.updateProjectionMatrix();
  G.emit('resize', w, h);
}
addEventListener('resize', onResize);
G.resize = onResize;

// ---------------------------------------------------------------------------
// HUD helpers
// ---------------------------------------------------------------------------
const $ = id => document.getElementById(id);
G.$ = $;
let hintTimer = 0;
G.hint = (html, dur = 6) => { const h = $('hint'); h.innerHTML = html; h.classList.add('on'); hintTimer = dur; };
G.onUpdate(dt => { if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) $('hint').classList.remove('on'); } }, 90);

// geometry/material disposal helper
G.dispose = (o) => { o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); };
