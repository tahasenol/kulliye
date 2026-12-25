// Film sunucusu: uygulamayı olduğu gibi verir; yalnız saat, güvenli alan ve iç işlevlere erişim için küçük ekler yapar.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const BURA = path.dirname(fileURLToPath(import.meta.url)), KOK = path.dirname(BURA);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/json' };
const degis = (s, a, b) => { if (!s.includes(a)) throw Error('kalıp yok: ' + a); return s.replaceAll(a, b); };
const EK = {
  'index.html': s => degis(s, '<meta charset="utf-8">', '<meta charset="utf-8"><script src="/tanitim/saat.js"></script>'),
  'stil.css': s => s.replace(/env\(safe-area-inset-top\)/g, '56px').replace(/env\(safe-area-inset-bottom\)/g, '20px').replace(/env\(safe-area-inset-(left|right)\)/g, '0px').replace(/100svh/g, '874px').replace(/92svh/g, '804px'),
  'app.js': s => degis(s, 'cerceve = self !== top', 'cerceve = false') + '\nawait sahneGeldi; window.__k={sahneCiz,bugunCiz,ekran,git,tema,seriCiz,D:()=>D,yon:v=>{yon=v}};',
  'sahne.js': s => degis(degis(s, 'const G = GOK[gok];', 'const G = window.__gok || GOK[gok];'), 'isik ?? (', 'isik ?? window.__isik ?? (') + '\nexport { GOK };',
  'yapi.js': s => s + '\nexport { Yapi };',
};
export const sun = (port = 0) => new Promise(r => { const h = http.createServer((q, y) => {
  let yol = decodeURIComponent(new URL(q.url, 'http://x').pathname); const app = yol.startsWith('/app/'); const d = path.join(KOK, app ? yol.slice(4) : yol);
  if (!d.startsWith(KOK) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { y.writeHead(404); return y.end(); }
  let v = fs.readFileSync(d); const ad = path.relative(KOK, d); if (app && EK[ad]) v = EK[ad](v.toString()); y.writeHead(200, { 'Content-Type': TIP[path.extname(d)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); y.end(v);
}); h.listen(port, () => r(h)); });
