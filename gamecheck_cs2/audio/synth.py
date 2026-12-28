"""GAME CHECK EP. 004 – originalna muzika, efekti i zvučni potpis. 100 % sintetizovano (numpy/scipy), bez semplova, bez glasa.
Teme: suv udarac bubnja + bas + metalni kanister. 96 BPM, a-mol/dorski. Kraj je napisan tako da se petlja nastavlja u početak."""
import numpy as np, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000;D=58.0;N=int(SR*D);R=np.random.default_rng(404);OUT=os.path.dirname(os.path.abspath(__file__));T=np.arange(N)/SR
BPM=60*92/58*1.0  # 92 udarca u 58 s → petlja pada tačno na takt
BT=58/92
f2=lambda m:440*2**((m-69)/12)
def flt(x,fc,k='low',o=2): return sosfilt(butter(o,np.array(fc)/(SR/2),k,output='sos'),x)
tv=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:R.standard_normal(int(d*SR))
B=lambda:np.zeros((2,N))
def add(b,x,t,g=1,p=0): # preko kraja se preliva na početak: besprekidna petlja
    i=(int(t*SR)+np.arange(len(x)))%N;np.add.at(b[0],i,x*g*np.cos((p+1)*np.pi/4)*1.3);np.add.at(b[1],i,x*g*np.sin((p+1)*np.pi/4)*1.3)
def env(p): a=np.array(p);return np.interp(T,a[:,0],a[:,1])
def saw(f,t): return 2*((f*t+R.random())%1)-1
def rev(x,t60,mix):
    n=int(t60*SR);t=np.arange(n)/SR;o=[]
    for c in(0,1):
        h=flt(flt(R.standard_normal(n),4800),180,'high')*np.exp(-t*6.9/t60);h/=np.sqrt((h**2).sum());w=fftconvolve(x[c],h);w[:len(w)-N]+=w[N:];o.append(x[c]+mix*w[:N])
    return np.array(o)
def kick(): t=tv(.34);return np.sin(2*np.pi*(48*t+92*(1-np.exp(-t*34))/34))*np.exp(-t*10)*np.clip(t*900,0,1)
def snap(): t=tv(.22);return flt(nz(.22),[1100,6000],'band')*np.exp(-t*26)+.4*np.sin(2*np.pi*196*t)*np.exp(-t*40)
def hat(d=.03): t=tv(.1);return flt(nz(.1),8200,'high')*np.exp(-t/d)
def bass(m,d): t=tv(d);f=f2(m);return (np.tanh(1.7*np.sin(2*np.pi*f*t))+.22*flt(saw(f*2,t),700))*np.clip(t*260,0,1)*np.clip((d-t)/.05,0,1)*np.exp(-t*1.3)
def pluck(m,d=.5): t=tv(d);f=f2(m);return (np.sin(2*np.pi*f*t+1.3*np.exp(-t*14)*np.sin(4*np.pi*f*t)))*np.exp(-t*7)*np.clip(t*800,0,1)
def pad(m,d,br): t=tv(d);x=sum(saw(f2(m)*q,t) for q in(.997,1.0,1.004))/3;return flt(x,br)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def can(h=1): # metalni kanister o beton
    t=tv(.55);x=sum(np.sin(2*np.pi*f*h*t)*a*np.exp(-t*q) for f,a,q in((642,.7,26),(1187,.5,34),(1931,.35,44),(3120,.2,60)));return x+.9*flt(nz(.55),[300,2600],'band')*np.exp(-t*70)+.7*np.sin(2*np.pi*95*t)*np.exp(-t*34)
def tok(): t=tv(.09);return flt(nz(.09),[900,5000],'band')*np.exp(-t*90)+.5*np.sin(2*np.pi*R.uniform(380,700)*t)*np.exp(-t*70)
def whoosh(d,pk=.55,lo=250,hi=3800):
    n=int(d*SR);k=np.linspace(0,1,n);x=nz(d);o=np.zeros(n);w=n//20+1
    for i in range(20):
        a=i*w;b=min(n,a+w)
        if b<=a:break
        s=max(0,a-2048);q=1-abs(i/20-pk)/max(pk,1-pk);o[a:b]=flt(x[s:b],lo*(hi/lo)**max(q,0))[-(b-a):]
    return flt(o,160,'high')*np.where(k<pk,(k/pk)**2.2,((1-k)/(1-pk))**1.6)
def boom(s=1): t=tv(2.2);return np.sin(2*np.pi*(38*t+60*(1-np.exp(-t*10))/10))*np.exp(-t*2.6/s)+.3*flt(nz(2.2),800)*np.exp(-t*9)
def shot(): t=tv(.9);return flt(nz(.9),[250,7000],'band')*(np.exp(-t*42)+.16*np.exp(-t*7))+.8*np.sin(2*np.pi*(70*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*16)
def plate(): t=tv(1.3);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((523,5),(1210,8),(1874,11),(2790,16)))*.32+.5*flt(nz(1.3),[500,3000],'band')*np.exp(-t*50)
def bell(m,d=1.6): t=tv(d);f=f2(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.756*f*t)*np.exp(-t*7)+.16*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*14))*np.exp(-t*4/d)*np.clip(t*700,0,1)
def scan(d=1.0): t=tv(d);return (np.sin(2*np.pi*(880*t+440*t*t/d))*.35+flt(nz(d),[3500,9000],'band')*.25)*np.hanning(len(t))
def signature(): # CHILIFY GAME CHECK zvučni potpis, 0,70 s: metal – metal – ton (kvinta gore)
    x=np.zeros(int(.70*SR))
    for y,t,g in((can(1.0),0,.55),(can(1.26),.11,.5),(bell(69,.48),.22,.55),(bell(76,.48),.22,.42),(kick(),.22,.6)): i=int(t*SR);n=min(len(y),len(x)-i);x[i:i+n]+=y[:n]*g
    x[-1200:]*=np.linspace(1,0,1200);return x/np.abs(x).max()*.8
BN=[1.15,3.35,5.75,9.6,11.6,13.7,15.9,17.95,20.35,23.35,28.75,30.9,32.75,34.7,36.5,38.6,40.62,42.0,43.45,44.65,45.85,47.05,48.5,55.15] # = BOUNCES iz src/main.js
CH=[(57,[57,60,64,67]),(53,[57,60,65,67]),(60,[55,60,64,67]),(55,[55,59,62,67])] # Am7 F(9) C G
FREEZE=(25.35,27.05)
def music():
    d=B();p=B();bar=BT*4
    for n in range(23):
        a=n*bar;root,ns=CH[n%4];q=a+bar/2
        br=np.interp(q,[0,9,18,20,33,42,48,58],[700,900,500,1100,1200,1700,900,700])
        for k,m in enumerate(ns): add(p,pad(m,bar+.9,br),a-.25,.10,(-1)**k*.6)
        for s in range(8):
            t=a+s*BT/2
            if FREEZE[0]-.1<t<FREEZE[1] or 47.7<t<48.5: continue
            quiet=17.9<t<19.7 or 6.8<t<8.9
            if not quiet and [1,0,0,1,0,1,0,0][s]: add(d,bass(root-24,BT*(.9 if s!=3 else 1.2)),t,.34)
            if not quiet and s in(0,5): add(d,kick(),t,.62)
            if not quiet and s in(2,6): add(d,snap(),t,.20,.1)
            if 9.2<t<17.9 or 19.7<t<47.6 or t>49.5: add(d,hat(.022 if s%2 else .04),t+(.012 if s%2 else 0),.075 if s%2 else .05,.35)
            if 28.3<t<47.6: add(d,pluck(ns[(s*3+n)%4]+12),t,.085,-.4+.1*s)
            elif s in(0,3,6): add(d,pluck(ns[(s+n)%4]+12,.9),t,.10,.4-.13*s)
    # zamrzavanje: jedan ton koji stoji
    t=tv(2.1);add(p,(np.sin(2*np.pi*f2(76)*t)+.5*np.sin(2*np.pi*f2(83)*t))*np.sin(np.pi*t/2.1),25.2,.06)
    return d+rev(p,1.8,.35)
def sfx():
    b=B()
    for i,t in enumerate(BN): add(b,can([1,.94,1.06,.98][i%4]*(1.0 if t<56 else 1)),t,.42 if t not in(48.5,55.15) else .3,[-.2,.2,-.1,.1][i%4])
    add(b,signature(),.0,.0)                                        # u videu potpis svira na ocjeni (niže)
    for t,d,g in((4.9,1.2,.22),(6.9,2.0,.30),(16.9,1.2,.16),(18.0,2.0,.28),(41.5,1.4,.30),(54.9,2.2,.30)): add(b,whoosh(d),t,g)
    add(b,boom(.8),17.95,.42);add(b,shot(),21.55,.75);add(b,whoosh(.7,.15,400,6000),21.62,.35);add(b,plate(),21.82,.42,.1);add(b,plate()[:int(.4*SR)],22.44,.25)
    t=tv(.55);add(b,flt(nz(.55),1800)*np.clip(t/.5,0,1)**2,24.85,.35);add(b,boom(.5),25.35,.35);add(b,scan(1.1),25.45,.24);add(b,scan(.5)[::-1],27.0,.12)
    add(b,tok(),28.9,.4);add(b,bell(64,.7),29.3,.12);add(b,bell(69,1.0),31.5,.16);add(b,whoosh(.6,.3),32.75,.2)
    for i in range(150): add(b,tok(),36.6+2.2*R.random(),R.uniform(.05,.14),R.uniform(-.7,.7))
    for i in range(170): add(b,tok(),40.64+.95*np.sqrt(R.random()),R.uniform(.06,.16),R.uniform(-.7,.7))
    add(b,boom(.7),40.62,.5);add(b,bell(76,1.2),40.85,.14)
    add(b,whoosh(1.2,.8),47.9,.2);add(b,signature(),49.1,.85);add(b,boom(1.0),49.32,.45)
    for i in range(4): add(b,tok(),49.7+i*.22,.35,-.3)
    return rev(b,1.0,.16)
def amb(): # otvoreno dvorište, vjetar
    b=B();e=env([(0,.8),(6.5,.8),(7.6,.3),(9,1.1),(17,1.4),(20,.8),(25.35,.8),(25.5,.15),(27,.15),(27.4,.9),(58,.8)])
    for c in(0,1):
        w=R.standard_normal(N+SR);w=flt(w,[120,900],'band');k=np.linspace(0,1,SR);y=w[SR:].copy();y[-SR:]=y[-SR:]*np.sqrt(1-k)+w[:SR]*np.sqrt(k);b[c]=y*e*(1+.4*np.sin(2*np.pi*4*T/58+c))
    return b
def save(n,x,m=None):
    y=(np.clip(x,-1,1).T*8388607).astype('<i4').reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes()
    with wave.open(os.path.join(OUT,n),'wb') as w: w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes(y)
if __name__=='__main__':
    rms=lambda x:np.sqrt((x**2).mean())
    m,s,a=music(),sfx(),amb();m=np.array([flt(c,30,'high') for c in m]);s=np.array([flt(c,30,'high') for c in s])
    m=np.array([c-.4*flt(c,[900,3500],'band') for c in m])  # prostor za glas
    m*=10**(-21/20)/rms(m);s*=10**(-24/20)/rms(s);a*=10**(-44/20)/rms(a)
    sc=lambda x:np.tanh(x/.8)*.8
    m,s=sc(m),sc(s);mix=m+s+a;g=min(1,.8/np.abs(mix).max());m,s,a,mix=m*g,s*g,a*g,mix*g
    for n,x in(('01_muzika',m),('02_efekti',s),('03_ambijent',a),('miks_bez_glasa',mix)): save(n+'.wav',x)
    q=signature();save('CHILIFY_zvucni_potpis.wav',np.array([q,q]))
    print('vrh',np.abs(mix).max(),'potpis s',len(q)/SR,[round(20*np.log10(rms(x)),1) for x in(m,s,a,mix)])
