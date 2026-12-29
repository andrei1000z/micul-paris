// Magazine în care intri direct de pe stradă, fără încărcare. Încăperea celui mai apropiat magazin se construiește
// în spatele fațadei; materialul fațadei lasă gol dreptunghiul vitrinei (U.shopA, U.shopB), iar coliziunile se deschid la ușă.
// Marfa e în goods.js. Aici sunt încăperea, programul, grilajul, vânzătorul, clienții și drumurile prin magazin.
// Coordonate locale: a = de-a lungul fațadei, b = spre stradă (negativ înăuntru), y = sus.
import * as T from 'three';
import {U, shopsNear, hole, pushOut} from './city.js';
import {Shape, STOCK, draw, sizeOf, labelTexture} from './goods.js';
const H = 3.05, FR = 2.9, UP = 2.86, TOP = 3.24;// TOP = până unde urcă grilajul, sub firmă

// ---------- ce fel de magazin e, după firmă ----------
const KIND = ['mancare', 'market', 'farmacie', 'mancare', 'amanet', 'flori', 'birou', 'cafea', 'raft', 'pacanele', 'mancare', 'frizer', 'mancare', 'raft', 'amanet', 'birou', 'mancare', 'birou', 'birou', 'market', 'birou', 'farmacie', 'raft', 'raft'];
const RAFT = {8: 'carti', 13: 'pantofi', 22: 'optica', 23: 'tricotaje'};
// programul fiecărei firme: [deschide, închide]; null = non-stop
const HOURS = [[6, 21], null, [8, 22], null, null, null, [9, 18], [8, 22], [10, 20], null, [11, 24], [10, 20], [11, 24], [10, 19], [9, 18], [16, 21], [12, 24], [9, 17], [9, 18], [8, 22], [9, 17], [9, 20], [10, 19], [10, 20]];
export const isOpen = (k, h) => !HOURS[k] || h >= HOURS[k][0] && h < HOURS[k][1];
const program = k => HOURS[k] ? `${HOURS[k][0]}–${HOURS[k][1]}` : 'NON-STOP';
// culori: pereți, mobilă, podea
const LOOK = {mancare: [0xc9b48c, 0x6b3a22, 0xb98a58], market: [0xb9bdb4, 0x6f7672, 0x9a9e97], farmacie: [0xbccabd, 0x8fa395, 0xa9b2aa], amanet: [0x5d5344, 0x3a2f25, 0x54483a], flori: [0xbfcab0, 0x6f7f5c, 0x9b8f78], birou: [0xd6d2c8, 0x5c6772, 0x8d8a84], cafea: [0x7d6047, 0x2e2018, 0x6e4f36], raft: [0xd8cdb8, 0x7a5a3a, 0xa98a64], pacanele: [0x3a1428, 0x1a0c18, 0x4a1a30], frizer: [0xbfc6c6, 0x30414a, 0xa3a39d]};
const WHO = {mancare: 'Bucătarul', market: 'Vânzătoarea', farmacie: 'Farmacista', amanet: 'Nea Fane de la amanet', flori: 'Florăreasa', birou: 'Funcționara', cafea: 'Barista', raft: 'Vânzătoarea', pacanele: 'Paznicul', frizer: 'Frizerul'};
const MENU = {mancare: ['MENIU', ['Șaormă cu de toate', '15'], ['Mici, bucata', '5'], ['Covrig cald', '3'], ['Pizza', '28'], ['Suc', '7']], cafea: ['CAFEA', ['La nisip', '12'], ['Lungă', '10'], ['Cu lapte', '14'], ['Ceai de tei', '9'], ['Prăjitura zilei', '16']], frizer: ['TARIFE', ['Tuns', '25'], ['Barbă', '20'], ['Spălat', '10'], ['Sfaturi', 'gratis']], birou: ['GHIȘEU', ['Bon de ordine', '✓'], ['Copie după copie', '✓'], ['Pauză', '12–14'], ['Reveniți', 'mâine']], pacanele: ['NOROC', ['Trei covrigi', '150'], ['Două cireșe', '20'], ['Restul', '0']], amanet: ['CUMPĂR', ['Aur, gramul', '310'], ['Ceasuri', 'da'], ['Întrebări', 'nu']], farmacie: ['DE GARDĂ', ['Vitamine', '22'], ['Sirop', '26'], ['Sfatul zilei', 'apă']], flori: ['BUCHETE', ['Trandafiri', '35'], ['Lalele', '25'], ['Garoafe', '18']], market: ['OFERTĂ', ['Zacuscă', '14'], ['Lapte', '9'], ['Bere', '6']], raft: ['REDUCERI', ['Azi', '-0%'], ['Mâine', '-0%'], ['Luni', 'închis']]};
// câți clienți încap și ce spun la casă
const CAP = {mancare: 4, market: 4, farmacie: 3, amanet: 2, flori: 2, birou: 3, cafea: 4, raft: 2, pacanele: 3, frizer: 2};
const TALK = {market: ['Vânzătoarea: Pungă vă trebuie?', 'Client: Îmi dați restul în gumă?', 'Vânzătoarea: N-aveți mai mărunt?'], farmacie: ['Farmacista: Se ia după masă.', 'Client: Ceva mai ieftin aveți?'], cafea: ['Barista: Pentru Mircea! …Mircea?', 'Client: Fără zahăr. Bine, pune două.'], mancare: ['Client: Fără ceapă! Am ședință.', 'Bucătarul: Picant? Puțin? Prea târziu.'], flori: ['Florăreasa: Pentru soție sau scumpe?'], birou: ['Funcționara: Lipsește o ștampilă.', 'Client: Stau de la nouă aici!'], amanet: ['Client: E de la bunica, jur.'], raft: ['Vânzătoarea: Se mai lasă la purtat.', 'Client: Mai mă gândesc.'], frizer: ['Frizerul: Și cum ziceți că-l cheamă pe ginere?'], pacanele: ['Client: Acum trebuie să dea!']};

const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 };
const wrap = a => ((a + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI, pick = a => a[Math.floor(Math.random() * a.length)], RESTOCK = 420;
// rețeaua de drumuri din magazin
const CELL = .2, OUT = 1.6;

export class Interiors {
 // host: ce ne dă jocul: peds (trecătorii), take() un trecător nevăzut, off(p) îl ascunde, street(p) îl trimite înapoi pe trotuar, shout(text)
 constructor(scene, actor, host, fine = true) {
  this.fine = fine;
  this.host = host; this.cur = null; this.hour = 12.5; this.g = new T.Group; this.door = new T.Group; scene.add(this.g, this.door);
  this.lamp = new T.PointLight(0xffe2b8, 0, 11, 1.4); scene.add(this.lamp);
  this.keepers = [actor(1), actor(4), actor(2), actor(3)]; for (const k of this.keepers) k.root.visible = false;
  this.robbed = new Map; this.broken = new Map; this.taken = new Map;
  // plăcile de pe jos
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 225 + ((i * 7 + j * 13) % 5) * 6; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * 64 + 1, j * 64 + 1, 62, 62) } x.fillStyle = '#0001'; for (let i = 0; i < 500; i++) x.fillRect((i * 73) % 256, (i * 151) % 256, 2, 1);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  const b = this.bc = document.createElement('canvas'); b.width = b.height = 512; this.bt = new T.CanvasTexture(b); this.bt.colorSpace = T.SRGBColorSpace; this.bt.anisotropy = 4;
  this.m = {mat: new T.MeshStandardMaterial({vertexColors: true, roughness: .72}), floor: new T.MeshStandardMaterial({vertexColors: true, map: t, roughness: .38}), glow: new T.MeshBasicMaterial({vertexColors: true}), glass: new T.MeshStandardMaterial({color: 0xcfe0e4, transparent: true, opacity: .10, roughness: .04, metalness: 0, depthWrite: false, side: 2, envMapIntensity: .55}),
   goods: new T.MeshStandardMaterial({vertexColors: true, map: labelTexture(), roughness: .45}), board: new T.MeshStandardMaterial({map: this.bt, roughness: .6, emissiveMap: this.bt, emissive: 0xffffff, emissiveIntensity: .18}), steel: new T.MeshStandardMaterial({vertexColors: true, roughness: .45, metalness: .45})} }

 // ---------- tablele scrise: meniul, programul de pe ușă ----------
 boards(s, kind) {
  const x = this.bc.getContext('2d'), [t, ...L] = MENU[kind]; x.textBaseline = 'middle'; x.fillStyle = '#1c2420'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#8a6a44'; x.lineWidth = 14; x.strokeRect(5, 5, 502, 310);
  x.fillStyle = '#ffd98a'; x.textAlign = 'center'; x.font = '700 58px "Barlow Condensed",sans-serif'; x.fillText(t, 256, 52); x.font = '600 40px "Barlow Condensed",sans-serif'; x.fillStyle = '#f2efe4'; L.forEach(([n, p], i) => { const y = 110 + i * 42; x.textAlign = 'left'; x.fillText(n, 38, y); x.textAlign = 'right'; x.fillText(p, 474, y) });
  for (const [X, a, c] of [[0, 'DESCHIS', '#1a7a3c'], [256, 'ÎNCHIS', '#b01c1c']]) { x.fillStyle = '#f6f3ea'; x.fillRect(X, 320, 256, 128); x.strokeStyle = c; x.lineWidth = 8; x.strokeRect(X + 5, 325, 246, 118); x.fillStyle = c; x.textAlign = 'center'; x.font = '700 58px "Barlow Condensed",sans-serif'; x.fillText(a, X + 128, 364, 220); x.fillStyle = '#222'; x.font = '600 36px "Barlow Condensed",sans-serif'; x.fillText(HOURS[s.k] ? 'Program: ' + program(s.k) : 'NON-STOP', X + 128, 415, 215) }
  this.bt.needsUpdate = true }

 // ---------- desfășurarea unei încăperi ----------
 build(s) {
  this.clear(); const {x, z, tx, tz} = s, nx = -tz, nz = tx, hw = s.w / 2, D = s.d, kind = KIND[s.k] || 'raft', R = rng(Math.floor(Math.abs(x * 31 + z * 17)) + s.k * 977 + 1), [cw, ct, cf] = LOOK[kind].map(c => new T.Color(c)), side = R() < .5 ? -1 : 1, clear = q => [.4, .6, .8, 1.1, 1.6].every(b => { const a = q * (hw - .85), p = {x: x + tx * a + nx * b, y: 0, z: z + tz * a + nz * b}, o = {...p}; pushOut(p, .32); return Math.hypot(p.x - o.x, p.z - o.z) < .2 }), flip = clear(side) || !clear(-side) ? side : -side, da = flip * (hw - .85), id = Math.round(x) + ',' + Math.round(z);
  const place = (a, b, dir) => dir ? [tx * a + nx * b, tz * a + nz * b] : [x + tx * a + nx * b, z + tz * a + nz * b], W = (a, b) => { const p = place(a, b); return {x: p[0], z: p[1]} };
  const L = {}; for (const k in this.m) L[k] = new Shape(place, this.fine === false ? 6 : 8); L.floor.flat = true;
  const rects = [], spots = [], seats = [], slots = [], items = [];
  const box = (a, b, y, w, d, h, c, m = 'mat') => L[m].box(a, b, y, w, d, h, c), solid = (a, b, w, d) => rects.push([a - w / 2, a + w / 2, b - d / 2, b + d / 2]), any = l => l[Math.floor(R() * l.length)];

  // pereți, podea, tavan, brâu, neoane
  box(0, -D / 2, -.04, hw * 2, D, .055, cf, 'floor'); box(0, -D / 2, H, hw * 2, D, .06, 0xc9c5ba); box(0, -D - .03, 0, hw * 2, .06, H, cw); for (const q of [-1, 1]) { box(q * (hw + .03), -D / 2 - .06, 0, .06, D - .12, H, cw); box(q * (hw - .02), -D / 2, 0, .04, D, .95, ct); box(q * (hw - .03), -D / 2, .95, .06, D, .05, 0xe0d8c8); box(q * (hw - .04), -D / 2, H - .1, .08, D, .1, 0xe4dfd2) } box(0, -D + .02, 0, hw * 2, .04, .95, ct); box(0, -D + .03, .95, hw * 2, .06, .05, 0xe0d8c8);
  const tube = kind == 'pacanele' ? [0xff3a9a, 0x7a5cff, 0xffb02a] : [0xfff3dc, 0xfff3dc, 0xfff3dc]; for (let i = 0; i < 3; i++) { box(0, -D * (i + .5) / 3, H - .09, Math.min(hw * 1.2, 2.4) + .12, .24, .06, 0x8a8c8c); box(0, -D * (i + .5) / 3, H - .115, Math.min(hw * 1.2, 2.4), .1, .04, tube[i], 'glow') }

  // vitrina cu tâmplărie și ușa deschisă
  const fr = any([0x1d1f20, 0x8d9092, 0x4a3222]), jl = da - .55, jr = da + .55; for (const a of [-hw + .04, hw - .04, jl, jr]) box(a, -.06, 0, .08, .12, FR, fr); box(0, -.06, FR - .08, hw * 2, .12, .1, fr); box(0, -.06, 2.2, hw * 2, .1, .06, fr);
  const sill = []; const pane = (a0, a1) => { if (a1 - a0 < .15) return; const m = (a0 + a1) / 2, w = a1 - a0; box(m, -.06, 0, w, .12, .38, fr); box(m, -.06, .38, w, .02, FR - .46, 0xffffff, 'glass'); box(m, -.36, .38, w - .1, .46, .05, 0xb9b2a4); if (w > .8) sill.push([m, w - .2]) }; pane(-hw + .08, jl - .04); pane(jr + .04, hw - .08);
  box(da + flip * .52, -.62, .02, .05, 1.05, 2.12, fr); box(da + flip * .52, -.62, .45, .02, .86, 1.55, 0xffffff, 'glass'); box(da + flip * .47, -.95, 1, .05, .04, .3, 0xc8b070); box(da, -.75, .012, 1, .9, .012, 0x3a3430);

  // marfa: rafturi cu serii din același produs și câte o etichetă de preț
  const row = (list, a, b, len, y, fa, fb, top, k0 = .06) => { const fits = list.filter(k => sizeOf(k)[1] <= top); if (!fits.length) return; let u = -len / 2 + .04; while (u < len / 2 - .1) { const k = any(fits), w = sizeOf(k)[0] * 1.05, n = 2 + Math.floor(R() * 4), u0 = u; for (let i = 0; i < n && u + w < len / 2 - .02; i++, u += w) { if (R() < k0) continue; const A = a + (fa ? 0 : u + w / 2), B = b + (fa ? u + w / 2 : 0), G = L.goods, it = {k, a: A, b: B, y, fa, fb, v0: G.count, i: items.length}; draw(G, k, A, B, y, fa, fb); it.v1 = G.count; items.push(it) } if (u == u0) { u += .12; continue } const m = (u0 + u) / 2; box(a + (fa ? fa * .215 : m), b + (fa ? m : fb * .215), y - .045, fa ? .008 : .075, fa ? .075 : .008, .035, 0xfff6c8); u += .015 } };
  const LV = [.3, .78, 1.26, 1.74], unit = (a, b, len, fa, fb, list, lv = LV, dp = .4, h = 2.2, tight = .42) => { // un corp de raft
   const w = fa ? dp : len, d = fa ? len : dp; box(a - fa * (dp / 2 - .015), b - fb * (dp / 2 - .015), 0, fa ? .03 : len, fa ? len : .03, h, ct); for (const e of [-1, 1]) box(a + (fa ? 0 : e * (len / 2 - .015)), b + (fa ? e * (len / 2 - .015) : 0), 0, fa ? dp : .03, fa ? .03 : dp, h, ct); box(a, b, 0, w, d, .1, ct); const w2 = fa ? dp : len - .06, d2 = fa ? len - .06 : dp; for (const y of lv) { box(a, b, y - .025, w2, d2, .025, 0xb8ae9c); box(a + fa * (dp / 2 - .004), b + fb * (dp / 2 - .004), y - .05, fa ? .012 : w2, fa ? d2 : .012, .05, 0xd8d2c4); row(list, a, b, len - .06, y, fa, fb, tight) } };
  const cb = -D + 1.75, cw2 = hw * 2 - 1.5, ca = -flip * .55 * (hw > 2 ? 1 : .4);
  const wall = (q, list, b0 = -1.5, b1 = cb + .9, o = {}) => { const d = b0 - b1; if (d < .9) return; const a = q * (hw - .22), b = (b0 + b1) / 2; unit(a, b, d, -q, 0, list, o.lv, .4, o.h, o.tight); solid(a, b, .44, d); for (let v = b0 - .5; v > b1 + .3; v -= 1.15) spots.push({a: q * (hw - .95), b: v, fa: q, fb: 0}) };
  const back = (list, tight = .42) => { const y0 = [1.12, 1.58, 2.04]; box(ca, -D + .06, 1, cw2, .04, 1.45, ct); for (const y of y0) { box(ca, -D + .27, y - .025, cw2, .38, .025, 0xb8ae9c); row(list, ca, -D + .27, cw2 - .06, y, 0, 1, tight) } box(ca, -D + .27, 0, cw2, .38, .98, ct); box(ca, -D + .27, .98, cw2 + .04, .42, .03, 0xcbbfa8) };
  // frigiderul cu băuturi
  const fridge = (q, b) => { const a = q * (hw - .34); for (const e of [-.66, .66]) box(a, b + e, 0, .66, .06, 2.15, 0xe6e8e8); box(q * (hw - .03), b, 0, .05, 1.3, 2.15, 0xe6e8e8); box(a, b, 0, .66, 1.3, .22, 0xe6e8e8); box(a, b, 2.0, .66, 1.3, .15, 0xb01c28); box(a - q * .3, b, 1.93, .03, 1.2, .04, 0xeaf6ff, 'glow'); for (const y of [.3, .72, 1.14, 1.56]) { box(a, b, y - .02, .5, 1.24, .02, 0xc8d0d4); row(STOCK.bauturi, a, b, 1.2, y, -q, 0, .4, .03) } for (const e of [-.31, .31]) { box(a - q * .32, b + e, .24, .02, .6, 1.72, 0xffffff, 'glass'); box(a - q * .345, b + e * .15, .95, .02, .025, .35, 0x9aa0a4) } solid(a, b, .7, 1.36); spots.push({a: q * (hw - 1.15), b, fa: q, fb: 0}) };

  // tejgheaua, în fund, cu casa de marcat
  box(ca, cb, 0, cw2, .56, .98, ct); box(ca, cb + .29, .12, cw2 - .1, .02, .76, ct.clone().multiplyScalar(1.35)); for (let i = 0, n = Math.floor(cw2 / .55); i <= n; i++) box(ca - cw2 / 2 + .05 + i * (cw2 - .1) / n, cb + .3, .1, .04, .03, .8, ct); box(ca, cb, .98, cw2 + .1, .72, .05, 0xcbbfa8); solid(ca, cb, cw2 + .1, .72);
  const ka = ca + cw2 * .28; box(ka, cb, 1.03, .4, .38, .1, 0x2a2e32); box(ka, cb - .06, 1.13, .36, .2, .1, 0x22262a); for (let i = 0; i < 12; i++) box(ka - .12 + i % 4 * .05, cb + .08 + (i >> 2) * .04 - .02, 1.13, .035, .025, .012, i % 4 == 3 ? 0x3a9a5a : 0xd8d4c8); box(ka, cb - .1, 1.23, .03, .03, .12, 0x22262a); box(ka, cb - .1, 1.33, .34, .035, .2, 0x181a1c); box(ka, cb - .121, 1.35, .3, .006, .16, 0x7fd0c0, 'glow'); box(ka - .32, cb + .15, 1.03, .09, .16, .05, 0x3a3e44);
  const menu = (y = 2.52, w = 1.15) => { const b = cb - .25, h = w * .625; box(ca, b - .02, y - h / 2, w + .04, .03, h, 0x3a2a1c); L.board.quad(ca, b, y, w, h, [0, .375, 1, 1]); for (const e of [-.42, .42]) box(ca + e * w, b - .02, y + h / 2, .012, .012, H - y - h / 2, 0x26282a) };
  // tablouri pe perete: rame cu câteva pete de culoare
  const frames = (q, n) => { for (let i = 0; i < n; i++) { const b = -1.9 - i * 1.7, a = q * (hw - .02), h = .55 + R() * .25, w = .5 + R() * .35, C = any([[0xe8dcc0, 0xb5401c, 0x1d3f5c], [0xd8e0d8, 0x3a6a4a, 0xe0a83a], [0xf0e4d4, 0x5a1b3a, 0x7a8a9a]]); if (b < cb + .6) break; box(a, b, 1.3, .04, w + .08, h + .08, 0x2a1e16); box(a - q * .012, b, 1.34, .03, w, h, C[0]); box(a - q * .016, b - w * .15, 1.34, .03, w * .5, h * (.3 + R() * .3), C[1]); box(a - q * .019, b + w * .18, 1.34, .03, w * .36, h * (.45 + R() * .35), C[2]); L.goods.cut(a - q * .03, b - w * .2, 1.34 + h * .78, [...Array(14)].map((_, k) => [Math.cos(k * .4488) * .06, Math.sin(k * .4488) * .06]), .012, any(['#e8a01a', '#c8402a']), 0, 1) } };
  // lămpi care atârnă deasupra meselor
  const pendant = (a, b) => { box(a, b, 2.2, .012, .012, H - 2.2, 0x1a1a1a); L.mat.lathe(a, b, 2.02, [[.19, 0], [.05, .16], [.03, .2]], '#8a2a1a', null, -1, 0, 1, 12); L.glow.lathe(a, b, 2.03, [[0, 0], [.07, .02], [.05, .08]], '#ffe2b0', null, -1, 0, 1, 8) };
  const chair = (a, b, fa, fb, c = ct) => { box(a, b, .43, .4, .4, .04, c); box(a - fa * .19, b - fb * .19, .47, fa ? .03 : .38, fa ? .38 : .03, .45, c); for (const u of [-.17, .17]) for (const v of [-.17, .17]) box(a + u, b + v, 0, .028, .028, .43, 0x26282a) };
  const table = (a, b, q) => { L.mat.lathe(a, b, 0, [[.24, 0], [.24, .02], [.03, .05], [.03, .7]], '#26282a', null, -1, 0, 1, 12); L.mat.lathe(a, b, .7, [[.03, 0], [.37, .01], [.38, .04], [0, .045]], '#8a6a48', null, -1, 0, 1, 18); solid(a, b, .66, .66); box(a + .1, b, .745, .1, .07, .11, 0xe8e4da); draw(L.goods, STOCK.rafcafea[R() < .5 ? 1 : 2], a - .12, b + .1, .745, 0, 1); for (const e of [-1, 1]) { chair(a, b + e * .64, 0, -e); seats.push({a, b: b + e * .60, fa: 0, fb: -e, y: .47, ap: [a + q * .82, b + e * .62]}) } };
  const plant = (a, b) => { L.goods.lathe(a, b, 0, [[.13, 0], [.18, .36], [.16, .36, '#2a1c12'], [0, .34, '#2a1c12']], '#d8d2c4', null, -1, 0, 1, 10); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = .1 + i % 3 * .05; L.goods.cut(a + Math.cos(t) * .04, b + Math.sin(t) * .04, .34, [[0, 0], [.02, 0], [r * .5 + .045, .3], [r + .06, .5 + i % 4 * .07], [r * .5 - .02, .32]], .008, i % 3 ? '#3a6a34' : '#568a44', Math.cos(t), Math.sin(t)) } solid(a, b, .34, .34) };
  const showcase = list => { const w = Math.min(cw2 * .42, 1.5), a = ca - cw2 / 2 + w / 2 + .06; for (const y of [1.05, 1.3]) { box(a, cb, y - .012, w, .5, .012, 0xd8dcdc); row(list, a, cb, w, y, 0, 1, .2, .02) } box(a, cb + .26, 1.03, w, .012, .52, 0xffffff, 'glass'); box(a, cb, 1.55, w, .54, .015, 0xffffff, 'glass'); for (const e of [-1, 1]) box(a + e * w / 2, cb, 1.03, .02, .54, .52, 0x9aa0a4); box(a, cb + .2, 1.52, w - .06, .03, .02, 0xffe9c0, 'glow') };
  const espresso = () => { const a = ca + .1; box(a, cb - .05, 1.03, .55, .4, .12, 0x9aa0a4); box(a, cb - .12, 1.15, .55, .22, .28, 0x8a1c1c); box(a, cb - .05, 1.42, .57, .42, .05, 0xb8bcc0); for (const e of [-.14, .14]) { L.goods.lathe(a + e, cb + .04, 1.3, [[.035, 0], [.035, .05]], '#26282a'); box(a + e, cb + .12, 1.31, .025, .14, .025, 0x2a1a12); draw(L.goods, STOCK.rafcafea[1], a + e, cb + .04, 1.15, 0, 1) } };

  if (kind == 'market') { fridge(-flip, -1.45); wall(-flip, STOCK.market, -2.25); wall(flip, STOCK.market); back(STOCK.raftbar); if (hw > 2.4 && D > 7.4) { const b = (-1.7 + cb + .9) / 2 - .1, l = 1.9; for (const e of [-1, 1]) unit(e * .2, b, l, e, 0, STOCK.market, [.2, .66], .4, 1.12); box(0, b, 1.12, .84, l, .04, 0xcbbfa8); row(STOCK.market, 0, b, l - .1, 1.16, flip, 0, .3); solid(0, b, .86, l); spots.push({a: .86, b, fa: -1, fb: 0}, {a: -.86, b, fa: 1, fb: 0}) } for (const [m, w] of sill) row(STOCK.fructe, m, -.36, w, .43, 0, 1, .3) }
  else if (kind == 'farmacie') { wall(-1, STOCK.farmacie, -1.5, cb + .9, {lv: [.3, .62, .94, 1.26, 1.58, 1.9], tight: .28}); wall(1, STOCK.farmacie, -1.5, cb + .9, {lv: [.3, .62, .94, 1.26, 1.58, 1.9], tight: .28}); back(STOCK.farmacie); box(ca, -D + .5, 2.62, .52, .05, .17, 0x2ad06a, 'glow'); box(ca, -D + .5, 2.45, .17, .05, .51, 0x2ad06a, 'glow'); for (const [m, w] of sill) row(STOCK.farmacie, m, -.36, w, .43, 0, 1, .3) }
  else if (kind == 'raft') { const l = STOCK[RAFT[s.k] || 'carti'], t = RAFT[s.k] == 'carti' ? {lv: [.3, .62, .94, 1.26, 1.58, 1.9], tight: .3} : RAFT[s.k] == 'optica' ? {lv: [.75, 1.0, 1.25, 1.5, 1.75], tight: .2} : {}; wall(-1, l, -1.5, cb + .9, t); wall(1, l, -1.5, cb + .9, t); back(l); if (hw > 2.2) { const b = (cb - 1) / 2; box(0, b, 0, .06, .06, .74, ct); box(0, b, .74, .9, .9, .04, 0xa98a64); box(0, b, .3, .8, .8, .03, 0xa98a64); for (const e of [-.22, .22]) row(l, 0, b + e, .84, .78, 0, e > 0 ? 1 : -1, .3); solid(0, b, .92, .92); spots.push({a: 0, b: b + .85, fa: 0, fb: -1}) } for (const [m, w] of sill) row(l, m, -.36, w, .43, 0, 1, .34) }
  else if (kind == 'amanet') { const l = s.k == 14 ? STOCK.ceasuri : STOCK.amanet; wall(-flip, l); back(l); for (let i = 0, n = Math.floor(cw2 / .2); i <= n; i++) box(ca - cw2 / 2 + i * cw2 / n, cb + .1, 1.03, .018, .018, 1.6, 0x3a3d40); for (const y of [1.6, 2.6]) box(ca, cb + .1, y, cw2, .025, .025, 0x3a3d40); if (s.k == 4) for (let i = 0; i < 3; i++) if (-1.6 - i * .55 > cb + .9) L.goods && draw(L.goods, {f: 'chitara', c: ['#a8601e', '#8a1c1c', '#1c1a1c'][i]}, flip * (hw - .08), -2 - i * .55, 1.2, -flip, 0); for (const [m, w] of sill) row(l, m, -.36, w, .43, 0, 1, .34) }
  else if (kind == 'flori') { for (const q of [-1, 1]) for (let b = -1.75, i = 0; b > cb + 1.0; b -= .46, i++) for (let j = 0; j < 2; j++) { const k = any(STOCK.flori), a = q * (hw - .28 - j * .42), y = j ? .02 : .34; if (!j) box(a, b, 0, .44, .46, .34, 0x8a6a48); const it = {k, a, b, y, fa: -q, fb: 0, v0: L.goods.count, i: items.length}; draw(L.goods, k, a, b, y, -q, 0); it.v1 = L.goods.count; items.push(it); if (j && i % 3 == 1) spots.push({a: q * (hw - 1.35), b, fa: q, fb: 0}) } const l = -1.55 - cb - 1.0; for (const q of [-1, 1]) solid(q * (hw - .47), -1.55 - l / 2, .94, l); back(STOCK.ghivece); for (const [m, w] of sill) row(STOCK.ghivece, m, -.36, w, .43, 0, 1, .34) }
  else if (kind == 'cafea' || kind == 'mancare') { const n = Math.min(3, Math.max(1, Math.floor((-1.1 - cb - .55) / 2))); for (let i = 0; i < n; i++) table(-flip * (hw - .75), -1.75 - i * 2.02, flip); if (kind == 'cafea') for (let i = 0; i < n; i++) pendant(-flip * (hw - .75), -1.75 - i * 2.02); frames(flip, 3); if (kind == 'mancare') frames(-flip, 3); if (kind == 'cafea') { back(STOCK.rafcafea); espresso() } else { back(STOCK.raftbar); const a = ca + .05; if (s.k == 3 || s.k == 10) { box(a, cb - .1, 1.03, .34, .34, .08, 0x9aa0a4); L.goods.lathe(a, cb - .1, 1.11, [[.05, 0], [.1, .05], [.15, .4], [.12, .52], [0, .54]], '#8a4a22', null, -1, 0, 1, 12); box(a, cb - .28, 1.11, .34, .04, .56, 0xff7a2a, 'glow') } } showcase(STOCK.vitrina); menu(); for (const [m] of sill) plant(m, -.36) }
  else if (kind == 'frizer') { for (let i = 0; i < 2; i++) { const b = -1.9 - i * 1.5; if (b < cb + 1) break; const q = -flip, a = q * (hw - 1.05); L.mat.lathe(a, b, 0, [[.26, 0], [.24, .05], [.06, .08], [.06, .42]], '#9a9fa3', null, -1, 0, 1, 14); box(a, b, .42, .5, .5, .1, 0x7a1a1a); box(a - q * .25, b, .5, .1, .48, .62, 0x7a1a1a); box(a - q * .25, b, 1.14, .08, .26, .16, 0x7a1a1a); for (const e of [-.28, .28]) { box(a, b + e, .66, .4, .06, .04, 0x26282a); box(a + q * .1, b + e, .45, .03, .03, .22, 0x9a9fa3) } box(a + q * .36, b, .2, .2, .4, .04, 0x9a9fa3); solid(a, b, .56, .56); seats.push({a, b, fa: q, fb: 0, y: .52, ap: [a - q * .75, b + .1], hair: [a - q * .62, b]});
    box(q * (hw - .05), b, 1.0, .03, .95, 1.15, 0x8fa4aa); box(q * (hw - .035), b, .97, .06, 1.02, .03, 0x5a4a3a); box(q * (hw - .035), b, 2.15, .06, 1.02, .03, 0x5a4a3a); box(q * (hw - .03), b, 2.22, .06, .9, .06, 0xfff3dc, 'glow'); box(q * (hw - .16), b, .88, .3, 1.1, .04, 0xcbbfa8); row(STOCK.farmacie.slice(5, 6), q * (hw - .16), b, .8, .92, -q, 0, .2) } back(STOCK.farmacie.filter(k => k.f == 'flacon')); for (let i = 0; i < 2; i++) { const b = -1.7 - i * .55; if (b > cb + 1) { chair(flip * (hw - .3), b - .25, -flip, 0); seats.push({a: flip * (hw - .34), b: b - .25, fa: -flip, fb: 0, y: .47, ap: [flip * (hw - 1), b - .25], wait: 1}) } } menu(); for (const [m] of sill) plant(m, -.36) }
  else if (kind == 'pacanele') { for (const q of [-1, 1]) for (let b = -1.6; b > cb + .9; b -= .95) { if (q == flip && b > -1.7) continue; const a = q * (hw - .34), c = any([0xff3a6a, 0xffc21a, 0x3ad0ff, 0x8a5cff]), f = a - q * .3; box(a, b, 0, .6, .7, .9, 0x18141c); box(a, b, .9, .5, .66, 1.0, 0x241a2a); box(f + q * .0, b, .86, .16, .68, .07, 0x2c2632); for (let i = 0; i < 4; i++) box(f - q * .02, b - .21 + i * .14, .93, .06, .07, .02, [0xff4a3a, 0xffd21a, 0x3ad06a, 0xffffff][i], 'glow'); box(a - q * .255, b, 1.1, .02, .54, .4, 0x0c0a14); for (let i = 0; i < 3; i++) { box(a - q * .267, b - .17 + i * .17, 1.14, .01, .14, .32, 0xf4eedc, 'glow'); for (let j = 0; j < 3; j++) box(a - q * .274, b - .17 + i * .17, 1.16 + j * .1, .008, .07, .07, any([0xd8301c, 0xe8a01a, 0x3a9a3a, 0x7a3ab0]), 'glow') } box(a - q * .26, b, 1.58, .02, .58, .24, c, 'glow'); L.mat.lathe(a, b, 1.9, [[.09, 0], [.09, .08], [0, .13]], '#ffb02a'); solid(a, b, .66, .74); L.mat.lathe(q * (hw - 1.0), b + .0, 0, [[.17, 0], [.16, .02], [.025, .04], [.025, .56], [.17, .58], [.17, .66], [0, .67]], '#7a1a2a', null, -1, 0, 1, 12); const j = slots.push({a: a - q * .85, b}) - 1; seats.push({a: q * (hw - 1.0), b, fa: q, fb: 0, y: .66, ap: [q * (hw - 1.35), b], slot: j}) } back(STOCK.raftbar); menu() }
  else { back(STOCK.carti.slice(6)); menu(); frames(flip, 3); box(ca, cb + .12, 1.03, cw2, .012, .85, 0xffffff, 'glass'); for (const e of [-1, 0, 1]) box(ca + e * cw2 * .49, cb + .12, 1.03, .03, .03, .88, 0x9aa0a4); for (let i = 0; i < 3; i++) { const b = -1.85 - i * .62; if (b < cb + 1.1) break; chair(-flip * (hw - .3), b, flip, 0, new T.Color(0x3a4a6a)); solid(-flip * (hw - .3), b, .42, .42); seats.push({a: -flip * (hw - .34), b, fa: flip, fb: 0, y: .47, ap: [-flip * (hw - .95), b], wait: 1}) } plant(-flip * (hw - .3), -1.2); for (const [m] of sill) plant(m, -.36) }
  if (kind == 'frizer') for (const c of seats) if (c.wait) solid(flip * (hw - .3), c.b, .42, .42);

  // grilajul: coboară după program
  const G = L.steel; G.box(0, .0, 0, hw * 2 - .02, .03, TOP, 0x6a7074); for (let y = .05; y < TOP - .08; y += .115) G.box(0, .018, y, hw * 2 - .04, .03, .07, 0x9aa0a4); G.box(0, .03, 0, hw * 2 - .02, .06, .07, 0x4a4e52);
  const sign = new Shape(place); sign.quad(-da * .3, .045, 1.55, .72, .36, [.5, .125, 1, .375]);
  for (const o of [G.mesh(this.m.steel), this.note = sign.mesh(this.m.board)]) { o.receiveShadow = true; this.door.add(o) }
  const hi = new Shape(place); hi.quad(da - flip * .95, .006, 1.62, .42, .21, [0, .125, .5, .375]); this.g.add(this.hello = hi.mesh(this.m.board));
  for (const m in L) { if (m == 'steel' || !L[m].count) continue; const o = L[m].mesh(this.m[m]); o.receiveShadow = m != 'glass' && m != 'glow'; this.g.add(o); if (m == 'goods') this.stock = o }

  Object.assign(hole, {on: true, shut: false, x, z, tx, tz, hw, D, da, box: s.box, rects}); U.shopA.value.set(x, z, tx, tz); U.shopB.value.set(hw, FR, 1);
  const kp = this.keepers[['market', 'farmacie', 'flori', 'birou'].includes(kind) ? 0 : kind == 'amanet' ? 1 : kind == 'cafea' || kind == 'raft' ? 2 : 3], home = W(ca, cb - .62); kp.guard = kp.fall = 0; kp.sit = 0; kp.root.position.set(home.x, 0, home.z); kp.root.rotation.y = Math.atan2(nx, nz);
  const l = W(0, -D * .45); this.lamp.position.set(l.x, H - .45, l.z);
  this.cur = {s, kind, who: WHO[kind], keeper: kp, kv: 0, home, yaw: Math.atan2(nx, nz), desk: W(ca, cb + .75), W, da, slots: slots.map(q => W(q.a, q.b)), items, spots, seats, queue: [], id, cap: 0, next: 2 + Math.random() * 5, talk: 6, alarm: 0, hits: 0, y: 0};
  this.boards(s, kind); this.mesh(); const c = this.cur;
  // locurile de la coadă: prima e lângă casă, restul spre ușă
  let qa = ka; for (let i = 0; i < 4; i++) { let b = cb + .72 + i * .72; if (b > -1.0) break; const o = [0, .35, -.35, .7, -.7].find(o => this.free(qa + o, b)); if (o == null) break; qa += o; c.queue.push({a: qa, b}) }
  const old = this.taken.get(id); if (old) for (const i of old.set) if (items[i]) this.hide(items[i]);
  this.state(true); this.settle(); return c }

 clear() {
  for (const p of this.host.peds) if (p.sh) { if (this.inside(p.p)) this.host.off(p); else this.quit(p) } // clienții rămași înăuntru dispar odată cu încăperea
  for (const g of [this.g, this.door]) for (const o of [...g.children]) { g.remove(o); o.geometry.dispose() }
  for (const k of this.keepers) k.root.visible = false; hole.on = hole.shut = false; U.shopB.value.z = 0; this.lamp.intensity = 0; this.cur = this.stock = null }
 inside(p) { if (!hole.on) return false; const [a, b] = this.loc(p); return Math.abs(a) < hole.hw && b < -.3 && b > -hole.D }
 loc(p) { const dx = p.x - hole.x, dz = p.z - hole.z; return [dx * hole.tx + dz * hole.tz, -dx * hole.tz + dz * hole.tx] }

 // ---------- program și grilaj ----------
 get open() { return !!this.cur && isOpen(this.cur.s.k, this.hour) }
 get program() { return this.cur ? program(this.cur.s.k) : '' }
 get shut() { return !!this.cur && hole.shut }
 // pune magazinul în starea cerută de oră; `now` = fără animație
 state(now) {
  const c = this.cur, brk = this.broken.has(c.id); if (this.open && brk) this.broken.delete(c.id); c.brk = !this.open && this.broken.has(c.id); hole.shut = !this.open && !c.brk;
  const y = this.open ? UP : c.brk ? 2.12 : 0; if (now) c.y = y; c.to = y; c.keeper.root.visible = this.open; c.cap = this.open ? Math.max(1, Math.round(CAP[c.kind] * (this.hour > 22 ? .5 : 1) * (this.fine === false ? .6 : 1))) : 0 }
 // cât de aproape ești de grilajul coborât
 atGrill(p) { if (!this.shut) return false; const [a, b] = this.loc(p); return Math.abs(a) < hole.hw && b > -.1 && b < 1.25 }
 // o lovitură în grilaj; a patra îl strică și pornește alarma. Întoarce câte lovituri mai trebuie, sau -1 dacă nu e niciun grilaj în față
 smash(p, time) { if (!this.atGrill(p)) return -1; const c = this.cur, n = 4 - ++c.hits; c.jolt = .2; if (n > 0) return n; this.broken.set(c.id, time); c.alarm = 40; this.state(); return 0 }

 // ---------- drumuri ----------
 free(a, b, r = .3) { const h = hole; if (b > OUT) return false; if (b > .32) return Math.abs(a) < h.hw + .5; if (b > -.64) return !h.shut && Math.abs(a - h.da) < .34; if (Math.abs(a) > h.hw - r || b < -h.D + r) return false; for (const [a0, a1, b0, b1] of h.rects) if (a > a0 - r && a < a1 + r && b > b0 - r && b < b1 + r) return false; return true }
 mesh() { const h = hole, c = this.cur; c.na = Math.ceil((h.hw * 2 + 1) / CELL); c.nb = Math.ceil((h.D + OUT) / CELL); c.grid = new Uint8Array(c.na * c.nb); for (let j = 0; j < c.nb; j++) for (let i = 0; i < c.na; i++) c.grid[j * c.na + i] = this.free(...this.mid(i, j)) ? 1 : 0; c.fields = new Map }
 mid(i, j) { return [-hole.hw - .5 + (i + .5) * CELL, -hole.D + (j + .5) * CELL] }
 cell(a, b) { const c = this.cur, i0 = Math.floor((a + hole.hw + .5) / CELL), j0 = Math.floor((b + hole.D) / CELL); let best = -1, m = 1e9; for (let r = 0; r < 5 && best < 0; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= c.na || j >= c.nb || !c.grid[j * c.na + i]) continue; const [x, y] = this.mid(i, j), d = Math.hypot(x - a, y - b); if (d < m) { m = d; best = j * c.na + i } } return best }
 // distanțele tuturor locurilor până la țintă (se țin minte cât timp magazinul e deschis)
 field(k) { const c = this.cur; let f = c.fields.get(k); if (f) return f; if (c.fields.size > 60) c.fields.clear(); f = new Uint16Array(c.grid.length).fill(65535); f[k] = 0; const Q = [k], n = c.na; for (let q = 0; q < Q.length; q++) { const u = Q[q], i = u % n; for (const [di, dj, w] of STEPS) { const v = u + di + dj * n; if (i + di < 0 || i + di >= n || v < 0 || v >= f.length || !c.grid[v] || di && dj && !(c.grid[u + di] && c.grid[u + dj * n]) || f[v] <= f[u] + w) continue; f[v] = f[u] + w; Q.push(v) } } c.fields.set(k, f); return f }
 clearLine(a0, b0, a1, b1) { const n = Math.ceil(Math.hypot(a1 - a0, b1 - b0) / .1); for (let i = 1; i < n; i++) if (!this.free(a0 + (a1 - a0) * i / n, b0 + (b1 - b0) * i / n, .27)) return false; return true }
 // următorul punct de pe drumul de la p la g, dacă drumul trece prin magazin; altfel null
 path(p, g) {
  if (!hole.on) return null; const [a, b] = this.loc(p), [ga, gb] = this.loc(g), near = b < OUT && Math.abs(a) < hole.hw + .5 && b > -hole.D - .4, gin = b => b < .32, G = gin(gb) && Math.abs(ga) < hole.hw + .5 && gb > -hole.D - .4, I = near && gin(b); if (!G && !I || hole.shut && !I) return null; const W = this.cur.W;
  if (!near) return W(hole.da, 1.1); const [ta, tb] = G ? [ga, gb] : [hole.da, 1.1], k = this.cell(ta, tb), u0 = this.cell(a, b); if (k < 0 || u0 < 0) return null; if (this.clearLine(a, b, ta, tb)) return W(ta, tb);
  const f = this.field(k), n = this.cur.na; let u = u0, best = u0; for (let s = 0; s < 9 && f[u]; s++) { let m = f[u], v = u; for (const [di, dj] of STEPS) { const w = u + di + dj * n; if (u % n + di >= 0 && u % n + di < n && w >= 0 && w < f.length && f[w] < m && (!di || !dj || this.cur.grid[u + di] && this.cur.grid[u + dj * n])) { m = f[w]; v = w } } if (v == u) break; u = v; const [x, y] = this.mid(u % n, u / n | 0); if (s < 1 || this.clearLine(a, b, x, y)) best = u; else break }
  return W(...this.mid(best % n, best / n | 0)) }
 // un perete între doi oameni: unul e în magazin, celălalt afară, fără să fie amândoi la ușă
 apart(p, q) { if (!hole.on) return false; const i = this.inside(p); if (i == this.inside(q)) return false; const [a, b] = this.loc(i ? q : p), [a2, b2] = this.loc(i ? p : q); return !(Math.abs(a - hole.da) < .9 && b < 1.4 && Math.abs(a2 - hole.da) < .9 && b2 > -1.6) }
 outside(b = 1.1, da = 0) { return this.cur.W(hole.da + da, b) }

 // ---------- clienți ----------
 // la construirea încăperii, câțiva sunt deja înăuntru
 settle() { const c = this.cur; if (!this.open) return; for (let i = 0, n = Math.round(c.cap * .7); i < n; i++) { const p = this.host.take(); if (!p) return; p.sh = {t: 'raft', n: 1 + Math.floor(Math.random() * 3), w: 0}; this.plan(p); const g = this.goal(p) || this.cur.W(hole.da, -1.5); this.host.place(p, g.x, g.z); if (p.sh.seat) p.sh.sit = 1 } }
 clients() { return this.host.peds.filter(p => p.sh) }
 taken_(k, v, me) { return this.host.peds.some(p => p !== me && p.sh && p.sh[k] === v) }
 // hotărăște ce face mai departe un client
 plan(p) {
  const c = this.cur, s = p.sh; s.spot = s.seat = null; s.w = 0; const eats = c.kind == 'cafea' || c.kind == 'mancare'; if (!this.open || s.n <= 0 && s.paid && !(eats && !s.ate)) { s.t = 'iese'; return }
  const seat = f => { const l = c.seats.filter(q => f(q) && !this.taken_('seat', q, p)); if (!l.length) return false; s.seat = pick(l); s.t = 'loc'; s.dur = 14 + Math.random() * 26; return true };
  if (c.kind == 'pacanele') { s.paid = 1; if (s.n-- > 0 && seat(() => true)) return; s.t = 'iese'; return }
  if (c.kind == 'frizer' && !s.paid) { if (seat(q => q.hair)) { s.paid = 1; s.n = 0; return } if (seat(q => q.wait)) { s.dur = 8; return } s.t = 'iese'; return }
  if (c.kind == 'birou' && !s.paid && s.n > 0) { s.n = 0; if (seat(q => q.wait)) { s.dur = 5 + Math.random() * 8; return } }
  if (s.n > 0 && c.spots.length) { const l = c.spots.filter(q => { if (this.taken_('spot', q, p)) return false; const w = c.W(q.a, q.b), m = this.pl; return !m || Math.hypot(w.x - m.x, w.z - m.z) > .9 }); s.n--; if (l.length) { s.spot = pick(l); s.t = 'raft'; s.dur = 3 + Math.random() * 7; return } }
  s.n = 0; if (!s.paid) { if (c.queue.length && this.clients().filter(q => q !== p && q.sh.t == 'coada').length < c.queue.length) { s.t = 'coada'; s.at = performance.now() + Math.random(); s.dur = 3 + Math.random() * 3; return } s.t = 'iese'; return }
  if (eats && !s.ate) { s.ate = 1; if (seat(() => true)) return } s.t = 'iese' }
 goal(p) { const c = this.cur, s = p.sh; if (s.t == 'coada') { const i = this.clients().filter(q => q.sh.t == 'coada' && q.sh.at < s.at).length, q = c.queue[Math.min(i, c.queue.length - 1)]; s.i = i; return c.W(q.a, q.b) } if (s.t == 'raft' && s.spot) return c.W(s.spot.a, s.spot.b); if (s.t == 'loc') return c.W(...s.seat.ap); return this.outside(1.2) }
 quit(p) { p.sh = null; p.a.sit = 0; p.p.y = 0; p.grab = null }
 // un pas pentru un client; întoarce viteza cu care merge
 step(p, dt, face) {
  const c = this.cur, s = p.sh; if (!c) { this.quit(p); return 0 } const turn = (fa, fb) => { const q = c.W(fa, fb), o = c.W(0, 0), y = Math.atan2(q.x - o.x, q.z - o.z); p.yaw += wrap(y - p.yaw) * Math.min(1, dt * 6) };
  // stă pe scaun: se așază, stă cât vrea, se ridică
  if (s.sit) { const up = s.w > s.dur, q = s.seat, A = c.W(...q.ap), B = c.W(q.a, q.b), t = p.a.sit; s.w += dt; p.a.sit = Math.max(0, Math.min(1, t + (up ? -dt : dt) * 1.7)); const k = p.a.sit * p.a.sit * (3 - 2 * p.a.sit); p.p.set(A.x + (B.x - A.x) * k, k * (q.y - .45), A.z + (B.z - A.z) * k); turn(q.fa, q.fb); if (up && !p.a.sit) { s.sit = 0; p.p.y = 0; this.plan(p) } return 0 }
  const g = this.goal(p), d = Math.hypot(g.x - p.p.x, g.z - p.p.z); s.walk = (s.walk || 0) + dt;
  if (d > .16 && s.walk < 30) { const w = this.path(p.p, g) || g, dx = w.x - p.p.x, dz = w.z - p.p.z, l = Math.hypot(dx, dz) || 1, v = Math.min(1.35, Math.max(.35, d * 2.2)); p.yaw += wrap(Math.atan2(dx, dz) - p.yaw) * Math.min(1, dt * 7); p.p.x += dx / l * Math.min(l, v * dt); p.p.z += dz / l * Math.min(l, v * dt); return v }
  if (d > .6) { c.stuck = (c.stuck || 0) + 1; s.walk = 0; if (this.inside(p.p) && s.t != 'iese') { s.t = 'iese'; s.paid = 1; s.n = 0 } else { this.quit(p); this.host.street(p) } return 0 } // n-a găsit drumul: renunță
  s.walk = 0; s.w += dt; p.grab = null;
  if (s.t == 'loc') { s.sit = 1; s.w = 0; return 0 }
  if (s.t == 'raft') { const q = s.spot; if (!q) { this.plan(p); return 0 } turn(q.fa, q.fb); const u = s.w % 3.4; if (u > 1 && u < 2.3) p.grab = [c.W(q.a + q.fa * .55, q.b + q.fb * .55), 1.25, Math.min(1, Math.min(u - 1, 2.3 - u) * 3)] }
  if (s.t == 'coada') { turn(0, -1); if (s.i) s.w = 0; else { if (s.w > 1 && s.w < 2.2) p.grab = [c.W(c.queue[0].a, c.queue[0].b - .6), 1.12, Math.min(1, Math.min(s.w - 1, 2.2 - s.w) * 3)]; if (face && c.talk <= 0 && s.w > .8) { c.talk = 16 + Math.random() * 14; this.host.shout(pick(TALK[c.kind])) } } if (s.w > s.dur) { s.paid = 1; c.sold = (c.sold || 0) + 1 } }
  if (s.t == 'iese') { this.quit(p); this.host.street(p); return 0 }
  if (s.w > s.dur) this.plan(p); return 0 }
 // trecătorii de pe trotuar intră când e loc
 lure(dt) { const c = this.cur; if (!this.open || (c.next -= dt) > 0) return; c.next = 5 + Math.random() * 9; if (this.clients().length >= c.cap) return; let b = null, m = 24; for (const p of this.host.peds) { if (p.off || p.cop || p.sh || p.down > 0 || p.flee > 0 || p.ang > 0) continue; const [a, q] = this.loc(p.p), d = Math.abs(a - hole.da) + q; if (q > .2 && q < 5.5 && d < m) { m = d; b = p } } if (b) { b.sh = {t: 'raft', n: 1 + Math.floor(Math.random() * 3), w: 0}; this.plan(b) } }
 // a văzut cineva? (vânzătorul nu te vede cât servește pe altcineva)
 get busy() { return this.clients().some(p => p.sh.t == 'coada' && !p.sh.i && p.sh.w > 0) || this.cur.kv > .1 }

 // ---------- marfa pe care o iei cu mâna ----------
 near(p, yaw) { const c = this.cur; if (!c || !this.inside(p)) return null; const sx = Math.sin(yaw), sz = Math.cos(yaw), gone = this.taken.get(c.id)?.set; let b = null, m = 1.5; for (const it of c.items) { if (gone?.has(it.i)) continue; const w = c.W(it.a, it.b), dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz); if (d > 1.05) continue; const f = (dx * sx + dz * sz) / (d || 1); if (f < .45) continue; const q = d + (1 - f) * .8 + Math.abs(it.y - 1.1) * .35; if (q < m) { m = q; b = it } } return b }
 take(it, time) { const c = this.cur; let t = this.taken.get(c.id); if (!t) this.taken.set(c.id, t = {set: new Set}); t.t = time + RESTOCK; t.set.add(it.i); this.hide(it); const w = c.W(it.a, it.b); return {x: w.x, y: it.y + .08, z: w.z} }
 hide(it) { const a = this.stock.geometry.attributes.position; for (let i = it.v0 + 1; i < it.v1; i++) a.setXYZ(i, a.getX(it.v0), a.getY(it.v0), a.getZ(it.v0)); a.needsUpdate = true }

 // ---------- alege magazinul apropiat; schimbă numai când altul e clar mai aproape ----------
 update(dt, p, time) {
  const c0 = this.cur; this.pl = p; this.t = (this.t || 0) - dt; if (this.t <= 0) { this.t = .25; for (const [k, v] of this.taken) if (time > v.t && k != c0?.id) this.taken.delete(k); for (const [k, v] of this.broken) if (time > v + RESTOCK && k != c0?.id) this.broken.delete(k); const d = s => Math.hypot(s.x - p.x, s.z - p.z); let b = null, m = 17; if (!this.inside(p)) { for (const s of shopsNear(p.x, p.z)) { const q = d(s); if (q < m) { m = q; b = s } } if (c0 && (!b || b !== c0.s && d(c0.s) < m + 2.5) && d(c0.s) < 21) b = c0.s; if (b !== (c0?.s ?? null)) { if (b) this.build(b); else this.clear() } } }
  const c = this.cur; if (!c) return; const inn = this.inside(p); c.talk -= dt;
  // ora s-a schimbat: închide abia după ce iese toată lumea
  const want = this.open ? UP : c.brk ? 2.12 : 0; if (want != c.to) { if (want) this.state(); else { for (const q of this.clients()) if (!q.sh.sit && q.sh.t != 'iese') { q.sh.t = 'iese'; q.sh.spot = q.sh.seat = null } else if (q.sh.sit) q.sh.dur = 0; if (inn && !c.bye) { c.bye = 1; this.host.shout(c.who + ': Închidem! Pe mâine.') } c.wait = (c.wait || 0) + dt; const [a, b] = this.loc(p); if (!inn && !(Math.abs(a - hole.da) < 1.1 && b < 1) && (c.wait > 25 || !this.clients().some(q => this.inside(q.p)))) { for (const q of this.clients()) if (this.inside(q.p)) this.host.off(q); c.bye = c.wait = 0; this.state() } } }
  if (c.y != c.to) c.y = c.y < c.to ? Math.min(c.to, c.y + dt * 1.6) : Math.max(c.to, c.y - dt * 1.6); c.jolt = Math.max(0, (c.jolt || 0) - dt); this.door.visible = c.y < UP - .01; { const k = Math.max(.01, 1 - c.y / TOP); this.door.scale.y = k; this.door.position.y = TOP * (1 - k) + (c.jolt ? Math.sin(c.jolt * 90) * .02 : 0); this.note.visible = c.y < .3; this.hello.visible = this.open } // se strânge în sus, sub firmă
  this.g.visible = c.y > .01;
  c.alarm = Math.max(0, c.alarm - dt); const red = c.alarm > 0; this.lamp.color.setHex(red ? 0xff2a1a : c.kind == 'pacanele' ? 0xff9ad0 : c.kind == 'farmacie' || c.kind == 'market' ? 0xf4fbff : 0xffdcae); this.lamp.intensity = hole.shut && !c.y ? 0 : this.open || c.y > 2.2 ? 7.5 : red ? 5 * (Math.sin(time * 9) > 0 ? 1 : .15) : 1.2; this.m.glow.color.setScalar(this.open ? 1 : .12);
  if (c.keeper.root.visible) this.serve(dt, p); this.lure(dt) }
 // vânzătorul stă la tejghea; frizerul merge la scaunul unde are client
 serve(dt, p) { const c = this.cur, k = c.keeper, q = k.root.position, cl = c.kind == 'frizer' && !this.atDesk(p) && this.clients().find(u => u.sh.sit && u.sh.seat.hair && u.sh.w < u.sh.dur), g = cl ? c.W(...cl.sh.seat.hair) : c.home, d = Math.hypot(g.x - q.x, g.z - q.z); let v = 0, yaw = c.yaw;
  if (d > .12) { const w = this.path(q, g) || g, dx = w.x - q.x, dz = w.z - q.z, l = Math.hypot(dx, dz) || 1; v = Math.min(1.4, .3 + d * 2); q.x += dx / l * Math.min(l, v * dt); q.z += dz / l * Math.min(l, v * dt); yaw = Math.atan2(dx, dz) } else { const f = cl ? cl.p : this.clients().find(u => u.sh.t == 'coada' && !u.sh.i)?.p, P = Math.hypot(p.x - q.x, p.z - q.z) < 3 || !f ? p : f, dx = P.x - q.x, dz = P.z - q.z; if (Math.hypot(dx, dz) < 5) yaw = Math.atan2(dx, dz); if (cl) yaw = Math.atan2(cl.p.x - q.x, cl.p.z - q.z) }
  c.kv = v; k.root.rotation.y += wrap(yaw - k.root.rotation.y) * Math.min(1, dt * 7); k.lod(Math.hypot(p.x - q.x, p.z - q.z)); k.update(dt, v); if (cl && !v) k.reach(V.set(cl.p.x + Math.sin(this.lamp.position.x + performance.now() * .004) * .05, 1.36 + Math.sin(performance.now() * .006) * .04, cl.p.z), .9) }
 closed(time) { const t = this.robbed.get(this.cur?.id); return t != null && time < t }
 atDesk(p) { const c = this.cur; return !!c && Math.hypot(p.x - c.desk.x, p.z - c.desk.z) < 1.15 }
 atSlot(p) { const c = this.cur; if (!c || c.kind != 'pacanele') return false; const i = c.slots.findIndex(q => Math.hypot(p.x - q.x, p.z - q.z) < .95); return i >= 0 && !c.seats.some(q => q.slot == i && this.taken_('seat', q)) }
}
const V = new T.Vector3, STEPS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
