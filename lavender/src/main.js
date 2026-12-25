import {T,W,H,renderer,cam,fx,draw,quality,lin,Line,cv} from './engine.js';
import * as U from './util.js';import {CUE as Q,DUR} from './script.js';
import * as K from './console.js';import * as J from './japan.js';import * as C from './town.js';import * as N from './net.js';
const {clamp,lerp,P,S,win,io,out,out5,inn,back,rnd,mix3,track,smooth}=U;const outC=document.getElementById('out'),g=outC.getContext('2d');const gl=renderer.domElement;const PI=Math.PI;
const env=K.env(renderer);K.A.environment=env;J.B.environment=env;J.B.environmentIntensity=.55;
const COL={pur:lin('#8970B4'),pale:lin('#C4B2E8'),or:lin('#FF8528'),gold:lin('#e0a94c'),mint:lin('#40C9B1')};
const line=new Line(520);K.A.add(line.mesh);const attach=s=>{if(line.mesh.parent!==s)s.add(line.mesh);};
const FO=32,D0=K.CELL*64/2/Math.tan(FO/2*PI/180),DB=J.cell*32/Math.tan(FO/2*PI/180);       // usklađeno: isti pikseli, isti kadar
const shade=i=>.35+.65*rnd(i*3.77);   // zajednička nijansa piksela ekrana i kocki
/* ================= KAMERE: ključ = [t, px,py,pz, lx,ly,lz, fov, fokus(0=meta), otvor] ================= */
const sx=K.SPK[0],sy=K.SPK[1],cy=K.SC.y;
const CS=.62,CX=1.14,CYY=-.62,PX=-CX+.5*K.PIN.s*CS,PYY=CYY+K.PIN.y*CS,DP=7*K.PIN.s*CS/(2*Math.tan(FO/2*PI/180)*W/H);
const camA1=track([[0,sx+1.15,sy-2.1,3.0,sx-.1,sy+.25,.6,FO,0,.030],[1.0,sx+.7,sy-1.75,3.5,sx-.15,sy+.75,.6,FO,0,.028],[1.95,.35,-1.6,9.2,.0,1.2,.6,FO,0,.012],[2.7,.12,.7,12.9,0,1.62,.6,FO,0,.006],[Q.uEkran-.15,0,1.5,12.2,0,cy,.6,FO,0,.006],[Q.mapa,0,cy,.6+D0,0,cy,.6,FO,0,0]]);
const camB=track([[Q.mapa,0,0,DB,0,0,0,FO,0,0],[5.7,.4,.1,DB-2.6,0,0,0,FO,0,.004],[7.1,-1.9,1.5,19.5,0,.5,0,FO,0,.006],[8.9,1.2,1.5,19.4,0,.45,.4,FO,0,.006],[10.45,.7,.3,19.0,0,.15,2,FO,15.8,.008],[10.95,-.2,-.6,15.2,-.35,-.5,3,FO,0,.010],[Q.ulice,PX,PYY,3.2+DP,PX,PYY,3.2,FO,0,0]]);
const camC=track([[Q.ulice,0,56,-8,0,0,-8.4,32,0,0],[12.35,0,30,2,0,0,-9,40,0,0],[13.35,.5,6.2,13.5,0,3.4,-13,48,16,.012],[14.4,.8,2.5,5.0,0,5.2,-26,50,13,.018],[15.6,-.3,2.0,-4.6,-.1,7.0,-34,52,20,.016],[16.75,-1.15,1.55,-14.6,-1.0,4.6,-34,50,6.5,.010],[18.0,.55,1.75,-17.4,.4,5.6,-34,50,8.6,.012],[19.35,.1,12.2,-18.2,0,15.2,-34,48,0,.012],[Q.prozori,0,17.4,-20,0,17.6,-34,46,0,.012],[21.1,0,17.6,-25,0,17.6,-44,48,0,.008],[21.9,.12,17.6,-45,0,17.6,-70,50,14,.014],[23.0,0,17.6,-82,0,17.6,-110,44,0,.004]]);
const camD=track([[23.0,0,0,28,0,0,0,44,0,.004],[23.7,.1,.9,19.8,0,1.0,0,40,0,.004],[25.1,-.7,.7,18.8,0,.7,0,40,0,.004],[26.1,.1,.4,16.2,0,.4,0,40,0,.006],[27.5,1.1,.3,20.5,0,.3,0,40,0,.012],[Q.stop,.5,.3,22.4,0,.3,0,40,0,.014],[30.2,.3,.3,21.6,0,.3,0,40,0,.014],[31.7,0,0,18.6,0,0,0,40,0,.004],[Q.godine,-2.5,.35,9.4,-2.5,.35,0,40,0,.004],[Q.g2010,2.45,.35,9.4,2.45,.35,0,40,0,.004],[35.75,0,0,19.2,0,0,0,40,0,0],[Q.forum,0,0,18.4,0,0,0,40,0,0],
 [38.7,.6,.5,17.6,0,.7,0,40,0,.004],[41.1,-.5,.3,15.6,0,.4,0,40,0,.004],[41.9,.2,-2.4,16.6,0,-2.3,0,40,0,.004],[42.95,-.2,-6.2,16.4,0,-6.3,0,40,0,.004],[43.95,.2,-10.6,16.0,0,-10.7,0,40,0,.004],[45.25,-.3,-11.2,21.5,0,-11.2,0,40,0,.008],[46.1,0,-11.2,18.4,0,-11.2,0,40,0,0],[Q.nazad,0,-11.2,17.2,0,-11.2,0,40,0,0]]);
const camA2=track([[Q.nazad,0,cy,.6+D0,0,cy,.6,FO,0,0],[49.1,0,1.5,13.0,0,cy,.6,FO,0,.004],[51.0,-.35,.9,13.9,0,1.55,.6,FO,0,.005],[52.9,-.6,-.9,18.6,0,.25,.4,FO,0,.006],[55.75,.4,-.3,16.6,0,.65,.5,FO,0,.006],[56.7,1.05,-3.0,9.6,.45,-1.9,.6,FO,0,.014],[57.5,sx+1.15,sy-2.15,3.25,sx-.08,sy+.2,.6,FO,0,.028],[58,sx+1.15,sy-2.1,3.0,sx-.1,sy+.25,.6,FO,0,.030]]);
const setCam=(k,t,upK=0)=>{const b=[Math.sin(t*.9)*.006,Math.sin(t*1.17+1)*.006],d=Math.hypot(k[0]-k[3],k[1]-k[4],k[2]-k[5]);cam.position.set(k[0]+b[0]*d*.3,k[1]+b[1]*d*.3,k[2]);cam.up.set(0,1,-upK).normalize();cam.lookAt(k[3],k[4],k[5]);cam.fov=k[6];cam.near=.1;cam.far=300;cam.updateProjectionMatrix();cam.updateMatrixWorld();fx.focus=k[7]>.5?k[7]:d;fx.aper=k[8]*1.6;};
const v3=new T.Vector3(),scrp=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*W,(.5-v3.y*.5)*H];};
/* „glas“ linije: glatka amplituda, isti oblik koristi i zvuk */
const amp=t=>.45+.3*Math.sin(t*2.1)+.18*Math.sin(t*5.3+1)+.12*Math.sin(t*9.1+2);
const wav=(x,t)=>Math.sin(x*3.1+t*5)*.5+Math.sin(x*7.7-t*7.3)*.28+Math.sin(x*17+t*11)*.16;
/* ================= EKRAN KONZOLE ================= */
// natpisi od pravih 8×8 piksela: bez zamućenja, cijeli umnošci
const bm=new Map();function glyph(s){if(!bm.has(s)){const w=s.length*8,c=cv(w,12,q=>{q.font='400 8px "Press Start 2P"';q.textBaseline='alphabetic';q.fillStyle='#fff';q.fillText(s,0,11);}),d=c.getContext('2d').getImageData(0,0,w,12).data,o=[];for(let i=0;i<w*12;i++)if(d[i*4+3]>110)o.push([i%w,i/w|0]);bm.set(s,o);}return bm.get(s);}
const pf=(s,y,kx,ky,c)=>{const q=K.sg;q.fillStyle=c;const x0=Math.round(80-(s.length*8-1)*kx/2);for(const[x,j]of glyph(s))q.fillRect(x0+x*kx,y+(j-11)*ky,kx,ky);};
function screen(t){const q=K.sg,w=160,h=144;q.globalAlpha=1;const on=t<30?S(t,Q.klik,Q.klik+.5):1-P(t,Q.gasi,Q.gasi+.3);const off=t>30?P(t,Q.gasi,Q.gasi+.45):0;q.fillStyle='#000';q.fillRect(0,0,w,h);
 if(t<30){q.fillStyle='#241a38';q.fillRect(0,0,w,h);const k=P(t,Q.naslov,Q.naslov+.45);const a=S(t,.5,1.2);
  if(k>0){q.save();q.beginPath();q.rect(0,0,w*Math.ceil(k*10)/10,h);q.clip();pf('LAVENDER',44,2,3,'#e6dbff');pf('TOWN',74,2,3,'#e6dbff');q.restore();}
  if(!Q.cover&&t>Q.naslov+.55){q.fillStyle='#f0701a';q.fillRect(10,104,140,24);pf('INTERNET LEGENDA',123,1,2,'#140d20');}
  q.fillStyle='#b69cf0';for(let x=0;x<w;x++){if(x/w>a)break;const y=90+Math.round(wav(x*.05,t)*9*amp(t)*(1-S(t,3.9,4.5)*.7));q.fillRect(x,y-1,1,2);}
  // naslov se razlaže na piksele koji će postati mapa
  const d=S(t,3.7,4.75);if(d>0)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i-62,b=103-j,n=a>=0&&a<36&&b>=0&&b<64?b*36+a:5000+j*w+i;if(rnd(n*1.31+4)<d*1.02){const s=shade(n);q.fillStyle=`rgb(${60+90*s|0},${44+78*s|0},${100+102*s|0})`;q.fillRect(i,j,1,1);}}
 }else{const n=S(t,Q.dokazi+.2,51);const mx=(a,b)=>a.map((v,i)=>lerp(v,b[i],n)|0);q.fillStyle=`rgb(${mx([17,15,27],[34,30,47])})`;q.fillRect(0,0,w,h);const k=t-Q.dokazi;q.fillStyle='#b69cf0';const ly=Math.round(lerp(72,112,io(P(t,Q.dokazi-.35,Q.dokazi+.25))));const L=1-.18*S(t,49,50);q.fillRect(w/2-w*L/2,ly-1,w*L,2);
  const rw=(f,k0)=>f.forEach(([s,y,kx,ky,c],i)=>{const u=P(k0,i*.16,i*.16+.22);if(u>0){q.save();q.beginPath();q.rect(0,y-11*ky,w*Math.ceil(u*8)/8,12*ky+2);q.clip();pf(s,y,kx,ky,c);q.restore();}});
  if(k>0&&t<Q.potpis)rw([['NEMA',40,3,3,'#F5F6F4'],['VJERODOSTOJNIH',66,1,2,'#d9cdf5'],['DOKAZA',100,3,3,'#F5F6F4']],k);
  if(t>=Q.potpis)rw([['THE',34,2,2,'#d9cdf5'],['GAMING',62,3,2,'#F5F6F4'],['FILES',90,3,2,'#F5F6F4'],['CHILIFY.GG',132,1,1,'#FF8528']].map((r,i)=>i<3?r:['CHILIFY.GG',131,1,2,'#FF8528']),t-Q.potpis);}
 if(off>0){q.fillStyle=`rgba(0,0,0,${off})`;q.fillRect(0,0,w,h);const c=clamp(off*1.6),ww=lerp(w,2,c);if(off<.95){q.fillStyle='#c9b6ff';q.fillRect(w/2-ww/2,71,ww,2);}}
 K.flushScreen();K.scrM.uniforms.k.value=(t<30?1.25*on:lerp(1.35,1,S(t,49,51))*(off>=1?0:1));K.scrM.uniforms.g.value=t<30?S(t,3.4,4.6):1-S(t,Q.nazad,49);return t<30?on:on*(1-off);}
/* ================= SCENE ================= */
function sceneA(t){const end=t>30;setCam((end?camA2:camA1)(t),t);const on=screen(t),nat=end?S(t,48.6,51.2)*(1-S(t,56.1,57.4)):0;attach(K.A);K.c1.visible=K.c2.visible=true;
 const up=end?0:S(t,Q.klik,1.8);K.key.intensity=lerp(60,end?60+560*nat:60+170*up,1);K.key.color.set(end?'#fff1e0':'#cfd8ff').lerp(new T.Color('#cfd8ff'),1-nat);K.A.environmentIntensity=lerp(.13,.2,up)+.42*nat;K.warm.intensity=260*nat;K.glow.intensity=(end?22:34)*on*(1-.45*nat);K.glow.position.z=2.3;K.spk.intensity=end?0:8*S(t,.45,.8)*(.6+.5*amp(t*2));
 K.sw.position.y=lerp(-.22,.08,end?1-P(t,Q.gasi-.12,Q.gasi):P(t,Q.klik-.1,Q.klik));
 // linija izlazi iz zvučnika i putuje do ekrana
 if(!end){const L=[sx,sy,.74],M1=[sx+1.05,sy+1.9,1.55],M2=[.9,-.1,1.2],E=[0,.42,.66];const e=out(P(t,.55,2.25)),s=S(t,2.3,3.1);line.set(u=>{const a=mix3(L,M1,u),b=mix3(M1,M2,u),c=mix3(M2,E,u),d=mix3(a,b,u),f=mix3(b,c,u),p=mix3(d,f,u);const v=wav(u*9,t)*.42*amp(t)*Math.sin(PI*u)**.7;return[p[0]+v*.9,p[1]+v*.25,p[2]+v*.4];},(u,d)=>.0052*d,COL.pale.clone().multiplyScalar(2.1),{a:t<3.2?1:0,s:s,e,f0:.04});}
 else line.mesh.visible=false;
 renderer.shadowMap.needsUpdate=true;Object.assign(fx,{bloom:lerp(1,.7,nat),ca:.0014,grain:.045,vig:.75,scan:.03,sat:1.02,warm:nat*.9,exp:1.05});draw(K.A,t);}
const tilt=t=>-.92*io(P(t,6.3,7.5));
function sceneB(t){setCam(camB(t),t);const a=tilt(t),ca=Math.cos(a),sa=Math.sin(a),dn=io(P(t,6.3,7.5)),low=io(P(t,8.8,9.9));J.px.reset();const yy=-1.35*dn-1.1*low,sw=S(t,10.7,11.4);
 for(let i=0;i<J.NC;i++){const[wx,wy]=J.wallPos(i),l=J.target.get(i),d=.02+rnd(i+.21)*.55,k=io(P(t,Q.mapa+d,Q.mapa+d+1.15)),s=shade(i);let p,sz,c;const bz=Math.sin(PI*k)*(1.5+rnd(i+.5)*5);
  if(l){const hgt=.10+.30*rnd(Math.round(l[0]*2.2)*7+Math.round(l[1]*2.2)*13)*S(t,6.4,7.4)+.05*rnd(i);const pu=Math.exp(-(((t-7.0-(l[1]+4)*-.05-.2)/.16)**2))*.25;const x=l[0],y=l[1],z=hgt/2+pu;p=[x,y*ca-z*sa+yy,y*sa+z*ca];sz=[J.ST*J.SCL*.9,J.ST*J.SCL*.9,hgt];c=lerp(.8,.42+.75*hgt*2,dn)*(1-.5*low)+pu*3;}
  else{const x=wx*1.35,y=wy*.9,z=-.12;p=[x,y*ca-z*sa+yy,y*sa+z*ca];const m=.045;sz=[m,m,m];c=.35*(1-.4*low);}
  const q=mix3([wx,wy,0],p,k);q[2]+=bz;const rz=k<1?(k*(rnd(i+.7)-.5)*7):0;const z0=[J.cell*.92,J.cell*.92,J.cell*.5],zz=mix3(z0,sz,k);
  J.px.put(q,zz,[a*k+rz*(1-k),rz*(1-k),0],l?COL.pale:COL.pur,lerp(.10+.47*s*s,c,k)*(1-sw*.8));}
 J.px.mesh.material.emissiveIntensity=.55*(1-S(t,5.1,6.4))+.10;J.px.done();
 // kertridži: ulaze sa mape, okrenu se, pa kamera kreće prema zlatnim kontaktima
 [[J.r,-CX,0],[J.g,CX,.22]].forEach(([c,x,dl],i)=>{const k=out5(P(t,Q.kertridzi+dl,Q.kertridzi+dl+1.15)),f=io(P(t,10.55,Q.ulice-.12)),sp=(1-k)*(i?-5:5);c.visible=k>.001;const s=CS*k;c.scale.setScalar(Math.max(.001,s));c.position.set(lerp(x*.4,x,k)+(i?f*2.6:0),lerp(-3,CYY+Math.sin(t*1.4+i*2)*.05*(1-f),k),lerp(.4,3.2-.045,k));c.rotation.set(-.16*(1-f)*k,(i?-.2:.2)*(1-f)+sp+Math.sin(t*.8+i)*.10*(1-f),(i?-.035:.035)*(1-f));});
 J.key.intensity=lerp(420,560,low);J.key.target.position.set(0,-.5,1);
 // linija: podloga datuma, zatim klizi u kontakte
 attach(J.B);line.mesh.visible=false;renderer.shadowMap.needsUpdate=true;Object.assign(fx,{bloom:.7,ca:.0012,grain:.035,vig:.7,scan:.015,sat:1.03,warm:.35*S(t,6,8)*(1-S(t,10.9,11.6)),exp:1.1});draw(J.B,t);}
const c1=new T.Color(),c2=new T.Color();
function sceneC(t){const k=camC(t);setCam(k,t,1-S(t,13.2,15.2));const z=cam.position.z,y=cam.position.y;const gone=S(t,20.55,21.25),dive=S(t,Q.ulice,13.1);
 C.C.fog.density=lerp(.0045,.0095,dive)+.5*inn(P(t,20.35,21.0));c1.copy(lin('#2a1c40')).lerp(lin('#0a0c14'),S(t,20.3,20.86));C.C.fog.color.copy(c1);C.C.background.copy(lin('#0d0a16')).lerp(lin('#0a0c14'),S(t,20.3,20.86));C.TW.visible=t<20.88;C.skyMesh.material.color.setScalar(1-S(t,20.55,21.1));
 // grad se podiže iz zemlje dok se kamera spušta
 C.houses.forEach((h,i)=>{const u=back(P(t,Q.ulice+.25+i*.05,Q.ulice+1.0+i*.05));h.scale.y=Math.max(.02,u);});
 // kontakti kertridža = ulice
 C.strips.reset();const L=io(P(t,Q.ulice+.05,12.5));if(t<13.6)for(let i=-3;i<=3;i++){const f=i?1-S(t,11.95,12.3):1-S(t,12.25,12.8);if(f<.01)continue;const len=lerp(6.9,62,L);C.strips.put([i*2.612,.04+f*.02,-8.1+lerp(0,3,L)],[lerp(1.89,i?.7:1.7,L),.03,len],null,c2.copy(COL.gold).lerp(COL.pur,S(t,11.7,12.4)),lerp(.62,.5,L)*f);}C.strips.done();
 C.lamps.forEach(([h,l],i)=>{const f=(.86+.14*Math.sin(t*3.1+i*2)*Math.sin(t*1.3+i))*S(t,12.4+i*.12,13+i*.12);l.intensity=11*f*(1-gone);h.material.color.copy(lin('#ffd48a',2.6*f*(1-gone)));});
 C.fogs.forEach((m,i)=>{m.position.x=m.userData.x+Math.sin(t*.13+i)*2+t*m.userData.s*.35;const dz=Math.abs(m.position.z-z);m.material.opacity=m.userData.o*S(t,12.4,14)*(1-gone)*clamp(dz/3-.4);});
 C.hiFog.forEach((m,i)=>{const d=Math.abs(y-m.position.y);m.material.opacity=.42*clamp(d/3)*S(t,11.7,12.2)*(1-S(t,12.7,13.6));m.visible=m.material.opacity>.004;m.position.x=Math.sin(i*2+t*.2)*3;});
 // prozori kule: jedan se ugasi, pa se vrati (sjenka prođe) — zatim se izdužuju u stubiće
 const fd=q=>Math.exp(-Math.pow(Math.abs(q-z)*.026,2));const BR=C.bars;BR.reset();const mir=1-.72*S(t,20.45,20.86)*(1-S(t,21.75,22.35)),cen=17.6,gr=k=>k;C.winPos.forEach((w,i)=>{const[X,Y,Z,kk,ii]=w,sh=1-.92*Math.exp(-(((t-(16.0+ii*.28+kk*.12))/.2)**2))*(kk===3||kk===4?1:0);const lit=rnd(i+3)>.3?1:.32;const st=out(P(t,Q.prozori+rnd(i)*.2,Q.prozori+.45+rnd(i)*.2)),m=io(P(t,20.88+rnd(i)*.1,21.85+rnd(i)*.1));const col=i%14,row=(i/14|0),bx=(col-6.5)*1.12+(col<7?-.55:.55),bz=-34-row*7;const h=1.4+Math.abs(wav(col*.8+row,t*.8))*9*amp(t+col*.1);
  const f=(.8+.2*Math.sin(t*1.7+i*1.3));BR.put([lerp(X,bx,m),lerp(Y,cen,m),lerp(Z+.1,bz,m)],[lerp(.4,.34,m),lerp(lerp(1.46,1.6+rnd(i+.6)*3.4,st),h,m),lerp(.02,.34,m)],null,c2.copy(lin('#d6b36c')).lerp(i%5?COL.pur:COL.pale,Math.max(st,m)),lerp(1.35*sh*lit*f*S(t,12.6,13.6),1.7*fd(bz),Math.max(st*.7,m))*mir);});
 if(t>20.7)for(let r=3;r<7;r++)for(let col=0;col<14;col++){const h=(1.2+Math.abs(wav(col*.8+r*1.7,t*.8))*9*amp(t+col*.1))*out(P(t,20.7+r*.05,21.4+r*.07));if(h<.02)continue;BR.put([(col-6.5)*1.12+(col<7?-.55:.55),cen,-34-r*7],[.34,h,.34],null,(col+r)%5?COL.pur:COL.pale,1.7*fd(-34-r*7)*mir*S(t,20.86,21.5));}
 if(t>20.7)for(let r=0;r<7;r++)for(const s of[-1,1])for(let q=0;q<3;q++){const h=(2+Math.abs(wav(q+r*2.7,t*.7))*8)*out(P(t,20.8,21.5));BR.put([s*(9.4+q*1.12),cen,-34-r*7],[.34,h,.34],null,COL.pur,1.1*fd(-34-r*7)*mir*S(t,20.86,21.5));}BR.done();
 const dp=C.dust.geometry.attributes.position,b=C.dust.base;for(let i=0;i<700;i++){dp.array[i*3]=b[i*3]+Math.sin(t*.4+i)*.5;dp.array[i*3+1]=(b[i*3+1]+t*(.1+rnd(i)*.18))%24;dp.array[i*3+2]=b[i*3+2]+Math.cos(t*.3+i*2)*.4;}dp.needsUpdate=true;C.dustM.opacity=.8*S(t,13,14)*(1-gone);
 // linija: put kroz grad → uz kulu → zvučni talas
 attach(C.C);if(t<20.9){const e=out(P(t,12.6,17.2))*.62+.38*io(P(t,17.2,19.9)),a=S(t,12.6,13)*(1-S(t,20.4,20.9));line.set(u=>{if(u<.62){const q=u/.62;const Z=lerp(9,C.TZ+.12,q);return[Math.sin(q*7+1)*.45*(1-q)+Math.sin(q*19)*.05,.07,Z];}const q=(u-.62)/.38;return[Math.sin(q*22+t*2)*.1*q,.07+q*(cen+.0),C.TZ+.12+.5*Math.min(1,q*6)];},(u,d)=>Math.max(.05,.0028*d),COL.pale.clone().multiplyScalar(2),{a,e,s:0,f0:.05});}
 else line.set(u=>{const x=(u-.5)*26;return[x,cen+wav(x*.9,t)*1.7*amp(t)*Math.exp(-x*x*.02),-110];},(u,d)=>.0042*d,COL.pale.clone().multiplyScalar(2.2),{a:S(t,21.2,22),f0:.1,f1:.1});
 Object.assign(fx,{bloom:.95,ca:.0014,grain:.04,vig:.68,scan:.03,sat:.98,warm:0,exp:1.45});draw(C.C,t);}
const mixS=(a,b,k)=>u=>{const i=Math.min(N.N-1,Math.round(u*(N.N-1)));return mix3(a[i],b[i],k);};
function sceneD(t){setCam(camD(t),t);attach(N.D);N.haze.position.x=cam.position.x*.8;N.haze.position.y=cam.position.y;const tf=Math.min(t,Q.stop),fz=S(t,Q.stop,Q.stop+.25),sh=N.shapes;
 // ---- linija
 let f,opt={a:1,f0:.08,f1:.08},wd=.0042;const wv=u=>{const x=(u-.5)*26;return[x,wav(x*.9,t)*1.7*amp(t)*Math.exp(-x*x*.02),0];};
 const k1=io(P(t,Q.slusalice-.35,Q.slusalice+.45)),k2=io(P(t,Q.monitor-.3,Q.monitor+.4)),k3=io(P(t,Q.linija,Q.linija+1.1)),k4=io(P(t,Q.forum,Q.forum+.75)),k5=io(P(t,45.35,46.0));
 if(k1<1)f=u=>mix3(wv(u),mixS(sh.head,sh.head,0)(u),k1);else if(k3<=0)f=u=>{const p=mixS(sh.head,sh.mon,k2)(u);const e=Math.max(0,Math.abs(p[0])-2.9);p[1]+=wav(p[0],tf)*.18*Math.min(1,e)*(1-fz);return p;};
 else if(k4<=0)f=mixS(sh.mon,sh.flat,k3);else if(k5<=0)f=mixS(sh.flat,sh.spine,k4);else f=u=>mix3(mixS(sh.spine,sh.spine,0)(u),[(u-.5)*18,-11.2,0],k5);
 line.set(f,(u,d)=>Math.min(d,30)*wd,COL.pale.clone().multiplyScalar(lerp(2.1,1.5,fz)),opt);
 // ---- prozori: 1 → 2 → 4 … → stotine
 const Wn=N.wins;Wn.reset();const go=(i,n,a,b)=>a+(b-a)*Math.log2(i+1)/Math.log2(n);
 if(t>Q.sirenje&&t<32.4){for(let i=1;i<N.WN;i++){const s0=go(i,N.WN,Q.sirenje+.2,Q.stop-.25);const e=back(P(tf,s0,s0+.4));if(e<=0)continue;const par=(i-1)>>1,a=par?N.wp(par):[0,.4,.2],b=N.wp(i);let p=mix3(a,b,out(P(tf,s0,s0+.5)));p[0]+=Math.sin(tf*1.1+i)*.06;p[1]+=Math.cos(tf*.9+i*2)*.06;
   const c=i%15,d=Q.linija+Math.abs(c-7)*.03+rnd(i)*.5,m=io(P(t,d,d+.85));const tg=[N.yx(c),0,-.02];p=mix3(p,tg,m);const s=e*lerp(.92,.08,m);const near=p[2]>4?.35:1;Wn.put(p,[s*lerp(1,.35,m),s*(1-.0*m),1],[0,Math.sin(i)*.12*(1-m),0],COL.pale,lerp(lerp(.95,.42,fz),.8,m)*near*(1-clamp(-p[2]/17)*.55));}}
 if(t>39&&t<46.1){const n=300;for(let i=1;i<n;i++){const late=i>46;const s0=late?go(i-46,n,Q.kopije,45.1):39.1+i*.09,e=back(P(t,s0,s0+.4));if(e<=0)continue;const a=i*2.39996,cyy=late?-11.2:lerp(-1,-11,P(s0,39,43.4)),r=1.5+Math.sqrt(late?i-46:i%14)*.72;let p=[Math.cos(a)*r*(late?.6:1.15),cyy+Math.sin(a)*r*1.0,late?.3+rnd(i)*3.2-(i%3)*2.6:-3.2-rnd(i+.4)*6];const m=io(P(t,45.05+rnd(i)*.3,45.75+rnd(i)*.3));p=mix3(p,[p[0]*1.3,-11.2,0],m);const s=e*(late?.8:.75);Wn.put(p,[s,s*(1-m)+.004,1],[0,0,0],COL.pale,late?lerp(1,.8,m):.32);}}
 if(t>46)N.wins.reset();Wn.done();
 // ---- glavni prozor i kursor
 const M=N.main,ma=t<33?back(P(t,Q.sirenje-.25,Q.sirenje+.15)):0,mo=io(P(t,Q.linija+.05,Q.linija+.8));M.visible=ma>.01&&mo<.99;if(M.visible){N.drawMain(Math.round(38*P(t,Q.sirenje+.05,Q.sirenje+1.5)),t<Q.stop||((t-Q.stop)%.8)<.45);M.position.set(0,lerp(.55,0,mo),lerp(.05,1.6,S(t,26.9,28.6))*(1-mo));M.material.opacity=1-S(mo,.1,.6);M.scale.set(ma*lerp(1,1.1,S(t,28.8,30.2)),ma*(1-mo)+.002,1);}
 // ---- vremenska linija
 const tv=t>31.3&&t<38.7;N.ticks.reset();const yr=N.year(t);if(tv)for(let k=0;k<15;k++){const a=S(t,31.3+Math.abs(k-7)*.03,31.9)*(1-S(t,Q.forum-.05,Q.forum+.3)),dn=yr>=k-.02,ed=k===0||k===14;N.ticks.put([N.yx(k),0,.01],[.022*a+.0001,(ed?.62:.26)*a+.0001,.01],null,dn?(k===14?COL.or:COL.pale):COL.pur,dn?1.8:.7);}N.ticks.done();
 N.dot.visible=t>31.9&&t<Q.forum+.1;N.dot.position.x=N.yx(yr);N.dot.scale.setScalar(S(t,31.9,32.3)*(1-S(t,Q.forum-.2,Q.forum))*(1+.25*Math.exp(-Math.max(0,t-Q.g2010)*5)*(t>Q.g2010?1:0))+.001);N.dot.material.color.copy(yr>13.95?COL.or:COL.pale).multiplyScalar(2.4);
 // ---- forum: svaka objava je kopija prethodne, sa jednom izmjenom
 N.posts.forEach((m,i)=>{const a=Q.objave[i],e=i?io(P(t,a-.3,a+.32)):back(P(t,a-.25,a+.3)),x=io(P(t,45.0+i*.04,45.7));m.visible=t>a-.3&&x<.99;if(!m.visible)return;N.drawPost(i,P(t,Q.istaknuto[i],Q.istaknuto[i]+.4));m.renderOrder=i&&e<.995?7-i*.1:8+i;const y0=i?N.PY[i-1]:N.PY[0]-.6;m.position.set(.08,lerp(lerp(y0,N.PY[i],e),-11.2,x),.1+(i&&e<.995?-.05:i*.02));m.rotation.x=Math.sin(PI*e)*-.18*(i?1:0);const s=i?1:e;m.scale.set(s,s*(1-x)+.002,1);m.material.opacity=i?S(t,a-.3,a-.1):1;const dm=i<3?1-.6*S(t,Q.objave[i+1]+.1,Q.objave[i+1]+.6):1;m.material.color.setScalar(1.02*dm);});
 Object.assign(fx,{bloom:lerp(1.0,.75,S(t,37.9,38.5)),ca:.0012,grain:.035,vig:.62,scan:.03,sat:lerp(1.04,.8,fz*(1-S(t,30.3,31.2))),warm:0,exp:1.15});draw(N.D,t);}
/* ================= GRAFIKA U RAVNI KADRA ================= */
const F=(s,w,f)=>`${w} ${s}px "${f}"`,SG='Space Grotesk',SO='Sora',PM='IBM Plex Mono';
function txt(s,x,y,sz,o={}){const{f=SG,w=700,c='#F5F6F4',al='center',k=1,e=0,ls=0,sd=.75}=o;if(k<=0||e>=1)return;g.save();g.font=F(sz,w,f);g.textAlign=al;g.letterSpacing=ls+'px';const m=g.measureText(s).width,x0=al==='center'?x-m/2:al==='right'?x-m:x;g.beginPath();g.rect(x0-40,y-sz*1.12,m+80,sz*1.45);g.clip();const kk=1-out5(k);g.globalAlpha=1-e;g.shadowColor=`rgba(4,5,10,${sd})`;g.shadowBlur=sz*.35;g.fillStyle=c;g.fillText(s,x+(al==='center'?ls/2:0),y+sz*1.3*kk-sz*.5*inn(e));g.restore();}
const rule=(x0,x1,y,k,c='#C4B2E8',h=4,e=0)=>{if(k<=0||e>=1)return;g.save();g.globalAlpha=1-e;g.fillStyle=c;g.shadowColor='#8970B4';g.shadowBlur=18;g.fillRect(lerp((x0+x1)/2,x0,k),y,(x1-x0)*k,h);g.restore();};
const chip=(s,y,k,e=0)=>{if(k<=0||e>=1)return;g.save();g.globalAlpha=k*(1-e)*.92;g.font=F(27,500,PM);g.letterSpacing='4px';g.textAlign='center';const m=g.measureText(s).width;g.fillStyle='rgba(10,10,18,.86)';g.beginPath();g.roundRect(W/2-m/2-26,y-40,m+48,60,30);g.fill();g.fillStyle='#cfc4ea';g.fillText(s,W/2,y);g.restore();};
// mehanički brojčanik
function drum(s,x,y,sz,t0,t,e,c){const f=F(sz,800,SO);g.save();g.globalAlpha=1-e;g.font=f;g.textAlign='center';const ws=[...s].map(ch=>/\d/.test(ch)?g.measureText('0').width*1.02:g.measureText(ch).width);let X=x-ws.reduce((a,b)=>a+b)/2;[...s].forEach((ch,i)=>{const w=ws[i],cx=X+w/2;g.save();g.beginPath();g.rect(X-4,y-sz*.92,w+8,sz*1.12);g.clip();g.fillStyle=c;if(/\d/.test(ch)){const n=+ch,k=back(P(t,t0+i*.06,t0+.6+i*.08)),v=n+(1-k)*7;const b=Math.floor(v),fr=v-b;for(const q of[-1,0,1,2])g.fillText(String((b+q+20)%10),cx,y+(q-fr)*sz*1.15*-1);}else{const k=out5(P(t,t0+i*.05,t0+.5+i*.05));g.fillText(ch,cx,y+(1-k)*sz*1.2);}
  g.restore();X+=w;});g.restore();}
function overlay(t){
 // 02
 if(t>6&&t<11.5){const e=inn(P(t,10.55,10.85));txt('JAPAN',W/2,392,64,{f:SO,w:800,c:'#C4B2E8',k:P(t,Q.japan,Q.japan+.5),e,ls:22});rule(170,910,430,out(P(t,Q.japan+.15,Q.japan+.8)),'#C4B2E8',4,e);if(t>Q.datum-.05){drum('27. FEBRUAR',W/2,548,92,Q.datum,t,e,'#F5F6F4');drum('1996.',W/2,736,190,Q.datum+.12,t,e,'#F5F6F4');}
  txt('POKÉMON RED & GREEN',W/2,1452,70,{k:P(t,Q.naziv,Q.naziv+.5),e});}
 // 03
 for(const[n,a,b,yb]of[['LAVENDER TOWN',Q.grad+1.15,14.75,1392],['POKÉMON TOWER',Q.kula+.55,18.2,452]]){const k=out5(P(t,a,a+.3))*(1-inn(P(t,b-.2,b)));if(k<=0)continue;const u=8,w=944,x=W/2-w/2,h=184*k,y=yb-h/2;g.save();g.globalAlpha=Math.min(1,k*2);g.fillStyle='#C4B2E8';g.fillRect(x+u,y,w-2*u,h);g.fillRect(x,y+u,w,Math.max(0,h-2*u));g.fillStyle='#14101f';g.fillRect(x+u,y+u,w-2*u,Math.max(0,h-2*u));g.strokeStyle='#5c4b86';g.lineWidth=u/2;g.strokeRect(x+u*2.5,y+u*2.5,w-u*5,Math.max(0,h-u*5));
  if(k>.9){g.font='400 60px "Press Start 2P"';g.textAlign='left';g.fillStyle='#F5F6F4';const m=n.length*60,q=Math.ceil(n.length*P(t,a+.2,a+.7)),x0=W/2-m/2+4;g.fillText(n.replace('É','E').slice(0,q),x0,yb+36);if(n[3]==='É'&&q>3){g.fillRect(x0+180+30,yb-37,15,8);g.fillRect(x0+180+22,yb-30,15,8);}}g.restore();}
 // 04
 if(t>21.9&&t<25.4){const e=S(t,24.75,25.1);[['NAVODNE',62,366,'#C4B2E8',Q.frekv-.45],['SKRIVENE',112,482,'#F5F6F4',Q.frekv-.1],['FREKVENCIJE',112,598,'#F5F6F4',Q.frekv+.12]].forEach(([s,z,y,c,a])=>txt(s,W/2,y,z,{f:SO,w:800,c,k:P(t,a,a+.5),e}));}
 if(t>26&&t<30.9)chip('ILUSTRACIJA ŠIRENJA GLASINE',1500,S(t,26.3,26.7),S(t,30.4,30.8));
 // 05
 if(t>31.3&&t<38.6){const yr=N.year(t),e=S(t,Q.forum-.1,Q.forum+.25);const big=win(t,31.9,Q.g14-.02,.3,.22);
  if(big>0){const n=Math.floor(yr+.02),fr=clamp((yr-n)*1);g.save();g.globalAlpha=big;g.font=F(300,800,SO);g.textAlign='center';g.fillStyle=n>=14?'#FF8528':'#F5F6F4';g.shadowColor='rgba(4,5,10,.8)';g.shadowBlur=60;const s=n>=14?1+.07*Math.exp(-(t-Q.g2010)*7):1;g.translate(W/2,800);g.scale(s,s);g.fillText((1996+n)+'.',0,0);g.restore();}
  const ys=S(t,32.0,32.4)*(1-S(t,34.9,35.2));if(ys>0)for(let i=0;i<15;i++){const p=scrp(N.yx(i),0,0);if(p[0]<-90||p[0]>W+90)continue;const on=yr>=i-.02;g.save();g.globalAlpha=ys*(on?.95:.4);g.font=F(34,700,PM);g.textAlign='center';g.fillStyle=on?(i===14?'#FF8528':'#C4B2E8'):'#8970B4';g.translate(p[0],p[1]+92);g.fillText(1996+i,0,0);g.restore();}
  if(t>35.3){const a=scrp(N.yx(0),0,0),b=scrp(N.yx(14),0,0),q=P(t,35.45,35.85);txt('1996.',a[0]+20,a[1]+130,76,{f:SO,w:800,k:q,e});txt('2010.',b[0]-20,b[1]+130,76,{f:SO,w:800,c:'#FF8528',k:q,e});}
  const k=P(t,Q.g14,Q.g14+.55);if(k>0&&e<1){g.save();const kk=out5(k);g.globalAlpha=(1-e)*Math.min(1,k*5);g.font=F(640,800,SO);g.textAlign='center';g.translate(W/2,850);const s=lerp(1.35,1,kk)*(1+.018*P(t,36.4,37.9));g.scale(s,s);g.shadowColor='rgba(4,5,10,.9)';g.shadowBlur=70;g.fillStyle='#FF8528';g.fillText('14',-10,0);g.restore();}
  txt('GODINA KASNIJE',W/2,1262,96,{f:SO,w:800,k:P(t,Q.g14+.3,Q.g14+.85),e});}
 // 06
 if(t>38.3&&t<45.6)chip('ILUSTRACIJA, NE STVARNE OBJAVE',1500,S(t,38.6,39),S(t,44.9,45.3));
 if(t>45.8&&t<48.4){const e=S(t,47.75,48.12),k=P(t,Q.pasta-.12,Q.pasta+.35);g.save();for(let i=4;i>=0;i--){const q=out5(P(t,Q.pasta-.12+i*.05,Q.pasta+.5+i*.05)),of=i*34*q*(1-S(t,46.5,47.0));if(i&&of<1)continue;g.globalAlpha=(1-e)*Math.min(1,k*4)*(i?.34-.06*i:1);g.font=F(124,800,SO);g.textAlign='center';g.shadowColor='rgba(4,5,10,.8)';g.shadowBlur=i?0:40;g.fillStyle=i?'#8970B4':'#F5F6F4';g.fillText('CREEPYPASTA',W/2,890-of);}g.restore();txt('Internet horor priča',W/2,1066,70,{w:700,c:'#FF8528',k:P(t,Q.pasta+.55,Q.pasta+1.0),e});}
}
const logo=new Image();logo.src='assets/logo.png';let LC=null;
function watermark(t_=0){const sk=Math.max(S(t_,38,38.4)*(1-S(t_,45.6,46)),.8*S(t_,49.4,50.6)*(1-S(t_,56.2,56.9)));if(sk>0){const r=g.createRadialGradient(104,220,20,104,220,190);r.addColorStop(0,`rgba(11,16,20,${.86*sk})`);r.addColorStop(.5,`rgba(11,16,20,${.7*sk})`);r.addColorStop(1,'rgba(11,16,20,0)');g.fillStyle=r;g.fillRect(0,0,320,430);}if(!LC){const w=104,h=Math.round(w*771/570);LC=cv(w,h,q=>{q.imageSmoothingQuality='high';q.drawImage(logo,227,127,570,771,0,0,w,h);});}g.save();g.globalAlpha=.76;g.drawImage(LC,52,150);g.restore();}
function one(t){if(t<Q.mapa)sceneA(t);else if(t<Q.ulice)sceneB(t);else if(t<23)sceneC(t);else if(t<Q.nazad)sceneD(t);else sceneA(t);}
// zamućenje pokreta samo tamo gdje kamera zaista brzo ide
const FAST=[[4.55,5.35],[11.1,12.5],[20.9,23.3],[34.7,35.6],[48.2,48.9],[56.2,57.3]];let LO=false,SUB=4;
window.renderFrame=(t,o={})=>{t=((t%DUR)+DUR)%DUR;const brz=t>20.6&&t<22.1,n=LO?1:brz?8:FAST.some(([a,b])=>t>=a&&t<=b)?SUB:1;for(let i=0;i<n;i++){let tt=t+(n>1?(i/n-.5+.5/n)*(brz?1:.55)/60:0);const segs=[0,Q.mapa,Q.ulice,23,Q.nazad,DUR],si=segs.findLastIndex(q=>t>=q-1e-6);tt=clamp(tt,segs[si]+1e-5,segs[si+1]-1e-5);one(tt);g.globalAlpha=1/(i+1);g.imageSmoothingEnabled=true;g.drawImage(gl,0,0,W,H);}g.globalAlpha=1;overlay(t);watermark(t);};
window.animatik=t=>{if(!LO)lo(true);renderFrame(t);};window.lo=v=>{LO=v;quality(v?.5:1);};
window.cover=()=>{Q.cover=1;renderFrame(+(window.CT||2.95));const h=H;const gd=g.createLinearGradient(0,1040,0,H);gd.addColorStop(0,'rgba(7,6,12,0)');gd.addColorStop(.4,'rgba(7,6,12,.82)');gd.addColorStop(1,'rgba(7,6,12,.96)');g.fillStyle=gd;g.fillRect(0,1000,W,920);txt('DA LI JE OVA',W/2,1270,92,{f:SO,w:800,c:'#C4B2E8'});txt('MUZIKA',W/2,1420,176,{f:SO,w:800});txt('UBIJALA?',W/2,1590,176,{f:SO,w:800,c:'#FF8528'});};
logo.decode().then(()=>{window.ready=true;}).catch(e=>console.error('error',e.message));
