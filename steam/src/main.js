import {T,W,H as HH,renderer,cam,G,fx,draw,project,dust,quality,floor} from './engine.js';
import * as M from './world.js';
import {clamp,lerp,P,out,inn,back,smooth,rnd} from './util.js';
import {captions,VO,clean,DUR} from './script.js';
const {Z,X,SG,SO,IN,c,quat}=M,H=HH;
const out2=document.getElementById('out'),g=out2.getContext('2d');let x=g;const gl=renderer.domElement;
const io3=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,o3=k=>1-(1-k)**3,win=(t,a,b,d=.4)=>smooth(P(t,a,a+d))*(1-smooth(P(t,b-d,b)));
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
/* ================= KAMERA: jedna neprekinuta putanja ================= */
const DY=6.4,P0=[1.3,6.9,7.6],Q0=[.45,6.55,0],z2=v=>[v[0],v[1],v[2]+Z.d2];
const K=[
 [0,P0,Q0,50,0],[1.1,[.8,6.8,11.5],[.2,6.7,0],50,.02],[2.5,[0,6.9,21.5],[0,7.3,0],50,0],[4.4,[.35,6.8,21],[0,6.9,0],50,.006],[5.35,[0,6.9,19],[0,7,-4],51,0],[6.05,[-.6,9.2,-4],[-1.4,9.4,Z.rm],56,.02],
 [6.9,[-2.0,10.0,-28.5],[-1.6,9.6,Z.rm],50,.01],[8.3,[.6,10.2,-29.5],[.4,9.7,Z.rm],50,-.006],[9.2,[-.6,9.6,-31],[-1.0,9.3,Z.rm],50,0],[10.6,[-1.5,9.3,-34],[-1.6,9.1,Z.rm],50,.005],[11.4,[-1.6,8.7,-44],[-1.6,8.6,-70],54,0],
 [12.1,[-1.2,8.4,-61],[-.3,8.3,-86],57,.02],[12.8,[0,8.3,-65.5],[0,8.3,-86],50,0],[13.3,[0,8.5,-70],[0,8.2,-94],52,0],[14.3,[-.7,8.3,-81.5],[0,8.3,Z.cl],52,-.008],[16.4,[.8,8.3,-81],[0,8.4,Z.cl],50,.006],[17.95,[-.2,8.8,-83],[0,8.7,Z.cl],50,0],
 [18.75,[0,14.6,-96],[0,8.2,-128],54,0],[19.7,[1.4,15.0,-99.5],[0,7.4,Z.sv],52,.012],[20.9,[-1.2,14.8,-100.5],[0,7.4,Z.sv],50,-.008],[21.6,[0,15.4,-127],[0,9.5,-166],56,0],[22.3,[0,9.6,-150],[0,8.8,Z.hl],52,0],
 [23.9,[.9,8.9,-154],[0,8.7,Z.hl],50,.006],[25.4,[-.7,8.6,-153.5],[0,8.4,Z.hl],50,-.005],[26.9,[0,8.4,-155.5],[0,8.2,Z.hl],50,0],[27.7,[0,8.6,-184],[0,8.8,Z.st],56,.015],[28.6,[.3,8.8,-204],[0,8.9,Z.st],50,0],
 [30.6,[-1.8,9.4,-198.5],[0,9.4,Z.st],50,-.006],[32.4,[1.4,9.2,-199.5],[0,9.2,Z.st],50,.006],[34.2,[0,8.9,-202],[0,8.8,Z.st],50,0],[35.4,[0,8.6,-207],[0,8.6,-240],52,0],[36.1,[0,8.6,-233],[0,8.6,Z.rv],56,0],[36.9,[-.8,8.7,-256.5],[0,8.7,Z.rv],51,0],
 [38.9,[1,8.6,-257.5],[0,8.7,Z.rv],50,.005],[40.8,[-.5,8.6,-257],[0,8.7,Z.rv],50,0],[41.6,[0,8.8,-290],[0,8.6,Z.nw],56,.02],[42.5,[-1.2,9.0,-309],[0,8.7,Z.nw],51,0],[44.3,[1.6,9.3,-309.5],[0,8.7,Z.nw],50,.006],[45.7,[.2,8.8,-312],[0,8.7,Z.nw],50,0],
 [46.5,[0,9.2,-347],[0,8.9,Z.lb],57,-.02],[47.4,[.5,8.7,-369.5],[0,8.6,Z.lb],51,0],[48.8,[-.5,8.5,-371.5],[0,8.5,Z.lb],50,0],[50.2,[.2,8.8,-368],[0,8.6,Z.lb],50,0],[52.4,[-.9,8.7,-368.5],[0,8.6,Z.lb],50,-.005],[54.8,[.8,8.6,-370.5],[0,8.5,Z.lb],50,.004],[55.5,[.2,8.4,-377],[0,8,-420],53,0],
 [56.3,z2([-.1,7.6,38]),z2([0,7,0]),56,.01],[57.0,z2([.5,7.0,15.5]),z2([.1,6.7,0]),51,.015],[58,z2(P0),z2(Q0),50,0]];
const flat=K.map(k=>[...k[1],...k[2],k[3],k[4]]);
const vel=K.map((k,i)=>{if(i===0||i===K.length-1)return flat[i].map(()=>0);const a=K[i-1],b=K[i+1];return flat[i].map((v,j)=>{const h1=k[0]-a[0],h2=b[0]-k[0],s1=(v-flat[i-1][j])/h1,s2=(flat[i+1][j]-v)/h2;if(s1*s2<=0)return 0;const w1=2*h2+h1,w2=h2+2*h1;return(w1+w2)/(w1/s1+w2/s2);});});
const HITS=[[3.42,.22],[5.02,.10],[14.0,.16],[19.7,.26],[23.0,.24],[26.35,.22],[32.72,.24],[37.95,.16],[43.15,.26],[47.75,.16]];
function camAt(t){t=clamp(t,0,DUR);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const d=K[i+1][0]-K[i][0],u=(t-K[i][0])/d,u2=u*u,u3=u2*u;const v=flat[i].map((a,j)=>(2*u3-3*u2+1)*a+(u3-2*u2+u)*d*vel[i][j]+(-2*u3+3*u2)*flat[i+1][j]+(u3-u2)*d*vel[i+1][j]);
 let s=0;for(const[T0,A]of HITS)if(t>T0)s+=A*Math.exp(-(t-T0)*7)*Math.min(1,(t-T0)*60);const n=(q,f)=>Math.sin(t*f+q)*s,e=smooth(P(t,0,1.5))*(1-smooth(P(t,56,57.6))),b=(f,q)=>Math.sin(t*f+q)*.05*e;
 return{p:[v[0]+n(0,47)+b(.9,0),v[1]+n(2,53)+b(1.13,1),v[2]],l:[v[3]+n(1,41)*.6+b(.7,2),v[4]+n(4,59)*.6+b(.83,3),v[5]],fov:v[6],roll:v[7]+n(5,37)*.012};}
/* ================= SVJETLA ================= */
function lamps(t){const L=[];const add=(p,col,k)=>{if(k>.001)L.push([p,col.map(v=>v*k)]);};const lp=t>54,s=lp?Z.d2:0;let k=lp?smooth(P(t,55.2,56.3)):1-smooth(P(t,5.7,6.5));
 const a=t*Math.PI*2/58*4;add([-6.5+Math.sin(a)*1.5,11,s+8],[8,3.6,1.2],k);add([7,8.5+Math.cos(a)*1.2,s+9],[1.2,5.4,4.8],k);add([1.5,15,s+6],[3.4,3.6,4.4],k);
 k=win(t,5.6,12.0,.7);add([6.4,17,Z.rm-5],[15,6.4,1.7],k);add([-6.4,9.4,Z.rm+1.2],[5,2.7,1],k);add([-1.6,8.6,Z.rm+4],[.5,1.9,1.7],k);add([8.5,13,Z.rm+12],[4.5,1.8,4.6],k);add([-8,13,Z.rm+16],[2.8,1.4,2.8],k);
 k=win(t,11.6,18.8,.7);add([-7,14,-74],[4.4,4.4,2],k);add([7,8,-76],[2,2.6,1.6],k);add([0,13,-96],[2.4,2.8,1.8],k);
 k=win(t,17.9,22.0,.6);const r=smooth(P(t,19.4,19.9));add([0,17,-118],[4,4.4,2.6],k);add([0,9,Z.sv+5],mix3([2,3,1.6],[9,1.1,.9],r),k);add([-9,6,-116],mix3([2,2.4,1.4],[4,.8,.7],r),k);
 k=win(t,21.4,27.8,.7);add([-6.5,14,-163],[7,4,1.8],k);add([7,10,-162],[1.8,3.6,3.4],k);add([0,3,-166],[2.4,2.8,2],k);
 k=win(t,27.1,36.2,.7);add([-8,15,-208],[5.5,3.8,2.4],k);add([8,12,-206],[1.6,4.4,5],k);add([0,4,-210],[1.6,2.4,3],k);
 k=win(t,35.6,41.8,.7);add([-7,14,-264],[7,3.8,1.7],k);add([7,8,-262],[1.4,5.6,5],k);add([0,15,-270],[2.4,3,3.4],k);
 k=win(t,41.0,46.8,.7);add([-7,13,-318],[4,2.6,1.6],k);add([7,10,-316],[1.4,5,5],k);add([0,9,Z.nw],[1,3,3.6],k);
 k=win(t,46.0,56,.7);add([-7,14,-376],[6.4,3.8,1.9],k);add([7,9,-374],[1.6,4.8,4.6],k);add([0,14,-380],[2.6,3,3.2],k);
 L.sort((a,b)=>Math.max(...b[1])-Math.max(...a[1]));for(let i=0;i<6;i++){const q=L[i];G.pl.value[i].set(...(q?q[0]:[0,0,0]));G.pc.value[i].set(...(q?q[1]:[0,0,0]));}}
/* ================= PRIZORI ================= */
const vis=(m,v)=>{m.visible=v;return v;},sweep=(m,k,a=-10,b=14)=>{m.u.sweep.value=k>0&&k<1?lerp(a,b,k):-1e3;};
let coverOn=false;const TAU=Math.PI*2,spin=t=>t*TAU*7/58;
// disk → čestice → simbol Steama → odbijanje instalacije
function hero(t){const d=M.bigDisc,lp=t>54;vis(d,t<3.35||t>56.0);const z=lp?Z.d2:0;const k=lp?back(P(t,56.05,56.75)):1;d.position.set(0,DY,z);d.scale.setScalar(4.2*Math.max(.01,lp?Math.min(k,1.05):1));d.rotation.set(-.16+Math.sin(t*TAU/58*3)*.10,.34+Math.sin(t*TAU/58*4)*.22,spin(t));
 if(!lp){const e=P(t,3.0,3.3);d.scale.setScalar(4.2*(1-smooth(e)*.999));}
 const S=M.sym[0],a=1;vis(S,t>3.47&&t<5.09);S.position.set(0,DY+1.6,0);S.scale.setScalar(8.4);S.rotation.y=Math.sin(t*1.7)*.12;S.u.dim.value=a;S.u.em.value=.35+.9*Math.exp(-Math.max(0,t-3.42)*4)*(t>3.42);sweep(S,P(t,3.6,4.5));
 const D=M.dlg,q=back(P(t,3.95,4.4)),e=inn(P(t,5.1,5.45));vis(D,q>.01&&e<.99&&t<6);D.position.set(0,lerp(-3,2.55,q)-e*6,3.2);D.scale.setScalar(1.18);D.rotation.x=-.12;D.u.dim.value=.68;D.map0??=D.u.map.value;D.map0.draw(t>5.02?1:0);
 const C=M.cur;if(t<6){const u=io3(P(t,4.35,4.95)),pr=Math.exp(-(((t-5.02)/.06)**2));vis(C,t>4.2&&e<.9);C.position.set(...mix3([5.4,-1.5,5],[2.35,2.95,4.3],u));C.position.z-=pr*.35;C.scale.setScalar(1.05);C.rotation.set(0,-.2,.05);}}
function swarmF(t){const S=M.swarm;S.reset();const put=(p,s,col,e,l=1)=>{if(s>.004)S.put(p,[s,s,s*l],col,[e,.5]);};
 if(t>2.95&&t<6.5){const cs=Math.cos(spin(3.1)),sn=Math.sin(spin(3.1));for(let i=0;i<1500;i++){const d=2.98+rnd(i+.31)*.18,k=io3(P(t,d,d+.42)),a=M.PD[i],b=M.PS[i];const p=mix3([a[0]*cs-a[1]*sn,DY+a[0]*sn+a[1]*cs,0],[b[0],DY+1.6+b[1],b[2]*.8],k);const w=Math.sin(k*Math.PI);p[0]+=Math.cos(i)*w*1.6;p[1]+=Math.sin(i)*w*1.6;p[2]+=w*(rnd(i+.5)*5);
   const f=inn(P(t,5.02+rnd(i+.9)*.12,6.1)),an=rnd(i+.17)*TAU;p[0]+=Math.cos(an)*f*14+f*4;p[1]+=Math.sin(an)*f*12;p[2]+=f*(rnd(i+.6)*26-6);const cov=smooth(P(t,3.47,3.75))*(1-P(t,4.98,5.06));put(p,(.085+.10*rnd(i+.9))*smooth(P(t,2.95,3.1))*(1-cov*.9)*(1-P(t,5.9,6.4)),i%6<3?c.tx:i%6<5?c.te:c.or,lerp(1.0,.35,smooth(P(t,5,5.4))),1+w*3+f*5);}}
 else if(t>10.95&&t<13.4){for(let i=0;i<700;i++){const d=rnd(i+.3)*.5,k=o3(P(t,11.05+d*.4,12.9));const a=rnd(i+.11)*TAU,r=lerp(2+rnd(i)*1.5,6+rnd(i+.4)*7,k);put([-1.6*(1-k)+Math.cos(a)*r,8.4+Math.sin(a)*r*.9,lerp(-56,-66-rnd(i+.7)*34,k)],(.06+.10*rnd(i+.9))*smooth(P(t,11,11.3))*(1-smooth(P(t,12.7,13.3))),i%3?c.ol3:c.gd,1.4,2+3*(1-k));}}
 else if(t>13.1&&t<14.4){for(let i=0;i<1200;i++){const d=13.15+rnd(i+.31)*.3,k=io3(P(t,d,d+.55)),X0=(rnd(i+.13)-.5)*10.4,Y0=3.8+rnd(i+.57)*7.6,a=rnd(i)*TAU;put([lerp(Math.cos(a)*11,X0,k),lerp(8+Math.sin(a)*9,Y0,k),lerp(Z.cl+26*rnd(i+.7)-6,Z.cl+.35,k)],(.10+.12*rnd(i+.9))*smooth(P(t,13.1,13.4))*(1-smooth(P(t,14.05,14.3))),i%4?c.ol3:c.gd,1.1,1+Math.sin(k*Math.PI)*4);}}
 else if(t>21.0&&t<22.75){for(let i=0;i<900;i++){const d=21.05+rnd(i+.31)*.35,k=io3(P(t,d,d+.95));const a=[(rnd(i+.1)-.5)*4.4,1+rnd(i+.5)*10.6,Z.sv+2.3*(rnd(i+.7)-.5)*2],b=[(rnd(i+.13)-.5)*6.2,7.4+(rnd(i+.57)-.5)*8.6,Z.hl+.4];const p=mix3(a,b,k),w=Math.sin(k*Math.PI);p[0]+=Math.cos(i)*w*4;p[1]+=Math.sin(i)*w*2+w*3;put(p,(.10+.12*rnd(i+.9))*smooth(P(t,21.0,21.2))*(1-smooth(P(t,22.3,22.7))),mix3(c.rd,c.or,k),1.0,1+w*6);}}
 else if(t>40.75&&t<46.9){const fr=smooth(P(t,45.7,46.6));for(let i=0;i<620;i++){const q=M.SP[i],an=t*.28,cs=Math.cos(an),sn=Math.sin(an),R=5.9+fr*9;const b=[(q[0]*cs-q[2]*sn)*R,8.6+q[1]*R,Z.nw+(q[0]*sn+q[2]*cs)*R];const a=i%100,p0=[((a%10)-4.5)*.92,4.2+Math.floor(a/10)*.92,Z.rv];const d=40.85+rnd(i+.31)*.35,k=io3(P(t,d,d+1.0));const p=mix3(p0,b,k);const w=Math.sin(k*Math.PI);p[0]+=Math.cos(i*2.4)*w*3;p[1]+=Math.sin(i*2.4)*w*3;const lit=smooth(P(t,42.2+rnd(i+.4)*1.0,42.4+rnd(i+.4)*1.0));put(p,(.16+.10*rnd(i+.9))*smooth(P(t,40.8,41))*(1-P(t,46.3,46.8)),lit>.5?(i%4?c.te:c.or):c.blu,.4+1.9*lit,1+w*4);}}
 else if(t>54.9&&t<56.95){const cs=Math.cos(spin(56.6)),sn=Math.sin(spin(56.6));for(let i=0;i<1500;i++){const d=54.95+rnd(i+.31)*.3,k=io3(P(t,d,d+1.15)),a=M.PD[i],s=i%2?1:-1;const p=mix3([s*2.75+(rnd(i)-.5)*4,8.4+(rnd(i+.2)-.5)*5.6,Z.lb+1],[a[0]*cs-a[1]*sn,DY+a[0]*sn+a[1]*cs,Z.d2],k);const w=Math.sin(k*Math.PI);p[0]+=Math.cos(i)*w*4;p[1]+=Math.sin(i)*w*3;put(p,(.07+.09*rnd(i+.9))*smooth(P(t,54.95,55.2))*(1-smooth(P(t,56.45,56.85))),i%3?c.tx:s>0?c.te:c.or,1.1,1+w*6);}}
 S.visible=S.n>0;if(S.visible)S.done();}
// iste kutije postaju digitalne kartice, zatim biblioteka, pa opet zid kutija
function cards(t){const inA=t<6.4,inB=t>26.9&&t<36.85,inC=t>45.9&&t<55.4,inD=t>=55.4;
 M.cards.forEach((m,i)=>{const X0=M.CX(i),Y0=M.CY(i),col=i%9-4,row=Math.floor(i/9),mid=i===22,tg=M.tags[i];tg.visible=false;m.visible=inA||inB||inC||inD;if(!m.visible)return;m.u.edK.value=0;m.u.sweep.value=-1e3;m.u.dim.value=1;m.rotation.set(0,0,0);m.scale.set(1,1,1);
  if(inA||inD){const z=(inD?Z.d2:0)-7.5;let op=inA?io3(P(t,5.2,5.95)):1-io3(P(t,55.6+Math.abs(col)*.04,56.4+Math.abs(col)*.04));const sd=col===0?(row%2?1:-1):Math.sign(col);m.position.set(X0+sd*op*13,Y0,z-op*3);m.rotation.y=sd*op*1.1;m.u.emT.value=.17*(inD?smooth(P(t,55.5,56.4)):1);if(inA)m.u.emT.value=lerp(.17,.42,win(t,1.3,3.2,.7));}
  else if(inB){const dst=Math.hypot(col,(row-2)*1.2),a=mid?27.0:27.7+dst*.17,k=mid?1:back(P(t,a,a+.5));const e=io3(P(t,35.2+dst*.02,35.75+dst*.02)),sd=col===0?(row%2?1:-1):Math.sign(col);if(k<.01){m.visible=false;return;}let p=[X0,Y0,Z.st];
    if(mid){const u=io3(P(t,27.0,28.2));p=mix3([0,4.0,Z.hl+1.5],[X0,Y0,Z.st+3.2*(1-smooth(P(t,28.6,29.3)))],u);p[1]=lerp(4.0,Y0,out(P(t,27.0,27.6)));p[2]=Math.max(p[2],camAt(t).p[2]-lerp(12,19,smooth(P(t,27.2,28.3)))-45*smooth(P(t,28.2,29.0)));const s=lerp(1,1.75,1-smooth(P(t,28.6,29.3)));m.scale.set(s*smooth(P(t,27.0,27.3)),s*smooth(P(t,27.0,27.3)),.3);m.rotation.y=Math.sin(u*Math.PI)*.5;}else m.scale.set(k,k,.3);
    p[0]+=sd*e*13;p[2]+=e*5;m.rotation.y+=(1-Math.min(1,k))*1.6;const pk=i===22,cl=smooth(P(t,34.15,34.5))*(1-smooth(P(t,35.3,35.6)));if(pk){const u=back(P(t,34.55,34.95));p[2]+=u*5.2*(1-e);const s=1+.85*u;if(t>34.5)m.scale.set(s,s,.3);m.u.edK.value=1.5*cl;p[0]*=1-u;}else m.u.dim.value=1-.62*cl;
    if(mid&&t>35.2){const u=io3(P(t,35.2,35.95));p=mix3([0,Y0,Z.st+5.2],[0,7.8,Z.rv-.75],u);p[2]=Math.max(p[2],zr(t)-.75);const s=lerp(1.85,3.15,u);m.scale.set(s,s,.3);m.u.dim.value=1-.9*smooth(P(t,36.45,36.8));m.u.edK.value=1-u;}
    m.position.set(p[0],p[1]+Math.sin(t*1.1+i)*.03,p[2]);m.u.emT.value=.56;
    const ta=31.2+((col+4)+row*1.2)*.12+(1-1),tk=back(P(t,ta,ta+.35))*(mid?1-P(t,34.95,35.15):1);if(tk>.01&&e<.98){tg.visible=true;const s=tk*(pk?m.scale.x:1);tg.scale.set(s,s,1);tg.position.set(m.position.x+.42*(pk?m.scale.x:1),m.position.y-1.18*(pk?m.scale.x:1),m.position.z+.35);tg.rotation.y=(1-Math.min(1,tk))*2+m.rotation.y;tg.u.dim.value=pk?1:1-.62*cl;tg.u.edK.value=.02+.7*Math.exp(-Math.max(0,t-32.72)*4)*(t>32.72);}}
  else{const dst=Math.hypot(col,(row-2)*1.2),a=45.95+dst*.05,k=o3(P(t,a,a+.55)),fd=smooth(P(t,46.9,47.6)),f=smooth(P(t,54.9,55.35));m.position.set(X0,Y0-.2,Z.lb-1.5-fd*7);m.scale.set(k,k,.3);m.u.emT.value=lerp(.56,.10,fd)+.55*Math.exp(-(((t-51.25-dst*.09)/.28)**2));m.u.dim.value=(1-.55*fd)*(1-f);if(mid)m.visible=t<46.95;}});}
// soba: kutija, disk, uređaj, instalacija, zakrpe, prolazak kroz ekran
function room(t){const on=t>5.2&&t<12.15;M.room.visible=on;M.roomM.forEach(m=>m.visible=on);floor.visible=!on||t>10.95||t<5.6;
 M.tiles.forEach(m=>m.visible=on||t<12.9&&t>5);const D=M.cd;D.visible=false;
 if(t>4.9&&t<12.9){let m=0,p=0,q=0;if(t>8.35){m=1;p=Math.round(o3(P(t,8.45,9.05))*50)/50;}if(t>9.1){m=2;p=Math.round(P(t,9.2,10.75)*60)/60;}q=Math.round(smooth(P(t,10.8,11.1))*10)/10;M.crtT.draw(m,p,q);
  M.tiles.forEach(o=>{const dx=o.h[0]-M.CR[0],dy=o.h[1]-M.CR[1],r=Math.hypot(dx,dy),k=inn(P(t,11.0+r*.035,11.75+r*.035)),a=Math.atan2(dy,dx);o.position.set(o.h[0]+Math.cos(a)*k*6,o.h[1]+Math.sin(a)*k*5,o.h[2]-k*(14+o.r*14));o.rotation.set(k*3*(o.r-.5),k*4*(o.r-.5),0);o.scale.setScalar(1-k*.85);o.u.dim.value=1-smooth(P(t,12.1,12.7));o.visible=k<.995;});}
 if(on){M.cd.u.dim.value=1;const L=M.lid,k=back(P(t,7.0,7.35));L.position.set(-5.6-.2*k,8.75+.75*k,Z.rm+3.6-.5*k);L.rotation.set(-1.9*k,.42,0);const tr=back(P(t,7.35,7.75))*(1-io3(P(t,8.15,8.5)));M.tray.position.z=Z.rm-1+tr*2.6;
  const u=io3(P(t,7.45,8.1)),h=P(t,7.15,7.5);if(t>7.12&&t<8.55){D.visible=true;const a=[-5.6,lerp(7.4,10.4,back(h)),Z.rm+3.9],b=[4.55,11.68,Z.rm-.4+tr*2.6];const p=mix3(a,b,u);p[1]+=Math.sin(u*Math.PI)*2.0;p[2]+=Math.sin(u*Math.PI)*3.5;D.position.set(...p);D.scale.setScalar(1.12);D.rotation.set(lerp(-.1,-1.5,u),(1-u)*.42+Math.sin(u*Math.PI)*.8,t*5);}}}
// verzije Counter-Strikea i klijent iz 2003.
function client(t){M.vers.forEach((m,i)=>{const a=11.95+i*.28,k=back(P(t,a,a+.3)),nx=i<3?io3(P(t,a+.28,a+.58)):0,e=inn(P(t,13.05,13.45));vis(m,t>a&&nx<.995&&e<.99&&t<14);m.position.set(0,lerp(-1.5,6.7,k)+nx*7+e*12,Z.vr+nx*-3);m.scale.setScalar(.98*(1-nx*.5));m.u.dim.value=1-nx;m.rotation.y=(1-Math.min(1,k))*1.2;m.u.em.value=(i===3?.55:.28)+(i===3?1.0*Math.exp(-Math.max(0,t-a-.15)*4)*(t>a+.15):0);});
 const C=M.cli,k=smooth(P(t,13.75,14.05)),e=io3(P(t,18.1,18.95));vis(C,k>.01&&t<20.4);C.u.dim.value=.64*k*(1-.6*e);C.position.set(0,lerp(7.6,5.4,e),Z.cl);C.rotation.x=-e*.5;C.u.edK.value=.35+1.4*Math.exp(-Math.max(0,t-14.0)*3.5)*(t>14);sweep(C,P(t,14.1,15.3),-9,14);
 const p=Math.round(P(t,16.35,18.15)*60)/60;M.cliT.draw(p,0);}
function server(t){const on=t>14.0&&t<22.2;const S=M.srv;S.visible=on;M.pcS.forEach(m=>m.visible=on);if(!on&&t<30){M.arcs.visible=false;}if(!on)return;const ov=smooth(P(t,19.45,19.8)),e=1-P(t,21.6,22.1);S.reset();const z=Z.sv;
 const bo=[.045,.052,.038],sh=ov*Math.sin(t*70)*.05;S.put([sh,.4,z],[7,.8,7],bo,[0,.7,.5]);S.put([sh,6,z],[4.4,10.6,4.4],bo,[0,.75,.5]);S.put([sh,11.5,z],[5,.5,5],bo,[0,.8,.5]);
 for(let r=0;r<13;r++)for(let q=0;q<5;q++){const w=Math.sin(t*(6+ov*16)+r*1.7+q*2.3)*.5+.5;S.put([sh-1.5+q*.75,1.6+r*.72,z+2.23],[.55,.34,.08],ov>.5?c.rd:r%3?c.gd:c.te,[(.5+1.6*w)*(ov>.5?1.2:.8),.3]);}
 M.pcs.forEach((p,i)=>{const q=quat([0,1,0],p[3]);S.put([p[0],p[1],p[2]],[2.15,1.8,1.35],c.bei,[0,.35],q);S.put([p[0],1.35,p[2]],[2.4,.6,1.7],c.bei2,[0,.35],q);S.put([p[0],.55,p[2]],[2.9,1.1,2.1],c.wd,[0,.4],q);const er=ov>.5&&(i*7)%11<8;M.pcS[i].u.map.value=er?M.pcE:M.pcT;M.pcS[i].u.emT.value=er?1.1+.5*Math.sin(t*9+i):.95;});S.done();
 const A=M.arcs;A.visible=true;A.reset();M.pcs.forEach((p,i)=>{for(let j=0;j<16;j++){const sp=ov>.5?.10:.55;const base=t<19.45?t*.55:19.45*.55+(t-19.45)*sp;let u=(base+j/16+i*.13)%1;if(ov>.5)u=Math.pow(u,2.4)*.7;const b=[0,6.2,z+2.4],q=[p[0],p[1]+1,p[2]];const v=mix3(ov>.5?b:b,q,u);v[1]+=Math.sin(u*Math.PI)*3.2;if(ov>.5){v[0]+=Math.sin(t*30+j)*.06;}const s=.20*e*smooth(P(t,16.2,17));A.put(v,[s,s,s*1.5],ov>.5?c.rd:j%4?c.gd:c.te,[1.9,.4]);}});
 // paketi prema klijentu dok se igre ažuriraju
 if(t<18.9)for(let j=0;j<60;j++){const u=(t*.8+rnd(j))%1,a=rnd(j+.3)*TAU,r=1+rnd(j+.6)*5;const s=.17*smooth(P(t,16.3,16.7))*(1-P(t,18.3,18.8));A.put([Math.cos(a)*r*(1+u*.4),7.6+Math.sin(a)*r*.8,lerp(z+4,Z.cl-.6,u)],[s,s,s*4],j%4?c.gd:c.te,[2,.4]);}A.done();}
// Half-Life 2: kutija → disk → brava → Steam nalog
function hl2(t){const on=t>21.0&&t<27.9;const G0=M.hlG;G0.visible=on;M.acc.visible=M.lock.visible=on;if(!on){if(t>12.9)M.cd.visible=false;return;}
 const k=back(P(t,21.75,22.4)),op=io3(P(t,23.55,24.15)),mv=io3(P(t,24.0,24.6)),e=inn(P(t,26.95,27.45));G0.position.set(lerp(1.1*op,0,mv)-e*16,lerp(-6,7.4,k)+mv*2.6,Z.hl-mv*2.5);G0.scale.setScalar(lerp(1.28,.92,mv));G0.rotation.y=(1-Math.min(1,k))*2.2-.12*(1-mv)+Math.sin(t*.9)*.04;M.hlP.rotation.y=-op*2.15+mv*.0;G0.visible=t>21.75;sweep(M.hlF,P(t,23.0,24.0));
 const D=M.cd,u=io3(P(t,24.15,24.75)),in2=io3(P(t,26.15,26.5));D.visible=t>23.7&&t<26.55;D.position.set(...mix3([G0.position.x,G0.position.y+.35,G0.position.z+.6*G0.scale.x+.05],mix3([0,8.75,Z.hl+3.2],[0,5.1,Z.hl+1.4],in2),u));D.scale.setScalar(lerp(1.95,2.15,u)*(1-in2*.8));D.u.dim.value=1-.62*smooth(P(t,24.65,24.95))*(1-smooth(P(t,26.0,26.2)));D.rotation.set(-.15*u,Math.sin(t*1.3)*.25*u,t*1.6);
 const lk=back(P(t,24.6,24.95)),un=back(P(t,26.0,26.2)),g=M.lock;g.visible=lk>.01&&t<26.5;g.position.set(0,8.4,Z.hl+4.2);g.scale.setScalar(lk*1.15*(1-in2)+.001);g.s.position.set(un*.0,.62+un*.35,0);g.s.rotation.y=un*.9;g.b.u.col.value.set(...(t>26.05?c.te:c.or));
 const A=M.acc,ak=back(P(t,24.85,25.35)),dn=t>=26.35?1:0;A.visible=ak>.01;A.position.set(e*0,lerp(-3,4.65,ak),Z.hl+1);A.scale.setScalar(1-.85*smooth(P(t,26.95,27.25)));if(t>27.25)A.visible=false;A.rotation.x=-.08;M.accT.draw(dn,Math.round(P(t,25.35,26.35)*50)/50);A.u.dim.value=.68;A.u.edK.value=.4+1.8*Math.exp(-Math.max(0,t-26.35)*3.5)*dn;}
function store(t){const B=M.storeBar,k=back(P(t,28.4,28.9)),e=inn(P(t,35.2,35.6));vis(B,k>.01&&e<.99&&t<36);B.position.set(0,lerp(-4,.95,k)-e*5,Z.st+3);B.scale.setScalar(lerp(.86,.7,smooth(P(t,33,34.4))));M.barT.draw(Math.round(smooth(P(t,30.4,33.4))*20)/20);
 const C=M.cur;if(t>30){const u=io3(P(t,33.7,34.15)),pr=Math.exp(-(((t-34.22)/.07)**2))+Math.exp(-(((t-34.98)/.07)**2));vis(C,t>33.7&&t<35.4);C.position.set(...mix3([7,-1,Z.st+9],[.25,9.3,Z.st+8.2],u));C.position.z-=pr*.6;C.scale.setScalar(.9);C.rotation.set(0,-.2,.05);}else if(t>6)C.visible=false;}
// jedna prodaja = 100 kockica: 70 / 30, zatim 75 / 25 i 80 / 20 samo iznad praga
const zr=t=>Math.max(Z.rv,camAt(t).p[2]-23);
function split(t){const on=t>35.6&&t<41.4;const C=M.cubes;C.visible=on;if(!on)return;C.reset();for(let i=0;i<100;i++){const a=i%10,b=Math.floor(i/10);const order=b*10+a;const d=35.95+rnd(i)*.3,k=back(P(t,d,d+.55));if(k<.01)continue;const pf=order<30;const s=smooth(P(t,37.35+b*.02,37.95+b*.02));const m1=order>=25&&order<30?io3(P(t,39.55+(order-25)*.05,40.0+(order-25)*.05)):0,m2=order>=20&&order<25?io3(P(t,40.25+(order-20)*.05,40.7+(order-20)*.05)):0,mv=Math.max(m1,m2);const gap=1.35*s;const y=3.6+b*.92+(pf?-gap*.5*(1-mv):gap*.5)+mv*gap*.5;const e=smooth(P(t,40.85,41.25));const col=pf?mixc3(c.te,c.or,mv):c.or;const cc=mixc3([.35,.38,.4],col,s);C.put([(a-4.5)*.92,y,(t<37.4?zr(t):Z.rv)+Math.sin(mv*Math.PI)*2+(1-Math.min(1,k))*8],Array(3).fill(.80*Math.min(1.08,k)*(1-e)),cc,[.12+.18*s+.7*Math.exp(-Math.max(0,t-37.95)*4)*(t>37.95),.75,.1],quat([0,1,0],(1-Math.min(1,k))*3+mv*Math.PI));}C.done();}
const mixc3=mix3;
function network(t){const on=t>41.2&&t<46.9;const S=M.sym[1],k=back(P(t,42.0,42.6)),e=smooth(P(t,45.6,46.1));vis(S,on&&k>.01&&e<1);S.position.set(0,8.6,Z.nw);S.scale.setScalar(4.4*k*(1-e)+.01);S.rotation.y=Math.sin(t*.9)*.35;S.u.dim.value=1;S.u.em.value=.15+.9*Math.exp(-Math.max(0,t-43.15)*3)*(t>43.15);
 M.labs.forEach((m,i)=>{const a=44.5+i*.16,q=back(P(t,a,a+.4)),f=inn(P(t,45.5,45.85));vis(m,on&&q>.01&&f<.99);m.position.set(m.h[0]*(1+f*3),m.h[1]+1.6+Math.sin(t*1.2+i)*.07,Z.nw+7.2);m.scale.setScalar(q*.9);m.rotation.y=(1-Math.min(1,q))*2;});
 const d=M.deck,q=back(P(t,44.98,45.4)),f=inn(P(t,45.5,45.85));d.visible=on&&q>.01&&f<.99;d.position.set(2.05*(1+f*3),4.9,Z.nw+7.5);d.scale.setScalar(q*.68);d.rotation.set(-.12,-.22+(1-Math.min(1,q))*2,0);
 if(on&&t>41.9){const A=M.arcs;A.visible=true;A.reset();const an=t*.28,cs=Math.cos(an),sn=Math.sin(an),fo=smooth(P(t,42,42.7))*(1-P(t,45.7,46.1));const at=i=>{const q=M.SP[i];return[(q[0]*cs-q[2]*sn)*5.9,8.6+q[1]*5.9,Z.nw+(q[0]*sn+q[2]*cs)*5.9];};for(let i=0;i<70;i++){const a=at((i*37)%620),b=at((i*83+50)%620),w=(t*.55+rnd(i))%1;for(let j=0;j<9;j++){const u=clamp(w-j*.03);const p=mix3(a,b,u);const ctr=[0,8.6,Z.nw],v=p.map((q,n)=>q-ctr[n]),l=Math.hypot(...v)||1,R=5.9+Math.sin(u*Math.PI)*1.5;const s=.12*(1-j/9)*fo;if(s>.004)A.put(v.map((q,n)=>ctr[n]+q/l*R),[s,s,s],i%3?c.te:c.or,[2.2,.3]);}}A.done();}else if(on)M.arcs.visible=false;else if(t>30)M.arcs.visible=false;}
// biblioteka → jedna kartica → licenca → kutija naspram naloga
function licence(t){const on=t>46.4&&t<55.6;const L=M.lic,k=io3(P(t,46.75,47.45)),e=io3(P(t,49.95,50.45));vis(L,on&&k>.01&&e<.995);const s=lerp(.37,1,k);L.position.set(0,lerp(7.9,7.7,k)-e*11,Z.lb+lerp(-1.2,3.5,k));L.scale.setScalar(s);L.rotation.y=(1-k)*Math.PI+Math.sin(t*.9)*.05;M.licT.draw(Math.round(smooth(P(t,47.7,48.1))*20)/20);L.u.dim.value=.8;L.u.edK.value=.2+1.0*Math.exp(-Math.max(0,t-47.75)*3)*(t>47.75);sweep(L,P(t,48.2,49.4),-6,12);
 if(t>49){const g=M.lock,q=back(P(t,54.35,54.7))*(1-P(t,54.95,55.15));g.visible=q>.01;g.position.set(2.5,8.0,Z.lb+4.4);g.scale.setScalar(q*1.0+.001);g.s.position.set(0,.62,0);g.s.rotation.y=0;g.b.u.col.value.set(...c.or);}
 const dis=smooth(P(t,54.95,55.3));[[M.phys,-2.5,50.3],[M.libP,2.5,50.5]].forEach(([m,X0,a],i)=>{const q=back(P(t,a,a+.55));vis(m,on&&q>.01&&dis<.99);m.position.set(X0+(1-Math.min(1,q))*(i?9:-9),8.2+Math.sin(t*1.1+i*2)*.07,Z.lb+3);m.scale.setScalar(.9*(1-dis*.6));m.rotation.y=(i?-.16:.30)+(1-Math.min(1,q))*(i?-1:1)+Math.sin(t*.8+i)*.05;const hl=i?smooth(P(t,52.4,52.9)):1-smooth(P(t,52.4,52.9))*.0;m.u.edK.value=.3+(i?1.0*smooth(P(t,54.4,54.7)):.2);m.u.dim.value=(1-dis);});}
/* ================= TIPOGRAFIJA ================= */
const FT=(w,s,f)=>`${w} ${s}px ${f}`,C={or:X.or,te:X.te,tx:X.tx,mu:X.mu,bg:X.bg,rd:X.rd};
const parse=s=>{const r=[];let col=null;const m={'*':C.or,'_':C.te,'~':C.rd};for(const tok of s.split(/([*_~])/)){if(m[tok])col=col===m[tok]?null:m[tok];else if(tok)for(const w of tok.split(/(\s+)/))if(w!=='')r.push({w,col});}return r;};
function line(str,o){const{y,s,t,a,b=99,wt=700,f=SG,c=C.tx,st=.05,d=.45,ls=0,max=880}=o;if(t<a||t>b+.35)return;x.save();x.font=FT(wt,s,f);x.letterSpacing=ls+'px';x.textBaseline='alphabetic';x.textAlign='left';const ws=parse(str);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const sc=tot>max?max/tot:1;x.translate(540,y);x.scale(sc,sc);let cx=-tot/2,i=0;
 for(const w of ws){if(w.w.trim()){const k=out(P(t,a+i*st,a+i*st+d)),e=inn(P(t,b+i*.02,b+.3+i*.02));i++;if(k>0&&e<1){x.save();x.beginPath();x.rect(cx-s*.12,-s*1.12,w.m+s*.24,s*1.42);x.clip();x.shadowColor='rgba(11,16,20,.75)';x.shadowBlur=s*.2;x.fillStyle=w.col||c;x.fillText(w.w,cx,(1-k)*s*1.35-e*s*1.45);x.restore();}}cx+=w.m;}x.restore();}
function rule(y,t,a,b,col=C.or,w=150){const k=out(P(t,a,a+.5)),e=inn(P(t,b,b+.3));if(k<=0||e>=1)return;x.fillStyle=col;x.fillRect(540-w*k/2+w*e/2,y,w*k*(1-e),7);}
// natpis na punoj podlozi: sankcije i presudni pojmovi
function tag(str,y,s,t,a,b,col,ink=C.bg){const k=out(P(t,a,a+.32)),e=inn(P(t,b,b+.25));if(k<=0||e>=1)return;x.save();x.font=FT(700,s,SG);x.textAlign='center';x.textBaseline='alphabetic';let w=x.measureText(str).width+s*.9;const sc=Math.min(1,900/w)*(1+.18*(1-k));x.translate(540,y);x.scale(sc,sc);x.beginPath();x.rect(-w/2,-s*.98,w*Math.min(1,k*1.05)*(1-e),s*1.32);x.clip();x.fillStyle=col;x.fillRect(-w/2,-s*.98,w,s*1.32);x.fillStyle=ink;x.fillText(str,0,0);x.restore();}
function shade(top,bot){let l=x.createLinearGradient(0,0,0,700);l.addColorStop(0,`rgba(11,16,20,${.93*top})`);l.addColorStop(.72,`rgba(11,16,20,${.93*top})`);l.addColorStop(.86,`rgba(11,16,20,${.45*top})`);l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,700);if(bot>0){l=x.createLinearGradient(0,H*.62,0,H);l.addColorStop(0,'rgba(11,16,20,0)');l.addColorStop(.45,`rgba(11,16,20,${.7*bot})`);l.addColorStop(1,`rgba(11,16,20,${.9*bot})`);x.fillStyle=l;x.fillRect(0,H*.62,W,H*.38);}}
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
function counter(str,y,s,t,a,b,col=C.tx){const k=out(P(t,a,a+.4)),e=inn(P(t,b,b+.3));if(k<=0||e>=1)return;x.save();x.font=FT(700,s,SG);x.textAlign='center';x.textBaseline='alphabetic';const dw=x.measureText('0').width*1.02,ws=[...str].map(q=>/\d/.test(q)?dw:x.measureText(q).width),tot=ws.reduce((p,q)=>p+q,0);const sc=Math.min(1,900/tot);x.translate(540,y+(1-k)*60-e*60);x.scale(sc,sc);x.globalAlpha=k*(1-e);x.shadowColor='rgba(11,16,20,.8)';x.shadowBlur=30;x.fillStyle=col;let q=-tot/2;[...str].forEach((d,i)=>{x.fillText(d,q+ws[i]/2,0);q+=ws[i];});x.restore();}
const logo=new Image();logo.src='assets/logo.png';await logo.decode();
const wm=(t=0)=>{x.globalAlpha=1-0*t;const l=x.createRadialGradient(104,197,20,104,197,125);l.addColorStop(0,'rgba(11,16,20,.6)');l.addColorStop(.5,'rgba(11,16,20,.42)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,60,240,280);x.globalAlpha=.92;x.drawImage(logo,227,127,570,771,56,132,96,130);x.globalAlpha=1;};
function overlay(t){
 shade(Math.max(win(t,.0,3.05,.25)*.8*smooth(P(t,.05,.5)),win(t,6.0,11.0)*.8,win(t,11.8,18.4)*.95,win(t,18.4,21.4)*.95,win(t,21.8,27.0)*.95,win(t,27.5,35.5)*.95,win(t,35.8,41.1)*.95,win(t,41.6,45.9)*.95,win(t,46.4,49.9)*.95,win(t,50.2,55.6)*.95),.75*Math.max(win(t,.1,3.0),win(t,39.3,41.0),win(t,54.4,55.7)));
 // 1 · hook
 line('OD *CD-a*',{y:330,s:128,t,a:.12,b:2.85,d:.35});line('DO _DIGITALNOG CARSTVA_',{y:434,s:78,t,a:.5,b:2.85});
 // 2 · soba
 line('*FIZIČKE KOPIJE*',{y:380,s:92,t,a:6.6,b:8.05});line('RUČNA INSTALACIJA',{y:380,s:88,t,a:8.3,b:9.25});line('_AŽURIRANJA_',{y:356,s:104,t,a:9.4,b:10.72});line('JEDNO PO JEDNO',{y:444,s:62,t,a:9.8,b:10.72});
 // 3 · Counter-Strike i Steam
 line('*COUNTER-STRIKE*',{y:392,s:98,t,a:12.3,b:13.15});
 line('12. SEPTEMBAR',{y:316,s:78,t,a:13.4,b:16.2});line('*2003.*',{y:462,s:160,t,a:13.75,b:16.2});
 line('_VALVE_ POKREĆE _STEAM_',{y:540,s:62,t,a:15.7,b:16.2});
 line('IGRE SE',{y:330,s:78,t,a:16.35,b:18.2});line('_AŽURIRAJU SAME_',{y:432,s:92,t,a:16.7,b:18.2});
 line('HAOTIČAN START',{y:330,s:92,t,a:18.65,b:21.2});tag('SERVERI PREOPTEREĆENI',448,66,t,19.7,21.2,C.rd,C.tx);line('500.000 NALOGA ZA PRVE DANE',{y:540,s:50,t,a:20.0,b:21.2,c:C.tx});
 // 4 · Half-Life 2
 line('*2004.*',{y:340,s:150,t,a:21.75,b:24.0});line('HALF-LIFE 2',{y:446,s:96,t,a:23.05,b:24.0});
 line('DISK NIJE DOVOLJAN',{y:340,s:80,t,a:24.2,b:26.75});line('*STEAM* AKTIVACIJA',{y:440,s:84,t,a:25.35,b:26.75});
 // 5 · prodavnica
 line('*2005.*',{y:330,s:140,t,a:27.75,b:30.75});line('IGRE DRUGIH STUDIJA',{y:430,s:76,t,a:29.3,b:30.75});
 line('*2007.*',{y:330,s:140,t,a:31.05,b:33.85});line('PRVA VELIKA RASPRODAJA',{y:426,s:70,t,a:31.6,b:33.85});tag('POPUSTI 10–50 %',530,68,t,32.72,33.85,C.or);
 line('_PAR KLIKOVA_',{y:380,s:110,t,a:34.3,b:35.3});
 // 6 · podjela
 line('OD 100 % PRODAJE',{y:320,s:66,t,a:36.05,b:37.2,c:C.tx});
 line('*70 %* IZDAVAČ',{y:330,s:92,t,a:37.35,b:39.2});line('_30 %_ PLATFORMA',{y:434,s:92,t,a:37.75,b:39.2});line('POJEDNOSTAVLJEN PRIMJER',{y:512,s:44,t,a:37.9,b:39.2,c:C.mu,ls:2});
 line('_25 %_ IZNAD 10 MILIONA $',{y:330,s:66,t,a:39.5,b:40.78});line('_20 %_ IZNAD 50 MILIONA $',{y:424,s:66,t,a:40.2,b:40.78});line('SAMO NA ZARADU PREKO PRAGA',{y:500,s:44,t,a:39.8,b:40.78,c:C.mu,ls:1});
 // 7 · rekord
 {const n=43.5*(1-Math.pow(1-P(t,42.2,43.15),2.4));if(t<45.75)counter(n.toFixed(1).replace('.',',')+' MILIONA',366,118,t,42.15,45.6,C.or);}line('NALOGA ISTOVREMENO NA MREŽI',{y:440,s:56,t,a:42.7,b:45.6});line('REKORD · 11. OKTOBAR 2026.',{y:516,s:48,t,a:43.2,b:45.6,c:C.mu,ls:1});
 // 8 · licenca i pitanje
 line('KUPUJEŠ *LICENCU*',{y:352,s:92,t,a:47.7,b:49.85});line('A NE SAMU IGRU',{y:446,s:66,t,a:49.05,b:49.85,c:C.mu});
 line('DA LI JE _STEAM_',{y:324,s:74,t,a:50.4,b:52.4});line('GAMING UČINIO _BOLJIM_?',{y:424,s:74,t,a:51.2,b:52.4});
 line('ILI PLAĆAMO IGRE',{y:324,s:78,t,a:52.75,b:55.55});line('KOJE *NE POSJEDUJEMO*?',{y:426,s:78,t,a:54.45,b:55.55});
 line('THE GAMING FILES',{y:1372,s:44,t,a:54.4,b:55.6,ls:6,st:0});line('CHILIFY.GG',{y:1426,s:36,t,a:54.5,b:55.6,c:C.mu,ls:4});
 wm(t);}
/* ================= KADAR ================= */
const ST=(t,a)=>{let i=0;while(i<a.length-2&&t>=a[i+1][0])i++;const q=smooth(P(t,a[i][0],a[i+1][0]));return a[i].slice(1).map((v,j)=>lerp(v,a[i+1][j+1],q));};
const FOG=[[0,.006,.010,.014,.75,.28,.06,.10,.42,.36],[5.6,.006,.010,.014,.75,.28,.06,.10,.42,.36],[6.4,.045,.018,.030,1.0,.42,.12,.5,.18,.42],[11,.045,.018,.030,1.0,.42,.12,.5,.18,.42],[12,.010,.013,.008,.55,.5,.2,.3,.42,.2],[26,.009,.012,.009,.6,.42,.14,.25,.42,.25],[31,.007,.012,.017,.7,.3,.08,.10,.40,.42],[54,.006,.011,.018,.7,.3,.08,.08,.40,.44],[56,.006,.010,.014,.75,.28,.06,.10,.42,.36],[58,.006,.010,.014,.75,.28,.06,.10,.42,.36]];
function frame3(t){G.time.value=t;const now=camAt(t),prev=camAt(t-1/60);if(t<1/60||t>DUR-1/120)Object.assign(prev,now);
 room(t);hero(t);cards(t);client(t);server(t);hl2(t);store(t);split(t);network(t);licence(t);swarmF(t);lamps(t);M.nodes.visible=false;M.hall.visible=t>10.9&&t<56.6;if(!M.arcs.visible||(t<16||(t>22.2&&t<41.9)||t>46.9))M.arcs.visible=false;
 const f=ST(t,FOG);G.fogCol.value.set(f[0],f[1],f[2]);G.envO.value.set(f[3],f[4],f[5]);G.envT.value.set(f[6],f[7],f[8]);
 const rs=win(t,5.7,11.9,.7);const s=1.35*(1-.6*rs);G.sunCol.value.set(s*(1+.7*rs),s*1.02,s*(1-.2*rs));
 const D=dust.u;D.a.value=.30*smooth(P(t,.2,1.2))*(1-smooth(P(t,55.4,56.6)));D.col.value.set(...mix3([.7,.85,.85],[1.6,.95,.5],rs));D.vel.value.set(0,.25,0);D.sz.value=.8;D.box.value.set(26,24,40);D.ctr.value.set(now.p[0],9,now.p[2]-16);dust.m.visible=D.a.value>.002;
 fx.bl.value=.6;fx.mb.value=.55;fx.aoK.value=.85;fx.vig.value=.44;fx.ca.value=0;fx.gk.value=0;fx.flash.value=0;fx.sat.value=1.07;fx.expo.value=1.14;fx.shk.value.w=0;
 const q=ST(t,[[0,8,.55],[1.2,12,.5],[2.6,21,.35],[5.2,20,.2],[6.1,24,0],[7,26,.25],[10.6,20,.35],[11.4,20,0],[14.2,23,.3],[17.6,22,.3],[18.6,30,0],[22,26,0],[23.2,23,.45],[26.8,21,.4],[27.6,24,0],[29.4,24,.2],[34.4,18,.4],[35.5,20,0],[37.2,23,.4],[40.8,23,.4],[41.4,26,0],[42.8,25,.3],[45.7,22,.3],[46.4,24,0],[47.8,18.5,.6],[54.8,20,.5],[55.4,24,0],[56.6,20,.3],[58,8,.55]]);fx.foc.value=q[0];fx.dof.value=q[1];
 cam.position.set(...now.p);cam.fov=now.fov;cam.up.set(0,1,0);cam.lookAt(...now.l);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const hit=(T0,a,p,col)=>{const q=t-T0;if(q<0||q>1.1)return;fx.ca.value+=.010*a*Math.exp(-q*6);fx.flash.value+=.15*a*Math.exp(-q*9);fx.flashC.value.set(...col);const s=project(p);fx.shk.value.set(s[0]/W,1-s[1]/H,.04+q*1.25,a*Math.exp(-q*3.2));};
 hit(3.42,.45,[0,8,0],[.7,.9,.9]);hit(14.0,.35,[0,7.6,Z.cl],[.8,.8,.4]);hit(19.7,.45,[0,7,Z.sv],[1,.2,.14]);hit(23.0,.4,[0,8,Z.hl],[1,.55,.2]);hit(26.35,.4,[0,3.5,Z.hl],[.3,.9,.75]);hit(32.72,.4,[0,8.5,Z.st],[1,.55,.2]);hit(43.15,.5,[0,8.6,Z.nw],[.4,.9,.9]);hit(47.75,.25,[0,7.6,Z.lb],[1,.6,.3]);
 const d=[now.l[0]-now.p[0],0,now.l[2]-now.p[2]],l=Math.hypot(...d);const m=[now.p[0]+d[0]/l*19,6,now.p[2]+d[2]/l*19];
 draw({now,prev,sh:[m,24],aoR:1.1,th:1.0});}
window.renderFrame=(t,o={})=>{t=clamp(t,0,DUR-1e-6);frame3(t);g.drawImage(gl,0,0);if(o.no2d)return;x=g;x.globalAlpha=1;overlay(t);};
const CAP=captions();
window.addCaps=(t,ctx=g)=>{x=ctx;const c=CAP.find(c=>t>=c.a&&t<c.b);if(!c)return;x.save();x.font=FT(700,50,IN);const ws=parse(c.text);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const k=o3(P(t,c.a,c.a+.12)),sc=Math.min(1,840/tot);x.translate(540,1530);x.scale((.94+.06*k)*sc,(.94+.06*k)*sc);x.fillStyle='rgba(11,16,20,.8)';x.beginPath();x.roundRect(-tot/2-28,-54,tot+56,80,16);x.fill();let q=-tot/2;x.textAlign='left';x.textBaseline='alphabetic';for(const w of ws){x.fillStyle=w.col||C.tx;x.fillText(w.w,q,4);q+=w.m;}x.restore();};
window.capsOnly=t=>{g.clearRect(0,0,W,H);addCaps(t);};
window.capKey=t=>{const i=CAP.findIndex(c=>t>=c.a&&t<c.b);if(i<0)return'-';return i+':'+Math.min(8,Math.floor((t-CAP[i].a)*60));};
const SCN=[[0,'1 OD CD-a'],[5.9,'2 SOBA'],[11.4,'3 STEAM 2003'],[18.4,'3b PREOPTEREĆENJE'],[21.5,'4 HALF-LIFE 2'],[27.3,'5 PRODAVNICA'],[35.7,'6 PODJELA PRIHODA'],[41.2,'7 MREŽA'],[46.2,'8 LICENCA'],[50.2,'8b PITANJE / PETLJA']];
window.animatik=t=>{renderFrame(t);x=g;const v=VO.find(v=>t>=v.a&&t<=v.b),s=SCN.filter(q=>t>=q[0]).pop();x.fillStyle='rgba(11,16,20,.92)';x.fillRect(0,1660,W,260);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=C.te;x.font=FT(700,38,IN);x.fillText('ANIMATIK · '+s[1],40,1716);x.textAlign='right';x.fillStyle=C.mu;x.fillText(t.toFixed(2)+' s',1040,1716);x.textAlign='left';x.fillStyle=C.tx;x.font=FT(500,36,IN);const tx=v?clean(v.c.join(' ')):'(pauza)';let l='',y=1772;for(const w of tx.split(' ')){if(x.measureText(l+w).width>980){x.fillText(l,40,y);y+=44;l='';}l+=w+' ';}x.fillText(l,40,y);x.fillStyle=C.or;x.fillRect(0,1908,W*t/DUR,12);};
window.cover=k=>{coverOn=true;frame3(2.45);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d');q.drawImage(gl,0,0);g.fillStyle=C.bg;g.fillRect(0,0,W,H);g.drawImage(cv,-15,130,W*1.028,H*1.028);x=g;let l=x.createLinearGradient(0,0,0,900);l.addColorStop(0,'rgba(11,16,20,1)');l.addColorStop(.62,'rgba(11,16,20,.94)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,900);const o=k==='tiktok'?0:50;line('THE STEAM STORY',{y:300+o,s:48,t:9,a:0,c:C.te,ls:5,max:760});line('OD *CD-a*',{y:452+o,s:168,t:9,a:0});line('DO DIGITALNOG CARSTVA',{y:566+o,s:92,t:9,a:0,max:900});wm();};
window.lo=v=>{quality.lo=v;};
window.ready=true;
