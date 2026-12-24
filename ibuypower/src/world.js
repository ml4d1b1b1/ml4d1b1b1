// THE DIGITAL EVIDENCE ROOM: svi objekti su originalni, građeni u kodu.
import {T,Inst,mesh,panel,beam,lin,scene} from './engine.js';
import {rnd,clamp} from './util.js';
export const SG='"Space Grotesk"',SO='Sora',IN='Inter';
export const X={bg:'#0B1014',bg2:'#151D23',or:'#FF8528',te:'#40C9B1',tx:'#F5F6F4',mu:'#A9B4BE',rd:'#E5484D'};
export const c={dk:[.012,.016,.020],dk2:[.022,.029,.035],st:[.05,.06,.07],or:lin(X.or),te:lin(X.te),tx:lin(X.tx),mu:lin(X.mu),rd:lin(X.rd),gr:[.16,.18,.2]};
export const Z={h1:0,st:-48,led:-62,ar:-105,sb:-118,bd:-170,sk:-228,va:-290,h2:-430};
const GL=await (await fetch('assets/glyphs.json')).json();
export const quat=(ax,an)=>{const s=Math.sin(an/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(an/2)];};
/* ---------- 3D slova ---------- */
export function text3(str,{h,w,depth=.8,bevel=.06,ls=0}){let x=0;const sh=[];for(const ch of str){const[adv,cmd]=GL[ch];const p=new T.ShapePath();for(const q of cmd){const f=(i)=>q[i]+(i%2?x:0);if(q[0]==='M')p.moveTo(f(1),q[2]);else if(q[0]==='L')p.lineTo(f(1),q[2]);else if(q[0]==='Q')p.quadraticCurveTo(f(1),q[2],f(3),q[4]);else p.bezierCurveTo(f(1),q[2],f(3),q[4],f(5),q[6]);}sh.push(...p.toShapes());x+=adv+ls;}
 const cap=GL.u*.7;let s=h?h/cap:1;const g0=new T.ShapeGeometry(sh,2);g0.computeBoundingBox();const b=g0.boundingBox;if(w)s=w/(b.max.x-b.min.x);const g=new T.ExtrudeGeometry(sh,{depth:depth/s,bevelEnabled:true,bevelThickness:bevel/s,bevelSize:bevel/s,bevelOffset:-bevel/s,bevelSegments:2,curveSegments:10});g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-depth/s/2);g.scale(s,s,s);g.w=(b.max.x-b.min.x)*s;g.h=(b.max.y-b.min.y)*s;return g;}
/* ---------- teksture ---------- */
export function tex(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.draw=(...a)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);fn(x,w,h,...a);t.needsUpdate=true;};t.draw();return t;}
const bgG=(x,w,h,a,b)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,a);l.addColorStop(1,b);x.fillStyle=l;x.fillRect(0,0,w,h);};
const F=(w,s,f=SG)=>`${w} ${s}px ${f}`;
const fit=(x,s,cx,y,mw,sz,wt=700,f=SG)=>{x.font=F(wt,sz,f);const m=x.measureText(s).width;if(m>mw)x.font=F(wt,sz*mw/m,f);x.fillText(s,cx,y);};
// neutralna silueta igrača sa slušalicama: ista za sve, nije portret stvarne osobe
function bust(x,cx,y,s,col,rim){x.save();x.translate(cx,y);x.scale(s,s);const l=x.createLinearGradient(-80,0,90,0);l.addColorStop(0,col);l.addColorStop(1,'#0d1419');x.fillStyle=l;x.beginPath();x.moveTo(-150,215);x.bezierCurveTo(-150,120,-95,96,-42,82);x.lineTo(-36,40);x.lineTo(36,40);x.lineTo(42,82);x.bezierCurveTo(95,96,150,120,150,215);x.closePath();x.fill();x.beginPath();x.ellipse(0,-12,58,74,0,0,7);x.fill();x.strokeStyle=rim;x.lineWidth=13;x.beginPath();x.arc(0,-24,74,Math.PI*1.04,Math.PI*1.96);x.stroke();x.fillStyle=rim;for(const q of[-1,1]){x.beginPath();x.roundRect(q*74-15,-34,30,56,13);x.fill();}x.lineWidth=6;x.beginPath();x.moveTo(-72,20);x.quadraticCurveTo(-60,56,-22,52);x.stroke();x.restore();}
export const prof=(name,tag,col)=>tex(512,896,(x,w,h)=>{bgG(x,w,h,'#22303a','#0d1419');x.strokeStyle='rgba(169,180,190,.10)';x.lineWidth=2;for(let i=1;i<8;i++){x.beginPath();x.moveTo(0,i*92);x.lineTo(w,i*92);x.stroke();}bust(x,w/2,350,1.45,'#5d707d',col);bgG;const l=x.createLinearGradient(0,h*.56,0,h*.74);l.addColorStop(0,'rgba(11,16,20,0)');l.addColorStop(1,'rgba(11,16,20,1)');x.fillStyle=l;x.fillRect(0,h*.56,w,h*.44);x.textAlign='center';x.fillStyle=X.tx;fit(x,name,w/2,h-118,440,120);x.fillStyle=col;if(tag){x.fillRect(0,h-86,w,86);x.fillStyle=col===X.rd?X.tx:'#04110e';fit(x,tag,w/2,h-22,470,70);}else x.fillRect(w/2-50,h-66,100,12);});
const NM=['DaZeD','swag','AZK','steel','Skadoodle'];
export const TX={};
for(const n of NM)TX[n]=prof(n,'',X.or);
for(const n of NM.slice(0,4))TX[n+'X']=prof(n,'ZABRANA',X.rd);
TX.skaOK=prof('Skadoodle','BEZ ZABRANE',X.te);TX.steelOK=prof('steel','ISTEKLA',X.te);TX.swagOK=prof('swag','ISTEKLA',X.te);TX.dzN=prof('DaZeD','',X.mu);TX.azN=prof('AZK','',X.mu);
const plaque=(s,col)=>tex(1024,220,(x,w,h)=>{x.fillStyle='#10171c';x.fillRect(0,0,w,h);x.fillStyle=col;x.fillRect(0,h-16,w,16);x.textAlign='center';x.fillStyle=X.tx;fit(x,s,w/2,148,940,136);});
/* ---------- stalna arhitektura hola (razmak 10, zato se petlja poklapa) ---------- */
export const hall=new Inst(9000);{const L=hall;for(let k=6;k>=-88;k--){const z=k*10;for(const s of[-1,1]){L.put([s*14,11.5,z],[1.3,23,1.7],c.dk2,[0,.75,.6]);L.put([s*13.28,9.5,z],[.08,15,.16],s<0?c.or:c.te,[2.3,.5]);L.put([s*15.4,4.6,z+5],[1.6,9.2,7.6],c.dk,[0,.6,.4]);
   for(let r=0;r<6;r++){L.put([s*14.56,1.1+r*1.42,z+5],[.12,1.16,7.0],c.dk2,[0,.7,.5]);for(let d=0;d<4;d++){const q=rnd(r*7+d*3.1+(s+2)*11);L.put([s*14.46,1.1+r*1.42,z+2.2+d*1.75+q*.6],[.06,.1,.32+q*.3],q>.72?c.or:q>.3?c.te:c.mu,[q>.3?2.2:.5,.3]);}}
   L.put([s*15.2,15.6,z+5],[.6,10.5,8.2],c.dk,[0,.5,.3]);}
  L.put([0,23.2,z],[29,1.1,1.5],c.dk2,[0,.7,.6]);L.put([0,22.55,z],[9,.1,.22],c.tx,[1.7,.2]);for(const q of[-7,7])L.put([q,23.9,z+5],[1,.5,10],c.dk,[0,.4,.4]);}
 L.done();}
/* ---------- 1/8: 4 : 16 ---------- */
export const heroes=[Z.h1,Z.h2].map(z=>{const o={z,all:[]};const mk=(g,col,x0)=>{const m=mesh(g,{col:col.map(v=>v*.8),em:.62,gl:.8,me:.15});m.position.set(x0,3.7,z);o.all.push(m);m.x0=x0;return m;};
 const g4=text3('4',{h:3.8,depth:1.1,bevel:.07}),gc=text3(':',{h:2.4,depth:.9,bevel:.06}),g16=text3('16',{h:3.8,depth:1.1,bevel:.07});const gap=.42,tot=g4.w+gc.w+g16.w+gap*2;let x=-tot/2;o.d4=mk(g4,c.or,x+g4.w/2);x+=g4.w+gap;o.dc=mk(gc,c.tx,x+gc.w/2);o.dc.position.y=4.3;x+=gc.w+gap;o.d16=mk(g16,c.te,x+g16.w/2);
 const pl=(s,col,x0,w)=>{const m=panel(w,.98,1.7,{map:TX['pl'+s]??=plaque(s,col),emT:.75,col:c.dk2,gl:.7,cut:.06,edge:col===X.or?c.or:c.te,edK:.3});m.position.set(x0,2.75,z+.35);o.all.push(m);m.x0=x0;return m;};o.p4=pl('iBUYPOWER',X.or,-2.62,4.9);o.p16=pl('NETCODEGUIDES',X.te,2.62,4.9);
 o.pr=NM.slice(0,4).map((n,i)=>{const m=panel(2.5,4.4,.16,{map:TX[n],emT:.62,col:c.dk2,gl:.85,edge:c.rd,edK:0});const a=(i-1.5);m.position.set(a*2.78,11.9-Math.abs(a)*.12,z-3.6+Math.abs(a)*.5);m.rotation.y=-a*.10;o.all.push(m);m.b=m.position.clone();return m;});return o;});
/* ---------- 2: scena ---------- */
export const stage=new Inst(400);{const L=stage,z=Z.st;L.put([0,.5,z-3],[25,1,18],c.dk2,[0,.8,.4]);L.put([0,.95,z+6.05],[25,.12,.12],c.or,[2.6,.3]);L.put([0,.3,z+6.05],[25,.08,.1],c.te,[2,.3]);for(const s of[-1,1]){L.put([s*11.6,8.5,Z.led+1],[.7,17,.7],c.dk2,[0,.8,.7]);for(let i=0;i<13;i++)L.put([s*11.6,1.4+i*1.25,Z.led+1.4],[.9,.1,.1],c.st,[0,.8,.7],quat([0,0,1],i%2?.6:-.6));}L.put([0,17.2,Z.led+1],[24,.7,.7],c.dk2,[0,.8,.7]);
 for(let i=0;i<9;i++)L.put([-9.6+i*2.4,16.6,Z.led+1.6],[.55,.7,.55],c.st,[.2,.8,.7]);L.done();}
export const led=tex(2048,1280,(x,w,h)=>{bgG(x,w,h,'#0c1820','#10232a');x.save();x.translate(w/2,h/2);for(let i=0;i<22;i++){x.strokeStyle=i%3?'rgba(64,201,177,.20)':'rgba(255,133,40,.42)';x.lineWidth=i%3?5:12;x.beginPath();const r=140+i*62;for(let k=0;k<=6;k++){const a=k*Math.PI/3+Math.PI/6;x[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}x.stroke();}x.restore();const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(11,16,20,.88)');l.addColorStop(.42,'rgba(11,16,20,.72)');l.addColorStop(.6,'rgba(11,16,20,.1)');x.fillStyle=l;x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle=X.tx;fit(x,'iBUYPOWER',w/2,215,1500,230);x.fillStyle=X.or;x.fillRect(w/2-420,258,840,14);});
export const louv=[...Array(6)].map((_,i)=>{const m=panel(3.56,14.2,.25,{map:led,uvr:[i/6,0,1/6,1],emT:.85,col:c.dk2,gl:.6,cut:.02,edge:c.te,edK:.15});m.position.set((i-2.5)*3.6,10.0,Z.led);return m;});
export const cards=NM.map((n,i)=>{const m=panel(2.8,4.9,.2,{map:TX[n],emT:.78,col:c.dk2,gl:.85,edge:c.or,edK:.7});m.slot=i<2?[(i-.5)*3.2,8.7,Z.st-1.2]:[(i-3)*3.15,3.6,Z.st+1.2];return m;});
const sph=new T.SphereGeometry(.5,14,10);
export const crowd=new Inst(1400,{geo:sph,dyn:true}),crowdP=[...Array(300)].map((_,i)=>[((i%30)+rnd(i+.1)*.8-15)*.86,rnd(i+.4),-21-Math.floor(i/30)*1.6-rnd(i+.7)*.8]);
export const sbeams=[...Array(6)].map((_,i)=>beam(i%2?[.12,.55,.47]:[.75,.32,.08]));
/* ---------- 3: arena i semafor ---------- */
export const arena=new Inst(260);{const L=arena,z=Z.ar;L.put([0,.45,z],[17,.9,17],c.dk2,[0,.8,.5]);for(const s of[-1,1]){L.put([s*8.5,.95,z],[.1,.1,17],c.te,[2,.3]);L.put([0,.95,z+s*8.5],[17,.1,.1],s>0?c.or:c.te,[2,.3]);}
 // apstraktna originalna arena, nije plan stvarne mape
 const B=[[-5.5,-5,3,1.2,2],[-1.5,-6,1.2,1.6,3],[3.2,-5.4,4,1,1.2],[6.4,-2.4,1.2,1.8,3.4],[-6.6,0,1.4,1.4,4],[-3,-1.6,2.6,.9,1.1],[1,-1.8,1.4,2.2,1.4],[4,.6,2.4,1,1.6],[-1.2,1.8,3.4,.8,1],[-4.6,4.2,1.2,1.6,3],[0,5.4,2.6,1.2,1.4],[3.4,4.4,1.2,1.8,2.6],[6.6,5.2,1.4,1,2],[-6.6,6.4,2,.8,1.2]];
 for(const[a,b,w,h,d]of B){L.put([a,.9+h/2,z+b],[w,h,d],[.05,.066,.075],[0,.55,.2]);L.put([a,.9+h+.02,z+b],[w,.04,d],c.te,[.16,.3]);}L.done();}
export const act=new Inst(420,{geo:sph,dyn:true});
export const score=tex(1536,512,(x,w,h,a=0,b=0)=>{bgG(x,w,h,'#141d24','#0c1216');x.textAlign='center';x.fillStyle=X.or;x.fillRect(0,0,w/2-8,14);x.fillStyle=X.te;x.fillRect(w/2+8,0,w/2-8,14);x.fillStyle=X.tx;fit(x,'iBUYPOWER',w*.25,120,600,92);fit(x,'NETCODEGUIDES',w*.75,120,650,92);x.font=F(700,360);x.fillStyle=X.or;x.fillText(a,w*.25,440);x.fillStyle=X.te;x.fillText(b,w*.75,440);x.fillStyle=X.mu;x.fillText(':',w*.5,410);});
export const board3=panel(12.6,4.2,.5,{map:score,emT:.95,col:c.dk2,gl:.7,edge:c.te,edK:.2});
/* ---------- 4: dokazi (20 rundi postaje 20 kartica) ---------- */
const paper=(w,h,fn,bg='#dfe3e2')=>tex(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);fn(x,w,h);});
const bars=(x,X0,y,ws,col='#8b979f',hh=16,g=34)=>{x.fillStyle=col;ws.forEach((w,i)=>{x.beginPath();x.roundRect(X0,y+i*g,w,hh,hh/2);x.fill();});};
const doc=(s)=>paper(512,384,(x,w)=>{bars(x,40,50,[260],'#26333b',26);bars(x,40,110,[...Array(7)].map((_,i)=>210+rnd(i+s)*220));x.fillStyle=s%2?X.or:X.te;x.fillRect(w-92,44,52,38);});
const cal=(m,y,col)=>paper(512,384,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,104);x.textAlign='center';x.fillStyle=X.bg;fit(x,m,w/2,82,460,84);x.fillStyle='#17212a';fit(x,y,w/2,300,440,210);});
const chat=s=>paper(512,384,(x,w)=>{const B=[[36,40,290,X.te],[176,140,300,'#c3ccd0'],[36,240,240,X.te]];B.forEach(([a,b,ww,cl],i)=>{x.fillStyle=cl;x.beginPath();x.roundRect(a,b,ww,82,26);x.fill();bars(x,a+28,b+22,[ww*(.55+.25*rnd(i+s)),ww*.4],'rgba(11,16,20,.55)',13,26);});},'#1a252d');
const graph=()=>paper(512,384,(x,w,h)=>{x.fillStyle='#8b979f';for(let i=0;i<12;i++){const v=i===10?290:40+rnd(i+3)*50;x.fillStyle=i===10?X.or:'#5b6b76';x.fillRect(36+i*38,h-36-v,26,v);}x.fillStyle='#8b979f';x.fillRect(30,h-34,w-60,5);},'#1a252d');
const link=()=>paper(512,384,(x,w,h)=>{const P=[[90,90],[90,192],[90,294],[256,192],[422,110],[422,274]];x.strokeStyle='#5b6b76';x.lineWidth=8;for(const i of[0,1,2,4,5]){x.beginPath();x.moveTo(...P[i]);x.lineTo(...P[3]);x.stroke();}P.forEach((p,i)=>{x.fillStyle=i===3?X.or:X.te;x.beginPath();x.arc(...p,i===3?44:28,0,7);x.fill();});},'#1a252d');
const sc416=()=>paper(512,384,(x,w)=>{x.textAlign='center';x.fillStyle=X.mu;fit(x,'CEVO PROFESSIONAL',w/2,90,430,60);x.font=F(700,190);x.fillStyle=X.or;x.fillText('4',120,290);x.fillStyle=X.mu;x.fillText(':',215,275);x.fillStyle=X.te;x.fillText('16',350,290);},'#121a20');
export const RIF=[[0,1.0],[3.6,1.0],[3.6,1.35],[4.1,1.35],[4.1,1.0],[6.2,1.0],[6.2,1.12],[9.0,1.12],[9.0,.82],[6.4,.82],[6.2,.55],[4.6,.55],[4.9,-.55],[4.1,-.75],[3.6,.45],[2.9,.45],[2.55,-.55],[1.95,-.45],[2.1,.4],[1.5,.45],[.2,-.15],[0,-.1]];
const KNI=[[0,0],[.25,.5],[2.6,.62],[2.75,.95],[3.0,.95],[3.05,.6],[5.2,.75],[6.9,.25],[7.4,-.25],[5.6,.0],[3.05,.02],[3.0,-.3],[2.72,-.3],[2.6,.02]],PIS=[[0,1.2],[.25,1.42],[4.6,1.42],[4.75,1.15],[4.75,.72],[2.7,.62],[2.5,.05],[1.7,0],[1.55,.55],[1.35,.5],[1.0,-1.25],[-.25,-1.05],[.3,.55]];
const icon=(pts,s,ox,oy,col)=>x=>{x.fillStyle=col;x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](ox+a*s,oy-b*s));x.fill();};
const skin=(p,s,oy,col)=>paper(512,384,x=>{const l=x.createRadialGradient(256,192,20,256,192,280);l.addColorStop(0,'#31434e');l.addColorStop(1,'#131b21');x.fillStyle=l;x.fillRect(0,0,512,384);icon(p,s,256-Math.max(...p.map(q=>q[0]))*s/2,oy,col)(x);x.fillStyle=col;x.fillRect(0,366,512,18);});
const quest=()=>paper(512,384,(x,w)=>{x.textAlign='center';x.fillStyle=X.or;x.font=F(700,330);x.fillText('?',w/2,310);},'#1a252d');
const D={c8:cal('AVGUST','2014',X.or),c1:cal('JANUAR','2015',X.te),sc:sc416(),ch:chat(1),ch2:chat(5),ch3:chat(9),d1:doc(1),d2:doc(2),d3:doc(3),d4:doc(4),gr:graph(),li:link(),sr:skin(RIF,46,215,X.or),sk:skin(KNI,54,215,X.te),sp:skin(PIS,74,215,X.or),q:quest()};
// [tekstura, x, y, širina, nagib, strana 0 avgust 1 januar]
export const slots=[['c8',-6.2,9.9,4.0,.03,0],['sc',-8.7,6.5,3.4,-.05,0],['ch',-4.5,6.4,3.7,.04,0],['d1',-9.6,3.2,2.9,.06,0],['q',-6.4,3.0,3.0,-.04,0],['d2',-3.1,3.0,2.9,.03,0],['d3',-10.2,9.9,2.7,-.04,0],['ch3',-2.3,9.6,2.8,-.05,0],
 ['c1',6.2,10.0,4.0,-.03,1],['ch2',3.6,6.7,3.8,.03,1],['gr',7.9,6.7,3.7,-.03,1],['sr',5.7,3.2,3.9,.02,1],['li',9.6,3.4,3.0,.05,1],['d4',1.9,3.4,2.8,-.04,1],['sk',2.2,9.9,2.8,.05,1],['sp',10.1,10.0,2.7,-.03,1],
 ['d2',-11.6,6.3,2.2,.08,0],['ch',11.5,6.8,2.2,-.06,1],['d3',.1,6.3,2.4,.06,0],['gr',-.2,11.9,2.4,-.04,1]];
export const LINKS=[[0,2],[1,2],[2,4],[2,5],[0,6],[1,3],[0,7],[8,9],[8,10],[9,11],[10,11],[10,12],[9,13],[8,14],[8,15],[2,9],[7,14]];
export const ev=slots.map(([k,x0,y,w,r,s],i)=>{const m=panel(w,w*.75,.09,{map:D[k],emT:.55,col:c.dk2,gl:.5,cut:.08,edge:s?c.te:c.or,edK:.0,tint:i<4?c.or:c.te});m.slot=[x0,y,Z.bd+(rnd(i)-.5)*1.6];m.rz=r;m.side=s;m.w0=w;m.key=k;
 const o=i<4?[-4.95,10.35-i*1.75]:[-1.9+((i-4)%4)*2.28,10.35-Math.floor((i-4)/4)*1.75];m.home=[o[0],o[1],Z.sb];return m;});
export const bub=[0,1,2].map(i=>{const m=panel(4.6,1.7,.02,{map:tex(768,284,(x,w,h)=>{x.fillStyle=i===1?'#24323b':X.te;x.fillRect(0,0,w,h);bars(x,60,62,[480+i*50,600-i*70,300+i*40],i===1?'#80909b':'rgba(11,16,20,.6)',30,62);}),emT:.75,col:c.dk2,gl:.8,cut:.6,edge:i===1?c.mu:c.te,edK:.3});return m;});
export const strings=new Inst(120,{dyn:true,cast:false});
/* ---------- 5: skinovi (originalni predmeti) ---------- */
const ext=(p,s,d)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:d,bevelEnabled:true,bevelThickness:.09,bevelSize:.07,bevelSegments:2});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-d/2);g.scale(s,s,s);return g;};
export const items=[[RIF,.80,.42,c.or,[0,7.9]],[KNI,.72,.2,c.te,[-.5,11.7]],[PIS,.80,.42,c.mu,[.5,4.1]]].map(([p,s,d,col,q],i)=>{const g=new T.Group();scene.add(g);const m=mesh(ext(p,s,d),{col:col.map(v=>v*.75+.02),gl:.95,me:.6,em:.22,pat:i+1,parent:g});const a=[];if(i===0){for(const[x0,w]of[[-2.2,1.2],[.3,.9],[2.2,.5]]){const st=mesh(new T.BoxGeometry(w,.2,.62),{col:c.tx,gl:.8,em:.3,parent:g});st.position.set(x0,.18,0);a.push(st);}}
 const bk=panel(8.0,3.45,.12,{map:tex(1024,436,(x,w,h)=>{const l=x.createRadialGradient(w/2,h/2,30,w/2,h/2,560);l.addColorStop(0,'#33454f');l.addColorStop(1,'#10181d');x.fillStyle=l;x.fillRect(0,0,w,h);x.fillStyle=[X.or,X.te,X.mu][i];x.fillRect(0,h-16,w,16);}),emT:.42,col:c.dk2,gl:.8,edge:col,edK:.55});return{g,m,a,bk,q,i};});
export const nodes=new Inst(80,{geo:sph,dyn:true});
export const toks=[...Array(9)].map((_,i)=>{const m=panel(1.7,1.28,.12,{map:[D.sr,D.sk,D.sp][i%3],emT:.8,col:c.dk2,gl:.8,cut:.1,edge:i%3===1?c.te:c.or,edK:.7});return m;});
/* ---------- 6: Valve ---------- */
export const valveG=text3('VALVE',{w:11.6,depth:1.4,bevel:.09,ls:60});
export const valve=mesh(valveG,{col:[.55,.58,.6],gl:.9,me:.65,em:.20});valve.position.set(0,11.4,Z.va-6);
const blank=tex(512,896,(x,w,h)=>{bgG(x,w,h,'#22303a','#0d1419');bust(x,w/2,430,1.35,'#475761','#6f7f8a');x.fillStyle=X.rd;x.fillRect(0,h-60,w,60);});
export const slabs=[0,1,2,3,4,5,6].map(i=>{const m=panel(1.72,3.0,.2,{map:blank,emT:.6,col:c.dk2,gl:.8,cut:.1,edge:c.rd,edK:.6});m.i=i;return m;});
export const skad=panel(3.9,6.83,.24,{map:TX.skaOK,emT:.85,col:c.dk2,gl:.85,edge:c.te,edK:1});
export const spot=beam([.10,.52,.44]),spotR=beam([.55,.09,.08]);
/* ---------- 7: vremenska linija ---------- */
export const years=[['2015',-1.6,-318,c.rd],['2016',1.7,-338,c.or],['2017',-1.5,-360,c.te],['2025',.0,-388,c.te]].map(([s,x0,z,col])=>{const m=mesh(text3(s,{w:7.6,depth:1.1,bevel:.07}),{col:col.map(v=>v*.8),em:.55,gl:.8,me:.15});m.position.set(x0,1.0,z);m.z0=z;return m;});
export const rail=new Inst(200);{const L=rail;for(let i=0;i<42;i++){const z=-302-i*2;L.put([0,.12,z],[.16,.1,1.5],i<14?c.rd:i<24?c.or:c.te,[2.4,.3]);}for(const y of years){L.put([y.position.x,.35,y.z0],[9,.7,2.6],c.dk2,[0,.8,.5]);L.put([y.position.x,.62,y.z0+1.32],[9,.07,.06],y.z0>-330?c.rd:y.z0>-350?c.or:c.te,[2.4,.3]);}L.done();}
export const fin=[['dzN','DaZeD'],['steelOK','steel'],['swagOK','swag'],['azN','AZK']].map(([k,n],i)=>{const m=panel(2.1,3.69,.16,{map:TX[n+'X'],emT:.7,col:c.dk2,gl:.85,edge:c.rd,edK:.5});m.k2=TX[k];m.k1=TX[n+'X'];m.ok=i===1||i===2;m.position.set((i-1.5)*2.35,8.6,-389.5);return m;});
/* ---------- roj ---------- */
export const swarm=new Inst(900,{dyn:true,cast:false});
export function pts(str,w,n){const cv=document.createElement('canvas');cv.width=600;cv.height=200;const x=cv.getContext('2d');x.font=F(700,150);x.textAlign='center';x.fillText(str,300,160);const d=x.getImageData(0,0,600,200).data,q=[];for(let y=0;y<200;y+=4)for(let a=0;a<600;a+=4)if(d[(y*600+a)*4+3]>128)q.push([a,y]);const xs=q.map(p=>p[0]),a0=Math.min(...xs),a1=Math.max(...xs),s=w/(a1-a0),y1=Math.max(...q.map(p=>p[1]));return[...Array(n)].map((_,i)=>{const p=q[Math.floor(rnd(i+.77)*q.length)];return[(p[0]-(a0+a1)/2)*s,(y1-p[1])*s,(rnd(i+.2)-.5)*1.1];});}
export const PV=pts('VALVE',11.6,900),PH=pts("4:16",9.0,900);
