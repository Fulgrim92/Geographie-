// Ozeane und Meere. Flächen: Natural Earth (vendor/marine.json). Zuordnung Meer -> Ozean; zwei Angaben = beide werden akzeptiert.
import * as G from "./globe.js";
const wave = c => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30"><rect width="40" height="30" rx="3" fill="${c}"/><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M5 11c4-4 6-4 10 0s6 4 10 0 6-4 10 0"/><path d="M5 20c4-4 6-4 10 0s6 4 10 0 6-4 10 0"/></g></svg>`);
export const OCEANS = [
  { k: "pac", name: "Pazifischer Ozean", alt: "Pazifik", rgb: "70,150,255", area: 166, deep: 10925, spot: "Marianengraben", lon: -155, lat: 2, src: ["North Pacific Ocean", "South Pacific Ocean"] },
  { k: "atl", name: "Atlantischer Ozean", alt: "Atlantik", rgb: "60,215,190", area: 87, deep: 8376, spot: "Puerto-Rico-Graben", lon: -32, lat: 5, src: ["North Atlantic Ocean", "South Atlantic Ocean"] },
  { k: "ind", name: "Indischer Ozean", alt: "Indik", rgb: "255,170,80", area: 73, deep: 7192, spot: "Sundagraben", lon: 78, lat: -22, src: ["INDIAN OCEAN"] },
  { k: "sou", name: "Südlicher Ozean", alt: "Südpolarmeer", rgb: "190,140,255", area: 20, deep: 7434, spot: "Süd-Sandwich-Graben", lon: 25, lat: -64, view: -72, src: ["SOUTHERN OCEAN"] },
  { k: "arc", name: "Arktischer Ozean", alt: "Nordpolarmeer", rgb: "255,120,170", area: 14, deep: 5550, spot: "Molloytief", lon: 170, lat: 80, view: 74, src: ["Arctic Ocean"] }
];
// englischer Name | deutscher Name (leer = nur Teilfläche des Ozeans, keine Aufgabe) | Ozean(e)
const SEAS = `Arabian Sea|Arabisches Meer|ind
Baffin Bay|Baffin Bay|arc,atl
Bay of Bengal|Golf von Bengalen|ind
Beaufort Sea|Beaufortsee|arc
Black Sea|Schwarzes Meer|atl
Caribbean Sea|Karibisches Meer|atl
Caspian Sea|Kaspisches Meer|
Coral Sea|Korallenmeer|pac
Gulf of Alaska|Golf von Alaska|pac
Gulf of Mexico|Golf von Mexiko|atl
Hudson Bay|Hudson Bay|arc,atl
Labrador Sea|Labradorsee|atl
Mediterranean Sea|Mittelmeer|atl
Persian Gulf|Persischer Golf|ind
Philippine Sea|Philippinensee|pac
Red Sea|Rotes Meer|ind
Ross Sea|Rossmeer|sou
Sea of Japan|Japanisches Meer|pac
Sea of Okhotsk|Ochotskisches Meer|pac
South China Sea|Südchinesisches Meer|pac
Tasman Sea|Tasmansee|pac
Weddell Sea|Weddellmeer|sou
Amundsen Sea|Amundsensee|sou
Andaman Sea|Andamanensee|ind
Arafura Sea|Arafurasee|pac,ind
Baltic Sea|Ostsee|atl
Banda Sea|Bandasee|pac
Barents Sea|Barentssee|arc
Bay of Biscay|Golf von Biskaya|atl
Bellingshausen Sea|Bellingshausensee|sou
Bering Sea|Beringmeer|pac
Celebes Sea|Celebessee|pac
Chukchi Sea|Tschuktschensee|arc
East China Sea|Ostchinesisches Meer|pac
Greenland Sea|Grönlandsee|arc
Gulf of Guinea|Golf von Guinea|atl
Gulf of Thailand|Golf von Thailand|pac
Irish Sea|Irische See|atl
Java Sea|Javasee|pac
Kara Sea|Karasee|arc
Laptev Sea|Laptewsee|arc
Mozambique Channel|Straße von Mosambik|ind
North Sea|Nordsee|atl
Norwegian Sea|Europäisches Nordmeer|atl,arc
Timor Sea|Timorsee|ind
Yellow Sea|Gelbes Meer|pac
Adriatic Sea|Adriatisches Meer|atl
English Channel|Ärmelkanal|atl
Golfo de California|Golf von Kalifornien|pac
Great Australian Bight|Große Australische Bucht|ind
Gulf of Aden|Golf von Aden|ind
Gulf of Oman|Golf von Oman|ind
Tyrrhenian Sea|Tyrrhenisches Meer|atl
Aegean Sea|Ägäisches Meer|atl
Ionian Sea|Ionisches Meer|atl
Scotia Sea||atl,sou
Sargasso Sea||atl
Bahía de Campeche||atl
Davis Strait||atl,arc
Laccadive Sea||ind
Sulu Sea||pac
Gulf of Bothnia||atl
Gulf of Carpentaria||pac,ind
Gulf of Honduras||atl
Hudson Strait||arc,atl
James Bay||arc,atl
White Sea||arc
Amundsen Gulf||arc
Balearic Sea||atl
Bay of Fundy||atl
Bay of Plenty||pac
Bismarck Sea||pac
Bo Hai||pac
Bristol Bay||pac
Bristol Channel||atl
Ceram Sea||pac
Chesapeake Bay||atl
Cook Inlet||pac
Golfe du Lion||atl
Golfo San Jorge||atl
Golfo de Panamá||pac
Great Barrier Reef||pac
Gulf of Finland||atl
Gulf of Kutch||ind
Gulf of Maine||atl
Gulf of Mannar||ind
Gulf of Saint Lawrence||atl
Gulf of Tonkin||pac
Inner Sea||pac
Inner Seas||atl
Korea Strait||pac
Makassar Strait||pac
Melville Bay||arc,atl
Molucca Sea||pac
Río de la Plata||atl
Shelikhova Gulf||pac
Solomon Sea||pac
Strait of Malacca||ind,pac
Strait of Singapore||ind,pac
Straits of Florida||atl
Taiwan Strait||pac
The North Western Passages||arc
Ungava Bay||arc,atl
Viscount Melville Sound||arc`;
export const oceanOf = k => OCEANS.find(o => o.k === k);
export let seas = [], ready = false;
// innerster Punkt einer Fläche (für Beschriftung und Kamera)
function inner(e) { const [w, s, ea, n] = e.bbox; let best = null, bd = -1; const pts = e.pts, st = Math.max(1, pts.length >> 7), kx = Math.cos((s + n) / 2 * Math.PI / 180);
  for (let j = 1; j < 22; j++) for (let i = 1; i < 22; i++) { const x = w + (ea - w) * i / 22, y = s + (n - s) * j / 22; if (!G.inWater(e, x, y)) continue; let m = 1e9; for (let k = 0; k < pts.length; k += st) { const dx = (pts[k][0] - x) * kx, dy = pts[k][1] - y, d = dx * dx + dy * dy; if (d < m) m = d; } if (m > bd) { bd = m; best = [x, y]; } }
  return best || [(w + ea) / 2, (s + n) / 2]; }
export async function loadWaters() {
  const by = {}; for (const f of await (await fetch("vendor/marine.json")).json()) if (f.polys.length && !by[f.name]) by[f.name] = f;
  for (const o of OCEANS) { o.w = "ocean"; o.id = "w:" + o.k; o.flag = wave("rgb(" + o.rgb + ")"); o.cap = o.alt; o.cont = "W"; o.ents = o.src.filter(n => by[n]).map(n => G.addWater(o.id, by[n].polys, true)); o.ents.forEach(e => { e.own = o; e.oc = [o.k]; }); o.e = { area: o.area * 1e6 }; }
  for (const l of SEAS.split("\n")) { const [en, de, oc] = l.split("|"); if (!by[en]) continue; const e = G.addWater("w:" + en, by[en].polys, false); e.oc = oc ? oc.split(",") : [];
    const p = inner(e); for (const k of e.oc.slice(0, 1)) { const o = oceanOf(k); if (!o.ents.some(x => x.big && G.inWater(x, p[0], p[1]))) o.ents.push(e); }
    if (!de) continue; const b = e.bbox, sz = Math.max((b[2] - b[0]) * Math.cos(p[1] * Math.PI / 180), b[3] - b[1]);
    const s = { w: "sea", id: "w:" + en, name: de, lon: p[0], lat: p[1], box: b, size: sz, oc: e.oc, ents: [e], cont: "W", rgb: e.oc.length ? oceanOf(e.oc[0]).rgb : "120,200,255", e: { area: sz } };
    s.cap = e.oc.length ? e.oc.map(k => oceanOf(k).alt).join(" / ") : "größter See der Erde"; s.flag = wave("rgb(" + s.rgb + ")"); e.own = s; seas.push(s); }
  ready = true;
}
export const allWaters = () => ready ? [...OCEANS, ...seas] : [];
