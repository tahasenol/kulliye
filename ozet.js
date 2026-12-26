// Haftalık özetin çizimleri: her vakit bir çini, tam gün sütununun üstünde kubbe; altında vaktinde, kaza ve işaretsiz payını gösteren halka.
// Aynı parçalar hem ekrana (SVG) hem paylaşılan görsele (tuval) çizilir. h: 'v' vaktinde, 'c' cemaatle, 'k' kaza, 'x' işaretsiz, 'm' muaf, '' henüz girmedi
import { ciniRenk } from './muhur.js';
const T = Math.PI * 2, KARO = 'M10 2H26A8 8 0 0 1 34 10V26A8 8 0 0 1 26 34H10A8 8 0 0 1 2 26V10A8 8 0 0 1 10 2Z';
const n2 = x => x.toFixed(2), yil = (r, q) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * T, z = i % 2 ? r * q : r; return `${i ? 'L' : 'M'}${n2(18 + z * Math.sin(a))} ${n2(18 - z * Math.cos(a))}`; }).join('') + 'Z', daire = r => `M${18 - r} 18a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const YIL = yil(12, .7), GOBEK = daire(3.2), KOSE = 'M2 10A8 8 0 0 0 10 2M26 2A8 8 0 0 0 34 10M34 26A8 8 0 0 0 26 34M10 34A8 8 0 0 0 2 26';
/* k: arayüz renkleri { sec, kir, soluk } */
const parca = (h, R, k) => ({
  v: [{ d: KARO, f: R.v }, { d: YIL, s: R.acik ? '#fffa' : '#0007', w: 1.5 }, { d: GOBEK, f: R.acik ? '#fff9' : '#0006' }],
  c: [{ d: KARO, f: ciniRenk(R) }, { d: YIL, f: R.r[2], s: '#0006', w: .8 }, { d: GOBEK, f: ciniRenk(R) }],
  k: [{ d: KARO, s: R.v, w: 1.7, ic: 1 }, { d: YIL, s: R.v, w: 1.4 }],
  x: [{ d: KARO, s: k.kir, w: 1.7, ic: 1 }],
  m: [{ d: 'M12 18H24', s: k.soluk, w: 2.6 }],
  '': [{ d: KARO, f: k.sec }],
})[h] || [];
const kubbe = (on, R, k) => on ? [{ d: 'M4 23A14 14 0 0 1 32 23Z', f: R.r[1] }, { d: 'M18 9V23M18 9C12.500 11.500 10.500 17 10.500 23M18 9C23.500 11.500 25.500 17 25.500 23', s: '#0005', w: 1 }, { d: 'M18 9V2.500', s: R.r[2], w: 2.2 }] : [{ d: 'M5 23A13 13 0 0 1 31 23', s: k.sec, w: 1.5 }];
/* ic: çizgi karonun içinde kalsın diye biraz küçülür */
const svg = (l, w, h) => `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${l.map(p => `<path d="${p.d}"${p.f ? ` fill="${p.f}"` : ''}${p.s ? ` stroke="${p.s}" stroke-width="${p.w}"` : ''}${p.ic ? ' transform="translate(.9 .9) scale(.95)"' : ''}/>`).join('')}</svg>`;
const tuval = (x, l, X, Y, b) => { x.save(); x.translate(X, Y); x.scale(b, b); x.lineCap = x.lineJoin = 'round'; for (const p of l) { x.save(); if (p.ic) { x.translate(.9, .9); x.scale(.95, .95); } const q = new Path2D(p.d); if (p.f) { x.fillStyle = p.f; x.fill(q); } if (p.s) { x.strokeStyle = p.s; x.lineWidth = p.w; x.stroke(q); } x.restore(); } x.restore(); };
export const karoSvg = (h, R, k) => svg(parca(h, R, k), 36, 36), kubbeSvg = (on, R, k) => svg(kubbe(on, R, k), 36, 24);
export const karoTuval = (x, h, X, Y, s, R, k) => tuval(x, parca(h, R, k), X, Y, s / 36), kubbeTuval = (x, on, X, Y, s, R, k) => tuval(x, kubbe(on, R, k), X, Y, s / 36);

/* Halka: paylar [sayı, tür]; dolu yay vaktinde, içi boş yay kaza, kırmızı çerçeveli yay işaretsiz. Çok küçük pay da görünsün diye en az 7 derece */
export function halka(paylar, R, k) {
  const l = paylar.filter(p => p[0] > 0), top = l.reduce((t, p) => t + p[0], 0); if (!top) return `<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="42" stroke="${k.sec}" stroke-width="13"/></svg>`;
  const ara = l.length > 1 ? .055 : 0, enAz = .122, ham = l.map(p => p[0] / top * (T - ara * l.length)), kucuk = ham.filter(a => a < enAz), pay = (T - ara * l.length - kucuk.length * enAz) / (T - ara * l.length - kucuk.reduce((t, a) => t + a, 0)); let a = ara / 2;
  const n = (r, q) => `${n2(50 + r * Math.sin(q))} ${n2(50 - r * Math.cos(q))}`, yay = l.map((p, i) => { const g = ham[i] < enAz ? enAz : ham[i] * pay, z = a + g, dolu = p[1] === 'v', d1 = dolu ? 48.5 : 47.7, d0 = dolu ? 35.5 : 36.3, tam = l.length === 1, b = +(g > Math.PI);
    const d = tam ? `M50 ${50 - d1}A${d1} ${d1} 0 1 1 49.99 ${50 - d1}ZM50 ${50 - d0}A${d0} ${d0} 0 1 0 50.010 ${50 - d0}Z` : `M${n(d1, a)}A${d1} ${d1} 0 ${b} 1 ${n(d1, z)}L${n(d0, z)}A${d0} ${d0} 0 ${b} 0 ${n(d0, a)}Z`; a = z + ara; return `<path d="${d}" ${dolu ? `fill="${R.v}"` : `stroke="${p[1] === 'x' ? k.kir : R.v}" stroke-width="1.6" stroke-linejoin="round"`}/>`; }).join('');
  return `<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><mask id="hmask"><circle class="hac" cx="50" cy="50" r="42" stroke="#fff" stroke-width="17" pathLength="1" transform="rotate(-90 50 50)"/></mask><g mask="url(#hmask)">${yay}</g></svg>`;
}
