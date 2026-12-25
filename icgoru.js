// Kişinin kendi kayıtlarından örüntüler. Az veriyle konuşmaz; her cümle kaç güne dayandığını söyler.
const yuz = (a, n) => Math.round(a / n * 100), GUN = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
/* gunler: eskiden yeniye [{ g: kayıt, hafta: 0-6, nobet: önceki gece nöbet mi }], muaf günler çıkarılmış; V: vakitler */
export function icgoruler(gunler, V) {
  const o = [], vak = (d, v) => 'vc'.includes(d.g[v] || '-'), oran = l => { const n = l.length * V.length, a = l.reduce((t, d) => t + V.filter(([v]) => vak(d, v)).length, 0); return yuz(a, n); }, sab = l => yuz(l.filter(d => vak(d, 's')).length, l.length);
  const nb = gunler.filter(d => d.nobet), ob = gunler.filter(d => !d.nobet);
  if (nb.length >= 4 && ob.length >= 10) { const a = sab(nb), b = sab(ob); o.push({ g: 100, b: Math.abs(a - b) < 8 ? 'Nöbet sabahını etkilemiyor' : a < b ? 'Nöbet ertesi sabah zorlaşıyor' : 'Nöbet ertesi sabahın daha iyi', y: `Nöbet ertesi sabahı vaktinde kılma oranın %${a}, öteki günlerde %${b}. ${nb.length} nöbet.` }); }
  const hs = gunler.filter(d => d.hafta > 4), hi = gunler.filter(d => d.hafta <= 4);
  if (hs.length >= 6 && hi.length >= 14) { const a = sab(hs), b = sab(hi); if (Math.abs(a - b) >= 10) o.push({ g: Math.abs(a - b), b: a > b ? 'Hafta sonu sabahların daha iyi' : 'Hafta sonu sabahı kaçıyor', y: `Hafta sonu sabahı vaktinde kılma oranın %${a}, hafta içi %${b}. ${gunler.length} gün.` }); }
  if (gunler.length >= 40) { const s = gunler.slice(-30), e = gunler.slice(-60, -30), a = oran(s), b = oran(e); if (Math.abs(a - b) >= 5) o.push({ g: Math.abs(a - b) * 2, b: a > b ? 'Yükseliyorsun' : 'Son ay biraz zorlu geçti', y: `Son 30 günde vaktinde oranın %${a}, ondan önceki ${e.length} günde %${b}.` }); }
  const h = GUN.map((ad, i) => { const l = gunler.filter(d => d.hafta === i); return { ad, n: l.length, o: l.length ? oran(l) : 100 }; }).filter(x => x.n >= 4);
  if (h.length === 7) { const z = [...h].sort((a, b) => a.o - b.o)[0], ort = oran(gunler); if (ort - z.o >= 8) o.push({ g: ort - z.o, b: `En zorlu günün ${z.ad}`, y: `${z.ad[0].toLocaleUpperCase('tr') + z.ad.slice(1)} günleri vaktinde oranın %${z.o}, genelde %${ort}. ${z.n} gün.` }); }
  const c = V.map(([v, ad]) => ({ ad, n: gunler.filter(d => d.g[v] === 'c').length })).sort((a, b) => b.n - a.n), top = c.reduce((t, x) => t + x.n, 0);
  if (top >= 10 && c[0].n >= c[1].n * 1.4) o.push({ g: 6, b: `Cemaatte ${c[0].ad.toLocaleLowerCase('tr')} önde`, y: `Cemaatle kıldığın ${top} vaktin ${c[0].n} tanesi ${c[0].ad.toLocaleLowerCase('tr')}.` });
  return o.sort((a, b) => b.g - a.g).slice(0, 3);
}
