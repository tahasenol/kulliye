// Çevrimiçi yedek: kayıtlar telefonda şifrelenir, sunucuya yalnız şifreli hâli gider. Anahtar da yedeğin adresi de kurtarma kodundan türer; kod sunucuya hiç gönderilmez.
import { SUNUCU } from './hatir.js';
const AD = 'kulliye-kod', HARF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', ARA = 36e5, S = crypto.subtle, enc = new TextEncoder(); // HARF: karışan I, L, O, U yok; 16 harf 80 bit eder
export const oku = () => { try { return JSON.parse(localStorage.getItem(AD)) || null; } catch { return null; } };
const yaz = p => p ? localStorage.setItem(AD, JSON.stringify(p)) : localStorage.removeItem(AD), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const iste = async (yol, o) => { const r = await fetch(SUNUCU + yol, { ...o, keepalive: document.hidden && (!o?.body || o.body.length < 3e4), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(r.status); return r; };
export const calisir = () => { const p = oku(); return !!p && !p.dur; };
export const bicim = k => k.match(/.{1,4}/g)?.join(' ') || '';
/* Kopyalanan bütün cümle de yapıştırılabilir, okurken karışan harfler düzeltilir */
export const duzelt = s => s.split(':').pop().replace(/[ıİ]/g, 'I').toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/[^0-9A-Z]/g, '').replace(/U/g, 'V');
const uret = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => HARF[x & 31]).join('');

const TUREV = {}; // kod başına bir kez hesaplanır
const turet = kod => TUREV[kod] ||= (async () => { const m = await S.importKey('raw', enc.encode(kod), 'PBKDF2', false, ['deriveBits']), b = await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('kulliye-yedek-1'), iterations: 3e5 }, m, 512); return { id: hex(b.slice(0, 16)), an: await S.importKey('raw', b.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']) }; })();
const akit = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T('gzip'))).arrayBuffer());
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
async function sifrele(an, metin) { const sik = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function', d = enc.encode(metin), g = sik ? await akit(d, CompressionStream) : d, iv = crypto.getRandomValues(new Uint8Array(12)), ic = new Uint8Array(g.length + 1); ic[0] = +sik; ic.set(g, 1); const c = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, an, ic)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
async function coz(an, g) { const u = Uint8Array.from(atob(g), c => c.charCodeAt(0)), d = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, an, u.subarray(12))), ic = d.subarray(1); return new TextDecoder().decode(d[0] ? await akit(ic, DecompressionStream) : ic); }

const ozet = async m => hex(await S.digest('SHA-256', enc.encode(m))).slice(0, 24);
async function koy(p, metin) { const { id, an } = await turet(p.kod), g = await sifrele(an, metin), { n } = await (await iste('/y/' + id, { method: 'PUT', body: JSON.stringify({ n: p.n, c: p.c, g }) })).json(); return { ...p, n, t: Date.now(), oz: await ozet(metin) }; }
let zam, bekle = null, vakti = 0, sira = Promise.resolve(); const sirala = f => { const s = sira.then(f); sira = s.catch(() => {}); return s; };

/* Yeni kod: ilk yedek sunucuya varmadan açılmış sayılmaz */
export const ac = veri => sirala(async () => { const p = await koy({ kod: uret(), c: hex(crypto.getRandomValues(new Uint8Array(8))), n: 0 }, veri()); yaz(p); return p.kod; });
/* Her değişiklikten sonra ve açılışta çağrılır: değişen kayıt en sık saatte bir gider, arada kalan sonraki açılışta ya da süre dolunca */
export function esitle(veri, bitti, ms = 5000) {
  const p = oku(); if (!p || p.dur) return; clearTimeout(zam); turet(p.kod).catch(() => {}); vakti = p.oz ? p.t + ARA : 0; bekle = () => { clearTimeout(zam); bekle = null; return sirala(async () => {
    const q = oku(); if (!q || q.dur) return; const m = veri(); if (await ozet(m) === q.oz) return; try { const y = await koy(q, m), s = oku(); if (s?.kod === q.kod) yaz({ ...y, dur: s.dur }); } catch (e) { const s = oku(); if (e.message === '409' && s?.kod === q.kod) yaz({ ...s, dur: 'baska' }); } bitti?.();
  }); }; zam = setTimeout(bekle, Math.max(ms, vakti - Date.now()));
}
export const simdi = () => { if (bekle && Date.now() >= vakti) bekle(); }; // kısa açılıp kapatılan uygulamada da yedek gider, saatte bir sınırı korunur
export const durdur = () => { const p = oku(); if (p && !p.dur) yaz({ ...p, dur: 'sil' }); };
export const surdur = veri => sirala(async () => { const p = oku(); yaz({ ...await koy(p, veri()), dur: undefined }); });
/* Başka telefona geçmiş yedek buradan silinmez, yalnız unutulur */
export const kapat = () => sirala(async () => { const p = oku(); if (!p) return; if (p.dur !== 'baska') await iste('/y/' + (await turet(p.kod)).id, { method: 'DELETE' }); yaz(null); });
export async function bul(kod) { const { id, an } = await turet(kod), y = await (await iste('/y/' + id)).json(); return { d: JSON.parse(await coz(an, y.g)), t: y.t, bagla: () => yaz({ kod, c: hex(crypto.getRandomValues(new Uint8Array(8))), n: y.n, t: y.t }) }; }
export const kodMu = k => k.length === 16 && [...k].every(x => HARF.includes(x));
