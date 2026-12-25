// Külliye tanıtım filmi. Her kare, filmin saniyesinden hesaplanır: kare(t).
import * as THREE from 'three';
import { sahneKur, an } from './sahne3b.js';
import { muhur, kademe, KADEME } from '/app/muhur.js';
import { TEMA, V } from '/app/veri.js';
const el = (h, p) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; p?.append(e); return e; };
document.body.append(el('<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8b0a0"/><stop offset=".14" stop-color="#5a554c"/><stop offset=".5" stop-color="#3d3a34"/><stop offset=".84" stop-color="#6b665b"/><stop offset="1" stop-color="#cfc6b4"/></linearGradient></defs></svg>'));
const FILM = document.getElementById('film'), kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); }, kar = (a, b, u) => a + (b - a) * u;
const E = { io: u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, o: u => 1 - (1 - u) ** 4, i: u => u ** 3, d: u => u, s: u => u * u * (3 - 2 * u), oi: u => 1 - (1 - u) ** 2.2 };
/* anahtar kareler: [[t,{...},yumuşatma],...] */
const kf = (t, l) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) { const [a, A] = l[i - 1], [b, B, e = 'io'] = l[i], u = E[e]((t - a) / (b - a)); return Object.fromEntries(Object.keys(A).map(k => [k, kar(A[k], B[k] ?? A[k], u)])); } return l.at(-1)[1]; };

/* ---------- örnek kayıtlar ---------- */
window.VAKIT = await (await fetch('vakit.json')).json(); window.ILCE = [{ IlceAdi: 'İSTANBUL', IlceID: '9541' }, { IlceAdi: 'ÜSKÜDAR', IlceID: '9560' }, { IlceAdi: 'KADIKÖY', IlceID: '9551' }];
const BUGUN = '2026-12-27', gun = n => new Date(Date.parse(BUGUN + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10), an0 = (s, k = BUGUN) => Date.parse(`${k}T${s}:00+03:00`);
const vakitler = JSON.stringify({ yer: 'İstanbul/9541', gunler: Object.fromEntries(VAKIT.map(d => { const [a, b, c] = d.MiladiTarihKisa.split('.'); return [`${c}-${b}-${a}`, { v: [d.Imsak, d.Gunes, d.Ogle, d.Ikindi, d.Aksam, d.Yatsi], h: d.HicriTarihUzun }]; })) });
function kayitlar({ n = 62, bugun = 'soi', eksik, tema = 'tas', acik = false, ek = 0, borc = true }) {
  const kayit = {}, muaf = {}; for (let j = 1; j <= n; j++) { if (j >= 17 && j <= 19) { muaf[gun(-j)] = 1; continue; } const r = j * 7919 % 97; kayit[gun(-j)] = Object.fromEntries(V.map(([v], i) => [v, (r + i * 13) % 17 === 0 || (v === 's' && r % 7 === 3) ? 'k' : (v === 'o' && new Date(gun(-j)).getUTCDay() === 5) || (r * 3 + i * 7) % 6 === 1 ? 'c' : 'v'])); }
  delete kayit[gun(-51)].i; delete kayit[gun(-57)].s; if (eksik) delete kayit[gun(-1)].i; if (bugun) kayit[BUGUN] = Object.fromEntries([...bugun].map(v => [v, v === 'a' ? 'c' : 'v']));
  return { sehir: 'İstanbul', ilce: { ad: 'İstanbul', no: '9541' }, tema, acik, bas: an0('12:00', '2026-10-26'), kayit, muaf, hedef: { sabah: 5, cemaat: 8, tam: 6 }, yedek: an0('12:00', '2026-12-20'), ipucu: 1, borc: borc ? { s: 412, o: 388, i: 401, a: 395, y: 397, vitir: 390 } : {}, odenen: ek, hatir: { gir: true, cik: true, dk: 30, v: 'soiay' } };
}
const depo = (o, push) => ({ 'kulliye-1': JSON.stringify(o), 'kulliye-vakit': vakitler, ...(push && { 'kulliye-push': '{"id":"0"}' }) });
window.SENARYO = {
  ilk: { baz: an0('15:41'), depo: { 'kulliye-vakit': vakitler, 'kulliye-1': '{"kayit":{},"sehir":null,"ipucu":1}' } },
  usta: { baz: an0('07:02'), depo: depo(kayitlar({ bugun: '' })) },
  eksik: { baz: an0('15:52'), depo: depo(kayitlar({ bugun: 'so', eksik: true })) },
  seri: { baz: an0('19:34'), depo: depo(kayitlar({ bugun: 'soiay' })) },
  hedef: { baz: an0('19:34'), depo: depo(kayitlar({ bugun: 'soiay', ek: 6 })) },
  hatir: { baz: an0('19:34'), depo: depo(kayitlar({ bugun: 'soiay' }), true) },
  ...Object.fromEntries([['tas'], ['tas', 1], ['cini'], ['pafta', 1], ['mavi', 1], ['yesil'], ['lila', 1]].map(([k, a]) => ['t_' + k + (a ? '_a' : ''), { baz: an0('14:20'), dpr: 2, depo: depo(kayitlar({ bugun: 'so', tema: k, acik: !!a, ek: 390 })) }])),
  toren: { baz: an0('19:34'), dpr: 3, depo: depo(kayitlar({ bugun: 'soiay', ek: 1825 - 5 * 60 + 2 })) },
};
const SES = []; window.SES = SES; const ses = (t, ad, g = 1) => SES.push({ t, ad, g });

/* ---------- parçalar ---------- */
let kid = 0;
const GIRIH = () => { const id = 'gr' + ++kid, p = [], r = 88, N = 16; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = (i * 7 + 7) / N; const R = i % 2 ? r * .62 : r; p.push([96 + R * Math.cos(a), 96 + R * Math.sin(a)]); } const y = 'M' + p.map(a => a.map(x => x.toFixed(1)).join(' ')).join('L') + 'Z'; return `<svg><defs><pattern id="${id}" width="192" height="192" patternUnits="userSpaceOnUse"><path d="${y}M8 96L41 73M8 96L41 119M184 96L151 73M184 96L151 119M96 8L73 41M96 8L119 41M96 184L73 151M96 184L119 151M0 0L34 34M192 0L158 34M0 192L34 158M192 192L158 158" fill="none" stroke="#e2cfa6" stroke-width="1.2"/></pattern><radialGradient id="${id}m" cx=".5" cy=".55" r=".62"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></radialGradient><mask id="${id}k"><rect width="100%" height="100%" fill="url(#${id}m)"/></mask></defs><g mask="url(#${id}k)"><rect class="ds" x="-200" y="-200" width="1700" height="2500" fill="url(#${id})"/></g></svg>`; };
const arka = k => { const a = el(`<div class="arka">${GIRIH()}</div>`, k), d = a.querySelector('.ds'); const f = t => d.setAttribute('transform', `translate(${(t * 7 % 192).toFixed(2)} ${(-t * 11 % 192).toFixed(2)})`); f.a = a; return f; };
class Tel {
  constructor(kat, s) { this.s = s; this.e = el(`<div class="tel"><div class="ic"></div><div class="ek">${s ? `<iframe src="/app/index.html?s=${s}"></iframe>` : ''}<div class="cu"><div class="go"></div><div class="ada"></div><div class="st"></div><div class="pil"><svg width="19" height="13" fill="#fff"><rect x="0" y="8" width="3.4" height="5" rx="1"/><rect x="5" y="5.500" width="3.4" height="7.500" rx="1"/><rect x="10" y="3" width="3.4" height="10" rx="1"/><rect x="15" y="0" width="3.4" height="13" rx="1"/></svg><svg width="28" height="14" fill="none"><rect x=".6" y=".6" width="23.500" height="12.500" rx="4" stroke="#fff8"/><rect x="2.200" y="2.200" width="18" height="9.300" rx="2.600" fill="#fff"/><path d="M25.600 4.800v4.200" stroke="#fff8" stroke-width="1.700" stroke-linecap="round"/></svg></div><div class="ev"></div><div class="dk"></div></div></div><svg class="cer" width="426" height="898" viewBox="0 0 426 898" fill="none"><rect x="7.250" y="7.250" width="411.500" height="883.500" rx="60.750" stroke="#050505" stroke-width="10"/><rect x="1.500" y="1.500" width="423" height="895" rx="66.500" stroke="url(#rim)" stroke-width="3"/></svg></div>`, kat); this.ol = []; this.f = this.e.querySelector('iframe'); this.dk = this.e.querySelector('.dk'); this.st = this.e.querySelector('.st'); this.top = 0; }
  async hazir() { if (!this.f) return; for (;;) { if (this.f.contentWindow?.__k && this.f.contentDocument.readyState === 'complete') break; await new Promise(r => setTimeout(r, 50)); } this.w = this.f.contentWindow; this.d = this.f.contentDocument; await this.d.fonts.ready; for (const f of ['650 20px "Inter Tight"', '500 20px "IBM Plex Mono"']) await this.d.fonts.load(f, 'ağüş 123'); const st = this.d.createElement('style'); st.textContent = 'html{scrollbar-width:none}*::-webkit-scrollbar{display:none}:focus-visible{outline:none!important}'; this.d.head.append(st); }
  olay(t, f) { this.ol.push([t, f]); return this; }
  /* parmak: t anında dokunur */
  dokun(t, sec, f) { this.olay(t - .32, () => { const x = typeof sec === 'function' ? sec(this.d) : this.d.querySelector(sec), r = x.getBoundingClientRect(); this.par = { t, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); return this.olay(t, () => f ? f(this) : (typeof sec === 'function' ? sec(this.d) : this.d.querySelector(sec)).click()); }
  ileri(t) { // t: sahne saniyesi
    this.ol.sort((a, b) => a[0] - b[0]); while (this.ol[0]?.[0] <= t) this.ol.shift()[1](this); if (this.w) { this.w.__ileri(Math.max(0, t * 1000)); this.st.textContent = new Intl.DateTimeFormat('tr', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }).format(new this.w.Date()); }
    const p = this.par; if (p) { const u = t - p.t; this.dk.style.opacity = u < 0 ? ss(-.32, -.08, u) : 1 - ss(.08, .42, u); this.dk.style.left = p.x + 'px'; this.dk.style.top = p.y + 'px'; this.dk.style.transform = `scale(${u < 0 ? kar(1.5, .82, ss(-.32, 0, u)) : kar(.82, 1.7, E.o(kis(u / .42)))})`; } }
  kaydir(y) { this.w.scrollTo(0, y); }
  /* fx,fy: telefonda odak noktası; x,y: o noktanın filmdeki yeri */
  poz({ fx = 213, fy = 449, x = 540, y = 1110, s = 1.62, rx = 0, ry = 0, rz = 0, o = 1 }) { if (this.dx) { x += this.dx; ry += this.dx * -.03; } if (fy === 449) { s *= 1.11; if (y > 1125 && y < 1135) y = 1190; } const duz = Math.abs(rx) + Math.abs(ry) < .02; this.e.style.transform = `translate(${x.toFixed(3)}px,${y.toFixed(3)}px) ${duz ? '' : `perspective(2600px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`} rotate(${rz.toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${-fx}px,${-fy}px)`; this.e.style.opacity = o; this.e.style.visibility = o > 0 ? '' : 'hidden'; }
}
/* bölümler arasında telefon sağdan girer, soldan çıkar */
const gir = (T, t) => T.dx = t < .8 ? 1150 * (1 - E.o(kis((t + .12) / .92))) : 0, cik = (T, t, s) => { if (t > s - .3) T.dx = -1150 * E.i(kis((t - s + .3) / .6)); };
/* yazı: kelimeler maskeden yükselir */
function yazi(kat, a, b, satirlar, { y = 150, boy = 84, or = false, renk, ara = .055, ek = '' } = {}) {
  const e = el(`<div class="yz ${or ? 'or' : ''}" style="top:${y}px;font-size:${boy}px;${renk ? `color:${renk};` : ''}${ek}">${satirlar.map(s => `<div class="st1">${s.split(' ').map(w => `<span class="m"><span>${w.replace(/_/g, ' ')}</span></span>`).join('')}</div>`).join('')}</div>`, kat), l = [...e.querySelectorAll('.m>span')];
  return t => { const g = t >= a && t < b + .4; e.style.visibility = g ? '' : 'hidden'; if (!g) return; const c = ss(b, b + .38, t); e.style.opacity = 1 - c; e.style.transform = `translateY(${-26 * c}px)`; l.forEach((w, i) => { const u = E.o(kis((t - a - i * ara) / .85)); w.style.transform = `translateY(${((1 - u) * 118).toFixed(2)}%)`; }); };
}
const perde = k => { const p = el('<div class="perde"></div>', k); return o => p.style.opacity = o; };

/* ---------- üç boyutlu yapılar ---------- */
const YER = [[0, 0], [17, -9], [44, -14], [86, -24], [142, -42]]; let B3; const uc = () => B3 ??= sahneKur(YER);
const tuval = k => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; k.append(c); return c.getContext('2d'); };

const L = []; const sahne = (ad, bas, son, kur) => L.push({ ad, bas, son, kur });

/* 1. İlk taş, çeşme, ad */
sahne('acilis', 0, 12.05, k => {
  const x = tuval(k), S = uc(), T = 1.875, y1 = yazi(k, .55, 3.9, ['Her vakit'], { y: 330, boy: 132 }), y2 = yazi(k, 2.0, 3.9, ['bir taş.'], { y: 470, boy: 132, renk: '#e2cfa6' }), ad = yazi(k, 8.6, 11.2, ['Külliye'], { y: 210, boy: 212, or: true, ara: .1 }), alt = yazi(k, 9.0, 11.2, ['Namaz takip uygulaması'], { y: 455, boy: 54, or: true, renk: '#f3e6c8' }), pr = el('<div class="kat" style="background:linear-gradient(#0d1226c0,#0d122600 42%)"></div>'), kara = el('<div class="kat" style="background:#000"></div>', k); x.canvas.after(pr);
  ses(.95, 'islik', .5); ses(T, 'gum', 1); ses(4.1, 'savrul', .7); for (let i = 0; i < 22; i++) ses(4.7 + i * .165, 'tas', .5 + .3 * (i % 3)); ses(8.5, 'can', .9); ses(10.9, 'islik', .7);
  return t => { const o = t < 3.9 ? 0 : E.s(kis((t - 3.9) / 4.6)) * .999, d = T - t, yy = d > 0 ? 9.8 * d * d * .9 + d * 1.2 : 0, sars = t > T ? Math.exp(-(t - T) * 7) * Math.sin((t - T) * 70) * .05 : 0;
    const c = kf(t, [[0, { yon: .30, eg: .045, uz: 12.5, hy: 1.5, hx: .5, hz: 1.6 }], [3.9, { yon: .48, eg: .055, uz: 10.6, hy: 1.35, hx: .5, hz: 1.6 }, 's'], [8.6, { yon: 1.12, eg: .07, uz: 25, hy: 4.6, hx: 0, hz: 0 }, 'io'], [10.7, { yon: 1.24, eg: .065, uz: 24, hy: 4.5, hx: 0, hz: 0 }, 's'], [12.05, { yon: Math.PI / 2, eg: 0, uz: 2.2, hy: 2.1, hx: 0, hz: 0 }, 'i']]);
    S.ciz(x, { y: [{ o: t < 3.9 ? 0 : o, y: 1, cizgi: ss(3.9, 5, t) }], tek: { i: 0, p: TEK, y: yy }, g: { ...an(kar(0, .175, ss(3.4, 9.6, t))), poz: kar(.72, 1.04, ss(2, 6, t)) }, k: { i: 0, fov: 30, golge: 1.5, ...c, hy: c.hy + sars }, toz: { t: t - T, x: TX[0], y: .02, z: TX[2], b: [.9, .7, .7], boy: .5 }, ayY: .15, saat: t });
    pr.style.opacity = ss(7.6, 9, t); y1(t); y2(t); ad(t); alt(t); kara.style.opacity = Math.max(1 - ss(0, 1.2, t), ss(11.55, 12, t)); };
});
let TEK = 0, TX = [0, 0, 0]; const tekBul = () => { const q = uc().Y[0].y.g.attributes, I = q.pid.array, M = q.mer.array; let e = -1e9; for (let j = 0; j < I.length; j += 36) { if (M[j * 3 + 1] > .3) continue; const s = M[j * 3 + 2] * 1.2 + M[j * 3] * .35 - Math.abs(M[j * 3] - .5); if (s > e) { e = s; TEK = I[j]; TX = [M[j * 3], M[j * 3 + 1], M[j * 3 + 2]]; } } };

/* 2. Kurulum ve ilk taş */
sahne('ilk', 12, 24.35, async k => {
  const bg = arka(k), T = new Tel(k, 'ilk'), pr = perde(k), a = yazi(k, .5, 3.9, ['Şehrini seç,', 'inşaata başla']), b = yazi(k, 4.5, 7.7, ['Vakitler', 'Diyanet takviminden']), c = yazi(k, 8.2, 11.7, ['Kıldığını işaretle,', 'taşı yerine konsun']); await T.hazir();
  T.dokun(1.9, '#konum0').dokun(3.45, '#basla').dokun(9.1, '#kildim'); ses(12.1, 'savrul', .6); ses(13.9, 'dokun'); ses(15.45, 'dokun'); ses(21.1, 'dokun'); ses(21.52, 'gum', .75);
  return t => { T.ileri(t); bg(t + 12); a(t); b(t); c(t); const p = kf(t, [[0, { fx: 213, fy: 449, x: 540, y: 2500, s: 1.5, rx: 34, ry: -14, rz: 3 }], [1.3, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, rx: 5, ry: -7, rz: 0 }, 'o'], [3.7, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, rx: 3, ry: 5, rz: 0 }, 's'], [5.3, { fx: 213, fy: 640, x: 540, y: 1190, s: 2.32, rx: 0, ry: 0, rz: 0 }], [7.6, { fx: 213, fy: 650, x: 540, y: 1190, s: 2.4, rx: 0, ry: 0, rz: 0 }, 's'], [8.8, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, rx: 0, ry: 0, rz: 0 }], [9.05, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.63, rx: 0, ry: 0, rz: 0 }, 's'], [10.6, { fx: 213, fy: 300, x: 540, y: 1060, s: 2.42, rx: 0, ry: 0, rz: 0 }], [12.4, { fx: 213, fy: 300, x: 540, y: 1060, s: 2.5, rx: 0, ry: 0, rz: 0 }, 's']]); T.poz(p); pr(ss(1.75, 2.2, p.s)); k.style.opacity = t < .3 ? ss(0, .3, t) : 1; };
});

/* 3. Bir gün, beş ışık */
const GK = { sabah: ['#ffcfc0', 1.9, .27, .75, '#7d9be6', .8], gunduz: ['#fff0da', 2.5, .36, 1.7, '#a9c2ee', .5], ikindi: ['#ffd9a0', 2.6, .31, 1.05, '#9db6e8', .5], aksam: ['#ffb585', 2.3, .22, .6, '#8f93d0', .6], gece: ['#cfd6ea', 1.45, .2, 1.8, '#8794bd', .45] };
sahne('gun', 24, 36.4, async k => {
  const bg = arka(k), T = new Tel(k, 'usta'), pr = perde(k), a = yazi(k, .45, 3.2, ['Günler seriye,', 'taşlar yapıya eklenir']), b = yazi(k, 3.9, 11.4, ['Beş vakit,', 'beş ayrı ışık']); await T.hazir(); const dk = s => { const [a, b] = s.split(':'); return a * 60 + +b; }, S = [[0, dk('7:02')], [3.85, dk('7:08')], [4.85, dk('13:16')], [5.3, dk('13:24')], [6.3, dk('15:36')], [6.7, dk('15:44')], [7.7, dk('17:56')], [8.1, dk('18:02')], [9.1, dk('19:21')], [12.5, dk('19:27')]];
  const saat = t => { let i = 1; while (i < S.length - 1 && t > S[i][0]) i++; return kar(S[i - 1][1], S[i][1], kis((t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]))); };
  const I = [[3.85, 'sabah', 0], [4.85, 'gunduz', 0], [5.3, 'gunduz', 0], [6.3, 'ikindi', 0], [6.7, 'ikindi', 0], [7.7, 'aksam', 0], [8.1, 'aksam', .15], [9.1, 'gece', 1]].map(([t, g, i]) => { const q = GK[g]; const c = new THREE.Color(q[0]), d = new THREE.Color(q[4]); return [t, { a: c.r, b: c.g, c: c.b, gg: q[1], or: q[2], yk: q[3], d: d.r, e: d.g, f: d.b, dg: q[5], i }, 's']; });
  for (const q of [3.6, 5.25, 6.7, 8.1, 9.5]) { T.dokun(q, '#kildim'); ses(24 + q, 'dokun'); ses(24.4 + q, 'tas', 1); } ses(24.1, 'sayac', .8); ses(33.9, 'can', .7);
  return t => { T.w.__baz(an0('00:00') + saat(t) * 6e4 + (t - 0) * 0); const g = kf(t, I); T.w.__gok = [new THREE.Color(g.a, g.b, g.c), g.gg, g.or, g.yk, new THREE.Color(g.d, g.e, g.f), g.dg]; T.w.__isik = g.i; T.w.__k.yon(.62 + t * .035); T.ileri(t); if (t > 2.6) T.w.__k.bugunCiz(true); bg(t + 24); a(t); b(t);
    const p = kf(t, [[0, { fx: 213, fy: 300, x: 540, y: 1060, s: 2.5 }], [2.6, { fx: 213, fy: 300, x: 540, y: 1060, s: 2.42 }, 's'], [3.8, { fx: 213, fy: 330, x: 540, y: 1000, s: 2.02 }], [11.5, { fx: 213, fy: 330, x: 540, y: 1000, s: 1.98 }, 's'], [12.4, { fx: 213, fy: 330, x: -520, y: 1000, s: 1.8 }, 'i']]), d = ss(11.6, 12.4, t); T.poz({ ...p, ry: d * 40 }); pr(ss(1.75, 2.2, p.s)); k.style.opacity = t < .45 ? ss(0, .45, t) : 1; };
});

/* 4. Kaza */
sahne('kaza', 35.75, 42.35, async k => {
  const bg = arka(k), T = new Tel(k, 'eksik'), a = yazi(k, .7, 3.2, ['Bir vakit kaçtıysa']), b = yazi(k, 3.7, 6.2, ['Kaza et,', 'serin sürsün'], {}); await T.hazir();
  T.dokun(1.7, '#uyariBtn').dokun(3.1, d => d.querySelector('#gunListe [data-v=i][data-t=k]')).dokun(4.3, d => d.querySelector('#gun form button')); ses(35.6, 'savrul', .7); ses(37.45, 'dokun'); ses(38.85, 'dokun'); ses(38.95, 'tas', 1); ses(40.05, 'dokun'); ses(40.6, 'can', .5);
  return t => { T.ileri(t); bg(t + 35.75); bg.a.style.opacity = ss(0, .6, t); a(t); b(t); const p = kf(t, [[0, { fx: 213, fy: 449, x: 1560, y: 1130, s: 1.5, ry: -40 }], [.9, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, ry: 0 }, 'o'], [4.4, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.65, ry: 0 }, 's'], [5.4, { fx: 213, fy: 330, x: 540, y: 1060, s: 2.0, ry: 0 }], [6.6, { fx: 213, fy: 330, x: 540, y: 1060, s: 2.04, ry: 0 }, 's']]); T.poz(p); k.style.opacity = 1 - ss(6.2, 6.58, t); };
});

/* 5. Seri, mühür, takvim */
sahne('seri', 42, 57.35, async k => {
  const bg = arka(k), T = new Tel(k, 'seri'), a = yazi(k, .5, 3.4, ['Seri uzadıkça', 'mührün işlenir']), b = yazi(k, 9.75, 12.25, ['Her günün takvimde,', 'muaf gün seriyi bozmaz'], { boy: 78 }), c = yazi(k, 12.6, 14.9, ['Hangi vakit zorluyor,', 'görürsün']), kr = el('<div class="kat" style="background:radial-gradient(900px 900px at 50% 47%,#1d1912,#060504 75%)"></div>', k), M = el('<div style="position:absolute;left:190px;top:560px;width:700px;height:700px"></div>', k), N = el('<div class="yz or" style="top:1300px;font-size:150px"><div class="st1 mono"></div></div>', k), A = KADEME.map(([g, ad], i) => yazi(k, 3.75 + [0, 1.05, 2.1, 3.15, 4.3][i], 3.75 + [.8, 1.85, 2.9, 4.05, 5.35][i], [ad], { y: 1490, boy: 60, or: true, renk: '#e2cfa6' })); await T.hazir();
  T.dokun(1.0, d => d.querySelector('nav [data-s=seri]')); ses(43, 'dokun'); [0, 1.05, 2.1, 3.15, 4.3].forEach((q, i) => ses(45.75 + q, 'muhur', .6 + i * .1)); ses(51.5, 'savrul', .4);
  const say = t => kf(t, [[3.7, { n: 1 }], [4.55, { n: 6 }, 's'], [4.8, { n: 7 }, 'd'], [5.6, { n: 38 }, 's'], [5.85, { n: 40 }, 'd'], [6.7, { n: 97 }, 's'], [6.9, { n: 100 }, 'd'], [7.95, { n: 360 }, 's'], [8.05, { n: 365 }, 'd'], [9, { n: 365 }, 'd']]).n; let son = -9, sk = -1;
  return t => { cik(T, t, 15); T.ileri(t); bg(t + 42); a(t); b(t); c(t); A.forEach(f => f(t));
    if (t > 9.4) T.kaydir(kf(t, [[9.4, { y: 250 }], [9.8, { y: 470 }, 'o'], [12.1, { y: 500 }, 's'], [13.1, { y: 950 }], [15, { y: 975 }, 's']]).y);
    const p = kf(t, [[0, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.45 }], [.8, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62 }, 'o'], [2.3, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.63 }, 's'], [3.7, { fx: 340, fy: 145, x: 540, y: 910, s: 4.6 }], [9.0, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.45 }, 'd'], [9.9, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62 }, 'o'], [15.4, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.66 }, 's']]); T.poz({ ...p, o: t > 3.8 && t < 8.95 ? 0 : 1 });
    const m = ss(3.45, 3.75, t) * (1 - ss(9.0, 9.4, t)); kr.style.opacity = M.style.opacity = m; N.style.opacity = m * ss(3.8, 4.1, t); kr.style.visibility = M.style.visibility = N.style.visibility = m ? '' : 'hidden';
    if (m) { const n = Math.round(say(t)), kd = kademe(n); if (kd !== sk) { sk = kd; son = t; } M.innerHTML = muhur(n, TEMA.tas); N.firstElementChild.textContent = n; const u = E.o(kis((t - son) / .7)), pat = Math.sin(kis((t - son) / .5) * Math.PI) * .06; M.style.transform = `scale(${kar(.82, 1, u) + pat + (t - 6) * .008}) rotate(${(1 - u) * -26 + (t - 6) * 1.2}deg)`; M.style.filter = `brightness(${1 + (1 - u) * .9}) drop-shadow(0 30px 60px #000)`; }
    k.style.opacity = t < .35 ? ss(0, .35, t) : 1; };
});

/* 6. Hedefler, kaza borcu, başarımlar */
sahne('hedef', 57, 66.35, async k => {
  const bg = arka(k), T = new Tel(k, 'hedef'), a = yazi(k, .35, 2.5, ['Haftalık', 'hedefler']), b = yazi(k, 2.9, 5.6, ['Kaza borcun', 'kıldıkça azalır']), c = yazi(k, 6.0, 8.9, ['On iki', 'başarım']); await T.hazir();
  T.olay(0, () => T.w.__k.git('hedef')).dokun(1.6, d => d.querySelector('[data-h=cemaat][data-d="1"]')).dokun(4.1, d => d.querySelector('#borclar [data-b=o]')).dokun(4.9, d => d.querySelector('#borclar [data-b=o]')); ses(58.6, 'dokun'); ses(61.1, 'dokun'); ses(61.2, 'tas'); ses(61.9, 'dokun'); ses(62, 'tas'); ses(63, 'savrul', .35);
  return t => { gir(T, t); cik(T, t, 9); bg.a.style.opacity = ss(0, .35, t); T.ileri(t); bg(t + 57); a(t); b(t); c(t); T.kaydir(kf(t, [[0, { y: 0 }], [2.5, { y: 0 }], [3.5, { y: 300 }], [5.4, { y: 300 }], [6.7, { y: 790 }], [9.3, { y: 980 }, 's']]).y);
    T.poz(kf(t, [[0, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.66, ry: 0, rx: 0 }], [2.5, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, ry: 9, rx: 2 }, 's'], [5.4, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.64, ry: -8, rx: 2 }, 's'], [9.3, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.68, ry: 4, rx: 0 }, 's']])); };
});

/* 7. Hatırlatma */
sahne('hatir', 66, 75.35, async k => {
  const bg = arka(k), K = new Tel(k), T = new Tel(k, 'hatir'), a = yazi(k, .4, 4.3, ['Uygulama kapalıyken de', 'haber verir'], { boy: 80 }), b = yazi(k, 4.9, 8.9, ['Hangi vakit, ne zaman,', 'sen seç']); await T.hazir();
  const ek = K.e.querySelector('.ek'), im = new Image(); im.src = 'kilit.jpg'; await im.decode().catch(() => {}); im.style = 'position:absolute;inset:0;width:402px;height:874px;object-fit:cover'; ek.prepend(im); const s = el('<div style="position:absolute;left:0;right:0;top:78px;text-align:center;color:#fff"><div style="font-size:21px;font-weight:600;opacity:.92">27 Aralık Pazar</div><div class="sa" style="font-size:98px;font-weight:600;line-height:1;letter-spacing:-.03em"></div></div>', ek);
  const BL = [[1.1, '17:49', 'Akşam vakti girdi', '17:49'], [2.7, '18:46', 'Akşamın çıkmasına 30 dakika', 'Kıldıysan işaretle, taşı yerine konsun.']].map(([t, z, h, m]) => [t, z, el(`<div class="bildirim"><img src="/app/simge/192.png"><b>${h}</b><em>şimdi</em><span>${m}</span></div>`, ek)]); BL.forEach(x => ses(66 + x[0], 'bildirim')); ses(70.3, 'savrul', .5); ses(72.7, 'dokun'); ses(73.7, 'dokun'); K.st.textContent = ''; K.e.querySelector('.go').remove();
  T.olay(0, () => { T.w.__k.git('ayar'); }).olay(.2, () => { const e = T.d.querySelector('#hatirKutu'); T.kaydir(e.offsetTop - 60); }).dokun(6.7, d => d.querySelector('#hV [data-v=o]')).dokun(7.7, d => d.querySelector('#hV [data-v=o]'));
  return t => { gir(K, t); cik(T, t, 9); bg.a.style.opacity = ss(0, .35, t); T.ileri(t); bg(t + 66); a(t); b(t); s.querySelector('.sa').textContent = t < 1.1 ? '17:48' : t < 2.6 ? '17:49' : '18:46'; const u2 = E.o(kis((t - 2.7) / .8)); BL.forEach(([q, , e], i) => { const u = E.o(kis((t - q) / .8)); e.style.opacity = kis(u * 1.6); e.style.top = kar(560, 430, u) + (i ? 0 : u2 * 96) + 'px'; e.style.transform = `scale(${kar(.86, 1, u)})`; if (!i && t > 2.7) e.querySelector('em').textContent = '57 dk önce'; });
    K.poz(kf(t, [[0, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.5, rx: 6, ry: 0 }], [1, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.64, rx: 0, ry: 0 }, 'o'], [4.2, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.72, rx: 0, ry: 0 }, 's'], [5.1, { fx: 213, fy: 449, x: -560, y: 1130, s: 1.5, rx: 0, ry: 45 }, 'i']])); T.poz(kf(t, [[4.2, { fx: 213, fy: 449, x: 1700, y: 1130, s: 1.5, ry: -45 }], [5.4, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.62, ry: 0 }, 'o'], [9.3, { fx: 213, fy: 449, x: 540, y: 1130, s: 1.66, ry: 0 }, 's']])); };
});

/* 8. Görünüm ve temalar: üst köşedeki düğme açık görünümü daire olarak yayar, sonra altı tema sırayla öne gelir */
sahne('tema', 75, 87.05, async k => {
  const bg = arka(k), K = new Tel(k, 't_tas'), AD = [['tas_a', 'Taş', '#e2cfa6'], ['cini', 'Çinili', '#45c4ba'], ['pafta_a', 'Pafta', '#ff9a62'], ['mavi_a', 'Bebek mavisi', '#a9d8f7'], ['yesil', 'Koyu yeşil', '#86d6ab'], ['lila_a', 'Lila', '#d3b9f5']], TL = AD.map(([s]) => new Tel(k, 't_' + s)), a = yazi(k, .4, 4.2, ['Koyu ya da açık,', 'tek dokunuş']), b = yazi(k, 4.9, 12.5, ['Altı tema']);
  const ad = AD.map(([, s, r]) => el(`<div style="position:absolute;width:700px;top:1640px;text-align:center;font-size:72px;font-weight:650;letter-spacing:-.02em;color:${r}">${s}</div>`, k)); await Promise.all([K, ...TL].map(q => q.hazir())); const A = TL[0], D = 2.0, AC = 4.3, AD0 = 5.3, AR = .98, N = TL.length; K.dokun(D, '#modBtn', () => {}); ses(75.35, 'savrul', .35); ses(75 + D, 'acik', 1); ses(75 + D + .05, 'savrul', .3); ses(75 + AC, 'savrul', .5); for (let i = 0; i < N - 1; i++) { ses(75 + AD0 + i * AR + .12, 'savrul', .32); ses(75 + AD0 + i * AR + .62, 'sekme', .9); }
  const m = K.d.querySelector('#modBtn').getBoundingClientRect(), mx = 12 + m.left + m.width / 2, my = 12 + m.top + m.height / 2; K.e.style.zIndex = 18; TL.forEach(q => q.s.endsWith('_a') && q.e.querySelector('.go').remove());
  return t => { gir(K, t); A.dx = K.dx; bg.a.style.opacity = ss(0, .35, t); bg(t + 75); a(t); b(t); const yon = .62 + (t - 3) * .1, u = E.io(kis((t - AC) / 1.2)); let f = 0; for (let i = 0; i < N - 1; i++) f += E.io(kis((t - AD0 - i * AR) / .8));
    const tek = kf(t, [[0, { s: 1.6, ry: 0 }], [1.3, { s: 1.66, ry: 5 }, 's'], [4.3, { s: 1.70, ry: -5 }, 's']]), g = t >= D ? E.io(kis((t - D) / .85)) : 0;
    if (t < D + 1) { K.w.__k.yon(yon); K.ileri(t); if (t > .2) K.w.__k.sahneCiz(); K.poz({ x: 540, y: 1130, s: tek.s, ry: tek.ry, o: 1 }); K.e.style.visibility = ''; } else K.e.style.visibility = 'hidden';
    TL.forEach((q, i) => { const th = (i - f) * Math.PI * 2 / N, z = Math.cos(th), on = kis(z), gz = i ? u * ss(-.1, .4, z) : t < D ? 0 : kar(1, ss(-.1, .4, z), u), xx = 540 + Math.sin(th) * 480 * u, sc = kar(.70, 1.2, on ** 1.5); q.ileri(t); if (gz > 0 && !q.s.includes('pafta')) { q.w.__k.yon(yon); q.w.__k.sahneCiz(); }
      q.poz({ x: xx, y: i ? 1040 : kar(1130, 1040, u), s: i ? sc * kar(.8, 1, u) : kar(tek.s, sc, u), ry: kar(i ? 0 : tek.ry, -Math.sin(th) * 30, u), o: gz }); if (!i && u === 0) { const s = tek.s * 1.11; q.e.style.transform = K.e.style.transform; if (t < D + .9) q.e.style.clipPath = `circle(${(g * 960).toFixed(1)}px at ${mx}px ${my}px)`; else q.e.style.clipPath = ''; }
      q.e.style.zIndex = i ? Math.round(10 + z * 8) : u ? Math.round(10 + z * 8) : 19; q.e.style.filter = u ? `brightness(${kar(1, kar(.42, 1, on), u).toFixed(3)})` : ''; const w = E.o(kis((t - AC - .8) / .6)), l = ad[i], n = kis((z - .72) / .28); l.style.left = 540 - 350 + Math.sin(th) * 520 + 'px'; l.style.opacity = w * n; l.style.transform = `translateY(${(1 - w) * 40}px) scale(${kar(.8, 1, n)})`; l.style.zIndex = 30; }); };
});

/* 9. Çeşmeden külliyeye */
const NB = [0, 7, 28, 68, 168, 365], BOL = [[1, 0, 6], [2, 6, 15], [3, 15, 24], [4, 24, 39]]; // yapı, başlangıç, bitiş
sahne('yapi', 87, 126.8, k => {
  const x = tuval(k), S = uc(), U = S.Y, YZ = [], ust = el('<div class="kat" style="background:linear-gradient(#0006,#0000 34%)"></div>', k), cub = el(`<div style="position:absolute;left:84px;right:84px;top:470px;display:flex;gap:9px">${[7, 21, 40, 100, 197].map(q => `<i style="flex:${Math.sqrt(q)};height:9px;border-radius:5px;background:#ffffff38;overflow:hidden"><u style="display:block;height:100%;background:#e2cfa6"></u></i>`).join('')}</div>`, k), cu = [...cub.querySelectorAll('u')], say = el('<div class="yz" style="top:290px;font-size:150px;line-height:1"><span class="mono"></span><span style="font-size:52px;font-weight:600;letter-spacing:-.01em;margin-left:22px">gün</span></div>', k), sn = say.firstElementChild;
  BOL.forEach(([i, a, b]) => YZ.push(yazi(k, a + (i === 1 ? .9 : .7), i === 4 ? 35.2 : b - .25, [['', 'Mescit', 'Cami', 'Selatin_camii', 'Külliye'][i]], { y: 150, boy: 118 }))); const bit = yazi(k, 35.7, 40, ['365 gün,', 'beş vakit'], { y: 150, boy: 118 });
  BOL.forEach(([i, a, b]) => { const n = [0, 16, 26, 30, 46][i], u = (b - a) * .72; for (let j = 0; j < n; j++) ses(87 + a + .7 + j / n * u, 'tas', .28 + .25 * ((j * 7) % 3) / 2); ses(87 + a + (i === 4 ? 10.6 : (b - a) * .8), 'can', i === 4 ? 1 : .6); ses(87 + a - .4, 'savrul', .45); });
  // kamera: her yapı için başlangıç ve bitiş, aradaki yol kendiliğinden bağlanır
  const M = i => [U[i].x + (U[i].k.min.x + U[i].k.max.x) / 2, U[i].z + U[i].mz], c = (i, o) => ({ cx: M(i)[0] + (o.hx || 0), cz: M(i)[1] + (o.hz || 0), R: U[i].R, H: U[i].H, yon: o.yon, eg: o.eg, uz: o.uz, hy: o.hy, fov: o.fov || 32 });
  const K = [[0, c(1, { yon: .1, eg: .30, uz: 38, hy: 4 })], [5.2, c(1, { yon: .95, eg: .06, uz: 49, hy: 8.8 }), 's'], [7.2, c(2, { yon: .75, eg: .26, uz: 56, hy: 6 })], [14.2, c(2, { yon: -.35, eg: .045, uz: 66, hy: 12 }), 's'], [16.4, c(3, { yon: -.15, eg: .30, uz: 80, hy: 7 })], [23.1, c(3, { yon: .95, eg: .05, uz: 92, hy: 16.5 }), 's'], [25.4, c(4, { yon: .8, eg: .36, uz: 112, hy: 7 })], [32.5, c(4, { yon: -.12, eg: .20, uz: 126, hy: 14 }), 's'], [36.5, c(4, { yon: -.02, eg: .05, uz: 126, hy: 20.5 }), 's'], [40, c(4, { yon: 0, eg: .035, uz: 121, hy: 20.5 }), 's']];
  /* anahtarlar arasında hız kopmasın diye Hermite */
  const kam = t => { let j = 0; while (j < K.length - 2 && t > K[j + 1][0]) j++; const A = K[j], B = K[j + 1], P = K[j - 1], Q = K[j + 2], h = B[0] - A[0], u = kis((t - A[0]) / h), o = {}; for (const q in A[1]) { const eg = (X, Y, Z) => { if (!X || !Z) return 0; const m = (Y[1][q] - X[1][q]) / (Y[0] - X[0]), n = (Z[1][q] - Y[1][q]) / (Z[0] - Y[0]); return m * n <= 0 ? 0 : 2 * m * n / (m + n); }; const a = A[1][q], b = B[1][q], m = eg(P, A, B) * h, n = eg(A, B, Q) * h; o[q] = (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m + (3 * u * u - 2 * u ** 3) * b + (u ** 3 - u * u) * n; } return o; };
  return t => { let ak = BOL.findIndex(([, a, b]) => t < b); if (ak < 0) ak = 3; const [bi, a, b] = BOL[ak], son = ak === 3, L0 = son ? 10.6 : (b - a) * .8, u = kis((t - a - .35) / (L0 - .35)); const y = U.map((_, i) => ({ o: i < bi ? 1 : i === bi ? (t < a + .1 ? 0 : son ? kar(u, E.s(u), .5) : kar(u, E.s(u), .6)) * .9999 : -1, y: Math.abs(i - bi) < 2 }));
    const f = son ? kf(t - a, [[0, { f: 0 }], [1.6, { f: .17 }, 's'], [8, { f: .7 }, 'd'], [10.4, { f: 1 }, 's']]).f : kf(t - a, [[0, { f: ak ? 0 : .12 }], [ak ? 1.4 : .8, { f: .18 }, 's'], [(b - a) * .72, { f: .7 }, 'd'], [b - a, { f: 1 }, 's']]).f;
    const gece = f > .5 ? ss(.8, 1, f) : ak ? 1 - ss(0, .1, f) : 0; y.forEach((q, i) => q.isik = i < bi || q.o > .99 ? gece * (i === bi || 1) : 0); if (son) y[4].isik = ss(10.6, 12.4, t - a) * 1.02;
    const kk = kam(t); S.ciz(x, { y, g: an(f), k: { i: bi, golge: 1.12, ...kk }, yans: kar(.2, .42, gece), saat: t * .6 });
    const n = Math.floor(kar(NB[bi], NB[bi + 1], u)); sn.textContent = n; const g = ss(.7, 1.3, t); say.style.opacity = g * (1 - ss(35.1, 35.5, t)); cub.style.opacity = g * (1 - ss(35.1, 35.5, t)); cu.forEach((e, i) => e.style.width = (i < bi ? 100 : i === bi ? u * 100 : 0) + '%'); YZ.forEach(f => f(t)); bit(t);
    const z = E.io(kis((t - 39) / 1.5)); const c = x.canvas.style; k.style.opacity = 1; ust.style.opacity = 1 - z; };
});

/* 10. Tören ve paylaşma */
sahne('toren', 125.6, 132.4, async k => {
  const bg = arka(k), T = new Tel(k, 'toren'), a = yazi(k, 1.4, 6.0, ['Biten yapını', 'arkadaşına gönder']), im = new Image(); im.style = 'position:absolute;left:240px;top:760px;width:600px;border-radius:36px;box-shadow:0 40px 100px #000e,0 0 0 2px #e2cfa659;opacity:0'; k.append(im); await T.hazir(); let f; T.w.navigator.canShare = () => true; Object.defineProperty(T.w.navigator, 'share', { value: o => { f = o.files[0]; return Promise.resolve(); }, configurable: true });
  T.w.__k.D(); T.ileri(0); T.w.document.querySelector('#torenPay'); T.toren = () => { T.w.__k.git('seri'); T.w.document.querySelector('#yapilar [data-j="4"]').click(); T.w.document.querySelector('#torenAc').click(); };
  T.toren(); T.d.querySelector('#torenPay').click(); for (let i = 0; i < 100 && !f; i++) await new Promise(r => setTimeout(r, 50)); im.src = URL.createObjectURL(f); await im.decode(); T.d.querySelector('#torenKapat').click(); const T0 = -3.6; let bas = 0;
  T.olay(0, () => T.toren()).dokun(3.6, '#torenPay', () => {}); ses(129.2, 'dokun'); ses(129.3, 'savrul', .5);
  return t => { T.ileri(t < .02 ? 0 : t * 1 + 3.2 * E.s(kis(t / 1.6))); bg(t + 120); a(t); const p = kf(t, [[0, { x: 540, y: 960, s: 2.75, ry: 0 }], [1.5, { x: 540, y: 1130, s: 1.62, ry: 0 }, 'io'], [3.7, { x: 540, y: 1130, s: 1.64, ry: 0 }, 's'], [5, { x: 540, y: 1180, s: 1.5, ry: 0 }]]); T.poz(p); const u = E.o(kis((t - 3.75) / 1.1)); im.style.opacity = kis(u * 2); im.style.transform = `translateY(${(1 - u) * 520}px) scale(${kar(.4, 1, u)}) rotate(${kar(8, -3, u) + (t - 5) * .5}deg)`; T.e.style.filter = `brightness(${1 - u * .78})`; k.style.opacity = t < 1 ? ss(0, .5, t) : 1; };
});

/* 11. Sözler */
sahne('soz', 132, 138.4, k => {
  const x = tuval(k), S = uc(), g = el('<div class="kat" style="background:linear-gradient(90deg,#050403e6,#05040380 75%,#05040340)"></div>', k), l = ['Ücretsiz', 'Reklam yok', 'Hesap yok', 'İnternetsiz de açılır', 'Kayıtların telefonunda durur'].map((s, i) => yazi(k, .45 + i * .72, 5.75, [s], { y: 560 + i * 150, boy: i > 2 ? 76 : 92, renk: i % 2 ? '#e2cfa6' : '#f5f5f7' })); for (let i = 0; i < 5; i++) ses(132.5 + i * .72, 'tas', 1);
  return t => { S.ciz(x, { y: [{ o: -1 }, { o: -1 }, { o: -1 }, { o: -1 }, { o: .9999, y: 1, isik: 1 }], g: an(1), k: { i: 4, yon: .55 - t * .035, eg: .10, uz: 58, hy: 11, fov: 30 }, yans: .4, saat: t + 24 }); l.forEach(f => f(t)); k.style.opacity = t < .45 ? ss(0, .45, t) : 1; };
});

/* 12. Kapanış */
sahne('son', 137.9, 147, k => {
  const x = tuval(k), S = uc(), g = el('<div class="kat" style="background:linear-gradient(#05070ddd,#05070d30 38%,#0000 60%,#050403ee 86%)"></div>', k), ic = el('<img src="/app/simge/512.png" style="position:absolute;left:444px;top:190px;width:192px;border-radius:44px;box-shadow:0 20px 60px #000a">', k), a = yazi(k, .9, 20, ['Külliye'], { y: 415, boy: 178, or: true }), b = yazi(k, 1.35, 20, ['Her vakit bir taş'], { y: 625, boy: 58, or: true, renk: '#e2cfa6' }), c = el('<div style="position:absolute;left:90px;right:90px;top:1500px;height:128px;border-radius:64px;background:#f5f5f7;color:#0a0908;display:grid;place-items:center;font-size:54px;font-weight:650;letter-spacing:-.02em">tahasenol.github.io/kulliye</div>', k), d = yazi(k, 2.7, 20, ['Telefonunda aç, ana ekrana ekle'], { y: 1668, boy: 50, or: true }), kr = el('<div class="kat" style="background:#000"></div>', k); ses(138.6, 'can', 1); ses(140.1, 'savrul', .3);
  return t => { S.ciz(x, { y: [{ o: -1 }, { o: -1 }, { o: -1 }, { o: -1 }, { o: .9999, y: 1, isik: 1 }], g: an(1), k: { i: 4, yon: .28 - t * .02, eg: .05, uz: 128 - t * 1.2, hy: 18, fov: 34 }, yans: .42, saat: t + 30 }); const u = E.o(kis((t - .5) / 1)); ic.style.opacity = u; ic.style.transform = `translateY(${(1 - u) * -60}px) scale(${kar(.8, 1, u)})`; a(t); b(t); d(t); const w = E.o(kis((t - 2.1) / .9)); c.style.opacity = w; c.style.transform = `translateY(${(1 - w) * 70}px) scale(${kar(.94, 1, w)})`; k.style.opacity = t < .5 ? ss(0, .5, t) : 1; kr.style.opacity = ss(8.3, 9.05, t); };
});

/* taş perde: temalardan inşaata geçerken ekranı taşlar örer, sonra dökülür */
const PER = 87, PS = 5, PR = 11, bw = 1080 / PS, bh = 1920 / PR + 1; let blk; const pc = document.createElement('canvas'); pc.width = 1080; pc.height = 1920; pc.style = 'position:absolute;inset:0;z-index:50';
function blokUret() { const r = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); }; return Array.from({ length: 7 }, (_, n) => { const c = document.createElement('canvas'); c.width = Math.ceil(bw); c.height = Math.ceil(bh); const x = c.getContext('2d'), k = .88 + r(n) * .2, im = x.createImageData(c.width, c.height); const ag = Array.from({ length: 600 }, (_, i) => r(i + n * 700)); const nz = (u, v, s) => { u /= s; v /= s; const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, q = (a, b) => ag[(a * 31 + b * 17 + 500) % 600], F = f * f * (3 - 2 * f), H = g * g * (3 - 2 * g); return (q(i, j) * (1 - F) + q(i + 1, j) * F) * (1 - H) + (q(i, j + 1) * (1 - F) + q(i + 1, j + 1) * F) * H; }; for (let y = 0; y < c.height; y++) for (let z = 0; z < c.width; z++) { const e = Math.min(z, y, c.width - 1 - z, c.height - 1 - y), t = k * (.80 + .22 * nz(z, y, 60) + .12 * nz(z, y, 14) + .08 * r(z * 3.1 + y * 7.7 + n)) * (1.08 - .2 * y / c.height) * (e < 3 ? .42 : e < 7 ? (y < 8 || z < 8 ? 1.16 : .74) : 1), o = (y * c.width + z) * 4; im.data[o] = 205 * t; im.data[o + 1] = 182 * t; im.data[o + 2] = 138 * t; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); return c; }); }
for (let i = 0; i < 9; i++) ses(PER - 1 + i * .085, 'tas', .9); ses(PER + .12, 'gum', .8);
function perdeCiz(t) { const u = t - PER; pc.style.display = Math.abs(u) < 1.4 ? '' : 'none'; if (Math.abs(u) >= 1.4) return; blk ??= blokUret(); const x = pc.getContext('2d'); x.clearRect(0, 0, 1080, 1920); for (let r = PR - 1; r >= 0; r--) for (let c = 0; c <= PS; c++) { const s = (r * 7 + c * 13) % 5 / 5, X = (c - (r % 2 ? .5 : 0)) * bw, Y0 = r * (bh - 1); let Y = Y0, a = 0; const alt = (PR - 1 - r) / PR; if (u < 0) { const v = kis((u + 1.15 - alt * .62 - s * .12) / .34); if (v <= 0) continue; Y = Y0 - (1 - v * v) * (Y0 + bh + 60); } else { const v = Math.max(0, u - .1 - alt * .5 - s * .16); Y = Y0 + v * v * 5200; a = v * v * (s - .4) * 3; if (Y > 2100) continue; } x.save(); x.translate(X + bw / 2, Y + bh / 2); x.rotate(a); x.shadowColor = '#000a'; x.shadowBlur = 24; x.drawImage(blk[(r * 3 + c * 5) % 7], -bw / 2, -bh / 2); x.restore(); } }

/* kumlanma: koyu geçişlerde basamak oluşmasını önler */
const gren = document.createElement('canvas'); gren.width = gren.height = 512; { const x = gren.getContext('2d'), d = x.createImageData(512, 512); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = s * 16807 % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
const gd = document.createElement('div'); gd.style = `position:absolute;inset:-512px;background:url(${gren.toDataURL()});opacity:.035;mix-blend-mode:overlay;z-index:60`; const vin = el('<div style="position:absolute;inset:0;z-index:59;background:radial-gradient(1100px 1500px at 50% 50%,#0000 62%,#0006)"></div>');

/* ---------- yürütme ---------- */
await Promise.all(['650 80px "Inter Tight"', '600 80px "Inter Tight"', '500 80px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'Külliye ığüşçö İ 123')));
FILM.append(pc, vin, gd); L.forEach((s, i) => s.z = i + 1);
window.LISTE = L.map(({ ad, bas, son }) => ({ ad, bas, son }));
/* yalnız istenen aralığın sahneleri kurulur; durum taşıyan sahneler kendi başından işletilir */
window.kur = async (a, b) => { for (const s of L) if (s.bas < b && s.son > a) { s.kat = el(`<div class="kat" style="z-index:${s.z};visibility:hidden"></div>`, FILM); if (s.ad === 'acilis') { uc(); tekBul(); } s.ciz = await s.kur(s.kat); } };
window.kare = (t, yazma) => { for (const s of L) { if (!s.ciz) continue; const g = t >= s.bas && t < s.son; if (g) { if (!yazma || !['acilis', 'yapi', 'soz', 'son'].includes(s.ad)) s.ciz(t - s.bas); s.kat.style.visibility = ''; } else s.kat.style.visibility = 'hidden'; } perdeCiz(t); const n = Math.round(t * 60); gd.style.transform = `translate(${n * 137 % 512}px,${n * 211 % 512}px)`; };
window.hazir = true;
