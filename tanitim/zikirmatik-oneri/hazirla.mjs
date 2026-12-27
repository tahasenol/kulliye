// Öneri sayfasını boş bir klasörde kurar: uygulamanın kendi dosyalarını kopyalar, yalnız kopyaya küçük ekler yapar. Uygulama değişmez.
// Kullanım: node hazirla.mjs <boş klasör> <three@0.188.0 ve esbuild kurulu klasör>
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const BU = dirname(fileURLToPath(import.meta.url)), KOK = resolve(BU, '../..'), CIK = resolve(process.argv[2]), UC = resolve(process.argv[3]);
mkdirSync(join(CIK, 'three'), { recursive: true }); mkdirSync(join(CIK, 'ses'), { recursive: true });
for (const f of ['tesbihat.js', 'kopma.js', 'veri.js', 'stil.css', 'three/RoomEnvironment.js', 'three/LICENSE.txt', 'ses/tane.wav', 'yazi']) cpSync(join(KOK, f), join(CIK, f), { recursive: true });
for (const f of ['index.html', 'zikirmatik.js', 'ekran.js', 'sayac.js']) cpSync(join(BU, f), join(CIK, f));
const oku = f => readFileSync(join(KOK, f), 'utf8'), yaz = (f, s) => writeFileSync(join(CIK, f), s), degis = (s, a, b) => { if (!s.includes(a)) throw Error('Bulunamadı: ' + a); return s.replace(a, b); };
yaz('tesbih.js', oku('tesbih.js') + '\nexport { sah, malzeme, GY, U };\n');
/* bas, kalk: düğmenin inişi ve kalkışı; cit: silikonun delikten atması; plas: plastiğin yere vurması */
yaz('ses.js', degis(oku('ses.js'), 'const TARIF = {', `const TARIF = {
  bas: [.05, .5, (t, g) => 1.5 * g(5200) * Math.exp(-t * 620) + .5 * vur(t, 2350, 190) + .55 * vur(t, 1180, 150) + .5 * vur(t, 330, 95)],
  kalk: [.04, .24, (t, g) => 1.1 * g(6400) * Math.exp(-t * 760) + .5 * vur(t, 2900, 260) + .3 * vur(t, 1500, 210)],
  cit: [.16, .7, (t, g) => 2.2 * g(4200) * Math.exp(-t * 240) + .7 * vur(t, 520, 42, 1.4, 90) + .4 * vur(t, 1240, 80)],
  plas: [.1, .62, (t, g) => 1.2 * g(3000) * Math.exp(-t * 330) + .7 * vur(t, 610, 62) + .5 * vur(t, 1370, 88) + .3 * vur(t, 2240, 120)],`));
let g = degis(oku('three/giris.js'), 'WebGLRenderer }', 'WebGLRenderer, CanvasTexture, SRGBColorSpace, PlaneGeometry, ExtrudeGeometry, Shape, Path, Quaternion, Euler }');
writeFileSync(join(UC, 'giris.js'), g); execFileSync(join(UC, 'node_modules/.bin/esbuild'), ['giris.js', '--bundle', '--minify', '--format=esm', '--legal-comments=inline', '--outfile=' + join(CIK, 'three/three.js')], { cwd: UC, stdio: 'inherit' });
