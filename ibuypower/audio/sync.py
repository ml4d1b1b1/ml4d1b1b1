"""Mjeri stvarni početak udara u miksu oko planiranih vremena (energija po 5 ms)."""
import wave,numpy as np,os
w=wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'02_efekti.wav'));b=np.frombuffer(w.readframes(-1),np.uint8).reshape(-1,3)
a=((b[:,0].astype(np.int32)<<8|b[:,1].astype(np.int32)<<16|b[:,2].astype(np.int32)<<24)>>8).reshape(-1,2).mean(1)/8388608
h=240;e=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1))
for t,n in((2.2,'Namjerno'),(12.4,'4:16'),(21.5,'januar'),(31.38,'10.000+'),(34.02,'VALVE'),(36.55,'sedam osoba'),(46.35,'2016'),(48.05,'2017'),(50.05,'2025'),(54.72,'4:16 kraj')):
    i=int(t*200);s=e[i-24:i+25];d=np.maximum(0,np.diff(np.log(s+1e-4)));k=int(d.argmax())+1-24;print(f'{n:12s} plan {t:6.2f}  izmjereno {(i+k)/200:6.3f}  odstupanje {k*5:+d} ms')
