# downloads the pictures of every crawled page, writes 640px webp and a light analysis
import sys,json,os,subprocess,io,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops
import numpy as np
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
OUT='work/cat/'
def one(j):
  k,u=j; f=OUT+k+'.webp'
  if os.path.exists(f) and os.path.exists(f[:-4]+'json'):return
  for t in range(3):
    b=subprocess.run(['curl','-sL','-m','60','-A',UA,u.replace(' ','%20')],capture_output=True).stdout
    try: a=Image.open(io.BytesIO(b)); a.load(); break
    except Exception: a=None; time.sleep(2)
  if a is None: print('bad',k,u,flush=True); open(OUT+'bad.txt','a').write(k+'\n'); return
  if a.mode in('P','LA','RGBA'):
    a=a.convert('RGBA'); w=Image.new('RGBA',a.size,'white'); w.alpha_composite(a); a=w
  a=a.convert('RGB'); g=np.asarray(a.convert('L')).astype(int); H,W=g.shape
  m=np.asarray(ImageChops.difference(a,Image.new('RGB',a.size,'white')).convert('L'))>16
  ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]
  if not len(ys): print('blank',k,flush=True); open(OUT+'bad.txt','a').write(k+'\n'); return
  x0,x1,y0,y1=xs[0],xs[-1]+1,ys[0],ys[-1]+1
  s=max(4,W//60); cor=[m[y0:y0+s,x0:x0+s].mean(),m[y0:y0+s,x1-s:x1].mean(),m[y1-s:y1,x0:x0+s].mean(),m[y1-s:y1,x1-s:x1].mean()]
  photo=sum(c>.55 for c in cor)>=3
  # square canvas around the piece itself, so every card shows it at the same size
  c=a.crop((x0,y0,x1,y1)); 
  if photo:
    w,h=c.size; r=w/h
    if r>1.0: q=int(min(w,h*1.0)); c=c.crop(((w-q)//2,0,(w-q)//2+q,h))
    elif r<.78: q=int(w/.78); c=c.crop((0,(h-q)//2,w,(h-q)//2+q))
    c.thumbnail((720,720),Image.LANCZOS); info=dict(t='p',w=c.width,h=c.height)
  else:
    w,h=c.size; L=int(max(w,h)*1.04); q=Image.new('RGB',(L,L),'white'); ox,oy=(L-w)//2,(L-h)//2; q.paste(c,(ox,oy)); mm=np.zeros((L,L),bool); mm[oy:oy+h,ox:ox+w]=m[y0:y1,x0:x1]
    px=None
    for fx in(.68,.6,.55,.5,.45,.4,.35):  # where the note's line can touch the piece
      col=int(ox+w*fx); v=np.where(mm[:,max(0,col-3):col+3].any(1))[0]
      if len(v): 
        y=v[-1]; cand=(round(100*col/L,1),round(100*(y-L*.035)/L,1))
        if px is None or cand[1]>px[1]+6: px=cand
    c=q.resize((640,640),Image.LANCZOS); info=dict(t='c',w=640,h=640,at=px)
  c.save(f,'WEBP',quality=74,method=4); json.dump(info,open(f[:-4]+'json','w'))
if __name__=='__main__':
  P=json.load(open('work/P.json')); J=[(f'{i}-{n}',u) for i,p in P.items() for n,u in enumerate(p['g'][:6])]
  J=[j for j in J if not os.path.exists(OUT+j[0]+'.webp')]; print(len(J),flush=True)
  with ThreadPoolExecutor(5) as e:list(e.map(one,J))
