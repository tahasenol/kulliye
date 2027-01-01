// Külliye widget'ı. Kayıt uygulamadadır: uygulama özetini sunucuya koyar, burada konan işaretler de oradan uygulamaya geçer.
const SUNUCU = "https://kulliye-hatirlatma.tahasenol1078.workers.dev", KARE = "https://tahasenol.github.io/kulliye/kareler/";
const V = ["s", "o", "i", "a", "y"], AD = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"], CIK = ["Sabahın çıkmasına", "Öğlenin çıkmasına", "İkindinin çıkmasına", "Akşamın çıkmasına", "Yatsının çıkmasına"], YER = [0, 2, 3, 4, 5];
const YAPI = [["Çeşme", 35, 1], ["Mescit", 105, 2], ["Cami", 200, 3], ["Selatin camii", 500, 6], ["Külliye", 985, 12]], DEVIR = 1825;   // ad, vakit, kaç vakitte bir yeni resim
const TEMA = { tas: "#E2CFA6", cini: "#45C4BA", pafta: "#FF9A62" }, INK = "#F5F5F7", GRI = "#B4B4BE", BOS = "#3A3A41", SIYAH = "#000000", GUN = 864e5;
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const kaydir = (k, n) => new Date(Date.parse(k + "T00:00Z") + n * GUN).toISOString().slice(0, 10), ms = (k, s) => Date.parse(k + "T" + s + ":00+03:00");
const adi = (k, i) => (i === 1 && new Date(k + "T00:00Z").getUTCDay() === 5 ? "Cuma" : AD[i]);

// Uygulamanın son özetinden şu anı hesaplar: gün imsakta değişir, gün devri uygulama açılmadan da işler.
function hesap(s, now) {
  const v = s.v; if (!v) return null; const vk = k => v.vakit[k]?.split(" ");
  const g = new Date(now + 3 * 36e5).toISOString().slice(0, 10), b = vk(g) && now < ms(g, vk(g)[0]) ? kaydir(g, -1) : g, y = kaydir(b, 1);
  if (!vk(b) || !vk(y)) return { bitti: true, tema: TEMA[v.tema] };
  const T = [...vk(b).map(q => ms(b, q)), ms(y, vk(y)[0])], koy = new Set(v.kil);
  let toplam = v.toplam; for (const { x, t } of [...s.ek, ...s.bekle]) { if (t && !koy.has(x)) { koy.add(x); toplam++; } else if (!t && koy.delete(x)) toplam--; }
  const tam = d => { const l = d === v.gun ? [...v.gerek] : V; return l.length > 0 && l.every(q => koy.has(d + q)); };
  let seri = v.seri; for (let d = v.gun; d < b; d = kaydir(d, 1)) if (!v.muaf.includes(d)) seri = tam(d) ? seri + 1 : 0; if (tam(b)) seri++;
  const i = V.findIndex((_, j) => now >= T[YER[j]] && now < T[YER[j] + 1]), on = V.map(q => koy.has(b + q));
  let tur = toplam ? Math.floor((toplam - 1) / DEVIR) : 0, q = toplam - tur * DEVIR, n = 0; while (n < 4 && q > YAPI[n][1]) q -= YAPI[n++][1];
  const [ad, P, adim] = YAPI[n], kare = q >= P ? Math.ceil(P / adim) : q ? Math.max(1, Math.floor(q / adim)) : 0;
  const gun = (ad, k, n) => ({ ad, saat: vk(k)[n], t: ms(k, vk(k)[n]) }), sira = [b, y].flatMap(k => V.flatMap((_, j) => j ? [gun(adi(k, j), k, YER[j])] : [gun(AD[0], k, 0), gun("Güneş", k, 1)])).filter(x => x.t > now);
  return { b, y, i, on, seri, q, P, n, ad, sira, T, gunes: vk(b)[1], saat: V.map((_, j) => vk(b)[YER[j]]), yarin: V.map((_, j) => vk(y)[YER[j]]), son: i < 0 ? T[2] : T[YER[i] + 1], baslik: i < 0 ? adi(b, 1) + (adi(b, 1) === "Cuma" ? "ya" : "ye") : adi(b, i) === "Cuma" ? "Cumanın çıkmasına" : i ? CIK[i] : "Sabah, güneş " + vk(b)[1], resim: KARE + v.tema + "/" + n + "-" + kare + ".png", tema: TEMA[v.tema] };
}
const istek = async (yol, method, body) => { const r = await fetch(SUNUCU + yol, method ? { method, body: body && JSON.stringify(body) } : undefined); if (!r.ok && r.status !== 404 && r.status !== 409) throw new Error("HTTP " + r.status + " sunucu"); return r; };
async function gonder(s) { while (s.bekle.length) { const x = s.bekle[0]; await istek("/w/" + s.id + "/i", "PUT", x); s.bekle.shift(); s.ek.push(x); } }

const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), g = (s, font = 13, o) => t(s, font, "regular", { color: GRI, ...o });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, SOL = { maxWidth: "infinity", frameAlign: "leading" };
const kok = (tint, ...k) => VStack({ align: "leading", spacing: 0, padding: 4, ...FULL, containerBackground: { linear: [SIYAH, SIYAH] }, tint, color: INK }, k);
const canli = (h, font) => Text({ date: h.son, style: "timer", font, weight: "bold", color: INK, monospacedDigit: true, lineLimit: 1, minScale: 0.7, ...SOL, accentable: true });
const taslar = (h, height = 8) => HStack({ spacing: 4, maxWidth: "infinity" }, h.on.map((on, j) => ZStack({ height, maxWidth: "infinity", label: AD[j] + (on ? ", kılındı" : ", işaretsiz") }, RoundedRectangle({ radius: 2, fill: on ? h.tema : BOS, height, maxWidth: "infinity" }), j === h.i && !on ? RoundedRectangle({ radius: 2, stroke: h.tema, lineWidth: 2, height, maxWidth: "infinity" }) : null)));
const resim = (h, width, height) => Image(h.resim, { mode: "fit", media: true, label: h.ad + " inşaatı, " + h.P + " vaktin " + h.q + " tanesi kondu", width, height });
const dugme = (h, height = 40) => h.i < 0 ? g("Vakit " + h.saat[1], 15, { height, ...SOL })
  : Button({ action: "kildim", args: { x: h.b + V[h.i], t: h.on[h.i] ? 0 : 1 }, maxWidth: "infinity" }, HStack({ spacing: 6, height, maxWidth: "infinity", clip: "capsule", background: h.on[h.i] ? h.tema : INK }, h.on[h.i] ? Icon("check", { font: 17, weight: "semibold", color: SIYAH, effect: { value: h.on[h.i] } }) : null, t(h.on[h.i] ? "Kılındı" : "Kıldım", 15, "semibold", { color: SIYAH })));

// Bağlanmadan önce: beş boş taş ve tek adım
function bagla(ctx) {
  const s = ctx.state, kucuk = ctx.family === "small", eski = s.kod && ctx.now > s.kodSon, buyuk = !kucuk && ctx.family !== "medium", c = TEMA.tas;
  const tas = (n, h) => HStack({ spacing: 4, maxWidth: "infinity" }, Array.from({ length: n }, () => RoundedRectangle({ radius: 3, fill: { color: c, opacity: 0.3 }, height: h, maxWidth: "infinity" })));
  const d = (ad, action) => Button({ action, maxWidth: "infinity" }, HStack({ height: 40, maxWidth: "infinity", clip: "capsule", background: INK }, t(ad, 15, "semibold", { color: SIYAH })));
  return kok(c, s.kod && !eski ? g("Külliye kodu", 15, SOL) : g("Namaz takibi", 15, SOL), t(s.kod && !eski ? s.kod.slice(0, 3) + " " + s.kod.slice(3) : "Külliye", kucuk ? 17 : 28, "bold", { ...SOL, accentable: true, contentTransition: "numericText" }),
    s.hata || s.erken || s.kod ? g(s.hata ? "Sunucuya ulaşılamadı" : eski ? "Kodun süresi doldu" : s.erken ? "Kod henüz girilmedi" : kucuk ? "Ayarlar, Widget" : "Uygulamada Ayarlar, Widget", kucuk ? 13 : 15, { ...SOL, minScale: 0.8, padding: { top: 4 } }) : buyuk ? null : VStack({ maxWidth: "infinity", padding: { top: 8 } }, tas(5, 12)), Spacer({ minLength: 4 }),
    buyuk ? VStack({ spacing: 4, maxWidth: "infinity" }, Array.from({ length: Math.floor((ctx.height - 170) / 32) }, () => tas(5, 28))) : null, Spacer({ minLength: 4 }), s.kod && !eski ? d("Kodu girdim", "yenile") : d(s.kod ? "Yeni kod" : kucuk ? "Bağla" : "Uygulamaya bağla", "kod"));
}

widget = {
  layout: 2,
  settings: { option: { title: "Küçük boy", type: "list", choices: ["İnşaat", "Vakitler"], default: "İnşaat" } },
  initialState: { id: null, kod: null, kodSon: 0, hata: false, erken: false, v: null, ek: [], bekle: [] },
  refreshMinutes: 30,
  async load(ctx) {
    const s = ctx.state; s.id ??= Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join(""); await gonder(s);
    const d = await (await istek("/w/" + s.id)).json(); s.v = d.v ? { ...d.v, vakit: Object.fromEntries(Object.entries(d.v.vakit).map(([k, l]) => [k, l.join(" ")])) } : null; s.ek = Array.isArray(d.ek) ? d.ek : [];
    if (s.v) s.kod = null;
  },
  actions: {
    async kod(ctx) {
      const s = ctx.state; if (!s.id) await widget.load(ctx); s.hata = s.erken = false; s.kod = null;
      try { for (let k = 0; k < 4 && !s.kod; k++) { const kod = String(Math.floor(1e5 + Math.random() * 9e5)), r = await istek("/k/" + kod, "PUT", { id: s.id }); if (r.status !== 409 && r.status !== 404) { s.kod = kod; s.kodSon = Date.now() + 9 * 6e4; } } } catch (e) { console.log(e.message); }
      s.hata = !s.kod;
    },
    async yenile(ctx) { await widget.load(ctx); ctx.state.erken = !ctx.state.v; },
    // Yalnız içinde olunan vakit işaretlenir. Bağlantı yoksa işaret sırada bekler.
    async kildim(ctx, args) {
      const s = ctx.state, h = hesap(s, Date.now()); if (!h || h.bitti || h.i < 0) return; const x = h.b + V[h.i]; if (args?.x && args.x !== x) return;
      const k = args?.t ?? 1; if (h.on[h.i] === !!k) return; s.bekle.push({ x, t: k }); try { await gonder(s); } catch (e) { console.log(e.message); }
    },
  },
  timeline(ctx) {
    const s = ctx.state, h = hesap(s, ctx.now), l = s.kod ? [s.kodSon + 1000] : []; if (h && !h.bitti) l.push(...h.T, ...h.sira.map(x => x.t));
    return [...new Set(l)].filter(x => x > ctx.now).sort((a, b) => a - b).slice(0, 8).map(at => ({ at, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, h = hesap(ctx.state, ctx.now); if (!h) return bagla(ctx);
    if (h.bitti) return kok(h.tema, g("Külliye", 13, SOL), t("Uygulamayı aç", 17, "bold", { ...SOL, padding: { top: 4 } }), g("Yeni vakitler gelsin", 13, SOL), Spacer(), Button({ action: "yenile", maxWidth: "infinity" }, HStack({ height: 40, maxWidth: "infinity", clip: "capsule", background: INK }, t("Yenile", 15, "semibold", { color: SIYAH }))));
    if (f === "small" && settingsOf(ctx).option === "Vakitler") return kok(h.tema, HStack({ spacing: 8, ...FULL }, VStack({ align: "leading", spacing: 0, ...FULL }, V.flatMap((_, j) => [HStack({ height: 20, maxWidth: "infinity" }, t(adi(h.b, j), 15, j === h.i ? "bold" : "regular", { color: j === h.i ? h.tema : INK, ...SOL }), t(h.saat[j], 15, j === h.i ? "bold" : "regular", { color: j === h.i ? h.tema : GRI, monospacedDigit: true, fixedSize: true })), j ? null : HStack({ height: 20, maxWidth: "infinity" }, g("Güneş", 15, SOL), g(h.gunes, 15, { monospacedDigit: true, fixedSize: true }))]))));
    if (f === "small") { const c = h.i >= 0 && h.on[h.i];
      return kok(h.tema, HStack({ maxWidth: "infinity" }, g(h.i < 0 ? h.baslik : h.i ? adi(h.b, h.i) : "Güneş " + h.gunes, 13, { ...SOL, minScale: 0.8 }), t(h.seri + (!h.i && h.seri > 999 ? "" : " gün"), 13, "semibold", { color: h.tema, fixedSize: true })), canli(h, 20), ZStack({ align: "bottomTrailing", ...FULL }, HStack({ ...FULL, frameAlign: "bottomLeading" }, resim(h, 90, 80)),
        h.i < 0 ? null : Button({ action: "kildim", args: { x: h.b + V[h.i], t: c ? 0 : 1 }, margin: { trailing: -4, bottom: -4 } }, Icon("check", { font: 17, weight: "bold", color: SIYAH, label: c ? "Kılındı" : "Kıldım", width: 40, height: 40, background: c ? h.tema : INK, clip: "circle", effect: { value: c } })))); }
    const yan = VStack({ align: "leading", spacing: 0, ...FULL }, g(h.baslik, 13, SOL), canli(h, 28), Spacer({ minLength: 4 }), taslar(h), Spacer({ minLength: 8 }), dugme(h));
    const seri = o => HStack({ spacing: 4, ...o }, t(h.seri, 13, "bold", { color: h.tema, contentTransition: "numericText" }), g("gün seri", 13));
    if (f === "medium") return kok(h.tema, HStack({ spacing: 14, ...FULL }, VStack({ spacing: 4, width: 126 }, resim(h, 126, 100), seri({ height: 18 })), yan));
    const satir = j => { const on = h.on[j], bu = j === h.i, girdi = ctx.now >= h.T[YER[j]]; return HStack({ spacing: 12, height: 24, maxWidth: "infinity" }, Icon(on ? "check-circle" : "circle", { font: 17, style: on ? "fill" : undefined, color: on || bu ? h.tema : GRI, label: on ? "Kılındı" : "İşaretsiz" }), t(adi(h.b, j), 15, bu ? "bold" : "regular", SOL), !on && girdi && !bu ? g("Eksik", 13, { fixedSize: true }) : null, t(h.saat[j], 15, bu ? "bold" : "regular", { color: bu ? INK : GRI, monospacedDigit: true, fixedSize: true })); };
    const liste = VStack({ spacing: 0, maxWidth: "infinity" }, V.flatMap((_, j) => j ? [satir(j)] : [satir(0), HStack({ spacing: 12, height: 24, maxWidth: "infinity" }, Icon("sun-horizon", { font: 17, color: GRI }), g("Güneş", 15, SOL), g(h.gunes, 15, { monospacedDigit: true, fixedSize: true }))]));
    const bas = HStack({ spacing: 14, height: 146, maxWidth: "infinity" }, VStack({ spacing: 4, width: 146 }, resim(h, 146, 124), seri({ height: 18 })), yan);
    if (f === "large") return kok(h.tema, bas, Spacer({ minLength: 8 }), liste);
    const yol = VStack({ spacing: 8, maxWidth: "infinity" }, HStack({ maxWidth: "infinity" }, t(h.ad, 15, "semibold", SOL), g(h.q + " / " + h.P + " vakit", 13, { fixedSize: true })), HStack({ spacing: 4, maxWidth: "infinity" }, YAPI.map((y, j) => Progress({ value: j < h.n ? 1 : j === h.n ? h.q / h.P : 0, total: 1, tint: h.tema, maxWidth: "infinity", label: y[0] }))));
    const yarin = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Yarın", 15, "semibold", SOL), HStack({ spacing: 0, maxWidth: "infinity" }, h.yarin.map((q, j) => VStack({ spacing: 4, maxWidth: "infinity" }, g(adi(h.y, j)), t(q, 13, "semibold", { monospacedDigit: true })))));
    if (f === "extraWide") return kok(h.tema, HStack({ spacing: 32, ...FULL }, VStack({ align: "leading", spacing: 0, ...FULL }, resim(h, 335, 170), seri({ height: 18, ...SOL }), Spacer({ minLength: 4 }), HStack({ spacing: 14, height: 118 }, yan)), VStack({ spacing: 0, ...FULL }, liste, Spacer(), yol, Spacer(), yarin)));
    return kok(h.tema, bas, Spacer({ minLength: 8 }), liste, Spacer({ minLength: 8 }), yol, Spacer({ minLength: 8 }), yarin);
  },
  extraWide: ctx => widget.render(ctx),
  // Kilit ekranında yalnız vakitler
  lockScreen: {
    circular: ctx => { const x = hesap(ctx.state, ctx.now)?.sira?.[0]; return VStack({ spacing: 0 }, Text(x ? x.ad : "Külliye", { font: 13, lineLimit: 1, minScale: 0.6 }), Text(x ? x.saat : "Bağla", { font: 17, weight: "semibold", monospacedDigit: true, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const l = hesap(ctx.state, ctx.now)?.sira?.slice(0, 3); if (!l) return VStack({ align: "leading", spacing: 0, ...SOL }, Text("Külliye", { font: 15, weight: "semibold" }), Text("Uygulamaya bağla", { font: 15, lineLimit: 1 }));
      return VStack({ spacing: 0, maxWidth: "infinity" }, l.map((x, j) => HStack({ maxWidth: "infinity" }, Text(x.ad, { font: 15, weight: j ? "regular" : "semibold", lineLimit: 1, ...SOL }), Text(x.saat, { font: 15, weight: j ? "regular" : "semibold", monospacedDigit: true, fixedSize: true })))); },
    inline: ctx => { const x = hesap(ctx.state, ctx.now)?.sira?.[0]; return Text(x ? x.ad + " " + x.saat : "Külliye, bağla"); },
  },
  control: ctx => { const h = hesap(ctx.state, ctx.now), i = h && !h.bitti ? h.i : -1; return { title: "Vakti kıldım", value: i < 0 ? "Külliye" : adi(h.b, i) + (h.on[i] ? " kılındı" : ""), icon: "check", action: "kildim" }; },
};
