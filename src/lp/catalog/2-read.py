import re,html,gzip,glob,json,collections,urllib.parse
def tx(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s or ''))).strip()
P={}
for f in glob.glob('work/pg/*.gz'):
  i=int(re.search(r'(\d+)\.gz',f)[1])
  try:s=gzip.open(f).read().decode('utf8','ignore')
  except:continue
  if s.endswith('404'):continue
  a=s.find('detail-area desktop');
  if a<0:continue
  g=re.findall(r'data-zoom-image="([^"]+)"',s[:a]) or re.findall(r'data-zoom-image="([^"]+)"',s)
  t=re.search(r'content-head">(.*?)</p>',s[a:],re.S); st=re.search(r'class="(?:outofstock|instock)">\s*([^<]+)',s[a:])
  e=s.find('btm-wrap btm-wrap2',a); m=s[a:e if e>0 else a+30000]
  pr=re.findall(r'class="(price-[a-z]+)"[^>]*>\s*<label>([\d,.]+)',m)
  op=[(tx(l),[tx(o) for o in re.findall(r'<option value="[^"]+"[^>]*>(.*?)</option>',b,re.S)]) for l,b in re.findall(r'filter-content-head"[^>]*>(.*?)</label>(.*?)</select>',m,re.S)]
  d=s.find('resp-tabs-container',a); D=s[d:s.find('<footer',d)] if d>0 else ''
  tabs=re.split(r'<div class="clsTab|<div id="tab-',D)
  mq=re.search(r'data-max="(\d+)"',s[a:]); rel=re.search(r'clsRelatedColors">(.*?)</ul>',s[a:],re.S)
  P[i]=dict(t=tx(t[1]) if t else '',st=st and st[1].strip(),pr=pr,g=list(dict.fromkeys(html.unescape(x) for x in g)),op=op,D=tx(D)[:900],mid=tx(m)[:500],mx=mq and mq[1],rel=re.findall(r'-(\d+)\.html|product_id=(\d+)',rel[1]) if rel else [],br=re.search(r'clsMan(\d+)',m) and re.search(r'clsMan(\d+)',m)[1])
json.dump(P,open('work/P.json','w'),ensure_ascii=False)
if __name__=='__main__':
  print(len(P)); print(collections.Counter(p['st'] for p in P.values())); print(collections.Counter(len(p['g']) for p in P.values())); print(collections.Counter(tuple(k for k,_ in p['pr']) for p in P.values()).most_common(6)); print(collections.Counter(p['br'] for p in P.values()).most_common(30)); print(collections.Counter(o[0] for p in P.values() for o in p['op']))
  for i in list(P)[::max(1,len(P)//7)]: print(i,json.dumps(P[i],ensure_ascii=False)[:1500],'\n')
