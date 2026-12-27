// Tesbihat ekranı: tespih parmakla aşağı çekilir, her çekiş bir tane ilerletir. Yana sonuna kadar gerilirse ip kopar, taneler dağılır, dokununca yeniden dizilir. Üç boyutlu çizim (tesbih.js) ekran ilk açılınca yüklenir.
import { ses as calS, taneSesi, taneHazirla } from './ses.js';
import { renkler } from './veri.js';
const $ = i => document.getElementById(i), sin = (x, m) => Math.max(-m, Math.min(m, x)), azH = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const TUR = { ip: 'İp', halka: 'Halka' }, MODEL = { tas: 'Taş', oltu: 'Oltu', kehribar: 'Kehribar', akik: 'Akik', zeytin: 'Zeytin', katalin: 'Katalin' };
const ZIKIR = ['Sübhanallah', 'Elhamdülillah', 'Allahu ekber'], PER = { ip: 104, halka: 74 }, ALISMA = 8, SAAT = 36e5, LIF = [.1, .24, .38, .52, .64, .76, .87, .95]; // PER: bir tane için parmağın ineceği yol; LIF: ip yıprandıkça tek tek kopan lifler
/* ayar(): { tur, model, sessiz } nesnesi; sakla(): ayarı yazar; bitti(): doksan dokuz dolunca; dagildi(): ip kopunca; genel(a): uygulamanın bütün seslerini okur, a true ise açar */
export function tesbihat({ ayar, sakla, bitti, genel, dagildi }) {
  const ses = (ad, o) => { if (!ayar().sessiz) calS(ad, o); };
  /* Sayı namaz kayıtlarından ayrı durur: n sayılan, z son çekiş, c bugüne kadarki çekiş (öneri alışınca kalkar) */
  const S = { n: 0, z: 0, c: 0 }; try { const o = JSON.parse(localStorage.getItem('kulliye-tesbih')); for (const k in S) if (Number.isFinite(o?.[k]) && o[k] > 0) S[k] = Math.floor(o[k]); S.n = Math.min(99, S.n); } catch {}
  const yazS = () => { S.n = n; S.z = Date.now(); try { localStorage.setItem('kulliye-tesbih', JSON.stringify(S)); } catch {} };
  $('tesTur').innerHTML = Object.entries(TUR).map(([k, a]) => `<button data-k="${k}">${a}</button>`).join(''); $('tesModel').innerHTML = Object.entries(MODEL).map(([k, a]) => `<button role="radio" data-m="${k}"><canvas></canvas>${a}</button>`).join('');
  for (const [i, t] of [['tes33', 33], ['tes99', 99]]) $(i).innerHTML = `<svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25"/><circle cx="27" cy="27" r="25" pathLength="1"/></svg><b>${t}</b>`;
  const A = $('tesAlan'), acik = () => !$('s-tesbih').hidden;
  let n = S.n, p = n, hiz = 0, tut = null, ist = 0, sonA = 0, kos = null, dur = 0, sesA = 0, ort = 16, kes = 3, R = null, G = null, iste = null, iz = []; // n sayılan tane, p ekrandaki yer, kos tamamlama koşusu, iz geri alma yolu
  const F = { bx: 0, bv: 0, by: 0, carp: 0, cv: 0, sx: 0, sv: 0, don: 0, dv: 0, ger: 0, gv: 0, yip: 0, ki: null }; // yaylar: ipin esnemesi (by parmağın tuttuğu yer), tanelerin çarpması, püskülün salınımı, tanenin dönüşü; ger, yip, ki: gerilme (tesbih.js)
  let yer = null, yan = 0, doruk = 0, lif = 0, titre = 0, gicir = 0, dag = null, vurA = 0; // yer: tutulan yerin sınırları, yan: çekilen taraf, dag: dağılmış tanelere değen parmak
  const kopuk = () => !!G?.KOP.hal, toparla = () => { if (!kopuk()) return; G.kopBitir(); dag = null; yazKop(); };
  const yazKop = () => { const h = G?.KOP.hal; $('tesKop').hidden = h !== 'dagil'; A.classList.toggle('kopuk', !!h); yaz(); };
  /* Otuz üç dolunca sayı bir an ekranda kalır, sonra sıradaki zikre geçer */
  function yaz(bekle = false) {
    clearTimeout(dur); const b = n >= 99, r = Math.min(2, Math.floor((n - bekle) / 33)), k = n - r * 33; if (bekle) dur = setTimeout(yaz, 1100); $('tesSayi').textContent = b ? 99 : k; const z = b ? 'Tesbihat tamam' : ZIKIR[r]; if ($('tesZikir').textContent !== z) $('tesZikir').textContent = z;
    $('tes33').style.setProperty('--o', b ? 1 : k / 33); $('tes99').style.setProperty('--o', n / 99); $('tesGeri').disabled = $('tesSifir').disabled = !n || !!kos; $('tes33').disabled = $('tes99').disabled = b || !!kos; $('tesSon').hidden = !b; A.classList.toggle('bit', b); $('tesIpucu').classList.toggle('git', S.c >= ALISMA || b || !!kos || kopuk()); A.setAttribute('aria-label', kopuk() ? 'Tespih dağıldı, dizmek için dokun' : b ? 'Tesbihat tamam' : `Tespihi bir tane çek, ${ZIKIR[r]} ${k}`);
  }
  function say(k, kosu) {
    const tur = k % 33 === 0, t = performance.now(); n = k; if (!kosu || tur || t - sesA > 62) { sesA = t; if (!ayar().sessiz) taneSesi(ayar().model, { dokunus: !kosu, g: kosu ? .55 + Math.random() * .2 : .88 + Math.random() * .24 }); if (tur) ses(k === 99 ? 'tamam' : 'muhur', { dokunus: !kosu, g: .8 }); }
    if (!kosu || tur) navigator.vibrate?.(tur ? 40 : 8); F.cv += kosu ? .5 : 1.5; if (!kosu) S.c++; yaz(tur && k < 99); if (k === 99) bitti?.();
  }
  const cek = () => { iz.push(n); say(n + 1); yazS(); kare(); }, kare = () => { if (G && acik()) ist ||= requestAnimationFrame(adim); };
  const yay = (x, v, dt, k, c, h = 0) => { v += ((h - x) * k - v * c) * dt; return [x + v * dt, v]; };
  /* Çekiş, ipin gerginliğine çevrilir. İlk 46 piksel bugünkü esnemedir; sonrası ipi uzatır. Ekranın kenarına yakın tutulunca kalan yola göre ölçülür */
  function hedefGer() {
    if (!tut || !G || azH()) return 0; const dx = tut.dxh, m = Math.abs(dx), r = A.getBoundingClientRect(), oda = (dx > 0 ? r.right - tut.x : tut.x - r.left) - 18, son = Math.max(104, Math.min(205, oda)), g = Math.max(0, m - 46) / (son - 46), duz = Math.max(0, Math.min(1, (m / (Math.abs(tut.son - tut.y0) + 1) - .75) / .5)); return (g < 1 ? g : 1 + (g - 1) * .3) * (F.ger > .3 ? 1 : duz);
  }
  function ger(dt, u) {
    const y = Math.sign(tut?.dxh || F.bx) || 1; if (yer && y !== yan && F.ger >= .3) u = 0; // yön değişince önce gevşer
    doruk = Math.max(doruk, F.ger); if (F.ger < .3 && doruk) { if (doruk > .6 && tut) F.yip += .27 * doruk; doruk = 0; } // her sert dönüş ipi yıpratır
    if (u > .02 && (!yer || (y !== yan && F.ger < .3))) { const r = A.getBoundingClientRect(); yan = y; yer = G.tutus(ayar().tur, p, (tut.y0 - r.top) / r.height, yan, r.width, r.height); if (F.yip < .02 || ayar().tur === 'halka') F.ki = yer.ki; F.by = yer.by; }
    [F.ger, F.gv] = yay(F.ger, F.gv, dt, tut ? 520 : 760, tut ? 40 : 13, Math.min(1.12, u)); // bırakınca taneler birbirine vurup geri açılır
    if (F.ger < 0) { if (F.gv < -1.2) { vurus(Math.min(1, -F.gv / 13)); F.cv -= F.gv * .22; F.dv = sin(F.dv + F.gv, 12); } F.ger = 0; F.gv *= -.34; if (F.gv < .8) F.gv = 0; }
    if (tut && F.ger > .55) F.yip += dt * .85 * ((F.ger - .5) / .5) ** 3; else F.yip = Math.max(0, F.yip - dt * (F.ger < .3 ? .09 : 0));
    if (!u && !F.ger && !F.gv && F.yip < .01) { F.yip = 0; F.ki = null; yer = null; }
  }
  const vurus = (g, h) => { const t = performance.now(); if (ayar().sessiz || t - vurA < 26) return; vurA = t; taneSesi(ayar().model, { g }); };
  function kopar() {
    const r = A.getBoundingClientRect(), { tur, model } = ayar(); G.kopar(tur, p, model, F, r.width, r.height); ses('kop', { g: 1.1 }); navigator.vibrate?.([30, 20, 60]); tut = null; yer = null; lif = titre = doruk = 0; Object.assign(F, { bx: 0, bv: 0, carp: 0, cv: 0, sx: 0, sv: 0, dv: 0, ger: 0, gv: 0, yip: 0, ki: null }); vurA = performance.now(); yazKop(); dagildi?.(); kare();
  }
  const diz = () => { if (G.KOP.hal !== 'dagil' || G.KOP.K.t < .6 || G.KOP.K.hizli) return; ses('acik', { dokunus: true, g: .7 }); G.topla(); yazKop(); kare(); };
  function kopAdim(sn) {
    let sert = 0; const h0 = G.KOP.hal, sur = G.kopIlerle(sn, h => { if (h > sert) sert = h; }, () => { vurus(.62); navigator.vibrate?.(5); }); if (sert > 1.4) vurus(Math.min(1, .1 + sert / 13)); if (G.KOP.hal !== h0) { if (!G.KOP.hal) { ses('muhur', { g: .5 }); F.cv += 2; p = n; hiz = 0; } yazKop(); }
    const { tur, model } = ayar(); G.ciz($('tesTuval'), tur, Math.max(0, p), model, F, sur ? kes : 3); if (sur || !G.KOP.hal) kare();
  }
  function adim(t) {
    ist = 0; if (!acik()) return; const ara = t - sonA, once = p; let kalan = Math.min(.05, ara / 1000 || .016), sur = false; const top = kalan; sonA = t; if (ara < 200) { ort += (ara - ort) * .1; if (ort > 23) kes = 2; } // telefon yetişemezse hareket sürerken keskinlik iner, durunca tam keskin çizilir
    if (kopuk()) return kopAdim(top); const gu = hedefGer();
    if (kos) { const g = Math.min(1, (t - kos.t) / kos.ms), e = g < .5 ? 2 * g * g : 1 - 2 * (1 - g) * (1 - g); p = kos.a + (kos.z - kos.a) * e; while (n < Math.min(kos.z, Math.floor(p + 1e-6))) say(n + 1, true); if (g >= 1) { p = kos.z; kos = null; yaz(n % 33 === 0 && n < 99); } sur = true; }
    while (kalan > 0) {
      const dt = Math.min(.008, kalan); kalan -= dt; if (!tut && !kos) { const f = n - p; if (Math.abs(f) > .0008 || Math.abs(hiz) > .02) { hiz += (f * 460 - hiz * 34) * dt; const q = p + hiz * dt; if ((n - q) * f <= 0) { p = n; hiz = 0; } else p = q; sur = true; } else { p = n; hiz = 0; } }
      if (gu || F.ger || F.gv || F.yip) ger(dt, gu); const es = tut ? tut.dx * (ayar().tur === 'halka' ? .5 : 1) + (yer ? yan * F.ger * (yan > 0 ? yer.sag : yer.sol) : 0) : 0;
      [F.bx, F.bv] = yay(F.bx, F.bv, dt, tut ? 420 : 620, tut ? 34 : 7.5, es); [F.carp, F.cv] = yay(F.carp, F.cv, dt, 900, 24); F.sv += (sin((p - once) / top, 9) * 1.5 + F.bv * .8) * dt; [F.sx, F.sv] = yay(F.sx, F.sv, dt, 26, 1.5); F.don += F.dv * dt; F.dv *= Math.exp(-dt * 2.6);
    }
    if (azH()) Object.assign(F, { bx: 0, bv: 0, carp: 0, cv: 0, sx: 0, sv: 0, dv: 0, ger: 0, gv: 0, yip: 0, ki: null });
    // yıpranan ip lif lif atar; her atışta biraz daha uzar, gıcırdar ve titrer
    while (lif < LIF.length && F.yip > LIF[lif]) { lif++; ses('lif', { g: .6 + lif * .12, h: 1.2 - lif * .06 }); navigator.vibrate?.(5 + lif * 3); titre = 1; F.bv += yan * 2.4; F.gv += 1.1; } while (lif && F.yip < LIF[lif - 1] - .06) lif--;
    if (tut && F.ger > .3 && t > gicir && (Math.abs(F.gv) > .25 || F.ger > .8)) { gicir = t + 330 - 215 * Math.min(1, F.ger) + Math.random() * 60; ses('gicir', { g: .22 + .55 * F.ger, h: .75 + .55 * F.ger + Math.random() * .1 }); }
    if (tut && F.yip >= 1) return kopar(); titre *= Math.exp(-top * 9); const tr = (F.ger ** 3 * .011 + titre * .03) * Math.sin(t * .19);
    if (titre > .02 || F.ger || F.yip) sur = true; if (tut || Math.abs(F.bx) + Math.abs(F.carp) > .002 || Math.abs(F.bv) + Math.abs(F.sv) + Math.abs(F.dv) > .02 || Math.abs(F.sx) > .004) sur = true;
    const { tur, model } = ayar(); G.ciz($('tesTuval'), tur, Math.max(0, p), model, tr ? { ...F, bx: F.bx + tr } : F, sur ? kes : 3); if (sur) kare();
  }
  /* Parmak ne kadar inerse insin tek tane gelir ve yuvasında durur; sıradaki için parmak kalkmalı */
  A.onpointerdown = e => { if (e.button || tut || kos) return; if (kopuk()) { if (dag) return; dag = { id: e.pointerId, x: e.clientX, y: e.clientY, uz: 0 }; try { A.setPointerCapture(e.pointerId); } catch {} return; } tut = { id: e.pointerId, x: e.clientX, y: e.clientY, y0: e.clientY, dxh: 0, bas: n, son: e.clientY, sx: e.clientX, t: e.timeStamp, t0: e.timeStamp, h: 0, dx: 0 }; const r = A.getBoundingClientRect(); if (F.ki == null) { F.by = ayar().tur === 'halka' ? 0 : (r.top + r.height / 2 - e.clientY) / 80; yer = null; } p = n; hiz = 0; try { A.setPointerCapture(e.pointerId); } catch {} };
  A.onpointermove = e => {
    if (dag?.id === e.pointerId) { dag.uz = Math.max(dag.uz, Math.hypot(e.clientX - dag.x, e.clientY - dag.y)); if (dag.uz > 9) { const r = A.getBoundingClientRect(); G.kopParmak((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); kare(); } return; }
    if (!tut || e.pointerId !== tut.id) return; const dt = Math.max(1, e.timeStamp - tut.t); tut.h = .6 * tut.h + .4 * (e.clientY - tut.son) / dt; F.dv = sin(F.dv * .7 + (e.clientX - tut.sx) / dt * 6, 14); tut.sx = e.clientX; tut.son = e.clientY; tut.t = e.timeStamp; tut.dxh = e.clientX - tut.x; tut.dx = Math.tanh(tut.dxh / 130) * .62;
    if (F.ger > .2) tut.y = e.clientY - (p - n) * PER[ayar().tur]; else if (n === tut.bas && n < 99) { let q = (e.clientY - tut.y) / PER[ayar().tur]; if (q < 0) { tut.y = e.clientY; q = 0; } p = n + Math.min(1, q); if (q >= 1) { cek(); p = n; } } kare();
  };
  A.onpointerup = A.onpointercancel = e => { if (dag?.id === e.pointerId) { G.kopParmak(null); if (dag.uz <= 9 && e.type === 'pointerup') diz(); dag = null; return kare(); } if (!tut || e.pointerId !== tut.id) return; const f = p - n, h = Math.max(tut.h, (tut.son - tut.y) / Math.max(16, e.timeStamp - tut.t0)); hiz = sin(h * 1000 / PER[ayar().tur], 12); if (hiz < 0) hiz = 0; if (e.type === 'pointerup' && n === tut.bas && n < 99 && F.ger < .2 && f > .1 && (f > .24 || h > .15)) cek(); tut = null; kare(); };
  const tusla = () => { if (kopuk()) return diz(); if (n < 99 && !kos && !tut) cek(); }; A.onkeydown = e => { if (['ArrowDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) tusla(); } }; A.onclick = e => { if (e.detail === 0) tusla(); }; // ekran okuyucu ve klavye
  function tamamla(z) { if (kos || n >= 99) return; toparla(); iz.push(n); ses('acik', { dokunus: true, g: .7 }); S.n = z; S.z = Date.now(); const a = n; if (azH() || !G) { n = z; p = z; yaz(z < 99); if (z === 99) bitti?.(); } else { kos = { a, z, t: performance.now(), ms: 380 + 210 * Math.sqrt(z - a) + 9 * (z - a) }; p = a; yaz(); } try { localStorage.setItem('kulliye-tesbih', JSON.stringify(S)); } catch {} kare(); }
  $('tes33').onclick = () => tamamla((Math.floor(n / 33) + 1) * 33); $('tes99').onclick = () => tamamla(99);
  $('tesGeri').onclick = () => { toparla(); n = iz.length ? iz.pop() : Math.max(0, n - 1); if (Math.abs(p - n) > 3) p = n + 3; ses('geri', { dokunus: true, g: .8 }); yaz(); yazS(); kare(); };
  const sifirla = () => { toparla(); n = p = hiz = 0; kos = tut = null; yaz(); yazS(); kare(); }; $('tesSifir').onclick = () => { iz.push(n); ses('geri', { dokunus: true, g: .8 }); sifirla(); };
  const isaretle = () => { const { tur, model } = ayar(); for (const b of $('tesTur').children) b.setAttribute('aria-pressed', b.dataset.k === tur); for (const b of $('tesModel').children) b.setAttribute('aria-checked', b.dataset.m === model); A.classList.toggle('orta', tur === 'halka'); };
  $('tesTur').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; toparla(); Object.assign(F, { ger: 0, gv: 0, yip: 0, ki: null }); yer = null; ayar().tur = k; sakla(); ses('sekme', { dokunus: true }); isaretle(); kare(); };
  $('tesModel').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (!m) return; toparla(); ayar().model = m; sakla(); if (!ayar().sessiz) taneSesi(m, { dokunus: true }); F.sv += 1.2; F.dv = 5; isaretle(); kare(); };
  /* Sessiz: yalnız bu ekranın sesleri susar, titreşim kalır. Uygulamanın sesi kapalıyken düğme onu da açar */
  const sesYaz = () => { const k = ayar().sessiz || !genel(), b = $('tesSes'); b.classList.toggle('kapali', k); b.setAttribute('aria-label', k ? 'Tespih sesini aç' : 'Tespihi sessize al'); };
  $('tesSes').onclick = () => { const ac = ayar().sessiz || !genel(); ayar().sessiz = !ac; if (ac) genel(true); sakla(); sesYaz(); if (ac) taneSesi(ayar().model, { dokunus: true }); };
  /* Üstteki örnek taneler bir kez, sırayla çizilir; hareketi bölmesin diye parmak kalkınca */
  function ornekler() { const l = [...$('tesModel').querySelectorAll('canvas')].filter(c => !c.dataset.cizildi); (function f() { if (!l.length || !acik() || !l[0].clientWidth) return; if (tut || kos) return setTimeout(f, 200); const c = l.shift(); G.ciz(c, 'tek', 0, c.parentNode.dataset.m); c.dataset.cizildi = 1; setTimeout(f, 30); })(); }
  const yukle = () => iste ??= import('./tesbih.js').then(m => { if (!m.ren) throw 0; G = m; m.renk(R.acik ? '#9c968a' : '#3a3a40'); m.ren.domElement.addEventListener('webglcontextrestored', () => { for (const c of $('tesModel').querySelectorAll('canvas')) delete c.dataset.cizildi; kare(); ornekler(); }); new ResizeObserver(kare).observe(A); }).catch(() => { $('tesYok').hidden = false; });
  /* Biten tesbihat on dakika, yarım kalan üç saat sonra baştan başlar */
  const tazele = () => { const g = Date.now() - S.z; if (n && (g > 3 * SAAT || n >= 99 && g > SAAT / 6)) { iz = []; sifirla(); } }; document.addEventListener('visibilitychange', () => { if (!document.hidden && acik()) { tazele(); kare(); } });
  return {
    bastan() { iz = []; sifirla(); }, gir: tazele, isit(r) { R ||= r; return yukle().then(() => !acik() && G?.isit(ayar().tur, ayar().model)); },
    ciz(r, gorun = true) { R = r; const z = renkler(r); A.style.setProperty('--tgok', r.acik ? '#fff9' : r.bg === '#000000' ? '#16202e' : z['--cell']); isaretle(); sesYaz(); taneHazirla(); yaz(); if (!gorun) return; if (G) G.renk(r.acik ? '#9c968a' : '#3a3a40'); yukle().then(() => { if (!G) return; A.classList.add('hazir'); kare(); requestAnimationFrame(() => requestAnimationFrame(ornekler)); }); },
  };
}
