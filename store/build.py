#!/usr/bin/env python3
"""Builds the store.

  python3 store/build.py            -> store/index.html, one self-contained file
  python3 store/build.py --files D  -> D/index.html plus D/img, D/vid (same page, images beside it)
"""
import base64, json, pathlib, re, shutil, sys
here = pathlib.Path(__file__).parent; src = here / 'src'
read = lambda n: (src / n).read_text(encoding='utf-8')
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
out = pathlib.Path(sys.argv[2]) if '--files' in sys.argv else None

data = json.loads(read('products.json'))
used = {g[0] for p in data['products'] for v in p['variants'] for g in v['img']}
used |= set(re.findall(r"'((?:look|path|room)-[a-z]+)'", read('config.js') + read('pages.js'))) | {'hero', 'herom', 'showroom'}
imgs = {p.stem: p for p in sorted((src / 'img').glob('*.webp')) if p.stem in used}
assert not used - set(imgs), f'missing images: {used - set(imgs)}'
vids = {p.stem: p for p in sorted((src / 'vid').glob('*.mp4'))}

faces = [('Plex Arabic', 400, 'ar400', 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'), ('Plex Arabic', 600, 'ar600', 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'),
         ('Plex Arabic', 400, 'la400', 'U+0000-05FF,U+2000-22FF'), ('Plex Arabic', 600, 'la600', 'U+0000-05FF,U+2000-22FF'), ('Gilda Display', 400, 'gilda', 'U+0000-05FF,U+2000-22FF')]
css = ''.join(f'@font-face{{font-family:"{f}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(src / "fonts" / (n + ".woff2"))}) format("woff2");unicode-range:{r}}}' for f, w, n, r in faces) + '\n' + read('style.css')
js = '\n'.join(read(n) for n in ['config.js', 'demo.js', 'core.js', 'components.js', 'pages.js', 'app.js'])
logo = re.sub(r'\s+', ' ', read('logo.svg')).replace('<svg ', '<svg aria-hidden="true" ', 1)
js_safe = lambda s: s.replace('</script', '<\\/script')
if out:
    (out / 'img').mkdir(parents=True, exist_ok=True); (out / 'vid').mkdir(exist_ok=True)
    for p in imgs.values(): shutil.copy(p, out / 'img')
    for p in vids.values(): shutil.copy(p, out / 'vid')
    boot = 'window.IMG=' + json.dumps({k: f'img/{k}.webp' for k in imgs}) + ';window.IMAGES_READY=true;window.VIDEOS=' + json.dumps({k: f'vid/{k}.mp4' for k in vids}) + ';'
    tail = ''
else:
    boot = 'window.IMG={};window.VIDEOS={};window.I=(k,d)=>{IMG[k]="data:image/webp;base64,"+d;window.onImage&&onImage(k)};'
    first = ['herom', 'hero']  # the main picture arrives before everything else
    order = first + [k for k in ('path-home', 'path-gift') ] + sorted(k for k in imgs if k.startswith('room-')) + [k for k in imgs if k.endswith('-m')]
    order += [k for k in imgs if k not in order]
    tail = ''.join(f'<script>I("{k}","{b64(imgs[k])}")</script>\n' for k in order)
    tail += ''.join(f'<script>VIDEOS["{k}"]="data:video/mp4;base64,{b64(p)}"</script>\n' for k, p in vids.items())
    tail += '<script>window.IMAGES_READY=true;hydrate()</script>\n'
html = f'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>La Maison Dorée</title>
<meta name="claude:search" content="Arabic-first online store for luxury furniture, decor, home fragrance and gifts in Riyadh, with a full English version. Shoppers click pieces inside a navy room, filter by size and colour, read reviews, compare, and complete a demo checkout. Navy and gold on warm beige.">
<meta name="description" content="أثاث وديكور وعطور منزلية وهدايا مختارة من La Maison Dorée في الرياض.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#14213d">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%2314213d'/%3E%3Ctext x='16' y='22' font-family='Georgia' font-size='17' fill='%23d5b77f' text-anchor='middle'%3EM%3C/text%3E%3C/svg%3E">
<style>{css}</style>
<script type="application/ld+json" id="ld"></script>
</head>
<body>
<a id="skip" href="#main" onclick="document.getElementById('main').focus();return false"></a>
<div id="demo" role="region"></div>
<header id="top"></header>
<main id="main" tabindex="-1"></main>
<footer id="foot"></footer>
<div id="cmpbar" role="region" hidden></div>
<div id="toast" role="status" aria-live="polite"></div>
<dialog id="sheet" class="sheet"></dialog>
<noscript><p style="padding:24px">يحتاج المتجر إلى تفعيل JavaScript. واتساب: +966 53 330 1664</p></noscript>
<script>{boot}
window.LOGO={js_safe(json.dumps(logo))};
const DATA={js_safe(json.dumps(data, ensure_ascii=False, separators=(',', ':')))};
</script>
<script>
{js_safe(js)}
</script>
{tail}</body>
</html>
'''
dest = (out or here) / 'index.html'; dest.write_text(html, encoding='utf-8')
print(dest, round(dest.stat().st_size / 1e6, 2), 'MB,', len(imgs), 'images')
