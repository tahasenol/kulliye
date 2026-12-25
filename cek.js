// Aşağı çekme: sayfa en üstteyken parmağı izler. oyna(o) 0-1 arası çekişi bildirir, birak(tam) parmak kalkınca çalışır.
const ESIK = 150, KAYMA = 84;
export function cek(el, { hazir, basla, oyna, birak }) {
  let x0 = 0, y0 = 0, hal = 0, o = 0; const az = matchMedia('(prefers-reduced-motion:reduce)'); // hal: 0 boş, 1 yön belirsiz, 2 çekiliyor
  const yer = q => { el.style.transform = q ? `translate3d(0,${(KAYMA * q).toFixed(1)}px,0)` : ''; el.style.setProperty('--cek', q); };
  const bitir = tam => { if (hal === 2) { el.classList.add('don'); yer(0); el.classList.remove('tamCek', 'cekil'); birak(tam); } hal = 0; o = 0; };
  el.addEventListener('touchstart', e => { if (e.touches.length > 1) return bitir(false); hal = scrollY <= 0 && !az.matches && hazir() ? 1 : 0; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!hal) return; const dx = Math.abs(e.touches[0].clientX - x0), dy = e.touches[0].clientY - y0;
    if (hal === 1) { if (dy < 0 || dx > dy) { if (dx > 6 || dy < 0) hal = 0; return; } if (dy > 0 && e.cancelable) e.preventDefault(); if (dy < 10) return; hal = 2; y0 += 10; el.classList.remove('don'); el.classList.add('cekil'); basla(); }
    if (e.cancelable) e.preventDefault(); const u = Math.min(1, Math.max(0, (e.touches[0].clientY - y0) / ESIK)); if (u === o) return; o = u; yer(1 - (1 - u) ** 1.7); el.classList.toggle('tamCek', u === 1); oyna(u);
  }, { passive: false });
  el.addEventListener('touchend', () => bitir(o === 1)); el.addEventListener('touchcancel', () => bitir(false));
  return () => hal === 2;
}
