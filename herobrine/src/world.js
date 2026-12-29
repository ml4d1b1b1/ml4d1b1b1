// Originalan svijet: terasasti škriljac, stepenaste četinarke, istraživači sa vizirom i figura od naslaganih ploča. Bez ijedne teksture ili modela iz igre.
import {Vox,lin,T} from './engine.js';import {clamp,lerp,rnd,noise,sm,out,io,P,S} from './util.js';
export const C=Object.fromEntries(Object.entries({moss:'#2f7f78',moss2:'#4fa08e',soil:'#43405a',slate:'#6b7486',slate2:'#3c4456',bark:'#54402f',pine:'#24505a',pine2:'#3a7370',straw:'#c9a765',wood:'#a8713f',wood2:'#7d4f2c',cream:'#e9dcc3',or:'#ff8528',te:'#40c9b1',red:'#e0453b',ink:'#14181c',cloak:'#23262b',white:'#f5f6f4',gold:'#ffc355',stone:'#8b8f92',blue:'#4f86c6',violet:'#8a6fd1',glass:'#bfe9e2'}).map(([k,v])=>[k,lin(v)]));
const jit=(c,r,a=.16)=>c.map(v=>v*(1+(r-.5)*a*2));
const eul=(x,y,z)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));return[q.x,q.y,q.z,q.w];};export {eul};
const q4=(q)=>new T.Quaternion(...q);
/* visina šumskog ostrva; staza je duž x=0 */
export const FH=(x,z)=>{const path=clamp((Math.abs(x+Math.sin(z*.17)*1.2)-2.2)/6),n=noise(x*.11+7,z*.11+3)*5+noise(x*.31,z*.31)*1.4-1.2;return Math.round(Math.max(0,n)*path*2)/2;};
export function tree(v,x,y,z,s,k=0,dead){const h=(5.5+rnd(x,z)*3.5)*s,r=.42*s;v.put([x,y+h*.35,z],[r,h*.7,r],jit(C.bark,rnd(z,x)));
  if(dead){for(let i=0;i<5;i++){const a=rnd(i,x)*6.28,l=(.7+rnd(i,z))*s;v.put([x+Math.cos(a)*l*.5,y+h*(.4+i*.075),z+Math.sin(a)*l*.5],[l,.13*s,.13*s],C.bark,0,eul(0,-a,.35));}return;}
  const n=9;for(let i=0;i<n;i++){const u=i/(n-1),w=lerp(3.7,.7,Math.pow(u,.9))*s*(i%2?.8:1.05),c=k?[C.or,C.gold,C.or][k%3]:i%2?C.pine:C.pine2,r0=rnd(x,i)*2;for(let q=0;q<3;q++)v.put([x+(rnd(i,z)-.5)*.16*s,y+h*(.25+u*.75)-q*.035*s,z+(rnd(i,x)-.5)*.16*s],[w*(1-.1*rnd(q,i)),h*.062,w*.36],jit(c,rnd(i*3+q,x+z),.28),0,eul(0,r0+q*1.047,(rnd(i,q)-.5)*.1));}}
export function forest(){const v=new Vox(26000),g=new Vox(12000,{wind:1,cast:false}),R=44;
  for(let x=-R;x<=R;x++)for(let z=-R;z<=R;z++){const d=Math.hypot(x,z)/(R*(.86+.14*noise(x*.09+40,z*.09)));if(d>1)continue;const h=FH(x,z)-(d>.93?.5:0),b=-3-(1-d*d)*20-noise(x*.3,z*.3)*7*(1-d*.5),r=rnd(x,z);
    v.put([x,h-.25,z],[1,.5,1],jit(noise(x*.21,z*.21)>.55?C.moss2:C.moss,r,.12));v.put([x,(h-.5+Math.max(b,h-4))/2,z],[.98,h-.5-Math.max(b,h-4),.98],jit(h>2.4?C.slate:C.soil,r));if(b<h-4)v.put([x,(b+h-4)/2,z],[1,h-4-b,1],jit(C.slate2,r,.2));
    const pathd=Math.abs(x+Math.sin(z*.17)*1.2);
    if(pathd>.9&&d<.95)for(let i=0;i<(r>.5?3:1);i++){const gx=x+rnd(i,x*3+z)-.5,gz=z+rnd(i+5,z*3+x)-.5,gh=.18+rnd(gx,gz)*.4;if(g.n<11900)g.put([gx,h+gh/2,gz],[.07,gh,.07],jit(C.moss2,rnd(gz,gx),.3),0,eul((rnd(gx)-.5)*.5,rnd(gz)*3,(rnd(gz,2)-.5)*.5));}
    if(pathd<1.6&&r>.35)v.put([x+(r-.5)*.4,h+.03,z],[.5+r*.4,.1,.45+rnd(z,x)*.4],jit(C.slate,r,.25),0,eul(0,r*2,0));
    if(r>.965&&pathd>2)v.put([x,h+.3,z],[1.1,.8,.9],jit(C.slate,rnd(z)),0,eul(.1,r*30,.12));}
  for(let i=0,n=0;i<2600&&n<230;i++){const x=(rnd(i,1)-.5)*84,z=(rnd(i,2)-.5)*84,p=Math.abs(x+Math.sin(z*.17)*1.2);if(p<3.6||(z>-7&&z<22&&Math.abs(x)<6.4)||(z<-12&&Math.abs(x)<8.5&&z<-14)||Math.hypot(x,z)>39||(z<-16&&Math.abs(x)<11))continue;if(T_.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.5))continue;T_.push([x,z]);n++;tree(v,x,FH(Math.round(x),Math.round(z))-.3,z,.9+rnd(i,3)*.75,0,rnd(i,4)>.86);}
  v.done();g.done();return[v,g];}
const T_=[];
/* figura: naslagane ploče, bez lica, bez ruku */
export function figure(v,x,y,z,o={}){const n=24,k=o.s||1,H=4.1*k,t=o.t||0,sp=o.split||0,ry=o.ry||0,cs=Math.cos(ry),sn=Math.sin(ry);const pt=(a,b,c)=>[x+a*cs+c*sn,y+b,z-a*sn+c*cs];
  const prof=u=>u<.62?lerp(1.12,.86,u/.62)+.10*Math.sin(u*21):u<.72?lerp(1.22,1.0,(u-.62)/.1):u<.76?.74:u<.93?1.02:lerp(.86,.40,(u-.93)/.07);
  for(let i=0;i<n;i++){const u=i/(n-1),w=prof(u)*k,sw=Math.sin(t*1.1+u*4)*.04*(1-u)+(rnd(i,3)-.5)*.07*(u<.7?1:.3),off=sp*(i%2?1:-1)*(1.2+rnd(i)*2.4);
    v.put(pt((sw+off)*k,H*(u*.95+.025),(u>.76?.06:0)*k),[w*(1-sp*.7),H/n*1.22*(1-sp*.9),w*(u>.76?.92:.66)],jit(C.cloak,rnd(i,9),.35),0,eul(0,ry+(rnd(i,5)-.5)*(u<.7?.16:.03),0));}
  if(sp<.5)for(let i=0;i<14;i++){const a=i/14*6.28,l=(.7+rnd(i,7)*1.5)*k;v.put(pt(Math.cos(a)*.60*k,.45*k+l*.5,Math.sin(a)*.42*k),[.16*k,l,.12*k],jit(C.cloak,rnd(i,11),.5),0,eul(Math.sin(t+i)*.04,ry,0));}
  if(sp<.5)v.put(pt(0,H*.845,.47*k),[.74*k,.62*k,.12*k],[.004,.004,.005],0,eul(0,ry,0));
  const e=(o.eyes??1)*(1-sp);if(e>.01)for(const s of[-1,1])v.put(pt(s*.19*k,H*.85,.535*k),[.095*k,.23*k*e,.04],[1,1,1],o.ei??4,eul(0,ry,0));}
/* istraživač: zaobljena kaciga, vizir, šal, ranac */
export function explorer(v,x,y,z,o={}){const c=o.c||C.or,ry=o.ry||0,k=o.s||1,w=o.walk||0,B=q4(eul(o.lean||0,ry,o.tilt||0)),pw=o.pw??1;
  const pt=(p,s,cc,e=0,q)=>{const a=new T.Vector3(p[0]*k,p[1]*k,p[2]*k).applyQuaternion(B);const Q=q?B.clone().multiply(q4(q)):B;v.put([x+a.x,y+a.y,z+a.z],s.map(m=>m*k),cc,e,[Q.x,Q.y,Q.z,Q.w]);};
  const sw=Math.sin(w)*.6*pw,bob=Math.abs(Math.cos(w))*.05*pw,su=o.suit||C.slate2;
  for(const s of[-1,1]){pt([s*.19,.24,Math.sin(w*1+(s>0?3.14:0))*.2*pw],[.24,.48,.28],C.ink,0,eul(s*sw*.8,0,0));pt([s*.19,.05,Math.sin(w+(s>0?3.14:0))*.26*pw+.05],[.28,.13,.42],c);}
  pt([0,.82+bob,0],[.66,.72,.46],su);pt([0,.62+bob,0],[.70,.12,.50],C.wood2);pt([0,.86+bob,-.34],[.54,.6,.26],c);pt([0,1.2+bob,-.34],[.62,.16,.2],C.straw,0);
  const ar=o.arm;for(const s of[-1,1]){const a=(s>0&&ar!=null)?ar:-s*sw;const l=.3;pt([s*.43,1.08+bob-Math.cos(a)*l,-Math.sin(a)*-l],[.2,.6,.22],su,0,eul(-a,0,s*.08));pt([s*.45,1.08+bob-Math.cos(a)*.62,Math.sin(a)*.62],[.22,.2,.24],c,0,eul(-a,0,0));}
  const hy=1.62+bob;pt([0,hy,.02],[.86,.66,.8],C.cream);pt([0,hy+.36,.02],[.68,.12,.62],C.cream);pt([0,hy-.36,.02],[.62,.12,.56],c);pt([0,hy,.41],[.70,.26,.06],C.ink);if(!o.noVis)pt([0,hy,.445],[.52,.11,.03],c,o.vis??1.6);pt([.49,hy,0],[.12,.3,.3],c);pt([-.49,hy,0],[.12,.3,.3],c);
  for(let i=0;i<4;i++)pt([.12+i*.03,1.22+bob+Math.sin((o.t||0)*6-i)*.05*(i+1)*.6,-.42-i*.22],[.3-i*.03,.08,.24],c,0,eul(Math.sin((o.t||0)*6-i)*.25,0,0));
  if(o.tool){const a=ar||0,p=[.45,1.08+bob-Math.cos(a)*.62,Math.sin(a)*.62],d=o.tool==='blade'?C.te:C.stone;const q=eul(-a+1.57,0,0),dir=[0,Math.sin(a)*1,Math.cos(a)*1];pt([p[0],p[1]+dir[1]*.35,p[2]+dir[2]*.35],[.09,.09,.8],C.wood2,0,eul(-a+0,0,0));if(o.tool==='blade'){pt([p[0],p[1]+dir[1]*.95,p[2]+dir[2]*.95],[.1,.24,1.0],o.bc||d,1.1,eul(-a,0,0));}else pt([p[0],p[1]+dir[1]*.75,p[2]+dir[2]*.75],[.14,.62,.2],d,0,eul(-a,0,0));}
  if(o.lamp){pt([-.45,.44+bob,.16],[.2,.28,.2],C.gold,5);pt([-.45,.61+bob,.16],[.26,.06,.26],C.ink);}
  return B;}
/* lebdeće ostrvo */
export function island(v,cx,cy,cz,r,sd,o={}){const top=(x,z)=>o.h?o.h(x,z):Math.round(noise(x*.2+sd,z*.2)*2*(o.b??1))/2*1;for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=Math.hypot(x,z)/(r*(.82+.22*noise(x*.35+sd,z*.35+sd)));if(d>1)continue;const h=top(x,z),b=-1.2-(1-d*d)*r*(o.deep||.95)-rnd(x+sd,z)*1.6,q=rnd(x,z+sd);
  v.put([cx+x,cy+h-.25,cz+z],[1,.5,1],jit(o.top?o.top(x,z,q):noise(x*.3+sd,z*.3)>.5?C.moss2:C.moss,q,.12));v.put([cx+x,cy+h-1.1,cz+z],[.97,1.2,.97],jit(o.mid||C.soil,q));v.put([cx+x,cy+(h-1.7+b)/2,cz+z],[1,Math.max(.2,h-1.7-b),1],jit(q>.8?C.slate:C.slate2,q,.2));}return top;}
/* mozaik slike: [r,g,b] po pločici, crtano na maloj mapi — originalni motivi */
export const PW=16,PH=22;const cell=.25;
const grid=f=>{const a=[];for(let j=0;j<PH;j++)for(let i=0;i<PW;i++)a.push(f(i,j,rnd(i,j)));return a;};
export const picFig=grid((i,j,r)=>{const x=Math.abs(i-7.5),y=PH-1-j;const w=y<9?6.4-y*.08:y<11?4.4:y<19?4.6-Math.pow((y-11)/8,3)*2.6:0;return x<w?jit(C.cloak,r,.5):jit(lin('#5e6a70'),r,.15).map(v=>v*(.5+.5*y/PH));});
export const eyeCell=(i,j)=>(i===6||i===9)&&(j===7||j===8);
export const picLand=grid((i,j,r)=>{const y=PH-1-j,hill=5+3*Math.sin(i*.45+.6),h2=9+2.6*Math.sin(i*.6+3);if(y<hill)return jit(C.pine2,r,.2);if(y<h2)return jit(C.te,r,.2).map(v=>v*.55);if(Math.hypot(i-11,y-16)<2.6)return C.gold;return lin(['#e98d52','#eda565','#f0bd80','#f4d29f'][clamp(Math.floor((22-y)/3),0,3)]).map(v=>v*(.92+r*.16));});
export const paper=grid((i,j,r)=>jit(C.cream,r,.05));
export function picture(v,o,flip,faces){for(let j=0;j<PH;j++)for(let i=0;i<PW;i++){const f=flip(i,j),n=Math.floor(f+.5),a=(f-Math.round(f))*Math.PI,c=faces[n][j*PW+i],ey=n===o.eyeFace&&eyeCell(i,j);v.put([o.x+(i-(PW-1)/2)*cell,o.y+((PH-1)/2-j)*cell,o.z+Math.sin(Math.abs(a))*.10],[cell*.985,cell*.985,.05],ey?[1,1,1]:c,ey?(o.ei??5):(o.em||0),eul(0,a,0));}}
