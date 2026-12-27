// Ana ekran widget'ı: uygulama özet gönderir, widget'ta konan işaretleri geri alır. Kimliği widget üretir, altı haneli kodla bir kez aktarılır.
import { SUNUCU } from './hatir.js';
const AD = 'kulliye-widget', oku = () => { try { return JSON.parse(localStorage.getItem(AD)) || null; } catch { return null; } }, yaz = p => p ? localStorage.setItem(AD, JSON.stringify(p)) : localStorage.removeItem(AD);
const iste = async (yol, o) => { const r = await fetch(SUNUCU + yol, { ...o, keepalive: document.hidden, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); return r; };
export const bagli = () => !!oku();
let zam, bekle = null, sira = Promise.resolve();
async function tur(veri, uygula) {
  const p = oku(); if (!p) return; const { ek } = await (await iste('/w/' + p.id)).json(), yeni = ek.filter(x => x.n > p.son);
  if (yeni.length) { yaz({ ...p, son: yeni.at(-1).n }); uygula(yeni); } // önce sıra saklanır, aynı işaret ikinci kez uygulanmaz
  const q = oku(); if (q?.id === p.id) await iste('/w/' + p.id, { method: 'PUT', body: JSON.stringify({ son: q.son, v: veri() }) });
}
export async function bagla(kod, veri, uygula) { const { id } = await (await iste('/k/' + kod, { method: 'POST' })).json(), e = oku(); if (e && e.id !== id) iste('/w/' + e.id, { method: 'DELETE' }).catch(() => {}); yaz({ id, son: 0 }); await tur(veri, uygula); }
export function esitle(veri, uygula, ms = 900) { if (!oku()) return; clearTimeout(zam); bekle = () => { clearTimeout(zam); bekle = null; sira = sira.then(() => tur(veri, uygula)).catch(() => {}); }; zam = setTimeout(bekle, ms); }
export const simdi = () => bekle?.();
export async function kes() { const p = oku(); yaz(null); if (p) await iste('/w/' + p.id, { method: 'DELETE' }).catch(() => {}); }
