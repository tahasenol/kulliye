# Külliye: geliştirme notları

`main` dalına gönderilen her değişiklik kendiliğinden yayımlanır.

## Dosyalar

- `app.js`: ekranlar ve kayıt
- `cek.js`: aşağı çekme hareketi
- `vakit.js`: vakitler, saat dilimi
- `yersec.js`: Türkiye dışında ülke, bölge ve şehir seçimi
- `dunya.js`: ülke listesi, saat dilimleri, pusula sapması; yerin koordinatını güneş saatlerinden bulur
- `yapi.js`: yapıların taşları
- `camiler.js`: Ortaköy Camii'nin taşları (Ortaköy temasında selatin camiinin yerini alır)
- `bogaz.js`: Ortaköy temasının ufku (köprüler, tepeler, hisar, saray), renkleri ve rıhtımı
- `eserler.js`: Karadeniz, Harput, Medine, Japon bahçesi ve Babür'de selatin camiinin yerini alan yapılar
- `manzara.js`: bütün manzaralı temaların ufku, vakte göre renkleri ve yapının önündeki su, ova ya da bulut
- `cevre.js`: yapının oturduğu set, döşemesi, ağaçları ve fenerleri
- `kar.js`: yağan kar ve taşların üstündeki örtü
- `sahne.js`: çizim
- `mahya.js`: minareler arasındaki ışıklı yazı
- `bahce.js`: nafilelerle büyüyen avlu
- `gok.js`: gökyüzü ve ay
- `tepe.js`: Yedi tepe (biten külliyelerin Bugün'deki ufku, yedili ekran, kitabeli tek tepe)
- `muhur.js`: seri ve başarım mühürleri
- `muhurcan.js`: mührün taş taş kurulması ve dönmesi
- `sayfala.js`: takvimi parmakla kaydırma
- `ozet.js`: haftalık özetin çini ve halka çizimleri
- `pano.js`: yıl panosu
- `takvimtema.js`: Seri takviminin temaları
- `tesbihat.js`: tesbihat ekranı ve sayımı
- `zikirekran.js`: aynı ekranda zikirmatiğin sayımı, dokunuşları ve model seçimi; ekranı `app.js` buradan açar
- `zikirmatik.js`: üç boyutlu zikirmatik (gövde, tuş, ekran, kayış, düşme)
- `sayac.js`: kaç kere dağıttın, düşürdün cümleleri
- `tesbih.js`: üç boyutlu tespihler, ipin gerilmesi
- `kopma.js`: ip kopunca tanelerin ve ipin hareketi
- `takvim.js`: hicri takvim, dinî günler, kerahat ve kıble hesabı
- `kible.js`: kıble penceresi
- `tur.js`: ilk kurulumdan sonraki tanıtım turu (cam kart, hedefi gösteren oklar)
- `serit.js`: Bugün'de vakitlerin altında akan satır
- `kodyedek.js`: kurtarma kodlu çevrimiçi yedek
- `kurulum.js`: ana ekrana ekleme adımları (telefonu ve tarayıcıyı tanır)
- `ramazan.js`: Ramazan modu
- `icgoru.js`: kişisel içgörüler
- `veri.js`: şehirler, sekiz tema ve arayüz renkleri
- `ses.js`: dokunma, taş ve tespih tanesi sesleri (tespih tanesi gerçek kayıttır, `ses/tane.wav`; ötekiler hesaplanır)

## Notlar

Ortaköy temasında yapı Boğaz kıyısında bir rıhtıma oturur; arkada köprü ve karşı kıyı, önde yapının yansıdığı deniz vardır. Kışın bütün temalarda kar yağar (Ayarlar'dan her zaman ya da hiç), taşların üstünde birikir, parmağa ve aşağı çekişe tepki verir. Yarım dakika dokunulmazsa ikisi de durur.

Karşılamada “Beş vakti düzenli kılıyorum” diyen kişi de çeşmenin ilk taşından başlar. Kaç yıldır kıldığını yazarsa başladığı yıl `ilkYil` alanında durur; bu yalnız ilk tepenin kitabesinde görünür, seriyi, takvimi ve yapıyı değiştirmez. Haftalık hedefleri yüksek açılır ve “Geciktirmeden vakit” hedefi eklenir (`hedef.erken`; bu alanı olmayan eski kayıtlarda satır çıkmaz).

İsteyen takvimi geçmişten doldurur (en erken 2000): takvim başladığı günden dolar, seri ve yapı oradan sürer. Vaktinde ve cemaatle kılmayı ölçen mühürler yine uygulamadaki günlerden kazanılır.

`three/three.js`, three.js'in yalnız kullanılan parçalarından derlenir. Yeni bir parça gerekirse `three/giris.js` listesine eklenir ve `three@0.188.0` ile `esbuild` kurulu bir klasörde yeniden üretilir: `npx esbuild giris.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.js`.

Bugün ve Seri ekranında aşağı çekip bırakınca (seri sayısının sağındaki kubbe simgesine dokununca da) yapı ve sağ üstteki mühür baştan kurulur, mühür kendi çevresinde döner; günün ilk açılışında kendiliğinden kurulur. Kişi bunu iki kez yapana kadar sayfa her açılışta bir kez kendi iner ve hareketi gösterir (`kulliye-cek`).

İlk açılışta, üç boyutlu motor inene kadar yapının silueti `simge/karsilama-0.avif` görünür, sonra yapı taş taş kurulur; üç boyutlu çizimi açamayan tarayıcıda bitmiş hâli `simge/karsilama.avif` görünür. Yapıların görünüşü değişirse `tanitim/karsilama.cjs` ile yeniden üretilir.

Kılınmamış vaktin son yarım saatinde (ikindide kerahat girince) geri sayım sarı, son on beş dakikada kırmızı olur. Özetteki 30 ve 90 günlük döküm en çok kaçan vakti gösterir: en az on dört gün kayıt, üç kaçan ve onda bir pay aranır; geçmişten doldurulan günler sayılmaz.

iPhone'da ana ekrandan açılan uygulamada `100svh` durum çubuğu kadar kısa döner; gerçek yükseklik ölçülüp `--boy` değişkenine yazılır, tam boy ekranlar onu kullanır.

Yeni bir `.js` dosyası eklenince `sw.js` içindeki listeye ve `index.html` önyüklemelerine de yazılır, yoksa çevrimdışı açılmaz.

Yayın sırasında `csp.mjs`, `index.html` içindeki güvenlik kuralına (CSP) satır içi betiklerin özetini yazar; sayfa yalnız kendi dosyalarını çalıştırır ve yalnız kuralda yazılı adreslere bağlanır. Uygulama yeni bir adrese bağlanacaksa kuraldaki `connect-src` listesine eklenir.

README görselleri `node tanitim/ekran.cjs` ile yenilenir (Playwright gerekir).

Mağaza görselleri `tanitim/magaza/` altındadır (on kare 1320×2868, ayrıca afiş, paylaşım, kare ve hikâye). Sırayla `ekran.cjs` telefon ekranlarını, `cek.cjs` kareleri çeker, `birlestir.py` tek görsel, PDF ve ZIP hazırlar.

## Türkiye dışı

Ülke listesi `dunya.js` içindedir (Diyanet ülke numarası, ISO kodu, ad); bölge, şehir ve takvim yalnız seçilince iner. Yer kayıtta `ilce.d` altında durur: `{ u, ua, s, e, b, z, m }` (ülke no ve adı, bölge no, enlem, boylam, IANA saat dilimi, pusula sapması). Diyanet koordinat vermez; `yerBul` onu takvimdeki doğuş ve batış saatlerinden çıkarır. Saat dilimi, ülkenin dilimlerinden takvimdeki saat farkına uyanların en yakınıdır, telefonunki uyuyorsa odur; her indirişte yeniden denetlenir. `vakit()` hep an (ms) verir, `saat()` onu seçili yerin saatiyle yazar. Türkiye'de `d` yoktur, saat sabit UTC+3'tür. Widget yalnız Türkiye saatini bilir, yurt dışında eşitlenmez.

`dunya.js` verisi: `zone.tab` (saat dilimleri), WMM 2025 (sapma, onar derecelik ızgara; 2030'da yenilenmeli).

## Tespihin gerilmesi ve kopması

Yana çekilen ip uzar (`tesbihat.js`, `hedefGer` ve `ger`): tanelerin arası açılır, ip incelir. Gerginlik yarıyı geçince ip yıpranmaya başlar; sonuna kadar çekilip yaklaşık bir saniye tutulunca ya da art arda sert çekilince kopar, bırakınca toparlanır. Taneler ekranın içinde dağılır, parmakla itilir, dokununca yeniden dizilir. Sayı değişmez. Hareketi azalt ayarı açıksa ip gerilmez ve kopmaz.

## Zikirmatik

Üç model (Usta işi, Çarşı işi, Gece) ve her birinin üç yüzü `zikirekran.js` içindeki `ZIK` listesindedir; biçimleri `zikirmatik.js`, `TIP`. Tespihin çizicisini, ışığını ve malzemelerini kullanır, ayrı bir WebGL bağlamı açmaz. Seçimler ve dağıtma/düşürme sayıları kayıtta `tes.zik` altındadır, yedeğe girer; sayılan zikir `kulliye-zikir` anahtarında telefonda kalır. Yana sonuna kadar çekilip tutulunca kayıştan kurtulup düşer, dokununca takılır, sayı değişmez. Sayaç cümlesi yalnız dağılınca ya da düşünce sol altta altı saniye görünür; sayı kayıtta sürer. Cümleler ipe ve kayışa şaka yapar; zikre ve kişiye değil.

## Temalar

Çinili, Ortaköy, Karadeniz, Harput, Medine, Japon bahçesi, Haliç ve Babür. Hepsi `veri.js`'teki `TEMA` listesindedir ve gökyüzüyle birlikte vakte uyar (`gok.js`, `DIYAR`). Çinili dışındakilerin manzarası yapı döndükçe çepeçevre döner. Kaldırılan temaların kayıtları `temaAl` ile karşılığına geçer: taş ve lila Haliç'e, bebek mavisi Ortaköy'e, pafta Çinili'ye.

Babür, kızıl kumtaşı ve beyaz mermerle örülmüş bir cuma camiidir: derin eyvan, dilimli kemerler, soğan kubbeler ve köşklü minareler. Önünde su kanallı dört bahçe, karşı kıyıda beyaz bir türbe ile kızıl kale durur. Belirli bir yapının kopyası değildir. Yapısı yaklaşık 24 MB ile en ağır olandır; `Eser`'in `ince` bayrağı dönel parçaların görünmeyen iç ve alt yüzlerini kurmayarak bunu sınırlar.

Ufuk pahalıdır ve durağandır: `sahne.js` onu bir kez dokuya çizer, her karede yalnız su ya da bulut akar. Yapı dönerken ufuk yarı çözünürlükte çizilir, durunca keskinleşir. Harput ile Medine'de akan bir şey yoktur; kar yağmıyorsa sahne boşta hiç çizilmez. Temaya özgü yapılardan en çok ikisi bellekte tutulur.

Menüdeki resimler `simge/tema/` altındadır; yapı ya da manzara değişince `tanitim/temalar.cjs` ile yenilenir. Widget'ta Çinili dışındaki temalar taş yapıyla görünür.

## Çevrimiçi yedek

Ayarlar, Yedek bölümünden açılır ve 16 harfli bir kurtarma kodu verir. Kayıtlar telefonda bu koddan türeyen anahtarla şifrelenir (PBKDF2, AES-GCM), değiştikçe en sık saatte bir aynı sunucuya gider. Kod sunucuya gönderilmez, bu yüzden yedeği sunucunun sahibi de açamaz ve kaybolan kodun yerine yenisi verilemez. Kod başka telefonda kullanılınca yedek o telefona geçer, eskisi yazmayı bırakır. On dört ay yazılmayan yedek silinir.

## Hatırlatma sunucusu

`sunucu/` klasörü ücretsiz bir Cloudflare Worker'dır. Bir kişinin kurması yeterlidir, uygulamayı kullanan herkese o sunucu hizmet eder. Cloudflare panelinde Workers bölümünden bu depo bağlanır, kök klasör `sunucu` seçilir. Çıkan adres `hatir.js` içindeki `SUNUCU` değerine yazılır. Bildirim anahtarını sunucu kendisi üretir ve saklar. Ayarlar'daki Deneme bildirimi birkaç saniye sonra bu sunucudan gerçek bir bildirim yollar. Kötüye kullanıma karşı aynı bağlantıdan günde en çok 60 yeni kayıt (bildirim, widget, yedek) açılır, dakikada en çok 30 eşleştirme kodu konur; var olan kayıtların güncellenmesi sınırlanmaz. Bildirim servisi yanıt vermezse gönderim on dört dakika içinde beş kez daha denenir, olmazsa o hatırlatma atlanır ve sıradaki kurulur. Bildirimin sesini telefon belirler; uygulama açıkken vakit girince `ses.js` içindeki taş, ney ya da kudüm sesi çalar.

## Widget

`widget/widget.js` Claude'da “Külliye” adlı widget artifact'ında yayımlanır; buradaki kopya değişince orası da yenilenir.

`widget/widget.js`, Claude uygulamasının ana ekran ve kilit ekranı widget'ıdır. Uygulamaya altı haneli kodla bir kez bağlanır (Ayarlar, Widget); `bag.js` özeti sunucuya koyar, widget'taki işaretleri geri alır. Sunucuda bağlı widget için seri, toplam vakit, tema, son iki günün işaretleri ve bir aylık vakitler durur; doksan gün kullanılmazsa silinir.

`kareler/` widget'ın yapı resimleridir. Yapılar ya da temalar değişince yeniden üretilir: `node widget/kareler.cjs <boş klasör>`, sonra `python3 widget/kareler.py <aynı klasör>`.

## Sınama

`node test/sinama.mjs` uygulamayı gerçek tarayıcıda uydurma kayıtlarla açar: sekme çakışması, yedekten dönüş, bozuk kayıt, karşılama, çift dokunuş, arka plana geçişte yedek, geçici şehir ve takvimsiz saat uyarısı denetlenir. Adından bir parça verilirse yalnız o sınama çalışır: `node test/sinama.mjs çift`. Kayıt biçimine ya da hesaba dokunan her değişiklikten sonra çalıştır.

Sunucuya dokunan değişiklikten sonra `node test/hatirlatma.mjs` çalıştır: bildirim servisi arızası, vazgeçme ve gönderirken gelen kayıt uydurma saatle denetlenir, tarayıcı gerekmez.
