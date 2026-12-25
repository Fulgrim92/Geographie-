import { C, byId, CONT, REGBOX, TERR } from "./data.js";
import * as G from "./globe.js";
import * as SP from "./space.js";
import * as WA from "./waters.js";

const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const img = (c, cls) => { const i = el("img", cls); i.src = c.flag; i.alt = "Flagge " + c.name; i.draggable = false; return i; };
const IC = {
  pin: '<path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.800-7 12-7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  name: '<path d="M9.500 9a2.600 2.600 0 1 1 3.600 2.400c-.8.4-1.100 1-1.100 1.800"/><circle cx="12" cy="17" r=".6"/><circle cx="12" cy="12" r="9.500"/>',
  cap: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100 6.400 20.200l1.200-6.300L3 9.600l6.300-.8z"/>',
  flag: '<path d="M5 22V3"/><path d="M5 4h13l-3 4 3 4H5"/>',
  shape: '<path d="M7 4l7-1 5 4-2 5 3 5-6 4-6-2-4-6 3-3z"/>',
  nb: '<path d="M3 6l6-2 6 3 6-2v13l-6 2-6-3-6 2z"/><path d="M9 4v13M15 7v13"/>',
  match: '<path d="M9 7H6a5 5 0 0 0 0 10h3M15 7h3a5 5 0 0 1 0 10h-3M8 12h8"/>',
  play: '<path d="M8 5l12 7-12 7z"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', no: '<path d="M6 6l12 12M18 6L6 18"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', again: '<path d="M4 12a8 8 0 1 0 2.300-5.700M4 4v5h5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  isl: '<path d="M3 18c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0"/><path d="M7 15c1-3 3-4 5-4s4 1 5 4"/><path d="M12 11V5M12 5c-2-1-4 0-4 1M12 5c2-1 4 0 4 1"/>',
  grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  wave: '<path d="M2 8c3-3 5-3 7.500 0s4.500 3 7 0 3.500-2.500 5.500-1M2 14c3-3 5-3 7.500 0s4.500 3 7 0 3.500-2.500 5.500-1M2 20c3-3 5-3 7.500 0s4.500 3 7 0 3.500-2.500 5.500-1"/>',
  sea: '<path d="M12 3v18M12 7h4M12 7H8M5 13c0 5 3 8 7 8s7-3 7-8M3 15l2-2 2 2M17 15l2-2 2 2"/><circle cx="12" cy="4" r="1.500"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  city: '<path d="M3 21V10l5-3v14M8 21V4l7 3v14M15 21v-9l6 2v7M2 21h20"/>',
  planet: '<circle cx="12" cy="12" r="5"/><path d="M4.500 15.500c-2 1.800-2.900 3.300-2.200 4 1.200 1.200 6.600-1.700 11.900-6.400 5.400-4.800 8.700-9.600 7.500-10.800-.7-.7-2.300-.2-4.400 1"/>',
  tour: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M10 8l4.500 2-4.500 2zM8 20h8M12 16v4"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4 1-7 2-11z"/>'
};
const svg = (k, cls) => { const s = el("span"); s.innerHTML = '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24">' + IC[k] + "</svg>"; return s.firstChild; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Spielstand ---------- */
const KEY = "weltenbummler-v1", IV = [0, 1, 3, 7, 16, 35];
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const fresh = () => ({ last: {}, round: 0, relief: true, cities: false, tour: 0, hd: false, v: 1, xp: 0, streak: 0, day: 0, dayXp: 0, cards: {}, seen: {}, region: "EU", rev: 0, political: false });
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) S = Object.assign(fresh(), s); } catch (e) { }
const save = () => { S.rev++; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const box = (c, t) => { const s = S.cards[c.id + ":" + t]; return s ? s[0] : -1; };
const CORE = ["name", "loc", "cap"];
function mastery(c) { let sum = 0, seen = false; for (const t of CORE) { const b = box(c, t); if (b >= 0) { seen = true; sum += b; } } if (!seen) return S.seen[c.id] ? 1 : 0; return Math.max(1, Math.min(5, Math.ceil(sum / 3))); }
const mastered = c => CORE.every(t => box(c, t) >= 3);
function level(xp) { const l = Math.floor((Math.sqrt(1 + 8 * xp / 100) - 1) / 2) + 1; return { l, base: 100 * (l - 1) * l / 2, next: 100 * l * (l + 1) / 2 }; }
const TITLES = ["Neuling", "Ausflügler", "Entdecker", "Navigator", "Kartograf", "Weltenbummler", "Atlas-Legende"];

/* ---------- Farben auf dem Globus ---------- */
let view = "home", paint = new Map(), blink = false, menuOpen = false;
const PAL = ["255,214,120", "150,226,150", "255,160,140", "190,170,255", "120,225,215", "255,170,215"];
const MAST = ["", "255,196,92", "245,214,80", "200,220,90", "130,215,120", "57,217,138"];
const SOLID = { target: "#ff7a45", good: "#39d98a", bad: "#ff5d6c", gold: "#ffc94d" };
function style(e) {
  let p = e.water ? wpaint.get(e) : paint.get(e.key); if (p === "reveal") p = blink ? "gold" : "target";
  if (e.water && p) { const o = p === "pal" && e.own ? e.own.rgb : null; const c = typeof p === "object" ? p.rgb : o; return c ? { fill: "rgba(" + c + ",.5)" } : SOLID[p] ? { fill: SOLID[p] + "8c" } : null; }
  if (p === "pal") return e.c ? { fill: "rgba(" + PAL[e.ci - 1] + ",.62)", solid: "rgb(" + PAL[e.ci - 1] + ")" } : null;
  if (p) return { fill: SOLID[p] + "d0", solid: SOLID[p], hot: true };
  if (e.water) return null;
  if (!e.c) return null;
  if (S.political) return { fill: "rgba(" + PAL[e.ci - 1] + ",.5)", solid: "rgb(" + PAL[e.ci - 1] + ")" };
  if (view === "home") { const m = mastery(e.c); return m ? { fill: "rgba(" + MAST[m] + ",.5)", solid: "rgb(" + MAST[m] + ")" } : null; }
  return null;
}
const wpaint = new Map(), clearPaint = () => { paint.clear(); wpaint.clear(); };
const paintW = (o, st) => { for (const e of o.ents) wpaint.set(e, st); };
let blinkT = 0;
function reveal() { clearInterval(blinkT); let n = 0; blinkT = setInterval(() => { blink = !blink; G.repaint(); if (++n >= 6) { clearInterval(blinkT); blink = false; G.repaint(); } }, 280); }
function marksFor(list) {
  G.setMarks(list.map(([c, cap, sub]) => { const m = el("div", "mark" + (cap ? " cap" : sub ? " sub" : "")), b = el("b"); if (!cap && !sub) b.append(img(c)); b.append(cap ? c.cap : c.name); m.append(b);
    return cap ? { lon: c.lon, lat: c.lat, el: m } : { lon: c.e.lon, lat: c.e.small ? c.lat - 0.0001 : c.e.lat, el: m }; }));
}
// dezente Namen der Nachbarn (bei Inseln: der nächstgelegenen Länder) als Orientierung
const around = (c, skip) => (c.e.nb.length ? c.e.nb : C.filter(o => o !== c).sort((a, b) => dist(c, a) - dist(c, b)).slice(0, 3)).filter(o => !(skip || []).includes(o)).map(o => [o, false, true]);
const regionView = r => { const b = REGBOX[r]; if (b) G.fitBox(b, 1.05); else G.flyTo(G.state.cam.lon, 20, G.distFit()); };
const focus = (c, pad) => c.e.small ? G.fitBox([c.lon - 3, c.lat - 3, c.lon + 3, c.lat + 3], 1) : G.fitBox(c.e.mb, pad || 2.2);
function fitAll(cs, pad) { const ref = cs[0].e.lon, bs = cs.map(c => { const b = c.e.small ? [c.lon - 1, c.lat - 1, c.lon + 1, c.lat + 1] : c.e.mb, d = Math.round((ref - (b[0] + b[2]) / 2) / 360) * 360; return [b[0] + d, b[1], b[2] + d, b[3]]; });
  G.fitBox(bs.reduce((m, b) => [Math.min(m[0], b[0]), Math.min(m[1], b[1]), Math.max(m[2], b[2]), Math.max(m[3], b[3])]), pad || 1.35); }

let toastT = 0;
function toast(text, c) { const n = $("toast"); n.textContent = ""; if (c) n.append(img(c)); n.append(text); n.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("on"), 1900); }
const terrName = e => TERR[e.tname] || e.tname;
const dist = (a, b) => { const d = Math.PI / 180, x = (a.lon - b.lon) * d * Math.cos((a.lat + b.lat) / 2 * d), y = (a.lat - b.lat) * d; return x * x + y * y; };
function rivals(c, ok) { const pool = C.filter(o => o !== c && o.cont === c.cont && (!ok || ok(o))).sort((a, b) => dist(c, a) - dist(c, b)).slice(0, 7); return shuffle([c, ...shuffle(pool).slice(0, 3)]); }

/* ---------- Städte ---------- */
let cities = [], cityT = 0;
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
fetch("vendor/cities.json").then(r => r.json()).then(d => { const byA2 = {}; for (const c of C) byA2[c.a2] = c;
  cities = d.map(a => { const co = byA2[a[4]]; return { name: a[0], lat: a[1], lon: a[2], pop: a[3], c: co, cap: !!(co && Math.abs(co.lat - a[1]) < .3 && Math.abs(co.lon - a[2]) < .3), n: norm(a[0]) }; }); updateCities(); }).catch(() => { });
function cityMark(ct) { const m = el("div", "mark city" + (ct.cap ? " capc" : "")), b = el("b", "", (ct.cap ? "★ " : "") + ct.name); m.append(b); return { lon: ct.lon, lat: ct.lat, el: m }; }
function updateCities() {
  if (!S.cities || view !== "home" || !cities.length) return G.setCities([]);
  const { w, h } = G.view(), far = G.state.cam.dist > 2.4, top = document.querySelector("header").getBoundingClientRect().bottom, bot = $("sheet").getBoundingClientRect().top, out = [], pts = [];
  for (const ct of cities) { if (out.length >= (far ? 9 : 16)) break; if (far && ct.pop < 4000) break; const p = G.project(ct.lon, ct.lat); if (!p || p[0] < 30 || p[0] > w - 70 || p[1] < top + 26 || p[1] > bot - 8) continue; if (pts.some(q => Math.abs(q[0] - p[0]) < 74 && Math.abs(q[1] - p[1]) < 26)) continue; pts.push(p); out.push(cityMark(ct)); }
  G.setCities(out);
}
G.setOnMove(() => { clearTimeout(cityT); cityT = setTimeout(() => { updateCities(); updateWaters(); }, 220); });

/* ---------- Ozeane und Meere ---------- */
const waterMark = (o, cls) => { const m = el("div", "mark sea " + (cls || "")); m.append(el("b", "", o.name)); return { lon: o.lon, lat: o.lat, el: m }; };
const viewWater = o => o.w === "ocean" ? G.flyTo(o.lon, o.view || o.lat, G.distFit() * .92) : G.fitBox([o.lon - o.size * .75 / Math.cos(o.lat * Math.PI / 180), o.lat - o.size * .75, o.lon + o.size * .75 / Math.cos(o.lat * Math.PI / 180), o.lat + o.size * .75], 1.15);
// dezente Ozeannamen auf dem Globus, beim Hineinzoomen die Meere
function updateWaters() {
  if (!WA.ready || !["home", "tour"].includes(view) || paint.size && view === "home" || wpaint.size) return G.setWaterMarks([]);
  const { w } = G.view(), top = document.querySelector("header").getBoundingClientRect().bottom, bot = $("sheet").getBoundingClientRect().top, far = G.state.cam.dist > 2, pts = [], out = [];
  for (const o of far ? WA.OCEANS : WA.seas.slice().sort((a, b) => b.size - a.size)) { const p = G.project(o.lon, o.lat); if (!p || p[0] < 50 || p[0] > w - 90 || p[1] < top + 14 || p[1] > bot - 14 || out.length > 6) continue;
    if (!far) { const q = G.project(o.lon, Math.min(84, o.lat + o.size / 2)); if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) < 34) continue; }
    if (pts.some(q => Math.abs(q[0] - p[0]) < 120 && Math.abs(q[1] - p[1]) < 24)) continue; pts.push(p); out.push(waterMark(o, "quiet")); }
  G.setWaterMarks(out);
}
function showWater(o, move) {
  G.setWaterMarks([]); clearPaint(); paintW(o, { rgb: o.rgb }); G.setMarks([waterMark(o)]); G.repaint(); if (!S.seen[o.id]) { S.seen[o.id] = 1; save(); }
  const sh = $("sheet"); sh.textContent = ""; const card = el("div", "card"), t = el("div", "grow"); t.append(el("h2", "", o.name), el("p", "", o.cap));
  const x = el("button", "rbtn ghost"); x.id = "back"; x.setAttribute("aria-label", "Zur Übersicht"); x.append(svg("home")); x.onclick = () => renderHome(true); card.append(img(o, "fl"), t, x); sh.append(card);
  if (o.w === "ocean") { const f = el("div", "wfacts");
    for (const [lab, val, share] of [["Fläche", "ca. " + o.area + " Mio. km²", o.area / 166], [o.spot, "ca. " + (Math.round(o.deep / 100) / 10).toLocaleString("de-DE") + " km tief", o.deep / 10925]]) { const r = el("div"), bar = el("i"), g = el("em"); g.style.width = share * 100 + "%"; g.style.background = "rgb(" + o.rgb + ")"; bar.append(g); r.append(el("span", "", lab), bar, el("b", "", val)); f.append(r); } sh.append(f); }
  const near = o.w === "ocean" ? WA.seas.filter(s => s.oc[0] === o.k).sort((a, b) => b.size - a.size).slice(0, 10) : o.oc.map(WA.oceanOf);
  if (near.length) { const row = el("div", "chips"); for (const n of near) { const b = el("button", "", n.name); b.onclick = () => showWater(n, true); row.append(b); } sh.append(row); }
  layout(); if (move) viewWater(o);
}
function waterEnd(q, ok, partial, wrong) { const o = q.c; G.setTap(null); clearPaint(); if (wrong) paintW(wrong, "bad"); paintW(o, ok || partial ? "good" : "target"); G.setMarks([waterMark(o), ...(wrong ? [waterMark(wrong, "quiet")] : [])]); G.repaint(); viewWater(o); feedback(q, ok, grade(q, ok, partial)); }
function waterTap(q) {
  const o = q.c, ocean = o.w === "ocean"; G.state.water = true; G.hideDots(true); let tries = 0; prompt("pin", nameEl(o));
  // Kamera absichtlich nicht auf das Ziel zentrieren
  const off = (Math.random() < .5 ? -1 : 1) * (ocean ? 40 + Math.random() * 35 : 12 + Math.random() * 10); G.flyTo(o.lon + off, Math.max(-65, Math.min(65, (ocean ? o.lat * .5 : o.lat + (Math.random() - .5) * 14))), ocean ? G.distFit() : Math.min(G.distFit(), 2.6));
  const row = el("div", "row"), tr = el("div", "tries grow"); for (let i = 0; i < 3; i++) tr.append(el("i"));
  const b = el("button", "rbtn ghost"); b.id = "reveal"; b.setAttribute("aria-label", "Zeig es mir"); b.append(svg("eye")); row.append(tr, b); $("sheet").append(row);
  b.onclick = () => { row.remove(); waterEnd(q, false, false); };
  G.setTap((_, w) => { if (!w) return; if (ocean ? w.oc.includes(o.k) : w.own === o) { row.remove(); return waterEnd(q, tries === 0, tries > 0); }
    const hit = ocean ? WA.oceanOf(w.oc[0]) : w.own; if (!hit) return toast("Knapp daneben, das ist ein anderes Gewässer"); if (hit.ents.some(e => wpaint.get(e) === "bad")) return;
    tries++; tr.children[3 - tries].className = "gone"; paintW(hit, "bad"); toast(hit.name, hit); G.repaint(); if (tries >= 3) { row.remove(); waterEnd(q, false, false); } });
}
function waterName(q) {
  const o = q.c, ocean = o.w === "ocean"; prompt("name"); paintW(o, "target"); viewWater(o);
  const pool = ocean ? WA.OCEANS.filter(x => x !== o) : WA.seas.filter(x => x !== o).sort((a, b) => dist(o, a) - dist(o, b)).slice(0, 7), opts = shuffle([o, ...shuffle(pool.slice()).slice(0, ocean ? 4 : 3)]), grid = el("div", "opts");
  for (const x of opts) { const b = el("button", "", x.name); b.dataset.id = x.id; b.onclick = () => { const ok = x === o; for (const y of grid.children) { y.disabled = true; if (y.dataset.id === o.id) y.classList.add("ok"); } if (!ok) b.classList.add("no"); waterEnd(q, ok, false, ok ? null : x); }; grid.append(b); }
  $("sheet").append(grid);
}
function waterIntro(q) { const o = q.c; $("prompt").hidden = true; paintW(o, { rgb: o.rgb }); viewWater(o); G.setMarks([waterMark(o)]);
  const card = el("div", "card"), t = el("div", "grow"); t.append(el("div", "new", "Neu"), el("h2", "", o.name), el("p", "", o.cap)); const b = el("button", "rbtn"); b.id = "next"; b.setAttribute("aria-label", "Gemerkt, weiter"); b.append(svg("ok")); b.onclick = () => { S.seen[o.id] = 1; next(); }; card.append(img(o, "fl"), t, b); $("sheet").append(card); }

/* ---------- Suche ---------- */
function openSearch() {
  if (view !== "home") return; const box = $("search"); box.hidden = !box.hidden; if (box.hidden) return; const inp = $("q"), res = $("qres"); inp.value = ""; res.textContent = ""; setTimeout(() => inp.focus(), 50);
  inp.oninput = () => { const q = norm(inp.value.trim()); res.textContent = ""; if (q.length < 2) return; const hits = [];
    for (const c of C) { const n = norm(c.name), k = norm(c.cap), sc = n.startsWith(q) ? 0 : k.startsWith(q) ? 1 : n.includes(q) || k.includes(q) ? 2 : -1; if (sc >= 0) hits.push([sc, c, null]); }
    for (const o of WA.allWaters()) { const n = norm(o.name), k = o.w === "ocean" ? norm(o.alt) : "", sc = n.startsWith(q) || k && k.startsWith(q) ? 0 : n.includes(q) ? 2 : -1; if (sc >= 0) hits.push([sc, o, null]); }
    for (const ct of cities) { if (ct.cap) continue; const sc = ct.n.startsWith(q) ? 3 : ct.n.includes(q) ? 4 : -1; if (sc >= 0) hits.push([sc, ct.c, ct]); if (hits.length > 60) break; }
    hits.sort((a, b) => a[0] - b[0]);
    for (const [, c, ct] of hits.slice(0, 7)) { const b = el("button"); if (c) b.append(img(c)); const t = el("span", "grow"); t.append(el("b", "", ct ? ct.name : c.name), el("small", "", ct ? (c ? c.name : "") : c.w ? c.cap : "★ " + c.cap)); b.append(t);
      b.onclick = () => { box.hidden = true; inp.blur(); if (ct) { if (c) { S.seen[c.id] = S.seen[c.id] || 1; showInfo(c, false); } G.fitBox([ct.lon - 2.500, ct.lat - 2.500, ct.lon + 2.500, ct.lat + 2.500], 1); G.setMarks([cityMark(ct), ...(c ? [] : [])]); } else showInfo(c, true); };
      res.append(b); }
    if (!hits.length) res.append(el("p", "credit", "Nichts gefunden")); };
}

/* ---------- Übersicht ---------- */
const MODES = {
  mix: { n: "Tagesrunde", types: ["name", "loc", "flag", "cap", "cont", "flagloc", "shape", "capr", "nb"], len: 10 },
  cont: { n: "Kontinente", icon: "globe", types: ["cont"], len: 10, pool: () => true },
  oz: { n: "Ozeane", icon: "wave", types: ["wloc", "wname"], len: 10, pool: () => false, items: () => WA.ready ? WA.OCEANS : [] },
  sea: { n: "Meere", icon: "sea", types: ["wloc", "wname"], len: 10, pool: () => false, items: () => WA.seas },
  isl: { n: "Inseln", icon: "isl", types: ["loc", "name"], len: 10, pool: c => c.e.nb.length === 0 },
  loc: { n: "Finden", icon: "pin", types: ["loc"], len: 10 },
  name: { n: "Benennen", icon: "name", types: ["name"], len: 10 },
  cap: { n: "Hauptstadt", icon: "cap", types: ["cap", "capr"], len: 10 },
  flag: { n: "Flaggen", icon: "flag", types: ["flag", "flagloc"], len: 10 },
  shape: { n: "Umriss", icon: "shape", types: ["shape"], len: 10 },
  nb: { n: "Nachbarn", icon: "nb", types: ["nb"], len: 6 },
  match: { n: "Paare", icon: "match", types: [], len: 5 }
};
const inRegion = c => S.region === "W" || c.cont === S.region;
const eligible = (c, t) => t === "shape" ? (c.e.pm && !c.e.small) : t === "nb" ? c.e.nb.length > 0 : true;
function dueCount() { const d = today(); let n = 0; for (const c of C) if (inRegion(c)) for (const t of MODES.mix.types) { const s = S.cards[c.id + ":" + t]; if (s && s[1] <= d) n++; } return n; }
function renderTop() {
  const { l, base, next } = level(S.xp);
  $("lvn").textContent = l; $("lv").style.setProperty("--p", Math.round((S.xp - base) / (next - base) * 100) + "%");
  $("lvname").textContent = TITLES[Math.min(l - 1, TITLES.length - 1)]; $("xptxt").textContent = S.xp + " / " + next + " XP";
  const alive = S.day >= today() - 1 && S.streak > 0;
  $("dayxp").textContent = S.day === today() ? S.dayXp : 0; $("streakn").textContent = alive ? S.streak : 0; $("streak").classList.toggle("off", !(alive && S.day === today()));
}
function layout() { G.setTilt(view === "home" || view === "tour"); const t = ($("prompt").hidden ? document.querySelector("header") : $("prompt")).getBoundingClientRect().bottom, b = $("sheet").getBoundingClientRect().top; G.setFree(t, b); }
function renderHome(keepCam) {
  if (!S.tour && !keepCam) return startTour();
  view = "home"; G.state.water = false; G.hideDots(false); document.body.classList.remove("inspace"); Q = null; G.setTap(homeTap); clearPaint(); G.setMarks([]);
  $("top").hidden = false; $("qtop").hidden = true; $("prompt").hidden = true;
  renderTop();
  const sh = $("sheet"); sh.textContent = "";
  const pool = C.filter(inRegion), due = dueCount();
  // Vollbild als Standard: unten nur eine schmale Leiste, das Menü klappt bei Bedarf auf.
  const dock = el("div", "dock"), menu = el("button", "rbtn ghost"); menu.id = "menu"; menu.setAttribute("aria-label", "Menü mit Regionen und Modi"); menu.setAttribute("aria-expanded", menuOpen); menu.append(svg("grid"));
  const cta = el("button", "cta"); cta.id = "go"; const pl = el("span", "pl"); pl.append(svg("play")); cta.append(pl, el("b", "", "Start")); cta.setAttribute("aria-label", "Tagesrunde starten");
  if (due) { const b = el("span", "badge"); b.append(svg("clock"), String(due)); b.title = "fällige Wiederholungen"; cta.append(b); }
  const nw = pool.filter(c => !S.seen[c.id]).length; if (nw) { const b = el("span", "badge"); b.append(svg("eye"), String(nw)); b.title = "noch nicht entdeckt"; cta.append(b); }
  cta.onclick = () => startSession("mix");
  const reg = el("button", "regbtn", CONT[S.region]); reg.id = "reg"; reg.setAttribute("aria-label", "Region wechseln"); reg.onclick = () => { const ks = Object.keys(CONT); S.region = ks[(ks.indexOf(S.region) + 1) % ks.length]; save(); renderHome(); };
  dock.append(menu, cta, reg); sh.append(dock);
  const more = el("div", "more"); more.id = "more"; more.hidden = !menuOpen;
  menu.onclick = () => { menuOpen = !menuOpen; more.hidden = !menuOpen; menu.setAttribute("aria-expanded", menuOpen); layout(); };
  const chips = el("div", "chips");
  for (const r in CONT) { const list = r === "W" ? C : C.filter(c => c.cont === r), b = el("button"); b.dataset.r = r; b.setAttribute("aria-pressed", S.region === r);
    const ring = el("i", "ring"); ring.style.setProperty("--p", Math.round(list.filter(mastered).length / list.length * 100) + "%"); b.append(ring, CONT[r]);
    b.onclick = () => { S.region = r; save(); renderHome(); }; chips.append(b); }
  const modes = el("div", "modes");
  for (const m of ["loc", "name", "cap", "flag", "cont", "oz", "sea", "isl", "shape", "nb", "match"]) { const b = el("button"); b.dataset.m = m; b.append(svg(MODES[m].icon), MODES[m].n); b.onclick = () => startSession(m); modes.append(b); }
  const upd = el("div", "row upd"), ub = el("button", "regbtn"); ub.id = "upd";
  if (update) { ub.textContent = "Update 0." + update.n + " installieren"; ub.classList.add("hot"); ub.onclick = applyUpdate; menu.classList.add("hot"); } else { ub.textContent = "Nach Update suchen"; ub.onclick = () => checkUpdate(true); }
  const hd = el("button", "regbtn"); hd.id = "hd"; hd.textContent = "Bild: " + ["LD", "SD", "HD"][gfx]; hd.setAttribute("aria-label", "Bildqualität umschalten"); hd.onclick = () => { S.hd = !(gfx >= 2); save(); localStorage.removeItem(BOOT); location.reload(); };
  upd.append(el("span", "grow credit", "Version 0." + version), hd, ub);
  let uerr = null, hintRow = null; try { uerr = localStorage.getItem("wb-upderr"); } catch (e) { }
  if (uerr && update) { const row = el("div", "row upd"), dl = el("button", "regbtn", "APK laden"); dl.id = "apkdl"; dl.onclick = () => { if (update.apk) window.open(update.apk, "_system"); }; row.append(el("span", "grow credit", "Update-Hinweis: " + uerr), dl); hintRow = row; }
  for (const [id, ic, name, fn] of [["tourbtn", "tour", "Tour", () => startTour()], ["spacebtn", "planet", "Weltall", () => enterSpace()]]) { const b = el("button"); b.id = id; b.append(svg(ic), name); b.onclick = fn; modes.append(b); }
  more.append(chips, modes, upd, ...(hintRow ? [hintRow] : []), el("p", "credit", "Bilder: NASA Blue Marble · Sentinel-2 cloudless von EOX · Höhen: Mapzen Terrain Tiles · Grenzen: Natural Earth" + (window.__prevLog ? " · Letzter Abbruch bei: " + window.__prevLog : ""))); sh.append(more);
  G.setStyle(style); layout(); if (!keepCam) regionView(S.region);
}
function showInfo(c, move) {
  if (c.w) return showWater(c, move); G.setWaterMarks([]);
  clearPaint(); paint.set(c.e.key, "target"); marksFor([[c, true], ...around(c)]); G.repaint();
  const sh = $("sheet"); sh.textContent = "";
  const card = el("div", "card"), t = el("div", "grow"), pr = el("div", "pipsrow"), m = mastery(c); for (let i = 1; i <= 5; i++) pr.append(el("i", i <= m ? "on" : ""));
  const p = el("p"); p.append("★ " + c.cap); t.append(el("h2", "", c.name), p, pr);
  const x = el("button", "rbtn ghost"); x.id = "back"; x.setAttribute("aria-label", "Zur Übersicht"); x.append(svg("home")); x.onclick = () => renderHome(true);
  card.append(img(c, "fl"), t, x); sh.append(card);
  const big = cities.filter(ct => ct.c === c && !ct.cap).slice(0, 4);
  if (big.length) { const row = el("div", "chips"); for (const ct of big) { const b = el("button"); b.append(svg("city"), ct.name); b.onclick = () => { G.fitBox([ct.lon - 2, ct.lat - 2, ct.lon + 2, ct.lat + 2], 1); G.setMarks([cityMark(ct)]); }; row.append(b); } sh.append(row); }
  if (c.e.nb.length) { const nb = el("div", "nbs"); for (const o of c.e.nb) { const b = el("button"); b.append(img(o), el("span", "", o.name)); b.onclick = () => showInfo(o, true); nb.append(b); } sh.append(nb); }
  layout(); if (move) focus(c, 2.6);
}
function homeTap(e, w) { const wasOpen = menuOpen; if (menuOpen) { menuOpen = false; const m = $("more"); if (m) { m.hidden = true; layout(); } } if (!e) { if (w && w.own && !wasOpen) showWater(w.own, false); return; } if (!e.c) return toast(terrName(e)); S.seen[e.c.id] || (S.seen[e.c.id] = 1, save()); showInfo(e.c, G.state.cam.dist > 2.2); }

const viewFor = c => regionView(S.region === "W" || (Q && Q.wide) ? c.cont : S.region);
/* ---------- Tour: Durchklick-Einführung ---------- */
const TOUR = ["W", "EU", "AS", "AF", "NA", "SA", "OC", "OZ", "end"];
function startTour(i) {
  i = i || 0; view = "tour"; Q = null; document.body.classList.remove("inspace"); G.setCities([]); $("search").hidden = true; $("prompt").hidden = true; $("top").hidden = false; $("qtop").hidden = true; renderTop();
  const k = TOUR[i], sh = $("sheet"), oz = k === "OZ", list = oz ? WA.allWaters().filter(o => o.w === "ocean") : k === "W" || k === "end" ? C : C.filter(c => c.cont === k); sh.textContent = ""; clearPaint(); G.setMarks([]);
  if (oz) { G.setWaterMarks([]); for (const o of list) paintW(o, { rgb: o.rgb }); G.setMarks(list.map(o => waterMark(o))); } else if (k !== "end") for (const c of list) paint.set(c.e.key, "pal");
  G.setTap((e, w) => { if (oz) { const o = w && WA.oceanOf(w.oc[0]); if (o) toast(o.name, o); return; } if (e && e.c) { marksFor([[e.c, false], [e.c, true]]); toast(e.c.name, e.c); } });
  const card = el("div", "tour"), head = el("div", "row"), t = el("div", "grow");
  if (k === "end") { t.append(el("h2", "", "Jetzt lernen")); head.append(t); }
  else { t.append(el("h2", "", k === "W" ? "Die Erde" : oz ? "Die Ozeane" : CONT[k])); const n = el("div", "big"); n.append(el("b", "", String(oz ? 5 : list.length)), el("span", "", oz ? "Ozeane" : "Länder")); head.append(t, n);
    if (k === "W") { const n2 = el("div", "big"); n2.append(el("b", "", "6"), el("span", "", "Kontinente")); head.append(n2); } }
  card.append(head);
  if (k !== "end") { const fl = el("div", "nbs"); for (const c of list.slice().sort((a, b) => b.e.area - a.e.area).slice(0, 7)) { const b = el("button"); b.append(img(c), el("span", "", oz ? c.alt : c.name)); b.onclick = () => { if (oz) return viewWater(c); marksFor([[c, false], [c, true], ...around(c)]); focus(c, 2.6); }; fl.append(b); } card.append(fl); }
  const nav = el("div", "row"), prev = el("button", "rbtn ghost"), nextB = el("button", "rbtn"), dots = el("div", "tdots grow"), skip = el("button", "rbtn ghost");
  prev.id = "tprev"; nextB.id = "tnext"; skip.id = "tourskip"; prev.setAttribute("aria-label", "Zurück"); nextB.setAttribute("aria-label", k === "end" ? "Tagesrunde starten" : "Weiter"); skip.setAttribute("aria-label", "Tour beenden");
  prev.append(svg("back")); nextB.append(svg(k === "end" ? "play" : "next")); skip.append(svg("no")); prev.disabled = i === 0;
  TOUR.forEach((_, j) => dots.append(el("i", j === i ? "on" : "")));
  const done = () => { if (!S.tour) { S.tour = 1; save(); } };
  prev.onclick = () => startTour(i - 1); skip.onclick = () => { done(); renderHome(); };
  nextB.onclick = () => { if (k === "end") { done(); renderHome(); startSession("mix"); } else startTour(i + 1); };
  nav.append(prev, dots, skip, nextB); card.append(nav); sh.append(card);
  G.setStyle(style); layout();
  if (oz) G.flyTo(-32, 5, G.distFit()); else if (k === "W" || k === "end") { G.flyTo(G.state.cam.lon, 18, G.distFit()); setTimeout(() => { if (view === "tour") G.state.auto = true; }, 1000); } else regionView(k);
}

/* ---------- Weltall ---------- */
let spaceReady = false;
function enterSpace() {
  G.setWaterMarks([]);
  if (!spaceReady) { SP.initSpace(G.getRenderer(), $("gl"), $("marks"), G.getDayTex(), { onPick: renderSpace, onExit: exitSpace }); spaceReady = true; }
  view = "space"; Q = null; document.body.classList.add("inspace"); G.setTap(null); G.setMarks([]); G.setCities([]); G.hideDots(true); $("search").hidden = true; $("prompt").hidden = true; clearPaint();
  G.state.alt = SP.frameSpace; SP.enter(); renderSpace(null);
}
function exitSpace() { SP.leave(); G.state.alt = null; G.hideDots(false); G.state.cam.dist = G.distFit() * 1.2; renderHome(); G.kick(); }
function renderSpace(b) {
  if (view !== "space") return; const sh = $("sheet"); sh.textContent = ""; const card = el("div", "tour");
  const disc = c => { const d = el("i", "disc"); d.style.background = "#" + c.toString(16).padStart(6, "0"); return d; };
  if (!b) { const head = el("div", "row"), t = el("div", "grow"); t.append(el("h2", "", "Sonnensystem")); head.append(t); card.append(head);
    const row = el("div", "nbs"); for (const o of SP.BODIES) { const x = el("button"); x.dataset.b = o.id; x.append(disc(o.col), el("span", "", o.name)); x.onclick = () => SP.select(o.id); row.append(x); } card.append(row); }
  else { const head = el("div", "row"), t = el("div", "grow"); t.append(el("h2", "", b.name), el("p", "kind", b.kind)); head.append(disc(b.col), t);
    const cv = el("canvas"), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = 120 * dpr; cv.height = 64 * dpr; cv.style.width = "120px"; cv.style.height = "64px"; const x = cv.getContext("2d"); x.scale(dpr, dpr);
    const earth = 12756, big = Math.max(b.d, earth), re = Math.max(1.5, 28 * earth / big), rb = Math.max(1.5, 28 * b.d / big);
    x.fillStyle = "#4f8fe6"; x.beginPath(); x.arc(24, 32, Math.min(re, 22), 0, 7); x.fill(); x.fillStyle = "#" + b.col.toString(16).padStart(6, "0"); x.beginPath(); x.arc(86, 32, rb, 0, 7); x.fill(); cv.title = "Größe im Vergleich zur Erde (links)"; head.append(cv); card.append(head);
    const facts = el("div", "facts"); const f = (lab, val) => { const d = el("div"); d.append(el("b", "", val), el("span", "", lab)); facts.append(d); };
    f("Durchmesser", b.d.toLocaleString("de-DE") + " km"); if (b.au) f("Sonnenabstand", String(b.au).replace(".", ",") + " AE"); if (b.per) f("Umlauf", b.per); card.append(facts); }
  const nav = el("div", "row"), zi = el("button", "rbtn ghost"), zo = el("button", "rbtn ghost"), ov = el("button", "rbtn ghost"), land = el("button", "cta grow");
  zi.append(svg("plus")); zo.append(svg("minus")); ov.append(svg("planet")); zi.setAttribute("aria-label", "Näher heran"); zo.setAttribute("aria-label", "Weiter weg"); ov.setAttribute("aria-label", "Ganzes Sonnensystem"); ov.id = "spov";
  zi.onclick = () => SP.zoom(.6); zo.onclick = () => SP.zoom(1.7); ov.onclick = () => SP.overview();
  land.id = "toearth"; const pl = el("span", "pl"); pl.append(svg("globe")); land.append(pl, el("b", "", "Erde")); land.setAttribute("aria-label", "Zurück zur Erde"); land.onclick = exitSpace;
  nav.append(zo, zi, ov, land); card.append(nav); sh.append(card); layout();
}

/* ---------- Runden ---------- */
let Q = null, autoT = 0;
function buildSession(mode) {
  const M = MODES[mode], d = today(), pool = (M.items ? M.items().slice() : C.filter(M.pool || inRegion)).sort((a, b) => b.e.area - a.e.area), out = [], used = new Set();
  if (mode === "match") { const seen = pool.filter(c => S.seen[c.id]), src = seen.length >= 8 ? seen : pool; for (let i = 0; i < M.len; i++) { const a = src[Math.floor(Math.random() * src.length)]; out.push({ type: "match", kind: i % 2 ? "cap" : "flag", c: a, cs: rivals(a, o => src.includes(o) && o.cap !== a.cap) }); } return out; }
  // Abwechslung: pro Runde möglichst jedes Land nur einmal, zuletzt geübte Länder kommen nach hinten.
  const perC = pool.length < M.len ? 2 : 1, cnt = new Map(), n = c => cnt.get(c) || 0, ago = c => S.last[c.id] == null ? 99 : S.round - S.last[c.id], tired = c => ago(c) <= 3 ? 4 - ago(c) : 0;
  const add = (c, t, extra) => { const k = c.id + ":" + t; if (out.length >= M.len || n(c) >= perC || used.has(k) || !eligible(c, t)) return false; used.add(k); cnt.set(c, n(c) + 1); out.push(Object.assign({ c, type: t }, extra)); return true; };
  const card = (c, t) => S.cards[c.id + ":" + t], by = f => (a, b) => f(a) - f(b), withKey = (l, f) => l.map(x => [f(x), x]).sort(by(x => x[0])).map(x => x[1]);
  const due = []; for (const c of pool) for (const t of M.types) { const k = card(c, t); if (k && k[1] <= d) due.push({ c, t, s: k[1] + k[0] / 10 + Math.random() / 2 + tired(c) * 50 }); } due.sort(by(x => x.s));
  // neue Länder: große zuerst, aber gemischt
  const fresh = withKey(pool.map((c, i) => ({ c, i })).filter(x => !S.seen[x.c.id]), x => x.i + Math.random() * 10).map(x => x.c);
  // bekannte Länder in einer Aufgabenart, die dort noch fehlt
  const gaps = withKey(pool.map((c, i) => ({ c, i })).filter(x => S.seen[x.c.id]), x => Math.random() * 20 + tired(x.c) * 100).map(x => x.c);
  const intros = [], first = c => shuffle(M.types.slice(0, 4).filter(t => eligible(c, t)));
  const addNew = max => { let k = 0; for (const c of fresh) { if (k >= max || out.length >= M.len) break; if (n(c)) continue; if (first(c).slice(0, perC).filter(t => add(c, t)).length) { k++; intros.push({ c, type: "intro" }); } } };
  const addDue = max => { let k = 0; for (const x of due) { if (k >= max) break; if (add(x.c, x.t)) k++; } };
  const addGap = max => { let k = 0; for (const c of gaps) { if (k >= max) break; const t = M.types.find(t => !card(c, t) && eligible(c, t)); if (t && add(c, t)) k++; } };
  if (mode === "mix") { addNew(4); addDue(4); addGap(2); addDue(M.len); addNew(2); addGap(M.len); } else { addDue(M.len - Math.min(4, fresh.length)); addNew(M.len); addGap(M.len); addDue(M.len); }
  if (out.length < M.len) { const later = []; for (const c of pool) for (const t of M.types) { const k = card(c, t); if (k && k[1] > d) later.push({ c, t, s: k[1] + Math.random() * 3 + tired(c) * 50 }); }
    later.sort(by(x => x.s)); for (const x of later) add(x.c, x.t, { early: true }); }
  shuffle(out);
  if (mode === "mix") { const seen = pool.filter(c => S.seen[c.id] || intros.some(i => i.c === c)), rest = seen.filter(c => !n(c)), src = rest.length >= 4 ? rest : seen; if (src.length >= 4) { const a = src[Math.floor(Math.random() * src.length)]; out.push({ type: "match", kind: "flag", c: a, cs: rivals(a, o => src.includes(o)) }); } }
  return intros.concat(out);
}
function startSession(mode) {
  G.setWaterMarks([]);
  G.setCities([]); $("search").hidden = true;
  const list = buildSession(mode);
  if (!list.some(q => q.type !== "intro")) { toast("Hier gibt es gerade nichts zu üben"); return; }
  Q = { wide: !!MODES[mode].pool, mode, list, i: -1, right: 0, asked: 0, xp: 0, combo: 0, missed: new Map(), total: list.filter(q => q.type !== "intro").length, done: 0, lvl: level(S.xp).l };
  S.round++; for (const q of list) S.last[q.c.id] = S.round; save();
  view = "play"; $("top").hidden = true; $("qtop").hidden = false; G.state.auto = false; next();
}
function next() {
  G.state.water = false; G.hideDots(false);
  clearTimeout(autoT); clearInterval(blinkT); blink = false; clearPaint(); G.setMarks([]); G.setTap(null);
  Q.i++; if (Q.i >= Q.list.length) return finish();
  const q = Q.cur = Q.list[Q.i]; bars(); $("sheet").textContent = "";
  ASK[q.type](q); G.setStyle(style); layout();
}
function bars() { $("qbar").style.width = Math.round(Q.done / Q.total * 100) + "%"; $("combo").textContent = Q.combo > 1 ? "×" + Q.combo : ""; }
function prompt(kind, ...parts) { const p = $("prompt"); p.textContent = ""; p.hidden = false; const k = el("span", "kind"); k.append(svg(kind)); p.append(k, ...parts); }
function addXp(xp) { const d = today(); if (S.day !== d) { S.streak = S.day === d - 1 ? S.streak + 1 : 1; S.day = d; S.dayXp = 0; } S.xp += xp; S.dayXp += xp; Q.xp += xp; save(); }
function grade(q, ok, partial) {
  const key = q.c.id + ":" + q.type, was = box(q.c, q.type);
  if (!q.retry && !q.early) { const b = ok ? (was < 0 ? 2 : Math.min(5, was + 1)) : (was <= 0 ? 0 : 1); S.cards[key] = [b, today() + (ok ? IV[b] : 0)]; }
  else if (q.early && !ok) S.cards[key] = [1, today()];
  S.seen[q.c.id] = 1;
  if (!q.retry) { Q.asked++; Q.done++; if (ok) Q.right++; }
  let xp = 0;
  if (ok) { Q.combo++; xp = q.retry ? 5 : 10 + 2 * Math.min(Q.combo - 1, 5); } else { Q.combo = 0; xp = partial ? 3 : 0; Q.missed.set(q.c.id, q.c); if (!q.retry) Q.list.splice(Math.min(Q.i + 4, Q.list.length), 0, { c: q.c, type: q.type, retry: true }); }
  addXp(xp); bars(); return xp;
}
function feedback(q, ok, xp) {
  G.setTap(null); const c = q.c, fb = el("div", "fb " + (ok ? "ok" : "no")), r = el("span", "res"), t = el("div", "grow");
  r.append(svg(ok ? "ok" : "no")); t.append(el("b", "", c.name), el("small", "", c.w ? c.cap : "★ " + c.cap));
  const b = el("button", "rbtn"); b.id = "next"; b.setAttribute("aria-label", "Weiter"); b.append(svg("next")); b.onclick = next;
  fb.append(r, img(c), t); if (xp) fb.append(el("span", "xp", "+" + xp)); fb.append(b); $("sheet").append(fb); layout();
  if (ok) autoT = setTimeout(next, 1700);
}
function showCountry(c, st, others) {
  paint.set(c.e.key, st); const ls = [[c, false], [c, true]], cs = [c];
  for (const o of others || []) { paint.set(o.e.key, "bad"); ls.push([o, false]); cs.push(o); }
  marksFor([...ls, ...around(c, cs)]); if (cs.length > 1) fitAll(cs, 1.5); else focus(c, 2.2);
  if (st === "reveal") reveal(); G.repaint();
}
function silhouette(c, size) {
  const cv = el("canvas"), dpr = Math.min(devicePixelRatio || 1, 2), b = c.e.mb, lc = (b[0] + b[2]) / 2, la = (b[1] + b[3]) / 2, k = Math.cos(la * Math.PI / 180);
  const w = (b[2] - b[0]) * k, h = b[3] - b[1], s = size * .9 / Math.max(w, h), x = cv.getContext("2d");
  cv.width = cv.height = size * dpr; cv.style.width = cv.style.height = size + "px"; x.scale(dpr, dpr); x.translate(size / 2, size / 2);
  x.beginPath(); for (const r of c.e.main) { for (let i = 0; i < r.pts.length; i += 2) { const px = (r.pts[i] - lc) * k * s, py = -(r.pts[i + 1] - la) * s; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); }
  x.fillStyle = "#ff7a45"; x.fill("evenodd"); x.lineWidth = 2; x.lineJoin = "round"; x.strokeStyle = "#fff"; x.stroke(); return cv;
}
const nameEl = c => el("span", "", c.name);
const ASK = {
  wloc: waterTap, wname: waterName,
  intro(q) { const c = q.c; if (c.w) return waterIntro(q); $("prompt").hidden = true; paint.set(c.e.key, "target"); focus(c, 2.6); marksFor([[c, true], ...around(c)]);
    const card = el("div", "card"), t = el("div", "grow"); t.append(el("div", "new", "Neu"), el("h2", "", c.name), el("p", "", "★ " + c.cap));
    const b = el("button", "rbtn"); b.id = "next"; b.setAttribute("aria-label", "Gemerkt, weiter"); b.append(svg("ok")); b.onclick = () => { S.seen[c.id] = 1; next(); };
    card.append(img(c, "fl"), t, b); $("sheet").append(card); },
  loc(q) { prompt("pin", img(q.c, "fl"), nameEl(q.c)); tapQ(q); },
  flagloc(q) { prompt("pin", img(q.c, "fl big")); tapQ(q); },
  capr(q) { const s = el("span", "capname", "★ " + q.c.cap); prompt("pin", s); tapQ(q); },
  name(q) { const c = q.c; prompt("name"); paint.set(c.e.key, "target"); focus(c, 3); marksFor(around(c)); choiceQ(q, rivals(c).map(o => ({ c: o, label: o.name, flag: true }))); },
  cap(q) { const c = q.c; prompt("cap", img(c, "fl"), nameEl(c)); paint.set(c.e.key, "target"); focus(c, 3); marksFor(around(c)); choiceQ(q, rivals(c, o => o.cap !== c.cap).map(o => ({ c: o, label: "★ " + o.cap }))); },
  flag(q) { const c = q.c; prompt("flag", img(c, "fl big")); viewFor(c); choiceQ(q, rivals(c).map(o => ({ c: o, label: o.name }))); },
  shape(q) { const c = q.c; prompt("shape", silhouette(c, 150)); viewFor(c); choiceQ(q, rivals(c, o => o.e.pm && !o.e.small).map(o => ({ c: o, label: o.name, flag: true }))); },
  cont(q) { const c = q.c; prompt("globe", img(c, "fl"), nameEl(c)); G.flyTo(G.state.cam.lon, 15, G.distFit());
    const grid = el("div", "opts"); for (const k of ["EU", "AS", "AF", "NA", "SA", "OC"]) { const b = el("button", "", CONT[k]); b.dataset.id = k;
      b.onclick = () => { const ok = k === c.cont; for (const x of grid.children) { x.disabled = true; if (x.dataset.id === c.cont) x.classList.add("ok"); } if (!ok) b.classList.add("no");
        for (const o of C) if (o.cont === c.cont) paint.set(o.e.key, "gold"); paint.set(c.e.key, ok ? "good" : "reveal"); marksFor([[c, false]]); regionView(c.cont); if (!ok) reveal(); G.repaint(); feedback(q, ok, grade(q, ok)); };
      grid.append(b); } $("sheet").append(grid); },
  nb(q) { const c = q.c, need = new Set(c.e.nb), found = new Set(); let wrong = 0; const cnt = el("span", "cnt", "0/" + need.size); cnt.id = "cnt";
    prompt("nb", img(c, "fl"), nameEl(c), cnt); paint.set(c.e.key, "target");
    { const m = c.e.small ? [c.lon - 1, c.lat - 1, c.lon + 1, c.lat + 1] : c.e.mb, g = Math.max(4, .7 * Math.max(m[2] - m[0], m[3] - m[1])); G.fitBox([m[0] - g, m[1] - g * .8, m[2] + g, m[3] + g * .8], 1.05); }
    const row = el("div", "row"), tr = el("div", "tries grow"); for (let i = 0; i < 3; i++) tr.append(el("i"));
    const b = el("button", "rbtn ghost"); b.id = "reveal"; b.setAttribute("aria-label", "Auflösen"); b.append(svg("eye")); row.append(tr, b); $("sheet").append(row);
    const end = ok => { row.remove(); for (const o of need) if (!found.has(o)) paint.set(o.e.key, "reveal"); marksFor([[c, false], ...[...need].map(o => [o, false])]); if (!ok) reveal(); G.repaint(); feedback(q, ok, grade(q, ok, found.size > 0)); };
    b.onclick = () => end(false);
    G.setTap(e => { if (!e) return; if (!e.c) return toast(terrName(e)); const o = e.c; if (o === c || found.has(o)) return;
      if (need.has(o)) { found.add(o); paint.set(e.key, "good"); cnt.textContent = found.size + "/" + need.size; marksFor([...found].map(f => [f, false])); G.repaint(); if (found.size === need.size) end(wrong === 0); }
      else { if (paint.get(e.key) === "bad") return; wrong++; paint.set(e.key, "bad"); toast(o.name, o); if (wrong <= 3) tr.children[3 - wrong].className = "gone"; G.repaint(); if (wrong >= 3) end(false); } }); },
  match(q) { const kind = q.kind, cs = q.cs; prompt("match"); $("prompt").hidden = true; fitAll(cs, 1.4);
    const grid = el("div", "match"), left = shuffle(cs.slice()), right = shuffle(cs.slice()); let sel = null, done = 0, miss = 0;
    const mk = (c, side) => { const b = el("button"); b.dataset.id = c.id; b.dataset.side = side; if (side === "l") b.append(img(c)); else b.append(kind === "cap" ? "★ " + c.cap : c.name);
      b.onclick = () => { if (b.classList.contains("done")) return; clearPaint(); if (side === "l") { paint.set(c.e.key, "target"); G.repaint(); }
        if (!sel || sel.dataset.side === side) { if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
        const a = sel; sel = null; a.classList.remove("sel");
        if (a.dataset.id === b.dataset.id) { a.classList.add("done"); b.classList.add("done"); done++; S.seen[c.id] = 1; paint.set(c.e.key, "good"); marksFor([[c, false]]); G.repaint(); addXp(4);
          if (done === cs.length) { Q.asked++; Q.done++; if (!miss) { Q.right++; Q.combo++; } else Q.combo = 0; bars(); autoT = setTimeout(next, 900); } }
        else { miss++; Q.missed.set(c.id, c); a.classList.add("no"); b.classList.add("no"); setTimeout(() => { a.classList.remove("no"); b.classList.remove("no"); }, 500); } };
      return b; };
    for (let i = 0; i < cs.length; i++) grid.append(mk(left[i], "l"), mk(right[i], "r")); $("sheet").append(grid); }
};
function tapQ(q) {
  const c = q.c; let tries = 0; viewFor(c);
  const row = el("div", "row"), tr = el("div", "tries grow"); for (let i = 0; i < 3; i++) tr.append(el("i"));
  const b = el("button", "rbtn ghost"); b.id = "reveal"; b.setAttribute("aria-label", "Zeig es mir"); b.append(svg("eye")); row.append(tr, b); $("sheet").append(row);
  const wrongs = [];
  const end = (ok, partial) => { row.remove(); showCountry(c, ok || partial ? "good" : "reveal"); feedback(q, ok, grade(q, ok, partial)); };
  b.onclick = () => end(false, false);
  G.setTap(e => { if (!e) return; if (!e.c) return toast(terrName(e)); if (e.c === c) return end(tries === 0, tries > 0); if (paint.get(e.key) === "bad") return;
    tries++; tr.children[3 - tries].className = "gone"; paint.set(e.key, "bad"); wrongs.push([e.c, false]); marksFor(wrongs); toast(e.c.name, e.c); G.repaint(); if (tries >= 3) end(false, false); });
}
function choiceQ(q, opts) {
  const grid = el("div", "opts");
  for (const o of opts) { const b = el("button"); if (o.flag) b.append(img(o.c)); b.append(el("span", "", o.label)); b.dataset.id = o.c.id;
    b.onclick = () => { const ok = o.c === q.c; for (const x of grid.children) { x.disabled = true; if (x.dataset.id === q.c.id) x.classList.add("ok"); } if (!ok) b.classList.add("no");
      showCountry(q.c, ok ? "good" : "reveal", ok || q.type === "cap" ? [] : [o.c]); feedback(q, ok, grade(q, ok)); };
    grid.append(b); }
  $("sheet").append(grid);
}
const STAR = '<path d="M23 3l5.900 12.600 13.600 1.800-10 9.400 2.600 13.700L23 33.800 10.900 40.500l2.600-13.700-10-9.400 13.600-1.800z"/>';
function finish() {
  const pct = Q.asked ? Q.right / Q.asked : 0, stars = pct >= .9 ? 3 : pct >= .6 ? 2 : 1, lv = level(S.xp).l, mode = Q.mode, missed = [...Q.missed.values()], q = Q;
  G.state.water = false; G.hideDots(false); view = "home"; G.setTap(homeTap); clearPaint(); G.setMarks([]); $("prompt").hidden = true; $("qtop").hidden = true; $("top").hidden = false; renderTop();
  const sh = $("sheet"); sh.textContent = ""; const r = el("div", "result"), st = el("div", "stars");
  st.innerHTML = [1, 2, 3].map(i => '<svg viewBox="0 0 46 44" class="' + (i <= stars ? "on" : "") + '">' + STAR + "</svg>").join(""); r.append(st);
  if (lv > q.lvl) r.append(el("h2", "", "Stufe " + lv + " · " + TITLES[Math.min(lv - 1, TITLES.length - 1)]));
  const nums = el("div", "nums"); for (const [ic, v, colr] of [["ok", q.right + "/" + q.asked, "var(--good)"], ["bolt", "+" + q.xp, "var(--gold)"], ["flame", S.streak, "var(--accent)"]]) { const d = el("div"); const s = svg(ic); s.style.color = colr; d.append(s, String(v)); nums.append(d); }
  r.append(nums);
  if (missed.length) { const m = el("div", "miss"); for (const c of missed) { const b = el("button"); b.setAttribute("aria-label", c.name); b.append(img(c)); b.onclick = () => showInfo(c, true); m.append(b); } r.append(m); }
  const row = el("div", "row"), again = el("button", "rbtn"), home = el("button", "rbtn ghost"); again.id = "again"; home.id = "home"; again.setAttribute("aria-label", "Noch eine Runde"); home.setAttribute("aria-label", "Zur Übersicht");
  again.append(svg("again")); home.append(svg("home")); again.onclick = () => startSession(mode); home.onclick = () => renderHome(); row.append(again, home); r.append(row); sh.append(r);
  Q = null; G.setStyle(style); layout(); regionView(S.region); if (stars >= 2) confetti();
}
$("quit").onclick = () => { clearTimeout(autoT); renderHome(); };
$("zin").onclick = () => G.zoomBy(.5); $("zout").onclick = () => G.zoomBy(2); $("zfit").onclick = () => regionView(S.region);
$("find").onclick = openSearch;
$("relief").onclick = () => { S.relief = !S.relief; save(); $("relief").setAttribute("aria-pressed", S.relief); G.setRelief(S.relief); };
$("cities").onclick = () => { S.cities = !S.cities; save(); $("cities").setAttribute("aria-pressed", S.cities); updateCities(); };
$("layers").onclick = () => { S.political = !S.political; save(); $("layers").setAttribute("aria-pressed", S.political); G.repaint(); };
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const f = $("fx"), dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; f.width = w * dpr; f.height = h * dpr; const x = f.getContext("2d"), cols = ["#ff7a45", "#ffc94d", "#39d98a", "#6aa8ff"], ps = [];
  for (let i = 0; i < 110; i++) ps.push({ x: w / 2, y: h * .45, vx: (Math.random() - .5) * 13, vy: -Math.random() * 12 - 3, r: 3 + Math.random() * 4, c: cols[i % 4], a: Math.random() * 6 });
  const t0 = performance.now();
  (function step(now) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); const t = now - t0;
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += .32; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - t / 1900); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }
    if (t < 1900) requestAnimationFrame(step); else x.clearRect(0, 0, w, h); })(t0);
}

/* ---------- Update aus dem GitHub-Repo ---------- */
const REPO = "Fulgrim92/Geographie-", Updater = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater;
let version = 0, update = null, updBusy = false;
async function checkUpdate(manual) {
  try {
    version = (await (await fetch("version.json", { cache: "no-store" })).json()).v || 0;
    const r = await (await fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { cache: "no-store" })).json(), n = +String(r.tag_name || "").split(".")[1] || 0;
    const asset = name => (r.assets || []).find(a => a.name === name) || {}, url = name => asset(name).browser_download_url;
    update = n > version ? { n, zip: url("www.zip"), sum: String(asset("www.zip").digest || "").replace("sha256:", ""), apk: url("weltenbummler.apk"), needapk: +(/needapk=(\d+)/.exec(r.body || "") || [])[1] || 0 } : null;
    if (manual && !update) toast("Version 0." + version + " ist aktuell");
  } catch (e) { if (manual) toast("Keine Verbindung zu GitHub"); }
  if (view === "home" && !Q && $("go")) renderHome(true);
}
// Nummer der installierten APK. Die Update-Bibliothek lehnt Pakete ohne SHA-256-Prüfsumme ab; GitHub liefert sie als "digest".
async function apkBuild(U) { try { const m = /^\d+\.(\d+)/.exec(String((await U.getBuiltinVersion()).version)); if (m) return +m[1]; } catch (e) { } return 9; }
async function applyUpdate() {
  if (!update || updBusy) return; updBusy = true; const U = Updater(), apk = U ? await apkBuild(U) : 0, info = "APK 0." + apk + ", Inhalt 0." + version;
  let why = !U ? "Update-Bibliothek fehlt in dieser APK" : !update.zip || !update.sum ? "kein Update-Paket mit Prüfsumme im Release" : apk < update.needapk ? "diese Version braucht eine neue APK (Build " + update.needapk + ")" : "";
  if (!why) {
    toast("Update 0." + update.n + " wird geladen …");
    const btn = $("upd"), prog = pc => { if (btn) { btn.textContent = pc + " %"; btn.style.background = "linear-gradient(90deg,var(--good) " + pc + "%,var(--glass2) " + pc + "%)"; } }; prog(0);
    try { if (U.addListener) U.addListener("download", e => prog(Math.round(e.percent || 0))); } catch (e) { }
    try { const b = await U.download({ url: update.zip, version: "0." + update.n + ".0", checksum: update.sum }); try { localStorage.removeItem("wb-upderr"); } catch (e) { } await U.set({ id: b.id }); return; }
    catch (e) { why = "Laden fehlgeschlagen: " + (e && e.message || e); }
  }
  try { localStorage.setItem("wb-upderr", why + " | " + info); } catch (e) { }
  updBusy = false; toast("Update in der App nicht möglich"); renderHome(true); const m = $("more"); if (m) { menuOpen = true; m.hidden = false; layout(); }
}

/* ---------- Start ---------- */
const BOOT = "wb-boot"; let gfx = 1;
async function start() {
  // Sofort melden, dass dieses Update läuft: sonst rollt die Update-Bibliothek nach 10 Sekunden auf die alte Version zurück.
  try { const U = Updater(); if (U) U.notifyAppReady(); } catch (e) { }
  $("load").hidden = false; $("retry").hidden = true;
  const stage = t => { $("loadtxt").textContent = t; };
  try {
    window.__log("daten"); stage("Grenzen …");
    const topo = await (await fetch("vendor/countries-50m.json")).json();
    if (!G.ents.length) G.buildWorld(topo);
    window.__log("welt");
    stage("3D-Ansicht …");
    // Absturzschutz: bricht ein Start ab, beginnt der nächste eine Grafikstufe sparsamer.
    let tier = S.hd ? 2 : 1; const pend = localStorage.getItem(BOOT);
    if (pend != null) { tier = Math.max(0, +pend - 1); if (S.hd) { S.hd = false; save(); } }
    localStorage.setItem(BOOT, String(tier));
    G.state.onLost = () => { window.__started = false; window.__fail("Der Grafikspeicher hat nicht gereicht. Beim nächsten Start nutze ich eine sparsamere Darstellung."); };
    await G.initGlobe($("gl"), $("marks"), stage, tier);
    const frames = n => new Promise(r => { const f0 = G.state.frames || 0, t0 = Date.now(), iv = setInterval(() => { G.kick(); if ((G.state.frames || 0) >= f0 + n || Date.now() - t0 > 4000) { clearInterval(iv); r(); } }, 60); });
    G.state.noPatch = tier === 0;
    await frames(2); window.__log("bild-ok"); stage("Grenzen zeichnen …");
    await new Promise(r => setTimeout(r, 150)); window.__log("grenzen"); G.state.hold = false; G.repaint(); await frames(2); window.__log("grenzen-ok");
    setTimeout(() => { localStorage.removeItem(BOOT); window.__log("ok"); }, 5000);
    WA.loadWaters().then(() => { updateWaters(); if (view === "tour") G.repaint(); }).catch(e => console.warn("Meere fehlen", e));
    checkUpdate(false);
    gfx = tier;
  } catch (e) { console.error(e); window.__fail("Der Globus konnte nicht starten: " + (e && e.message || e)); return; }
  window.__started = true;
  $("load").hidden = true; $("layers").setAttribute("aria-pressed", S.political); $("cities").setAttribute("aria-pressed", S.cities); $("relief").setAttribute("aria-pressed", S.relief); G.setRelief(S.relief); G.state.onSpace = () => { if (view === "home" && !Q) enterSpace(); };
  G.state.cam.lon = 12; G.state.cam.lat = 25; G.state.cam.dist = 6;
  renderHome(); G.state.auto = false;
  new ResizeObserver(() => { G.resize(); layout(); }).observe(document.body);
  new ResizeObserver(layout).observe($("sheet"));
}
$("retry").onclick = () => location.reload();
window.__geo = { get S() { return S; }, get Q() { return Q; }, C, byId, G, tap: id => { const e = byId[id].e; return G.project(e.lon, e.lat); } };
start();
