// Hatırlatma: sunucuya yalnız bildirim adresi, gelecek hatırlatma saatleri ve son günlerin işaretleri gider.
export const SUNUCU = 'https://kulliye-hatirlatma.tahasenol1078.workers.dev';
const oku = () => { try { return JSON.parse(localStorage.getItem('kulliye-push')) || null; } catch { return null; } }, yaz = p => p ? localStorage.setItem('kulliye-push', JSON.stringify(p)) : localStorage.removeItem('kulliye-push');
export const acik = () => !!oku();
export const durum = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window ? (Notification.permission === 'denied' ? 'red' : 'var') : 'yok';
const iste = async (yol, o) => { const r = await fetch(SUNUCU + yol, { ...o, keepalive: document.hidden && (!o?.body || o.body.length < 3e4), signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); return r; };
const bayt = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function ac(veri) {
  if (await Notification.requestPermission() !== 'granted') throw Error('izin'); const reg = await navigator.serviceWorker.ready, k = await (await iste('/anahtar')).text(); let sub = await reg.pushManager.getSubscription();
  if (sub && sub.options.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))) !== btoa(String.fromCharCode(...bayt(k)))) { await sub.unsubscribe(); sub = null; }
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(k) });
  const p = { id: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('') }; await gonder(p, sub, veri()); kopukMu = false;
}
async function gonder(p, sub, v) { const oz = JSON.stringify([v.olay.at(-1), v.olay.length > 0 && v.ayar, sub.endpoint]), g = { kil: v.kil }; if (p.oz !== oz) { g.sub = sub.toJSON(); g.olay = v.olay; } const koy = () => iste('/a/' + p.id, { method: 'PUT', body: JSON.stringify(g) }); try { await koy(); } catch (e) { if (e.message !== '400' || !g.olay?.some(x => x.v === 'h')) throw e; g.olay = g.olay.filter(x => x.v !== 'h'); await koy(); } yaz({ ...p, oz }); } // eski sunucu sahur hatırlatmasını tanımaz, ötekiler yine de gitsin
let zam, bekle = null, sira = Promise.resolve(), kopukMu = false; // İşaretten sonra ve her açılışta eşitlenir; bağlantı yoksa bir sonraki açılışta yeniden denenir
/* Telefon bildirim adresini düşürmüşse izin durduğu sürece sessizce yenisi alınır; olmazsa Bugün'de yeniden açma şeridi çıkar */
export const kopuk = () => kopukMu && acik();
async function yenile(p, reg, degisti) { if (Notification.permission === 'denied') return void yaz(null); if (!navigator.onLine) return; try { if (Notification.permission !== 'granted') throw 0; const k = await (await iste('/anahtar')).text(), sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(k) }); delete p.oz; return sub; } catch { kopukMu = true; degisti?.(); } }
export function esitle(veri, degisti, ms = 1200) {
  if (!SUNUCU || !oku()) return; clearTimeout(zam); bekle = () => { clearTimeout(zam); bekle = null; sira = sira.then(async () => { const p = oku(); if (!p) return; const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription() || await yenile(p, reg, degisti); if (!sub) return; try { await gonder(p, sub, veri()); } catch (e) { if (e.message === '404') { delete p.oz; await gonder(p, sub, veri()); } } }).catch(() => {}); }; zam = setTimeout(bekle, ms);
}
export const simdi = () => bekle?.(); // uygulama arka plana geçerken bekleyen işaret hemen gider
/* Sunucu birkaç saniye sonra gerçek bir bildirim yollar: ses ve izin böyle sınanır */
export async function dene() { const p = oku(); if (!p) throw Error('yok'); await iste(`/a/${p.id}/dene`, { method: 'POST' }); }
export async function kapat() { const p = oku(); yaz(null); const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); await Promise.allSettled([sub?.unsubscribe(), p && iste('/a/' + p.id, { method: 'DELETE' })]); }
