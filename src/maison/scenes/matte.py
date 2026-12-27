# python matte.py [ids]: cuts product photos (or/<id>-0.jpg, from the store) out of their white background into cut/<id>.png
import cv2,numpy as np,glob,sys
from scipy import ndimage as nd
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
# id[-pic]: (min lightness that is still background, max colour spread, fill holes)
P={k:(246,8,0) for k in '6695 6686 6687 6674 6672 6697 5446 6656 6657 6666 6689 5420 5424 6276 5455 4014 2214 2118 457 1087 1851 1493 3736 4443 6632 3436 6704 6700 1823 1826 5447 5450 6671 4550 6707 6660 4549 6645 6673 5294 4458 1822 6694 6649 3362'.split()}
for k in '6687 5446 6656 6666 6689 5420 6276 6671 6673 6645 6674 6672 4550 6707 6649 6704 6697 1822 5447 5450 6686 6660 6657 6695'.split(): P[k]=(225,10,1)
for k in '118 114 120 125 111 117 129'.split(): P[k]=(190,14,1)
P['2214']=P['4014']=(238,8,1); P['2118']=(236,8,1); P['5294']=(238,8,1)
for k in ['1823','1826','3436']: P[k]=(195,12,1)
P['2214']=(205,10,1);P['3736']=(222,8,1);P['4549']=(212,8,0);P['457']=P['1087']=P['1851']=(232,8,1)
P['1823']=(222,8,0);P['3436']=(205,10,0);P['2214']=(236,6,1);P['3736']=(236,6,0);P['1851']=(246,8,0);P['5424']=(236,8,1)
P['457']=P['1087']=(232,8,1);P['1851']=(246,8,1);P['1493']=(253,4,0)
P['6713']=P['6668']=(243,6,0);P['6723']=(249,4,0);P['4548']=(214,10,0);P['6723']=(247,5,0)
def one(k):
    t,s,h=P[k]; f=sorted(glob.glob(f'or/{k}-0.*'))[0] if k!='x' else None
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    mn=a.min(2);sp=a.max(2)-mn
    bg=(mn>=t)&(sp<=s)
    bg=nd.binary_closing(bg,iterations=1)|bg
    L,n=nd.label(bg)
    e=set(np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]))-{0}
    keep=np.isin(L,list(e))
    if h:
        c=np.bincount(L.ravel());c[0]=0
        big=np.where(c>a.shape[0]*a.shape[1]*.00006)[0];H=np.isin(L,big)
        if k in('457','1087','1851'): H[int(a.shape[0]*.42):]=0   # only between the reeds: the white on the box and the glass is theirs
        keep|=H
    fg=~keep; fg=nd.binary_opening(fg,iterations=1)
    l,n=nd.label(fg,np.ones((3,3)));c=np.bincount(l.ravel());c[0]=0;fg=np.isin(l,np.where(c>max(c.max()*.004,60))[0])
    d=nd.distance_transform_edt(fg); solid=d>3
    idx=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True); F=a[idx[0],idx[1]]
    al=np.clip(((255-a)*(255-F)).sum(2)/np.maximum(((255-F)**2).sum(2),900),0,1)
    al=np.where(solid,1,np.where(d>0,np.maximum(al,np.clip((d-.3)/3,0,1)),0))
    al=cv2.GaussianBlur(al.astype(np.float32),(0,0),.7)*np.clip(d+0.6,0,1); al=np.where(solid,1,al)
    C=np.where(solid[...,None],a,F)
    y,x=np.where(al>.05);r=np.dstack([C,al*255]).clip(0,255).astype(np.uint8)[y.min():y.max()+1,x.min():x.max()+1]
    if k in('4548','4549'):   # the photo's own grey floor shows under the sofa: make it shade that sits on any floor
        q=r.astype(int); H,W=q.shape[:2]; m=np.zeros((H,W),bool); m[int(H*.875):,int(W*.1):int(W*.905)]=True; m&=abs(q[...,0]-q[...,2])<11
        r[m,:3]=(38,31,26); r[...,3]=np.where(m,np.minimum(r[...,3],np.clip(235-(np.arange(H)[:,None]-H*.885)*2.2,120,235)),r[...,3])
    Image.fromarray(r).save(f'cut/{k}.png',compress_level=1);return k,r.shape
if __name__=='__main__':
    ks=sys.argv[1:] or list(P)
    with ProcessPoolExecutor(4) as e: print(list(e.map(one,ks)))
