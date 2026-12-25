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
# ================= MUZIKA 100 BPM: d-mol → F-dur; čiptjun nostalgija → širok sintisajzer → prostor za pitanje =================
BT=.6
CH=[(0,3,[38,57,62,65]),(3,5.9,[34,58,62,65]),(5.9,8.6,[41,57,60,65]),(8.6,11.2,[36,55,60,64]),(11.2,13.7,[38,57,62,65]),(13.7,16.4,[34,58,62,65]),(16.4,18.6,[41,57,60,65]),(18.6,19.7,[36,55,60,64]),(19.7,21.4,[37,56,61,64]),(21.4,24.1,[38,57,62,65]),(24.1,26.35,[33,57,61,64]),(26.35,28.6,[34,58,62,65]),(28.6,31,[41,57,60,65]),(31,33.4,[36,55,60,64]),(33.4,35.8,[38,57,62,65]),(35.8,37.9,[34,58,62,65]),(37.9,41.2,[41,57,60,69]),(41.2,43.15,[36,60,64,67]),(43.15,46.1,[34,58,65,69]),(46.1,48,[38,57,62,65]),(48,50.1,[34,58,62,65]),(50.1,52.4,[41,57,60,65]),(52.4,54.5,[36,55,60,64]),(54.5,56.2,[34,58,62,65]),(56.2,58.1,[38,57,62,65])]
def chord(t): return next((n for a,b,n in CH if a<=t<b),CH[-1][2])
def bell(m,d=2.0): t=tv(d);f=f2(m);return np.sin(2*np.pi*f*t+1.6*np.exp(-t*5)*np.sin(2*np.pi*f*2.76*t))*np.exp(-t*2.6/d*2)*np.clip(t*500,0,1)
def drone(f,d): t=tv(d);x=sum(saw(f,t,q) for q in(-.004,.003,.008));return flt(x,260+0*f)
def anvil(): t=tv(1.2);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((311,6),(467,8),(822,11),(1270,15)))*.3+.4*flt(nz(1.2),[600,3500],'band')*np.exp(-t*24)
def chip(m,d,duty=.25): t=tv(d);p=(f2(m)*t)%1;return flt(np.where(p<duty,1.,-1.)-(2*duty-1),5200)*np.exp(-t*5/d*.7)*np.clip(t*900,0,1)
def lead(m,d): t=tv(d);v=.0025*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);x=saw(f2(m),t+v)+saw(f2(m),t,.006)+.5*saw(f2(m)/2,t);return flt(x,2600)*np.clip(t*60,0,1)*np.clip((d-t)/.12,0,1)
HOLD=((3.0,3.42),(5.05,5.9),(19.55,20.4),(26.1,26.35),(42.8,43.15),(47.4,48.0),(50.1,58.1))
held=lambda s:any(a<=s<b for a,b in HOLD)
def music():
    dry=B();pad=B();hits=[]
    for a,b,ns in CH:
        d=b-a+.7;t=tv(d);e=np.clip(t/.4,0,1)*np.clip((d-t)/.65,0,1);br=np.interp(a,[0,6,12,27,38,43,50],[700,900,760,1300,1700,2300,1000])
        for m in ns[1:]:
            for dt,p in((-.006,-.8),(.005,.8)): add(pad,flt(saw(f2(m),t,dt)+.4*saw(f2(m+12),t,-dt),br)*e,a,.045,p)
        add(pad,np.sin(2*np.pi*f2(ns[0])*t)*e,a,.16);add(pad,drone(f2(ns[0]),d)*e,a,.07)
        if a>=27 and a<50:
            for i,m in enumerate(ns[1:]): add(pad,choir(m+12,d)*e,a,.09,(-.6,0,.6)[i])
    # motiv: četiri note (S-T-E-AM), isti kroz sve epohe, mijenja se samo zvuk
    MOT=((0,74),(.6,77),(1.2,81),(2.1,79))
    for st,o,kind,g in((.3,0,'f',.13),(3.45,0,'f',.12),(6.0,0,'c',.075),(8.4,-2,'c',.07),(14.0,0,'c',.07),(16.5,3,'b',.10),(21.8,0,'b',.12),(26.4,3,'b',.12),(28.8,3,'l',.05),(31.2,-2,'l',.05),(33.6,0,'l',.05),(38.0,3,'l',.055),(43.2,5,'l',.06),(46.4,0,'f',.13),(50.4,3,'f',.13),(52.8,-2,'f',.12),(55.2,0,'f',.12)):
        for dt,m in MOT:
            if st+dt>57.2: continue
            x={'f':lambda:felt(m+o-12,2.6),'c':lambda:chip(m+o,.5),'b':lambda:bell(m+o,1.8),'l':lambda:lead(m+o-12,.62)}[kind]()
            add(dry,x,st+dt,g,-.25+dt*.25)
    for s in np.arange(6.0,50.1,BT/4):
        if held(s): continue
        i=int(round((s-6)/(BT/4)));ns=chord(s);m=ns[1:][[0,2,1,2,0,1,2,1][i%8]]+12;ac=1 if i%4==0 else .55
        if s<18.6: add(dry,chip(m,.16,.125 if s<11.2 else .25),s,.030*ac,(-.5,.5)[i%2])
        else: t=tv(.2);dn=np.interp(s,[18.6,27,38,43,50],[.7,1,1.2,1.4,.9]);add(dry,flt(saw(f2(m),t)+saw(f2(m),t,.007),700+1900*dn*ac)*np.exp(-t*20)*np.clip(t*600,0,1),s,.075*dn*ac,(-.55,.55)[i%2])
    for i,s in enumerate(np.arange(6.0,50.1,BT/2)):
        if held(s): continue
        big=27.6<=s<46;mid=11.4<=s
        if i%4==0 or(big and i%8==5): add(dry,kick(),s,.52 if big else .34 if mid else .2);hits.append(s)
        if i%4==2 and mid: add(dry,snap(),s,.2 if big else .12)
        if mid: add(dry,hat(.02),s+BT/4,.04,.4)
        if big: add(dry,hat(.012),s+BT/8,.02,-.4);add(dry,hat(.012),s+3*BT/8,.02,.3)
    for s in np.arange(11.4,50.1,BT/2):
        if held(s): continue
        t=tv(.31);f=f2(chord(s)[0]);ct=np.interp(s,[11,19,27,38,43,50],[260,360,560,720,900,400]);add(dry,flt(saw(f,t)+saw(f,t,.007)+.5*saw(2*f,t),ct)*np.exp(-t*7)*np.clip(t*400,0,1),s,.15)
    for s,g in((3.42,.3),(14.0,.35),(23.0,.35),(27.6,.3),(32.72,.4),(37.95,.35),(43.15,.55),(48,.25)): add(dry,tom(62),s,g*1.5);add(dry,shimmer(1.8),s,g*.35)
    for s,g in((30.7,.3),(30.85,.35),(42.25,.3),(42.4,.35),(42.55,.42),(42.7,.5)): add(dry,tom(70),s,g,-.2)
    sc=np.ones(N)
    for k in hits: i=int(k*SR);n=int(.26*SR);v=np.linspace(.45,1,n)[:len(sc[i:i+n])];sc[i:i+n]=np.minimum(sc[i:i+n],v)
    pad*=sc*env([(0,.9),(2.8,1.1),(3.05,.3),(3.42,1.3),(5,1),(5.2,.4),(6.1,.8),(11.2,.8),(14,1.1),(18.6,1),(19.6,.5),(21.3,.9),(23,1.2),(26,.8),(26.35,1.2),(31,1.3),(38,1.4),(42.9,.7),(43.15,1.9),(46,1.4),(47.5,.7),(50,.9),(54.5,.95),(58,.9)])
    return(rev(pad,3.2,.5)*.62+rev(dry,1.7,.22)*1.1)*np.clip(T/.012,0,1)*np.clip((D-T)/.03,0,1)
# ================= EFEKTI: svaki ima vizuelni uzrok =================
def servo(d,f0,f1): t=tv(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return(np.sin(p+1.5*np.sin(p*.5))*.5+flt(nz(d),[800,3000],'band')*.25)*np.sin(np.pi*np.clip(t/d,0,1))**.5
def motor(d,f0,f1): t=tv(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR;return(np.sin(p)*.35+.25*np.sin(2*p+.4)+flt(nz(d),[500,2600],'band')*.22)*np.clip(t/.15,0,1)*np.clip((d-t)/.2,0,1)
def grains(b,t0,d,n,g,a=1.0,lo=.7,hi=1.6):
    for i in range(n): add(b,stonehit() if i%3 else pop(R.uniform(lo,hi)),t0+d*(i/n)**a,g*R.uniform(.5,1),R.uniform(-.8,.8))
def sfx():
    b=B()
    add(b,motor(2.9,46,74),.0,.30);add(b,shimmer(2.4),.25,.20);add(b,whoosh(1.6,.6,250,3500),.6,.28)
    add(b,riser(.45),2.92,.4);grains(b,2.98,.5,70,.085);add(b,impact(1.0),3.42,.9);add(b,mallet(81,1.2),3.42,.16)
    add(b,whoosh(.45,.6),3.92,.3);add(b,thock(),4.3,.45);add(b,whoosh(.6,.6,500,4000),4.35,.13);add(b,click(1300,.02),5.02,.9);add(b,thock(),5.02,.5);add(b,np.sin(2*np.pi*150*tv(.3))*np.exp(-tv(.3)*12),5.05,.35)
    add(b,crumble(.7,80),5.06,.13);add(b,whoosh(1.2,.65,150,7500),5.15,.9)
    add(b,flt(nz(.3),[500,4200],'band')*np.hanning(int(.3*SR)),7.02,.5,-.5);add(b,whoosh(.8,.5,500,5000),7.3,.36);add(b,servo(.42,120,170),7.35,.32,.5);add(b,thock(),7.75,.35,.5);add(b,block(1.5),8.1,.35,.5);add(b,servo(.38,170,115),8.14,.32,.5);add(b,thock(),8.5,.5,.5)
    add(b,motor(2.3,60,190),8.5,.26,.45)
    for i in range(20): add(b,click(900+i*30,.01),8.47+.55*(i/20)**1.6,.10)
    for i,t0 in enumerate((9.7,10.22,10.75)): add(b,mallet(76+2*i,.6),t0,.17);add(b,click(1500,.02),t0,.22)
    for i in range(26): add(b,key(),9.2+i*.058+R.uniform(0,.02),.10,-.2)
    add(b,riser(.7),10.6,.35);add(b,crumble(.8,70),11.05,.16);add(b,whoosh(1.5,.55,140,8000),10.95,.95)
    for i in range(4): add(b,thock(),11.95+i*.28+.12,.5);add(b,impact(.5),11.95+i*.28+.12,.30+.1*i);add(b,mallet(69+[0,3,5,10][i],.8),12.07+i*.28,.14)
    add(b,whoosh(.6,.6),12.98,.45);grains(b,13.2,.75,80,.07,.8);add(b,impact(1.2),14.0,.95);add(b,mallet(74,1.6),14.0,.2);add(b,mallet(81,1.6),14.02,.14)
    for i in range(4): add(b,mallet(79+[0,2,4,7][i],.6),16.35+1.8*((i*.75+1)/4.2),.17);add(b,click(1700,.014),16.35+1.8*((i*.75+1)/4.2),.22)
    for i in range(46): add(b,click(R.uniform(1500,3200),.006),16.4+R.random()*2.9,.075,R.uniform(-.8,.8))
    add(b,whoosh(1.2,.6,180,6000),17.95,.7)
    add(b,servo(.6,90,40),19.4,.4);add(b,impact(1.2),19.7,1.0)
    for i in range(6): t=tv(.16);add(b,np.sin(2*np.pi*(330-20*(i%2))*t)*np.hanning(len(t)),19.75+i*.24,.20,(-.3,.3)[i%2])
    for i in range(26): add(b,flt(nz(.05),[1500,6500],'band')*np.exp(-tv(.05)*60),19.7+R.random()*1.5,.20,R.uniform(-.8,.8))
    add(b,crumble(1.0,110),21.05,.17);add(b,whoosh(1.4,.6,150,7000),20.95,.9);grains(b,21.7,.6,50,.06);add(b,thock(),22.35,.5);add(b,impact(1.0),23.0,.85)
    add(b,flt(nz(.5),[300,2600],'band')*np.hanning(int(.5*SR)),23.55,.45);add(b,thock(),24.08,.35,-.4);add(b,whoosh(.7,.5,500,5000),24.12,.3)
    add(b,anvil(),24.78,.35);add(b,thock(),24.78,.6);add(b,whoosh(.5,.6),24.85,.3);add(b,thock(),25.2,.35)
    for i in range(18): add(b,click(1000+i*40,.01),25.38+i*.054,.11)
    add(b,click(2100,.03),26.02,.5);add(b,block(1.7,.7),26.04,.5);add(b,whoosh(.35,.7),26.12,.3);add(b,impact(.8),26.35,.7)
    for i,m in enumerate((74,78,81)): add(b,mallet(m,1.5),26.35+i*.07,.2)
    add(b,whoosh(1.3,.6,160,7500),26.95,.85)
    for i in range(24): add(b,thock(),27.95+i*.055,.17,R.uniform(-.8,.8))
    add(b,thock(),28.8,.45)
    for i in range(30): add(b,block(1.2+R.random()*.5,.6),31.35+i*.045,.15,R.uniform(-.8,.8))
    add(b,riser(.8),31.92,.45);add(b,impact(1.1),32.72,.95);add(b,shimmer(1.4),32.75,.22)
    add(b,whoosh(.5,.6),33.68,.22);add(b,click(1500,.02),34.22,.9);add(b,whoosh(.4,.5),34.5,.3);add(b,mallet(81,.8),34.6,.15);add(b,click(1500,.02),34.98,.9);add(b,mallet(86,1.1),35.0,.2)
    add(b,whoosh(1.1,.6,160,7500),35.15,.8)
    for i in range(34): add(b,block(.8+.02*i,.6),36.15+i*.018,.13,R.uniform(-.7,.7))
    add(b,servo(.75,80,120),37.3,.35);add(b,impact(1.0),37.95,.85);add(b,thock(),37.95,.5)
    for i in range(5): add(b,block(1.0+.08*i),39.95+i*.05,.38,.3);add(b,block(1.3+.08*i),40.65+i*.05,.38,.3)
    add(b,mallet(77,1),40.0,.15);add(b,mallet(81,1),40.7,.15);add(b,whoosh(1.4,.6,150,8000),40.75,.9);grains(b,40.9,1.1,80,.055)
    add(b,riser(1.0),42.15,.65)
    for i in range(34): add(b,click(1000+i*32,.008),42.2+.95*(1-(1-i/34)**.5),.09)
    add(b,impact(1.7),43.15,1.25);add(b,shimmer(2.0),43.15,.3)
    for i in range(4): add(b,thock(),44.72+i*.16,.38,(-.4,.4,-.4,.4)[i]);add(b,mallet((74,77,81,86)[i],.7),44.72+i*.16,.11)
    add(b,whoosh(1.3,.6,150,8000),45.65,.9)
    for i in range(14): add(b,thock(),46.3+i*.03,.14,R.uniform(-.8,.8))
    add(b,flt(nz(.55),[900,5200],'band')*np.hanning(int(.55*SR)),46.85,.42);add(b,impact(.9),47.75,.75);add(b,flt(nz(.35),[1800,6000],'band')*np.hanning(int(.35*SR)),47.72,.3);add(b,click(1500,.03),49.1,.4)
    add(b,whoosh(.7,.6),49.9,.35);add(b,thock(),50.6,.5,-.5);add(b,thock(),50.8,.5,.5)
    add(b,impact(.5),52.5,.25);add(b,mallet(74,1.4),54.5,.12)
    add(b,crumble(.9,90),54.95,.12);add(b,whoosh(1.7,.62,150,8000),55.0,.8);grains(b,55.6,1.0,80,.055,.8);add(b,impact(.8),56.6,.55);add(b,motor(1.4,74,46),56.6,.28);add(b,shimmer(1.2),56.7,.14)
    return rev(b,1.5,.17)
rnd01=lambda n:(np.sin(n*127.1+311.7)*43758.5453)%1
def pluck(m): t=tv(.7);f=f2(m);return(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.3*np.sin(6.02*np.pi*f*t)*np.exp(-t*16))*np.exp(-t*7)*np.clip(t*900,0,1)
# ================= FOLEY: tastatura, ventilator, soba =================
def foley():
    b=B()
    for i in range(46): add(b,key(),6.3+R.random()*4.4,.12,-.25)
    for t0 in(6.9,8.9,10.3): add(b,click(1200,.012),t0,.2,.35)
    for i in range(70): add(b,key(),18.6+R.random()*2.6,.07,R.uniform(-.8,.8))
    for i in range(26): add(b,click(1400,.01),28.8+R.random()*5.5,.06,R.uniform(-.8,.8))
    for t0 in(47.0,47.4,48.4,49.2): add(b,flt(nz(.25),[1800,7000],'band')*np.hanning(int(.25*SR)),t0,.16,R.uniform(-.5,.5))
    return rev(b,1.1,.15)
# ================= AMBIJENT: soba 2001 → serverski prostor =================
def amb():
    b=B();rm=[flt(R.standard_normal(N),[90,700],'band') for _ in(0,1)];sv=[flt(R.standard_normal(N),[60,380],'band') for _ in(0,1)];ai=[flt(R.standard_normal(N),[2000,6000],'band') for _ in(0,1)]
    e1=env([(0,.2),(5.5,.25),(6.3,1),(11,1),(12,0),(58,0)]);e2=env([(0,.5),(5.6,.4),(6.3,.05),(11.3,.1),(12.3,.8),(20,1.2),(27,.8),(43,1),(50,.6),(57,.5),(58,.5)]);hum=sum(np.sin(2*np.pi*50*k*T)*a for k,a in((2,.02),(3,.008),(4,.006)))
    for c in(0,1): b[c]+=(rm[c]*.10+hum)*e1+(sv[c]*.12+ai[c]*.005)*e2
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
    m*=env([(0,.95),(3,1),(6,.9),(11.5,.95),(18.6,1),(21.4,.95),(27.6,1.1),(35.8,1.05),(43.1,1.25),(46,1.05),(47.5,.85),(50,.9),(54,.95),(58,.95)])
    soft=lambda x:np.tanh(x/.75)*.75
    m,s=soft(m),soft(s);mix=m+s+f+a;pk=np.abs(mix).max();g=min(1,.80/pk);m,s,f,a,mix=[x*g for x in(m,s,f,a,mix)]
    for n,x in(('01_muzika',m),('02_efekti',s),('03_ambijent',a),('04_foley',f),('05_naracija_PRAZNO',B()),('miks',mix)): save(n+'.wav',x)
    print('peak',np.abs(mix).max(),{k:round(20*np.log10(rms(x)),1) for k,x in(('muz',m),('sfx',s),('fol',f),('amb',a),('miks',mix))})
