"""Kontrola: razlika između susjednih kadrova. Traži zamrznute, crne i nenamjerno naglo promijenjene kadrove."""
import subprocess,sys,numpy as np
f=sys.argv[1];p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',f,'-an','-vf','scale=90:160:flags=area,format=rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE);prev=None;D=[];L=[]
while True:
    b=p.stdout.read(43200)
    if len(b)<43200:break
    a=np.frombuffer(b,np.uint8).astype(np.int16);L.append(a.mean());D.append(0 if prev is None else np.abs(a-prev).mean());prev=a
D=np.array(D);L=np.array(L);print('kadrova',len(D),'| najtamniji',L.min().round(1),'| identičnih',int((D[1:]==0).sum()))
print('rezovi/skokovi:',[(round(i/60,2),round(float(D[i]),1)) for i in range(1,len(D)-1) if D[i]>4 and D[i]>3.0*max(D[i-1],D[i+1],.3)])
print('bljesak (promjena svjetline >25):',[(round(i/60,2),round(float(L[i]-L[i-1]),1)) for i in range(1,len(L)) if abs(L[i]-L[i-1])>25])
