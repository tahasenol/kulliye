// Külliye hatırlatma sunucusu. Her telefon için ayrı bir Abone nesnesi vardır; sıradaki hatırlatmaya kendi alarmını kurar.
// Saklanan: bildirim adresi, gelecek hatırlatma saatleri, son günlerin işaretleri. Ad, şehir ve geçmiş tutulmaz.
// Çevrimiçi yedek (y:) telefonda şifrelenmiş hâliyle durur, sunucu açamaz; on dört ay yazılmazsa silinir.
// Widget bağlanırsa ayrı bir nesnede seri, toplam, tema ve günlerin vakitleri de durur (w:), eşleştirme kodu on dakika yaşar (k:).
import { DurableObject } from 'cloudflare:workers';
import { anahtarUret, gonder } from './webpush.js';

const KOKEN = ['https://tahasenol.github.io'], AD = { s: ['Sabah', 'Sabahın'], o: ['Öğle', 'Öğlenin'], c: ['Cuma', 'Cumanın'], i: ['İkindi', 'İkindinin'], a: ['Akşam', 'Akşamın'], y: ['Yatsı', 'Yatsının'], h: ['Sahur', 'Sahurun'] };
const PUSH = /^https:\/\/([\w-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const GEC = 15 * 6e4, KOD = 10 * 6e4, UZUN = 90 * 864e5, KOTA = 10, KODKOTA = 30, YENI = 60, YEDEK = 425 * 864e5, ARA = [30, 60, 120, 240, 360].map(x => x * 1e3);

export class Abone extends DurableObject {
  /* sınır: aynı bağlantıdan dakikada en çok kota istek. Yalnız bellekte sayılır, adres saklanmaz */
  sinir(kota) { const t = Date.now(); if (!(this.sinirSon > t)) { this.sinirSon = t + 6e4; this.sinirN = 0; } return ++this.sinirN <= kota; }
  /* aynı bağlantıdan günde en çok YENI yeni kayıt (abone, widget, yedek) açılır, depo doldurulamasın. Yalnız sayı durur, bir gün sonra silinir; var olan kaydın güncellenmesi sayılmaz */
  async yeni() { const t = Date.now(), e = await this.ctx.storage.get('yeni'), y = e?.son > t ? e : { n: 0, son: t + 864e5 }; if (y.n >= YENI) return false; y.n++; await this.ctx.storage.put('yeni', y); if (y.n === 1) await this.ctx.storage.setAlarm(y.son); return true; }
  async yerVar(ad, ag) { return await this.ctx.storage.get(ad) !== undefined || await this.env.ABONE.get(this.env.ABONE.idFromName('g:' + ag)).yeni(); }
  async anahtar() { let a = await this.ctx.storage.get('vapid'); if (!a) { a = await anahtarUret(); await this.ctx.storage.put('vapid', a); } return a; }
  /* yaz, wYaz, yYaz: günlük sınır dolmuşsa null */
  async yaz(d, ag) {
    if (d.sub && !await this.yerVar('d', ag)) return null; const e = await this.ctx.storage.get('d'); if (!e && !d.sub) return false; const y = { sub: d.sub || e.sub, olay: d.olay || e.olay, kil: d.kil, dene: e?.dene }; await this.ctx.storage.put('d', y); await this.kur(y); return true;
  }
  async sil() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  /* deneme: birkaç saniye sonra bir bildirim, kişi telefonu kilitleyip sesi duyabilsin */
  async deneme() { const d = await this.ctx.storage.get('d'); if (!d) return false; if (!(d.dene > Date.now())) { d.dene = Date.now() + 6000; await this.ctx.storage.put('d', d); await this.kur(d); } return true; }
  async kur(d) { await this.ctx.storage.setAlarm(Math.max(Date.now() + 500, Math.min(d.dene || Infinity, d.olay[0]?.t ?? Date.now() + UZUN))); } // hatırlatması biten kayıt doksan gün eşitlenmezse silinir
  /* eşleştirme kodu: widget kendi kimliğini bırakır, uygulama kodla bir kez alır */
  async kodKoy(id) { const e = await this.ctx.storage.get('kod'); if (e && e.id !== id && e.son > Date.now()) return false; await this.ctx.storage.put('kod', { id, son: Date.now() + KOD }); await this.ctx.storage.setAlarm(Date.now() + KOD); return true; }
  async kodAl() { const e = await this.ctx.storage.get('kod'); if (!e || e.son < Date.now()) return null; await this.sil(); return e.id; }
  /* widget: v uygulamanın son özeti, ek widget'ta konup uygulamanın henüz almadığı işaretler */
  async wOku() { const w = await this.ctx.storage.get('w'); return w ? { v: w.v, ek: w.ek } : { v: null, ek: [] }; }
  async wYaz({ v, son }, ag) { if (!await this.yerVar('w', ag)) return null; const e = await this.ctx.storage.get('w') || { ek: [], no: son }; await this.ctx.storage.put('w', { v, ek: e.ek.filter(x => x.n > son), no: Math.max(e.no, son) }); await this.ctx.storage.setAlarm(Date.now() + UZUN); return true; }
  async wIsle({ x, t }) { const w = await this.ctx.storage.get('w'); if (!w) return false; w.ek = [...w.ek.filter(q => q.x !== x), { n: ++w.no, x, t }].slice(-200); await this.ctx.storage.put('w', w); return true; }
  /* yedek: başka telefon kodla devralınca (n eşleşir) eski telefonun yazması reddedilir, yeni kayıtların üstüne yazamaz */
  async yYaz({ n, c, g }, ag) { if (!await this.yerVar('y', ag)) return null; const e = await this.ctx.storage.get('y'); if (e && e.c !== c && e.n !== n) return 0; const y = { n: (e?.n || 0) + 1, c, g, t: Date.now() }; await this.ctx.storage.put('y', y); await this.ctx.storage.setAlarm(Date.now() + YEDEK); return y.n; }
  async yOku() { const e = await this.ctx.storage.get('y'); return e ? { n: e.n, t: e.t, g: e.g } : null; }
  /* Bildirim servisi yanıt vermezse aralıklarla (ARA) yeniden denenir, sonra vazgeçilip sıradaki hatırlatma kurulur; zincir hiçbir hatada kopmaz */
  async alarm() {
    const d = await this.ctx.storage.get('d'); if (!d || !d.olay.length && !d.dene) return this.ctx.storage.deleteAll(); const t = Date.now(), gelen = d.olay.filter(o => o.t <= t), dene = d.dene <= t; if (!gelen.length && !dene) return this.kur(d); const kalan = d.olay.filter(o => o.t > t);
    let m = null; for (const o of gelen) if (t - o.t < GEC && !d.kil.includes(o.k + o.v[0].replace('c', 'o'))) m = o.v === 'h' ? { b: `İmsaka ${o.dk} dakika`, y: `Külliye sahur hatırlatması. İmsak ${o.s}.`, e: 'vakit' } : o.dk ? { b: `${AD[o.v][1]} çıkmasına ${o.dk === 60 ? '1 saat' : o.dk + ' dakika'}`, y: 'Külliye namaz hatırlatması. Kıldıysan vakti işaretleyebilirsin.', e: 'vakit' } : { b: `${AD[o.v][0]} vakti girdi`, y: `Külliye namaz hatırlatması. Vakit ${o.s}.`, e: 'vakit' };
    if (dene) m ??= { b: 'Külliye deneme bildirimi', y: 'Namaz vakti hatırlatmaları böyle görünecek.', e: 'deneme' }; if (!m && !kalan.length) m = { b: 'Külliye hatırlatmaları durdu', y: 'Bir süredir girilmediği için namaz vakti hatırlatmalarına ara verildi. Uygulamaya girince yeniden başlar.', e: 'vakit' };
    else if (m && gelen.length && !kalan.length) m.y += ' Planlanan hatırlatmalar bununla bitti, uygulamaya girince yenilenir.';
    let tekrar = false; if (m) try { const r = await gonder(d.sub, m, await this.env.ABONE.get(this.env.ABONE.idFromName('vapid')).anahtar(), 1800); if (r.status === 404 || r.status === 410) return this.sil(); tekrar = r.status >= 500 || r.status === 429; if (!r.ok) console.log('push', r.status, (await r.text()).slice(0, 200)); } catch (h) { tekrar = true; console.log('push', String(h)); }
    const y = await this.ctx.storage.get('d'); if (!y) return; // gönderirken uygulama kaydı değiştirmiş ya da silmiş olabilir, yenisi ezilmez
    if (tekrar && (y.hata || 0) < ARA.length) { const ara = ARA[y.hata || 0], son = y.olay.find(o => o.t > t)?.t ?? Infinity; y.hata = (y.hata || 0) + 1; await this.ctx.storage.put('d', y); return this.ctx.storage.setAlarm(Math.max(Date.now() + 500, Math.min(Date.now() + ara, son))); }
    delete y.hata; if (y.dene <= t) delete y.dene; y.olay = y.olay.filter(o => o.t > t); await this.ctx.storage.put('d', y); await this.kur(y);
  }
}

function dogrula(d, env) {
  if (!d || !Array.isArray(d.kil) || d.kil.length > 40 || !d.kil.every(x => /^\d{4}-\d\d-\d\d[soiay]$/.test(x))) return null; const o = { kil: d.kil };
  if (d.sub) { const s = d.sub; if (!(PUSH.test(s.endpoint) || (env.DENEME && String(s.endpoint).startsWith(env.DENEME))) || s.endpoint.length > 1000 || !/^[\w-]{80,100}={0,2}$/.test(s.keys?.p256dh) || !/^[\w-]{16,30}={0,2}$/.test(s.keys?.auth)) return null; o.sub = { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }; }
  if (d.olay) { if (!Array.isArray(d.olay) || d.olay.length > 400) return null; o.olay = []; for (const x of d.olay) { if (!Number.isFinite(x.t) || !AD[x.v] || !/^\d{4}-\d\d-\d\d$/.test(x.k) || !/^\d\d:\d\d$/.test(x.s) || ![0, 15, 30, 45, 60].includes(x.dk)) return null; o.olay.push({ t: x.t, v: x.v, k: x.k, s: x.s, dk: x.dk }); } o.olay.sort((a, b) => a.t - b.t); }
  return !!o.sub === !!o.olay ? o : null;
}

const GUN = /^\d{4}-\d\d-\d\d$/, ISARET = /^\d{4}-\d\d-\d\d[soiay]$/, sayi = x => Number.isInteger(x) && x >= 0 && x < 1e7, liste = (l, n, r) => Array.isArray(l) && l.length <= n && l.every(x => typeof x === 'string' && r.test(x));
function ozet(d) {
  const v = d?.v; if (!v || !sayi(d.son) || !GUN.test(v.gun) || !sayi(v.seri) || !sayi(v.toplam) || !/^s?o?i?a?y?$/.test(v.gerek) || !['tas', 'cini', 'pafta'].includes(v.tema) || !liste(v.kil, 20, ISARET) || !liste(v.muaf, 60, GUN)) return null;
  const g = Object.entries(v.vakit || {}); if (!g.length || g.length > 40 || !g.every(([k, l]) => GUN.test(k) && liste(l, 6, /^\d\d:\d\d$/) && l.length === 6)) return null;
  return { son: d.son, v: { gun: v.gun, seri: v.seri, toplam: v.toplam, gerek: v.gerek, tema: v.tema, kil: v.kil, muaf: v.muaf, vakit: Object.fromEntries(g) } };
}
/* IPv6'da bir ev bağlantısının bütün adresleri tek sayılır */
const agi = req => { const ip = req.headers.get('CF-Connecting-IP') || ''; return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; };
async function widget(req, yol, nesne, yanit) {
  const m = req.method, govde = async () => { const q = await req.text(); if (q.length > 2e4) return null; try { return JSON.parse(q); } catch { return null; } }, json = g => yanit(200, JSON.stringify(g));
  const kod = yol.match(/^\/k\/(\d{6})$/)?.[1], w = yol.match(/^\/w\/([0-9a-f]{32})(\/i)?$/);
  if (kod) { const n = nesne('k:' + kod); if (m === 'PUT') { const d = await govde(); if (!/^[0-9a-f]{32}$/.test(d?.id)) return yanit(400); if (!await nesne('rk:' + agi(req)).sinir(KODKOTA)) return yanit(429); return yanit(await n.kodKoy(d.id) ? 204 : 409); } if (m === 'POST') { if (!await nesne('r:' + agi(req)).sinir(KOTA)) return yanit(429); const id = await n.kodAl(); return id ? json({ id }) : yanit(404); } return yanit(405); }
  if (!w) return yanit(404); const n = nesne('w:' + w[1]);
  if (w[2]) { if (m !== 'PUT') return yanit(405); const d = await govde(); if (!ISARET.test(d?.x) || ![0, 1].includes(d.t)) return yanit(400); return yanit(await n.wIsle(d) ? 204 : 404); }
  if (m === 'GET') return json(await n.wOku()); if (m === 'DELETE') { await n.sil(); return yanit(204); } if (m !== 'PUT') return yanit(405);
  const d = ozet(await govde()); if (!d) return yanit(400); return yanit(await n.wYaz(d, agi(req)) ? 204 : 429);
}

async function yedek(req, id, nesne, yanit) {
  const n = nesne('y:' + id), m = req.method; if (m === 'GET') { const y = await n.yOku(); return y ? yanit(200, JSON.stringify(y)) : yanit(404); } if (m === 'DELETE') { await n.sil(); return yanit(204); } if (m !== 'PUT') return yanit(405);
  const q = await req.text(); if (q.length > 6e5) return yanit(413); let d; try { d = JSON.parse(q); } catch {} if (!d || !sayi(d.n) || !/^[0-9a-f]{16}$/.test(d.c) || typeof d.g !== 'string' || !/^[A-Za-z0-9+/]{40,}={0,2}$/.test(d.g)) return yanit(400); const s = await n.yYaz(d, agi(req)); return s === null ? yanit(429) : s ? yanit(200, JSON.stringify({ n: s })) : yanit(409);
}

export default {
  async fetch(req, env) {
    const k = req.headers.get('Origin'), izin = KOKEN.includes(k) || (env.DENEME && k), bas = { 'Access-Control-Allow-Origin': izin ? k : KOKEN[0], 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }, yanit = (s, g = null) => new Response(g, { status: s, headers: bas });
    const yol = new URL(req.url).pathname, nesne = ad => env.ABONE.get(env.ABONE.idFromName(ad));
    if (req.method === 'OPTIONS') return yanit(204); if ((izin || !k) && /^\/[kw]\//.test(yol)) return widget(req, yol, nesne, yanit); if (!izin) return yanit(403); // widget tarayıcı değildir, Origin göndermez
    const yd = yol.match(/^\/y\/([0-9a-f]{32})$/)?.[1]; if (yd) return yedek(req, yd, nesne, yanit);
    if (req.method === 'GET' && yol === '/anahtar') return yanit(200, (await nesne('vapid').anahtar()).acik);
    const dn = yol.match(/^\/a\/([0-9a-f]{32})\/dene$/)?.[1]; if (dn) return yanit(req.method !== 'POST' ? 405 : await nesne(dn).deneme() ? 204 : 404);
    const id = yol.match(/^\/a\/([0-9a-f]{32})$/)?.[1]; if (!id) return yanit(404);
    if (req.method === 'DELETE') { await nesne(id).sil(); return yanit(204); }
    if (req.method !== 'PUT') return yanit(405); const m = await req.text(); if (m.length > 6e4) return yanit(413); let d; try { d = dogrula(JSON.parse(m), env); } catch {} if (!d) return yanit(400); const s = await nesne(id).yaz(d, agi(req)); return yanit(s === null ? 429 : s ? 204 : 404);
  },
};
