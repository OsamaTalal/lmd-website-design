# The catalogue of the small store, in four steps, run from the repository's root:
#   python3 src/lp/catalog/1-pages.py      every product page in the store's sitemap -> work/pg
#   python3 src/lp/catalog/2-read.py       name, price, stock, details and pictures -> work/P.json
#   python3 src/lp/catalog/3-pictures.py   the pictures, as webp -> work/cat (needs Pillow and numpy)
#   python3 src/lp/catalog/4-catalog.py    sections, names, sizes and notes -> src/lp/catalog.json
# then copy work/cat/*.webp to lp/files/c/ and run node src/lp/build.mjs. Steps 1 and 3 skip what they already have.
import re,html,subprocess,gzip,os,json,time
from concurrent.futures import ThreadPoolExecutor
os.makedirs('work/pg',exist_ok=True); os.makedirs('work/cat',exist_ok=True)
if not os.path.exists('work/sm.xml'): subprocess.run(['curl','-sL','-o','work/sm.xml','https://www.lamaisondoree.com/sitemap.xml'])
s=open('work/sm.xml').read();ids=set()
for l in re.findall(r'<loc>(.*?)</loc>',s):
  m=re.search(r'product_id=(\d+)|-(\d+)\.html$',html.unescape(l))
  if m:ids.add(int(m[1] or m[2]))
ids=sorted(ids,reverse=True);print(len(ids),flush=True)
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
def g(i):
  f=f'work/pg/{i}.gz'
  if os.path.exists(f):return
  for t in range(3):
    r=subprocess.run(['curl','-sL','-m','60','--compressed','-A',UA,'-w','\n%{http_code}',f'https://www.lamaisondoree.com/index.php?route=product/product&product_id={i}'],capture_output=True).stdout
    c=r[-3:]
    if c in(b'200',b'404'):gzip.open(f,'wb').write(r);return
    time.sleep(5*(t+1))
  print('fail',i,c,flush=True)
with ThreadPoolExecutor(6) as e:list(e.map(g,ids))
print('done',flush=True)
