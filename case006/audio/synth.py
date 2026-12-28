# Sav zvuk je sintetizovan ovdje, bez uzoraka i bez zvuka iz igre. python audio/synth.py -> audio/muzika.wav, audio/efekti.wav
import numpy as np,json,os,wave
R=os.path.dirname(os.path.abspath(__file__));J=json.load(open(R+'/../film/tajming.json'));SR=48000;D=J['dur'];N=D*SR;rg=np.random.default_rng(6)
def nz(n):return rg.standard_normal(n)
def bp(x,lo,hi,s=.35):
    n=len(x);p=2**int(np.ceil(np.log2(n+2048)));F=np.fft.rfft(x,p);f=np.fft.rfftfreq(p,1/SR)+1e-6;g=1/(1+(lo/f)**(2/s))/(1+(f/hi)**(2/s)) if lo else 1/(1+(f/hi)**(2/s));return np.fft.irfft(F*g,p)[:n]
def tt(d):return np.arange(int(d*SR))/SR
def env(n,a,r):e=np.ones(n);a=int(a*SR);r=int(r*SR);e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e
def put(b,x,t,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.414;b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.414
def rev(b,d,w,hi=4200):
    n=int(d*SR);o=b.copy()
    for c in(0,1):
        ir=bp(nz(n)*np.exp(-np.arange(n)/SR*6.2/d),90,hi);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());p=2**int(np.ceil(np.log2(N+n)));o[:,c]+=w*np.fft.irfft(np.fft.rfft(b[:,c],p)*np.fft.rfft(ir,p),p)[:N]
    return o
def smooth(pts):t=np.arange(N)/SR;return np.interp(t,*zip(*pts))
# ---------- efekti
fx=np.zeros((N,2))
def click(f,d,q=1):t=tt(d);return sum(np.sin(2*np.pi*f*r*t+i)*np.exp(-t*(q*(18+14*i)))/(1+i*.7) for i,r in enumerate((1,2.32,3.87,5.4)))
def pucanj():
    t=tt(.9);x=bp(nz(len(t)),40,900)*np.exp(-t*17)*3+np.sin(2*np.pi*(52*t+22*(1-np.exp(-t*22))/22*3))*np.exp(-t*11)*.9+bp(nz(len(t)),900,2600)*np.exp(-t*60)*1.2;return np.tanh(x*1.1)*.75
def caura():
    x=np.zeros(int(1.3*SR))
    for s,g in((0,1),(.17,.55),(.29,.34),(.37,.2),(.43,.12)):
        c=click(3150*(1+rg.uniform(-.015,.015)),.7,.7)*g;i=int(s*SR);x[i:i+len(c)]+=c[:len(x)-i]
    return x*.16
def konac():
    d=1.0;t=tt(d);w=np.cumsum(np.interp(t,[0,.7,d],[165,238,246]))/SR*2*np.pi;st=(np.sin(w)+.4*np.sin(2.01*w))*np.clip(t/.6,0,1)**2*np.exp(-np.maximum(t-.7,0)*16)
    g=bp(nz(len(t)),700,3800)*(np.sin(2*np.pi*34*t+4*t*t)>.55)*np.sin(np.pi*np.clip(t/.8,0,1));return st*.05+bp(g,500,4000)*.10
def papir():
    t=tt(.85);e=sum(np.exp(-((t-c)/w)**2)*g for c,w,g in((.1,.05,.8),(.27,.09,1),(.46,.05,.5),(.62,.06,.35)));return bp(nz(len(t)),900,7500)*e*(.6+.4*np.interp(t,np.arange(0,.9,.012),rg.random(75)))*.16
def olovka():
    t=tt(1.25);e=np.zeros(len(t))
    for c in np.arange(.05,1.1,.135):e+=np.exp(-((t-c-rg.uniform(-.02,.02))/.045)**2)*rg.uniform(.5,1)
    return bp(nz(len(t)),1900,6800)*e*.11
def pin():t=tt(.35);return bp(nz(len(t)),250,1500)*np.exp(-t*70)*.75+np.sin(2*np.pi*(150-60*t)*t)*np.exp(-t*34)*.42+click(4300,.35,1.6)*.035
def masina():
    x=np.zeros(int(1.5*SR))
    for s in(0,.13,.24,.41,.52,.66,.78,.97,1.1):
        t=tt(.12);c=bp(nz(len(t)),700,5200)*np.exp(-t*85)*.5+np.sin(2*np.pi*205*t)*np.exp(-t*60)*.25;i=int((s+rg.uniform(0,.02))*SR);x[i:i+len(c)]+=c[:len(x)-i]*rg.uniform(.6,1)
    return x*.40
def pod():
    d=1.3;t=tt(d);f=np.cumsum(np.interp(t,[0,.3,.7,1.3],[74,96,83,60])+3*np.sin(2*np.pi*5*t))/SR;p=np.sign(np.sin(2*np.pi*f))*.5+nz(len(t))*.12;return sum(bp(p,a,b) for a,b in((260,420),(720,980),(1500,1900)))*np.sin(np.pi*t/d)**1.4*.13
def mastilo():t=tt(.95);return bp(nz(len(t)),500,2400)*np.sin(np.pi*t/.95)**.6*(.75+.25*np.sin(2*np.pi*6*t))*.10
def lampa():t=tt(.6);x=click(1900,.6,2.4)*.10+bp(nz(len(t)),600,3500)*np.exp(-t*110)*.5;y=np.roll(x,int(.06*SR));y[:int(.06*SR)]=0;return x+y*.7
F={k:v for k,v in globals().items() if k in('pucanj','caura','konac','papir','olovka','pin','masina','pod','mastilo','lampa')}
G=dict(pucanj=.60,caura=.8,konac=.9,papir=.8,olovka=.9,pin=.75,masina=.6,pod=.8,mastilo=1,lampa=.8)
PX=J['keys']
for i,(t,k) in enumerate(J['zvuk']):put(fx,F[k](),t,G[k],[-.25,.2,-.1,.3][i%4] if k!='pucanj' else (-.2,.15,0)[i%3])
fx=rev(fx,.9,.16)
am=np.zeros((N,2));tm=np.arange(N)/SR
gate=smooth([(0,1),(29.4,1),(31.0,.25),(31.7,.0),(33.0,.0),(33.8,.8),(59,1)])   # tisina kod ogledala
wind=np.zeros((N,2))
for c in(0,1):wind[:,c]=bp(nz(N),120,520)*(.55+.45*np.interp(tm,np.arange(0,D+3,2.7),rg.random(int((D+3)/2.7)+1)[:len(np.arange(0,D+3,2.7))]))
am+=wind*.020+np.stack([bp(nz(N),60,2400) for _ in(0,1)],1)*.0035
sw=smooth([(0,0),(21.2,0),(22.6,1),(27.4,1),(29.2,.35),(30.6,0),(59,0)])          # mocvara i insekti
ins=np.zeros((N,2))
for f,r,p in((4150,13,-.6),(4620,17,.5),(3380,9,.1)):
    x=np.sin(2*np.pi*f*tm+.6*np.sin(2*np.pi*31*tm))*(np.sin(2*np.pi*r*tm)>.1)*(np.sin(2*np.pi*.37*tm+p*5)>-.25);x=bp(x,2500,6500);ins[:,0]+=x*(1-p)/2;ins[:,1]+=x*(1+p)/2
for s in(22.4,23.9,25.3,26.8):t=tt(.5);put(ins,np.sin(2*np.pi*(118+26*np.sin(2*np.pi*22*t))*t)*np.sin(np.pi*t/.5)**2,s,1.5,rg.uniform(-.7,.7))
am+=(ins*.0075+np.stack([bp(nz(N),200,900) for _ in(0,1)],1)*.012)*sw[:,None];am*=gate[:,None]
pr=np.sin(2*np.pi*41*tm)+.5*np.sin(2*np.pi*43.5*tm)+.25*np.sin(2*np.pi*82*tm);fx+=(pr*smooth([(0,0),(28.6,0),(31.2,.085),(31.8,.10),(32.7,.03),(33.2,0),(59,0)]))[:,None];fx+=am
# ---------- muzika: originalna, a-mol/frigijski, rijetka gitara, gudalo, metal, tupi udarci
mu=np.zeros((N,2));hz=lambda m:440*2**((m-69)/12)
def pl(m,d=4.5,br=.5):
    f=hz(m);p=SR/f;n=int(d*SR);P=int(p);b=bp(nz(P*8),70,5200*br+700)[:P];b-=b.mean();y=np.empty(n+P+1);y[:P]=b;y[P]=b[0];de=.9975**(110/f)*.9992
    i=P+1
    while i<len(y):
        e=min(i+P-1,len(y));y[i:e]=de*.5*(y[i-P:e-P]+y[i-P-1:e-P-1]);i=e
    y=y[P+1:];y=y/np.abs(y).max();return y*env(len(y),.003,.8)
def bow(m,d,a=1.8,r=2.2):
    t=tt(d);v=1+.0035*np.sin(2*np.pi*4.6*t)*np.clip(t/2,0,1);ph=2*np.pi*np.cumsum(hz(m)*v)/SR;x=sum(np.sin(k*ph+k)*k**-1.35 for k in range(1,11))+.10*bp(nz(len(t)),400,2600);return bp(x,50,1700)*env(len(t),a,r)
def metal(f,d=5):t=tt(d);return sum(np.sin(2*np.pi*f*r*t+i)*np.exp(-t*(.7+.5*i))/(1+i) for i,r in enumerate((1,1.51,2.43,3.17,4.6)))*np.clip(t/.05,0,1)
def tup():t=tt(.8);return np.sin(2*np.pi*(54*t+1.4*(1-np.exp(-t*25))))*np.exp(-t*7)+bp(nz(len(t)),80,420)*np.exp(-t*26)*.5
for s,d,ns,g in((.0,10,(33,40),.05),(9,9.5,(33,41),.048),(17.4,5.4,(31,38),.05),(21.2,9.4,(33,34),.055),(33.6,4.6,(33,40),.045),(36.8,8.6,(29,36),.055),(44.6,8,(31,38),.055),(51.2,7.8,(33,40,45),.05)):
    for i,m in enumerate(ns):put(mu,bow(m,d),s,g*.5,(-.35,.35,0)[i])
Q=[(1.9,45),(3.0,52),(3.6,53),(5.9,52),(7.5,41),(8.3,45),(10.4,57),(11.0,53),(11.9,52),(14.2,48),(15.3,50),(16.7,45),(18.0,43),(19.4,50),(20.3,46),(21.9,45),(23.3,46),(24.6,53),(26.3,52),(27.7,45),(33.8,45),(34.5,52),(35.2,53),(35.9,57),(37.8,41),(39.4,48),(40.9,53),(41.7,52),(42.4,50),(43.1,48),(43.9,41),(45.6,57),(46.6,43),(48.4,50),(50.1,55),(51.5,45),(53.2,52),(54.4,53),(55.9,57),(56.8,45),(57.6,40)]
for i,(s,m) in enumerate(Q):put(mu,pl(m,4.5,.55 if m<48 else .4),s+rg.uniform(-.012,.012),.15 if m<48 else .115,(-.3,.25,.05)[i%3])
for s,f,g in((7.5,622,.018),(16.6,466,.014),(27.2,587,.02),(37.7,698,.013),(45.7,466,.02),(54.2,622,.018)):put(mu,metal(f),s,g,.4 if s%2>1 else -.4)
for s in(3.9,7.5,11.6,17.4,21.8,24.4,34.5,35.2,35.9,39.2,41.6,43.8,46.5,51.9,54.2,56.2):put(mu,tup(),s,.16)
mu=rev(mu,2.6,.34);mu*=smooth([(0,.9),(28.6,1),(30.6,.35),(31.7,0),(33.2,0),(33.8,1),(44,1.08),(56,1.05),(58.3,.8),(59,.45)])[:,None]
for b in(mu,fx):e=int(.02*SR);b[-e:]*=np.linspace(1,0,e)[:,None];b[:48]*=np.linspace(0,1,48)[:,None]
def save(n,b,pk):
    b=b*pk/np.abs(b).max();
    with wave.open(R+'/'+n,'wb') as w:w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);i=(np.clip(b,-1,1)*8388607).astype('<i4');w.writeframes(i.view('u1').reshape(-1,4)[:,:3].tobytes())
save('muzika.wav',mu,.6);save('efekti.wav',fx,.7);print('ok')
