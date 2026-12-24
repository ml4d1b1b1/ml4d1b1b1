"""Originalna muzika i zvučni efekti, 100 % sintetizovani (numpy). Bez semplova, bez licenci."""
import numpy as np, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=57.0; N=int(SR*D); R=np.random.default_rng(11); OUT=os.path.dirname(os.path.abspath(__file__))
f2=lambda m:440*2**((m-69)/12)
def flt(x,fc,k='low',o=2): return sosfilt(butter(o,np.array(fc)/(SR/2),k,output='sos'),x)
def tv(n): return np.arange(int(n*SR))/SR
def nz(d): return R.standard_normal(int(d*SR))
def add(b,x,t,g=1,p=0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; b[0,i:i+len(x)]+=x*g*np.cos((p+1)*np.pi/4)*1.2; b[1,i:i+len(x)]+=x*g*np.sin((p+1)*np.pi/4)*1.2
def saw(f,t,det=0): 
    p=(f*(1+det)*t+R.random())%1; return 2*p-1
def sweep_filter(x,f0,f1,k='low',steps=24):
    n=len(x);o=np.zeros(n);w=n//steps+1
    for i in range(steps):
        fc=f0*(f1/f0)**(i/steps); y=flt(x[max(0,i*w-2048):(i+1)*w],np.clip(fc,30,20000),k); o[i*w:(i+1)*w]=y[-len(o[i*w:(i+1)*w]):] if len(o[i*w:(i+1)*w]) else 0
    return o
# ---------- elementi ----------
def kick(): t=tv(.38); return np.sin(2*np.pi*(45*t+ (150-45)*(1-np.exp(-t*32))/32))*np.exp(-t*9)*np.clip(t*900,0,1)
def hat(d=.04): t=tv(.09); return flt(nz(.09),7500,'high')*np.exp(-t/d)
def snap(): t=tv(.25); return flt(nz(.25),[900,5200],'band')*np.exp(-t*20)
def impact(size=1): 
    t=tv(2.6); return np.sin(2*np.pi*(34*t+70*(1-np.exp(-t*9))/9))*np.exp(-t*2.1/size)+.35*flt(nz(2.6),900)*np.exp(-t*7)+.12*flt(nz(2.6),[2000,7000],'band')*np.exp(-t*14)
def whoosh(d,peak=.6,lo=300,hi=5000):
    n=nz(d);t=np.linspace(0,1,len(n));e=np.where(t<peak,(t/peak)**2.5,((1-t)/(1-peak))**1.7);a=sweep_filter(n,lo,hi)[:len(n)];return flt(a,180,'high')*e
def riser(d): t=tv(d);k=t/d; return (sweep_filter(nz(d),300,9000,'high')*.35+np.sin(2*np.pi*(180*t+240*t*t/d))*.16)*k**2.6
def click(f=1800,d=.02): t=tv(.07); return (np.sin(2*np.pi*f*t)*.6+flt(nz(.07),3000,'high')*.4)*np.exp(-t/d)
def thock(): t=tv(.16); return np.sin(2*np.pi*(190*t+4*(1-np.exp(-t*60))))*np.exp(-t*34)+.5*flt(nz(.16),[1200,6000],'band')*np.exp(-t*60)
def ding(m,d=.5): t=tv(d*2); return sum(np.sin(2*np.pi*f2(m)*r*t)*a*np.exp(-t*q/d) for r,a,q in[(1,1,4),(2.01,.45,6),(3.9,.25,11)])
def tear(d=.45): n=nz(d);t=tv(d);g=(R.random(len(t)//90+1)>.35).repeat(90)[:len(t)];return flt(n,[1500,9000],'band')*(.35+.65*g)*np.exp(-t*3)
def lamp(): t=tv(.5);x=.12*np.sign(np.sin(2*np.pi*100*t))*np.exp(-t*8);h=thock();x[:len(h)]+=h;return x
def rev(x,t60=2.2,mix=.3):
    n=int(t60*SR);t=np.arange(n)/SR;o=[]
    for c in range(2): h=flt(R.standard_normal(n),5200)*np.exp(-t*6.9/t60);h/=np.sqrt((h**2).sum());o.append(x[c]+mix*fftconvolve(x[c],h)[:N])
    return np.array(o)

T=np.arange(N)/SR
def env(pts): a=np.array(pts);return np.interp(T,a[:,0],a[:,1])
B=lambda: np.zeros((2,N))
# ---------- boje instrumenata ----------
def mallet(m,d=1.1): t=tv(d);f=f2(m);return (np.sin(2*np.pi*f*t)+.28*np.sin(2*np.pi*f*3.98*t)*np.exp(-t*16)+.1*np.sin(2*np.pi*f*9.1*t)*np.exp(-t*40))*np.exp(-t*4.2/d)*np.clip(t*700,0,1)
def felt(m,d=2.4): t=tv(d);f=f2(m);return sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*a*np.exp(-t*(1.3+.9*k)) for k,a in((1,1),(2,.42),(3,.2),(4,.09),(5,.05)))*np.clip(t*260,0,1)
def choir(m,d): 
    t=tv(d);f=f2(m);v=.004*np.sin(2*np.pi*4.7*t+R.random()*6);x=sum(saw(f*(1+q),t+v) for q in(-.006,0,.005))/3;return (flt(x,[380,900],'band')+.6*flt(x,[1050,1500],'band')+.25*flt(x,[2400,3000],'band'))
def tom(f=80): t=tv(.7);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*20))/20))*np.exp(-t*6.5)+.18*flt(nz(.7),1400)*np.exp(-t*25)
def block(p=1,hard=.5): t=tv(.14);return np.sin(2*np.pi*(210*p*t+5*(1-np.exp(-t*70))))*np.exp(-t*42)+hard*flt(nz(.14),[700,4200],'band')*np.exp(-t*75)
def stonehit(): t=tv(.2);return .8*flt(nz(.2),[1500,7000],'band')*np.exp(-t*50)+.35*np.sin(2*np.pi*(2900+R.uniform(-300,300))*t)*np.exp(-t*38)
def grass(): return flt(nz(.16),[900,5200],'band')*np.hanning(int(.16*SR))**1.4*(.5+.5*(R.random(int(.16*SR)//70+1)>.4).repeat(70)[:int(.16*SR)])
def pop(p=1): t=tv(.12);return np.sin(2*np.pi*(420*p*t+900*p*t*t*3))*np.exp(-t*34)*np.clip(t*900,0,1)
def crumble(d,n): 
    o=np.zeros(int((d+.2)*SR))
    for i in range(n): h=block(R.uniform(.5,1.7),.7)*R.uniform(.25,1);p=int((R.random()**1.5)*d*SR);o[p:p+len(h)]+=h
    return o
def key(): t=tv(.05);return flt(nz(.05),[1800,7500],'band')*np.exp(-t*130)+.35*np.sin(2*np.pi*R.uniform(260,340)*t)*np.exp(-t*90)
def shimmer(d): t=tv(d);return sum(np.sin(2*np.pi*f2(m)*t+R.random()*6)*(.5+.5*np.sin(2*np.pi*R.uniform(.3,1.4)*t+R.random()*6)) for m in(86,89,93,98,101))*np.hanning(len(t))/5
# ================= MUZIKA 120 BPM, D eolski → D dur =================
CH=[(0,4,[38,57,62,64]),(4,6,[34,58,62,65]),(6,10,[38,57,60,65]),(10,14,[43,58,62,65]),(14,16,[36,55,60,64]),(16,18,[41,57,60,64]),(18,19.5,[37,56,61,64]),(19.5,22.5,[34,58,62,65]),(22.5,26,[41,57,60,65]),(26,29,[36,55,60,64]),(29,31.5,[43,58,62,67]),(31.5,34,[34,58,62,65]),(34,36,[36,55,60,64]),(36,38,[38,57,62,64]),(38,40.7,[33,57,61,64]),(41.25,43.75,[34,58,62,65]),(43.75,45.5,[43,58,62,65]),(45.5,47.2,[33,57,60,64]),(47.2,49.5,[34,58,62,65]),(49.5,51.5,[36,55,60,64]),(51.5,53.5,[38,57,62,66]),(53.5,55.5,[43,59,62,66]),(55.5,57,[38,57,62,64])]
def chord(t): return next((n for a,b,n in CH if a<=t<b),CH[-1][2])
def music():
    dry=B();pad=B();hits=[]
    for a,b,ns in CH:
        d=b-a+.5;t=tv(d);e=np.clip(t/.45,0,1)*np.clip((d-t)/.5,0,1)
        for m in ns[1:]:
            for dt,p in((-.004,-.7),(.0035,.7)): add(pad,flt(saw(f2(m),t,dt),1100)*e,a,.045,p)
        add(pad,np.sin(2*np.pi*f2(ns[0])*t)*e+.25*np.sin(4*np.pi*f2(ns[0])*t)*e,a,.15)
        if a>=22 and a<53.5:
            for i,m in enumerate(ns[1:]): add(pad,choir(m+12,d)*e,a,.10 if a<41 or a>=47 else .2 if a<43 else .05,(-.6,0,.6)[i])
    # motiv (originalan): pet nota koje "slažu" temu
    MOT=[(0,74),(.5,69),(1,72),(1.75,76),(2.5,74)]
    for st,o,g,ins in((.0,0,.12,'m'),(6.5,0,.10,'m'),(10.5,-2,.09,'m'),(15.5,3,.12,'m'),(23,0,.12,'m'),(32,0,.12,'m'),(44,-12,.17,'f'),(48,0,.13,'m'),(50.5,3,.12,'m'),(54.0,0,.15,'f')):
        for dt,m in MOT:
            if st+dt<56.2: add(dry,(mallet(m+o,1.4) if ins=='m' else felt(m+o)),st+dt,g,-.25+dt*.2)
    # tkivo: zrnasti arpeđo koji raste s blokovima
    for i,s in enumerate(np.arange(2,53.5,.25)):
        if 18.25<=s<19.5 or 40<=s<41.25 or 43.5<=s<47.25: continue
        ns=chord(s)[1:];m=ns[[0,2,1,2,0,1,2,1][i%8]]+12*(1+(i%16>=8));dens=np.interp(s,[2,6,8,15,20,30,35,38,41,47,53],[.35,.3,.5,.8,1,1,1.1,.6,1.3,1.1,.8])
        add(dry,mallet(m,.45),s,.055*dens*(1 if i%2==0 else .7),(-.55,.55)[i%2])
    def kk(t,g=.5): add(dry,kick(),t,g);hits.append(t)
    for b in np.arange(15.5,53.5,.5):
        i=int(round((b-15.5)*2))
        if 18<b<19.5 or 40<=b<41.2 or 43.5<=b<47.5 or 36<=b<38: continue
        big=41<b<43.6 or b>=47.5 or 31.5<=b<35
        if i%2==0 or big: kk(b,.5 if big else .36)
        if i%4==2: add(dry,snap(),b,.2 if big else .12)
        if b>20: add(dry,hat(.03),b+.25,.05,.4)
        if big: add(dry,hat(.015),b+.125,.028,-.4);add(dry,hat(.015),b+.375,.028,.3)
    # bas
    for s in np.arange(15.5,53.5,.25):
        if 18<=s<19.5 or 40<=s<41.25 or 43.5<=s<47.25: continue
        t=tv(.26);r=chord(s)[0];f=f2(r)*(1 if r>35 else 1);ct=np.interp(s,[15,22,30,41,43,53],[280,420,560,900,900,520]);add(dry,flt(saw(f,t)+saw(f,t,.007)+.6*saw(2*f,t),ct)*np.exp(-t*7)*np.clip(t*400,0,1),s,.15 if s<41 else .19)
    # noć: puls; prije akvizicije: filmski tomovi
    for s in(18.35,18.6,18.95,19.2): add(dry,tom(56),s,.5)
    for s,g in((36,.5),(36.75,.35),(37,.5),(37.75,.35),(38,.6),(38.5,.6),(39,.7),(39.25,.55),(39.5,.75),(39.75,.7),(39.875,.6)): add(dry,tom(66),s,g,-.3);add(dry,tom(92),s+.02,g*.5,.4)
    for s in(41.25,42.25,43.25): add(dry,tom(52),s,1.0);add(dry,tom(75),s,.6,.4)
    for i,m in enumerate((50,57,62,65,69)): add(dry,felt(m,3.4),43.75,.12,-.4+.2*i)
    for i,m in enumerate((50,57,62,64,69)): add(dry,felt(m,2.2),55.5+i*.03,.10*(1-i*.08),-.4+.2*i)
    sc=np.ones(N)
    for k in hits: i=int(k*SR);n=int(.22*SR);v=np.linspace(.45,1,n)[:len(sc[i:i+n])];sc[i:i+n]=np.minimum(sc[i:i+n],v)
    pad*=sc*env([(0,.55),(3,.8),(4.3,1.1),(6,.6),(14,.8),(16,1),(18,.9),(20,1),(30,1.1),(36,.9),(40,1.25),(40.65,1.4),(40.75,.1),(41.2,.1),(41.3,1.8),(43.5,1.3),(44,.75),(47,.8),(47.6,1.25),(53,1.1),(54,.75),(57,.55)])
    m=rev(pad,3.2,.5)*.62+rev(dry,1.7,.2)*1.15
    # petlja: rep s kraja prelazi u početak
    return m*np.clip(T/.012,0,1)*np.clip((D-T)/.03,0,1)
# ================= EFEKTI =================
def sfx():
    b=B()
    for t0,g in((1.15,.5),(1.5,.55),(1.9,.6),(2.2,.7)): add(b,whoosh(.4,.35,250,5000),t0,.4);add(b,crumble(.22,10),t0,.16);add(b,tom(120),t0,.25)
    for i in range(70): add(b,pop(R.uniform(.6,1.7)),2.05+1.0*(i/70)**.7,.055,R.uniform(-.8,.8))
    add(b,riser(1.35),2.95,.55);add(b,whoosh(1.2,.85,200,8000),3.1,.5);add(b,impact(1.3),4.31,1.0);add(b,crumble(.35,26),4.28,.16)
    add(b,crumble(.7,60),5.28,.2);add(b,whoosh(1.0,.6,150,6500),5.35,.8)
    for i in range(80): add(b,block(R.uniform(.6,1.6)),6.35+.95*(i/80)**.8,.11,R.uniform(-.7,.7))
    for i in range(60): add(b,pop(R.uniform(.9,2)),7.6+2.2*(i/60)**.9,.03,R.uniform(-.2,.4))
    add(b,pop(.8),11.4,.2);add(b,whoosh(.5,.5,300,4000),11.35,.25)
    add(b,riser(1.0),14.3,.45);add(b,whoosh(1.25,.72,150,9000),14.45,.9);add(b,impact(.8),15.3,.6)
    for i in range(60): add(b,block(R.uniform(.4,.9),.3),15.0+1.4*(i/60),.09,R.uniform(-.8,.8))
    add(b,shimmer(1.8),16.4,.22,-.4);add(b,whoosh(.7,.5,120,1500),17.8,.5);add(b,impact(.9),18.33,.5)
    for i in range(5): t=tv(.5);add(b,(np.sin(2*np.pi*(190-i*12)*t+3*np.sin(2*np.pi*31*t))*np.hanning(len(t))),18.34+i*.09,.05,(-.7,-.4,.6,-.8,.4)[i])
    add(b,whoosh(.9,.6,300,6000),19.2,.4)
    for i in range(150): add(b,block(R.uniform(.55,1.5),.6),19.45+3.2*(i/150),.10,R.uniform(-.6,.6))
    add(b,impact(.6),19.58,.4);add(b,whoosh(.8,.7),22.3,.35)
    for i in range(6): add(b,tom(70+i*6),22.95+i*.32,.42,-.6+.24*i);add(b,crumble(.12,6),22.95+i*.32,.2,-.6+.24*i)
    for i in range(80): add(b,pop(R.uniform(.7,1.5)),26+4.6*(i/80),.05,R.uniform(-.8,.8))
    add(b,impact(.9),27.02,.55);add(b,whoosh(.5,.8),26.55,.35)
    for i in range(38): add(b,click(1100+i*24,.007),28.7+1.65*(1-(1-i/38)**.4),.09,.2*np.sin(i))
    add(b,mallet(86,.9),30.35,.12);add(b,mallet(93,.9),30.4,.08)
    add(b,whoosh(2.0,.6,60,1800),30.8,.9);add(b,impact(1),32.5,.4)
    for i,m in enumerate((74,77,81,84,86)): add(b,pop(1),32.0+i*.32,.16,(-.6,.6,.5,-.5,0)[i]);add(b,mallet(m,.7),32.05+i*.32,.08,(-.6,.6,.5,-.5,0)[i])
    for t0 in(32.75,33.3,33.8): add(b,click(900,.02),t0,.22)
    add(b,riser(.8),34.2,.4);add(b,impact(1.1),34.97,.8);add(b,crumble(1.3,130),34.97,.2);add(b,whoosh(1.7,.55,120,7000),34.95,.9)
    for i in range(50): add(b,block(R.uniform(.5,1.3),.8),35.35+.95*(i/50),.10,R.uniform(-.6,.6))
    add(b,impact(1),36.2,.55);add(b,impact(.6),37.72,.35)
    for i in range(90): add(b,pop(1+i/70),37.7+2.5*(i/90),.028,.5*np.sin(i*.7))
    add(b,riser(2.1),38.6,.75);add(b,crumble(.4,45),40.02,.2);x=whoosh(.75,.95,300,9000);add(b,x,39.98,.9);add(b,impact(.5),40.7,.5)
    add(b,impact(1.7),41.24,1.35);add(b,crumble(.4,40),41.2,.2);add(b,whoosh(1.4,.08,200,6000),41.25,.5);add(b,shimmer(2.6),41.4,.13)
    add(b,crumble(1.5,170),46.98,.24);add(b,whoosh(1.3,.6,120,7000),46.95,.8);add(b,impact(.9),47.4,.5)
    for i in range(130): add(b,block(R.uniform(.5,1.5),.5),47.7+2.6*(i/130),.085,R.uniform(-.8,.8))
    for i in range(7): add(b,pop(.9+.1*i),48.8+i*.07,.09,-.4+.1*i)
    for i in range(48): add(b,click(1200+i*22,.007),50.45+1.9*(1-(1-i/48)**.4),.09,.2*np.sin(i))
    add(b,impact(.7),52.35,.45);add(b,mallet(86,1),52.36,.12);add(b,mallet(90,1),52.41,.1)
    x=whoosh(1.95,.9,150,8000);add(b,x,53.45,.85);x=crumble(1.8,150)[::-1];add(b,x,53.35,.2);add(b,impact(.9),55.3,.6);add(b,block(.6),55.32,.4)
    return rev(b,1.5,.16)
# ================= FOLEY: sitni dodiri vezani za likove i blok =================
def foley():
    b=B();t=7.5
    while t<11.4: add(b,key(),t,R.uniform(.12,.24),.1);t+=R.choice([.085,.11,.13,.17,.32],p=[.25,.3,.2,.15,.1])
    for m in range(26):
        t0=12.05+m*.065;add(b,stonehit(),t0,.13,-.45);add(b,block(1.2-.012*m),t0+.42,.26,.45)
    for t0 in np.arange(16.62,18.3,np.pi/8): add(b,grass(),t0,.30,.2)
    for t0 in np.arange(43.75,47.2,np.pi/6.2): add(b,block(.45,.25),t0,.42,np.interp(t0,[43.7,47.2],[-.6,.8]))
    for i in range(24): add(b,grass(),20.6+R.random()*14,.05,R.uniform(-.7,.7))
    for t0 in(49.0,49.2,49.4,49.65): add(b,key(),t0,.14,-.2)
    return rev(b,.8,.1)
# ================= AMBIJENT =================
def amb():
    b=B();n=[flt(R.standard_normal(N),[160,900],'band') for _ in(0,1)];hi=[flt(R.standard_normal(N),[2500,6500],'band') for _ in(0,1)]
    sp=env([(0,.8),(6,.6),(14.6,.5),(15.4,0),(31.2,0),(32.6,.8),(47,.8),(48,0),(54,0),(55.2,.8),(57,.8)]);day=env([(14.9,0),(15.6,1),(18,1),(18.3,.15),(19.5,.2),(20.3,1),(31,1),(32,0),(47.6,0),(48.6,1),(53.4,1),(54.8,0)]);ng=env([(17.9,0),(18.35,1),(19.4,1),(19.9,0)])
    w=1+.45*np.sin(2*np.pi*.21*T)*np.sin(2*np.pi*.077*T+1)
    for c in(0,1): b[c]+=n[c]*sp*.035+flt(n[c],300)*sp*.10+(n[c]*.09*w+hi[c]*.012)*day+n[c]*.05*ng
    # ptice i cvrčci: sintetizovani cvrkut
    for i in range(46):
        t0=[R.uniform(15.7,17.9),R.uniform(20.6,30.8),R.uniform(48.8,53.2)][i%3];f0=R.uniform(2600,4300)
        for k in range(R.integers(2,5)): t=tv(.075);add(b,np.sin(2*np.pi*(f0*t+R.uniform(-9000,9000)*t*t))*np.hanning(len(t)),t0+k*.11,.022,R.uniform(-.8,.8))
    for t0 in np.arange(18.3,19.5,.16): t=tv(.09);add(b,np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*62*t)>0)*np.hanning(len(t)),t0,.03,.6)
    # brujanje računara
    pc=env([(6.6,0),(7.4,1),(14.4,1),(15.2,0)]);h=np.sin(2*np.pi*100*T)*.02+np.sin(2*np.pi*200*T)*.008
    for c in(0,1): b[c]+=h*pc
    return b
def save(n,x):
    y=(np.clip(x,-1,1).T*8388607).astype('<i4');by=y.reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes()
    with wave.open(os.path.join(OUT,n),'wb') as w: w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes(by)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: S=[f.result() for f in[ex.submit(q) for q in(music,sfx,foley,amb)]]
    S=[np.array([flt(c,28,'high') for c in x]) for x in S]
    eq=lambda x,lo,mid:np.array([c-lo*flt(c,110,o=1)+mid*flt(c,[260,3800],'band',1) for c in x])
    rms=lambda x:np.sqrt((x**2).mean())
    m,s,f,a=eq(S[0],.5,1.1),eq(S[1],.4,1.0),S[2],S[3]
    m*=10**(-24/20)/rms(m);s*=10**(-25/20)/rms(s);f*=10**(-36/20)/rms(f);a*=10**(-40/20)/rms(a)
    m=np.array([c-.35*flt(c,[1000,4000],'band') for c in m])           # prostor za glas
    m*=env([(0,.8),(4.2,1),(6,.8),(15,.95),(36,.95),(41.2,1.2),(43.6,1.05),(44.2,.85),(47.2,.95),(53.4,1),(54.2,.85),(57,.8)])
    soft=lambda x:np.tanh(x/.75)*.75
    m,s=soft(m),soft(s);mix=m+s+f+a;pk=np.abs(mix).max();g=min(1,.80/pk);m,s,f,a,mix=[x*g for x in(m,s,f,a,mix)]
    for n,x in(('01_muzika',m),('02_efekti',s),('03_ambijent',a),('04_foley',f),('05_naracija_PRAZNO',B()),('miks',mix)): save(n+'.wav',x)
    print('peak',np.abs(mix).max(),{k:round(20*np.log10(rms(x)),1) for k,x in(('muz',m),('sfx',s),('fol',f),('amb',a),('miks',mix))})
