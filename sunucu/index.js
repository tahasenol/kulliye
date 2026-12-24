// Külliye hatırlatma sunucusu. Her telefon için ayrı bir Abone nesnesi vardır; sıradaki hatırlatmaya kendi alarmını kurar.
// Saklanan: bildirim adresi, gelecek hatırlatma saatleri, son günlerin işaretleri. Ad, şehir ve geçmiş tutulmaz.
import { DurableObject } from 'cloudflare:workers';
import { anahtarUret, gonder } from './webpush.js';

const KOKEN = ['https://tahasenol.github.io'], AD = { s: ['Sabah', 'Sabahın'], o: ['Öğle', 'Öğlenin'], c: ['Cuma', 'Cumanın'], i: ['İkindi', 'İkindinin'], a: ['Akşam', 'Akşamın'], y: ['Yatsı', 'Yatsının'] };
const PUSH = /^https:\/\/([\w-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const GEC = 15 * 6e4;

export class Abone extends DurableObject {
  async anahtar() { let a = await this.ctx.storage.get('vapid'); if (!a) { a = await anahtarUret(); await this.ctx.storage.put('vapid', a); } return a; }
  async yaz(d) {
    const e = await this.ctx.storage.get('d'); if (!e && !d.sub) return false; const y = { sub: d.sub || e.sub, olay: d.olay || e.olay, kil: d.kil }; await this.ctx.storage.put('d', y); await this.kur(y); return true;
  }
  async sil() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async kur(d) { if (d.olay.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 500, d.olay[0].t)); else await this.ctx.storage.deleteAlarm(); }
  async alarm() {
    const d = await this.ctx.storage.get('d'); if (!d) return; const t = Date.now(), gelen = d.olay.filter(o => o.t <= t); if (!gelen.length) return this.kur(d); d.olay = d.olay.filter(o => o.t > t);
    let m = null; for (const o of gelen) if (t - o.t < GEC && !d.kil.includes(o.k + o.v[0].replace('c', 'o'))) m = o.dk ? { b: `${AD[o.v][1]} çıkmasına ${o.dk === 60 ? '1 saat' : o.dk + ' dakika'}`, y: 'Kıldıysan işaretle, taşı yerine konsun.', e: 'vakit' } : { b: `${AD[o.v][0]} vakti girdi`, y: o.s, e: 'vakit' };
    if (!m && !d.olay.length) m = { b: 'Hatırlatmalar bitti', y: 'Yeni vakitler için uygulamayı bir kez aç.', e: 'vakit' };
    if (m) { const r = await gonder(d.sub, m, await this.env.ABONE.get(this.env.ABONE.idFromName('vapid')).anahtar(), 1800); if (r.status === 404 || r.status === 410) return this.sil(); if (r.status >= 500 || r.status === 429) throw Error('push ' + r.status); if (!r.ok) console.log('push', r.status, (await r.text()).slice(0, 200)); }
    await this.ctx.storage.put('d', d); await this.kur(d);
  }
}

function dogrula(d, env) {
  if (!d || !Array.isArray(d.kil) || d.kil.length > 40 || !d.kil.every(x => /^\d{4}-\d\d-\d\d[soiay]$/.test(x))) return null; const o = { kil: d.kil };
  if (d.sub) { const s = d.sub; if (!(PUSH.test(s.endpoint) || (env.DENEME && String(s.endpoint).startsWith(env.DENEME))) || s.endpoint.length > 1000 || !/^[\w-]{80,100}={0,2}$/.test(s.keys?.p256dh) || !/^[\w-]{16,30}={0,2}$/.test(s.keys?.auth)) return null; o.sub = { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }; }
  if (d.olay) { if (!Array.isArray(d.olay) || d.olay.length > 400) return null; o.olay = []; for (const x of d.olay) { if (!Number.isFinite(x.t) || !AD[x.v] || !/^\d{4}-\d\d-\d\d$/.test(x.k) || !/^\d\d:\d\d$/.test(x.s) || ![0, 15, 30, 45, 60].includes(x.dk)) return null; o.olay.push({ t: x.t, v: x.v, k: x.k, s: x.s, dk: x.dk }); } o.olay.sort((a, b) => a.t - b.t); }
  return !!o.sub === !!o.olay ? o : null;
}

export default {
  async fetch(req, env) {
    const k = req.headers.get('Origin'), izin = KOKEN.includes(k) || (env.DENEME && k), bas = { 'Access-Control-Allow-Origin': izin ? k : KOKEN[0], 'Access-Control-Allow-Methods': 'GET,PUT,DELETE', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }, yanit = (s, g = null) => new Response(g, { status: s, headers: bas });
    if (req.method === 'OPTIONS') return yanit(204); if (!izin) return yanit(403); const yol = new URL(req.url).pathname, nesne = ad => env.ABONE.get(env.ABONE.idFromName(ad));
    if (req.method === 'GET' && yol === '/anahtar') return yanit(200, (await nesne('vapid').anahtar()).acik);
    const id = yol.match(/^\/a\/([0-9a-f]{32})$/)?.[1]; if (!id) return yanit(404);
    if (req.method === 'DELETE') { await nesne(id).sil(); return yanit(204); }
    if (req.method !== 'PUT') return yanit(405); const m = await req.text(); if (m.length > 6e4) return yanit(413); let d; try { d = dogrula(JSON.parse(m), env); } catch {} if (!d) return yanit(400); return yanit(await nesne(id).yaz(d) ? 204 : 404);
  },
};
