// Hicri takvim, dinî günler, kerahat vakitleri ve kıble. Diyanet takvimi indirildiyse onun hicri günü, yoksa Ümmülkura hesabı kullanılır.
import { SEHIRLER } from './veri.js';
import { vakit, kaydir, hicri, haftaGunu, DK } from './vakit.js';
export const AYLAR = ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'];
const duz = s => s.toLocaleLowerCase('tr').replace(/[âàá]/g, 'a').replace(/[îı]/g, 'i').replace(/[ûü]/g, 'u').replace(/[^a-zşçğö]/g, ''), AD = AYLAR.map(duz);
const F = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }), onb = new Map();
/* {g, a, y}: hicri gün, ay (1-12), yıl; kesin: Diyanet takviminden */
export function hicriGun(k) {
  const m = hicri(k).match(/^(\d+) (.+) (\d{4})$/), a = m ? AD.indexOf(duz(m[2])) + 1 : 0; if (a) return { g: +m[1], a, y: +m[3], kesin: true };
  let q = onb.get(k); if (!q) { const p = Object.fromEntries(F.formatToParts(new Date(k + 'T12:00Z')).map(x => [x.type, +x.value])); onb.set(k, q = { g: p.day, a: p.month, y: p.year, kesin: false }); } return q;
}
export const ramazanMi = k => hicriGun(k).a === 9;
/* Kandiller akşamdan başlar: ertesi günün hicri tarihiyle bulunur. gece: o günün akşamı */
export function ozelGun(k) {
  const h = hicriGun(k), y = hicriGun(kaydir(k, 1)), G = { '1.1': 'Hicri yılbaşı', '10.1': 'Aşure günü', '1.9': 'Ramazan başlangıcı', '1.10': 'Ramazan Bayramı', '9.12': 'Arefe', '10.12': 'Kurban Bayramı' }[`${h.g}.${h.a}`];
  if (G) return { ad: G }; if (y.a === 7 && y.g <= 7 && haftaGunu(k) === 3) return { ad: 'Regaip Kandili', gece: true };
  const N = { '12.3': 'Mevlid Kandili', '27.7': 'Miraç Kandili', '15.8': 'Berat Kandili', '27.9': 'Kadir Gecesi' }[`${y.g}.${y.a}`]; return N ? { ad: N, gece: true } : null;
}
export function siradakiler(k, n = 6) { const l = []; for (let i = 0; i < 400 && l.length < n; i++) { const q = kaydir(k, i), o = ozelGun(q); if (o) l.push({ ...o, k: q, kalan: i, kesin: hicriGun(q).kesin }); } return l; }

/* Kerahat: güneş doğduktan sonraki ve batmadan önceki yaklaşık 45 dakika. Üçüncüsü (güneş tepedeyken) birkaç dakikadır, saat verilmez */
export const KERAHAT = 45;
export const kerahat = k => { const w = vakit(k); return [{ ad: 'Güneş doğarken', a: w.gunes, z: w.gunes + KERAHAT * DK }, { ad: 'Güneş batarken', a: w.a - KERAHAT * DK, z: w.a }]; };

/* ---------- kıble ---------- */
const R = Math.PI / 180, KABE = [21.4225, 39.8262], mod = a => ((a % 360) + 360) % 360;
export const yerOf = ad => { const s = SEHIRLER.find(x => x.ad === ad); return [s.e, s.b]; };
export const kibleAci = ([e, b]) => mod(Math.atan2(Math.sin((KABE[1] - b) * R), Math.cos(e * R) * Math.tan(KABE[0] * R) - Math.sin(e * R) * Math.cos((KABE[1] - b) * R)) / R);
export const uzaklik = ([e, b]) => Math.round(6371 * Math.acos(Math.sin(e * R) * Math.sin(KABE[0] * R) + Math.cos(e * R) * Math.cos(KABE[0] * R) * Math.cos((KABE[1] - b) * R)));
/* Güneşin yönü (kuzeyden saat yönünde) ve yüksekliği, derece */
export function gunesYeri(t, [e, b]) {
  const d = t / 864e5 - 10957.5, L = mod(280.46 + .9856474 * d), g = mod(357.528 + .9856003 * d) * R, l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, ep = (23.439 - 4e-7 * d) * R, ra = Math.atan2(Math.cos(ep) * Math.sin(l), Math.cos(l)) / R, de = Math.asin(Math.sin(ep) * Math.sin(l));
  const H = (mod(280.46062 + 360.98564737 * d) + b - ra) * R, y = Math.asin(Math.sin(e * R) * Math.sin(de) + Math.cos(e * R) * Math.cos(de) * Math.cos(H)); return { yon: mod(Math.atan2(-Math.sin(H), Math.tan(de) * Math.cos(e * R) - Math.sin(e * R) * Math.cos(H)) / R), yuk: y / R };
}
export const fark = (a, b) => mod(a - b + 180) - 180;
/* Güneşin tam kıble yönünde olduğu an; o gün yoksa null */
export function kibleSaati(k, yer) { const w = vakit(k), q = kibleAci(yer); let o = null; for (let t = w.gunes; t <= w.a; t += DK) { const f = fark(gunesYeri(t, yer).yon, q); if (o !== null && o < 0 && f >= 0 && f < 20) return t; o = f; } return null; }
