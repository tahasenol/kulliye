import { V, TUR, TEMA, SEHIRLER, YAPILAR, gorunum, renkler, temaAl } from './veri.js';
import { cam } from './cam.js';
import { cek } from './cek.js';
import { muhurVeri, nisan, nisanVeri, ciniRenk, kademe, KADEME } from './muhur.js';
import { canli, zaman, EGIK } from './muhurcan.js';
import { sayfala } from './sayfala.js';
import { karoSvg, kubbeSvg, karoTuval, kubbeTuval, halka } from './ozet.js';
import { ayKaro, karo } from './pano.js';
import { ses, sesAcik, hazir as sesHazir, VAKIT_SESI } from './ses.js';
import { TAKVIM, gunSvg, ornekSvg, bitisik, takvimRenk } from './takvimtema.js';
import { TUR as TESTUR, MODEL as TESMODEL } from './tesbihat.js'; import { tesbihEkrani, zikTemiz } from './zikirekran.js';
import { gokCiz } from './gok.js';
import { tepeKur, ufuk, cizer, unut } from './tepe.js';
import { hicriGun, siradakiler, ozelGun, kerahat, KERAHAT, ramazanMi } from './takvim.js';
import { ramazan, mahyaYazi, kandiller } from './ramazan.js';
import { kibleAc } from './kible.js';
import { icgoruler } from './icgoru.js';
import * as HB from './hatir.js';
import * as WB from './bag.js';
import * as KR from './kurulum.js';
import { tur } from './tur.js';
import { serit } from './serit.js';
import * as YB from './kodyedek.js';
import { DK, vakit, bitis, bugun, kaydir, saat, haftaGunu, yaz, hicri, sonGun, yerSec, ilceler, merkez, indir, yakinSehir, evSakla, yerNokta, yerVar, ilceTemiz } from './vakit.js'; import { yerSecici } from './yersec.js';

const $ = id => document.getElementById(id), kac = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* Üç boyutlu çizim arkadan yüklenir, vakitler ve düğmeler onu beklemez */
let ciz = () => {}, ren = null, K = null, kare = () => false, canliOlabilir = () => false, akar = () => false; const sahneGeldi = import('./sahne.js').then(m => { ciz = m.ciz; ren = m.ren; K = m.kar; cizer(m.ciz); kare = m.kare; canliOlabilir = m.canliOlabilir; akar = m.akar; K.karAc(karli(), .85); m.geriGelince(() => { kucukler.clear(); unut(); ufukO = null; ekran(); }); if (ren) setTimeout(m.hazirla, 1500, () => hosHar || kur !== null || !!dus || document.hidden); }, () => {}).then(() => { $('sahneYok').hidden = !!ren; ekran(); });
/* Yalnız değişen yeri yazar; yeniden kurulan düğmenin odağı yerinde kalır */
const koy = (el, h, hep) => { if (el._h === h && !hep) return; const a = el.contains(document.activeElement) && document.activeElement, s = a && (a.id ? '#' + a.id : [...a.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('')); el.innerHTML = h; el._h = h; if (s) el.querySelector(s)?.focus({ preventScroll: true }); };
const ANAHTAR = 'kulliye-1', cerceve = self !== top, yalin = matchMedia('(display-mode:standalone)').matches || navigator.standalone;

/* ---------- kayıt: yalnız bu cihazda ---------- */
const bos = () => ({ sehir: null, ilce: null, gecici: null, tema: 'halic', acik: false, ses: true, bas: 0, kayit: {}, muaf: {}, hedef: { sabah: 5, cemaat: 3, tam: 6 }, ozel: [], nobet: {}, tesbih: true, tes: { tur: 'ip', model: 'tas', sessiz: false, zik: zikTemiz() }, takvim: 'penc', vses: 'taslar', gok: true, kar: 'kis', ozetGor: '', yedek: 0, borc: {}, odenen: 0, hiz: 1, onden: 0, nitelik: false, nit: {}, naf: {}, nafAc: '', odeGun: {}, eski: null, dolu: null, ilkYil: 0, kitabe: [], ramazan: true, oruc: {}, teravih: {}, orucBorc: 0, hatir: { sahur: false, gir: true, cik: true, dk: 30, v: 'soiay', roz: true } });
/* nafileler gün içindeki sırasıyla; aralık: ekranda çıktığı saatler */
const NAF = { k: ['Kuşluk', 'Güneş yükselince, öğleye kadar', 'servi'], e: ['Evvabin', 'Akşamdan sonra, yatsıya kadar', 'çınar'], t: ['Teheccüd', 'Gece yarısından sonra, imsaka kadar', 'kandil'] };
const SIKLIK = { g: 'Her gün', h: 'Her hafta', t: 'Bir kez' };
const BORC = [...V.map(x => [x[0], x[1]]), ['vitir', 'Vitir']], sayiAl = x => Math.min(99999, Math.max(0, Math.floor(+x) || 0));
const gecerli = d => d && typeof d === 'object' && d.kayit && typeof d.kayit === 'object';
/* Takvimde gerçekten var olan, makul bir gün mü: bozuk yedek dosyası uygulamayı kilitlemesin */
const gunVar = k => { if (typeof k !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(k) || k < '1950' || k > '2200') return false; const t = Date.parse(k + 'T00:00Z'); return t === t && new Date(t).toISOString().startsWith(k); }, GUNMU = k => gunVar(k) ? k : null;
const doluAl = q => q && [q.ilk, q.son].every(gunVar) && q.ilk <= q.son ? { ilk: q.ilk, son: q.son, el: q.el && typeof q.el === 'object' ? q.el : {}, onden: [0, 1, 3].includes(q.onden) ? q.onden : 0 } : null;
/* Kişinin düzenli kılmaya başladığı yıl; yalnız kitabede yazar, takvimi ve seriyi değiştirmez. 0: bilinmiyor */
const ilkYilAl = y => Number.isInteger(y) && y >= 1900 && y <= new Date().getFullYear() ? y : 0;
function temizle(d) { const o = { ...bos(), ...d, kayit: {}, muaf: {} }; for (const [k, g] of Object.entries(d.kayit)) if (gunVar(k)) { const q = Object.fromEntries(Object.entries(g || {}).filter(([v, t]) => V.some(x => x[0] === v) && TUR[t])); if (Object.keys(q).length) o.kayit[k] = q; } for (const k of Object.keys(d.muaf || {})) if (gunVar(k)) o.muaf[k] = 1; o.dolu = doluAl(d.dolu); o.ilkYil = ilkYilAl(d.ilkYil); o.kitabe = (Array.isArray(d.kitabe) ? d.kitabe : []).slice(0, 99).map(q => ({ b: GUNMU(q?.b), s: GUNMU(q?.s) })); o.nobet = {}; for (const k of Object.keys(d.nobet || {})) if (gunVar(k)) o.nobet[k] = 1; o.tesbih = o.tesbih !== false; o.tes = { tur: Object.hasOwn(TESTUR, d.tes?.tur) ? d.tes.tur : 'ip', model: Object.hasOwn(TESMODEL, d.tes?.model) ? d.tes.model : d.tes?.model === 'sedef' ? 'katalin' : 'tas', sessiz: d.tes?.sessiz === true, zik: zikTemiz(d.tes?.zik) }; if (!TAKVIM.some(x => x[0] === o.takvim)) o.takvim = 'penc'; if (!Object.hasOwn(VAKIT_SESI, o.vses)) o.vses = 'taslar'; o.gok = o.gok !== false; if (!['kis', 'hep', 'yok'].includes(o.kar)) o.kar = 'kis'; o.ozetGor = String(o.ozetGor || ''); o.ilce = ilceTemiz(o.ilce); if (o.sehir) o.sehir = String(o.sehir); if (!yerVar(o.sehir, o.ilce)) o.sehir = o.ilce = null; const ge = d.gecici; o.gecici = o.sehir && ge && yerVar(ge.s, ilceTemiz(ge.i)) && GUNMU(ge.bas) && GUNMU(ge.son) && ge.bas <= ge.son ? { s: String(ge.s), i: ilceTemiz(ge.i), bas: ge.bas, son: ge.son } : null; o.tema = temaAl(o.tema); o.acik = o.acik === true; o.ses = o.ses !== false; o.borc = Object.fromEntries(BORC.map(([v]) => [v, sayiAl(d.borc?.[v])]).filter(x => x[1])); o.onden = [0, 1, 3].includes(d.onden) ? d.onden : 0; o.nitelik = o.nitelik === true; o.nit = {}; for (const [k, g] of Object.entries(d.nit || {})) if (gunVar(k)) { const q = Object.fromEntries(Object.entries(g || {}).filter(([v]) => V.some(x => x[0] === v)).map(([v, s]) => [v, ['e', 'n'].filter(x => String(s).includes(x)).join('')]).filter(x => x[1])); if (Object.keys(q).length) o.nit[k] = q; } o.nafAc = Object.keys(NAF).filter(x => String(d.nafAc || '').includes(x)).join(''); o.naf = {}; for (const [k, s] of Object.entries(d.naf || {})) if (gunVar(k)) { const q = Object.keys(NAF).filter(x => String(s).includes(x)).join(''); if (q) o.naf[k] = q; } o.odeGun = d.odeGun && gunVar(d.odeGun.k) ? { k: d.odeGun.k, n: sayiAl(d.odeGun.n) } : {}; o.ramazan = o.ramazan !== false; o.oruc = Object.fromEntries(Object.entries(d.oruc || {}).filter(([k, v]) => gunVar(k) && (v === 't' || v === 'k'))); o.teravih = Object.fromEntries(Object.keys(d.teravih || {}).filter(k => gunVar(k)).map(k => [k, 1])); o.orucBorc = Math.min(9999, sayiAl(d.orucBorc)); o.odenen = sayiAl(d.odenen); o.eski = d.eski && gunVar(d.eski.ilk) ? { ilk: d.eski.ilk, oran: [1, .8, .5].includes(d.eski.oran) ? d.eski.oran : 1, seri: sayiAl(d.eski.seri), n: sayiAl(d.eski.n) } : null; o.hiz = Math.min(50, sayiAl(d.hiz) || 1); const h = d.hatir || {}; o.hatir = { sahur: h.sahur === true, gir: h.gir !== false, cik: h.cik !== false, dk: [15, 30, 45, 60].includes(h.dk) ? h.dk : 30, v: V.map(x => x[0]).filter(v => String(h.v ?? 'soiay').includes(v)).join(''), roz: h.roz !== false }; o.ozel = (Array.isArray(d.ozel) ? d.ozel : []).filter(x => x && typeof x.ad === 'string' && x.ad.trim() && Object.hasOwn(SIKLIK, x.tur)).slice(0, 100).map((x, i) => ({ id: i + 1, ad: x.ad.trim().slice(0, 140), tur: x.tur, is: Object.fromEntries(Object.keys(x.is || {}).filter(k => k === 'x' || gunVar(k)).map(k => [k, 1])) })); o.bas = o.bas > 1.75e12 && o.bas < Date.now() ? +o.bas : 0; o.hedef = Object.fromEntries(Object.entries(bos().hedef).map(([k, v]) => [k, Math.max(1, +d.hedef?.[k] || v)])); const er = Math.floor(+d.hedef?.erken); if (er >= 1) o.hedef.erken = Math.min(35, er); return o; }
let D; try { D = JSON.parse(localStorage.getItem(ANAHTAR)); } catch {} if (!gecerli(D)) try { const h = localStorage.getItem(ANAHTAR); if (h) localStorage.setItem(ANAHTAR + '-bozuk', h); } catch {} D = gecerli(D) ? temizle(D) : bos(); // okunamayan kayıt üstüne yazılmadan önce ayrıca saklanır
/* Başka bir sekme de yazmış olabilir: taban ortak son hâl, m buradaki, o oradaki. Yalnız değişen taraf geçerlidir, ikisi de değiştiyse alan alan inilir */
const duzMu = x => !!x && typeof x === 'object' && !Array.isArray(x), ayniMi = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const birles = (t, m, o) => ayniMi(m, t) ? o : ayniMi(o, t) || !duzMu(m) || !duzMu(o) ? m : Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(o)])].map(k => [k, birles(duzMu(t) ? t[k] : undefined, m[k], o[k])]).filter(x => x[1] !== undefined));
const hamOku = () => { try { return localStorage.getItem(ANAHTAR); } catch { return null; } }; let sonHam = hamOku(), taban = JSON.stringify(D);
let kayitHata = false, susO = null, susA = null, susT = null; const sakla = () => {
  susO = susA = susT = null; const su = hamOku(); if (su && su !== sonHam) try { const o = JSON.parse(su); if (gecerli(o)) { D = temizle(birles(JSON.parse(taban), JSON.parse(JSON.stringify(D)), JSON.parse(JSON.stringify(temizle(o))))); D.kitabe = []; yerSec(D); } } catch {}
  try { const h = JSON.stringify(D); localStorage.setItem(ANAHTAR, h); sonHam = taban = h; kayitHata = false; } catch { kayitHata = true; } YB.esitle(yedekVeri, yedekCiz); };
addEventListener('storage', e => { if (e.key !== ANAHTAR || !e.newValue || kayitHata) return; let o; try { o = JSON.parse(e.newValue); } catch {} if (!gecerli(o)) return; const T = D.tema + D.acik; D = temizle(o); sonHam = e.newValue; taban = JSON.stringify(D); susO = susA = susT = null; yerSec(D); if (!D.sehir) return; sesCiz(); if (T !== D.tema + D.acik) tema(D.tema); if (acikGun && $('gun').open) gunCiz(); ekran(); });
/* yedeklenen içerik; yalnız bu telefonu ilgilendiren tarihler karşılaştırmayı bozmasın diye dışarıda kalır */
const yedekVeri = () => JSON.stringify({ uygulama: 'kulliye', ...D, yedek: 0, yedekSus: 0, ipucu: undefined, ozetGor: '' });
if (D.sehir) yerSec(D);

// R: seçili temanın o anki hâli, GECE: törenin hep koyu hâli
let R = gorunum(D.tema, D.acik), GECE = gorunum(D.tema);
/* Ortaköy temasında selatin camiinin yerinde Ortaköy Camii yükselir. Yedi tepenin üçüncüsünde ise son yapı külliye değil Ortaköy Camii'dir; o tepede selatin camii yerinde kalır. t: kaçıncı tepe, 0'dan */
const turNo = () => susT ??= insaat().tur, ortSon = (j, t) => j === 4 && t % 7 === 2, yapiAd = (j, t = turNo()) => ortSon(j, t) ? 'Ortaköy Camii' : j !== 3 ? YAPILAR[j][0] : R.yapiAdi || (R.su && t % 7 !== 2 ? 'Ortaköy Camii' : YAPILAR[3][0]);
/* Yapının kendi görünüşüyle çizimi: [tema, ek seçenekler]. Diyar temalarında üçüncü tepenin Ortaköy Camii o manzarada, kendi taşıyla durur */
const yapiO = (T, i, t) => ortSon(i, t) ? [T.eser ? { ...T, r: TEMA.ortakoy.r, dok: null } : T.su ? T : { ...T, r: T.duz ? T.r : TEMA.ortakoy.r, su: !T.duz, rihtim: TEMA.ortakoy.rihtim, kara: true }, { i: 5, P: YAPILAR[4][1] * 5 }] : [T, i === 3 && T.su && !T.eser && t % 7 === 2 ? { asil: true } : {}];
const cizY = (c, T, { tur: t = turNo(), ...o }) => { const [Y, e] = yapiO(T, o.i, t); return ciz(c, Y, { ...o, ...e, ...(Y.kara ? { manzara: false } : {}) }); };

/* ---------- hesap ---------- */
const adet = k => Object.keys(D.kayit[k] || {}).length;
const ilkGun = () => { const a = D.bas ? bugun(D.bas) : bugun(), b = Object.keys(D.kayit).reduce((m, k) => k < m ? k : m, a); return b; };
// Eksik sayımı uygulamanın kurulduğu günden başlar; daha eski bir güne konan işaret aradaki günleri borç yapmaz
const basGun = () => D.bas ? bugun(D.bas) : ilkGun();
// İlk gün, uygulama kurulmadan önce çıkmış vakitler istenmez
const gerek = k => V.map(x => x[0]).filter(v => D.kayit[k]?.[v] || k !== bugun(D.bas || Date.now()) || bitis(k, v) > D.bas);
const eksikler = k => D.muaf[k] || k < basGun() ? [] : gerek(k).filter(v => !D.kayit[k]?.[v]);
const tamam = k => adet(k) > 0 && !gerek(k).some(v => !D.kayit[k]?.[v]);
function seri() {
  const b = bugun(), ilk = D.eski ? basGun() : ilkGun(), E = D.eski?.seri || 0; let n = tamam(b) ? 1 : 0, k = kaydir(b, -1); while (k >= ilk && (tamam(k) || D.muaf[k])) { if (!D.muaf[k]) n++; k = kaydir(k, -1); } if (k < ilk) n += E;
  const kopuk = k >= basGun() ? k : null; let geri = 0; if (kopuk) { let q = kaydir(k, -1); while (q >= ilk && (tamam(q) || D.muaf[q])) { if (!D.muaf[q]) geri++; q = kaydir(q, -1); } if (q < ilk) geri += E; } return { n, kopuk, geri };
}
function enUzun() { let e = D.eski?.seri || 0, n = e; const b = bugun(); for (let k = D.eski ? basGun() : ilkGun(); k <= b; k = kaydir(k, 1)) { if (D.muaf[k]) continue; if (tamam(k)) e = Math.max(e, ++n); else if (k < b) n = 0; } return e; }
const hepsi = () => Object.entries(D.kayit).flatMap(([k, g]) => Object.entries(g).map(([v, t]) => ({ k, v, t })));
/* Yedeksiz geri dönen kişinin eski dönemi: { ilk: başladığı gün, oran, seri, n: vakit sayısı }. Günler işaretlenmez, yalnız taş ve seri olarak eklenir; o günlere sonradan konan işaret iki kez sayılmaz */
/* Uygulamadan önceki düzenli dönem: başlangıçtan kurulumdan önceki güne kadar her gün beş vakit kayda yazılır; takvim, seri ve yapı bunları olağan gün sayar.
   dolu: { ilk, son, el, onden }. onden: önceki ilk yapı, el: doldurmadan önce o aralıkta elle konmuş kayıtlar, geri alınınca yerine döner */
const TAMGUN = () => ({ s: 'v', o: 'v', i: 'v', a: 'v', y: 'v' });
function bosalt() { const q = D.dolu; if (!q) return; for (let k = q.ilk; k <= q.son; k = kaydir(k, 1)) if (q.el[k]) D.kayit[k] = q.el[k]; else delete D.kayit[k]; D.onden = q.onden; D.dolu = null; D.kitabe = []; }
function doldur(ilk) { bosalt(); D.eski = null; const son = kaydir(D.bas ? basGun() : bugun(), -1), el = {}; for (let k = ilk; k <= son; k = kaydir(k, 1)) { if (D.muaf[k]) continue; const g = D.kayit[k]; if (g) el[k] = g; D.kayit[k] = { ...TAMGUN(), ...g }; } D.dolu = { ilk, son, el, onden: D.onden }; D.onden = 0; D.kitabe = []; }
const dolgu = k => !!D.dolu && k >= D.dolu.ilk && k <= D.dolu.son && Object.keys(D.dolu.el[k] || {}).length < 5;
const eskiN = () => D.eski ? Math.max(0, D.eski.n - Object.keys(D.kayit).reduce((t, k) => t + (k < basGun() ? adet(k) : 0), 0)) : 0;
const toplam = () => Object.keys(D.kayit).reduce((t, k) => t + adet(k), D.odenen + eskiN());
const eksik = () => { let n = 0; for (let k = basGun(), b = bugun(); k < b; k = kaydir(k, 1)) n += eksikler(k).length; return n; };
/* Yapı kılınan toplam vakitle yükselir, seri kopsa da yıkılmaz. Biten yapı bir sonraki vakte kadar ekranda kalır */
const DEVIR = YAPILAR.reduce((t, y) => t + y[1] * 5, 0);
/* Önceden kılan kişi ileriden başlar: ilk yapılar hazır sayılır, kişinin kendi sayıları değişmez */
const hazir = () => YAPILAR.slice(0, D.onden).reduce((t, y) => t + y[1] * 5, 0);
function insaat(n = toplam()) { if (!n && D.onden) return { tur: 0, i: D.onden, q: 0, P: YAPILAR[D.onden][1] * 5 }; n += hazir(); const tur = n ? Math.floor((n - 1) / DEVIR) : 0; let q = n - tur * DEVIR, i = 0; while (i < YAPILAR.length - 1 && q > YAPILAR[i][1] * 5) q -= YAPILAR[i++][1] * 5; return { tur, i, q, P: YAPILAR[i][1] * 5 }; }

/* ---------- nitelik: e geciktirmeden, n sünnetiyle; cemaat vaktin türünde durur. Yalnız vaktinde kılınanlarda sayılır ---------- */
const nitel = (k, v) => 'vc'.includes(D.kayit[k]?.[v] || '-') ? D.nit[k]?.[v] || '' : '';
function nitDegis(k, v, h) { const s = nitel(k, v), y = s.includes(h) ? s.replace(h, '') : s + h, g = D.nit[k] ??= {}; if (y) g[v] = y; else delete g[v]; if (!Object.keys(g).length) delete D.nit[k]; sakla(); }
/* Yapının süsü, o yapının taşlarını koyan vakitlerden gelir. Vakitlerin beşte üçü işaretliyse süs tamdır; [çini, altın, oyma] sayıları */
const susListe = () => susO ??= { l: Object.keys(D.kayit).sort().flatMap(k => V.filter(([v]) => D.kayit[k][v]).map(([v]) => { const s = nitel(k, v); return [D.kayit[k][v] === 'c', s.includes('e'), s.includes('n')]; })), y: {} };
const susSay = (bas, P) => { const n = [0, 0, 0]; for (const x of susListe().l.slice(Math.max(0, bas), Math.max(0, bas + P))) x.forEach((q, j) => n[j] += q); return { n, o: n.map(x => Math.min(1, x / (P * .6))), P }; }, yapiBas = (t, i) => t * DEVIR + YAPILAR.slice(0, i).reduce((t, y) => t + y[1] * 5, 0) - hazir() - D.odenen - eskiN();
const susTepe = t => D.nitelik ? (susListe().y['t' + t] ??= susSay(yapiBas(t, 4), YAPILAR[4][1] * 5)).o : undefined;
function sus(i) {
  if (!D.nitelik) return null; susListe();
  return susO.y[i] ??= (() => { const I = insaat(), P = YAPILAR[i][1] * 5, n = [0, 0, 0]; return i > I.i && !I.tur ? { n, o: n, P } : susSay(yapiBas(Math.max(0, I.tur - (i > I.i)), i), P); })();
}

/* ---------- nafileler ---------- */
const nafVar = (k, x) => !!D.naf[k]?.includes(x), nafSay = x => Object.values(D.naf).filter(s => s.includes(x)).length, avlu = () => susA ??= Object.keys(D.naf).sort().map(k => Object.keys(NAF).filter(x => nafVar(k, x)).join('')).join('');
function nafDegis(k, x) { const s = D.naf[k] || '', v = s.includes(x), y = v ? s.replace(x, '') : s + x; if (y) D.naf[k] = y; else delete D.naf[k]; sakla(); return !v; }
/* Şimdi kılınabilecek ya da bugün kılınmış olanlar: [gün, nafile]. Teheccüd imsaktan güneşe kadar dünün gecesine işaretlenebilir */
function nafSimdi(b, t) { const w = vakit(b), s = vakit(kaydir(b, 1)).s, d = kaydir(b, -1), l = [], ac = x => D.nafAc.includes(x); if (ac('t') && t < w.gunes) l.push([d, 't']); if (ac('k') && ((t >= w.gunes + 45 * DK && t < w.o - 15 * DK) || nafVar(b, 'k'))) l.push([b, 'k']); if (ac('e') && ((t >= w.a && t < w.y) || nafVar(b, 'e'))) l.push([b, 'e']); if (ac('t') && (t >= (w.a + s) / 2 || nafVar(b, 't'))) l.push([b, 't']); return l; }

/* ---------- ortak ---------- */
let sekme = 'bugun', acikGun = null, ay = '', yon = .62, secili = null, silSor = false;
const tk = '<i class="tk"><svg viewBox="0 0 24 24"><path d="M5 12.500l5 5L19 7"/></svg></i>';
const sure = ms => { const d = Math.max(1, Math.ceil(ms / DK)), s = Math.floor(d / 60); return s ? `${s}:${String(d % 60).padStart(2, '0')}` : `${d} dk`; };
const cumaMi = (k, v) => v === 'o' && haftaGunu(k) === 4;
let zam, geriAl = null; // açık pencere varsa bildirim onun içinde görünür; geri verilirse yanında Geri al düğmesi çıkar
const bildir = (s, geri) => { const n = $('not'); (document.querySelector('dialog[open]') || document.body).append(n); geriAl = geri || null; n.innerHTML = `<span>${kac(s)}</span>${geri ? '<button id="notGeri">Geri al</button>' : ''}`; n.offsetWidth; n.classList.toggle('dugmeli', !!geri); n.classList.add('ac'); clearTimeout(zam); zam = setTimeout(() => { n.classList.remove('ac'); geriAl = null; }, geri ? 7000 : 3400); };
$('not').onclick = e => { if (!e.target.closest('#notGeri') || !geriAl) return; const f = geriAl; geriAl = null; clearTimeout(zam); $('not').classList.remove('ac'); f(); };
const simdiki = () => { const b = bugun(), t = Date.now(), w = vakit(b), v = V.find(([x]) => t >= w[x] && t < bitis(b, x)); return { b, t, v, sonra: v ? null : ['o', 'Öğleye'] }; };

/* ---------- Bugün ---------- */
let dus = 0, kur = null, kurNo = 0, kurKes = 3; // kur: yeniden kurulurken yapının 0-1 arası tamamlanan bölümü, değilse null
/* Kurulumların ortak saati: her(geçen ms, karenin ms'si, keskinlik) her karede çalışır, false dönerse durur. Tek bir takılan kare hareketi sıçratmaz;
   telefon yetişemiyorsa hareket sürerken keskinlik iner, durunca çağıran tam keskin çizer */
function saatci(her) { let once = 0, top = 0, ort = 16, n = 0, kes = 3; const f = t => { const g = once ? t - once : 0; once = t; top += Math.min(g, Math.max(34, ort * 1.6)); if (g) ort += (Math.min(g, 400) - ort) * .2; if (++n % 20 === 0 && kes > 2 && (ort > 38 || ort > 19.5 && ort < 31)) kes -= .5; if (her(top, g, kes) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const kis = x => Math.max(0, Math.min(1, x)), yum = x => x * x * (3 - 2 * x);
/* Bugün ve Seri'nin üstünde aynı sahne durur: tuval, sayı ve mühür o an açık ekranınkidir */
const muhurB = canli($('muhur')), muhurS = canli($('muhur2')), hero = () => sekme === 'seri' ? { c: $('sahneS'), sayi: $('no2'), m: muhurS } : { c: $('sahne'), sayi: $('sayi'), m: muhurB };
function sahneCiz() {
  const c = hero().c, { i, q, P } = insaat(), b = Math.min(q, adet(bugun())), o = { i, konan: q, dun: q === P ? q : q - b, yon, dus, ust: c.clientHeight < 270 ? 12 : denizli() ? 48 : 62, alt: c.clientHeight < 270 ? 7 : 0, gok: onizle ? 'gece' : gok(), arka: gokyuzu, yazi: mahyaYazi(ram()?.gece), sus: sus(i)?.o, avlu: avlu(), ...canliHal() }; cizildi = true; if (kur !== null) { Object.assign(o, { kurulum: kur, dun: q, dus: 0, yon: yon - .7 * (1 - kur) ** 1.4, enD: kurKes }); const a = $('asm').children[i]; if (a) a.firstChild.style.width = q * kur / P * 100 + '%'; }
  cizY(c, R, o); ufukBak(c, o);
}
/* ---------- canlı sahne: kar ve Boğaz ---------- */
/* Yapı bir kez çizilir; kar ile su onun önünde ve arkasında akar. Döngü yalnız sahne gözün önündeyken döner, yarım dakika dokunulmazsa ağırlaşıp durur, dokununca sürer.
   Hava sakinken ve parmak yokken saniyede otuz kare yeter; telefon ısınmaz. Savrulurken, çekilirken, dokunurken tam hızda çizilir */
let canliT = 0, canliOnce = 0, canliIs = 0, dokunus = performance.now(), cizildi = false, canliHiz = 1, canliOrt = 16, canliN = 0, ortuSon = 0, canliCiz = 0; const UYKU = 3e4;
const karli = () => D.kar === 'hep' || (D.kar === 'kis' && [11, 0, 1].includes(new Date().getMonth())), denizli = () => !!R.su && D.gok;
const canliHal = () => { const k = karli() && !!K, a = azH(); ortuSon = k ? a ? 1 : K.ortuNe() : 0; return { manzara: D.gok, kar: ortuSon, tane: k && !a, t: canliT }; };
const denizGok = taban => taban === undefined ? R.su ? {} : { deniz: D.tema } : { taban, deniz: R.eser || true };
const torenGok = () => GECE.su ? { manzara: true, arka: (x, w, h, taban) => gokCiz(x, w, h, { gok: 'gece', acik: false, ay: 0, u: null, ...denizGok(taban) }) } : {};
const karKur = () => { K?.karAc(karli(), .85); canliBak(); };
const canliOlur = () => !!ren && canliOlabilir() && !!D.sehir && !document.hidden && !azH() && (karli() || (D.gok && akar(R))) && (sekme === 'bugun' || sekme === 'seri') && !document.querySelector('dialog[open]') && hero().c.getBoundingClientRect().bottom > 0;
function canliDon(z) {
  canliIs = 0; const bos = z - dokunus; if (!canliOlur() || bos > UYKU + 7e3) { canliOnce = 0; return; } canliIs = requestAnimationFrame(canliDon); const g = canliOnce ? z - canliOnce : 16; canliOnce = z; canliOrt += (Math.min(g, 200) - canliOrt) * .06; canliN++;
  const dt = Math.min(.05, g / 1000); canliHiz += ((bos > UYKU ? 0 : 1) - canliHiz) * (1 - Math.exp(-dt * 1.2)); canliT += dt * canliHiz; if (karli()) { K.karDin(bos > UYKU); K.karAdim(dt); }
  if (cizildi) { cizildi = false; return; } if (kur !== null || dus || (canliOrt > 25 && canliN % 2) || (bos > 1200 && (!karli() || K.karSakin()) && z - canliCiz < 26)) return; canliCiz = z; // yetişemeyen telefonda iki karede bir çizilir
  if ((karli() && Math.abs(K.ortuNe() - ortuSon) > .012) || !kare(canliT, hero().c)) sahneCiz(); cizildi = false;
}
/* Tespih ekranı uygulama boştayken hazırlanır, ilk açılışında takılmasın */
sahneGeldi.then(() => { if (!ren) return; let n = 0; const bak = () => { if (!D.sehir || document.hidden || kur !== null || dus || performance.now() - dokunus < 900 || document.querySelector('dialog[open]')) return void (n++ < 90 && setTimeout(bak, 700)); tes.isit(R); }; setTimeout(bak, 4200); });
const canliBak = () => { if (!canliIs && performance.now() - dokunus < UYKU && canliOlur()) canliIs = requestAnimationFrame(canliDon); };
for (const o of ['pointerdown', 'touchstart', 'scroll']) addEventListener(o, () => { dokunus = performance.now(); canliBak(); }, { passive: true, capture: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) { dokunus = performance.now(); canliBak(); } }); setInterval(canliBak, 600);
/* Parmağın sahnedeki yeri ve hızı kara rüzgâr olur */
{ let p = null; const yel = (X, Y) => { if (!K || !karli()) return; const r = hero().c.getBoundingClientRect(), z = performance.now(), x = (X - r.left) / r.width - .5, y = 1 - (Y - r.top) / r.height; if (p && z - p.z < 120 && z > p.z) K.karParmak(x, y, kis2((x - p.x) / (z - p.z) * 1000), kis2((y - p.y) / (z - p.z) * 1000)); p = { x, y, z }; }, kis2 = v => Math.max(-3.2, Math.min(3.2, v)); for (const id of ['s-bugun', 's-seri']) { $(id).addEventListener('touchmove', e => yel(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); $(id).addEventListener('pointermove', e => { if (e.pointerType === 'mouse') yel(e.clientX, e.clientY); }); } }
const gok = () => { const { b, t } = simdiki(), w = vakit(b); return t < w.gunes ? 'sabah' : t < w.i ? 'gunduz' : t < w.a - 40 * DK ? 'ikindi' : t < w.y ? 'aksam' : 'gece'; };
/* gece: akşamdan imsaka geçen bölüm; ay o süre içinde ağır ağır yürür */
const gokyuzu = (x, w, h, taban, yer) => { if (!D.gok || R.duz) return; vakitGok(x, w, h, taban); if (taban === undefined && yer && ufukO && ufukO.c.width === w) { const o = ufukO; x.globalAlpha = o.a; x.drawImage(o.c, 0, Math.round(yer.y - yer.r * .30 - o.y0)); x.globalAlpha = 1; const g = x.createLinearGradient(0, h * .8, 0, h); g.addColorStop(0, R.bg + '00'); g.addColorStop(1, R.bg); x.fillStyle = g; x.fillRect(0, h * .8, w, h * .2 + 1); } };
const vakitGok = (x, w, h, taban) => { const { b, t } = simdiki(), q = vakit(b), g = onizle ? 'gece' : gok(), a = t >= q.a ? q.a : 0, u = onizle ? .4 : a ? (t - a) / (vakit(kaydir(b, 1)).s - a) : null; gokCiz(x, w, h, { gok: g, acik: D.acik, ay: onizle ? 12 : u === null ? 0 : hicriGun(b).g, u, ...denizGok(taban) }); };
function muhurCiz(n) { const m = hero().m, a = n + D.tema + D.acik; if (a === m.ad) return; m.ad = a; m.koy(muhurVeri(n, R)); }
/* Sabahın son vakti: işaretlenmez, sabah ile öğlenin arasında saatini gösterir */
const GUNES = z => `<div class="gun" role="img" aria-label="Güneş ${z}, sabah namazının son vakti">Güneş<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18.500h18M7.500 18.500a4.500 4.500 0 0 1 9 0M12 10.500V5M9.700 7.200L12 5l2.300 2.200M5.300 11.800l1.300 1.300M18.700 11.800l-1.300 1.300"/></svg><time>${z}</time></div>`;
/* Seri sayısının hane sayısı: çek-bırak simgesi sayının hemen sağına buna göre oturur */
const haneYaz = (el, n) => { const h = String(n).length; el.dataset.h = h; el.style.setProperty('--h', h); };
function bugunCiz(sahne = true) {
  const { b, t, v } = simdiki(), w = vakit(b), g = D.kayit[b] || {}, r = seri(), { i, q, P, tur } = insaat();
  $('yer').textContent = yerAdi(D.sehir, D.ilce); $('tarih').textContent = [D.gecici && 'geçici', yaz(b, innerWidth < 390 ? { day: 'numeric', month: 'short', weekday: 'short' } : { day: 'numeric', month: 'long', weekday: 'long' }), hicri(b).replace(/ \d+$/, '') || (takvimBak && 'yaklaşık saat'), D.muaf[b] && 'muaf', D.nobet[b] && 'nöbet'].filter(Boolean).join(' · ');
  haneYaz($('sahne').parentElement, r.n); if (!sayiyor && kur === null) { $('sayi').textContent = r.n; muhurCiz(r.n); } $('yapi').textContent = tur ? `${tepeAdi(tur)} tepe, ${kucukAd(yapiAd(i))}` : yapiAd(i); $('tepeBtn').hidden = !ren; tugCiz(q); $('kalan').textContent = !toplam() && !D.onden ? 'İlk taş için bir vakit işaretle' : q === P ? 'Tamamlandı' : `${P - q} vakit sonra biter`; $('sahne').setAttribute('aria-label', `${yapiAd(i)} inşaatı, ${P} vaktin ${q} tanesi kondu`);
  $('asm').innerHTML = YAPILAR.map((y, j) => `<i style="flex:${Math.sqrt(y[1])}"><u style="width:${j < i ? 100 : j === i ? q / P * 100 : 0}%"></u></i>`).join('');
  const ad = v && (cumaMi(b, v[0]) ? 'Cumanın' : v[2]), d = v && g[v[0]];
  const kl = v && !d && !D.muaf[b] ? (bitis(b, v[0]) - t) / DK : 1e9, ker = v?.[0] === 'i' && kl <= KERAHAT; // kılınmamış vaktin son yarım saati, ikindide kerahat sarı; son on beş dakika kırmızı
  koy($('koc'), `<div><span class="alt">${v ? ad + ' çıkmasına' + (ker ? ', kerahat' : '') : cumaMi(b, 'o') ? 'Cumaya' : 'Öğleye'}</span><strong></strong></div>` + (!v ? '' : !d && cumaMi(b, v[0]) ? '<div class="iki"><button class="go bos" id="ogle" aria-label="Öğle namazını kıldım">Öğle</button><button class="go" id="kildim">Cuma kıldım</button></div>' : d === 'v' && !D.nitelik && !cumaMi(b, v[0]) && taze?.k === b && taze.v === v[0] && t < taze.t + CEM ? '<div class="iki"><button class="go bos" id="cemaat">Cemaatle</button><button class="go on" id="kildim">Kılındı</button></div>' : `<button class="go ${d ? 'on' : ''}" id="kildim">${d ? 'Kılındı' : 'Kıldım'}</button>`)); const sy = $('koc').querySelector('strong'); sy.className = kl <= 15 ? 'son' : kl <= 30 || ker ? 'az' : ''; sy.textContent = sure((v ? bitis(b, v[0]) : w.o) - t);
  koy($('bes'), V.map(([x, a]) => { const yok = t < w[x], s = v?.[0] === x, k = g[x]; if (cumaMi(b, x)) a = 'Cuma'; const gec = !yok && !s && !k && eksikler(b).includes(x); return `<button class="${s ? 'simdi' : ''} ${yok ? 'yok' : ''} ${k ? 'on t-' + k : ''} ${gec ? 'gec' : ''}" data-v="${x}" ${yok ? 'disabled' : ''} aria-label="${a} ${saat(w[x])}, ${k ? TUR[k] : yok ? 'girmedi' : s ? 'şimdi' : 'işaretlenmedi'}">${a}${tk}<time>${saat(w[x])}</time></button>` + (x === 's' ? GUNES(saat(w.gunes)) : ''); }).join(''));
  nitCiz(b, t); ramCiz(b, t); seritKoy(vakitSat(b, t)); rozetle(); const gh = D.ozel.filter(x => x.tur === 'g'), nf = nafSimdi(b, t), bk = borcTop(), od = D.odeGun.k === b ? D.odeGun.n : 0; $('gunluk').hidden = !gh.length && !nf.length && !bk; koy($('gunluk'), nf.map(([k, x]) => `<button data-nf="${x}" data-k="${k}" class="${nafVar(k, x) ? 'on' : ''}" aria-pressed="${nafVar(k, x)}">${tk}<span>${NAF[x][0]}</span></button>`).join('') + (bk ? `<button data-ode="1" class="${od >= D.hiz ? 'on' : ''}" aria-label="Bir kaza namazı kıldım, bugün ${od} / ${D.hiz}">${tk}<span>Kaza ${od} / ${D.hiz}</span></button>` : '') + gh.map(x => `<button data-i="${x.id}" class="${x.is[b] ? 'on' : ''}" aria-pressed="${!!x.is[b]}">${tk}<span>${kac(x.ad)}</span></button>`).join(''));
  const dun = kaydir(b, -1), e = eksikler(dun).length, kc = kacanlar()[0]; if (kc) $('kacanV').textContent = cumaMi(b, kc) ? 'Seç' : 'Vaktinde'; if (kc) $('kacanYazi').textContent = `${cumaMi(b, kc) ? 'Cuma' : V.find(x => x[0] === kc)[1]} işaretlenmedi`; if (e) $('uyariYazi').textContent = r.kopuk === dun && r.geri ? `Dünden ${e} vakit eksik. Kaza edersen ${r.geri} günlük serin sürer.` : `Dünden ${e} vakit eksik.`;
  const tp = topluL(); if (tp.length > 1) { $('topluYazi').textContent = tp.length === 5 ? 'Bugün hiçbir vakit işaretlenmedi' : `${tp.map((x, i) => { const a = cumaMi(b, x) ? 'Cuma' : V.find(q => q[0] === x)[1]; return i ? a.toLocaleLowerCase('tr') : a; }).join(', ')} işaretlenmedi`; $('topluHepsi').textContent = tp.length === 5 ? 'Beşini de kıldım' : tp.length === 2 ? 'İkisini de kıldım' : 'Hepsini kıldım'; } const son = Math.max(D.yedek + 30 * 864e5, D.bas + 3 * 864e5, (D.yedekSus || 0) + 30 * 864e5); // Aynı anda tek şerit görünür, sıra önem sırasıdır
  const serit = [['tesbihSerit', D.tesbih && taze && t < taze.t + 20 * DK && D.kayit[taze.k]?.[taze.v]], ['hatirSerit', HB.kopuk()], ['uyari', e], ['toplu', tp.length > 1], ['kacan', kc], ['ozetSerit', (haftaGunu(b) === 0 || (haftaGunu(b) === 6 && t >= w.a)) && D.ozetGor !== ozetPzt() && haftaVar(ozetPzt())], ['yedekSerit', !cerceve && !YB.calisir() && toplam() >= 10 && t >= son], ['ipucu', !yalin && !cerceve && !D.ipucu]], ilk = serit.find(x => x[1])?.[0]; for (const [id] of serit) $(id).hidden = id !== ilk; if (ilk === 'ipucu') { $('ipucuYazi').textContent = ekle ? 'Bildirimler ve tek dokunuşla açılış için ana ekrana ekle.' : IOS && toplam() ? 'Ana ekrana ekle: Paylaş, sonra “Ana Ekrana Ekle”. Buradaki kayıtlar oraya geçmez; önce Ayarlar’dan yedeği aç, orada kodunu yaz.' : 'Ana ekrana ekle: tarayıcının paylaş ya da menü tuşundan “Ana Ekrana Ekle”.'; $('ipucuKapat').textContent = ekle ? 'Ekle' : 'Tamam'; } if (sahne) sahneCiz();
}
/* Az önce işaretlenen vaktin nasıl kılındığı; yirmi dakika sonra çekilir, sonra gün penceresinden düzeltilir */
function nitCiz(b, t) {
  const a = D.nitelik && taze && t < taze.t + 20 * DK && 'vc'.includes(D.kayit[taze.k]?.[taze.v] || '-'); $('nit').hidden = !a; if (!a) return; const { k, v } = taze, s = nitel(k, v), c = cumaMi(k, v), ad = c ? 'Cuma' : V.find(x => x[0] === v)[1]; $('nit').setAttribute('aria-label', `${ad} nasıl kılındı`);
  koy($('nit'), (c ? [] : [['c', 'Cemaatle', D.kayit[k][v] === 'c'], ['e', 'Geciktirmeden', s.includes('e')]]).concat([['n', 'Sünnetiyle', s.includes('n')]]).map(([h, y, on]) => `<button data-n="${h}" class="${on ? 'on' : ''}" aria-pressed="${on}">${y}</button>`).join(''));
}
$('nit').onclick = e => { const h = e.target.closest('button')?.dataset.n; if (!h || !taze) return; const { k, v } = taze; if (h === 'c') { D.kayit[k][v] = D.kayit[k][v] === 'c' ? 'v' : 'c'; sakla(); hatirla(); } else nitDegis(k, v, h); const l = $('nit').scrollLeft; bugunCiz(); $('nit').scrollLeft = l; };
/* ---------- Ramazan ---------- */
let onizle = null; // Ayarlar'dan açılan örnek: kendi kaydıyla çalışır, kişinin kaydına dokunmaz
function ram(b = bugun(), t = Date.now()) { return onizle || D.ramazan ? ramazan(b, t, !!onizle) : null; }
const ramGunler = r => Array.from({ length: r.n }, (_, i) => kaydir(r.bas, i)), ramK = () => onizle || D;
function ramCiz(b, t) {
  const r = ram(b, t); $('ramKart').hidden = !r; if (!r) return; const K = ramK(), o = K.oruc[b], l = ramGunler(r).map(k => K.oruc[k] || ''), n = l.filter(x => x === 't').length, iste = r.gun && !o, ter = r.gece && t >= vakit(b).y || onizle;
  koy($('ramAc'), kandiller(l, r.gun)); $('ramAc').setAttribute('aria-label', `Ramazan günleri, ${n} gün oruç`); $('ramAlt').textContent = onizle ? 'Örnek, sahura' : r.faz === 'iftar' ? `İftara, ${saat(r.z)}` : r.faz === 'sahur' ? `Sahura, imsak ${saat(r.z)}` : `Ramazan bitti, ${n} gün oruç`; $('ramSure').textContent = r.z ? sure(r.z - t) : '';
  koy($('ramDg'), onizle ? `<button class="duz ${K.teravih[b] ? 'on' : ''}" data-r="ter" aria-pressed="${!!K.teravih[b]}">Teravih</button><button class="duz" data-r="kapat">Kapat</button>` : iste ? `<button class="duz" data-r="t">${r.faz === 'iftar' ? 'Oruçluyum' : 'Tuttum'}</button><button class="duz" data-r="k">Tutamadım</button>` : ter ? `<button class="duz ${K.teravih[b] ? 'on' : ''}" data-r="ter" aria-pressed="${!!K.teravih[b]}">${K.teravih[b] ? 'Teravih kılındı' : 'Teravih kıldım'}</button>` : r.faz === 'iftar' ? `<button class="duz ${o === 't' ? 'on' : ''}" data-r="">${o === 't' ? 'Oruçlu' : 'Kazaya kaldı'}</button>` : '');
}
/* Kazaya kalan gün kaza orucu sayısına eklenir, düzeltilince geri düşer */
function orucYaz(k, v) { const K = ramK(), e = K.oruc[k]; if (v) K.oruc[k] = v; else delete K.oruc[k]; if (onizle) return; D.orucBorc = Math.max(0, D.orucBorc + (v === 'k') - (e === 'k')); sakla(); }
const teravihYaz = k => { const K = ramK(); if (K.teravih[k]) delete K.teravih[k]; else K.teravih[k] = 1; if (!onizle) sakla(); };
$('ramDg').onclick = e => { const d = e.target.closest('button')?.dataset.r, b = bugun(); if (d === undefined) return; if (d === 'kapat') { onizle = null; return bugunCiz(); } if (d === 'ter') teravihYaz(b); else { const once = D.oruc[b]; orucYaz(b, d); if (d === 'k') bildir('Kaza orucuna eklendi', () => { orucYaz(b, once); bugunCiz(false); }); if (d === 't') ses('tamam', { g: .7 }); } bugunCiz(false); };
function ramListe() {
  const b = bugun(), t = Date.now(), r = ram(b, t); if (!r) return; const K = ramK(), g = ramGunler(r), say = d => g.filter(k => K.oruc[k] === d).length, ilk = kaydir(r.bas, -1), geceler = [ilk, ...g.slice(0, -1)], tn = geceler.filter(k => K.teravih[k]).length; $('ramB').textContent = onizle ? 'Ramazan örneği' : `Ramazan ${hicriGun(r.bas).y}`;
  $('ramN').textContent = `${say('t')} gün oruç${say('k') ? `, ${say('k')} gün kazaya kaldı` : ''}, ${tn} teravih. Oruç kutusuna bir kez dokun tuttum, iki kez dokun kazaya kaldı.`;
  const terBtn = k => `<button data-te="${k}" class="${K.teravih[k] ? 'on' : ''}" aria-pressed="${!!K.teravih[k]}" ${k > b || (k === b && t < vakit(b).y && !onizle) ? 'disabled' : ''} aria-label="${yaz(k, { day: 'numeric', month: 'long' })} gecesi teravih">${tk}</button>`;
  koy($('ramL'), `<li><b></b><div>${yaz(ilk, { day: 'numeric', month: 'long', weekday: 'long' })}<time>İlk teravih</time></div><i></i>${terBtn(ilk)}</li>` + g.map((k, i) => { const w = vakit(k), o = K.oruc[k]; return `<li class="${k === b ? 'bu' : ''}"><b>${i + 1}</b><div>${yaz(k, { day: 'numeric', month: 'long', weekday: 'short' })}<time>${saat(w.s)}–${saat(w.a)}</time></div><button data-o="${k}" class="${o ? 'on' : ''} ${o === 'k' ? 't-k' : ''}" ${k > b ? 'disabled' : ''} aria-label="${yaz(k, { day: 'numeric', month: 'long' })} orucu, ${o === 't' ? 'tutuldu' : o === 'k' ? 'kazaya kaldı' : 'işaretlenmedi'}">${tk}</button>${i < r.n - 1 ? terBtn(k) : '<i></i>'}</li>`; }).join(''));
}
$('ramAc').onclick = () => { ramListe(); $('ramD').showModal(); $('ramL').querySelector('.bu')?.scrollIntoView({ block: 'center' }); };
$('ramL').onclick = e => { const { o, te } = e.target.closest('button')?.dataset || {}; if (te) teravihYaz(te); else if (o) orucYaz(o, { t: 'k', k: '' }[ramK().oruc[o]] ?? 't'); else return; ramListe(); bugunCiz(false); };
$('ramOn').onclick = () => { const b = bugun(); onizle = { oruc: {}, teravih: {} }; for (let i = 0; i < 12; i++) { const k = kaydir(b, -i); onizle.oruc[k] = i === 4 ? 'k' : 't'; if (i && i !== 7) onizle.teravih[k] = 1; } git('bugun'); };
/* Vakitlerin altında akan satır: sıradaki kerahat ve yaklaşan dinî günler; dokununca ayrıntılar açılır */
const seritKoy = serit($('vakitSat'), $('vakitYazi'));
function vakitSat(b, t) {
  const k = kerahat(b).find(x => t < x.z), l = k ? [t >= k.a ? ['Kerahat vakti', `${saat(k.z)}’e kadar`, 1] : ['Kerahat', `${saat(k.a)}–${saat(k.z)}`]] : [];
  for (const x of siradakiler(b, 7)) l.push([x.ad, x.kalan > 1 ? `${yaz(x.k, { day: 'numeric', month: 'short' })} · ${x.kalan} gün` : (x.kalan ? ['yarın', 'yarın gece'] : ['bugün', 'bu gece'])[+!!x.gece], !x.kalan]);
  return l.map(([a, z, on]) => `<span${on ? ' class="on"' : ''}><small>${a}</small><b>${z}</b></span>`).join('');
}
function vakitAc() {
  const b = bugun(), t = Date.now(), w = vakit(b), l = [['İmsak', w.s], ['Güneş', w.gunes], ['Öğle', w.o], ['İkindi', w.i], ['Akşam', w.a], ['Yatsı', w.y], ['Yarın imsak', vakit(kaydir(b, 1)).s]], son = l.findLastIndex(x => t >= x[1]);
  $('vakitL').innerHTML = l.map(([a, z], i) => `<li class="${i === son ? 'simdi' : ''}"><b>${a}</b><time>${saat(z)}</time></li>`).join(''); $('kerahatL').innerHTML = kerahat(b).map(x => `<li class="${t >= x.a && t < x.z ? 'simdi' : ''}"><b>${x.ad}</b><time>${saat(x.a)}–${saat(x.z)}</time></li>`).join('');
  const s = siradakiler(b, 7); $('gunlerL').innerHTML = s.map(x => `<li><b>${x.ad}</b><span>${yaz(x.k, { day: 'numeric', month: 'long', weekday: 'long' })}${x.gece ? ' gecesi' : ''}${x.kesin ? '' : '*'}<br>${x.kalan ? x.kalan + ' gün sonra' : x.gece ? 'bu gece' : 'bugün'}</span></li>`).join(''); $('gunlerN').hidden = s.every(x => x.kesin); $('vakitD').showModal();
}
$('vakitSat').onclick = vakitAc; $('kibleBtn').onclick = () => kibleAc(yerNokta(D.sehir, D.ilce), bugun(), D.ilce?.d ? yerAdi(D.sehir, D.ilce) : D.sehir, bildir, D.ilce?.d?.m);
/* Uygulama simgesindeki sayı. Uygulama kapalıyken sw.js aynı listeden sayar */
let rozetS = ''; function rozetle(liste) {
  if (!navigator.setAppBadge || cerceve || !D.sehir) return; const ac = HB.acik() && D.hatir.roz, { b, t, v } = simdiki(), n = ac ? kacanlar().length + (v && eksikler(b).includes(v[0]) ? 1 : 0) : 0; if (rozetS !== n + b) { rozetS = n + b; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }
  if (!liste || !('caches' in window)) return; const gun = ac ? Array.from({ length: 30 }, (_, i) => kaydir(b, i)).filter(k => !D.muaf[k]).map(k => { const w = vakit(k); return { k, bas: w.s, son: vakit(kaydir(k, 1)).s, v: gerek(k).map(x => [w[x], x]) }; }) : [];
  (ac ? caches.open('rozet').then(c => c.put('rozet', new Response(JSON.stringify({ gun, kil: Object.keys(D.kayit[b] || {}).map(x => b + x) })))) : caches.delete('rozet')).catch(() => {});
}
/* Açılışta sayı sıfırdan bugünkü seriye akar */
let sayiyor = 0, eskiK = -1; function sayac() { eskiK = -1; const n = seri().n, ben = ++sayiyor, { sayi, m: M } = hero(); if (n < 2 || azH()) { sayiyor = 0; sayi.textContent = n; muhurCiz(n); return; }
  // mühür kademe kademe yükselir ve sonunda bir tur döner; yapı kurulurken ise sayıyı ve mührü yenidenKur yürütür
  sayi.textContent = 0; muhurCiz(0); const T = Math.min(2200, 700 + n * 14); let t0 = 0; const adim = t => { if (ben !== sayiyor) return; t0 ||= t; const u = Math.min(1, (t - t0) / T), m = Math.round(n * (1 - (1 - u) ** 3.2)); if (m !== +sayi.textContent) ses('tik', { g: .5, h: .85 + u * .4, ara: .064 }); sayi.textContent = m; if (kademe(m) !== eskiK) { eskiK = kademe(m); muhurCiz(m); if (m) ses('muhur', { g: .55 }); } if (u < 1) requestAnimationFrame(adim); else { sayiyor = 0; sayi.textContent = n; muhurCiz(n); M.oyna({ sure: 1600 }); } }; requestAnimationFrame(() => requestAnimationFrame(adim)); }
/* Aşağı çekince yapı sökülür ve seri sıfıra iner; bırakınca ikisi de yeniden yükselir */
const kurDur = () => { if (kur === null) return; kurNo++; kur = null; kurKes = 3; sayiyor = 0; muhurB.dur(); muhurS.dur(); };
const seriOrani = o => { const H = hero(); H.sayi.textContent = Math.round(seri().n * o); H.m.kare(o, EGIK(o)); };
function kurAkit(a, z, T, egri, her, son) { const ben = ++kurNo, yer = sekme; saatci((ms, g, kes) => { if (ben !== kurNo) return false; if (sekme !== yer) { kurDur(); return false; } const u = Math.min(1, ms / T); kurKes = kes; kur = a + (z - a) * egri(u); sahneCiz(); her?.(ms); if (u < 1) return true; kurDur(); if (yer === 'seri') heroCiz(); else bugunCiz(); son?.(); return false; }); }
/* Yapıyı baştan kurar: çekip bırakınca, simgeye dokununca ve günün ilk açılışında */
function yenidenKur(son) {
  const { q } = insaat(), T = 2000 + Math.min(1800, q * 8), { m: M, sayi } = hero(), n = seri().n; let inen = 0, oturdu = false; kur = 0; sayiyor++; sayi.textContent = n < 2 ? n : 0; muhurCiz(n); M.bekle(); K?.karSavur(); kurAkit(0, 1, T, u => .55 * u + .45 * yum(u), t => { const u = Math.min(1, t / T), [k, a] = zaman(u), y = Math.floor(q * kis(kur * 1.07 - .07)); M.kare(k, a); if (n > 1) sayi.textContent = Math.round(n * (1 - (1 - u) ** 3.2)); if (y > inen && u < 1) ses('tik', { g: .5, h: .85 + u * .4, ara: .064 }); inen = y; // tıkırtı yerine oturan taşlardan gelir (.07: sahne.js'te bir taşın iniş payı)
    if (k >= 1 && !oturdu) { oturdu = true; ses('muhur', { g: .6 }); } }, () => { if (q) ses('tas'); son?.(); });
}
/* Çekmeyi öğreten açılış: günün ilk açılışında yapı kendiliğinden kurulur; kişi hareketi iki kez yapana kadar sayfa her açılışta bir kez kendi iner, taşlar kımıldar.
   n: kaç kez çekti ya da dokundu, g: son kurulan gün. Namaz kayıtlarından ayrı durur */
const CK = { n: 0, g: '', ...(() => { try { return JSON.parse(localStorage.getItem('kulliye-cek')); } catch { return null; } })() }, ckYaz = () => { try { localStorage.setItem('kulliye-cek', JSON.stringify(CK)); } catch {} }, azH = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const TUG = [$('tug'), $('tug2')], tugCiz = q => { for (const x of TUG) x.hidden = !q || !ren || azH(); }, sakinle = () => { for (const x of TUG) x.classList.toggle('sakin', CK.n > 1); };
let gosterildi = false, gosterZam; const cekSay = () => { CK.n++; ckYaz(); clearTimeout(gosterZam); sakinle(); };
function acilis() {
  const son = () => { clearTimeout(gosterZam); if (CK.n < 2 && !gosterildi) gosterZam = setTimeout(cekGoster, 1500); }, say = () => { sayac(); clearTimeout(gosterZam); gosterZam = setTimeout(son, 2200); }; sakinle();
  if (azH() || CK.g === bugun() || !insaat().q || sekme !== 'bugun' || kur !== null || dus) return say();
  const ben = ++kurNo; kur = 0; sayiyor++; muhurB.bekle(); muhurB.hazirla(); sahneCiz(); // motor gelene kadar siluet bekler; gecikirse yapı olduğu gibi görünür, kurulum sonraki açılışa kalır
  Promise.race([sahneGeldi.then(() => !!ren), new Promise(r => setTimeout(r, 1500))]).then(v => { if (ben !== kurNo) return; if (v) { CK.g = bugun(); ckYaz(); return yenidenKur(son); } kurDur(); bugunCiz(false); say(); });
}
function cekGoster() {
  if (gosterildi || sekme !== 'bugun' || kur !== null || dus || scrollY > 0 || document.hidden || !ren || !insaat().q || document.querySelector('dialog[open]') || !$('temalar').hidden) return; gosterildi = true;
  const el = $('s-bugun'), ben = ++kurNo, bitir = () => { removeEventListener('pointerdown', kes, true); el.classList.remove('goster'); el.style.transform = ''; }, kes = () => { if (ben === kurNo) { el.classList.add('don'); kurDur(); bugunCiz(false); } bitir(); }; addEventListener('pointerdown', kes, true); el.classList.remove('don'); el.classList.add('goster');
  saatci((ms, g, k) => { if (ben !== kurNo || sekme !== 'bugun') { bitir(); if (ben === kurNo) kurDur(); return false; } const o = yum(kis(ms / 750)) * (1 - yum(kis((ms - 1450) / 800))); el.style.transform = o ? `translate3d(0,${(50 * o).toFixed(2)}px,0)` : ''; kurKes = k; kur = 1 - .42 * o; sahneCiz(); muhurB.kare(kur, EGIK(kur)); if (ms < 2250) return true; bitir(); kurDur(); bugunCiz(false); return false; });
}
const cekHal = hazir => ({
  hazir, basla() { kurNo++; sayiyor++; secNo++; secKur = null; kur = 1; hero().m.dur(); }, oyna(o) { if (kur === null) return; kur = 1 - o; K?.karCek(o); sahneCiz(); seriOrani(kur); if (o === 1) ses('geri', { g: .7 }); },
  birak(tam) {
    if (kur === null) return; if (!tam) { K?.karBirak(); return kurAkit(kur, 1, 380, u => 1 - (1 - u) ** 3, () => seriOrani(kur ?? 1)); }
    ses('tok', { dokunus: true }); cekSay(); yenidenKur();
  },
});
const cekB = cek($('s-bugun'), cekHal(() => !dus && $('temalar').hidden)), cekS = cek($('s-seri'), cekHal(() => !!ren)), cekiliyor = () => cekB() || cekS();
for (const x of TUG) x.onclick = () => { if (dus || cekiliyor()) return; ses('tok', { dokunus: true }); cekSay(); yenidenKur(); };
new ResizeObserver(() => { if (D.sehir && sekme === 'bugun' && !dus) sahneCiz(); }).observe($('sahne'));
/* Seri'deki mühür parmakla çevrilir, dokununca yapıyla birlikte yeniden örülür */
muhurS.tut(() => { if (kur !== null) return; if (azH() || !ren) return; cekSay(); yenidenKur(); }, () => kur === null); $('muhur').onclick = () => git('seri');
/* ---------- işaretleme ---------- */
/* Toplu işaretlemede cuma günü öğlesi, son cumada ne işaretlendiyse o sayılır */
const cumaTur = k => { for (let i = 7; i < 60; i += 7) { const t = D.kayit[kaydir(k, -i)]?.o; if (t === 'v' || t === 'c') return t; } return 'c'; };
/* v: bir ya da birden çok vakit; yapı bu arada bittiyse töreni bitenin adına yapılır */
function isle(k, v, t) {
  kurDur();
  const once = insaat(), tamdi = tamam(k), kademeE = kademe(seri().n), yeni = t && [...v].some(x => !D.kayit[k]?.[x]), vardi = t ? kazanilan() : []; for (const x of v) if (t) (D.kayit[k] ??= {})[x] = v.length > 1 && t === 'v' && cumaMi(k, x) ? cumaTur(k) : t; else if (D.kayit[k]) { delete D.kayit[k][x]; if (!adet(k)) delete D.kayit[k]; } if (!t || t === 'k') for (const x of v) if (D.nit[k]) { delete D.nit[k][x]; if (!Object.keys(D.nit[k]).length) delete D.nit[k]; }
  sakla(); hatirla(); if (t) nisanSira = kazanilan().filter(i => !vardi.includes(i)); const s = insaat(), gecti = s.q !== s.P && once.q !== once.P && (s.i !== once.i || s.tur !== once.tur), bitti = yeni && (s.q === s.P || gecti), son = () => { if (!bitti) setTimeout(nisanGoster, 500); if (kayitHata) bildir('Kayıt saklanamadı, telefonda yer kalmamış olabilir'); else if (bitti) toren(gecti ? once.i : s.i, true, gecti ? once.tur : s.tur); else if (!tamdi && tamam(k)) { setTimeout(ses, 160, 'tamam'); bildir(k === bugun() ? `Gün tamam, seri ${seri().n}` : 'Gün tamamlandı'); if (sekme === 'bugun') { const yeniK = kademe(seri().n) > kademeE; muhurB.oyna({ sure: yeniK ? 3000 : 1900, orul: yeniK, tur: 2, oturdu: () => ses('muhur') }); } } };
  if (acikGun) gunCiz(); if (yeni && (sekme !== 'bugun' || matchMedia('(prefers-reduced-motion:reduce)').matches)) ses('tas', { g: .8 }); if (sekme !== 'bugun') { ekran(); return son(); }
  if (!yeni || matchMedia('(prefers-reduced-motion:reduce)').matches) { bugunCiz(); return son(); }
  bugunCiz(false); const t0 = performance.now(), adim = n => { const u = Math.min(1, Math.max(0, (n - t0) / 420)); dus = u < 1 ? 1 - u * u : 0; sahneCiz(); if (u < 1) requestAnimationFrame(adim); else { ses('tas'); son(); } }; dus = 1; requestAnimationFrame(adim);
}
/* İçinde olunan vakti tek dokunuşla işaretler. Cuma cemaatle sayılır, ötekilerde kısa süre Cemaatle düğmesi çıkar */
const CEM = 9000; let taze = null, cemZam; // taze: az önce işaretlenen vakit
function kildim(b, v, tur = cumaMi(b, v) ? 'c' : 'v') { taze = { k: b, v, t: Date.now() }; clearTimeout(cemZam); cemZam = setTimeout(() => sekme === 'bugun' && !dus && bugunCiz(false), CEM + 60); isle(b, v, tur); }
const kacanlar = () => { const { b, t, v } = simdiki(); return eksikler(b).filter(x => t >= vakit(b)[x] && x !== v?.[0]); };
/* Birden çok vakit açıksa tek dokunuşla işaretlenir; yatsı girince o da sayıya katılır */
const topluL = () => { const { b, v } = simdiki(), l = kacanlar(); return v?.[0] === 'y' && eksikler(b).includes('y') ? [...l, 'y'] : l; };
const hepsiKil = (k, l) => { isle(k, l.join(''), 'v'); if (!$('toren').open) bildir(`${l.length} vakit işaretlendi`, () => isle(k, l.join(''), '')); };
$('topluHepsi').onclick = () => { const l = topluL(); if (l.length) hepsiKil(bugun(), l); }; $('topluTek').onclick = () => gunAc(bugun());
$('kacanV').onclick = () => { const v = kacanlar()[0]; if (v) cumaMi(bugun(), v) ? gunAc(bugun()) : isle(bugun(), v, 'v'); }; $('kacanK').onclick = () => { const v = kacanlar()[0]; if (v) isle(bugun(), v, 'k'); };
$('gunluk').onclick = e => { const h = e.target.closest('button')?.dataset || {}; if (h.nf) { const y = nafDegis(h.k, h.nf); if (y) ses('tas', { g: .7 }); bildir(!y ? `${NAF[h.nf][0]} geri alındı` : R.duz ? `${NAF[h.nf][0]} kılındı` : `Avluya bir ${NAF[h.nf][2]} eklendi`); return bugunCiz(); } if (h.ode) return borcOde(borcSira()); const x = ozelBul(e.target.closest('button')?.dataset.i); if (!x) return; const b = bugun(), l = $('gunluk').scrollLeft; if (x.is[b]) delete x.is[b]; else x.is[b] = 1; sakla(); bugunCiz(false); $('gunluk').scrollLeft = l; };

/* ---------- tesbihat: kendi ekranı var: ip ile halka tesbihat.js, zikirmatik zikirekran.js. Doksan dokuz dolunca Bugün'deki öneri kalkar ---------- */
const tes = tesbihEkrani({ ayar: () => D.tes, sakla: () => sakla(), bitti() { taze = null; }, genel: a => { if (a) { D.ses = true; sesCiz(); } return D.ses; } }); $('tesbihAc').onclick = () => { tes.bastan(); git('tesbih'); };

/* ---------- nöbet: öğleden ertesi sabaha kadar iki hatırlatma ---------- */
const nobetMi = (k, v) => D.nobet[v === 's' ? kaydir(k, -1) : k], nobetDk = () => [60, D.hatir.dk === 60 ? 30 : D.hatir.dk]; let nAy = '';
const ayKay = (a, n) => new Date(Date.UTC(+a.slice(0, 4), +a.slice(5) - 1 + n, 1)).toISOString().slice(0, 7);
function nobetCiz() {
  const b = bugun(), ilk = nAy + '-01', n = new Date(Date.UTC(+nAy.slice(0, 4), +nAy.slice(5), 0)).getUTCDate(); $('nAd').textContent = yaz(ilk, { month: 'long', year: 'numeric' }); $('nOnce').disabled = nAy <= ayKay(b.slice(0, 7), -3); $('nSonra').disabled = nAy >= ayKay(b.slice(0, 7), 3);
  $('nobetNot').textContent = `Seçtiğin gün öğleden ertesi sabaha kadar, işaretlemediğin her vakit için çıkmasına 1 saat ve ${nobetDk()[1]} dakika kala iki kez haber verir.` + (HB.acik() ? '' : ' Bildirimler şu an kapalı, Ayarlar’dan açabilirsin.') + ' Geçmiş nöbetlerini de seçersen Seri ekranı nöbet ertesi sabahlarını karşılaştırır.';
  $('nIzgara').innerHTML = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<span>${x}</span>`).join('') + '<i></i>'.repeat(haftaGunu(ilk)) + Array.from({ length: n }, (_, j) => { const k = kaydir(ilk, j); return `<button data-g="${k}" aria-pressed="${!!D.nobet[k]}" class="${k < b ? 'gecti' : ''}" aria-label="${yaz(k, { day: 'numeric', month: 'long' })}">${j + 1}</button>`; }).join('');
}
$('nobetAc').onclick = $('nobetAc2').onclick = () => { nAy = bugun().slice(0, 7); nobetCiz(); $('nobetD').showModal(); }; $('nOnce').onclick = () => { nAy = ayKay(nAy, -1); nobetCiz(); }; $('nSonra').onclick = () => { nAy = ayKay(nAy, 1); nobetCiz(); };
$('nIzgara').onclick = e => { const x = e.target.closest('button'); if (!x) return; const k = x.dataset.g; if (D.nobet[k]) delete D.nobet[k]; else D.nobet[k] = 1; x.setAttribute('aria-pressed', !!D.nobet[k]); sakla(); }; $('nobetD').addEventListener('close', () => { hatirla(); ekran(); });

/* ---------- haftalık özet: pazar akşamından sonra biten hafta, öncesinde bir önceki ---------- */
const ozetPzt = () => { const b = bugun(), g = haftaGunu(b), p = kaydir(b, -g); return g === 6 && Date.now() >= vakit(b).a ? p : kaydir(p, -7); };
const haftaGunleri = p => Array.from({ length: 7 }, (_, j) => kaydir(p, j)), haftaVar = p => haftaGunleri(p).some(adet), haftaTas = p => haftaGunleri(p).reduce((n, k) => n + adet(k), 0);
function haftaOzet(p) {
  const g = haftaGunleri(p), ilk = basGun(), t = Date.now(), oran = V.map(([v, ad]) => { const l = g.filter(k => k >= ilk && !D.muaf[k] && gerek(k).includes(v) && (D.kayit[k]?.[v] || bitis(k, v) <= t)); return { ad, n: l.length, m: l.filter(k => 'vc'.includes(D.kayit[k]?.[v] || '-')).length }; }).filter(x => x.n), s = [...oran].sort((x, y) => y.m / y.n - x.m / x.n), a = s[0], z = s.at(-1), once = kaydir(p, -7), tas = haftaTas(p), fark = tas - haftaTas(once);
  const es = q => `${oran.filter(x => x.m / x.n === q.m / q.n).map((x, i) => i ? x.ad.toLocaleLowerCase('tr') : x.ad).join(', ')}<small>${q.n} günde ${q.m} kez vaktinde</small>`;
  const sat = !a?.m ? [] : a.m / a.n === z.m / z.n ? [['Vakitler', a.m === a.n ? 'Hepsi vaktinde' : 'Hepsi aynı düzeyde']] : [['En güçlü', es(a)], ['En çok zorlayan', es(z)]];
  const son = g[6], ay = o => ({ day: 'numeric', ...o }); return { g, tas, tarih: `${yaz(p, ay(p.slice(5, 7) === son.slice(5, 7) ? {} : { month: 'long' }))} – ${yaz(son, ay({ month: 'long' }))}`, fark: p === buHafta() ? 'Hafta sürüyor' : once >= ilk ? fark ? `Önceki haftadan ${Math.abs(fark)} ${fark > 0 ? 'fazla' : 'az'}` : 'Önceki haftayla aynı' : 'İlk karşılaştırma gelecek hafta', tam: g.map(tamam), sat: [['Tam gün', `${g.filter(tamam).length} / 7`], ['Cemaatle', `${g.reduce((n, k) => n + Object.values(D.kayit[k] || {}).filter(x => x === 'c').length, 0)} vakit`], ...sat], hal: (k, v) => D.muaf[k] ? 'm' : D.kayit[k]?.[v] || k < ilk && 'm' || (gerek(k).includes(v) && bitis(k, v) <= t ? 'x' : '') };
}
let ozetP = '', ozetNo = 0, dokumT = 't'; const buHafta = () => kaydir(bugun(), -haftaGunu(bugun())), ilkHafta = () => { const k = ilkGun(); return kaydir(k, -haftaGunu(k)); };
/* O haftanın sonunda yapı neredeydi; haftanın taşları parlak görünür */
function haftaYapi(o) { const son = o.g[6], n = D.odenen + eskiN() + Object.keys(D.kayit).reduce((t, k) => t + (k <= son ? adet(k) : 0), 0), { i, q, tur } = insaat(n); return { tur, i, konan: q, dun: Math.max(0, q - o.tas), sus: sus(i)?.o }; }
function ozetAc(p) {
  ozetP = p; dokumT = 't'; if (p === ozetPzt()) { D.ozetGor = p; sakla(); } if (!$('ozetD').open) $('ozetD').showModal(); $('ozetD').scrollTop = 0; ozetCiz(true);
}
function ozetCiz(oyna) {
  const o = haftaOzet(ozetP), k = renkler3(), hal = o.g.flatMap(q => V.map(([v]) => o.hal(q, v))); $('ozetB').textContent = ozetP === buHafta() ? 'Bu hafta' : ozetP === kaydir(buHafta(), -7) ? 'Geçen hafta' : 'Haftan'; $('ozetTarih').textContent = o.tarih; $('ozetOnce').disabled = ozetP <= ilkHafta(); $('ozetIleri').disabled = ozetP >= buHafta();
  $('ozetTas').textContent = o.tas; $('ozetFark').textContent = o.fark; let n = 0;
  $('ozetPano').innerHTML = `<i></i>${o.tam.map((t, j) => `<span class="kb" style="--i:${j + 8}">${kubbeSvg(t, R, k)}</span>`).join('')}${V.map(([v, ad], r) => `<b>${ad}</b>` + o.g.map((q, j) => `<button tabindex="-1" data-g="${q}" aria-label="${yaz(q, { day: 'numeric', month: 'long' })} ${ad}, ${TUR[o.hal(q, v)] || (D.muaf[q] ? 'Muaf' : 'işaretlenmedi')}" ${q > bugun() ? 'disabled' : ''} style="--i:${4 - r + j}">${karoSvg(o.hal(q, v), R, k)}</button>`).join('')).join('')}<i></i>${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((x, j) => `<button class="gn" data-g="${o.g[j]}" ${o.g[j] > bugun() ? 'disabled' : ''} aria-label="${yaz(o.g[j], { weekday: 'long', day: 'numeric', month: 'long' })}, ${adet(o.g[j])} vakit">${x}</button>`).join('')}`; $('ozetPano').classList.toggle('kur', !!oyna);
  $('ozetLej').innerHTML = [['v', 'Vaktinde'], ['c', 'Cemaatle'], ['k', 'Kaza'], ['x', 'İşaretsiz'], ['m', 'Muaf']].filter(x => x[0] === 'v' || hal.includes(x[0]) && (x[0] !== 'm' || o.g.some(q => D.muaf[q]))).map(([h, a]) => `<span>${karoSvg(h, R, k)}${a}</span>`).join('');
  $('ozetSat').innerHTML = o.sat.map(x => `<li><span>${x[0]}</span><b>${x[1]}</b></li>`).join(''); dokumCiz();
  const y = haftaYapi(o), ben = ++ozetNo, ciz1 = (u, enD = 3) => cizY($('ozetS'), R, { ...y, yon: .62 - .45 * (1 - u) ** 2, ust: 4, alt: 7, gok: D.acik ? 'gunduz' : gok(), saydam: true, enD, ...(u < 1 ? { kurulum: (y.dun / Math.max(1, y.konan) * .92) * (1 - u) + u } : {}) }); $('ozetS').hidden = !ren;
  if (!oyna || azH() || !ren || !o.tas) return ciz1(1); saatci((ms, g, kes) => { if (ben !== ozetNo || !$('ozetD').open) return false; const u = yum(kis(ms / 1500)); ciz1(u, u < 1 ? kes : 3); if (u >= 1) ses('tas', { g: .6 }); return u < 1; });
}
/* Vaktinde, kaza ve işaretsiz dökümü: h gösterilen hafta, a içinde olunan ay, 30 ve 90 bugünle biten günler (geçmişten doldurulanlar sayılmaz), t uygulamadaki bütün kayıtlar. Ödenen kaza borcu yalnız tümünde sayılır, hangi vakit olduğu saklanmaz */
function dokum(t) {
  const b = bugun(), [a, z] = t === 'h' ? [ozetP, kaydir(ozetP, 6)] : t === 'a' ? [b.slice(0, 7) + '-01', b] : +t ? [kaydir(b, 1 - t), b] : ['', b], l = V.map(([v, ad]) => ({ v, ad, n: 0, c: 0, k: 0, x: 0 })); for (const [k, g] of Object.entries(D.kayit)) if (k >= a && k <= z && !(+t && dolgu(k))) for (const q of l) { const h = g[q.v]; if (h === 'k') q.k++; else if (h) { q.n++; if (h === 'c') q.c++; } }
  for (let k = a > basGun() ? a : basGun(); k < b && k <= z; k = kaydir(k, 1)) for (const v of eksikler(k)) l.find(q => q.v === v).x++; const top = q => l.reduce((s, x) => s + x[q], 0), borc = t === 't' ? D.odenen : 0; return { l, n: top('n'), c: top('c'), k: top('k') + borc, x: top('x'), borc };
}
/* Otuz ve doksan günde vaktinde kılınmayan payı en yüksek vakit; az kayıtta ya da belirgin fark yokken susar */
function enKacan(l) { const s = l.map(q => ({ ...q, g: q.n + q.k + q.x, m: q.k + q.x })).filter(q => q.g >= 14).sort((x, y) => y.m / y.g - x.m / x.g), [a, z] = s; return a && a.m >= 3 && a.m / a.g >= .1 && (!z || a.m / a.g > z.m / z.g) ? a : null; }
function kacanCiz(l) {
  const q = +dokumT ? enKacan(l) : null; $('dokumK').hidden = !q; if (!q) return; const H = D.hatir, a = HB.acik(), var1 = a && H.cik && H.v.includes(q.v), yok = cerceve || !HB.SUNUCU;
  $('dokumKY').innerHTML = `<b>En çok kaçan: ${q.ad}</b><small>${q.g} günün ${q.m} gününde vaktinde işaretlenmedi.${var1 ? ` Çıkmasına ${H.dk} dakika kala hatırlatma açık.` : ''}</small>`; $('dokumKB').hidden = var1 || yok; $('dokumKB').textContent = a && H.cik ? 'Hatırlat' : 'Hatırlatma'; $('dokumKB').dataset.v = q.v;
}
/* Çıkmadan önce hatırlatma açıksa yalnız bu vakit eklenir; değilse bütün vakitleri ilgilendirir, kişi Ayarlar'dan seçer */
$('dokumKB').onclick = e => { const v = e.target.dataset.v; if (HB.acik() && D.hatir.cik) { hAyar(h => h.v = V.map(x => x[0]).filter(q => q === v || h.v.includes(q)).join('')); dokumCiz(); return bildir(`Çıkmasına ${D.hatir.dk} dakika kala haber verilecek`); } $('ozetD').close(); git('ayar'); requestAnimationFrame(() => $('hatirKutu').scrollIntoView()); };
function dokumCiz() {
  const d = dokum(dokumT), top = d.n + d.k + d.x, pay = (n, top) => top ? n && n / top < .01 ? '<%1' : `%${n < top && n / top > .99 ? 99 : Math.round(n / top * 100)}` : '', yz = n => pay(n, top), s = n => n.toLocaleString('tr-TR'), enC = Math.max(1, ...d.l.map(q => q.n + q.k + q.x)); for (const x of $('dokumSec').children) x.setAttribute('aria-pressed', x.dataset.t === dokumT);
  $('dokumB').textContent = top ? `${s(d.n)} vaktinde, ${s(d.k)} kaza` : 'Bu dönemde kayıt yok'; $('dokumH').innerHTML = halka([[d.n, 'v'], [d.k, 'k'], [d.x, 'x']], R, renkler3()) + `<div><strong>${top ? yz(d.n) : '–'}</strong><span>vaktinde</span></div>`;
  $('dokumL').innerHTML = [['v', 'Vaktinde', d.n, d.c ? `${s(d.c)} cemaatle` : ''], ['k', 'Kaza', d.k, d.borc ? `${s(d.borc)} borçtan` : ''], ['x', 'İşaretsiz', d.x, '']].map(([h, ad, n, alt]) => `<li><u class="${h}"></u><div><span>${ad}</span>${alt && `<small>${alt}</small>`}</div><b>${s(n)}</b><em>${yz(n)}</em></li>`).join('');
  $('dokumV').innerHTML = `<li class="bas" aria-hidden="true"><span></span><i></i><b>Vaktinde</b><b>Kaza</b><b>İşaretsiz</b></li>` + d.l.map(q => `<li><span>${q.ad}</span><div class="ck" aria-hidden="true">${[['v', q.n], ['k', q.k], ['x', q.x]].filter(x => x[1]).map(x => `<i class="${x[0]}" style="width:${x[1] / enC * 100}%"></i>`).join('')}</div>${[[q.n, 'vaktinde'], [q.k, 'kaza'], [q.x, 'işaretsiz']].map(([n, a]) => `<b aria-label="${n} ${a}">${pay(n, q.n + q.k + q.x)}</b>`).join('')}</li>`).join(''); $('dokumV').hidden = !top; kacanCiz(d.l);
}
$('dokumSec').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) { dokumT = t; dokumCiz(); } };
$('ozetAc').onclick = $('ozetGor').onclick = () => ozetAc(haftaVar(ozetPzt()) ? ozetPzt() : buHafta()); $('ozetOnce').onclick = () => { ozetP = kaydir(ozetP, -7); ozetCiz(true); }; $('ozetIleri').onclick = () => { ozetP = kaydir(ozetP, 7); ozetCiz(true); };
$('ozetPano').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (g) gunAc(g); }; $('gun').addEventListener('close', () => { if ($('ozetD').open) ozetCiz(); }); $('ozetD').addEventListener('close', () => { ozetNo++; ekran(); });
// Paylaşılan görselde kaçan vakitler öne çıkarılmaz
$('ozetPay').onclick = async () => {
  const o = haftaOzet(ozetP), a = document.createElement('canvas'), c = document.createElement('canvas'), W = 1080, H = 1350, F = '"Inter Tight",sans-serif', k = { sec: '#232328', kir: '#232328', soluk: '#77777f' }; cizY(a, GECE, { ...haftaYapi(o), ust: 20, alt: 22, gok: 'gece', isik: 1, saydam: true, boy: [700, 620] }); c.width = W; c.height = H; const x = c.getContext('2d'), y = (s, X, Y, renk, font) => { x.fillStyle = renk; x.font = font; x.fillText(s, X, Y); }; x.fillStyle = GECE.bg; x.fillRect(0, 0, W, H);
  if (!GECE.duz) { x.save(); x.translate(0, -60); gokCiz(x, W, 860, { gok: 'gece', acik: false, ay: 0, u: null }); x.restore(); } if (a.width) x.drawImage(a, 380, 40, 700, 620); y('Haftam', 72, 150, '#f5f5f7', `650 84px ${F}`); y(o.tarih, 74, 210, '#b4b4be', `500 38px ${F}`); y(String(o.tas), 64, 440, '#f5f5f7', '500 190px "IBM Plex Mono",monospace'); y('taş kondu', 74, 508, GECE.v, `600 44px ${F}`); y(o.fark, 74, 562, '#b4b4be', `500 34px ${F}`);
  o.tam.forEach((t, j) => { if (t) kubbeTuval(x, true, 262 + j * 108, 692, 86, GECE, k); }); V.forEach(([v, ad], r) => { const Y = 754 + r * 90; y(ad, 74, Y + 53, '#f5f5f7', `600 34px ${F}`); o.g.forEach((q, j) => { const h = o.hal(q, v); karoTuval(x, h === 'x' ? '' : h, 262 + j * 108, Y, 86, GECE, k); }); }); x.textAlign = 'center'; ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].forEach((g, j) => y(g, 305 + j * 108, 1240, '#b4b4be', `600 30px ${F}`)); x.textAlign = 'left';
  y(`${o.sat[0][1].replace(' / 7', '')} tam gün`, 74, 1306, '#f5f5f7', `600 34px ${F}`); x.textAlign = 'right'; y('Külliye', 1010, 1306, '#b4b4be', `600 34px ${F}`); pngPaylas(c);
};

/* ---------- gün penceresi ---------- */
const CUMA = { v: 'Öğle', c: 'Cuma', k: 'Kaza' }; // cumaya gidemeyen öğleyi kılar
function gunAc(k) { acikGun = k; gunCiz(); if (!$('gun').open) $('gun').showModal(); }
function gunCiz() {
  const k = acikGun, b = bugun(), g = D.kayit[k] || {}, t = Date.now(); $('gunAd').textContent = k === b ? 'Bugün' : k === kaydir(b, -1) ? 'Dün' : yaz(k, { day: 'numeric', month: 'long', weekday: 'long' });
  koy($('gunListe'), V.map(([v, a]) => { const w = vakit(k)[v], yok = t < w, acik = !yok && t < bitis(k, v); return `<li class="${yok ? 'yok' : ''}"><div><b>${cumaMi(k, v) ? 'Cuma' : a}</b><time>${saat(w)}</time></div><div class="sec" role="group" aria-label="${a}">${Object.entries(cumaMi(k, v) ? CUMA : TUR).map(([q, s]) => `<button data-v="${v}" data-t="${q}" aria-pressed="${g[v] === q}" ${yok || (q === 'k' && acik) ? 'disabled' : ''}>${s}</button>`).join('')}</div>${D.nitelik && 'vc'.includes(g[v] || '-') ? `<div class="nt" role="group" aria-label="${a} nasıl kılındı">${[...(cumaMi(k, v) ? [] : [['e', 'Geciktirmeden']]), ['n', 'Sünnetiyle']].map(([h, s]) => `<button data-nv="${v}" data-n="${h}" aria-pressed="${nitel(k, v).includes(h)}">${s}</button>`).join('')}</div>` : ''}</li>`; }).join(''));
  const ek = gunEksik(); $('gunHepsi').hidden = ek.length < 2; $('gunHepsi').textContent = ek.length === 5 ? 'Beşini de vaktinde kıldım' : `İşaretsiz ${ek.length} vakti vaktinde kıldım`; const nl = Object.keys(NAF).filter(x => (D.nafAc.includes(x) || nafVar(k, x)) && t >= { k: vakit(k).gunes + 45 * DK, e: vakit(k).a, t: vakit(k).y }[x]); $('gunNaf').hidden = !nl.length; koy($('gunNaf'), nl.map(x => `<button data-x="${x}" aria-pressed="${nafVar(k, x)}">${NAF[x][0]}</button>`).join(''));
  $('muaf').textContent = D.muaf[k] ? 'Muaf günü geri al' : 'Bu günü muaf say'; $('muaf').setAttribute('aria-pressed', !!D.muaf[k]);
}
const gunEksik = () => D.muaf[acikGun] ? [] : V.map(x => x[0]).filter(v => Date.now() >= vakit(acikGun)[v] && !D.kayit[acikGun]?.[v]); $('gunHepsi').onclick = () => hepsiKil(acikGun, gunEksik()); $('gunNaf').onclick = e => { const x = e.target.closest('button')?.dataset.x; if (x) { nafDegis(acikGun, x); gunCiz(); ekran(); } };
$('gunListe').onclick = e => { const x = e.target.closest('button'); if (x?.dataset.n) { nitDegis(acikGun, x.dataset.nv, x.dataset.n); gunCiz(); return ekran(); } if (x) isle(acikGun, x.dataset.v, D.kayit[acikGun]?.[x.dataset.v] === x.dataset.t ? '' : x.dataset.t); };
$('muaf').onclick = () => { if (D.muaf[acikGun]) delete D.muaf[acikGun]; else D.muaf[acikGun] = 1; sakla(); hatirla(); gunCiz(); ekran(); };
$('gun').onclose = () => { if (!$('gun').open) acikGun = null; }; for (const d of document.querySelectorAll('dialog')) d.onclick = e => { if (e.target === d && !['hosgeldin', 'toren', 'tepeD'].includes(d.id)) d.close(); };

/* ---------- Seri ---------- */
const kucukler = new Map(); let seriBas = true; // sekmeye girince şerit sıradaki yapıya kayar
function kucuk(c, j, konan) { if (!ren) return; const z = sus(j)?.o, a = [D.tema, D.acik, j, konan, z, turNo() % 7 === 2].join(), e = kucukler.get(a); if (e) { c.width = e.width; c.height = e.height; c.getContext('2d').drawImage(e, 0, 0); } else { cizY(c, R, { i: j, konan, sus: z }); kucukler.set(a, c); } }
/* Seri'nin üstü: sayı, süren yapı ve mühür */
function heroCiz(sahne = true) {
  const r = seri(), mk = kademe(r.n); haneYaz($('ustS'), r.n); tugCiz(insaat().q); if (!sayiyor && kur === null) { $('no2').textContent = r.n; muhurCiz(r.n); } $('enUzun').textContent = `En uzun ${enUzun()} gün`; $('muhurAd').textContent = mk + 1 < KADEME.length ? `${KADEME[mk + 1][0]}. günde ${KADEME[mk + 1][1].toLocaleLowerCase('tr')}` : KADEME[mk][1]; if (sahne) sahneCiz();
}
const doluK = j => { const I = insaat(); return j === I.i ? I.q : I.tur || j < I.i ? YAPILAR[j][1] * 5 : 0; };
/* Yapılar bölümündeki büyük sahne; şeritten seçilen yapı orada taş taş kurulur */
let secKur = null, secNo = 0, secKes = 3; const sahne2Ciz = () => { const I = insaat(), s = secili ?? I.i; cizY($('sahne2'), R, { i: s, konan: doluK(s), yon: secKur === null ? yon : yon - .5 * (1 - secKur) ** 1.4, sus: sus(s)?.o, avlu: s === I.i ? avlu() : '', ...(R.su && D.gok ? { manzara: true, arka: gokyuzu, gok: gok(), t: canliT } : {}), ...(secKur === null ? {} : { kurulum: secKur, enD: secKes }) }); };
function secKurdur() { const ben = ++secNo; saatci((ms, g, k) => { if (ben !== secNo || sekme !== 'seri') { if (ben === secNo) secKur = null; return false; } const u = Math.min(1, ms / 1700); secKes = k; secKur = u < 1 ? .55 * u + .45 * yum(u) : null; sahne2Ciz(); if (u >= 1) ses('tas', { g: .7 }); return u < 1; }); }
function seriCiz() {
  const I = insaat(), bitenAd = j => I.tur || j < I.i || (j === I.i && I.q === I.P), s = secili ?? I.i; ay ||= bugun().slice(0, 7); heroCiz(false); takvimCiz();
  $('torenAc').hidden = !bitenAd(s); $('torenAc').textContent = `${yapiAd(s)} törenini izle`;
  koy($('yapilar'), YAPILAR.map((y, j) => `<button data-j="${j}" aria-pressed="${j === s}" class="${bitenAd(j) ? 'var' : ''}"><canvas></canvas><b>${yapiAd(j)}</b><span>${j === I.i && I.q < I.P ? `%${Math.floor(I.q / I.P * 100)}` : !I.tur && j < D.onden ? 'Önceden' : bitenAd(j) ? 'Bitti' : `${y[1] * 5} vakit`}</span></button>`).join(''), true);
  susCiz(s, bitenAd(s) || s === I.i);
  if (seriBas) { seriBas = false; const l = $('yapilar'), x = l.querySelector('[aria-pressed=true]'); l.scrollLeft = x.offsetLeft - (l.clientWidth - x.offsetWidth) / 2; }
  requestAnimationFrame(() => { if (sekme !== 'seri') return; if (kur === null) sahneCiz(); if (secKur === null) sahne2Ciz(); const l = [...$('yapilar').querySelectorAll('canvas')]; let j = 0; const bir = () => { const c = l[j]; if (!c?.isConnected) return; if (kur !== null || secKur !== null) return setTimeout(bir, 300); kucuk(c, j, doluK(j)); if (++j < l.length) requestAnimationFrame(bir); }; if (kucukler.size) bir(); else setTimeout(bir, 420); });
  $('ozet').innerHTML = [[toplam(), 'konan vakit'], [YAPILAR.filter((_, j) => bitenAd(j) && !I.tur).length + (I.tur ? I.tur * 5 + I.i + (I.q === I.P ? 1 : 0) : 0) - D.onden, 'biten yapı'], [eksik(), 'kaza bekleyen', 1]].map(x => `<${x[2] ? 'button id="ozetKaza"' : 'div'}><strong>${x[0].toLocaleString('tr-TR')}</strong><span>${x[1]}</span></${x[2] ? 'button' : 'div'}>`).join('');
  const b = bugun(), son = []; for (let k = kaydir(b, -1); k >= basGun() && son.length < 30; k = kaydir(k, -1)) if (!D.muaf[k]) son.push(k); const oran = V.map(([v, a]) => [a, son.length ? Math.round(son.filter(k => 'vc'.includes(D.kayit[k]?.[v] || '-')).length / son.length * 100) : 0]), zor = [...oran].sort((x, y) => x[1] - y[1])[0];
  $('oranKutu').hidden = son.length < 3; $('oranBas').textContent = zor[1] === 100 ? 'Her vakti vaktinde kılmışsın' : `En çok ${zor[0].toLocaleLowerCase('tr')} zorluyor`; $('oranAlt').textContent = `Son ${son.length} günde vaktinde kılma oranı`; $('oranlar').innerHTML = oran.map(x => `<li><span>${x[0]}</span><div class="cz"><i style="width:${x[1]}%"></i></div><b>%${x[1]}</b></li>`).join('');
  const son90 = []; for (let k = kaydir(b, -1); k >= basGun() && son90.length < 90; k = kaydir(k, -1)) if (!D.muaf[k]) son90.unshift({ g: D.kayit[k] || {}, hafta: haftaGunu(k), nobet: !!D.nobet[kaydir(k, -1)] }); const ic = icgoruler(son90, V); $('icgoru').hidden = !ic.length; $('icgoruL').innerHTML = ic.map(x => `<li><b>${x.b}</b><span>${x.y}</span></li>`).join('');
}

/* ---------- takvim: ay ya da yıl, yana kaydırınca değişir ---------- */
let takvimMod = 'ay', yil = 0; const renkler3 = () => { const c = getComputedStyle(document.documentElement), q = a => c.getPropertyValue(a).trim(); return { bos: q('--sec'), cizgi: q('--hal'), ink: q('--ink'), kir: q('--kir'), sec: q('--dug'), soluk: q('--soluk') }; };
const aySay = a => new Date(Date.UTC(+a.slice(0, 4), +a.slice(5), 0)).getUTCDate(), ayListe = y => Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`), sayfaAd = () => takvimMod === 'ay' ? ay : String(yil);
/* Her tema günü kendi beş parçasıyla doldurur: takvimtema.js */
function ayDoldur(e, a) {
  const b = bugun(), ilk = a + '-01', t = D.takvim, K = takvimRenk(R), bit = bitisik(t); e.classList.toggle('bitisik', bit); koy(e, ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<span>${x}</span>`).join('') + '<i></i>'.repeat(haftaGunu(ilk)) + Array.from({ length: aySay(a) }, (_, j) => { const k = kaydir(ilk, j), g = D.kayit[k] || {}, x = k < b ? eksikler(k) : [], m = !!D.muaf[k]; return `<button data-g="${k}" ${k > b ? 'disabled' : ''} class="${k > b || bit || t === 'gok' && !m ? '' : 'kutu'} ${k === b ? 'bu' : ''}" aria-label="${yaz(k, { day: 'numeric', month: 'long' })}, ${m ? 'muaf' : adet(k) + ' vakit'}">${gunSvg(t, { id: k, no: j + 1, gelecek: k > b, muaf: m, tam: tamam(k), hal: V.map(([v]) => g[v] || (x.includes(v) ? 'x' : '')) }, K)}</button>`; }).join(''));
}
function yilDoldur(e, y) {
  const b = bugun(), k = renkler3(), w = (sayfa.iz.offsetWidth - 28) / 3, d = Math.min(3, devicePixelRatio || 1);
  koy(e, ayListe(y).map(a => `<button data-a="${a}" ${a > b.slice(0, 7) ? 'disabled' : ''} aria-label="${yaz(a + '-01', { month: 'long', year: 'numeric' })}, ${Array.from({ length: aySay(a) }, (_, j) => kaydir(a + '-01', j)).filter(tamam).length} tam gün">${yaz(a + '-01', { month: 'long' })}<canvas></canvas></button>`).join(''), true);
  if (w > 0) for (const x of e.children) { const c = x.lastChild, a = x.dataset.a; c.width = w * d; c.height = w * d * 6.6 / 7.6; ayKaro(c.getContext('2d'), .5 * d, .5 * d, (w - 1) * d, aySay(a), haftaGunu(a + '-01'), j => karoGun(kaydir(a + '-01', j - 1)), R, k); }
}
const sayfaYap = ad => { const e = document.createElement('div'); e.dataset.s = ad; e.className = ad.length > 4 ? 'pn ay' : 'pn yil'; (ad.length > 4 ? ayDoldur : yilDoldur)(e, ad); return e; };
/* n sayfa ötesi; gelecek ve kayıttan önceki yıllar yoktur */
const sayfaOte = n => { if (takvimMod === 'ay') { const a = ayKay(ay, n); return a <= bugun().slice(0, 7) ? a : null; } const y = yil + n; return y >= +ilkGun().slice(0, 4) && y <= +bugun().slice(0, 4) ? String(y) : null; };
const sayfa = sayfala($('takvim'), { pano: n => { const a = sayfaOte(n); return a && sayfaYap(a); }, tik: () => ses('sekme', { g: .7 }), gec(n) { if (takvimMod === 'ay') ay = ayKay(ay, n); else yil += n; takvimBas(); } });
function takvimBas() {
  const yl = takvimMod === 'yil'; $('tAd').textContent = yl ? yil : yaz(ay + '-01', { month: 'long', year: 'numeric' }); $('tOnce').disabled = !sayfaOte(-1); $('tIleri').disabled = !sayfaOte(1); $('tOnce').setAttribute('aria-label', yl ? 'Önceki yıl' : 'Önceki ay'); $('tIleri').setAttribute('aria-label', yl ? 'Sonraki yıl' : 'Sonraki ay');
  for (const x of $('tSec').children) x.setAttribute('aria-pressed', x.dataset.m === takvimMod); $('ayKutu').hidden = yl; $('yilKutu').hidden = !yl; if (yl) $('yilNot').textContent = yilOzet();
  $('lejant').className = !yl && D.takvim === 'gok' ? 'kes' : ''; if (!yl) { const K = takvimRenk(R); return koy($('lejant'), [['v', 'Vaktinde'], ['c', 'Cemaatle'], ['k', 'Kaza'], ['x', 'İşaretsiz']].filter(x => x[0] !== 'c' || D.takvim !== 'nokta').map(([h, a]) => `<span>${ornekSvg(D.takvim, h, K)}${a}</span>`).join('') + '<span><s></s>Muaf</span>'); }
  const g = v => ({ v }), O = [['Tam gün', { v: ['v', 'v', 'v', 'v', 'v'], tam: true }], ['Eksik gün', g(['v', 'v', 'x', 'v', 'v'])], ['Kazalı', { v: ['k', 'k', 'v', 'k', 'k'], tam: true }], ['Muaf', { v: [], muaf: true }]], d = Math.min(3, devicePixelRatio || 1), k = renkler3(); koy($('lejant'), O.map(x => `<span><canvas width="${16 * d}" height="${16 * d}"></canvas>${x[0]}</span>`).join('')); [...$('lejant').children].forEach((x, i) => { const c = x.firstChild.getContext('2d'); c.clearRect(0, 0, 99, 99); karo(c, d, d, 14 * d, O[i][1], R, k); });
}
function takvimCiz() { yil ||= +bugun().slice(0, 4); sayfa.bitir(); const ad = sayfaAd(), e = sayfa.iz.firstElementChild; if (e?.dataset.s === ad) (takvimMod === 'ay' ? ayDoldur : yilDoldur)(e, ad); else sayfa.iz.replaceChildren(sayfaYap(ad)); takvimBas(); }
$('tSec').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (m && m !== takvimMod) { takvimMod = m; if (m === 'yil') yil = +ay.slice(0, 4); takvimCiz(); } }; $('tOnce').onclick = () => sayfa.git(-1); $('tIleri').onclick = () => sayfa.git(1);
/* Takvim teması: düğme Ay/Yıl'ın sağında. Temalar ay görünümünü değiştirir, yıldayken seçilirse aya dönülür */
const ttMenu = a => { $('ttMenu').hidden = !a; $('ttBtn').setAttribute('aria-expanded', a); if (a) $('ttMenu').innerHTML = TAKVIM.map(([k, ad]) => `<button data-t="${k}" role="menuitemradio" aria-checked="${k === D.takvim}">${gunSvg(k, { id: 'm' + k, no: 7, hal: ['v', 'v', 'v', 'c', 'v'] }, takvimRenk(R))}${ad}</button>`).join(''); };
$('ttBtn').onclick = e => { e.stopPropagation(); menu(false); ttMenu($('ttMenu').hidden); }; $('ttMenu').onclick = e => { e.stopPropagation(); const t = e.target.closest('button')?.dataset.t; if (!t) return; D.takvim = t; sakla(); ttMenu(false); takvimMod = 'ay'; takvimCiz(); $('ttBtn').focus({ preventScroll: true }); };
$('takvim').onclick = e => { const { g, a } = e.target.closest('button')?.dataset || {}; if (g) gunAc(g); if (a) { ay = a; takvimMod = 'ay'; takvimCiz(); } };
const karoGun = (k, sade) => { const b = bugun(), g = D.kayit[k] || {}, e = k < b ? eksikler(k) : []; return { v: V.map(([v]) => g[v] || (e.includes(v) && !sade ? 'x' : '')), tam: tamam(k), muaf: !!D.muaf[k], bugun: k === b && !sade, disi: k > b || (k < basGun() && !adet(k)) }; };
const yilOzet = () => { const l = Object.keys(D.kayit).filter(k => k.startsWith(yil + '-')); return `${l.reduce((n, k) => n + adet(k), 0).toLocaleString('tr-TR')} vakit, ${l.filter(tamam).length} tam gün`; };
/* Seçili yapının süsü: hangi nitelik neye dönüşüyor */
function susCiz(i, var_) {
  const z = sus(i), c = ciniRenk(R), [, , al, , mr] = R.r, S = [`<rect x="2" y="2" width="24" height="24" rx="3" fill="${c}"/><path d="M14 5l2.600 6.400L23 14l-6.400 2.600L14 23l-2.600-6.400L5 14l6.400-2.600z" fill="${mr}"/><circle cx="14" cy="14" r="2.400" fill="${al}"/>`, `<path d="M3 23a11 11 0 0 1 22 0z" fill="${al}"/><path d="M14 12V4M9 23c0-6 2-10 5-11 3 1 5 5 5 11" fill="none" stroke="#0005" stroke-width="1.400"/><path d="M14 11V4" stroke="${al}" stroke-width="2"/>`, `<rect x="2" y="2" width="24" height="24" rx="3" fill="${mr}"/><path d="M14 6l8 8-8 8-8-8zM8.300 8.300h11.400v11.400H8.300z" fill="none" stroke="#0007" stroke-width="1.500"/>`];
  koy($('susle'), !z ? '<div class="serit"><span>Kıldığın namazın niteliği yapını süslesin: cemaat çini, sünnet oyma, geciktirmemek altın.</span><button class="duz" id="susAc">Aç</button></div>' : !var_ ? '' : `<ul>${[['Çini', 'Cemaatle'], ['Altın', 'Geciktirmeden'], ['Oyma', 'Sünnetiyle']].map(([a, n], j) => `<li><svg viewBox="0 0 28 28" aria-hidden="true">${S[j]}</svg><b>${a}</b><span>${n} ${z.n[j].toLocaleString('tr-TR')} vakit</span><div class="cz"><i style="width:${z.o[j] * 100}%"></i></div></li>`).join('')}</ul>`);
}
$('susle').onclick = e => { if (!e.target.closest('#susAc')) return; D.nitelik = true; sakla(); seriCiz(); bildir('Vakit işaretleyince nasıl kıldığını sorar'); };
$('ozet').onclick = e => { if (e.target.closest('#ozetKaza')) { bolum = 'kaza'; git('hedef'); } };
$('yapilar').onclick = e => { const x = e.target.closest('button'); if (!x || kur !== null) return; secili = +x.dataset.j; const l = $('yapilar').scrollLeft, oyna = ren && !azH() && doluK(secili) > 0; secNo++; secKur = oyna ? 0 : null; seriCiz(); $('yapilar').scrollLeft = l; if (oyna) secKurdur(); };

$('yilPay').onclick = () => {
  const c = document.createElement('canvas'), W = c.width = 1080; c.height = 1350; const x = c.getContext('2d'), F = '"Inter Tight",sans-serif', y = (s, X, Y, renk, font) => { x.fillStyle = renk; x.font = font; x.fillText(s, X, Y); }; x.fillStyle = GECE.bg; x.fillRect(0, 0, W, 1350); y(String(yil), 62, 152, '#f5f5f7', '500 120px "IBM Plex Mono",monospace'); x.textAlign = 'right'; y('Külliye', 1010, 96, '#b4b4be', `600 34px ${F}`); y(yilOzet(), 1010, 148, GECE.v, `600 34px ${F}`); x.textAlign = 'left';
  ayListe(yil).forEach((a, i) => { const X = 70 + (i % 3) * 323, Y = 222 + Math.floor(i / 3) * 280; y(yaz(a + '-01', { month: 'long' }), X, Y, '#b4b4be', `600 26px ${F}`); ayKaro(x, X, Y + 14, 270, aySay(a), haftaGunu(a + '-01'), j => karoGun(kaydir(a + '-01', j - 1), true), GECE, { bos: '#34343a', cizgi: '#4b4b53', ink: '#fff', kir: '#ff5a5f' }); }); pngPaylas(c);
};

/* ---------- Hedefler ---------- */
let bolum = 'hedef'; $('hSec').onclick = e => { const b = e.target.closest('button')?.dataset.b; if (b) { bolum = b; hedefCiz(); } };
function hedefCiz() {
  for (const x of $('hSec').children) { x.setAttribute('aria-pressed', x.dataset.b === bolum); $('h-' + x.dataset.b).hidden = x.dataset.b !== bolum; }
  const b = bugun(), pzt = kaydir(b, -haftaGunu(b)), h = hepsi(), bu = h.filter(x => x.k >= pzt && x.k <= b), n = toplam();
  const deger = { sabah: bu.filter(x => x.v === 's' && x.t !== 'k').length, cemaat: bu.filter(x => x.t === 'c').length, tam: Array.from({ length: 7 }, (_, j) => kaydir(pzt, j)).filter(tamam).length, erken: bu.filter(x => nitel(x.k, x.v).includes('e')).length };
  koy($('hedefler'), [['sabah', 'Sabahı vaktinde', 7], ['cemaat', 'Cemaatle vakit', 35], ['tam', 'Beş vakti tam gün', 7], ...(D.nitelik && D.hedef.erken ? [['erken', 'Geciktirmeden vakit', 35]] : [])].map(([id, ad, max]) => { const m = deger[id], q = D.hedef[id]; return `<li><div><span>${ad}</span><b>${m} / ${q}</b></div><div class="cz"><i style="width:${Math.min(100, m / q * 100)}%"></i></div><button data-h="${id}" data-d="-1" ${q <= 1 ? 'disabled' : ''} aria-label="${ad} hedefini azalt">−</button><button data-h="${id}" data-d="1" ${q >= max ? 'disabled' : ''} aria-label="${ad} hedefini artır">+</button></li>`; }).join(''));
  koy($('nafL'), Object.entries(NAF).map(([x, [ad, z, ag]]) => `<label class="satir" for="naf-${x}"><div>${ad}<span>${nafSay(x) ? `${nafSay(x).toLocaleString('tr-TR')} kez${R.duz ? '' : `, avluda ${ag}`}` : z}</span></div><input type="checkbox" role="switch" class="an" id="naf-${x}" ${D.nafAc.includes(x) ? 'checked' : ''}></label>`).join(''));
  ozelCiz(); borcCiz(); const N = nisanHesap(); $('nisanBas').textContent = `${N.filter(x => x[2] >= x[3]).length} / ${N.length} mühür`;
  const say = (m, q) => `${m.toLocaleString('tr-TR')} / ${q.toLocaleString('tr-TR')}`, kart = i => { const [ad, a, m, q] = N[i], on = m >= q; return `<li><button data-n="${i}" class="${on ? 'on' : ''}" aria-label="${ad}. ${a}. ${on ? 'Kazanıldı' : say(m, q)}">${nisan(i, m / q, R)}<b>${ad}</b><span>${on ? 'Kazanıldı' : say(m, q)}</span></button></li>`; };
  const y = N.map((x, i) => [x[2] / x[3], i]).filter(x => x[0] > 0 && x[0] < 1).sort((a, b) => b[0] - a[0])[0]?.[1], z = N[y]; $('nisanYakin').hidden = !z; koy($('nisanYakin'), z ? `<button data-n="${y}">${nisan(y, z[2] / z[3], R)}<div><span>En yakın mühür</span><b>${z[0]}</b><p>${z[1]}</p><div class="cz"><i style="width:${z[2] / z[3] * 100}%"></i></div></div><em>${say(z[2], z[3])}</em></button>` : '', true);
  koy($('nisanlar'), NISAN_G.map(([ad, l]) => `<h3>${ad}<span>${l.filter(i => N[i][2] >= N[i][3]).length} / ${l.length}</span></h3><ul>${l.map(kart).join('')}</ul>`).join(''), true);
}
/* Mühürlerin ekrandaki öbekleri; sayılar nisanHesap'taki sıradır */
const NISAN_G = [['Süreklilik', [2, 3, 6, 8, 9, 14, 23, 11, 12]], ['Cemaat ve özen', [4, 5, 13, 22, 20, 21]], ['Taş ve emek', [0, 1, 7, 15, 16, 10]], ['Geceler', [17, 18, 19]]];
const kandilO = new Map(), kandilMi = k => { let o = kandilO.get(k); if (o === undefined) kandilO.set(k, o = !!ozelGun(k)?.gece); return o; };
/* Toplu doldurulan geçmiş taş ve seri mühürlerine sayılır; vaktinde, cemaatle ya da üst üste kılmayı ölçenler uygulamadaki günlerden kazanılır */
/* Başarımlar: [ad, açıklama, varılan, gereken]; sırası muhur.js'teki oymalarla aynıdır */
function nisanHesap() {
  const b = bugun(), h = hepsi(), n = toplam(); let sab = 0, sabM = 0, cum = 0, cumM = 0, haf = 0, hafM = 0, don = 0, kop = false, ard = 0, uc = 0, ucM = 0, nob = 0, bes = 0, kan = 0; const aylar = {};
  for (let k = ilkGun(); k <= b; k = kaydir(k, 1)) {
    const A = aylar[k.slice(0, 7)] ??= { t: 0, m: 0 }; if (D.muaf[k]) { A.m++; continue; } if (dolgu(k)) continue; const g = D.kayit[k] || {}, v = q => g[q] === 'v' || g[q] === 'c'; if (k < b || g.s) { sab = v('s') ? sab + 1 : 0; sabM = Math.max(sabM, sab); } if (haftaGunu(k) === 4 && (k < b || g.o)) { cum = g.o === 'c' ? cum + 1 : 0; cumM = Math.max(cumM, cum); }
    if (k < b || tamam(k)) { haf = V.every(([q]) => v(q)) ? haf + 1 : 0; hafM = Math.max(hafM, haf); if (tamam(k)) { ard++; if (kop) don = Math.max(don, ard); } else { ard = 0; if (k >= basGun()) kop = true; } }
    if (k < b || (g.s && g.y)) { uc = v('s') && v('y') ? uc + 1 : 0; ucM = Math.max(ucM, uc); } if (D.nobet[kaydir(k, -1)] && v('s')) nob++; if (tamam(k)) A.t++; bes = Math.max(bes, V.filter(([q]) => g[q] === 'c').length); if (V.every(([q]) => v(q)) && kandilMi(k)) kan = 1;
  }
  const yaz2 = (i, s) => D.onden ? `${yp[i].toLocaleString('tr-TR')} vakit işaretle` : s, e = enUzun(), cem = h.filter(x => x.t === 'c').length; let top = 0; const yp = YAPILAR.map(y => top += y[1] * 5);
  const ayE = Object.entries(aylar).map(([a, x]) => [x.t, Math.max(20, aySay(a) - x.m)]).sort((p, q) => q[0] / q[1] - p[0] / p[1])[0] || [0, 30], ram = {}; for (const [k, o] of Object.entries(D.oruc)) if (o === 't') { const y = hicriGun(k).y; ram[y] = (ram[y] || 0) + 1; }
  const kaza = h.filter(x => x.t === 'k').length + D.odenen, erken = h.filter(x => nitel(x.k, x.v).includes('e')).length, naf = Object.values(D.naf).reduce((t, s) => t + s.length, 0);
  return [['İlk taş', 'Bir vakit işaretle', n, 1], ['Çeşme ustası', yaz2(0, 'İlk yapını bitir'), n, yp[0]], ['Seher yedisi', 'Yedi sabah üst üste vaktinde', sabM, 7], ['Kesintisiz hafta', 'Yedi gün beş vakit vaktinde', hafM, 7], ['Dört cuma', 'Dört cumayı üst üste cemaatle', cumM, 4], ['Yirmi yedi', 'Yirmi yedi vakit cemaatle', cem, 27], ['Dönüş', 'Kopan seriden sonra yedi tam gün', don, 7], ['Kalfa', yaz2(2, 'Camiyi bitir'), n, yp[2]], ['Kırk sabah', 'Kırk sabah üst üste vaktinde', sabM, 40], ['Altmış altı', 'Alışkanlığın yerleştiği ortanca süre kadar seri', e, 66], ['Mimarbaşı', 'Külliyeyi bitir', n, yp[4] - hazir()], ['Bir yıl', '365 günlük seri', e, 365],
    ['Nöbet sabahı', 'Beş nöbetin ertesi sabahı vaktinde. Nöbetlerini takvimin altından seç', nob, 5], ['Beşte beş', 'Bir günün beş vaktini de cemaatle', bes, 5], ['Eksiksiz ay', 'Bir takvim ayının her günü tam', ...ayE], ['Bin taş', 'Yapılarına bin vakit koy', n, 1000], ['Terazi', 'Yüz kaza namazı kıl', kaza, 100], ['Kandil gecesi', 'Bir kandil gününde beş vakit vaktinde', kan, 1], ['Mahya', 'Bir Ramazanda yirmi dokuz gün oruç', Math.max(0, ...Object.values(ram)), 29], ['Gece yıldızı', 'Yedi gece teheccüd. Nafileleri Hedefler’den aç', nafSay('t'), 7], ['Güneş saati', 'Doksan dokuz vakit geciktirmeden. Ayarlar’da “Nasıl kıldığımı da sor” açık olmalı', erken, 99], ['Servili avlu', 'Avluna kırk nafile ekle', naf, 40], ['Omuz omuza', 'Yüz vakit cemaatle', cem, 100], ['Gece gündüz', 'Otuz gün üst üste sabah ve yatsı vaktinde', ucM, 30]];
}
const kazanilan = () => nisanHesap().flatMap((x, i) => x[2] >= x[3] ? [i] : []);
let nisanSira = []; // yeni kazanılanlar sırayla gösterilir, tamamlanma töreni varsa ondan sonra
/* Kazanılmış mühür pencerede döner ve parmakla çevrilir; yeni kazanılan taşlarından örülür */
const muhurN = canli($('nisanM')); muhurN.tut(() => { if ($('nisanD').classList.contains('kazandi')) { muhurN.oyna({ sure: 2600, orul: true, oturdu: () => ses('muhur') }); } });
function nisanAc(i, yeni) { const [ad, a, m, q] = nisanHesap()[i], on = m >= q; $('nisanUst').textContent = yeni ? 'Yeni mühür' : ''; muhurN.koy(on ? nisanVeri(i, R) : { tam: nisan(i, m / q, R) }); $('nisanAd').textContent = ad; $('nisanAlt').textContent = a; $('nisanCz').hidden = on; $('nisanCz').firstChild.style.width = m / q * 100 + '%'; $('nisanN').textContent = on ? '' : `${m.toLocaleString('tr-TR')} / ${q.toLocaleString('tr-TR')}`; $('nisanD').classList.toggle('kazandi', on); $('nisanD').showModal(); if ($('not').classList.contains('ac')) $('nisanD').append($('not')); if (on) muhurN.oyna(yeni ? { sure: 3000, orul: true, oturdu: () => ses('muhur') } : { sure: 1700 }); }
$('nisanD').addEventListener('close', () => { muhurN.dur(); if ($('nisanD').contains($('not'))) document.body.append($('not')); }); // açıkken duran bildirim pencerenin altında kalmasın
const nisanGoster = () => { if (nisanSira.length && !document.querySelector('dialog[open]')) nisanAc(nisanSira.shift(), true); };
$('nisanlar').onclick = $('nisanYakin').onclick = e => { const i = e.target.closest('button')?.dataset.n; if (i) nisanAc(+i); }; for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', () => setTimeout(nisanGoster, 250));
$('hedefler').onclick = e => { const x = e.target.closest('button'); if (x) { D.hedef[x.dataset.h] += +x.dataset.d; sakla(); hedefCiz(); } };

$('nafL').onchange = e => { const x = e.target.id.slice(4); D.nafAc = Object.keys(NAF).filter(q => (q === x) !== D.nafAc.includes(q)).join(''); sakla(); };

/* ---------- kişinin kendi cümlesiyle yazdığı hedefler ---------- */
const donem = t => { const b = bugun(); return t === 'g' ? b : t === 'h' ? kaydir(b, -haftaGunu(b)) : 'x'; };
function ozelCiz() {
  const b = bugun(), pzt = donem('h'); $('ozelNot').hidden = D.ozel.length > 0; $('ozeller').innerHTML = D.ozel.map(x => { const on = !!x.is[donem(x.tur)], h = Array.from({ length: 7 }, (_, j) => x.is[kaydir(pzt, j)]), n = Object.keys(x.is).length, ad = kac(x.ad);
    const alt = x.tur === 'g' ? h.map(q => `<u class="${q ? 'v' : ''}"></u>`).join('') + `bu hafta ${h.filter(Boolean).length} gün` : x.tur === 'h' ? 'Her hafta' + (n ? `, ${n} hafta yapıldı` : '') : on ? 'Tamamlandı' : 'Bir kez';
    return `<li class="${on ? 'on' : ''} ${on && x.tur === 't' ? 'bitti' : ''}"><button class="isa" data-i="${x.id}" aria-pressed="${on}" aria-label="${ad}, yapıldı">${tk}</button><button class="met" data-d="${x.id}" aria-label="${ad}, düzenle"><b>${ad}</b><span>${alt}</span></button></li>`; }).join('');
}
let ozelNo = 0, ozelT = 'g'; const ozelBul = id => D.ozel.find(x => x.id === +id), turCiz = () => $('ozelTur').innerHTML = Object.entries(SIKLIK).map(([k, a]) => `<button type="button" data-t="${k}" aria-pressed="${k === ozelT}">${a}</button>`).join('');
function ozelAc(x) { ozelNo = x?.id || 0; ozelT = x?.tur || 'g'; $('ozelB').textContent = x ? 'Hedefi düzenle' : 'Yeni hedef'; $('ozelAd').value = x?.ad || ''; $('ozelSil').hidden = !x; turCiz(); $('ozelD').showModal(); if (!x) $('ozelAd').focus(); }
$('ozelEkle').onclick = () => ozelAc(); $('ozelTur').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) { ozelT = t; turCiz(); } };
$('ozeller').onclick = e => { const { i, d } = e.target.closest('button')?.dataset || {}; if (d) return ozelAc(ozelBul(d)); const x = i && ozelBul(i); if (!x) return; const k = donem(x.tur); if (x.is[k]) delete x.is[k]; else x.is[k] = 1; sakla(); ozelCiz(); $('ozeller').querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true }); };
$('ozelAd').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('ozelF').requestSubmit(); } };
$('ozelF').onsubmit = e => { e.preventDefault(); const ad = $('ozelAd').value.replace(/\s+/g, ' ').trim(), x = ozelBul(ozelNo); if (!ad) return $('ozelAd').focus(); if (x) { if (x.tur !== ozelT) x.is = {}; x.ad = ad; x.tur = ozelT; } else D.ozel.push({ id: Math.max(0, ...D.ozel.map(q => q.id)) + 1, ad, tur: ozelT, is: {} }); sakla(); $('ozelD').close(); ozelCiz(); if (kayitHata) bildir('Kayıt saklanamadı, telefonda yer kalmamış olabilir'); };
$('ozelSil').onclick = () => { D.ozel = D.ozel.filter(x => x.id !== ozelNo); sakla(); $('ozelD').close(); ozelCiz(); bildir('Hedef silindi'); };

/* ---------- eksik vakitler: işaretlenmemiş günler, yeniden eskiye ---------- */
let eksikN = 8; function eksikCiz() {
  const b = bugun(), l = []; let n = 0; for (let k = b; k >= basGun(); k = kaydir(k, -1)) { const e = k === b ? kacanlar() : eksikler(k); if (e.length) { l.push([k, e]); n += e.length; } }
  $('eksikNot').textContent = n ? `${n.toLocaleString('tr-TR')} vakit işaretlenmemiş. Kaza ettiğine dokun; vaktinde kıldıysan güne dokunup düzelt.` : 'İşaretlenmemiş vaktin yok.'; $('eksikDaha').hidden = l.length <= eksikN;
  koy($('eksikler'), l.slice(0, eksikN).map(([k, e]) => `<li><button class="gunAd" data-g="${k}">${k === b ? 'Bugün' : k === kaydir(b, -1) ? 'Dün' : yaz(k, { day: 'numeric', month: 'long', weekday: 'long' })}</button><div>${e.map(v => `<button class="duz" data-k="${k}" data-v="${v}">${V.find(x => x[0] === v)[1]}</button>`).join('')}${e.length > 1 ? `<button class="duz" data-k="${k}" data-v="${e.join('')}">Hepsi</button>` : ''}</div></li>`).join(''));
}
$('eksikDaha').onclick = () => { eksikN += 20; eksikCiz(); };
$('eksikler').onclick = e => { const { g, k, v } = e.target.closest('button')?.dataset || {}; if (g) return gunAc(g); if (!v) return; const l = [...v]; isle(k, v, 'k'); if (!$('toren').open) bildir(l.length > 1 ? `${l.length} vakit kaza edildi` : `${V.find(x => x[0] === v)[1]} kaza edildi`, () => isle(k, v, '')); };

/* ---------- kaza borcu ---------- */
function borcCiz() {
  const l = BORC.filter(([v]) => D.borc[v]), n = l.reduce((t, [v]) => t + D.borc[v], 0); $('borcNot').textContent = n ? `${n.toLocaleString('tr-TR')} vakit kaldı${D.odenen ? `, ${D.odenen.toLocaleString('tr-TR')} vakit ödendi` : ''}. Her kaza yapıya bir taş koyar.` : D.odenen ? `Borcun bitti, ${D.odenen.toLocaleString('tr-TR')} vakit ödedin.` : 'Uygulamadan önceki kaza namazlarını buraya yaz, kıldıkça azalsın. Her kaza yapıya bir taş koyar.';
  eksikCiz(); $('borcHiz').hidden = !n; if (n) { $('borcBit').textContent = `Günde ${D.hiz} kaza ile ${yaz(kaydir(bugun(), Math.ceil(n / D.hiz) - 1), { day: 'numeric', month: 'long', year: 'numeric' })} günü biter.`; for (const x of $('borcHiz').querySelectorAll('button')) x.disabled = x.dataset.h < 0 ? D.hiz <= 1 : D.hiz >= 50; }
  koy($('borclar'), l.map(([v, a]) => `<li><span>${a}</span><b>${D.borc[v].toLocaleString('tr-TR')}</b><button class="duz" data-b="${v}">Kıldım</button></li>`).join('') + (D.orucBorc ? `<li><span>Oruç</span><b>${D.orucBorc}</b><button class="duz" data-b="oruc">Tuttum</button></li>` : '')); $('borcDuz').textContent = n || D.odenen || D.orucBorc ? 'Borcu düzenle' : 'Borç ekle';
}
$('borclar').onclick = e => { const v = e.target.closest('button')?.dataset.b; if (!v) return; if (v === 'oruc') { D.orucBorc--; sakla(); borcCiz(); return bildir('Kaza orucu tutuldu', () => { D.orucBorc++; sakla(); ekran(); }); } borcOde(v); };
const borcTop = () => BORC.reduce((t, [v]) => t + (D.borc[v] || 0), 0);
// Bugün ekranındaki düğme en çok birikmiş vakitten başlar, eşitlikte günün sırası izlenir
const borcSira = () => BORC.map(x => x[0]).reduce((a, v) => (D.borc[v] || 0) > (D.borc[a] || 0) ? v : a);
function borcOde(v) { if (!D.borc[v]) return; const b = bugun(), g = D.odeGun.k === b ? D.odeGun.n : 0, once = insaat().q, vardi = kazanilan(); D.borc[v]--; if (!D.borc[v]) delete D.borc[v]; D.odenen++; D.odeGun = { k: b, n: g + 1 }; sakla(); ses('tas', { g: .8 }); nisanSira = kazanilan().filter(i => !vardi.includes(i)); const s = insaat(); ekran(); if (s.q !== s.P) setTimeout(nisanGoster, 500); if (s.q === s.P && once !== s.P) toren(s.i, true); else bildir(`${BORC.find(x => x[0] === v)[1]} kazası, ${(D.borc[v] || 0).toLocaleString('tr-TR')} kaldı`, () => { D.odeGun = { k: b, n: g }; D.borc[v] = (D.borc[v] || 0) + 1; D.odenen = Math.max(0, D.odenen - 1); sakla(); ekran(); hatirla(); }); hatirla(); };
$('borcHiz').onclick = e => { const h = e.target.closest('button')?.dataset.h; if (h) { D.hiz += +h; sakla(); borcCiz(); } };
$('borcDuz').onclick = () => { $('bAlan').innerHTML = BORC.map(([v, a]) => `<label>${a}<input type="number" inputmode="numeric" min="0" max="99999" data-b="${v}" value="${D.borc[v] || 0}"></label>`).join(''); $('bYil').value = $('bAy').value = ''; $('bOdenen').value = D.odenen; $('bOruc').value = D.orucBorc; $('borcD').showModal(); };
$('bEkle').onclick = () => { const g = Math.round(sayiAl($('bYil').value) * 365.25 + sayiAl($('bAy').value) * 30.44); $('bAlan').querySelectorAll('input').forEach(x => x.value = sayiAl(sayiAl(x.value) + g)); $('bYil').value = $('bAy').value = ''; };
$('borcKaydet').onclick = () => { $('bAlan').querySelectorAll('input').forEach(x => { const n = sayiAl(x.value); if (n) D.borc[x.dataset.b] = n; else delete D.borc[x.dataset.b]; }); D.odenen = sayiAl($('bOdenen').value); D.orucBorc = Math.min(9999, sayiAl($('bOruc').value)); sakla(); $('borcD').close(); hedefCiz(); };

/* ---------- muaf dönem ---------- */
const muafGun = () => { const a = $('muafA').value, z = $('muafZ').value; return a && z && a <= z ? (Date.parse(z) - Date.parse(a)) / 864e5 + 1 : 0; };
const muafYaz = () => { const n = muafGun(); $('muafEkle').disabled = $('muafKaldir').disabled = !n || n > 120; $('muafN').textContent = !n ? 'Son gün ilk günden önce olamaz.' : n > 120 ? 'En çok 120 gün seçilebilir.' : `${n} gün. Seri bu günlerde bozulmaz, hatırlatma gelmez.`; };
$('muafAc').onclick = () => { $('muafA').value = $('muafZ').value = bugun(); muafYaz(); $('muafD').showModal(); }; $('muafA').onchange = $('muafZ').onchange = muafYaz;
const muafUygula = v => { const a = $('muafA').value, n = muafGun(); for (let i = 0; i < n; i++) { const k = kaydir(a, i); if (v) { D.muaf[k] = 1; if (dolgu(k)) delete D.kayit[k]; } else { delete D.muaf[k]; if (dolgu(k)) D.kayit[k] ??= { ...TAMGUN(), ...D.dolu.el[k] }; } } sakla(); hatirla(); $('muafD').close(); ekran(); bildir(v ? `${n} gün muaf sayıldı` : 'Muafiyet kaldırıldı'); }; $('muafEkle').onclick = () => muafUygula(true); $('muafKaldir').onclick = () => muafUygula(false);

/* ---------- tamamlanma töreni: yapı bir tur döner, pencereler sırayla yanar ---------- */
let torenI = 0, torenNo = 0, torenT = 0, torenSon = false;
function toren(i, yeni, tt = turNo()) {
  torenI = i; torenT = tt; torenSon = yeni && i === 4; if (torenSon) { D.kitabe.length = Math.min(D.kitabe.length, tt); kitabeler(); sakla(); } $('torenKapat').textContent = torenSon ? 'Yedi tepeyi gör' : 'Devam et'; const ben = ++torenNo, d = $('toren'), g = YAPILAR[i][1], ad = yapiAd(i, tt), az = matchMedia('(prefers-reduced-motion:reduce)').matches, son = YAPILAR[i + 1] && yapiAd(i + 1, tt); d.classList.remove('son'); $('torenAd').textContent = ad + ' tamamlandı'; $('torenAlt').textContent = `${g * 5} vakitte, taş taş yükseldi.` + (yeni ? son ? ` Sırada ${son.startsWith('Ortaköy') ? son : son.toLocaleLowerCase('tr')} var.` : ` Sırada ${kucukAd(tepeAdi(tt + 1))} tepe var.` : ''); if (!d.open) d.showModal();
  const kare = (u, y, o) => cizY($('torenC'), GECE, { tur: tt, i, konan: g * 5, yon: y, ust: 190, alt: 96, gok: 'gece', isik: u, sus: sus(i)?.o, avlu: avlu(), ...torenGok(), ...o }), T = 7200, K = .46; if (az) { kare(1, .62); return d.classList.add('son'); }
  // önce taş taş kurulur, sonra pencereler sırayla yanar; dönüş baştan sona sürer
  kare(0, .62, { kurulum: 0 }); ses('gum'); let isikN = 0, oturdu = false; saatci((ms, _, enD) => { if (ben !== torenNo || !d.open) return false; const u = Math.min(1, ms / T), e = yum(u), v = kis(u / K), w = kis((u - K + .02) / .4); kare(w, .62 + e * Math.PI * 2, { kurulum: .5 * v + .5 * yum(v), enD: u < 1 ? enD : 3 });
    if (v === 1 && !oturdu) { oturdu = true; ses('tas'); } const n = Math.floor(w * 14); if (n > isikN) { isikN = n; ses('tik', { g: .8, h: .8 + n * .04 }); } if (u >= 1) ses('gum', { g: .7, h: 1.15 }); if (u > .72) d.classList.add('son'); return u < 1; });
}
$('torenKapat').onclick = () => { const g = torenSon; torenSon = false; $('toren').close(); if (g) tepeler.ac(); }; $('toren').addEventListener('close', () => { torenNo++; ekran(); }); $('torenAc').onclick = () => toren(secili ?? insaat().i, false);
$('torenPay').onclick = async () => {
  const g = YAPILAR[torenI][1], ad = yapiAd(torenI, torenT), a = document.createElement('canvas'), c = document.createElement('canvas'); cizY(a, GECE, { tur: torenT, i: torenI, konan: g * 5, ust: 330, gok: 'gece', isik: 1, sus: sus(torenI)?.o, avlu: avlu(), ...torenGok(), boy: [1080, 1350] }); c.width = 1080; c.height = 1350; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.fillStyle = '#f5f5f7'; x.font = '650 92px "Inter Tight",sans-serif'; x.fillText(ad, 72, 160); x.fillStyle = GECE.v; x.font = '500 44px "Inter Tight",sans-serif'; x.fillText(`${g * 5} vakitte tamamlandı`, 74, 232); x.fillStyle = '#a2a2ad'; x.font = '500 34px "Inter Tight",sans-serif'; x.fillText('Külliye', 74, 288);
  pngPaylas(c);
};
async function pngPaylas(c) {
  const f = new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'kulliye.png', { type: 'image/png' }); try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else indirDosya(f); } catch (e) { if (e.name !== 'AbortError') bildir('Paylaşılamadı'); }
}
const indirDosya = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };

/* ---------- yedi tepe: biten her külliye bir tepede kalır ---------- */
const tepeAdi = t => t ? SIRA[t] || `${t + 1}.` : 'Birinci', kucukAd = s => s.startsWith('Ortaköy') ? s : s.toLocaleLowerCase('tr');
/* Biten tepelerin başlangıç ve bitiş günü. Tepe bitince bir kez yazılır; sonradan ödenen kazalar tarihi kaydırmaz. Kaydı olmayan döneme düşen tarih boş kalır */
function kitabeler() {
  const I = insaat(), bit = I.tur + (I.i === 4 && I.q === I.P ? 1 : 0), once = hazir() + D.odenen + eskiN(); if (D.kitabe.length > bit) D.kitabe.length = bit; if (D.kitabe.length === bit) return D.kitabe;
  const l = Object.keys(D.kayit).sort(), t = []; let n = 0; for (const k of l) t.push(n += adet(k)); const g = x => { if (x < once) return null; const j = t.findIndex(y => y > x - once); return l[j < 0 ? l.length - 1 : j] || null; };
  for (let j = D.kitabe.length; j < bit; j++) D.kitabe.push({ b: g(j * DEVIR) || (j ? null : D.eski?.ilk || l[0] || null), s: g((j + 1) * DEVIR - 1) }); return D.kitabe;
}
const tepeTema = (T, t) => { const [Y, e] = yapiO(T, 4, t); return { ...Y, su: e.i === 5 && !T.duz, ...(e.i === 5 ? { eser: null } : {}) }; }, gunYaz = k => yaz(k, { day: 'numeric', month: 'long', year: 'numeric' });
const yilSatir = k => { const n = D.ilkYil && k ? +k.slice(0, 4) - D.ilkYil : 0; return n > 0 ? `İlk taşı ${n} yıldır kılarken koydun` : ''; };
function tepeVeri(g) {
  const I = insaat(), say = D.kitabe.length, K = kitabeler(), bas = K.length; if (say !== bas) sakla(); g ??= Math.floor(I.tur / 7); const top = toplam();
  const tepe = j => { const t = g * 7 + j, bitti = t < bas, suren = t === I.tur && !bitti, i = suren ? I.i : 4, P = YAPILAR[i][1] * 5, [Y, e] = yapiO(R, i, t), k = K[t], sira = tepeAdi(t), ort = R.su && !R.eser && i === 3 && !e.asil, kAd = i === 4 && e.i !== 5 ? `${sira} külliye` : yapiAd(i, t), vakitN = DEVIR - (t ? 0 : hazir());
    const satir = bitti ? [k.b && k.s ? `${gunYaz(k.b)} – ${gunYaz(k.s)}` : k.s ? `${gunYaz(k.s)} gününde bitti` : k.b ? `${gunYaz(k.b)} gününde başladı` : '', `${bin(vakitN)} vakitte tamamlandı`, t ? '' : yilSatir(k.b || ilkGun())].filter(Boolean) : [], son = K[t - 1]?.s, ilk = t ? son : D.eski?.ilk || (top ? ilkGun() : null), yilS = t ? '' : yilSatir(ilk), yuzde = bitti ? 100 : suren ? Math.min(99, Math.round((DEVIR - (YAPILAR.slice(i).reduce((s, y) => s + y[1] * 5, 0) - I.q)) / DEVIR * 100)) : 0;
    return { n: t, sira, durum: bitti ? 'bitti' : suren ? 'suren' : 'bos', tema: { ...Y, ...(e.i === 5 ? { eser: null } : {}), su: (e.i === 5 || ort) && !R.duz && (bitti || suren), rihtim: Y.rihtim || TEMA.ortakoy.rihtim }, o: { i, konan: bitti ? P : suren ? I.q : 0, sus: bitti && t === I.tur ? sus(4)?.o : bitti ? susTepe(t) : suren ? sus(i)?.o : undefined, avlu: suren ? avlu() : '', ...(ort ? { i: 5, P } : {}), ...e }, yuzde, kAd, satir,
      etiket: bitti ? k.s ? k.s.slice(0, 4) : 'Bitti' : suren ? 'Sürüyor' : t === bas + (I.tur === bas) ? 'Sırada' : '',
      kitabe: bitti ? `<b>${kAd}</b>${satir.map(s => `<span>${s}</span>`).join('')}` : suren ? `<b>${yapiAd(i, t)}</b>${ilk ? `<span>Tepe ${gunYaz(ilk)} gününde başladı</span>` : ''}${yilS ? `<span>${yilS}</span>` : ''}<div class="ince"><u style="width:${I.q / P * 100}%"></u></div><span>${P - I.q} vakit sonra biter</span>` : `<b>${sira} tepe boş</b><span>${t === bas && I.tur < bas ? 'Sıradaki vakit ilk taşını koyar' : `${tepeAdi(t - 1)} tepe tamamlanınca ilk taş konur`}</span>` }; };
  const l = Array.from({ length: 7 }, (_, j) => tepe(j)), on = Math.min(6, Math.max(0, I.tur - g * 7)), sr = g * 7 + on === I.tur && bas <= I.tur;
  return { g, tepeler: l, on, baslik: g ? `${g * 7 + 1} – ${g * 7 + 7}. tepeler` : 'Yedi tepe', alt: bas ? `${bas} tepe tamam, ${bin(top)} vakit` : 'Her tepeye bir külliye', isAd: sr ? `${tepeAdi(I.tur)} tepe, ${kucukAd(yapiAd(I.i))}` : `${l.filter(t => t.durum === 'bitti').length} tepe tamam`, isKalan: sr ? `${I.P - I.q} vakit sonra biter` : '', ilkVar: g > 0, sonVar: g < Math.floor(bas / 7) };
}
const geceGok = (x, w, h) => gokCiz(x, w, h, { gok: 'gece', acik: false, ay: 12, u: .4 }), tepeler = tepeKur($('tepeD'), { al: tepeVeri, tema: () => R, gok, kar: () => karli() ? 1 : 0, goky: (x, w, h) => vakitGok(x, w, h), gece: () => GECE, geceGok, tepeTema, ses: () => ses('sekme', { dokunus: true }), paylas: c => pngPaylas(c) });
$('tepeBtn').onclick = () => tepeler.ac(); $('tepeD').addEventListener('close', () => ekran());
/* Biten tepeler Bugün'ün ufkunda durur: uygulama boşken tek tek çizilir, ilk kez hafifçe belirir. Denizli temada ufuk Boğaz'dır */
let ufukO = null, ufukI = '', ufukNo = 0;
function ufukBak(c, o) {
  const w = c.width, t = turNo(); if (!w || !D.gok || R.duz || R.su || !t) { if (!t) ufukO = null, ufukI = ''; return; }
  const a = [D.tema, D.acik, o.gok, t, w, karli(), D.nitelik].join(); if (a === ufukI) return; ufukI = a; const ben = ++ufukNo; let is = null, n = 0;
  const adim = () => { if (ben !== ufukNo) return; if (kur !== null || dus || secKur !== null || document.hidden || document.querySelector('dialog[open]')) return void setTimeout(adim, 400);
    if (!is) { const bit = kitabeler().length, l = Array.from({ length: Math.min(6, t) }, (_, j) => t - 1 - j).reverse().map(n => { const [Y, e] = yapiO(R, 4, n); return { durum: 'bitti', yon: [.62, .95, .62, .35, .75, .5, .85][n % 7], tema: { ...Y, su: e.i === 5 }, o: { i: 4, konan: YAPILAR[4][1] * 5, sus: bit > n ? susTepe(n) : undefined, ...e } }; }); is = ufuk(w / Math.max(2, Math.min(3, devicePixelRatio || 1)), Math.max(2, Math.min(3, devicePixelRatio || 1)), R, o.gok, karli() ? 1 : 0, l); }
    if (n < is.n) { is.boya(n++); return void setTimeout(adim, 60); }
    const ilk = !ufukO, t0 = performance.now(); ufukO = { ...is, a: ilk && !azH() ? 0 : 1 }; const ac = z => { if (ben !== ufukNo || !ufukO) return; ufukO.a = ilk && !azH() ? kis((z - t0) / 600) : 1; if ((sekme === 'bugun' || sekme === 'seri') && kur === null && !dus) sahneCiz(); if (ufukO.a < 1) requestAnimationFrame(ac); }; requestAnimationFrame(ac); };
  setTimeout(adim, ufukO ? 60 : 500);
}

/* ---------- hatırlatma ---------- */
function hatirVeri() {
  const t = Date.now(), b = bugun(), H = D.hatir, olay = [], kil = []; for (let i = 0; i < 28; i++) { const k = kaydir(b, i); if (D.muaf[k]) continue; const w = vakit(k); if (H.sahur && D.ramazan && ramazanMi(k) && w.s - 45 * DK > t) olay.push({ t: w.s - 45 * DK, v: 'h', k, s: saat(w.s, k), dk: 45 }); for (const [v] of V) { if (!H.v.includes(v)) continue; const s = saat(w[v], k), ad = cumaMi(k, v) ? 'c' : v; if (H.gir && w[v] > t) olay.push({ t: w[v], v: ad, k, s, dk: 0 }); for (const dk of nobetMi(k, v) ? nobetDk() : H.cik ? [H.dk] : []) { const c = bitis(k, v) - dk * DK; if (c > t && c > w[v]) olay.push({ t: c, v: ad, k, s, dk }); } } }
  for (const k of [kaydir(b, -1), b]) for (const v of Object.keys(D.kayit[k] || {})) kil.push(k + v); olay.sort((x, y) => x.t - y.t); const nb = Object.keys(D.nobet).filter(k => k >= kaydir(b, -1)).sort().join(); return { olay: olay.slice(0, 400), kil, ayar: [H, D.ramazan, ...(nb ? [nb] : []), D.sehir, D.ilce?.no, ...(D.gecici ? [D.gecici] : []), Object.keys(D.muaf).length, sonGun()] };
}
const hatirla = () => { rozetle(true); HB.esitle(hatirVeri, () => ekran()); if (!D.ilce?.d) WB.esitle(wVeri, wUygula); };

/* ---------- ana ekran widget'ı ---------- */
const WT = ['cini']; // widget'ın resmi ve sunucunun tanıdığı temalar bunlar, ötekiler orada Taş görünür
function wVeri() {
  const b = bugun(), dun = kaydir(b, -1), kil = []; for (const k of [dun, b]) for (const v of Object.keys(D.kayit[k] || {})) kil.push(k + v); const gunler = Array.from({ length: 32 }, (_, i) => kaydir(b, i - 1));
  return { gun: b, seri: seri().n - (tamam(b) ? 1 : 0), toplam: toplam() + hazir(), gerek: gerek(b).join(''), tema: WT.includes(D.tema) ? D.tema : 'tas', kil, muaf: gunler.filter(k => D.muaf[k]), vakit: Object.fromEntries(gunler.map(k => { const w = vakit(k); return [k, [w.s, w.gunes, w.o, w.i, w.a, w.y].map(saat)]; })) };
}
function wUygula(l) { // widget yalnız içinde olunan vakti işaretler, bu yüzden vaktinde sayılır
  const once = insaat(); for (const { x, t } of l) { const k = x.slice(0, 10), v = x[10]; if (vakit(k)[v] > Date.now()) continue; if (!t) { if (D.kayit[k]) { delete D.kayit[k][v]; if (!adet(k)) delete D.kayit[k]; } } else (D.kayit[k] ??= {})[v] ||= cumaMi(k, v) ? 'c' : 'v'; }
  sakla(); HB.esitle(hatirVeri, () => ekran()); if (acikGun) gunCiz(); ekran(); const s = insaat(); if (s.q === s.P && once.q !== s.q) toren(s.i, true);
}
function widgetCiz() { const a = WB.bagli(), yd = !!D.ilce?.d; $('wNot').textContent = yd ? 'Widget şimdilik yalnız Türkiye vakitleriyle çalışır.' : a ? 'Widget bağlı. İşaretlerin iki yönde eşitlenir; ayda bir uygulamayı açman yeterli.' : 'Widget’ta görünen altı haneli kodu yaz. Serin, toplam vaktin, son iki günün işaretleri ve bir aylık vakitler sunucuya gider; geçmişin telefonda kalır.'; $('wSatir').hidden = a || yd; $('wKes').hidden = !a; }
$('wForm').onsubmit = async e => { e.preventDefault(); const kod = $('wKod').value.replace(/\D/g, ''), d = $('wBagla'); if (kod.length !== 6) return bildir('Kod altı haneli olmalı'); d.disabled = true; try { await WB.bagla(kod, wVeri, wUygula); $('wKod').value = ''; bildir('Widget bağlandı'); } catch (h) { bildir(h.message === '404' ? 'Kod bulunamadı ya da süresi doldu, widget’tan yeni kod al' : 'Sunucuya ulaşılamadı, biraz sonra yeniden dene'); } d.disabled = false; widgetCiz(); };
$('wKes').onclick = async () => { await WB.kes(); widgetCiz(); bildir('Widget bağlantısı kesildi'); };
function hatirCiz() {
  $('hatirKutu').hidden = cerceve || !HB.SUNUCU; const s = HB.durum(), a = HB.acik(), H = D.hatir; $('hAc').checked = a; $('hAc').disabled = !a && s !== 'var'; $('hAlt').hidden = !a; $('hatirNot').textContent = s === 'red' ? 'Bildirim izni kapalı. Telefonun ayarlarından Külliye için bildirimlere izin ver.' : s === 'yok' ? 'Bildirim için uygulamayı ana ekrana ekleyip oradan aç.' : a ? 'Uygulama kapalıyken de gelir. Ayda bir uygulamayı açman yeterli. Vakit saatlerin ve son iki günün işaretleri sunucuya gider.' : 'Vakit girince ve çıkmadan önce haber verir. Bunun için vakit saatlerin ve son iki günün işaretleri sunucuya gider.';
  const hq = `${+H.gir}${+H.cik}`; for (const x of $('hTur').children) x.setAttribute('aria-pressed', x.dataset.q === hq); $('hTurN').textContent = { '01': 'Sessiz mod: yalnız işaretlemediğin vakit çıkmadan önce haber gelir.', 10: 'Her vakit girdiğinde haber gelir.', 11: 'Vakit girince ve işaretlemediysen çıkmadan önce haber gelir.' }[hq] || 'Vakit hatırlatması kapalı.'; $('hDk').value = H.dk; $('hSah').checked = H.sahur; $('hRoz').checked = H.roz; $('hRozSat').hidden = !navigator.setAppBadge; $('hV').innerHTML = V.map(([v, ad]) => `<button data-v="${v}" aria-pressed="${H.v.includes(v)}">${ad}</button>`).join('');
}
$('hAc').onchange = async e => { const x = e.target; x.disabled = true; try { if (x.checked) { await HB.ac(hatirVeri); bildir('Hatırlatmalar açıldı'); } else { await HB.kapat(); } rozetS = ''; rozetle(true); } catch (h) { bildir(h.message === 'izin' ? 'Bildirim izni verilmedi' : 'Sunucuya ulaşılamadı, biraz sonra yeniden dene'); } hatirCiz(); };
$('hatirAc').onclick = async e => { const x = e.currentTarget; x.disabled = true; try { await HB.ac(hatirVeri); bildir('Hatırlatmalar yeniden açıldı'); } catch (h) { bildir(h.message === 'izin' ? 'Bildirim izni verilmedi' : 'Sunucuya ulaşılamadı, biraz sonra yeniden dene'); } x.disabled = false; ekran(); };
$('hDene').onclick = async e => { const d = e.currentTarget; d.disabled = true; try { await HB.dene(); bildir('Birkaç saniyede gelir, telefonu kilitleyip bekle'); } catch { bildir('Deneme gönderilemedi, biraz sonra yeniden dene'); } setTimeout(() => { d.disabled = false; }, 8000); };
const hAyar = f => { f(D.hatir); sakla(); hatirCiz(); hatirla(); }; $('hTur').onclick = e => { const q = e.target.closest('button')?.dataset.q; if (q) hAyar(h => { h.gir = q[0] === '1'; h.cik = q[1] === '1'; }); }; $('hSah').onchange = e => hAyar(h => h.sahur = e.target.checked); $('hRoz').onchange = e => hAyar(h => h.roz = e.target.checked); $('hDk').onchange = e => hAyar(h => h.dk = +e.target.value);
$('hV').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) hAyar(h => h.v = V.map(x => x[0]).filter(q => (q === v) !== h.v.includes(q)).join('')); };

/* ---------- yer ---------- */
const sehirSec = l => l.map(s => `<option>${s.ad}</option>`).join(''); $('sehir').innerHTML = $('sehir0').innerHTML = sehirSec(SEHIRLER);
/* takvimBak: indirme denendi ya da internet yok; o zaman takvimsiz saatlerin yaklaşık olduğu Bugün'de de yazar */
var takvimBak = !navigator.onLine; let ilceL = {}; const kaynak = () => $('kaynak').textContent = dis?.yarim() ? `Şehri seçene kadar ${yerAdi(D.sehir, D.ilce)} vakitleri sürer.` : sonGun() >= bugun() ? `Diyanet takvimi, ${yaz(sonGun(), { day: 'numeric', month: 'long' })} gününe kadar telefonda.` : `Takvim indirilemedi. Vakitler ${D.ilce?.d ? D.ilce.ad : D.sehir + ' merkezi'} için cihazda hesaplanıyor, birkaç dakika sapabilir. İnternet gelince kendiliğinden düzelir.`;
async function yerKur(sehir, ilce = null) { D.sehir = sehir; D.ilce = ilce; sakla(); yerSec(D); ekran(); try { if (!ilce?.d) { const l = ilceL[sehir] ??= await ilceler(sehir); if (D.sehir !== sehir) return; if (!D.ilce) { D.ilce = merkez(sehir, l); sakla(); yerSec(D); } } await indir(); if (D.ilce?.d) sakla(); } catch {} takvimBak = true; ekran(); hatirla(); }
async function tazeleVakit() { if (!D.sehir || cerceve || !navigator.onLine || (D.ilce && sonGun() >= kaydir(bugun(), 7))) return; await yerKur(D.sehir, D.ilce); }
/* Telefon Türkiye dışındaysa ülkesini verir. Sınıra yakın yerde telefonun saat dilimine bakılır */
async function disMi(e, b) { const [q, r] = yerNokta(yakinSehir(e, b)), u = Math.hypot(q - e, (r - b) * Math.cos(e * Math.PI / 180)); if (u < .8) return null; const m = await import('./dunya.js'); return u > 3 || m.telefonDilimi() !== 'Europe/Istanbul' ? m.yakinUlke(e, b) : null; }
function konum(dugme, sonra, disi) { if (!navigator.geolocation) return bildir('Bu tarayıcı konum vermiyor, şehri listeden seç'); dugme.disabled = true; navigator.geolocation.getCurrentPosition(p => { dugme.disabled = false; const { latitude: e, longitude: b } = p.coords; disMi(e, b).then(u => u ? disi(u) : sonra(yakinSehir(e, b))); }, () => { dugme.disabled = false; bildir('Konum alınamadı, şehri listeden seç'); }, { timeout: 12000, maximumAge: 36e5 }); }
/* Geçici yer: Ayarlar'dan yer değişince ne kadar kalınacağı sorulur, süre dolunca asıl yere kendiliğinden dönülür. evAday: bu açılışta terk edilen asıl yer */
var evAday = null; const yerAdi = (s, i) => i && i.ad !== s && !/^merkez$/i.test(i.ad) ? i.ad : s;
function yerDegis(s, i = null) { const h = D.gecici || evAday; if (h && s === h.s && (!i || i.no === h.i?.no)) return eveDon(); if (!h) { evAday = { s: D.sehir, i: D.ilce }; evSakla(); } return yerKur(s, i); }
function gecCiz() { const h = D.gecici || evAday; $('gecKutu').hidden = !h; if (!h) return; const n = D.gecici ? Math.round((Date.parse(D.gecici.son) - Date.parse(D.gecici.bas)) / 864e5) + 1 : 0, ad = yerAdi(h.s, h.i); for (const x of $('gecSec').children) x.setAttribute('aria-pressed', +x.dataset.g === n); $('gecNot').textContent = D.gecici ? `Vakitler ${yaz(kaydir(D.gecici.son, 1), { day: 'numeric', month: 'long', weekday: 'long' })} imsakından başlayarak yeniden ${ad} için.` : `Kalıcı seçiliyken burada kalırsın. Süre seçersen dolunca ${ad} vakitlerine dönülür.`; $('gecDon').textContent = `${ad} vakitlerine şimdi dön`; }
const eveDon = () => { const h = D.gecici || evAday; if (!h) return; D.gecici = evAday = null; bildir(`${yerAdi(h.s, h.i)} vakitlerine dönüldü`); return yerKur(h.s, h.i); };
const gecBak = () => { if (D.gecici && bugun() > D.gecici.son) eveDon(); };
$('gecSec').onclick = e => { const n = e.target.closest('button')?.dataset.g; if (!n) return; const h = D.gecici || evAday, b = bugun(); if (!h) return; if (+n) { D.gecici = { s: h.s, i: h.i, bas: b, son: kaydir(b, n - 1) }; evAday = null; } else { evAday = { s: h.s, i: h.i }; D.gecici = null; } sakla(); yerSec(D); gecCiz(); hatirla(); }; $('gecDon').onclick = eveDon;
$('sehir').onchange = e => yerDegis(e.target.value); $('ilce').onchange = e => { const i = ilceL[D.sehir]?.find(x => x.no === e.target.value); if (i) yerDegis(D.sehir, i); };
$('konum').onclick = e => konum(e.currentTarget, s => { if (s !== D.sehir) yerDegis(s); bildir(`Şehir ${s} seçildi`); if (dis.yarim()) dis.ulkeSec(null); }, u => { dis.ulkeSec(u); bildir(`${u.ad} bulundu, şehrini seç`); }); $('konum0').onclick = e => konum(e.currentTarget, s => { dis0.ulkeSec(null); $('sehir0').value = s; bildir(`${s} bulundu`); }, u => { dis0.ulkeSec(u); bildir(`${u.ad} bulundu, şehrini seç`); });
/* Türkiye dışı: Ayarlar'da şehir seçilince geçilir, karşılamada İnşaata başla'yı bekler */
const trSatir = (ek, ac) => { $('sehir' + ek).closest('label').hidden = !ac; if (!ek && !ac) $('ilceSatir').hidden = true; };
var dis = yerSecici('', { degis(u) { trSatir('', !u); if (!u && D.ilce?.d) { const h = D.gecici || evAday; if (h && !h.i?.d) eveDon(); else yerDegis('İstanbul'); } else if (sekme === 'ayar') ayarCiz(); }, bekliyor(q) { if (q) $('kaynak').textContent = 'Vakitler indiriliyor…'; else kaynak(); }, sec: (s, i) => yerDegis(s, i) });
let yer0 = null; const dis0 = yerSecici('0', { degis(u) { yer0 = null; trSatir('0', !u); $('basla').disabled = !!u; }, bekliyor(q) { $('basla').disabled = q || !yer0; $('basla').textContent = q ? 'Vakitler indiriliyor…' : 'İnşaata başla'; if (q) yer0 = null; }, sec(s, i) { yer0 = { s, i }; } });
/* Telefonun saat dilimi başka bir ülkedeyse karşılamada o ülke seçili gelir */
let ulkeOn = false; const ulkeOner = () => { if (ulkeOn || cerceve) return; ulkeOn = true; dis0.hazir.then(m => { const z = m.telefonDilimi(), u = z !== 'Europe/Istanbul' && m.dilimUlkesi(z); if (u) dis0.ulkeSec(u); }).catch(() => {}); };
/* ---------- karşılama: çeşme taş taş kurulur, adımlar altında ilerler ---------- */
const { IOS } = KR; let ekle = null; // tarayıcının kendi kurma penceresi (Android)
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ekle = e; ekleCiz(); if (D.sehir && sekme === 'bugun') bugunCiz(false); }); addEventListener('appinstalled', () => { ekle = null; kuruldu = true; ekleCiz(); D.ipucu = 1; if (D.sehir) { sakla(); ekran(); } });
/* Kurulum adımı üç hâldedir: tarayıcı kendisi kurabiliyorsa tek düğme, uygulama içi pencereyse önce tarayıcıya geçiş, değilse resimli adımlar */
let kuruldu = false; const ekleCiz = () => {
  if ($('hosgeldin').dataset.a !== 'ekle') return KR.dur(); const ic = KR.ORTAM === 'ic', m = kuruldu ? ['Külliye ekleniyor', 'Birkaç saniye sürebilir. Bu sekmeyi kapat, Külliye’yi ana ekrandan aç.'] : ic ? ['Önce tarayıcıda aç', 'Bu pencere başka bir uygulamanın içinde, buradan ana ekrana eklenemiyor.'] : HOS.ekle;
  $('hos').textContent = m[0]; $('hosP').textContent = m[1]; $('ekleBtn').hidden = kuruldu || !(ekle || ic); $('ekleBtn').textContent = !ic ? 'Ana ekrana ekle' : IOS ? 'Bağlantıyı kopyala' : 'Chrome’da aç'; $('ekleGec').textContent = ic ? 'Yine de burada devam et' : 'Tarayıcıda devam et'; KR.goster($('ekleNot'), $('ekleResim'), kuruldu || (!!ekle && !ic));
};
const kurdur = async () => { const e = ekle; ekle = null; if (!e) return; e.prompt(); const r = await e.userChoice.catch(() => null); if (r?.outcome === 'accepted') { kuruldu = true; if (!$('hosgeldin').open) bildir('Ana ekrana ekleniyor, uygulamayı oradan aç'); } ekleCiz(); };
$('ekleBtn').onclick = async () => { if (KR.ORTAM !== 'ic') return kurdur(); if (!IOS) return KR.chromeAc(); try { await navigator.clipboard.writeText(location.origin + location.pathname); bildir('Kopyalandı. Safari’yi aç, adres çubuğuna yapıştır'); } catch { bildir('Kopyalanamadı, menüden “Tarayıcıda aç”ı seç'); } };
/* Karşılamanın yapısı gözün önünde kurulur: önce ince siluet görünür (simge/karsilama-0.avif, aynı duruştan çizildi), taşlar dönerek iner,
   pencereler tek tek yanar, süsler ve bahçe belirir, sonra yapı ağır ağır döner. Parmakla çevrilebilir */
const HOS_YAPI = { i: 3, P: 500, pay: .06, sure: 7000, sus: [.5, 1, .45], avlu: 'kktkekktkkektkkktkekktkk' }, HOS_BAS = -.55, HOS_EG = .16; let hosHar = false, hosNo = 0, hosSon = null, hosDur = null, hosYon = 0, hosHiz = 0, hosTut = null; const hosAz = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const hosCiz = o => { hosSon = o; ciz($('hosC'), R, { ...o, saydam: true }); if (ren) $('hosSah').classList.add('canli'); };
const hosGok = () => { const c = $('hosGok'), d = Math.min(3, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.clearRect(0, 0, w, h); if (!R.acik) gokCiz(x, w, h, { gok: 'gece', acik: false, ay: $('hosgeldin').dataset.a === 'ekle' ? 0 : 4, u: 1.7, taban: .8 }); };
new ResizeObserver(() => { if (!$('hosgeldin').open) return; hosGok(); if (hosSon) hosCiz(hosSon); }).observe($('hosSah'));
function hosKare({ i, P, pay, sure, sus = [0, 0, 0], avlu = '', hedef = P }, t, enD = 3) {
  const u = kis(t / sure), a = .5 * u + .5 * yum(u), tam = hedef === P, k = q => tam ? yum(kis((t - sure * .93 - q) / 1500)) : 0, z = Math.max(0, t - sure - 600), e = 1 - (1 - kis(t / (sure + 1400))) ** 2.4;
  hosCiz({ i, konan: hedef, kurulum: a, pay, ust: i ? 0 : 10, gok: 'gece', isik: tam ? k(0) : 0, sus: [sus[0] * k(700), sus[1] * k(500), sus[2] * k(900)], avlu, avluBoy: k(1000), enD, eg: HOS_EG + (.30 - HOS_EG) * e, yon: HOS_BAS + (.62 - HOS_BAS) * e + (tam ? .2 * (1 - Math.cos(z / 5200)) : 0) + hosYon });
}
function hosOyna(o) {
  const ben = ++hosNo; hosYon = hosHiz = 0; if (!ren) return $('hosSah').classList.add('yedek'); hosDur = null; if (hosAz()) { hosKare(o, 1e5); hosDur = () => hosCiz(hosSon); return; } let n = 0, yavas = 0, durgun = 0, bekle = 0, sifir = null; hosHar = true;
  ciz(document.createElement('canvas'), R, { i: o.i, konan: 1, gok: 'gece', avlu: 'ket', boy: [16, 16] }); // yapı ve çizim programları saat başlamadan hazır olur, ortada takılmaz
  saatci((ms, g, kes) => {
    if (ben !== hosNo || !$('hosgeldin').open) return false; if (hosTut === null && Math.abs(hosHiz) > 1e-4) { hosYon += hosHiz * g / 16; hosHiz *= .94 ** (g / 16); }
    if (sifir === null) { bekle += g; durgun = g && g < 34 ? durgun + 1 : 0; hosKare(o, 0, 2); if (durgun < 6 && bekle < 1500) return true; sifir = ms; } // yükleme bitip kareler oturunca başlar, ilk taşlar takılmaz
    ms -= sifir; const bitti = ms > o.sure + 3200;
    hosKare(o, ms, ms < o.sure + 1600 ? 2 : kes); if (bitti) { n++; yavas += g > 40; } // yavaş telefonda kurulum tamamlanır, sonraki ağır dönüş durur
    if (bitti && (o.hedef || n > 40 && yavas > n / 2 || ms > o.sure + 1000 + 5200 * Math.PI * 4)) { // açık unutulursa iki gidiş gelişten sonra, hızı sıfırken durur
      (hosDur = () => hosCiz({ ...hosSon, enD: 3 }))(); hosHar = false; return false; }
  });
}
const hosDon = () => hosOyna(HOS_YAPI), hosKur = () => hosOyna(D.dolu && insaat().tur ? { i: 4, P: YAPILAR[4][1] * 5, pay: .1, sure: 5200 } : D.eski || D.dolu ? (({ i, q, P }) => ({ i, P, hedef: q, pay: .1, sure: 3600 }))(insaat()) : D.onden ? { i: D.onden, P: YAPILAR[D.onden][1] * 5, hedef: 6, pay: .2, sure: 2600 } : { i: 0, P: YAPILAR[0][1] * 5, pay: .09, sure: 4600 });
{ const c = $('hosC'); c.onpointerdown = e => { hosTut = e.clientX; hosHiz = 0; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (hosTut === null || !hosSon) return; const d = -(e.clientX - hosTut) * .009; hosTut = e.clientX; hosYon += d; hosHiz = d; if (hosDur) { hosSon.yon += d; hosDur(); } }; c.onpointerup = c.onpointercancel = () => hosTut = null; }
function adim(a) { $('hosgeldin').dataset.a = a; for (const x of $('hosgeldin').querySelectorAll('[data-adim]')) x.hidden = x.dataset.adim !== a; if (a === 'haber') sesizCiz(); if (a === 'sehir') ulkeOner(); const m = HOS[a]; if (m) { $('hos').textContent = m[0]; $('hosP').textContent = m[1]; } ekleCiz(); hosGok(); $('hos').focus({ preventScroll: true }); $('hosgeldin').scrollTop = 0; }
const HOS = { giris: ['Külliye', 'Kıldığın her vakit bir taş olur. Bir haftada çeşme, bir yılda külliye yükselir.'], ekle: ['Ana ekrana ekle', 'Bildirimler oradan gelir. Kayıtların da orada tutulur, tarayıcıdakiler oraya geçmez.'], yol: ['Nereden başlayalım?', 'Kıldığın her vakit yapıya bir taş ekler.'], yil: ['Kaç yıldır kılıyorsun?', 'Yazarsan ilk tepenin kitabesinde durur. Yapın ve serin bugün ilk taştan başlar.'], sehir: ['Şehrin hangisi?', 'Vakitler Diyanet takviminden gelir. Türkiye’deysen ilçeni sonra Ayarlar’dan seçebilirsin.'], borc: ['Kaza borcun var mı?', 'Yaklaşık yazman yeter, sonra düzeltirsin. Kıldıkça azalır, her kaza yapıya bir taş koyar.'], haber: ['Vakti kaçırma', 'Haber geldiğinde işaretlemen yeter. İşaretlediğin vakit için uyarı gelmez; bunun için vakit saatlerin ve son iki günün işaretleri sunucuya gider.'] };
const sesizCiz = () => { for (const x of $('hTur0').children) x.setAttribute('aria-pressed', !!+x.dataset.q === D.hatir.gir); }; $('hTur0').onclick = e => { const q = e.target.closest('button')?.dataset.q; if (q) { D.hatir.gir = q === '1'; sakla(); sesizCiz(); } };
const haberAdim = () => { if (!cerceve && HB.SUNUCU && HB.durum() === 'var' && !HB.acik()) adim('haber'); else $('hosgeldin').close(); };
for (const x of $('hosgeldin').querySelectorAll('[data-y]')) x.onclick = () => { yolSec(+x.dataset.y); if (kidemli) return adim('yil'); adim('sehir'); hosKur(); };
/* Düzenli kılan da çeşmenin ilk taşından başlar. Onun gelişme alanı kılıp kılmadığı değil nasıl kıldığıdır: hedefleri ona göre açılır, vakit girince haber gelmez */
let kidemli = false; function yolSec(y) { bosalt(); D.eski = null; D.ilkYil = 0; kidemli = y === 3; D.onden = kidemli ? 0 : y; D.nitelik = kidemli; D.hatir.gir = !kidemli; D.nafAc = ''; D.hedef = kidemli ? { sabah: 7, cemaat: 5, tam: 7, erken: 10 } : bos().hedef; }
/* Yıl boş bırakılabilir; yazılmışsa 1 ile 90 arasında olmalı */
const yilOku = el => { const s = el.value.trim(), n = Math.floor(+s); if (!s && !el.validity.badInput) return 0; if (n >= 1 && n <= 90) return +bugun().slice(0, 4) - n; bildir('1 ile 90 arasında bir yıl sayısı yaz'); el.focus(); return null; };
const yilAl = () => { const y = yilOku($('yilN')); if (y === null) return false; D.ilkYil = y; D.nafAc = $('yilNaf').checked ? Object.keys(NAF).join('') : ''; return true; };
$('yilGec').onclick = () => { if (!yilAl()) return; bosalt(); adim('sehir'); hosKur(); }; $('yilDolu').onclick = () => { if (yilAl()) doluAc(); }; $('yilGeri').onclick = () => { yolSec(0); adim('yol'); };
const borcEkle = (y, a) => { const g = Math.round(sayiAl(y) * 365.25 + sayiAl(a) * 30.44); if (g) for (const [v] of BORC) D.borc[v] = sayiAl((D.borc[v] || 0) + g); return g; };
$('borcVar').onclick = () => { if (!borcEkle($('yBorc').value, $('aBorc').value)) return bildir('Yıl ya da ay yaz'); sakla(); haberAdim(); }; $('borcYok').onclick = haberAdim;
function karsila() { document.documentElement.classList.add('ilk'); $('hosgeldin').showModal(); $('konum0').hidden = $('geri0').hidden = cerceve; $('eskiSil').hidden = true; $('ornek').hidden = !cerceve; $('sehir0').value = 'İstanbul'; adim('giris'); sahneGeldi.then(() => { if (!hosNo) hosDon(); }); }
$('girisAc').onclick = () => adim(yalin || cerceve || !KR.TELEFON ? 'yol' : 'ekle');
$('ekleGec').onclick = () => adim('yol'); $('haberGec').onclick = () => $('hosgeldin').close(); $('hosgeldin').addEventListener('close', () => { if (!D.sehir) { $('hosgeldin').showModal(); return void sahneGeldi.then(hosDon); } hosNo++; hosHar = false; document.documentElement.classList.remove('ilk'); ekran(); if (!D.sehir) return; if (turVar) { turVar = false; tur(git, acilis); } else acilis(); });
// Tur yalnız yeni başlayana kendiliğinden açılır; yedekten ya da tarihten dönen kişi Ayarlar'dan izleyebilir
let turVar = false; $('turAc').onclick = () => tur(git);
$('haberAc').onclick = async e => { const d = e.currentTarget; d.disabled = true; try { await HB.ac(hatirVeri); $('hosgeldin').close(); bildir('Hatırlatmalar açıldı'); } catch (h) { $('hosgeldin').close(); bildir(h.message === 'izin' ? 'Bildirim izni verilmedi, Ayarlar’dan açabilirsin' : 'Sunucuya ulaşılamadı, Ayarlar’dan yeniden dene'); } d.disabled = false; };
$('basla').onclick = () => { D.bas = Date.now(); turVar = !D.eski; const { s, i } = yer0 || { s: $('sehir0').value, i: null }; if (D.dolu) { D.sehir = s; D.ilce = i; yerSec(D); doldur(D.dolu.ilk); D.ozetGor = ozetPzt(); } yerKur(s, i); navigator.storage?.persist?.(); if (kidemli || D.onden || D.eski || D.dolu) adim('borc'); else haberAdim(); }; // Yalnız önizlemede: ekranları dolu görmek için örnek kayıt
$('ornek').onclick = () => { const b = bugun(); for (let n = 1; n <= 130; n++) { if (n === 40) continue; const r = n * 7919 % 97; D.kayit[kaydir(b, -n)] = Object.fromEntries(V.map(([v], i) => [v, (r + i * 13) % 11 === 0 ? 'k' : (r + i * 5) % 9 === 0 ? 'c' : 'v'])); } D.muaf[kaydir(b, -40)] = 1; delete D.kayit[kaydir(b, -60)].s; $('hosgeldin').close(); yerKur($('sehir0').value); };
$('hosgeldin').oncancel = e => e.preventDefault();

/* ---------- Ayarlar ---------- */
function ayarCiz() {
  hatirCiz(); widgetCiz();
  dis.goster(D.sehir, D.ilce); const yd = !!D.ilce?.d, tr = !yd && !dis.yarim(); trSatir('', tr); if (!yd) $('sehir').value = D.sehir; const l = ilceL[D.sehir]; $('ilceSatir').hidden = !tr || !l && !D.ilce; $('ilce').innerHTML = (l || (D.ilce ? [D.ilce] : [])).map(x => `<option value="${x.no}">${kac(x.ad)}</option>`).join(''); if (D.ilce) $('ilce').value = D.ilce.no; kaynak(); gecCiz();
  if (!yd && !l && !cerceve && navigator.onLine) ilceler(D.sehir).then(q => { ilceL[D.sehir] = q; if (sekme === 'ayar') ayarCiz(); }, () => ilceL[D.sehir] = undefined);
  $('sil').textContent = silSor ? 'Emin misin? Tüm kayıtlar silinir' : 'Tüm kayıtları sil'; yKapSor = false; yedekCiz();
  $('acikM').checked = D.acik; $('sesM').checked = D.ses; $('ondenS').value = D.onden; $('yilS').value = D.ilkYil ? Math.max(1, +bugun().slice(0, 4) - D.ilkYil) : ''; $('doluAc').textContent = D.dolu ? `${yaz(D.dolu.ilk, { day: 'numeric', month: 'long', year: 'numeric' })} gününden beri kılıyorum` : 'Ne zamandan beri kıldığımı ekle'; $('tesM').checked = D.tesbih; $('nitM').checked = D.nitelik; $('gokM').checked = D.gok; $('karS').value = D.kar; $('ramM').checked = D.ramazan; $('konum').hidden = $('yedekKutu').hidden = $('widgetKutu').hidden = cerceve; $('paylasKutu').hidden = cerceve || !navigator.share;
}
/* Yedeksiz geri dönüş: başladığı günden dünkü güne kadar olan taşlar topluca konur. Karşılamadan da Ayarlar'dan da açılır */
/* Düzenli kılan kişinin başlangıç günü: takvim o günden dolar. Karşılamadan ve Ayarlar'dan açılır */
const doluSon = () => kaydir(D.sehir ? basGun() : bugun(), -1), doluGun = () => { const a = $('doluIlk').value; return /^\d{4}-\d\d-\d\d$/.test(a) && a >= '2000' && a <= doluSon() ? a : null; }, SIRA = ['', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci', 'Altıncı', 'Yedinci', 'Sekizinci', 'Dokuzuncu', 'Onuncu'], bin = n => n.toLocaleString('tr-TR');
const yilOnce = n => { const b = bugun(), k = `${+b.slice(0, 4) - n}${b.slice(4)}`; return b.endsWith('02-29') ? k.replace('02-29', '02-28') : k; };
function doluCiz() {
  const a = doluGun(); for (const x of $('doluSec').children) x.setAttribute('aria-pressed', !!a && a === yilOnce(+x.dataset.n)); $('doluKaydet').disabled = !a; $('doluOn').hidden = !a; if (!a) return void ($('doluOzet').textContent = $('doluIlk').value > doluSon() ? 'Bugünden önceki bir gün seç.' : $('doluIlk').value ? 'Takvim en erken 2000 yılından dolar. Daha eskiyse geçmişi doldurmadan başla, yılların kitabende durur.' : 'Başladığın günü seç, tam hatırlamıyorsan yaklaşık yaz.');
  const t = [D.kayit, D.dolu, D.eski, D.onden, D.kitabe]; D.kayit = { ...D.kayit }; if (D.dolu) D.dolu = { ...D.dolu }; doldur(a); const I = insaat(), n = toplam(), { n: s, kopuk } = seri(); [D.kayit, D.dolu, D.eski, D.onden, D.kitabe] = t;
  const c = I.tur ? { i: 4, konan: YAPILAR[4][1] * 5 } : { i: I.i, konan: I.q }; $('doluOzet').innerHTML = `<b>${I.tur ? `${I.tur} külliye tamam` : `${yapiAd(I.i, 0)}, %${Math.floor(I.q / I.P * 100)}`}</b><span>${bin(n)} vakit, ${bin(s)} gün seri${I.tur ? `. ${SIRA[I.tur] || `${I.tur + 1}.`} külliye sürüyor` : ''}${kopuk && D.sehir ? `. ${yaz(kopuk, { day: 'numeric', month: 'long' })} gününde işaretsiz vakit var, seri ondan sonrasını sayar` : ''}</span>`; ciz($('doluOn'), R, { ...c, gok: 'gece', saydam: true });
}
function doluAc() { $('doluIlk').max = doluSon(); $('doluIlk').value = D.dolu?.ilk || (!D.sehir && D.ilkYil ? yilOnce(+bugun().slice(0, 4) - D.ilkYil) : ''); $('doluGec').textContent = D.sehir ? 'Doldurulan günleri kaldır' : 'Doldurma, bugünden başla'; $('doluGec').hidden = !!D.sehir && !D.dolu; $('doluD').showModal(); doluCiz(); if (!ren) sahneGeldi.then(() => $('doluD').open && doluCiz()); }
$('doluIlk').oninput = doluCiz; $('doluSec').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n) { $('doluIlk').value = yilOnce(+n); doluCiz(); } }; $('doluAc').onclick = doluAc;
const doluBit = m => { sakla(); hatirla(); $('doluD').close(); CK.g = ''; git('bugun'); acilis(); bildir(m); };
$('doluKaydet').onclick = () => { const a = doluGun(); if (!a) return; doldur(a); if (!D.sehir) { $('doluD').close(); adim('sehir'); return hosKur(); } D.ozetGor = ozetPzt(); doluBit(`Takvimin ${yaz(a, { day: 'numeric', month: 'long', year: 'numeric' })} gününden beri dolu`); };
$('doluGec').onclick = () => { if (!D.sehir) { bosalt(); $('doluD').close(); adim('sehir'); return hosKur(); } bosalt(); doluBit('Doldurulan günler kaldırıldı'); };
let eskiSeriEl = false; const ESKI = { oran: 1 }, eskiSon = () => kaydir(D.sehir ? basGun() : bugun(), -1);
function eskiHesap() { const a = $('eskiIlk').value, z = eskiSon(); if (!/^\d{4}-\d\d-\d\d$/.test(a) || a > z || a < '2000') return null; const g = Math.round((Date.parse(z) - Date.parse(a)) / 864e5) + 1; return { ilk: a, oran: ESKI.oran, seri: Math.min(g, eskiSeriEl ? sayiAl($('eskiSeri').value) : ESKI.oran === 1 ? g : 0), n: Math.min(99999, Math.round(g * 5 * ESKI.oran)) }; }
function eskiCiz() {
  for (const x of $('eskiOran').children) x.setAttribute('aria-pressed', +x.dataset.o === ESKI.oran); const e = eskiHesap(), t = [D.eski, D.onden]; $('eskiKaydet').disabled = !e; if (e && !eskiSeriEl) $('eskiSeri').value = e.seri || '';
  D.eski = e; D.onden = +$('eskiOnden').value; const I = insaat(); [D.eski, D.onden] = t; $('eskiOn').hidden = !e; if (!e) return void ($('eskiOzet').textContent = 'Başladığın günü seç.');
  $('eskiOzet').innerHTML = `<b>${yapiAd(I.i)}, %${Math.floor(I.q / I.P * 100)}</b><span>${e.n.toLocaleString('tr-TR')} vakit${e.seri ? `, ${e.seri.toLocaleString('tr-TR')} gün seri` : ''}</span>`; ciz($('eskiOn'), R, { i: I.i, konan: I.q, gok: 'gece', saydam: true });
}
function eskiAc() { const e = D.eski; ESKI.oran = e?.oran || 1; eskiSeriEl = !!e; $('eskiIlk').max = eskiSon(); $('eskiIlk').value = e?.ilk || ''; $('eskiSeri').value = e?.seri || ''; $('eskiOnden').value = D.onden; $('eskiSil').hidden = !D.sehir || !e; $('eskiD').showModal(); eskiCiz(); if (!ren) sahneGeldi.then(() => $('eskiD').open && eskiCiz()); }
$('eskiAc').onclick = () => { $('geriD').close(); eskiAc(); }; $('eskiIlk').oninput = $('eskiOnden').onchange = eskiCiz; $('eskiSeri').oninput = () => { eskiSeriEl = $('eskiSeri').value !== ''; const v = $('eskiSeri').value; eskiCiz(); if (eskiSeriEl) $('eskiSeri').value = v; };
$('eskiOran').onclick = e => { const o = e.target.closest('button')?.dataset.o; if (o) { ESKI.oran = +o; eskiCiz(); } };
$('eskiKaydet').onclick = () => { const e = eskiHesap(); if (!e) return; bosalt(); D.kitabe = []; D.eski = e; D.onden = +$('eskiOnden').value; $('eskiD').close(); if (!D.sehir) { adim('sehir'); return hosKur(); } sakla(); hatirla(); CK.g = ''; git('bugun'); acilis(); bildir(`Yapın geri geldi, ${e.n.toLocaleString('tr-TR')} vakit`); };
$('eskiSil').onclick = () => { D.eski = null; D.kitabe = []; sakla(); hatirla(); $('eskiD').close(); ekran(); bildir('Eski dönem kaldırıldı'); };
/* Çevrimiçi yedek */
let yKapSor = false; const tarihYaz = t => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), agHata = () => bildir('Sunucuya ulaşılamadı, biraz sonra yeniden dene');
function yedekCiz() {
  const p = YB.oku(), d = p?.dur; $('yAc').hidden = !!p && d !== 'baska'; $('yAc').textContent = d ? 'Yeni kodla yedekle' : 'Çevrimiçi yedeği aç'; $('ySur').hidden = d !== 'sil'; $('yKod').hidden = !p || d === 'baska'; $('yKap').hidden = !p; $('yKap').textContent = d === 'baska' ? 'Bu kodu unut' : yKapSor ? 'Emin misin? Yedek silinir' : 'Kapat ve sil';
  $('yNot').textContent = !p ? 'Kayıtlarının tamamı yalnızca bu telefonda durur. Çevrimiçi yedek onları şifreleyip saklar, uygulama silinse de kodunla hepsi geri gelir.' : d === 'sil' ? 'Kayıtlarını sildiğin için yedekleme durdu. Eski yedeğin yerinde, kodunla geri alabilirsin. Sürdürürsen üstüne yenisi yazılır.' : d === 'baska' ? 'Yedeğin artık başka bir telefondan yazılıyor. Buradaki kayıtlar yedeklenmiyor.' : `Kendiliğinden yedekleniyor. Son yedek ${tarihYaz(p.t)}.`;
}
const kodGoster = k => { $('kodYaz').innerHTML = YB.bicim(k).split(' ').map(x => `<span>${x}</span>`).join(' '); $('kodPay').hidden = !navigator.share; $('kodD').showModal(); }, kodMetin = () => 'Külliye kurtarma kodum: ' + YB.bicim(YB.oku().kod);
const yedekAc = async e => { const d = e.currentTarget; d.disabled = true; try { const k = await YB.ac(yedekVeri); yedekCiz(); ekran(); kodGoster(k); } catch { agHata(); } d.disabled = false; };
$('yAc').onclick = $('yedekSimdi').onclick = yedekAc; $('yKod').onclick = () => kodGoster(YB.oku().kod); $('yedekSonra').onclick = () => { D.yedekSus = Date.now(); sakla(); ekran(); };
$('kodKopya').onclick = async () => { try { await navigator.clipboard.writeText(kodMetin()); bildir('Kod kopyalandı'); } catch { bildir('Kopyalanamadı, ekran görüntüsü al'); } }; $('kodPay').onclick = () => navigator.share({ text: kodMetin() }).catch(() => {});
$('ySur').onclick = async e => { const d = e.currentTarget; d.disabled = true; try { await YB.surdur(yedekVeri); bildir('Yedekleme sürüyor'); } catch { agHata(); } d.disabled = false; yedekCiz(); };
$('yKap').onclick = async () => { if (!yKapSor && YB.oku()?.dur !== 'baska') { yKapSor = true; return yedekCiz(); } yKapSor = false; try { await YB.kapat(); bildir('Çevrimiçi yedek kapatıldı'); } catch { agHata(); } yedekCiz(); };
/* Geri getirme: kod, dosya ya da başlangıç günü. Bulunan yedek, burada kayıt varsa ikinci dokunuşla yerine geçer */
let bulunan = null; const geriSifir = () => { bulunan = null; $('geriNot').textContent = ''; $('geriBul').textContent = 'Yedeğimi bul'; };
$('geri0').onclick = $('geriAc').onclick = () => { $('geriKod').value = ''; geriSifir(); $('geriD').showModal(); };
$('geriKod').oninput = e => { const x = e.target; geriSifir(); if (x.selectionStart === x.value.length) { const k = YB.duzelt(x.value); if (k.length <= 16) x.value = YB.bicim(k); } };
$('geriF').onsubmit = async e => {
  e.preventDefault(); const kod = YB.duzelt($('geriKod').value), d = $('geriBul'); if (bulunan) return geriYukle(); if (!YB.kodMu(kod)) return void ($('geriNot').textContent = 'Kod 16 harf ve rakamdan oluşur.');
  d.disabled = true; $('geriNot').textContent = 'Yedek aranıyor'; try { const y = await YB.bul(kod); if (YB.duzelt($('geriKod').value) !== kod || !$('geriD').open) return; if (!gecerli(y.d)) throw Error('bozuk'); bulunan = y; const n = Object.values(y.d.kayit).reduce((t, g) => t + Object.keys(g || {}).length, 0); if (!D.sehir || !toplam()) return geriYukle(); $('geriNot').textContent = `Yedek bulundu: ${tarihYaz(y.t)}, ${n.toLocaleString('tr-TR')} işaretli vakit. Buradaki kayıtların yerine geçer.`; d.textContent = 'Yerine koy'; }
  catch (h) { $('geriNot').textContent = h.message === '404' ? 'Bu kodla bir yedek bulunamadı. Harfleri kontrol et.' : navigator.onLine === false || h.name === 'TimeoutError' || h.name === 'TypeError' ? 'Sunucuya ulaşılamadı, internetini kontrol edip yeniden dene.' : 'Yedek açılamadı, biraz sonra yeniden dene.'; } finally { d.disabled = false; }
};
function geriYukle() { const y = bulunan, eski = D; bulunan = null; y.bagla?.(); $('geriD').close(); yukle(y.d); if (!y.bagla) bildir(`Yedek yüklendi, ${toplam().toLocaleString('tr-TR')} vakit`, () => { D = eski; sakla(); yerSec(D); sesCiz(); tema(D.tema); ekran(); hatirla(); bildir('Önceki kayıtların geri geldi'); }); }
$('yedekAl').onclick = async () => {
  const ad = `kulliye-yedek-${bugun()}.json`, f = new File([JSON.stringify({ uygulama: 'kulliye', ...D, yedek: 0 })], ad, { type: 'application/json' }); try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else indirDosya(f); D.yedek = Date.now(); sakla(); ekran(); } catch (e) { if (e.name !== 'AbortError') bildir('Yedek alınamadı'); } };
function yukle(d) { const y = temizle(d); delete y.uygulama; if (!y.sehir) { y.sehir = D.sehir; y.ilce = D.ilce; } y.ipucu = D.ipucu; D = y; sakla(); yerSec(D); sesCiz(); tema(D.tema); if (!D.sehir) { bildir('Yedekte şehir yok, listeden seç'); return; } $('hosgeldin').close(); CK.g = ''; ekran(); hatirla(); bildir(`Yedek yüklendi, ${toplam().toLocaleString('tr-TR')} vakit`); tazeleVakit(); }
$('yedekDosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.uygulama !== 'kulliye' || !gecerli(d)) throw 0; if (!D.sehir || !toplam()) { $('geriD').close(); return yukle(d); } const say = g => Object.values(g).reduce((t, x) => t + Object.keys(x).length, 0).toLocaleString('tr-TR'); $('geriKod').value = ''; bulunan = { d }; $('geriNot').textContent = `Dosyada ${say(temizle(d).kayit)}, bu telefonda ${say(D.kayit)} işaretli vakit var. Yerine koyarsan buradaki kayıtlar dosyadakilerle değişir.`; $('geriBul').textContent = 'Yerine koy'; $('geriBul').focus(); } catch { bildir('Bu dosya bir Külliye yedeği değil'); } };
$('paylas').onclick = () => navigator.share({ title: 'Külliye', text: 'Namaz takibi: her vakit bir taş.', url: location.origin + location.pathname }).catch(() => {});
$('sil').onclick = () => { if (!silSor) { silSor = true; return ayarCiz(); } silSor = false; D = { ...bos(), sehir: D.sehir, ilce: D.ilce, gecici: D.gecici, tema: D.tema, acik: D.acik, ses: D.ses, tesbih: D.tesbih, tes: D.tes, takvim: D.takvim, vses: D.vses, gok: D.gok, onden: D.onden, ilkYil: D.ilkYil, nitelik: D.nitelik, nafAc: D.nafAc, ramazan: D.ramazan, hedef: D.hedef, hatir: D.hatir, kar: D.kar, ipucu: D.ipucu, bas: Date.now() }; const yd = YB.calisir(); YB.durdur(); sakla(); hatirla(); git('bugun'); bildir(yd ? 'Kayıtlar silindi, çevrimiçi yedeğin duruyor' : 'Kayıtlar silindi'); };

/* ---------- tema ve görünüm ---------- */
const ikiRenk = t => `linear-gradient(135deg,${t.r[0]} 50%,${t.r[1]} 50%)`;
$('temalar').innerHTML = Object.entries(TEMA).map(([k, t]) => `<button data-tema="${k}" role="menuitemradio"><img alt="" decoding="async">${t.ad}</button>`).join('');
function tema(k, acik = D.acik) {
  D.tema = k; D.acik = acik; R = gorunum(k, acik); GECE = gorunum(k); const h = document.documentElement, r = Object.entries(renkler(R)), m = acik ? 'acik' : 'koyu', css = r.map(([a, b]) => `${a}:${b}`).join(';') + `;color-scheme:${acik ? 'light' : 'dark'}`;
  h.style.cssText = css; h.dataset.mod = m; for (const [a, b] of Object.entries(renkler(GECE))) $('toren').style.setProperty(a, b); $('toren').style.colorScheme = 'dark'; document.querySelector('[name=theme-color]').content = R.bg; try { localStorage.setItem('kulliye-renk', JSON.stringify({ c: css, m, b: R.bg })); } catch {}
  $('temaRenk').style.background = ikiRenk(R); $('ondenS').querySelector('[value="3"]').textContent = yapiAd(3, 0); $('temaBtn').setAttribute('aria-label', `Tema: ${R.ad}`); $('modBtn').setAttribute('aria-label', acik ? 'Koyu görünüme geç' : 'Açık görünüme geç'); $('acikM').checked = acik; document.querySelectorAll('[data-tema]').forEach(b => b.setAttribute('aria-checked', b.dataset.tema === k));
}
// Yeni renkler dokunulan yerden daire olarak yayılır; tarayıcı desteklemiyorsa bir anda değişir
function temaDegis(k, acik, yer) {
  const yap = () => { tema(k, acik); sakla(); hatirla(); ekran(); }; if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return yap();
  const q = yer.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, g = document.startViewTransition(() => { yap(); const h = document.documentElement.style; h.setProperty('--gx', x + 'px'); h.setProperty('--gy', y + 'px'); h.setProperty('--gr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px'); }); g.ready.catch(() => {}); g.finished.catch(() => {});
}
$('modBtn').onclick = e => temaDegis(D.tema, !D.acik, e.currentTarget); $('acikM').onchange = e => temaDegis(D.tema, e.target.checked, e.target);
// Üstteki düğme ile Ayarlar'daki anahtar aynı ayarı değiştirir
const sesCiz = () => { sesAcik(D.ses); $('sesM').checked = D.ses; $('vsesS').value = D.vses; $('vsesSat').hidden = !D.ses; $('sesBtn').classList.toggle('kapali', !D.ses); $('sesBtn').setAttribute('aria-label', D.ses ? 'Sesleri kapat' : 'Sesleri aç'); };
const sesDegis = a => { D.ses = a; sakla(); sesCiz(); if (a) ses('acik', { dokunus: true }); }; $('sesM').onchange = e => sesDegis(e.target.checked); $('sesBtn').onclick = () => { sesDegis(!D.ses); bildir(D.ses ? 'Sesler açık' : 'Sesler kapalı'); };
$('vsesS').innerHTML = Object.entries(VAKIT_SESI).map(([k, a]) => `<option value="${k}">${a}</option>`).join(''); $('vsesS').onchange = e => { D.vses = e.target.value; sakla(); if (D.vses !== 'yok') ses(D.vses, { dokunus: true }); };
$('nitM').onchange = e => { D.nitelik = e.target.checked; sakla(); }; $('yilS').onchange = e => { const y = yilOku(e.target); if (y === null) return void (e.target.value = D.ilkYil ? +bugun().slice(0, 4) - D.ilkYil : ''); D.ilkYil = y; sakla(); bildir(y ? 'İlk tepenin kitabesine yazıldı' : 'Kitabeden kaldırıldı'); }; $('ondenS').onchange = e => { D.onden = +e.target.value; D.kitabe = []; sakla(); hatirla(); bildir(`İnşaat ${yapiAd(insaat().i)} aşamasında`); }; $('ramM').onchange = e => { D.ramazan = e.target.checked; sakla(); hatirla(); }; $('gokM').onchange = e => { D.gok = e.target.checked; sakla(); }; $('karS').onchange = e => { D.kar = e.target.value; sakla(); karKur(); bildir({ kis: 'Kar aralık, ocak ve şubatta yağar', hep: 'Kar her mevsim yağar', yok: 'Kar kapalı' }[D.kar]); }; $('tesM').onchange = e => { D.tesbih = e.target.checked; sakla(); };
/* Kartların resmi hazırdır (tanitim/temalar.cjs): sekiz yapıyı menü açılırken kurmak telefonu dondururdu */
const temaResim = () => { for (const b of $('temalar').children) b.firstChild.src = `simge/tema/${b.dataset.tema}${D.acik ? '-a' : ''}.avif`; };
const menu = a => { $('temalar').hidden = !a; if (a) temaResim(); $('temaBtn').setAttribute('aria-expanded', a); };
$('temaBtn').onclick = e => { e.stopPropagation(); menu($('temalar').hidden); }; $('temalar').onclick = e => { const b = e.target.closest('button'); if (b) { menu(false); temaDegis(b.dataset.tema, D.acik, $('temaBtn')); } }; const menuler = () => { menu(false); ttMenu(false); }; document.addEventListener('click', menuler); document.addEventListener('keydown', e => e.key === 'Escape' && menuler());

/* ---------- dokunma sesleri: her düğme tek yerden ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest?.('button,input[type=checkbox],label.duz,summary'); if (!b || b.disabled || b.id === 'sesM' || b.id === 'sesBtn' || b.closest('#s-tesbih')) return; const c = (ad, o) => ses(ad, { dokunus: true, ...o });
  if (b.type === 'checkbox') return c(b.checked ? 'acik' : 'kapali'); if (b.id === 'modBtn') return c(D.acik ? 'kapali' : 'acik'); if (b.closest('nav,#ttBtn')) return c('sekme'); if (b.closest('#ttMenu')) return c('tas');
  if (b.dataset.h) return c('tok', { h: b.dataset.d > 0 ? 1.14 : .9 }); if (b.getAttribute('aria-pressed') === 'true' && b.closest('.sec,.vsec')) return c('geri'); if (b.closest('#takvim,#yapilar,.ok,#muhur2')) return c('sekme', { g: .8 }); c('tok');
}, true);
addEventListener('change', e => { if (e.target.tagName === 'SELECT' && e.target.id !== 'vsesS') ses('sekme', { dokunus: true }); });

/* ---------- gezinme ---------- */
function ekran() { if (!D.sehir) return; document.querySelector('main').classList.toggle('uzun', seri().n > 999); document.querySelectorAll('main>section').forEach(s => s.hidden = s.id !== 's-' + sekme); isaretle(nav.querySelector(`[data-s=${sekme}]`)); ({ bugun: bugunCiz, seri: seriCiz, hedef: hedefCiz, ayar: ayarCiz, tesbih: () => tes.ciz(R) })[sekme](); }
function git(s, geri) { if (GERI && !geri && s !== sekme) { if (sekme === 'bugun') history.pushState({ s }, ''); else if (s === 'bugun') return history.back(); else history.replaceState({ s }, ''); } const a = SEK.indexOf(sekme), b = SEK.indexOf(s); if (a === b) return scrollTo({ top: 0, behavior: 'smooth' }); document.documentElement.style.setProperty('--yonu', (b > a ? 14 : -14) + 'px'); kurDur(); sayiyor = 0; sekme = s; if (s !== 'bugun') onizle = null; seriBas = true; silSor = false; secili = null; ay = ''; ttMenu(false); if (s === 'tesbih') tes.gir(); ekran(); scrollTo(0, 0); }
const GERI = /android/i.test(navigator.userAgent) && !cerceve; addEventListener('popstate', e => { if (GERI && D.sehir) git(e.state?.s || 'bugun', true); }); // Android'in geri tuşu önce Bugün'e döner
const SEK = ['bugun', 'seri', 'hedef', 'tesbih', 'ayar'], nav = document.querySelector('nav div');
const isaretle = b => { nav.querySelectorAll('button').forEach(x => x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); camYer?.(); };
/* Ana ekran uygulamasında iOS svh'yi durum çubuğu kadar kısa verir, altta boşluk kalırdı; gerçek boy sabit bir öğeden ölçülür */
if (yalin) { const o = document.createElement('div'); o.style.cssText = 'position:fixed;top:0;bottom:0;left:0;width:0;visibility:hidden;pointer-events:none'; o.setAttribute('aria-hidden', 'true'); document.body.append(o); const olc = () => { if (o.offsetHeight) document.body.style.setProperty('--boy', o.offsetHeight + 'px'); }; new ResizeObserver(olc).observe(o); olc(); }
let camYer = null; nav.onclick = e => { const x = e.target.closest('button'); if (x) git(x.dataset.s); };
let sonKil = -1e9; const cift = e => { const k = e.timeStamp - sonKil < 500; sonKil = k ? sonKil : e.timeStamp; return k; }; // hızlı ikinci dokunuş gün penceresini açmasın; dokunuş anı ölçülür, yavaş çizim araya girse de
$('koc').onclick = e => { if (cift(e)) return; if (e.target.closest('#ogle')) return kildim(bugun(), 'o', 'v'); if (e.target.closest('#cemaat') && taze) { const { k, v } = taze; isle(k, v, 'c'); return bildir('Cemaatle kılındı'); } if (!e.target.closest('#kildim')) return; const { b, v } = simdiki(); if (!v) return; if (D.kayit[b]?.[v[0]]) gunAc(b); else kildim(b, v[0]); };
$('bes').onclick = e => { const x = e.target.closest('button'); if (!x || cift(e)) return; const { b, v } = simdiki(), q = x.dataset.v; if (!D.kayit[b]?.[q] && v?.[0] === q && !cumaMi(b, q)) kildim(b, q); else gunAc(b); };
$('uyariBtn').onclick = () => gunAc(kaydir(bugun(), -1)); $('ipucuKapat').onclick = () => { if (ekle) return kurdur(); D.ipucu = 1; sakla(); bugunCiz(); };
for (const id of ['sahne', 'sahneS', 'sahne2']) { const c = $(id); let x = null, ist = 0; c.onpointerdown = e => { if (R.duz) return; x = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (x === null) return; if (cekiliyor()) { x = e.clientX; return; } yon -= (e.clientX - x) * .009; x = e.clientX; ist ||= requestAnimationFrame(() => { ist = 0; if (id === 'sahne2') { if (secKur === null) sahne2Ciz(); } else if (kur === null) sahneCiz(); }); }; c.onpointerup = c.onpointercancel = () => x = null; }
let sonG = '', sonS = ''; const nabiz = () => { if (!D.sehir || document.hidden) return; gecBak(); const { b, v } = simdiki(), s = v?.[0] || ''; if (sekme === 'bugun' && !dus) bugunCiz(b !== sonG || s !== sonS); sonG = b; sonS = s; };
/* Vakit girdiği anda uygulama açıksa seçilen ses çalar. Aynı anda gelen bildirim, ses çalıyorsa kendi sesini çıkarmaz: sw.js sorar, burası yanıtlar */
let vakitZ = 0; const vakitVar = (k, v) => !D.muaf[k] && !D.kayit[k]?.[v];
function vakitGirdi(k, v, w) { if (document.hidden || Math.abs(Date.now() - w) > 5000 || !vakitVar(k, v)) return; if (D.vses !== 'yok') ses(D.vses); bildir(`${cumaMi(k, v) ? 'Cuma' : V.find(x => x[0] === v)[1]} vakti girdi`); nabiz(); }
const vakitBak = () => { if (!D.sehir || document.hidden) return; const t = Date.now(), b = bugun(); for (const k of [b, kaydir(b, 1)]) for (const [v] of V) { const w = vakit(k)[v]; if (w > t && w - t < 16e3 && w !== vakitZ) { vakitZ = w; setTimeout(vakitGirdi, w - t + 50, k, v, w); } } };
navigator.serviceWorker?.addEventListener('message', e => { if (e.data !== 'vakit-sesi') return; const t = Date.now(), b = bugun(); e.ports[0]?.postMessage(D.vses !== 'yok' && sesHazir() && [b, kaydir(b, 1)].some(k => V.some(([v]) => vakitVar(k, v) && Math.abs(vakit(k)[v] - t) < 3e4))); });
YB.esitle(yedekVeri, yedekCiz); addEventListener('online', () => YB.esitle(yedekVeri, yedekCiz));
let gizli = 0; setInterval(() => { nabiz(); vakitBak(); }, 15000); vakitBak(); document.addEventListener('visibilitychange', () => { if (document.hidden) { gizli = Date.now(); HB.simdi(); YB.simdi(); WB.simdi(); return; } sonG = ''; nabiz(); if (D.sehir && sekme === 'bugun' && gizli && Date.now() - gizli > 2e4) acilis(); tazeleVakit(); hatirla(); });
let en = innerWidth; addEventListener('resize', () => { if (innerWidth !== en) { en = innerWidth; ekran(); } });
sesCiz(); tema(D.tema); camYer = cam(nav, b => { isaretle(b); ses('tik', { g: 1.4 }); }, b => git(b.dataset.s)); if (D.sehir) { gecBak(); ekran(); acilis(); tazeleVakit(); hatirla(); if (yalin) navigator.storage?.persisted?.().then(v => v || navigator.storage.persist()).catch(() => {}); } else karsila(); // yedekten dönenler ve eski kurulumlar da kalıcı saklama ister
if ('serviceWorker' in navigator && !cerceve) { let eski = !!navigator.serviceWorker.controller; let kay = null, bak = Date.now(); const kaydol = () => { kay ||= navigator.serviceWorker.register('sw.js').then(r => kay = r, () => {}); }; if (D.sehir) kaydol(); else { $('girisAc').addEventListener('click', kaydol, { once: true }); setTimeout(kaydol, 12000); } // ilk açılışta dosyaların inmesi açılış animasyonunu bölmesin
  let yeni = false, dokundu = false; const yenile = () => { if (yeni && !document.querySelector('dialog[open]')) location.reload(); }; // Yeni sürüm kimsenin elindeki işi bölmez: henüz dokunulmadıysa hemen, yoksa uygulamaya bir sonraki dönüşte açılır
  addEventListener('pointerdown', () => { dokundu = true; }, { once: true, capture: true }); navigator.serviceWorker.addEventListener('controllerchange', () => { if (!eski) return void (eski = true); yeni = true; if (!dokundu) yenile(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) return; yenile(); if (kay?.update && Date.now() - bak > 6e5) { bak = Date.now(); kay.update().catch(() => {}); } }); } // tam kapatılmayan uygulama da dönüşte yeni sürüme bakar, en çok on dakikada bir
