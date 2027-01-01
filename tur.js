// Tanıtım turu: ekranı buzlu camla örter, anlatılan yeri açıkta bırakır; cam karttan çıkan ok orayı gösterir. İlk adım karşılama, ötekiler bölümleri sırayla gezer.
const $ = id => document.getElementById(id), nav = s => `nav [data-s=${s}]`;
/* a: açıkta kalan yer (dizi birleşik tek alan sayılır), b: ikinci alan, cek: aşağı çekme hareketi gösterilir, alt: kart hep altta durur, p: açıklığın üst payı, im: karttaki simge */
const ADIM = [
  { s: 'bugun', a: [], ad: 'Külliye’ye hoş geldin', y: 'Bir dakikada bölümleri gezelim. Okların gösterdiği yerlere bak, kartı parmağınla yana kaydırarak da ilerleyebilirsin.', im: 'M12 4.500V2.500M4 20.500h16M5.500 20.500v-7h13v7M6.500 13.500a5.500 5.500 0 0 1 11 0M10 20.500v-2.500a2 2 0 0 1 4 0v2.500M12 8a5 5 0 0 0 0-3.500' },
  { s: 'bugun', a: ['#s-bugun .sah', '#yapiSat', '#asm'], ad: 'Yapın burada yükselir', y: 'Kıldığın her vakit bir taş koyar. Parmağınla çevirip her yanına bakabilirsin.', im: 'M4 20h16M5 20v-4.500h6V20M13 20v-4.500h6V20M9 15.500V11h6v4.500M12 7.500v-4M10 5.500l2-2 2 2' },
  { s: 'bugun', a: ['#koc', '#bes'], p: 0, ad: 'Kılınca işaretle', y: 'Vakit girince “Kıldım” burada çıkar. Alttaki vakitlere dokununca cemaatle ya da kaza olarak da işaretlersin.', im: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M8.200 12.200l2.700 2.700 5-5.400' },
  { s: 'bugun', a: ['#s-bugun .sah'], cek: true, ad: 'Aşağı çek, bırak', y: 'Konan taşlar baştan örülür. İlk taşını koyduktan sonra dene, Seri ekranında da çalışır.', im: 'M12 3.500v13M6.500 11.500L12 17l5.500-5.500M6 20.500h12' },
  { s: 'bugun', a: ['#ust'], ad: 'Görünümünü seç', y: 'Soldaki düğmede sekiz tema var. Sağdakiler sesi ve açık görünümü değiştirir.', im: 'M12 3.500a8.500 8.500 0 1 0 0 17c1.600 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800h2c1.800 0 3-1.300 3-3.500 0-4.700-3.800-8.500-8.500-8.500M8 12.500v.01M9.500 8.200v.01M14.500 8v.01' },
  { s: 'bugun', a: ['#vakitSat'], b: '#kibleBtn', ad: 'Vakitler ve kıble', y: 'Bu satır kendi akar, parmağınla iki yana da çekersin. Dokununca bütün vakitler, kerahat ve dinî günler açılır. Pusula simgesi kıbleyi gösterir.', im: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M15.500 8.500l-2 5-5 2 2-5z' },
  { s: 'seri', a: ['.tbas', '#takvim'], b: nav('seri'), ad: 'Serin ve takvimin', y: 'Bir güne dokunup geçmişi düzeltebilirsin. Ay ve Yıl’ın yanındaki düğme takvimin temasını değiştirir.' },
  { s: 'hedef', a: ['#hSec'], b: nav('hedef'), ad: 'Hedefler, kaza, mühürler', y: 'Haftalık hedefini ayarla, kendi hedefini yaz, kaza borcunu takip et. Kazandığın mühürler de burada.' },
  { s: 'tesbih', a: ['#tesModel:not([hidden]),#zikModel:not([hidden])', '#tesAlan:not([hidden]),#zikAlan:not([hidden])'], b: nav('tesbih'), cek: true, alt: true, ad: 'Namaz sonrası tesbihat', y: 'Tespihi aşağı kaydırarak çek ya da zikirmatiğe bas. Görünümünü ve modelini yukarıdan seçersin.' },
  { s: 'ayar', a: ['#yedekKutu'], b: nav('ayar'), ad: 'Yedeğini aç', y: 'Kayıtların bu telefonda durur. Yedeği açıp kodunu saklarsan uygulama silinse de hepsi geri gelir.' }
];
const BOS = [0, 0, 0, 0], az = () => matchMedia('(prefers-reduced-motion:reduce)').matches, kis = (x, a, b) => Math.max(a, Math.min(b, x)), OK = 58, yv = x => Math.round(x * 10) / 10;
const kutu = l => { const r = l.map(q => document.querySelector(q)).filter(x => x && x.offsetParent !== null || x?.closest('nav')).map(x => x.getBoundingClientRect()).filter(x => x.width && x.height); return r.length ? [Math.min(...r.map(x => x.left)), Math.min(...r.map(x => x.top)), Math.max(...r.map(x => x.right)), Math.max(...r.map(x => x.bottom))] : null; };
const yol = ([x, y, X, Y]) => { if (X - x < 2 || Y - y < 2) return ''; const r = Math.min(24, (X - x) / 2, (Y - y) / 2), k = (a, b) => `A${r} ${r} 0 0 1 ${a} ${b}`; return `M${x + r} ${y}H${X - r}${k(X, y + r)}V${Y - r}${k(X - r, Y)}H${x + r}${k(x, Y - r)}V${y + r}${k(x + r, y)}Z`; };
/* Karttan (sx, sy) hedefe (ex, ey) yay çizen ok; uç, yayın geliş yönüne bakar */
const okYol = (sx, sy, ex, ey) => {
  const dy = ey - sy, dx = ex - sx, cx = ex, cy = ey - dy * .7, a = Math.atan2(ey - cy, ex - cx), u = q => `${yv(ex - 10 * Math.cos(a + q))} ${yv(ey - 10 * Math.sin(a + q))}`;
  return [`M${yv(sx)} ${yv(sy)}C${yv(sx + dx * .1)} ${yv(sy + dy * .7)} ${yv(cx)} ${yv(cy)} ${yv(ex)} ${yv(ey)}`, `M${u(.58)}L${yv(ex)} ${yv(ey)}L${u(-.58)}`];
};

/* git: bölüm değiştirir, bitti: tur kapanınca */
export function tur(git, bitti) {
  const d = $('tur'), P = $('turPerde'), K = $('turKart'), E = $('turEl'), O = [...d.querySelectorAll('.turOk')], H = [[...BOS], [...BOS]]; let i = 0, son = '', ilk = true, bas = 0, sonY = null, kx = null, kd = 0;
  const hedefler = () => { const W = innerWidth, A = ADIM[i], a = kutu(A.a), b = A.b && kutu([A.b]), pay = (q, p, u = p) => q && [Math.max(6, q[0] - p), Math.max(6, q[1] - u), Math.min(W - 6, q[2] + p), Math.min(innerHeight - 6, q[3] + p)]; return [pay(a, 8, A.p), pay(b, 4)]; };
  /* Kart, okuna yer bırakarak alanın altına ya da üstüne konur; ikisine de sığmazsa en az örttüğü yere. Sekmeyi gösteren adımda alttaki oka da yer ayrılır */
  const kart = (a, b) => {
    const h = K.offsetHeight, V = innerHeight, dip = b && ADIM[i].b.startsWith('nav') ? b[1] - OK : V - 92, alt = dip - h; let y = (V - h) / 2;
    if (a) { const l = [Math.min(alt, a[3] + OK), Math.max(12, a[1] - OK - h)], ort = q => Math.max(0, Math.min(q + h, a[3]) - Math.max(q, a[1])); y = ADIM[i].alt || ort(l[0]) <= ort(l[1]) ? l[0] : l[1]; }
    y = Math.round(y); if (y !== sonY) { sonY = y; K.style.transform = `translate3d(-50%,${y}px,0)`; } return [y, y + h];
  };
  const oklar = (q, [ku, ka]) => q.forEach((h, j) => {
    if (j && h && q[0] && h[1] >= q[0][3]) ka = Math.max(ka, q[0][3]); // ikinci ok, arada kalan alanın üstünden geçmez, altından çıkar
    const G = O[j], W = innerWidth, kw = K.offsetWidth, sol = (W - kw) / 2 + 34, sag = (W + kw) / 2 - 34; let s = '';
    if (h) { const alta = h[1] >= ka, bos = alta ? h[1] - ka : ku - h[3]; if (bos >= 26) { const m = (h[0] + h[2]) / 2, genis = h[2] - h[0] > 120, yan = m > W / 2 + 4 ? -1 : 1, ex = genis ? m - yan * 26 : m, sx = kis(ex + yan * (genis ? 74 : 62), sol, sag), l = okYol(sx, alta ? ka + 7 : ku - 7, ex, alta ? h[1] - 8 : h[3] + 8); s = l.join('|'); } }
    if (G._s === s) return; G._s = s; G.toggleAttribute('hidden', !s); if (s) { const [g, u] = s.split('|'); G.children[0].setAttribute('d', g); G.children[1].setAttribute('d', u); G.style.setProperty('--iy', h[1] >= ka ? '5px' : '-5px'); }
  });
  const kare = t => {
    if (!d.open) return; const q = hedefler(), [a, b] = q, u = ilk || az() ? 1 : .2; q.forEach((q, j) => { const h = H[j]; if (!q) { h.splice(0, 4, ...BOS); return; } if (h[2] - h[0] < 2) { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; h.splice(0, 4, x - 3, y - 3, x + 3, y + 3); } for (let k = 0; k < 4; k++) { h[k] += (q[k] - h[k]) * u; if (Math.abs(q[k] - h[k]) < .4) h[k] = q[k]; } }); ilk = false;
    const s = H.map(h => yol(h.map(yv))).join(''); if (s !== son) { son = s; P.style.clipPath = `path(evenodd,"M0 0H${innerWidth}V${innerHeight}H0Z${s}")`; for (const c of $('turCam').children) c.setAttribute('d', s); }
    oklar(q, kart(a, b)); const c = ADIM[i].cek && a && !az(); E.hidden = !c; if (c) { const z = ((t - bas) % 2200) / 2200, o = Math.min(1, z * 6, (1 - z) * 4), q = kis((z - .15) / .5, 0, 1), e = q * q * (3 - 2 * q), B = Math.min(130, (a[3] - a[1]) * .4); E.style.opacity = Math.max(0, o); E.style.transform = `translate3d(${(a[0] + a[2]) / 2 - 24}px,${a[1] + (a[3] - a[1]) * .25 + B * e}px,0)`; }
    requestAnimationFrame(kare);
  };
  const adim = n => {
    d.classList.toggle('geri', n < i); i = n; const A = ADIM[i], N = ADIM.length - 1; git(A.s); bas = performance.now(); $('turAd').textContent = A.ad; $('turYazi').textContent = A.y; d.classList.toggle('bas', !i);
    $('turSim').innerHTML = A.im ? `<path d="${A.im}"/>` : document.querySelector(A.b + ' svg').innerHTML; $('turSay').textContent = i ? `${i} / ${N}` : ''; $('turNo').innerHTML = ADIM.slice(1).map((_, k) => `<i${k < i ? ` class="${k === i - 1 ? 'on' : 'gec'}"` : ''}></i>`).join(''); $('turGeri').hidden = !i; $('turIleri').textContent = i ? i === N ? 'Başla' : 'İleri' : 'Gezelim'; $('turGec').hidden = i === N;
    d.classList.remove('gir'); void K.offsetWidth; d.classList.add('gir'); // geçiş animasyonları her adımda baştan
    if (i) { const e = document.querySelector(A.a.at(-1)), r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 90) scrollTo(0, Math.max(0, scrollY + (document.querySelector(A.a[0]).getBoundingClientRect().top - 70))); } $('turAd').focus({ preventScroll: true });
  };
  const ileri = () => i < ADIM.length - 1 ? adim(i + 1) : d.close(), geri = () => i && adim(i - 1);
  $('turIleri').onclick = ileri; $('turGeri').onclick = geri; $('turGec').onclick = () => d.close();
  /* Kart yana kaydırılınca adım değişir */
  K.onpointerdown = e => { if (e.isPrimary && !e.target.closest('button')) { kx = e.clientX; kd = 0; try { K.setPointerCapture(e.pointerId); } catch {} } };
  K.onpointermove = e => { if (kx === null) return; kd = e.clientX - kx; if (!az()) { K.style.transition = 'none'; K.style.translate = `${yv(kd * .35)}px 0`; } };
  K.onpointerup = K.onpointercancel = e => { if (kx === null) return; kx = null; K.style.transition = ''; K.style.translate = ''; if (e.type === 'pointerup' && Math.abs(kd) > 56) { if (kd > 0) geri(); else if (i < ADIM.length - 1) ileri(); } };
  d.onkeydown = e => { if (e.key === 'ArrowRight' && i < ADIM.length - 1) ileri(); else if (e.key === 'ArrowLeft') geri(); };
  d.onclose = () => { d.onkeydown = null; git('bugun'); bitti?.(); }; d.showModal(); adim(0); requestAnimationFrame(kare);
}
