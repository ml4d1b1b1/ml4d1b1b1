# python3 flick.py od do : promjena između susjednih kadrova u segmentima iz frames/
import subprocess,sys,numpy as np
for s in range(int(sys.argv[1]),int(sys.argv[2])):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',f'frames/a{s:03d}.mp4','-vf','scale=108:192','-pix_fmt','gray','-f','rawvideo','-'],stdout=-1).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,192,108).astype(float);print(s,'razlika',np.abs(np.diff(a,axis=0)).mean((1,2)).round().astype(int).tolist(),'\n   svjetlina',a.mean((1,2)).round().astype(int)[::3].tolist())
