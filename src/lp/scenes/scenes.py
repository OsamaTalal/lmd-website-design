import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
which,out,pct,smp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
reset(); mats(); S='/home/user/lmd-website-design/shop/img/'
def table_set(g,x=-.1,flip=1):
    z=g['top']; tray((x,.02,z),.19,g); dallah((x-.06,.06,z+.005),200 if flip>0 else -20,1,g); cup((x+.09,-.04,z+.005),g); cup((x+.02,-.09,z+.005),g); dates((x+.38*flip,.03,z),g)
def three(g,cols=('navyfab',)*3,W=2.2):
    for i,x in enumerate((-.74,.05,.74)): pillow((x,.02,.625),.46,'navyfab' if not cols[i].startswith('/') else 'white',g,(72,R.uniform(-9,9)*1.4,R.uniform(-7,7)),seed=i,img=cols[i] if cols[i].startswith('/') else None)
def gobo(x,y,z,seed=4,h=3.4): olive((x,y,z),h,1.0,.8,seed)
if which in('hero','herom'):
    floor(-6,8,-5,3.2); wall_arch(-7,9,1.55,5.2,[(-2.75,1.05,2.05,0),]) ; box((-2.75,2.6,1.6),(3,.1,3.6),'cream',None,0); box((-2.75,1.83,1.5),(1.0,.05,3),'wood',None,.004)
    for i in range(9): box((-3.2+i*.112,1.80,1.47),(.085,.03,2.96),'wood',None,.006)
    box((-2.75,1.75,.008),(1.05,.4,.02),'stonepot',None,.003); marina(2.2,3,'white','navyrope',(-.95,.55,.011),4); g=[o for o in D.objects if o.type=='EMPTY'][0]; three(g)
    t=coffee((-.75,-.72,.011),4); table_set(t); rug((-.8,-.25,0),3.3,2.5,4)
    pot((.72,1.05,0),.30,.52); olive((.72,1.05,.46),2.45,.9,2.1,11); lantern((-2.35,.15,.0),1.15); lantern((-2.62,.42,.0),.8)
    box((5.2,1.25,.22),(4.4,.5,.44),'plaster',None,.01)
    for i in range(7): grass((3.4+i*.55,1.22,.42),R.uniform(.5,.8),130,.25,i)
    gobo(4.6,-5.2,1.2,5,4.2); light(24,-52,5.2,.62,(1,.80,.58),1.0,('#dfe7f3','#f8e6cf'))
    if which=='hero': camera((.95,-5.6,1.5),(.62,.4,.84),39,1800,900); 
    else: camera((-.3,-6.6,1.75),(-.66,.3,.40),42,1080,1920)
    shoot(out,smp,pct,.35)
elif which in('family','familyb'):
    b=which=='familyb'; floor(-6,6,-5,3.4)
    if not b:
        wall_arch(-7,7,1.75,3.7,[(1.55,.95,2.1,0)]); box((1.55,2.9,1.6),(3,.1,3.6),'cream',None,0)
        for i in range(8): box((1.55-.39+i*.112,2.0,1.47),(.085,.03,2.96),'wood',None,.006)
        box((1.55,1.95,.008),(.95,.4,.02),'stonepot',None,.003)
    else: wall_arch(-7,7,1.75,3.7,[(-2.3,.8,2.3,.9)],'cream'); box((-2.3,2.7,1.8),(2.6,.1,3.4),'plaster',None,0)
    g=marina(2.2,3,'taupe' if b else 'white','beigerope' if b else 'navyrope',(0,.78,.011),0); three(g,(S+'1533-0.webp','navyfab',S+'1533-0.webp') if 0 else ('navyfab',)*3)
    marina(.8,1,'taupe','beigerope',(-1.72,-.55,.011),68); marina(.8,1,'taupe','beigerope',(1.72,-.55,.011),-68)
    t=coffee((0,-.42,.011),0); table_set(t,-.12); rug((0,-.12,0),3.9,2.9,0,border='#16233f' if not b else '#b79a6c')
    if not b: pot((-2.15,1.25,0),.30,.50); olive((-2.15,1.25,.44),2.5,.9,2.1,21); pot((2.62,1.3,0),.24,.36); grass((2.62,1.3,.32),.85,260,.3,3)
    else: palm((2.55,1.25,0),1.75,17,1.45); pot((-1.72,1.3,0),.22,.34); grass((-1.72,1.3,.3),.8,240,.3,8); lantern((1.62,1.15,0),1.1)
    gobo(4.4,-4.6,1.1,6,4.0); light(38 if not b else 46,-50,4.8,.75,(1,.87,.72),1.1)
    camera((0,-5.7,1.85),(0,.0,.72),41,1800,1034); shoot(out,smp,pct,.35)
elif which=='corner':
    floor(-4,4,-4,2.6,.9,.6); wall_arch(-5,5,1.15,3.6,[(1.25,.9,2.0,0)],'cream'); box((1.25,2.2,1.6),(3,.1,3.6),'plaster',None,0)
    for i in range(8): box((1.25-.36+i*.104,1.4,1.47),(.08,.03,2.96),'wood',None,.006)
    box((1.25,1.35,.008),(.9,.4,.02),'stonepot',None,.003); marina(.8,1,'taupe','beigerope',(-.28,.1,.011),24); s=sidetable((.52,-.02,.011),10); cup((.45,-.06,.462)); book((.56,.05,.4615),-24); rug((.05,-.05,0),2.0,1.5,0,border='#16233f',bw=.035,in_=.07)
    pot((-1.12,.72,0),.25,.42); olive((-1.12,.72,.37),2.1,.9,2.1,31); gobo(3.6,-4.2,1.0,7,3.6)
    light(36,-48,4.6,.75,(1,.88,.74),1.1); camera((.35,-3.9,1.3),(.10,.1,.56),52,1350,1080); shoot(out,smp,pct,.3)
elif which=='two':
    floor(-5,5,-4,2.2,.9,.9); wall_arch(-6,6,1.6,4.4,[(.15,.62,1.75,.95)],'plaster'); box((.15,1.99,1.6),(1.2,.1,2.4),'cream',None,0); lantern((.15,1.76,.955),.95)
    california((-1.02,.05,.011),50); california((1.02,.05,.011),-50); t=coffee((0,-.22,.011),0); table_set(t,-.12); rug((0,-.05,0),3.1,2.2,0,border='#b79a6c',bw=.035)
    pot((-1.75,1.15,0),.27,.46); olive((-1.75,1.15,.41),2.1,.9,2.1,41); pot((1.85,1.2,0),.22,.34); grass((1.85,1.2,.3),.8,260,.3,5); pot((2.35,1.05,0),.17,.26); grass((2.35,1.05,.22),.55,180,.25,6)
    pass
    gobo(4.4,-4.4,1.0,8,3.8); light(30,-46,4.8,.85,(1,.86,.70),1.1,('#cfe0f2','#f9ecd9')); camera((0,-4.7,1.5),(0,.05,.66),47,1350,1080); shoot(out,smp,pct,.25)
