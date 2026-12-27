// Dokunma ve taş sesleri burada hesaplanır; yalnız tespih taneleri gerçek kayıttır (ses/tane.wav). Yalnız ilk dokunuştan sonra çalar.
const T2 = Math.PI * 2;
// Her ses: [süre, düzey, (t, gürültü) => örnek]. g(kesim) aynı gürültünün süzülmüş hâlidir
const vur = (t, f, d, k = 0, h = 60) => Math.sin(T2 * (f * t + k * (1 - Math.exp(-t * h)))) * Math.exp(-t * d);
/* Ney: üfleme başlangıcı, hafif titreme, nefes. l: [başlangıç, süre, perde] */
const ney = l => (t, g) => {
  const nefes = g(2600) - g(900); return l.reduce((s, [b, u, f]) => {
    const q = t - b; if (q < 0 || q > u) return s; const z = Math.min(1, q / .11) ** 1.4 * Math.min(1, (u - q) / .32) ** 1.3, faz = T2 * (f * q + .55 * Math.min(1, q / .6) * Math.sin(T2 * 4.8 * q) / 4.8 * 1.6 - .5 * Math.exp(-q * 16));
    return s + z * (.5 * Math.sin(faz) + .26 * Math.sin(2 * faz) + .13 * Math.sin(3 * faz) + .035 * Math.sin(4 * faz) + .5 * nefes * (.35 + Math.exp(-q * 14)));
  }, 0);
};
const TARIF = {
  // zikirmatik: bas, kalk tuşun inişi ve kalkışı; cit kayışın delikten kurtulması; plas gövdenin yere vurması
  bas: [.05, .5, (t, g) => 1.5 * g(5200) * Math.exp(-t * 620) + .5 * vur(t, 2350, 190) + .55 * vur(t, 1180, 150) + .5 * vur(t, 330, 95)],
  kalk: [.04, .24, (t, g) => 1.1 * g(6400) * Math.exp(-t * 760) + .5 * vur(t, 2900, 260) + .3 * vur(t, 1500, 210)],
  cit: [.16, .7, (t, g) => 2.2 * g(4200) * Math.exp(-t * 240) + .7 * vur(t, 520, 42, 1.4, 90) + .4 * vur(t, 1240, 80)],
  plas: [.1, .62, (t, g) => 1.2 * g(3000) * Math.exp(-t * 330) + .7 * vur(t, 610, 62) + .5 * vur(t, 1370, 88) + .3 * vur(t, 2240, 120)],
  // vakit girince, uygulama açıkken
  ney: [3.3, .42, ney([[0, .95, 293.7], [.72, .75, 322.6], [1.25, .8, 349.2], [1.82, 1.45, 293.7]])],
  kudum: [1.9, .5, (t, g) => [[0, 0], [.5, 1], [.75, 1], [1, 0], [1.02, 1]].reduce((s, [b, k]) => t < b ? s : s + (k ? .5 * vur(t - b, 262, 17, .5) + .22 * vur(t - b, 430, 26) + .5 * g(1500) * Math.exp(-(t - b) * 120) : vur(t - b, 148, 7.5, .8) + .4 * vur(t - b, 236, 11) + .5 * g(700) * Math.exp(-(t - b) * 70)), 0)],
  taslar: [1.3, .45, (t, g) => [[0, 224], [.26, 252], [.52, 336]].reduce((s, [b, f], i) => t < b ? s : s + (.75 + i * .12) * (vur(t - b, f, 24 - i * 7, .5) + .42 * vur(t - b, f * 2.01, 40) + .14 * vur(t - b, f * 3.2, 70) + .5 * g(1300) * Math.exp(-(t - b) * 190)), 0)],
  tok: [.16, .62, (t, g) => vur(t, 176, 32, 1.1) + .55 * vur(t, 352, 48) + .22 * vur(t, 610, 80) + 1.3 * g(1500) * Math.exp(-t * 170)],
  sekme: [.14, .5, (t, g) => vur(t, 236, 40, .9) + .5 * vur(t, 472, 60) + 1.1 * g(1900) * Math.exp(-t * 200)],
  tik: [.06, .26, (t, g) => vur(t, 420, 95) + .4 * vur(t, 840, 130) + .9 * g(2600) * Math.exp(-t * 330)],
  geri: [.18, .5, (t, g) => vur(t, 138, 27, .8) + .45 * vur(t, 276, 42) + .9 * g(800) * Math.exp(-t * 120)],
  acik: [.2, .55, (t, g) => vur(t, 205, 36, 1) + .5 * vur(t, 410, 55) + g(1700) * Math.exp(-t * 190) + (t > .055 ? .75 * vur(t - .055, 290, 40) + .35 * vur(t - .055, 580, 60) : 0)],
  kapali: [.22, .55, (t, g) => vur(t, 230, 38, 1) + .5 * vur(t, 460, 55) + g(1500) * Math.exp(-t * 190) + (t > .055 ? .85 * vur(t - .055, 155, 32) + .4 * vur(t - .055, 310, 48) : 0)],
  tas: [.17, .4, (t, g) => vur(t, 224, 34, .5) + .42 * vur(t, 451, 52) + .14 * vur(t, 718, 85) + .55 * g(1300) * Math.exp(-t * 210)],
  muhur: [.4, .7, (t, g) => vur(t, 118, 15, 1.6, 40) + .6 * vur(t, 262, 22) + .35 * vur(t, 498, 34) + 1.5 * g(1700) * Math.exp(-t * 95)],
  tamam: [.62, .72, (t, g) => [0, .11, .24].reduce((s, q, i) => t < q ? s : s + (.7 + i * .2) * (vur(t - q, [196, 220, 131][i], [30, 28, 13][i], 1) + .5 * vur(t - q, [392, 440, 262][i], [46, 44, 22][i])) + g(1300) * Math.exp(-(t - q) * 150), 0)],
  // tespihin ipi: lif gerilirken kopan tek lif, gicir gerilen ipin gıcırtısı, kop kopuş
  lif: [.05, .3, (t, g) => 1.7 * g(6800) * Math.exp(-t * 260) + .35 * vur(t, 1350, 170)],
  gicir: [.13, .26, (t, g) => { const f = t * (150 + 260 * t), q = f - Math.floor(f); return (g(3400) - g(900)) * Math.exp(-q * 7) * Math.sin(Math.PI * t / .13) * 2.2 + .16 * Math.sin(T2 * 310 * t) * Math.exp(-q * 5) * Math.sin(Math.PI * t / .13); }],
  kop: [.42, .85, (t, g) => 2.6 * g(5200) * Math.exp(-t * 150) + 1.1 * g(1500) * Math.exp(-t * 46) + .62 * vur(t, 196, 15, 2.2, 70) + .34 * vur(t, 412, 24, 3, 90) + .5 * vur(t, 88, 20, 1)],
  gum: [1.6, 1, (t, g) => vur(t, 58, 3.6, 3.4, 20) + .75 * vur(t, 116, 5.5, 1.6, 30) + .4 * vur(t, 233, 10) + 1.7 * g(700) * Math.exp(-t * 26) + .7 * g(260) * Math.exp(-t * 5)],
};
export const ADLAR = Object.keys(TARIF);
export function uret(ad, sr) {
  const [s, duz, f] = TARIF[ad], n = Math.ceil(s * sr), o = new Float32Array(n), z = new Map(); let c = 1234567, tepe = 0;
  for (let i = 0; i < n; i++) {
    c = (Math.imul(c, 1664525) + 1013904223) | 0; const ham = c / 2147483648, t = i / sr;
    const g = k => { const a = 1 - Math.exp(-T2 * k / sr), q = (z.get(k) || 0) + a * (ham - (z.get(k) || 0)); z.set(k, q); return q; };
    o[i] = Math.tanh(f(t, g)) * Math.min(1, t / .0012) * Math.min(1, (s - t) / .02); tepe = Math.max(tepe, Math.abs(o[i]));
  }
  for (let i = 0; i < n; i++) o[i] *= duz / tepe; return o;
}

export const VAKIT_SESI = { taslar: 'Taş', ney: 'Ney', kudum: 'Kudüm', yok: 'Kapalı' };
const HZ = 48000, depo = {}, orn = {}, son = {}; let x = null, acik = true, cikis = null, bekleyen = null, bakis = 0;
const ornek = ad => orn[ad] ??= uret(ad, HZ);
export const sesAcik = a => { acik = a; if (!a) bekleyen = null; };
/* Ses çıkışı açık mı: tarayıcı ilk dokunuştan önce ve arka plandan dönünce izin vermez */
export const hazir = () => acik && x?.state === 'running' && !document.hidden;
const birak = () => { const e = x; x = null; bekleyen = null; for (const l of [depo, son]) for (const k in l) delete l[k]; e?.close().catch(() => {}); };
/* iPhone arka plandan dönünce çıkış çalışıyor görünüp donmuş olabilir: saati ilerlemiyorsa atılır, sonraki dokunuş yenisini kurar */
const yokla = () => { clearTimeout(bakis); const e = x, t = e?.currentTime; bakis = setTimeout(() => { if (e && e === x && !document.hidden && (e.state !== 'running' || e.currentTime === t)) birak(); }, 900); };
const uyan = () => {
  if (!acik) return; try {
    if (!x) { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; const e = x = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); cikis = e.createGain(); cikis.gain.value = .8; cikis.connect(e.destination); e.onstatechange = () => { if (e !== x || e.state !== 'running') return; const b = bekleyen; bekleyen = null; if (b && performance.now() - b.t < 400) cal(b.ad, b.o); }; }
    if (x.state !== 'running') x.resume()?.catch?.(() => {}); yokla();
  } catch { x = null; }
};
/* ara: aynı sesin iki çalışı arasındaki en kısa süre, sn. Erken gelen vuruş tam aralığına yerleşir, böylece kare atlansa da tıkırtı düzgün gider */
function cal(ad, { g = 1, h = 1, ara = 0, kes = 0 }) {
  try {
    const t = x.currentTime; let z = t; if (ara) { const s = (son[ad] ?? -9) + ara; if (s > t + .02) return; z = Math.max(t, s); son[ad] = z; }
    let b = depo[ad]; if (!b) { const d = ornek(ad); b = depo[ad] = x.createBuffer(1, d.length, HZ); b.copyToChannel(d, 0); } const k = x.createBufferSource(), v = x.createGain(); k.buffer = b; k.playbackRate.value = h * (.98 + Math.random() * .04); v.gain.value = g; let u = k.connect(v); if (kes) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kes; f.Q.value = .5; u = v.connect(f); } u.connect(cikis); k.start(z);
  } catch {}
}
/* g: şiddet, h: perde. dokunus: parmağın kendi sesi, uyuyan ses çıkışını da açar. Çıkış uyanana kadar sesler birikmez, yalnız son dokunuşunki bekler */
export function ses(ad, { dokunus = false, ...o } = {}) {
  if (dokunus && x?.state !== 'running') uyan(); if (!acik || !x || document.hidden) return;
  if (x.state === 'running') cal(ad, o); else if (dokunus) bekleyen = { ad, o, t: performance.now() };
}
/* Tespih taneleri: gerçek tespih ve boncuk kayıtlarından ayıklanmış vuruşlar. k: kayıt, dörder vuruş (0 tespih, 1 ahşap, 2 ipte tane);
   h: perde, tane büyüdükçe iner; kes: tizin kırpıldığı yer, Hz; g: düzey */
const TANE = { tas: { k: 1, h: .72, kes: 9000, g: .95 }, oltu: { k: 0, h: .5, kes: 5200, g: 1.15 }, kehribar: { k: 0, h: .62, kes: 8500, g: .95 }, akik: { k: 0, h: .86, kes: 15000, g: 1.05 }, zeytin: { k: 1, h: .52, kes: 5600, g: 1.1 }, katalin: { k: 0, h: .82, kes: 12500, g: 1 } }, BOY = 5760;
let taneIste = null, sonC = 0;
export const taneHazirla = () => taneIste ??= fetch('ses/tane.wav').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => { const d = Float32Array.from(new Int16Array(b, 44), q => q / 32768); for (let i = 0; i * BOY < d.length; i++) orn['tane' + i] = d.slice(i * BOY, (i + 1) * BOY); }).catch(() => { taneIste = null; });
/* Art arda aynı vuruş çalmaz. Kayıt inmediyse hesaplanan tıkırtı çalar */
export function taneSesi(model, { g = 1, ...o } = {}) {
  sonC = (sonC + 1 + Math.floor(Math.random() * 3)) % 4; const t = TANE[model] || TANE.tas, ad = 'tane' + (t.k * 4 + sonC); if (!orn[ad]) { taneHazirla(); return ses('tik', { g: g * 1.8, ...o }); }
  ses(ad, { g: g * t.g, h: t.h, kes: t.kes, ...o });
}
/* Ekrana ilk dokunuş, nereye olursa olsun, çıkışı hazırlar. Kısa sesler önceden hesaplanır ki ilk çalışta kare atlamasın */
if (typeof document !== 'undefined') {
  let sonU = 0; const dokun = () => { const t = performance.now(); if (x?.state === 'running' && t - sonU < 3000) return; sonU = t; x?.state === 'running' ? yokla() : uyan(); };
  for (const n of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(n, dokun, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!x) return; if (document.hidden) { clearTimeout(bakis); x.suspend().catch(() => {}); } else if (acik) uyan(); });
  const l = ['tik', 'tas', 'tok', 'muhur', 'sekme', 'geri', 'acik', 'kapali', 'tamam', 'gum', 'lif', 'gicir', 'kop', 'bas', 'kalk', 'cit', 'plas'], f = () => { const a = l.shift(); if (!a) return; ornek(a); setTimeout(f, 30); }; f();
}
