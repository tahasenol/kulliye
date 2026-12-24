import { V, TUR, TEMA, SEHIRLER } from './veri.js';
import { ciz, ren, YAPILAR } from './sahne.js';
import { DK, vakit, bitis, bugun, kaydir, saat, haftaGunu, yaz, hicri, sonGun, yerSec, ilceler, merkez, indir, yakinSehir } from './vakit.js';

const $ = id => document.getElementById(id), kac = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ANAHTAR = 'kulliye-1', cerceve = self !== top, yalin = matchMedia('(display-mode:standalone)').matches || navigator.standalone;

/* ---------- kayıt: yalnız bu cihazda ---------- */
const bos = () => ({ sehir: null, ilce: null, tema: 'tas', bas: 0, kayit: {}, muaf: {}, hedef: { sabah: 5, cemaat: 3, tam: 6 }, yedek: 0 });
const gecerli = d => d && typeof d === 'object' && d.kayit && typeof d.kayit === 'object';
function temizle(d) { const o = { ...bos(), ...d, kayit: {}, muaf: {} }; for (const [k, g] of Object.entries(d.kayit)) if (/^\d{4}-\d\d-\d\d$/.test(k)) { const q = Object.fromEntries(Object.entries(g || {}).filter(([v, t]) => V.some(x => x[0] === v) && TUR[t])); if (Object.keys(q).length) o.kayit[k] = q; } for (const k of Object.keys(d.muaf || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.muaf[k] = 1; if (!SEHIRLER.some(s => s.ad === o.sehir)) o.sehir = o.ilce = null; if (o.ilce) o.ilce = /^\d+$/.test(o.ilce.no) ? { ad: String(o.ilce.ad), no: String(o.ilce.no) } : null; if (!TEMA[o.tema]) o.tema = 'tas'; o.bas = o.bas > 1.75e12 && o.bas < Date.now() ? +o.bas : 0; o.hedef = Object.fromEntries(Object.entries(bos().hedef).map(([k, v]) => [k, Math.max(1, +d.hedef?.[k] || v)])); return o; }
let D; try { D = JSON.parse(localStorage.getItem(ANAHTAR)); } catch {} D = gecerli(D) ? temizle(D) : bos();
let kayitHata = false; const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { kayitHata = true; } };
if (D.sehir) yerSec(D);

/* ---------- hesap ---------- */
const adet = k => Object.keys(D.kayit[k] || {}).length;
const ilkGun = () => { const a = D.bas ? bugun(D.bas) : bugun(), b = Object.keys(D.kayit).sort()[0]; return b && b < a ? b : a; };
// İlk gün, uygulama kurulmadan önce çıkmış vakitler istenmez
const gerek = k => V.map(x => x[0]).filter(v => D.kayit[k]?.[v] || k !== bugun(D.bas || Date.now()) || bitis(k, v) > D.bas);
const eksikler = k => D.muaf[k] ? [] : gerek(k).filter(v => !D.kayit[k]?.[v]);
const tamam = k => adet(k) > 0 && !gerek(k).some(v => !D.kayit[k]?.[v]);
function seri() {
  const b = bugun(), ilk = ilkGun(); let n = tamam(b) ? 1 : 0, k = kaydir(b, -1); while (k >= ilk && (tamam(k) || D.muaf[k])) { if (!D.muaf[k]) n++; k = kaydir(k, -1); }
  const kopuk = k >= ilk ? k : null; let geri = 0; if (kopuk) { let q = kaydir(k, -1); while (q >= ilk && (tamam(q) || D.muaf[q])) { if (!D.muaf[q]) geri++; q = kaydir(q, -1); } } return { n, kopuk, geri };
}
function enUzun() { let e = 0, n = 0; const b = bugun(); for (let k = ilkGun(); k <= b; k = kaydir(k, 1)) { if (D.muaf[k]) continue; if (tamam(k)) e = Math.max(e, ++n); else if (k < b) n = 0; } return e; }
const hepsi = () => Object.entries(D.kayit).flatMap(([k, g]) => Object.entries(g).map(([v, t]) => ({ k, v, t })));
const toplam = () => Object.keys(D.kayit).reduce((t, k) => t + adet(k), 0);
const eksik = () => { let n = 0; for (let k = ilkGun(), b = bugun(); k < b; k = kaydir(k, 1)) n += eksikler(k).length; return n; };
/* Yapı kılınan toplam vakitle yükselir, seri kopsa da yıkılmaz. Biten yapı bir sonraki vakte kadar ekranda kalır */
const DEVIR = YAPILAR.reduce((t, y) => t + y[1] * 5, 0);
function insaat(n = toplam()) { const tur = n ? Math.floor((n - 1) / DEVIR) : 0; let q = n - tur * DEVIR, i = 0; while (i < YAPILAR.length - 1 && q > YAPILAR[i][1] * 5) q -= YAPILAR[i++][1] * 5; return { tur, i, q, P: YAPILAR[i][1] * 5 }; }

/* ---------- ortak ---------- */
let sekme = 'bugun', acikGun = null, ay = '', yon = .62, secili = null, silSor = false;
const tk = '<i class="tk"><svg viewBox="0 0 24 24"><path d="M5 12.500l5 5L19 7"/></svg></i>';
const sure = ms => { const d = Math.max(1, Math.ceil(ms / DK)), s = Math.floor(d / 60); return s ? `${s}:${String(d % 60).padStart(2, '0')}` : `${d} dk`; };
const cumaMi = (k, v) => v === 'o' && haftaGunu(k) === 4;
let zam; const bildir = s => { $('not').textContent = s; $('not').classList.add('ac'); clearTimeout(zam); zam = setTimeout(() => $('not').classList.remove('ac'), 3400); };
const simdiki = () => { const b = bugun(), t = Date.now(), w = vakit(b), v = V.find(([x]) => t >= w[x] && t < bitis(b, x)); return { b, t, v, sonra: v ? null : ['o', 'Öğleye'] }; };

/* ---------- Bugün ---------- */
let dus = 0;
function sahneCiz() { const { i, q, P } = insaat(), b = Math.min(q, adet(bugun())); ciz($('sahne'), TEMA[D.tema], { i, konan: q, dun: q === P ? q : q - b, yon, dus, ust: 128 }); }
function bugunCiz(sahne = true) {
  const { b, t, v } = simdiki(), w = vakit(b), g = D.kayit[b] || {}, r = seri(), { i, q, P, tur } = insaat();
  $('yer').textContent = D.ilce && D.ilce.ad !== D.sehir ? D.ilce.ad : D.sehir; $('tarih').textContent = [yaz(b, { day: 'numeric', month: 'long', weekday: 'long' }), hicri(b).replace(/ \d+$/, '')].filter(Boolean).join(' · ');
  if (!sayiyor) $('sayi').textContent = r.n; $('yapi').textContent = YAPILAR[i][0] + (tur ? `, ${tur + 1}. tur` : ''); $('kalan').textContent = q === P ? 'Tamamlandı' : `${P - q} vakit sonra biter`; $('sahne').setAttribute('aria-label', `${YAPILAR[i][0]} inşaatı, ${P} vaktin ${q} tanesi kondu`);
  $('asm').innerHTML = YAPILAR.map((y, j) => `<i style="flex:${Math.sqrt(y[1])}"><u style="width:${j < i ? 100 : j === i ? q / P * 100 : 0}%"></u></i>`).join('');
  const ad = v && (cumaMi(b, v[0]) ? 'Cumanın' : v[2]), d = v && g[v[0]];
  $('koc').innerHTML = `<div><span class="alt">${v ? ad + ' çıkmasına' : cumaMi(b, 'o') ? 'Cumaya' : 'Öğleye'}</span><strong>${sure((v ? bitis(b, v[0]) : w.o) - t)}</strong></div>` + (v ? `<button class="go ${d ? 'on' : ''}" id="kildim">${d ? 'Kılındı' : 'Kıldım'}</button>` : '');
  $('bes').innerHTML = V.map(([x, a]) => { const yok = t < w[x], s = v?.[0] === x, k = g[x]; if (cumaMi(b, x)) a = 'Cuma'; const gec = !yok && !s && !k && eksikler(b).includes(x); return `<button class="${s ? 'simdi' : ''} ${yok ? 'yok' : ''} ${k ? 'on t-' + k : ''} ${gec ? 'gec' : ''}" data-v="${x}" ${yok ? 'disabled' : ''} aria-label="${a} ${saat(w[x])}, ${k ? TUR[k] : yok ? 'girmedi' : s ? 'şimdi' : 'işaretlenmedi'}">${a}${tk}<time>${saat(w[x])}</time></button>`; }).join('');
  const dun = kaydir(b, -1), e = dun >= ilkGun() ? eksikler(dun).length : 0; $('uyari').hidden = !e; if (e) $('uyariYazi').textContent = r.kopuk === dun && r.geri ? `Dünden ${e} vakit eksik. Kaza edersen ${r.geri} günlük serin sürer.` : `Dünden ${e} vakit eksik.`;
  $('ipucu').hidden = yalin || cerceve || D.ipucu; if (sahne) sahneCiz();
}
/* Açılışta sayı sıfırdan bugünkü seriye akar */
let sayiyor = 0; function sayac() { const n = seri().n, ben = ++sayiyor; if (n < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) { sayiyor = 0; $('sayi').textContent = n; return; }
  $('sayi').textContent = 0; let t0 = 0; const T = Math.min(2200, 700 + n * 14), adim = t => { if (ben !== sayiyor) return; t0 ||= t; const u = Math.min(1, (t - t0) / T); $('sayi').textContent = Math.round(n * (1 - (1 - u) ** 3.2)); if (u < 1) requestAnimationFrame(adim); else { sayiyor = 0; $('sayi').textContent = seri().n; } }; requestAnimationFrame(() => requestAnimationFrame(adim)); }
/* ---------- işaretleme ---------- */
function isle(k, v, t) {
  const once = insaat(), tamdi = tamam(k), yeni = t && !D.kayit[k]?.[v]; if (t) (D.kayit[k] ??= {})[v] = t; else if (D.kayit[k]) { delete D.kayit[k][v]; if (!adet(k)) delete D.kayit[k]; }
  sakla(); const s = insaat(), bitti = yeni && s.q === s.P, son = () => { if (kayitHata) bildir('Kayıt saklanamadı, telefonda yer kalmamış olabilir'); else if (bitti) bildir(`${YAPILAR[s.i][0]} tamamlandı`); else if (!tamdi && tamam(k)) bildir(k === bugun() ? `Gün tamam, seri ${seri().n}` : 'Gün tamamlandı'); };
  if (acikGun) gunCiz(); if (sekme !== 'bugun') { ekran(); return son(); }
  if (!yeni || matchMedia('(prefers-reduced-motion:reduce)').matches) { bugunCiz(); return son(); }
  bugunCiz(false); const t0 = performance.now(), adim = n => { const u = Math.min(1, Math.max(0, (n - t0) / 420)); dus = u < 1 ? 1 - u * u : 0; sahneCiz(); if (u < 1) requestAnimationFrame(adim); else son(); }; dus = 1; requestAnimationFrame(adim);
}
/* ---------- gün penceresi ---------- */
function gunAc(k) { acikGun = k; gunCiz(); if (!$('gun').open) $('gun').showModal(); }
function gunCiz() {
  const k = acikGun, b = bugun(), g = D.kayit[k] || {}, t = Date.now(); $('gunAd').textContent = k === b ? 'Bugün' : k === kaydir(b, -1) ? 'Dün' : yaz(k, { day: 'numeric', month: 'long', weekday: 'long' });
  $('gunListe').innerHTML = V.map(([v, a]) => { const w = vakit(k)[v], yok = t < w, acik = !yok && t < bitis(k, v); return `<li class="${yok ? 'yok' : ''}"><div><b>${cumaMi(k, v) ? 'Cuma' : a}</b><time>${saat(w)}</time></div><div class="sec" role="group" aria-label="${a}">${Object.entries(TUR).map(([q, s]) => `<button data-v="${v}" data-t="${q}" aria-pressed="${g[v] === q}" ${yok || (q === 'k' && acik) ? 'disabled' : ''}>${s}</button>`).join('')}</div></li>`; }).join('');
  $('muaf').textContent = D.muaf[k] ? 'Muaf günü geri al' : 'Bu günü muaf say'; $('muaf').setAttribute('aria-pressed', !!D.muaf[k]);
}
$('gunListe').onclick = e => { const x = e.target.closest('button'); if (x) isle(acikGun, x.dataset.v, D.kayit[acikGun]?.[x.dataset.v] === x.dataset.t ? '' : x.dataset.t); };
$('muaf').onclick = () => { if (D.muaf[acikGun]) delete D.muaf[acikGun]; else D.muaf[acikGun] = 1; sakla(); gunCiz(); ekran(); };
$('gun').onclose = () => acikGun = null; for (const d of document.querySelectorAll('dialog')) d.onclick = e => { if (e.target === d && d.id !== 'hosgeldin') d.close(); };

/* ---------- Seri ---------- */
const kucukler = new Map();
function kucuk(c, j, konan) { const a = [D.tema, j, konan].join(), e = kucukler.get(a); if (e) { c.width = e.width; c.height = e.height; c.getContext('2d').drawImage(e, 0, 0); } else { ciz(c, TEMA[D.tema], { i: j, konan }); kucukler.set(a, c); } }
function seriCiz() {
  const r = seri(), I = insaat(), b = bugun(), bitenAd = j => I.tur || j < I.i || (j === I.i && I.q === I.P); ay ||= b.slice(0, 7); const s = secili ?? I.i;
  $('no2').textContent = r.n; $('enUzun').textContent = `En uzun ${enUzun()} gün`; const dolu = j => j === I.i ? I.q : bitenAd(j) ? YAPILAR[j][1] * 5 : 0;
  $('yapilar').innerHTML = YAPILAR.map((y, j) => `<button data-j="${j}" aria-pressed="${j === s}" class="${bitenAd(j) ? 'var' : ''}"><canvas></canvas><b>${y[0]}</b><span>${j === I.i && I.q < I.P ? `%${Math.floor(I.q / I.P * 100)}` : bitenAd(j) ? 'Bitti' : `${y[1] * 5} vakit`}</span></button>`).join('');
  requestAnimationFrame(() => { if (sekme !== 'seri') return; ciz($('sahne2'), TEMA[D.tema], { i: s, konan: dolu(s), yon }); const l = [...$('yapilar').querySelectorAll('canvas')]; let j = 0; const bir = () => { const c = l[j]; if (!c?.isConnected) return; kucuk(c, j, dolu(j)); if (++j < l.length) requestAnimationFrame(bir); }; requestAnimationFrame(bir); });
  $('ozet').innerHTML = [[toplam(), 'konan vakit'], [YAPILAR.filter((_, j) => bitenAd(j) && !I.tur).length + (I.tur ? I.tur * 5 + I.i + (I.q === I.P ? 1 : 0) : 0), 'biten yapı'], [eksik(), 'kaza bekleyen']].map(x => `<div><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join('');
  const ilk = ay + '-01', say = new Date(Date.UTC(+ay.slice(0, 4), +ay.slice(5), 0)).getUTCDate(); $('ayAd').textContent = yaz(ilk, { month: 'long', year: 'numeric' }); $('ayIleri').disabled = ay >= b.slice(0, 7);
  $('takvim').innerHTML = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<span>${x}</span>`).join('') + '<i></i>'.repeat(haftaGunu(ilk)) + Array.from({ length: say }, (_, j) => { const k = kaydir(ilk, j), g = D.kayit[k] || {}, e = k >= ilkGun() && k < b ? eksikler(k) : []; return `<button data-g="${k}" ${k > b ? 'disabled' : ''} class="${tamam(k) ? 'tam' : ''} ${k === b ? 'bu' : ''}" aria-label="${yaz(k, { day: 'numeric', month: 'long' })}, ${D.muaf[k] ? 'muaf' : adet(k) + ' vakit'}">${j + 1}<em>${D.muaf[k] ? 'muaf' : V.map(([v]) => `<u class="${g[v] || (e.includes(v) ? 'x' : '')}"></u>`).join('')}</em></button>`; }).join('');
  const son = []; for (let k = kaydir(b, -1); k >= ilkGun() && son.length < 30; k = kaydir(k, -1)) if (!D.muaf[k]) son.push(k); const oran = V.map(([v, a]) => [a, son.length ? Math.round(son.filter(k => 'vc'.includes(D.kayit[k]?.[v] || '-')).length / son.length * 100) : 0]), zor = [...oran].sort((x, y) => x[1] - y[1])[0];
  $('oranKutu').hidden = son.length < 3; $('oranBas').textContent = zor[1] === 100 ? 'Her vakti vaktinde kılmışsın' : `En çok ${zor[0].toLocaleLowerCase('tr')} zorluyor`; $('oranAlt').textContent = `Son ${son.length} günde vaktinde kılma oranı`; $('oranlar').innerHTML = oran.map(x => `<li><span>${x[0]}</span><div class="cz"><i style="width:${x[1]}%"></i></div><b>%${x[1]}</b></li>`).join('');
}
$('yapilar').onclick = e => { const x = e.target.closest('button'); if (x) { secili = +x.dataset.j; const l = $('yapilar').scrollLeft; seriCiz(); $('yapilar').scrollLeft = l; } };
$('takvim').onclick = e => { const x = e.target.closest('button'); if (x) gunAc(x.dataset.g); };
const ayGez = n => { ay = new Date(Date.UTC(+ay.slice(0, 4), +ay.slice(5) - 1 + n, 1)).toISOString().slice(0, 7); seriCiz(); }; $('ayOnce').onclick = () => ayGez(-1); $('ayIleri').onclick = () => ayGez(1);

/* ---------- Hedefler ---------- */
function hedefCiz() {
  const b = bugun(), pzt = kaydir(b, -haftaGunu(b)), h = hepsi(), bu = h.filter(x => x.k >= pzt && x.k <= b), n = toplam();
  const deger = { sabah: bu.filter(x => x.v === 's' && x.t !== 'k').length, cemaat: bu.filter(x => x.t === 'c').length, tam: Array.from({ length: 7 }, (_, j) => kaydir(pzt, j)).filter(tamam).length };
  $('hedefler').innerHTML = [['sabah', 'Sabahı vaktinde', 7], ['cemaat', 'Cemaatle vakit', 35], ['tam', 'Beş vakti tam gün', 7]].map(([id, ad, max]) => { const m = deger[id], q = D.hedef[id]; return `<li><div><span>${ad}</span><b>${m} / ${q}</b></div><div class="cz"><i style="width:${Math.min(100, m / q * 100)}%"></i></div><button data-h="${id}" data-d="-1" ${q <= 1 ? 'disabled' : ''} aria-label="${ad} hedefini azalt">−</button><button data-h="${id}" data-d="1" ${q >= max ? 'disabled' : ''} aria-label="${ad} hedefini artır">+</button></li>`; }).join('');
  let sab = 0, sabM = 0, cum = 0, cumM = 0, haf = 0, hafM = 0, don = 0, kop = false, ard = 0;
  for (let k = ilkGun(); k <= b; k = kaydir(k, 1)) { if (D.muaf[k]) continue; const g = D.kayit[k] || {}, v = q => g[q] === 'v' || g[q] === 'c'; if (k < b || g.s) { sab = v('s') ? sab + 1 : 0; sabM = Math.max(sabM, sab); } if (haftaGunu(k) === 4 && (k < b || g.o)) { cum = g.o === 'c' ? cum + 1 : 0; cumM = Math.max(cumM, cum); } if (k < b || tamam(k)) { haf = V.every(([q]) => v(q)) ? haf + 1 : 0; hafM = Math.max(hafM, haf); if (tamam(k)) { ard++; if (kop) don = Math.max(don, ard); } else { ard = 0; kop = true; } } }
  const e = enUzun(), cem = h.filter(x => x.t === 'c').length; let top = 0; const yp = YAPILAR.map(y => top += y[1] * 5);
  const N = [['İlk taş', 'Bir vakit işaretle', n, 1], ['Çeşme ustası', 'İlk yapını bitir', n, yp[0]], ['Seher yedisi', 'Yedi sabah üst üste vaktinde', sabM, 7], ['Kesintisiz hafta', 'Yedi gün beş vakit vaktinde', hafM, 7], ['Dört cuma', 'Dört cumayı üst üste cemaatle', cumM, 4], ['Yirmi yedi', 'Yirmi yedi vakit cemaatle', cem, 27], ['Dönüş', 'Kopan seriden sonra yedi tam gün', don, 7], ['Kalfa', 'Camiyi bitir', n, yp[2]], ['Kırk sabah', 'Kırk sabah üst üste vaktinde', sabM, 40], ['Altmış altı', 'Alışkanlığın yerleştiği ortanca süre kadar seri', e, 66], ['Mimarbaşı', 'Külliyeyi bitir', n, yp[4]], ['Bir yıl', '365 günlük seri', e, 365]];
  $('nisanBas').textContent = `Başarımlar, ${N.filter(x => x[2] >= x[3]).length} / ${N.length}`; $('nisanlar').innerHTML = N.map(([ad, a, m, q]) => `<li class="${m >= q ? 'on' : ''}">${tk}<div><b>${ad}</b><span>${a}</span>${m >= q ? '' : `<div class="cz"><i style="width:${m / q * 100}%"></i></div>`}</div><em>${m >= q ? '' : `${m} / ${q}`}</em></li>`).join('');
}
$('hedefler').onclick = e => { const x = e.target.closest('button'); if (x) { D.hedef[x.dataset.h] += +x.dataset.d; sakla(); hedefCiz(); } };

/* ---------- yer ---------- */
const sehirSec = l => l.map(s => `<option>${s.ad}</option>`).join(''); $('sehir').innerHTML = $('sehir0').innerHTML = sehirSec(SEHIRLER);
let ilceL = {}; const kaynak = () => $('kaynak').textContent = sonGun() >= bugun() ? `Diyanet takvimi, ${yaz(sonGun(), { day: 'numeric', month: 'long' })} gününe kadar telefonda.` : 'Takvim indirilemedi. Vakitler Diyanet’in yöntemiyle cihazda hesaplanıyor, birkaç dakika sapabilir.';
async function yerKur(sehir, ilce = null) { D.sehir = sehir; D.ilce = ilce; sakla(); yerSec(D); ekran(); try { const l = ilceL[sehir] ??= await ilceler(sehir); if (D.sehir !== sehir) return; if (!D.ilce) { D.ilce = merkez(sehir, l); sakla(); yerSec(D); } await indir(); } catch {} ekran(); }
async function tazeleVakit() { if (!D.sehir || cerceve || !navigator.onLine || (D.ilce && sonGun() >= kaydir(bugun(), 7))) return; await yerKur(D.sehir, D.ilce); }
function konum(dugme, sonra) { if (!navigator.geolocation) return bildir('Bu tarayıcı konum vermiyor, şehri listeden seç'); dugme.disabled = true; navigator.geolocation.getCurrentPosition(p => { dugme.disabled = false; sonra(yakinSehir(p.coords.latitude, p.coords.longitude)); }, () => { dugme.disabled = false; bildir('Konum alınamadı, şehri listeden seç'); }, { timeout: 12000, maximumAge: 36e5 }); }
$('sehir').onchange = e => yerKur(e.target.value); $('ilce').onchange = e => yerKur(D.sehir, ilceL[D.sehir].find(x => x.no === e.target.value));
$('konum').onclick = e => konum(e.currentTarget, s => { yerKur(s); bildir(`Şehir ${s} seçildi`); }); $('konum0').onclick = e => konum(e.currentTarget, s => { $('sehir0').value = s; bildir(`${s} bulundu`); });
$('basla').onclick = () => { D.bas = Date.now(); $('hosgeldin').close(); yerKur($('sehir0').value); navigator.storage?.persist?.(); }; // Yalnız önizlemede: ekranları dolu görmek için örnek kayıt
$('ornek').onclick = () => { const b = bugun(); for (let n = 1; n <= 130; n++) { if (n === 40) continue; const r = n * 7919 % 97; D.kayit[kaydir(b, -n)] = Object.fromEntries(V.map(([v], i) => [v, (r + i * 13) % 11 === 0 ? 'k' : (r + i * 5) % 9 === 0 ? 'c' : 'v'])); } D.muaf[kaydir(b, -40)] = 1; delete D.kayit[kaydir(b, -60)].s; $('hosgeldin').close(); yerKur($('sehir0').value); };
$('hosgeldin').oncancel = e => e.preventDefault();

/* ---------- Ayarlar ---------- */
function ayarCiz() {
  $('sehir').value = D.sehir; const l = ilceL[D.sehir]; $('ilceSatir').hidden = !l && !D.ilce; $('ilce').innerHTML = (l || (D.ilce ? [D.ilce] : [])).map(x => `<option value="${x.no}">${kac(x.ad)}</option>`).join(''); if (D.ilce) $('ilce').value = D.ilce.no; kaynak();
  if (!l && !cerceve && navigator.onLine) ilceler(D.sehir).then(q => { ilceL[D.sehir] = q; if (sekme === 'ayar') ayarCiz(); }, () => ilceL[D.sehir] = undefined);
  $('sil').textContent = silSor ? 'Emin misin? Tüm kayıtlar silinir' : 'Tüm kayıtları sil'; $('yedekTarih').textContent = D.yedek ? `Son yedek ${new Date(D.yedek).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}.` : 'Henüz yedek alınmadı.';
  $('konum').hidden = $('yedekKutu').hidden = cerceve; $('paylasKutu').hidden = cerceve || !navigator.share;
}
$('yedekAl').onclick = async () => {
  const ad = `kulliye-yedek-${bugun()}.json`, f = new File([JSON.stringify({ uygulama: 'kulliye', ...D, yedek: 0 })], ad, { type: 'application/json' }); try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } D.yedek = Date.now(); sakla(); ayarCiz(); } catch (e) { if (e.name !== 'AbortError') bildir('Yedek alınamadı'); } };
$('yedekDosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.uygulama !== 'kulliye' || !gecerli(d)) throw 0; const y = temizle(d); delete y.uygulama; if (!y.sehir) { y.sehir = D.sehir; y.ilce = D.ilce; } D = y; sakla(); yerSec(D); tema(D.tema); ekran(); bildir(`Yedek yüklendi, ${toplam()} vakit`); tazeleVakit(); } catch { bildir('Bu dosya bir Külliye yedeği değil'); } };
$('paylas').onclick = () => navigator.share({ title: 'Külliye', text: 'Namaz takibi: her vakit bir taş.', url: location.origin + location.pathname }).catch(() => {});
$('sil').onclick = () => { if (!silSor) { silSor = true; return ayarCiz(); } silSor = false; D = { ...bos(), sehir: D.sehir, ilce: D.ilce, tema: D.tema, hedef: D.hedef, ipucu: D.ipucu, bas: Date.now() }; sakla(); git('bugun'); bildir('Kayıtlar silindi'); };

/* ---------- tema ---------- */
$('temalar').innerHTML = Object.entries(TEMA).map(([k, t]) => `<button data-tema="${k}" role="menuitemradio"><i style="background:linear-gradient(135deg,${t.r[0]} 50%,${t.r[1]} 50%)"></i>${t.ad}</button>`).join('');
function tema(k) { D.tema = k; const t = TEMA[k]; document.documentElement.style.setProperty('--v', t.v); $('temaRenk').style.background = `linear-gradient(135deg,${t.r[0]} 50%,${t.r[1]} 50%)`; $('temaBtn').setAttribute('aria-label', `Tema: ${t.ad}`); document.querySelectorAll('[data-tema]').forEach(b => b.setAttribute('aria-checked', b.dataset.tema === k)); }
const menu = a => { $('temalar').hidden = !a; $('temaBtn').setAttribute('aria-expanded', a); };
$('temaBtn').onclick = e => { e.stopPropagation(); menu($('temalar').hidden); }; $('temalar').onclick = e => { const b = e.target.closest('button'); if (b) { tema(b.dataset.tema); sakla(); menu(false); ekran(); } }; document.addEventListener('click', () => menu(false)); document.addEventListener('keydown', e => e.key === 'Escape' && menu(false));

/* ---------- gezinme ---------- */
function ekran() { if (!D.sehir) return; document.querySelectorAll('main>section').forEach(s => s.hidden = s.id !== 's-' + sekme); document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-current', x.dataset.s === sekme ? 'page' : 'false')); ({ bugun: bugunCiz, seri: seriCiz, hedef: hedefCiz, ayar: ayarCiz })[sekme](); }
function git(s) { const a = SEK.indexOf(sekme), b = SEK.indexOf(s); if (a === b) return scrollTo({ top: 0, behavior: 'smooth' }); document.documentElement.style.setProperty('--yonu', (b > a ? 14 : -14) + 'px'); sekme = s; mercek(b); silSor = false; secili = null; ay = ''; ekran(); scrollTo(0, 0); }
/* Cam menü: basılı tutunca mercek kabarır, parmağı izler, bırakınca en yakın sekmeye yaylanır. Bütün hareket CSS geçişi, 3D çizim sürerken de akar */
const SEK = ['bugun', 'seri', 'hedef', 'ayar'], nav = document.querySelector('nav'), mer = $('mercek'), cam = nav.querySelector('.cam'), kop = nav.querySelector('.kopya');
const yayEgri = (z, w) => { const l = []; for (let i = 0; i <= 40; i++) { const t = i / 40, q = w * Math.sqrt(1 - z * z); l.push((1 - Math.exp(-z * w * t) * (Math.cos(q * t) + z * w / q * Math.sin(q * t))).toFixed(4)); } l[40] = 1; return `linear(${l})`; };
const YAY = CSS.supports('transition-timing-function', 'linear(0,1)') ? yayEgri(.72, 11) : 'cubic-bezier(.3,1.35,.5,1)'; document.documentElement.style.setProperty('--yay', YAY);
let mx = 0; function yerles(x, g) { mx = x; mer.style.transition = kop.style.transition = g ? 'transform ' + g : 'none'; mer.style.transform = `translate3d(${x}px,0,0)`; kop.style.transform = `translate3d(${-x}px,0,0)`; }
const mercek = (i, g = '.6s ' + YAY) => yerles(i * mer.offsetWidth, g);
let tut = null; const kabar = (h = 0) => { const s = Math.min(.12, Math.abs(h) * .09); cam.style.transform = `scale(${1.13 + s},${1.2 - s})`; };
const birak = (e, sec) => { if (!tut || e.pointerId !== tut.id) return; clearTimeout(tut.dur); tut = null; nav.classList.remove('bas'); cam.style.transform = ''; const i = Math.round(mx / mer.offsetWidth); if (sec && SEK[i] !== sekme) git(SEK[i]); else { mercek(SEK.indexOf(sekme)); if (sec) scrollTo({ top: 0, behavior: 'smooth' }); } };
nav.addEventListener('pointerdown', e => { if (tut || e.button) return; nav.setPointerCapture(e.pointerId); const r = nav.getBoundingClientRect(), w = mer.offsetWidth, i = Math.min(3, Math.max(0, Math.floor((e.clientX - r.left - 4) / w))); tut = { id: e.pointerId, sol: r.left + 4, w, x0: e.clientX, x: e.clientX, t: e.timeStamp, dur: 0, cek: false }; nav.classList.add('bas'); kabar(); mercek(i, '.38s cubic-bezier(.22,1,.36,1)'); });
nav.addEventListener('pointermove', e => { if (!tut || e.pointerId !== tut.id) return; if (!tut.cek && Math.abs(e.clientX - tut.x0) < 5) return; tut.cek = true; const h = (e.clientX - tut.x) / Math.max(1, e.timeStamp - tut.t); tut.x = e.clientX; tut.t = e.timeStamp; let x = e.clientX - tut.sol - tut.w / 2; const son = tut.w * 3; x = x < 0 ? x * .15 : x > son ? son + (x - son) * .15 : x; yerles(x, '.13s cubic-bezier(.2,.8,.3,1)'); kabar(h); clearTimeout(tut.dur); tut.dur = setTimeout(kabar, 70); });
nav.addEventListener('pointerup', e => birak(e, true)); nav.addEventListener('pointercancel', e => birak(e, false)); nav.addEventListener('contextmenu', e => e.preventDefault());
nav.onclick = e => { const x = e.target.closest('button'); if (x && e.detail === 0) git(x.dataset.s); };
$('koc').onclick = e => { if (!e.target.closest('#kildim')) return; const { b, v } = simdiki(); if (!v) return; if (D.kayit[b]?.[v[0]]) gunAc(b); else isle(b, v[0], 'v'); };
$('bes').onclick = e => { const x = e.target.closest('button'); if (!x) return; const { b, v } = simdiki(), q = x.dataset.v; if (!D.kayit[b]?.[q] && v?.[0] === q) isle(b, q, 'v'); else gunAc(b); };
$('uyariBtn').onclick = () => gunAc(kaydir(bugun(), -1)); $('ipucuKapat').onclick = () => { D.ipucu = 1; sakla(); $('ipucu').hidden = true; };
for (const id of ['sahne', 'sahne2']) { const c = $(id); let x = null, ist = 0; c.onpointerdown = e => { if (TEMA[D.tema].duz) return; x = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (x === null) return; yon -= (e.clientX - x) * .009; x = e.clientX; ist ||= requestAnimationFrame(() => { ist = 0; if (id === 'sahne') sahneCiz(); else { const I = insaat(), s = secili ?? I.i; ciz(c, TEMA[D.tema], { i: s, konan: s === I.i ? I.q : I.tur || s < I.i ? YAPILAR[s][1] * 5 : 0, yon }); } }); }; c.onpointerup = c.onpointercancel = () => x = null; }
let sonG = '', sonS = ''; const nabiz = () => { if (!D.sehir || document.hidden) return; const { b, v } = simdiki(), s = v?.[0] || ''; if (sekme === 'bugun' && !dus) bugunCiz(b !== sonG || s !== sonS); sonG = b; sonS = s; };
let gizli = 0; setInterval(nabiz, 15000); document.addEventListener('visibilitychange', () => { if (document.hidden) { gizli = Date.now(); return; } sonG = ''; nabiz(); if (D.sehir && sekme === 'bugun' && gizli && Date.now() - gizli > 2e4) sayac(); tazeleVakit(); });
let en = innerWidth; addEventListener('resize', () => { if (innerWidth !== en) { en = innerWidth; mercek(SEK.indexOf(sekme), ''); ekran(); } });
if (!ren) $('sahneYok').hidden = false;
tema(D.tema); if (D.sehir) { ekran(); sayac(); tazeleVakit(); } else { $('hosgeldin').showModal(); $('konum0').hidden = cerceve; $('ornek').hidden = !cerceve; $('sehir0').value = 'İstanbul'; }
if ('serviceWorker' in navigator && !cerceve) { const eski = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); let yen = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (eski && !yen) { yen = true; location.reload(); } }); }
