// Kişiye özel, hafif şakalı sayaç: dağıtılan tespih ve düşen zikirmatik. Şaka ipe, tanelere ve kayışadır; zikre ve kişiye değil.
const SOZ = {
  dagit: [[1, 'Olur öyle.'], [2, 'İp bunu not etti.'], [3, 'Taneler yolu ezberledi.'], [5, 'İpçiyle samimi oldunuz.'], [10, 'Tespihçi seni adınla karşılıyor.'], [20, 'Halının altına bir bak, belki bir tane daha vardır.'], [33, 'Otuz üçü tamamladın ama bu, o otuz üç değil.'], [34, 'İp emekliliğini istedi.'], [66, 'İmame arabuluculuk teklif ediyor.'], [99, 'Yüzüncüde ipler senden.'], [100, 'Yeni ip yolda, taneler hazır bekliyor.']],
  dusur: [[1, 'Sesi çıktı, kendisi sağlam.'], [2, 'Zemin de alışıyor.'], [3, 'Kayış savunma yapmak istiyor.'], [5, 'Garanti bunu kapsamıyor.'], [10, 'Çarşıdaki usta yenisini ayırdı.'], [20, 'Artık düşmüyor, iniyor.'], [33, 'Otuz üçü tamamladın ama bu, o otuz üç değil.'], [34, 'Kayış emekliliğini istedi.'], [99, 'Yüzüncüde kayış senden.'], [100, 'Hâlâ sayıyor. Eski toprak.']],
};
const AD = { dagit: ['Tespihi', 'dağıttın'], dusur: ['Zikirmatiği', 'düşürdün'] };
/* n: kaçıncı kere, gun: bir öncekinden bu yana geçen gün; bir haftayı aşarsa küçük satır onu över. [ana satır, küçük satır] */
export const soz = (tur, n, gun = 0) => [`${AD[tur][0]} ${n === 1 ? 'ilk kez' : n.toLocaleString('tr-TR') + ' kere'} ${AD[tur][1]}.`, gun >= 7 ? `Ama ${gun} gün dayandı, helal olsun.` : SOZ[tur].findLast(q => q[0] <= n)[1]];
