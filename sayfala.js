// Yana kaydırılan sayfalar: takvim parmağı izler, bırakınca bir sonraki ya da önceki aya oturur. Komşu sayfa yalnız çekilen yönde kurulur.
const az = matchMedia('(prefers-reduced-motion:reduce)'), ARA = 24;
/* pano(n): n sayfa ötenin öğesi, yoksa null. gec(n): sayfa değişti, yeni öğe yerine konmuştur */
export function sayfala(el, { pano, gec, tik }) {
  const iz = document.createElement('div'); iz.className = 'iz'; el.append(iz); let id = null, x0 = 0, y0 = 0, sx = 0, st = 0, h = 0, yer = 0, yan = null, yon = 0, on = false, oyun = null, ban = 0;
  const koy = q => { yer = q; iz.style.transform = q ? `translate3d(${q.toFixed(1)}px,0,0)` : ''; }, en = () => iz.offsetWidth + ARA, temiz = () => { yan?.remove(); yan = null; yon = 0; };
  const komsu = n => { if (yon === n) return yan; temiz(); yon = n; yan = pano(n); if (yan) { yan.classList.add('yan'); yan.style.left = n * en() + 'px'; yan.inert = true; iz.append(yan); } return yan; };
  function otur(n) {
    const y = n && yan, z = y ? -n * en() : 0, a = yer, h0 = iz.firstElementChild.offsetHeight, h1 = y ? yan.offsetHeight : h0, son = () => { if (!oyun) return; oyun = null; iz.style.height = ''; if (y) { yan.classList.remove('yan'); yan.style.left = ''; yan.inert = false; const e = yan; yan = null; iz.replaceChildren(e); } temiz(); koy(0); if (y) gec(n); };
    if (az.matches || a === z) { oyun = 1; return son(); } if (y) tik?.(); const sure = Math.max(200, Math.min(380, 420 - Math.abs(h) * 160)), o = { duration: sure, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }, t = iz.animate([{ transform: `translate3d(${a}px,0,0)` }, { transform: `translate3d(${z}px,0,0)` }], o); if (h1 !== h0) iz.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], o);
    oyun = { bit() { for (const q of iz.getAnimations()) q.cancel(); son(); } }; t.onfinish = () => oyun?.bit?.();
  }
  const bitir = () => oyun?.bit?.();
  el.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; bitir(); id = e.pointerId; x0 = sx = e.clientX; y0 = e.clientY; st = e.timeStamp; h = 0; on = false; });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!on) { if (Math.abs(e.clientY - y0) > 10 && Math.abs(e.clientY - y0) > Math.abs(dx)) { id = null; return; } if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0) * 1.2) return; on = true; x0 += Math.sign(dx) * 8; try { el.setPointerCapture(id); } catch {} }
    const d = e.clientX - x0, n = d < 0 ? 1 : -1, var_ = d && komsu(n); h = h * .5 + (e.clientX - sx) / Math.max(4, e.timeStamp - st) * .5; sx = e.clientX; st = e.timeStamp; koy(var_ ? Math.max(-en(), Math.min(en(), d)) : d * .22);
  });
  const bit = e => { if (e.pointerId !== id) return; id = null; if (!on) return; on = false; ban = e.timeStamp; if (e.timeStamp - st > 90) h = 0; const n = yer < 0 ? 1 : -1; otur(yan && yon === n && (Math.abs(yer) > en() * .3 || (Math.abs(h) > .35 && Math.sign(h) === -n)) ? n : 0); };
  el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit); el.addEventListener('click', e => { if (ban && e.timeStamp - ban < 350) { e.stopPropagation(); e.preventDefault(); } ban = 0; }, true);
  return { iz, git(n) { bitir(); h = 0; if (komsu(n)) otur(n); }, bitir };
}
