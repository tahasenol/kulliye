// Karşılama görselini üretir: depo kökünde `python3 -m http.server 8130` çalışırken `node tanitim/karsilama.cjs`, sonra çıkan png 1206x1350 avif olarak (kalite 62) küçültülür.
// Seçenekler app.js'teki HOS_YAPI ile aynı olmalı; alt ve ust, iki kat büyük tuvalde aynı kadrajı verir.
const { chromium } = require('playwright'), fs = require('fs'); (async () => {
  const K = 'http://localhost:8130/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ deviceScaleFactor: 3 }); await p.goto(K + 'manifest.webmanifest'); await p.setContent(`<script type="importmap">{"imports":{"three":"${K}three/three.js"}}</script><canvas style="width:804px;height:900px;display:block"></canvas>`);
  const u = await p.evaluate(async K => { const s = await import(K + 'sahne.js'), v = await import(K + 'veri.js'), c = document.querySelector('canvas'); s.ciz(c, v.gorunum('tas'), { i: 3, konan: 500, isik: 1, gok: 'gece', sus: [.5, 1, .45], avlu: 'kktkekktkkektkkktkekktkk', saydam: true, yon: .62, alt: 24, ust: -9.6 }); return c.toDataURL('image/png'); }, K);
  fs.writeFileSync('karsilama.png', Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
