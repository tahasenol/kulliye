// Seri mührü: taşa oyulmuş geçmeli yıldız. Kademe yükseldikçe kol sayısı ve kakma artar; çevredeki çentikler sonraki kademeye kalanı gösterir.
export const KADEME = [[1, 'Taş mühür'], [7, 'Sekiz kollu mühür'], [40, 'On iki kollu mühür'], [100, 'Altın kakma mühür'], [365, 'Usta mührü']];
export const kademe = n => KADEME.findLastIndex(k => n >= k[0]);
const N = (r, a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)].map(x => x.toFixed(2)).join(' '), T = Math.PI * 2;
const yildiz = (n, k, r, d = 0) => { let s = ''; const g = (a, b) => b ? g(b, a % b) : a, o = g(n, k); for (let j = 0; j < o; j++) { let i = j; s += 'M' + N(r, i / n * T + d); do { i = (i + k) % n; if (i !== j) s += 'L' + N(r, i / n * T + d); } while (i !== j); s += 'Z'; } return s; };
const oyma = (d, w, renk) => `<path d="${d}" stroke="#0008" stroke-width="${w + 1.6}"/><path d="${d}" stroke="${renk}" stroke-width="${w}"/><path d="${d}" stroke="#fff6" stroke-width="${(w * .28).toFixed(2)}" transform="translate(-.3 -.3)"/>`;
let no = 0;
export function muhur(n, t) {
  const id = 'mg' + ++no;
  const k = kademe(n), [tas, , altin, , mermer] = t.r, vurgu = t.v, cini = t.stil === 3 ? '#1c3f9a' : t.stil === 2 ? '#3f6377' : '#2f6f78', bos = k < 0; let ic = '';
  const son = KADEME[k + 1]?.[0], bas = bos ? 0 : KADEME[k][0], oran = son ? (n - bas) / (son - bas) : 1;
  const cent = Array.from({ length: 40 }, (_, i) => `<path d="M${N(47.200, i / 40 * T)}L${N(49.600, i / 40 * T)}" stroke="${i < Math.round(oran * 40) ? vurgu : 'var(--cent,#34343a)'}" stroke-width="1.5"/>`).join('');
  const zemin = bos ? `<circle cx="50" cy="50" r="42" stroke="var(--hal,#4b4b53)" stroke-width="1.2" stroke-dasharray="3 4"/>` : `<circle cx="50" cy="50" r="44" fill="${k > 2 ? altin : tas}"/><circle cx="50" cy="50" r="44" fill="url(#${id})"/><circle cx="50" cy="50" r="40" fill="${k > 1 ? cini : tas}" stroke="#0007" stroke-width="1.2"/>`;
  if (k === 0) ic = oyma(yildiz(8, 2, 27), 3.2, mermer);
  if (k === 1) ic = `<path d="${yildiz(8, 3, 36)}" fill="#0002"/>` + oyma(yildiz(8, 3, 36), 3, mermer) + `<circle cx="50" cy="50" r="7" fill="${cini}" stroke="#0007"/>`;
  if (k === 2) ic = oyma(yildiz(12, 5, 37), 2.3, mermer) + `<circle cx="50" cy="50" r="7.500" fill="${tas}" stroke="#0008"/>` + oyma(yildiz(8, 3, 5.500), .9, mermer);
  if (k === 3) ic = oyma(yildiz(12, 4, 37), 1.9, mermer) + oyma(yildiz(12, 5, 37, T / 24), 1.9, altin) + `<circle cx="50" cy="50" r="7.500" fill="${altin}" stroke="#0008"/>`;
  if (k === 4) ic = oyma(yildiz(16, 5, 37.500), 1.5, mermer) + oyma(yildiz(16, 7, 37.500, T / 32), 1.5, altin) + `<circle cx="50" cy="50" r="10" fill="${tas}" stroke="${altin}" stroke-width="1.6"/>` + oyma(yildiz(8, 3, 7.500), 1.1, altin) + Array.from({ length: 16 }, (_, i) => { const [x, y] = N(42, i / 16 * T).split(' '); return `<circle cx="${x}" cy="${y}" r="1.2" fill="${mermer}" stroke="#0006" stroke-width=".4"/>`; }).join('');
  return `<svg viewBox="0 0 100 100" fill="none" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="${id}" x1=".15" y1=".1" x2=".85" y2=".9"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>${cent}${zemin}${ic}</svg>`;
}
