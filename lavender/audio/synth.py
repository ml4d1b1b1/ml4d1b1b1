"""Originalni zvuk epizode: 100 % sintetizovan (numpy/scipy). Bez semplova i bez ikakve melodije iz igre.
Vremena dolaze iz src/script.js (CUE), isto kao i animacija. Izlazi: Sound_Design.wav (miks), efekti.wav, ambijent.wav."""
import numpy as np,os,subprocess,json,wave
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
HERE=os.path.dirname(os.path.abspath(__file__))
Q,YR=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{CUE as Q}} from '{HERE}/../src/script.js';const y=[];const Y=t=>{{const k=(t-Q.godine)/(Q.g2010-Q.godine),e=k<.5?2*k*k:1-2*(1-k)*(1-k);return 14*e}};let n=1;for(let t=Q.godine;t<=Q.g2010+.01;t+=.001)if(n<14&&Y(t)>=n-.12){{y.push(t);n++}}y.push(Q.g2010);console.log(JSON.stringify([Q,y]))"]))
SR=48000;D=58;N=SR*D;R=np.random.default_rng(1996);T=np.arange(N)/SR;PI2=2*np.pi
tv=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:R.standard_normal(int(d*SR))
def flt(x,fc,k='low',o=2):return sosfilt(butter(o,np.array(fc)/(SR/2),k,output='sos'),x)
def env(*p):a=np.array(p,float);return np.interp(T,a[:,0],a[:,1])
fxb=np.zeros((2,N));amb=np.zeros((2,N));wet=np.zeros((2,N))
def put(x,t,g=1,p=0,send=.18,b=None):
    b=fxb if b is None else b;i=int(round(t*SR))
    if i>=N or i<0:return
    x=x[:N-i]*g;L,Rr=np.cos((p+1)*np.pi/4)*1.2,np.sin((p+1)*np.pi/4)*1.2;b[0,i:i+len(x)]+=x*L;b[1,i:i+len(x)]+=x*Rr
    if send:wet[0,i:i+len(x)]+=x*L*send;wet[1,i:i+len(x)]+=x*Rr*send
# ---------- elementi ----------
def click():t=tv(.12);return .8*flt(nz(.12),[900,5200],'band')*np.exp(-t*160)+.55*np.sin(PI2*330*t)*np.exp(-t*85)+.0*t
def switch():x=np.zeros(int(.2*SR));a=click();x[:len(a)]+=a*.6;i=int(.034*SR);x[i:i+len(a)]+=a;return x
def key():t=tv(.06);return flt(nz(.06),[1400,6200],'band')*np.exp(-t*120)+.45*np.sin(PI2*R.uniform(230,320)*t)*np.exp(-t*80)
def tick(f=1500):t=tv(.05);return np.sin(PI2*f*t)*np.exp(-t*150)*.6+flt(nz(.05),[1500,6000],'band')*np.exp(-t*220)*.7
def ratchet():t=tv(.07);return flt(nz(.07),[700,3600],'band')*np.exp(-t*110)+.7*np.sin(PI2*175*t)*np.exp(-t*70)
def thud(f=60,d=5,s=1):t=tv(1.6);return s*np.sin(PI2*(f*t+f*.8*(1-np.exp(-t*22))/22))*np.exp(-t*d)+.22*flt(nz(1.6),700)*np.exp(-t*22)
def sub():t=tv(3.6);return np.sin(PI2*(38*t+46*(1-np.exp(-t*8))/8))*np.exp(-t*1.25)+.4*np.sin(PI2*76*t)*np.exp(-t*2.6)+.5*flt(nz(3.6),420)*np.exp(-t*5)
def swp(x,f0,f1,k='low',m=48):
    n=len(x);o=np.zeros(n);w=n//m+1;win=np.hanning(2*w)
    for i in range(-1,m):
        a,b=max(0,i*w),min(n,(i+2)*w)
        if b<=a:continue
        fc=float(np.clip(f0*(f1/f0)**(max(i,0)/m),30,16000));pre=max(0,a-3000);y=flt(x[pre:b],fc,k)[a-pre:];o[a:b]+=y*win[a-i*w:a-i*w+(b-a)]
    return o
def whoosh(d,pk=.6,lo=220,hi=3600):t=np.linspace(0,1,int(d*SR));e=np.where(t<pk,(t/pk)**2.4,((1-t)/(1-pk))**1.8);return flt(swp(nz(d),lo,hi),110,'high')*e
def pop(f=420):t=tv(.09);return np.sin(PI2*(f*t+f*3*t*t))*np.exp(-t*48)*np.clip(t*1500,0,1)
def blip(f=520):t=tv(.05);return np.sign(np.sin(PI2*f*t))*.35*np.exp(-t*38)*np.clip(t*1200,0,1)
def bell(f=98,d=6):t=tv(d);return sum(np.sin(PI2*f*r*t+i)*a*np.exp(-t*q) for i,(r,a,q) in enumerate([(1,1,.7),(2.0,.5,1.0),(2.41,.34,1.4),(3.02,.22,2),(4.17,.12,3)]))*np.clip(t*200,0,1)
def slide(d=.5):t=tv(d);return flt(nz(d),[500,3000],'band')*np.sin(np.pi*t/d)**1.5*(.7+.3*np.sin(PI2*38*t))
def pad(ms,d,fc=900,a=1.2,r=1.6):
    t=tv(d);x=np.zeros((2,len(t)))
    for m in ms:
        f=440*2**((m-69)/12)
        for c in range(2):
            for q in(-.0035,.0042):x[c]+=sum(np.sin(PI2*f*(1+q)*k*t+R.random()*6)/k**1.7 for k in(1,2,3,4,5))
    e=np.clip(t/a,0,1)**1.4*np.clip((d-t)/r,0,1)**1.4;return np.array([flt(c,fc) for c in x])*e/len(ms)
def padat(x,t,g):i=int(t*SR);n=min(x.shape[1],N-i);amb[:,i:i+n]+=x[:,:n]*g;wet[:,i:i+n]+=x[:,:n]*g*.35
# ---------- ambijent ----------
room=np.array([flt(flt(nz(D),420),60,'high') for _ in range(2)]);S=Q['stop']
cut=np.interp(T,[0,S,S+.012,S+.5,S+1.4,D],[1,1,0,0,1,1])                 # namjerna tišina prije otkrića
amb+=room*.030*env((0,1),(11.6,.8),(13,.5),(30,.6),(48,1),(58,1))*cut
hum=(np.sin(PI2*50*T)+.55*np.sin(PI2*100*T+.4)+.18*np.sin(PI2*150*T+1))
amb+=hum*.030*env((0,0),(Q['klik'],0),(Q['klik']+.5,1),(4.6,1),(5.6,.15),(25,.1),(25.6,.8),(S,.8),(48.2,.2),(48.9,.8),(Q['gasi'],.7),(Q['gasi']+.15,0),(58,0))*cut
wind=np.array([flt(nz(D),[160,620],'band',1) for _ in range(2)])*(.55+.3*np.sin(PI2*.11*T)+.15*np.sin(PI2*.27*T+1))
amb+=wind*.11*env((0,0),(11.6,0),(13.4,1),(20,1),(21.6,.2),(23,0),(58,0))
hdd=flt(nz(D),[300,1500],'band')*(np.interp(T*17%1,[0,.1,.2,1],[0,1,0,0])*(flt(R.standard_normal(N),3)>0));amb+=hdd*.05*env((0,0),(25.2,0),(26,1),(S,1),(S+.01,0),(39,0),(40,.7),(45,.9),(46,0),(58,0))
# harmonski slojevi bez melodije: dugi, neodređeni akordi → razrješenje tek na „dokazi“
for t,d,ms,fc,g in[(.5,5.6,(33,40,45,46),700,.085),(5.0,7.4,(38,45,50,57,60),1300,.085),(11.4,10.2,(31,38,43,50,51),620,.12),(20.2,8.45,(30,37,42,43,49),900,.115),(30.2,6.2,(33,40,47,52),900,.10),(35.85,3.2,(29,36,45,52,55),1300,.13),(38.0,8.4,(31,38,46,50,57),1000,.085),(45.9,3.0,(28,35,42,43),760,.12),(48.4,8.4,(36,43,52,55,59,64),1500,.115)]:padat(pad(ms,d,fc,min(1.4,d/3),min(1.8,d/3)),t,g)
for b in(amb,wet):b*=np.interp(T,[0,S,S+.012,S+.55,S+.9,D],[1,1,0,0,1,1])
# „glas“ linije: tiho, nisko, bez visokih frekvencija
am=.45+.3*np.sin(T*2.1)+.18*np.sin(T*5.3+1)+.12*np.sin(T*9.1+2);ph=np.cumsum(118+26*np.sin(T*1.3)+9*np.sin(T*5.1))/SR*PI2
v=flt(np.tanh(1.6*np.sin(ph)+.6*np.sin(ph*2.01)),1100)*am;v[~np.isfinite(v)]=0
fxb+=v*.085*env((0,0),(.5,0),(.9,1),(3.8,.9),(4.7,0),(21.4,0),(22.3,.9),(25,.7),(26.4,.35),(S,.35),(S+.01,0),(58,0))
# ---------- efekti ----------
put(switch(),Q['klik'],.62,.25,.25);put(thud(72,9),Q['klik']+.03,.20)
t=tv(.7);put(np.sin(PI2*(90*t+260*t*t))*np.sin(np.pi*t/.7)**2,Q['klik']+.08,.07)
for i in range(4):put(blip(330+i*0),Q['naslov']+i*.11,.10)
put(blip(220),Q['naslov']+.55,.18);put(thud(85,10),Q['naslov']+.55,.18)
for i in range(120):put(tick(R.uniform(900,2400)),3.75+1.15*R.random()**.7,R.uniform(.02,.07),R.uniform(-.8,.8),.1)
put(whoosh(1.5,.72,180,3000),4.0,.34);put(thud(58,5),Q['mapa'],.40)
for i in range(170):put(ratchet(),5.1+1.75*R.beta(2,2.2),R.uniform(.015,.06),R.uniform(-.9,.9),.2)
for i in range(16):put(thud(R.uniform(70,130),13),6.55+i*.047,.07,(i%5-2)*.3)
put(thud(52,4),Q['japan']+.1,.30)
for i in range(18):put(ratchet(),Q['datum']+.02+.72*(i/18)**1.35,.13+.09*(i/18),R.uniform(-.3,.3))
put(thud(66,8),Q['datum']+.78,.34);put(click(),Q['datum']+.78,.25)
for dl,p in((0,-.45),(.22,.45)):put(slide(.5),Q['kertridzi']+dl,.20,p);put(switch(),Q['kertridzi']+dl+.62,.36,p);put(thud(82,10),Q['kertridzi']+dl+.65,.26,p)
put(whoosh(1.3,.66,160,2600),10.8,.36);put(switch(),Q['ulice']-.03,.5);put(thud(50,4),Q['ulice'],.42)
put(whoosh(2.0,.35,900,200),11.75,.24)
for i in range(12):put(thud(R.uniform(90,150),16),Q['ulice']+.6+i*.055,.07,(-.6 if i%2 else .6))
for a,n in((Q['grad']+1.15,13),(Q['kula']+.55,13)):
    put(click(),a,.14)
    for i in range(n):put(blip(262),a+.2+.5*i/n,.075,0,.05)
put(bell(98),14.85,.10,0,.6);put(bell(92.5),18.35,.085,0,.6)
t=tv(1.6);put(flt(nz(1.6),[120,480],'band')*np.sin(np.pi*t/1.6)**2,16.2,.22,-.3,.4)
t=tv(1.5);put(np.sin(PI2*(70*t+46*t*t))*(t/1.5)**2*np.clip((1.5-t)*20,0,1),Q['prozori'],.16)
for i in range(26):put(pop(150+i*7),Q['prozori']+.1+i*.028,.055,(i%7-3)*.25)
for i in range(7):put(whoosh(.5,.5,240,1700),21.35+i*.24,.20,(-.7 if i%2 else .7),.25)
for a,g in((Q['frekv']-.45,.12),(Q['frekv']-.1,.2),(Q['frekv']+.12,.3)):put(thud(64,8),a+.05,g);put(tick(900),a+.05,g*.5)
put(whoosh(.8,.55,200,1500),Q['slusalice']-.4,.2);put(whoosh(.75,.55,200,1700),Q['monitor']-.35,.2);put(thud(74,8),Q['monitor']+.32,.32);put(switch(),Q['monitor']+.32,.28)
for i in range(38):put(key(),Q['sirenje']+.05+1.45*i/38+R.uniform(-.008,.008),R.uniform(.13,.24),R.uniform(-.2,.2),.08)
a,b=Q['sirenje']+.2,S-.25
for i in range(1,440):
    if i<40 or i%3==0:put(pop(R.uniform(260,560)),a+(b-a)*np.log2(i+1)/np.log2(440),.13/(1+i*.012),R.uniform(-.9,.9),.1)
t=tv(2.4);put(flt(np.sin(PI2*(52*t+16*t*t))+.4*flt(nz(2.4),[300,1800],'band'),2200)*(t/2.4)**2.6*np.clip((2.4-t)*400,0,1),S-2.4,.30)
i0=int(S*SR);f0=int(.006*SR);fxb[:,i0:i0+f0]*=np.linspace(1,0,f0);fxb[:,i0+f0:int((S+.5)*SR)]=0;wet[:,i0:int((S+.5)*SR)]=0
for k in(1,2):put(tick(620),S+.8*k,.10 if k>0 else 0,0,.0)
put(whoosh(1.5,.6,2400,260),Q['linija'],.30)
for i in range(70):put(tick(R.uniform(700,1700)),Q['linija']+.75*R.beta(2,2)+.45,R.uniform(.02,.06),R.uniform(-.9,.9))
for i,y in enumerate(YR[:-1]):put(ratchet(),y,.24+.012*i,-.6+i*.085);put(tick(760),y,.12)
put(thud(62,6),Q['g2010'],.46,.4);put(switch(),Q['g2010'],.34,.4);put(whoosh(.85,.8,200,1400),35.05,.22);put(sub(),Q['g14'],.60,0,.4);put(thud(70,9),Q['g14']+.32,.22)
put(whoosh(.9,.5,220,1700),Q['forum']-.05,.2)
for i,a in enumerate(Q['objave']):
    put(whoosh(.5,.6,260,2000),a-.32,.18,-.2);put(thud(88,11),a+.22,.26);put(click(),a+.22,.16)
    t=tv(.42);put(flt(nz(.42),[900,3800],'band')*np.sin(np.pi*t/.42)*(.8+.2*np.sin(PI2*31*t)),Q['istaknuto'][i],.15,.25)
for i in range(46):put(pop(R.uniform(240,480)),39.1+i*.09,.045,R.uniform(-.9,.9))
a,b=Q['kopije'],45.1
for i in range(1,254):
    if i<40 or i%3==0:put(pop(R.uniform(260,600)),a+(b-a)*np.log2(i+1)/np.log2(300),.12/(1+i*.012),R.uniform(-.9,.9),.1)
t=tv(1.0);put(swp(nz(1.0),300,2600)*(t)**2.4*np.clip((1-t)*60,0,1),45.05,.30)
for i in range(5):put(thud(60,7),Q['pasta']+i*.075,.42*.55**i,(i%2-.5)*.7*(i>0))
put(sub(),Q['pasta'],.22);put(tick(700),Q['pasta']+.6,.14)
put(whoosh(1.3,.35,1500,200),Q['nazad']-.25,.26)
for i,g in((0,.2),(1,.2),(2,.34)):put(thud(76,9),Q['dokazi']+i*.16+.05,g);put(blip(196),Q['dokazi']+i*.16+.05,.10)
for i in range(4):put(blip(262),Q['potpis']+i*.16,.10)
put(switch(),Q['gasi']-.03,.55,.25,.25)
t=tv(.5);put(np.sin(PI2*(420*t-380*t*t))*np.exp(-t*9)*.6+flt(nz(.5),1800)*np.exp(-t*22)*.4,Q['gasi']+.02,.11)
# ---------- prostor i miks ----------
n=int(2.6*SR);tt=np.arange(n)/SR;rev=[]
for c in range(2):h=flt(flt(R.standard_normal(n),3800),160,'high')*np.exp(-tt*2.6);h/=np.sqrt((h**2).sum());rev.append(fftconvolve(wet[c],h)[:N])
rev=np.array(rev);g=np.ones(N);g[i0:int((S+.5)*SR)]=0;k=int(.05*SR);g=np.convolve(g,np.ones(k)/k,'same') if False else g
rev*=np.interp(T,[0,S,S+.01,S+.5,S+.55,D],[1,1,0,0,1,1])
# mjesto za glas: blago udubljenje 1–3,5 kHz u efektima i ambijentu
def dip(x):return np.array([c-.45*sosfiltfilt(butter(1,[1000/(SR/2),3500/(SR/2)],'band',output='sos'),c) for c in x])
fx2,am2=dip(fxb+.55*rev),dip(amb+.45*rev)
hp=lambda x:np.array([flt(flt(c,28,'high'),13500) for c in x]);fx2,am2=hp(fx2),hp(am2)
e=np.interp(T,[0,.04,D-.04,D],[0,1,1,0]);fx2*=e;am2*=np.interp(T,[0,.01,D-.01,D],[.9,1,1,.9])
mix=fx2+am2;pk=np.abs(mix).max();G=.79/np.percentile(np.abs(mix),99.97)
lim=lambda x:np.tanh(x*G/.86)*.86
def save(f,x):
    y=(np.clip(x.T,-1,1)*8388607).astype('<i4');b=y.reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes();w=wave.open(f,'wb');w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes(b);w.close()
m=lim(mix);r=np.where(np.abs(mix)>1e-7,m/np.where(np.abs(mix)>1e-7,mix,1),G)
save(HERE+'/Sound_Design.wav',m);save(HERE+'/efekti.wav',fx2*r);save(HERE+'/ambijent.wav',am2*r);print('ok',pk,G,np.abs(m).max(),len(YR))
