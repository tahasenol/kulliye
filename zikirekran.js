// Tesbihat ekranında Zikirmatik: üç model, sayım, basma, çekme ve düşürme. İp ile Halka tesbihat.js'tedir; ekranın tamamı buradan açılır. Çizim (zikirmatik.js) ilk seçilişte yüklenir.
import { tesbihat } from './tesbihat.js';
import { renkler } from './veri.js';
import { ses } from './ses.js';
import { soz } from './sayac.js';
/* Modellerin adı ve üçer yüzü; ustada tespih malzemesi, ötekilerde plastiğin rengi */
export const ZIK = {
  usta: { ad: 'Usta işi', tema: { tas: ['Taş', '#dcc496'], oltu: ['Oltu', '#17171a'], kehribar: ['Kehribar', '#d9820f'] } },
  carsi: { ad: 'Çarşı işi', tema: { cini: ['Çini', '#0fb3aa'], nar: ['Nar', '#b3121c'], lacivert: ['Lacivert', '#1234a8'] } },
  gece: { ad: 'Gece', tema: { lacivert: ['Lacivert', '#1234a8'], cini: ['Çini', '#0fb3aa'], turuncu: ['Turuncu', '#f07c08'] } },
};
/* Kayıttaki zikirmatik ayarı: ac seçili mi, tip, renk her modelin yüzü, mod sayım; dagit, dusur: [kaç kere, sonuncusu] */
export function zikTemiz(q) { const c = x => Array.isArray(x) && x[0] > 0 && Number.isFinite(x[0]) ? [Math.floor(x[0]), Number.isFinite(x[1]) ? x[1] : 0] : [0, 0]; return { ac: q?.ac === true, tip: Object.hasOwn(ZIK, q?.tip) ? q.tip : 'usta', renk: Object.fromEntries(Object.entries(ZIK).map(([k, m]) => [k, Object.hasOwn(m.tema, q?.renk?.[k]) ? q.renk[k] : Object.keys(m.tema)[0]])), mod: q?.mod === 'serbest' ? 'serbest' : 'tesbihat', dagit: c(q?.dagit), dusur: c(q?.dusur) }; }
const $ = i => document.getElementById(i), ZIKIR = ['Sübhanallah', 'Elhamdülillah', 'Allahu ekber'], SAAT = 36e5, YER = 'kulliye-zikir';
export function tesbihEkrani({ ayar, sakla, bitti, genel }) {
const azH = matchMedia('(prefers-reduced-motion:reduce)'), D = () => ayar().zik, acik = () => D().ac && !$('s-tesbih').hidden, titret = q => navigator.vibrate?.(q), cal = (ad, o) => { if (!ayar().sessiz) ses(ad, o); };
const tes = tesbihat({ ayar, sakla, bitti, genel, dagildi() { artir('dagit'); } });
/* n: tesbihatta sayılan (0-99), ser: serbest sayım, z: son basış. Namaz kayıtlarından ayrı durur */
let n = 0, ser = 0, z = 0; try { const o = JSON.parse(localStorage.getItem(YER)), t = (x, m) => Number.isFinite(x) && x > 0 ? Math.min(m, Math.floor(x)) : 0; n = t(o?.n, 99); ser = t(o?.ser, 99999); z = t(o?.z, 9e15); } catch {}
const yazS = () => { z = Date.now(); try { localStorage.setItem(YER, JSON.stringify({ n, ser, z })); } catch {} };
let Z = null, R = null, iste = null, iz = [], ist = 0, sonA = 0, yip = 0, gic = 0, adT = 0, kes = 3, ort = 16, vurA = 0; const P = new Map();

/* ---------- sayaç bildirimi: yalnız dağılınca ya da düşünce çıkar, altı saniye sonra çekilir ---------- */
let sakaT = 0; const sakaKapat = () => { clearTimeout(sakaT); $('saka').classList.remove('ac'); };
const artir = t => { const [k, z] = D()[t], e = $('saka'), s = soz(t, k + 1, z ? Math.floor((Date.now() - z) / 864e5) : 0); D()[t] = [k + 1, Date.now()]; sakla(); e.firstChild.textContent = s[0]; e.lastChild.textContent = s[1]; e.classList.add('ac'); clearTimeout(sakaT); sakaT = setTimeout(sakaKapat, 6000); };

/* ---------- sayım ---------- */
const blok = () => n ? Math.min(2, Math.floor((n - 1) / 33)) : 0, tamam = () => D().mod === 'tesbihat' && n >= 99;
function yaz(bekle) {
  const s = D().mod === 'serbest', b = blok(), k = n - b * 33, dol = s ? (ser % 33 || (ser ? 33 : 0)) : k; Z?.goster(s ? ser : k, s ? 0 : Math.floor(n / 33)); Z?.noktalar(dol); $('zikSayi').textContent = s ? ser : k; clearTimeout(adT);
  const ad = () => { const a = s ? 'Serbest sayım' : tamam() ? 'Tesbihat tamam' : ZIKIR[Math.min(2, Math.floor(n / 33))]; if ($('zikAd').textContent !== a) $('zikAd').textContent = a; $('zikAlt').textContent = s ? 'Sınır yok, sen durunca durur' : tamam() ? 'Yeniden başlamak için bas' : `${Math.floor(n / 33) + 1}. otuz üç`; }; if (bekle) adT = setTimeout(ad, 1100); else ad();
  $('zikGeri').disabled = !iz.length; $('zikAlan').setAttribute('aria-label', Z?.H.hal ? 'Zikirmatik düştü, takmak için dokun' : `Zikirmatiğe bas, ${$('zikAd').textContent} ${s ? ser : k}`);
}
function yanSon() { for (const [i, t] of [[0, 90], [1, 200], [0, 290], [1, 400]]) setTimeout(() => { if (!Z || !acik()) return; if (i) yaz(true); else Z.goster(0, 0, true); kare(); }, t); if (D().tip === 'gece' && Z && !Z.H.isikH) { Z.H.isikH = 1; setTimeout(() => { Z.H.isikH = isikAc; kare(); }, 700); } }
let isikAc = 0;
function say() {
  iz.push([D().mod, n, ser]); if (iz.length > 200) iz.shift(); if (D().mod === 'serbest') ser = Math.min(99999, ser + 1); else n = n >= 99 ? 1 : n + 1; yazS(); const q = D().mod === 'serbest' ? ser : n, tur = q % 33 === 0;
  cal('bas', { dokunus: true, g: .85 + Math.random() * .2 }); titret(tur ? [35, 45, 35] : 9); yaz(tur); if (tur) { cal(n === 99 && D().mod === 'tesbihat' ? 'tamam' : 'muhur', { g: .7 }); if (!azH.matches) Z.H.wz += 1.3; yanSon(); if (n === 99 && D().mod === 'tesbihat') bitti?.(); } kare();
}
const sifirla = () => { iz.push([D().mod, n, ser]); if (D().mod === 'serbest') ser = 0; else n = 0; yazS(); cal('bas', { dokunus: true, g: .7, h: 1.25 }); titret(14); yaz(); kare(); };
$('zikGeri').onclick = () => { const q = iz.pop(); if (!q) return; const m = D().mod; [D().mod, n, ser] = q; if (m !== q[0]) sakla(); yazS(); modYaz(); cal('geri', { dokunus: true, g: .8 }); yaz(); kare(); };
const modYaz = () => { for (const b of $('zikMod').children) b.setAttribute('aria-pressed', b.dataset.k === D().mod); };
$('zikMod').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; D().mod = k; sakla(); cal('sekme', { dokunus: true }); modYaz(); yaz(); kare(); };

/* ---------- parmak ---------- */
const A = $('zikAlan'), kare = () => { if (Z && acik()) ist ||= requestAnimationFrame(adim); };
A.onpointerdown = e => {
  if (e.button || !Z) return; const r = A.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = { x, y, uz: 0, y0: Z.yerinde(x, y, r.width, r.height), o: Z.olcek(r.width, r.height), r }; P.set(e.pointerId, p); try { A.setPointerCapture(e.pointerId); } catch {}
  if (Z.H.hal) return; p.ad = p.y0.ad; if (!p.ad) return; Z.bas(p.ad); if (p.ad === 'say') say(); else if (p.ad === 'sifir') sifirla(); else { isikAc = isikAc ? 0 : 1; Z.H.isikH = isikAc; cal('bas', { dokunus: true, g: .7, h: 1.2 }); titret(8); } kare();
};
A.onpointermove = e => {
  const p = P.get(e.pointerId); if (!p) return; const x = e.clientX - p.r.left, y = e.clientY - p.r.top; p.uz = Math.max(p.uz, Math.hypot(x - p.x, y - p.y));
  if (Z.H.hal === 'dus') { if (p.uz > 9) Z.parmak({ x: (x - p.r.width / 2) * p.o, y: (p.r.height / 2 - y) * p.o }); return kare(); }
  if (Z.H.hal || p.uz < 12 || azH.matches || p.bitti) return; if (!p.cek) { p.cek = true; p.x = x; p.y = y; if (p.ad) { Z.birak(); cal('kalk', { g: .6 }); p.ad = null; p.sayildi = true; } } p.dx = (x - p.x) * p.o; p.dy = (p.y - y) * p.o; Z.tut({ x: p.y0.x, y: p.y0.y, dx: p.dx, dy: p.dy }); kare();
};
A.onpointerup = A.onpointercancel = e => {
  const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); const kisa = e.type === 'pointerup' && p.uz < 12; if (Z.H.hal) { Z.parmak(null); if (kisa && !p.bitti && Z.kaldir()) { cal('acik', { dokunus: true, g: .7 }); yaz(); } return kare(); }
  if (p.ad) { Z.birak(); cal('kalk', { g: .8 }); } else if (kisa && !p.sayildi) { Z.bas('say'); say(); Z.birak(); setTimeout(() => cal('kalk', { g: .7 }), 70); } if (p.cek) { if (Z.H.ger > .35) cal('lif', { g: .7, h: .6 }); Z.tut(null); yip = 0; } kare();
};
const tusla = () => { if (!Z) return; if (Z.H.hal) { if (Z.kaldir()) cal('acik', { g: .7 }); return kare(); } Z.bas('say'); say(); Z.birak(); }; A.onkeydown = e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) tusla(); } }; A.onclick = e => { if (e.detail === 0) tusla(); };
function adim(t) {
  ist = 0; if (!acik() || !go) return; const ara = t - sonA, sn = Math.min(.05, ara / 1000 || .016); sonA = t; if (ara < 200) { ort += (ara - ort) * .1; if (ort > 23) kes = 2; } const H = Z.H;
  /* kayış gerilir, gıcırdar; sonuna kadar çekilip tutulunca delikten kurtulur */
  if (H.tut && H.ger > .35 && t > gic) { gic = t + 300 - 180 * Math.min(1, H.ger) + Math.random() * 60; cal('gicir', { g: .15 + .4 * H.ger, h: .55 + .4 * H.ger }); titret(4); }
  if (H.tut && H.ger > .85) { yip += sn; H.wz += (Math.random() - .5) * 1.6; if (yip > .42) { yip = 0; for (const p of P.values()) p.bitti = true; Z.dusur(Math.sign(H.tut.dx)); cal('cit', { g: 1.1 }); titret([20, 20, 45]); artir('dusur'); yaz(); } } else yip = Math.max(0, yip - sn);
  const sur = Z.ilerle(sn, { vur(h) { if (t - vurA < 45) return; vurA = t; cal('plas', { g: Math.min(1, .12 + h / 6), h: .85 + Math.random() * .3 }); titret(Math.min(20, 3 + h * 3)); if (h > 2.6) { Z.goster(Math.floor(Math.random() * 99999), 3); setTimeout(() => { yaz(); kare(); }, 90); } }, oturdu() { cal('cit', { g: .8, h: 1.15 }); titret(18); yaz(); } });
  if (azH.matches && !H.hal) Object.assign(H, { x: 0, y: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, az: 0, wx: 0, wy: 0, wz: 0 });
  $('zikKop').hidden = H.hal !== 'dus'; $('s-tesbih').classList.toggle('dustu', H.hal === 'dus'); Z.ciz($('zikTuval'), ...go, sur ? kes : 3); if (sur) kare();
}

/* ---------- ekran ve seçimler ---------- */
$('tesTur').insertAdjacentHTML('beforeend', '<button data-k="zik">Zikirmatik</button>'); const tesTur = $('tesTur').onclick, don = () => { if (Z && !azH.matches) { Z.H.wy += 6; Z.H.wx -= 1.5; } };
$('zikModel').innerHTML = Object.entries(ZIK).map(([k, t]) => `<button role="radio" data-k="${k}"><canvas></canvas>${t.ad}</button>`).join('');
$('tesTur').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || k === 'zik' && D().ac) return; sakaKapat(); D().ac = k === 'zik'; if (D().ac) { sakla(); cal('sekme', { dokunus: true }); } else { yer(); tesTur(e); } kur(); };
const yer = () => { const q = D().ac; for (const i of ['zikAlan', 'zikAltT', 'zikModel', 'zikTema']) $(i).hidden = !q; for (const i of ['tesAlan', 'tesAltT', 'tesModel']) $(i).hidden = q; };
/* İp ve Halka'da altı tespih, Zikirmatik'te üç model; modelin üç yüzü alanın sağ üstünde */
function kur() {
  const q = D().ac, s = $('s-tesbih').classList; yer(); (q ? $('zikAltT') : $('tesAltT')).prepend($('tesSes')); if (!q) { s.remove('dustu'); if (Z) Z.H.hal = Z.H.D = null; } tes.ciz(R, !q); s.toggle('halkaE', !q && ayar().tur === 'halka');
  if (q) { for (const b of $('tesTur').children) b.setAttribute('aria-pressed', b.dataset.k === 'zik'); $('zikAlan').style.setProperty('--tgok', $('tesAlan').style.getPropertyValue('--tgok')); secim(); modYaz(); yaz(); yukle().then(() => { if (!acik()) return; Z.zemin(R.acik); return goster(); }).catch(() => {}); }
  else { clearTimeout(onT); onT = setTimeout(() => { if (!$('s-tesbih').hidden && !document.hidden) onden(); }, 2500); }
}
/* Seçilen model hazır olunca sahneye çıkar; o ana kadar eskisi durur. go: sahnedeki [model, yüz] */
let go = null, gosNo = 0, onT = 0; const onden = () => yukle().then(() => Z.isit(D().tip, D().renk[D().tip])).catch(() => {});
function goster(dondur) {
  const t = D().tip, r = D().renk[t], s = ++gosNo; return Z.isit(t, r).then(() => {
    if (s !== gosNo || !acik()) return; if (go && go[0] !== t) { Z.H.hal = Z.H.D = null; Z.H.isikH = isikAc = t === 'gece' ? 1 : 0; } go = [t, r]; if (dondur) don(); yaz(); kare(); A.classList.add('hazir'); ornekler();
  });
}
function secim() {
  for (const b of $('zikModel').children) b.setAttribute('aria-checked', b.dataset.k === D().tip);
  $('zikTema').innerHTML = Object.entries(ZIK[D().tip].tema).map(([k, [ad, r]]) => `<button role="radio" data-k="${k}" aria-label="${ad}" aria-checked="${k === D().renk[D().tip]}"><i style="background-color:${r}"></i></button>`).join('');
}
/* Küçük örnekler ana çizimden sonra, parmak durmuşken, birer birer; yalnız değişen yeniden çizilir */
let ornT = 0; function ornekler() {
  clearTimeout(ornT); if (!Z) return; const b = [...$('zikModel').children].find(b => b.firstChild.dataset.t !== D().renk[b.dataset.k]); if (!b) return; const k = b.dataset.k, r = D().renk[k];
  ornT = setTimeout(async () => { if (!acik()) return; await Z.isit(k, r); if (!acik()) return; if (!P.size && !ist && D().renk[k] === r) { Z.ornek(b.firstChild, k, r); b.firstChild.dataset.t = r; kare(); } ornekler(); }, 160);
}
$('zikModel').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || k === D().tip) return; D().tip = k; sakla(); cal('sekme', { dokunus: true }); secim(); if (Z) goster(true); };
$('zikTema').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; D().renk[D().tip] = k; sakla(); cal('sekme', { dokunus: true }); secim(); if (Z) goster(true); };
const yukle = () => iste ??= Promise.all([import('./zikirmatik.js'), import('./tesbih.js'), document.fonts.load('700 40px "Inter Tight"', 'KÜLLİYEŞ').catch(() => {})]).then(([m, t]) => {
  Z = m; Z.H.isikH = isikAc = D().tip === 'gece' ? 1 : 0; if (!t.ren) { $('zikYok').hidden = $('zikSayi').hidden = false; return; } // üç boyut yoksa sayı yazıyla görünür, sayaç çalışır
  t.ren.domElement.addEventListener('webglcontextrestored', () => { for (const b of $('zikModel').children) delete b.firstChild.dataset.t; kare(); ornekler(); }); new ResizeObserver(kare).observe(A);
}).catch(e => { iste = null; throw e; });
/* Biten tesbihat on dakika, yarım kalan üç saat sonra baştan başlar; serbest sayım kişi sıfırlayana kadar durur */
const tazele = () => { const g = Date.now() - z; if (n && (g > 3 * SAAT || n >= 99 && g > SAAT / 6)) { iz = []; n = 0; yazS(); } };
document.addEventListener('visibilitychange', () => { sonA = 0; if (document.hidden) { P.clear(); if (Z) { Z.birak(); Z.tut(null); } } else if (acik()) { tazele(); yaz(); kare(); } });
return {
  bastan() { tes.bastan(); iz = []; n = 0; yazS(); if (D().ac && D().mod !== 'tesbihat') { D().mod = 'tesbihat'; sakla(); } },
  gir() { tes.gir(); tazele(); sakaKapat(); }, isit: r => D().ac ? onden() : tes.isit(r),
  ciz(r) { R = r; kur(); },
};
}
