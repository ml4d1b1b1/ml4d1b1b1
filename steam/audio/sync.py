"""Mjeri stvarni početak udara u miksu oko planiranih vremena (energija po 5 ms)."""
import wave,numpy as np,os
w=wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'02_efekti.wav'));b=np.frombuffer(w.readframes(-1),np.uint8).reshape(-1,3)
a=((b[:,0].astype(np.int32)<<8|b[:,1].astype(np.int32)<<16|b[:,2].astype(np.int32)<<24)>>8).reshape(-1,2).mean(1)/8388608
h=240;e=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1))
for t,n in((3.42,'Steam'),(5.02,'klik NE'),(14.0,'2003'),(19.7,'preopterećeni'),(23.0,'Half-Life 2'),(26.35,'aktivirano'),(32.72,'rasprodaja'),(34.22,'klik 1'),(34.98,'klik 2'),(37.95,'30 odsto'),(43.15,'43 miliona'),(47.75,'licencirana')):
    i=int(t*200);s=e[i-24:i+25];d=np.maximum(0,np.diff(np.log(s+1e-4)));k=int(d.argmax())+1-24;print(f'{n:12s} plan {t:6.2f}  izmjereno {(i+k)/200:6.3f}  odstupanje {k*5:+d} ms')
