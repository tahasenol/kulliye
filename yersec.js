// Türkiye dışında yer seçimi: ülke, bölge ve şehir listeleri; Ayarlar'da ve karşılamada aynı. Listeler Diyanet'ten yalnız sorulunca iner.
import { bolgeler, yoreler, disYer } from './vakit.js';
const $ = i => document.getElementById(i), bos = ad => { const o = new Option(ad, ''); o.disabled = o.selected = true; return o; };
/* ek: öğe adlarının sonu ('' Ayarlar, '0' karşılama); degis(ülke): Türkiye'de null, bekliyor(mu): takvim inerken; sec(bölge adı, yer): yer kesinleşince */
export function yerSecici(ek, { degis, bekliyor, sec }) {
  const U = $('ulke' + ek), B = $('bolge' + ek), Y = $('yore' + ek), not = $('disNot' + ek); let ulke = null, bolge = null, no = 0, son = '';
  const hazir = import('./dunya.js').then(m => { U.replaceChildren(new Option('Türkiye', ''), ...m.ULKELER.map(u => new Option(u.ad, u.no))); U.value = ulke?.no || ''; return m; });
  const doldur = (s, l, secili) => { s.replaceChildren(...(secili ? [] : [bos(l ? 'Seç' : 'Yükleniyor…')]), ...(l || []).map(x => new Option(x.ad, x.no))); s.disabled = !l; if (secili) s.value = secili; };
  const hata = e => { not.textContent = navigator.onLine ? 'Liste şu an alınamadı, biraz sonra yeniden seç.' : 'Şehirler internetten iner. Bağlanınca yeniden seç.'; not.hidden = false; U.focus?.({ preventScroll: true }); };
  const satir = (s, ac) => { s.closest('label').hidden = !ac; };
  async function ulkeSec(u) {
    const ben = ++no; son = ''; ulke = u; bolge = null; U.value = u?.no || ''; not.hidden = true; satir(B, !!u); satir(Y, false); degis(u); if (!u) return; $('bolgeAd' + ek).textContent = u.no === '33' ? 'Eyalet' : 'Bölge'; doldur(B);
    try { const l = await bolgeler(u.no); if (ben !== no) return; doldur(B, l); if (l.length === 1) { satir(B, false); await bolgeSec(l[0]); } } catch { if (ben === no) { satir(B, false); hata(); } }
  }
  async function bolgeSec(b) {
    const ben = ++no; bolge = b; not.hidden = true; satir(Y, true); doldur(Y); try { const l = await yoreler(b.no); if (ben !== no) return; doldur(Y, l, l.length === 1 && l[0].no); if (l.length === 1) await yoreSec(l[0]); } catch { if (ben === no) { satir(Y, false); hata(); } }
  }
  async function yoreSec(y) {
    const ben = ++no, u = ulke, b = bolge; not.hidden = true; bekliyor(true); try { const i = await disYer(u, b, y); if (ben !== no) return; son = i.no; sec(b.ad, i); } catch { if (ben === no) { not.textContent = 'Vakitler alınamadı, internete bağlanıp yeniden seç.'; not.hidden = false; Y.selectedIndex = -1; } } finally { if (ben === no) bekliyor(false); }
  }
  U.onchange = async () => { const m = await hazir; ulkeSec(m.ULKELER.find(u => u.no === U.value) || null); };
  B.onchange = async () => { const b = (await bolgeler(ulke.no)).find(x => x.no === B.value); if (b) bolgeSec(b); };
  Y.onchange = async () => { const y = (await yoreler(bolge.no)).find(x => x.no === Y.value); if (y) yoreSec(y); };
  return {
    ulkeSec, hazir, yarim: () => !!ulke && !son,
    /* Kayıttaki yeri gösterir; seçim yarıdayken dokunmaz */
    async goster(s, i) {
      const d = i?.d; if (son === (i?.no || '') && !!d === !!ulke || (ulke && !son)) return; const ben = ++no; son = d ? i.no : ''; ulke = d ? { no: d.u, ad: d.ua } : null; bolge = d ? { no: d.s, ad: s } : null; not.hidden = true; satir(B, !!d); satir(Y, !!d);
      if (!d) return void (U.value = ''); if (![...U.options].some(o => o.value === d.u)) U.append(new Option(d.ua, d.u)); U.value = d.u; $('bolgeAd' + ek).textContent = d.u === '33' ? 'Eyalet' : 'Bölge'; doldur(B, [bolge], d.s); doldur(Y, [i], i.no);
      try { const [l, m] = await Promise.all([bolgeler(d.u), yoreler(d.s)]); if (ben !== no) return; doldur(B, l, d.s); doldur(Y, m, i.no); satir(B, l.length > 1); } catch {} // liste inmezse seçili yer görünür kalır
    },
  };
}
