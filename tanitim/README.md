# Tanıtım filmi

Gerçek uygulama, denetimli bir saatle telefon çerçevesinde çalıştırılır ve kare kare çekilir. Kayıtlar örnektir.

1. `node cek.mjs <klasör> <bas> <son>`: verilen saniye aralığını 1080×1920, 60 kare/sn çeker.
2. `python3 sesler.py ses.json <klasör>`: sesleri üretir. Müzik yoktur; dokunma sesleri uygulamanın `ses.js` dosyasından gelir.
3. `./birlestir.sh <bölümler> <sesler> <çıktı>`: bölümleri ve sesi birleştirir. `<çıktı>/goruntu.mp4` varsa yeniden kodlamaz; görüntü değiştiyse önce onu silin.
