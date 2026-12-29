// Marfa din magazine: ce se vinde, ce formă are și cât costă. Etichetele sunt desenate o singură dată, într-o planșă comună,
// iar toate mărcile sunt inventate. Un produs nou: o linie în lista magazinului și, dacă are etichetă, una în LABELS.
import * as T from 'three';

// ---------- etichete ----------
const LABELS = {
 apa: ['APĂ', 'de munte', '#0f7ab0', '#fff'], lapte: ['LAPTE', '3,5%', '#f4f4f0', '#1d4fa0'], suc: ['VIFOR', 'suc de vișine', '#a80f2a', '#ffe'], bere: ['DÂMBO', 'bere blondă', '#1f5a34', '#ffd98a'],
 cola: ['BUZZ', 'cola', '#5a0c10', '#fff'], zacusca: ['ZACUSCĂ', 'ca la țară', '#b5401c', '#ffe9b0'], gem: ['GEM', 'de caise', '#e08a1a', '#3a1a08'], muraturi: ['MURĂTURI', 'în saramură', '#dfe8c8', '#2f5a1c'],
 cafea: ['NEAGRA', 'cafea tare', '#2a1810', '#e8c48a'], biscuiti: ['BISCUIȚI', 'cu unt', '#e8b83a', '#6a1a10'], cereale: ['CROC', 'fulgi', '#f2d21a', '#a01818'], malai: ['MĂLAI', 'extra', '#f0c84a', '#3a5a1a'],
 orez: ['OREZ', 'bob lung', '#e9efe9', '#1a6a6a'], cips: ['FOȘNET', 'cu sare', '#d8301c', '#ffe14a'], napolitane: ['ILEANA', 'napolitane', '#4a1c10', '#ffcf9a'], detergent: ['SCLIPICI', 'automat', '#2a6ad8', '#fff'],
 conserva: ['FASOLE', 'cu ciolan', '#8a2f1c', '#ffe9b0'], ton: ['TON', 'bucăți', '#12507a', '#fff'], ceai: ['CEAI', 'de tei', '#3a7a3a', '#fff'],
 vitamine: ['VITA C', '1000 mg', '#f08a1a', '#fff'], sirop: ['SIROP', 'de tuse', '#e8f2ee', '#0a7a4c'], raceala: ['RĂCEFIX', '20 plicuri', '#1aa06a', '#fff'], crema: ['CREMĂ', 'de mâini', '#f4e4ec', '#a83a6a'],
 plasturi: ['PLASTURI', '24 buc.', '#f2e2c8', '#b03a2a'], sampon: ['ȘAMPON', 'urzică', '#4a9a5a', '#fff'], pasta: ['DINȚI', 'pastă', '#e8f4fa', '#1a5aa0'],
 vin: ['CRAMA 7', 'roșu sec', '#efe6d2', '#5a0f1c'], palinca: ['PĂLINCĂ', '52°', '#f4efe0', '#30343a'], sirop2: ['SOC', 'sirop', '#f0f4d8', '#4a6a1a'],
 carte1: ['STRADA', 'roman', '#16324a', '#ffd98a'], carte2: ['TEII', 'poezii', '#7a8a3a', '#fff'], carte3: ['PRAF', 'nuvele', '#b04a2a', '#fff'], carte4: ['HARTA', 'atlas', '#d8c8a0', '#2a2a2a'], carte5: ['BUFNIȚA', 'polițist', '#1c1c22', '#e84a3a'], carte6: ['ABC', 'pentru copii', '#ffd21a', '#c02a2a'],
 cutie: ['PASUL', 'mărimea 42', '#c9a878', '#3a2414'], ecran: ['', '', '#0c1418', '#3a5a6a'], pizza: ['PIZZA', 'Cișmigiu', '#f0e6d0', '#126b3a']};
const NAMES = Object.keys(LABELS), COLS = 8, WHITE = NAMES.length;
export function labelTexture() {
 const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle';
 const fit = (t, y, s, w = 114) => { do x.font = `700 ${s}px "Barlow Condensed",sans-serif`; while (x.measureText(t).width > w && s-- > 8); x.fillText(t, 0, y) };
 NAMES.forEach((k, i) => { const [a, b, bg, fg] = LABELS[k]; x.save(); x.translate(i % COLS * 128 + 64, (i / COLS | 0) * 128 + 64); x.fillStyle = bg; x.fillRect(-64, -64, 128, 128); x.fillStyle = fg; x.globalAlpha = .9; x.fillRect(-64, -50, 128, 4); x.fillRect(-64, 46, 128, 4); x.globalAlpha = 1; fit(a, -8, 46); fit(b, 27, 24); x.restore() });
 const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }
const tile = k => { const i = k == null ? WHITE : NAMES.indexOf(k); return [i % COLS / 8, 1 - ((i / COLS | 0) + 1) / 8] };

// ---------- geometrie ----------
// Adună forme simple într-un singur obiect. Coordonate locale: a = de-a lungul fațadei, y = sus, b = spre stradă.
const col = c => c instanceof T.Color ? c : new T.Color(c);
const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export class Shape {
 constructor(place, seg = 8) { this.place = place; this.seg = seg; this.p = []; this.n = []; this.c = []; this.u = []; this.i = [] }
 get count() { return this.p.length / 3 }
 vert(a, y, b, na, ny, nb, c, u, v) { const [x, z] = this.place(a, b), [nx, nz] = this.place(na, nb, 1); this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c.r, c.g, c.b); this.u.push(u, v) }
 // cutie; `lab` pune eticheta pe fața dinspre (fa, fb)
 box(a, b, y, w, d, h, c, lab, fa = 0, fb = 1) {
  c = col(c); const W0 = tile(null);
  for (const [i, j, l] of FACES) {
   const u = i ? [0, 0, -i] : l ? [l, 0, 0] : [1, 0, 0], q = j ? [0, 0, -j] : [0, 1, 0], s = this.count, front = lab && i == fa && l == fb && !j, k = front ? tile(lab) : W0, cc = front ? WHITE_C : c;
   for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.vert(a + (i + u[0] * e + q[0] * f) * w / 2, y + h / 2 + (j + u[1] * e + q[1] * f) * h / 2, b + (l + u[2] * e + q[2] * f) * d / 2, i, j, l, cc, this.flat ? (a + (i + u[0] * e + q[0] * f) * w / 2) / 1.6 : k[0] + (.5 + e * .48) / 8, this.flat ? (b + (l + u[2] * e + q[2] * f) * d / 2) / 1.6 : k[1] + (.5 + f * .48) / 8);
   this.i.push(s, s + 1, s + 2, s, s + 2, s + 3) } }
 // corp de rotație: prof = [[rază, înălțime], …] de jos în sus; eticheta stă pe segmentul `band`
 lathe(a, b, y, prof, c, lab, band = -1, fa = 0, fb = 1, seg = this.seg, sq = 1) {
  c = col(c); const W0 = tile(null), k = lab ? tile(lab) : W0, t0 = Math.atan2(fb, fa);
  for (let r = 0; r < prof.length - 1; r++) {
   const [r0, y0] = prof[r], [r1, y1, c1] = prof[r + 1], l = Math.hypot(y1 - y0, r0 - r1) || 1, nr = (y1 - y0) / l, ny = (r0 - r1) / l, s = this.count, L = lab && r == band, cc = L ? WHITE_C : c1 ? col(c1) : c;
   for (let i = 0; i <= seg; i++) { const t = t0 - i / seg * 6.28318 + Math.PI, x = Math.cos(t), z = Math.sin(t), v = .5 - Math.sin(t - t0) * .48, h = L ? [k[0] + v / 8, k[1] + .02 / 8, k[1] + .98 / 8] : [W0[0] + .06, W0[1] + .06, W0[1] + .06];
    this.vert(a + x * r0, y + y0, b + z * r0 * sq, x * nr, ny, z * nr, cc, h[0], h[1]); this.vert(a + x * r1, y + y1, b + z * r1 * sq, x * nr, ny, z * nr, cc, h[0], h[2]) }
   for (let i = 0; i < seg; i++) { const q = s + i * 2; this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) } } }
 // siluetă [[lungime, înălțime], …] în sens trigonometric, cu grosime; (da, db) = direcția lungimii
 cut(a, b, y, pts, th, c, da = 1, db = 0) {
  c = col(c); const W0 = tile(null), U = W0[0] + .06, V = W0[1] + .06, na = -db, nb = da, tri = T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(...p)), []);
  for (const s of [1, -1]) { const k = this.count; for (const [u, v] of pts) this.vert(a + da * u + na * s * th / 2, y + v, b + db * u + nb * s * th / 2, na * s, 0, nb * s, c, U, V); for (const [i, j, l] of tri) this.i.push(k + i, k + (s > 0 ? j : l), k + (s > 0 ? l : j)) }
  pts.forEach(([u, v], i) => { const [w, z] = pts[(i + 1) % pts.length], l = Math.hypot(w - u, z - v) || 1, nu = (z - v) / l, nv = -(w - u) / l, k = this.count; for (const [p, q, s] of [[u, v, -1], [u, v, 1], [w, z, 1], [w, z, -1]]) this.vert(a + da * p + na * s * th / 2, y + q, b + db * p + nb * s * th / 2, da * nu, nv, db * nu, c, U, V); this.i.push(k, k + 2, k + 1, k, k + 3, k + 2) }) }
 // dreptunghi cu imagine; r = [u0, v0, u1, v1]
 quad(a, b, y, w, h, r, fa = 0, fb = 1) { const s = this.count, da = fb, db = -fa; for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.vert(a + da * e * w / 2, y + f * h / 2, b + db * e * w / 2, fa, 0, fb, WHITE_C, e < 0 ? r[0] : r[2], f < 0 ? r[1] : r[3]); this.i.push(s, s + 1, s + 2, s, s + 2, s + 3) }
 mesh(mat) { const g = new T.BufferGeometry; for (const [n, d, k] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(d), k)); g.setIndex(new T.BufferAttribute(this.count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return new T.Mesh(g, mat) }
}
const WHITE_C = new T.Color('#fff');

// ---------- formele produselor ----------
// f(s, a, b, y, c, lab, fa, fb): (fa, fb) = încotro e întors raftul
const SHAPES = {
 sticla: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.036, 0], [.04, .02], [.04, .06], [.04, .17], [.034, .2], [.013, .24], [.013, .285], [.016, .285, '#e8e4d8'], [.016, .305, '#e8e4d8'], [0, .305, '#e8e4d8']], c, l, 2, fa, fb),
 pet: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.034, 0], [.04, .03], [.037, .1], [.04, .11], [.04, .2], [.037, .22], [.016, .275], [.017, .278, '#2a62c8'], [.017, .3, '#2a62c8'], [0, .3, '#2a62c8']], c, l, 3, fa, fb),
 borcan: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.036, 0], [.042, .012], [.042, .03], [.042, .095], [.036, .115], [.039, .116, '#c8cacc'], [.039, .135, '#c8cacc'], [0, .136, '#c8cacc']], c, l, 2, fa, fb),
 doza: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.026, 0], [.033, .01], [.033, .11], [.027, .12, '#c8cacc'], [0, .117, '#b8babc']], c, l, 1, fa, fb),
 conserva: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.042, 0], [.042, .008], [.042, .092], [.043, .1, '#c8cacc'], [0, .098, '#b8babc']], c, l, 1, fa, fb),
 flacon: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.034, 0], [.036, .015], [.036, .13], [.02, .15], [.02, .155, '#e8e8ea'], [.02, .18, '#e8e8ea'], [0, .18, '#e8e8ea']], c, l, 1, fa, fb),
 cutie: (s, a, b, y, c, l, fa, fb) => s.box(a, b, y, fa ? .07 : .13, fa ? .13 : .07, .2, c, l, fa, fb),
 cutiuta: (s, a, b, y, c, l, fa, fb) => s.box(a, b, y, fa ? .045 : .11, fa ? .11 : .045, .085, c, l, fa, fb),
 brick: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y, .072, .072, .19, c, l, fa, fb); s.lathe(a, b, y + .19, [[.05, 0], [.012, .035]], c, null, -1, .7, .7, 4) },
 punga: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y + .02, fa ? .055 : .14, fa ? .14 : .055, .17, c, l, fa, fb); s.box(a, b, y, fa ? .035 : .145, fa ? .145 : .035, .215, c) },
 sac: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y, fa ? .09 : .2, fa ? .2 : .09, .27, c, l, fa, fb); s.box(a, b, y + .27, fa ? .04 : .19, fa ? .19 : .04, .03, c) },
 carte: (s, a, b, y, c, l, fa, fb) => { s.box(a - fa * .03, b - fb * .03, y, fa ? .025 : .14, fa ? .14 : .025, .21, c, l, fa, fb); s.box(a - fa * .046, b - fb * .046, y + .005, fa ? .012 : .13, fa ? .13 : .012, .2, '#efe8d8'); s.box(a - fa * .054, b - fb * .054, y, fa ? .005 : .14, fa ? .14 : .005, .21, c) },
 cotoare: (s, a, b, y, c, l, fa, fb) => { for (let i = 0; i < 5; i++) { const h = .17 + (i * 37 % 5) * .013, o = (i - 2) * .03, k = ['#7a1f1a', '#1d3f5c', '#c9a23a', '#3a5a32', '#e2dac6'][Math.abs(i + Math.round((a + b) * 23)) % 5]; s.box(a + (fa ? 0 : o), b + (fa ? o : 0), y, fa ? .13 : .026, fa ? .026 : .13, h, k); s.box(a + (fa ? .001 * fa : o), b + (fa ? o : .001 * fb), y + h * .72, fa ? .131 : .0262, fa ? .0262 : .131, .012, '#e8c86a') } },
 pantof: (s, a, b, y, c, l, fa, fb) => { for (const o of [-.055, .055]) { const A = a + (fa ? 0 : o), B = b + (fa ? o : 0); s.cut(A, B, y, [[-.13, 0], [.13, 0], [.135, .022], [-.135, .022]], .078, '#1c1a18', fa, fb); s.cut(A, B, y + .022, [[-.13, 0], [.13, 0], [.128, .03], [.09, .05], [.03, .075], [-.02, .095], [-.03, .085], [-.11, .095], [-.128, .09]], .07, c, fa, fb) } },
 ghete: (s, a, b, y, c, l, fa, fb) => { for (const o of [-.055, .055]) { const A = a + (fa ? 0 : o), B = b + (fa ? o : 0); s.cut(A, B, y, [[-.13, 0], [.13, 0], [.135, .03], [-.135, .03]], .08, '#c8b090', fa, fb); s.cut(A, B, y + .03, [[-.128, 0], [.13, 0], [.128, .035], [.08, .062], [.01, .1], [0, .19], [-.12, .19]], .072, c, fa, fb) } },
 ochelari: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y, fa ? .05 : .16, fa ? .16 : .05, .02, '#d8d2c4'); const g = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .785) * .03, Math.sin(i * .785) * .024]); for (const o of [-.036, .036]) { const A = a + (fa ? 0 : o), B = b + (fa ? o : 0); s.cut(A, B, y + .06, g, .006, c, fa ? 0 : 1, fa ? 1 : 0); s.cut(A + fa * .002, B + fb * .002, y + .06, g.map(q => [q[0] * .82, q[1] * .82]), .006, '#5a7a8a', fa ? 0 : 1, fa ? 1 : 0) } s.box(a, b, y + .062, fa ? .006 : .02, fa ? .02 : .006, .006, c) },
 pulover: (s, a, b, y, c) => { for (let i = 0; i < 3; i++) { s.box(a, b, y + i * .062, .29, .29, .05, c); s.box(a, b, y + i * .062 + .008, .3, .3, .034, c) } },
 televizor: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y + .03, fa ? .05 : .42, fa ? .42 : .05, .27, '#17181a', 'ecran', fa, fb); s.box(a, b, y, fa ? .13 : .2, fa ? .2 : .13, .015, '#17181a'); s.box(a, b, y, .03, .03, .05, '#17181a') },
 casetofon: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y, fa ? .12 : .4, fa ? .4 : .12, .2, c); for (const o of [-.12, .12]) s.box(a + (fa ? fa * .062 : o), b + (fa ? o : fb * .062), y + .04, fa ? .01 : .13, fa ? .13 : .01, .12, '#1a1a1c'); s.box(a + fa * .062, b + fb * .062, y + .08, fa ? .01 : .08, fa ? .08 : .01, .05, '#cfd4d6'); s.box(a, b, y + .24, fa ? .02 : .34, fa ? .34 : .02, .015, '#2a2a2c'); for (const o of [-.16, .16]) s.box(a + (fa ? 0 : o), b + (fa ? o : 0), y + .2, .015, .015, .045, '#2a2a2c') },
 ceas: (s, a, b, y, c, l, fa, fb) => { s.lathe(a, b, y, [[.05, 0], [.045, .03], [.022, .05], [.022, .1], [0, .1]], '#2a2430'); s.cut(a + fa * .028, b + fb * .028, y + .075, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .785) * .028, Math.sin(i * .785) * .028]), .012, c, fa ? 0 : 1, fa ? 1 : 0); s.cut(a + fa * .034, b + fb * .034, y + .075, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .785) * .021, Math.sin(i * .785) * .021]), .006, '#f4f0e4', fa ? 0 : 1, fa ? 1 : 0); s.box(a, b, y + .02, fa ? .046 : .02, fa ? .02 : .046, .1, '#3a2418') },
 pendula: (s, a, b, y, c, l, fa, fb) => { s.box(a, b, y, fa ? .1 : .2, fa ? .2 : .1, .24, c); s.cut(a, b, y + .24, [[-.11, 0], [.11, 0], [0, .08]], .1, c, fa ? 0 : 1, fa ? 1 : 0); s.cut(a + fa * .052, b + fb * .052, y + .15, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [Math.cos(i * .6283) * .07, Math.sin(i * .6283) * .07]), .01, '#f4efe0', fa ? 0 : 1, fa ? 1 : 0); s.box(a + fa * .06, b + fb * .06, y + .15, .008, .008, .05, '#1a1a1a') },
 bormasina: (s, a, b, y, c, l, fa, fb) => { const da = fa ? 0 : 1, db = fa ? 1 : 0; s.cut(a, b, y, [[-.05, 0], [.04, 0], [.04, .05], [.01, .06], [.02, .13], [.1, .13], [.1, .21], [-.09, .21], [-.09, .13], [-.04, .12], [-.05, .05]], .06, c, da, db); s.box(a + da * .13, b + db * .13, y + .16, fa ? .02 : .07, fa ? .07 : .02, .02, '#3a3c3e') },
 chitara: (s, a, b, y, c, l, fa, fb) => { const da = fa ? 0 : 1, db = fa ? 1 : 0; s.cut(a, b, y, [[-.06, 0], [.06, 0], [.12, .04], [.13, .12], [.08, .2], [.1, .28], [.06, .34], [-.06, .34], [-.1, .28], [-.08, .2], [-.13, .12], [-.12, .04]], .07, c, da, db); s.box(a + fa * .03, b + fb * .03, y + .3, fa ? .025 : .035, fa ? .035 : .025, .5, '#2a1a10'); s.cut(a + fa * .036, b + fb * .036, y + .2, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .785) * .034, Math.sin(i * .785) * .034]), .004, '#120c08', da, db) },
 lada: (s, a, b, y, c) => { s.box(a, b, y, .4, .3, .02, '#b08a5a'); for (const o of [-1, 1]) { s.box(a + o * .19, b, y, .015, .3, .13, '#b08a5a'); s.box(a, b + o * .145, y, .4, .012, .05, '#b08a5a'); s.box(a, b + o * .145, y + .075, .4, .012, .05, '#b08a5a') } for (let i = 0; i < 12; i++) s.lathe(a + (i % 4 - 1.5) * .09 + (i > 7 ? .02 : 0), b + ((i >> 2) - 1) * .085, y + .07 + (i * 7 % 3) * .012, [[0, 0], [.036, .018], [.043, .045], [.034, .073], [0, .085]], c, null, -1, 0, 1, 6) },
 cana: (s, a, b, y, c) => { s.lathe(a, b, y, [[.028, 0], [.038, .012], [.041, .08], [.035, .08, '#2a1810'], [0, .072, '#2a1810']], c); s.box(a + .052, b, y + .02, .025, .01, .045, c) },
 paine: (s, a, b, y, c, l, fa, fb) => s.lathe(a, b, y, [[.07, 0], [.095, .03], [.085, .07], [.045, .095], [0, .1]], c, null, -1, 0, 1, 8, 1.35),
 covrig: (s, a, b, y, c) => { for (let i = 0; i < 8; i++) { const t = i * .7854, x = Math.cos(t) * .05, z = Math.sin(t) * .05; s.lathe(a + x, b + z, y, [[0, 0], [.022, .008], [.026, .02], [.016, .036], [0, .04]], c, null, -1, 0, 1, 5) } },
 pizza: (s, a, b, y, c) => { s.lathe(a, b, y, [[.15, 0], [.165, .012, '#c98a42'], [.15, .026, '#c98a42'], [.14, .02, c], [0, .02, c]], '#c98a42', null, -1, 0, 1, 12); for (let i = 0; i < 6; i++) s.lathe(a + Math.cos(i * 2.4) * (.04 + i * .013), b + Math.sin(i * 2.4) * (.04 + i * .013), y + .02, [[.022, 0], [.02, .006], [0, .007]], i % 3 ? '#9a1f14' : '#3f6a2a', null, -1, 0, 1, 6) },
 buchet: (s, a, b, y, c) => { s.lathe(a, b, y, [[.09, 0], [.13, .3], [.12, .3, '#3a4448'], [0, .26, '#3a4448']], '#8a979c', null, -1, 0, 1, 10); for (let i = 0; i < 17; i++) { const t = i * 2.4, r = Math.sqrt(i / 17) * .17, h = .52 - r * .7 + (i * 5 % 4) * .02, x = Math.cos(t) * r, z = Math.sin(t) * r; s.box(a + x * .7, b + z * .7, y + .26, .008, .008, h - .26, '#3a6a2c'); s.lathe(a + x, b + z, y + h, [[0, 0], [.03, .012], [.046, .045], [.03, .062], [0, .055]], i % 6 == 5 ? '#4f8a3a' : c, null, -1, 0, 1, 6) } },
 ghiveci: (s, a, b, y, c) => { s.lathe(a, b, y, [[.05, 0], [.07, .1], [.076, .1], [.076, .125], [0, .115, '#2a1c12']], '#a85a34'); for (let i = 0; i < 9; i++) { const t = i * 2.4; s.cut(a + Math.cos(t) * .03, b + Math.sin(t) * .03, y + .11, [[0, 0], [.06, .07], [.1, .16], [.05, .12]], .008, i % 2 ? c : '#3a7a3a', Math.cos(t), Math.sin(t)) } }
};
// lățimea ocupată pe raft și înălțimea formei
const SIZE = {sticla: [.095, .31], pet: [.095, .3], borcan: [.1, .14], doza: [.076, .12], conserva: [.098, .1], flacon: [.085, .18], cutie: [.145, .2], cutiuta: [.125, .09], brick: [.088, .23], punga: [.16, .22], sac: [.22, .3], carte: [.165, .21], cotoare: [.165, .23], pantof: [.26, .12], ghete: [.26, .22], ochelari: [.2, .09], pulover: [.36, .2], televizor: [.5, .3], casetofon: [.46, .26], ceas: [.13, .11], pendula: [.26, .32], bormasina: [.3, .21], chitara: [.34, .8], lada: [.46, .16], cana: [.12, .08], paine: [.24, .1], covrig: [.17, .05], pizza: [.38, .04], buchet: [.4, .55], ghiveci: [.24, .28]};
export const sizeOf = k => SIZE[k.f];
export const draw = (s, k, a, b, y, fa, fb) => SHAPES[k.f](s, a, b, y, k.c, k.l, fa, fb);

// ---------- ce se vinde ----------
// n = nume, p = preț, f = formă, c = culoare, l = etichetă; hp / rep / zip = ce primești când îl cumperi
const P = (n, p, f, c, l, x = {}) => ({n, p, f, c, l, ...x});
const DRINKS = [P('apă de munte', 4, 'pet', '#a8d4e4', 'apa', {hp: 8}), P('suc de vișine', 7, 'pet', '#7a0f24', 'suc', {hp: 10}), P('cola Buzz', 6, 'doza', '#5a0c10', 'cola', {hp: 6, zip: 15}), P('bere blondă', 6, 'sticla', '#2f5a2a', 'bere', {hp: 6}), P('lapte', 9, 'brick', '#f4f4f0', 'lapte', {hp: 14})];
export const STOCK = {
 bauturi: DRINKS,
 market: [P('zacuscă', 14, 'borcan', '#b5401c', 'zacusca', {hp: 18}), P('gem de caise', 12, 'borcan', '#d87a14', 'gem', {hp: 14}), P('murături', 13, 'borcan', '#8a9a3a', 'muraturi', {hp: 10}), P('biscuiți', 5, 'punga', '#e8b83a', 'biscuiti', {hp: 10}), P('cafea', 24, 'cutie', '#2a1810', 'cafea', {zip: 45}), P('fulgi', 15, 'cutie', '#f2d21a', 'cereale', {hp: 15}), P('mălai', 6, 'sac', '#f0c84a', 'malai', {hp: 6}), P('orez', 9, 'sac', '#e9efe9', 'orez', {hp: 6}), P('cipsuri', 8, 'punga', '#d8301c', 'cips', {hp: 9}), P('napolitane', 4, 'cutiuta', '#4a1c10', 'napolitane', {hp: 8}), P('detergent', 32, 'sac', '#2a6ad8', 'detergent', {rep: 1}), P('fasole cu ciolan', 11, 'conserva', '#8a2f1c', 'conserva', {hp: 16}), P('conservă de ton', 10, 'conserva', '#12507a', 'ton', {hp: 14}), P('ceai de tei', 9, 'cutiuta', '#3a7a3a', 'ceai', {hp: 10})],
 fructe: [P('o ladă de mere', 18, 'lada', '#b8281c', null, {hp: 30}), P('o ladă de portocale', 22, 'lada', '#e8851a', null, {hp: 32}), P('o ladă de roșii', 20, 'lada', '#d0301c', null, {hp: 28}), P('o ladă de cartofi', 12, 'lada', '#a88850', null, {hp: 14})],
 farmacie: [P('vitamina C', 22, 'flacon', '#f08a1a', 'vitamine', {hp: 25}), P('sirop de tuse', 26, 'flacon', '#6a3a1a', 'sirop', {hp: 30}), P('plicuri Răcefix', 28, 'cutiuta', '#1aa06a', 'raceala', {hp: 35}), P('cremă de mâini', 18, 'cutiuta', '#f4e4ec', 'crema', {hp: 8}), P('plasturi', 9, 'cutiuta', '#f2e2c8', 'plasturi', {hp: 20}), P('șampon de urzică', 21, 'flacon', '#4a9a5a', 'sampon', {rep: 1}), P('pastă de dinți', 11, 'cutiuta', '#e8f4fa', 'pasta', {rep: 1})],
 carti: [P('romanul „Strada”', 35, 'carte', '#16324a', 'carte1', {rep: 1}), P('poeziile „Teii”', 25, 'carte', '#7a8a3a', 'carte2', {rep: 1}), P('nuvelele „Praf”', 30, 'carte', '#b04a2a', 'carte3', {rep: 1}), P('un atlas', 60, 'carte', '#d8c8a0', 'carte4', {rep: 1}), P('polițistul „Bufnița”', 28, 'carte', '#1c1c22', 'carte5', {rep: 1}), P('un abecedar', 18, 'carte', '#ffd21a', 'carte6', {rep: 1}), P('un teanc de cărți vechi', 40, 'cotoare', '#1d3f5c', null, {rep: 1}), P('o colecție legată', 90, 'cotoare', '#7a1f1a', null, {rep: 2})],
 pantofi: [P('pantofi negri', 160, 'pantof', '#1c1a1c', null, {rep: 1}), P('pantofi maro', 170, 'pantof', '#5a3018', null, {rep: 1}), P('adidași albi', 190, 'pantof', '#e8e6e0', null, {zip: 180}), P('adidași roșii', 180, 'pantof', '#b01c1c', null, {zip: 180}), P('ghete de munte', 240, 'ghete', '#7a5228', null, {zip: 120}), P('ghete negre', 220, 'ghete', '#222024', null, {zip: 120}), P('o cutie de reduceri', 80, 'cutie', '#c9a878', 'cutie', {zip: 60})],
 optica: [P('ochelari de soare', 90, 'ochelari', '#151515', null, {rep: 1}), P('ochelari rotunzi', 120, 'ochelari', '#8a6a1a', null, {rep: 1}), P('ochelari roșii', 110, 'ochelari', '#a01c2a', null, {rep: 1}), P('ochelari de citit', 70, 'ochelari', '#5a3a22', null, {rep: 1})],
 tricotaje: [P('un pulover roșu', 95, 'pulover', '#8a1c1c', null, {hp: 15}), P('un pulover verde', 95, 'pulover', '#3a5a34', null, {hp: 15}), P('un pulover bej', 85, 'pulover', '#c8b48c', null, {hp: 15}), P('un pulover bleumarin', 95, 'pulover', '#1c2a4a', null, {hp: 15}), P('un pulover muștar', 90, 'pulover', '#c08a1c', null, {hp: 15})],
 amanet: [P('un televizor', 220, 'televizor', '#17181a', null, {rep: 1}), P('un casetofon', 90, 'casetofon', '#8a8f94', null, {rep: 1}), P('un casetofon roșu', 95, 'casetofon', '#a02a22', null, {rep: 1}), P('un ceas de aur', 380, 'ceas', '#d4a62a', null, {rep: 3}), P('un ceas de argint', 190, 'ceas', '#c4c8cc', null, {rep: 2}), P('o bormașină', 110, 'bormasina', '#d8801a', null, {rep: 1}), P('o pendulă', 160, 'pendula', '#5a3218', null, {rep: 1})],
 ceasuri: [P('un ceas de aur', 380, 'ceas', '#d4a62a', null, {rep: 3}), P('un ceas de argint', 190, 'ceas', '#c4c8cc', null, {rep: 2}), P('un ceas de damă', 150, 'ceas', '#d88a8a', null, {rep: 1}), P('o pendulă', 160, 'pendula', '#5a3218', null, {rep: 1}), P('o pendulă neagră', 180, 'pendula', '#1c1814', null, {rep: 1})],
 flori: [P('trandafiri', 35, 'buchet', '#b8162c', null, {rep: 3}), P('lalele galbene', 25, 'buchet', '#f2c21a', null, {rep: 2}), P('crizanteme', 20, 'buchet', '#f4f0ea', null, {rep: 2}), P('garoafe', 18, 'buchet', '#d86aa8', null, {rep: 2}), P('iriși', 28, 'buchet', '#5a3ab0', null, {rep: 2})],
 ghivece: [P('o mușcată', 15, 'ghiveci', '#d0304a', null, {rep: 1}), P('o plantă verde', 12, 'ghiveci', '#5a9a4a', null, {rep: 1})],
 raftbar: [P('vin roșu', 38, 'sticla', '#3a0c14', 'vin', {hp: 8}), P('pălincă', 45, 'sticla', '#d8dcd4', 'palinca', {hp: 8, zip: 20}), P('bere blondă', 8, 'sticla', '#2f5a2a', 'bere', {hp: 6}), P('sirop de soc', 14, 'sticla', '#b8c06a', 'sirop2', {hp: 10})],
 rafcafea: [P('cafea boabe', 30, 'punga', '#2a1810', 'cafea', {zip: 60}), P('o cană', 16, 'cana', '#e8e0d0', null, {rep: 1}), P('o cană roșie', 16, 'cana', '#a8281c', null, {rep: 1}), P('sirop de soc', 14, 'sticla', '#b8c06a', 'sirop2', {hp: 10}), P('ceai de tei', 9, 'cutiuta', '#3a7a3a', 'ceai', {hp: 10})],
 vitrina: [P('covrigi', 3, 'covrig', '#a8601e', null, {hp: 8}), P('pâine', 6, 'paine', '#b8762e', null, {hp: 14}), P('pizza', 28, 'pizza', '#d8a03a', null, {hp: 35})]
};
