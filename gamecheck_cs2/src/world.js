// Poligon GAME CHECK: jedan neprekinut prostor. y=0 je dvorište, polazna staza je na vrhu grafikona recenzija.
import {T,Blocks,mesh,decal,canister,glowMesh,lin,rng,clamp,lerp,ss} from './engine.js';
import {PCT,CATS,SCORE,BEFORE,AFTER} from './data.js';
export const Y0=8.9,O=[9.6,-8.9,-138]; // O = pomak kopije polazne staze na kraju (petlja)
const C1=lin('#8f8a80'),C2=lin('#a39b8c'),DK=lin('#2b343b'),OR=lin('#FF8528'),TQ=lin('#40C9B1'),INK='#0B1014',WH='#F5F6F4';
const c=(a,k)=>a.map(v=>v*k);
export const S=new Blocks(700);
export const D={};
const BZ=.9,TZ=-29; // dubina jednog mjeseca, početak grafikona
export const barZ=i=>TZ-(i+.5)*BZ;
function start(o){const[X,Y,Z]=o,P=(x,y,z)=>[X+x,Y+y,Z+z];
 S.put(P(0,Y0-.5,-13.5),[7.2,1,31],c(C1,.80),[0,.28,0]);
 for(let i=0;i<4;i++){const z=-.5-i*7.6;S.put(P(-3.45,Y0+3.1,z-1.2),[.5,6.4+(i%2)*1.1,7.4],C2);S.put(P(3.45,Y0+3.1,z-1.2),[.5,6.4+((i+1)%2)*1.1,7.4],C1);}
 S.put(P(0,Y0+6.9,-5.5),[7.6,.5,1.1],c(C1,.9));S.put(P(0,Y0+7.4,-20.5),[7.6,.5,1.1],c(C1,.9));
 S.put(P(-1.72,Y0+2.35,-9.6),[3.3,4.7,.36],c(C2,1.08),[0,.2,0],.36);S.put(P(1.74,Y0+2.35,-16.4),[3.3,4.7,.36],c(C2,1.02),[0,.2,0],-.36);
 PCT.forEach((p,i)=>{const h=p*.1;S.put(P(0,h/2,TZ-(i+.5)*BZ),[4.4,h,BZ*.985],i===13?c(OR,.72):c(i%12===4?C2:C1,.82+.16*((i*7)%3)),[i===13?1:.6,.22,0]);});}
start([0,0,0]);{const n=S.n;start(O);for(let i=0;i<n;i++)S.M.array[(n+i)*4+3]=S.M.array[i*4+3]+10;} // isti beton u kopiji: čista petlja
function startText(o){const[X,Y,Z]=o;const r=.36,q=(a,b,z,ry)=>[X+a,Y+Y0+b,Z+z];
 const L=(sx,z,ry,big,l1,l2,col)=>decal(3.1,4.4,[{t:l1,s:.40,y:.42},{t:big,s:1.62,y:1.62,c:col,max:3.0},{t:'POZITIVNIH',s:.36,y:2.72},{t:'RECENZIJA',s:.36,y:3.12},{t:l2,s:.17,y:3.62,w:700,f:'Inter',c:'#3a444c'}],{p:[X+sx+Math.sin(ry)*.19,Y+Y0+2.35,Z+z+Math.cos(ry)*.19],ry});
 L(-1.72,-9.6,r,'95%','CS:GO','STEAM, POSLJEDNJIH 30 DANA','#0B1014');L(1.74,-16.4,-r,'79%','CS2','STEAM, POSLJEDNJIH 30 DANA','#D9540A');}
startText([0,0,0]);startText(O);
/* grafikon: natpisi na površinama */
D.d90=decal(3.4,1.75,[{t:'90%',s:1.25,y:.66},{t:'AVGUST 2023.',s:.32,y:1.48}],{p:[2.215,7.75,barZ(9.4)],ry:Math.PI/2});
D.d62=decal(3.4,1.75,[{t:'62%',s:1.25,y:.66,c:'#D9540A'},{t:'OKTOBAR 2023.',s:.32,y:1.48}],{p:[2.215,5.15,barZ(15.55)],ry:Math.PI/2});
/* dvorište */
S.put([14,-.5,-76],[92,1,110],c(C1,.62),[2,.42,0]);
S.put([14,-9.4,-190],[120,1,120],c(C1,.6),[2,.3,0]);
for(let i=0;i<9;i++){S.put([12.2,2.6+((i*5)%3)*.7,-44-i*6.4],[1.1,5.2+((i*5)%3)*1.4,3.4],i%2?C1:C2);}
/* sub-tick kapije: razmak = 1/64 s */
export const gz=i=>-59.4-1.7*i,GX=5.9;
for(let i=0;i<7;i++){const z=gz(i),k=lin('#39444c');S.put([GX-1.55,1.9,z],[.13,3.8,.13],k,[1,.6,0]);S.put([GX,3.74,z],[3.23,.13,.13],k,[1,.6,0]);S.put([GX,.012,z],[3.1,.03,.10],lin('#c9c4b8'),[1,.3,0]);}
D.quote=decal(4.6,3.6,[{t:'„the game is',s:.70,y:.45},{t:'amazing i just',s:.70,y:1.15},{t:'hate the subtick“',s:.70,y:1.85,c:'#C74600',max:4.5},{t:'STEAM, POZITIVNA RECENZIJA, 30. 10. 2023.',s:.24,y:2.6,f:'Inter',c:'#2b343b',max:4.5}],{p:[2.22,2.75,-72.4],ry:Math.PI/2});
/* ugao */
S.put([3.75,3.2,-82],[3.6,6.4,3.4],c(C2,1.05),[0,.2,0]);S.put([1.0,2.2,-88.5],[1.4,4.4,9],C1);
D.peek=decal(3.4,3.6,[{t:"PEEKER'S",s:.42,y:.42},{t:'ADVANTAGE',s:.42,y:.86},{t:'−16 ms',s:.98,y:1.78,c:'#0a7d6b'},{t:'VALVE, FEBRUAR 2024.',s:.21,y:2.62,f:'Inter',c:'#2b343b'}],{p:[3.75,3.3,-80.285]});
export const JP=[6.1,-88.4];
{const g=document.createElement('canvas');g.width=g.height=1024;const x=g.getContext('2d');x.translate(512,512);x.strokeStyle=WH;x.lineWidth=16;for(const r of[470,330]){x.beginPath();x.arc(0,0,r,0,7);x.stroke();}x.strokeStyle='#40C9B1';x.lineWidth=26;x.beginPath();x.arc(0,0,190,0,7);x.stroke();
 const t=new T.CanvasTexture(g);t.premultiplyAlpha=true;t.anisotropy=8;D.ring=decal(3,3,[],{p:[JP[0],.012,JP[1]],rx:-Math.PI/2});D.ring.u.map.value=t;}
D.jump=decal(3.3,1.5,[{t:'SKOK: SUB-TICK',s:.40,y:.34,c:WH},{t:'PRECIZNOST',s:.40,y:.78,c:WH},{t:'VALVE, JANUAR 2026.',s:.22,y:1.22,c:WH,f:'Inter'}],{p:[JP[0],.012,JP[1]-2.75],rx:-Math.PI/2});
/* zid mečeva: 25 x 40 = 1000 pločica */
export const WZ=-104,WX=5.6,GW=25,GH=40,TS=.215,WY=.95;
S.put([WX,.42,WZ-.12],[6.1,.84,.7],DK,[1,.4,0]);S.put([WX-2.98,WY+4.4,WZ-.12],[.34,9.4,.5],DK,[1,.4,0]);S.put([WX+2.98,WY+4.4,WZ-.12],[.34,9.4,.5],DK,[1,.4,0]);
D.g0=decal(5.6,.62,[{t:'1 PLOČICA = 1 OD 1.000 MEČEVA U PREMIERU 25K+',s:.2,y:.2,c:WH},{t:'CRVENO = MEČ SA OTVORENIM CHEATEROM · LEETIFY, 1. 12. 2026.',s:.165,y:.45,c:'#A9B4BE',f:'Inter'}],{p:[WX,.42,WZ+.24]});
const R=rng(77);const ord=[...Array(1000).keys()].map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);const rank=new Float32Array(1000);ord.forEach((i,k)=>rank[i]=k);
export const Tl=new Blocks(1060,true);const RED=lin('#d92c12'),CL=lin('#c9c6bd');const ph=[...Array(1000)].map(()=>R());
const nb=Math.round(BEFORE*1000),na=Math.round(AFTER*1000);
export const HIT=[WX-.1,4.1];
export function tiles(t){Tl.n=0;if(t<27||t>47)return Tl.done();{const k=1-ss(42.2,42.75,t);if(k>0)Tl.put([WX,WY+4.4*k-.1,WZ-.07],[5.7,8.8*k,.04],DK,[1,.3,0]);}
 for(let i=0;i<1000;i++){const x=i%GW,y=(i/GW)|0,px=WX+(x-(GW-1)/2)*TS,py=WY+.2+y*TS,b=rank[i]<nb,a=rank[i]<na;const on=b?ss(0,1,(t-36.6-ph[i]*2.0)/.32):0,d=Math.hypot(px-HIT[0],py-HIT[1]);const off=b&&!a?ss(0,1,(t-40.62-d*.13)/.34):0;const f=on-off,flip=(on+off)*Math.PI;const g=ss(0,1,(t-42.35-Math.hypot(px-WX,(py-3.2)*.8)*.12)/.35);const s=TS*.88*(1-g);if(s<.004)continue;
  const pop=Math.sin(Math.PI*clamp(on<1?on:off))*.16;Tl.put([px,py,WZ+pop],[s,s,.05],CL.map((v,k)=>lerp(v,RED[k],f>.5?1:0)*(.9+.2*ph[i])),[1,.35,0],flip);}
 /* odskok po vraćenom sadržaju je statičan */ Tl.done();}
D.n1=decal(5.2,1.5,[{t:'37,1%',s:1.42,y:.78,c:WH,x:.1}],{p:[WX,10.35,WZ+.16]});D.n2=decal(5.2,1.5,[{t:'0,66%',s:1.42,y:.78,c:'#40C9B1',x:.1}],{p:[WX,10.35,WZ+.16]});S.put([WX,10.35,WZ-.12],[6.3,1.75,.5],DK,[1,.4,0]);
/* vraćeni sadržaj: kose ploče */
export const ST=[[5.0,-108.6,'ARMS RACE','FEBRUAR 2024.'],[6.4,-112.4,'TRAIN','NOVEMBAR 2024.'],[5.0,-116.2,'RETAKES','OKTOBAR 2025.'],[6.3,-120.0,'CACHE','APRIL 2026.']];
ST.forEach(([x,z,a,b],i)=>{S.put([x,.42,z],[3.5,.42,2.3],i%2?c(C2,1.08):c(C1,1.12),[.6,.25,0],0,.42);const n=[0,Math.cos(.42),Math.sin(.42)];decal(3.3,2.0,[{t:a,s:.72,y:.72,max:3.1,x:.1,c:INK},{t:b,s:.32,y:1.42,x:.1,c:'#C74600'}],{p:[x,.42+n[1]*.222,z+n[2]*.222],rx:-Math.PI/2+.42});});
/* presuda: monolit */
export const VX=5.6,VZ=-131.6,VF=VZ+.36;
S.put([VX,4.1,VZ],[4.9,8.2,.7],lin('#1b242b'),[1,.42,0]);S.put([VX,.35,VZ+1.5],[2.0,.7,1.5],lin('#1b242b'),[1,.42,0]);
export const SOCK=[VX,.7+.223,VZ+1.5];
const vt=(n,w,h,y,l,o={})=>D[n]=decal(w,h,l,{p:[VX+(o.x||0),y,VF+.012],glow:o.glow||0});
vt('v1',4.4,.5,7.55,[{t:'GAME CHECK',s:.42,y:.25,c:WH,x:.08}]);vt('v2',4.4,.42,7.08,[{t:'COUNTER-STRIKE 2',s:.31,y:.21,c:'#A9B4BE',x:.08}]);
vt('v3',4.4,2.2,5.72,[{t:SCORE,s:2.25,y:1.18,c:'#FF8528',x:.02},{t:'/ 10',s:.62,y:1.72,c:WH,x:3.1}],{glow:.75});vt('v4',4.4,.36,4.52,[{t:'CHILIFY.GG SCORE',s:.29,y:.18,c:WH,x:.08}]);
vt('v5',4.4,.62,3.93,[{t:'BOLJA IGRA DANAS.',s:.30,y:.15,c:WH,x:.08},{t:'PUCANJE JOŠ TRAŽI POSAO.',s:.30,y:.47,c:'#40C9B1',x:.08}]);
CATS.forEach(([n,v],i)=>{const y=3.30-i*.36;vt('c'+i,4.4,.34,y,[{t:n,s:.20,y:.17,c:WH,x:.08,f:'Inter'},{t:v.toFixed(1).replace('.',','),s:.24,y:.17,c:WH,x:3.85}]);S.put([VX+.76,y,VF+.006],[1.75,.075,.02],lin('#33404a'),[1,.3,0]);});
export const bars=new Blocks(16,true);
export function verdict(t){bars.n=0;if(t>17&&t<32){const f=Math.pow(clamp((t-21.82)/.62),2)*Math.PI/2,h=2.9;const at=(y)=>[5.9,.06+y*Math.cos(f),-57.3-y*Math.sin(f)];bars.put(at(2.05),[1.7,1.7,.14],c(OR,.8),[1,.35,0],0,-f);bars.put(at(.6),[.16,1.2,.10],DK,[1,.5,0],0,-f);}if(t>46&&t<60){CATS.forEach(([n,v],i)=>{const k=ss(0,1,(t-49.55-i*.10)/.6)*v/10;if(k>0)bars.put([VX+.76-.875+.875*k,3.30-i*.36,VF+.022],[1.75*k,.085,.03],i===1?c(OR,1.1):c(TQ,1.05),[1,.5,0]);});
  const l=ss(48.55,49.25,t);if(l>0){bars.put([VX-2.12,.7+3.72*l,VF+.02],[.035,7.44*l,.03],c(TQ,1.2),[1,.5,0]);bars.put([VX-2.12+2.12*ss(49.1,49.6,t),4.74,VF+.02],[4.24*ss(49.1,49.6,t),.035,.03],c(OR,1.2),[1,.5,0]);}}
 bars.done();const r=(n,a,d=.5)=>{D[n].u.rev.value=clamp((t-a)/d);D[n].visible=t>a&&t<60;};r('v1',48.75);r('v2',49.0);r('v3',49.2,.55);r('v4',49.5);r('v5',51.2,1.1);CATS.forEach((x,i)=>r('c'+i,49.5+i*.1,.4));}
/* trag metka i ravan skeniranja */
export const bullet=glowMesh(new T.CylinderGeometry(.018,.018,2.6,8).rotateX(Math.PI/2),'#ffb060');
export const scan=glowMesh(new T.PlaneGeometry(3.0,3.66),'#40C9B1');export const scanE=[glowMesh(new T.BoxGeometry(3.0,.022,.022),'#40C9B1'),glowMesh(new T.BoxGeometry(.022,3.66,.022),'#40C9B1'),glowMesh(new T.BoxGeometry(.022,3.66,.022),'#40C9B1')];
export const can=canister();
S.done();
