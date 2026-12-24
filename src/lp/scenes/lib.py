import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
C=bpy.context; D=bpy.data
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
# ---------- materials
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
M={}
def mat(name,col,rough=.6,metal=0,bump=None,var=None,sheen=0,trans=0,ior=1.45,spec=None,coat=0):
    if name in M: return M[name]
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n.get('Principled BSDF')
    b.inputs['Base Color'].default_value=srgb(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior; b.inputs['Coat Weight'].default_value=coat
    tc=n.new('ShaderNodeTexCoord')
    if var:   # (scale, colour2, detail[, stretch])
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=var[0]; t.inputs['Detail'].default_value=var[2]; t.inputs['Roughness'].default_value=.6
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=var[3] if len(var)>3 else (1,1,1)
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68
        r.color_ramp.elements[0].color=srgb(col); r.color_ramp.elements[1].color=srgb(var[1])
        l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],t.inputs['Vector']); l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    if bump:  # list of (type, scale, strength, distance)
        prev=None
        for k,s,st,di in bump:
            if k=='weave':
                w1=n.new('ShaderNodeTexWave'); w1.bands_direction='X'; w2=n.new('ShaderNodeTexWave'); w2.bands_direction='Y'; w3=n.new('ShaderNodeTexWave'); w3.bands_direction='Z'
                for w in(w1,w2,w3): w.inputs['Scale'].default_value=s; l.new(tc.outputs['Object'],w.inputs['Vector'])
                a=n.new('ShaderNodeMath'); a.operation='ADD'; a2=n.new('ShaderNodeMath'); a2.operation='ADD'
                l.new(w1.outputs[1],a.inputs[0]); l.new(w2.outputs[1],a.inputs[1]); l.new(a.outputs[0],a2.inputs[0]); l.new(w3.outputs[1],a2.inputs[1]); o=a2.outputs[0]
            else:
                t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=6; l.new(tc.outputs['Object'],t.inputs['Vector']); o=t.outputs[0]
            bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=di; l.new(o,bp.inputs['Height'])
            if prev: l.new(prev.outputs[0],bp.inputs['Normal'])
            prev=bp
        l.new(prev.outputs[0],b.inputs['Normal'])
    M[name]=m; return m
def mats():
    fab=[('weave',420,.22,.0006),('n',7,.35,.012),('n',60,.12,.001)]
    mat('white','#f1eee8',.92,bump=fab,sheen=.25); mat('taupe','#a8967f',.92,bump=fab,sheen=.25,var=(30,'#9f8d76',4)); mat('taupe_pipe','#8f7e69',.9); mat('white_pipe','#e6e2da',.9)
    mat('navyfab','#131f3c',.95,bump=fab,sheen=.04); mat('navy_pipe','#101a33',.95)
    mat('navyrope','#0f1931',.62,bump=[('n',900,.3,.0004)]); mat('beigerope','#a9916c',.68,bump=[('n',900,.3,.0004)],var=(40,'#9a835f',3))
    mat('steel','#e3e0da',.13,1); mat('black','#15151a',.5)
    mat('teak','#b27843',.45,var=(9,'#8f5a2d',8,(1.2,14,14)),bump=[('n',90,.1,.0008)]); mat('wmetal','#f3f3f1',.32)
    mat('brass','#c79a4b',.2,1,bump=[('n',14,.05,.002)]); mat('ceramic','#f6f2ea',.12,coat=.5); mat('date','#4a2512',.28,var=(40,'#2f1509',3)); mat('coffee','#5a3517',.05)
    mat('bark','#7a6a57',.95,bump=[('n',26,.9,.01),('n',90,.5,.003)],var=(14,'#54483a',5)); mat('soil','#5b4a3a',1,bump=[('n',60,1,.01)])
    mat('stonepot','#d9cdb9',.85,bump=[('n',30,.25,.004),('n',200,.2,.001)],var=(5,'#cbbda6',6))
    mat('plaster','#eadfcd',.95,bump=[('n',2.2,.16,.03),('n',45,.12,.003),('n',260,.1,.0008)],var=(1.1,'#e0d2bb',7))
    mat('cream','#efe6d6',.95,bump=[('n',2.6,.12,.03),('n',60,.1,.002)],var=(.9,'#e8dcc7',6))
    mat('wood','#8a6b4c',.6,var=(4,'#6b5038',8,(1,14,14)),bump=[('n',70,.12,.001)]); mat('dark','#2a2622',.6); mat('paper','#f4efe4',.9); mat('print','#5a5148',.9)
    # glass: thin, clear, lets the sun through
    m=D.materials.new('glass'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputMaterial'); mx=n.new('ShaderNodeMixShader'); fr=n.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.5; tr=n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.86,.94,.92,1); gl=n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.02
    l.new(fr.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(gl.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); M['glass']=m
    # leaves
    m=D.materials.new('leaf'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; out=n['Material Output']
    oi=n.new('ShaderNodeAttribute'); oi.attribute_name='tint'; r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb('#4a5a30'); r.color_ramp.elements[1].color=srgb('#7f8f5e'); l.new(oi.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.5
    t=n.new('ShaderNodeBsdfTranslucent'); l.new(r.outputs[0],t.inputs[0]); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.3; l.new(b.outputs[0],mx.inputs[1]); l.new(t.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],out.inputs[0]); M['leaf']=m
    m=m.copy(); m.name='palm'; r=[x for x in m.node_tree.nodes if x.type=='VALTORGB'][0]; r.color_ramp.elements[0].color=srgb('#4c6a34'); r.color_ramp.elements[1].color=srgb('#8aa055'); M['palm']=m
    m=m.copy(); m.name='grass'; r=[x for x in m.node_tree.nodes if x.type=='VALTORGB'][0]; r.color_ramp.elements[0].color=srgb('#a99c63'); r.color_ramp.elements[1].color=srgb('#d9cc97'); M['grass']=m
# ---------- meshes
def obj(name,verts,faces,m,smooth=True,par=None,attr=None):
    me=D.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if attr: a=me.attributes.new('tint','FLOAT','POINT'); a.data.foreach_set('value',attr)
    o=D.objects.new(name,me); me.materials.append(M[m]); C.scene.collection.objects.link(o)
    if par: o.parent=par
    return o
def group(loc=(0,0,0),rot=0):
    e=D.objects.new('g',None); C.scene.collection.objects.link(e); e.location=loc; e.rotation_euler[2]=math.radians(rot); return e
def frame(d):
    d=d.normalized(); a=Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0)); u=d.cross(a).normalized(); return u,d.cross(u).normalized()
def lathe_path(pts,rad,m,par=None,seg=24,cap=True,close=False):
    """sweep circle along points with radius list"""
    V=[];F=[];n=len(pts); pu=None
    for i,p in enumerate(pts):
        a=pts[(i-1)%n] if(close or i>0) else p; b=pts[(i+1)%n] if(close or i<n-1) else p; d=(b-a)
        if pu is None: u,v=frame(d)
        else: d=d.normalized(); u=(pu-d*pu.dot(d)).normalized(); v=d.cross(u)
        pu=u
        for k in range(seg):
            t=2*math.pi*k/seg; V.append(p+(u*math.cos(t)+v*math.sin(t))*rad[i])
    for i in range(n if close else n-1):
        j=(i+1)%n
        for k in range(seg): q=(k+1)%seg; F.append((i*seg+k,i*seg+q,j*seg+q,j*seg+k))
    if cap and not close: F.append(tuple(range(seg))[::-1]); F.append(tuple(range((n-1)*seg,n*seg)))
    return obj('t',V,F,m,par=par)
def rope(p,q,r,m,par=None,r2=None,pitch=.0078):
    p,q=Vector(p),Vector(q); L=(q-p).length; k=max(2,round(L/pitch)); r2=r if r2 is None else r2; pts=[];rad=[]
    for i in range(k*5+1):
        t=i/(k*5); w=abs(math.sin(math.pi*i/5)); pts.append(p.lerp(q,t)); rad.append(r+(r2-r)*t-.0022+.0030*w**.55)
    return lathe_path(pts,rad,m,par,seg=22)
def rod(p,q,r,m='steel',par=None,r2=None,seg=28,b=.0015):
    p,q=Vector(p),Vector(q); r2=r if r2 is None else r2; d=(q-p).normalized(); 
    return lathe_path([p,p+d*b*.4,p+d*b,q-d*b,q-d*b*.4,q],[r-b,r-b*.3,r,r2,r2-b*.3,r2-b],m,par,seg)
def ball(p,r,m='steel',par=None,s=(1,1,1)):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=16,radius=r); me=D.meshes.new('b'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(M[m]); o=D.objects.new('b',me); C.scene.collection.objects.link(o); o.location=p; o.scale=s; o.parent=par; return o
def box(c,s,m,par=None,b=.003,rot=(0,0,0),seg=3):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if b: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=seg,profile=.5,affect='EDGES')
    me=D.meshes.new('x'); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.6) if hasattr(me,'set_sharp_from_angle') else None
    o=D.objects.new('x',me); C.scene.collection.objects.link(o); o.location=c; o.rotation_euler=[math.radians(a) for a in rot]; o.parent=par; return o
def bar(p,q,w,t,m,par=None,side=(1,0,0),b=.002):
    """flat bar p to q; w along side, t across"""
    p,q=Vector(p),Vector(q); d=(q-p); L=d.length; z=d.normalized(); x=Vector(side); x=(x-z*x.dot(z)).normalized(); y=z.cross(x)
    o=box((0,0,0),(w,t,L),m,None,b); o.matrix_world=Matrix.Translation((p+q)/2)@Matrix((x,y,z)).transposed().to_4x4(); mw=o.matrix_world.copy(); o.parent=par; o.matrix_local=mw; return o
def rrect(w,d,r,n=10):
    P=[]
    for cx,cy,a in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n); P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
def cushion(c,w,d,h,m,par=None,r=.035,bul=.018,seed=0,shape=None,pipe=True,rot=None):
    """seat pad: box w*d*h with soft crown, piping round both edges. shape(x,y,z)->xyz bends it after"""
    N=26; V={}; vs=[]; F=[]; co=Vector((seed*3.1,seed*1.7,0))
    def P(u,v,wz): # on unit cube surface -> rounded box
        p=Vector((u*w/2,v*d/2,wz*h/2)); e=.024; q=Vector([max(-a+e,min(a-e,x)) for x,a in zip(p,(w/2,d/2,h/2))]); n=(p-q); n=n.normalized() if n.length>1e-6 else Vector((0,0,0)); s=q+n*e
        cr=(1-abs(u)**3.2)*(1-abs(v)**3.2)
        if wz>.999: s.z+=bul*cr
        if wz<-.999: s.z-=bul*.35*cr
        if abs(u)>.999: s.x+=math.copysign(.006,u)*(1-v*v)*(1-wz*wz)
        if abs(v)>.999: s.y+=math.copysign(.008,v)*(1-u*u)*(1-wz*wz)
        s+=(p-q).normalized()*0 if n.length<1e-6 else n*0
        nn=noise.noise(Vector((s.x*5,s.y*5,s.z*5))+co); s.z+=.0045*nn*cr; 
        # soft pull lines near the edges
        k=max(abs(u),abs(v))**8; s.z+=.0022*k*(1 if wz>0 else 0)*noise.noise(Vector((s.x*26,s.y*26,0))+co)
        return s
    def vid(p):
        k=(round(p.x,5),round(p.y,5),round(p.z,5))
        if k not in V: V[k]=len(vs); vs.append(p)
        return V[k]
    g=[-1+2*i/N for i in range(N+1)]; g=[math.copysign(1-(1-abs(x))**1.0,x) for x in g]; gz=[-1+2*i/8 for i in range(9)]
    # add tight rows by the edge so the rounding reads
    def tight(g,L): e=.05/L; return sorted(set([-1,1]+[-1+e*.25,-1+e*.5,-1+e,1-e,1-e*.5,1-e*.25]+[x for x in g if abs(x)<1-e*1.2]))
    gx,gy,gz=tight(g,w),tight(g,d),tight(gz,h)
    def face(A,B,f,fl):
        ids=[[vid(P(*f(a,b))) for b in B] for a in A]
        for i in range(len(A)-1):
            for j in range(len(B)-1):
                q=(ids[i][j],ids[i+1][j],ids[i+1][j+1],ids[i][j+1]); F.append(q if fl else q[::-1])
    face(gx,gy,lambda a,b:(a,b,1),1); face(gx,gy,lambda a,b:(a,b,-1),0); face(gx,gz,lambda a,b:(a,-1,b),1); face(gx,gz,lambda a,b:(a,1,b),0); face(gy,gz,lambda a,b:(1,a,b),1); face(gy,gz,lambda a,b:(-1,a,b),0)
    sh=shape or (lambda p:p); vs=[sh(p) for p in vs]
    g=group(c); g.parent=par
    if rot: g.rotation_euler=[math.radians(a) for a in rot]
    obj('cush',vs,F,m,par=g)
    if pipe:
        for z in (h/2-.007,-h/2+.007):
            lp=[]
            for x,y in rrect(w-.008,d-.008,.03):
                lp.append(sh(Vector((x,y,z))))
            dense=[]
            for i,p in enumerate(lp):
                q=lp[(i+1)%len(lp)]; k=max(1,int((q-p).length/.03)); dense+=[p.lerp(q,j/k) for j in range(k)]
            lathe_path(dense,[.0042]*len(dense),{'white':'white_pipe','taupe':'taupe_pipe','navyfab':'navy_pipe'}.get(m,m),g,seg=8,close=True)
    return g
def pillow(c,s,m,par=None,rot=(0,0,0),th=.15,seed=0,img=None):
    N=36; V=[];F=[];co=Vector((seed*5.3,2,seed)); uv=[]
    for sd in(1,-1):
        for i in range(N+1):
            for j in range(N+1):
                u,v=-1+2*i/N,-1+2*j/N; k=max(0,(1-u**4)*(1-v**4))**.62
                sq=1-.075*(1-u*u)*abs(v)**3; sr=1-.075*(1-v*v)*abs(u)**3 # sides curve in, corners stay out
                x,y=u*s/2*sr,v*s/2*sq
                z=sd*(th/2*k+.004*noise.noise(Vector((x*9,y*9,sd))+co)*(1-k*.5)*(k>0)-.012*k*max(0,1-((u*.9)**2+(v-.75)**2*5)))
                V.append(Vector((x,y,z))); uv.append((i/N,j/N))
    n=(N+1)**2
    for i in range(N):
        for j in range(N):
            a=i*(N+1)+j; q=(a,a+N+1,a+N+2,a+1); F.append(q); F.append(tuple(x+n for x in q[::-1]))
    mm=m
    if img:
        mm='img:'+img
        if mm not in M:
            mt=mat(mm,'#ffffff',.92,bump=[('weave',420,.2,.0006),('n',9,.25,.008)],sheen=.2); t=mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image=D.images.load(img); mt.node_tree.links.new(t.outputs[0],mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    o=obj('pil',V,F,mm,par=par); ul=o.data.uv_layers.new(name='uv')
    for lp in o.data.loops: ul.data[lp.index].uv=uv[lp.vertex_index]
    md=o.modifiers.new('w','WELD'); md.merge_threshold=.0004
    o.location=c; o.rotation_euler=[math.radians(a) for a in rot]
    P=[V[i*(N+1)] for i in range(N)]+[V[N*(N+1)+j] for j in range(N)]+[V[(N-i)*(N+1)+N] for i in range(N)]+[V[N-j] for j in range(N)]
    lathe_path([Vector((p.x,p.y,0)) for p in P],[.0035]*len(P),'navy_pipe' if (m=='navyfab') else 'white_pipe',o,seg=6,close=True); return o
# ---------- the pieces, in the client's measurements
def marina_frame(W,Dp,g,rp,mid):
    x,y=W/2-.028,Dp/2-.028; r=.0235; zr=.262; za=.60
    for sx in(-1,1):
        for sy in(-1,1):
            X,Y=sx*x,sy*y
            rod((X,Y,.004),(X,Y,.05),.0145,par=g,r2=.0165); rod((X,Y,0),(X,Y,.005),.012,'black',g)
            rope((X,Y,.05),(X,Y,zr-.045),.0165,rp,g,r2=.0225); rod((X,Y,zr-.047),(X,Y,zr+.075),r+.0022,par=g)
            rope((X,Y,zr+.075),(X,Y,za-.10),r-.001,rp,g); rod((X,Y,za-.10),(X,Y,za),r+.0022,par=g); ball((X,Y,za),r+.0022,par=g)
            rod((X,Y,za),(X,Y-sy*.075,za),r+.0022,par=g); rod((X,Y,zr),(X,Y-sy*.075,zr),r+.0014,par=g); rod((X,Y,zr),(X-sx*.075,Y,zr),r+.0014,par=g)
        rope((sx*x,-y+.075,za),(sx*x,y-.075,za),r-.001,rp,g); rope((sx*x,-y+.075,zr),(sx*x,y-.075,zr),r-.001,rp,g)
    for sy in(-1,1):
        seg=[(-x+.075,x-.075)] if not mid else [(-x+.075,-.05),(.05,x-.075)]
        for a,b in seg: rope((a,sy*y,zr),(b,sy*y,zr),r-.001,rp,g)
        if mid:
            rod((-.05,sy*y,zr),(.05,sy*y,zr),r+.0022,par=g); rod((0,sy*y,zr),(0,sy*y,zr-.05),r+.001,par=g); rope((0,sy*y,.05),(0,sy*y,zr-.05),.0165,rp,g,r2=.0215); rod((0,sy*y,0),(0,sy*y,.05),.0145,par=g,r2=.0165)
    box((0,0,zr+.004),(W-.10,Dp-.10,.012),'dark',g,.002)
def marina(W,n,fab,rp,loc,rot):
    g=group(loc,rot); Dp=.80; marina_frame(W,Dp,g,rp,n>1); iw=W-.125; w=iw/n
    for i in range(n):
        cx=-iw/2+w*(i+.5); cushion((cx,-.075,.352),w-.004,.645,.135,fab,g,seed=i+W)
        H=.52
        def sh(p,H=H):
            t=(p.z+H/2)/H; k=1-.42*max(0,t)**1.4
            y=(p.y-.09)*k+.09 if True else p.y
            return Vector((p.x,y,p.z))
        o=cushion((cx,.245,.535),w-.004,.20,H,fab,g,seed=i+9+W,bul=.012,shape=sh)
    return g
def lattice(L,Wd,z,m,g,step=.047):
    r=.0034
    for ax,(A,B) in enumerate(((L,Wd),(Wd,L))):
        k=int(B/step)
        for i in range(1,k):
            o=-B/2+B*i/k; pts=[]; n=int(A/.006)
            for j in range(n+1):
                t=-A/2+A*j/n; s=.0085*math.sin(t/step*math.pi+(i%2)*math.pi); zz=z+.0028*math.cos(t/step*math.pi+(i+ax)*math.pi)
                pts.append(Vector((t,o+s,zz)) if ax==0 else Vector((o+s,t,zz)))
            lathe_path(pts,[r]*len(pts),m,g,seg=7)
def coffee(loc,rot,rp='navyrope'):
    g=group(loc,rot); L,W,H=1.2,.7,.35; x,y=L/2-.02,W/2-.02; r=.0185; z=H-.022
    for sx in(-1,1):
        for sy in(-1,1):
            X,Y=sx*x,sy*y; rod((X,Y,.004),(X,Y,.045),.0125,par=g,r2=.014); rod((X,Y,0),(X,Y,.004),.011,'black',g); rope((X,Y,.045),(X,Y,z-.085),.014,rp,g,r2=.018); rod((X,Y,z-.085),(X,Y,z),r+.002,par=g); ball((X,Y,z),r+.002,par=g)
            rod((X,Y,z),(X-sx*.085,Y,z),r+.002,par=g); rod((X,Y,z),(X,Y-sy*.085,z),r+.002,par=g)
        rope((sx*x,-y+.085,z),(sx*x,y-.085,z),r,rp,g)
    for sy in(-1,1): rope((-x+.085,sy*y,z),(x-.085,sy*y,z),r,rp,g)
    lattice(L-.075,W-.075,z-.004,rp,g); box((0,0,H-.001),(L-.055,W-.055,.008),'glass',g,.002); g['top']=H+.003; return g
def sidetable(loc,rot=0,rp='navyrope'):
    g=group(loc,rot); H=.45; Rr=.225; n=int(2*math.pi*Rr/.0078); pts=[];rad=[]
    for i in range(n*5): t=2*math.pi*i/(n*5); pts.append(Vector((Rr*math.cos(t),Rr*math.sin(t),H-.028))); rad.append(.0215+.003*abs(math.sin(math.pi*i/5))**.55)
    lathe_path(pts,rad,rp,g,seg=20,close=True)
    for k in range(4):
        a=math.radians(45+90*k); c,s=math.cos(a),math.sin(a); f=lambda t:Vector((c*(.135+(.215-.135)*t),s*(.135+(.215-.135)*t),(H-.045)*(1-t)))
        rod(f(0),f(.12),.0185,par=g); rope(f(.12),f(.91),.0165,rp,g,r2=.0135); rod(f(.91),f(.995),.0135,par=g,r2=.0115); rod(f(.995),f(1),.0105,'black',g)
        b=[Vector(((Rr)*math.cos(a+t),(Rr)*math.sin(a+t),H-.028)) for t in(-.11,-.055,0,.055,.11)]; lathe_path(b,[.0247]*5,'steel',g,seg=20)
    for z,rr in((.325,.150),(.268,.160)): lathe_path([Vector((rr*math.cos(t*math.pi/60),rr*math.sin(t*math.pi/60),z)) for t in range(120)],[.006]*120,'steel',g,seg=10,close=True)
    lattice2=[]; st=.03
    for ax in(0,1):
        for i in range(-7,8):
            o=i*st; h=math.sqrt(max(0,.21**2-o*o)); pts=[]
            for j in range(41): t=-h+2*h*j/40; s=.004*math.sin(t/st*math.pi+i*math.pi); pts.append(Vector((t,o+s,H-.02)) if ax==0 else Vector((o+s,t,H-.017)))
            lathe_path(pts,[.0033]*41,rp,g,seg=6)
    # glass disc
    V=[];F=[]
    for z in(H-.008,H-.001): V+=[Vector((.218*math.cos(2*math.pi*i/96),.218*math.sin(2*math.pi*i/96),z)) for i in range(96)]
    F=[tuple(range(96))[::-1],tuple(range(96,192))]+[(i,(i+1)%96,96+(i+1)%96,96+i) for i in range(96)]; obj('disc',V,F,'glass',smooth=False,par=g); return g
def california(loc,rot,fab='white',met='wmetal'):
    g=group(loc,rot); W=.73; x=W/2-.012; za=.56; zs=.27
    for s in(-1,1):
        X=s*x
        bar((X,-.44,0),(X,-.335,za),.022,.042,met,g); bar((X,.45,0),(X,.325,za),.022,.042,met,g); bar((X,-.352,za-.010),(X,.342,za-.010),.040,.020,met,g)
        for a,b in((-.44,0),(.45,0)): box((X,a,.003),(.026,.046,.006),'black',g,.001)
        # teak arm pad, slightly crowned
        V=[];n=20
        for i in range(n+1):
            t=i/n; y=-.30+.47*t; h=.004+.013*math.sin(math.pi*min(1,max(0,t)))**.6
            for xx,zz in((-.024,0),(-.024,h*.7),(-.018,h),(.018,h),(.024,h*.7),(.024,0)): V.append(Vector((X+xx,y,za+zz)))
        F=[(i*6+k,i*6+k+1,i*6+k+7,i*6+k+6) for i in range(n) for k in range(5)]+[(0,5,4,3,2,1),(n*6,n*6+1,n*6+2,n*6+3,n*6+4,n*6+5)]; obj('pad',V,F,'teak',par=g)
        bar((X-s*.002,-.375,zs),(X-s*.002,.40,zs-.03),.026,.075,'teak',g)
    box((0,-.37,zs),(W-.03,.022,.045),met,g); box((0,.36,zs-.02),(W-.03,.022,.05),met,g); box((0,-.01,zs+.012),(W-.06,.70,.012),'dark',g)
    box((0,.375,.60),(W-.08,.022,.075),'teak',g,rot=(-14,0,0)); 
    for i in range(22): xx=-.31+.62*i/21; rod((xx,.352,zs),(xx,.372,.60),.0028,'dark',g,seg=8)
    cushion((0,-.055,.352),W-.065,.63,.135,fab,g,seed=3)
    cushion((0,.265,.575),W-.065,.155,.45,fab,g,seed=5,bul=.012,rot=(-13,0,0)); return g
# ---------- small things
def lathe(prof,m,loc,par=None,seg=48,scale=1):
    V=[];F=[]
    for r,z in prof: V+=[Vector((r*scale*math.cos(2*math.pi*i/seg),r*scale*math.sin(2*math.pi*i/seg),z*scale)) for i in range(seg)]
    for i in range(len(prof)-1):
        for k in range(seg): q=(k+1)%seg; F.append((i*seg+k,i*seg+q,(i+1)*seg+q,(i+1)*seg+k))
    o=obj('l',V,F,m,par=par); o.location=loc; return o
def smooth(pts,k=8):
    out=[]; n=len(pts)
    for i in range(n-1):
        p0,p1,p2,p3=[Vector(pts[max(0,min(n-1,j))]) for j in(i-1,i,i+1,i+2)]
        for j in range(k): t=j/k; out.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return out+[Vector(pts[-1])]
def dallah(loc,rot=0,s=1,par=None):
    g=group(loc,rot); g.scale=(s,)*3; g.parent=par
    prof=[(p.x,p.y) for p in smooth([(0,0,0),(.052,0,0),(.056,.004,0),(.050,.012,0),(.064,.035,0),(.071,.062,0),(.062,.092,0),(.040,.118,0),(.031,.138,0),(.036,.158,0),(.043,.168,0)])]
    lathe(prof,'brass',(0,0,0),g); lid=[(p.x,p.y) for p in smooth([(.045,.167,0),(.044,.172,0),(.032,.188,0),(.014,.206,0),(.007,.216,0),(.005,.226,0),(.009,.234,0),(.006,.243,0),(0.0005,.252,0)])]; lathe(lid,'brass',(0,0,0),g)
    pts=smooth([(.050,0,.085),(.085,0,.100),(.112,0,.128),(.140,0,.142),(.158,0,.132)]); lathe_path(pts,[.019-.013*(i/(len(pts)-1))**.7 for i in range(len(pts))],'brass',g,seg=16)
    pts=smooth([(-.036,0,.150),(-.070,0,.165),(-.098,0,.140),(-.098,0,.090),(-.078,0,.055),(-.062,0,.045)]); lathe_path(pts,[.0062]*len(pts),'brass',g,seg=14); return g
def cup(loc,par=None):
    prof=[(p.x,p.y) for p in smooth([(0.0005,.002,0),(.016,.0,0),(.018,.004,0),(.026,.020,0),(.031,.045,0),(.0335,.052,0),(.0315,.052,0),(.028,.040,0),(.022,.018,0),(.0005,.010,0)])]; lathe(prof,'ceramic',loc,par,32); lathe([(.0005,.036),(.0275,.036)],'coffee',loc,par,32)
    lathe_path([Vector(loc)+Vector((.0325*math.cos(t*math.pi/24),.0325*math.sin(t*math.pi/24),.0523)) for t in range(48)],[.0011]*48,'brass',par,seg=6,close=True)
def dates(loc,par=None,n=26):
    prof=[(p.x,p.y) for p in smooth([(.0005,.004,0),(.035,0,0),(.040,.006,0),(.075,.022,0),(.098,.046,0),(.101,.049,0),(.096,.048,0),(.070,.028,0),(.0005,.014,0)])]; lathe(prof,'ceramic',loc,par)
    for i in range(n):
        a=R.random()*6.28; r=.066*math.sqrt(R.random()); z=.034+.030*(1-(r/.07)**2)*R.random()+.006
        o=ball(Vector(loc)+Vector((r*math.cos(a),r*math.sin(a),z)),.0115,'date',par,(1.75,1,.95)); o.rotation_euler=(R.uniform(-.4,.4),R.uniform(-.5,.5),R.random()*6)
def tray(loc,r=.17,par=None): lathe([(.0005,.004),(r-.01,.004),(r,.012),(r+.004,.016),(r+.005,.013),(r-.006,0),(.0005,0)],'brass',loc,par,72)
def book(loc,rot=0,par=None):
    g=group(loc,rot); g.parent=par
    for s in(-1,1):
        V=[];F=[];n=14
        for i in range(n+1):
            t=i/n; x=s*(.002+.105*t); z=.004+.014*math.sin(math.pi*min(1,t*1.05))**.8*(1-.55*t)
            V+=[Vector((x,-.075,z)),Vector((x,.075,z)),Vector((x,-.075,.001)),Vector((x,.075,.001))]
        for i in range(n): a=i*4; F+=[(a,a+4,a+5,a+1),(a+2,a+3,a+7,a+6),(a,a+2,a+6,a+4),(a+1,a+5,a+7,a+3)]
        obj('bk',V,F,'paper',par=g)
        for k in range(11): box((s*.055,.055-.011*k,.0147 if k else .0147),(.07 if k%4 else .05,.0012,.0004),'print',g,0)
# ---------- plants
def leafmesh(name,items,L,Wd,m,fold=.12):
    V=[];F=[];A=[]
    prof=[(0,.05),(.18,.6),(.45,1),(.72,.75),(1,.02)]
    for p,d,up,s in items:
        d=d.normalized(); x=d.cross(up); x=x.normalized() if x.length>1e-4 else Vector((1,0,0)); n=x.cross(d); b=len(V); t0=R.random()
        for t,w in prof:
            c=p+d*L*s*t-n*L*s*.12*t*t
            V+=[c-x*Wd*s*w/2+n*Wd*fold*w,c,c+x*Wd*s*w/2+n*Wd*fold*w]; A+=[t0]*3
        for i in range(4):
            a=b+i*3; F+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
    return obj(name,V,F,m,attr=A)
def olive(loc,h=2.3,spread=.85,dens=1.0,seed=1,trunk=.9):
    rr=random.Random(seed); items=[]; loc=Vector(loc)
    def grow(p,d,L,r,lv):
        n=7; pts=[p];rad=[r]; dd=d.normalized()
        for i in range(n):
            dd=(dd+Vector((rr.uniform(-1,1),rr.uniform(-1,1),rr.uniform(-.6,.8)))*(.22 if lv else .16)).normalized(); p=p+dd*L/n; pts.append(p); rad.append(r*(1-.62*(i+1)/n))
        lathe_path(pts,rad,'bark',seg=12 if lv<2 else 6)
        if lv>=2:
            for q in range(int((26 if lv==3 else 12)*dens)):
                t=rr.uniform(.12,1)*n; i=min(n-1,int(t)); b=pts[i].lerp(pts[i+1],t-i); ax=(pts[i+1]-pts[i]).normalized(); a=Vector((rr.uniform(-1,1),rr.uniform(-1,1),rr.uniform(-.6,1))).normalized(); items.append((b,(ax*.55+a).normalized(),Vector((rr.uniform(-.4,.4),rr.uniform(-.4,.4),1)),rr.uniform(.7,1.2)))
        if lv<3:
            k=[5,5,6][lv]
            for q in range(k):
                i=rr.randint(3 if lv==0 else 2,n); a=6.283*(q/k)+rr.uniform(-.5,.5); out=Vector((math.cos(a),math.sin(a),rr.uniform(.25,1.0))); grow(pts[i],(dd*.35+out).normalized(),L*[spread,.68,.55][lv]*rr.uniform(.8,1.15),rad[i]*.68,lv+1)
    grow(loc,Vector((.06,0,1)),h*trunk*.5,.045*h/2.2,0); leafmesh('olive',items,.062,.0145,'leaf'); return items
def pot(loc,r=.27,h=.46,m='stonepot'):
    prof=[(p.x,p.y) for p in smooth([(.0005,0,0),(r*.72,0,0),(r*.80,.012,0),(r*.93,h*.4,0),(r,h*.85,0),(r*1.03,h*.97,0),(r*1.02,h,0),(r*.93,h,0),(r*.90,h*.93,0)],6)]; lathe(prof,m,loc,None,64); o=lathe([(.0005,h*.92),(r*.92,h*.90)],'soil',loc,None,40)
def grass(loc,h=.7,n=170,sp=.2,seed=1,m='grass'):
    rr=random.Random(seed); V=[];F=[];A=[]
    for i in range(n):
        a=rr.random()*6.283; d=Vector((math.cos(a),math.sin(a),0)); o=Vector(loc)+d*sp*.35*rr.random(); L=h*rr.uniform(.6,1.1); ben=rr.uniform(.15,.75); x=Vector((-d.y,d.x,0)); b=len(V); t0=rr.random(); w=.0032
        for j in range(8): t=j/7; c=o+Vector((0,0,L*(t-.32*ben*t*t)))+d*L*ben*.62*t*t; ww=w*(1-t*.9); V+=[c-x*ww,c+x*ww]; A+=[t0,t0]
        for j in range(7): q=b+j*2; F.append((q,q+1,q+3,q+2))
    obj('grass',V,F,m,attr=A)
def palm(loc,h=2.6,n=17,L=1.7,seed=3):
    rr=random.Random(seed); loc=Vector(loc); pts=[];rad=[]; k=60
    for i in range(k+1): t=i/k; pts.append(loc+Vector((.12*t*t,0,h*t))); rad.append(.12-.03*t+.012*((i%4)/4))
    lathe_path(pts,rad,'bark',seg=18); top=pts[-1]; items=[]
    for i in range(n):
        a=6.283*i*.381966+rr.uniform(-.2,.2); el=rr.uniform(-.1,1.25); d=Vector((math.cos(a),math.sin(a),0)); P=[]; LL=L*rr.uniform(.8,1.1)
        for j in range(15): t=j/14; P.append(top+d*LL*t*math.cos(el*(1-t*.6))+Vector((0,0,LL*(math.sin(el)*t-.62*t*t))))
        lathe_path(P,[.011*(1-.85*j/14) for j in range(15)],'palm' if 0 else 'grass',seg=6)
        x=Vector((-d.y,d.x,0))
        for j in range(2*36):
            t=.12+.87*(j//2)/36; q=t*14; ii=min(13,int(q)); b=P[ii].lerp(P[ii+1],q-ii); ax=(P[ii+1]-P[ii]).normalized(); s=1 if j%2 else -1
            items.append((b,(ax*.8+x*s*.9+Vector((0,0,.35-.5*t))).normalized(),Vector((0,0,1)),(math.sin(math.pi*min(1,t*.9+.08))**.6)*rr.uniform(.85,1.1)))
    leafmesh('palmleaf',items,.40,.019,'palm',.25)
# ---------- set pieces
def floor(x0,x1,y0,y1,tw=1.2,td=.8,cols=('#e2d6c2','#dccfb9','#e7dccb','#d8cab3','#e4d8c5'),z=0):
    for i,c in enumerate(cols): mat('tile%d'%i,c,.62,bump=[('n',18,.12,.003),('n',170,.10,.0008)],var=(3.2,'#cfbfa5',8))
    mat('grout','#b9aa92',1); box(((x0+x1)/2,(y0+y1)/2,z-.03),(x1-x0,y1-y0,.05),'grout',None,0); G={}
    rr=random.Random(5); y=y0; k=0
    while y<y1:
        x=x0-(k%2)*tw/2
        while x<x1: o=box((x+tw/2,y+td/2,z-.012),(tw-.005,td-.005,.024),'tile%d'%rr.randrange(len(cols)),None,.0022,(0,0,0),2); o.location.z+=rr.uniform(-.0006,.0006); x+=tw
        y+=td; k+=1
def rug(c,w,d,rot=0,col='#efe7d8',border='#16233f',bw=.05,in_=.09):
    mat('rug'+col,col,.98,bump=[('weave',70,.8,.004),('n',40,.3,.004)],sheen=.3,var=(12,'#e4d9c5',4)); mat('rugb'+str(border),border or '#ffffff',.98,bump=[('weave',70,.8,.004)],sheen=.3); g=group(c,rot)
    box((0,0,.005),(w,d,.011),'rug'+col,g,.004)
    if border:
        for s in(-1,1): box((0,s*(d/2-in_),.0058),(w-2*in_+bw,bw,.0108),'rugb'+str(border),g,.0008); box((s*(w/2-in_),0,.0058),(bw,d-2*in_-bw,.0108),'rugb'+str(border),g,.0008)
    rr=random.Random(2)
    for s in(-1,1): # fringe
        for i in range(int(d/.013)): y=-d/2+.006+i*.013; p=[Vector((s*w/2,y,.007)),Vector((s*(w/2+.025),y+rr.uniform(-.003,.003),.006)),Vector((s*(w/2+.055),y+rr.uniform(-.007,.007),.003))]; lathe_path(p,[.0024,.0022,.0014],'rug'+col,g,seg=5)
def wall_arch(x0,x1,y,H,arches,m='plaster',th=.35):
    """wall in the xz plane whose face is at y, with arched openings (cx,width,spring height,sill)"""
    bm=bmesh.new()
    def loop(P): vs=[bm.verts.new((a,0,b)) for a,b in P]; return [bm.edges.new((vs[i],vs[(i+1)%len(vs)])) for i in range(len(vs))]
    E=loop([(x0,0),(x1,0),(x1,H),(x0,H)])
    for cx,w,sp,si in arches: E+=loop([(cx-w/2,si),(cx+w/2,si)]+[(cx+w/2*math.cos(t*math.pi/40),sp+w/2*math.sin(t*math.pi/40)) for t in range(41)])
    r=bmesh.ops.triangle_fill(bm,use_beauty=True,use_dissolve=False,edges=E); fs=[f for f in r['geom'] if isinstance(f,bmesh.types.BMFace)]
    ex=bmesh.ops.extrude_face_region(bm,geom=fs); bmesh.ops.translate(bm,vec=(0,th,0),verts=[v for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=D.meshes.new('wall'); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); o=D.objects.new('wall',me); C.scene.collection.objects.link(o); o.location=(0,y,0); return o
def lantern(loc,s=1):
    g=group(loc); g.scale=(s,)*3
    for z in(0,.30): box((0,0,z+.008),(.17,.17,.016),'brass',g,.003)
    for a in(-1,1):
        for b in(-1,1): box((a*.075,b*.075,.155),(.010,.010,.29),'brass',g,.001)
    lathe([(.10,.316),(.03,.375),(.0005,.38)],'brass',(0,0,0),g,4); lathe_path([Vector((.035*math.cos(t),0,.41+.035*math.sin(t))) for t in [6.283*i/30 for i in range(30)]],[.004]*30,'brass',g,seg=8,close=True)
    for a in((1,0),(0,1),(-1,0),(0,-1)): box((a[0]*.074,a[1]*.074,.155),(.002 if a[0] else .14,.002 if a[1] else .14,.28),'glass',g,0)
    lathe([(.0005,.016),(.03,.016),(.03,.12),(.0005,.12)],'ceramic',(0,0,0),g,32)
    if 'flame' not in M:
        m=D.materials.new('flame'); m.use_nodes=True; n=m.node_tree.nodes; e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.55,.2,1); e.inputs[1].default_value=60; m.node_tree.links.new(e.outputs[0],n['Material Output'].inputs[0]); M['flame']=m
    ball((0,0,.14),.007,'flame',g,(1,1,2.2)); L=D.lights.new('c','POINT'); L.energy=3; L.color=(1,.62,.3); L.shadow_soft_size=.03; o=D.objects.new('c',L); C.scene.collection.objects.link(o); o.location=(0,0,.17); o.parent=g
def light(el,az,sun=4.0,sky=.35,warm=(1,.86,.68),ang=1.2,skycol=('#dfeaf6','#f7ead8')):
    """az: where the sun stands, degrees from +x"""
    L=D.lights.new('sun','SUN'); L.energy=sun; L.color=warm; L.angle=math.radians(ang); o=D.objects.new('sun',L); C.scene.collection.objects.link(o)
    d=Vector((math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    w=D.worlds.new('w'); C.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n['Background']; bg.inputs[1].default_value=sky
    tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.0; e[0].color=srgb(skycol[1]); e[1].position=.55; e[1].color=srgb(skycol[0])
    l.new(tc.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs[2],r.inputs[0]); l.new(r.outputs[0],bg.inputs[0])
def camera(p,t,lens,w,h,shift=(0,0),f=0,focus=None):
    c=D.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=D.objects.new('c',c); C.scene.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); C.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or t)-Vector(p)).length
    C.scene.render.resolution_x=w; C.scene.render.resolution_y=h; return o
def shoot(path,samples,pct=100,exp=0):
    s=C.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=8; c.diffuse_bounces=4; c.glossy_bounces=4; c.transparent_max_bounces=16; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=exp; s.render.resolution_percentage=pct; s.render.image_settings.file_format='PNG'; s.render.filepath=path; s.render.use_persistent_data=True
    bpy.ops.render.render(write_still=True)
