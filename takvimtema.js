// Takvim temaları: her gün beş parçadan kurulur, her parça bir vakittir (sabah, öğle, ikindi, akşam, yatsı).
// h: 'v' vaktinde, 'c' cemaatle, 'k' kaza, 'x' işaretsiz, '' henüz girmedi. Kutu 48 x 48.
import { renkler } from './veri.js';
import { ciniRenk } from './muhur.js';
const T = Math.PI * 2, n2 = x => +x.toFixed(2), nk = (r, a, X = 24, Y = 24) => `${n2(X + r * Math.sin(a))} ${n2(Y - r * Math.cos(a))}`;
export const TAKVIM = [['nokta', 'Nokta'], ['penc', 'Penç'], ['cami', 'Cami'], ['kemer', 'Kemer'], ['gok', 'Gökyüzü'], ['ay', 'Dolunay'], ['gecme', 'Geçme']];
/* Parçanın görünüşü: dolu vaktinde, çini ve altın cemaatle, içi boş kaza, kırmızı çerçeve işaretsiz */
const boya = (d, h, k, dolu = k.v, w = 1.4) => h === 'v' ? `<path d="${d}" fill="${dolu}"/>` : h === 'c' ? `<path d="${d}" fill="${k.cini}" stroke="${k.altin}" stroke-width="1.1"/>` : h === 'k' ? `<path d="${d}" fill="none" stroke="${k.v}" stroke-width="${w}"/>` : h === 'x' ? `<path d="${d}" fill="none" stroke="${k.kir}" stroke-width="${w}"/>` : `<path d="${d}" fill="${k.bos}"/>`;
const yazi = (t, x, y, f, b = 15) => `<text x="${x}" y="${y}" fill="${f}" font-size="${b}" text-anchor="middle">${t}</text>`;
const yildiz = (r, q, X = 24, Y = 24, n = 8, dn = 0) => Array.from({ length: n * 2 }, (_, i) => `${i ? 'L' : 'M'}${nk(i % 2 ? r * q : r, dn + i / n / 2 * T, X, Y)}`).join('') + 'Z';

/* Penç: beş yapraklı Osmanlı çiçeği */
const yaprak = i => { const a = i / 5 * T, w = .5; return `M${nk(10.4, a - .36)}C${nk(16, a - w - .12)} ${nk(21, a - w + .02)} ${nk(22.4, a - .17)}Q${nk(21.2, a - .06)} ${nk(20.4, a)}Q${nk(21.2, a + .06)} ${nk(22.4, a + .17)}C${nk(21, a + w - .02)} ${nk(16, a + w + .12)} ${nk(10.4, a + .36)}A10.4 10.4 0 0 0 ${nk(10.4, a - .36)}Z`; };
const penc = { parca: Array.from({ length: 5 }, (_, i) => yaprak(i)), ciz(g, k) { return g.hal.map((h, i) => boya(this.parca[i], h, k) + (h === 'v' || h === 'c' ? `<path d="M${nk(12.6, i / 5 * T)}L${nk(17.4, i / 5 * T)}" stroke="${h === 'c' ? k.altin : k.ic}" stroke-width="1.3"/>` : '')).join('') + (g.tam ? `<circle cx="24" cy="24" r="9.2" fill="none" stroke="${k.altin}" stroke-width="1.3"/>` : '') + yazi(g.no, 24, 28.6, g.tam ? k.v : k.ink, 13); }, kutu: '12 0 24 16', ornek: 0 };

/* Cami: duvar, iki minare, kubbe, alem ve kapı ışığı */
const minare = x => `M${x - 2.6} 45V20.5H${x - 3.4}V18.500H${x - 2.2}V11.500L${x} 4L${x + 2.2} 11.500V18.500H${x + 3.4}V20.500H${x + 2.6}V45Z`;
const cami = { parca: ['M12.500 45V33.500H35.500V45H28.600V41A4.600 4.600 0 0 0 19.400 41V45Z', minare(6.6), minare(41.4), 'M13.500 32A10.500 10.500 0 0 1 34.500 32Z', 'M21 45V41.200A3 3 0 0 1 27 41.200V45ZM22.900 20.400L24 16.800L25.100 20.400Z'], ciz(g, k) { const m = [k.tas, k.mermer, k.mermer, k.kursun, k.isik]; return g.hal.map((h, i) => boya(this.parca[i], h, k, m[i], 1.2)).join('') + `<path d="M5 46.300H43" stroke="${g.tam ? k.altin : k.cizgi}" stroke-width="1.2"/>` + yazi(g.no, 24, 13.6, g.tam ? k.v : k.ink, 13); }, kutu: '12 18 24 16', ornek: 3 };

/* Kemer: iki ayak, iki kemer taşı, kilit taşı; tam günde kapıdan ışık gelir */
const dilim = (a, z, r0, r1) => `M${nk(r1, a, 24, 23)}A${r1} ${r1} 0 0 1 ${nk(r1, z, 24, 23)}L${nk(r0, z, 24, 23)}A${r0} ${r0} 0 0 0 ${nk(r0, a, 24, 23)}Z`;
const kemer = { parca: ['M4 24.200H12.600V46H4Z', dilim(-T / 4 + .02, -.5, 11.4, 20), `M${nk(23, -.38, 24, 23)}L${nk(23, .38, 24, 23)}L${nk(10.4, .42, 24, 23)}A10.400 10.400 0 0 0 ${nk(10.4, -.42, 24, 23)}Z`, dilim(.5, T / 4 - .02, 11.4, 20), 'M35.400 24.200H44V46H35.400Z'], ciz(g, k) { const m = [k.tas, k.tas, k.v, k.tas, k.tas]; return (g.tam ? `<path d="M14 46V23A10 10 0 0 1 34 23V46Z" fill="${k.isik}"/>` : '') + g.hal.map((h, i) => boya(this.parca[i], h, k, m[i])).join('') + yazi(g.no, 24, 39, g.tam ? '#2a1604' : k.ink, 14); }, kutu: '12 -1 24 16', ornek: 2 };

/* Gökyüzü: her vakit göğün kendi rengi, güneş yayını çizer, yatsıda hilal */
const GOKLER = ['#d8948a', '#7db3d3', '#dcb566', '#b85a3f', '#363c7c'], GUN_Y = [19.5, 11, 9, 14.5, 10], SX = i => 1.5 + i * 9;
const gok = { ciz(g, k) { const id = 'gk' + g.id; return `<clipPath id="${id}"><rect x="1.500" y="1.500" width="45" height="45" rx="10"/></clipPath><g clip-path="url(#${id})">${g.hal.map((h, i) => { const x = SX(i), c = GOKLER[i], X = x + 4.5, Y = GUN_Y[i], isik = i === 4 ? `<path d="M${X + .9} ${Y - 3}A3.100 3.100 0 1 0 ${X + .9} ${Y + 3}A2.500 2.500 0 1 1 ${X + .9} ${Y - 3}Z" fill="#fff"/>` : `<circle cx="${X}" cy="${Y}" r="2.500" fill="#fff"/>`; return h === 'v' || h === 'c' ? `<path d="M${x} 0h9.300v48h-9.300z" fill="${c}"/>${isik}${h === 'c' ? `<path d="${yildiz(3.1, .5, X, 27, 5)}" fill="#fff"/>` : ''}` : h === 'k' ? `<path d="M${x} 0h9.300v48h-9.300z" fill="${k.bos}"/><path d="${[-4, 3, 10, 17, 24, 31].map(y => `M${x} ${y + 9}l9.300 -9.300v3.500l-9.300 9.300z`).join('')}" fill="${c}"/>` : h === 'x' ? `<path d="M${x} 0h9.300v48h-9.300z" fill="${k.bos}"/><path d="M${X} 16v7.5M${X} 27.500v.4" stroke="${k.kir}" stroke-width="2.200"/>` : `<path d="M${x} 0h9.300v48h-9.300z" fill="${k.bos}"/>`; }).join('')}<path d="M0 34C9 28.500 15 32 24 30.500S40 28 48 32.500V48H0Z" fill="${k.zemin}"/></g>` + yazi(g.no, 24, 43.4, g.tam ? k.v : k.ink, 13); }, kutu: '1.500 14 9 17', ornek: 0 };

/* Dolunay: ay sağdan sola dolar, tam gün dolunaydır */
const RA = 14.8, SN = [1, .62, .21, -.21, -.62, -1], ayDilim = i => { const a = SN[i], z = SN[i + 1], f = t => `${n2(Math.abs(t) * RA)} ${RA} 0 0`; return `M24 ${17 - RA}A${f(a)} ${a >= 0 ? 1 : 0} 24 ${17 + RA}A${f(z)} ${z >= 0 ? 0 : 1} 24 ${17 - RA}Z`; };
const ay = { parca: Array.from({ length: 5 }, (_, i) => ayDilim(i)), ciz(g, k) { return `<circle cx="24" cy="17" r="${RA}" fill="${k.bos}"/>` + g.hal.map((h, i) => h ? boya(this.parca[i], h, k, k.ay, 1.2) : '').join('') + (g.tam ? `<g fill="${k.krater}"><circle cx="18.500" cy="12" r="3.200"/><circle cx="29.500" cy="20.500" r="4"/><circle cx="19.500" cy="24" r="1.900"/><circle cx="28" cy="9.500" r="1.500"/></g>` : '') + yazi(g.no, 24, 44.6, g.tam ? k.v : k.ink, 13); }, kutu: '24 1 16 33', ornek: 0 };

/* Geçme: köşeler komşu günün köşesiyle birleşip yıldız olur, dolu hafta kesintisiz bir çini panoya döner */
const kose = (X, Y) => { const sx = X ? -1 : 1, sy = Y ? -1 : 1, R = 13.5, q = .765, n = i => { const a = i / 16 * T, r = i % 2 ? R * q : R; return `${n2(X + sx * r * Math.sin(a))} ${n2(Y + sy * r * Math.cos(a))}`; }; return `M${X} ${Y}L${n(0)}L${n(1)}L${n(2)}L${n(3)}L${n(4)}Z`; };
const gecme = { bitisik: true, parca: [kose(0, 0), kose(48, 0), kose(0, 48), kose(48, 48), yildiz(17, .765)], ciz(g, k) { const bag = 'M41 24L48 13.500V34.500ZM7 24L0 13.500V34.500ZM24 7L13.500 0H34.500ZM24 41L13.500 48H34.500Z'; return `<rect width="48" height="48" fill="${k.zemin}"/><path d="${bag}" fill="${g.tam ? k.kursun : 'none'}"/>` + g.hal.map((h, i) => boya(this.parca[i], h, k, i < 4 ? k.tas : k.v, 1.3)).join('') + `${g.tam ? '' : `<path d="M0 24H7M41 24H48M24 0V7M24 41V48" stroke="${k.cizgi}" stroke-width="1"/>`}` + (g.hal[4] === 'v' ? `<path d="${yildiz(13.4, .765)}" fill="none" stroke="${k.ic}" stroke-width="1"/>` : '') + yazi(g.no, 24, 28.8, g.hal[4] === 'v' ? k.vy : g.hal[4] === 'c' ? '#fff' : k.ink, 13.5); }, kutu: '6 6 36 36', ornek: 4 };

const nokta = { ciz(g, k) { return yazi(g.no, 24, 25, g.tam ? k.v : k.ink) + g.hal.map((h, i) => { const x = 10 + i * 7; return h === 'k' ? `<circle cx="${x}" cy="35" r="2" fill="none" stroke="${k.v}" stroke-width="1.200"/>` : `<circle cx="${x}" cy="35" r="2.500" fill="${h === 'x' ? k.kir : h ? k.v : k.bos}"/>`; }).join(''); }, kutu: '7 32 6 6', ornek: 0 };
const TUM = { nokta, penc, cami, kemer, gok, ay, gecme };

export const bitisik = t => !!TUM[t].bitisik;
/* Temaların renkleri, uygulamanın seçili renginden */
export function takvimRenk(R) {
  const z = renkler(R), a = R.acik; return { v: R.v, vy: z['--vy'], ink: z['--ink'], mute: z['--mute'], sil: z['--sil'], bos: z['--sec'], cizgi: z['--hal'], kir: z['--kir'], zemin: a ? z['--cell'] : z['--line'], ic: a ? '#fff9' : '#0007', cini: ciniRenk(R), altin: R.r[2], tas: a ? R.v : R.r[0], kursun: R.r[1], mermer: a ? R.r[1] : R.r[4], isik: '#e59d3e', ay: a ? R.v : '#efe6cf', krater: a ? '#fff4' : '#0000002b' };
}
/* g: { id: sayfada tek, no, hal: beş vaktin durumu, tam, muaf, gelecek } */
export function gunSvg(t, g, k) {
  const c = TUM[t], o = c.bitisik ? `<rect width="48" height="48" fill="${k.zemin}"/><path d="M0 24H7M41 24H48M24 0V7M24 41V48" stroke="${k.cizgi}"/>` : '';
  const ic = g.gelecek ? yazi(g.no, 24, 28.8, k.sil, 14) : g.muaf ? o + yazi(g.no, 24, 26, k.ink, 14) + `<path d="M17 34.500H31" stroke="${k.mute}" stroke-width="2.600"/>` : c.ciz({ ...g, tam: g.tam ?? g.hal.every(h => h && h !== 'x') }, k);
  return `<svg viewBox="0 0 48 48" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ic}</svg>`;
}
/* Lejant örneği: temanın kendi parçası, yakından */
export function ornekSvg(t, h, k) { const c = TUM[t], hal = ['', '', '', '', '']; hal[c.ornek] = h; const [x, y, w, b] = c.kutu.split(' ').map(Number), ic = c.parca ? boya(c.parca[c.ornek], h, k, t === 'cami' ? k.kursun : t === 'ay' ? k.ay : k.v, 1.8) : c.ciz({ id: 'o' + h, no: '', hal }, k); return `<svg viewBox="${x} ${y} ${w} ${b}" style="aspect-ratio:${w}/${b}" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`; }
