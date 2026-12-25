// Ramazan: ayın günleri, iftara ve sahura kalan süre, mahya yazıları ve kandil dizisi. Kayıt tutmaz, app.js'ten gelenle çizer.
import { ramazanMi } from './takvim.js';
import { vakit, kaydir } from './vakit.js';
/* b: içinde olunan gün, t: an. Ramazan'ın ilk gecesi bir önceki günün akşamıdır, o yüzden mod akşamdan açılır */
export function ramazan(b, t, ornek) {
  let bas = ornek ? kaydir(b, -11) : ramazanMi(b) ? b : ramazanMi(kaydir(b, 1)) ? kaydir(b, 1) : null; if (!bas) return null; let n = 30;
  if (!ornek) { while (ramazanMi(kaydir(bas, -1))) bas = kaydir(bas, -1); for (n = 1; n < 30 && ramazanMi(kaydir(bas, n)); n++); }
  const gun = Math.max(0, Math.round((Date.parse(b) - Date.parse(bas)) / 864e5) + 1), w = vakit(b), aksam = !!ornek || t >= w.a; if (!gun && !aksam) return null;
  if (!aksam) return { bas, n, gun, faz: 'iftar', z: w.a, gece: 0 }; if (gun === n) return { bas, n, gun, faz: 'son', gece: 0 };
  return { bas, n, gun, faz: 'sahur', z: vakit(kaydir(b, 1)).s, gece: gun + 1 }; // gece: ayın kaçıncı gecesi
}
export const mahyaYazi = g => !g ? '' : g === 27 ? 'KADİR GECESİ' : g <= 5 ? 'HOŞ GELDİN' : g <= 15 ? 'RAMAZAN' : g <= 24 ? 'ŞÜKÜR' : 'ELVEDA';
/* Kandil dizisi: her oruç bir kandil. l: her gün için 't' tutuldu, 'k' kazaya kaldı, '' boş; bu: bugünün sırası */
export function kandiller(l, bu) {
  const n = l.length, x = i => 27 + 286 * i / (n - 1), y = i => 13 + 25 * (1 - (2 * i / (n - 1) - 1) ** 2), min = X => `<path class="mn" d="M${X - 3.500} 58V24h7v34zM${X - 5} 24v-3.500h10V24zM${X - 2.600} 20.500V11h5.200v9.500zM${X - 3.400} 11L${X} 1l3.400 10z"/>`;
  return `<svg viewBox="0 0 340 58" aria-hidden="true">${min(8)}${min(332)}<path class="ip" d="M10.500 10.500L${l.map((_, i) => `${x(i).toFixed(1)} ${(y(i) - 4).toFixed(1)}`).join('L')}L329.500 10.500"/>${l.map((d, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(i).toFixed(1)}" r="${i + 1 === bu ? 4.400 : 3.200}" class="${d} ${i + 1 === bu ? 'bu' : ''}"/>`).join('')}</svg>`;
}
