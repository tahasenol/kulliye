// Kıble penceresi: kadran kuzeye göre çizilir, pusula açılırsa telefonla döner. Pusula yoksa güneşin yeri yol gösterir.
import { kibleAci, uzaklik, gunesYeri, kibleSaati, fark } from './takvim.js';
import { saat } from './vakit.js';
import { ses } from './ses.js';
let SAPMA = 6; // manyetik kuzey Türkiye'de gerçek kuzeyin yaklaşık 6 derece doğusundadır; başka ülkede yerle birlikte gelir
const $ = id => document.getElementById(id), YON = ['kuzeyde', 'kuzeydoğuda', 'doğuda', 'güneydoğuda', 'güneyde', 'güneybatıda', 'batıda', 'kuzeybatıda'], N = (r, a) => { const q = a * Math.PI / 180; return `${(100 + r * Math.sin(q)).toFixed(2)} ${(100 - r * Math.cos(q)).toFixed(2)}`; };
let yer = null, gun = '', bas = null, hedef = null, raf = 0, tam = false, dinle = null, sayac = 0;
function kadran() {
  const q = kibleAci(yer), g = gunesYeri(Date.now(), yer), c = Array.from({ length: 72 }, (_, i) => `<path d="M${N(94, i * 5)}L${N(i % 18 ? i % 6 ? 90 : 87 : 84, i * 5)}" stroke="var(${i % 18 ? '--hal' : '--mute'})" stroke-width="${i % 6 ? .8 : 1.4}"/>`).join(''), h = [['K', 0], ['D', 90], ['G', 180], ['B', 270]].map(([s, a]) => { const [x, y] = N(74, a).split(' '); return `<text x="${x}" y="${y}" class="${a ? '' : 'kz'}">${s}</text>`; }).join(''), [kx, ky] = N(56, q).split(' '), [gx, gy] = N(74, g.yon).split(' ');
  $('kibleK').innerHTML = `<g id="kibleG">${c}${h}<path d="M100 100L${N(44, q)}" stroke="var(--v)" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(${kx} ${ky}) rotate(${q})"><rect x="-8.500" y="-8.500" width="17" height="17" rx="1.6" fill="#17171a" stroke="var(--v)" stroke-width="1.2"/><path d="M-8.500 -3.400H8.500" stroke="#e0aa38" stroke-width="2"/></g>${g.yuk > 0 ? `<g transform="translate(${gx} ${gy})" class="gn"><circle r="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -7.500V-10" transform="rotate(${i * 45})"/>`).join('')}</g>` : ''}</g><path d="M100 2l5 9h-10z" fill="var(--ink)" class="ig"/><circle cx="100" cy="100" r="3.200" fill="var(--v)"/>`;
  $('kibleK').classList.toggle('acik', bas !== null); if (bas !== null) dondur();
}
const dondur = () => $('kibleG').setAttribute('transform', `rotate(${(-bas).toFixed(2)} 100 100)`);
function yazi() {
  const q = kibleAci(yer), g = gunesYeri(Date.now(), yer);
  if (bas !== null) { const f = Math.round(fark(q, bas)), t = Math.abs(f) <= 3; $('kibleB').textContent = t ? 'Kıbledesin' : `${Math.abs(f)}° ${f > 0 ? 'sağa' : 'sola'} dön`; $('kibleD').classList.toggle('tam', t); if (t && !tam) { ses('muhur', { g: .8 }); navigator.vibrate?.(30); } tam = t; $('kibleA').textContent = 'Telefonu yere paralel tut. Metalden ve mıknatıslı kılıftan uzak dur.'; return; }
  $('kibleB').textContent = `Kıble ${YON[Math.round(q / 45) % 8]}, ${Math.round(q)}°`; const f = Math.round(fark(q, g.yon)); $('kibleA').textContent = g.yuk > 3 ? Math.abs(f) < 3 ? 'Güneş şu an tam kıblede, yüzünü güneşe dön.' : `Pusulasız: yüzünü güneşe dön, sonra ${Math.abs(f)}° ${f > 0 ? 'sağa' : 'sola'} dön.` : 'Derece kuzeyden sağa doğru sayılır.';
}
const adim = () => { raf = 0; if (hedef === null) return; if (bas === null) { bas = hedef; $('kibleK').classList.add('acik'); } const f = fark(hedef, bas); bas = Math.abs(f) < .15 ? hedef : bas + f * .22; dondur(); yazi(); if (bas !== hedef) raf = requestAnimationFrame(adim); };
const gelen = e => { let h = null; if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) h = e.webkitCompassHeading; else if (e.absolute && e.alpha !== null) h = 360 - e.alpha; if (h === null) return; hedef = (h + (screen.orientation?.angle || 0) + SAPMA + 360) % 360; $('kiblePus').hidden = true; raf ||= requestAnimationFrame(adim); };
function birak() { if (dinle) removeEventListener(dinle, gelen); dinle = null; clearTimeout(sayac); cancelAnimationFrame(raf); raf = 0; bas = hedef = null; tam = false; $('kibleD').classList.remove('tam'); }
async function pusula(bildir) {
  try { if (typeof DeviceOrientationEvent?.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') return bildir('Pusula izni verilmedi'); } catch { return bildir('Pusula açılamadı'); }
  dinle = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'; addEventListener(dinle, gelen); clearTimeout(sayac); sayac = setTimeout(() => { if (bas === null && $('kibleD').open) bildir('Bu cihazda pusula bulunamadı, güneşe göre bulabilirsin'); }, 2500);
}
export function kibleAc(nokta, gunu, ad, bildir, sapma = 6) {
  yer = nokta; SAPMA = sapma; gun = gunu; birak(); $('kiblePus').hidden = !('DeviceOrientationEvent' in window); kadran(); yazi(); const s = kibleSaati(gun, yer); $('kibleS').textContent = `${ad} için, Kâbe ${uzaklik(yer).toLocaleString('tr-TR')} km uzakta.` + (s ? ` Kıble saati ${saat(s)}: o an yüzünü güneşe dönen kıbleye döner.` : '');
  $('kiblePus').onclick = () => pusula(bildir); $('kibleD').onclose = birak; $('kibleD').showModal();
}
