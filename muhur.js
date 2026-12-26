// Seri mührü: taşa oyulmuş geçmeli yıldız. Kademe yükseldikçe kol sayısı ve kakma artar; çevredeki çentikler sonraki kademeye kalanı gösterir.
export const KADEME = [[1, 'Taş mühür'], [7, 'Sekiz kollu mühür'], [40, 'On iki kollu mühür'], [100, 'Altın kakma mühür'], [365, 'Usta mührü']];
export const kademe = n => KADEME.findLastIndex(k => n >= k[0]);
const N = (r, a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)].map(x => x.toFixed(2)).join(' '), T = Math.PI * 2;
const yildiz = (n, k, r, d = 0) => { let s = ''; const g = (a, b) => b ? g(b, a % b) : a, o = g(n, k); for (let j = 0; j < o; j++) { let i = j; s += 'M' + N(r, i / n * T + d); do { i = (i + k) % n; if (i !== j) s += 'L' + N(r, i / n * T + d); } while (i !== j); s += 'Z'; } return s; };
const oyma = (d, w, renk) => `<path d="${d}" stroke="#0008" stroke-width="${w + 1.6}"/><path d="${d}" stroke="${renk}" stroke-width="${w}"/><path d="${d}" stroke="#fff6" stroke-width="${(w * .28).toFixed(2)}" transform="translate(-.3 -.3)"/>`;
export const ciniRenk = t => t.stil === 3 ? '#1c3f9a' : t.stil === 2 ? '#3f6377' : '#2f6f78';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">';
let no = 0;
/* disk: çentiksiz, kendi başına resim olabilen hâli; canlandırma (muhurcan.js) onu taşlara böler */
export function muhur(n, t, disk) {
  const id = 'mg' + ++no;
  const k = kademe(n), [tas, , altin, , mermer] = t.r, vurgu = t.v, cini = ciniRenk(t), bos = k < 0; let ic = '';
  const son = KADEME[k + 1]?.[0], bas = bos ? 0 : KADEME[k][0], oran = son ? (n - bas) / (son - bas) : 1;
  const cent = Array.from({ length: 40 }, (_, i) => `<path d="M${N(47.200, i / 40 * T)}L${N(49.600, i / 40 * T)}" stroke="${i < Math.round(oran * 40) ? vurgu : 'var(--cent,#34343a)'}" stroke-width="1.5"/>`).join('');
  const zemin = bos ? `<circle cx="50" cy="50" r="42" stroke="var(--hal,#4b4b53)" stroke-width="1.2" stroke-dasharray="3 4"/>` : `<circle cx="50" cy="50" r="44" fill="${k > 2 ? altin : tas}"/><circle cx="50" cy="50" r="44" fill="url(#${id})"/><circle cx="50" cy="50" r="40" fill="${k > 1 ? cini : tas}" stroke="#0007" stroke-width="1.2"/>`;
  if (k === 0) ic = oyma(yildiz(8, 2, 27), 3.2, mermer);
  if (k === 1) ic = `<path d="${yildiz(8, 3, 36)}" fill="#0002"/>` + oyma(yildiz(8, 3, 36), 3, mermer) + `<circle cx="50" cy="50" r="7" fill="${cini}" stroke="#0007"/>`;
  if (k === 2) ic = oyma(yildiz(12, 5, 37), 2.3, mermer) + `<circle cx="50" cy="50" r="7.500" fill="${tas}" stroke="#0008"/>` + oyma(yildiz(8, 3, 5.500), .9, mermer);
  if (k === 3) ic = oyma(yildiz(12, 4, 37), 1.9, mermer) + oyma(yildiz(12, 5, 37, T / 24), 1.9, altin) + `<circle cx="50" cy="50" r="7.500" fill="${altin}" stroke="#0008"/>`;
  if (k === 4) ic = oyma(yildiz(16, 5, 37.500), 1.5, mermer) + oyma(yildiz(16, 7, 37.500, T / 32), 1.5, altin) + `<circle cx="50" cy="50" r="10" fill="${tas}" stroke="${altin}" stroke-width="1.6"/>` + oyma(yildiz(8, 3, 7.500), 1.1, altin) + Array.from({ length: 16 }, (_, i) => { const [x, y] = N(42, i / 16 * T).split(' '); return `<circle cx="${x}" cy="${y}" r="1.2" fill="${mermer}" stroke="#0006" stroke-width=".4"/>`; }).join('');
  return `${SVG}<defs>${isik(id)}</defs>${disk ? '' : cent}${zemin}${ic}</svg>`;
}
const isik = id => `<linearGradient id="${id}" x1=".15" y1=".1" x2=".85" y2=".9"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>`;
/* Canlandırmanın istediği: durgun hâli, taşlara bölünecek yüzü, yarıçapı, kenar rengi ve çentikler */
export function muhurVeri(n, t) { const k = kademe(n), son = KADEME[k + 1]?.[0], bas = k < 0 ? 0 : KADEME[k][0]; return { tam: muhur(n, t), disk: muhur(n, t, true), r: 44, kenar: k > 2 ? t.r[2] : t.r[0], oran: son ? (n - bas) / (son - bas) : 1, v: t.v, bos: k < 0 }; }
export const nisanVeri = (i, t) => { const s = nisan(i, 1, t); return { tam: s, disk: s, r: 48, kenar: MADEN(i) ? t.r[2] : t.r[0], oran: null, v: t.v }; };

/* ---------- başarım mühürleri: her birinin kendi oyması var. Kazanılmayan kesik çizgiyle durur, çevresindeki çentikler ilerlemeyi gösterir ---------- */
const cember = (r, x = 50, y = 50) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, isin = (n, a, b, z0 = 0, z1 = T, son = true) => Array.from({ length: n }, (_, i) => { const q = z0 + (z1 - z0) * (son ? i / n : i / (n - 1)); return `M${N(a, q)}L${N(b, q)}`; }).join('');
const dort = (x, y, r = 3.4) => `M${x} ${y - r}L${x + r * .32} ${y - r * .32}L${x + r} ${y}L${x + r * .32} ${y + r * .32}L${x} ${y + r}L${x - r * .32} ${y + r * .32}L${x - r} ${y}L${x - r * .32} ${y - r * .32}Z`;
/* Ayın sekiz evresi bir halkada, ortada yıldız */
const evreler = () => yildiz(8, 3, 12) + Array.from({ length: 8 }, (_, i) => { const [x, y] = N(26, i / 8 * T).split(' ').map(Number), r = 7, k = Math.cos(i / 8 * T), e = Math.abs(k) * r; return cember(r, x, y) + (i % 8 && i !== 4 ? `M${x} ${y - r}A${e.toFixed(2)} ${r} 0 0 ${k > 0 === i < 4 ? 1 : 0} ${x} ${y + r}` : i ? cember(3.200, x, y) : ''); }).join('');
/* Şaşırtmalı taş duvar ve üstünde kubbe */
const duvar = () => { let d = 'M25 74V46H75V74Z'; for (let r = 0; r < 4; r++) { const y = 74 - r * 7; if (r) d += `M25 ${y}H75`; for (let x = r % 2 ? 31.25 : 37.5; x < 74; x += 12.5) d += `M${x} ${y}V${y - 7}`; } return d + 'M32 46A18 18 0 0 1 68 46M50 28V20'; };
const MOTIF = [
  'M50 27L71 38.500V61.500L50 73L29 61.500V38.500ZM29 38.500L50 50L71 38.500M50 50V73', // taş
  'M31 71V46C31 34 40 27 50 25C60 27 69 34 69 46V71M26 71H74M50 40C54 46 57 49 57 53.500A7 7 0 0 1 43 53.500C43 49 46 46 50 40Z', // çeşme
  `M24 62H76M36 62A14 14 0 0 1 64 62M31 70H69${isin(7, 20, 30, -T / 4 + .16, T / 4 - .16, false).replace(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g, (_, a, b, c, d) => `M${a} ${(+b + 12).toFixed(2)}L${c} ${(+d + 12).toFixed(2)}`)}`, // seher
  yildiz(7, 3, 32) + cember(5), // hafta
  cember(13, 50, 37) + cember(13, 63, 50) + cember(13, 50, 63) + cember(13, 37, 50), // dört cuma
  cember(8) + Array.from({ length: 27 }, (_, i) => { const r = i < 9 ? 18 : 28, n = i < 9 ? 9 : 18, [x, y] = N(r, (i < 9 ? i : i - 9) / n * T).split(' ').map(Number); return cember(1.8, x, y); }).join(''), // yirmi yedi
  'M66 34A23 23 0 1 0 73 50M73 50L65 44M73 50L79 42M50 38V51L58 57', // dönüş
  'M33 71V54H67V71M27 71H73M36 54A14 14 0 0 1 64 54M50 40V31M27 71V36L24 36L27 25L30 36L27 36M73 71V36L70 36L73 25L76 36L73 36M45 71V63A5 5 0 0 1 55 63V71', // kalfa
  cember(12) + isin(40, 18, 24) + isin(20, 27, 32), // kırk sabah
  'M50 75V50M50 26C42 34 39 41 42 50H58C61 41 58 34 50 26ZM42 50C36 45 34 38 35 30C40 33 43 37 44 40M58 50C64 45 66 38 65 30C60 33 57 37 56 40M50 70C41 70 33 65 30 56C40 56 47 61 50 70C53 61 60 56 70 56C67 65 59 70 50 70', // lale
  `M50 26V33M50 36L35 72M50 36L65 72M39 62A32 32 0 0 0 61 62${cember(3.500, 50, 29.500)}M31 47A32 32 0 0 1 36 41M69 47A32 32 0 0 0 64 41`, // pergel
  `M61 34A19 19 0 1 0 61 66A15 15 0 1 1 61 34Z${yildiz(5, 2, 6).replace(/([\d.]+) ([\d.]+)/g, (_, a, b) => `${(+a + 11).toFixed(2)} ${b}`)}${Array.from({ length: 12 }, (_, i) => { const [x, y] = N(33, i / 12 * T).split(' ').map(Number); return cember(1.600, x, y); }).join('')}`, // yıl
  `M19 57H35L40 47L47 70L55 37L60 57H81M42 24A9.500 9.500 0 1 0 46 36A8 8 0 0 1 42 24Z`, // nöbet sabahı
  yildiz(10, 3, 34) + Array.from({ length: 5 }, (_, i) => cember(7.500, ...N(8.500, i / 5 * T).split(' ').map(Number))).join(''), // beşte beş
  evreler(), // eksiksiz ay
  duvar(), // bin taş
  `M50 25V71M37 72H63M27 36C36 36 42 31 50 31C58 31 64 36 73 36M27 36L19 55H35ZM73 36L65 55H81ZM19 55A8 8 0 0 0 35 55M65 55A8 8 0 0 0 81 55`, // terazi
  `M50 18V27M50 27L35 45M50 27L65 45M33 45H67L60 54C68 61 65 74 50 76C35 74 32 61 40 54ZM50 55C54 60 56 64 53.500 68A5 5 0 0 1 46.500 68C44 64 46 60 50 55Z`, // kandil
  `M23 72V41H31V72M21 41H33M27 41V37M24 37L27 26L30 37ZM69 72V41H77V72M67 41H79M73 41V37M70 37L73 26L76 37ZM31 45Q50 68 69 45M54 25A10 10 0 1 0 58 39A8.500 8.500 0 0 1 54 25Z${[[38, 52], [46, 56.5], [54, 56.5], [62, 52]].map(q => cember(2.200, q[0], q[1] + 3.500)).join('')}M31 72H69`, // Ramazan
  `M29 73V47C29 34 40 29 50 22C60 29 71 34 71 47V73ZM55 40A11 11 0 1 0 60 55A9 9 0 0 1 55 40Z${[[59, 45], [64, 56], [58, 64], [36, 45], [38, 64], [48, 67], [50, 33]].map(q => dort(...q)).join('')}`, // gece yıldızı
  `M21 43H79M21 43A29 29 0 0 0 79 43${isin(11, 21, 29, T / 4 + .22, 3 * T / 4 - .22, false).replace(/([ML])([\d.]+) ([\d.]+)/g, (_, c, a, b) => `${c}${a} ${(+b - 7).toFixed(2)}`)}M50 43V23L66 43M50 43L59 60`, // güneş saati
  `${[[50, 23, 1], [30, 38, .72], [70, 38, .72]].map(([x, y, b]) => `M${x} ${y}C${x + 9 * b} ${y + 16 * b} ${x + 11 * b} ${y + 34 * b} ${x} ${y + 42 * b}C${x - 11 * b} ${y + 34 * b} ${x - 9 * b} ${y + 16 * b} ${x} ${y}ZM${x} ${y + 24 * b}V73`).join('')}M24 73H76`, // servili avlu
  `${[[31, 49], [50, 49], [69, 49], [40.5, 73], [59.5, 73]].map(([x, y]) => `M${x - 8} ${y}V${y - 10}C${x - 8} ${y - 16} ${x - 3} ${y - 18} ${x} ${y - 22}C${x + 3} ${y - 18} ${x + 8} ${y - 16} ${x + 8} ${y - 10}V${y}Z`).join('')}`, // omuz omuza
  `M50 18V82M50 34A16 16 0 0 0 50 66${isin(7, 21, 30, T / 2 + .3, T - .3, false)}M50 31A19 19 0 0 1 50 69M50 38C58 41 61 46 61 50C61 54 58 59 50 62`, // gece gündüz
];
/* Her mührün [çizgi kalınlığı, yüzü: 0 taş, 1 çini; madeni: 0 taş, 1 altın; kenar süsü: 0 yok, 1 inci, 2 burma, 3 diş] */
const TIP = [[3, 0, 0, 0], [2.6, 1, 0, 0], [2.6, 0, 0, 0], [2.4, 1, 0, 0], [2.4, 0, 0, 0], [1.8, 1, 0, 0], [2.8, 0, 0, 0], [2.4, 1, 0, 0], [1.7, 0, 1, 0], [2.4, 1, 1, 0], [2.8, 0, 1, 0], [2.2, 1, 1, 0],
  [2.6, 1, 0, 2], [2, 0, 0, 1], [1.7, 1, 1, 1], [2, 0, 1, 2], [2.4, 1, 0, 3], [2.4, 1, 1, 3], [2.1, 1, 1, 1], [1.9, 1, 0, 1], [2.2, 0, 0, 3], [2.3, 0, 0, 2], [2.2, 1, 1, 2], [2.3, 1, 1, 3]];
const MADEN = i => TIP[i][2];
const kenarSus = (t, r) => !t ? '' : t === 1 ? Array.from({ length: 36 }, (_, i) => { const [x, y] = N(45, i / 36 * T).split(' '); return `<circle cx="${x}" cy="${y}" r="1.35" fill="${r}" stroke="#0007" stroke-width=".5"/>`; }).join('')
  : t === 2 ? `<path d="${Array.from({ length: 48 }, (_, i) => `M${N(42.600, i / 48 * T)}L${N(47.400, (i + .9) / 48 * T)}`).join('')}" stroke="#0006" stroke-width="1.300"/><path d="${Array.from({ length: 48 }, (_, i) => `M${N(42.600, (i + .22) / 48 * T)}L${N(47.400, (i + 1.120) / 48 * T)}`).join('')}" stroke="#fff5" stroke-width=".6"/>`
  : `<path d="${Array.from({ length: 40 }, (_, i) => `M${N(43, i / 40 * T)}L${N(47.200, (i + .5) / 40 * T)}L${N(43, (i + 1) / 40 * T)}Z`).join('')}" fill="#0005"/><path d="${Array.from({ length: 40 }, (_, i) => `M${N(43.300, (i + .04) / 40 * T)}L${N(47.200, (i + .5) / 40 * T)}`).join('')}" stroke="#fff6" stroke-width=".5"/>`;
export function nisan(i, oran, t) {
  const on = oran >= 1, id = 'mg' + ++no, [tas, , altin, , mermer] = t.r, cini = ciniRenk(t), [w, yuz, maden, kenar] = TIP[i];
  if (!on) return `${SVG}${Array.from({ length: 40 }, (_, j) => `<path d="M${N(46.500, j / 40 * T)}L${N(49.200, j / 40 * T)}" stroke="${j < Math.floor(oran * 40) ? t.v : 'var(--cent,#34343a)'}" stroke-width="1.6"/>`).join('')}<circle cx="50" cy="50" r="42" stroke="var(--cent,#34343a)" stroke-width="1.2" stroke-dasharray="3 4"/><path d="${MOTIF[i]}" stroke="var(--hal,#4b4b53)" stroke-width="${w * .7}"/></svg>`;
  return `${SVG}<defs>${isik(id)}</defs><circle cx="50" cy="50" r="48" fill="${maden ? altin : tas}"/>${kenarSus(kenar, maden ? '#f0c766' : mermer)}<circle cx="50" cy="50" r="48" fill="url(#${id})"/><circle cx="50" cy="50" r="42" fill="${yuz ? cini : tas}" stroke="#0007" stroke-width="1.2"/>${yuz ? '' : `<circle cx="50" cy="50" r="42" fill="#0002"/>`}${oyma(MOTIF[i], w, maden ? '#f0c766' : mermer)}</svg>`;
}
