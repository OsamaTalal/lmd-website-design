import sys,numpy as np
from PIL import Image,ImageFilter
import packshot as P
R=P.ROOT
import os;os.makedirs(R+'assets/img/cut',exist_ok=True)
for pid in sys.argv[1:]:
    src=R+'assets/img/p/%s.jpg'%pid
    im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float32)
    e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bgc=np.median(e,0)
    im=Image.fromarray(np.clip(a*(255.0/np.maximum(bgc,1)),0,255).astype(np.uint8))
    import numpy as _n
    from scipy import ndimage
    A=_n.asarray(im).astype(_n.int16);near=(A.min(2)>205)&((A.max(2)-A.min(2))<18)
    lab,n=ndimage.label(near);edge=set(_n.unique(_n.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    fg=~_n.isin(lab,list(edge));fg=ndimage.binary_opening(fg,iterations=2)
    m=Image.fromarray((fg*255).astype(_n.uint8)).filter(ImageFilter.GaussianBlur(1));bb=m.getbbox()
    r=np.asarray(im).astype(np.float32);lum=r.mean(2);sat=r.max(2)-r.min(2)
    al=np.asarray(m).astype(np.float32)/255
    rgba=np.dstack([np.asarray(im),(al*255).astype(np.uint8)])
    Image.fromarray(rgba,'RGBA').crop(bb).save(R+'assets/img/cut/%s.png'%pid)
    print(pid,bb)
