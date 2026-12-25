// Avlu: nafileler ağaç ve kandil olur. Yerler yapının çevresinde hep aynı sırayla dolar, dolunca ilk dikilenler büyür.
import * as THREE from 'three';
const N = 60, grup = new THREE.Object3D(), M = new THREE.Object3D(), C = c => new THREE.Color(c), mal = c => new THREE.MeshLambertMaterial({ color: C(c) });
const parca = (g, m) => { const x = new THREE.InstancedMesh(g, m, N); x.castShadow = true; x.frustumCulled = false; grup.add(x); return x; }, kure = new THREE.SphereGeometry(1, 9, 7), kutu = new THREE.BoxGeometry(1, 1, 1);
const kok = parca(kutu, mal('#5b4634')), servi = parca(kure, mal('#3d5a48')), cinar = parca(kure, mal('#74836a')), direk = parca(kutu, mal('#8d8678')), fener = parca(kure, mal('#ffd27a')), yerler = new Map(); let son = '';
function yer(i, k) {
  if (yerler.has(i)) return yerler.get(i); const mx = (k.min.x + k.max.x) / 2, mz = (k.min.z + k.max.z) / 2, R = Math.hypot(k.max.x - k.min.x, k.max.z - k.min.z) / 2, p = R * .07, l = []; let t = 11 + i; const rs = () => ((t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let q = 0; q < 6000 && l.length < N; q++) { const a = rs() * Math.PI * 2, r = R * 1.04 * Math.sqrt(rs()), x = mx + r * Math.cos(a), z = mz + r * Math.sin(a); if (x > k.min.x - p && x < k.max.x + p && z > k.min.z - p && z < k.max.z + p) continue; if (l.every(o => Math.hypot(o.x - x, o.z - z) > R * .12)) l.push({ x, z, b: .85 + rs() * .3 }); }
  const s = { l, h: Math.min(4.6, Math.max(1.5, R * .3)) }; yerler.set(i, s); return s;
}
/* dizi: kılınış sırasıyla 'k' kuşluk (servi), 'e' evvabin (çınar), 't' teheccüd (kandil) */
export function bahce(i, kut, dizi, gece) {
  grup.visible = !!dizi; if (!dizi) return grup; fener.material.emissive.set(gece ? '#ffb648' : '#000'); if (son === i + dizi) return grup; son = i + dizi;
  const { l, h: H } = yer(i, kut), n = { kok: 0, servi: 0, cinar: 0, direk: 0, fener: 0 }, koy = (m, ad, x, y, z, a, b, c) => { M.position.set(x, y, z); M.scale.set(a, b, c); M.updateMatrix(); m.setMatrixAt(n[ad]++, M.matrix); };
  l.slice(0, dizi.length).forEach(({ x, z, b }, j) => { const kat = Math.floor((dizi.length - 1 - j) / l.length), h = H * b * Math.min(1.5, 1 + kat * .12), t = dizi[j]; if (t === 't') { koy(direk, 'direk', x, h * .24, z, h * .035, h * .48, h * .035); koy(fener, 'fener', x, h * .53, z, h * .075, h * .09, h * .075); } else if (t === 'k') { koy(kok, 'kok', x, h * .06, z, h * .05, h * .14, h * .05); koy(servi, 'servi', x, h * .56, z, h * .14, h * .48, h * .14); } else { koy(kok, 'kok', x, h * .16, z, h * .06, h * .34, h * .06); koy(cinar, 'cinar', x, h * .53, z, h * .27, h * .25, h * .27); } });
  for (const [m, ad] of [[kok, 'kok'], [servi, 'servi'], [cinar, 'cinar'], [direk, 'direk'], [fener, 'fener']]) { m.count = n[ad]; m.instanceMatrix.needsUpdate = true; } return grup;
}
