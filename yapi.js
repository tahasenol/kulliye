// Yapılar: her parça ayrı bir taş ya da levha. Parçalar yükseklik sırasıyla dizilir, inşaat bu sırayı izler.
import * as THREE from 'three';
import { YAPILAR as AD } from './veri.js';
export const TAS = 0, KURSUN = 1, ALTIN = 2, KOYU = 3, MERMER = 4, KAFES = 5, PEMBE = 6; // KAFES: altın parmaklıklı pencere, PEMBE: sıvalı duvar
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);

export class Yapi {
  constructor() { this.p = []; this.c = []; }
  /* yüz: dörtgen köşeleri; kenar uzaklığı derz gölgesi için saklanır */
  parca(yuzler, tur, y, aci) { this.p.push({ yuzler, tur, y, aci }); }
  alti(k, tur, y, puruz) {
    const o = k.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / 8), f = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].map((q, i) => {
      let v = q.map(j => k[j]); const n = v[1].clone().sub(v[0]).cross(v[3].clone().sub(v[0])); if (n.lengthSq() < 1e-9) n.copy(v[2]).sub(v[1]).cross(v[0].clone().sub(v[1])); n.normalize(); const m = v.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(.25);
      if (n.dot(m.sub(o)) < 0) { v = [v[1], v[0], v[3], v[2]]; n.negate(); } return { v, n: puruz && i === 2 ? v.map(puruz) : v.map(() => n), k: 1 };
    }); this.parca(f, tur, y, Math.atan2(o.z, o.x));
  }
  kutu(x0, x1, y0, y1, z0, z1, tur = TAS, y = y0, g = .014) { x0 += g; x1 -= g; z0 += g; z1 -= g; y1 -= g; this.alti([V(x0, y0, z1), V(x1, y0, z1), V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0)], tur, y); }
  duvar(cx, cz, w, d, y0, y1, h, u, tur = TAS, e = .5) {
    const N = Math.max(1, Math.round((y1 - y0) / h)), H = (y1 - y0) / N;
    for (let i = 0; i < N; i++) { const y = y0 + i * H, sira = (L, koy) => { const M = Math.max(1, Math.round(L / u)), W = L / M, o = i % 2 && M > 1 ? W / 2 : 0; for (let j = 0; j < M + (o ? 1 : 0); j++) { const a = Math.max(0, j * W - o), b = Math.min(L, (j + 1) * W - o); koy(a, b); } };
      for (const s of [-1, 1]) { sira(w, (a, b) => { const z = cz + s * d / 2; this.kutu(cx - w / 2 + a, cx - w / 2 + b, y, y + H, Math.min(z, z - s * e), Math.max(z, z - s * e), tur); }); sira(d - 2 * e, (a, b) => { const x = cx + s * w / 2; this.kutu(Math.min(x, x - s * e), Math.max(x, x - s * e), y, y + H, cz - d / 2 + e + a, cz - d / 2 + e + b, tur); }); } }
    this.c.push(['kutu', cx, cz, w, d, y0, y1]);
  }
  cati(cx, cz, w, d, y, h = .18, u = 1.6, tur = KURSUN) { const M = Math.max(1, Math.round(w / u)), N = Math.max(1, Math.round(d / u)); for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) this.kutu(cx - w / 2 + i * w / M, cx - w / 2 + (i + 1) * w / M, y, y + h, cz - d / 2 + j * d / N, cz - d / 2 + (j + 1) * d / N, tur); }
  /* halka: r0(y) dış yarıçap; koni, kasnak ve gövde aynı yoldan çıkar */
  halka(cx, cz, ra, rb, y0, y1, n, tur, e = .35, kay = 0, a0 = 0, a1 = TAU) {
    const duz = v => V(v.x - cx, (ra - rb) / Math.max(.01, y1 - y0) * Math.hypot(v.x - cx, v.z - cz), v.z - cz).normalize(), g = .004;
    for (let i = 0; i < n; i++) { const a = a0 + (i + kay) / n * (a1 - a0) + g / Math.max(ra, .2), b = a0 + (i + 1 + kay) / n * (a1 - a0) - g / Math.max(ra, .2), P = (r, t, y) => V(cx + Math.max(.001, r) * Math.cos(t), y, cz + Math.max(.001, r) * Math.sin(t)), yy = y1 - .01; this.alti([P(ra, a, y0), P(ra, b, y0), P(ra - e, b, y0), P(ra - e, a, y0), P(rb, a, yy), P(rb, b, yy), P(rb - e, b, yy), P(rb - e, a, yy)], tur, y0, duz); }
  }
  silindir(cx, cz, r, y0, y1, n, h, tur = TAS, e = .35) { const N = Math.max(1, Math.round((y1 - y0) / h)), H = (y1 - y0) / N; for (let i = 0; i < N; i++) this.halka(cx, cz, r, r, y0 + i * H, y0 + (i + 1) * H, n, tur, Math.min(e, r * .9), i % 2 ? .5 : 0); this.c.push(['sil', cx, cz, r, y0, y1]); }
  kubbe(cx, cz, r, y0, n, m, tur = KURSUN, a0 = 0, a1 = TAU, alem = true, B = .94) {
    for (let j = 0; j < m; j++) { const f = j / m * Math.PI / 2, q = (j + 1) / m * Math.PI / 2; const duz = v => V((v.x - cx) / r, (v.y - y0) / (r * B * B), (v.z - cz) / r).normalize(), P = (R, t, F) => V(cx + Math.max(.004, R * Math.cos(F)) * Math.cos(t), y0 + R * B * Math.sin(F), cz + Math.max(.004, R * Math.cos(F)) * Math.sin(t)); const K = Math.max(6, Math.round(n * (j > m * .7 ? .5 : 1)));
      for (let i = 0; i < K; i++) { const a = a0 + i / K * (a1 - a0) + .003, b = a0 + (i + 1) / K * (a1 - a0) - .003, k = r * .93; this.alti([P(r, a, f), P(r, b, f), P(k, b, f), P(k, a, f), P(r, a, q - .006), P(r, b, q - .006), P(k, b, q - .006), P(k, a, q - .006)], tur, y0 + r * B * Math.sin(f), duz); } }
    this.c.push(['kub', cx, cz, r, y0, a0, a1, B]); if (alem) this.alem(cx, cz, y0 + r * B, Math.min(1, .25 + r * .16));
  }
  /* dönel gövde: [yarıçap, yükseklik] çiftleri alttan üste; alem, külah ve şerefe gibi kıvrımlı parçalar için */
  donel(cx, cz, l, n, tur, e = .3) { for (let i = 1; i < l.length; i++) this.halka(cx, cz, l[i - 1][0], l[i][0], l[i - 1][1], l[i][1], n, l[i][2] ?? tur, Math.min(e, Math.max(l[i - 1][0], l[i][0]) * .9)); }
  alem(cx, cz, y, s) { this.halka(cx, cz, .05 * s, .16 * s, y - .03, y + .2 * s, 8, ALTIN, .2); this.halka(cx, cz, .16 * s, .04 * s, y + .2 * s, y + .42 * s, 8, ALTIN, .2); this.halka(cx, cz, .035 * s, .035 * s, y + .42 * s, y + 1.25 * s, 6, ALTIN, .1); }
  /* minare: kaide, gövde, şerefeler, petek, külah */
  minare(cx, cz, H, r, ser = [.68], n = 12, h = .7) {
    this.duvar(cx, cz, r * 2.7, r * 2.7, 0, H * .16, h, 1.1, TAS, r * .9); this.halka(cx, cz, r * 1.35, r, H * .16, H * .2, n, TAS, r * .6); let y = H * .2; const K = H * .8;
    ser.forEach((s, i) => { const R = r * (1 - i * .08); this.silindir(cx, cz, R, y, H * s, n, h, TAS, R * .7); this.halka(cx, cz, R, R * 1.7, H * s, H * s + .34, n, MERMER, R * .8); this.halka(cx, cz, R * 1.75, R * 1.75, H * s + .34, H * s + .78, n, MERMER, .12); y = H * s; });
    const R = r * .8; this.silindir(cx, cz, R, y, K, n, h, TAS, R * .7); const N = 5; for (let i = 0; i < N; i++) this.halka(cx, cz, R * 1.16 * (1 - i / N), R * 1.16 * (1 - (i + 1) / N), K + (H - K) * i / N, K + (H - K) * (i + 1) / N, n, KURSUN, R * .5); this.alem(cx, cz, H - .05, .7); this.c.push(['kon', cx, cz, R * 1.16, K, H]);
  }
  /* kemerli açıklık: mermer söve, koyu iç; yon 0 ön, 1 sağ, 2 arka, 3 sol */
  kemer(x, y, z, w, h, yon, tur = KOYU, soveli = true) {
    const d = [[0, 1], [1, 0], [0, -1], [-1, 0]][yon], s = [d[1], -d[0]], ciz = (W, Hh, o, t, alt) => { const N = w > 1.2 ? 20 : 10, l = [[-W / 2, alt], [W / 2, alt]]; for (let i = 0; i <= N; i++) { const a = Math.PI * i / N; l.push([W / 2 * Math.cos(a), Hh - W / 2 + W / 2 * Math.sin(a) * 1.12]); } const P = ([a, b], q) => V(x + s[0] * a + d[0] * q, y + b, z + s[1] * a + d[1] * q), n = V(d[0], 0, d[1]), m = [0, Hh * .45], f = []; for (let i = 0; i < l.length; i++) { const A = l[i], B = l[(i + 1) % l.length]; f.push({ v: [P(m, o), P(A, o), P(B, o), P(B, o)], n: [n, n, n, n], k: 0, u: (t === KOYU || t === KAFES) && [m, A, B, B].map(([a, b]) => [a, b, -W, Hh]) }); const nn = P(B, o).sub(P(A, o)).cross(n).normalize(); f.push({ v: [P(A, 0), P(B, 0), P(B, o), P(A, o)], n: [nn, nn, nn, nn], k: 0 }); } return f; };
    if (soveli) this.parca(ciz(w * 1.36, h + w * .18, .07, MERMER, -.02), MERMER, y + h * .9, Math.atan2(z, x)); this.parca(ciz(w, h, .085, tur, 0), tur, y + h * .9 + .001, Math.atan2(z, x));
  }
  pencereler(cx, cz, w, d, y, say, en, boy, yonler = [0, 1, 2, 3]) { for (const q of yonler) for (let i = 0; i < say; i++) { const L = q % 2 ? d : w, t = ((i + .5) / say - .5) * L * .92; this.kemer(cx + (q === 1 ? w / 2 : q === 3 ? -w / 2 : t), y, cz + (q === 0 ? d / 2 : q === 2 ? -d / 2 : t), en, boy, q); } }
  /* kasnak pencereleri dönel */
  kasnakP(cx, cz, r, y, n, en, boy) { for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x), P = (u, v) => V(cx, y + v, cz).addScaledVector(d, r + .035).addScaledVector(s, u), f = [{ v: [P(en / 2, 0), P(-en / 2, 0), P(-en / 2, boy), P(en / 2, boy)], n: [d, d, d, d], k: 0 }]; const N = 6; for (let j = 0; j < N; j++) { const A = Math.PI * j / N, B = Math.PI * (j + 1) / N, q = t => P(en / 2 * Math.cos(t), boy + en / 2 * Math.sin(t)); f.push({ v: [P(0, boy), q(A), q(B), q(B)], n: [d, d, d, d], k: 0, cift: 1 }); } this.parca(f, KOYU, y + boy, a); } }
  /* revak: sütun, kiriş, küçük kubbeler; x ya da z boyunca */
  revak(x0, z0, x1, z1, n, y, r, h, ucuna = true) {
    const dx = (x1 - x0) / n, dz = (z1 - z0) / n, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; for (let i = 0; i <= n; i++) if (ucuna || i < n) for (const s of [-1, 1]) { const x = x0 + dx * i - uz * s * L * .42, z = z0 + dz * i + ux * s * L * .42; this.silindir(x, z, r, y, y + h * .82, 8, h * .3, MERMER, r * .8); this.kutu(x - r * 1.6, x + r * 1.6, y + h * .82, y + h, z - r * 1.6, z + r * 1.6, MERMER); }
    for (let i = 0; i < n; i++) { const x = x0 + dx * (i + .5), z = z0 + dz * (i + .5), a = L * .5; this.duvar(x, z, a * 2, a * 2, y + h, y + h + .42, .42, L * .6, TAS, a * .3); this.cati(x, z, a * 1.96, a * 1.96, y + h + .42, .08, 9); this.kubbe(x, z, L * .4, y + h + .5, 12, 3, KURSUN, 0, TAU, false); }
  }
  bitir(gun) {
    const p = this.p; p.forEach(q => q.yk = Math.round(q.y * 12)); p.sort((a, b) => a.yk - b.yk || a.aci - b.aci); const son = []; let s = 0;
    // Boyu baştan bellidir: diziler büyütülmeden doldurulur, telefon külliyeyi kurarken takılmaz
    const n = p.reduce((t, q) => t + q.yuzler.length * 6, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ken = new Float32Array(n * 4), id = new Float32Array(n), bil = new Float32Array(n * 2), ort = new Float32Array(n * 3), KX = [-1, 1, 1, -1], KY = [-1, -1, 1, 1], S = [0, 1, 2, 0, 2, 3];
    p.forEach((q, i) => {
      const t = Math.abs(Math.sin(i * 91.7 + q.y * 13.1) * 43758.5) % 1; let ox = 0, oy = 0, oz = 0; for (const f of q.yuzler) for (const v of f.v) { ox += v.x; oy += v.y; oz += v.z; } const m = 1 / q.yuzler.length / 4; ox *= m; oy *= m; oz *= m;
      for (const f of q.yuzler) {
        const v = f.v, su = f.k ? v[0].distanceTo(v[1]) / 2 + v[3].distanceTo(v[2]) / 2 : 0, sv = f.k ? v[0].distanceTo(v[3]) / 2 + v[1].distanceTo(v[2]) / 2 : 0;
        for (const j of S) { const a = s * 3, b = s * 4, V = v[j], N = f.n[j]; pos[a] = V.x; pos[a + 1] = V.y; pos[a + 2] = V.z; nor[a] = N.x; nor[a + 1] = N.y; nor[a + 2] = N.z; ort[a] = ox; ort[a + 1] = oy; ort[a + 2] = oz; if (f.u) ken.set(f.u[j], b); else if (f.k) { ken[b] = KX[j] * su / 2; ken[b + 1] = KY[j] * sv / 2; ken[b + 2] = su / 2; ken[b + 3] = sv / 2; } else ken[b + 2] = ken[b + 3] = 9; id[s] = i; bil[s * 2] = q.tur; bil[s * 2 + 1] = t; s++; }
      } son.push(s);
    });
    const g = new THREE.BufferGeometry(); for (const [k, a, b] of [['position', pos, 3], ['normal', nor, 3], ['ken', ken, 4], ['pid', id, 1], ['bil', bil, 2], ['orta', ort, 3]]) g.setAttribute(k, new THREE.BufferAttribute(a, b));
    g.computeBoundingBox(); return { g, son, adet: p.length, yk: p.map(q => q.y), gun, cizgi: this.cizgiler(), kutu: g.boundingBox.clone() };
  }
  /* bitmemiş kısmın ince çizgileri */
  cizgiler() { const l = [], d = (a, b) => l.push(...a, ...b), cem = (cx, cz, r, y, a0 = 0, a1 = TAU) => { const N = 40; for (let i = 0; i < N; i++) { const a = a0 + (a1 - a0) * i / N, b = a0 + (a1 - a0) * (i + 1) / N; d([cx + r * Math.cos(a), y, cz + r * Math.sin(a)], [cx + r * Math.cos(b), y, cz + r * Math.sin(b)]); } };
    for (const [t, cx, cz, ...q] of this.c) { if (t === 'kutu') { const [w, h, y0, y1] = q; if (y1 - y0 < .5) continue; const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * w / 2, cz + b * h / 2]); K.forEach((a, i) => { const b = K[(i + 1) % 4]; d([a[0], y1, a[1]], [b[0], y1, b[1]]); d([a[0], y0, a[1]], [a[0], y1, a[1]]); }); }
      if (t === 'sil') { const [r, y0, y1] = q; if (r < .25) continue; cem(cx, cz, r, y1); for (const a of [0, 1, 2, 3]) { const x = cx + r * Math.cos(a * TAU / 4 + .78), z = cz + r * Math.sin(a * TAU / 4 + .78); d([x, y0, z], [x, y1, z]); } }
      if (t === 'kon') { const [r, y0, y1] = q; cem(cx, cz, r, y0); for (const a of [0, 1, 2, 3]) d([cx + r * Math.cos(a * TAU / 4 + .78), y0, cz + r * Math.sin(a * TAU / 4 + .78)], [cx, y1, cz]); }
      if (t === 'kub') { const [r, y0, a0, a1, B] = q; cem(cx, cz, r, y0, a0, a1); cem(cx, cz, r * .7, y0 + r * B * .714, a0, a1); const M = a1 - a0 > 4 ? 8 : 5; for (let i = 0; i < M; i++) { const a = a0 + (a1 - a0) * i / (a1 - a0 > 4 ? M : M - 1); for (let j = 0; j < 10; j++) { const P = f => [cx + r * Math.cos(f) * Math.cos(a), y0 + r * B * Math.sin(f), cz + r * Math.cos(f) * Math.sin(a)]; d(P(j / 10 * Math.PI / 2), P((j + 1) / 10 * Math.PI / 2)); } } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l), 3)); return g; }
}

function cesme() { const y = new Yapi(); y.duvar(0, 0, 5.4, 5.4, 0, .28, .28, .9, MERMER, 2.7); y.duvar(0, 0, 4.4, 4.4, .28, .56, .28, .9, MERMER, 2.2); y.duvar(0, 0, 3.2, 3.2, .56, 3.7, .45, .8); for (const q of [0, 1, 2, 3]) { const d = [[0, 1.6], [1.6, 0], [0, -1.6], [-1.6, 0]][q]; y.kemer(d[0], .7, d[1], 1.5, 2.4, q); } y.kutu(-.75, .75, .56, 1.05, 1.6, 2.2, MERMER); y.kutu(1.6, 2.2, .56, 1.05, -.75, .75, MERMER); y.duvar(0, 0, 3.7, 3.7, 3.7, 3.95, .25, .8, MERMER, 1.8); y.cati(0, 0, 5, 5, 3.95, .16, 1.25); y.silindir(0, 0, 1.35, 4.11, 4.6, 28, .25); y.kubbe(0, 0, 1.4, 4.6, 32, 8); return y.bitir(7); }
function mescit() { const y = new Yapi(); y.duvar(0, 0, 7, 7, 0, 4.4, .55, 1.15); y.pencereler(0, 0, 7, 7, 1.1, 2, .8, 1.7, [1, 2, 3]); y.pencereler(0, 0, 7, 7, 3.1, 3, .5, .9, [1, 2, 3]); y.kemer(0, 0, 3.5, 1.6, 3, 0); y.duvar(0, 0, 7.3, 7.3, 4.4, 4.65, .25, 1.2, MERMER, .7); y.cati(0, 0, 7, 7, 4.65, .16); y.silindir(0, 0, 3.05, 4.81, 5.9, 24, .5); y.kasnakP(0, 0, 3.05, 5, 12, .42, .4); y.kubbe(0, 0, 3.1, 5.9, 28, 8); y.revak(-3.3, 5, 3.3, 5, 3, 0, .16, 2.5); y.minare(4.7, -2.4, 15, .62); return y.bitir(21); }
function cami() { const y = new Yapi(); y.duvar(0, 0, 11, 11, 0, 5.2, .6, 1.2); y.pencereler(0, 0, 11, 11, 1.1, 4, .85, 1.8, [1, 2, 3]); y.pencereler(0, 0, 11, 11, 3.5, 5, .55, 1, [0, 1, 2, 3]); y.kemer(0, 0, 5.5, 1.8, 3.1, 0); y.duvar(0, 0, 11.4, 11.4, 5.2, 5.5, .3, 1.2, MERMER, .8); y.cati(0, 0, 11, 11, 5.5, .18); y.duvar(0, 0, 7.8, 7.8, 5.68, 7.4, .55, 1.1); y.pencereler(0, 0, 7.8, 7.8, 6, 4, .55, .95); y.cati(0, 0, 8, 8, 7.4, .16); for (const a of [-1, 1]) for (const b of [-1, 1]) { y.silindir(a * 4.5, b * 4.5, .85, 5.68, 6.2, 12, .3); y.kubbe(a * 4.5, b * 4.5, .9, 6.2, 14, 4); } y.silindir(0, 0, 3.6, 7.56, 8.8, 28, .5); y.kasnakP(0, 0, 3.6, 7.8, 16, .42, .5); y.kubbe(0, 0, 3.65, 8.8, 32, 9); y.revak(-5, 7.1, 5, 7.1, 5, 0, .16, 2.9); y.minare(6.5, 4.5, 20, .62, [.5, .68]); y.minare(-6.5, 4.5, 20, .62, [.5, .68]); return y.bitir(40); }
function selatinGovde(y) { y.duvar(0, 0, 16, 16, 0, 5.6, .7, 1.4); y.pencereler(0, 0, 16, 16, 1.2, 6, .9, 1.9, [1, 2, 3]); y.pencereler(0, 0, 16, 16, 3.8, 7, .55, 1.05, [0, 1, 2, 3]); y.kemer(0, 0, 8, 2.1, 3.4, 0); y.duvar(0, 0, 16.4, 16.4, 5.6, 5.9, .3, 1.4, MERMER, .8); y.cati(0, 0, 16, 16, 5.9, .18, 2); y.duvar(0, 0, 12.6, 12.6, 6.08, 7.7, .6, 1.3); y.pencereler(0, 0, 12.6, 12.6, 6.4, 6, .5, .85); y.cati(0, 0, 12.8, 12.8, 7.7, .16, 2); y.duvar(0, 0, 8.4, 8.4, 7.86, 11, .65, 1.2);
  [0, 1, 2, 3].forEach(k => { const a = k * TAU / 4, c = Math.cos(a), s = Math.sin(a); y.kubbe(c * 4.2, s * 4.2, 3.3, 7.86, 18, 6, KURSUN, a - Math.PI / 2, a + Math.PI / 2, false); }); for (const a of [-1, 1]) for (const b of [-1, 1]) { y.silindir(a * 4.9, b * 4.9, 1.05, 7.86, 8.5, 12, .35); y.kubbe(a * 4.9, b * 4.9, 1.1, 8.5, 14, 4); y.silindir(a * 7.1, b * 7.1, .7, 6.08, 6.6, 10, .3); y.kubbe(a * 7.1, b * 7.1, .75, 6.6, 12, 3); }
  y.cati(0, 0, 8.6, 8.6, 11, .16); y.silindir(0, 0, 4, 11.16, 12.5, 32, .5); y.kasnakP(0, 0, 4, 11.4, 20, .4, .55); y.kubbe(0, 0, 4.05, 12.5, 36, 10); }
function selatin() { const y = new Yapi(); selatinGovde(y); y.revak(-7.2, 9.7, 7.2, 9.7, 6, 0, .18, 3); for (const a of [-1, 1]) { y.minare(a * 9.1, 7, 27, .68, [.42, .56, .69], 12, .8); y.minare(a * 9.1, -7, 24, .62, [.5, .67], 12, .8); } return y.bitir(100); }
function kulliye() { const y = new Yapi(); selatinGovde(y); for (const a of [-1, 1]) { y.minare(a * 9.1, 7, 27, .68, [.42, .56, .69], 12, .8); y.minare(a * 9.1, -7, 24, .62, [.5, .67], 12, .8); y.minare(a * 9.1, 21.4, 21, .58, [.5, .67], 12, .8); y.revak(a * 7.1, 10.5, a * 7.1, 20, 4, 0, .16, 2.7); }
  y.revak(-7.1, 9.4, 7.1, 9.4, 6, 0, .18, 3); y.revak(-6, 21, 6, 21, 5, 0, .16, 2.7); y.duvar(0, 15.2, 2.8, 2.8, 0, .4, .4, .9, MERMER, .5); y.silindir(0, 15.2, 1, .4, 2, 8, .5, MERMER); y.cati(0, 15.2, 2.9, 2.9, 2, .12, 1.4); y.kubbe(0, 15.2, 1.05, 2.12, 14, 4);
  for (const a of [-1, 1]) { const x = a * 14.6; y.duvar(x, 6, 5, 30, 0, 3, .6, 1.4); y.pencereler(x, 6, 5, 30, 1, 9, .7, 1.4, [1, 3]); y.pencereler(x, 6, 5, 30, 1, 1, 1.2, 1.7, [0, 2]); y.cati(x, 6, 5.3, 30.3, 3, .16, 2); for (let i = 0; i < 7; i++) y.kubbe(x, -6.6 + i * 4.2, 1.6, 3.16, 14, 4); } return y.bitir(197); }
export const YAPILAR = AD.map((y, i) => [...y, [cesme, mescit, cami, selatin, kulliye][i]]);
