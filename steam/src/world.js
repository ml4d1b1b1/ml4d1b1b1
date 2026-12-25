// FROM DISC TO DIGITAL EMPIRE: svi objekti su originalni i građeni u kodu. Interfejsi su rekonstrukcije.
import {T,Inst,mesh,panel,beam,lin,scene,mixc} from './engine.js';
import {SVGLoader} from 'svg';
import {rnd,clamp,lerp} from './util.js';
export const SG='"Space Grotesk"',SO='Sora',IN='Inter';
export const X={bg:'#0B1014',bg2:'#151D23',or:'#FF8528',te:'#40C9B1',tx:'#F5F6F4',mu:'#A9B4BE',rd:'#E5484D',ol:'#4C5844',ol2:'#3E4637',ol3:'#5A6A50',gd:'#C4B550',olt:'#D8DED3',blu:'#1B2838',blu2:'#2A475E'};
export const c={dk:[.012,.016,.020],dk2:[.022,.029,.035],st:[.05,.06,.07],or:lin(X.or),te:lin(X.te),tx:lin(X.tx),mu:lin(X.mu),rd:lin(X.rd),ol:lin(X.ol),ol3:lin(X.ol3),gd:lin(X.gd),blu:lin('#3E8FC4'),bei:lin('#C9BD9F'),bei2:lin('#A89C80'),wd:[.17,.075,.032],wd2:[.10,.045,.02]};
export const Z={d1:0,rm:-54,vr:-84,cl:-104,sv:-132,hl:-176,st:-226,rv:-280,nw:-336,lb:-392,d2:-450};
const GL=await (await fetch('assets/glyphs.json')).json();
export const quat=(ax,an)=>{const s=Math.sin(an/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(an/2)];};
export function text3(str,{h,w,depth=.8,bevel=.06,ls=0}){let x=0;const sh=[];for(const ch of str){const[adv,cmd]=GL[ch];const p=new T.ShapePath();for(const q of cmd){const f=(i)=>q[i]+(i%2?x:0);if(q[0]==='M')p.moveTo(f(1),q[2]);else if(q[0]==='L')p.lineTo(f(1),q[2]);else if(q[0]==='Q')p.quadraticCurveTo(f(1),q[2],f(3),q[4]);else p.bezierCurveTo(f(1),q[2],f(3),q[4],f(5),q[6]);}sh.push(...p.toShapes());x+=adv+ls;}
 const cap=GL.u*.7;let s=h?h/cap:1;const g0=new T.ShapeGeometry(sh,2);g0.computeBoundingBox();const b=g0.boundingBox;if(w)s=w/(b.max.x-b.min.x);const g=new T.ExtrudeGeometry(sh,{depth:depth/s,bevelEnabled:true,bevelThickness:bevel/s,bevelSize:bevel/s,bevelOffset:-bevel/s,bevelSegments:2,curveSegments:10});g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-depth/s/2);g.scale(s,s,s);g.w=(b.max.x-b.min.x)*s;return g;}
export function tex(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.draw=(...a)=>{const k=JSON.stringify(a);if(k===t.key)return;t.key=k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);fn(x,w,h,...a);t.needsUpdate=true;};t.draw();return t;}
const F=(w,s,f=SG)=>`${w} ${s}px ${f}`;
export const fit=(x,s,cx,y,mw,sz,wt=700,f=SG)=>{x.font=F(wt,sz,f);const m=x.measureText(s).width;if(m>mw)x.font=F(wt,sz*mw/m,f);x.fillText(s,cx,y);};
const grad=(x,x0,y0,x1,y1,...cs)=>{const l=x.createLinearGradient(x0,y0,x1,y1);cs.forEach((q,i)=>l.addColorStop(i/(cs.length-1),q));return l;};
const bars=(x,X0,y,ws,col='#8b979f',hh=16,g=34)=>{x.fillStyle=col;ws.forEach((w,i)=>{x.beginPath();x.roundRect(X0,y+i*g,w,hh,hh/2);x.fill();});};
const poly=(x,p,col)=>{x.fillStyle=col;x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath();x.fill();};
/* ---------- simbol Steama (tačan oblik, marka Valve Corporation) ---------- */
export const STEAM_D='M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z';
const S2D=new Path2D(STEAM_D);
export const steam2=(x,cx,cy,r,col)=>{x.save();x.translate(cx-r,cy-r);x.scale(r/12,r/12);x.fillStyle=col;x.fill(S2D);x.restore();};
export const ptsOf=(draw,w,n,dz=1.1)=>{const cv=document.createElement('canvas');cv.width=cv.height=240;const x=cv.getContext('2d');draw(x);const d=x.getImageData(0,0,240,240).data,q=[];for(let y=0;y<240;y+=2)for(let a=0;a<240;a+=2)if(d[(y*240+a)*4+3]>128)q.push([a,y]);return[...Array(n)].map((_,i)=>{const p=q[Math.floor(rnd(i+.77)*q.length)];return[(p[0]-120)/240*w,(120-p[1])/240*w,(rnd(i+.2)-.5)*dz];});};
const sg=(()=>{const d=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${STEAM_D}"/></svg>`);const sh=d.paths.flatMap(p=>SVGLoader.createShapes(p));const g=new T.ExtrudeGeometry(sh,{depth:2.2,bevelEnabled:true,bevelThickness:.14,bevelSize:.1,bevelOffset:-.1,bevelSegments:2,curveSegments:20});g.translate(-12,-12,-1.1);g.rotateX(Math.PI);g.scale(1/24,1/24,1/24);return g;})();
export const steam3=()=>mesh(sg,{col:c.tx.map(v=>v*.42),em:.45,gl:.85,me:.2});
/* ---------- optički disk ---------- */
const dg=(()=>{const s=new T.Shape();s.absarc(0,0,1,0,Math.PI*2);const h=new T.Path();h.absarc(0,0,.125,0,Math.PI*2,true);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.024,bevelEnabled:false,curveSegments:72});g.translate(0,0,-.012);return g;})();
export const disc=()=>mesh(dg,{col:[.3,.32,.35],gl:.92,me:.55,pat:4});
export const bigDisc=disc(),cd=disc();
/* ---------- originalni omoti igara (bez stvarnih naslova) ---------- */
const PAL=[['#1b1238','#7a2f6b','#ff9a4d'],['#08202b','#0f5e63','#6fe0c4'],['#2a0f12','#8d2b22','#ffb35c'],['#0c1a33','#2b4f8f','#b9d7ff'],['#1c2412','#5d7331','#e2e08a'],['#200f2e','#51308a','#e58cff'],['#2b1a0a','#a35b1c','#ffe09a'],['#0a1f1a','#1f6b4a','#d3ffb0'],['#1a1a20','#4b4f63','#f3f3f3'],['#2c0a22','#a0234f','#ffc2b0'],['#06222c','#15779a','#ffe27a'],['#23130b','#6d3a26','#8fe3ff']];
const ART=[
 (x,w,h,p)=>{x.fillStyle=p[2];x.beginPath();x.arc(w*.5,h*.42,120,0,7);x.fill();poly(x,[[0,h],[0,h*.62],[w*.3,h*.42],[w*.55,h*.66],[w*.75,h*.5],[w,h*.7],[w,h]],p[0]);},
 (x,w,h,p)=>{poly(x,[[w*.5,h*.2],[w*.72,h*.68],[w*.5,h*.58],[w*.28,h*.68]],p[2]);for(let i=0;i<40;i++){x.fillStyle='#fff';x.fillRect(rnd(i)*w,rnd(i+.4)*h*.8,4,4);}poly(x,[[w*.44,h*.63],[w*.56,h*.63],[w*.5,h*.84]],'#ff8528');},
 (x,w,h,p)=>{x.fillStyle=p[0];x.fillRect(w*.2,h*.4,w*.6,h*.4);for(const q of[.14,.42,.7]){x.fillRect(w*q,h*.28,w*.16,h*.5);for(let i=0;i<3;i++)x.fillRect(w*q+i*w*.06,h*.25,w*.04,30);}x.fillStyle=p[2];x.beginPath();x.arc(w*.5,h*.72,44,Math.PI,0);x.fill();x.fillRect(w*.5-44,h*.72,88,h*.1);},
 (x,w,h,p)=>{poly(x,[[w*.46,h*.4],[w*.54,h*.4],[w*1.1,h],[-w*.1,h]],p[0]);for(let i=0;i<5;i++){const y=h*(.44+i*i*.032+i*.02),s=4+i*7;x.fillStyle=p[2];x.fillRect(w*.5-s/2,y,s,s*2);}poly(x,[[w*.3,h*.76],[w*.38,h*.64],[w*.62,h*.64],[w*.7,h*.76],[w*.7,h*.84],[w*.3,h*.84]],'#e5484d');},
 (x,w,h,p)=>{x.save();x.translate(w*.5,h*.48);x.rotate(.5);x.fillStyle=p[2];x.fillRect(-14,-210,28,300);poly(x,[[-14,-210],[14,-210],[0,-250]],p[2]);x.fillStyle=p[0];x.fillRect(-70,90,140,24);x.fillRect(-13,110,26,90);x.restore();},
 (x,w,h,p)=>{x.fillStyle=p[2];x.beginPath();x.arc(w*.5,h*.45,130,0,7);x.fill();x.strokeStyle=p[0];x.lineWidth=20;x.beginPath();x.ellipse(w*.5,h*.45,215,54,-.35,0,7);x.stroke();},
 (x,w,h,p)=>{for(let i=0;i<9;i++){x.fillStyle=i%2?p[0]:p[1];const b=120+rnd(i+2)*320;x.fillRect(i*w/9,h*.85-b,w/9+1,b+200);x.fillStyle=p[2];for(let k=0;k<8;k++)if(rnd(i*9+k)>.5)x.fillRect(i*w/9+12,h*.85-b+18+k*36,18,14);}},
 (x,w,h,p)=>{x.strokeStyle=p[2];x.lineWidth=16;for(let i=0;i<7;i++){const r=40+i*30;x.beginPath();x.arc(w*.5,h*.47,r,i*.9,i*.9+5);x.stroke();}},
 (x,w,h,p)=>{x.fillStyle=p[2];x.beginPath();x.arc(w*.5,h*.45,150,0,7);x.fill();for(let i=0;i<6;i++){const a=i/6*6.283;x.fillStyle=p[0];x.beginPath();x.arc(w*.5+Math.cos(a)*96,h*.45+Math.sin(a)*96,34,0,7);x.fill();}x.beginPath();x.arc(w*.5,h*.45,38,0,7);x.fill();},
 (x,w,h,p)=>{x.fillStyle=p[2];x.beginPath();x.ellipse(w*.5,h*.46,200,104,0,0,7);x.fill();x.fillStyle=p[0];x.beginPath();x.arc(w*.5,h*.46,84,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(w*.5+26,h*.46-28,20,0,7);x.fill();},
 (x,w,h,p)=>{for(let i=0;i<5;i++){x.fillStyle=i%2?p[1]:p[0];x.beginPath();x.moveTo(0,h);for(let a=0;a<=w;a+=16)x.lineTo(a,h*(.55+i*.09)+Math.sin(a*.02+i*2)*20);x.lineTo(w,h);x.fill();}poly(x,[[w*.3,h*.54],[w*.7,h*.54],[w*.62,h*.62],[w*.38,h*.62]],p[2]);poly(x,[[w*.5,h*.26],[w*.5,h*.52],[w*.68,h*.52]],'#f5f6f4');},
 (x,w,h,p)=>{x.fillStyle=p[2];x.beginPath();x.roundRect(w*.28,h*.28,w*.44,h*.26,30);x.fill();x.fillStyle=p[0];x.beginPath();x.arc(w*.4,h*.41,30,0,7);x.arc(w*.6,h*.41,30,0,7);x.fill();x.fillStyle=p[2];x.fillRect(w*.22,h*.57,w*.56,h*.2);x.fillRect(w*.49,h*.2,12,h*.09);}];
export const cover=ART.map((a,i)=>tex(512,720,(x,w,h)=>{const p=PAL[i];x.fillStyle=grad(x,0,0,0,h,p[0],p[1],p[0]);x.fillRect(0,0,w,h);a(x,w,h,p);x.fillStyle=grad(x,0,h*.76,0,h,'rgba(8,12,16,0)','rgba(8,12,16,.92)');x.fillRect(0,h*.76,w,h*.24);bars(x,56,h-104,[250+rnd(i)*150],'#f5f6f4',30);bars(x,56,h-54,[150+rnd(i+.5)*120],p[2],14);}));
export const CW=9,CH=5,CX=(i)=>((i%CW)-(CW-1)/2)*2.36,CY=(i)=>2.0+(CH-1-Math.floor(i/CW))*3.12;
export const cards=[...Array(CW*CH)].map((_,i)=>{const k=((i%CW)*5+Math.floor(i/CW)*7+(i%CW>4?1:0))%12;const m=panel(2.06,2.9,.62,{map:cover[k],emT:.5,col:c.dk2,gl:.6,cut:.05,edge:c.te,edK:0});m.i=i;return m;});
/* natpisi popusta: raspon 10–50 % je Valveov podatak o prvoj velikoj rasprodaji */
const DS=[10,25,50,33,15,50,20,40,10,50,30];
const dt=[...new Set(DS)].reduce((o,v)=>(o[v]=tex(320,150,(x,w,h)=>{x.fillStyle=X.or;x.fillRect(0,0,w,h);x.fillStyle="#000";x.textAlign='center';fit(x,'-'+v+'%',w/2,112,290,116);}),o),{});
export const tags=cards.map((q,i)=>{const m=panel(1.35,.63,.1,{map:dt[DS[(i*7)%11]],emT:.3,col:c.or,gl:.05,cut:.04,edge:c.or,edK:.2});return m;});
/* ---------- dijalog u uvodu (ilustracija, ne stvarni prozor) ---------- */
export const dlg=panel(7.4,2.9,.22,{map:tex(1184,464,(x,w,h,dn=0)=>{x.fillStyle=grad(x,0,0,0,h,'#5b6853','#434d3b');x.fillRect(0,0,w,h);x.fillStyle=X.olt;x.textAlign='center';fit(x,'Instalirati Steam?',w/2,165,1000,104);for(const[s,q,on]of[['DA',.29,0],['NE',.71,dn]]){x.fillStyle=on?X.rd:'#343c2d';x.fillRect(w*q-190,250,380,146);x.fillStyle=on?'#fff':X.olt;fit(x,s,w*q,360,330,104);}}),emT:.32,col:c.ol,gl:.35,cut:.05,edge:c.ol3,edK:.4});
const cg=(()=>{const p=[[0,0],[0,-1.7],[.4,-1.34],[.68,-1.98],[.98,-1.85],[.7,-1.22],[1.2,-1.2]];const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:.16,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2});return g;})();
export const cur=mesh(cg,{col:c.tx,em:.75,gl:.6});
/* ---------- soba oko 2001. ---------- */
export const room=new Inst(900);export const roomM=[];const rm=(m,x0,y,z,ry=0,rx=0,rz=0)=>{m.position.set(x0,y,z);m.rotation.set(rx,ry,rz);roomM.push(m);return m;};
export const CR=[-1.6,8.55,Z.rm];
{const L=room,z=Z.rm;for(let i=0;i<22;i++)L.put([-13+i*1.25,.06,z+8],[1.2,.12,40],mixc(c.wd,c.wd2,rnd(i)),[0,.62,0]);
 // zid sa otvorom iza monitora: kamera kasnije stvarno prolazi kroz ekran
 const wl=[.105,.062,.085],zw=z-9;L.put([-10.3,12,zw],[10.8,24,.5],wl,[0,.15]);L.put([8.6,12,zw],[13.8,24,.5],wl,[0,.15]);L.put([-1.6,2.9,zw],[6.7,5.8,.5],wl,[0,.15]);L.put([-1.6,17.8,zw],[6.7,12.4,.5],wl,[0,.15]);
 for(const s of[-1,1])L.put([s*13.2,12,z+10],[.5,24,40],wl,[0,.15]);
 // sto
 L.put([0,4.75,z-1.5],[17,.5,13.5],c.wd,[0,.7,0]);L.put([0,4.35,z+5.1],[17,.35,.2],c.wd2,[0,.5]);for(const s of[-8,8])L.put([s,2.2,z-1.5],[.6,4.5,12],c.wd2,[0,.4]);
 // CRT: okvir i lijevak bez zadnje strane
 const[cx,cy]=CR,b=c.bei;L.put([cx,cy+3.05,z-.3],[8.3,.75,1.5],b,[0,.4]);L.put([cx,cy-3.2,z-.3],[8.3,1.05,1.5],b,[0,.4]);for(const s of[-1,1])L.put([cx+s*3.78,cy,z-.3],[.75,6.6,1.5],b,[0,.4]);
 for(let i=0;i<7;i++){const k=1-i*.055,zz=z-1.4-i*.95;L.put([cx,cy+3.25*k,zz],[7.7*k,.4,1],c.bei2,[0,.3]);L.put([cx,cy-3.3*k,zz],[7.7*k,.4,1],c.bei2,[0,.3]);for(const s of[-1,1])L.put([cx+s*3.75*k,cy,zz],[.4,6.6*k,1],c.bei2,[0,.3]);}
 L.put([cx,5.08,z-1],[4.6,.3,3.6],c.bei2,[0,.4]);L.put([cx+3.1,cy-3.2,z+.5],[.5,.18,.1],[.2,.9,.3],[2,.3]);for(let i=0;i<4;i++)L.put([cx-3+i*.55,cy-3.25,z+.5],[.32,.14,.12],c.bei2,[0,.4]);
 // kućište računara
 const tx=4.55;L.put([tx,8.7,z-2.8],[3.0,7.4,6.4],b,[0,.35]);for(let i=0;i<3;i++)L.put([tx,11.5-i*1.0,z+.42],[2.55,.82,.12],mixc(b,c.bei2,.5),[0,.4]);L.put([tx,8.25,z+.42],[2.1,.36,.1],c.dk2,[0,.4]);L.put([tx+.6,7.1,z+.45],[.7,.7,.16],c.bei2,[0,.5]);L.put([tx-.7,7.2,z+.46],[.18,.1,.08],[.2,.9,.3],[2.4,.3]);L.put([tx-.7,6.95,z+.46],[.18,.1,.08],c.or,[2.2,.3]);for(let i=0;i<6;i++)L.put([tx,5.4+i*.17,z+.42],[2.2,.06,.08],c.dk,[0,.3]);
 // tastatura, miš, podloga
 L.put([cx-.1,5.16,z+3.6],[6.2,.28,2.1],b,[0,.35],quat([1,0,0],.05));for(let r=0;r<5;r++)for(let k=0;k<17;k++)L.put([cx-2.95+k*.355,5.36+(.0),z+2.86+r*.37],[.3,.14,.31],k>13||r===0?c.bei2:mixc(b,c.tx,.35),[0,.35]);
 L.put([4.2,5.03,z+3.6],[2.6,.05,2.3],[.02,.03,.06],[0,.1]);L.put([4.2,5.24,z+3.6],[.72,.38,1.1],b,[0,.5]);L.put([4.05,5.44,z+3.3],[.3,.06,.42],c.bei2,[0,.5]);L.put([4.36,5.44,z+3.3],[.3,.06,.42],c.bei2,[0,.5]);
 // stubić diskova, disketa, papirići, lampa
 for(let i=0;i<9;i++)L.put([6.9,5.08+i*.09,z+2.6],[1.35,.07,1.35],i%3?c.st:c.mu,[0,.9,.3]);L.put([-6.6,5.04,z+4.2],[1.1,.07,1.1],[.03,.06,.16],[0,.4],quat([0,1,0],.4));
 for(const[a,q,col,r]of[[cx-2.4,cy-3.15,[.85,.72,.12],.08],[cx-1.2,cy-3.2,[.25,.6,.15],-.07]])L.put([a,q,z+.52],[.85,.8,.03],col,[.12,.2],quat([0,0,1],r));
 L.put([-7.2,5.12,z-1],[1.8,.2,1.8],c.dk2,[0,.6]);L.put([-7.2,7.4,z-1],[.16,4.6,.16],c.dk2,[0,.7,.6],quat([0,0,1],.12));L.put([-6.7,9.9,z-.6],[1.9,.8,1.5],c.dk2,[0,.7,.5],quat([0,0,1],.35));L.put([-6.6,9.46,z-.6],[1.4,.1,1.1],[1,.62,.25],[3,.3],quat([0,0,1],.35));
 // polica sa kutijama
 L.put([-5.4,13.1,zw+1.3],[7.6,.3,2.4],c.wd,[0,.6]);for(let i=0;i<4;i++){const h=2.9+rnd(i+3)*.4;L.put([-8.5+i*.86,13.25+h/2,zw+1.3],[.8,h,1.9],mixc(lin(PAL[(i*5+1)%12][1]),lin(PAL[(i*5+1)%12][2]),.15),[0,.5]);L.put([-8.5+i*.86,13.25+h*.62,zw+2.27],[.5,h*.45,.03],lin(PAL[(i*5+1)%12][2]),[.1,.3]);L.put([-8.5+i*.86,13.25+h*.2,zw+2.27],[.5,.22,.03],c.tx,[.1,.3]);}
 L.done();}
/* prozor sa roletnama i zalazak */
rm(panel(6.6,6.4,.1,{map:tex(700,680,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,'#5a2a6e','#d2553c','#ffb04a','#7a2f3a');x.fillRect(0,0,w,h);const l=x.createRadialGradient(w*.55,h*.6,10,w*.55,h*.6,240);l.addColorStop(0,'#fff3c4');l.addColorStop(.25,'#ffd97a');l.addColorStop(1,'rgba(255,170,70,0)');x.fillStyle=l;x.fillRect(0,0,w,h);for(let i=0;i<10;i++)poly(x,[[i*75,h],[i*75,h*(.72+rnd(i)*.12)],[i*75+70,h*(.72+rnd(i)*.12)],[i*75+70,h]],'#3a1730');x.fillStyle='rgba(60,22,26,.86)';for(let i=0;i<17;i++)x.fillRect(0,i*42,w,17);x.fillStyle='#5b3a22';x.fillRect(0,0,w,20);x.fillRect(w/2-9,0,18,h);x.fillRect(0,0,22,h);x.fillRect(w-22,0,22,h);}),emT:1.5,col:c.wd2,cut:.02}),3.0,16.2,Z.rm-8.5);
for(const[k,a,y,w,r]of[[3,-3.9,14.75,2.1,.1],[7,-2.2,14.6,2.0,-.12]])rm(panel(w,w*1.41,.7,{map:cover[k],emT:.22,col:c.dk2,gl:.5,cut:.02}),a,y,Z.rm-7.4,r,-.06);
[[0,-7.4,10.2,2.7],[5,8.3,15.2,3.0],[9,-7.6,6.9,0]].forEach(([k,a,y,w],i)=>{if(w)rm(panel(w,w*1.41,.05,{map:cover[k],emT:.16,col:c.dk2,gl:.25,cut:.01}),a,y,Z.rm-8.6,0,0,(i-.5)*.03);});
// gitara, šolja, kutije na stolu
{const s=new T.Shape();s.moveTo(0,-2.1);s.bezierCurveTo(1.6,-2.1,1.7,-.5,1.0,.1);s.bezierCurveTo(1.5,1,.9,1.9,0,1.9);s.bezierCurveTo(-.9,1.9,-1.5,1,-1.0,.1);s.bezierCurveTo(-1.7,-.5,-1.6,-2.1,0,-2.1);const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2});rm(mesh(g,{col:[.50,.22,.07],gl:.9,em:.06}),8.6,3.2,Z.rm-6.4,-.2,-.12,.1);rm(mesh(new T.BoxGeometry(.5,5.4,.25),{col:c.wd2,gl:.6}),8.2,7.3,Z.rm-6.4,-.2,-.12,.1);rm(mesh(new T.CylinderGeometry(.42,.42,.06,24),{col:c.dk,gl:.4}),8.65,3.6,Z.rm-5.72,0,1.45,0);}
rm(mesh(new T.CylinderGeometry(.48,.44,1.15,28),{col:[.62,.63,.6],gl:.75,em:.03}),2.5,5.6,Z.rm+4.6);rm(mesh(new T.TorusGeometry(.3,.08,10,20),{col:[.62,.63,.6],gl:.75}),3.05,5.65,Z.rm+4.6);
export const bigBox=rm(panel(2.9,3.7,.85,{map:cover[1],emT:.32,col:[.05,.12,.14],gl:.55,cut:.03}),-5.6,6.85,Z.rm+3.6,.42);
export const lid=rm(mesh(new T.BoxGeometry(2.9,.09,.85),{col:[.05,.12,.14],gl:.5}),-5.6,8.75,Z.rm+3.6,.42);
export const tray=rm(mesh(new T.BoxGeometry(2.3,.12,2.6),{col:c.bei2,gl:.4}),4.55,11.5,Z.rm-1);
/* ekran monitora: originalni interfejs, bez Windows elemenata */
export const crtT=tex(960,768,(x,w,h,m=0,p=0,q=0)=>{x.fillStyle=grad(x,0,0,0,h,'#0b2a2a','#081a1e');x.fillRect(0,0,w,h);if(m===0){x.strokeStyle='rgba(64,201,177,.35)';x.lineWidth=3;for(let i=0;i<14;i++){x.beginPath();x.moveTo(w/2,h*.45);x.lineTo(-200+i*105,h);x.stroke();x.beginPath();x.moveTo(0,h*(.45+i*i*.0035));x.lineTo(w,h*(.45+i*i*.0035));x.stroke();}x.fillStyle='#ff8528';x.beginPath();x.arc(w/2,h*.36,90,0,7);x.fill();}
 else{x.fillStyle='#b9c2b4';x.fillRect(70,70,w-140,h-140);x.fillStyle=m===1?'#28506a':'#6a3f1c';x.fillRect(82,82,w-164,92);x.textAlign='left';x.fillStyle='#fff';x.font=F(700,62);x.fillText(m===1?'INSTALACIJA':'ZAKRPE',112,150);
  if(m===1){x.fillStyle='#1a2429';x.font=F(700,190);x.textAlign='center';x.fillText(Math.round(p*100)+'%',w/2,440);x.fillStyle='#5d6a66';x.fillRect(130,520,w-260,82);x.fillStyle='#28506a';for(let i=0;i<20;i++)if(i<p*20)x.fillRect(142+i*34,532,27,58);}
  else for(let i=0;i<3;i++){const y=236+i*142,k=clamp(p*3-i);x.fillStyle='#1a2429';x.font=F(700,54);x.textAlign='left';x.fillText(['zakrpa 1','zakrpa 2','zakrpa 3'][i],130,y+40);x.textAlign='right';x.fillText(k<=0?'čeka':k<1?Math.round(k*100)+'%':'OK',w-130,y+40);x.fillStyle='#5d6a66';x.fillRect(130,y+58,w-260,36);x.fillStyle=k<1?X.or:'#2c8a62';x.fillRect(130,y+58,(w-260)*k,36);}}
 x.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<h;i+=6)x.fillRect(0,i,w,2);if(q>0){x.fillStyle=`rgba(76,88,68,${q})`;x.fillRect(0,0,w,h);}});
export const TX=14,TY=11,tiles=[...Array(TX*TY)].map((_,i)=>{const a=i%TX,b=Math.floor(i/TX),W=6.85/TX,H=5.55/TY;const m=panel(W,H,.1,{map:crtT,uvr:[a/TX,b/TY,1/TX,1/TY],emT:1.05,col:c.dk,gl:.75,cut:0,cast:false});m.h=[CR[0]+(a-(TX-1)/2)*W,CR[1]+(b-(TY-1)/2)*H,Z.rm-.1-.16*(((a/(TX-1)-.5)*2)**2+((b/(TY-1)-.5)*2)**2)];m.r=rnd(i);m.i=i;return m;});
/* ---------- digitalni prostor: stalci duž puta, maslinasta → plava ---------- */
export const hall=new Inst(5200);{const L=hall;for(let k=0;k<37;k++){const z=-70-k*10;const u=clamp((-z-150)/110),a=mixc(c.gd,c.te,u),b=mixc(c.ol3,c.blu,u),bo=mixc([.030,.036,.026],[.014,.022,.032],u);for(const s of[-1,1]){L.put([s*14.5,9,z],[1.2,18,1.6],bo,[0,.75,.6]);L.put([s*13.86,8,z],[.07,13,.14],s<0?a:b,[1.9,.5]);L.put([s*16,5.4,z+5],[1.6,10.8,7.6],bo,[0,.6,.4]);
   for(let r=0;r<7;r++)for(let d=0;d<5;d++){const q=rnd(r*7+d*3.1+k*1.7+(s+2)*11);if(q<.25)continue;L.put([s*15.1,1.1+r*1.42,z+1.9+d*1.45+q*.5],[.1,.12,.3+q*.35],q>.7?a:b,[1.9*q,.3]);}}
  L.put([0,.03,z],[22,.03,.08],b,[.35,.2]);}L.done();}
/* ---------- verzije Counter-Strikea ---------- */
export const vers=['1.3','1.4','1.5','1.6'].map((s,i)=>{const m=mesh(text3(s,{h:3.6,depth:1.0,bevel:.07}),{col:(i===3?c.gd:c.ol3).map(v=>v*1.1),em:i===3?.6:.3,gl:.8,me:.2});m.i=i;return m;});
/* ---------- rekonstrukcija klijenta iz 2003. ---------- */
const GM=['Counter-Strike','Half-Life','Day of Defeat','Team Fortress Classic'];
export const cliT=tex(1400,1040,(x,w,h,p=0,sel=0)=>{x.fillStyle=X.ol;x.fillRect(0,0,w,h);x.fillStyle='#889180';x.fillRect(0,0,w,5);x.fillRect(0,0,5,h);x.fillStyle='#282e22';x.fillRect(0,h-5,w,5);x.fillRect(w-5,0,5,h);
 steam2(x,74,72,34,X.olt);x.textAlign='left';x.fillStyle=X.olt;x.font=F(700,58);x.fillText('Steam',126,92);x.textAlign='right';x.font=F(700,58);x.fillText('×',w-50,90);
 x.textAlign='left';['Games','Servers','Friends','Settings'].forEach((s,i)=>{const a=44+i*318;x.fillStyle=i?'#3e4637':X.ol3;x.fillRect(a,142,300,84);x.fillStyle=i?'#a0aa95':'#fff';x.textAlign='center';fit(x,s,a+150,202,270,54,500,IN);});
 x.fillStyle=X.ol2;x.fillRect(44,226,w-88,618);x.fillStyle=X.gd;x.textAlign='left';x.font=F(700,42,IN);x.fillText('MY GAMES',80,290);
 GM.forEach((s,i)=>{const y=316+i*128,k=clamp(p*4.2-i*.75);if(i===sel){x.fillStyle='#958831';x.fillRect(58,y,w-116,118);}x.fillStyle=i===sel?'#fff':X.olt;x.textAlign='left';x.font=F(500,56,IN);x.fillText(s,88,y+76);x.textAlign='right';x.font=F(500,46,IN);x.fillStyle=k>=1?'#d9e8a0':'#c3cbb8';x.fillText(k<=0?'':k<1?'Updating '+Math.round(k*100)+'%':'Ready',w-88,y+66);if(k>0){x.fillStyle='#262c20';x.fillRect(w-470,y+84,382,16);x.fillStyle=X.gd;x.fillRect(w-470,y+84,382*k,16);}});
 x.fillStyle=X.ol3;x.fillRect(w-408,882,364,108);x.fillStyle='#fff';x.textAlign='center';x.font=F(700,52,IN);x.fillText('Launch',w-226,955);x.fillStyle='#a0aa95';x.textAlign='left';x.font=F(500,42,IN);x.fillText('Rekonstrukcija',52,952);});
export const cli=panel(10.6,7.87,.35,{map:cliT,emT:.34,col:c.ol,gl:.35,cut:.04,edge:c.ol3,edK:.35});cli.position.set(0,7.6,Z.cl);
/* ---------- server i računari ---------- */
export const srv=new Inst(420,{dyn:true});export const pcs=[...Array(11)].map((_,i)=>{const a=(i-5)*.262,r=13.5;return[Math.sin(a)*r*.82,2.6+(i%2)*.0,Z.sv+3+Math.cos(a)*9.5,a];});
export const pcT=tex(256,200,(x,w,h,e=0)=>{x.fillStyle=e?'#3a1013':'#3e4637';x.fillRect(0,0,w,h);if(e){x.fillStyle=X.rd;x.font=F(700,150);x.textAlign='center';x.fillText('!',w/2,152);}else steam2(x,w/2,h/2,62,X.olt);});
export const pcE=tex(256,200,(x,w,h)=>{x.fillStyle='#3a1013';x.fillRect(0,0,w,h);x.fillStyle=X.rd;x.font=F(700,150);x.textAlign='center';x.fillText('!',w/2,152);});
export const pcS=pcs.map(p=>{const m=panel(1.75,1.4,.08,{map:pcT,emT:1.0,col:c.dk,gl:.6,cut:.03,cast:false});m.position.set(p[0]+Math.sin(p[3])*.72,p[1]+.15,p[2]+Math.cos(p[3])*.72);m.rotation.y=p[3];return m;});
/* ---------- Half-Life 2: neutralna rekonstrukcija kutije ---------- */
const lam=(x,cx,cy,r,col)=>{x.strokeStyle=col;x.lineWidth=r*.17;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.lineWidth=r*.2;x.lineJoin='miter';x.beginPath();x.moveTo(cx-r*.38,cy-r*.56);x.lineTo(cx-r*.14,cy-r*.56);x.lineTo(cx+r*.36,cy+r*.55);x.lineTo(cx+r*.62,cy+r*.45);x.stroke();x.beginPath();x.moveTo(cx+r*.0,cy-r*.12);x.lineTo(cx-r*.42,cy+r*.56);x.stroke();};
const hlFront=tex(720,1008,(x,w,h)=>{x.fillStyle=grad(x,0,0,w,h,'#2b3236','#59605f','#22282b');x.fillRect(0,0,w,h);x.fillStyle=grad(x,0,h*.45,0,h,'rgba(0,0,0,0)','rgba(8,10,12,.9)');x.fillRect(0,h*.45,w,h);for(let i=0;i<7;i++){x.fillStyle='rgba(15,20,23,.75)';const b=130+rnd(i+4)*210;x.fillRect(i*w/7,h*.80-b,w/7+1,b+h);}poly(x,[[w*.62,h*.80],[w*.66,h*.27],[w*.70,h*.22],[w*.74,h*.27],[w*.78,h*.80]],'#171d20');lam(x,w*.34,h*.42,132,X.or);x.textAlign='center';x.fillStyle='#fff';x.letterSpacing='14px';fit(x,'HALF-LIFE 2',w/2+6,175,620,92);x.letterSpacing='0px';x.fillStyle='rgba(255,255,255,.8)';fit(x,'PC',90,h-50,120,54);});
const hlIn=tex(720,1008,(x,w,h)=>{x.fillStyle='#14191c';x.fillRect(0,0,w,h);x.strokeStyle='#2c353a';x.lineWidth=14;x.beginPath();x.arc(w/2,h*.45,310,0,7);x.stroke();x.fillStyle='#2c353a';x.beginPath();x.arc(w/2,h*.45,60,0,7);x.fill();});
export const hlG=new T.Group();scene.add(hlG);export const hlB=panel(5.0,7.0,.5,{map:hlIn,emT:.6,col:c.dk2,gl:.6,cut:.08,edge:c.or,edK:.12,parent:hlG});
export const hlP=new T.Group();hlP.position.set(-2.5,0,.36);hlG.add(hlP);export const hlF=panel(5.0,7.0,.2,{map:hlFront,emT:.8,col:c.dk2,gl:.7,cut:.08,edge:c.or,edK:.12,parent:hlP});hlF.position.x=2.5;
export const accT=tex(1100,480,(x,w,h,on=0,k=0)=>{x.fillStyle=X.ol;x.fillRect(0,0,w,h);x.fillStyle='#889180';x.fillRect(0,0,w,5);steam2(x,160,h/2,104,on?'#fff':X.olt);x.textAlign='left';x.fillStyle=X.olt;fit(x,'STEAM NALOG',310,150,740,84);x.fillStyle='#262c20';x.fillRect(310,205,730,70);x.fillStyle=on?X.te:X.gd;x.fillRect(310,205,730*k,70);x.fillStyle=on?'#a8f0df':'#c3cbb8';fit(x,on?'AKTIVIRANO':'HALF-LIFE 2: čeka aktivaciju',310,385,740,on?96:64);});
export const acc=panel(8.0,3.49,.3,{map:accT,emT:.36,col:c.ol,gl:.35,cut:.05,edge:c.ol3,edK:.4});
export const lock=(()=>{const g=new T.Group();scene.add(g);const b=mesh(new T.BoxGeometry(1.5,1.25,.55),{col:c.or.map(v=>v*.7),em:.22,gl:.8,me:.3,parent:g});const s=mesh(new T.TorusGeometry(.5,.16,12,30,Math.PI),{col:[.03,.035,.04],em:0,gl:.9,me:.2,parent:g});const kh=mesh(new T.BoxGeometry(.2,.5,.1),{col:[.01,.01,.012],parent:g});kh.position.set(0,-.08,.26);const kr=mesh(new T.CylinderGeometry(.19,.19,.1,20),{col:[.01,.01,.012],parent:g});kr.rotation.x=Math.PI/2;kr.position.set(0,.14,.27);s.position.y=.62;g.s=s;g.b=b;return g;})();
/* ---------- prodavnica ---------- */
export const barT=tex(1600,190,(x,w,h,k=0)=>{const m=(a,b)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join()})`;};x.fillStyle=m('#4C5844','#1B2838');x.fillRect(0,0,w,h);steam2(x,110,h/2,62,'#fff');x.textAlign='left';x.fillStyle='#fff';x.font=F(700,84);x.fillText('PRODAVNICA',214,125);x.fillStyle=m('#3e4637','#2A475E');x.beginPath();x.roundRect(960,45,580,100,14);x.fill();bars(x,1000,86,[220],'rgba(255,255,255,.45)',18);});
export const storeBar=panel(13.2,1.57,.3,{map:barT,emT:.45,col:c.dk2,gl:.6,cut:.05,edge:c.blu,edK:.3});
/* ---------- podjela prihoda, mreža, čestice ---------- */
export const cubes=new Inst(110,{dyn:true});
const sph=new T.SphereGeometry(.5,12,8);export const nodes=new Inst(900,{geo:sph,dyn:true,cast:false});export const arcs=new Inst(1500,{dyn:true,cast:false});
export const swarm=new Inst(1500,{dyn:true,cast:false});
export const PS=ptsOf(x=>steam2(x,120,120,118,'#000'),8.4,1500);
export const PD=[...Array(1500)].map((_,i)=>{const r=4.2*Math.sqrt(.02+.98*rnd(i+.3)),a=rnd(i+.8)*6.283;return[Math.cos(a)*r,Math.sin(a)*r,0];});
export const SP=[...Array(620)].map((_,i)=>{const y=1-2*(i+.5)/620,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r];});
export const sym=[steam3(),steam3()];
const lab=(s,col)=>tex(700,190,(x,w,h)=>{x.fillStyle='#142230';x.fillRect(0,0,w,h);x.fillStyle=col;x.fillRect(0,0,14,h);x.textAlign='center';x.fillStyle=X.tx;fit(x,s,w/2+7,132,610,100);});
export const labs=[['COMMUNITY',X.te,-2.05,4.75],['WORKSHOP',X.or,2.05,4.75],['CLOUD',X.te,-2.05,3.35]].map(([s,col,a,y])=>{const m=panel(4.1,1.11,.16,{map:lab(s,col),emT:.9,col:c.dk2,gl:.6,cut:.06,edge:lin(col),edK:.4});m.h=[a,y];return m;});
export const deck=(()=>{const g=new T.Group();scene.add(g);const b=panel(5.2,2.2,.45,{map:tex(1040,440,(x,w,h)=>{x.fillStyle='#1b2126';x.fillRect(0,0,w,h);x.fillStyle='#22384a';x.fillRect(230,50,580,340);for(let i=0;i<4;i++){const p=PAL[i*2+1];x.fillStyle=grad(x,0,90,0,350,p[1],p[2]);x.fillRect(262+i*132,92,116,176);}bars(x,262,300,[320],'rgba(255,255,255,.6)',22);x.fillStyle='#39444c';for(const q of[118,922]){x.beginPath();x.arc(q,130,52,0,7);x.fill();x.beginPath();x.roundRect(q-58,220,116,116,16);x.fill();}}),emT:.8,col:c.dk2,gl:.6,cut:.45,edge:c.mu,edK:.2,parent:g});g.b=b;return g;})();
/* ---------- licenca ---------- */
export const licT=tex(1000,1380,(x,w,h,k=0)=>{x.fillStyle='#a9b0ac';x.fillRect(0,0,w,h);x.fillStyle=X.blu;x.fillRect(0,0,w,210);steam2(x,120,105,62,'#fff');x.textAlign='left';x.fillStyle='#fff';fit(x,'UGOVOR O KORIŠĆENJU',220,132,720,80);bars(x,90,290,[780,820,700],'#7f8a8e',26,60);x.fillStyle=k>0?`rgba(255,133,40,${.9*k})`:'rgba(0,0,0,0)';x.fillRect(66,520,w-132,280);x.fillStyle='#04070a';fit(x,'LICENCIRANO,',110,642,780,124);fit(x,'NE PRODATO',110,766,780,124);bars(x,90,880,[820,760,800,540],'#7f8a8e',26,60);x.strokeStyle='#1f8f7c';x.lineWidth=16;x.beginPath();x.arc(w-220,h-190,96,0,7);x.stroke();x.lineWidth=20;x.beginPath();x.moveTo(w-264,h-190);x.lineTo(w-232,h-156);x.lineTo(w-172,h-228);x.stroke();});
export const lic=panel(5.6,7.73,.2,{map:licT,emT:.10,col:c.mu,gl:0,cut:.08,edge:c.or,edK:.2});
export const libP=panel(4.5,6.2,.25,{map:tex(720,992,(x,w,h)=>{x.fillStyle=X.blu;x.fillRect(0,0,w,h);x.fillStyle='#101822';x.fillRect(0,0,w,130);steam2(x,72,65,38,'#fff');x.fillStyle='#fff';x.textAlign='left';x.font=F(700,64);x.fillText('BIBLIOTEKA',136,88);for(let r=0;r<3;r++)for(let k=0;k<3;k++){const i=r*3+k,p=PAL[(i*5+2)%12];x.save();x.translate(36+k*222,166+r*272);x.beginPath();x.rect(0,0,204,252);x.clip();x.scale(204/512,252/720);x.fillStyle=grad(x,0,0,0,720,p[0],p[1],p[0]);x.fillRect(0,0,512,720);ART[(i*5+2)%12](x,512,720,p);x.restore();}}),emT:.85,col:c.dk2,gl:.7,cut:.08,edge:c.blu,edK:.5});
export const phys=panel(4.0,5.6,1.1,{map:cover[0],emT:.7,col:[.10,.05,.10],gl:.6,cut:.04,edge:c.or,edK:.35});
