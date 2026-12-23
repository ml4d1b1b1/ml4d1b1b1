"""Originalna muzika i zvučni efekti, 100 % sintetizovani (numpy). Bez semplova, bez licenci."""
import numpy as np, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=38.0; N=int(SR*D); R=np.random.default_rng(7); OUT=os.path.dirname(os.path.abspath(__file__))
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
# ================= MUZIKA: 120 BPM, d-mol =================
def music():
    dry=np.zeros((2,N));pad=np.zeros((2,N));kt=[]
    chords=[(0,4,[38,57,60,65]),(4,8,[38,57,62,65]),(8,12,[38,57,60,65]),(12,15,[34,58,62,65]),(15,19,[31,55,58,62]),(19,21.5,[33,57,61,64]),(21.5,25,[34,58,62,65]),(25,28,[31,55,58,62]),(28,30,[36,55,60,64]),(30,32,[33,57,61,64]),(32,34,[38,57,62]),(34,36.25,[33,57,61,67]),(36.25,38,[38,57,62,66])]
    for a,b,ns in chords:
        d=b-a+.35;t=tv(d);e=np.clip(t/.3,0,1)*np.clip((d-t)/.35,0,1)
        for i,m in enumerate(ns[1:]):
            for dt,p in((-.004,-.7),(.0035,.7),(0,0)): add(pad,flt(saw(f2(m),t,dt),900)*e,a,.045,p)
        add(pad,np.sin(2*np.pi*f2(ns[0])*t)*e,a,.16)
    # ritam
    def kk(t,g=.55): add(dry,kick(),t,g);kt.append(t)
    for bar in np.arange(0,36,2.0):
        if 2<=bar<4: [kk(bar+x,.4) for x in(0,1)]
        elif 8<=bar<30: [kk(bar+x) for x in(0,.75,1.25)]; add(dry,snap(),bar+1,.22)
        elif 4<=bar<8: kk(bar,.4)
        elif bar in(32,34): [kk(bar+x,.42) for x in(0,.22,1,1.22)] # otkucaji srca
    for i,s in enumerate(np.arange(8,30,.25)): add(dry,hat(.05 if i%4==2 else .018),s,.07 if i%2 else .045,.35)
    # bas pulsira u osminama
    root=lambda t:next(n[0] for a,b,n in chords if a<=t<b)
    for s in np.arange(8,30,.25):
        t=tv(.24);inten=np.interp(s,[8,15,25,30],[320,480,700,900]);add(dry,flt(saw(f2(root(s)),t)+saw(f2(root(s)),t,.006),inten)*np.exp(-t*7)*np.clip(t*400,0,1),s,.19)
    # arpeđo: 8-bitni kvadrat 1993. koji postepeno postaje moderan
    for i,s in enumerate(np.arange(4,32,.25)):
        ns=next(n for a,b,n in chords if a<=s<b)[1:];m=ns[[0,1,2,1][i%4]]+12*(1 if i%8<4 else 2 if s<8 else 1);t=tv(.3);old=np.clip((7.5-s)/3,0,1)
        sq=np.sign(np.sin(2*np.pi*f2(m)*t))*.5;soft=np.sin(2*np.pi*f2(m)*t)+.3*np.sin(4*np.pi*f2(m)*t)
        add(dry,(sq*old+soft*(1-old)*.8)*np.exp(-t*(9 if s<8 else 13)),s,(.1 if s<8 else .085),(-.5,.5)[i%2])
    # rastuća napetost za finansije
    for s in np.arange(15,25,.125): add(dry,click(2600,.006),s,.018,R.uniform(-.8,.8))
    sc=np.ones(N)
    for k in kt: i=int(k*SR);n=int(.24*SR);sc[i:i+n]=np.minimum(sc[i:i+n],np.linspace(.35,1,n)[:len(sc[i:i+n])])
    pad*=sc*env([(0,.7),(4,.6),(8,.8),(15,1),(25,1.15),(30,.9),(32,.6),(36,1.2),(36.3,1.5),(38,.9)])
    print('pad',np.sqrt((pad**2).mean()),'ritam',np.sqrt((dry**2).mean()));m=rev(pad,2.8,.45)*.62+rev(dry,1.3,.12)*1.15
    m*=np.clip(T/.02,0,1)*env([(0,1),(33.88,1),(33.95,.25),(34.05,1),(36.6,1),(38,0)]); return m
# ================= EFEKTI (vremena = animacije) =================
def sfx():
    b=np.zeros((2,N));amb=flt(R.standard_normal(N),[250,1500],'band');amb2=flt(R.standard_normal(N),[250,1500],'band')
    e=env([(0,.35),(1,.6),(2.4,.7),(3,1),(4,.55),(7.2,.5),(8.2,0),(29.9,0),(30.2,.5),(31.8,.35),(32.3,0),(38,0)])*(1+.25*np.sin(2*np.pi*.7*T)*np.sin(2*np.pi*.23*T))
    b[0]+=amb*e*.09;b[1]+=amb2*e*.09
    for t,p in((.08,-.6),(.3,.6),(.5,-.8),(.65,.8)): add(b,lamp(),t,.5,p)
    add(b,impact(),0.02,.55);add(b,whoosh(1.05,.8),0,.6,.2);add(b,whoosh(.75,.8,200,7000),1.25,.6);add(b,impact(.6),1.95,.5);add(b,riser(.5),1.95,.5)
    add(b,tear(),2.42,.35,.2);add(b,impact(1.2),2.5,.9);add(b,whoosh(1.2,.45),2.5,.6);add(b,impact(.5),3.0,.45)
    for i in range(14): add(b,click(1500+i*70,.01),2.75+.8*(i/14)**.6,.13,-.2+.03*i)
    add(b,sum(np.sign(np.sin(2*np.pi*f*tv(.28)))*np.exp(-tv(.28)*12) for f in(523,784)),4.0,.05) # retro bip
    add(b,whoosh(.3,.9),3.7,.4)
    for i,t in enumerate((5.5,6,6.5,7)): add(b,whoosh(.3,.4,500,9000),t,.75,(-.5,.5)[i%2]);add(b,ding(62+[0,3,7,12][i],.3),t,.13)
    add(b,click(900,.02),5.35,.3);add(b,riser(.9),7.15,.45);add(b,impact(),8.05,.8)
    for i in range(10): t=8.1+i*.19+.33;add(b,whoosh(.35,.85,400,6000),t-.32,.2,(-.6,.6)[i%2]);add(b,thock(),t,.42,(-.5,.5)[i%2])
    add(b,whoosh(.6,.6),10.3,.5);add(b,riser(.4),10.78,.35);add(b,tear(),11.15,.35);add(b,impact(.8),11.17,.65);add(b,whoosh(.75,.7),11.25,.45);add(b,thock(),11.93,.7);add(b,ding(74,.8),11.94,.13);add(b,whoosh(.45,.5),11.95,.35)
    for i in range(9): add(b,ding(81+[0,3,7][i%3],.18),12.75+i*.24,.045,-.5)
    for i in range(5): add(b,ding(69+[0,4][i%2],.18),13.7+i*.24,.05,.5)
    add(b,whoosh(.4,.4),12.25,.25,-.6);add(b,whoosh(.4,.4),13.2,.25,.6);add(b,click(700,.03),13.77,.45)
    add(b,impact(.7),15,.6);add(b,whoosh(.5,.5),14.75,.35)
    for i in range(34): add(b,click(1100+i*32,.008),16+2.1*(1-(1-i/34)**.45),.11,-.3+.02*i)
    for i,t in enumerate((15.5,15.9,16.3)): add(b,whoosh(.6,.5,150,1800),t,.35,(-.5,0,.5)[i])
    add(b,impact(1.1),18.1,.8);add(b,click(700,.03),18.22,.4);add(b,whoosh(.6,.7,500,8000),19.2,.5);add(b,thock(),19.72,.4)
    for i in range(3): add(b,flt(nz(.24),[2500,7000],'band')*np.hanning(int(.24*SR)),19.85+i*.24,.13)
    add(b,whoosh(.7,.5),21.3,.5)
    for i in range(36): add(b,click(1700+i*28,.006),22.1+1.1*(1-(1-i/36)**(1/3)),.1,R.uniform(-.5,.5))
    add(b,impact(.8),23.15,.6);add(b,riser(1.0),24,.4)
    add(b,impact(1.2),25,.85);g=np.zeros(int(1.1*SR));t=tv(1.1);g=np.sign(np.sin(2*np.pi*70*t))*(R.random(len(t)//1400+1)>.55).repeat(1400)[:len(t)]*np.linspace(.2,1,len(t));add(b,flt(g,[300,4000],'band'),26.15,.09)
    add(b,whoosh(.55,.75,200,8000),26.75,.6,.5);add(b,impact(.6),27.2,.55);add(b,whoosh(.65,.75,150,4000),27.95,.6);add(b,impact(1),28.5,.75);add(b,ding(74,1),29,.09);add(b,ding(81,1),29.05,.06)
    add(b,impact(.8),30,.7);add(b,tear(),30.42,.3);add(b,whoosh(1,.4),30.5,.35);add(b,thock(),30.32,.35);add(b,thock(),30.62,.35)
    add(b,whoosh(.6,.7),31.6,.35);add(b,impact(.8),32.75,.6);add(b,whoosh(.4,.9,300,9000),33.55,.6)
    add(b,impact(1.1),34.95,.75);add(b,click(700,.03),35.22,.4);add(b,riser(1.25),35.0,.6);add(b,impact(1.4),36.27,1);add(b,whoosh(.7,.4,300,9000),36.3,.35)
    for i,m in enumerate((74,78,81,86)): add(b,ding(m,1.1),36.45+i*.1,.07,-.4+.27*i)
    return rev(b,1.4,.14)*np.clip((D-T)/.15,0,1)
def save(n,x):
    y=(np.clip(x,-1,1).T*8388607).astype('<i4');by=y.reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes()
    with wave.open(os.path.join(OUT,n),'wb') as w: w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes(by)
m,s=music(),sfx()
m=np.array([flt(c,28,'high') for c in m]);s=np.array([flt(c,28,'high') for c in s])
# da se bas čuje i na zvučniku telefona: manje sub-basa, više srednjih harmonika
eq=lambda x,lo,mid:np.array([c-lo*flt(c,110,o=1)+mid*flt(c,[260,3800],'band',1) for c in x])
m=eq(m,.5,1.3);s=eq(s,.4,1.1)
rms=lambda x:np.sqrt((x**2).mean())
m*=10**(-25/20)/rms(m); s*=10**(-25/20)/rms(s)
# prostor za glas: blago udubljenje 1–4 kHz u muzici
m=np.array([c-.35*flt(c,[1000,4000],'band') for c in m])
soft=lambda x:np.tanh(x/.7)*.7
m,s=soft(m),soft(s); pk=np.abs(m+s).max(); 
if pk>.85: m*=.85/pk; s*=.85/pk
save('muzika.wav',m);save('efekti.wav',s);save('miks.wav',m+s);print('peak',np.abs(m+s).max(),'rms',rms(m),rms(s))
