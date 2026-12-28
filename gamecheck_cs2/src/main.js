import {T,cam,renderer,frame,SM,W,H,clamp,lerp,ss,uni} from './engine.js';
import {DUR,FPS,VO,captions} from './script.js';
import * as w from './world.js';
import {D,O,Y0,GX,gz,JP,ST,SOCK,can} from './world.js';
const V=(...a)=>new T.Vector3(...a),OV=V(...O),out=document.getElementById('out'),g=out.getContext('2d');
const logo=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='assets/logo.png';});
/* ---------- putanja kanistera: balistika između odskoka ---------- */
const FR=[24.35,25.35,27.05,27.75],FZ=gz(4)-1.7*.38; // zamrzavanje između tika 4 i 5
const fl=Y0+.12,A=[
 [-1.0,1.15,[.5,Y0+1.2,3.9],[.25,fl,-5.2],1.0],[1.15,3.35,[.25,fl,-5.2],[1.25,fl,-10.2],.85],[3.35,5.75,[1.25,fl,-10.2],[-.75,fl,-16.1],.95],[5.75,9.6,[-.75,fl,-16.1],[-.2,9.05,-29.9],2.1],
 [9.6,11.6,[-.2,9.05,-29.9],[.5,9.17,-32.9],1.1],[11.6,13.7,[.5,9.17,-32.9],[-.5,9.16,-36.1],1.0],[13.7,15.9,[-.5,9.16,-36.1],[1.45,9.13,-39.35],.8],[15.9,17.95,[1.45,9.13,-39.35],[1.6,6.28,-41.2],.45],
 [17.95,20.35,[1.6,6.28,-41.2],[4.9,.12,-46.4],1.15],[20.35,23.35,[4.9,.12,-46.4],[5.9,.12,-55.9],1.55],
 [23.35,28.75,[5.9,.12,-55.9],[5.9,.12,-74.6],1.45,1],[28.75,30.9,[5.9,.12,-74.6],[7.0,.12,-81.6],1.1],[30.9,32.75,[7.0,.12,-81.6],[JP[0],.12,JP[1]],1.35],
 [32.75,34.7,[JP[0],.12,JP[1]],[6.5,.12,-91.6],1.8],[34.7,36.5,[6.5,.12,-91.6],[4.9,.12,-94.4],1.0],[36.5,38.6,[4.9,.12,-94.4],[6.1,.12,-97.0],1.0],[38.6,40.62,[6.1,.12,-97.0],[w.HIT[0],w.HIT[1],w.WZ+.2],1.9],[40.62,42.0,[w.HIT[0],w.HIT[1],w.WZ+.2],[5.7,.12,-101.2],.9],
 [42.0,43.45,[5.7,.12,-101.2],[ST[0][0]+.9,.86,ST[0][1]+.1],1.5],[43.45,44.65,[ST[0][0]+.9,.86,ST[0][1]+.1],[ST[1][0]+.9,.86,ST[1][1]+.1],1.2],[44.65,45.85,[ST[1][0]+.9,.86,ST[1][1]+.1],[ST[2][0]+.9,.86,ST[2][1]+.1],1.2],[45.85,47.05,[ST[2][0]+.9,.86,ST[2][1]+.1],[ST[3][0]+.9,.86,ST[3][1]+.1],1.2],
 [47.05,48.5,[ST[3][0]+.9,.86,ST[3][1]+.1],SOCK,2.2],[48.5,55.15,SOCK,SOCK,0],[55.15,57,SOCK,[.5+O[0],Y0+1.2+O[1],3.9+O[2]],3.2],[57,59.15,[.5+O[0],Y0+1.2+O[1],3.9+O[2]],[.25+O[0],fl+O[1],-5.2+O[2]],1.0]];
export const BOUNCES=A.slice(1).map(a=>a[0]).filter(t=>t<57);
const warp=t=>{ // ubrzanje do kapije, potpuno zaustavljanje, nastavak iz istog položaja
 const[a,b,c,d]=FR,uF=(FZ+55.9)/(-74.6+55.9);if(t<b){const k=clamp((t-23.35)/(b-23.35));return uF*(1-Math.pow(1-k,2.2));}if(t<c)return uF;const k=clamp((t-c)/(28.75-c));return uF+(1-uF)*Math.pow(k,1.55);};
function canPos(t){let s=A.find(a=>t>=a[0]&&t<a[1])||A[A.length-1];const u=s[5]?warp(t):(t-s[0])/(s[1]-s[0]);return V(...s[2].map((q,i)=>lerp(q,s[3][i],u)+(i===1?4*s[4]*u*(1-u):0)));}
function spin(t){let a=0;const f=t<23.35?t:t<28.75?23.35+warp(t)*5.4:t;a=f*3.9;return a;}
function canRot(t){const tt=t>=57?t-58:t,a=spin(tt),q=new T.Quaternion().setFromEuler(new T.Euler(-a,.5*Math.sin(tt*.9),.9+.35*Math.sin(tt*.7)));const k=ss(47.6,48.5,t)*(1-ss(55.15,56.9,t));return q.slerp(new T.Quaternion(),k);}
/* ---------- kamera: jedna kriva, bez reza ---------- */
const K=[ // t, položaj, tačka gledanja
 [0,[.55,Y0+1.55,2.3],[-.25,Y0+1.6,-7]],[1.3,[.95,Y0+1.5,-.9],[-.65,Y0+1.8,-9.4]],[2.9,[1.55,Y0+1.5,-3.4],[-.65,Y0+1.8,-9.7]],[4.35,[1.0,Y0+1.5,-6.6],[.35,Y0+1.8,-16]],[5.2,[.85,Y0+1.5,-8.5],[.9,Y0+1.8,-16.5]],[6.1,[.45,Y0+1.5,-11.2],[1.0,Y0+1.85,-17]],[7.4,[-.9,Y0+1.6,-16.0],[.1,Y0+1.6,-25]],[8.7,[-.6,Y0+2.0,-23.6],[-.1,Y0+1.0,-32]],
 [10.2,[-.2,Y0+2.4,-28.0],[.1,Y0+.1,-35.5]],[11.8,[.9,Y0+2.7,-30.2],[.1,Y0-.4,-37.0]],[13.6,[4.4,Y0+2.5,-32.2],[.1,Y0-.7,-36.6]],[15.4,[9.2,Y0+1.2,-36.0],[1.0,Y0-1.1,-37.9]],[17.0,[11.0,8.7,-38.6],[1.2,6.9,-39.9]],[18.4,[11.3,7.7,-39.6],[1.8,5.5,-41.6]],[19.4,[9.6,5.8,-40.2],[4.0,2.6,-45.0]],[20.4,[6.7,3.6,-41.6],[5.5,.9,-49.5]],
 [21.6,[5.75,2.2,-45.2],[5.85,1.75,-53]],[23.0,[5.95,2.05,-50.4],[5.9,1.35,-58]],[24.4,[7.6,2.1,-57.4],[6.0,1.45,-64]],[25.5,[8.9,2.3,-62.9],[5.4,1.55,-67.2]],[26.9,[9.0,2.3,-63.3],[5.2,1.6,-67.4]],[28.1,[9.7,2.5,-69.8],[2.9,2.0,-71.9]],[29.2,[8.1,2.4,-70.2],[4.5,2.1,-79]],
 [30.4,[7.5,2.5,-72.2],[5.0,2.35,-81]],[31.7,[8.1,2.8,-78.6],[6.2,.8,-87.2]],[33.0,[6.9,3.2,-83.2],[6.1,.5,-90]],[34.6,[6.3,3.2,-86.0],[5.7,2.9,-104]],[37.0,[5.9,3.6,-88.6],[5.6,4.55,-104]],[40.4,[5.7,3.8,-90.4],[5.6,4.7,-104]],[41.6,[5.68,3.7,-91.6],[5.6,4.95,-104]],[42.3,[5.6,3.5,-95.6],[5.6,3.0,-105]],
 [43.1,[5.4,3.3,-100.8],[5.5,.7,-109.4]],[44.9,[5.6,3.3,-106.2],[5.8,.6,-114.4]],[46.6,[5.7,3.3,-112.0],[5.7,1.1,-121]],[48.2,[5.5,3.3,-117.8],[5.6,2.9,-131]],[49.6,[5.3,3.6,-119.7],[5.55,4.02,-131]],[52.2,[5.5,3.7,-120.0],[5.5,4.02,-131]],[54.6,[5.7,3.7,-120.3],[5.4,4.05,-131]],[56.0,[8.3,2.8,-124.0],[8.7,1.9,-136]]];
const K0=K.slice();for(const k of[0,1,2]){const q=K0[k];K.push([q[0]+58,q[1].map((v,i)=>v+O[i]),q[2].map((v,i)=>v+O[i])]);}
for(const q of[K0[K0.length-1],K0[K0.length-2]])K.unshift([q[0]-58,q[1].map((v,i)=>v-O[i]),q[2].map((v,i)=>v-O[i])]);
function herm(j,t){let i=1;while(i<K.length-3&&t>=K[i+1][0])i++;const[a,b,c,d]=[K[i-1],K[i],K[i+1],K[i+2]],h=c[0]-b[0],u=(t-b[0])/h;return V(...[0,1,2].map(n=>{const tg=(p,q,r)=>{const s1=(q[j][n]-p[j][n])/(q[0]-p[0]),s2=(r[j][n]-q[j][n])/(r[0]-q[0]),h1=q[0]-p[0],h2=r[0]-q[0];return(s1*h2+s2*h1)/(h1+h2);};const m0=tg(a,b,c)*h,m1=tg(b,c,d)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[j][n]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[j][n]+(u3-u2)*m1;}));}
const TAU=Math.PI*2/58;
function setCam(t){const p=herm(1,t),l=herm(2,t);const s=(a,b)=>Math.sin(TAU*a*t+b);p.x+=.022*s(17,0)+.012*s(41,1);p.y+=.018*s(23,2)+.008*s(53,.4);cam.position.copy(p);l.x+=.03*s(13,1.7);l.y+=.03*s(19,.2);cam.up.set(.012*s(11,.7),1,0);cam.lookAt(l);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();return new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);}
/* ---------- slotovi za pravi gameplay ---------- */
let SL=[];try{const r=await fetch('footage/frames/slots.json');if(r.ok)SL=await r.json();}catch(e){}
const clipImg=async(s,t)=>{const n=clamp(Math.floor((t-s.a+(s.in||0))*s.fps)+1,1,s.n);const i=new Image();i.src=`footage/frames/${s.id}/${String(n).padStart(5,'0')}.jpg`;await i.decode();return i;};
/* ---------- scena u vremenu ---------- */
const Q0=V(5.9,1.95,-46),HD=V(0,0,-1);
function pose(t){
 const p=canPos(t);can.position.copy(p);can.quaternion.copy(canRot(t));can.scale.setScalar(1.35);can.u.em.value=ss(25.4,25.8,t)*(1-ss(27,27.5,t))+ss(48.5,48.9,t)*(1-ss(55,55.4,t));
 const c=SM.c.value,s=SM.s.value;for(const q of c)q.w=0;const far=t<14||t>31;
 const o=t>30?OV:V();if(far){c[0].set(o.x,Y0+o.y+1.7,-24.6+o.z,2.6*(t<30?Math.exp(-4.6*clamp((t-7.4)/1.5))*(1-ss(8.6,8.9,t)):ss(31,35,t)));s[0].set(4.2,3.4,3.9,0);}
 if(t>17.5&&t<25.5){const k=1-ss(23.6,25.4,t);c[1].set(5.9,1.75,-52.4,2.4*k);s[1].set(3.3,2.6,2.5,1);SM.ha.value.copy(Q0);SM.hb.value.copy(HD);const h=ss(21.72,22.25,t);SM.hr.value=1.55*Math.pow(h,.7);}else SM.hr.value=0;
 const b=(t-21.55)/.32;w.bullet.visible=b>0&&b<1;w.bullet.position.set(lerp(6.35,5.9,clamp(b*2)),lerp(1.75,1.95,clamp(b*2)),lerp(-44.2,-60,b));w.bullet.u.op.value=1.5;
 uni.lamp.value.set(5.9,1.95,-46);uni.lampC.value.set(0,0,0);
 const k=ss(25.45,26.1,t)*(1-ss(27.0,27.45,t)),z=lerp(gz(4),FZ,ss(25.45,26.2,t));w.scan.visible=k>0;w.scan.position.set(GX,1.85,z);w.scan.u.op.value=.10*k;w.scanE.forEach((m,i)=>{m.visible=k>0;m.u.op.value=.95*k;m.position.set(GX+(i?(i===1?-1.49:1.49):0),i?1.85:(can.position.y),z);});
 const r=(n,a,d=.7)=>{D[n].u.rev.value=clamp((t-a)/d);D[n].visible=t>a;};r('d90',14.2,.8);r('d62',17.2,.6);r('quote',26.7,.8);r('peek',28.75,.8);r('ring',31.4,.8);r('jump',31.6,.8);r('n1',37.9,.6);if(t>40.75)D.n1.visible=false;r('n2',40.78,.4);
 w.tiles(t);w.verdict(t);}
const proj=v=>{const q=v.clone().project(cam);return[(q.x*.5+.5)*W,(.5-q.y*.5)*H,q.z];};
const F=(s,wt=700,f='Space Grotesk')=>`${wt} ${s}px "${f}"`;
function tag(x,y,l1,l2,k,al='left',col='#40C9B1'){if(k<=0)return;g.globalAlpha=k;g.font=F(34);const w1=g.measureText(l1).width;g.font=F(25,500,'Inter');const w2=l2?g.measureText(l2).width:0,ww=Math.max(w1,w2)+40,h=l2?92:56,X=al==='left'?x:x-ww;g.fillStyle='rgba(11,16,20,.86)';g.fillRect(X,y-h/2,ww,h);g.fillStyle=col;g.fillRect(al==='left'?X:X+ww-6,y-h/2,6,h);g.textAlign='left';g.textBaseline='middle';g.fillStyle='#F5F6F4';g.font=F(34);g.fillText(l1,X+22,l2?y-18:y+1);if(l2){g.fillStyle='#A9B4BE';g.font=F(25,500,'Inter');g.fillText(l2,X+22,y+22);}g.globalAlpha=1;}
const SRC=[[1.4,8.0,'IZVOR: STEAM, 28. 12. 2026.'],[11.2,19.2,'IZVOR: STEAM, MJESEČNE RECENZIJE'],[21.2,27.0,'ILUSTRACIJA'],[29.4,33.4,'IZVOR: VALVE PATCH NOTES'],[36.4,42.2,'IZVOR: LEETIFY, 1. 12. 2026.'],[43.2,47.4,'IZVOR: VALVE PATCH NOTES'],[49.8,54.8,'REDAKCIJSKA OCJENA']];
function overlay(t){
 if(window.cisto)return;g.fillStyle='rgba(11,16,20,.62)';g.fillRect(44,140,140,166);g.drawImage(logo,190,95,660,810,54,150,118,145); // gornji dio logotipa, originalne proporcije
 for(const[a,b,s]of SRC){const k=ss(a,a+.35,t)*(1-ss(b-.3,b,t));if(k>0){g.globalAlpha=k;g.font=F(24,700,'Inter');const m=g.measureText(s).width;g.fillStyle='rgba(11,16,20,.78)';g.fillRect(W-60-m-28,196,m+28,44);g.fillStyle='#F5F6F4';g.textAlign='left';g.textBaseline='middle';g.fillText(s,W-60-m-14,219);g.globalAlpha=1;}}
 if(t>25.2&&t<27.6){const k=ss(25.7,26.0,t)*(1-ss(27.0,27.35,t)),pr=proj(can.position),a=proj(V(GX-1.55,.75,gz(4))),b=proj(V(GX-1.55,.75,gz(5)));g.globalAlpha=k;g.strokeStyle='#40C9B1';g.lineWidth=3;g.beginPath();g.moveTo(pr[0]+34,pr[1]-20);g.lineTo(pr[0]+120,pr[1]-150);g.lineTo(pr[0]+150,pr[1]-150);g.stroke();g.globalAlpha=1;
  tag(Math.min(pr[0]+150,W-60-440),pr[1]-150,'TAČAN TRENUTAK PUCNJA','sub-tick bilježi i između dva ticka',k);const q=ss(25.2,25.5,t)*(1-ss(27.0,27.3,t));tag(a[0]+14,a[1],'TICK 1',null,q,'left','#F5F6F4');tag(b[0]+14,b[1],'TICK 2',null,q,'left','#F5F6F4');}}
export function addCaps(t){const c=captions().find(c=>t>=c.a&&t<c.b);if(!c)return;const k=ss(0,.1,t-c.a);let s=58;const parts=c.text.split(/([*_][^*_]+[*_])/).filter(Boolean).map(p=>/^[*_]/.test(p)?[p.slice(1,-1),p[0]==='*'?'#FF9A4A':'#5FE0C9']:[p,'#F5F6F4']);const ms=()=>{g.font=F(s);return parts.reduce((a,p)=>a+g.measureText(p[0]).width,0);};let m=ms();if(m>800){s*=800/m;m=ms();}const y=1405,x=(W-m)/2;g.globalAlpha=k;g.fillStyle='rgba(11,16,20,.74)';g.fillRect(x-26,y-46,m+52,92);g.textAlign='left';g.textBaseline='middle';let X=x;for(const[p,col]of parts){g.fillStyle=col;g.fillText(p,X,y+2);X+=g.measureText(p).width;}g.globalAlpha=1;}
window.capKey=t=>JSON.stringify(captions().find(c=>t>=c.a&&t<c.b)||0)+(captions().some(c=>t>=c.a&&t<c.a+.12)?t:'');
export async function renderFrame(t){const prev=setCam(t-1/FPS);pose(t);setCam(t);frame(t,prev,can.position.clone().lerp(herm(2,t),.55));g.globalAlpha=1;g.drawImage(renderer.domElement,0,0);
 const s=SL.find(s=>t>=s.a&&t<s.b);if(s){const i=await clipImg(s,t),k=ss(s.a,s.a+(s.fi??.25),t)*(1-ss(s.b-(s.fo??.25),s.b,t));const r=Math.max(W/i.width,H/i.height),iw=i.width*r,ih=i.height*r;g.globalAlpha=k;g.drawImage(i,(W-iw)*(s.x??.5),(H-ih)*.5,iw,ih);g.globalAlpha=1;if(s.tag)tag(60,380,s.tag,s.sub,k);}
 overlay(t);}
export async function cover(){await renderFrame(+(new URLSearchParams(location.search).get('ct')||2.7));}
window.audit=()=>{const r=[];for(let t=0;t<58;t+=.1){setCam(t);const p=proj(canPos(t));r.push([+t.toFixed(1),Math.round(p[0]),Math.round(p[1]),+cam.position.distanceTo(canPos(t)).toFixed(1),+p[2].toFixed(3)]);}return r;};
Object.assign(window,{logo,renderFrame,addCaps,canPos:t=>canPos(t).toArray(),BOUNCES,ready:true});
