// Kendi akan şerit: parmakla iki yana çekilir, bırakınca hızını yavaşça yitirip akışa döner. Akış bir CSS animasyonudur, burada yalnız zamanı ileri geri alınır.
/* kutu: dokunulan düğme, yol: içindeki pencere. Dönen işlev, içeriği yalnız değişince ve kaldığı yeri bozmadan yazar */
export function serit(kutu, yol) {
  let id = null, on = false, x0 = 0, lx = 0, lt = 0, v = 0, raf = 0, tm = 0, ban = 0, son = '', en = 0; const az = matchMedia('(prefers-reduced-motion:reduce)');
  const anim = () => yol.firstElementChild?.getAnimations?.()[0], sure = a => a.effect.getComputedTiming().duration;
  const kay = dx => { const a = anim(), w = yol.firstElementChild?.offsetWidth / 2; if (!a || !w) return; const T = sure(a); a.currentTime = (((+a.currentTime || 0) - dx / w * T) % T + T) % T; };
  const diz = () => { // iki eş yarı: birincisi tam kayınca başa döner, dikiş görünmez
    if (!son || !yol.clientWidth) return; en = yol.clientWidth; const e = anim(), o = e ? (+e.currentTime || 0) / sure(e) : 0;
    yol.innerHTML = `<div class="mq"><div>${son}</div></div>`; if (az.matches) return; const q = yol.firstChild, w = q.firstChild.offsetWidth || 400, n = Math.ceil(Math.max(1, en / w));
    q.innerHTML = `<div>${son.repeat(n)}</div>`.repeat(2); q.lastChild.setAttribute('aria-hidden', 'true'); q.style.setProperty('--t', (w * n / 32).toFixed(1) + 's'); const a = anim(); if (a && o) a.currentTime = o * sure(a);
  };
  const birak = () => { tm = setTimeout(() => kutu.classList.remove('tutuk'), 500); }, dur = () => { cancelAnimationFrame(raf); clearTimeout(tm); raf = 0; };
  kutu.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button || !anim()) return; id = e.pointerId; x0 = lx = e.clientX; lt = e.timeStamp; on = !!raf; v = 0; dur(); kutu.classList.add('tutuk'); });
  kutu.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; if (!on) { if (Math.abs(e.clientX - x0) < 7) return; on = true; lx = e.clientX; lt = e.timeStamp; } try { kutu.setPointerCapture(id); } catch {}
    const dx = e.clientX - lx, dt = Math.max(1, e.timeStamp - lt); v = v * .6 + dx / dt * .4; lx = e.clientX; lt = e.timeStamp; kay(dx);
  });
  const kalk = e => {
    if (e.pointerId !== id) return; id = null; if (!on) return birak(); on = false; ban = e.timeStamp; if (e.type !== 'pointerup' || e.timeStamp - lt > 90) v = 0; v = Math.max(-3, Math.min(3, v)); let t0 = performance.now();
    const ad = t => { const d = Math.min(40, Math.max(0, t - t0)); t0 = t; v *= Math.exp(-d / 420); if (Math.abs(v) < .03) { raf = 0; return birak(); } kay(v * d); raf = requestAnimationFrame(ad); }; raf = requestAnimationFrame(ad);
  };
  for (const n of ['pointerup', 'pointercancel']) kutu.addEventListener(n, kalk);
  document.addEventListener('click', e => { if (ban && e.timeStamp - ban < 350 && kutu.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } ban = 0; }, true); // sürüklemenin sonu dokunma sayılmaz
  az.addEventListener?.('change', diz); document.fonts?.ready.then(diz); new ResizeObserver(() => { if (yol.clientWidth && yol.clientWidth !== en) diz(); }).observe(yol);
  return h => { if (h === son) return; son = h; diz(); };
}
