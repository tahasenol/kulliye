// Yıl panosu: her gün bir çini. Karonun beş parçası beş vakittir; gün tamamlanınca zemini çiniye döner.
import { ciniRenk } from './muhur.js';
const T = Math.PI * 2, KOSE = [[0, 0], [1, 0], null, [0, 1], [1, 1]]; // sabah, öğle, ikindi (orta yıldız), akşam, yatsı
/* g: { v: beş vaktin işareti dizisi ('v','c','k','x' ya da ''), tam, muaf, bugun, disi: gelecek ya da başlamadan önce }; R: tema, k: { bos, cizgi, ink, kir } arayüz renkleri */
export function karo(x, X, Y, s, g, R, k) {
  const y = s * .16, r = s * .46; x.beginPath(); x.roundRect(X, Y, s, s, y);
  if (g.disi || g.muaf) { x.globalAlpha = g.muaf ? 1 : .55; x.strokeStyle = g.muaf ? R.v : k.cizgi; x.lineWidth = s * .055; x.stroke(); x.globalAlpha = 1; if (g.muaf) { x.fillStyle = R.v; x.beginPath(); x.arc(X + s / 2, Y + s / 2, s * .1, 0, T); x.fill(); } if (g.bugun) cerceve(); return; }
  x.fillStyle = g.tam ? ciniRenk(R) : k.bos; x.fill(); x.save(); x.clip();
  g.v.forEach((v, i) => { if (!v) return; const renk = v === 'x' ? k.kir : g.tam ? (i === 2 ? R.r[2] : R.r[4]) : R.v; x.fillStyle = renk; x.globalAlpha = v === 'k' ? .5 : v === 'x' ? .75 : 1; x.beginPath();
    if (KOSE[i]) { const [a, b] = KOSE[i]; x.moveTo(X + a * s, Y + b * s); x.arc(X + a * s, Y + b * s, r * .8, 0, T); } else { const n = 8; for (let j = 0; j < n * 2; j++) { const q = j / (n * 2) * T, z = s * (j % 2 ? .2 : .29); x[j ? 'lineTo' : 'moveTo'](X + s / 2 + z * Math.sin(q), Y + s / 2 - z * Math.cos(q)); } x.closePath(); }
    x.fill(); });
  x.globalAlpha = 1; x.restore(); if (g.bugun) cerceve();
  function cerceve() { x.beginPath(); x.roundRect(X, Y, s, s, y); x.strokeStyle = k.ink; x.lineWidth = s * .1; x.stroke(); }
}
/* Bir ayın karoları: gun(1..n) karoyu verir, bas ilk günün haftadaki yeri */
export function ayKaro(x, X, Y, en, n, bas, gun, R, k) { const s = en / 7.6, a = s * .1; for (let j = 0; j < n; j++) { const q = j + bas; karo(x, X + (q % 7) * (s + a), Y + Math.floor(q / 7) * (s + a), s, gun(j + 1), R, k); } return (s + a) * 6; }
