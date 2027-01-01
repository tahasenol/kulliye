// Yapının arkasındaki gökyüzü: ufukta vaktin ışığı, gece yıldızlar ve hicri güne uygun ay. Sayfanın zeminine eriyerek biter, bir kez çizilip saklanır.
// Her vakit: [ufuk rengi, gücü, üst renk, gücü, yıldız gücü]
const KOYU = { sabah: ['#d98a72', .34, '#4d5da6', .3, .35], gunduz: ['#86aed8', .2, '#3f6fae', .2, 0], ikindi: ['#dcae72', .24, '#50749f', .2, 0], aksam: ['#e0703e', .38, '#6a3f7c', .32, .45], gece: ['#33457c', .34, '#141d42', .5, 1] };
// Boğaz kıyısında ufuk daha canlıdır, gün batımı suya da vurur
const DENIZ = { sabah: ['#f0a184', .56, '#5563b0', .34, .25], gunduz: ['#a9cbe6', .34, '#4a80c0', .3, 0], ikindi: ['#f2c98a', .42, '#5a83b4', .28, 0], aksam: ['#ff9a5a', .78, '#5a4a92', .44, .25], gece: ['#3d5494', .42, '#16224c', .55, 1] };
/* Bu temalarda gökyüzü yörenin havasını taşır; Çinili'nin manzarası yoktur, vakti yalnız gökyüzü anlatır */
const DIYAR = {
  cini: { sabah: ['#e8927a', .6, '#3f57a8', .42, .35], gunduz: ['#6fb9c9', .42, '#2a6f9c', .4, 0], ikindi: ['#eebc74', .5, '#3f7a94', .34, 0], aksam: ['#f07a48', .72, '#533a8c', .5, .4], gece: ['#2f5f8c', .46, '#12245a', .6, 1] },
  karadeniz: { sabah: ['#c9a596', .4, '#4f6a78', .4, .1], gunduz: ['#a9c4c4', .4, '#456a74', .4, 0], ikindi: ['#d3c39a', .4, '#4f7072', .36, 0], aksam: ['#dc8f68', .55, '#44566e', .42, .15], gece: ['#33565e', .42, '#12263a', .55, .8] },
  harput: { sabah: ['#ef9c80', .6, '#5f558e', .4, .3], gunduz: ['#dcc9a8', .36, '#4f78a4', .34, 0], ikindi: ['#f2bd7c', .5, '#6a7a98', .3, 0], aksam: ['#f5643c', .82, '#5c3468', .55, .4], gece: ['#54406c', .42, '#1b1a44', .58, 1] },
  medine: { sabah: ['#f6b0a0', .62, '#8a74b4', .42, .15], gunduz: ['#d4dce0', .36, '#4a88bc', .34, 0], ikindi: ['#f6cd98', .5, '#8093b4', .3, 0], aksam: ['#f58a74', .75, '#7a5298', .5, .2], gece: ['#46508c', .42, '#171e4e', .56, 1] },
  japon: { sabah: ['#e0b0a4', .4, '#66808a', .36, 0], gunduz: ['#c4d2cc', .36, '#567a80', .34, 0], ikindi: ['#dcc8a0', .38, '#667f80', .3, 0], aksam: ['#dc8468', .5, '#54546e', .42, .1], gece: ['#36525a', .4, '#14243a', .55, .6] },
  babur: { sabah: ['#ffb29a', .68, '#9a6aa8', .46, .2], gunduz: ['#e6cfc0', .4, '#5a86b4', .34, 0], ikindi: ['#f8c284', .56, '#8a7c9c', .32, 0], aksam: ['#ff7d5c', .84, '#8a3f78', .56, .3], gece: ['#6a4a86', .46, '#1e1850', .6, 1] },
};
const ACIK = { sabah: ['#f3a184', .42, '#a7b6ec', .3, 0], gunduz: ['#ffffff', .55, '#8fc0ee', .34, 0], ikindi: ['#ffd392', .5, '#a5c4e6', .3, 0], aksam: ['#f58d5a', .46, '#b98fd0', .32, 0], gece: ['#8d9bd6', .4, '#5b6bb4', .34, .7] };
let c = null, son = '', nokta = null; const ren = (h, a) => h + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
/* Geniş ve koyu geçişlerde basamak görünmesin diye çok hafif kumlama */
const kum = x => { if (!nokta) { nokta = document.createElement('canvas'); nokta.width = nokta.height = 96; const k = nokta.getContext('2d'), d = k.createImageData(96, 96); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (Math.imul(s, 1103515245) + 12345) | 0; const v = (s >>> 16) & 1 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = (s >>> 18) & 3; } k.putImageData(d, 0, 0); } return x.createPattern(nokta, 'repeat'); };
/* n: hicri gün. Aydınlık yüz ilk yarıda sağda, ikinci yarıda soldadır */
export function ayCiz(x, X, Y, r, n, isikli, golge) {
  const f = ((n % 29.53) / 29.53) * Math.PI * 2, k = Math.cos(f), sag = n <= 14.8 ? 1 : -1; x.fillStyle = golge; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  x.fillStyle = isikli; x.beginPath(); x.arc(X, Y, r, -Math.PI / 2, Math.PI / 2, sag < 0); x.ellipse(X, Y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === (sag > 0)); x.fill();
}
/* o: { gok, acik, ay: hicri gün, u: gecenin geçen bölümü 0-1 ya da null, taban: ufkun yüksekliği 0-1, deniz: ufuk manzarası varsa diyarın adı ya da true } */
export function gokCiz(hedef, W, H, o) {
  const a = [W, H, o.gok, o.acik, o.ay, o.u === null ? '' : Math.round(o.u * 30), o.taban, o.deniz].join(); if (a !== son) { son = a; c ||= document.createElement('canvas'); c.width = W; c.height = H; ciz(c.getContext('2d'), W, H, o); } hedef.drawImage(c, 0, 0);
}
function ciz(x, W, H, { gok, acik, ay, u, taban = .74, deniz }) {
  const [uf, ug, us, sg, yz] = (acik ? ACIK : deniz ? DIYAR[deniz] || DENIZ : KOYU)[gok], b = H * taban, s = W / 402; let g = x.createLinearGradient(0, 0, 0, H);
  for (const [p, r, q] of [[0, us, 0], [.28 * taban, us, sg * .62], [.62 * taban, us, sg], [1, us, 0]]) g.addColorStop(p, ren(r, q)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // ufuk ışığı yapının arkasında en güçlü, yanlara ve aşağı doğru söner
  x.save(); x.translate(W / 2, b); x.scale(1, .44); g = x.createRadialGradient(0, 0, 0, 0, 0, W * .72); for (const [p, q] of [[0, 1], [.3, .74], [.6, .32], [.82, .09], [1, 0]]) g.addColorStop(p, ren(uf, ug * q)); x.fillStyle = g; x.fillRect(-W / 2, -b / .44, W, H / .44); x.restore();
  if (yz) { let t = 41; const rs = () => ((t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 95; i++) { const X = rs() * W, q = rs(), Y = q * b * .95, r = (.45 + rs() ** 3 * .95) * s, p = (.25 + rs() * .65) * yz * Math.min(1, q * 7 + .12) * (1 - q ** 3); x.fillStyle = ren(acik ? '#3d4a8a' : '#eef1ff', p); x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); } }
  if (u !== null && ay) { const X = W * (.63 + .07 * u), Y = H * (.15 - .05 * Math.sin(Math.PI * u)), r = 12.5 * s; if (!acik) { g = x.createRadialGradient(X, Y, r * .9, X, Y, r * 3); g.addColorStop(0, ren('#dfe5ff', .1)); g.addColorStop(1, ren('#dfe5ff', 0)); x.fillStyle = g; x.fillRect(X - r * 3, Y - r * 3, r * 6, r * 6); } if (acik) { x.fillStyle = '#4a569c4d'; x.beginPath(); x.arc(X, Y, r + 1.1 * s, 0, Math.PI * 2); x.fill(); } ayCiz(x, X, Y, r, ay, acik ? '#fffdf6' : '#f3efe2', acik ? '#a9afd2' : '#23273a'); }
  x.fillStyle = kum(x); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; for (const [p, q] of [[.8, 1], [.1, 0]]) { g = x.createLinearGradient(0, H * p, 0, H * q); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, H * Math.min(p, q), W, H * Math.abs(p - q)); } x.globalCompositeOperation = 'source-over';
}
