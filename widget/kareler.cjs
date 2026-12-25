// Widget'ın yapı resimlerini uygulamanın kendi çizimiyle üretir: node widget/kareler.cjs <boş klasör>
// Çıktı: <klasör>/<tema>/<yapı>-<kare>.png; sonra 256 renge indirilip kareler/ altına konur (kareler.py).
const { chromium } = require('playwright'), h = require('http'), f = require('fs'), p = require('path'), kok = p.join(__dirname, '..'), cik = process.argv[2];
const SAYFA = `<!DOCTYPE html><script type="importmap">{"imports":{"three":"./three/three.js"}}</script><canvas id="c"></canvas><script type="module">import{ciz,YAPILAR}from'./sahne.js';import{TEMA}from'./veri.js';window.P=YAPILAR.map(y=>y[1]*5);window.kare=(t,i,n)=>{c.getContext('2d').clearRect(0,0,c.width,c.height);ciz(c,TEMA[t],{i,konan:n,boy:[360,324],saydam:true});return c.toDataURL('image/png')};window.hazir=1</script>`;
const ADIM = [1, 2, 3, 6, 12]; // widget.js ile aynı olmalı
const s = h.createServer((q, r) => { const y = q.url.split('?')[0]; if (y === '/k.html') { r.setHeader('content-type', 'text/html'); return r.end(SAYFA); } try { let b = f.readFileSync(p.join(kok, y)); r.setHeader('content-type', 'text/javascript'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0, async () => {
  const b = await chromium.launch();
  await Promise.all(['tas', 'cini', 'pafta'].map(async t => { const g = await b.newPage(); g.on('pageerror', e => { throw e; }); await g.goto(`http://localhost:${s.address().port}/k.html`); await g.waitForFunction(() => window.hazir); const P = await g.evaluate(() => window.P); f.mkdirSync(p.join(cik, t), { recursive: true }); for (let i = 0; i < P.length; i++) for (let n = 0, son = Math.ceil(P[i] / ADIM[i]); n <= son; n++) f.writeFileSync(p.join(cik, t, `${i}-${n}.png`), Buffer.from((await g.evaluate(a => kare(...a), [t, i, Math.min(P[i], n * ADIM[i])])).split(',')[1], 'base64')); console.log(t); }));
  await b.close(); s.close();
});
