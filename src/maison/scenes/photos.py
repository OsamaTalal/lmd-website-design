"""Cuts the store's own photographs into the banner, tile and page-header sizes.
python photos.py <folder of originals named product-picture.jpg> <maison/img>
Each line: output name, original, then the part to keep in the middle (0-1 across, 0-1 down), and a zoom if any."""
import sys
from PIL import Image, ImageChops
SRC, OUT = sys.argv[1:3]
WIDE, TALL, TILE, CARD = (2000, 900), (1080, 1400), (1000, 1127), (1000, 1250)
JOBS = [
    ('hw-living', '6694-2', WIDE, .5, .52), ('ht-living', '6694-2', TALL, .5, .5), ('hw-chairs', '6671-2', WIDE, 1, .8, 1.09), ('ht-chairs', '6671-2', TALL, 1, .95, 1.3),
    ('hw-scents', '4458-1', WIDE, .5, .78), ('ht-scents', '4458-1', TALL, .45, .5), ('hw-dining', '6683-1', WIDE, .5, .5), ('ht-dining', '6683-1', TALL, .5, .5),
    ('hw-outdoor', '4920-1', WIDE, .5, .8), ('ht-outdoor', '4920-1', TALL, .1, .5), ('hw-yard', '4919-1', WIDE, .5, .6), ('ht-yard', '4919-1', TALL, .5, .5),
    ('hw-lighting', '1742-2', WIDE, .5, .4), ('hw-rugs', '4381-1', WIDE, .5, .5), ('hw-hospitality', '3451-1', WIDE, .5, .8), ('hw-best', '4443-1', WIDE, .5, .62),
    ('t-living', '6707-2', TILE, .5, .6), ('t-dining', '6706-1', TILE, .5, .75), ('t-outdoor', '4922-1', TILE, .72, .5), ('t-lighting', '6277-1', TILE, .5, .5),
    ('t-rugs', '6700-1', TILE, .5, .85), ('t-hospitality', '4207-1', TILE, .6, .9), ('t-scents', '4443-1', TILE, .55, .5),
    ('bc-chairs', '6722-1', (1400, 1000), .5, .8), ('bc-lighting', '1742-2', CARD, .62, .5), ('bc-rugs', '6698-1', CARD, .5, .8), ('bc-hospitality', '3451-1', CARD, .1, .5)]

def load(n):
    i = Image.open(f'{SRC}/{n}.jpg').convert('RGB')
    box = ImageChops.difference(i, Image.new('RGB', i.size, 'white')).convert('L').point(lambda v: 255 * (v > 12)).getbbox()
    return i.crop(box)

def fit(i, size, x, y, zoom=1):
    k = zoom * max(size[0] / i.width, size[1] / i.height); w, h = size[0] / k, size[1] / k; a, b = max(0, i.width - w) * x, max(0, i.height - h) * y
    return i.resize(size, Image.LANCZOS, box=(a, b, min(i.width, a + w), min(i.height, b + h)))

def save(i, n): i.save(f'{OUT}/{n}.webp', quality=80, method=6)

ONLY = sys.argv[3:]
for n, src, size, *at in JOBS:
    if ONLY and n not in ONLY: continue
    i = fit(load(src), size, *at); save(i, n)
    if n[:2] == 't-': save(fit(i, (640, 640), .5, .8), n + '-s')
# the bedroom has no photograph in the store yet: its set picture stands in
i = Image.open(f'{OUT}/sc-bedroom.webp').convert('RGB')
save(i, 't-bedroom'); save(fit(i, WIDE, .5, .62), 'hw-bedroom'); save(fit(i, (1400, 1000), .5, .85), 'bc-bedroom'); save(fit(i, (640, 640), .5, .9), 't-bedroom-s')
