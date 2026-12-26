// Yayın adımı: index.html'deki satır içi betiklerin özetini CSP'ye yazar, 'unsafe-inline' ve yerel deneme adresi yayına çıkmaz.
// Kullanım: node csp.mjs <index.html>. Kaynak dosyada özet tutulmaz, betik değişince elle güncellenecek bir şey yoktur.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const yol = process.argv[2]; let s = readFileSync(yol, 'utf8');
const ozet = [...s.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
const eski = /(script-src [^;"]*)'unsafe-inline'/; if (!ozet.length || !eski.test(s)) throw Error('CSP ya da satır içi betik bulunamadı');
s = s.replace(eski, (_, b) => b + ozet.join(' ')).replace(/(connect-src [^;"]*) http:\/\/localhost:\d+/, '$1'); writeFileSync(yol, s); console.log(`${ozet.length} satır içi betik özetlendi`);
