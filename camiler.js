// Gerçek bir caminin yapısı: Ortaköy (Büyük Mecidiye) Camii. Fotoğraflardan oranlanıp telefonda okunsun diye sadeleştirildi; taş düzeni ve inşaat sırası yapi.js ile aynıdır.
import * as THREE from 'three';
import { Yapi, TAS, KURSUN, ALTIN, MERMER, KAFES, PEMBE } from './yapi.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), YON = [[0, 1], [1, 0], [0, -1], [-1, 0]];
/* Bir cephenin kendi ekseni: t cephe boyunca, q dışa doğru */
const eksen = (cx, cz, yon) => { const [dx, dz] = YON[yon]; return (t, y, q) => V(cx + dx * q + dz * t, y, cz + dz * q - dx * t); };
/* Cephe ekseninde kutu */
const levha = (y, P, t0, t1, a, b, q0, q1, tur) => y.alti([P(t0, a, q1), P(t1, a, q1), P(t1, a, q0), P(t0, a, q0), P(t0, b, q1), P(t1, b, q1), P(t1, b, q0), P(t0, b, q0)], tur, a);
/* Duvara gömülü sütun: kaide, gövde, başlık */
function sutun(y, x, z, r, a, b, tur = MERMER) { y.donel(x, z, [[r * 1.45, a], [r * 1.45, a + r], [r * 1.05, a + r * 1.4]], 8, tur); y.silindir(x, z, r, a + r * 1.4, b - r * 2.2, 8, 1.6, tur, r * .8); y.donel(x, z, [[r, b - r * 2.2], [r * 1.6, b - r * .8], [r * 1.7, b]], 8, tur); }

const HW = 12.4, HZ = -3.6, KAT = 5.35, SAC = 10.35; // harimin eni, merkezi, ara silme ve saçak yüksekliği
function harim(y) {
  y.duvar(0, HZ, HW + .8, HW + .8, 0, .45, .45, 1.5, MERMER, .9); y.duvar(0, HZ, HW, HW, .45, SAC, .62, 1.35);
  y.duvar(0, HZ, HW + .55, HW + .55, KAT, KAT + .22, .22, 1.4, MERMER, .7); y.duvar(0, HZ, HW + .8, HW + .8, KAT + .22, KAT + .42, .2, 1.4, MERMER, .8);
  y.duvar(0, HZ, HW + .5, HW + .5, SAC, SAC + .25, .25, 1.4, MERMER, .7); y.duvar(0, HZ, HW + .95, HW + .95, SAC + .25, SAC + .47, .22, 1.4, MERMER, .9); y.cati(0, HZ, HW, HW, SAC + .47, .12, 2.1);
  for (const q of [0, 1, 2, 3]) {
    const P = eksen(0, HZ, q), o = HW / 2, B = 2.55, yer = (t, k = 0) => { const v = P(t, 0, o + k); return [v.x, v.z]; };
    for (const i of [-1, 0, 1]) { const [x, z] = yer(i * B); if (q) y.kemer(x, .95, z, 1.3, 3.75, q, KAFES); y.kemer(x, KAT + .95, z, 1.3, 3.55, q); }
    for (const i of [-1.5, -.5, .5, 1.5]) { const [x, z] = yer(i * B, .16); if (q) sutun(y, x, z, .23, .45, KAT); sutun(y, x, z, .23, KAT + .42, SAC); }
    alinlik(y, P, o);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) kule(y, a * (HW / 2 - .75), HZ + b * (HW / 2 - .75), a, b);
  // kasnak: konsol dizili, geri çekilen iki halka; basık kurşun kubbe
  const K = SAC + .5; y.silindir(0, HZ, 5, K, 12.75, 36, .56); y.halka(0, HZ, 5.2, 5.2, 12.75, 12.98, 36, MERMER, .5); y.halka(0, HZ, 4.75, 4.75, 12.98, 13.62, 36, TAS, .5);
  for (let i = 0; i < 28; i++) y.halka(0, HZ, 5.02, 5.02, 12.98, 13.5, 1, MERMER, .35, 0, (i + .2) / 28 * Math.PI * 2, (i + .8) / 28 * Math.PI * 2);
  y.halka(0, HZ, 5.08, 4.95, 13.62, 13.86, 36, MERMER, .6); y.halka(0, HZ, 4.8, 4.45, 13.86, 14.02, 36, KURSUN, .4); y.kubbe(0, HZ, 4.42, 14.02, 40, 9, KURSUN, 0, Math.PI * 2, false, .74);
  buyukAlem(y, 0, HZ, 17.22, 1);
}
/* Geniş basık kemer, içinde alınlık duvarı, arkasında kasnağa uzanan kurşun tonoz */
function alinlik(y, P, o) {
  const a = 4.25, h = 2.4, R = (a * a + h * h) / 2 / h, Y = SAC + .47, C = Y + h - R, F = Math.asin(a / R), N = 17;
  for (let i = 0, n = 5; i < n; i++) { const y0 = Y + i * .44, y1 = y0 + .44, w = Math.sqrt(Math.max(0, (R - .3) ** 2 - (y1 - C) ** 2)); if (w < .5) break; const m = Math.max(1, Math.round(2 * w / 1.3)); for (let j = 0; j < m; j++) levha(y, P, -w + 2 * w * j / m + .012, -w + 2 * w * (j + 1) / m - .012, y0, y1 - .012, o - .5, o - .12, TAS); }
  const yay = (r0, r1, q0, q1, tur, n = N) => { for (let i = 0; i < n; i++) { const s = i < n / 2, A = -F + 2 * F * i / n + .004, B = -F + 2 * F * (i + 1) / n - .004, k = (r, f, q) => P(r * Math.sin(f), C + r * Math.cos(f), q), [u, v] = s ? [A, B] : [B, A]; y.alti([k(r1, u, q1), k(r1, u, q0), k(r0, u, q0), k(r0, u, q1), k(r1, v, q1), k(r1, v, q0), k(r0, v, q0), k(r0, v, q1)], tur, C + r0 * Math.cos(u)); } };
  yay(R - .42, R - .1, o - .3, o + .16, MERMER); yay(R - .1, R + .12, o - .3, o + .42, MERMER); for (let j = 0; j < 2; j++) yay(R - .08, R + .06, o - .3 - (j + 1) * 1.25, o - .3 - j * 1.25, KURSUN, 13);
  for (const t of [-1.28, 1.28]) { const v = P(t, 0, o + .12); y.donel(v.x, v.z, [[.24, Y], [.24, Y + .2], [.1, Y + .34], [.22, Y + .7], [.16, Y + .95], [.03, Y + 1.25]], 8, MERMER); }
  for (const [w, h, k, tur] of [[1.15, 1.25, .1, MERMER], [.85, .95, .17, TAS]]) levha(y, P, -w, w, Y + .7 - h * .4, Y + .7 + h * .6, o - .13, o - .13 + k, tur);
}
/* Köşe ayağı ve üstünde nişli, soğan külahlı taş kule */
function kule(y, x, z, a, b) {
  y.duvar(x, z, 2.5, 2.5, 0, SAC, .62, 1.25, TAS, .5); y.duvar(x, z, 2.85, 2.85, 0, .5, .5, 1.4, MERMER, .6); y.duvar(x, z, 2.9, 2.9, KAT, KAT + .42, .42, 1.4, MERMER, .7); y.duvar(x, z, 2.75, 2.75, SAC, SAC + .25, .25, 1.4, MERMER, .7); y.duvar(x, z, 3.1, 3.1, SAC + .25, SAC + .5, .25, 1.5, MERMER, .9);
  for (const q of [a > 0 ? 1 : 3, b > 0 ? 0 : 2]) { const P = eksen(x, z, q); for (const [y0, y1] of [[1.1, 4.7], [KAT + .95, SAC - .55]]) { levha(y, P, -.62, .62, y0, y1, 1.2, 1.31, MERMER); levha(y, P, -.36, .36, y0 + .3, y1 - .3, 1.3, 1.37, TAS); } }
  const S = SAC + .5; y.duvar(x, z, 1.9, 1.9, S, S + .45, .45, 1, TAS, .8); y.silindir(x, z, .72, S + .45, S + 2.35, 12, .48, TAS, .4); for (let i = 0; i < 4; i++) { const q = eksen(x, z, i); levha(y, q, -.36, .36, S + .55, S + 1.95, .6, .76, MERMER); levha(y, q, -.2, .2, S + .8, S + 1.7, .75, .8, TAS); }
  for (let i = 0; i < 4; i++) { const f = Math.PI / 4 + i * Math.PI / 2, c = x + Math.cos(f) * .8, d = z + Math.sin(f) * .8; y.donel(c, d, [[.26, S + .45], [.17, S + .75], [.15, S + 1.7], [.24, S + 2.1], [.05, S + 2.35]], 7, MERMER); }
  y.donel(x, z, [[.98, S + 2.35], [1.02, S + 2.55], [.74, S + 2.62], [.8, S + 2.85], [.62, S + 3.15], [.26, S + 3.4], [.18, S + 3.55]], 12, MERMER, .5); y.donel(x, z, [[.18, S + 3.55], [.22, S + 3.68], [.09, S + 3.82], [.16, S + 4], [.05, S + 4.2], [.03, S + 4.6]], 8, ALTIN, .15);
}
const buyukAlem = (y, x, z, a, s) => y.donel(x, z, [[.62, 0], [.6, .12], [.3, .3], [.46, .52], [.4, .78], [.16, .98], [.26, 1.16], [.2, 1.36], [.07, 1.55], [.13, 1.7], [.05, 1.86], [.03, 2.35]].map(([r, h]) => [r * s, a + h * s]), 14, ALTIN, .2);

/* Yastık çatı: kenardan ortaya dört basamakta yükselen kurşun levhalar */
function yastik(y, cx, cz, w, d, a, h, n = 4) {
  const k = i => { const f = i / n * Math.PI / 2; return [1 - .98 * (1 - Math.cos(f)), a + h * Math.sin(f)]; }; for (let i = 0; i < n; i++) { const [s0, y0] = k(i), [s1, y1] = k(i + 1); for (let q = 0; q < 4; q++) { const P = eksen(cx, cz, q), W = q % 2 ? d / 2 : w / 2, D = q % 2 ? w / 2 : d / 2, m = 4 - Math.floor(i / 1.4); for (let j = 0; j < m; j++) { const t = u => -1 + 2 * u / m, g = .006; y.alti([P(t(j) * W * s0 + g, y0, D * s0), P(t(j + 1) * W * s0 - g, y0, D * s0), P(t(j + 1) * W * s0 - g, y0 - .1, D * s0 - .1), P(t(j) * W * s0 + g, y0 - .1, D * s0 - .1), P(t(j) * W * s1 + g, y1, D * s1), P(t(j + 1) * W * s1 - g, y1, D * s1), P(t(j + 1) * W * s1 - g, y1 - .1, D * s1 - .02), P(t(j) * W * s1 + g, y1 - .1, D * s1 - .02)], KURSUN, y0); } } } y.c.push(['kutu', cx, cz, w, d, a - .3, a + h * .5]);
}
const KD = 10.4, K1 = 3.15, K2 = 5.95, KZ = HZ + HW / 2 + KD / 2; // kasrın derinliği, kat silmesi, saçağı, merkezi
function kasir(y) {
  const pencere = (cx, cz, w, d, q, n, L = 1) => { const P = eksen(cx, cz, q), o = (q % 2 ? w : d) / 2, B = (q % 2 ? d : w) * L; for (let i = 0; i < n; i++) { const v = P(((i + .5) / n - .5) * B, 0, o); y.kemer(v.x, .8, v.z, .72, 1.75, q, KAFES); y.kemer(v.x, K1 + .55, v.z, .7, 1.7, q); } };
  for (const a of [-1, 1]) {
    const x = a * 4.75, W = 5; y.duvar(x, KZ, W + .3, KD + .3, 0, .4, .4, 1.4, MERMER, .6); y.duvar(x, KZ, W, KD, .4, K2, .55, 1.2); y.duvar(x, KZ, W + .35, KD + .35, K1, K1 + .25, .25, 1.3, MERMER, .5); y.duvar(x, KZ, W + .3, KD + .3, K2, K2 + .18, .18, 1.3, MERMER, .5); y.duvar(x, KZ, W + .7, KD + .7, K2 + .18, K2 + .36, .18, 1.3, MERMER, .8); y.cati(x, KZ, W, KD, K2 + .36, .1, 1.7);
    for (const s of [-1, 1]) yastik(y, x, KZ + s * KD / 4, W - .3, KD / 2 - .25, K2 + .5, .95);
    { const P = eksen(x, KZ, 0), o = KD / 2; for (const [y0, y1] of [[.4, K1], [K1 + .25, K2]]) { const N = 5, H = (y1 - y0) / N; for (let r = 0; r < N; r++) for (let j = 0, m = r % 2 ? 4 : 3; j < m; j++) { const e = W / 2 - .35, u = q => Math.max(-e, Math.min(e, -e + (q - (r % 2 ? .5 : 0)) * 2 * e / 3)); levha(y, P, u(j) + .01, u(j + 1) - .01, y0 + r * H, y0 + (r + 1) * H - .01, o - .1, o + .04, PEMBE); } } }
    pencere(x, KZ, W, KD, 0, 3, .86); // kara cephesi, pembe sıvalı
    // deniz cephesi: iki yanda ikişer göz, ortada sütunlu giriş ve üstünde çıkma
    const q = a > 0 ? 1 : 3; for (const s of [-1, 1]) pencere(x, KZ + s * (KD / 2 - 1.85), W, 3.1, q, 3); const P = eksen(x, KZ, q), o = W / 2, p = (t, k) => { const v = P(t, 0, k); return [v.x, v.z]; };
    for (const t of [-1.55, -.55, .55, 1.55]) sutun(y, ...p(t, o + .75), .15, .4, K1); for (let i = 0; i < 3; i++) levha(y, P, -2 - i * .0, 2, i * .14, (i + 1) * .14 - .01, o, o + 1.7 - i * .28, MERMER); y.kemer(...(v => [v[0], .4, v[1]])(p(0, o)), 1.1, 2.3, q); levha(y, P, -1.85, 1.85, K1, K1 + .25, o - .2, o + 1.05, MERMER);
    for (let r = 0; r < 5; r++) for (let j = 0; j < 3; j++) levha(y, P, -1.72 + j * 3.44 / 3 + .01, -1.72 + (j + 1) * 3.44 / 3 - .01, K1 + .25 + r * .49, K1 + .25 + (r + 1) * .49 - .01, o, o + .9, TAS); for (const t of [-1.05, 0, 1.05]) { const v = p(t, o + .9); y.kemer(v[0], K1 + .55, v[1], .7, 1.7, q); } levha(y, P, -1.95, 1.95, K2 - .25, K2 - .02, o, o + 1.05, MERMER); levha(y, P, -2.05, 2.05, K2 - .02, K2 + .36, o, o + 1.25, MERMER); levha(y, P, -1.8, 1.8, K2 + .36, K2 + .48, o - .1, o + .95, KURSUN);
  }
  // iki kanat arasında geri çekik kapı bölümü
  const D = 5, z = HZ + HW / 2 + D / 2; y.duvar(0, z, 4.5, D, 0, K2 - .3, .55, 1.2); y.kemer(0, .7, z + D / 2, 1.7, 3.4, 0); y.duvar(0, z, 4.5, D + .4, K2 - .3, K2, .3, 1.2, MERMER, .7); y.cati(0, z, 4.5, D, K2, .12, 1.6); for (let i = 0; i < 4; i++) y.kutu(-2.2, 2.2, i * .17, (i + 1) * .17, z + D / 2, z + D / 2 + 1.9 - i * .4, MERMER); for (const x of [-1.75, 1.75]) sutun(y, x, z + D / 2 + .3, .19, .68, 4.6);
}
/* İnce taş minare: altın bilezik, oymalı şerefe, kademeli taş külah */
function minare(y, x, z) {
  y.duvar(x, z, 1.7, 1.7, K2 + .3, K2 + 1.5, .6, .9, TAS, .5); y.donel(x, z, [[.98, K2 + 1.5], [.98, K2 + 1.7], [.6, K2 + 2.15]], 14, MERMER);
  const A = 18.2, S = 19.5, U = 23.6; y.silindir(x, z, .54, K2 + 2.15, 12.6, 14, .8, TAS, .35); y.silindir(x, z, .5, 12.6, A - .55, 14, .8, TAS, .35); y.donel(x, z, [[.56, A - .55], [.58, A - .45], [.53, A - .4]], 14, MERMER, .2); y.donel(x, z, [[.54, A - .4], [.55, A]], 14, ALTIN, .2);
  y.donel(x, z, [[.6, A], [.66, A + .15], [.6, A + .3], [.82, A + .55], [.78, A + .7], [1.02, A + 1], [1.1, S - .15], [1.1, S]], 14, MERMER, .45); y.donel(x, z, [[1.05, S], [1.05, S + .72], [1.14, S + .76], [1.14, S + .88]], 14, MERMER, .14); for (let i = 0; i < 7; i++) y.halka(x, z, 1.13, 1.13, S + .12, S + .62, 1, TAS, .1, 0, (i + .18) / 7 * Math.PI * 2, (i + .82) / 7 * Math.PI * 2);
  y.silindir(x, z, .43, S, U, 14, .8, TAS, .3); y.donel(x, z, [[.47, U], [.6, U + .22], [.6, U + .38], [.42, U + .46], [.38, U + 1.1], [.46, U + 1.2], [.46, U + 1.32], [.28, U + 1.42], [.24, U + 2.2], [.31, U + 2.3], [.31, U + 2.4], [.19, U + 2.5], [.12, U + 3.2], [.17, U + 3.3], [.08, U + 3.42]], 12, MERMER, .3); y.donel(x, z, [[.08, U + 3.42], [.14, U + 3.56], [.05, U + 3.72], [.08, U + 3.84], [.03, U + 3.96], [.02, U + 4.5]], 8, ALTIN, .1); y.c.push(['kon', x, z, .55, U, U + 4.2]);
}
/* Caminin uzun ekseni ekranda yana yatar: kasır solda, harim sağda, önde deniz cephesi */
const cevir = b => { for (const g of [b.g, b.cizgi]) { g.rotateY(-Math.PI / 2); if (g.attributes.orta) { const o = g.attributes.orta.array; for (let i = 0; i < o.length; i += 3) { const x = o[i]; o[i] = -o[i + 2]; o[i + 2] = x; } } } b.g.computeBoundingBox(); b.kutu = b.g.boundingBox.clone(); return b; };
export function ortakoy() { const y = new Yapi(); harim(y); kasir(y); for (const a of [-1, 1]) minare(y, a * 4.6, HZ + HW / 2 + 3.6); return cevir(y.bitir(100)); }
