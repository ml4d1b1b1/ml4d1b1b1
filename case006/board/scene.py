# v/bin/python board/scene.py <kadar> <sirina> <visina> <uzorci> <izlaz.png>
import bpy,json,math,random,sys,os
from mathutils import Vector
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));L=json.load(open(R+'/board/layout.json'));T=R+'/board/tex/'
shot,W,H,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(6)
def hx(h):
    f=lambda v:v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(1,3,5))+(1,)
def mat(n,col=None,rough=.7,metal=0,img=None,noise=None,bump=.0,scale=20):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];N=nt.nodes.new;K=nt.links.new
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if col:b.inputs['Base Color'].default_value=hx(col)
    if img:
        t=N('ShaderNodeTexImage');t.image=bpy.data.images.load(img);K(t.outputs[0],b.inputs['Base Color'])
    if noise or bump:
        c=N('ShaderNodeTexCoord');x=N('ShaderNodeTexNoise');x.inputs['Scale'].default_value=scale;x.inputs['Detail'].default_value=8;K(c.outputs['Object'],x.inputs['Vector'])
        if noise:
            r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.66
            r.color_ramp.elements[0].color=hx(noise[0]);r.color_ramp.elements[1].color=hx(noise[1]);K(x.outputs[0],r.inputs[0]);K(r.outputs[0],b.inputs['Base Color'])
        if bump:
            u=N('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.03;K(x.outputs[0],u.inputs['Height']);K(u.outputs[0],b.inputs['Normal'])
    return m
def add(me,name,m,loc=(0,0,0),smooth=False):
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);o.location=loc
    if m:me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def prim(op,m,smooth=True,**k):
    op(**k);o=bpy.context.object;o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
C=bpy.ops.mesh
# pluta: krupna zrna (voronoi) + sitan sum
cork=mat('pluta','#735237',.93);nt=cork.node_tree;N=nt.nodes.new;K=nt.links.new;b=nt.nodes['Principled BSDF']
co=N('ShaderNodeTexCoord');vo=N('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=9;no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=26;no.inputs['Detail'].default_value=9
mx=N('ShaderNodeVectorMath');mx.operation='ADD';sm=N('ShaderNodeVectorMath');sm.operation='SCALE';sm.inputs[3].default_value=.16
K(co.outputs['Object'],mx.inputs[0]);K(no.outputs['Color'],sm.inputs[0]);K(sm.outputs[0],mx.inputs[1]);K(co.outputs['Object'],no.inputs['Vector']);K(mx.outputs[0],vo.inputs['Vector'])
sp=N('ShaderNodeSeparateColor');K(vo.outputs['Color'],sp.inputs[0]);ad=N('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.45;K(sp.outputs[0],ad.inputs[0]);K(no.outputs[0],ad.inputs[2])
rp=N('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].position=.42;e[0].color=hx('#3a2414');e[1].position=1;e[1].color=hx('#94704b');q=e.new(.68);q.color=hx('#6b4b31');K(ad.outputs[0],rp.inputs[0]);K(rp.outputs[0],b.inputs['Base Color'])
bu=N('ShaderNodeBump');bu.inputs['Strength'].default_value=.7;bu.inputs['Distance'].default_value=.04;K(ad.outputs[0],bu.inputs['Height']);K(bu.outputs[0],b.inputs['Normal'])
pl=prim(C.primitive_plane_add,cork,False,size=1,location=(0,0,0));pl.scale=(10.4,17.2,1);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
wood=mat('drvo',None,.42,noise=('#1c110b','#493526'),bump=.35,scale=3)
for x,y,sx,sy in[(-5.5,0,.75,18.6),(5.5,0,.75,18.6),(0,8.95,10.3,.75),(0,-8.95,10.3,.75)]:
    o=prim(C.primitive_cube_add,wood,False,size=1,location=(x,y,.12));o.scale=(sx,sy,.7);md=o.modifiers.new('b','BEVEL');md.width=.07;md.segments=4
wall=mat('zid','#2b1d15',.9,bump=.3,scale=6);prim(C.primitive_plane_add,wall,False,size=60,location=(0,0,-.3))
# papiri: zakrivljena mreza, debljina, tanka sjenka
info={}
def paper(k,o):
    n,m=26,26;w,h=o['w'],o['h'];rnd=random.Random(k);cs=[rnd.uniform(.03,.13) for _ in range(4)];a=math.radians(o['r'])
    if k in('folder','portrait'):cs=[c*.35 for c in cs]
    vs=[];fs=[]
    def z(u,v):
        e=0
        for c,(cu,cv) in zip(cs,[(0,0),(1,0),(0,1),(1,1)]):
            d=max(0,1-math.hypot((u-cu)*1.5,(v-cv)*1.5));e+=c*d*d*2.0
        return o['z']+e+.006*math.sin(u*5+cs[0]*50)*math.sin(v*4)
    for j in range(m+1):
        for i in range(n+1):
            u,v=i/n,j/m;vs.append(((u-.5)*w,(v-.5)*h,z(u,v)))
    for j in range(m):
        for i in range(n):
            s=j*(n+1)+i;fs.append((s,s+1,s+n+2,s+n+1))
    me=bpy.data.meshes.new(k);me.from_pydata(vs,[],fs);uv=me.uv_layers.new()
    for l in me.loops:
        x,y,_=vs[l.vertex_index];uv.data[l.index].uv=(x/w+.5,y/h+.5)
    ob=add(me,k,mat(k,None,.33 if k in('portrait','cabin') else .82,img=T+k+'.png',bump=.12,scale=14),(o['x'],o['y'],0),True);ob.rotation_euler=(0,0,a)
    s=ob.modifiers.new('t','SOLIDIFY');s.thickness=.014;s.offset=-1
    PZ=L['pins'].get(k,[[k,0,1]])
    for nm,fx,fy in PZ:
     px,py=fx*(w/2-.14),fy*(h/2-.13)
     info[nm]=Vector((o['x']+px*math.cos(a)-py*math.sin(a),o['y']+px*math.sin(a)+py*math.cos(a),z(.5+px/w,.5+py/h)))
for k,o in L['papers'].items():paper(k,o)
brass=mat('mesing','#b08a50',.24,1,bump=.05,scale=30);steel=mat('celik','#9a948a',.3,1);iron=mat('gvozdje','#2a2622',.5,1)
def curve(pts,rad,m,name='k'):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_smooth=True;o=bpy.data.objects.new(name,c);sc.collection.objects.link(o);c.materials.append(m);return o
def pin(p):
    x,y,z=p
    prim(C.primitive_cylinder_add,steel,radius=.022,depth=.5,location=(x,y,z+.1))
    prim(C.primitive_cylinder_add,brass,radius=.075,depth=.05,location=(x,y,z+.2),vertices=40)
    prim(C.primitive_cylinder_add,brass,radius=.05,depth=.18,location=(x,y,z+.29),vertices=40)
    o=prim(C.primitive_uv_sphere_add,brass,radius=.115,location=(x,y,z+.41),segments=40,ring_count=20);o.scale.z=.42
# ogledalo: genericko rucno, mesingani obruc
mi=L['mirror'];r=mi['rad'];M=Vector((mi['x'],mi['y'],.1))
prim(C.primitive_cylinder_add,mat('staklo','#cfd2cc',.035,1),True,radius=r,depth=.04,location=M,vertices=96)
prim(C.primitive_torus_add,brass,major_radius=r+.03,minor_radius=.085,location=M+Vector((0,0,.03)),major_segments=96,minor_segments=20)
prim(C.primitive_torus_add,brass,major_radius=.12,minor_radius=.026,location=M+Vector((0,r+.2,.0)))
info['mirror']=M+Vector((0,r+.2,-.02))
# tri caure, stegnute zicom na karton
o=L['papers']['shots'];case=mat('caura','#a7824a',.2,1,bump=.08,scale=9)
prof=[(0,0),(.155,0),(.165,.02),(.165,.06),(.13,.08),(.13,.11),(.148,.14),(.148,.95),(.135,.955),(.128,.95),(.128,.3),(0,.28)]
for i in range(3):
    vs=[];fs=[];n=48
    for a in range(n):
        t=a/n*2*math.pi
        for rr,zz in prof:vs.append((rr*math.cos(t),rr*math.sin(t),zz-.47))
    q=len(prof)
    for a in range(n):
        for j in range(q-1):fs.append((a*q+j,((a+1)%n)*q+j,((a+1)%n)*q+j+1,a*q+j+1))
    me=bpy.data.meshes.new('caura');me.from_pydata(vs,[],fs);c=add(me,'caura',case,(o['x']-.55+i*.52,o['y']+.02+(.03,-.02,.01)[i],o['z']+.2),False)
    for p in me.polygons:p.use_smooth=True
    md=c.modifiers.new('e','EDGE_SPLIT');md.split_angle=.6
    c.rotation_euler=(-math.pi/2,0,math.radians((-4,2,5)[i]))
wz=o['z'];pts=[]
for i in range(121):
    x=-.95+i/120*1.86;d=min(abs(x-(-.55+j*.52)) for j in range(3));pts.append((o['x']+x,o['y']-.1,wz+.04+math.sqrt(max(0,.175**2-d*d))*1.0+(.16 if d<.175 else 0)))
curve(pts,.012,iron,'zica')
# spajalica na zapisniku
q=L['papers']['quote'];cx,cy=q['x']+1.62,q['y']+q['h']/2-.05;sp=[(-.09,-.35),(-.09,.12),(-.05,.17),(.05,.17),(.09,.12),(.09,-.42),(.05,-.47),(-.01,-.47),(-.05,-.42),(-.05,.05)]
curve([(cx+a,cy+b,.13) for a,b in sp],.014,steel,'spajalica')
used=sorted({k for l in L['links'] for k in l});
for k in used+['id']:pin(info[k])
# konac: dvije upredene niti + vlakna
red=mat('konac','#8c1b1b',.95,bump=.4,scale=60);fz=mat('vlakna','#a83028',.95)
for li,(a,b_) in enumerate(L['links']):
    A,B=info[a]+Vector((0,0,.29+.03*(li%3))),info[b_]+Vector((0,0,.29+.03*((li+1)%3)));d=(B-A).length;sag=.018*d;n=int(d*70);u=(B-A).normalized();s=Vector((-u.y,u.x,0));up=Vector((0,0,1))
    cen=[A.lerp(B,i/n)+Vector((0,-sag*4*(i/n)*(1-i/n),0)) for i in range(n+1)]
    for ph in(0,math.pi):curve([p+(s*math.cos(i*.33+ph)+up*math.sin(i*.33+ph))*.015 for i,p in enumerate(cen)],.02,red)
    for _ in range(int(d*14)):
        p=random.choice(cen);v=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.4,1))).normalized();l=random.uniform(.04,.1);curve([p,p+v*l*.6,p+v*l+u*random.uniform(-.04,.04)],.0025,fz)
    for P in(A,B):
        prim(C.primitive_torus_add,red,major_radius=.062,minor_radius=.024,location=(P.x,P.y,P.z),major_segments=30,minor_segments=8)
# svjetlo: lampa gore desno
def light(t,loc,to,e,col,size,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=col
    if t=='SPOT':l.spot_size=k['ang'];l.spot_blend=.9;l.shadow_soft_size=size
    else:l.size=size
    ob=bpy.data.objects.new('l',l);sc.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
SH={ # polozaj kamere, meta, zarizna duzina, blenda, fokus
'tabla':((0,0,31),(0,0,0),50,0,None),
'hook':((3.3,1.0,7.4),(3.5,2.8,.15),50,.05,(3.5,2.85,.3)),
'otkrice':((1.6,3.6,10.4),(2.75,6.0,.05),42,.06,(3.0,6.2,.1)),
'izjava':((.4,-9.2,10.8),(.62,-6.4,.05),42,.06,(.6,-6.7,.1)),
'zavrsni':((-.5,-3.4,18.5),(0,.35,0),42,.05,(0,.9,.1))}
ROLL={'hook':-4,'otkrice':2,'izjava':-1.5,'zavrsni':0}
BAKE=shot in('bake0','bake1','geo')
loc,tgt,foc,ap,fp=SH['tabla' if BAKE else shot]
warm=(1,.76,.50)
light('SPOT',(5.2,8.6,9.5),(-.3,-.4,0),5200,warm,.55,ang=1.75)
light('AREA',(-8,-9,9),(0,-3,0),190,(1,.72,.48),7)
light('AREA',(-9,5,6),(0,3,0),60,(.55,.68,.85),5)
light('AREA',(tgt[0]+2.5,tgt[1]+3,4),tgt,0 if BAKE or shot in('tabla','zavrsni') else 35,warm,1.2)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.02,.014,.01,1)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=30;cd.lens=foc
back=(Vector(loc)-Vector(tgt)).normalized();rt=Vector((0,1,0)).cross(back).normalized();upv=back.cross(rt)
from mathutils import Matrix
cam.matrix_world=Matrix.Translation(loc)@Matrix((rt,upv,back)).transposed().to_4x4()@Matrix.Rotation(math.radians(ROLL.get(shot,0)),4,'Z')
if ap:cd.dof.use_dof=True;cd.dof.focus_distance=(Vector(fp)-Vector(loc)).length;cd.dof.aperture_fstop=foc/1000/ap*2.2
sc.render.engine='CYCLES';cy_=sc.cycles;cy_.device='CPU';cy_.samples=SPP;cy_.use_adaptive_sampling=True;cy_.adaptive_threshold=.03;cy_.use_denoising=True;cy_.max_bounces=5;cy_.sample_clamp_indirect=4
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=os.path.abspath(OUT);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.6
if os.environ.get('BLEND'):bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['BLEND']))
MET={'mesing','celik','gvozdje','caura','staklo'};STR={'konac','vlakna'}
def kind(o):
    m=o.data.materials[0].name.split('.')[0];return 2 if m in MET else 1 if m in STR else 0
if BAKE:
    obs=[o for o in sc.objects if o.type in('MESH','CURVE')]
    if shot=='geo':
        import numpy as np
        dg=bpy.context.evaluated_depsgraph_get();man=[];blob=b''
        gr={}
        for o in obs:gr.setdefault(o.data.materials[0].name if kind(o)==2 else('konac' if kind(o)==1 else 'baza'),[]).append(o)
        for n,l in gr.items():
            V=[];N_=[];I=[];b0=0
            for o in l:
                ev=o.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();M_=ev.matrix_world;nm=M_.to_3x3().inverted().transposed()
                sp_=n!='baza' and n!='konac'
                if sp_:
                    cn=me.corner_normals
                    for t in me.loop_triangles:
                        for li in t.loops:V.append(tuple(M_@me.vertices[me.loops[li].vertex_index].co));N_.append(tuple((nm@cn[li].vector).normalized()));I.append(len(V)-1)
                else:
                    b0=len(V);V+=[tuple(M_@v.co) for v in me.vertices];I+=[b0+i for t in me.loop_triangles for i in t.vertices]
                ev.to_mesh_clear()
            d={'n':n,'o':len(blob),'nv':len(V),'ni':len(I),'nn':len(N_)};blob+=np.array(V,'f4').tobytes()+np.array(N_,'f4').tobytes()+np.array(I,'u4').tobytes();man.append(d)
        open(OUT+'.bin','wb').write(blob);json.dump({'groups':man,'info':{k:list(v) for k,v in info.items()}},open(OUT+'.json','w'));print(man);sys.exit()
    want=0 if shot=='bake0' else 1
    for o in obs:o.visible_camera=kind(o)==want
    cd.type='ORTHO';cd.dof.use_dof=False;cd.ortho_scale=19.2;cam.matrix_world=Matrix.Translation((0,0,25));sc.render.film_transparent=want==1
    sc.render.image_settings.color_mode='RGBA' if want else 'RGB'
bpy.ops.render.render(write_still=True)
