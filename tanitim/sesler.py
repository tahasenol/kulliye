# Filmin sesleri: müzik ve çalgı yoktur. Dokunma sesleri uygulamanın kendi ses.js dosyasından gelir. Kullanım: python3 sesler.py ses.json cikti_klasoru
import sys, json, os, subprocess, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; SURE = 147.0; N = int(SR * SURE); rng = np.random.default_rng(7)
BURA = os.path.dirname(os.path.abspath(__file__))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, a, o=2): return sosfilt(butter(o, a, 'low', fs=SR, output='sos'), x)
def hp(x, a, o=2): return sosfilt(butter(o, a, 'high', fs=SR, output='sos'), x)
def T(s): return np.arange(int(SR * s)) / SR
kanal = {k: np.zeros((N + SR * 8, 2)) for k in ['fx', 'hava']}
def koy(k, t, x, g=1., pan=0.):
    i = int(t * SR); a = (pan + 1) * np.pi / 4; j = max(0, -i); i = max(i, 0); x = x[j:]
    if i >= N: return
    kanal[k][i:i + len(x), 0] += x * g * np.cos(a) * 1.414; kanal[k][i:i + len(x), 1] += x * g * np.sin(a) * 1.414

# --- görüntüye bağlı sesler
def tas(g, t):
    q = T(.5); y = 0
    for f0, d, a in [(rng.uniform(380, 620), 46, 1), (rng.uniform(900, 1500), 60, .6), (rng.uniform(2100, 3200), 85, .35), (rng.uniform(150, 210), 30, .7)]: y = y + a * np.sin(2 * np.pi * f0 * q + rng.uniform(0, 6)) * np.exp(-q * d)
    y = y + 1.1 * bp(rng.normal(0, 1, len(q)), 500, 5200, 1) * np.exp(-q * 70); koy('fx', t, y, .17 * g * rng.uniform(.8, 1.1), rng.uniform(-.55, .55))
def gum(g, t): q = T(2.2); y = np.sin(2 * np.pi * (38 * q + 5 * (1 - np.exp(-q * 18)))) * np.exp(-q * 2.8) + .6 * lp(rng.normal(0, 1, len(q)), 900) * np.exp(-q * 11) + .4 * bp(rng.normal(0, 1, len(q)), 1200, 5000) * np.exp(-q * 40); koy('fx', t, y, .75 * g); tas(2.2 * g, t)
def savrul(g, t): s = 1.1; q = T(s); n = rng.normal(0, 1, len(q)); w = np.exp(-((q - .45) / .22) ** 2); koy('fx', t - .1, (bp(n, 250, 900, 1) * w + .5 * bp(n, 900, 3200, 1) * np.exp(-((q - .5) / .14) ** 2)), .22 * g)
def islik(g, t): s = 1.; q = T(s); n = rng.normal(0, 1, len(q)); koy('fx', t, bp(n, 300, 1600, 1) * (q / s) ** 2.5 * np.clip((s - q) / .05, 0, 1), .30 * g)
def can(g, t): # yapı bitti: yerine oturan son taş
    uyg('gum')(.9 * g, t); uyg('tas')(.8 * g, t + .02)
_u = {}
def uyg(ad): # uygulamadaki sesin kendisi
    if ad not in _u: _u[ad] = np.frombuffer(subprocess.run(['node', '--input-type=module', '-e', f"import {{uret}} from '{BURA}/../ses.js';process.stdout.write(Buffer.from(uret('{ad}',{SR}).buffer))"], capture_output=True, check=True).stdout, np.float32).astype(float)
    return lambda g, t: koy('fx', t, _u[ad], .5 * g)
def sayac(g, t):
    for j in range(24): u = 1 - (1 - j / 24) ** (1 / 3.2); koy('fx', t + .12 + u * 1.35, _tik, .34 * g, .1)
uyg('tik'); _tik = _u['tik']
def bildirim(g, t):
    for d, m in [(0, 81), (.13, 86)]: q = T(1.1); koy('fx', t + d, (np.sin(2 * np.pi * hz(m) * q) + .25 * np.sin(4 * np.pi * hz(m) * q)) * np.exp(-q * 5.5) * np.clip(q / .004, 0, 1), .16 * g)
SESLER = dict(tas=tas, gum=gum, savrul=savrul, islik=islik, can=can, dokun=uyg('tok'), muhur=uyg('muhur'), acik=uyg('acik'), sekme=uyg('sekme'), sayac=sayac, bildirim=bildirim)
for e in sorted(json.load(open(sys.argv[1])), key=lambda e: e['t']): SESLER[e['ad']](e['g'], e['t'])

# --- oda yankısı ve birleştirme
def yanki(s, ton): q = T(s); r = np.stack([rng.normal(0, 1, len(q)) for _ in range(2)], 1) * np.exp(-q * 6.9 / s)[:, None]; r = np.stack([lp(r[:, c], ton, 1) for c in (0, 1)], 1); r[:int(.012 * SR)] *= .2; return r / np.sqrt((r ** 2).sum(0))
IR = yanki(3.4, 4200)
def isl(k, g, islak, alt=120):
    x = kanal[k] * g; w = np.stack([fftconvolve(hp(x[:, c], alt, 1), IR[:, c])[:len(x)] for c in (0, 1)], 1); return x + w * islak
# hafif rüzgâr: açık havadaki yapı sahnelerinde duyulur, telefon sahnelerinde çekilir
t = np.arange(N) / SR; duz = np.interp(t, [0, 1.5, 11, 13, 85.5, 88.5, 124, 127, 131.5, 133, 144, 147], [0, 1, 1, .28, .28, 1, 1, .3, .3, .8, .8, 0])
for c in (0, 1):
    n = rng.normal(0, 1, N); y = bp(n, 140, 520, 1) * (.62 + .38 * np.sin(2 * np.pi * .071 * t + c * .9)) + .45 * bp(n, 420, 1300, 1) * (.5 + .5 * np.sin(2 * np.pi * .113 * t + 2 + c * .7)) ** 2; kanal['hava'][:N, c] = y * duz
fx = isl('fx', 1., .16)[:N] + kanal['hava'][:N] * .055
q = np.arange(N) / SR; son = np.clip((SURE - q) / 1.6, 0, 1) ** 1.5; bas_ = np.clip(q / .05, 0, 1)
def yaz(ad, x):
    x = x - .30 * np.stack([lp(x[:, c], 110, 1) for c in (0, 1)], 1) + .45 * np.stack([hp(x[:, c], 1800, 1) for c in (0, 1)], 1)  # küçük hoparlörde de duyulsun
    x = x * (son * bas_)[:, None]; x = np.stack([hp(x[:, c], 28) for c in (0, 1)], 1)[:N]; e = np.sqrt(lfilter([1 - np.exp(-1 / (SR * .12))], [1, -np.exp(-1 / (SR * .12))], (x ** 2).mean(1))); h = .20; k = np.where(e > h, (h / np.maximum(e, 1e-9)) ** .45, 1); x = x * k[:, None]; x = np.tanh(x * 1.5) / 1.5; x = x / np.abs(x).max() * .89; wavfile.write(f'{sys.argv[2]}/{ad}.wav', SR, (x * 32767).astype(np.int16)); print(ad, 'rms', 20 * np.log10(np.sqrt((x ** 2).mean())))
    for i in range(0, 147, 12): s = x[i * SR:(i + 12) * SR]; print(i, round(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9), 1), end=' | ')
    print()
yaz('ses', fx)
