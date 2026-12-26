// İlk kurulumdan sonraki tanıtım turu: ekranı karartır, anlatılan yeri açıkta bırakır, bölümleri sırayla gezer.
const $ = id => document.getElementById(id), nav = s => `nav [data-s=${s}]`;
/* a: açıkta kalan yer (dizi birleşik tek alan sayılır), b: ikinci alan */
const ADIM = [
  { s: 'bugun', a: ['#s-bugun .sah', '#yapiSat', '#asm'], ad: 'Yapın burada yükselir', y: 'Kıldığın her vakit bir taş koyar. Parmağınla çevirip her yanına bakabilirsin.' },
  { s: 'bugun', a: ['#koc', '#bes'], ad: 'Kılınca işaretle', y: 'Vakit girince “Kıldım” burada çıkar. Alttaki vakitlere dokununca cemaatle ya da kaza olarak da işaretlersin.' },
  { s: 'bugun', a: ['#s-bugun .sah'], cek: true, ad: 'Aşağı çek, bırak', y: 'Konan taşlar baştan örülür. İlk taşını koyduktan sonra dene, Seri ekranında da çalışır.' },
  { s: 'bugun', a: ['#ust'], ad: 'Görünümünü seç', y: 'Soldaki düğmede altı tema var. Sağdakiler sesi ve açık görünümü değiştirir.' },
  { s: 'bugun', a: ['#vakitSat'], b: '#kibleBtn', ad: 'Vakitler ve kıble', y: 'Bu satır bütün vakitleri, kerahati ve dinî günleri açar. Pusula simgesi kıbleyi gösterir.' },
  { s: 'seri', a: ['.tbas', '#takvim'], b: nav('seri'), ad: 'Serin ve takvimin', y: 'Bir güne dokunup geçmişi düzeltebilirsin. Ay ve Yıl’ın yanındaki düğme takvimin temasını değiştirir.' },
  { s: 'hedef', a: ['#hSec'], b: nav('hedef'), ad: 'Hedefler, kaza, mühürler', y: 'Haftalık hedefini ayarla, kendi hedefini yaz, kaza borcunu takip et. Kazandığın mühürler de burada.' },
  { s: 'tesbih', a: ['#tesModel', '#tesAlan'], b: nav('tesbih'), cek: true, ad: 'Namaz sonrası tesbihat', y: 'Tespihi aşağı kaydırarak çek. Görünümünü ve modelini yukarıdan seçersin.' },
  { s: 'ayar', a: ['#yedekKutu'], b: nav('ayar'), ad: 'Yedek almayı unutma', y: 'Kayıtların yalnızca bu telefonda. Ara sıra yedek al. Hatırlatmalar, sesler ve bu tur da Ayarlar’da.' }
];
const BOS = [0, 0, 0, 0], az = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const kutu = l => { const r = l.map(q => document.querySelector(q)).filter(x => x && x.offsetParent !== null || x?.closest('nav')).map(x => x.getBoundingClientRect()).filter(x => x.width && x.height); return r.length ? [Math.min(...r.map(x => x.left)), Math.min(...r.map(x => x.top)), Math.max(...r.map(x => x.right)), Math.max(...r.map(x => x.bottom))] : null; };
const yol = ([x, y, X, Y]) => { if (X - x < 2 || Y - y < 2) return ''; const r = Math.min(20, (X - x) / 2, (Y - y) / 2), k = (a, b) => `A${r} ${r} 0 0 1 ${a} ${b}`; return `M${x + r} ${y}H${X - r}${k(X, y + r)}V${Y - r}${k(X - r, Y)}H${x + r}${k(x, Y - r)}V${y + r}${k(x + r, y)}Z`; };

/* git: bölüm değiştirir, bitti: tur kapanınca */
export function tur(git, bitti) {
  const d = $('tur'), P = $('turPerde'), K = $('turKart'), E = $('turEl'), H = [[...BOS], [...BOS]]; let i = 0, son = '', ilk = true, bas = 0;
  const hedefler = () => { const W = innerWidth, A = ADIM[i], ust = 6, a = kutu(A.a), b = A.b && kutu([A.b]), pay = (q, p) => q && [Math.max(6, q[0] - p), Math.max(ust, q[1] - p), Math.min(W - 6, q[2] + p), Math.min(innerHeight - 6, q[3] + p)]; return [pay(a, 8), pay(b, 4)]; };
  const kart = a => { // kart açık alanın altına ya da üstüne konur; ikisine de sığmazsa en az örttüğü yere
    const h = K.offsetHeight, V = innerHeight, alt = V - h - 90; let y = alt / 2; if (a) { const l = [Math.min(alt, a[3] + 14), Math.max(12, a[1] - 14 - h)], ort = q => Math.max(0, Math.min(q + h, a[3]) - Math.max(q, a[1])); y = ort(l[0]) <= ort(l[1]) ? l[0] : l[1]; } K.style.transform = `translate3d(-50%,${Math.round(y)}px,0)`;
  };
  const kare = t => {
    if (!d.open) return; const [a, b] = hedefler(), u = ilk || az() ? 1 : .2; [a, b].forEach((q, j) => { const h = H[j]; if (!q) { h.splice(0, 4, ...BOS); return; } if (h[2] - h[0] < 2) { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; h.splice(0, 4, x - 3, y - 3, x + 3, y + 3); } for (let k = 0; k < 4; k++) { h[k] += (q[k] - h[k]) * u; if (Math.abs(q[k] - h[k]) < .4) h[k] = q[k]; } }); ilk = false;
    const s = H.map(h => yol(h.map(x => Math.round(x * 10) / 10))).join(''); if (s !== son) { son = s; P.style.clipPath = `path(evenodd,"M0 0H${innerWidth}V${innerHeight}H0Z${s}")`; $('turCizgi').setAttribute('d', s); }
    kart(a); const c = ADIM[i].cek && a && !az(); E.hidden = !c; if (c) { const z = ((t - bas) % 2200) / 2200, o = Math.min(1, z * 6, (1 - z) * 4), q = Math.min(1, Math.max(0, (z - .15) / .5)), e = q * q * (3 - 2 * q), B = Math.min(130, (a[3] - a[1]) * .4); E.style.opacity = Math.max(0, o); E.style.transform = `translate3d(${(a[0] + a[2]) / 2 - 24}px,${a[1] + (a[3] - a[1]) * .25 + B * e}px,0)`; }
    requestAnimationFrame(kare);
  };
  const adim = n => {
    i = n; const A = ADIM[i]; git(A.s); bas = performance.now(); $('turAd').textContent = A.ad; $('turYazi').textContent = A.y; $('turNo').innerHTML = ADIM.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join(''); $('turNo').setAttribute('aria-label', `${i + 1} / ${ADIM.length}`); $('turGeri').hidden = !i; $('turIleri').textContent = i === ADIM.length - 1 ? 'Başla' : 'İleri';
    const e = document.querySelector(A.a.at(-1)), r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 90) scrollTo(0, Math.max(0, scrollY + (document.querySelector(A.a[0]).getBoundingClientRect().top - 70))); $('turAd').focus({ preventScroll: true });
  };
  $('turIleri').onclick = () => i < ADIM.length - 1 ? adim(i + 1) : d.close(); $('turGeri').onclick = () => adim(i - 1); $('turGec').onclick = () => d.close();
  d.onclose = () => { git('bugun'); bitti?.(); }; d.showModal(); adim(0); requestAnimationFrame(kare);
}
