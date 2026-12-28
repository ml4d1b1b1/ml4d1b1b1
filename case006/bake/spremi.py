# konac: boja se siri van ivica da projekcija na geometriju nema crne rubove
import sys,os
import numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None;B=os.path.dirname(os.path.abspath(__file__))
if os.path.exists(B+'/konac.png'):
    k=Image.open(B+'/konac.png').convert('RGBA');a=k.getchannel('A');bg=Image.new('RGB',k.size,(0,0,0));bg.paste(k.convert('RGB'),(0,0),a)
    c=np.asarray(bg.filter(ImageFilter.GaussianBlur(9))).astype('f4');w=np.asarray(a.filter(ImageFilter.GaussianBlur(9))).astype('f4')/255
    f=np.where(w[...,None]>.004,c/np.maximum(w,.004)[...,None],[70,10,10]);al=(np.asarray(a).astype('f4')/255)[...,None]**1.0;o=np.asarray(k.convert('RGB')).astype('f4')*al+f*(1-al)
    Image.fromarray(np.clip(o,0,255).astype('uint8')).save(B+'/konac.jpg',quality=94)
if os.path.exists(B+'/baza.png'):Image.open(B+'/baza.png').convert('RGB').save(B+'/baza.jpg',quality=96,subsampling=0)
