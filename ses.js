// Dokunma ve taş sesleri: dosya yok, hepsi burada hesaplanır. Yalnız ilk dokunuştan sonra çalar.
const T2 = Math.PI * 2;
// Her ses: [süre, düzey, (t, gürültü) => örnek]. g(kesim) aynı gürültünün süzülmüş hâlidir
const vur = (t, f, d, k = 0, h = 60) => Math.sin(T2 * (f * t + k * (1 - Math.exp(-t * h)))) * Math.exp(-t * d);
const TARIF = {
  tok: [.16, .62, (t, g) => vur(t, 176, 32, 1.1) + .55 * vur(t, 352, 48) + .22 * vur(t, 610, 80) + 1.3 * g(1500) * Math.exp(-t * 170)],
  sekme: [.14, .5, (t, g) => vur(t, 236, 40, .9) + .5 * vur(t, 472, 60) + 1.1 * g(1900) * Math.exp(-t * 200)],
  tik: [.06, .26, (t, g) => vur(t, 420, 95) + .4 * vur(t, 840, 130) + .9 * g(2600) * Math.exp(-t * 330)],
  geri: [.18, .5, (t, g) => vur(t, 138, 27, .8) + .45 * vur(t, 276, 42) + .9 * g(800) * Math.exp(-t * 120)],
  acik: [.2, .55, (t, g) => vur(t, 205, 36, 1) + .5 * vur(t, 410, 55) + g(1700) * Math.exp(-t * 190) + (t > .055 ? .75 * vur(t - .055, 290, 40) + .35 * vur(t - .055, 580, 60) : 0)],
  kapali: [.22, .55, (t, g) => vur(t, 230, 38, 1) + .5 * vur(t, 460, 55) + g(1500) * Math.exp(-t * 190) + (t > .055 ? .85 * vur(t - .055, 155, 32) + .4 * vur(t - .055, 310, 48) : 0)],
  tas: [.55, .95, (t, g) => vur(t, 92, 11, 2.2, 34) + .7 * vur(t, 187, 17, 1) + .45 * vur(t, 331, 26) + .25 * vur(t, 547, 40) + 1.9 * g(1100) * Math.exp(-t * 60) + .5 * g(420) * Math.exp(-t * 13)],
  muhur: [.4, .7, (t, g) => vur(t, 118, 15, 1.6, 40) + .6 * vur(t, 262, 22) + .35 * vur(t, 498, 34) + 1.5 * g(1700) * Math.exp(-t * 95)],
  tamam: [.62, .72, (t, g) => [0, .11, .24].reduce((s, q, i) => t < q ? s : s + (.7 + i * .2) * (vur(t - q, [196, 220, 131][i], [30, 28, 13][i], 1) + .5 * vur(t - q, [392, 440, 262][i], [46, 44, 22][i])) + g(1300) * Math.exp(-(t - q) * 150), 0)],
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

let x = null, acik = true, cikis = null; const depo = {};
export const sesAcik = a => { acik = a; };
const uyan = () => { if (!acik) return; try { if (!x) { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; x = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); cikis = x.createGain(); cikis.gain.value = .8; cikis.connect(x.destination); } if (x.state !== 'running') x.resume(); } catch { x = null; } };
/* g: şiddet, h: perde. dokunus: parmağın kendi sesi, uyuyan ses çıkışını da açar */
export function ses(ad, { g = 1, h = 1, dokunus = false } = {}) {
  if (dokunus) uyan(); if (!acik || !x || (!dokunus && x.state !== 'running') || document.hidden) return;
  try { let b = depo[ad]; if (!b) { const d = uret(ad, x.sampleRate); b = depo[ad] = x.createBuffer(1, d.length, x.sampleRate); b.copyToChannel(d, 0); } const k = x.createBufferSource(), v = x.createGain(); k.buffer = b; k.playbackRate.value = h * (.98 + Math.random() * .04); v.gain.value = g; k.connect(v).connect(cikis); k.start(); } catch {}
}
