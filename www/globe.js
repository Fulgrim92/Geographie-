// 3D-Globus: Satellitenbild, Ländergrenzen als Ebene, scharfe Detailkacheln beim Hineinzoomen.
import * as THREE from "./vendor/three.module.min.js";
import { C, byId } from "./data.js";

const D2R = Math.PI / 180, PI = Math.PI;
export const xyz = (lon, lat, r = 1) => { const a = lon * D2R, b = lat * D2R, c = Math.cos(b); return new THREE.Vector3(r * c * Math.sin(a), r * Math.sin(b), r * c * Math.cos(a)); };
const mx = lon => (lon + 180) / 360;
const my = lat => { lat = Math.max(-85.05, Math.min(85.05, lat)); return .5 - Math.log(Math.tan(PI / 4 + lat * D2R / 2)) / (2 * PI); };
const invMy = y => (2 * Math.atan(Math.exp((.5 - y) * 2 * PI)) - PI / 2) / D2R;
const DEM = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const TILE = (z, x, y) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${z}/${y}/${x}.jpg`;

/* ---------- Geometrie aus den Natural-Earth-Daten ---------- */
export const ents = [], entByKey = {};
export function buildWorld(t) {
  const tr = t.transform;
  const arcs = t.arcs.map(a => { let x = 0, y = 0; const o = new Float32Array(a.length * 2);
    for (let i = 0; i < a.length; i++) { const p = a[i]; if (tr) { x += p[0]; y += p[1]; o[2 * i] = x * tr.scale[0] + tr.translate[0]; o[2 * i + 1] = y * tr.scale[1] + tr.translate[1]; } else { o[2 * i] = p[0]; o[2 * i + 1] = p[1]; } }
    return o; });
  const owners = new Map();
  const get = (key, c, tname) => entByKey[key] || (ents.push(entByKey[key] = { key, c: c || null, tname, pm: null, pe: null, rings: [], nbAll: new Set(), nb: [] }), entByKey[key]);
  for (const g of t.objects.countries.geometries) {
    const name = g.properties && g.properties.name, id = g.id;
    if (id === "010") continue;
    const key = name === "Kosovo" ? "XK" : name === "N. Cyprus" ? "196" : name === "Somaliland" ? "706" : (id && byId[id]) ? id : "t:" + name;
    const e = get(key, byId[key], name);
    if (!e.pm) { e.pm = new Path2D(); e.pe = new Path2D(); }
    const polys = g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : [];
    for (const poly of polys) { let outer = null; poly.forEach((ring, ri) => {
      const pts = [], ref = ri === 0 ? (outer = {}) : outer;
      for (const ai of ring) { const idx = ai < 0 ? ~ai : ai, a = arcs[idx], n = a.length / 2;
        let o = owners.get(idx); if (!o) owners.set(idx, o = []); o.push([key, ref]);
        for (let j = pts.length ? 1 : 0; j < n; j++) { const p = ai < 0 ? n - 1 - j : j; let lon = a[2 * p]; if (pts.length) { const prev = pts[pts.length - 2]; if (lon - prev > 180) lon -= 360; else if (lon - prev < -180) lon += 360; } pts.push(lon, a[2 * p + 1]); } }
      let w = 999, s = 999, ea = -999, no = -999, area = 0;
      for (let i = 0; i < pts.length; i += 2) { const lon = pts[i], lat = pts[i + 1], j = (i + 2) % pts.length;
        if (i === 0) { e.pm.moveTo(mx(lon), my(lat)); e.pe.moveTo((lon + 180) / 180, (90 - lat) / 180); } else { e.pm.lineTo(mx(lon), my(lat)); e.pe.lineTo((lon + 180) / 180, (90 - lat) / 180); }
        area += (((pts[j] - lon + 540) % 360) - 180) * D2R * (2 + Math.sin(lat * D2R) + Math.sin(pts[j + 1] * D2R));
        if (lon < -180 || lon > 180) e.wrap = true; if (lon < w) w = lon; if (lon > ea) ea = lon; if (lat < s) s = lat; if (lat > no) no = lat; }
      e.pm.closePath(); e.pe.closePath();
      if (ri === 0) e.rings.push(Object.assign(ref, { pts, b: [w, s, ea, no], a: Math.abs(area) / 2 }));
    }); }
  }
  for (const c of C) if (!entByKey[c.id]) get(c.id, c, c.name);
  const uni = bs => bs.reduce((m, b) => [Math.min(m[0], b[0]), Math.min(m[1], b[1]), Math.max(m[2], b[2]), Math.max(m[3], b[3])]);
  for (const e of ents) {
    if (e.rings.length) { const mxa = Math.max(...e.rings.map(r => r.a)); e.area = e.rings.reduce((s, r) => s + r.a, 0); e.bbox = uni(e.rings.map(r => r.b)); e.main = e.rings.filter(r => r.a >= mxa * .2); e.mb = uni(e.main.map(r => r.b)); }
    else { e.area = 0; e.main = []; e.bbox = e.mb = [e.c.lon - .1, e.c.lat - .1, e.c.lon + .1, e.c.lat + .1]; }
    const latc = (e.mb[1] + e.mb[3]) / 2;
    e.size = Math.min(Math.max((e.mb[2] - e.mb[0]) * Math.cos(latc * D2R), e.mb[3] - e.mb[1]), Math.sqrt(e.area) / D2R * 1.6);
    e.small = !e.pm || e.size < 1.7;
    e.lon = e.small && e.c ? e.c.lon : (e.mb[0] + e.mb[2]) / 2; e.lat = e.small && e.c ? e.c.lat : latc;
    if (e.c) e.c.e = e;
  }
  // Nachbarn: gemeinsame Grenzlinie, aber nicht über weit entfernte Überseegebiete (z. B. Französisch-Guayana)
  const near = (e, r) => { const b = e.mb, cx = (r.b[0] + r.b[2]) / 2, cy = (r.b[1] + r.b[3]) / 2, dx = Math.max(b[0] - cx, 0, cx - b[2]) * Math.cos(cy * D2R), dy = Math.max(b[1] - cy, 0, cy - b[3]); return Math.hypot(dx, dy) < 20; };
  for (const o of owners.values()) for (const [a, ra] of o) for (const [b, rb] of o) if (a !== b) { entByKey[a].nbAll.add(b); if (near(entByKey[a], ra) && near(entByKey[b], rb)) (entByKey[a].nbNear || (entByKey[a].nbNear = new Set())).add(b); }
  for (const e of ents) if (e.c) e.nb = [...(e.nbNear || [])].map(k => entByKey[k]).filter(n => n.c).map(n => n.c);
  ents.sort((a, b) => b.area - a.area);
  for (const e of ents) { const used = new Set([...e.nbAll].map(k => entByKey[k].ci)); let h = 0; for (const ch of e.key) h = (h * 31 + ch.charCodeAt(0)) % 997; let ci = h % 6, n = 0; while (used.has(ci + 1) && n++ < 6) ci = (ci + 1) % 6; e.ci = ci + 1; }
}

/* ---------- Szene ---------- */
let renderer, scene, camera, earth, atmo, uni, overlayCv, overlayCtx, overlayTex, hitCtx, cvEl, marksEl;
let vw = 300, vh = 300, need = true, styleFn = () => null, onTap = null, onMove = null;
const cam = { tilt: 0, lon: 12, lat: 30, dist: 3.2, shiftY: 0, freeH: 300, freeW: 300 };
const FOV = 34;
const focal = () => (vh / 2) / Math.tan(FOV * D2R / 2);
export const distFit = () => { const R = .46 * Math.min(cam.freeW, cam.freeH); const a = Math.atan(R / focal()); return Math.max(1.6, 1 / Math.sin(a)); };
const DMIN = 1.012;
const pxPerDeg = () => focal() / (cam.dist - 1) * D2R;
const log = s => { if (window.__log) window.__log(s); };
export const state = { hold: true, cam, get auto() { return auto; }, set auto(v) { auto = v; need = true; }, tiles: true };
let auto = false, marks = [], dots = [], patch = null, patchGen = 0, patchTimer = 0, lastMove = 0;
const tileCache = new Map();

const HILL = `uniform sampler2D heightMap; uniform float relief; uniform vec3 hillDir;
float hill(vec2 uv, vec3 n){ if(relief<0.01) return 1.0; vec2 d=vec2(1.0/2048.0,1.0/1024.0);
  float hl=texture2D(heightMap,uv-vec2(d.x,0.0)).r, hr=texture2D(heightMap,uv+vec2(d.x,0.0)).r, hd=texture2D(heightMap,uv-vec2(0.0,d.y)).r, hu=texture2D(heightMap,uv+vec2(0.0,d.y)).r;
  vec3 e=normalize(cross(vec3(0.0,1.0,0.0),n)); vec3 no=cross(n,e);
  vec3 pn=normalize(n-(e*(hr-hl)+no*(hu-hd))*7.0*relief);
  return clamp(1.0+(dot(pn,hillDir)-dot(n,hillDir))*1.7,0.45,1.55); }
`;
const PATCH_VS = `attribute vec2 guv; varying vec2 vUv; varying vec2 vG; varying vec3 vN; void main(){ vUv=uv; vG=guv; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const PATCH_FS = HILL + `uniform sampler2D map; varying vec2 vUv; varying vec2 vG; varying vec3 vN; void main(){ vec4 c=texture2D(map,vUv); gl_FragColor=vec4(c.rgb*hill(vG,normalize(vN)),c.a); }`;
const EARTH_VS = `varying vec2 vUv; varying vec3 vN; varying vec3 vNv;
void main(){ vUv=uv; vN=normalize(position); vNv=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const EARTH_FS = HILL + `uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D waterMap; uniform sampler2D overlayMap; uniform vec3 sunDir; uniform vec3 camDir; uniform float tint;
varying vec2 vUv; varying vec3 vN; varying vec3 vNv;
void main(){
  vec3 day=texture2D(dayMap,vUv).rgb; vec3 night=texture2D(nightMap,vUv).rgb; float water=texture2D(waterMap,vUv).r; vec4 ov=texture2D(overlayMap,vUv);
  float nd=dot(vN,sunDir); float lit=smoothstep(-0.18,0.22,nd);
  day=pow(day,vec3(0.92))*1.08*hill(vUv,vN);
  vec3 h=normalize(sunDir+camDir); float spec=pow(max(dot(vN,h),0.0),70.0)*water*0.55;
  vec3 col=mix(night*vec3(1.25,1.05,0.75)+day*0.05, day*(0.72+0.36*max(nd,0.0))+spec, lit);
  col=mix(col, ov.rgb*(0.45+0.6*lit), ov.a*tint);
  float fres=pow(1.0-max(vNv.z,0.0),3.2);
  col+=vec3(0.30,0.55,1.0)*fres*(0.25+0.75*lit);
  gl_FragColor=vec4(col,1.0);
}`;
const ATMO_VS = `varying vec3 vNv; void main(){ vNv=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const ATMO_FS = `varying vec3 vNv; void main(){ float i=pow(clamp(0.72-dot(vNv,vec3(0.0,0.0,1.0)),0.0,1.0),2.6); gl_FragColor=vec4(0.32,0.60,1.0,1.0)*i*1.5; }`;

let heights = null;
function loadHeights() { const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, 1024, 512); const d = x.getImageData(0, 0, 1024, 512).data, h = new Uint8Array(1024 * 512); for (let i = 0; i < h.length; i++) h[i] = d[i * 4]; heights = h;
    const t = new THREE.Texture(im); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; uni.heightMap.value = t; setRelief(state.reliefOn); if (patch) { patch.stale = true; schedulePatch(); } } catch (e) { } }; im.src = "vendor/earth-topology.png"; }
const heightAt = (lon, lat) => { if (!heights) return 0; const x = Math.min(1023, Math.max(0, Math.floor(((lon + 540) % 360) / 360 * 1024))), y = Math.min(511, Math.max(0, Math.floor((90 - lat) / 180 * 512))); return heights[y * 1024 + x] / 255; };
export function setRelief(on) { state.reliefOn = !!on; if (uni) uni.relief.value = on && heights ? 1 : 0; if (patch) { patch.stale = true; schedulePatch(); } need = true; }
export function setTilt(on) { state.tiltOn = !!on; need = true; }
function sphere(seg) {
  const pos = [], uv = [], idx = [], nx = seg * 2, ny = seg;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lon = -180 + 360 * i / nx, lat = 90 - 180 * j / ny, v = xyz(lon, lat); pos.push(v.x, v.y, v.z); uv.push(i / nx, 1 - j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
export async function initGlobe(canvas, marksLayer, onStage, tier = 1) {
  cvEl = canvas; marksEl = marksLayer;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: tier > 0, alpha: false, powerPreference: "high-performance" }); state.tier = tier;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x04070d, 1);
  log("gl"); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(FOV, 1, .002, 60);
  const sp = [], sc = []; for (let i = 0; i < 1400; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(30); sp.push(v.x, v.y, v.z); const b = .35 + Math.random() * .65; sc.push(b, b, Math.min(1, b + .12)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.Float32BufferAttribute(sc, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true })));
  const max = renderer.capabilities.maxTextureSize, TW = tier >= 2 && max >= 4096 ? 4096 : 2048;
  overlayCv = document.createElement("canvas"); overlayCv.width = TW; overlayCv.height = TW / 2; overlayCtx = overlayCv.getContext("2d", { willReadFrequently: true });
  overlayTex = new THREE.CanvasTexture(overlayCv); overlayTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (tier >= 2) { overlayTex.generateMipmaps = true; overlayTex.minFilter = THREE.LinearMipmapLinearFilter; } else { overlayTex.generateMipmaps = false; overlayTex.minFilter = THREE.LinearFilter; }
  hitCtx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const px1 = rgba => { const d = new THREE.DataTexture(new Uint8Array(rgba), 1, 1); d.needsUpdate = true; return d; };
  const load = (src, ms) => new Promise(res => { let done = false; const fin = t => { if (!done) { done = true; res(t); } };
    new THREE.TextureLoader().load(src, t => { if (tier < 2) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (done) { late(src, t); } else fin(t); }, undefined, () => fin(null)); if (ms) setTimeout(() => fin(null), ms); });
  const late = (src, t) => { if (src.includes("earth-")) uni.dayMap.value = t; need = true; };
  if (onStage) onStage("Satellitenbild …");
  const day = await load("vendor/" + ["earth-1k.jpg", "earth-2k.jpg", "earth-blue-marble.jpg"][tier], 12000);
  log("bild"); uni = { dayMap: { value: day || px1([20, 60, 110, 255]) }, nightMap: { value: px1([0, 0, 0, 255]) }, waterMap: { value: px1([0, 0, 0, 255]) }, overlayMap: { value: overlayTex }, sunDir: { value: new THREE.Vector3(1, 0, 0) }, camDir: { value: new THREE.Vector3(0, 0, 1) }, tint: { value: 1 }, heightMap: { value: px1([0, 0, 0, 255]) }, relief: { value: 0 }, hillDir: { value: new THREE.Vector3(0, 0, 1) } };
  if (tier >= 1) setTimeout(loadHeights, 900);
  if (tier >= 1) setTimeout(() => load(tier >= 2 ? "vendor/earth-night.jpg" : "vendor/night-2k.jpg").then(t => { if (t) { uni.nightMap.value = t; need = true; } }), 1500);
  if (tier >= 2) setTimeout(() => load("vendor/earth-water.png").then(t => { if (t) { uni.waterMap.value = t; need = true; } }), 2500);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (state.onLost) state.onLost(); });
  earth = new THREE.Mesh(sphere(72), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: EARTH_VS, fragmentShader: EARTH_FS }));
  scene.add(earth);
  atmo = new THREE.Mesh(sphere(32), new THREE.ShaderMaterial({ vertexShader: ATMO_VS, fragmentShader: ATMO_FS, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  atmo.scale.setScalar(1.13); scene.add(atmo);
  for (const c of C) if (c.e.small) { const d = document.createElement("i"); d.className = "dot"; marksEl.append(d); dots.push({ c, el: d, x: 0, y: 0, on: false }); }
  log("szene"); gestures(); resize(); requestAnimationFrame(frame);
}
export function resize() {
  const r = cvEl.getBoundingClientRect(); if (!r.width) return;
  vw = r.width; vh = r.height; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, state.tier >= 1 ? 2 : 1.25)); renderer.setSize(vw, vh, false); need = true;
}
/* freie Fläche zwischen Kopfzeile und Bedienfeld: dorthin wird der Globus geschoben */
export function setFree(top, bottom) { cam.freeH = Math.max(120, bottom - top); cam.freeW = vw; cam.shiftTarget = vh / 2 - (top + bottom) / 2; need = true; }
function applyCamera() {
  cam.lat = Math.max(-80, Math.min(80, cam.lat)); cam.dist = Math.max(DMIN, Math.min(distFit() * 1.25, cam.dist));
  const n = xyz(cam.lon, cam.lat), p = n.clone().multiplyScalar(cam.dist);
  if (cam.tilt > .002) { const nt = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize(), d = n.clone().multiplyScalar(Math.cos(cam.tilt)).addScaledVector(nt, -Math.sin(cam.tilt));
    camera.position.copy(n).addScaledVector(d, cam.dist - 1); camera.up.set(0, 1, 0); camera.lookAt(n); }
  else { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0); }
  camera.aspect = vw / vh; camera.near = Math.max(.0015, (cam.dist - 1) * .2); camera.far = cam.dist + 40;
  if (Math.abs(cam.shiftY) > .5) camera.setViewOffset(vw, vh, 0, cam.shiftY, vw, vh); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const cd = p.clone().normalize(), right = new THREE.Vector3(0, 1, 0).cross(cd).normalize(), up = cd.clone().cross(right);
  uni.camDir.value.copy(cd); uni.sunDir.value.copy(cd).addScaledVector(right, .75).addScaledVector(up, .3).normalize(); uni.hillDir.value.copy(cd).multiplyScalar(.55).addScaledVector(right, -.6).addScaledVector(up, .55).normalize();
}
export function project(lon, lat) {
  const v = xyz(lon, lat); if (v.dot(camera.position) < 1.0 + .02 * cam.dist) return null;
  v.project(camera); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh];
}
export function unproject(sx, sy) {
  const ndc = new THREE.Vector2(sx / vw * 2 - 1, -(sy / vh) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
  const o = rc.ray.origin, d = rc.ray.direction, b = o.dot(d), c = o.dot(o) - 1, disc = b * b - c; if (disc < 0) return null;
  const p = o.clone().addScaledVector(d, -b - Math.sqrt(disc)); return [Math.atan2(p.x, p.z) / D2R, Math.asin(Math.max(-1, Math.min(1, p.y))) / D2R];
}
/* ---------- Ozeane und Meere als Flächen ---------- */
export const waters = [];
export function addWater(key, polys, big) {
  const e = { key, water: true, big, pm: new Path2D(), pe: new Path2D(), bbox: [999, 999, -999, -999], pts: [] };
  for (const poly of polys) for (const ring of poly) { ring.forEach(([lon, lat], i) => { const f = i ? "lineTo" : "moveTo"; e.pm[f](mx(lon), my(lat)); e.pe[f]((lon + 180) / 180, (90 - lat) / 180); e.pts.push([lon, lat]);
      const b = e.bbox; if (lon < b[0]) b[0] = lon; if (lat < b[1]) b[1] = lat; if (lon > b[2]) b[2] = lon; if (lat > b[3]) b[3] = lat; }); e.pm.closePath(); e.pe.closePath(); }
  waters.push(e); return e;
}
export const inWater = (e, lon, lat) => lon >= e.bbox[0] && lon <= e.bbox[2] && lat >= e.bbox[1] && lat <= e.bbox[3] && hitCtx.isPointInPath(e.pe, (lon + 180) / 180, (90 - lat) / 180, "evenodd");
// Meere vor Ozeanen, damit z. B. die Nordsee als Nordsee erkannt wird
export function waterAt(sx, sy) { const ll = unproject(sx, sy); if (!ll) return null; return waters.find(e => !e.big && inWater(e, ll[0], ll[1])) || waters.find(e => e.big && inWater(e, ll[0], ll[1])) || null; }
export function pick(sx, sy) {
  let best = null, bd = 22 * 22;
  for (const m of dots) if (m.on) { const d = (m.x - sx) ** 2 + (m.y - sy) ** 2; if (d < bd) { bd = d; best = m.c.e; } }
  if (best) return best;
  const ll = unproject(sx, sy); if (!ll) return null;
  const x = mx(ll[0]), y = my(ll[1]);
  for (const e of ents) { if (!e.pm || ll[1] < e.bbox[1] || ll[1] > e.bbox[3]) continue;
    for (const d of e.wrap ? [0, 1, -1] : [0]) { const lo = ll[0] + d * 360; if (lo < e.bbox[0] || lo > e.bbox[2]) continue; if (hitCtx.isPointInPath(e.pm, x + d, y, "evenodd")) return e; } }
  return null;
}

/* ---------- Länder-Ebene ---------- */
function paintLayer(ctx, key, scale, lw, detail) {
  const hot = [], W = key === "pe" ? 2 : 0;
  const fill = e => { ctx.fill(e[key], "evenodd"); if (W && e.wrap) for (const d of [-W, W]) { ctx.translate(d, 0); ctx.fill(e[key], "evenodd"); ctx.translate(-d, 0); } };
  const stroke = e => { ctx.stroke(e[key]); if (W && e.wrap) for (const d of [-W, W]) { ctx.translate(d, 0); ctx.stroke(e[key]); ctx.translate(-d, 0); } };
  if (detail) ctx.globalCompositeOperation = "source-atop";
  for (const e of waters) { const st = styleFn(e); if (st) { ctx.fillStyle = st.fill; ctx.fill(e[key], "evenodd"); } }
  for (const e of ents) { if (!e[key]) continue; const st = styleFn(e); if (!st) continue; ctx.fillStyle = st.fill; fill(e); if (st.hot) hot.push(e); }
  ctx.globalCompositeOperation = "source-over";
  ctx.lineJoin = "round"; if (state.tier >= 2) { ctx.lineWidth = lw * 2.6 / scale; ctx.strokeStyle = "rgba(0,0,0,.38)"; for (const e of ents) if (e[key]) stroke(e); }
  ctx.lineWidth = lw * 1.1 / scale; ctx.strokeStyle = "rgba(255,255,255,.92)"; for (const e of ents) if (e[key]) stroke(e);
  ctx.lineWidth = lw * 3.2 / scale; ctx.strokeStyle = "#fff"; for (const e of hot) stroke(e);
}
let repaintQ = false;
export function repaint() { repaintQ = true; need = true; }
function doRepaint() {
  repaintQ = false; const H = overlayCv.height;
  overlayCtx.setTransform(1, 0, 0, 1, 0, 0); overlayCtx.clearRect(0, 0, overlayCv.width, H); overlayCtx.setTransform(H, 0, 0, H, 0, 0);
  paintLayer(overlayCtx, "pe", H, 1, false); overlayTex.needsUpdate = true;
  for (const d of dots) { const st = styleFn(d.c.e); d.el.style.background = st ? st.solid || st.fill : ""; d.el.classList.toggle("hot", !!(st && st.hot)); }
  if (patch) composePatch(patch);
}
export function setStyle(fn) { styleFn = fn; repaint(); }

/* ---------- Detail beim Hineinzoomen: scharfe Grenzen und Sentinel-2-Kacheln ---------- */
function schedulePatch() { if (state.noPatch) return; clearTimeout(patchTimer); patchTimer = setTimeout(updatePatch, 260); }
// Die Detailfläche wird im Hintergrund vollständig vorbereitet (Bild, Kacheln, Höhen) und erst dann gegen die alte getauscht.
let pending = null; const EXAG = 4, demCache = new Map();
const dropPatch = p => { if (!p) return; scene.remove(p.mesh); p.tex.dispose(); p.mesh.geometry.dispose(); p.dead = true; };
function updatePatch() {
  if (cam.dist > (patch ? 2.25 : 1.95)) { if (patch || pending) { dropPatch(patch); patch = null; if (pending) pending.dead = true; pending = null; need = true; } return; }
  const half = Math.min(60, ((cam.dist - 1) * Math.max(vw, vh) / 2 / focal() / D2R * 1.25 + .2) * (1 + 1.3 * cam.tilt));
  const lat0 = Math.max(-84, cam.lat - half), lat1 = Math.min(84, cam.lat + half), hl = Math.min(170, half / Math.max(.2, Math.cos(cam.lat * D2R)));
  const xa = mx(cam.lon - hl), xb = mx(cam.lon + hl), ya = my(lat1), yb = my(lat0);
  const zf = Math.log2((state.tier >= 2 ? 7 : 4.5) / Math.max(xb - xa, yb - ya)), cur = pending || patch;
  // Zoomstufe erst wechseln, wenn sie deutlich nicht mehr passt, sonst springt die Ansicht an der Grenze hin und her
  let z = cur && zf > cur.z - .45 && zf < cur.z + 1.2 ? cur.z : Math.floor(zf); z = Math.max(2, Math.min(13, z)); const n = 2 ** z;
  // die alte Fläche behalten, solange sie den sichtbaren Ausschnitt noch abdeckt
  if (cur && cur.z === z) { const m = .12 * (xb - xa), cx0 = cur.tx0 / n, cx1 = (cur.tx0 + cur.nx) / n, cy0 = cur.ty0 / n, cy1 = (cur.ty0 + cur.ny) / n; if (xa + m >= cx0 && xb - m <= cx1 && ya + m >= cy0 && yb - m <= cy1 && !cur.stale) return; }
  const tx0 = Math.floor(xa * n), tx1 = Math.floor(xb * n), ty0 = Math.max(0, Math.floor(ya * n)), ty1 = Math.min(n - 1, Math.floor(yb * n));
  const nx = tx1 - tx0 + 1, ny = ty1 - ty0 + 1; if (nx < 1 || ny < 1 || nx > 9 || ny > 9) return;
  const id = z + "/" + tx0 + "/" + ty0 + "/" + nx + "/" + ny; if (cur && cur.id === id && !cur.stale) return;
  const gen = ++patchGen, cv = document.createElement("canvas"), tl = document.createElement("canvas"); cv.width = tl.width = nx * 256; cv.height = tl.height = ny * 256;
  const rel = state.reliefOn && heights, N = rel ? 128 : 40, pos = [], uv = [], idx = [], nor = [], guv = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const lon = ((tx0 + nx * i / N) / n) * 360 - 180, lat = invMy((ty0 + ny * j / N) / n), edge = Math.min(1, Math.min(i, N - i, j, N - j) / 6);
    const v = xyz(lon, lat, 1.0006 + (rel ? heightAt(lon, lat) * 8000 / 6371000 * EXAG * edge : 0)), u = xyz(lon, lat); pos.push(v.x, v.y, v.z); nor.push(u.x, u.y, u.z); uv.push(i / N, 1 - j / N); guv.push((lon + 180) / 360, (lat + 90) / 180); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("guv", new THREE.Float32BufferAttribute(guv, 2)); g.setIndex(idx);
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, heightMap: uni.heightMap, relief: { value: uni.relief.value }, hillDir: uni.hillDir }, vertexShader: PATCH_VS, fragmentShader: PATCH_FS, transparent: true }));
  const np = { id, gen, cv, tl, tex, mesh, z, n, tx0, ty0, nx, ny, N, loaded: 0, left: 0, demDone: !(rel && state.tiles), live: false };
  if (pending) pending.dead = true; pending = np; baseInto(np);
  const swap = () => { if (np.dead || np.live || pending !== np) return; if (np.left > 0 && !np.timeUp) return; if (!np.demDone && !np.demTimeUp) return;
    np.live = true; pending = null; dropPatch(patch); patch = np; scene.add(np.mesh); composePatch(np); };
  np.swap = swap;
  if (state.tiles) for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    np.left++; const k = z + "/" + (((x % n) + n) % n) + "/" + y; let settled = false;
    const fin = im => { if (settled) return; settled = true; np.left--; if (np.dead) return; if (im) { np.tl.getContext("2d", { willReadFrequently: true }).drawImage(im, (x - tx0) * 256, (y - ty0) * 256, 256, 256); np.loaded++; } if (np.live) { if (im) composePatch(np); } else swap(); };
    const c = tileCache.get(k); if (c) { if (c.complete) fin(c.naturalWidth ? c : null); else { c.addEventListener("load", () => fin(c)); c.addEventListener("error", () => fin(null)); } continue; }
    const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async"; im.onload = () => fin(im); im.onerror = () => { tileCache.delete(k); fin(null); }; im.src = TILE(z, ((x % n) + n) % n, y);
    tileCache.set(k, im); if (tileCache.size > 220) tileCache.delete(tileCache.keys().next().value);
  }
  setTimeout(() => { np.timeUp = true; swap(); }, state.tiles ? 1400 : 0); setTimeout(() => { np.demTimeUp = true; swap(); }, 2600);
  if (!np.demDone) loadDem(np);
  swap();
}
// Echtes Gelände: Höhenkacheln (Terrarium-Format) verformen die Detailfläche und liefern die Schattierung
function loadDem(p) {
  const zt = Math.max(0, p.z - 2), f = 2 ** (p.z - zt), nt = 2 ** zt, X0 = Math.floor(p.tx0 / f), X1 = Math.floor((p.tx0 + p.nx - 1) / f), Y0 = Math.floor(p.ty0 / f), Y1 = Math.floor((p.ty0 + p.ny - 1) / f), w = (X1 - X0 + 1), h = (Y1 - Y0 + 1);
  const end = () => { p.demDone = true; if (!p.live && p.swap) p.swap(); };
  if (w > 4 || h > 4) return end(); const cv = document.createElement("canvas"); cv.width = w * 256; cv.height = h * 256; const cx = cv.getContext("2d", { willReadFrequently: true }); let left = w * h, okN = 0;
  const done = () => { if (--left > 0) return; if (p.dead) return; if (okN) { try { applyDem(p, cx, cv.width, cv.height, zt, f, X0, Y0); } catch (e) { } } end(); };
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const k = zt + "/" + (((x % nt) + nt) % nt) + "/" + y; let settled = false;
    const fin = im => { if (settled) return; settled = true; if (im) { cx.drawImage(im, (x - X0) * 256, (y - Y0) * 256); okN++; } done(); };
    const c = demCache.get(k); if (c) { if (c.complete) fin(c.naturalWidth ? c : null); else { c.addEventListener("load", () => fin(c)); c.addEventListener("error", () => fin(null)); } continue; }
    const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => fin(im); im.onerror = () => { demCache.delete(k); fin(null); }; im.src = DEM(zt, ((x % nt) + nt) % nt, y); demCache.set(k, im); if (demCache.size > 60) demCache.delete(demCache.keys().next().value); }
}
function applyDem(p, cx, W, H, zt, f, X0, Y0) {
  const d = cx.getImageData(0, 0, W, H).data, hm = new Float32Array(W * H); let any = false;
  for (let i = 0; i < W * H; i++) { const a = d[i * 4 + 3]; const v = a ? d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768 : 0; hm[i] = v > 0 ? v : 0; if (v > 1) any = true; }
  if (!any) return;
  const at = (px, py) => { const x = Math.min(W - 1.001, Math.max(0, px)), y = Math.min(H - 1.001, Math.max(0, py)), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * W + x0; return (hm[i] * (1 - fx) + hm[i + 1] * fx) * (1 - fy) + (hm[i + W] * (1 - fx) + hm[i + W + 1] * fx) * fy; };
  const N = p.N, pos = p.mesh.geometry.attributes.position, nrm = p.mesh.geometry.attributes.normal;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, px = ((p.tx0 + p.nx * i / N) / f - X0) * 256, py = ((p.ty0 + p.ny * j / N) / f - Y0) * 256, edge = Math.min(1, Math.min(i, N - i, j, N - j) / 6), r = 1.0006 + at(px, py) / 6371000 * EXAG * edge;
    pos.setXYZ(k, nrm.getX(k) * r, nrm.getY(k) * r, nrm.getZ(k) * r); }
  pos.needsUpdate = true; p.mesh.geometry.computeBoundingSphere();
  // Schummerung: Licht aus Nordwest, als Graubild für die Überlagerung
  const sh = document.createElement("canvas"); sh.width = W; sh.height = H; const sx = sh.getContext("2d", { willReadFrequently: true }), im = sx.createImageData(W, H), o = im.data, nt = 2 ** zt;
  for (let y = 0; y < H; y++) { const lat = invMy((Y0 + y / 256) / nt), cell = 40075016 * Math.cos(lat * D2R) / (nt * 256), kz = EXAG * 1.2 / (2 * cell);
    for (let x = 0; x < W; x++) { const i = y * W + x, l = hm[i - (x > 0 ? 1 : 0)], r = hm[i + (x < W - 1 ? 1 : 0)], u = hm[i - (y > 0 ? W : 0)], dn = hm[i + (y < H - 1 ? W : 0)], gx = (r - l) * kz, gy = (dn - u) * kz;
      const inv = 1 / Math.sqrt(gx * gx + gy * gy + 1), lum = (.5 * gx + .5 * gy + .707) * inv, v = Math.max(40, Math.min(235, 128 + (lum - .707) * 300)); o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v; o[i * 4 + 3] = 255; } }
  sx.putImageData(im, 0, 0);
  p.dem = { shade: sh, sx: (p.tx0 / f - X0) * 256, sy: (p.ty0 / f - Y0) * 256, sw: p.nx / f * 256, sh: p.ny / f * 256 }; p.mesh.material.uniforms.relief.value = 0; if (p.live) composePatch(p);
}
// Grundbild in die Detailfläche übertragen, damit sie auch ohne Internet vollständig ist
function baseInto(p) { const im = uni.dayMap.value.image; if (!im || !im.naturalWidth) return; const x = p.tl.getContext("2d", { willReadFrequently: true }), W = p.tl.width, H = p.tl.height, n = p.n, iw = im.naturalWidth, ih = im.naturalHeight, u0 = p.tx0 / n, u1 = (p.tx0 + p.nx) / n;
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  for (let y = 0; y < H; y += 8) { const s0 = (90 - invMy((p.ty0 + y / 256) / n)) / 180 * ih, s1 = (90 - invMy((p.ty0 + (y + 8) / 256) / n)) / 180 * ih; let a = u0;
    while (a < u1 - 1e-9) { const k = Math.floor(a + 1e-9), b = Math.min(u1, k + 1); x.drawImage(im, (a - k) * iw, s0, Math.max(.01, (b - a) * iw), Math.max(.01, s1 - s0), (a - u0) / (u1 - u0) * W, y, (b - a) / (u1 - u0) * W + .5, 8.500); a = b; } } }
function composePatch(p) {
  if (!p || p.dead) return; const ctx = p.cv.getContext("2d", { willReadFrequently: true }), s = 256 * p.n;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, p.cv.width, p.cv.height); ctx.drawImage(p.tl, 0, 0);
  if (p.dem) { ctx.globalCompositeOperation = "overlay"; ctx.drawImage(p.dem.shade, p.dem.sx, p.dem.sy, p.dem.sw, p.dem.sh, 0, 0, p.cv.width, p.cv.height); ctx.globalCompositeOperation = "source-over"; }
  for (const off of [0, -1, 1]) { const ox = (off * p.n - p.tx0) * 256; if (ox > p.cv.width || ox + s < 0) continue; ctx.setTransform(s, 0, 0, s, ox, -p.ty0 * 256); paintLayer(ctx, "pm", s, 1.25, false); }
  p.tex.needsUpdate = true; need = true;
}
export const patchInfo = () => patch ? { pending: !!pending, id: patch.id, loaded: patch.loaded, tiles: patch.nx * patch.ny, dem: !!patch.dem, z: patch.z } : null;

/* ---------- Marken (Hauptstadt-Sterne, Namen) ---------- */
let waterMarks = [];
export function setWaterMarks(list) { for (const m of waterMarks) m.el.remove(); waterMarks = list; for (const m of list) marksEl.append(m.el); need = true; }
let cityMarks = [];
export function setCities(list) { for (const m of cityMarks) m.el.remove(); cityMarks = list; for (const m of cityMarks) marksEl.append(m.el); need = true; }
export function setMarks(list) { for (const m of marks) m.el.remove(); marks = list; for (const m of marks) marksEl.append(m.el); need = true; }
function placeMarks() {
  const ppd = pxPerDeg();
  for (const d of dots) { const e = d.c.e, show = !e.pm || e.size * ppd < 15, p = show ? project(d.c.lon, d.c.lat) : null; d.on = !!p; d.el.style.display = p ? "" : "none"; if (p) { d.x = p[0]; d.y = p[1]; d.el.style.transform = `translate(${p[0]}px,${p[1]}px)`; } }
  for (const m of marks) { const p = project(m.lon, m.lat); m.el.style.display = p ? "" : "none"; if (p) m.el.style.transform = `translate(${p[0]}px,${p[1]}px)`; }
  for (const m of waterMarks) { const p = project(m.lon, m.lat); m.el.style.display = p ? "" : "none"; if (p) m.el.style.transform = `translate(${p[0]}px,${p[1]}px)`; }
  for (const m of cityMarks) { const p = project(m.lon, m.lat); m.el.style.display = p ? "" : "none"; if (p) m.el.style.transform = `translate(${p[0]}px,${p[1]}px)`; }
}

/* ---------- Kamera ---------- */
let fly = null;
export function flyTo(lon, lat, dist, ms) {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const dl = ((lon - cam.lon + 540) % 360) - 180;
  fly = { t0: performance.now(), ms: still ? 1 : (ms || 900), a: { lon: cam.lon, lat: cam.lat, dist: cam.dist }, b: { lon: cam.lon + dl, lat, dist: dist || cam.dist } }; auto = false; need = true;
}
export function fitBox(b, pad) {
  const latc = (b[1] + b[3]) / 2, ang = Math.max((b[2] - b[0]) * Math.cos(latc * D2R), b[3] - b[1]) * D2R * (pad || 1.3) / 2;
  const th = Math.atan(Math.min(cam.freeW, cam.freeH) / 2 / focal());
  flyTo((b[0] + b[2]) / 2, latc, Math.min(distFit(), Math.max(DMIN + .012, 1 + ang / Math.tan(th))));
}
export function home() { flyTo(cam.lon, 22, distFit()); }
function frame(now) {
  requestAnimationFrame(frame);
  if (cam.shiftTarget != null && Math.abs(cam.shiftTarget - cam.shiftY) > .5) { cam.shiftY += (cam.shiftTarget - cam.shiftY) * .18; need = true; }
  if (state.alt) { state.alt(now, cam.shiftY); return; }
  { const k = Math.max(0, Math.min(1, (1.9 - cam.dist) / .75)), tt = state.tiltOn && state.reliefOn && heights ? .92 * k * k * (3 - 2 * k) : 0; if (Math.abs(tt - cam.tilt) > .003) { cam.tilt += (tt - cam.tilt) * .12; need = true; } }
  if (fly) { const u = Math.min(1, (now - fly.t0) / fly.ms), s = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, far = Math.max(fly.a.dist, fly.b.dist), hop = Math.min(.5, Math.abs(fly.b.lon - fly.a.lon) / 240) * Math.sin(PI * u);
    cam.lon = fly.a.lon + (fly.b.lon - fly.a.lon) * s; cam.lat = fly.a.lat + (fly.b.lat - fly.a.lat) * s; cam.dist = Math.exp(Math.log(fly.a.dist) + (Math.log(fly.b.dist) - Math.log(fly.a.dist)) * s) + hop * (far - 1) * .5;
    if (u >= 1) { cam.lon = ((fly.b.lon + 540) % 360) - 180; fly = null; schedulePatch(); } need = true; }
  else if (vel && !ptr.size) { cam.lon -= vel[0]; cam.lat += vel[1]; vel[0] *= .93; vel[1] *= .93; if (Math.abs(vel[0]) + Math.abs(vel[1]) < .01) { vel = null; schedulePatch(); } need = true; }
  else if (auto && !ptr.size) { cam.lon += .05; need = true; }
  if (repaintQ && !state.hold) doRepaint();
  if (!need) return; need = false;
  applyCamera(); placeMarks(); renderer.render(scene, camera); state.frames = (state.frames || 0) + 1; if (onMove) onMove();
}
export const kick = () => { need = true; };
export const hideDots = h => { for (const d of dots) d.el.style.visibility = h ? "hidden" : ""; };
export const view = () => ({ w: vw, h: vh });

/* ---------- Gesten ---------- */
const ptr = new Map(); let gest = null, vel = null;
function gestures() {
  const el = cvEl;
  el.addEventListener("pointerdown", e => { if (state.alt) return; el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); fly = null; vel = null; auto = false;
    if (ptr.size === 1) gest = { x: e.offsetX, y: e.offsetY, t: performance.now(), moved: 0, multi: false }; else if (gest) gest.multi = true; });
  el.addEventListener("pointermove", e => { if (state.alt) return; const p = ptr.get(e.pointerId); if (!p) return; const nx = e.offsetX, ny = e.offsetY, k = 1 / pxPerDeg();
    if (ptr.size === 1) { const dx = (nx - p.x) * k / Math.max(.25, Math.cos(cam.lat * D2R)), dy = (ny - p.y) * k; cam.lon -= dx; cam.lat += dy; vel = [dx, dy]; if (gest) gest.moved += Math.abs(nx - p.x) + Math.abs(ny - p.y); }
    else if (ptr.size === 2) { const o = [...ptr.entries()].find(([id]) => id !== e.pointerId)[1]; const d0 = Math.hypot(p.x - o.x, p.y - o.y) || 1, d1 = Math.hypot(nx - o.x, ny - o.y) || 1; const raw = 1 + (cam.dist - 1) * d0 / d1; if (raw > distFit() * 1.42) farOut(); cam.dist = raw; vel = null; }
    p.x = nx; p.y = ny; lastMove = performance.now(); need = true; });
  const up = e => { if (state.alt) { ptr.clear(); gest = null; return; } if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId);
    if (ptr.size === 0 && gest) { const g = gest; gest = null; if (performance.now() - lastMove > 90) vel = null; schedulePatch();
      if (e.type === "pointerup" && !g.multi && g.moved < 10 && performance.now() - g.t < 700) { vel = null; const hit = state.water ? null : pick(g.x, g.y); if (window.__tapLog) window.__tapLog(g.x, g.y, hit); if (onTap) onTap(hit, hit ? null : waterAt(g.x, g.y)); } } };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", e => { if (state.alt) return; e.preventDefault(); fly = null; auto = false; const raw = 1 + (cam.dist - 1) * Math.exp(e.deltaY * .0016); if (raw > distFit() * 1.42 && e.deltaY > 0) farOut(); cam.dist = raw; need = true; schedulePatch(); }, { passive: false });
}
let farT = 0;
function farOut() { const n = performance.now(); if (n - farT < 1500) return; farT = n; if (state.onSpace) { ptr.clear(); gest = null; state.onSpace(); } }
export const getRenderer = () => renderer, getDayTex = () => uni.dayMap.value;
export function zoomBy(f) { flyTo(cam.lon, cam.lat, Math.max(DMIN, Math.min(distFit(), 1 + (cam.dist - 1) * f)), 350); }
export function setTap(fn) { onTap = fn; }
export function setOnMove(fn) { onMove = fn; }
