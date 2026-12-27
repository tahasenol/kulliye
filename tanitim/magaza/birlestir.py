# python3 birlestir.py <çekilen png klasörü> <teslim klasörü>: tek tek dosyalar, hepsi bir arada görsel, PDF ve ZIP
import sys, os, zipfile
from PIL import Image, ImageDraw, ImageFont
G, C = sys.argv[1:3]; os.makedirs(C, exist_ok=True); Y = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
AD = ['1-her-vakit-bir-tas', '2-cesmeden-kulliyeye', '3-vakitler', '4-gokyuzu', '5-yedi-tema', '6-seri', '7-tesbihat', '8-yedi-tepe', '9-kible-kaza-muhurler', '10-reklam-yok']
EK = [('afis', 'afis-1024x500'), ('paylas', 'paylasim-1200x630'), ('kare', 'kare-1080x1080'), ('hikaye', 'hikaye-1080x1920')]
im = {}
for n, a in [(a.split('-')[0], a) for a in AD] + EK: im[n] = Image.open(f'{G}/{n}.png').convert('RGB'); im[n].save(f'{C}/{a}.png', optimize=True)
B, A, R = 760, 60, 58; H = B * 2868 // 1320; W = 5 * B + 6 * A; EY = 1010
def koy(o, i, x, y, w, h):
    i = i.resize((w, h), Image.LANCZOS); m = Image.new('L', (w * 2, h * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), R * 2, fill=255); o.paste(i, (x, y), m.resize((w, h), Image.LANCZOS))
o = Image.new('RGB', (W, A * 4 + H * 2 + EY), '#0b0d16')
for j in range(10): koy(o, im[str(j + 1)], A + j % 5 * (B + A), A + j // 5 * (H + A), B, H)
x, y = A, A * 3 + H * 2; bos = W - A * 5; or_ = [im[n].width / im[n].height for n, _ in EK]; h = min(EY, int(bos / sum(or_)))
o = o.crop((0, 0, W, y + h + A))
for (n, _), q in zip(EK, or_): w = round(h * q); w = W - A - x if n == 'hikaye' else w; koy(o, im[n], x, y, w, h); x += w + A
o.save(f'{C}/hepsi-bir-arada.png', optimize=True); print(o.size, h)
im['1'].save(f'{C}/kulliye-tanitim.pdf', save_all=True, append_images=[im[str(j)] for j in range(2, 11)], resolution=300, quality=93)
with zipfile.ZipFile(f'{C}/kulliye-tanitim-gorselleri.zip', 'w', zipfile.ZIP_STORED) as z:
    for f in sorted(os.listdir(C)):
        if not f.endswith('.zip'): z.write(f'{C}/{f}', f)
