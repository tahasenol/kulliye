// Mührü canlandırır: taşlarına ayrılıp aşağıdan yukarı yeniden örülür, sonra kalınlığı olan bir madalyon gibi kendi ekseninde döner.
// Durgunken yerinde keskin SVG durur; tuval yalnız hareket sürerken görünür.
const T = Math.PI * 2, PAY = .36, R0 = { hal: '#4b4b53', cent: '#34343a' }; // PAY: uçuşan taşlar için tuvalin düğmeden taşan payı
const kis = x => Math.max(0, Math.min(1, x)), yum = x => x * x * (3 - 2 * x), az = matchMedia('(prefers-reduced-motion:reduce)');
/* Taşlar: göbek ve şaşırtmalı üç sıra. [iç yarıçap, dış yarıçap, ilk açı, son açı]; s: örülme sırası 0-1, alttakiler önce */
const TAS = (() => {
  const l = [[0, .25, 0, T]]; for (const [a, b, n, k] of [[.25, .52, 6, 0], [.52, .8, 10, .5], [.8, 1.02, 15, 0]]) for (let i = 0; i < n; i++) l.push([a, b, (i + k) / n * T, (i + k + 1) / n * T]);
  const o = l.map(([a, b, p, q], i) => { const r = (a + b) / 2, m = (p + q) / 2, g = i * 7919 % 97 / 97; return { a, b, p, q, x: i ? r * Math.sin(m) : 0, y: i ? -r * Math.cos(m) : 0, g }; }), sira = [...o].sort((u, v) => v.y + v.g * .3 - u.y - u.g * .3);
  sira.forEach((t, i) => t.s = i / (sira.length - 1)); return sira;
})();
const koyu = (h, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');
/* Kurulum ve çekişte mührün hafif yan duruşu, bittikten sonraki dönüş: u bütün sürenin 0-1 bölümü */
export const EGIK = k => -.62 * (1 - k), KUR = .6;
export const zaman = u => { const k = yum(kis(u / KUR)) * .5 + kis(u / KUR) * .5; return [k, k < 1 ? EGIK(k) : T * yum(kis((u - KUR) / (1 - KUR)))]; };

export function canli(el) {
  const yer = document.createElement('span'), c = document.createElement('canvas'), x = c.getContext('2d'); yer.className = 'mdur'; c.className = 'mcan'; c.setAttribute('aria-hidden', 'true'); el.classList.add('mkap'); el.replaceChildren(yer, c);
  let V = null, no = 0, P = null, S = 0, D = 1, hazir = 0, aci = 0, donNo = 0, acik = false;
  /* Yüz bir kez resme çevrilir, her taş kendi küçük tuvaline kesilir: kare başına yalnız resim taşınır */
  async function kes() {
    const v = V, ben = ++no, w = el.clientWidth; if (!v?.disk || !w || az.matches) return false; const css = getComputedStyle(document.documentElement); for (const k in R0) R0[k] = css.getPropertyValue('--' + k).trim() || R0[k];
    D = Math.min(3, Math.max(2, devicePixelRatio || 1)); const s = Math.round(w * D), im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(v.disk.replace('<svg ', `<svg width="${s}" height="${s}" `).replace(/var\(--(\w+),#\w+\)/g, (_, k) => R0[k] || '#4b4b53')); try { await im.decode(); } catch { return false; } if (ben !== no) return false;
    const yuz = document.createElement('canvas'), r = v.r / 100 * s; yuz.width = yuz.height = s; yuz.getContext('2d').drawImage(im, 0, 0, s, s);
    const tas = TAS.map(t => { const L = []; for (let i = 0; i <= 8; i++) { const q = t.p + (t.q - t.p) * i / 8; L.push([t.b * Math.sin(q), -t.b * Math.cos(q)], [t.a * Math.sin(q), -t.a * Math.cos(q)]); }
      const X = L.map(q => q[0]), Y = L.map(q => q[1]), m = 3 / r, x0 = Math.min(...X) - m, y0 = Math.min(...Y) - m, k = document.createElement('canvas'), z = k.getContext('2d'); k.width = Math.ceil((Math.max(...X) + m - x0) * r); k.height = Math.ceil((Math.max(...Y) + m - y0) * r);
      z.translate(-x0 * r, -y0 * r); const yol = new Path2D(), h = -Math.PI / 2; if (t.a) { yol.arc(0, 0, t.b * r, t.p + h, t.q + h); yol.arc(0, 0, t.a * r, t.q + h, t.p + h, true); yol.closePath(); } else yol.arc(0, 0, t.b * r, 0, T);
      z.save(); z.clip(yol); z.drawImage(yuz, -s / 2, -s / 2); z.globalCompositeOperation = 'source-atop'; z.lineWidth = 1.5 * D; z.strokeStyle = '#0006'; z.stroke(yol); z.translate(.7 * D, .7 * D); z.lineWidth = .8 * D; z.strokeStyle = '#fff5'; z.stroke(yol); z.restore();
      const g = document.createElement('canvas'), q = g.getContext('2d'); g.width = k.width; g.height = k.height; q.drawImage(k, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = koyu(v.kenar, .42); q.fillRect(0, 0, g.width, g.height); return { ...t, k, gol: g, dx: x0 * r, dy: y0 * r }; });
    P = { yuz, tas, r, v }; S = s; const W = Math.round(s * (1 + 2 * PAY)); if (c.width !== W) c.width = c.height = W; hazir = ben; return true;
  }
  let zam; const hazirla = () => { clearTimeout(zam); zam = setTimeout(kes, 160); };
  const goster = a => { el.classList.remove('bekle'); if (a !== acik) { acik = a; el.classList.toggle('canli', a); } };
  /* k: örülen bölüm 0-1, a: dönüş açısı */
  function kare(k, a = 0) {
    if (!P || hazir !== no || P.v !== V) return false; const { v } = P, W = c.width; aci = a; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W); x.translate(W / 2, W / 2);
    if (v.oran !== null) { const n = Math.round(v.oran * 40 * k), b = S / 100; x.lineWidth = 1.5 * b; for (const [q, z, renk] of [[n, 40, R0.cent], [0, n, v.v]]) { x.beginPath(); for (let i = q; i < z; i++) { const s = Math.sin(i / 40 * T), o = -Math.cos(i / 40 * T); x.moveTo(47.2 * b * s, 47.2 * b * o); x.lineTo(49.6 * b * s, 49.6 * b * o); } x.strokeStyle = renk; x.stroke(); } }
    if (k >= 1) para(a); else tasli(k, a); goster(true); return true;
  }
  function tasli(k, a) {
    const { tas, r } = P, ca = Math.cos(a), sa = Math.sin(a), pay = .3; x.save(); x.beginPath(); x.arc(0, 0, r * .96, 0, T); x.globalAlpha = .7 * kis((1 - k) * 4); x.setLineDash([3 * D, 4 * D]); x.lineWidth = 1.1 * D; x.strokeStyle = R0.hal; x.stroke(); x.restore();
    for (const t of tas) {
      const q = 1 - kis((k * (1 + pay) - t.s) / pay); if (q >= 1) continue; const e = q * q, X = t.x * r * (1 + .5 * e) * ca + (t.g - .5) * .5 * r * e, Y = t.y * r * (1 + .1 * e) + (.75 + .35 * t.g) * r * e, b = 1 - .4 * e;
      x.save(); x.globalAlpha = kis((1 - q) * 3.2); x.translate(X, Y); x.rotate((t.g - .5) * 2.4 * e); x.scale(b * ca, b); const dx = t.dx - t.x * r, dy = t.dy - t.y * r; if (q) { const z = Math.min(1, q * 2.5) * D; for (let i = 3; i; i--) x.drawImage(t.gol, dx + sa * i * 1.6 * z, dy + i * .55 * z); } x.drawImage(t.k, dx, dy); x.restore();
    }
  }
  /* Kaynaşmış madalyon: arka yüzden öne uzanan tırtıklı kenar, üstünde yüz ve açıyla gezen parıltı */
  function para(a) {
    const { yuz, r, v } = P, ca = Math.cos(a), sa = Math.sin(a), rx = Math.max(.001, Math.abs(ca)) * r, h = r * .085, on = ca >= 0 ? 1 : -1, X = on * h * sa; let g; if (v.bos) { x.scale(Math.max(.02, Math.abs(ca)), 1); x.drawImage(yuz, -S / 2, -S / 2); return; }
    if (Math.abs(sa) > .01) {
      const y = X > 0 ? 1 : -1; x.beginPath(); x.ellipse(X, 0, rx, r, 0, -Math.PI / 2, Math.PI / 2, y < 0); x.ellipse(-X, 0, rx, r, 0, Math.PI / 2, -Math.PI / 2, y < 0); x.closePath();
      g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, koyu(v.kenar, .95)); g.addColorStop(.32, koyu(v.kenar, .72)); g.addColorStop(.5, koyu(v.kenar, .98)); g.addColorStop(1, koyu(v.kenar, .34)); x.fillStyle = g; x.fill();
      x.beginPath(); for (let i = 1; i < 44; i++) { const q = i / 44 * Math.PI, ex = -y * rx * Math.sin(q), ey = -r * Math.cos(q); x.moveTo(ex - X, ey); x.lineTo(ex + X, ey); } x.strokeStyle = '#0005'; x.lineWidth = .9 * D; x.stroke();
    }
    x.save(); x.translate(X, 0); x.scale(Math.max(.001, Math.abs(ca)), 1); x.drawImage(yuz, -S / 2, -S / 2);
    const o = Math.abs(sa); if (o > .01) { x.beginPath(); x.arc(0, 0, r, 0, T); x.clip(); x.fillStyle = `rgba(0,0,0,${(.34 * o * (sa * on > 0 ? 1 : .35)).toFixed(3)})`; x.fillRect(-r, -r, 2 * r, 2 * r); const p = Math.sin(a) * on * 1.9 * r; g = x.createLinearGradient(p - .55 * r, -.3 * r, p + .55 * r, .3 * r); g.addColorStop(0, '#fff0'); g.addColorStop(.5, `rgba(255,255,255,${(.5 * Math.min(1, o * 2.2)).toFixed(3)})`); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); }
    x.restore();
  }
  const dur = () => { donNo++; aci = 0; goster(false); };
  /* Kendi başına oynatır: orul verilirse önce taş taş örülür. bitti, hareket bitince bir kez çağrılır */
  async function oyna({ sure = 1500, orul = false, tur = 1, bitti, oturdu } = {}) {
    if (az.matches) return bitti?.(); const ben = ++donNo; if (hazir !== no || P?.v !== V) { if (orul) el.classList.add('bekle'); clearTimeout(zam); const t = await kes(); if (ben !== donNo) return; if (!t) { el.classList.remove('bekle'); return bitti?.(); } }
    let t0 = 0, son = false; const a0 = aci, adim = t => { if (ben !== donNo || !el.isConnected) return; t0 ||= t; const u = Math.min(1, (t - t0) / sure); let k = 1, a = a0 + (T * tur - a0) * (1 - (1 - u) ** 3); if (orul) { [k, a] = zaman(u); if (k >= 1 && !son) { son = true; oturdu?.(); } } kare(k, a); if (u < 1) return requestAnimationFrame(adim); dur(); bitti?.(); }; requestAnimationFrame(adim);
  }
  /* Parmakla çevrilir; bırakınca hızıyla sürer ve en yakın yüzde durur */
  function tut(dokun, izin = () => true) {
    let id = null, x0 = 0, sx = 0, st = 0, h = 0, oldu = false; el.style.touchAction = 'pan-y'; el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; id = e.pointerId; x0 = sx = e.clientX; st = e.timeStamp; h = 0; oldu = false; });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id || az.matches || !izin()) return; if (!oldu) { if (Math.abs(e.clientX - x0) < 6) return; if (!(hazir === no && P?.v === V)) return; oldu = true; donNo++; sx = e.clientX; try { el.setPointerCapture(id); } catch {} } const d = (e.clientX - sx) / el.clientWidth * 3.4, dt = Math.max(4, e.timeStamp - st); h = h * .6 + d / dt * .4; sx = e.clientX; st = e.timeStamp; kare(1, aci + d); });
    const bit = e => { if (e.pointerId !== id) return; id = null; if (!oldu) return; if (e.timeStamp - st > 80) h = 0; h = Math.max(-.03, Math.min(.03, h)); const hedef = Math.round((aci + h * 420) / Math.PI) * Math.PI, a0 = aci, ben = ++donNo, sure = Math.max(420, Math.min(1700, Math.abs(hedef - a0) * 230)); let t0 = 0; const adim = t => { if (ben !== donNo) return; t0 ||= t; const u = Math.min(1, (t - t0) / sure); kare(1, a0 + (hedef - a0) * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(adim); else dur(); }; requestAnimationFrame(adim); };
    el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit); el.addEventListener('click', e => { if (oldu) { oldu = false; e.stopPropagation(); e.preventDefault(); return; } dokun?.(e); });
  }
  return { kare, dur, oyna, tut, hazirla: kes, bekle() { if (!az.matches && !acik) el.classList.add('bekle'); }, koy(v) { V = v; no++; yer.innerHTML = v.tam; if (acik) dur(); hazirla(); } };
}
