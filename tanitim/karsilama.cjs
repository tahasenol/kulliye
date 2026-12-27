// Karşılamanın iki görselini üretir: karsilama-0 kurulumun ilk karesi olan ince siluet, karsilama ise üç boyutlu çizimi açamayan tarayıcıda görünen bitmiş yapı. 
// Depo kökünde `python3 -m http.server 8130` çalışırken `node tanitim/karsilama.cjs`, sonra çıkan iki png 1206x1350 avif olarak (kalite 62) kaydedilir.
// Seçenekler app.js'teki HOS_YAPI, HOS_BAS ve HOS_EG ile aynı olmalı; alt ve ust, iki kat büyük tuvalde aynı kadrajı verir.
const { chromium } = require('playwright'), fs = require('fs'); (async () => {
  const K = 'http://localhost:8130/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ deviceScaleFactor: 3 }); await p.goto(K + 'manifest.webmanifest'); await p.setContent(`<script type="importmap">{"imports":{"three":"${K}three/three.js"}}</script><canvas></canvas>`);
  for (const [ad, W, H, o] of [['karsilama-0.png', 402, 450, { konan: 0, isik: 0, yon: -.55, eg: .16 }], ['karsilama.png', 804, 900, { konan: 500, isik: 1, yon: .62, sus: [.5, 1, .45], avlu: 'kktkekktkkektkkktkekktkk', alt: 24, ust: -9.6 }]]) { const u = await p.evaluate(async ([K, W, H, o]) => { const s = await import(K + 'sahne.js'), v = await import(K + 'veri.js'), c = document.querySelector('canvas'); c.style.cssText = `width:${W}px;height:${H}px;display:block`; s.ciz(c, v.gorunum('halic'), { i: 3, gok: 'gece', saydam: true, ...o }); return c.toDataURL('image/png'); }, [K, W, H, o]);
  fs.writeFileSync(ad, Buffer.from(u.split(',')[1], 'base64')); } await b.close();
})();
