// Vakitler: Diyanet takvimi (aylık indirilir, telefonda saklanır); yoksa aynı yöntemle cihazda hesaplanır.
import { SEHIRLER } from './veri.js';
export const DK = 6e4, GUN = 864e5, API = 'https://ezanvakti.emushaf.net/';
const tr = t => new Date(+t + 3 * 36e5); // Türkiye saati sabit UTC+3
export const gunNo = k => Date.parse(k + 'T00:00Z') / GUN, kaydir = (k, n) => new Date((gunNo(k) + n) * GUN).toISOString().slice(0, 10);
export const saat = t => tr(t).toISOString().slice(11, 16), haftaGunu = k => (new Date(k + 'T00:00Z').getUTCDay() + 6) % 7;
export const yaz = (k, o) => new Date(k + 'T00:00Z').toLocaleDateString('tr-TR', { timeZone: 'UTC', ...o });

const oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } };
let yer = { sehir: 'İstanbul', ilce: null }, T = {}, onb = {}, ev = null, Tev = {};
const takvimi = (s, i) => ['kulliye-vakit', 'kulliye-vakit-ev'].map(k => oku(k, {})).find(q => q.yer === s + '/' + (i?.no || ''))?.gunler || {};
/* gecici: { s, i: asıl şehir ve ilçe, bas, son: geçici yerde kalınan ilk ve son gün }. O günlerin dışındaki vakitler hep asıl yerindir; hatırlatma ve widget da buna göre gider */
export function yerSec(y) { yer = y; onb = {}; T = takvimi(y.sehir, y.ilce); ev = y.gecici || null; Tev = ev ? takvimi(ev.s, ev.i) : {}; }
// Başka yere geçmeden önce asıl yerin takvimi ayrıca saklanır, dönüşte internet gerekmez
export const evSakla = () => { try { localStorage.setItem('kulliye-vakit-ev', localStorage.getItem('kulliye-vakit') || '{}'); } catch {} };
export function vakit(k) {
  if (onb[k]) return onb[k];
  const E = ev && (k < ev.bas || k > ev.son), d = (E ? Tev : T)[k]; if (d) { const [s, gunes, o, i, a, y] = d.v.map(q => Date.parse(`${k}T${q}:00+03:00`)); return onb[k] = { s, gunes, o, i, a, y }; }
  const s = SEHIRLER.find(x => x.ad === (E ? ev.s : yer.sehir)), [y, a, g] = k.split('-').map(Number), p = new adhan.PrayerTimes(new adhan.Coordinates(s.e, s.b), new Date(y, a - 1, g), adhan.CalculationMethod.Turkey());
  return onb[k] = { s: +p.fajr, gunes: +p.sunrise, o: +p.dhuhr, i: +p.asr, a: +p.maghrib, y: +p.isha };
}
export const bitis = (k, v) => ({ s: () => vakit(k).gunes, o: () => vakit(k).i, i: () => vakit(k).a, a: () => vakit(k).y, y: () => vakit(kaydir(k, 1)).s })[v]();
// Yeni gün gece yarısı değil imsakta başlar; yatsı imsaka kadar aynı güne yazılır
export function bugun(t = Date.now()) { const k = tr(t).toISOString().slice(0, 10); return t < vakit(k).s ? kaydir(k, -1) : k; }
export const hicri = k => T[k]?.h || '';
export const sonGun = () => Object.keys(T).sort().at(-1) || '';

const al = async u => { const r = await fetch(API + u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(r.status); return r.json(); };
const baslik = s => s.toLocaleLowerCase('tr').replace(/(^|[\s-])\p{L}/gu, c => c.toLocaleUpperCase('tr'));
export async function ilceler(sehir) { const l = await al('ilceler/' + SEHIRLER.find(x => x.ad === sehir).no); return l.map(x => ({ ad: baslik(String(x.IlceAdi)), no: String(x.IlceID) })).filter(x => /^\d+$/.test(x.no)).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')); }
export const merkez = (sehir, l) => { const d = s => s.toLocaleLowerCase('tr').replace('â', 'a'); return l.find(x => d(x.ad) === d(sehir)) || l.find(x => /merkez/i.test(x.ad)) || l.find(x => ({ Hatay: 'Antakya', Kocaeli: 'İzmit', Sakarya: 'Adapazarı' })[sehir] === x.ad) || l[0]; };
export async function indir() {
  const y = yer, l = await al('vakitler/' + y.ilce.no), g = {}; const re = /^\d\d:\d\d$/;
  for (const d of l) { const [a, b, c] = String(d.MiladiTarihKisa).split('.'), v = [d.Imsak, d.Gunes, d.Ogle, d.Ikindi, d.Aksam, d.Yatsi]; if (/^\d{4}$/.test(c) && v.every(q => re.test(q))) g[`${c}-${b}-${a}`] = { v, h: String(d.HicriTarihUzun || '') }; }
  if (!Object.keys(g).length) throw Error('boş takvim'); if (y !== yer) return false;
  const kes = kaydir(new Date().toISOString().slice(0, 10), -40); T = Object.fromEntries(Object.entries({ ...T, ...g }).filter(([k]) => k > kes)); onb = {};
  try { localStorage.setItem('kulliye-vakit', JSON.stringify({ yer: y.sehir + '/' + y.ilce.no, gunler: T })); } catch {} return true;
}
export const yakinSehir = (e, b) => SEHIRLER.map(s => [Math.hypot(s.e - e, (s.b - b) * Math.cos(e * Math.PI / 180)), s.ad]).sort((a, c) => a[0] - c[0])[0][1];
