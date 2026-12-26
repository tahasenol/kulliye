// Gerçek camilerden uyarlanan yapılar. Taş düzeni ve inşaat sırası yapi.js ile aynıdır; ölçüler telefonda okunsun diye sadeleştirildi.
import { Yapi, TAS, KURSUN, MERMER } from './yapi.js';
const YON = [[0, 1], [1, 0], [0, -1], [-1, 0]];
/* Duvar yüzüne gömülü sütun: kaide, gövde, başlık */
const sutun = (y, x, z, r, a, b) => { y.kutu(x - r * 1.5, x + r * 1.5, a, a + r * 1.3, z - r * 1.5, z + r * 1.5, MERMER, a, .005); y.silindir(x, z, r, a + r * 1.3, b - r * 1.5, 10, .9, MERMER, r * .8); y.kutu(x - r * 1.6, x + r * 1.6, b - r * 1.5, b, z - r * 1.6, z + r * 1.6, MERMER, b - r * 1.5, .005); };
/* Bir cephede n göz: her gözde kemerli pencere, göz aralarında sütun */
function cephe(y, cx, cz, w, d, yon, n, a, b, en, boy, alt, pay = 1) {
  const [dx, dz] = YON[yon], L = (yon % 2 ? d : w) * pay, o = (yon % 2 ? w : d) / 2, P = (t, q) => [cx + dx * (o + q) + dz * t, cz + dz * (o + q) - dx * t];
  for (let i = 0; i < n; i++) { const [x, z] = P(((i + .5) / n - .5) * L, 0); y.kemer(x, a + alt, z, en, boy, yon); } if (a !== null && pay < 1) for (let i = 0; i <= n; i++) { const [x, z] = P((i / n - .5) * L, .12); sutun(y, x, z, .2, a, b); }
}

/* Ortaköy (Büyük Mecidiye) Camii: rıhtımda tek kubbeli harim, dört köşe kulesi, iki ince minare, önde iki katlı hünkâr kasrı */
export function ortakoy() {
  const y = new Yapi(), T = .7;
  y.duvar(0, 3.4, 21, 26, 0, T, .35, 1.7, MERMER, 1.2); y.cati(0, 3.4, 18.7, 23.7, 0, T - .02, 2, MERMER);
  // harim
  const W = 12.4, Z = -2.4, K1 = 6, K2 = 10.6; y.duvar(0, Z, W, W, T, K2, .62, 1.3);
  for (const q of [1, 2, 3]) { cephe(y, 0, Z, W, W, q, 3, T, K1 - .1, 1.75, 3.9, .7, .74); cephe(y, 0, Z, W, W, q, 3, K1 + .3, K2, 1.75, 3.1, .5, .74); }
  y.duvar(0, Z, W + .7, W + .7, K1 - .1, K1 + .3, .4, 1.3, MERMER, .6); y.duvar(0, Z, W + .9, W + .9, K2, K2 + .4, .4, 1.3, MERMER, .9); y.cati(0, Z, W, W, K2 + .4, .18, 2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * (W / 2 - .35), z = Z + b * (W / 2 - .35); y.duvar(x, z, 2.3, 2.3, T, K2 + .1, .62, 1.15, TAS, .5); y.duvar(x, z, 2.7, 2.7, K2, K2 + .42, .42, 1, MERMER, 1); y.silindir(x, z, .95, K2 + .42, K2 + 2.3, 10, .45); y.kasnakP(x, z, .95, K2 + .9, 5, .36, .6); y.halka(x, z, 1.15, 1.15, K2 + 2.3, K2 + 2.55, 10, MERMER, .5); y.kubbe(x, z, 1.02, K2 + 2.55, 12, 4); }
  // kubbeyi taşıyan kemerli alınlıklar ve kasnak
  const A = K2 + .58; y.duvar(0, Z, 10, 10, A, A + 1.5, .5, 1.2); for (const q of [0, 1, 2, 3]) { const [dx, dz] = YON[q]; y.kemer(dx * 5, A + .05, Z + dz * 5, 4.4, 1.35, q); } y.duvar(0, Z, 10.3, 10.3, A + 1.5, A + 1.75, .25, 1.2, MERMER, .7); y.cati(0, Z, 10, 10, A + 1.75, .14, 2);
  y.silindir(0, Z, 4.85, A + 1.89, A + 2.9, 36, .5); y.kasnakP(0, Z, 4.85, A + 2.05, 20, .4, .35); y.halka(0, Z, 5.05, 5.05, A + 2.9, A + 3.1, 36, MERMER, .5); y.kubbe(0, Z, 4.9, A + 3.1, 40, 11);
  // hünkâr kasrı: iki kanat ve geri çekik giriş
  const H = 7.4, k = 3.95; for (const a of [-1, 1]) { const x = a * 6.1; y.duvar(x, 8.6, 6.6, 8.4, T, H, .6, 1.2); for (const [q, n] of [[0, 3], [a > 0 ? 1 : 3, 4]]) { cephe(y, x, 8.6, 6.6, 8.4, q, n, T, k, .95, 2.1, .55); cephe(y, x, 8.6, 6.6, 8.4, q, n, k + .3, H, .95, 2.2, .45); } y.duvar(x, 8.6, 6.9, 8.7, k, k + .28, .28, 1.2, MERMER, .5); y.duvar(x, 8.6, 7, 8.8, H, H + .35, .35, 1.2, MERMER, .8); y.cati(x, 8.6, 6.6, 8.4, H + .35, .2, 1.7); y.kutu(x - 1.4, x + 1.4, H + .35, H + 1.1, 12.3, 12.8, MERMER); }
  y.duvar(0, 6.8, 5.8, 5, T, H - .4, .6, 1.2); y.kemer(0, k + .35, 9.3, 2.1, 2.5, 0); y.kemer(0, T + .9, 9.3, 1.7, 2.3, 0); y.duvar(0, 6.8, 5.9, 5.3, H - .4, H - .1, .3, 1.2, MERMER, .7); y.cati(0, 6.8, 5.6, 5, H - .1, .2, 1.7);
  for (let i = 0; i < 4; i++) y.kutu(-2.6 + i * .28, 2.6 - i * .28, T + i * .22, T + (i + 1) * .22, 9.3, 11.9 - i * .5, MERMER); for (const x of [-2.3, -.95, .95, 2.3]) sutun(y, x, 10, .17, T + .88, k + .3); y.kutu(-2.7, 2.7, k + .3, k + .6, 9.3, 10.35, MERMER);
  // minareler: ince, tek şerefeli
  for (const a of [-1, 1]) ince(y, a * 7.3, 3.9, T, 31, .52);
  return y.bitir(100);
}
/* yivli ince minare: kare kaide, taş gövde, tek şerefe, sivri külah */
function ince(y, x, z, a, H, r) {
  y.duvar(x, z, 2.3, 2.3, a, 9.6, .62, 1.15, TAS, .6); y.duvar(x, z, 2.6, 2.6, 9.6, 9.95, .35, 1, MERMER, .9); y.halka(x, z, 1.05, .62, 9.95, 11.2, 12, MERMER, .4); y.silindir(x, z, r, 11.2, H * .74, 12, .8, TAS, r * .7);
  y.halka(x, z, r, r * 1.5, H * .74, H * .74 + .5, 12, MERMER, .35); y.halka(x, z, r * 1.5, r * 2, H * .74 + .5, H * .74 + .8, 12, MERMER, .5); y.halka(x, z, r * 2.02, r * 2.02, H * .74 + .8, H * .74 + 1.25, 12, MERMER, .12); y.silindir(x, z, r * .82, H * .74 + .8, H * .86, 12, .8, TAS, r * .6);
  y.halka(x, z, r * 1.05, r * 1.05, H * .86, H * .86 + .2, 12, MERMER, .4); for (let i = 0; i < 6; i++) y.halka(x, z, r * (1 - i / 6), r * (1 - (i + 1) / 6), H * .86 + .2 + i * (H * .13) / 6, H * .86 + .2 + (i + 1) * (H * .13) / 6, 12, KURSUN, .25); y.alem(x, z, H * .99 + .15, .7);  y.c.push(['kon', x, z, r, H * .86 + .2, H * .99 + .2]);
}

/* İzzet Paşa Camii, Elazığ (1/2 ölçek): altta Kuyumcular Çarşısı, 44 x 28,5 m oturum, 20 m ana kubbe, çevresinde 25 küçük kubbe, ikişer şerefeli 55 m iki minare */
export function izzetpasa() {
  const y = new Yapi(), W = 22, D = 14.4, C = 2.9, H = 8.3, Z = -1.3, K = 11.2;
  y.duvar(0, 0, W + 1.4, D + 1.4, 0, .3, .3, 1.5, MERMER, 1.4);
  // çarşı katı: kemerli dükkânlar, üstünde saçak
  y.duvar(0, 0, W, D, .3, C, .65, 1.3); y.pencereler(0, 0, W, D, .3, 9, 1.55, 2, [0, 2]); y.pencereler(0, 0, W, D, .3, 6, 1.55, 2, [1, 3]); y.duvar(0, 0, W + 1.2, D + 1.2, C, C + .3, .3, 1.4, MERMER, 1.3);
  // harim: iki sıra pencere
  y.duvar(0, 0, W, D, C + .3, H, .6, 1.3); for (const [q, n] of [[0, 9], [2, 9], [1, 6], [3, 6]]) { y.pencereler(0, 0, W, D, C + .7, n, .95, 2.1, [q]); y.pencereler(0, 0, W, D, C + 3.6, n, .7, 1.15, [q]); }
  y.duvar(0, 0, W + .5, D + .5, H, H + .32, .32, 1.4, MERMER, .8); y.cati(0, 0, W, D, H + .32, .16, 2);
  // yirmi beş küçük kubbe: yanlarda ikişer sıra, önde beş
  const kk = (x, z) => { y.silindir(x, z, 1.1, H + .48, H + .95, 14, .47); y.kubbe(x, z, 1.12, H + .95, 14, 4, KURSUN, 0, Math.PI * 2, false); };
  for (const a of [-1, 1]) for (const x of [7.05, 9.6]) for (let i = 0; i < 5; i++) kk(a * x, -5.8 + i * 2.9); for (let i = 0; i < 5; i++) kk((i - 2) * 2.35, 5.85);
  // orta kare, ağırlık kuleleri, kasnak, ana kubbe
  y.duvar(0, Z, K, K, H + .48, H + 3, .6, 1.2); y.pencereler(0, Z, K, K, H + .9, 5, .7, 1.25); y.duvar(0, Z, K + .4, K + .4, H + 3, H + 3.28, .28, 1.2, MERMER, .7); y.cati(0, Z, K, K, H + 3.28, .16, 2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * (K / 2 - .75), z = Z + b * (K / 2 - .75); y.silindir(x, z, .8, H + 3.44, H + 4.5, 10, .53); y.kubbe(x, z, .86, H + 4.5, 12, 4); }
  y.silindir(0, Z, 4.95, H + 3.44, H + 5.1, 36, .55); y.kasnakP(0, Z, 4.95, H + 3.8, 24, .42, .62); y.halka(0, Z, 5.15, 5.15, H + 5.1, H + 5.3, 36, MERMER, .5); y.kubbe(0, Z, 5, H + 5.3, 40, 11);
  for (const a of [-1, 1]) y.minare(a * (W / 2 + 1.1), 5.9, 28.5, .72, [.5, .67], 12, .8);
  return y.bitir(100);
}

// Önerilen iki temanın renkleri; onaylanınca veri.js'teki TEMA'ya taşınır
export const CAMI_TEMA = {
  izzetpasa: { ad: 'İzzetpaşa', v: '#f2a2ab', bg: '#14070b', r: ['#dccfb8', '#7d8a92', '#dba63c', '#160a0c', '#efe6d6'], b: '#c93f58', stil: 0, zemin: '#33141c', a: { v: '#8c2438', bg: '#f6e6e4', zemin: '#e0bdbb' } },
  ortakoy: { ad: 'Ortaköy', v: '#f4b79a', bg: '#07131f', r: ['#efe6d6', '#8ba0ad', '#dcae4a', '#0d141b', '#faf5ea'], b: '#ff8f6b', stil: 0, zemin: '#123247', a: { v: '#a5431f', bg: '#e3edf3', zemin: '#a8c6d6' } },
};
