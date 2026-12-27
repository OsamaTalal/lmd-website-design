"""python export.py <rendered dir> <maison/img>: writes the sizes the pages use."""
import sys; from PIL import Image
I, O = sys.argv[1:3]
for n in 'living scents dining outdoor chairs hospitality lighting bedroom rugs'.split():
    a = Image.open(f'{I}/{n}-m.png').convert('RGB')
    a.resize((1000, 1127), Image.LANCZOS).save(f'{O}/sc-{n}.webp', quality=84, method=5)
    a.crop((0, 110, 1100, 1210)).resize((640, 640), Image.LANCZOS).save(f'{O}/sc-{n}-s.webp', quality=82, method=5)
    if n in ('living', 'chairs', 'scents', 'dining', 'outdoor'):
        a.save(f'{O}/w-{n}-m.webp', quality=84, method=5); Image.open(f'{I}/{n}-w.png').convert('RGB').save(f'{O}/w-{n}.webp', quality=86, method=5)
