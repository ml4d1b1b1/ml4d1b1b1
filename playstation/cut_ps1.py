"""PS1 (Evan-Amos, javno vlasništvo): bijela pozadina → providnost. Popunjava se samo pozadina povezana sa ivicom slike."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,sys
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;m=im.copy()
for i in range(0,W,40):
    for y in(0,H-1):
        if min(m.getpixel((i,y)))>225: ImageDraw.floodfill(m,(i,y),(255,0,255),thresh=26)
for j in range(0,H,40):
    for q in(0,W-1):
        if min(m.getpixel((q,j)))>225: ImageDraw.floodfill(m,(q,j),(255,0,255),thresh=26)
# zatvorene bijele površine unutar petlje kabla
for y in range(0,H,12):
    for x in range(0,W,12):
        if min(m.getpixel((x,y)))>249:
            t=m.copy();ImageDraw.floodfill(t,(x,y),(255,0,255),thresh=26)
            if (np.asarray(t)!=np.asarray(m)).any(-1).sum()>600: m=t
a=np.asarray(m);k=~((a[...,0]==255)&(a[...,1]==0)&(a[...,2]==255));al=Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1));im.putalpha(al);im=im.crop(al.getbbox());im.save(sys.argv[2]);print(im.size,round(k.mean(),3))
