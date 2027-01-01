# Külliye

Kıldığın her vaktin üç boyutlu bir yapıya taş eklediği namaz takibi: bir haftada çeşme, bir yılda külliye yükselir. Ücretsiz, reklamsız, hesapsız.

**[Uygulamayı aç](https://tahasenol.github.io/kulliye/)**

<p align="center">
  <img src="tanitim/ekran-1.jpg" width="24%" alt="Bugün ekranı: seri, yükselen cami ve vakitler">
  <img src="tanitim/ekran-3.jpg" width="24%" alt="Ortaköy teması: Boğaz kıyısında cami">
  <img src="tanitim/ekran-2.jpg" width="24%" alt="Seri ekranı: çini desenli takvim">
  <img src="tanitim/ekran-4.jpg" width="24%" alt="Tesbihat ekranı: üç boyutlu tespih">
</p>

## Neler yapar

- **Yükselen yapı:** çeşme, mescit, cami, selatin camii ve külliye taş taş kurulur; sekiz tema vardır.
- **Vakitler:** Diyanet takviminden gelir, bağlantı yoksa cihazda hesaplanır. Amerika başta, Diyanet’in takvim verdiği bütün ülkelerden şehir seçilebilir. Kıble, hicri takvim ve dinî günler de içindedir.
- **Seri ve hedefler:** takvim, haftalık hedefler, kaza borcu, mühürler ve yıl panosu.
- **Yıllardır kılana:** yapı ve seri yine ilk taştan başlar, kaç yıldır kıldığı ilk tepenin kitabesinde yazar. İsteyen başladığı günü seçip takvimi, seriyi ve yapıyı oradan sürdürür.
- **Tesbihat:** parmakla çekilen üç boyutlu tespihler ve basılan zikirmatikler.
- **Hatırlatma:** isteğe bağlı bildirimler ve Claude uygulaması için ana ekran widget'ı.

## Gizlilik

Kayıtlar telefonda durur; hesap ve izleme yoktur. Vakit takvimi, seçtiğin ilçeye göre ezanvakti.emushaf.net adresinden indirilir. Sunucuya yalnız açtığın özelliğin verisi gider:

- **Bildirim:** bildirim adresi, gelecek hatırlatma saatleri ve son günlerin işaretleri.
- **Çevrimiçi yedek:** telefonda şifrelenmiş kopya. Kurtarma kodu sunucuya gitmediği için yedeği sunucunun sahibi de açamaz.
- **Widget:** seri, toplam vakit, tema, son iki günün işaretleri ve bir aylık vakitler. Doksan gün kullanılmazsa silinir.

## Telefona kurma

- **iPhone:** siteyi Safari'de aç, Paylaş → Ana Ekrana Ekle.
- **Android:** siteyi Chrome'da aç, menü → Ana ekrana ekle.

## Geliştirme

Dosyaların görevleri, hatırlatma sunucusu, çevrimiçi yedek ve widget kurulumu [geliştirme notlarında](belgeler/gelistirme.md) anlatılır.

## Lisans

Kullanılan kitaplıklar: three.js (MIT), adhan (MIT), Inter Tight ve IBM Plex Mono (OFL). Tespih sesleri Freesound'daki kamu malı (CC0) 347928, 614852 ve 807390 numaralı kayıtlardan ayıklandı (`ses/tane.py`). Lisans metinleri `three/` ve `yazi/` klasörlerindedir. Külliye'nin kendisi açık kaynak değildir, tüm hakları saklıdır (`LICENSE`).

---

**In English:** Külliye is a free, installable prayer tracker in Turkish. Every prayer you log adds a stone to a 3D building that grows from a fountain to a full mosque complex. Works offline; records stay on the device. Built with three.js and plain JavaScript.
