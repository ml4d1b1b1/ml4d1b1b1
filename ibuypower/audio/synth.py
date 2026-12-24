"""Originalna muzika i zvučni efekti, 100 % sintetizovani (numpy). Bez semplova, bez licenci."""
import numpy as np, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=58.0; N=int(SR*D); R=np.random.default_rng(23); OUT=os.path.dirname(os.path.abspath(__file__))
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
# ================= MUZIKA 120 BPM, c-mol: mračna istražna elektronika =================
CH=[(0,4,[36,55,60,63]),(4,6,[44,56,60,63]),(6,9,[43,55,58,62]),(9,13,[36,55,60,63]),(13,15,[41,56,60,65]),(15,17,[43,55,59,62]),(17,20,[36,55,60,62]),(20,21.5,[37,56,61,65]),(21.5,24,[44,56,60,63]),(24,26,[43,55,59,62]),(26,28,[36,55,60,63]),(28,30,[41,56,60,63]),(30,31.4,[43,55,59,65]),(31.4,34,[44,56,60,63]),(34,36,[36,55,60,63]),(36,38.4,[34,53,58,62]),(38.4,41.7,[41,56,60,65]),(41.7,46,[39,55,58,63]),(46,48,[44,56,60,63]),(48,50,[34,58,62,65]),(50,53.4,[39,55,58,63]),(53.4,55.5,[43,55,60,62]),(55.5,58,[36,55,60,63])]
def chord(t): return next((n for a,b,n in CH if a<=t<b),CH[-1][2])
def bell(m,d=2.0): t=tv(d);f=f2(m);return np.sin(2*np.pi*f*t+1.6*np.exp(-t*5)*np.sin(2*np.pi*f*2.76*t))*np.exp(-t*2.6/d*2)*np.clip(t*500,0,1)
def drone(f,d): t=tv(d);x=sum(saw(f,t,q) for q in(-.004,.003,.008));return flt(x,260+0*f)
def anvil(): t=tv(1.2);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((311,6),(467,8),(822,11),(1270,15)))*.3+.4*flt(nz(1.2),[600,3500],'band')*np.exp(-t*24)
HOLD=((2.0,2.2),(19.95,21.5),(33.55,34.0),(41.6,45.9),(53.2,58.1))
held=lambda s:any(a<=s<b for a,b in HOLD)
def music():
    dry=B();pad=B();hits=[]
    for a,b,ns in CH:
        d=b-a+.6;t=tv(d);e=np.clip(t/.35,0,1)*np.clip((d-t)/.55,0,1)
        for m in ns[1:]:
            for dt,p in((-.005,-.75),(.004,.75)): add(pad,flt(saw(f2(m),t,dt),820 if a<31 else 1250)*e,a,.045,p)
        add(pad,drone(f2(ns[0]),d)*e,a,.10);add(pad,np.sin(2*np.pi*f2(ns[0])*t)*e,a,.13)
        if 31<a<41 or 46<=a<53:
            for i,m in enumerate(ns[1:]): add(pad,choir(m+12,d)*e,a,.13 if a<41 else .08,(-.6,0,.6)[i])
    # motiv: četiri note, zatim šesnaesti udar (4 : 16)
    MOT=[(0,72),(.5,75),(1,74),(1.75,67)]
    for st,o,g in((.2,0,.12),(4,0,.10),(9.5,0,.10),(13,-5,.10),(17,0,.10),(21.5,3,.12),(26,0,.10),(42,3,.14),(44,0,.12),(46.5,3,.11),(50,3,.12),(54,0,.15),(56,0,.10)):
        for dt,m in MOT:
            if st+dt<57.3: add(dry,bell(m+o,1.9),st+dt,g,-.3+dt*.35)
    # istražni otkucaj: šesnaestine, gušće kako dokazi rastu
    for i,s in enumerate(np.arange(3.5,53.2,.125)):
        if held(s): continue
        ns=chord(s);m=ns[1:][[0,1,2,1,0,2,1,2][i%8]]+(12 if i%16 in(6,14) else 0);ac=1 if i%4==0 else .6 if i%2==0 else .42
        dn=np.interp(s,[3.5,9,13,17,21,26,31,34,41,46,53],[.35,.6,.75,.6,.9,.9,1.2,1.3,.6,1,.9]);t=tv(.16)
        add(dry,flt(saw(f2(m),t)+saw(f2(m),t,.006),600+1700*dn*ac)*np.exp(-t*26)*np.clip(t*600,0,1),s,.085*dn*ac,(-.45,.45)[i%2])
    for i,s in enumerate(np.arange(4,53.2,.5)):
        if held(s): continue
        k=round((s-4)*2);big=9<=s<17 or 26<=s<31.3 or 34<=s<41 or 46<=s<53.2
        if k%2==0 or(big and k%8==7): add(dry,kick(),s,.55 if big else .4);hits.append(s)
        if k%4==2 and s>9: add(dry,snap(),s,.18 if big else .11)
        if s>9: add(dry,hat(.022),s+.25,.045,.4)
        if big and s>26: add(dry,hat(.012),s+.125,.026,-.4);add(dry,hat(.012),s+.375,.026,.3)
    for s in np.arange(9,53.2,.25):
        if held(s): continue
        t=tv(.27);f=f2(chord(s)[0]);ct=np.interp(s,[9,21,31,34,41,53],[240,340,620,820,420,560]);add(dry,flt(saw(f,t)+saw(f,t,.007)+.5*saw(2*f,t),ct)*np.exp(-t*8)*np.clip(t*400,0,1),s,.16)
    # industrijski metal na prekretnicama; tomovi u vrhuncu
    for s,g in((2.2,.5),(9.0,.22),(13.0,.25),(17.0,.2),(21.5,.35),(26,.22),(31.4,.45),(34,.7),(36,.4),(38.5,.55),(46.4,.28),(48,.25),(50,.28)): add(dry,anvil(),s,g)
    for s,g in((20.0,.35),(20.75,.28),(30.5,.35),(30.75,.4),(31,.5),(31.2,.55),(34.5,.4),(34.75,.35),(35.5,.45),(36.5,.45),(37,.65),(37.25,.45),(37.5,.6),(38,.6),(38.25,.65)): add(dry,tom(58),s,g,-.3);add(dry,tom(84),s+.02,g*.5,.4)
    sc=np.ones(N)
    for k in hits: i=int(k*SR);n=int(.24*SR);v=np.linspace(.42,1,n)[:len(sc[i:i+n])];sc[i:i+n]=np.minimum(sc[i:i+n],v)
    pad*=sc*env([(0,.9),(2.0,1.2),(2.1,.25),(2.2,1.3),(3.5,.8),(9,.8),(13,1),(17,.8),(19.9,.8),(20,.5),(21.4,.6),(21.6,1.1),(26,.9),(31.2,1.3),(31.35,.3),(31.45,1.5),(33.5,1.3),(33.9,.3),(34.02,1.9),(38.3,1.5),(41.4,1.2),(42,.7),(46,.7),(46.5,1.1),(53.2,1.0),(54,.75),(56.6,.75),(58,.9)])
    return(rev(pad,3.0,.45)*.62+rev(dry,1.6,.2)*1.15)*np.clip(T/.012,0,1)*np.clip((D-T)/.03,0,1)
# ================= EFEKTI: svaki ima vizuelni uzrok =================
def servo(d,f0,f1): t=tv(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return(np.sin(p+1.5*np.sin(p*.5))*.5+flt(nz(d),[800,3000],'band')*.25)*np.sin(np.pi*np.clip(t/d,0,1))**.5
def sfx():
    b=B()
    add(b,impact(.8),.02,.45);add(b,whoosh(1.5,.6,300,4000),.3,.22);add(b,riser(.9),1.3,.5)
    add(b,impact(1.4),2.2,1.15);add(b,anvil(),2.2,.5)
    for i in range(4): add(b,thock(),2.2+i*.04,.35,-.6+.4*i)
    add(b,servo(.8,70,130),2.95,.35);add(b,whoosh(1.0,.6,150,6500),3.0,.8)
    for i in range(5): add(b,whoosh(.35,.5,400,5000),4.3+i*.17,.24,(-.5,.5,-.7,0,.7)[i]);add(b,thock(),4.72+i*.17,.42,(-.5,.5,-.7,0,.7)[i])
    add(b,whoosh(2.0,.5,600,5000),5.4,.14);add(b,servo(.62,95,60),8.35,.5);add(b,whoosh(.95,.7,150,7000),8.3,.75)
    for i in range(20): add(b,block(.8+.03*i,.6),9.15+i*.03,.12,-.6+.06*i)
    for i in range(20): 
        q=1-(1-(i+1)/20)**(1/3) if i<19 else 1;add(b,click(1000+i*45,.012),10.35+2.05*q,.2,-.5 if i<4 else .3)
    add(b,impact(.7),12.4,.5)
    for i in range(3): add(b,pop(1.25-.15*i),12.98+i*.28,.6,(-.4,.4,-.4)[i]);add(b,mallet(84-3*i,.6),13.0+i*.28,.13)
    for i in range(9): add(b,key(),13.35+i*.13+R.uniform(0,.04),.16,.2)
    for i in range(20): add(b,whoosh(.55,.45,300,5000),15.3+rnd01(i)*.55,.10,R.uniform(-.8,.8))
    add(b,whoosh(1.5,.6,150,7000),15.35,.65)
    for i in range(18): add(b,thock(),16.45+i*.045,.18,R.uniform(-.7,.7))
    for i in range(7): add(b,pluck(55+[0,3,7,12,7,3,0][i]),17.3+i*.24,.24,-.5+.12*i)
    for i in range(3): t=tv(.5);add(b,np.sin(2*np.pi*(60-6*i)*t)*np.exp(-t*7)*np.sign(np.sin(2*np.pi*9*t)+1.2),20.0+i*.12,.4)
    add(b,servo(1.3,120,45),19.95,.18);add(b,lamp(),21.5,.55,.4);add(b,lamp(),21.7,.45,.7);add(b,impact(.7),21.5,.5);add(b,whoosh(1.2,.5,200,5000),21.4,.4)
    for i in range(9): add(b,pluck(60+[0,3,7,12,15,12,7,3,12][i]),22.0+i*.22,.22,.1+.08*i)
    for t0,m in((24.1,79),(24.2,84),(24.9,87),(25.0,91)): add(b,mallet(m,.8),t0,.15,.3);add(b,click(1700,.015),t0,.25,.3)
    add(b,whoosh(1.0,.62,180,7500),25.35,.8)
    for i in range(3): add(b,servo(.4,140,230),25.75+i*.16,.14);add(b,stonehit(),26.2+i*.16,.45,(-.3,0,.3)[i])
    add(b,shimmer(1.4),26.6,.16);add(b,whoosh(.6,.5),27.85,.35)
    for i in range(9): add(b,thock(),28.3+i*.09,.3,((i%3)-1)*.6)
    for i in range(9): add(b,whoosh(.55,.8,300,7000),30.15+i*.09,.16,((i%3)-1)*.7);add(b,pop(.8+i*.08),30.72+i*.075,.22)
    for i in range(30): add(b,click(1100+i*30,.008),30.22+1.12*(1-(1-i/30)**.5),.09)
    add(b,riser(1.2),30.18,.7);add(b,impact(1.3),31.38,1.05);add(b,crumble(1.0,110),31.38,.16)
    add(b,whoosh(1.7,.7,150,8000),32.4,.9);add(b,riser(1.1),32.92,.55)
    for i in range(90): add(b,stonehit(),33.1+.95*(i/90)**.8,.05,R.uniform(-.7,.7))
    add(b,impact(1.8),34.02,1.35);add(b,anvil(),34.02,.7)
    for i in range(9): add(b,click(1300,.012),35.12+i*.17,.2);add(b,mallet(74+[0,3,5][i%3],.5),35.12+i*.17,.09)
    for i in range(7): add(b,tom(78-3*i),36.55+i*.13,.62,-.7+.23*i);add(b,thock(),36.55+i*.13,.42,-.7+.23*i)
    add(b,anvil(),37.05,.3)
    for i in range(4): add(b,whoosh(.6,.6,250,5000),38.4+i*.13,.28,(-.5,.5)[i%2]);add(b,impact(.45),39.12+i*.13,.32,(-.4,.4)[i%2])
    add(b,whoosh(1.0,.55,200,5000),41.45,.5,.3);add(b,lamp(),41.75,.4,.3);add(b,shimmer(2.4),41.9,.22,.2);add(b,mallet(87,1.4),42.1,.14,.2);add(b,mallet(79,1.2),44.3,.13,.2)
    add(b,whoosh(1.1,.6,150,7500),45.4,.8)
    for t0,p in((45.3,-.4),(46.35,.3),(48.05,-.3),(50.05,0)): add(b,servo(.5,55,95),t0-.5,.32,p);add(b,impact(.75),t0,.6,p);add(b,thock(),t0,.5,p)
    add(b,whoosh(1.0,.55,200,6000),48.1,.45);add(b,whoosh(1.0,.55,200,6000),50.0,.45)
    for i in range(4): add(b,whoosh(.6,.6,300,5000),50.35+i*.1,.16,-.6+.4*i)
    for t0,m,p in((50.95,79,-.2),(51.05,87,.2)): add(b,mallet(m,1.4),t0,.2,p)
    add(b,whoosh(1.1,.6,150,8000),52.75,.85);x=crumble(1.5,140)[::-1];add(b,x,53.1,.2)
    for i in range(70): add(b,stonehit(),53.7+1.0*(i/70),.045,R.uniform(-.7,.7))
    add(b,impact(1.0),54.72,.7);add(b,shimmer(1.6),55.2,.14);add(b,servo(.85,60,90),56.95,.2);add(b,thock(),57.82,.35)
    return rev(b,1.5,.17)
rnd01=lambda n:(np.sin(n*127.1+311.7)*43758.5453)%1
def pluck(m): t=tv(.7);f=f2(m);return(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.3*np.sin(6.02*np.pi*f*t)*np.exp(-t*16))*np.exp(-t*7)*np.clip(t*900,0,1)
# ================= FOLEY: publika, tipke, papir =================
def foley():
    b=B()
    n=[flt(R.standard_normal(N),[380,2100],'band') for _ in(0,1)];e=env([(2.6,0),(4.2,.8),(5.6,1),(7.6,.9),(8.7,.25),(9.6,0)]);w=1+.3*np.sin(2*np.pi*.9*T)*np.sin(2*np.pi*.37*T+1)
    for c in(0,1): b[c]+=n[c]*e*w*.10
    for i in range(130): add(b,flt(nz(.05),[900,3800],'band')*np.hanning(int(.05*SR)),4.3+4.0*R.random(),.10,R.uniform(-.9,.9))
    for i in range(36): add(b,key(),17.5+R.random()*2.2,.10,-.4)
    for i in range(40): add(b,key(),22.2+R.random()*2.8,.11,.4)
    for t0 in(17.0,17.35,21.8,22.3,23.2,24.1): add(b,flt(nz(.22),[1800,7000],'band')*np.hanning(int(.22*SR))*(.4+.6*(R.random(int(.22*SR)//120+1)>.4).repeat(120)[:int(.22*SR)]),t0,.16,R.uniform(-.6,.6))
    return rev(b,1.2,.15)
# ================= AMBIJENT: serverska hala =================
def amb():
    b=B();l=[flt(R.standard_normal(N),[60,420],'band') for _ in(0,1)];h=[flt(R.standard_normal(N),[1800,5200],'band') for _ in(0,1)]
    lv=env([(0,.8),(3,.7),(9,.7),(17,1),(20,1.5),(21.5,1),(33.6,.8),(41.6,1.1),(46,.9),(54,1),(58,.8)]);hum=sum(np.sin(2*np.pi*50*k*T)*a for k,a in((1,.02),(2,.016),(3,.006),(6,.003)))
    for c in(0,1): b[c]+=(l[c]*.10+h[c]*.006+hum)*lv
    for i in range(40): add(b,click(R.uniform(2400,4200),.006),R.uniform(.5,57.5),.02,R.uniform(-.9,.9))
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
    m*=env([(0,.95),(3,1),(9,.9),(17,.85),(26,.95),(31.4,1.1),(34,1.25),(38,1.15),(41.5,.85),(46,.9),(53,1),(54,.8),(58,.8)])
    soft=lambda x:np.tanh(x/.75)*.75
    m,s=soft(m),soft(s);mix=m+s+f+a;pk=np.abs(mix).max();g=min(1,.80/pk);m,s,f,a,mix=[x*g for x in(m,s,f,a,mix)]
    for n,x in(('01_muzika',m),('02_efekti',s),('03_ambijent',a),('04_foley',f),('05_naracija_PRAZNO',B()),('miks',mix)): save(n+'.wav',x)
    print('peak',np.abs(mix).max(),{k:round(20*np.log10(rms(x)),1) for k,x in(('muz',m),('sfx',s),('fol',f),('amb',a),('miks',mix))})
