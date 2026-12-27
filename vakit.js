// Vakitler: Diyanet takvimi (aylık indirilir, telefonda saklanır); yoksa aynı yöntemle cihazda hesaplanır.
import { SEHIRLER } from './veri.js';
export const DK = 6e4, GUN = 864e5, API = 'https://ezanvakti.emushaf.net/';
/* Saat dilimi: Türkiye sabit UTC+3 (z boş), başka ülkede IANA adı. ofs dakika verir, saat başına bir kez hesaplanır */
const DF = {}, OF = new Map(); export function ofs(z, t) {
  if (!z) return 180; const h = Math.floor(t / 9e5), a = z + h; let q = OF.get(a); if (q !== undefined) return q; if (OF.size > 4000) OF.clear();
  const p = Object.fromEntries((DF[z] ??= new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })).formatToParts(h * 9e5).map(x => [x.type, +x.value])); OF.set(a, q = (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - h * 9e5) / DK); return q;
}
const an = (z, k, s) => { const u = Date.parse(`${k}T${s}:00Z`); if (!z) return u - 180 * DK; return u - ofs(z, u - ofs(z, u) * DK) * DK; };
/* O anda geçerli yerin saati; geçici yerdeyken dönüşten sonrası asıl yerindir */
const tr = t => { const q = new Date(+t + ofs(yer.ilce?.d?.z, +t) * DK); if (!ev) return q; const k = q.toISOString().slice(0, 10); return k < ev.bas || k > ev.son ? new Date(+t + ofs(ev.i?.d?.z, +t) * DK) : q; };
/* i.d: Türkiye dışındaki yer { u, ua ülke, s bölge no, e, b, z saat dilimi, m pusula sapması } */
export const yerNokta = (s, i) => { if (i?.d) return [i.d.e, i.d.b]; const q = SEHIRLER.find(x => x.ad === s); return [q.e, q.b]; };
export const yerVar = (s, i) => !!i?.d || SEHIRLER.some(x => x.ad === s);
export function ilceTemiz(i) { if (!i || !/^\d+$/.test(i.no)) return null; const o = { ad: String(i.ad), no: String(i.no) }, d = i.d; if (d) { try { if (!Number.isFinite(d.e) || !Number.isFinite(d.b) || Math.abs(d.e) > 90 || Math.abs(d.b) > 180 || !/^\d+$/.test(d.u)) return null; ofs(String(d.z || '-'), 0); } catch { return null; } o.d = { u: String(d.u), ua: String(d.ua), s: String(d.s), e: d.e, b: d.b, z: String(d.z), m: Number.isFinite(d.m) ? d.m : 0 }; } return o; }
export const gunNo = k => Date.parse(k + 'T00:00Z') / GUN, kaydir = (k, n) => new Date((gunNo(k) + n) * GUN).toISOString().slice(0, 10);
/* k verilirse o günün yerinin saati: geçici yerden dönülen günün imsağı evin saatiyle yazılır */
export const saat = (t, k) => (k ? new Date(+t + ofs((ev && (k < ev.bas || k > ev.son) ? ev.i : yer.ilce)?.d?.z, +t) * DK) : tr(t)).toISOString().slice(11, 16), haftaGunu = k => (new Date(k + 'T00:00Z').getUTCDay() + 6) % 7;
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
  const E = ev && (k < ev.bas || k > ev.son), d = (E ? Tev : T)[k], Y = E ? ev : { s: yer.sehir, i: yer.ilce }, z = Y.i?.d?.z; if (d) return onb[k] = listeden(d.v, k, z);
  const [e, b] = yerNokta(Y.s, Y.i), [y, a, g] = k.split('-').map(Number), p = new adhan.PrayerTimes(new adhan.Coordinates(e, b), new Date(y, a - 1, g), adhan.CalculationMethod.Turkey());
  const w = { s: +p.fajr, gunes: +p.sunrise, o: +p.dhuhr, i: +p.asr, a: +p.maghrib, y: +p.isha }; if (Object.values(w).every(Number.isFinite)) return onb[k] = w;
  const t = E ? Tev : T, q = Object.keys(t).sort((x, y) => Math.abs(gunNo(x) - gunNo(k)) - Math.abs(gunNo(y) - gunNo(k)))[0]; return onb[k] = listeden(q ? t[q].v : ['05:00', '07:00', '12:30', '15:30', '18:00', '19:30'], k, z); // kutba yakın yerde güneş doğmaz ya da batmaz: en yakın günün takvimi
}
/* Kuzeyde yazın yatsı gece yarısını aşar, listede yine o günün satırındadır */
function listeden(v, k, z) { let [s, gunes, o, i, a, y] = v.map(q => an(z, k, q)); if (y < a) y = an(z, kaydir(k, 1), v[5]); if (s > gunes) s = an(z, kaydir(k, -1), v[0]); return { s, gunes, o, i, a, y }; }
export const bitis = (k, v) => ({ s: () => vakit(k).gunes, o: () => vakit(k).i, i: () => vakit(k).a, a: () => vakit(k).y, y: () => vakit(kaydir(k, 1)).s })[v]();
// Yeni gün gece yarısı değil imsakta başlar; yatsı imsaka kadar aynı güne yazılır
export function bugun(t = Date.now()) { const k = tr(t).toISOString().slice(0, 10); return t < vakit(k).s ? kaydir(k, -1) : k; }
export const hicri = k => T[k]?.h || '';
export const sonGun = () => Object.keys(T).sort().at(-1) || '';

const al = async u => { const r = await fetch(API + u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(r.status); return r.json(); };
const baslik = s => s.toLocaleLowerCase('tr').replace(/(^|[\s-])\p{L}/gu, c => c.toLocaleUpperCase('tr'));
export async function ilceler(sehir) { const l = await al('ilceler/' + SEHIRLER.find(x => x.ad === sehir).no); return l.map(x => ({ ad: baslik(String(x.IlceAdi)), no: String(x.IlceID) })).filter(x => /^\d+$/.test(x.no)).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')); }
export const merkez = (sehir, l) => { const d = s => s.toLocaleLowerCase('tr').replace('â', 'a'); return l.find(x => d(x.ad) === d(sehir)) || l.find(x => /merkez/i.test(x.ad)) || l.find(x => ({ Hatay: 'Antakya', Kocaeli: 'İzmit', Sakarya: 'Adapazarı' })[sehir] === x.ad) || l[0]; };
/* Türkiye dışı: ülkenin bölgeleri, bölgenin şehirleri; hepsi seçilince iner */
const HA = { 'D.C': 'Washington DC', 'HAVAI ADALARI': 'Hawaii' }, disAd = s => HA[s] || (/[İŞĞ]/.test(s) ? baslik(s) : s.toLowerCase().replace(/(^|[\s\-(])\p{L}/gu, c => c.toUpperCase())), liste = new Map();
const listeAl = async (yol, a, n) => { if (!liste.has(yol)) { const l = (await al(yol)).map(x => ({ ad: disAd(String(x[a])), no: String(x[n]) })).filter(x => /^\d+$/.test(x.no)).sort((x, y) => x.ad.localeCompare(y.ad, 'tr')); if (!l.length) throw Error('boş liste'); liste.set(yol, l); } return liste.get(yol); };
export const bolgeler = u => listeAl('sehirler/' + u, 'SehirAdi', 'SehirID'), yoreler = b => listeAl('ilceler/' + b, 'IlceAdi', 'IlceID');
let sonHam = null; // seçerken inen takvim, hemen ardından gelen indir'de yeniden istenmez
async function disCoz(l, u, s) { const { yerBul, dilimBul, sapma } = await import('./dunya.js'), G = [], F = []; for (const d of l) { const m = String(d.MiladiTarihUzunIso8601).match(/^(\d{4}-\d\d-\d\d)T.*([+-])(\d\d):(\d\d)$/), re = /^\d\d:\d\d$/; if (!m) continue; const f = (m[2] === '-' ? -1 : 1) * (+m[3] * 60 + +m[4]); F.push([m[1], f]); if (re.test(d.GunesDogus) && re.test(d.GunesBatis)) { const t = x => Date.parse(`${m[1]}T${x}:00Z`) - f * DK, a = t(d.GunesDogus), z = t(d.GunesBatis); G.push([a, z < a ? z + GUN : z]); } } if (!G.length) throw Error('boş takvim'); const y = yerBul(G), z = dilimBul(u, s, y.e, y.b, F, ofs); if (!z) throw Error('dilim'); return { ...y, z, m: sapma(y.e, y.b) }; }
export async function disYer(ulke, bolge, yore) { const l = await al('vakitler/' + yore.no), d = await disCoz(l, ulke.no, bolge.no); sonHam = { no: yore.no, l }; return { ad: yore.ad, no: yore.no, d: { u: ulke.no, ua: ulke.ad, s: bolge.no, ...d } }; }
// Her indirişte dilim yeniden denetlenir: yaz saatine geçilince kesinleşir
export async function indir() {
  const y = yer, i = y.ilce, l = sonHam?.no === i.no ? sonHam.l : await al('vakitler/' + i.no), g = {}; sonHam = null; if (i.d) { try { const d = await disCoz(l, i.d.u, i.d.s); if (d.z !== i.d.z) i.d.z = d.z; } catch {} } const re = /^\d\d:\d\d$/;
  for (const d of l) { const [a, b, c] = String(d.MiladiTarihKisa).split('.'), v = [d.Imsak, d.Gunes, d.Ogle, d.Ikindi, d.Aksam, d.Yatsi]; if (/^\d{4}$/.test(c) && v.every(q => re.test(q))) g[`${c}-${b}-${a}`] = { v, h: String(d.HicriTarihUzun || '') }; }
  if (!Object.keys(g).length) throw Error('boş takvim'); if (y !== yer) return false;
  const kes = kaydir(new Date().toISOString().slice(0, 10), -40); T = Object.fromEntries(Object.entries({ ...T, ...g }).filter(([k]) => k > kes)); onb = {};
  try { localStorage.setItem('kulliye-vakit', JSON.stringify({ yer: y.sehir + '/' + y.ilce.no, gunler: T })); } catch {} return true;
}
export const yakinSehir = (e, b) => SEHIRLER.map(s => [Math.hypot(s.e - e, (s.b - b) * Math.cos(e * Math.PI / 180)), s.ad]).sort((a, c) => a[0] - c[0])[0][1];
