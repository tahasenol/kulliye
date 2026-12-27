// Deneme ekranı. Çekme davranışı uygulamadaki tesbihat.js ile aynıdır; üstüne gerilme, kopma ve yeniden dizilme eklenir.
import { ses, taneSesi, taneHazirla, sesAcik } from './ses.js';
import * as G from './tesbih.js';
const $ = i => document.getElementById(i), sin = (x, m) => Math.max(-m, Math.min(m, x)), kis = x => Math.max(0, Math.min(1, x));
const A = $('alan'), MODEL = 'katalin', PER = 104, ZIKIR = ['Sübhanallah', 'Elhamdülillah', 'Allahu ekber'];
/* Gerilme: SERBEST kadar yana çekiş bugünkü esnemedir. Sonrası ipi gerer, ESIK'te kopar. Sert çekişler ipi yıpratır (yip), yıpranan ip daha erken kopar, dinlenince toparlanır */
const SERBEST = 78, ESIK = 168;
const ayar = { bicim: 'silindir', mod: 'dokul' }; try { Object.assign(ayar, JSON.parse(localStorage.getItem('katalin-deneme'))); } catch {}
const F = { bx: 0, bv: 0, by: 0, carp: 0, cv: 0, sx: 0, sv: 0, don: 0, dv: 0, ger: 0, gv: 0, ki: null, yip: 0 };
let n = 7, p = n, hiz = 0, tut = null, ist = 0, sonA = 0, kos = null, demo = null, lif = 0, sesA = 0, sesli = true, ort = 16, kes = 3, tirt = 0, dagildi = 0;

const LIF = [.3, .5, .66, .8, .91];
function yaz() {
  const b = n >= 99, r = Math.min(2, Math.floor(n / 33)); $('sayi').textContent = b ? 99 : n - r * 33; const z = b ? 'Tesbihat tamam' : ZIKIR[r]; if ($('zikir').textContent !== z) $('zikir').textContent = z;
  const i = G.KOP.hal === 'dagil' ? 'Sayın duruyor. Taneleri parmağınla dağıt, dizmek için bir kez dokun.' : G.KOP.hal ? '' : 'Aşağı çekince sayar. Kopması için yana, sonuna kadar ger.'; if ($('ipucu').textContent !== i) $('ipucu').textContent = i;
  $('goster').textContent = G.KOP.hal ? 'Yeniden diz' : 'Kopuşu göster'; $('goster').disabled = G.KOP.hal === 'top' || !!demo; $('otuz').disabled = !!G.KOP.hal || !!kos || !!demo; $('otuz').textContent = b ? 'Baştan' : `${(r + 1) * 33}’e git`;
}
const tik = (g = 1, h) => { const t = performance.now(); if (t - sesA < 26) return; sesA = t; taneSesi(MODEL, { g, ...(h ? { h } : {}) }); };
function say(k, kosu) { n = k; const tur = k % 33 === 0; if (!kosu || tur || performance.now() - sesA > 62) { sesA = performance.now(); taneSesi(MODEL, { dokunus: !kosu, g: kosu ? .6 : .9 + Math.random() * .2 }); } if (tur) ses(k === 99 ? 'tamam' : 'muhur', { g: .8 }); if (!kosu || tur) navigator.vibrate?.(tur ? 40 : 8); F.cv += kosu ? .5 : 1.5; yaz(); }
const kare = () => { ist ||= requestAnimationFrame(adim); };
const yay = (x, v, dt, k, c, h = 0) => { v += ((h - x) * k - v * c) * dt; return [x + v * dt, v]; };

function kopar() {
  const r = A.getBoundingClientRect(); G.kopar(p, MODEL, F, ayar.mod, { w: r.width, h: r.height }); ses('kop', { g: 1.1 }); navigator.vibrate?.([30, 20, 60]); dagildi = performance.now();
  tut = null; demo = null; Object.assign(F, { bx: 0, bv: 0, carp: 0, cv: 0, ger: 0, gv: 0, ki: null, yip: 0, sx: 0, sv: 0 }); lif = 0; $('ger').classList.remove('on'); yaz(); kare();
}
const topla = () => { if (G.KOP.hal !== 'dagil' || performance.now() - dagildi < 700) return; ses('acik', { dokunus: true, g: .7 }); G.topla(); yaz(); kare(); };

/* Yana çekiş dx (piksel) ipin esnemesine ve gerginliğine çevrilir */
function gerginlik(dx, dt) {
  const u = Math.min(1.02, Math.max(0, Math.abs(dx) - SERBEST) / (ESIK - SERBEST)); if (u > 0 && F.ki == null) { F.ki = G.araSec(p, F.by); }
  [F.ger, F.gv] = yay(F.ger, F.gv, dt, 900, u ? 52 : 26, u); F.ger = Math.max(0, F.ger); if (!u && F.ger < .004 && F.yip < .02) { F.ger = F.gv = 0; F.ki = null; }
  return u;
}
function adim(t) {
  ist = 0; const ara = t - sonA, once = p; let kalan = Math.min(.05, ara / 1000 || .016), sur = false; const top = kalan; sonA = t; if (ara < 200) { ort += (ara - ort) * .1; if (ort > 23) kes = 2; }
  if (G.KOP.hal) {
    let sert = 0; sur = G.kopIlerle(top, h => { if (h > sert) sert = h; }, () => { tik(.62, .74 + Math.random() * .12); navigator.vibrate?.(5); F.cv += .5; });
    if (sert > 1.4) tik(Math.min(1, .1 + sert / 13), .7 + Math.random() * .16); if (!G.KOP.hal) { ses('muhur', { g: .5 }); F.cv += 2; yaz(); sur = true; }
    G.ciz($('tuval'), 'ip', p, MODEL, F, kes); if (sur) kare(); return;
  }
  if (demo) { const u = (t - demo.t) / 1000, y = demo.yol, i = y.findIndex(q => q[0] > u), [a, b] = [y[i - 1], y[i]]; if (i < 1) return kopar(); const g = (u - a[0]) / (b[0] - a[0]), e = g * g * (3 - 2 * g); tut = { id: -1, dx0: a[1] + (b[1] - a[1]) * e }; }
  if (kos) { const g = Math.min(1, (t - kos.t) / kos.ms), e = g < .5 ? 2 * g * g : 1 - 2 * (1 - g) * (1 - g); p = kos.a + (kos.z - kos.a) * e; while (n < Math.min(kos.z, Math.floor(p + 1e-6))) say(n + 1, true); if (g >= 1) { p = kos.z; kos = null; yaz(); } sur = true; }
  const dx = tut ? tut.dx0 : 0; let u = 0;
  while (kalan > 0) {
    const dt = Math.min(.008, kalan); kalan -= dt; if (!tut && !kos) { const f = n - p; if (Math.abs(f) > .0008 || Math.abs(hiz) > .02) { hiz += (f * 460 - hiz * 34) * dt; const q = p + hiz * dt; if ((n - q) * f <= 0) { p = n; hiz = 0; } else p = q; sur = true; } else { p = n; hiz = 0; } }
    u = gerginlik(dx, dt); const hx = Math.tanh(dx / 130) * .62 + Math.sign(dx) * F.ger * .95;
    [F.bx, F.bv] = yay(F.bx, F.bv, dt, tut ? 420 : 620, tut ? 34 : 7.5, hx); [F.carp, F.cv] = yay(F.carp, F.cv, dt, 900, 24); F.sv += (sin((p - once) / top, 9) * 1.5 + F.bv * .8) * dt; [F.sx, F.sv] = yay(F.sx, F.sv, dt, 26, 1.5); F.don += F.dv * dt; F.dv *= Math.exp(-dt * 2.6);
    if (u > .35) F.yip = Math.min(.6, F.yip + dt * u * .1 + Math.abs(F.bv) * dt * u * .012); else F.yip = Math.max(0, F.yip - dt * .035);
  }
  const zor = F.ger + F.yip * .8; while (lif < LIF.length && zor > LIF[lif]) { lif++; ses('lif', { g: .5 + lif * .14, h: 1.15 - lif * .07 }); navigator.vibrate?.(6 + lif * 3); tirt = 1; } while (lif && zor < LIF[lif - 1] - .16) lif--;
  $('ger').classList.toggle('on', F.ger > .03); $('ger').firstChild.style.transform = `scaleX(${kis(zor)})`; if (tut && (zor >= 1 || u >= 1 && F.ger > .55)) return kopar();
  // ip gerildikçe tel gibi titrer
  tirt *= Math.exp(-top * 9); const tr = (F.ger ** 2 * .012 + tirt * .035) * Math.sin(t * .19), cizF = { ...F, bx: F.bx + tr };
  if (tut || Math.abs(F.bx) + Math.abs(F.carp) + F.ger + tirt > .003 || Math.abs(F.bv) + Math.abs(F.sv) + Math.abs(F.dv) > .02 || Math.abs(F.sx) > .004 || F.yip > 0) sur = true;
  G.ciz($('tuval'), 'ip', Math.max(0, p), MODEL, cizF, sur ? kes : 3); if (sur) kare();
}

const kutu = e => { const r = A.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.width, r.height]; };
let dag = null; // dağılmış tanelere değen parmak
A.onpointerdown = e => {
  if (e.button || demo || kos) return; try { A.setPointerCapture(e.pointerId); } catch {} if (G.KOP.hal) { dag = { id: e.pointerId, x: e.clientX, y: e.clientY, uzak: 0 }; return; }
  if (tut) return; tut = { id: e.pointerId, x: e.clientX, y: e.clientY, bas: n, son: e.clientY, sx: e.clientX, t: e.timeStamp, t0: e.timeStamp, h: 0, dx0: 0 }; const r = A.getBoundingClientRect(); F.by = (r.top + r.height / 2 - e.clientY) / (r.height / 7.4); if (F.yip < .02) F.ki = null; p = n; hiz = 0;
};
A.onpointermove = e => {
  if (dag?.id === e.pointerId) { dag.uzak = Math.max(dag.uzak, Math.hypot(e.clientX - dag.x, e.clientY - dag.y)); if (dag.uzak > 9) { G.kopParmak(...kutu(e), p); kare(); } return; }
  if (!tut || e.pointerId !== tut.id) return; const dt = Math.max(1, e.timeStamp - tut.t); tut.h = .6 * tut.h + .4 * (e.clientY - tut.son) / dt; F.dv = sin(F.dv * .7 + (e.clientX - tut.sx) / dt * 6, 14); tut.sx = e.clientX; tut.son = e.clientY; tut.t = e.timeStamp; tut.dx0 = e.clientX - tut.x;
  if (n === tut.bas && n < 99) { let q = (e.clientY - tut.y) / PER; if (q < 0) { tut.y = e.clientY; q = 0; } if (F.ger < .15) { p = n + Math.min(1, q); if (q >= 1) { say(n + 1); p = n; } } else tut.y = e.clientY - (p - n) * PER; } kare();
};
A.onpointerup = A.onpointercancel = e => {
  if (dag?.id === e.pointerId) { G.kopParmak(null, null, 1, 1, p); if (dag.uzak <= 9 && e.type === 'pointerup') topla(); dag = null; kare(); return; }
  if (!tut || e.pointerId !== tut.id) return; if (Math.abs(tut.dx0) >= ESIK && e.type === 'pointerup') { F.ki ??= G.araSec(p, F.by); F.ger = Math.max(F.ger, .7); F.bx = Math.sign(tut.dx0) * Math.max(1, Math.abs(F.bx)); return kopar(); } // hızlı asılış: ip gerilmeye yetişmeden parmak kalktı
  const f = p - n, h = Math.max(tut.h, (tut.son - tut.y) / Math.max(16, e.timeStamp - tut.t0)); hiz = Math.max(0, sin(h * 1000 / PER, 12)); if (e.type === 'pointerup' && n === tut.bas && n < 99 && F.ger < .15 && f > .1 && (f > .24 || h > .15)) say(n + 1); if (F.ger > .3) { ses('sekme', { g: .5 }); F.sv += Math.sign(F.bx) * 2; } tut = null; kare();
};
A.onkeydown = e => { if (!['ArrowDown', ' ', 'Enter'].includes(e.key)) return; e.preventDefault(); if (e.repeat) return; if (G.KOP.hal) topla(); else if (n < 99 && !kos && !demo) { say(n + 1); kare(); } };
$('goster').onclick = () => { if (G.KOP.hal) return topla(); ses('sekme', { dokunus: true, g: .5 }); if (kos) return; F.by = .3; F.ki = null; demo = { t: performance.now(), yol: [[0, 0], [.35, 120], [.75, -135], [1.15, 150], [1.5, -150], [2.05, 160], [2.5, 168], [2.6, 185], [3, 185]] }; yaz(); kare(); };
$('otuz').onclick = () => { if (n >= 99) { n = p = 0; yaz(); return kare(); } const z = (Math.floor(n / 33) + 1) * 33; ses('acik', { dokunus: true, g: .7 }); kos = { a: n, z, t: performance.now(), ms: 380 + 210 * Math.sqrt(z - n) + 9 * (z - n) }; p = n; yaz(); kare(); };
$('ses').onclick = () => { sesli = !sesli; sesAcik(sesli); $('ses').textContent = sesli ? 'Ses açık' : 'Ses kapalı'; if (sesli) taneSesi(MODEL, { dokunus: true }); };
const isaret = () => { for (const k of ['bicim', 'mod']) for (const b of $(k).children) b.setAttribute('aria-pressed', b.dataset.k === ayar[k]); try { localStorage.setItem('katalin-deneme', JSON.stringify(ayar)); } catch {} };
for (const k of ['bicim', 'mod']) $(k).onclick = e => { const d = e.target.closest('button')?.dataset.k; if (!d) return; ayar[k] = d; ses('sekme', { dokunus: true, g: .6 }); isaret(); if (k === 'bicim') G.bicimSec(d); kare(); };

if (!(ayar.bicim in G.BICIM)) ayar.bicim = 'silindir'; if (!['dokul', 'savrul', 'tane'].includes(ayar.mod)) ayar.mod = 'dokul';
isaret(); if (!G.ren) { $('ipucu').textContent = 'Bu tarayıcı üç boyutlu çizimi açamadı.'; $('goster').disabled = $('otuz').disabled = true; } else { G.bicimSec(ayar.bicim); G.renk('#3a3a40'); taneHazirla(); yaz(); new ResizeObserver(kare).observe(A); kare(); }
