# crawl + pictures -> src/lp/catalog.json
import json,re,html,collections,os
P={int(k):v for k,v in json.load(open('work/P.json')).items()}
bad=set(open('work/cat/bad.txt').read().split()) if os.path.exists('work/cat/bad.txt') else set()
cats=collections.defaultdict(set)
for l in re.findall(r'<loc>(.*?)</loc>',open('work/sm.xml').read()):
  l=html.unescape(l); m=re.match(r'https://www.lamaisondoree.com/(.*?)/?\?product_id=(\d+)',l) or re.match(r'https://www.lamaisondoree.com/(.+)/[^/]*-(\d+)\.html',l)
  if m: cats[int(m[2])].update(m[1].strip('/').split('/'))
BR={'cote-table':'Côte Table','baobab':'Baobab','bloomr':'Bloomr','abhika':'Abhika','giobagnara':'Giobagnara','lorena_canals':'Lorena Canals','Addison Ross':'Addison Ross','Côte Noire':'Côte Noire','indian_ocean':'Indian Ocean','bizzotto':'Bizzotto','Fancy':'Fancy','green_apple':'Green Apple','LAFCO':'LAFCO','ZUIVER':'Zuiver','d_and_m':'D&M','wolf':'WOLF','sempre-life':'Sempre Life','vips_and_friends':'Vips & Friends','Lamaison Doree':'La Maison Dorée','london_art':'London Art','HOFF - interieur':'HOFF Interieur','ricciocaprese':'Riccio Caprese','porcel':'Porcel','teatro_fragranze_uniche':'Teatro Fragranze','assouline':'Assouline','toulemonde-bouchart':'Toulemonde Bochart','Locherber Milano':'Locherber Milano','Mahe':'Mahé','max_benjamin':'Max Benjamin','PINETTI':'Pinetti','lsa_international':'LSA International','antica-ar':'Antica','cote-bougie':'Côté Bougie','business-pleasure':'Business & Pleasure','casa-magna':'Casa Magna','novocuadro_art_company':'Novocuadro','van-roon':'Van Roon','g_and_c':'G&C','POLSPOTTEN':'Pols Potten','laskasas':'Laskasas','brucs':'Brucs','jlc':'JLC','Richmond':'Richmond','Mohebban':'Mohebban','Thai Natura':'Thai Natura','Mindy Brown':'Mindy Brownes','nows_home':'Nows Home','nows-home':'Nows Home','Quintessa Art':'Quintessa Art','utopia-utility':'Utopia & Utility','acrila':'Acrila','Zafferano':'Zafferano','ana_roque':'Ana Roque','dialma_brown':'Dialma Brown','Sifas':'Sifas','artelore':'Artelore','by-classy':'By Classy','guadarte':'Guadarte','mambo_factory':'Mambo Factory','rizzoli':'Rizzoli','vical':'Vical'}
# section, subsection: site categories
SEC=[('outdoor','الجلسات الخارجية',[('جلسات وكراسٍ',['athath']),('فوانيس ووسائد وسجاد',['wsa-ed','aksswrat','sjad','kharjy'])]),
('furniture','الأثاث',[('كنب وكراسي',['armchairs','sofas','cote-table-furniture-chairs']),('طاولات قهوة',['tawlat-alqhwh']),('طاولات جانبية',['side_tables','cote-table-furniture-sidetables']),('كونسول وأدراج',['consoles','dressers_and_bedside_tables','bwfyh','shelves_and_cabinets','cote-table-furniture-shelves-cabinets']),('غرفة الطعام',['dining_chairs','dining_tables']),('قطع أخرى',['beds','others','cote-table-furniture-others','cote-table-furniture','furniture'])]),
('scent','العطور والشموع',[('فوّاحات',['fwahat','a-eadh-t-eb-eh']),('شموع',['shmw-e','mstlzmat-alshmw-e']),('معطرات',['m-etrat-jw','m-etrat-alsyarat','btaqh-m-etrh','mstlzmat-dwrat-almyah','perfume_bottles']),('حوامل وفوانيس',['lanterns-candleholders','cote-table-candle-holders','cote-table-lanterns','cote-table-lanterns-handles']),('عطور أخرى',['etwr-mnzlyh'])]),
('flowers','الورد والنباتات',[('ورد ونباتات',['artificial_plants','cote-table-accessories-artificial-flowers']),('أصص',['pots','cote-table-accessories-pots'])]),
('table','الضيافة والمائدة',[('أطباق وأوعية',['cote-table-plates','cote-table-serving-plates','serving_plates','cote-table-container','containers']),('شاي وقهوة',['shay-wqhwh','cote-table-coffee-tea','thermos_and_pots']),('أكواب وأباريق',['cote-table-jugs-cups']),('أطقم وصواني',['atqm-alt-eam','trays','cote-table-trays']),('مفارش وأدوات',['cote-table-plates-placement','cote-table-table-cloth','cote-table-cutlery','cote-table-tableware','adwat-alma-edh'])]),
('light','الإضاءة',[('سقف وحائط',['ada-h-alha-et-walsqf','cote-table-accessories-celling-lights']),('طاولة وأرضية',['ada-h-tawlh','cote-table-lighting-table-lambs','cote-table-lighting-floor-lights']),('إضاءة أخرى',['cote-table-lighting-others','cote-table-lighting','aleda-h'])]),
('textile','السجاد والوسائد',[('سجاد',['decorative-rugs','cote-table-carpets','baby-rugs']),('وسائد',['decorative-cushions','cote-table-cushion','baby-cushions'])]),
('gifts','الهدايا والكتب',[('كتب',['decorative-books']),('هدايا',['gifts'])]),
('decor','الديكور',[('فازات',['vases','cote-table-accessories-vases']),('مجسمات وتحف',['sclupters','cote-table-accessories-sculptures']),('مرايا',['mirror','cote-table-accessories-mirrors']),('لوحات وجدران',['decorative-paintings','cote-table-painting','decorative-wall-paper','decorative-wall-decor','cote-table-wall-decor']),('إطارات صور',['frames','cote-table-accessories-frames']),('صناديق ومجوهرات',['snadyq-almjwhrat','boxes','cote-table-accessories-boxes','cote-table-accessories-jewelry']),('سلال',['baskets','cote-table-accessories-baskets','kids-baskets','cote-table-accessories-laundry-basket']),('جلديات',['leathers']),('قطع أخرى',['bathroom_sets','bookend','accessories','decorative','cote-table-accessories','cote-table-decorative','cote-table','kids','kids-others'])])]
ORDER=['outdoor','textile','light','flowers','table','scent','furniture','decor','gifts']
BYNAME=[(r'شمع|فواح|معطر|بخاخ|ولاع|كبريت|عطر','scent','شموع'),(r'ورد|زهور|ازهار|نبات|صبار','flowers','ورد ونباتات'),(r'سجاد','textile','سجاد'),(r'وساد|لحاف','textile','وسائد'),(r'ورق جدر|لوح','decor','لوحات وجدران'),(r'كرس|كنب|صوفا|بنش|ستول|بف','furniture','كنب وكراسي'),(r'طاول','furniture','طاولات جانبية'),(r'كونسول|ادراج|ارفف|رف |مكتب','furniture','كونسول وأدراج'),(r'سرير|عربة','furniture','قطع أخرى'),(r'اضاء|إضاء|لمب|ابجور|ثري|مصباح','light','إضاءة أخرى'),(r'طبق|صحن|وعاء|زبدي','table','أطباق وأوعية'),(r'كوب|كأس|كاس|ابريق|جيك|فنجان|قهو|شاي|دلة|ترمس|حافظ','table','شاي وقهوة'),(r'صيني|طقم|ملعق|شوك|سكين|مفرش|مناديل|مملح','table','مفارش وأدوات'),(r'فاز|مزهر|جر','decor','فازات'),(r'مرآ|مراي','decor','مرايا'),(r'كتاب','gifts','كتب'),(r'هدي','gifts','هدايا')]
def place(i,p):
  c=cats[i]; hit=None
  for generic in (0,1):
    for s in ORDER:
      subs=dict((a,b) for a,b in next(x for x in SEC if x[0]==s)[2]); names=list(subs)
      for a in names:
        for k in subs[a]:
          last=a==names[-1] and s not in('textile','flowers','gifts')
          if k in c and (generic or not last or k in('wsa-ed','aksswrat','sjad','beds')): return s,a
    if not generic:
      for r,s,a in BYNAME:
        if re.search(r,p['t']): return s,a
  return 'decor','قطع أخرى'
W=[('مرايا','مرآة'),('لباد اطباق','مفرش أطباق'),('منضم','منظّم'),('كڤر وساده','غطاء وسادة'),('حشوه وساده','حشوة وسادة'),('ايطار','إطار'),('جيك','إبريق'),('اضاءه','إضاءة'),('ابجوره','أباجورة'),('دائره مضيئه','دائرة مضيئة'),('كوكب ارضي','مجسم كرة أرضية'),('صوفا','كنبة'),('اصيص','أصيص'),('ابريق','إبريق'),('اطباق','أطباق'),('اكواب','أكواب'),('ازهار','أزهار'),('ارفف','أرفف'),('ارضيه','أرضية'),('ادراج','أدراج'),('اناء','إناء'),('ادوات','أدوات'),('اسبريسو','إسبريسو'),('وقهوه','وقهوة'),('لوحه','لوحة'),('ساعه رمليه','ساعة رملية'),('نخله','نخلة'),('شجره صناعيه','شجرة صناعية'),('صفايه','مصفاة'),('طفايه سجائر','طفاية سجائر')]
def name(t):
  t=re.sub(r'\s+',' ',t.replace('\u200f','')).strip(' .-،|'); 
  for a,b in W: t=re.sub(r'(?<![\u0621-\u064a])'+a+r'(?![\u0621-\u064a])',b,t)
  t=re.sub(r'(?<![\u0621-\u064a])((?:ال|و)?(?:فاز|سجاد|صيني|طاول|علب|زبدي|ملعق|شوك|سكين|جر|قنين|حافظ|جانبي|وساد|سل|سلط|تحف|زجاجي|زجاج|بارد|برود|مملح|وحد|قهو|مزهري|فواح|شمع|قطع|لمب|ساع|كبير|صغير|خشبي|معدني|سفر|زبد|مجموع|عرب|مناشف|بطاني|ستار|خزان|مبخر|مدخن|حقيب|محفظ|لوح))ه(?![\u0621-\u064a])',r'\1ة',t)
  m=re.search(r'\s*[xX×]\s*(\d+)$',t)
  if m: n=int(m[1]); t=t[:m.start()]+(' من قطعتين' if n==2 else f' من {n} قطع' if n<11 else f' من {n} قطعة'); 
  return t.replace('٣','3').replace('٢','2')
MAT=[(r'stone ?ware','خزف حجري'),(r'porcel','بورسلين'),(r'ceramic','سيراميك'),(r'glass','زجاج'),(r'wood mango|mango','خشب مانجو'),(r'\bmdf\b','خشب MDF'),(r'\bwood|ash ply|pine|oak|teak','خشب'),(r'marble','رخام'),(r'bamboo','خيزران'),(r'rat+[ae]n','روطان'),(r'abaca','ألياف الأباكا'),(r'jute','جوت'),(r'seagrass','أعشاب بحرية'),(r'cotton','قطن'),(r'linen','كتان'),(r'velvet','مخمل'),(r'wool','صوف'),(r'polyester','بوليستر'),(r'leather','جلد'),(r'stainless|steel','ستانلس ستيل'),(r'\biron','حديد'),(r'metal','معدن'),(r'brass','نحاس'),(r'alumin','ألمنيوم'),(r'resin','ريزن'),(r'plastic|acrylic','أكريليك')]
SC={'rose':'ورد','jasmine':'ياسمين','musk':'مسك','amber':'عنبر','patchouli':'باتشولي','vanilla':'فانيليا','sandalwood':'صندل','cedar':'أرز','cedarwood':'خشب الأرز','leather':'جلد','oud':'عود','orange blossom':'زهر البرتقال','bergamot':'برغموت','lemon':'ليمون','lavender':'لافندر','fig':'تين','tobacco':'تبغ','cinnamon':'قرفة','nutmeg':'جوزة الطيب','hibiscus':'كركديه','lily':'زنبق','almond blossom':'زهر اللوز','almond':'لوز','hyacinth':'ياقوتية','pine':'صنوبر','tonka bean':'تونكا','coriander':'كزبرة','iris':'سوسن','violet':'بنفسج','ginger':'زنجبيل','saffron':'زعفران','grapefruit':'غريب فروت','coconut':'جوز الهند','white musk':'مسك أبيض','tuberose':'مسك الروم','magnolia':'ماغنوليا','peony':'فاوانيا','vetiver':'فيتيفر','incense':'بخور','honey':'عسل','mint':'نعناع','cardamom':'هيل','black pepper':'فلفل أسود','pepper':'فلفل','wood':'خشب','moss':'طحلب','neroli':'نيرولي','ylang ylang':'إيلنغ','ylang-ylang':'إيلنغ','mandarin':'يوسفي','orange':'برتقال','apple':'تفاح','pear':'كمثرى','cotton':'قطن','geranium':'إبرة الراعي','eucalyptus':'أوكالبتوس','thyme':'زعتر','tea':'شاي','coffee':'قهوة','caramel':'كراميل','raspberry':'توت','lotus':'لوتس','rum':'رم'}
COL={'ملون':None}
num=lambda s:(lambda f:str(int(f)) if f==int(f) else ('%.1f'%f))(float(s.replace(',','.').replace('٫','.')))
def facts(p):
  d=p['D'].split("You're Reviewing")[0].replace('resp-tabs-container">','').strip(); d=re.sub('^'+re.escape(p['t']),'',d).strip()
  d=re.sub(r'\s*مواصفات خاصة\s*$','',d); f={}; mats=[]
  if len(d)<140 or 'x' in d.lower():
    head=d[:110]
    for r,a in MAT:
      if re.search(r,head,re.I) and a not in mats and not(a=='خشب' and any('خشب' in m for m in mats)): mats.append(a)
  sc=[]
  for w in re.split(r'\s*[-–,،]\s*|\s+-\s+|\s+(?:and|with)\s+',re.split(r'Max|استخدم|\d',d)[0].lower()):
    w=w.strip(' .:'); 
    if w in SC and SC[w] not in sc: sc.append(SC[w])
  if len(sc)>=2: f['scent']=sc[:3]; mats=[]
  if mats: f['mat']=mats[:2]
  N=r'(\d+(?:[.,]\d+)?)'; u=d.replace('×','x').replace('*','x').replace('Х','x'); plus='+' in re.sub(r'[a-zA-Z ]+\s*\+\s*[a-zA-Z]+','',u)
  size=None; note=None; m=None
  if not plus:
    if m:=re.search(r'D\s*'+N+r'\s*[xX]?\s*H\s*'+N,u): size=f'قطر {num(m[1])} × ارتفاع {num(m[2])} سم'; note=f'ارتفاع {num(m[2])} سم'
    elif m:=re.search(r'H\s*'+N+r'\s*(?:cm)?\s*[xX]?\s*D\s*'+N,u): size=f'قطر {num(m[2])} × ارتفاع {num(m[1])} سم'; note=f'ارتفاع {num(m[1])} سم'
    elif m:=re.search(N+r'\s*[xX]\s*'+N+r'\s*[xX]\s*H?\s*'+N,u): size=f'{num(m[1])} × {num(m[2])} × {num(m[3])} سم'; note=f'{num(m[1])} × {num(m[2])} سم'
    elif m:=re.search(N+r'\s*[xX]\s*H\s*'+N,u): size=f'{num(m[1])} × {num(m[2])} سم'; note=f'ارتفاع {num(m[2])} سم'
    elif m:=re.search(N+r'\s*(?:سم)?\s*[xX]\s*'+N,u): size=note=f'{num(m[1])} × {num(m[2])} سم'
    elif m:=re.search(r'\bD\s*'+N+r'\s*cm',u,re.I): size=note=f'قطر {num(m[1])} سم'
    elif m:=re.search(r'\bH\s*'+N+r'\s*cm',u,re.I): size=note=f'ارتفاع {num(m[1])} سم'
    else:
      g=[(k,re.search(k+r'\s*:?\s*'+N,u)) for k in('العرض','الطول','العمق','القطر','الارتفاع')]; g=[(k[2:],num(x[1])) for k,x in g if x]
      if g: size=' × '.join(f'{k} {v}' for k,v in g)+' سم'; k,v=g[-1]; note=f'{k} {v} سم'
      elif m:=re.search(r'(قطر|ارتفاع|طول|عرض)\s*:?\s*'+N+r'\s*سم',u): size=note=f'{m[1]} {num(m[2])} سم'
  if m:=re.search(N+r'\s*(?:ml|مل)\b',u,re.I): f['vol']=f'{num(m[1])} مل'
  elif m:=re.search(N+r'\s*(?:kg|كجم|كغ)\b',u,re.I): f['vol']=f'{num(m[1])} كجم'
  elif m:=re.search(N+r'\s*(?:gr?|gm|جم|جرام|غ)\b',u,re.I): f['vol']=f'{num(m[1])} جم'
  if size and all(0<float(x)<1000 for x in re.findall(r'\d+(?:\.\d+)?',size)): f['size']=size
  else: note=None
  col=next((o[0].strip() for l,o in p['op'] if l=='اللون' and o),None)
  if col and col!='ملون' and len(col)<14 and re.search(r'[\u0621-\u064a]',col): f['col']=col
  ar=len(re.findall(r'[\u0621-\u064a]',d)); en=len(re.findall(r'[a-zA-Z]',d))
  s=d
  if ar>25 and ar>en*.8:
    s=re.sub(r'\s+',' ',d); s=s[:420]; s=s[:s.rfind(' ')]+'…' if len(d)>420 else s; f['d']=s
  m=re.match(r'^((?:[A-Za-z :.&\'-]+))',d)
  note=note or f.get('vol') or (f.get('scent') or [None])[0] or f.get('col') and 'لون '+f['col'] or (f.get('mat') or [None])[0]
  return f,note
out=[];blur={};miss=0;cn=collections.Counter();nb=0
for i in sorted(P,reverse=True):
  p=P[i]
  if not p['pr'] or not p['t'] or not re.search('متوفر|مسبق',p['st'] or '') or 'غير' in p['st']: miss+=1; continue
  pr=round(float(p['pr'][-1][1].replace(',',''))*100)
  per=pr<=0 and re.search(r'Price / (\d+) SAR per square meter',p['D'])   # wallpaper is sold by the metre
  if per: pr=int(per[1])*100; p['t']='ورق جدران '+p['t']; p['D']='لا يتأثر بالعوامل الجوية. يُطبع بالمقاس الذي تطلبه، والسعر للمتر المربع.'
  if pr<=0: miss+=1; continue
  g=[]
  for n in range(min(6,len(p['g']))):
    k=f'{i}-{n}'
    if k in bad or not os.path.exists(f'work/cat/{k}.json'): continue
    j=json.load(open(f'work/cat/{k}.json')); g.append([n,j['t'],j.get('at')])
  if not g: miss+=1; continue
  if g[0][1]!='c': g.sort(key=lambda x:x[1]!='c')
  f,nt=facts(p); s,a=place(i,p); c=cats[i]; b=next((BR[k] for k in BR if k in c),'')
  if not b and i in cats: b=''
  nb+=not b; cn[s,a]+=1
  bl=re.search(r'SKU رمز : (\S+)\s*(.*?)\s*[\d,.]+\s*\$',p['mid']); sku=bl and bl[1]
  o=dict(i=str(i),n=name(p['t']),b=b,p=pr,s=s,a=a,g=[x[:2] for x in g],m=int(p['mx'] or 1),k=sku or '')
  if nt and g[0][1]=='c' and g[0][2]: o['t']=[*g[0][2],nt]
  elif nt: o['w']=nt
  if 'مسبق' in p['st']: o['o']=1
  if per: o['u']=1; o['s'],o['a']='decor','لوحات وجدران'
  o['f']=f; r=[str(int(x or y)) for x,y in p['rel'] if int(x or y) in P]
  if r:o['r']=r
  out.append(o)
# spelling: the client writes fast, so the common words are put right
SP=[('ابجورة','أباجورة'),('انارة','إنارة'),('اضاءة','إضاءة'),('اوركيد','أوركيد'),('كمدينة','كومودينو'),('كمدينه','كومودينو'),('جك','إبريق'),('اناناس','أناناس'),('ازهار','أزهار'),('ابريق','إبريق'),('انيق','أنيق'),('اطفال','أطفال'),('اسطواني','أسطواني'),('ازرق','أزرق'),('ابيض','أبيض'),('اسود','أسود'),('احمر','أحمر'),('اخضر','أخضر'),('اصفر','أصفر'),('اوف وايت','أوف وايت'),('برتقالى','برتقالي'),('رمادى','رمادي'),('ذهبى','ذهبي'),('فضى','فضي'),('بنى','بني'),('وردى','وردي'),('فاتحه','فاتحة'),('غامقه','غامقة'),('فتاحه','فتاحة'),('مرآه','مرآة'),('و طبق','وطبق'),('كره','كرة'),('ورده','وردة'),('الوان','ألوان')]
def spell(t,all=1):
  for a,b in SP:
    if a=='كره' and not all: continue
    t=re.sub(r'(?<![\u0621-\u064a])(ال|و|ب)?'+a+r'(?![\u0621-\u064a])',lambda m:(m[1] or '')+b,t)
  return t
for o in out:
  o['n']=spell(re.sub(r'([\u0621-\u064a]{3,})ه(?![\u0621-\u064a])',lambda m:m[0] if re.search('^(?:ال)?(?:ميا|فواك|شبي|وج|نبي|متشاب|اتجا)$',m[1]) else m[1]+'ة',o['n']))
  if 't' in o: o['t'][-1]=spell(o['t'][-1])
  if 'w' in o: o['w']=spell(o['w'])
  f=o['f']
  if 'col' in f: f['col']=spell(f['col'])
  if 'd' in f:
    d=spell(f['d'],0); m=re.search(r'[\u0621-\u064a]',d); f['d']=d[m.start():] if m and m.start()>0 and not re.match(r'\d',d) else d
if __name__=='__main__':
  json.dump(dict(date='2026-12-24',sec=[[s,n,[a for a,_ in l]] for s,n,l in SEC],items=out),open('src/lp/catalog.json','w'),ensure_ascii=False,separators=(',',':'))
  print(len(out),'left out',miss,'no brand',nb); print(cn.most_common()); 
  print(collections.Counter(o['n'] for o in out).most_common(260))
  print(sum('t' in o for o in out),'noted'); import random; random.seed(3)
  for o in random.sample(out,24): print(json.dumps(o,ensure_ascii=False)[:420])
