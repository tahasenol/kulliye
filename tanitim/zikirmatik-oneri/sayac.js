// Kişiye özel, hafif şakalı sayaç: dağıtılan tespih ve düşen zikirmatik. Şaka ipe, tanelere ve kayışadır; zikre ve kişiye değil.
const SOZ = {
  dagit: [[1, 'Olur öyle.'], [2, 'İp bunu not etti.'], [3, 'Taneler yolu ezberledi.'], [5, 'İpçiyle samimi oldunuz.'], [10, 'Tespihçi seni adınla karşılıyor.'], [20, 'Halının altına bir bak, belki bir tane daha vardır.'], [33, 'Otuz üçü tamamladın ama bu, o otuz üç değil.'], [34, 'İp emekliliğini istedi.'], [66, 'İmame arabuluculuk teklif ediyor.'], [99, 'Yüzüncüde ipler senden.'], [100, 'Yeni ip yolda, taneler hazır bekliyor.']],
  dusur: [[1, 'Sesi çıktı, kendisi sağlam.'], [2, 'Zemin de alışıyor.'], [3, 'Kayış savunma yapmak istiyor.'], [5, 'Garanti bunu kapsamıyor.'], [10, 'Çarşıdaki usta yenisini ayırdı.'], [20, 'Artık düşmüyor, iniyor.'], [33, 'Otuz üçü tamamladın ama bu, o otuz üç değil.'], [34, 'Kayış emekliliğini istedi.'], [99, 'Yüzüncüde kayış senden.'], [100, 'Hâlâ sayıyor. Eski toprak.']],
};
const AD = { dagit: ['Tespihi', 'dağıttın'], dusur: ['Zikirmatiği', 'düşürdün'] }, VEFA = { dagit: g => [`Tespih ${g} gündür sağlam.`, 'İp sana ısındı.'], dusur: g => [`Zikirmatik ${g} gündür yere düşmedi.`, 'Kayış gururlu.'] };
/* n: kaç kere, gun: sonuncudan bu yana geçen gün. [ana satır, küçük satır] ya da hiç olmadıysa null */
export function soz(tur, n, gun = 0) { if (!n) return null; if (gun >= 7) return VEFA[tur](gun); return [`${AD[tur][0]} ${n === 1 ? 'ilk kez' : n.toLocaleString('tr-TR') + ' kere'} ${AD[tur][1]}.`, SOZ[tur].findLast(q => q[0] <= n)[1]]; }
const YER = 'kulliye-oneri-sayac', S = { dagit: { n: 0, z: 0 }, dusur: { n: 0, z: 0 } }; try { const o = JSON.parse(localStorage.getItem(YER)); for (const k in S) if (o?.[k]?.n > 0) S[k] = { n: Math.floor(o[k].n), z: +o[k].z || 0 }; } catch {}
export const oku = tur => soz(tur, S[tur].n, Math.floor((Date.now() - S[tur].z) / 864e5));
export function artir(tur) { S[tur].n++; S[tur].z = Date.now(); try { localStorage.setItem(YER, JSON.stringify(S)); } catch {} }
