# python3 widget/kareler.py <ham klasör>: resimleri 256 renge indirip kareler/ altına yazar
import sys, pathlib
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ham, cik = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'kareler'
def yap(f):
    h = cik / f.relative_to(ham); h.parent.mkdir(parents=True, exist_ok=True)
    Image.open(f).convert('RGBA').quantize(128, method=Image.Quantize.FASTOCTREE).save(h, optimize=True)
if __name__ == '__main__':
    with ProcessPoolExecutor() as h: list(h.map(yap, ham.glob('*/*.png'), chunksize=20))
