# Külliye

Namaz takibi. Kılınan her vakit üç boyutlu bir yapıya taş ekler: çeşme, mescit, cami, selatin camii, külliye.

- Mağazasız kurulur: siteyi telefonda aç, paylaş ya da menü tuşundan "Ana Ekrana Ekle".
- Kayıtlar yalnızca kullanan kişinin telefonunda durur. Ayarlar'dan yedek alınır.
- Vakitler Diyanet takviminden (ezanvakti.emushaf.net) gelir; bağlantı yoksa cihazda hesaplanır.
- `main` dalına gönderilen her değişiklik kendiliğinden yayımlanır.

Dosyalar: `app.js` ekranlar ve kayıt, `cek.js` aşağı çekme hareketi, `vakit.js` vakitler, `yapi.js` yapıların taşları, `sahne.js` çizim, `veri.js` şehirler, altı tema ve arayüz renkleri, `ses.js` dokunma ve taş sesleri (dosya kullanmaz, hesaplanır).

Kullanılan kitaplıklar: three.js (MIT), adhan (MIT), Inter Tight ve IBM Plex Mono (OFL).

## Hatırlatma sunucusu

`sunucu/` klasörü ücretsiz bir Cloudflare Worker'dır. Bir kişinin kurması yeterlidir, uygulamayı kullanan herkese o sunucu hizmet eder. Cloudflare panelinde Workers bölümünden bu depo bağlanır, kök klasör `sunucu` seçilir. Çıkan adres `hatir.js` içindeki `SUNUCU` değerine yazılır. Bildirim anahtarını sunucu kendisi üretir ve saklar.

## Widget

`widget/widget.js`, Claude uygulamasının ana ekran ve kilit ekranı widget'ıdır. Uygulamaya altı haneli kodla bir kez bağlanır (Ayarlar, Widget); `bag.js` özeti sunucuya koyar, widget'taki işaretleri geri alır. Sunucuda bağlı widget için seri, toplam vakit, tema, son iki günün işaretleri ve bir aylık vakitler durur; doksan gün kullanılmazsa silinir.

`kareler/` widget'ın yapı resimleridir. Yapılar ya da temalar değişince yeniden üretilir: `node widget/kareler.cjs <boş klasör>`, sonra `python3 widget/kareler.py <aynı klasör>`.
