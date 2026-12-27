// Öneri sayfası: gerçek Tesbihat ekranı (tesbihat.js, değişmeden) ve yanında zikirmatik.
import { tesbihat } from './tesbihat.js';
import { gorunum, renkler } from './veri.js';
import { ses, sesAcik } from './ses.js';
import { oku, artir, soz } from './sayac.js';
const $ = i => document.getElementById(i), azH = matchMedia('(prefers-reduced-motion:reduce)'), R = gorunum('halic', false), ZIKIR = ['Sübhanallah', 'Elhamdülillah', 'Allahu ekber'];
for (const [a, b] of Object.entries(renkler(R))) $('tel').style.setProperty(a, b);
const D = { tip: 'usta', ekran: 'zik', mod: 'tesbihat', renk: { usta: 'tas', carsi: 'cini', gece: 'lacivert' }, tes: { tur: 'ip', model: 'tas', sessiz: false } }, titret = q => navigator.vibrate?.(q), cal = (ad, o) => { if (!D.tes.sessiz) ses(ad, o); };
const tes = tesbihat({ ayar: () => D.tes, sakla() {}, bitti() {}, genel: a => { if (a) sesAcik(true); return true; } });
let Z = null, n = 12, ser = 146, iz = [], ist = 0, sonA = 0, yip = 0, gic = 0, adT = 0, yan = 0, kes = 3, ort = 16, vurA = 0; const P = new Map();

/* ---------- sayaç satırı ---------- */
let onizle = null;
function satir(yeni) { const t = D.ekran === 'zik' ? 'dusur' : 'dagit', s = onizle ? soz(t, ...onizle) : oku(t), e = $('saka'); e.hidden = !s; if (s) { e.innerHTML = '<b></b><span></span>'; e.firstChild.textContent = s[0]; e.lastChild.textContent = s[1]; } if (yeni && s && !azH.matches) e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }
new MutationObserver(() => { const k = $('tesAlan').classList.contains('kopuk'); if (k && !yan) { artir('dagit'); onizle = null; satir(true); } yan = k; }).observe($('tesAlan'), { attributes: true, attributeFilter: ['class'] });

/* ---------- sayım ---------- */
const blok = () => n ? Math.min(2, Math.floor((n - 1) / 33)) : 0, tamam = () => D.mod === 'tesbihat' && n >= 99;
function yaz(bekle) {
  const s = D.mod === 'serbest', b = blok(), k = n - b * 33, dol = s ? (ser % 33 || (ser ? 33 : 0)) : k; Z?.goster(s ? ser : k, s ? 0 : Math.floor(n / 33)); Z?.noktalar(dol); clearTimeout(adT);
  const ad = () => { $('zikAd').textContent = s ? 'Serbest sayım' : tamam() ? 'Tesbihat tamam' : ZIKIR[Math.min(2, Math.floor(n / 33))]; $('zikAlt').textContent = s ? 'Sınır yok, sen durunca durur' : tamam() ? 'Yeniden başlamak için bas' : `${Math.floor(n / 33) + 1}. otuz üç`; }; if (bekle) adT = setTimeout(ad, 1100); else ad();
  $('zikGeri').disabled = !iz.length; $('zikAlan').setAttribute('aria-label', Z?.H.hal ? 'Zikirmatik düştü, takmak için dokun' : `Zikirmatiğe bas, ${$('zikAd').textContent} ${s ? ser : k}`);
}
function yanSon() { for (const [i, t] of [[0, 90], [1, 200], [0, 290], [1, 400]]) setTimeout(() => { if (!Z || D.ekran !== 'zik') return; if (i) yaz(true); else Z.goster(0, 0, true); kare(); }, t); if (D.tip === 'gece' && !Z.H.isikH) { Z.H.isikH = 1; setTimeout(() => { Z.H.isikH = isikAc; kare(); }, 700); } }
let isikAc = 0;
function say() {
  iz.push([D.mod, n, ser]); if (iz.length > 200) iz.shift(); if (D.mod === 'serbest') ser = Math.min(99999, ser + 1); else n = n >= 99 ? 1 : n + 1; const q = D.mod === 'serbest' ? ser : n, tur = q % 33 === 0;
  cal('bas', { dokunus: true, g: .85 + Math.random() * .2 }); titret(tur ? [35, 45, 35] : 9); yaz(tur); if (tur) { cal(n === 99 && D.mod === 'tesbihat' ? 'tamam' : 'muhur', { g: .7 }); if (!azH.matches) Z.H.wz += 1.3; yanSon(); } kare();
}
const sifirla = () => { iz.push([D.mod, n, ser]); if (D.mod === 'serbest') ser = 0; else n = 0; cal('bas', { dokunus: true, g: .7, h: 1.25 }); titret(14); yaz(); kare(); };
$('zikGeri').onclick = () => { const q = iz.pop(); if (!q) return; [D.mod, n, ser] = q; modYaz(); cal('geri', { dokunus: true, g: .8 }); yaz(); kare(); };
const modYaz = () => { for (const b of $('zikMod').children) b.setAttribute('aria-pressed', b.dataset.k === D.mod); };
$('zikMod').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; D.mod = k; cal('sekme', { dokunus: true }); modYaz(); yaz(); kare(); };

/* ---------- parmak ---------- */
const A = $('zikAlan'), kare = () => { if (Z && D.ekran === 'zik') ist ||= requestAnimationFrame(adim); };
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
  ist = 0; if (D.ekran !== 'zik') return; const ara = t - sonA, sn = Math.min(.05, ara / 1000 || .016); sonA = t; if (ara < 200) { ort += (ara - ort) * .1; if (ort > 23) kes = 2; } const H = Z.H;
  /* kayış gerilir, gıcırdar; sonuna kadar çekilip tutulunca delikten kurtulur */
  if (H.tut && H.ger > .35 && t > gic) { gic = t + 300 - 180 * Math.min(1, H.ger) + Math.random() * 60; cal('gicir', { g: .15 + .4 * H.ger, h: .55 + .4 * H.ger }); titret(4); }
  if (H.tut && H.ger > .85) { yip += sn; H.wz += (Math.random() - .5) * 1.6; if (yip > .42) { yip = 0; for (const p of P.values()) p.bitti = true; Z.dusur(Math.sign(H.tut.dx)); cal('cit', { g: 1.1 }); titret([20, 20, 45]); artir('dusur'); onizle = null; satir(true); yaz(); } } else yip = Math.max(0, yip - sn);
  const sur = Z.ilerle(sn, { vur(h) { if (t - vurA < 45) return; vurA = t; cal('plas', { g: Math.min(1, .12 + h / 6), h: .85 + Math.random() * .3 }); titret(Math.min(20, 3 + h * 3)); if (h > 2.6) { Z.goster(Math.floor(Math.random() * 99999), 3); setTimeout(() => { yaz(); kare(); }, 90); } }, oturdu() { cal('cit', { g: .8, h: 1.15 }); titret(18); yaz(); } });
  $('zikKop').hidden = H.hal !== 'dus'; $('tel').classList.toggle('dustu', H.hal === 'dus'); Z.ciz($('zikTuval'), D.tip, D.renk[D.tip], sur ? kes : 3); if (sur) kare();
}

/* ---------- ekran ve seçimler ---------- */
$('tesTur').insertAdjacentHTML('beforeend', '<button data-k="zik">Zikirmatik</button>'); const tesTur = $('tesTur').onclick, don = () => { if (Z && !azH.matches) { Z.H.wy += 6; Z.H.wx -= 1.5; } };
$('tesTur').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; onizle = null; if (k === 'zik') { D.ekran = 'zik'; cal('sekme', { dokunus: true }); } else { D.ekran = 'tes'; $('tesAlan').hidden = $('tesAltT').hidden = false; tesTur(e); } kur(); };
/* İp ve Halka'da altı tespih, Zikirmatik'te üç model; modelin üç yüzü alanın sağ üstünde */
function kur() {
  const z = D.ekran === 'zik'; if (!z) $('tel').classList.remove('dustu'); for (const i of ['zikAlan', 'zikAltT', 'zikModel', 'zikTema']) $(i).hidden = !z; for (const i of ['tesAlan', 'tesAltT', 'tesModel']) $(i).hidden = z; (z ? $('zikAltT') : $('tesAltT')).prepend($('tesSes'));
  for (const b of $('tesTur').children) b.setAttribute('aria-pressed', z ? b.dataset.k === 'zik' : b.dataset.k === D.tes.tur); $('tel').classList.toggle('halkaE', !z && D.tes.tur === 'halka');
  if (z && Z) secim(); modYaz(); satir(); yaz(); kare(); if (!z) tes.ciz(R);
}
function secim() {
  if (!$('zikModel').children.length) $('zikModel').innerHTML = Object.entries(Z.TIP).map(([k, t]) => `<button role="radio" data-k="${k}"><canvas></canvas>${t.ad}</button>`).join(''); for (const b of $('zikModel').children) b.setAttribute('aria-checked', b.dataset.k === D.tip);
  $('zikTema').innerHTML = Object.entries(Z.TIP[D.tip].tema).map(([k, [ad, r]]) => `<button role="radio" data-k="${k}" aria-label="${ad}" aria-checked="${k === D.renk[D.tip]}"><i style="background-color:${r}"></i></button>`).join(''); ornekler();
}
/* Küçük örnekler ana çizimden sonra, birer birer; yalnız değişen yeniden çizilir */
let ornT = 0; function ornekler() { clearTimeout(ornT); const b = [...$('zikModel').children].find(b => b.firstChild.dataset.t !== D.renk[b.dataset.k]); if (b) ornT = setTimeout(() => { if (D.ekran !== 'zik') return; if (!P.size) { b.firstChild.dataset.t = D.renk[b.dataset.k]; Z.ornek(b.firstChild, b.dataset.k, D.renk[b.dataset.k]); kare(); } ornekler(); }, 120); }
$('zikModel').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || k === D.tip) return; D.tip = k; onizle = null; cal('sekme', { dokunus: true }); isikAc = k === 'gece' ? 1 : 0; Z.H.hal = Z.H.D = null; Z.H.isikH = isikAc; don(); kur(); };
$('zikTema').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; D.renk[D.tip] = k; cal('sekme', { dokunus: true }); don(); secim(); kare(); };
$('dene').onclick = e => { const b = e.target.closest('button'); if (!b) return; onizle = b.dataset.n.split(',').map(Number); satir(true); if (innerWidth < 900) $('tel').scrollIntoView({ behavior: azH.matches ? 'auto' : 'smooth' }); };
kur();
Promise.all([import('./zikirmatik.js'), document.fonts.load('700 40px "Inter Tight"', 'KÜLLİYEŞ')]).then(([m]) => { if (!window.WebGLRenderingContext) throw 0; Z = m; new ResizeObserver(kare).observe(A); kur(); A.classList.add('hazir'); window.__Z = m; }).catch(e => { console.error(e); $('zikYok').hidden = false; });
document.addEventListener('visibilitychange', () => { sonA = 0; kare(); });
