// README'deki ekran görüntüleri: uygulamanın gerçek ekranları, örnek kayıtlarla. Çalıştırma: NODE_PATH=$(npm root -g) node tanitim/ekran.cjs [sıra]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), KOK = path.resolve(__dirname, '..');
const TIP = { html: 'text/html', js: 'text/javascript', css: 'text/css', webmanifest: 'application/json', woff2: 'font/woff2', png: 'image/png', avif: 'image/avif' };
const AN = Date.parse('2026-10-14T16:20:00+03:00'), gun = n => new Date(AN - n * 864e5).toISOString().slice(0, 10);
const kayit = n => { const o = {}; for (let j = 1; j <= n; j++) o[gun(j)] = Object.fromEntries([...'soiay'].map((v, i) => [v, (j * 3 + i * 7) % 6 === 1 ? 'c' : 'v'])); o[gun(0)] = { s: 'v', o: 'c' }; return o; };
const EKRAN = [['bugun', { tema: 'halic' }, 150], ['seri', { tema: 'halic' }, 150], ['bugun', { tema: 'ortakoy', kar: 'yok' }, 150], ['tesbih', { tema: 'halic' }, 150]];
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(KOK, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIP[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0); const U = `http://localhost:${s.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), sira = process.argv[2] ? [+process.argv[2] - 1] : EKRAN.keys();
  for (const i of sira) { const [sekme, ek, n] = EKRAN[i], c = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => console.log(e.message));
    await p.clock.install({ time: AN }); await p.route(/^https:/, r => r.abort());
    await p.addInitScript(d => { localStorage.setItem('kulliye-1', JSON.stringify(d)); localStorage.setItem('kulliye-cek', '{"n":9}'); }, { sehir: 'İstanbul', ilce: { ad: 'Üsküdar', no: '9541' }, bas: AN - n * 864e5, kayit: kayit(n), hedef: { sabah: 5, cemaat: 8, tam: 6 }, yedek: AN, ipucu: 1, ozetGor: '9999', ...ek });
    await p.goto(U); await p.waitForTimeout(2500); for (const d of await p.$$('dialog[open]')) await d.evaluate(x => x.close()); await p.evaluate(x => document.querySelector(`nav [data-s=${x}]`).click(), sekme); await p.waitForTimeout(6000); await p.screenshot({ path: path.join(__dirname, `ekran-${i + 1}.jpg`), type: 'jpeg', quality: 86 }); await c.close(); console.log(i + 1, sekme); }
  await b.close(); s.close(); process.exit(0);
})();
