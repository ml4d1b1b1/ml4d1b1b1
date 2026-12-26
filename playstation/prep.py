"""Obrada fotografije prototipa (CC BY 2.0, Mats Lindh): samo svjetlo i boja, bez izmjene oblika.
Izlaz: ambijent (oba u mraku), osvijetljen prototip, osvijetljen PS1. Spajaju se u videu kao kretanje svjetla."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,os
D=os.path.dirname(os.path.abspath(__file__))+'/assets/photos/'
im=Image.open(D+'prototype.jpg').convert('RGB');W,H=im.size
P=[(1378,700),(2190,475),(2470,460),(2478,196),(3312,250),(3305,530),(3510,552),(3512,572),(3665,585),(3640,1010),(3230,1490),(3190,1530),(3060,1510),(2850,1440),(2480,1405),(2300,1360),(1740,1300),(1700,1315),(1590,1300),(1570,1275),(1388,1240)]
Q=[(3745,1070),(3800,1000),(3960,775),(4420,800),(4450,830),(4640,822),(5000,835),(5400,895),(5760,922),(5760,1655),(5600,1620),(4400,1470),(3800,1380),(3730,1330)]
def mask(p,b):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(p,fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(b)),np.float32)[...,None]/255
a=np.asarray(im,np.float32)/255;lum=(a@np.array([.2126,.7152,.0722],np.float32))[...,None]
bg=np.array([11,16,20],np.float32)/255
# hladan, prigušen ambijent
amb=bg+(lum**1.5)*np.array([.12,.155,.18],np.float32)
def lit(x):
    c=np.clip((x-.04)/.93,0,1);c=c*c*(3-2*c)*.45+c*.55;l=(c@np.array([.2126,.7152,.0722],np.float32))[...,None];return np.clip(l+(c-l)*.84,0,1)*.94
L=lit(a);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def pool(cx,cy,rx,ry): return np.exp(-(((xx-cx)/rx)**2+((yy-cy)/ry)**2))[...,None]
fade=np.clip(np.minimum(yy/260,(H-yy)/420),0,1)[...,None];fade=fade*fade*(3-2*fade)
def out(m,p,n):
    base=amb+(L*.34-amb*.34)*p*.8;r=base*(1-m)+L*m*(.72+.28*p);f=np.maximum(fade,m*np.clip(yy[...,None]/60,0,1));r=bg*(1-f)+r*f
    Image.fromarray((np.clip(r,0,1)*255+.5).astype(np.uint8)).save(D+n,quality=94)
z=np.zeros((H,W,1),np.float32)
out(z,z,'a_amb.jpg');out(mask(P,3),pool(2600,1000,1500,800),'a_proto.jpg');out(mask(Q,6),pool(4900,1150,1300,700),'a_ps1.jpg')
