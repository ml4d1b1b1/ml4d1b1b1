"""Originalan zvuk filma: sve je sintetizovano (numpy/scipy), bez semplova. Vremena prate sync.json kao i slika."""
import numpy as np,os,json,wave
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.interpolate import interp1d
SR=48000;HERE=os.path.dirname(os.path.abspath(__file__));R=np.random.default_rng(1016)
A={'hook':(.30,4.70),'2010':(5.30,13.30),'copeland':(13.95,20.55),'2011':(21.10,26.10),'seed':(26.70,33.90),'legenda':(34.50,39.55),'modovi':(40.0,46.5),'cta':(47.0,52.4),'kraj':(53.1,56.9)}
try: SY=json.load(open(HERE+'/../sync.json'))
except FileNotFoundError: SY={}
xs,ys=[0.],[0.]
for k,(a,b) in A.items():
    if k in SY: xs+=list(SY[k]);ys+=[a,b]
D=SY.get('dur',(xs[-1]+59-ys[-1]) if SY else 59.);xs.append(D);ys.append(59.)
# isti monotoni Hermite kao u src/script.js
def plan(t):
    x,y=np.array(xs),np.array(ys);h=np.diff(x);d=np.diff(y)/h;m=np.r_[d[0],2/(1/d[:-1]+1/d[1:]),d[-1]];t=np.clip(t,0,D);i=np.clip(np.searchsorted(x,t,'right')-1,0,len(h)-1);u=(t-x[i])/h[i]
    return(2*u**3-3*u*u+1)*y[i]+(u**3-2*u*u+u)*h[i]*m[i]+(-2*u**3+3*u*u)*y[i+1]+(u**3-u*u)*h[i]*m[i+1]
gr=np.linspace(0,D,20001);real=interp1d(plan(gr),gr,bounds_error=False,fill_value=(0,D))
N=int(D*SR);TT=np.arange(N)/SR;PT=np.interp(TT,gr,plan(gr))
f2=lambda m:440*2**((m-69)/12);tv=lambda d:np.arange(int(d*SR))/SR;nz=lambda d:R.standard_normal(int(d*SR));B=lambda:np.zeros((2,N))
def flt(x,fc,k='low',o=2):return sosfilt(butter(o,np.array(fc)/(SR/2),k,output='sos'),x)
def add(b,x,t,g=1,p=0):
    i=int(float(real(t))*SR)
    if i>=N:return
    x=x[:N-i];b[0,i:i+len(x)]+=x*g*np.cos((p+1)*np.pi/4)*1.3;b[1,i:i+len(x)]+=x*g*np.sin((p+1)*np.pi/4)*1.3
def rev(x,t60,mix,lp=4200):
    n=int(t60*SR);t=np.arange(n)/SR;o=[]
    for c in range(2):h=flt(R.standard_normal(n),lp)*np.exp(-t*6.9/t60);h/=np.sqrt((h**2).sum());o.append(x[c]+mix*fftconvolve(x[c],h)[:N])
    return np.array(o)
def sweep(n,f0,f1,k,st=28):
    o=np.zeros(len(n));w=len(n)//st+1
    for i in range(st):
        y=flt(n[max(0,i*w-2048):(i+1)*w],np.clip(f0*(f1/f0)**(i/st),30,20000),k);L=len(o[i*w:(i+1)*w])
        if L:o[i*w:(i+1)*w]=y[-L:]
    return o
env=lambda pts:np.interp(PT,*np.array(pts).T)
saw=lambda f,t:2*((f*t+R.random())%1)-1
def sub(f0,f1,d,q):t=tv(d);p=2*np.pi*(f1*t+(f0-f1)*(1-np.exp(-t*14))/14);return np.sin(p)*np.exp(-t*q)*np.clip(t*500,0,1)
def hit(s=1):x=sub(120,36,2.4,2.4/s);x+=.3*flt(nz(2.4),700)*np.exp(-tv(2.4)*8)+.10*flt(nz(2.4),[1800,6500],'band')*np.exp(-tv(2.4)*18);return x
def whoosh(d,pk=.6,lo=250,hi=4200):n=nz(d);t=np.linspace(0,1,len(n));e=np.where(t<pk,(t/pk)**2.4,((1-t)/(1-pk))**1.7);return flt(sweep(n,lo,hi,'low'),160,'high')*e
def riser(d):t=tv(d);k=t/d;return(sweep(nz(d),250,7000,'high')*.3+np.sin(2*np.pi*(110*t+150*t*t/d))*.2)*k**2.4
def step(g=1):t=tv(.2);return(flt(nz(.2),[500,3200],'band')*np.exp(-t*26)*np.clip(t*160,0,1)+.6*sub(120,70,.2,30))*g
def slab(p=1):t=tv(.22);return np.sin(2*np.pi*(150*p*t+3*(1-np.exp(-t*60))))*np.exp(-t*26)+.5*flt(nz(.22),[900,4200],'band')*np.exp(-t*55)
def tick(f=2200):t=tv(.05);return(np.sin(2*np.pi*f*t)*.5+flt(nz(.05),3500,'high')*.4)*np.exp(-t*90)
def stamp():t=tv(.5);x=sub(170,58,.5,9)+.7*flt(nz(.5),[300,2600],'band')*np.exp(-t*34);return x
def vanish():n=nz(.42);t=tv(.42);return flt(sweep(n,5200,380,'low'),200,'high')*np.exp(-t*7)*np.clip(t*90,0,1)
def felt(m,d=2.6):t=tv(d);f=f2(m);return sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*a*np.exp(-t*(1.2+.9*k)) for k,a in((1,1),(2,.4),(3,.18),(4,.08)))*np.clip(t*220,0,1)
def bowl(m,d=5):t=tv(d);f=f2(m);return sum(np.sin(2*np.pi*f*r*t+R.random()*6)*a*np.exp(-t*q) for r,a,q in((1,1,.7),(2.71,.4,1.2),(5.1,.16,2.2)))*np.clip(t*30,0,1)
def pluck(m,b=2400,d=.42):t=tv(d);f=f2(m);return flt(saw(f,t)+saw(f*1.004,t),b)*np.exp(-t*9)*np.clip(t*500,0,1)
def horn(m,d,br):t=tv(d);f=f2(m);x=sum(saw(f*q,t) for q in(.997,1,1.004))/3;return flt(x,br)*np.clip(t/.09,0,1)*np.clip((d-t)/.25,0,1)
def kick():t=tv(.42);return np.sin(2*np.pi*(46*t+110*(1-np.exp(-t*34))/34))*np.exp(-t*8)
def clap():t=tv(.24);e=sum(np.where(t>=q,np.exp(-(t-q)*60),0) for q in(0,.012,.024))+.5*np.exp(-t*18);return flt(nz(.24),[900,5200],'band')*e*.5
def hat(q=60):t=tv(.1);return flt(nz(.1),7800,'high')*np.exp(-t*q)
# ============ MUZIKA: d-mol dron i preparirani klavir → 112 BPM pogon u F-duru → povratak drona ============
def music():
    pad=B();dry=B();b=B()
    for a,e,ns,br in((0,3.7,(38,45,50),320),(5.0,9.4,(38,45,53),420),(9.4,13.4,(37,44,52),520),(13.4,17.2,(38,45,50),420),(17.2,21,(34,41,50),560),(21,26.4,(36,43,51),600),(26.4,31.2,(38,45,53),700),(31.2,34.6,(34,46,53),760)):
        d=float(real(e)-real(a))+.8;t=tv(d);v=np.clip(t/.7,0,1)*np.clip((d-t)/.8,0,1)
        for i,m in enumerate(ns):
            for q,p in((.997,-.7),(1.004,.7)):add(pad,flt(saw(f2(m)*q,t),br)*v,a,.085,p)
        add(pad,np.sin(2*np.pi*f2(ns[0]-12+12*(ns[0]<36))*t)*v,a,.15)
    # tema istrage: pet tonova, svaki put sa jednim pogrešnim
    for t0,sq,g in((.05,(74,),.10),(5.2,(74,77,76),.15),(8.0,(74,77,81),.14),(11.0,(74,75),.15),(14.3,(74,77,76),.13),(17.0,(82,81),.13),(19.2,(77,75),.13),(21.6,(75,79,84),.14),(24.1,(82,80),.13),(26.9,(77,81,84,86),.15),(29.3,(86,84),.13),(31.6,(82,86,89),.15),(33.4,(88,),.14)):
        for i,m in enumerate(sq):add(dry,felt(m-12),t0+i*.62,g,(-.4,.35)[i%2]);add(dry,bowl(m,3),t0+i*.62,g*.16,(.5,-.5)[i%2])
    # puls istrage od 21 s
    for i,s in enumerate(np.arange(21.1,34.3,.5357/2)):add(dry,pluck((38,38,45,38)[i%4]+(12 if i%8==6 else 0),600+45*(s-21)),s,.085+.004*(s-21),(-.3,.3)[i%2])
    # uspon
    for a,e,ns,br in((34.6,37.3,(41,48,53,57),700),(37.3,40.0,(43,50,55,58),1300)):
        d=float(real(e)-real(a))+.5;t=tv(d);v=np.clip(t/.9,0,1)*np.clip((d-t)/.5,0,1)
        for i,m in enumerate(ns):add(b,horn(m,d,br)*v,a,.12,(-.7,-.2,.2,.7)[i])
        add(b,np.sin(2*np.pi*f2(ns[0]-12)*t)*v,a,.2)
    # 40–53: udar mijenja akord tačno na svakom modu
    bt=1.3/2.5;CH=((40.0,41.3,(41,53,57,60,65)),(41.3,42.6,(36,52,55,60,67)),(42.6,43.9,(38,53,57,62,69)),(43.9,45.2,(34,53,58,62,70)),(45.2,46.9,(36,55,60,64,72)),(46.9,48.5,(41,53,57,60,65)),(48.5,50.1,(36,52,55,60,67)),(50.1,51.6,(34,53,58,62,65)),(51.6,53.1,(36,55,58,64,67)))
    for ci,(a,e,ns) in enumerate(CH):
        d=float(real(e)-real(a))+.18;t=tv(d);soft=.7 if a>46.5 else 1
        for i,m in enumerate(ns[1:]):add(b,horn(m,d,1900 if a<46.5 else 1300),a,.085*soft,(-.7,-.25,.25,.7)[i])
        add(b,flt(saw(f2(ns[0]),t),260)*np.clip((d-t)/.1,0,1),a,.22*soft)
        u=a;i=0;st=(e-a)/(10 if a<46.5 else 12)
        while u<e-.02:
            add(dry,pluck(ns[1+(i*2)%4]+12,2600*soft),u,.10*soft,(-.6,.6)[i%2])
            if i%(5 if a<46.5 else 4)==0:add(b,kick(),u,.62*soft)
            if a<46.5 and i%5==2.5 or i%10==5 and a<46.5:add(b,clap(),u,.30)
            if a>=46.5 and i%4==2:add(b,clap(),u,.20)
            add(b,hat(90 if i%2 else 45),u,.055*soft,.3);u+=st;i+=1
    for a,m in((40.0,77),(41.3,79),(42.6,81),(43.9,82),(45.2,84),(46.9,81),(48.5,79),(50.1,77)):add(dry,felt(m,2.2),a,.15,.1);add(dry,felt(m+7,2),a+.26,.08,-.3)
    d=float(real(59)-real(53.1));t=tv(d)
    for m in(38,45,50,51):add(pad,flt(saw(f2(m),t),420)*np.clip(t/.8,0,1)*np.clip((d-t)/.5,0,1),53.1,.09,(-.6,.6)[m%2])
    add(dry,felt(62),53.2,.17);add(dry,felt(65),53.9,.14);add(dry,felt(74),55.5,.18);add(dry,felt(63),56.8,.12,.3);add(dry,bowl(75,2.5),56.8,.05)
    m=rev(pad,3.6,.55)*.8+rev(dry,2.6,.38)+rev(b,1.3,.12,6000)
    return m*env([(0,1),(3.66,1.1),(3.72,.02),(4.95,.02),(5.1,1),(13.2,1.15),(13.45,.5),(14.2,.9),(26,1),(34.5,1.1),(40,1.05),(53,1),(53.12,.8),(58.4,.9),(59,.0)])
def ambience():
    n=[flt(R.standard_normal(N),[160,900],'band') for _ in(0,1)];g=.5+.5*np.sin(2*np.pi*.11*TT)*np.sin(2*np.pi*.043*TT+1);w=np.array(n)*(.35+.65*g)*env([(0,.10),(3.7,.10),(3.75,.05),(4.9,.05),(5.2,.12),(13.2,.10),(13.5,.012),(26.3,.012),(27,.10),(31.2,.06),(31.4,.01),(34.6,.03),(36,.13),(39,.10),(41,.05),(41.8,.12),(43,.05),(47,.06),(53,.07),(55,.15),(58.6,.14),(59,0)])
    room=np.array([flt(R.standard_normal(N),140) for _ in(0,1)])*env([(0,0),(13.4,0),(13.6,.16),(26.4,.16),(27,0),(31.3,.12),(34.5,0),(59,0)])
    b=B()
    for i in range(34):  # vatra
        add(b,flt(nz(.05),[1200,6500],'band')*np.exp(-tv(.05)*R.uniform(70,160)),40+R.random()*1.28,R.uniform(.03,.12),R.uniform(-.4,.6))
    return w+room+b
def sfx():
    b=B();add(b,bowl(38,4),0,.30);add(b,hit(.6),0,.35)
    for t in(.62,1.62,2.52):add(b,stamp(),t,.62);add(b,tick(1500),t,.2)
    for t in(.75,1.72,2.62,3.72):add(b,vanish(),t,.42 if t<3 else .3)
    for t,g in((1.03,.45),(2.03,.6),(2.9,.95)):add(b,riser(.30),t-.30,.25*g);add(b,hit(1),t,.75*g)
    for i in range(12):
        t=5.1+i*.383
        if t<9.95:add(b,step(),t,.22,(-.25,.1)[i%2])
    add(b,tick(1200),9.52,.25);add(b,tick(900),10.62,.5);add(b,sub(90,30,2,2),10.62,.6);add(b,whoosh(2.0,.93,90,2600),11.3,.55);add(b,sub(60,33,1.4,1.4),12.1,.35)
    t=tv(.6);add(b,.25*np.sign(np.sin(2*np.pi*100*t))*np.exp(-t*9)*flt(np.ones(len(t)),4000),13.95,.30);add(b,slab(.8),13.95,.5);add(b,tick(1900),14.35,.35)
    add(b,whoosh(1.1,.6),16.9,.22)
    for t0,d,n in((17.95,.95,60),(19.05,.9,60),(20.55,.9,60)):
        for i in range(n):add(b,slab(R.uniform(1.1,2.2)),t0+d*i/n,.06*R.uniform(.5,1),-.8+1.6*i/n)
    add(b,flt(nz(.85),[1800,6200],'band')*np.sin(np.pi*tv(.85)/.85)**.7,23.75,.13);add(b,stamp(),24.45,.5)
    add(b,whoosh(.75,.55,300,5200),26.32,.32)
    for i in range(30):add(b,tick(1700+R.uniform(-300,300)),27.7+i*.045,.045,R.uniform(-.5,.5))
    for i in range(18):add(b,tick(900+i*38),28.0+i*.075,.20,-.5+i/18);add(b,slab(1.4),28.0+i*.075,.08)
    t=tv(2.3);add(b,np.sin(2*np.pi*(1300*t-190*t*t))*.05*np.sin(np.pi*t/2.3)+flt(nz(2.3),[2500,7000],'band')*.05*np.sin(np.pi*t/2.3),28.0,.6);add(b,hit(.6),30.3,.45)
    add(b,whoosh(.5,.6),31.28,.26)
    for i in range(35):
        q=(np.sin(i*127.1+2*311.7+11.3)*43758.5453)%1;add(b,tick(700+1400*q),31.9+1.7*q,.12,q*1.4-.7)
    add(b,slab(.9),33.6,.55);add(b,hit(.55),33.6,.4)
    add(b,whoosh(3.6,.86,110,6500),34.6,.62);add(b,riser(2.0),34.9,.28);add(b,hit(1.2),36.9,.7)
    add(b,riser(.75),39.24,.35)
    for t0,g in((40.0,.9),(41.3,.7),(42.6,.8),(43.9,.6),(45.2,.7)):add(b,hit(.6),t0,.62*g);add(b,whoosh(.32,.8,500,6000),t0-.26,.22)
    for i in range(16):add(b,slab(R.uniform(.7,1.2)),40.05+i*.072,.22,-.3)
    add(b,whoosh(1.2,.5,200,2600),41.38,.42)
    for i,t0 in enumerate((42.72,42.94,43.16,43.38,43.60)):
        add(b,slab(1+.14*i),t0,.75);add(b,felt(77+(0,4,7,12,16)[i],.8),t0,.14)
        for k in range(8):add(b,slab(R.uniform(.8,1.7)),t0+.03+k*.02,.08,R.uniform(-.8,.8))
    for i in range(3):add(b,step(),43.92+i*.16,.4,-.3);add(b,step(),43.99+i*.16,.4,.3)
    t=tv(1.0);add(b,sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((620,6),(1130,8),(1790,10),(2870,14)))*.3+.4*flt(nz(1),[900,5000],'band')*np.exp(-t*30),44.45,.7);add(b,sub(70,48,.3,14),44.62,.6);add(b,sub(64,44,.3,14),44.80,.6);add(b,felt(89,.9),45.03,.16)
    for i in range(8):add(b,step(),45.27+i*.17,.34,(-.4,.4)[i%2]);add(b,sub(230+i*24,340+i*24,.12,24),45.35+i*.17,.12)
    add(b,whoosh(.9,.5),46.7,.4);add(b,hit(.8),47.0,.5);add(b,stamp(),48.02,.55);add(b,tick(1500),50.57,.4);add(b,slab(1.3),50.57,.3);add(b,tick(1700),51.52,.3)
    add(b,whoosh(.5,.7),52.8,.25);add(b,vanish(),53.52,.35)
    for i in range(5):add(b,tick(1100+i*90),53.5+i*.14,.30)
    for i in range(4):add(b,tick(700),54.35+i*.25,.10)
    add(b,riser(.7),54.72,.22);add(b,stamp(),55.46,.9);add(b,hit(1.3),55.46,1.0);add(b,bowl(38,3.4),55.5,.35)
    return rev(b,1.5,.16)
def save(n,x):
    x=np.clip(x,-1,1);i=(x.T*8388607).astype(np.int32);y=np.zeros((N,2,3),np.uint8)
    for k in range(3):y[:,:,k]=(i>>(8*k))&255
    w=wave.open(f'{HERE}/{n}.wav','wb');w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes(y.tobytes());w.close()
if __name__=='__main__':
    m,e,a=music()*.40,sfx()*.62,ambience()*.8;mx=m+e+a;g=.84/np.abs(mx).max();print('vrh prije',np.abs(mx).max())
    g=min(1.6,g*1.5);sm=[np.tanh(q*g*1.0) if False else q*g for q in(m,e,a)]
    for n,q in zip(('01_soundtrack','02_efekti','03_ambijent'),sm):save(n,q)
    save('04_naracija_PRAZNO',np.zeros((2,N)));mx=sum(sm);save('miks_sirovo',mx/max(1,np.abs(mx).max()/.98))
    for a_,b_ in((0,3.7),(3.8,4.9),(5,13),(13.5,21),(21,34),(34.5,40),(40,47),(47,53),(53,59)):
        k=(PT>=a_)&(PT<b_);print(f'{a_:5.1f}-{b_:5.1f}  muz {20*np.log10(np.sqrt((sm[0][:,k]**2).mean())+1e-9):6.1f}  efx {20*np.log10(np.sqrt((sm[1][:,k]**2).mean())+1e-9):6.1f}  amb {20*np.log10(np.sqrt((sm[2][:,k]**2).mean())+1e-9):6.1f}')
