import json,sys,os
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageChops
from scipy import ndimage
ROOT='/home/user/lmd-site/'
BG=(244,242,238)
S=1200
def is_white(im):
    a=np.asarray(im.convert('RGB'));h,w,_=a.shape
    e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
    if not ((e.min(1)>200).mean()>.97): return False
    med=np.median(e,0);return (np.abs(e-med).max(1)<18).mean()>.95
def cut(im,tol=20):
    a=np.asarray(im.convert('RGB')).astype(np.int16)
    h,w,_=a.shape
    e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
    bgc=np.median(e,0)
    dist=np.abs(a-bgc).max(2)
    near=(dist<tol)|((a.min(2)>240)&((a.max(2)-a.min(2))<12))
    lab,n=ndimage.label(near)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    fg=~bg
    fg=ndimage.binary_opening(fg,iterations=1)
    m=Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    return m
def studio(im,out):
    a0=np.asarray(im);nz=np.argwhere(a0.min(2)<235)
    if len(nz):
        y0,x0=nz.min(0);y1,x1=nz.max(0);im=im.crop((x0,y0,x1+1,y1+1))
    a=np.asarray(im).astype(np.float32);e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bgc=np.median(e,0)
    if np.abs(e-bgc).max(1).mean()>14:
        w,h=im.size;k=min(w,h)
        im.crop(((w-k)//2,(h-k)//2,(w-k)//2+k,(h-k)//2+k)).resize((S,S),Image.LANCZOS).save(out,quality=88);return True
    a=np.clip(a+(np.array(BG)-bgc),0,255).astype(np.uint8);im=Image.fromarray(a)
    w,h=im.size;sc=min(1100/w,1100/h);im=im.resize((int(w*sc),int(h*sc)),Image.LANCZOS);w,h=im.size
    f=60;mk=Image.new('L',(w,h),0);ImageDraw.Draw(mk).rectangle((f,f,w-f,h-f),fill=255);mk=mk.filter(ImageFilter.GaussianBlur(f/2))
    can=Image.new('RGB',(S,S),BG);can.paste(im,((S-w)//2,(S-h)//2),mk);can.save(out,quality=88);return True
def packshot(src,out):
    im=Image.open(src).convert('RGB')
    a=np.asarray(im).astype(np.int16);e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);white=np.median(e.min(1))>240
    if not white: return studio(im,out)
    bgc=np.median(e,0);im=Image.fromarray(np.clip(a*(255.0/np.maximum(bgc,1)),0,255).astype(np.uint8))
    m=cut(im,20)
    bb=m.getbbox()
    if not bb: return False
    mm=np.asarray(m.crop(bb))>128
    if mm.mean()>.93:
        return studio(Image.open(src).convert('RGB'),out)
    im=im.crop(bb);m=m.crop(bb)
    w,h=im.size
    sc=min(1040/w,900/h)
    nw,nh=int(w*sc),int(h*sc)
    im=im.resize((nw,nh),Image.LANCZOS);m=m.resize((nw,nh),Image.LANCZOS)
    can=Image.new('RGB',(S,S),BG)
    base=1050
    x=(S-nw)//2;y=base-nh
    if y<(S-nh)//2-60: y=(S-nh)//2+40
    # soft contact shadow
    sh=Image.new('L',(S,S),0);d=ImageDraw.Draw(sh)
    sw=int(nw*.92);d.ellipse((S//2-sw//2,y+nh-22,S//2+sw//2,y+nh+26),fill=110)
    sh=sh.resize((S//4,S//4)).filter(ImageFilter.GaussianBlur(6)).resize((S,S))
    dark=Image.new('RGB',(S,S),(150,140,125))
    can=Image.composite(dark,can,sh.point(lambda v:int(v*.55)))
    if white:
        r=np.asarray(im).astype(np.float32);lum=r.mean(2);sat=r.max(2)-r.min(2)
        al=np.clip((lum-226)/(242-226),0,1)*(sat<18)
        mk=Image.fromarray(((1-al)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
        reg=can.crop((x,y,x+nw,y+nh));can.paste(ImageChops.multiply(reg,im),(x,y),mk)
    else:
        can.paste(im,(x,y),m.filter(ImageFilter.GaussianBlur(1.5)))
    can.save(out,quality=88)
    return True
if __name__=='__main__':
    s=open(ROOT+'assets/data.js').read();d=json.loads(s[s.index('['):s.rindex(']')+1])
    os.makedirs(ROOT+'assets/img/ps',exist_ok=True)
    done={}
    for p in d:
        cands=[f for f in p['imgs'] if is_white(Image.open(ROOT+f))]
        if not cands:
            im=Image.open(ROOT+p['imgs'][0]).convert('RGB');w,h=im.size;k=min(w,h)
            im.crop(((w-k)//2,(h-k)//2,(w-k)//2+k,(h-k)//2+k)).resize((S,S),Image.LANCZOS).save(ROOT+'assets/img/ps/'+p['id']+'.jpg',quality=88)
            done[p['id']]='assets/img/ps/'+p['id']+'.jpg';continue
        o='assets/img/ps/'+p['id']+'.jpg'
        if packshot(ROOT+cands[0],ROOT+o): done[p['id']]=o
        else:
            im=Image.open(ROOT+p['imgs'][0]).convert('RGB');w,h=im.size;k=min(w,h)
            im.crop(((w-k)//2,(h-k)//2,(w-k)//2+k,(h-k)//2+k)).resize((S,S),Image.LANCZOS).save(ROOT+o,quality=88);done[p['id']]=o
    json.dump(done,open(ROOT+'assets/img/ps/map.json','w'))
    print(len(done),'of',len(d))
