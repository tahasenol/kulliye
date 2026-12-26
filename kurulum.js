// Ana ekrana ekleme adımı: telefonu ve tarayıcıyı tanır, yalnız ona uyan adımları küçük çizimlerle gösterir.
const ua = navigator.userAgent, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"${/h\.01/.test(d) ? ' class="kal"' : ''}><path d="${d}"/></svg>`;
export const IOS = /iphone|ipad|ipod/i.test(ua) || (/mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1), ANDROID = /android/i.test(ua), TELEFON = IOS || ANDROID;
/* Instagram, Facebook gibi uygulamaların kendi penceresi ana ekrana ekleyemez. iOS'ta Safari görünümü (SFSafariViewController) Safari'den ayırt edilemez, onun için adımda ayrıca not var */
export const ORTAM = /Instagram|FBA[NV]|FB_IAB|Line\/|MicroMessenger|Snapchat|musical_ly|Bytedance|TikTok|LinkedInApp|Twitter|WhatsApp|GSA\//i.test(ua) || (ANDROID && /; wv\)/.test(ua)) || (IOS && !/Safari\//.test(ua)) ? 'ic'
  : IOS ? /CriOS|EdgiOS|FxiOS|OPT\/|OPiOS|DuckDuckGo|YaBrowser/i.test(ua) ? 'iosDiger' : +(ua.match(/Version\/(\d+)/)?.[1]) >= 26 ? 'safari26' : 'safari' : /SamsungBrowser/i.test(ua) ? 'samsung' : 'android';

const PAY = 'M12 14.500V3M8 6.500L12 2.500l4 4M7.500 10H5.500v11h13V10h-2', UC = 'M5 12h.01M12 12h.01M19 12h.01', UCD = 'M12 5h.01M12 12h.01M12 19h.01', ARTI = 'M4 4h16v16H4zM12 8.500v7M8.500 12h7', CIZGI = 'M4 6.500h16M4 12h16M4 17.500h16', DIS = 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6';
const EV = { r: 'ev', g: '<img src="simge/192.png" alt="">', b: 'Külliye’yi ana ekrandan aç' }, LISTE = { r: 'liste', g: svg(ARTI), b: '“Ana Ekrana Ekle”yi seç', n: 'Aşağı kaydır, sonra “Ekle”ye dokun' };
const ADIM = {
  safari26: [{ r: 'alt26', g: svg(UC), b: 'Sağ alttaki üç noktaya dokun', n: 'Paylaş simgesi varsa ona dokun' }, { r: 'menu26', g: svg(PAY), b: '“Paylaş”ı seç' }, LISTE, EV],
  safari: [{ r: 'altPay', g: svg(PAY), b: 'Alttaki Paylaş’a dokun', n: 'Pusula varsa önce ona dokun' }, LISTE, EV],
  iosDiger: [{ r: 'ustPay', g: svg(PAY), b: 'Adres çubuğundaki Paylaş’a dokun' }, LISTE, EV],
  android: [{ r: 'ustNok', g: svg(UCD), b: 'Tarayıcının menüsünü aç', n: 'Genellikle sağ üstteki üç nokta' }, { r: 'menuAnd', g: svg(ARTI), b: '“Ana ekrana ekle”yi seç', n: 'Bazı telefonlarda “Uygulamayı yükle” yazar' }, EV],
  samsung: [{ r: 'altCiz', g: svg(CIZGI), b: 'Sağ alttaki üç çizgiye dokun' }, { r: 'menuSam', g: svg(ARTI), b: '“Sayfa ekle”, sonra “Ana ekran”' }, EV],
  ic: [{ r: 'icNok', g: svg(IOS ? UC : UCD), b: 'Bu pencerenin menüsünü aç', n: 'Genellikle sağ üstteki üç nokta' }, { r: 'icList', g: svg(DIS), b: '“Tarayıcıda aç”ı seç', n: IOS ? '“Safari’de aç” da yazabilir' : '“Chrome’da aç” da yazabilir' }]
};

/* ---------- çizimler: telefonun ilgili yarısı, dokunulacak yer yapının renginde ---------- */
const im = (x, y, b, d, s = '') => `<g transform="translate(${x - b / 2} ${y - b / 2}) scale(${b / 24})"><path class="im ${s}" d="${d}"/></g>`, kutu = (x, y, w, h, r, s = 'c1') => `<rect class="${s}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, yazi = (x, y, t, s = '') => `<text class="${s}" x="${x}" y="${y}">${t}</text>`;
const nokta = (x, y, r) => `<circle class="halka" cx="${x}" cy="${y}" r="${r}"/><circle class="hed" cx="${x}" cy="${y}" r="${r}"/>`;
const govde = ust => ust ? '<path class="cer" d="M20 222V48a36 36 0 0 1 36-36h148a36 36 0 0 1 36 36v174"/>' + kutu(107, 21, 46, 11, 5.5, 'c2') : '<path class="cer" d="M20 0v172a36 36 0 0 0 36 36h148a36 36 0 0 0 36-36V0"/>';
const sayfa = y => kutu(48, y, 36, 36, 9, 'c2') + kutu(94, y + 5, 88, 9, 4.5, 'c2') + kutu(94, y + 21, 56, 8, 4, 'c1') + kutu(48, y + 50, 164, 8, 4) + kutu(48, y + 65, 128, 8, 4);
const satirlar = (x, y, w, l, sat = 32) => l.map((q, i) => { const Y = y + i * sat; return q ? `<g class="hedSat">${kutu(x + 5, Y + 2, w - 10, sat - 4, 10, 'hed')}</g>` + im(x + w - 24, Y + sat / 2, 15, q[1], 'uz') + yazi(x + 17, Y + sat / 2 + 4.5, q[0], 'uz') : kutu(x + 17, Y + sat / 2 - 4, 54 + (i * 37) % 48, 8, 4, 'c2') + kutu(x + w - 31, Y + sat / 2 - 7, 14, 14, 4, 'c2'); }).join('');
const adres = (x, y, w, h) => kutu(x, y, w, h, h / 2) + kutu(x + w / 2 - 34, y + h / 2 - 4, 68, 8, 4, 'c2');
const RESIM = {
  alt26: () => govde() + sayfa(18) + `<circle class="c1" cx="52" cy="172" r="15"/>` + im(52, 172, 14, 'M15 5l-7 7 7 7') + adres(74, 157, 112, 30) + nokta(208, 172, 15) + im(208, 172, 16, UC, 'uz kal'),
  menu26: () => govde() + sayfa(4) + kutu(84, 44, 142, 146, 20, 'men') + satirlar(84, 52, 142, [['Paylaş', PAY], 0, 0, 0]),
  altPay: () => govde() + sayfa(14) + adres(36, 124, 188, 28) + im(52, 178, 16, 'M15 5l-7 7 7 7') + im(90, 178, 16, 'M9 5l7 7-7 7') + nokta(130, 177, 17) + im(130, 176, 19, PAY, 'uz') + im(170, 178, 16, 'M12 6v14C10 18 6 18 3 18.500V5c3-.5 7-.5 9 1.500C14 4.500 18 4.500 21 5v13.500c-3-.5-7-.5-9 1.500') + im(208, 178, 16, 'M8 8h12v12H8zM4 16V4h12'),
  ustPay: () => govde(1) + adres(36, 46, 188, 32) + nokta(206, 62, 15) + im(206, 61, 16, PAY, 'uz') + sayfa(100),
  liste: () => govde() + kutu(28, 14, 204, 186, 24, 'men') + [0, 1, 2, 3].map(i => kutu(46 + i * 46, 28, 30, 30, 8, 'c2')).join('') + satirlar(28, 70, 204, [0, 0, ['Ana Ekrana Ekle', ARTI], 0], 30),
  ustNok: () => govde(1) + adres(36, 46, 152, 32) + nokta(208, 62, 15) + im(208, 62, 17, UCD, 'uz kal') + sayfa(100),
  menuAnd: () => govde(1) + sayfa(100) + kutu(76, 44, 150, 166, 14, 'men') + satirlar(76, 50, 150, [0, 0, 0, ['Ana ekrana ekle', ARTI], 0], 31),
  altCiz: () => govde() + sayfa(24) + im(54, 172, 16, 'M15 5l-7 7 7 7') + im(92, 172, 16, 'M9 5l7 7-7 7') + im(130, 172, 16, 'M4 11l8-7 8 7v9H4z') + im(168, 172, 16, 'M8 8h12v12H8zM4 16V4h12') + nokta(206, 172, 15) + im(206, 172, 15, CIZGI, 'uz'),
  menuSam: () => govde() + sayfa(4) + kutu(28, 60, 204, 138, 24, 'men') + satirlar(28, 68, 204, [0, ['Sayfa ekle', ARTI], 0, 0], 30),
  icNok: () => govde(1) + im(48, 62, 14, 'M5 5l14 14M19 5L5 19') + kutu(94, 58, 72, 8, 4, 'c2') + nokta(208, 62, 15) + im(208, 62, 17, IOS ? UC : UCD, 'uz kal') + sayfa(100),
  icList: () => govde(1) + sayfa(100) + kutu(76, 44, 150, 136, 16, 'men') + satirlar(76, 50, 150, [0, ['Tarayıcıda aç', DIS], 0, 0], 31),
  ev: () => { let s = govde(); for (let i = 0; i < 12; i++) { const x = 42 + (i % 4) * 47, y = 6 + (i / 4 | 0) * 52; s += i === 6 ? `<rect class="halka kare" x="${x - 1}" y="${y - 1}" width="37" height="37" rx="10"/><image href="simge/192.png" x="${x - 1}" y="${y - 1}" width="37" height="37" clip-path="inset(0 round 9px)"/>` + yazi(x + 17.5, y + 47, 'Külliye', 'ad') : kutu(x, y, 35, 35, 9, 'c1'); } return s + kutu(34, 164, 192, 38, 18, 'c1'); }
};
const resim = r => `<svg viewBox="0 0 260 222" class="${/^(ust|menuAnd|ic)/.test(r) ? 'ustten' : 'alttan'}">${RESIM[r]()}</svg>`;

/* ---------- adımların akışı: kendiliğinden ilerler, dokununca o adımda durur ---------- */
let zam = 0; export const dur = () => { clearInterval(zam); zam = 0; };
export function goster(liste, yer, tek) {
  dur(); if (tek) { liste.hidden = true; liste.innerHTML = ''; yer.innerHTML = resim('ev'); return; }
  const A = ADIM[ORTAM]; liste.hidden = false; liste.innerHTML = A.map(a => `<li><button>${a.g}<span><b>${a.b}</b>${a.n ? `<i>${a.n}</i>` : ''}</span></button></li>`).join('');
  const L = [...liste.querySelectorAll('button')], sec = i => { L.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); yer.innerHTML = resim(A[i].r); };
  L.forEach((b, i) => b.onclick = () => { dur(); sec(i); }); sec(0); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let n = 0; zam = setInterval(() => { if (document.hidden) return; if (++n > A.length * 4) return dur(); sec(n % A.length); }, 2800);
}
export const chromeAc = () => { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`; };
