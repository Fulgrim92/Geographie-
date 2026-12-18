// Weltall-Modus: Sonnensystem zum Drehen, Zoomen und Antippen. Abstände und Größen sind zur Anschauung gestaucht.
import * as THREE from "./vendor/three.module.min.js";

export const BODIES = [
  { id: "sun", name: "Sonne", kind: "Stern", d: 1392700, au: 0, per: "", r: 1.7, orbit: 0, col: 0xffc861 },
  { id: "mercury", name: "Merkur", kind: "Gesteinsplanet", d: 4879, au: 0.39, per: "88 Tage", r: .2, orbit: 3.1, col: 0x9c8f86, days: 88 },
  { id: "venus", name: "Venus", kind: "Gesteinsplanet", d: 12104, au: 0.72, per: "225 Tage", r: .32, orbit: 4.3, col: 0xe2c078, days: 225 },
  { id: "earth", name: "Erde", kind: "Gesteinsplanet", d: 12756, au: 1, per: "365 Tage", r: .34, orbit: 5.7, col: 0x4f8fe6, days: 365 },
  { id: "mars", name: "Mars", kind: "Gesteinsplanet", d: 6792, au: 1.52, per: "687 Tage", r: .26, orbit: 7.2, col: 0xd4633a, days: 687 },
  { id: "jupiter", name: "Jupiter", kind: "Gasriese", d: 142984, au: 5.2, per: "11,9 Jahre", r: .95, orbit: 10.2, col: 0xd8b48a, days: 4333 },
  { id: "saturn", name: "Saturn", kind: "Gasriese", d: 120536, au: 9.58, per: "29,5 Jahre", r: .8, orbit: 13.8, col: 0xe6cf9a, days: 10759, ring: true },
  { id: "uranus", name: "Uranus", kind: "Eisriese", d: 51118, au: 19.2, per: "84 Jahre", r: .52, orbit: 17.2, col: 0x9fe0e6, days: 30687 },
  { id: "neptune", name: "Neptun", kind: "Eisriese", d: 49528, au: 30.1, per: "165 Jahre", r: .5, orbit: 20.2, col: 0x4f6fe8, days: 60190 }
];
let renderer, scene, camera, canvas, labelsEl, active = false, onPick = null, onExit = null, t = 0, last = 0;
const cam = { az: .6, el: .55, dist: 9, focus: "earth", tgt: new THREE.Vector3() }, fly = { on: false };
const ptr = new Map(); let gest = null;

function stripes(base, bands) { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"), col = new THREE.Color(base);
  for (let y = 0; y < 128; y++) { const k = bands ? .82 + .18 * Math.sin(y / 128 * Math.PI * bands) + (Math.sin(y * 1.7) * .04) : .92 + Math.sin(y * 2.1) * .05; x.fillStyle = `rgb(${Math.min(255, col.r * 255 * k) | 0},${Math.min(255, col.g * 255 * k) | 0},${Math.min(255, col.b * 255 * k) | 0})`; x.fillRect(0, y, 64, 1); }
  const tx = new THREE.CanvasTexture(c); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; return tx; }
function glow() { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, "rgba(255,236,170,1)"); g.addColorStop(.25, "rgba(255,190,90,.55)"); g.addColorStop(1, "rgba(255,140,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

export function initSpace(r, cv, layer, earthTex, hooks) {
  renderer = r; canvas = cv; labelsEl = layer; onPick = hooks.onPick; onExit = hooks.onExit;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(40, 1, .05, 2000);
  new THREE.TextureLoader().load("vendor/sky-2k.jpg", tx => { tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, depthWrite: false })); scene.add(sky); });
  scene.add(new THREE.AmbientLight(0xffffff, .22)); const sunLight = new THREE.PointLight(0xffffff, 3.2, 0, 0); scene.add(sunLight);
  for (const b of BODIES) {
    const geo = new THREE.SphereGeometry(b.r, 40, 24);
    const mat = b.id === "sun" ? new THREE.MeshBasicMaterial({ color: b.col }) : new THREE.MeshLambertMaterial({ map: b.id === "earth" && earthTex ? earthTex : stripes(b.col, b.r > .45 ? 9 : 0) });
    b.mesh = new THREE.Mesh(geo, mat); scene.add(b.mesh);
    if (b.id === "sun") { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(9); b.mesh.add(s); }
    if (b.ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(b.r * 1.25, b.r * 2.1, 64), new THREE.MeshBasicMaterial({ color: 0xcdb98a, side: THREE.DoubleSide, transparent: true, opacity: .62 })); rg.rotation.x = -Math.PI / 2 + .42; b.mesh.add(rg); }
    if (b.id === "earth") { b.moon = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshLambertMaterial({ color: 0xbdbdbd })); scene.add(b.moon); }
    if (b.orbit) { const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * b.orbit, 0, Math.sin(a) * b.orbit)); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: .28 }))); b.phase = Math.random() * 6.283; }
    b.label = document.createElement("div"); b.label.className = "mark sub sp"; b.label.innerHTML = "<b></b>"; b.label.firstChild.textContent = b.name; b.label.style.display = "none"; labelsEl.append(b.label);
  }
  canvas.addEventListener("pointerdown", e => { if (!active) return; canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); fly.on = false; if (ptr.size === 1) gest = { x: e.offsetX, y: e.offsetY, t: performance.now(), moved: 0, multi: false }; else if (gest) gest.multi = true; });
  canvas.addEventListener("pointermove", e => { if (!active) return; const p = ptr.get(e.pointerId); if (!p) return; const nx = e.offsetX, ny = e.offsetY;
    if (ptr.size === 1) { cam.az -= (nx - p.x) * .006; cam.el = Math.max(-.2, Math.min(1.45, cam.el + (ny - p.y) * .005)); if (gest) gest.moved += Math.abs(nx - p.x) + Math.abs(ny - p.y); }
    else if (ptr.size === 2) { const o = [...ptr.entries()].find(([id]) => id !== e.pointerId)[1]; const d0 = Math.hypot(p.x - o.x, p.y - o.y) || 1, d1 = Math.hypot(nx - o.x, ny - o.y) || 1; zoom(d0 / d1); }
    p.x = nx; p.y = ny; });
  const up = e => { if (!active || !ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (ptr.size === 0 && gest) { const g = gest; gest = null; if (e.type === "pointerup" && !g.multi && g.moved < 10 && performance.now() - g.t < 700) tap(g.x, g.y); } };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", e => { if (!active) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0016)); }, { passive: false });
}
const body = id => BODIES.find(b => b.id === id);
const minDist = () => { const b = body(cam.focus); return b ? b.r * 3.2 : 6; };
export function zoom(f) { fly.on = false; const nd = cam.dist * f; if (cam.focus === "earth" && nd < minDist() * .92 && f < 1) { if (onExit) onExit(); return; } cam.dist = Math.max(minDist(), Math.min(420, nd)); }
function screen(v) { const p = v.clone().project(camera); if (p.z > 1) return null; return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight]; }
function tap(x, y) { let best = null, bd = 34 * 34; for (const b of BODIES) { const s = screen(b.mesh.position); if (!s) continue; const d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < bd) { bd = d; best = b; } } if (best) select(best.id); }
export function select(id, dist) { const b = body(id); cam.focus = id; fly.on = true; fly.to = dist || (id === "sun" ? 60 : Math.max(b.r * 7, 2.6)); if (onPick) onPick(b); }
export function overview() { cam.focus = "sun"; fly.on = true; fly.to = 62; cam.el = .75; if (onPick) onPick(null); }
export function enter() { active = true; last = 0; cam.focus = "earth"; cam.dist = minDist(); cam.el = .35; fly.on = true; fly.to = 62; fly.then = "sun"; for (const b of BODIES) b.label.style.display = ""; }
export function leave() { active = false; ptr.clear(); for (const b of BODIES) b.label.style.display = "none"; }
export const isActive = () => active;
export const spaceState = { cam, get t() { return t; } };
export function frameSpace(now, shiftY) {
  const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
  for (const b of BODIES) { if (!b.orbit) continue; const a = b.phase + t * (2 * Math.PI) / (b.days / 365 * 60); b.mesh.position.set(Math.cos(a) * b.orbit, 0, Math.sin(a) * b.orbit); b.mesh.rotation.y += dt * .4;
    if (b.moon) { const m = t * 1.3; b.moon.position.set(b.mesh.position.x + Math.cos(m) * .62, .08, b.mesh.position.z + Math.sin(m) * .62); } }
  if (fly.on) { cam.dist += (fly.to - cam.dist) * Math.min(1, dt * 2.2); if (fly.then && cam.dist > fly.to * .55) { cam.focus = fly.then; fly.then = null; } if (Math.abs(fly.to - cam.dist) < .05) { fly.on = false; fly.then = null; } }
  const f = body(cam.focus); cam.tgt.lerp(f ? f.mesh.position : new THREE.Vector3(), Math.min(1, dt * 4 + (dt ? 0 : 1)));
  const w = canvas.clientWidth, h = canvas.clientHeight, ce = Math.cos(cam.el);
  camera.position.set(cam.tgt.x + cam.dist * ce * Math.sin(cam.az), cam.tgt.y + cam.dist * Math.sin(cam.el), cam.tgt.z + cam.dist * ce * Math.cos(cam.az)); camera.lookAt(cam.tgt);
  camera.aspect = w / h; if (Math.abs(shiftY) > .5) camera.setViewOffset(w, h, 0, shiftY, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const b of BODIES) { const s = screen(b.mesh.position); if (!s) { b.label.style.visibility = "hidden"; continue; } b.label.style.visibility = ""; const pr = b.r / Math.max(.01, camera.position.distanceTo(b.mesh.position)) * (h / 2) / Math.tan(20 * Math.PI / 180); b.label.style.transform = `translate(${s[0]}px,${s[1] + pr + 12}px)`; b.label.style.opacity = cam.dist > 200 ? 0 : 1; }
  renderer.render(scene, camera);
}
