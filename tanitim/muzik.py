# Filmin müziği ve sesleri. Kullanım: python3 muzik.py ses.json cikti_klasoru
import sys, json, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; SURE = 141.0; N = int(SR * SURE); rng = np.random.default_rng(7); OLC = 3.0; V = OLC / 4
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, a, o=2): return sosfilt(butter(o, a, 'low', fs=SR, output='sos'), x)
def hp(x, a, o=2): return sosfilt(butter(o, a, 'high', fs=SR, output='sos'), x)
def T(s): return np.arange(int(SR * s)) / SR
kanal = {k: np.zeros((N + SR * 8, 2)) for k in ['tel', 'ney', 'yay', 'bas', 'vur', 'fx']}
def koy(k, t, x, g=1., pan=0.):
    i = int(t * SR); a = (pan + 1) * np.pi / 4; j = max(0, -i); i = max(i, 0); x = x[j:]
    if i >= N: return
    kanal[k][i:i + len(x), 0] += x * g * np.cos(a) * 1.414; kanal[k][i:i + len(x), 1] += x * g * np.sin(a) * 1.414

# --- telli çalgı: gergin tel modeli
onb = {}
def tel(m, s=3.2, par=.55):
    k = (round(m, 2), s, par)
    if k in onb: return onb[k]
    y = 0
    for dt in (-.022, .022):
        f = hz(m + dt); al = .25; P = SR / f - al; n = int(P); fr = P - n; L = int(SR * s); x = np.zeros(L); e = rng.uniform(-1, 1, n); e = lp(np.concatenate([e, e]), 1200 + 7000 * par, 1)[n:]; q = int(n * .17); e = e - np.roll(e, q) * .8; x[:n] = e
        g = 10 ** (-3 / (f * (2.4 + 260 / f))); a = np.zeros(n + 3); a[0] = 1; a[n] = -g * (1 - al) * (1 - fr); a[n + 1] = -g * ((1 - al) * fr + al * (1 - fr)); a[n + 2] = -g * al * fr; y = y + lfilter([1], a, x)
    y = y + .35 * bp(y, 180, 420, 1); y *= np.minimum(1, (len(y) - np.arange(len(y))) / (SR * .2)); y = y / np.max(np.abs(y)); onb[k] = y; return y

# --- ney: nefes ve titreşim
def ney(notalar, g=.3):  # [(başlangıç, süre, nota)]
    t0 = notalar[0][0]; son = max(a + b for a, b, _ in notalar) + .5; L = int((son - t0) * SR); f = np.zeros(L); en = np.zeros(L); t = np.arange(L) / SR
    for a, s, m in notalar:
        i, j = int((a - t0) * SR), min(L, int((a + s - t0) * SR)); f[i:] = m; q = np.arange(j - i) / SR; en[i:j] = np.minimum(1, q / .16) * np.minimum(1, (s - q) / .22) * (.82 + .18 * np.sin(np.pi * q / s))
    k = int(SR * .055); w = np.hanning(k); w /= w.sum(); f = np.convolve(np.pad(f, k, 'edge'), w, 'same')[k:-k]; en = np.convolve(en, w, 'same'); vib = .16 * np.sin(2 * np.pi * (4.6 * t + .25 * np.sin(t * 1.3))) * np.clip(t % 3 - .3, 0, 1); F = hz(f + vib); ph = 2 * np.pi * np.cumsum(F) / SR
    y = np.sin(ph) + .42 * np.sin(2 * ph + .4) + .20 * np.sin(3 * ph + 1) + .07 * np.sin(4 * ph) + .04 * np.sin(5 * ph); n = rng.normal(0, 1, L); nef = bp(n, 600, 3800, 1) * .20 + bp(n, 2500, 7000, 1) * .05
    y = (y * .5 + nef * (.55 + .45 * np.sin(ph))) * en; koy('ney', t0, lp(y, 5200, 1), g, .12)

# --- yaylılar: çok sesli, hafif akortsuz testere dişi
def yay(t, s, akor, g, par=1800, sal=.9):
    L = int(SR * (s + sal)); q = np.arange(L) / SR; en = np.clip(q / .7, 0, 1) ** 1.3 * np.clip((s + sal - q) / sal, 0, 1) ** 1.2
    for yan in (0, 1):
        y = np.zeros(L)
        for m in akor:
            for d in rng.uniform(-.09, .09, 4):
                f = hz(m + d + .03 * np.sin(2 * np.pi * rng.uniform(4, 5.6) * q + rng.uniform(0, 6))); ph = np.cumsum(f) / SR + rng.uniform(); y += 2 * (ph % 1) - 1
        y = lp(lp(y, par, 2), par * 1.6, 1); y = hp(y, 90, 1) * en / len(akor) / 4; i = int(t * SR); m = min(L, len(kanal['yay']) - i); kanal['yay'][i:i + m, yan] += y[:m] * g

def bas(t, m, s, g): q = T(s); f = hz(m); y = np.sin(2 * np.pi * f * q) + .28 * np.sin(4 * np.pi * f * q) + .10 * np.sin(6 * np.pi * f * q); koy('bas', t, np.tanh(y * 1.2) * np.clip(q / .02, 0, 1) * np.clip((s - q) / .25, 0, 1) * (.55 + .45 * np.exp(-q * 2.2)), g)
def dum(t, g=1, f=66): q = T(.9); y = np.sin(2 * np.pi * (f * q + 5.5 * (1 - np.exp(-q * 26)))) * np.exp(-q * 6.5); y += .25 * bp(rng.normal(0, 1, len(q)), 150, 900, 1) * np.exp(-q * 34); koy('vur', t, y, g, -.05)
def tek(t, g=1, p=.25): q = T(.22); n = rng.normal(0, 1, len(q)); koy('vur', t, (bp(n, 900, 3800, 1) * np.exp(-q * 38) + .5 * np.sin(2 * np.pi * 330 * q) * np.exp(-q * 45)) * .8, g, p)
def buyuk(t, g=1): q = T(2.4); y = np.sin(2 * np.pi * (43 * q + 6 * (1 - np.exp(-q * 14)))) * np.exp(-q * 2.4) + .35 * lp(rng.normal(0, 1, len(q)), 420) * np.exp(-q * 7); koy('vur', t, y, g)

# --- kurgu: her ölçü 3 sn
Dm, Bb, Fa, C, Gm, A, D = [50, 57, 62, 65], [46, 53, 62, 65], [41, 53, 60, 65], [48, 55, 60, 64], [43, 55, 58, 62], [45, 52, 61, 64], [50, 57, 62, 66]
AK = [Dm, Dm, Bb, Dm,  Dm, Bb, Gm, A,  Dm, Bb, Fa, C,  Gm, A,  Dm, Bb, Gm, A, Dm,  Bb, Fa, C,  Gm, Dm, A,  Bb, C,  Dm, Bb,  Fa, C, Gm,  Bb, Fa, C,  Dm, Bb, Fa, C, D,  Gm, Bb,  Dm, Bb,  Gm, C, D]
assert len(AK) == 47
#      0           4            8            12     14               19         22          25     27      29          32          35                    40      42      44
GUC = [.12,.16,.22,.30, .46,.47,.48,.50, .56,.54,.56,.58, .46,.48, .52,.60,.62,.50,.52, .52,.54,.56, .44,.46,.50, .58,.70, .66,.72, .76,.80,.84, .86,.92,.96, .74,.86,.95,1.,1., .46,.46, .50,.52, .60,.58,.62]
DZ = {0: [0, 2, 3, 2, 1, 2, 3, 2], 1: [0, 3, 2, 3, 1, 3, 2, 3]}
for i, (a, g) in enumerate(zip(AK, GUC)):
    t = i * OLC; yay(t, OLC, a, .55 * g ** 1.25, 700 + 2400 * g ** 2)
    if g > .72: yay(t, OLC, [m + 12 for m in a[1:]], .42 * (g - .5), 1500 + 3000 * (g - .5))
    if i >= 4 and not 45 < i: # arpej
        d = DZ[i % 2]; ince = g > .7
        for j in range(16 if ince else 8):
            tt = t + j * (V / 4 if ince else V / 2); m = a[d[j % 8]] + 12 + (12 if (ince and j % 4 == 2) else 0); koy('tel', tt + rng.normal(0, .004), tel(m, 2.6, .35 + .4 * g), (.30 + .14 * (j % 4 == 0)) * (.55 + .5 * g) * rng.uniform(.88, 1.05), (.45 if j % 2 else -.45) * .8)
    if i >= 4: koy('tel', t, tel(a[0], 3.6, .4), .42 * (.6 + .4 * g), 0)
    if i >= 8 and g > .43 and i < 44:
        kok = a[0] if a[0] < 47 else a[0] - 12; bas(t, kok, 1.7, .34 * (.5 + g * .6)); bas(t + V * 2.5, kok, 1.0, .26 * (.5 + g * .6))
    if (8 <= i < 12) or (14 <= i < 25 and i not in (15, 16)) or i in (25, 26): # bendir
        for b, h, k in [(0, 'd', 1), (1, 't', .5), (1.5, 't', .35), (2, 'd', .6), (2.5, 'd', .7), (3, 't', .6), (3.75, 't', .28)]: (dum if h == 'd' else tek)(t + b * V, .42 * k * (.6 + g * .5))
    if 27 <= i < 40: # inşaat: vuruşlar katlanır
        for b in np.arange(0, 4, .5 if g < .85 else .25):
            v = 1 if b % 2 == 0 else .5 if b % 1 == 0 else .28; (dum if b in (0, 1.5, 2, 2.5) else tek)(t + b * V, .5 * v * (.5 + g * .6), .3 if int(b * 4) % 2 else -.3)
        buyuk(t, .30 + .34 * g)
        if g > .9: buyuk(t + 2 * V, .34)
for t, g in [(1.875, .9), (81.1, .85), (117, 1.0), (132, .5)]: buyuk(t, g)
# giriş telleri
for t, m in [(3.0, 50), (3.75, 57), (4.5, 62), (5.25, 65), (6, 58), (6.75, 62), (7.5, 65), (8.25, 69), (9, 62), (9.75, 69), (10.5, 74), (11.25, 69)]: koy('tel', t, tel(m, 4, .5), .5, rng.uniform(-.3, .3))
for j, m in enumerate([50, 57, 62, 66, 69, 74, 78, 81, 86]): koy('tel', 138 + j * .075, tel(m, 5, .55), .42, -.5 + j * .12)
yay(138, 2.2, D, .30, 1500, 1.6)
# ney ezgileri
ney([(5.25, 1.4, 69), (6.75, .7, 70), (7.5, 1.4, 69), (9, .7, 67), (9.75, .7, 65), (10.5, 1.4, 62)], .20)
ney([(42, 1.5, 70), (43.5, .75, 69), (44.25, .75, 67), (45, 1.4, 65), (46.5, .7, 67), (47.25, .7, 69), (48, 2.2, 67), (51, 1.4, 69), (52.5, .7, 70), (53.25, .7, 73), (54, 2.5, 74)], .17)
ney([(105, 1.5, 74), (106.5, .75, 72), (107.25, .75, 69), (108, 1.5, 70), (109.5, .75, 72), (110.25, .75, 74), (111, 1.5, 77), (112.5, .75, 76), (113.25, .75, 74), (114, 1.5, 76), (115.5, .75, 79), (116.25, .75, 76), (117, 2.8, 78)], .24)
ney([(120, 1.5, 70), (121.5, .75, 69), (122.25, .75, 67), (123, 2.6, 65)], .15); ney([(132, 1.5, 70), (133.5, 1.4, 74), (135, .75, 76), (135.75, .75, 72), (136.5, 1.4, 74), (138, 2.4, 78)], .17)

# --- görüntüye bağlı sesler
def tas(g, t):
    q = T(.5); y = 0
    for f0, d, a in [(rng.uniform(380, 620), 46, 1), (rng.uniform(900, 1500), 60, .6), (rng.uniform(2100, 3200), 85, .35), (rng.uniform(150, 210), 30, .7)]: y = y + a * np.sin(2 * np.pi * f0 * q + rng.uniform(0, 6)) * np.exp(-q * d)
    y = y + 1.1 * bp(rng.normal(0, 1, len(q)), 500, 5200, 1) * np.exp(-q * 70); koy('fx', t, y, .17 * g * rng.uniform(.8, 1.1), rng.uniform(-.55, .55))
def gum(g, t): q = T(2.2); y = np.sin(2 * np.pi * (38 * q + 5 * (1 - np.exp(-q * 18)))) * np.exp(-q * 2.8) + .6 * lp(rng.normal(0, 1, len(q)), 900) * np.exp(-q * 11) + .4 * bp(rng.normal(0, 1, len(q)), 1200, 5000) * np.exp(-q * 40); koy('fx', t, y, .75 * g); tas(2.2 * g, t)
def savrul(g, t): s = 1.1; q = T(s); n = rng.normal(0, 1, len(q)); w = np.exp(-((q - .45) / .22) ** 2); koy('fx', t - .1, (bp(n, 250, 900, 1) * w + .5 * bp(n, 900, 3200, 1) * np.exp(-((q - .5) / .14) ** 2)), .22 * g)
def islik(g, t): s = 1.; q = T(s); n = rng.normal(0, 1, len(q)); koy('fx', t, bp(n, 300, 1600, 1) * (q / s) ** 2.5 * np.clip((s - q) / .05, 0, 1), .30 * g)
def can(g, t):
    q = T(5.); y = sum(a * np.sin(2 * np.pi * hz(74) * r * q + i) * np.exp(-q * d) for i, (r, a, d) in enumerate([(.5, .6, .9), (1, 1, 1.1), (1.5, .35, 1.5), (2.003, .5, 1.8), (3.01, .25, 2.6), (4.02, .14, 3.6), (5.4, .08, 5)])); koy('fx', t, y * np.clip(q / .006, 0, 1), .13 * g)
def dokun(g, t): q = T(.12); koy('fx', t, np.sin(2 * np.pi * (520 * q + 3 * (1 - np.exp(-q * 90)))) * np.exp(-q * 60) + .3 * bp(rng.normal(0, 1, len(q)), 2000, 7000, 1) * np.exp(-q * 160), .24 * g)
def muh(g, t): tas(2.0 * g, t); q = T(1.2); koy('fx', t, np.sin(2 * np.pi * (70 * q + 3 * (1 - np.exp(-q * 20)))) * np.exp(-q * 6), .4 * g); can(.6 * g, t + .03)
def sayac(g, t):
    for j in range(24): u = 1 - (1 - j / 24) ** (1 / 3.2); q = T(.05); koy('fx', t + .12 + u * 1.35, np.sin(2 * np.pi * 1500 * q) * np.exp(-q * 150), .07 * g, .1)
def bildirim(g, t):
    for d, m in [(0, 81), (.13, 86)]: q = T(1.1); koy('fx', t + d, (np.sin(2 * np.pi * hz(m) * q) + .25 * np.sin(4 * np.pi * hz(m) * q)) * np.exp(-q * 5.5) * np.clip(q / .004, 0, 1), .16 * g)
SESLER = dict(tas=tas, gum=gum, savrul=savrul, islik=islik, can=can, dokun=dokun, muhur=muh, sayac=sayac, bildirim=bildirim)
for e in sorted(json.load(open(sys.argv[1])), key=lambda e: e['t']): SESLER[e['ad']](e['g'], e['t'])

# --- oda yankısı ve birleştirme
def yanki(s, ton): q = T(s); r = np.stack([rng.normal(0, 1, len(q)) for _ in range(2)], 1) * np.exp(-q * 6.9 / s)[:, None]; r = np.stack([lp(r[:, c], ton, 1) for c in (0, 1)], 1); r[:int(.012 * SR)] *= .2; return r / np.sqrt((r ** 2).sum(0))
IR = yanki(3.4, 4200)
def isl(k, g, islak, alt=120):
    x = kanal[k] * g; w = np.stack([fftconvolve(hp(x[:, c], alt, 1), IR[:, c])[:len(x)] for c in (0, 1)], 1); return x + w * islak
muz = isl('tel', .62, .30) + isl('ney', .85, .50) + isl('yay', 1.25, .35) + isl('bas', .62, .02) + isl('vur', .62, .10)
fx = isl('fx', 1., .22)
q = np.arange(len(muz)) / SR; son = np.clip((141 - q) / 1.6, 0, 1) ** 1.5; bas_ = np.clip(q / .05, 0, 1)
def yaz(ad, x):
    x = x - .30 * np.stack([lp(x[:, c], 110, 1) for c in (0, 1)], 1) + .45 * np.stack([hp(x[:, c], 1800, 1) for c in (0, 1)], 1)  # küçük hoparlörde de duyulsun
    x = x * (son * bas_)[:, None]; x = np.stack([hp(x[:, c], 28) for c in (0, 1)], 1)[:N]; e = np.sqrt(lfilter([1 - np.exp(-1 / (SR * .12))], [1, -np.exp(-1 / (SR * .12))], (x ** 2).mean(1))); h = .20; k = np.where(e > h, (h / np.maximum(e, 1e-9)) ** .45, 1); x = x * k[:, None]; x = np.tanh(x * 1.5) / 1.5; x = x / np.abs(x).max() * .89; wavfile.write(f'{sys.argv[2]}/{ad}.wav', SR, (x * 32767).astype(np.int16)); print(ad, 'rms', 20 * np.log10(np.sqrt((x ** 2).mean())))
    for i in range(0, 141, 12): s = x[i * SR:(i + 12) * SR]; print(i, round(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9), 1), end=' | ')
    print()
yaz('ses_muzikli', muz * .9 + fx * .8); yaz('ses_muziksiz', fx)
