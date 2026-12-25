"""Konture slova (Space Grotesk 700, OFL) -> JSON za ekstrudovana 3D slova."""
import json,os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=R+'/node_modules/@fontsource/space-grotesk/files/space-grotesk-%s-700-normal.woff2'
o={}
for sub in('latin','latin-ext'):
    f=TTFont(P%sub);gs=f.getGlyphSet();cm=f.getBestCmap();o['u']=f['head'].unitsPerEm
    for ch in '0123456789:+-.%$ABCDEFGHIJKLMNOPQRSTUVWXYZČĆŽŠĐ':
        if ord(ch) in cm and ch not in o:
            p=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(p);c=[]
            for op,a in p.value:
                if op=='moveTo':c.append(['M',*a[0]])
                elif op=='lineTo':c.append(['L',*a[0]])
                elif op=='curveTo':c.append(['C',*a[0],*a[1],*a[2]])
                elif op=='qCurveTo':
                    q=list(a)
                    for i in range(len(q)-1):
                        e=q[i+1] if i==len(q)-2 else((q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);c.append(['Q',*q[i],*e])
            o[ch]=[gs[cm[ord(ch)]].width,c]
json.dump(o,open(R+'/assets/glyphs.json','w'),separators=(',',':'));print(len(o)-1,'znakova')
