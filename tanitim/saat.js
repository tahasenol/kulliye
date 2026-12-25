// Telefon çerçevesindeki uygulamanın saati: film karesi ilerledikçe ilerler, her çekimde aynı sonuç çıkar.
(() => {
  const S = parent.SENARYO[new URLSearchParams(location.search).get('s')], RD = Date; let t = 0, baz = S.baz, no = 0, raf = [], z = [];
  const D2 = class extends RD { constructor(...a) { if (a.length) super(...a); else super(D2.now()); } static now() { return Math.floor(baz + t); } }; window.Date = D2;
  performance.now = () => t;
  window.requestAnimationFrame = f => { raf.push([++no, f]); return no; }; window.cancelAnimationFrame = i => raf = raf.filter(x => x[0] !== i);
  window.setTimeout = (f, ms = 0, ...a) => { z.push({ i: ++no, t: t + (+ms || 0), f, a }); return no; }; window.setInterval = (f, ms, ...a) => { z.push({ i: ++no, t: t + ms, f, a, ms }); return no; };
  window.clearTimeout = window.clearInterval = i => z = z.filter(x => x.i !== i);
  const M = new Map(Object.entries(S.depo)); Object.defineProperty(window, 'localStorage', { value: { getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, String(v)), removeItem: k => M.delete(k) } });
  Object.defineProperty(window, 'devicePixelRatio', { value: S.dpr || 3 });
  const yanit = v => Promise.resolve(new Response(typeof v === 'string' ? v : JSON.stringify(v), { status: 200 }));
  window.fetch = u => { u = String(u); return u.includes('/ilceler/') ? yanit(parent.ILCE) : u.includes('/vakitler/') ? yanit(parent.VAKIT) : yanit(''); };
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: f => window.setTimeout(() => f({ coords: { latitude: 41.01, longitude: 28.98 } }), 420) } });
  Object.defineProperty(navigator, 'serviceWorker', { value: { register: () => Promise.resolve(), addEventListener() {}, ready: new Promise(() => {}), controller: null } });
  Object.defineProperty(navigator, 'share', { configurable: true, value: () => Promise.resolve() }); Object.defineProperty(navigator, 'onLine', { value: true });
  window.AudioContext = window.webkitAudioContext = undefined; window.PushManager ||= function () {}; window.Notification = { permission: 'granted' };
  const gor = new Map();
  window.__ileri = n => { // n: yeni an (ms)
    t = n; let k = 0; for (;;) { z.sort((a, b) => a.t - b.t); const x = z[0]; if (!x || x.t > t || k++ > 200) break; if (x.ms) x.t += x.ms; else z.shift(); x.f(...x.a); }
    const l = raf; raf = []; for (const [, f] of l) f(t);
    for (const a of document.getAnimations()) { if (!gor.has(a)) { gor.set(a, t); a.pause(); } const g = t - gor.get(a), s = a.effect.getComputedTiming().endTime; if (g >= s) a.finish(); else a.currentTime = g; }
  };
  window.__baz = b => { baz = b - t; };
})();
