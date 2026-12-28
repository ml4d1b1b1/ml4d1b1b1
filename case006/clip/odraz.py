# python clip/odraz.py <snimak.mov> : odraz iz ogledala. Poravnavanje, prosjek 9 frejmova i posvjetljenje cijele slike; nista se ne docrtava.
import sys,subprocess,os,glob,tempfile,numpy as np
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__));T=tempfile.mkdtemp()
subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','13.9','-t','1.1','-i',sys.argv[1],'-vf','crop=660:660:830:230',T+'/%03d.png'],check=True)
A=[np.asarray(Image.open(f).convert('RGB')).astype(np.float32) for f in sorted(glob.glob(T+'/*.png'))];M=A[len(A)//2];k=lambda a:a[20:640:3,300:440:3].mean(2);B=[]
for a in A:
    e,dy,dx=min((float(np.abs(k(np.roll(a,(y,x),(0,1)))-k(M)).mean()),y,x) for y in range(-16,17,2) for x in range(-24,25,2))
    if e<6:B.append(np.roll(a,(dy,dx),(0,1))[40:620,40:620])
n=len(B);S=[np.mean(B[max(0,i-4):i+5],0) for i in range(n)];os.makedirs(R+'/ogledalo',exist_ok=True);[os.remove(f) for f in glob.glob(R+'/ogledalo/*')]
for j in range(114):
    p=j/113*(n-1);i=min(int(p),n-2);m=S[i]*(1-p+i)+S[i+1]*(p-i);v=np.clip((m-2)/105,0,1)**.62;g=v.mean(2,keepdims=True);v=g+(v-g)*.62
    Image.fromarray((np.clip(v,0,1)*255).astype('uint8')).resize((640,640),Image.LANCZOS).save(f'{R}/ogledalo/{j+1:03d}.jpg',quality=93)
print(n,'mirnih frejmova')
