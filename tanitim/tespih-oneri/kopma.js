// Tespihin kopması: tanelerin ve kopan ipin hareketi. Çizim bilmez, yalnız konum hesaplar.
// Her tane iki uçlu bir çubuktur (a, b); uçların arası sabit kalır, çubuklar kalınlıkları kadar birbirini iter.
const YER = 30; // yerçekimi, birim/sn²; bir birim bir tane boyu
export const MOD = {
  dokul: { ivme: 26, enHizli: 15 },
  savrul: { ivme: 26, enHizli: 15, agir: true },
  tane: { ivme: 20, enHizli: 6.5 },
};
const R = (a, z) => a + (z - a) * Math.random(), kis = (x, a, z) => Math.max(a, Math.min(z, x));

/* İp parçası: noktalar arası boy sabit. uc: baştaki nokta (kopan uç), sabit: son nokta tutulu mu */
function ipParca(nok, sabit) {
  const boy = []; for (let i = 1; i < nok.length; i++) boy.push(Math.hypot(...nok[i].map((q, k) => q - nok[i - 1][k])) * .97);
  return { n: nok.map(q => [...q]), e: nok.map(q => [...q]), boy, sabit };
}
function ipAdim(q, dt) {
  const { n, e, boy } = q, son = n.length - 1, son2 = Math.exp(-dt * 1.1);
  for (let i = 0; i <= son; i++) { if (q.sabit && i === son) continue; for (let k = 0; k < 3; k++) { const v = (n[i][k] - e[i][k]) * son2; e[i][k] = n[i][k]; n[i][k] += v - (k === 1 ? YER * dt * dt : 0); } }
  // ipin tutulduğu yer ekranın hemen üstüne gelir: ip biraz toplanır, arkaya kaçmaz
  if (q.sabit) { const g = 1 - Math.exp(-dt * 5); n[son][1] += (q.ust - n[son][1]) * g; n[son][2] += (-.1 - n[son][2]) * g; }
  for (let i = 0; i <= son; i++) { const g = 1 - Math.exp(-dt * 7); n[i][2] += (Math.max(-.9, Math.min(.4, n[i][2])) - n[i][2]) * g; if (Math.abs(n[i][0]) > q.x) n[i][0] = Math.sign(n[i][0]) * q.x; }
  for (let t = 0; t < 10; t++) for (let i = son - 1; i >= 0; i--) {
    const a = n[i], b = n[i + 1], x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = Math.hypot(x, y, z) || 1e-6, f = (u - boy[i]) / u, wb = q.sabit && i + 1 === son ? 0 : .5, wa = 1 - wb;
    if (f < 0) continue; a[0] += x * f * wa; a[1] += y * f * wa; a[2] += z * f * wa; b[0] -= x * f * wb; b[1] -= y * f * wb; b[2] -= z * f * wb;
  }
}

/* İki doğru parçasının en yakın yerleri: [s, t] */
function yakin(A, B) {
  const d1 = [0, 1, 2].map(k => A.b[k] - A.a[k]), d2 = [0, 1, 2].map(k => B.b[k] - B.a[k]), r = [0, 1, 2].map(k => A.a[k] - B.a[k]);
  const nok = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], a = nok(d1, d1), e = nok(d2, d2), f = nok(d2, r), c = nok(d1, r), b = nok(d1, d2), den = a * e - b * b;
  let s = den > 1e-9 ? kis((b * f - c * e) / den, 0, 1) : .5, t = (b * s + f) / e;
  if (t < 0) { t = 0; s = kis(-c / a, 0, 1); } else if (t > 1) { t = 1; s = kis((b - c) / a, 0, 1); }
  return [s, t];
}

/* taneler: { a, b, r, bag: 'ust' | 'alt' | null, s, kuyruk? }. s: ip boyunca kopma yerinden uzaklık
   kutu: { x, y, z0, z1 } ekranın kenarları; yon: ipin çekildiği taraf; siddet 0-1 */
export function dagit({ taneler, ust, alt, h, kutu, yon, mod }) {
  const M = MOD[mod], K = { M, mod, kutu, t: 0, duvar: 0, uyku: 0, ust: Object.assign(ipParca(ust, true), { ust: kutu.y + 11.2, x: kutu.x - .45 }), alt: Object.assign(ipParca(alt, false), { x: kutu.x }), h, el: null, cisim: [] };
  // kopan ip çekildiği yönün tersine kamçı gibi savrulur
  for (const [q, y] of [[K.ust, 1], [K.alt, -1]]) q.n.forEach((n, i) => { const g = Math.exp(-i / 5) * .034; q.e[i][0] = n[0] + yon * g * R(.8, 1.1); q.e[i][1] = n[1] - y * g * .9; q.e[i][2] = n[2] - g * .5; });
  for (const q of taneler) {
    const c = { ...q, a: [...q.a], b: [...q.b], va: [0, 0, 0], vb: [0, 0, 0], boy: Math.hypot(...q.a.map((x, k) => x - q.b[k])), ivme: R(.86, 1), u: 0, yuv: 0, agir: q.agir || 1 };
    if (q.kuyruk) { c.k = q.kuyruk.map(x => x); c.vk = [0, 0, 0]; c.kb = Math.hypot(...c.k.map((x, k) => x - c.a[k])); }
    const yakinlik = Math.exp(-Math.abs(q.s) / 2.6);
    if (M.agir && Math.abs(q.s) < 7.5) {
      c.bag = null; const vx = -yon * R(1, 8) * yakinlik + R(-5.5, 5.5), vy = R(2, 11) + (q.s < 0 ? 5 : -1), vz = R(-2, 8);
      for (const [v, i] of [[c.va, 1], [c.vb, -1]]) { v[0] = vx + i * R(-3.5, 3.5); v[1] = vy + i * R(-3.5, 3.5); v[2] = vz + i * R(-3, 3); }
    } else if (c.bag === 'alt') { c.bag = null; for (const v of [c.va, c.vb]) { v[0] = -yon * yakinlik * R(1.5, 4) + R(-.9, .9); v[1] = -R(0, 1.5) * yakinlik; v[2] = R(-1.6, 1.6); } }
    K.cisim.push(c);
  }
  K.cisim.sort((p, q) => p.s - q.s); return K;
}

/* Kopan ipin üst parçasında s uzaklığındaki yer */
export function ipte(K, s) {
  const n = K.ust.n, u = s / K.h, i = kis(Math.floor(u), 0, n.length - 2), t = u - i, a = n[i], b = n[i + 1];
  return u > n.length - 1 ? [n.at(-1)[0], n.at(-1)[1] + s - K.h * (n.length - 1), n.at(-1)[2]] : [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
}

const it = (c, t, x, y, z) => { c.a[0] += x * (1 - t); c.a[1] += y * (1 - t); c.a[2] += z * (1 - t); c.b[0] += x * t; c.b[1] += y * t; c.b[2] += z * t; };
function altAdim(K, dt, vur) {
  const { kutu, M } = K, L = K.cisim; K.t += dt; ipAdim(K.ust, dt); if (K.t < 2.5) ipAdim(K.alt, dt);
  /* ipte kalanlar kayar, uçtan çıkan serbest kalır */
  let once = -9;
  for (const c of L) if (c.bag === 'ust') {
    c.u = Math.min(M.enHizli, c.u + M.ivme * c.ivme * dt); c.s = Math.max(c.s - c.u * dt, once + 1.0); once = c.s; const y = c.boy / 2, a = ipte(K, c.s - y), b = ipte(K, c.s + y);
    if (c.s < y) { const e = ipte(K, .05), f = ipte(K, .7), d = f.map((q, k) => (q - e[k]) / .65); for (let k = 0; k < 3; k++) { a[k] = e[k] + d[k] * (c.s - y); b[k] = e[k] + d[k] * (c.s + y); } }
    for (let k = 0; k < 3; k++) { c.va[k] = kis((a[k] - c.a[k]) / dt, -16, 16); c.vb[k] = kis((b[k] - c.b[k]) / dt, -16, 16); c.a[k] = a[k]; c.b[k] = b[k]; }
    if (c.s < -.3 || Math.min(c.a[1], c.b[1]) < kutu.y + c.r) { // uçtan çıktı ya da ipin üstündeyken yere değdi
       c.bag = null; const x = R(-1.7, 1.7), z = R(-1.5, 1.5), w = R(-2.4, 2.4); c.va[0] += x + w; c.vb[0] += x - w; c.va[2] += z; c.vb[2] += z; }
  }
  const S = L.filter(c => !c.bag), z1 = M.agir ? kutu.z1 + 4.2 * kis(1.9 - K.t, 0, 1) : kutu.z1, son = Math.exp(-dt * (K.t > 5 ? 3 : .25));
  for (const c of S) { c.ea = [...c.a]; c.eb = [...c.b]; for (const [q, v] of [[c.a, c.va], [c.b, c.vb]]) { v[1] -= YER * dt; for (let k = 0; k < 3; k++) { v[k] *= son; q[k] += v[k] * dt; } } if (c.k) { c.ek = [...c.k]; c.vk[1] -= YER * dt; for (let k = 0; k < 3; k++) { c.vk[k] *= Math.exp(-dt * 1.5); c.k[k] += c.vk[k] * dt; } } c.deg = 0; }
  for (let t = 0; t < 3; t++) {
    for (const c of S) {
      if (Math.abs(c.b[0] - c.a[0]) + Math.abs(c.b[1] - c.a[1]) + Math.abs(c.b[2] - c.a[2]) < .02) { c.a[0] -= .1; c.b[0] += .1; c.b[2] += .05; } // köşede iki ucu üst üste binen tane açılır
      const x = c.b[0] - c.a[0], y = c.b[1] - c.a[1], z = c.b[2] - c.a[2], u = Math.hypot(x, y, z) || 1e-6, f = (u - c.boy) / u / 2; for (const [q, i] of [[c.a, 1], [c.b, -1]]) { q[0] += i * x * f; q[1] += i * y * f; q[2] += i * z * f; }
      if (c.k) { const d = c.k.map((q, k) => q - c.a[k]), m = Math.hypot(...d) || 1e-6, g = (m - c.kb) / m * (m > c.kb ? 1 : .04); for (let k = 0; k < 3; k++) { c.k[k] -= d[k] * g * .85; c.a[k] += d[k] * g * .15; } c.k[1] = Math.max(c.k[1], kutu.y + .16); c.k[0] = kis(c.k[0], -kutu.x + .2, kutu.x - .2); c.k[2] = kis(c.k[2], kutu.z0, kutu.z1); }
    }
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const A = S[i], B = S[j], m = A.r + B.r, u = m + (A.boy + B.boy) / 2; if (Math.abs(A.a[1] + A.b[1] - B.a[1] - B.b[1]) > 2 * u || Math.abs(A.a[0] + A.b[0] - B.a[0] - B.b[0]) > 2 * u || Math.abs(A.a[2] + A.b[2] - B.a[2] - B.b[2]) > 2 * u) continue;
      const [s, q] = yakin(A, B), d = [0, 1, 2].map(k => A.a[k] + (A.b[k] - A.a[k]) * s - B.a[k] - (B.b[k] - B.a[k]) * q); let l = Math.hypot(...d); if (l >= m) continue; if (l < 1e-5) { d[2] = 1e-3; l = 1e-3; }
      const f = (m - l) / l, wa = B.agir / (A.agir + B.agir), wb = 1 - wa, ka = 1 / ((1 - s) ** 2 + s * s), kb = 1 / ((1 - q) ** 2 + q * q); it(A, s, d[0] * f * wa * ka, d[1] * f * wa * ka, d[2] * f * wa * ka); it(B, q, -d[0] * f * wb * kb, -d[1] * f * wb * kb, -d[2] * f * wb * kb);
      A.deg |= 2; B.deg |= 2; if (!t) { const h = Math.abs((A.va[0] - B.va[0]) * d[0] + (A.va[1] - B.va[1]) * d[1] + (A.va[2] - B.va[2]) * d[2]) / l; if (h > 2.4) vur(h * .55); }
    }
    if (K.el) for (const c of S) { const mx = (c.a[0] + c.b[0]) / 2, my = (c.a[1] + c.b[1]) / 2, x = mx - K.el.x, y = my - K.el.y, l = Math.hypot(x, y) || .01, m = .42 + c.r; if (l < m) { const f = Math.min(.012, (m - l) * .2) / l; c.deg |= 16; it(c, .5, x * f, y * f, 0); } }
    for (const c of S) for (const [q, v] of [[c.a, c.va], [c.b, c.vb]]) {
      if (q[1] < kutu.y + c.r) { q[1] = kutu.y + c.r; c.deg |= 1; } if (Math.abs(q[0]) > kutu.x - c.r) { q[0] = Math.sign(q[0]) * (kutu.x - c.r); c.deg |= 4; }
      if (q[2] < kutu.z0) { q[2] = kutu.z0; c.deg |= 8; } if (q[2] > z1) { q[2] = z1; c.deg |= 8; }
    }
  }
  let en = 0;
  for (const c of S) {
    let hiz = 0; for (const [q, e, v] of [[c.a, c.ea, c.va], [c.b, c.eb, c.vb]]) {
      const ox = v[0], oy = v[1], oz = v[2]; for (let k = 0; k < 3; k++) v[k] = (q[k] - e[k]) / dt;
      if (oy < -1.6 && q[1] <= kutu.y + c.r + 1e-6) { v[1] = -oy * .34; vur(-oy); } if (Math.abs(ox) > 1 && Math.abs(q[0]) >= kutu.x - c.r - 1e-6) { v[0] = -ox * .45; vur(Math.abs(ox) * .8); } if (q[2] <= kutu.z0 && oz < -.5 || q[2] >= z1 && oz > .5) v[2] = -oz * .3;
      if (c.deg & 1) { v[0] *= .985; v[2] *= .985; } if (c.deg & 2) { v[0] *= .992; v[1] *= .996; v[2] *= .992; } const enc = K.el ? 7 : 26; for (let k = 0; k < 3; k++) v[k] = kis(v[k], -enc, enc); hiz = Math.max(hiz, Math.hypot(...v));
    }
    if (c.k) for (let k = 0; k < 3; k++) c.vk[k] = kis((c.k[k] - c.ek[k]) / dt, -20, 20) * .996;
    en = Math.max(en, hiz); if (c.deg) { const x = c.b[0] - c.a[0], y = c.b[1] - c.a[1], z = c.b[2] - c.a[2], l = Math.hypot(x, z) || 1, v = (c.va[0] + c.vb[0]) / 2 * z / l - (c.va[2] + c.vb[2]) / 2 * x / l; c.yuv += v / c.r * dt * (1 - Math.abs(y) / c.boy); }
  }
  const bagli = S.length < L.length; K.uyku = !bagli && !K.el && (en < .55 || K.t > 9) && K.t > 1 ? K.uyku + dt : 0;
}
/* Bir kare. vur(h): çarpma, h hız. Hareket sürüyorsa true */
export function ilerle(K, sn, vur) {
  if (K.uyku > .5 && !K.el) return false; K.duvar += sn; const w = K.duvar, o = K.M.agir ? w < .05 ? 1 : w < .95 ? .15 : Math.min(1, .15 + (w - .95) * 2.1) : 1; K.oran = o;
  let k = Math.min(.034, sn) * o; const n = Math.max(1, Math.ceil(k / .0042)); for (let i = 0; i < n; i++) altAdim(K, k / n, vur); return true;
}
