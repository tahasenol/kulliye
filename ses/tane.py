# Tespih tanelerinin sesleri: Freesound'daki kamu malı (CC0) kayıtlardan tek tek vuruşlar ayıklanır, tane.wav'da yan yana durur.
# Kullanım: python3 ses/tane.py <mp3 klasörü>; dosyalar f347928.mp3, f614852.mp3, f807390.mp3 (freesound.org/s/<numara>)
import subprocess, sys, wave, numpy as np
HZ, BOY = 48000, 5760  # bir vuruş 0,12 sn; ses.js ile aynı olmalı
KAYIT = [('347928', [3.297, 3.918, 4.404, 5.808]), ('614852', [4.622, 8.956, 17.586, 3.136]), ('807390', [7.495, 17.559, 21.788, 34.006])]
o = []
for ad, l in KAYIT:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{sys.argv[1]}/f{ad}.mp3', '-ac', '1', '-ar', str(HZ), '-af', 'highpass=f=180', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    for t in l:
        a = int(t * HZ) - 480; p = x[a:a + 1200]; b = a + int(np.argmax(abs(p) > .12 * abs(p).max())) - 48  # vuruştan 1 ms önce başlar
        s = x[b:b + BOY].copy(); s[:40] *= np.linspace(0, 1, 40); s[-1400:] *= np.linspace(1, 0, 1400) ** 2; e = np.sqrt((s[:960] ** 2).mean()); s *= .16 / e; m = abs(s).max(); s *= min(1, .97 / m); o.append(s); print(ad, t, 'tepe', round(float(abs(s).max()), 2), 'rms', round(float(np.sqrt((s[:960] ** 2).mean())), 3))
with wave.open(__file__.replace('tane.py', 'tane.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(HZ); w.writeframes((np.concatenate(o) * 32767).astype('<i2').tobytes())
