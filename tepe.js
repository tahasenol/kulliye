// Yedi tepe: biten her külliye bir tepede kalır. Bugün'ün ufkunda küçük, tek ekranda yedisi birden, dokununca biri tam ekranda.
// Yapıları sahne.js çizer, tepeler ve mahalle burada düz tuvale konur. Veri app.js'ten gelir: her tepe { n, durum, tema, o, yil, ad, ... }
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d')]; };
const kis = x => Math.max(0, Math.min(1, x)), onalti = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), kat = (a, b, p) => { const x = onalti(a), y = onalti(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, '0')).join(''); }, ren = (c, a) => c + Math.round(kis(a) * 255).toString(16).padStart(2, '0');

/* ---------- renkler: vaktin ışığı ve temanın zemini ---------- */
const KOYU = { gece: '#34427a', sabah: '#5b4c76', gunduz: '#3a5f63', ikindi: '#5f5a42', aksam: '#5a3b6a' }, ACIK = { gece: '#7f8cc4', sabah: '#c2a7b4', gunduz: '#8db08d', ikindi: '#c0ab78', aksam: '#bb8a96' };
/* sıra 0 en uzak, 3 en yakın: uzaktaki havaya, yakındaki sayfanın zeminine karışır */
function palet(T, gok, kar) {
  const a = T.acik, isikli = gok === 'gece' ? .55 : gok === 'aksam' ? .42 : gok === 'sabah' ? .14 : 0, gece = gok === 'gece', T0 = (a ? ACIK : KOYU)[gok], t = kar ? kat(T0, a ? '#ffffff' : '#9fb0d6', a ? .55 : .3) : T0, son = a ? T.bg : kat(T.bg, '#05070f', .6);
  return { isikli, gece, a, kenar: a ? '#ffffff' : kat(t, '#ffffff', .4), hava: a ? '#ffffff' : kat(t, '#8ea0e0', .3), golge: a ? '#3a4460' : '#05080f', cam: a && !gece ? '#ffd58a' : '#ffc873', cam2: '#f2a95a',
    ust: j => kat(t, a ? T.bg : son, a ? [.5, .34, .2, .08][j] : [0, .18, .36, .5][j]), alt: j => kat(t, son, a ? [.74, .66, .6, 1][j] : [.62, .74, .85, 1][j]), son,
    duvar: v => gece && !a ? `rgb(${34 + 12 * v},${43 + 13 * v},${74 + 18 * v})` : kat(t, a ? '#fbf4e6' : '#d8cbb4', a ? .6 + .3 * v : .22 + .16 * v), yan: v => gece && !a ? `rgb(${22 + 8 * v},${28 + 9 * v},${52 + 12 * v})` : kat(t, a ? '#cdbfa8' : '#2b2a33', .55), cati: v => { const c = gece && !a ? kat('#32304a', '#403c58', v) : kat(t, a ? '#b8694c' : '#8a5646', a ? .5 + .25 * v : .5 + .2 * v); return kar ? kat(c, a ? '#ffffff' : '#c4d0ea', .72) : c; },
    agac: v => { const c = gece && !a ? kat('#0d1f27', '#10262b', v) : kat(t, a ? '#4f7a52' : '#16302a', .62 + .2 * v); return kar ? kat(c, '#c4d0ea', .3) : c; } };
}

/* ---------- tepe ve mahalle ---------- */
/* t: [x, y, r, eg]. Yapının oturduğu yerde düz, aralarda alçalan yumuşak sırt */
const sirt = (tepeler, S, olc, dus) => { const k = 7 * S * olc; return X => -k * Math.log(tepeler.reduce((m, t) => m + Math.exp(-(t[1] - t[2] * Math.sin(t[3]) * .9 + dus * olc * S * (1 - 1 / (1 + (Math.max(0, Math.abs(X - t[0]) - t[2] * .8) / (t[2] * .85)) ** 2)) * 1.25) / k), 0)); };
function sira(x, W, S, tepeler, p, j, { taban, ev, olc, dus = 90, y = sirt(tepeler, S, olc, dus), sonsuz, toh = 7 + j }) {
  const R = (a = 0, b = 1) => { toh = (Math.imul(toh, 1664525) + 1013904223) >>> 0; return a + (b - a) * toh / 4294967296; }, y0 = Math.min(...tepeler.map(t => y(t[0]))), H = x.canvas.height + 1e4, n = Math.round(420 * ev), l = [], g = x.createLinearGradient(0, y0, 0, taban);
  if (sonsuz) { g.addColorStop(0, p.ust(j)); g.addColorStop(.35, ren(p.ust(j), .75)); g.addColorStop(1, ren(p.ust(j), 0)); } else { g.addColorStop(0, p.ust(j)); g.addColorStop(1, p.alt(j)); }
  x.fillStyle = g; x.beginPath(); x.moveTo(-5, H); for (let X = -5; X <= W + 5; X += 3) x.lineTo(X, y(X)); x.lineTo(W + 5, H); x.fill(); x.lineWidth = 1.2 * S * olc; x.strokeStyle = ren(p.kenar, p.a ? .7 : .38); x.beginPath(); for (let X = -5; X <= W + 5; X += 3) x.lineTo(X, y(X)); x.stroke();
  for (let i = 0; i < n * 6 && l.length < n; i++) { const X = R(0, W), Y = y(X) + R(.03, 1) ** 1.5 * (taban - y0) * .82; if (!tepeler.some(t => ((X - t[0]) / (t[2] * 1.1)) ** 2 + ((Y - t[1]) / (t[2] * (Math.sin(t[3]) + .1))) ** 2 < 1)) l.push([X, Y]); }
  for (const [X, Y] of l.sort((a, b) => a[1] - b[1])) {
    const k = S * olc * R(.8, 1.25), c = R(), v = R(); x.globalAlpha = 1 - (sonsuz ? 1 : .75) * kis((Y - y0) / (taban - y0));
    if (c < .34) { x.fillStyle = p.agac(v); x.beginPath(); if (c < .16) x.ellipse(X, Y - 5 * k, 1.6 * k, 6 * k, 0, 0, 7); else x.ellipse(X, Y - 2.4 * k, R(3, 5.5) * k, R(2.4, 3.8) * k, 0, 0, 7); x.fill(); continue; }
    const w = 7 * k * R(.8, 1.3), h = 5.5 * k * R(.8, 1.3), s = w * .42; x.fillStyle = p.duvar(v); x.fillRect(X - w / 2, Y - h, s, h); x.fillStyle = p.yan(v); x.fillRect(X - w / 2 + s, Y - h, w - s, h); x.fillStyle = p.cati(v); x.beginPath(); x.moveTo(X - w * .58, Y - h); x.lineTo(X - w * .36, Y - h - 2.1 * k); x.lineTo(X + w * .3, Y - h - 2.1 * k); x.lineTo(X + w * .58, Y - h); x.fill();
    if (R() < p.isikli) { x.fillStyle = p.cam; x.fillRect(X - w * .3, Y - h * .68, 1.5 * k, 1.9 * k); } if (R() < p.isikli * .55) { x.fillStyle = p.cam2; x.fillRect(X + w * .12, Y - h * .68, 1.4 * k, 1.9 * k); }
  } x.globalAlpha = 1; return y;
}
const sis = (x, W, p, y0, y1, a) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, ren(p.hava, 0)); g.addColorStop(1, ren(p.hava, a)); x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0); };

/* ---------- yapılar: her biri bir kez çizilip saklanır ---------- */
let ciz = null; export const cizer = f => { ciz = f; };
const binalar = new Map(), oran = new Map(); export const unut = () => binalar.clear();
/* Tepedeki yapının büyüklüğü: ilk yapılar külliyeden küçük durur */
const BOY = [.6, .72, .84, .92, 1, .84];
function bina(v, r, eg, gok, kar) {
  const { tema: T, o } = v, no = o.i, k = [no, o.P, T.su, no === 3 && T.eser].join(); if (!oran.has(k)) { const y = ciz(tuval(1, 1)[0], T, { ...o, konan: 0, eg, boy: [112, 125], ust: 4, saydam: true, yalin: true }); if (!y) return null; oran.set(k, y.r / 100); }
  const en = Math.round(r * BOY[no] / oran.get(k)), a = [k, o.konan, en, eg, gok, kar, v.yon, o.sus, o.avlu, T.ad, T.acik].join('|'); let b = binalar.get(a); if (b) return b;
  const [c] = tuval(1, 1), y = ciz(c, T, { ...o, eg, gok, kar, yon: v.yon, boy: [Math.round(en * 1.12), Math.round(en * 1.25)], ust: 4, saydam: true, yalin: true, isik: v.durum === 'bitti' && gok !== 'gunduz' && gok !== 'ikindi' ? 1 : undefined }); if (!y) return null; if (binalar.size > 40) binalar.delete(binalar.keys().next().value); b = { c, ...y }; binalar.set(a, b); return b;
}
/* sol: uzaklık; yapı havanın rengine karışır */
function oturt(x, v, [X, Y, r, eg], p, gok, kar, sol = 0) {
  const q = bina(v, r, eg, gok, kar); if (!q) return; if (v.durum === 'bitti' && p.isikli > .2) { const h = x.createRadialGradient(X, Y - r * .35, 0, X, Y - r * .35, r * 1.5); h.addColorStop(0, p.a ? 'rgba(255,214,150,.4)' : 'rgba(255,186,104,.20)'); h.addColorStop(1, p.a ? 'rgba(255,214,150,0)' : 'rgba(255,186,104,0)'); x.fillStyle = h; x.fillRect(X - r * 1.6, Y - r * 2, r * 3.2, r * 3.2); }
  if (v.durum !== 'bos') golge(x, X, Y, r * BOY[v.o.i], eg, p); const [c, y] = tuval(q.c.width, q.c.height); y.drawImage(q.c, 0, 0); if (sol) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = ren(p.a ? p.hava : kat(p.ust(0), '#000000', .55), sol); y.fillRect(0, 0, c.width, c.height); } x.globalAlpha = v.durum === 'bos' ? .6 : 1; x.drawImage(c, X - q.x, Y - q.y); x.globalAlpha = 1;
}
const golge = (x, X, Y, r, eg, p) => { x.fillStyle = ren(p.golge, p.a ? .16 : .42); x.beginPath(); x.ellipse(X + r * .06, Y + r * .03, r * .97, r * Math.sin(eg) * .97, 0, 0, 7); x.fill(); };

/* ---------- Bugün'ün ufku ---------- */
/* Biten tepeler süren yapının iki yanında; en eskisi en dışta. Çizilen şeridin y0 satırı, yapının oturduğu dairenin arka kenarına gelir */
const UFUK = [[.09, 27], [.915, 27], [.235, 24], [.785, 25], [.345, 19], [.665, 19]];
export function ufuk(w, S, T, gok, kar, bitenler) {
  const W = Math.round(w * S), y0 = 74 * S, [c, x] = tuval(W, 170 * S), p = palet(T, gok, kar), l = UFUK.map(([X, r], j) => [X * W, y0 + (bitenler[j] ? 0 : 9 * S), r * S, .08]); sis(x, W, p, y0 - 50 * S, y0 + 10 * S, .09);
  sira(x, W, S, l, p, 0, { taban: 160 * S, ev: .62, olc: .42, dus: 50, sonsuz: true }); return { c, y0, S, boya: j => oturt(x, bitenler[j], l[j], p, gok, kar, .28), n: bitenler.length };
}

/* ---------- pencere ---------- */
/* Yer: [x, y, r, eg, sıra], 402 x 874 ekrana göre. Süren tepe hep önde, ötekiler eskiden yeniye arkadan öne dizilir */
const YER = [[112, 292, 56, .11, 0], [292, 276, 56, .11, 0], [92, 418, 72, .14, 1], [303, 404, 72, .14, 1], [104, 560, 88, .17, 2], [308, 548, 84, .17, 2]], ON = [201, 720, 138, .23, 3];
const SIRA = [{ taban: 400, ev: .8, olc: .5, sol: .3 }, { taban: 545, ev: .75, olc: .64, sol: .16 }, { taban: 720, ev: .7, olc: .78, sol: .05 }, { taban: 860, ev: .32, olc: .95, dus: 70, sol: 0 }], YAK = [.52, .35, .17, 0];
const YON = [.62, .95, .62, .35, .75, .5, .85];
/* v: { al(g): { tepeler: 7 tepe, on: öndeki, baslik, alt, ilk, son, ciz, pay }, tema(), gok(), kar(), goky(x, w, h) } */
export function tepeKur(d, v) {
  const $ = s => d.querySelector(s), az = () => matchMedia('(prefers-reduced-motion:reduce)').matches, genel = $('.genel'), dunya = $('.dunya'), detay = $('.detay'), serit = $('.sayfalar'); let L = null, g = 0, is = 0, n = 0, zam = 0, W = 0, H = 0, S = 1, yer = [], acik = 'genel';
  const olcu = () => { W = $('.sahne').clientWidth; H = $('.sahne').clientHeight; S = Math.min(3, Math.max(2, devicePixelRatio || 1)); }, sirayla = l => { const ben = ++is, f = () => { if (ben !== is || !d.open || !l.length) return; l.shift()(); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const yon = {}, tep = j => ({ ...L.tepeler[j], yon: v.tema().duz ? .62 : yon[L.tepeler[j].n] ?? YON[L.tepeler[j].n % 7] });
  /* Kısa ekranda gökyüzü kısalır, sıralar yaklaşır; uzun ekranda açılır */
  function genelCiz() {
    const T = v.tema(), gok = v.gok(), kar = v.kar(), p = palet(T, gok, kar), s = W / 402, fark = 874 * s - H, Y = (y, j) => y * s - fark + fark * YAK[j]; let q = 0; yer = L.tepeler.map((_, j) => { const [x, y, r, eg, k] = j === L.on ? ON : YER[q++]; return [x * s, Y(y, k), r * s, eg, k]; });
    const sr = SIRA.map((o, k) => { const t = yer.filter(y => y[4] === k).map(y => y.map((a, i) => i < 3 ? a * S : a)); return { ...o, t, taban: Y(o.taban, k) * S, S: S * s, y: sirt(t, S * s, o.olc, o.dus || 90) }; }), W2 = Math.round(W * S), tuvaller = [], is2 = [];
    { const [c, x] = tuval(W2, Math.max(...Array.from({ length: 40 }, (_, i) => sr[0].y(i / 39 * W2))) + 12 * S); x.fillStyle = T.bg; x.fillRect(0, 0, c.width, c.height); v.goky(x, W2, Math.round(Math.min(560 * s, H * .7) * S)); sis(x, W2, p, 110 * s * S, sr[0].t[0][1] + 40 * S, p.a ? .3 : .16); tuvaller.push([c, 0]); }
    sr.forEach((o, k) => { const ust = Math.max(0, Math.floor(Math.min(...o.t.map(t => t[1] - t[2] * 2.1)))), alt = k < 3 ? Math.min(H * S, Math.max(...Array.from({ length: 40 }, (_, i) => sr[k + 1].y(i / 39 * W2))) + 14 * S) : H * S, [c, x] = tuval(W2, alt - ust); x.translate(0, -ust); sira(x, W2, o.S, o.t, p, k, { taban: o.taban, ev: o.ev, olc: o.olc, dus: o.dus, y: o.y }); if (k < 3) sis(x, W2, p, o.taban - 60 * S, o.taban + 20 * S, .06); tuvaller.push([c, ust]); L.tepeler.forEach((_, j) => { if (yer[j][4] === k) is2.unshift(() => oturt(x, tep(j), yer[j].map((a, i) => i < 3 ? a * S : a), p, gok, kar, o.sol)); }); });
    dunya.replaceChildren(...tuvaller.map(([c, u]) => { c.style.cssText = `top:${u / S}px;width:${c.width / S}px;height:${c.height / S}px`; return c; }), ...L.tepeler.map((t, j) => { const b = document.createElement('button'), [x, y, r] = yer[j]; b.dataset.j = j; b.className = t.durum; b.setAttribute('aria-label', `${t.sira} tepe, ${t.etiket || 'boş'}`); b.style.cssText = `left:${x - r * 1.05}px;top:${y - r}px;width:${r * 2.1}px;height:${r * 1.45}px`; if (t.etiket) b.innerHTML = `<span>${t.etiket}</span>`; return b; })); sirayla(is2);
    $('.gbas h1').textContent = L.baslik; $('.gbas p').textContent = L.alt; $('.galt b').textContent = L.isAd; $('.galt em').textContent = L.isKalan; $('.galt .cz').innerHTML = L.tepeler.map(t => `<i><u style="width:${t.yuzde}%"></u></i>`).join(''); $('.gonce').hidden = !L.ilkVar; $('.gsonra').hidden = !L.sonVar;
  }

  /* ---------- tek tepe: üç sayfa döner, ortadaki ekrandadır ---------- */
  const sy = Array.from({ length: 3 }, () => { const e = document.createElement('div'); e.className = 'sayfa'; e.innerHTML = '<canvas class="fon"></canvas><canvas class="bina"></canvas><div class="kit"></div>'; serit.append(e); return { e, j: -1, fon: e.children[0], bina: e.children[1], kit: e.children[2], yer: null }; });
  const EG = .25, binaCiz = (s, enD) => { const t = tep(s.j); s.yer = ciz(s.bina, t.tema, { ...t.o, eg: EG, gok: v.gok(), kar: v.kar(), yon: t.yon, ust: 6, saydam: true, yalin: true, enD, isik: t.durum === 'bitti' && ['gece', 'aksam', 'sabah'].includes(v.gok()) ? 1 : undefined }); };
  function sayfaCiz(s, j) {
    s.j = j; s.e.hidden = j < 0 || j > 6; if (s.e.hidden) return; const t = L.tepeler[j]; s.kit.className = 'kit ' + t.durum; s.kit.innerHTML = t.kitabe; s.e.setAttribute('aria-hidden', j !== n); const K = s.kit.offsetHeight + 104; s.bina.style.height = Math.max(120, H - 84 - K - Math.max(0, H - 700) * .22) + 'px'; binaCiz(s, Math.min(3, S)); if (!s.yer) return;
    const D = s.bina.width / s.bina.clientWidth, c = s.fon; c.width = Math.round(W * S); c.height = Math.round(H * S); tekFon(c.getContext('2d'), j, [s.yer.x / D * S, (s.yer.y / D + 84) * S, s.yer.r / D * S, EG], S * W / 402, v.tema(), v.gok(), v.goky);
  }
  function tekFon(x, j, m, s, T, gok, goky) {
    const w = x.canvas.width, h = x.canvas.height, kar = v.kar(), p = palet(T, gok, kar), ufY = m[1] - m[2] * .5, kom = [j - 1, j + 1].filter(q => q >= 0 && q < 7), kt = [[34 * s, ufY, 50 * s, .1], [w - 34 * s, ufY - 8 * s, 50 * s, .1]]; x.fillStyle = T.bg; x.fillRect(0, 0, w, h); goky(x, w, Math.round((ufY + 70 * s) / .8)); sis(x, w, p, ufY - 280 * s, ufY + 80 * s, p.a ? .3 : .2);
    sira(x, w, s, kt, p, 0, { taban: ufY + 156 * s, ev: .7, olc: .5, dus: 60, toh: 20 + j }); for (const q of kom) oturt(x, { ...tep(q), tema: tep(q).tema }, kt[q < j ? 0 : 1], p, gok, kar, .34); sis(x, w, p, ufY + 10 * s, m[1] + 30 * s, .1); m = [...m]; sira(x, w, s, [m], p, 2, { taban: Math.min(h, m[1] + 262 * s), ev: .5, olc: 1.05, dus: 60, toh: 40 + j }); const b = x.createLinearGradient(0, m[1] + 60 * s, 0, Math.min(h, m[1] + 290 * s)); b.addColorStop(0, ren(p.son, 0)); b.addColorStop(1, p.son); x.fillStyle = b; x.fillRect(0, m[1] + 60 * s, w, h); if (L.tepeler[j].durum !== 'bos') golge(x, m[0], m[1], m[2] * .96, EG, p);
  }
  const yerles = (dx = 0, gec = 0) => { for (const s of sy) { s.e.style.transition = gec ? `transform ${gec}ms cubic-bezier(.22,1,.36,1)` : 'none'; s.e.style.transform = `translate3d(${(s.j - n) * W + dx}px,0,0)`; } };
  function bilgi() { const t = L.tepeler[n]; $('.dbas h1').textContent = `${t.sira} tepe`; $('.paylas').hidden = t.durum !== 'bitti'; $('.once').style.visibility = n ? '' : 'hidden'; $('.sonra').style.visibility = n < 6 ? '' : 'hidden'; $('.nok').innerHTML = L.tepeler.map((t, j) => `<button data-j="${j}" aria-label="${t.sira} tepe" aria-current="${j === n}"></button>`).join(''); for (const s of sy) s.e.setAttribute('aria-hidden', s.j !== n); }
  const komsular = () => { const l = []; for (const j of [n + 1, n - 1]) if (!sy.some(s => s.j === j)) { const bosta = sy.find(s => Math.abs(s.j - n) > 1 || s.j < 0 || s.j > 6) || sy.find(s => s.j !== n && !l.some(q => q.s === s)); if (bosta) { bosta.j = j; l.push({ s: bosta, f: () => { sayfaCiz(bosta, j); yerles(); } }); } } sirayla(l.map(q => q.f)); };
  function goster(j) { n = j; const s = sy[1]; sy[0].j = sy[2].j = -1; sy[0].e.hidden = sy[2].e.hidden = true; sayfaCiz(s, j); yerles(); bilgi(); }
  function git(j) { j = Math.max(0, Math.min(6, j)); if (j === n) return yerles(0, 320); clearTimeout(zam); is++; const uzak = Math.abs(j - n) > 1; let s = sy.find(q => q.j === j); if (!s || uzak || !s.yer) { s = sy.find(q => q.j !== n); sayfaCiz(s, j); } if (uzak) { s.e.style.transition = 'none'; s.e.style.transform = `translate3d(${(j > n ? 1 : -1) * W}px,0,0)`; for (const q of sy) if (q !== s && q.j !== n) { q.j = -1; q.e.hidden = true; } s.e.offsetWidth; const eski = sy.find(q => q.j === n), yn = j > n ? -1 : 1, t = az() ? 'none' : 'transform 360ms cubic-bezier(.22,1,.36,1)'; n = j; s.e.style.transition = t; s.e.style.transform = 'none'; if (eski) { eski.e.style.transition = t; eski.e.style.transform = `translate3d(${yn * W}px,0,0)`; } } else { s.e.offsetWidth; n = j; yerles(0, az() ? 0 : 360); } bilgi(); v.ses(); zam = setTimeout(() => { for (const q of sy) if (Math.abs(q.j - n) > 1) { q.j = -1; q.e.hidden = true; } komsular(); }, az() ? 0 : 380); }
  /* Parmak yapının üstündeyse yapıyı döndürür, başka yerdeyse komşu tepeye geçirir */
  { let t = null, ist = 0; serit.onpointerdown = e => { if (!e.isPrimary || e.button || t) return; const s = sy.find(q => q.j === n), r = s?.bina.getBoundingClientRect(), D = s?.bina.width / r?.width; let don = false; if (s?.yer && !v.tema().duz) { const q = s.yer, X = (e.clientX - r.left) * D, Y = (e.clientY - r.top) * D; don = Math.abs(X - q.x) < q.r * .92 && Y > q.y - q.r * 1.25 && Y < q.y + q.r * .3; } t = { id: e.pointerId, x0: e.clientX, x: e.clientX, z: e.timeStamp, h: 0, don, s }; try { serit.setPointerCapture(e.pointerId); } catch {} };
    serit.onpointermove = e => { if (!t || e.pointerId !== t.id) return; const dx = e.clientX - t.x; t.h = .6 * t.h + .4 * dx / Math.max(1, e.timeStamp - t.z); t.x = e.clientX; t.z = e.timeStamp; if (t.don) { const k = L.tepeler[n].n; yon[k] = (yon[k] ?? YON[k % 7]) - dx * .009; const s = t.s; ist ||= requestAnimationFrame(() => { ist = 0; if (s.j === n) binaCiz(s, 2); }); } else { let X = e.clientX - t.x0; if ((n === 0 && X > 0) || (n === 6 && X < 0)) X *= .3; yerles(X); } };
    serit.onpointerup = serit.onpointercancel = e => { if (!t || e.pointerId !== t.id) return; const q = t, X = e.clientX - q.x0; t = null; if (q.don) return void requestAnimationFrame(() => { if (q.s.j === n && d.open) binaCiz(q.s, Math.min(3, S)); }); const yn = Math.abs(X) > W * .28 || Math.abs(q.h) > .45 && Math.abs(X) > 24 ? (X < 0 ? 1 : -1) : 0; if (yn && n + yn >= 0 && n + yn < 7) git(n + yn); else yerles(0, az() ? 0 : 320); }; }
  const sec = k => { acik = k; genel.inert = k !== 'genel'; detay.inert = k !== 'detay'; }, don = () => { dunya.style.transition = 'none'; dunya.style.transform = ''; };
  dunya.onclick = e => { const b = e.target.closest('button'); if (!b || acik !== 'genel') return; const j = +b.dataset.j, [x, y, r] = yer[j]; clearTimeout(zam); v.ses(); if (!az()) { dunya.style.transformOrigin = `${x}px ${y}px`; dunya.style.transition = 'transform .5s cubic-bezier(.4,0,.2,1)'; dunya.style.transform = `translate(${W / 2 - x}px,${H * .55 - y}px) scale(${W * .445 / r})`; } const t0 = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => { is++; goster(j); zam = setTimeout(() => { sec('detay'); zam = setTimeout(() => { don(); komsular(); }, 420); }, az() ? 0 : Math.max(0, 300 - (performance.now() - t0))); })); };
  const genele = () => { clearTimeout(zam); don(); genelCiz(); sec('genel'); v.ses(); };
  $('.nok').onclick = e => { const j = e.target.closest('button')?.dataset.j; if (j) git(+j); }; $('.once').onclick = () => git(n - 1); $('.sonra').onclick = () => git(n + 1); $('.geri').onclick = genele; $('.kapat').onclick = () => d.close();
  const grup = k => { g += k; L = v.al(g); don(); genelCiz(); v.ses(); }; $('.gonce').onclick = () => grup(-1); $('.gsonra').onclick = () => grup(1);
  d.addEventListener('cancel', e => { if (acik === 'detay') { e.preventDefault(); genele(); } }); d.addEventListener('keydown', e => { if (acik === 'detay' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); git(n + (e.key === 'ArrowRight' ? 1 : -1)); } });
  d.addEventListener('close', () => { is++; clearTimeout(zam); don(); dunya.replaceChildren(); for (const s of sy) { s.j = -1; s.yer = null; s.fon.width = s.bina.width = 1; s.e.hidden = true; } });
  let bz = 0; addEventListener('resize', () => { if (!d.open) return; clearTimeout(bz); bz = setTimeout(() => { if (!d.open) return; const w = W, h = H; olcu(); if (w === W && h === H) return; if (acik === 'genel') genelCiz(); else { goster(n); komsular(); } }, 160); });
  /* Paylaşılacak resim: tepe gece, altında kitabesi */
  $('.paylas').onclick = () => { const t = L.tepeler[n], T = v.gece(), w = 1080, h = 1350, s = 2.3, [c, x] = tuval(w, h), [a] = tuval(1, 1), F = '"Inter Tight",sans-serif', o = tep(n), y = ciz(a, v.tepeTema(T, t.n), { ...o.o, eg: EG, gok: 'gece', yon: o.yon, ust: 10, saydam: true, yalin: true, isik: 1, boy: [w, 870] }); if (!y) return; tekFon(x, n, [y.x, y.y + 130, y.r, EG], s, T, 'gece', v.geceGok); x.drawImage(a, 0, 130); x.textAlign = 'left'; x.fillStyle = '#f5f5f7'; x.font = `650 76px ${F}`; x.fillText(`${t.sira} tepe`, 72, 132);
    const X = 150, Y = 1062, G = w - 300, Z = 212, m = x.createLinearGradient(X, Y, X + G, Y + Z); m.addColorStop(0, '#efe6d2'); m.addColorStop(1, '#d3c4a2'); x.fillStyle = m; x.beginPath(); x.roundRect(X, Y, G, Z, 14); x.fill(); x.strokeStyle = '#8c764a'; x.lineWidth = 3; x.strokeRect(X + 13, Y + 13, G - 26, Z - 26); x.textAlign = 'center'; const l = [t.kAd, ...t.satir]; l.forEach((q, i) => { x.fillStyle = i ? '#51452c' : '#2b2417'; x.font = `${i ? 500 : 650} ${i ? 34 : 50}px ${F}`; x.fillText(q, w / 2, Y + Z / 2 + (i - (l.length - 1) / 2) * 54 + 14, G - 60); }); x.fillStyle = '#b4b4be'; x.font = `600 32px ${F}`; x.fillText('Külliye', w / 2, 1322); v.paylas(c); };
  return { ac(tepe) { if (d.open) return; g = 0; L = v.al(null); g = L.g; d.showModal(); olcu(); don(); sec('genel'); genelCiz(); if (tepe !== undefined) { const j = L.tepeler.findIndex(t => t.n === tepe); if (j >= 0) { goster(j); sec('detay'); komsular(); } } }, yenile() { if (d.open && acik === 'genel') { L = v.al(g); genelCiz(); } } };
}
