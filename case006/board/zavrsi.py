import sys,numpy as np
from PIL import Image,ImageFilter
R,src=sys.argv[1],sys.argv[2];lg=Image.open(R+'/assets/logo.png').convert('RGBA');lg=lg.crop(lg.getbbox());rng=np.random.default_rng(6)
def grade(im):
    a=np.asarray(im.convert('RGB')).astype(float)/255
    b=np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(im.width/45))).astype(float)/255
    a=1-(1-a)*(1-np.clip(b-.45,0,1)*.35);h,w,_=a.shape;y,x=np.mgrid[0:h,0:w];d=np.hypot((x/w-.5)*1.1,(y/h-.5))
    a*=(1-.55*np.clip(d-.28,0,1))[...,None];a+=rng.normal(0,.012,(h,w,1));return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
for k in['hook','otkrice','izjava','zavrsni']:
    im=grade(Image.open(f'{src}/f_{k}.png')).convert('RGBA');l=lg.copy();l.thumbnail((190,190));l.putalpha(l.getchannel('A').point(lambda v:int(v*.8)));im.alpha_composite(l,(60,130));im.convert('RGB').save(f'{R}/pregled/kadar_{k}.png')
p=R+'/pregled/06_CHILIFY_Case006_EvidenceBoard.png';grade(Image.open(p)).save(p)
