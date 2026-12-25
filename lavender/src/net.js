// Scena D: talas → slušalice → monitor → internet prozori → vremenska linija → forum.
import {T,lin,cv,tex,Inst} from './engine.js';import {rnd,lerp,clamp} from './util.js';import {CUE} from './script.js';
export const D=new T.Scene();D.background=lin('#0a0c14');
/* jedna linija, više oblika: svaki oblik je niz tačaka koji ulazi slijeva i izlazi zdesna */
const res=(p,n)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T0=L[L.length-1],o=[];let j=0;for(let i=0;i<n;i++){const s=T0*i/(n-1);while(j<p.length-2&&L[j+1]<s)j++;const k=(s-L[j])/((L[j+1]-L[j])||1);o.push([lerp(p[j][0],p[j+1][0],k),lerp(p[j][1],p[j+1][1],k),0]);}return o;};
const arc=(cx,cy,rx,ry,a,b,n=40)=>Array.from({length:n},(_,i)=>{const k=lerp(a,b,i/(n-1));return[cx+Math.cos(k)*rx,cy+Math.sin(k)*ry];}),pi=Math.PI;
const rrect=(x,y,w,h,r)=>[...arc(x-w/2+r,y-h/2+r,r,r,1.5*pi,pi,10),...arc(x-w/2+r,y+h/2-r,r,r,pi,pi/2,10),...arc(x+w/2-r,y+h/2-r,r,r,pi/2,0,10),...arc(x+w/2-r,y-h/2+r,r,r,0,-pi/2,10)];
export const N=520;
const cup=(x,s)=>{const w=.95,h=1.75,r=.36;let p=rrect(x,-.75,w,h,r);return p;};
const L0=[[-9,-2.6],[-4,-2.6]];
const hpL=cup(-1.75),hpR=cup(1.75).reverse().map(([x,y])=>[x,y]);
export const shapes={head:res([...L0,[-2.3,-2.6],[-1.75,-1.62],...cup(-1.75),[-1.75,-1.62],[-2.22,-1.2],[-2.22,-.2],...arc(0,.1,2.02,2.35,pi,0,60),[2.22,-.2],[2.22,-1.2],[1.75,-1.62],...cup(1.75),[1.75,-1.62],[2.3,-2.6],[4,-2.6],[9,-2.6]],N),
 mon:res([[-9,-2.6],[-4,-2.6],[-1.3,-2.6],[-.55,-2.3],[-.4,-1.55],...rrect(0,.55,5.2,4.2,.28),[.4,-1.55],[.55,-2.3],[1.3,-2.6],[4,-2.6],[9,-2.6]],N),
 flat:res([[-9,0],[9,0]],N),spine:res([[-2.98,9],[-2.98,-30]],N)};
/* atlas prozora: ilustracije bez stvarnih sajtova */
const AW=320,AH=224,words=['jesi li čuo?','nemoj slušati','proslijedi dalje','neko mi je rekao','ima li dokaza?','ista priča','kopirano','da li je istina?'];
export const atlas=cv(AW*4,AH*2,g=>{for(let i=0;i<8;i++){g.save();g.translate(i%4*AW,(i>>2)*AH);g.beginPath();g.rect(0,0,AW,AH);g.clip();g.fillStyle='#1c1930';g.fillRect(0,0,AW,AH);g.fillStyle=['#3b2f5c','#2f3550','#43315e','#2a3a4c'][i%4];g.fillRect(0,0,AW,34);g.strokeStyle='#6e5b9a';g.lineWidth=5;g.strokeRect(2,2,AW-4,AH-4);g.fillStyle='#C4B2E8';g.fillRect(12,12,90+rnd(i)*80,10);for(let k=0;k<3;k++){g.fillStyle=k?'#76699c':'#FF8528';g.fillRect(AW-24-k*20,11,12,12);}
 g.font='700 27px "IBM Plex Mono"';g.fillStyle='#F5F6F4';g.fillText(words[i],20,84);g.fillStyle='#665a8c';for(let k=0;k<4;k++)g.fillRect(20,108+k*26,(.45+rnd(i*7+k)*.5)*(AW-50),11);g.restore();}});
const wm=new T.MeshBasicMaterial({map:tex(atlas),color:0xffffff,side:T.DoubleSide});wm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 off;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=uv*vec2(.25,.5)+off;');};
export const WN=440;const wg=new T.PlaneGeometry(2.6,1.82);{const o=new Float32Array(WN*2);for(let i=0;i<WN;i++){const k=(rnd(i*3.1)*8)|0;o.set([(k%4)*.25,k<4?.5:0],i*2);}wg.setAttribute('off',new T.InstancedBufferAttribute(o,2));}
export const wins=new Inst(wg,wm,WN);D.add(wins.mesh);
// raspored u prostoru: centar slobodan za glavni prozor
export const wp=i=>{const a=i*2.39996,r=1.6+Math.sqrt(i)*.66;return[Math.cos(a)*r*.62,Math.sin(a)*r*1.02+.3,-1.2-rnd(i+.3)*13+(i>120&&i%23===0&&Math.abs(Math.cos(a)*r*.62)>2.6?11:0)];};
/* glavni prozor sa kursorom */
export const mc=cv(1000,700);const mg=mc.getContext('2d');const mt=tex(mc);export const main=new T.Mesh(new T.PlaneGeometry(4.6,3.22),new T.MeshBasicMaterial({map:mt,transparent:true}));main.renderOrder=6;D.add(main);let mk='';
export function drawMain(n,cur){const k=n+'|'+cur;if(k===mk)return;mk=k;const g=mg;g.fillStyle='#14121f';g.fillRect(0,0,1000,700);g.fillStyle='#32284f';g.fillRect(0,0,1000,74);g.strokeStyle='#8970B4';g.lineWidth=6;g.strokeRect(3,3,994,694);g.fillStyle='#C4B2E8';g.font='500 34px "IBM Plex Mono"';g.fillText('nova poruka',34,50);for(let q=0;q<3;q++){g.fillStyle=q?'#76699c':'#FF8528';g.fillRect(944-q*42,26,24,24);}
 const s='Jesi li čuo za onu muziku iz Pokémona?'.slice(0,n);g.fillStyle='#F5F6F4';g.font='700 66px "IBM Plex Mono"';let y=220,l='',x=60;const out=[];for(const w of s.split(/(?<= )/)){if(g.measureText(l+w.trimEnd()).width>880){out.push(l);l='';}l+=w;}out.push(l);out.forEach((q,i)=>{g.fillText(q,60,y+i*96);});const e=out.length-1;if(cur){g.fillStyle='#C4B2E8';g.fillRect(66+g.measureText(out[e]).width,y+e*96-56,34,70);}mt.needsUpdate=true;}
/* ticks vremenske linije */
export const TS=.4,yx=k=>(k-7)*TS;export const ticks=new Inst(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff}),20);D.add(ticks.mesh);
export const dot=new T.Mesh(new T.CircleGeometry(.11,40),new T.MeshBasicMaterial({color:lin('#C4B2E8',3)}));dot.position.z=.02;dot.renderOrder=22;D.add(dot);
/* objave na forumu */
// 1: „Come Follow Me“ (21. 2. 2010) krivi grešku u igri; 2–3: verzije od jula 2010. krive muziku i frekvencije. Tekst je ilustracija, nije citat.
export const TXT=[[['U igri postoji ',0],['skrivena greška.',1]],[['U igri postoji ',0],['opasna muzika.',1]],[['Muzika krije ',0],['tajne frekvencije.',1]],[['Istinita priča,',1],[' proslijedi dalje.',0]]];
const HD=['feb. 2010.','jul 2010.','kopirano','kopirano'];
const PW=1080,PH=640;export const PY=[1.5,-2.75,-7.0,-11.25];
export const posts=TXT.map((_,i)=>{const c=cv(PW,PH),t=tex(c),m=new T.Mesh(new T.PlaneGeometry(5.55,5.55*PH/PW),new T.MeshBasicMaterial({map:t,transparent:true}));m.userData={c,t,g:c.getContext('2d'),k:''};m.renderOrder=8+i;D.add(m);return m;});
export function drawPost(i,k){const u=posts[i].userData,q=Math.round(k*40);if(u.k===q)return;u.k=q;const g=u.g;k=q/40;g.clearRect(0,0,PW,PH);g.fillStyle='#17152a';g.beginPath();g.roundRect(4,4,PW-8,PH-8,22);g.fill();g.strokeStyle=i===3&&k>.5?'#FF8528':'#54457c';g.lineWidth=5;g.stroke();g.fillStyle='#231d3d';g.beginPath();g.roundRect(7,7,PW-14,118,[20,20,0,0]);g.fill();
 for(let a=0;a<5;a++)for(let b=0;b<5;b++){const z=a<3?a:4-a;if(rnd(i*31+z*5+b+2)>.45){g.fillStyle=['#8970B4','#6f86b4','#a071a8','#7f7ab8'][i];g.fillRect(42+a*15,28+b*15,15,15);}}
 g.fillStyle='#C4B2E8';g.font='700 40px "IBM Plex Mono"';g.fillText('anonimno',144,80);g.fillStyle='#9d90c2';g.font='500 36px "IBM Plex Mono"';g.textAlign='right';g.fillText(HD[i],PW-44,79);g.textAlign='left';
 let x=52,y=248;g.font='700 84px "Space Grotesk"';for(const[s,o]of TXT[i])for(const w of s.split(/(?<= )/)){const wd=g.measureText(w.trimEnd()).width;if(x+wd>PW-46){x=52;y+=112;}if(o){g.globalAlpha=1;g.fillStyle='#FF8528';g.fillRect(x-12,y-78,(wd+24)*Math.min(1,k*1.6),104);g.fillStyle=k>.45?'#14101c':'#17152a';}else g.fillStyle='#F5F6F4';g.fillText(w,x,y);x+=g.measureText(w).width;}
 g.fillStyle='#4a3f6c';for(let a=0;a<3;a++){g.beginPath();g.roundRect(52+a*150,PH-70,118,18,9);g.fill();}u.t.needsUpdate=true;}
const hz=cv(256,256,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'#2b1f42');r.addColorStop(.45,'#181428');r.addColorStop(1,'#0a0c14');g.fillStyle=r;g.fillRect(0,0,w,w);});export const haze=new T.Mesh(new T.PlaneGeometry(34,46),new T.MeshBasicMaterial({map:tex(hz)}));haze.position.z=-19;D.add(haze);
export const pd=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(1500).map((_,i)=>(rnd(i*.77)-.5)*[18,50,24][i%3]-(i%3===1?6:0)),3)),new T.PointsMaterial({size:.05,color:lin('#8970B4',1.3),transparent:true,opacity:.6,depthWrite:false}));D.add(pd);
// položaj na vremenskoj liniji: 0 = 1996, 14 = 2010
export const year=t=>{const a=CUE.godine,b=CUE.g2010;if(t<=a)return 0;if(t>=b)return 14;const k=(t-a)/(b-a),e=k<.5?2*k*k:1-2*(1-k)*(1-k),v=14*e,n=Math.floor(v),f=v-n;return Math.min(14,n+f*f*(3-2*f));};
