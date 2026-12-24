import {T,W,H as HH,renderer,cam,G,fx,draw,project,dust,quality,floor,aim} from './engine.js';
import * as M from './world.js';
import {clamp,lerp,P,out,inn,back,smooth,rnd} from './util.js';
import {captions,VO,clean,DUR} from './script.js';
const {Z,X,SG,SO,IN,c,quat}=M,H=HH;
const out2=document.getElementById('out'),g=out2.getContext('2d');let x=g;const gl=renderer.domElement;
const io3=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,o3=k=>1-(1-k)**3,win=(t,a,b,d=.4)=>smooth(P(t,a,a+d))*(1-smooth(P(t,b-d,b)));
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
/* ================= KAMERA: jedna neprekinuta putanja kroz hol ================= */
const P0=[0,5.4,22.5],Q0=[0,5.2,0],z2=v=>[v[0],v[1],v[2]+Z.h2];
const K=[
 [0,P0,Q0,50,0],[1.2,[.45,5.2,20.6],[0,5.35,0],50,.004],[2.2,[.1,5.1,19.9],[0,5.6,0],50,0],[3.0,[0,4.7,14.5],[0,5.2,-6],51,0],[3.7,[0,5.0,3.5],[0,6.6,-30],57,.02],[4.4,[-.5,6.2,-10],[0,8.2,-52],56,.015],
 [5.4,[-1.5,6.9,-20.5],[0,9.0,-58],52,-.01],[7.4,[1.1,7.5,-24.5],[0,9.0,-58],50,.005],[8.4,[.3,8.1,-34],[0,8.6,-66],54,0],[9.15,[0,8.6,-60],[0,8.2,-96],60,.01],[9.9,[-1.4,10.6,-77],[0,8.4,-109],55,.02],[11.1,[-3.0,13.2,-83.5],[0,9.7,-116],50,.01],
 [12.6,[1.8,11.8,-86],[0,10.6,-118],50,-.01],[13.6,[1.0,10.6,-87.5],[0,10.9,-118],50,0],[15.1,[.2,9.8,-90.5],[0,10.5,-118],50,0],[16.1,[-2.4,8.7,-115],[-3.2,7.8,-150],57,-.03],[17.0,[-5.6,7.9,-145],[-6.1,7.1,-170],54,-.01],
 [18.2,[-6.6,7.5,-152.5],[-6.3,8.3,-170],50,0],[20.2,[-5.8,7.4,-153.5],[-6.0,8.2,-170],50,.008],[21.3,[-4.6,7.5,-152.8],[-4.2,8.3,-170],50,0],[22.5,[4.2,7.8,-151.4],[4.9,8.4,-170],52,-.015],[24.2,[5.4,7.3,-153],[5.8,8.2,-170],50,0],[25.4,[5.8,5.0,-160.5],[5.7,3.7,-172],50,.01],[26.15,[5.0,4.0,-172],[1.6,6.6,-205],56,.03],
 [27.0,[1.3,7.6,-206.5],[0,9.1,-228],52,.005],[28.2,[-.6,8.3,-208.5],[0,9.0,-228],50,0],[30.0,[.7,8.5,-209],[0,8.4,-228],50,-.004],[31.35,[0,8.4,-210.5],[0,8.4,-228],50,0],[32.7,[-.3,8.4,-212.5],[0,8.5,-230],50,0],[33.4,[0,8.2,-229],[0,9.6,-275],58,0],[34.15,[0,6.8,-260],[0,9.6,-296],54,0],
 [36.0,[-1.0,6.3,-264],[0,8.5,-296],50,.004],[37.9,[.8,6.0,-262.5],[0,8.0,-296],50,-.004],[39.0,[0,6.3,-265.5],[0,6.7,-284],50,0],[41.2,[.5,6.2,-264.5],[.2,6.5,-284],50,.004],[42.25,[7.3,6.0,-265.5],[7.7,6.2,-284],50,-.012],[45.2,[7.5,5.7,-268],[7.9,6.0,-284],50,0],
 [45.9,[4.6,7.0,-284],[1.0,5.0,-316],57,.03],[46.6,[1.0,8.0,-317],[1.6,4.4,-338],54,0],[47.9,[.9,7.5,-321.5],[1.6,4.8,-338],50,0],[48.7,[.1,8.1,-339.5],[-1.4,4.4,-360],54,-.012],[49.9,[-.7,7.5,-343.5],[-1.5,4.8,-360],50,0],[50.7,[-.1,7.9,-362],[0,6.4,-388],53,.008],[52.7,[.2,7.5,-366.5],[0,6.9,-388],50,0],[53.5,[0,8.1,-388],[0,6.4,-424],57,0],
 [54.5,z2([.2,6.2,27.5]),z2([0,5.5,0]),53,0],[55.8,z2([-.4,5.5,23.6]),z2([0,5.25,0]),50,-.004],[58,z2(P0),z2(Q0),50,0]];
const flat=K.map(k=>[...k[1],...k[2],k[3],k[4]]);
const vel=K.map((k,i)=>{if(i===0||i===K.length-1)return flat[i].map(()=>0);const a=K[i-1],b=K[i+1];return flat[i].map((v,j)=>{const h1=k[0]-a[0],h2=b[0]-k[0],s1=(v-flat[i-1][j])/h1,s2=(flat[i+1][j]-v)/h2;if(s1*s2<=0)return 0;const w1=2*h2+h1,w2=h2+2*h1;return(w1+w2)/(w1/s1+w2/s2);});});
const HITS=[[2.2,.32],[12.4,.10],[31.38,.34],[34.02,.42],[38.55,.16],[41.95,.05]];
function camAt(t){t=clamp(t,0,DUR);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const d=K[i+1][0]-K[i][0],u=(t-K[i][0])/d,u2=u*u,u3=u2*u;const v=flat[i].map((a,j)=>(2*u3-3*u2+1)*a+(u3-2*u2+u)*d*vel[i][j]+(-2*u3+3*u2)*flat[i+1][j]+(u3-u2)*d*vel[i+1][j]);
 let s=0;for(const[T0,A]of HITS)if(t>T0)s+=A*Math.exp(-(t-T0)*7)*Math.min(1,(t-T0)*60);const n=(q,f)=>Math.sin(t*f+q)*s,e=smooth(P(t,0,1.5))*(1-smooth(P(t,56.3,58))),b=(f,q)=>Math.sin(t*f+q)*.05*e;
 return{p:[v[0]+n(0,47)+b(.9,0),v[1]+n(2,53)+b(1.13,1),v[2]],l:[v[3]+n(1,41)*.6+b(.7,2),v[4]+n(4,59)*.6+b(.83,3),v[5]],fov:v[6],roll:v[7]+n(5,37)*.012};}
/* ================= SVJETLA ================= */
function lamps(t){const L=[];const add=(p,col,k)=>{if(k>.001)L.push([p,col.map(v=>v*k)]);};
 for(const[z,k]of[[Z.h1,1-P(t,3.6,4.6)],[Z.h2,P(t,52.6,54.2)]]){add([-6.5,9,z+11],[7,3.6,1.3],k);add([7,7,z+10],[1.4,5.2,4.6],k);const r=z===0?smooth(P(t,2.2,2.35)):0;add([0,12,z+1.5],mix3([1.6,2.2,2.5],[8,1.2,1.1],r),k);}
 let k=win(t,3.3,9.5,.9);add([-7,13,-38],[7,3.8,1.6],k);add([7,12,-36],[1.2,3.2,3],k);add([0,16,-52],[1.6,2.0,2.2],k);
 k=win(t,9.0,16.4,.8);add([-8,13,-96],[8,4,1.4],k);add([9,12,-98],[1.4,3.6,3.4],k);add([0,8,-111],[1.6,2.6,2.8],k);
 const dk=1-.72*win(t,19.95,21.75,.35);add([-7,14,-156],[8*dk,4.4*dk,2*dk],win(t,16.0,22.8,.8));add([-1,3,-158],[1.6*dk,2.2*dk,2.4*dk],win(t,16.0,22.6,.8));add([7,14,-157],[2.2,8,7],win(t,21.4,26.6,.7));add([3,3,-160],[3,2.2,1.4],win(t,21.6,26.6,.7));
 k=win(t,25.7,33.9,.7);add([-7,13,-215],[9,4.4,1.5],k);add([7,5,-214],[1.4,7,6.2],k);const bt=Math.exp(-Math.max(0,t-31.38)*3)*(t>31.38);add([0,8.4,-224],[3+10*bt,2.2+5*bt,1.4+1.5*bt],k);
 k=win(t,32.9,46.2,.8);add([0,15,-280],[5,5.6,6],k*(1-.65*smooth(P(t,38.2,39))));const rk=smooth(P(t,36.1,37.2));add([-5,2,-276],[1+5*rk,.9+.2*rk,.9],k*(1-P(t,41.4,42.4)));add([8,12,-275],[.8,4.6,4],k*(.4+.9*smooth(P(t,41.4,42.2))));
 for(const[z,a,b,col]of[[-318,45.2,47.2,[7,1.4,1.2]],[-338,45.6,48.9,[8,4,1.2]],[-360,47.7,51,[1.4,6.5,5.6]],[-388,49.9,54,[1.6,6.5,5.6]]]){add([-6,9,z+11],col,win(t,a,b,.7));add([6,7,z+10],[2.6,3,3.2],win(t,a,b,.7));}
 L.sort((a,b)=>Math.max(...b[1])-Math.max(...a[1]));for(let i=0;i<6;i++){const q=L[i];G.pl.value[i].set(...(q?q[0]:[0,0,0]));G.pc.value[i].set(...(q?q[1]:[0,0,0]));}}
/* ================= POJEDINAČNI PRIZORI ================= */
const vis=(m,v)=>{m.visible=v;return v;};
let coverOn=false;
function heroes(t){M.heroes.forEach((o,j)=>{const on=j?t>51.8:t<5.2;for(const m of o.all)m.visible=on;if(!on)return;const z=o.z;let sp=0,dn=0,red=0,kp=1,app=1;
  if(!j){sp=io3(P(t,2.95,3.75));red=coverOn?1:smooth(P(t,2.15,2.35));}else app=smooth(P(t,54.35,55.0));
  o.d4.position.x=o.d4.x0-sp*7.5;o.d16.position.x=o.d16.x0+sp*7.5;o.p4.position.x=o.p4.x0-sp*7.5;o.p16.position.x=o.p16.x0+sp*7.5;o.dc.position.y=4.3-sp*9;
  for(const m of[o.d4,o.d16,o.dc]){m.u.em.value=(.62+.75*Math.exp(-Math.max(0,t-2.2)*4)*(j?0:t>2.2))*app;m.u.dim.value=app;m.u.sweep.value=!j?lerp(-9,12,P(t,.35,1.7)):lerp(-9,12,P(t,55.2,56.8));if(m.u.sweep.value>=12||m.u.sweep.value<=-9)m.u.sweep.value=-1e3;m.visible=app>.01;}
  o.pr.forEach((m,i)=>{const a=j?1:1;m.position.copy(m.b);m.u.edK.value=red*1.3;m.u.emT.value=.62;m.position.y+=sp*3.5;if(red&&!j){const q=t-2.2-i*.04;m.position.z+=.5*Math.exp(-Math.max(0,q)*6)*Math.sin(Math.max(0,q)*26);}});
  for(const m of[o.p4,o.p16]){m.u.dim.value=app;m.visible=app>.01;}
  if(j){const q=io3(P(t,57.15,57.9));for(const m of o.pr){m.position.copy(m.b);m.position.y+=(1-q)*13;m.visible=q>.001;}}});}
function stage(t){const on=t>2.6&&t<9.9;M.stage.visible=on;M.crowd.visible=on;for(const m of[...M.louv,...M.cards])m.visible=on;for(const b of M.sbeams)b.visible=false;if(!on)return;const lt=smooth(P(t,3.4,4.6));
 M.louv.forEach((m,i)=>{const k=io3(P(t,8.35+Math.abs(i-2.5)*.03,8.95+Math.abs(i-2.5)*.03));m.rotation.y=k*Math.PI*.5*(i<3?-1:1);m.position.x=(i-2.5)*3.6+(i<3?-1:1)*k*1.6;m.u.emT.value=lt*.6;});
 M.cards.forEach((m,i)=>{const a=4.35+[3,1,0,2,4][i]*.17,k=back(P(t,a,a+.6)),e=inn(P(t,8.15+rnd(i)*.08,8.75));const[X0,Y,Zz]=m.slot;const sx=X0===0?0:Math.sign(X0);m.position.set(X0+sx*e*9,lerp(-4,Y,k)+(X0===0?-e*9:e*3)+Math.sin(t*1.3+i)*.06,Zz);m.rotation.y=(1-Math.min(1,k))*2.4-X0*.035+Math.sin(t*.8+i*1.7)*.05;m.visible=k>.01;const s=P(t,5.3,7.6);m.u.sweep.value=s>0&&s<1?lerp(-12,16,s):-1e3;});
 const C=M.crowd.reset(),bob=Math.min(1,P(t,4.5,5.5)*1.2);M.crowdP.forEach(([a,r,z],i)=>{const y=.95+r*.5+Math.abs(Math.sin(t*4.2+i*1.7))*.16*bob+(-21-z)*.045;C.put([a,y+.95,z],[.44,.56,.48],c.dk,[0,.2,0]);C.put([a,y+.2,z],[1.12,1.0,.6],c.dk,[0,.15,0]);C.put([a,y-.8,z],[1.0,2.0,.6],c.dk,[0,.15,0]);if(i%4===0){const w=Math.sin(t*3.1+i)*.35;C.put([a+.75+w*.3,y+1.6,z],[.17,1.2,.17],c.dk,[0,.3],quat([0,0,1],-w));if(i%8===0)C.put([a+.75+w*.65,y+2.25,z],[.2,.2,.2],i%16?c.te:c.or,[2.6,.3]);}});C.done();
 M.sbeams.forEach((b,i)=>{const s=i%2?1:-1,q=Math.sin(t*.8+i*1.3);aim(b,[(i-2.5)*4,17.8,-54],[(i-2.5)*2.4+q*7,0,-36+Math.cos(t*.6+i)*6],2.6,lt*.36*(1-P(t,8.8,9.5)));});}
function arena(t){const on=t>8.3&&t<17.4;M.arena.visible=on;M.act.visible=on;M.board3.visible=on&&t<16.6;if(!on)return;const k=o3(P(t,10.35,12.4)),a=Math.round(4*k),b=Math.round(16*k),key=a+'/'+b;if(M.score.key!==key){M.score.key=key;M.score.draw(a,b);}
 const e=io3(P(t,15.35,16.15));M.board3.position.set(0,14.6+e*11,Z.sb);M.board3.rotation.x=.10-e*.8;M.board3.u.edK.value=.25+1.1*Math.exp(-Math.max(0,t-12.4)*3)*(t>12.4);M.board3.u.emT.value=.95*smooth(P(t,8.9,9.7));
 const A=M.act.reset();for(let i=0;i<10;i++){const te=i>4,s=i*2.4,r=2.6+rnd(i)*4.6,w=(te?1:-1)*t*.55;const p=[Math.cos(s+w)*r*(te?1:.95),2.95+Math.sin(t*2+i)*.1,Z.ar+Math.sin(s*1.3+w)*r+(te?-1:1)*1.6];const l=te?1:1-.75*P(t,10.8+i*.25,11.3+i*.25);A.put(p,[.75,.75,.75],te?c.te:c.or,[1.7*l,.5]);A.put([p[0],1.0,p[2]],[1.5,.05,1.5],te?c.te:c.or,[.7*l,.3]);for(let h=0;h<6;h++)A.put([p[0],1.2+h*.25,p[2]],[.07,.16,.07],te?c.te:c.or,[1.2*l,.3]);for(let h=1;h<9;h++){const w2=w-(te?1:-1)*h*.075;A.put([Math.cos(s+w2)*r*(te?1:.95),2.95,Z.ar+Math.sin(s*1.3+w2)*r+(te?-1:1)*1.6],[.3*(1-h/10),.3*(1-h/10),.3*(1-h/10)],te?c.te:c.or,[1.1*l*(1-h/10),.3]);}}A.done();
 }
const slotP=(m,t)=>[m.slot[0]+Math.sin(t*.7+m.slot[1])*.05,m.slot[1]+Math.sin(t*.9+m.slot[0])*.06,m.slot[2]];
function evidence(t){const on=t>8.3&&t<27.2;const k0=o3(P(t,10.35,12.4));const doubt=win(t,19.95,21.75,.35);
 M.ev.forEach((m,i)=>{m.visible=on;if(!on)return;const ibp=i<4,idx=ibp?i:i-4,lit=ibp?4*k0>idx+.5:16*k0>idx+.5;const f0=15.3+rnd(i+.4)*.55,f=io3(P(t,f0,f0+1.25));const S=slotP(m,t),s=lerp(2.08/m.w0,1,f);let p=mix3(m.home,S,f);p[1]+=Math.sin(f*Math.PI)*(2+rnd(i)*3)*(rnd(i+.6)>.5?1:-1)*.5;p[0]+=Math.sin(f*Math.PI)*(rnd(i+.2)-.5)*10;
  m.position.set(...p);m.scale.setScalar(s*back(clamp(P(t,9.1+i*.03,9.7+i*.03))));m.rotation.set(Math.sin(f*Math.PI)*2*(rnd(i)-.5),f*Math.PI*2,m.rz*f);const jan=m.side?smooth(P(t,21.5+rnd(i)*.5,22.1+rnd(i)*.5)):1;
  let hl=0;const T1={ch2:24.1,ch:24.2,gr:24.9,li:25.0}[m.key];if(T1&&m.side)hl=smooth(P(t,T1,T1+.2))*(1-smooth(P(t,T1+1.1,T1+1.5)));if(m.key==='c1')m.dm=1-.8*smooth(P(t,23.6,24.4));if(m.key==='sr')hl=smooth(P(t,25.3,25.6));if(!m.side&&['ch','sc'].includes(m.key))hl=win(t,17.6,19.9,.3);
  m.u.tK.value=1-smooth(P(f,.35,.8));{const g=ibp?4*k0-idx-.5:16*k0-idx-.5,on2=t>12.45?1:smooth(clamp(g*(ibp?4:1.2)));m.u.dim.value=lerp(lerp(.10,1,on2),1,f);m.pk=on2*(1-on2)*4;}m.u.emT.value=lerp(lit?.50:.03,.5*(m.dm??1)*lerp(.12,1,jan)*(m.side?1:1-.8*doubt)*(m.side?1:1-.35*smooth(P(t,21.8,22.4)))+.35*hl,f);m.u.edK.value=lerp(lit?1.0+m.pk:.35,1.4*hl,f);
  if(m.key==='sr'){const g=inn(P(t,25.55,26.05));m.position.y-=g*9;m.rotation.x+=g*1.6;}});
 // procurela prepiska: neutralni oblici, bez izmišljenog teksta
 M.bub.forEach((m,i)=>{const a=12.95+i*.28,k=back(P(t,a,a+.45)),e=io3(P(t,15.2+i*.1,16.3+i*.1));m.visible=k>.01&&e<.99;if(!m.visible)return;const p=mix3([(i===1?1.35:-1.1),11.2-i*2.35,Z.sb+9],[-4.5,6.4,Z.bd+1],e);m.position.set(p[0],p[1]+Math.sin(t*1.5+i)*.07,p[2]);m.scale.setScalar(k*(1-.75*e));m.rotation.set(0,(i===1?-1:1)*.12+e*3,0);});
 const B=M.strings;B.visible=t>16.8&&t<27;if(B.visible){B.reset();M.LINKS.forEach(([a,b],i)=>{const A=M.ev[a],C=M.ev[b],jan=A.side||C.side,t0=jan?22.0+(i-7)*.22:17.3+i*.24,k=o3(P(t,t0,t0+.55));if(k<=0)return;const p=slotP(A,t),q=slotP(C,t);p[1]+=A.w0*.345;q[1]+=C.w0*.345;const fo=1-P(t,25.1,25.5);if(fo<=0)return;p[2]=q[2]=Z.bd-1.0;const d=q.map((v,j)=>v-p[j]),l=Math.hypot(...d),n=d.map(v=>v/l);const ax=[0,-n[2],n[1]],s=Math.hypot(...ax)||1,an=Math.acos(clamp(n[0],-1,1));const fl=(jan?1:1-.9*doubt)*fo;const col=jan?c.te:c.or;B.put(p.map((v,j)=>v+d[j]*k/2),[l*k,.055,.055],col,[1.9*fl,.3],quat(ax.map(v=>v/s),an));B.put([p[0],p[1],A.position.z+.1],[.24,.24,.12],col,[1.6*fl,.5]);if(k>.99)B.put([q[0],q[1],C.position.z+.1],[.24,.24,.12],col,[1.6*fl,.5]);if(k>=1&&fl>.5){const w=(t*.5+i*.37)%1;B.put(p.map((v,j)=>v+d[j]*w),[.42,.12,.12],c.tx,[2.6,.3],quat(ax.map(v=>v/s),an));}});B.done();}}
function skins(t){const on=t>24.6&&t<34;M.items.forEach(({g,m,a,bk,q,i})=>{const k=back(P(t,25.7+i*.16,26.4+i*.16)),e=io3(P(t,27.85+i*.06,28.45+i*.06));const v=on&&k>.01&&e<.995;g.visible=v;bk.visible=v;if(!v)return;const p=[q[0]*1,q[1]+Math.sin(t*1.4+i*2)*.1,Z.sk];g.position.set(...mix3(p,[0,8.4,Z.sk],e));g.position.z+=.9;g.scale.setScalar(k*(1-e));g.rotation.set(.12,(1-Math.min(1,k))*4+Math.sin(t*1.1+i)*.42,i===1?.12:0);bk.position.set(p[0]*.5,p[1],Z.sk-.9);bk.scale.set(k*(1-e),k*(1-e),1);m.u.sweep.value=lerp(-10,14,P(t,26.5+i*.25,27.5+i*.25));if(m.u.sweep.value>=14)m.u.sweep.value=-1e3;});
 M.toks.forEach((m,i)=>{const a=28.1+i*.09,k=back(P(t,a,a+.4)),e=inn(P(t,30.1+i*.09,30.75+i*.09));m.visible=on&&k>.01&&e<.99;if(!m.visible)return;const X0=((i%3)-1)*2.6,Y0=(1-Math.floor(i/3))*2.35,an=e*5,cs=Math.cos(an),sn=Math.sin(an),r=1-e;m.position.set((X0*cs-Y0*sn)*r,8.4+(X0*sn+Y0*cs)*r+Math.sin(t*1.6+i)*.05,Z.sk+e*1.5);m.scale.setScalar(k*1.22*(1-.8*e));m.rotation.set(0,(1-Math.min(1,k))*3+Math.sin(t+i)*.12,0);m.u.edK.value=.7+e*2;});
 const N=M.nodes;N.visible=on&&t>30;if(N.visible){N.reset();const k=P(t,30.2,31.3),b=P(t,31.38,31.8);N.put([0,8.4,Z.sk+1.5],Array(3).fill(1.9*k*(1-b)+.01),c.or,[1.2+k*1.6,.5]);N.done();}}
function swarmF(t){const S=M.swarm;S.reset();
 if(t>31.36&&t<34.9){for(let i=0;i<900;i++){const a=rnd(i+.11)*6.283,b=rnd(i+.53),r=(3.3+b*1.9)*o3(P(t,31.38,32.1)),w=a+t*(.5+b*.4);const r0=[Math.cos(w)*r,8.4+Math.sin(w)*r*1.15,Z.sk+(rnd(i+.7)-.5)*3];const d=32.45+rnd(i+.31)*.7,k=io3(P(t,d,d+.95));const v=M.PV[i],q=[v[0],11.4+v[1],Z.va-5.6+v[2]*.6];const p=mix3(r0,q,k);const sw=Math.sin(k*Math.PI)*2.4;p[0]+=Math.cos(a*3)*sw;p[1]+=Math.sin(a*3)*sw;const sh=1-smooth(P(t,34.0,34.35)),s=(.09+.12*rnd(i+.9))*sh*(1+k*.5);if(s<.004)continue;S.put(p,[s,s,s*(1+Math.sin(k*Math.PI)*5)],i%5<3?c.or:i%5===3?c.te:c.tx,[1.15*(1-k*.4),.5]);}}
 else if(t>53.0&&t<55.4){for(let i=0;i<900;i++){const d=53.0+rnd(i+.31)*.55,k=io3(P(t,d,d+1.15));const a=rnd(i+.11)*6.283,r=2+rnd(i+.5)*5;const p0=[Math.cos(a)*r,5.5+Math.sin(a)*r*.7,-398-rnd(i+.7)*10],v=M.PH[i],q=[v[0],3.7+v[1],Z.h2+v[2]*.6],p=mix3(p0,q,k);const s=(.14+.12*rnd(i+.9))*smooth(P(t,53.0+rnd(i)*.3,53.5+rnd(i)*.3))*(1-smooth(P(t,54.7,55.1)));if(s<.004)continue;S.put(p,[s,s,s*(1+Math.sin(k*Math.PI)*4)],v[0]<-1.6?c.or:v[0]<-.3?c.tx:c.te,[1.8,.5]);}}
 S.visible=S.n>0;if(S.visible)S.done();}
function verdict(t){const on=t>33&&t<46.6;const vk=smooth(P(t,33.85,34.2));vis(M.valve,on&&vk>.01);if(M.valve.visible){M.valve.u.dim.value=vk;const lo=smooth(P(t,38.2,39));M.valve.u.em.value=lerp(.42+1.0*Math.exp(-Math.max(0,t-34.0)*3.4),.05,lo);M.valve.position.y=11.4+lo*9;M.valve.u.dim.value=vk*(1-lo);const s=P(t,34.6,36.2);M.valve.u.sweep.value=s>0&&s<1?lerp(-6,18,s):-1e3;}
 const G4=[[-1.4,8.2],[1.4,8.2],[-1.4,3.48],[1.4,3.48]],IX={1:0,2:1,4:2,5:3},NM=['DaZeD','swag','AZK','steel'];
 M.slabs.forEach((m,i)=>{const a=36.35+i*.13,k=back(P(t,a,a+.5));m.visible=on&&k>.01;if(!m.visible)return;const j=IX[i],base=[(i-3)*1.56,lerp(-3,3.4,k),Z.va+4];if(j===undefined){const e=smooth(P(t,38.35,39.1));m.position.set(base[0]*(1+e*.35),base[1],base[2]-e*3);m.u.dim.value=1-.86*e;m.rotation.y=0;m.scale.setScalar(.84);if(t>40.5)m.visible=t<41;m.u.dim.value*=1-P(t,40,41);return;}
  const d=38.4+j*.13,e=io3(P(t,d,d+.75));m.position.set(...mix3(base,[G4[j][0],G4[j][1],-283.5],e));m.position.y+=Math.sin(t*1.2+j)*.04;m.scale.setScalar(lerp(.84,1.48,e));m.rotation.y=e*Math.PI*2+Math.sin(t*.8+j)*.04;m.u.map.value=e>.25?M.TX[NM[j]+'X']:TX0;m.u.emT.value=lerp(.6,.72,e);m.u.edK.value=.6+1.2*Math.exp(-Math.max(0,t-d-.6)*4)*(t>d+.6);m.u.dim.value=1-.45*smooth(P(t,41.5,42.2));});
 // trag predmeta: stilizovani predmeti prolaze ispod Valveovog imena
 if(t>34.2&&t<37){M.toks.forEach((m,i)=>{const u=(t-34.35-i*.17)/1.55;m.visible=u>0&&u<1;if(!m.visible)return;const e=smooth(u),X0=lerp(-8.5,8.5,e);m.position.set(X0,4.6+Math.sin(e*Math.PI)*1.9,Z.va+5);m.rotation.set(0,-X0*.05,0);m.scale.setScalar(1.25*Math.min(1,Math.sin(u*Math.PI)*3));const h=Math.exp(-X0*X0*.18);m.u.edK.value=.6+2*h;m.u.emT.value=.6+.7*h;});}else if(t>33.9)M.toks.forEach(m=>m.visible=false);else M.toks.forEach(m=>m.u.emT.value=.8);
 const s=M.skad,k=out(P(t,41.45,42.15));s.visible=on&&k>.002;if(s.visible){s.position.set(7.9,lerp(13,6.3,k)+Math.sin(t*1.1)*.06,-284);s.rotation.y=(1-k)*2.2-.03+Math.sin(t*.7)*.05;s.u.edK.value=.8+.5*Math.exp(-Math.max(0,t-44.3)*2.5)*(t>44.3);}
 M.spot.visible=false;if(on&&t>41)aim(M.spot,[7.9,21,-280],[7.9,0,-284],4.2,.42*smooth(P(t,41.4,42))*(1-P(t,45.4,46)));M.spotR.visible=false;if(on&&t>38)aim(M.spotR,[0,21,-279],[0,0,-284],5.4,.34*smooth(P(t,38.4,39))*(1-P(t,41.4,42.2)));}
const TX0=M.slabs[0].u.map.value;
function timeline(t){const on=t>43.5&&t<56;M.rail.visible=on;M.years.forEach((m,i)=>{m.visible=on;const a=[45.3,46.3,48.05,50.05][i],k=smooth(P(t,a,a+.35));m.position.y=lerp(-6.4,1.0,back(P(t,a-.5,a+.05)));m.visible=on&&t>a-.5;m.u.em.value=.10+.55*k+.9*Math.exp(-Math.max(0,t-a-.2)*3.5)*(t>a+.2);});
 M.fin.forEach((m,i)=>{const a=49.6+i*.08,k=back(P(t,a,a+.5)),e=inn(P(t,52.75,53.3));m.visible=on&&k>.01&&e<.99;if(!m.visible)return;const f=io3(P(t,50.35+i*.1,50.95+i*.1));m.position.x=(i-1.5)*2.3*(1+e*4);m.position.y=8.5+Math.sin(t*1.2+i)*.05;m.scale.setScalar(k);m.rotation.y=f*Math.PI*2;if(m.ok){m.u.map.value=f>.25?m.k2:m.k1;const q=f>.25?c.te:c.rd;m.u.edge.value.set(...q);m.u.edK.value=.5+.8*(f>.25);m.u.emT.value=.85;}else{m.u.map.value=f>.25?m.k2:m.k1;const q=f>.25?c.mu:c.rd;m.u.edge.value.set(...q);m.u.emT.value=lerp(.7,.34,f);m.u.edK.value=.5*(1-.7*f);}});}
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
const wm=(t=0)=>{x.globalAlpha=1-.9*win(t,31.0,34.95,.3);const l=x.createRadialGradient(104,197,20,104,197,125);l.addColorStop(0,'rgba(11,16,20,.82)');l.addColorStop(.6,'rgba(11,16,20,.6)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,60,240,280);x.globalAlpha=.92;x.drawImage(logo,227,127,570,771,56,132,96,130);x.globalAlpha=1;};
function overlay(t){
 shade(Math.max(win(t,3.9,8.6)*.85,win(t,9.6,15.3)*.9,win(t,17.0,25.6)*.95,win(t,26.2,32.8)*.9,win(t,34.2,45.6)*.95,win(t,46.2,53.3)*.9,win(t,53.7,57.6)*.95),.8*Math.max(win(t,2.1,3.3,.2),win(t,43.0,45.5),win(t,55,57.6)));
 // 1 · hook
 tag('NAMJEŠTEN MEČ',1510,104,t,2.2,3.05,C.rd,C.tx);
 // 2 · ko je iBUYPOWER
 line('*2014.*',{y:372,s:176,t,a:4.0,b:7.8});line('SJEVERNOAMERIČKA _CS:GO_ SCENA',{y:458,s:56,t,a:6.5,b:7.8});
 // 3 · meč
 line('AVGUST *2014.*',{y:322,s:92,t,a:9.55,b:12.7});line('CEVO PROFESSIONAL SEASON 5',{y:398,s:54,t,a:9.95,b:12.7,c:C.tx});line('MAPA: _SEASON_',{y:466,s:54,t,a:10.4,b:12.7});
 line('PROCURELA',{y:330,s:84,t,a:13.05,b:14.85});line('*PREPISKA*',{y:438,s:116,t,a:13.25,b:14.85});
 // 4 · dokazi
 line('*RICHARD LEWIS*',{y:324,s:96,t,a:17.3,b:21.3});line('AVGUST 2014.',{y:402,s:56,t,a:18.6,b:19.85,c:C.mu,ls:3});line('PRVE SUMNJE',{y:478,s:66,t,a:18.8,b:19.85});
 line('MNOGI MU NE VJERUJU',{y:420,s:70,t,a:20.1,b:21.3,c:C.mu});
 line('JANUAR *2015.*',{y:336,s:96,t,a:21.7,b:25.05});line('_NOVI DOKAZI_',{y:438,s:88,t,a:22.6,b:25.05});
 // 5 · skinovi
 line('ULOG:',{y:320,s:64,t,a:26.35,b:27.85,c:C.mu,ls:6});line('*SKINOVI*',{y:436,s:136,t,a:26.9,b:27.85});
 line('OPKLADE PROTIV',{y:330,s:76,t,a:28.05,b:29.95});line('_FAVORITA_',{y:432,s:104,t,a:28.35,b:29.95});
 const n=1e4*(1-Math.pow(1-P(t,30.2,31.38),2.2));counter(fmt(n)+(t>=31.38?'+':'')+' $',392,176,t,30.2,32.6,C.or);line('DOBITAK OD OPKLADA',{y:468,s:56,t,a:30.4,b:32.6});line('PREMA ISTRAZI IZ 2015.',{y:534,s:46,t,a:30.6,b:32.6,c:C.mu,ls:2});
 // 6 · Valve
 line('26. JANUAR *2015.*',{y:326,s:92,t,a:34.35,b:38.1});tag('ZABRANA ZA 7 OSOBA',448,72,t,36.9,38.1,C.rd,C.tx);
 line('~4~ IGRAČA',{y:350,s:128,t,a:38.7,b:41.35});line('iBUYPOWER-a',{y:440,s:76,t,a:39.3,b:41.35,c:C.mu});
 line('_SKADOODLE_',{y:350,s:112,t,a:41.9,b:45.0});line('NIJE SANKCIONISAN',{y:440,s:74,t,a:42.4,b:45.0});line('NIJE UZEO DOBITAK',{y:1500,s:64,t,a:44.25,b:45.0});
 // 7 · šta je bilo poslije
 line('2016.',{y:320,s:64,t,a:46.4,b:47.85,c:C.mu,ls:4});tag('ZABRANE SU TRAJNE',432,80,t,46.6,47.85,C.or);
 line('2017.',{y:320,s:64,t,a:48.1,b:49.85,c:C.mu,ls:4});line('_ESL_ UKIDA',{y:412,s:88,t,a:48.3,b:49.85});line('SVOJE ZABRANE',{y:504,s:78,t,a:48.6,b:49.85});
 line('2025.',{y:320,s:64,t,a:50.1,b:52.95,c:C.mu,ls:4});line('VALVEOVE ZABRANE',{y:410,s:78,t,a:50.25,b:52.95});line('ISTIČU ZA _DVOJICU_',{y:500,s:78,t,a:50.6,b:52.95});
 // 8 · pitanje i petlja
 line('DA LI JE',{y:312,s:62,t,a:54.0,b:56.95});line('*DOŽIVOTNA ZABRANA*',{y:412,s:86,t,a:54.3,b:56.95});line('BILA PRAVEDNA?',{y:506,s:86,t,a:55.4,b:56.95});
 line('THE GAMING FILES',{y:1484,s:46,t,a:55.6,b:56.95,ls:6});line('CHILIFY.GG',{y:1540,s:38,t,a:55.8,b:56.95,c:C.mu,ls:4});
 wm(t);}
/* ================= KADAR ================= */
function frame3(t){G.time.value=t;const now=camAt(t),prev=camAt(t-1/60);if(t<1/60||t>DUR-1/120)Object.assign(prev,now);
 heroes(t);stage(t);arena(t);evidence(t);skins(t);swarmF(t);verdict(t);timeline(t);lamps(t);
 const doubt=win(t,19.95,21.75,.35);const s=1.5*(1-.45*doubt);G.sunCol.value.set(s,s*1.02,s*1.0);
 const D=dust.u;D.a.value=.34*Math.min(1,.4+P(t,1,3))*(1-.6*P(t,56,58));if(t<1)D.a.value=.34*.4;D.a.value=.136+.204*smooth(P(t,1,3))*(1-smooth(P(t,55.5,57.5)));D.col.value.set(.7,.85,.85);D.vel.value.set(0,.25,0);D.sz.value=.8;D.box.value.set(26,24,40);D.ctr.value.set(now.p[0],9,now.p[2]-16);if(t>54.3)D.ctr.value.z-=Z.h2;
 // petlja: čestice moraju biti iste na kraju i na početku, pa se na kraju utapaju
 const loopFade=smooth(P(t,0,.6))*(1-smooth(P(t,57,57.9)));D.a.value*=loopFade;dust.m.visible=D.a.value>.002;if(t>54.3)D.ctr.value.set(now.p[0],9,now.p[2]-16);
 fx.bl.value=.62;fx.mb.value=.55;fx.aoK.value=.85;fx.vig.value=.46;fx.dof.value=0;fx.foc.value=20;fx.ca.value=0;fx.gk.value=0;fx.flash.value=0;fx.sat.value=1.08*(1-.45*doubt);fx.expo.value=1.12;fx.shk.value.w=0;
 const F=[[0,20,.0],[2.6,20,0],[4.6,30,.0],[5.4,28,.35],[7.6,24,.35],[8.4,24,0],[17.2,20,0],[18.2,17.5,.5],[21,17,.5],[21.8,17,.2],[23,17.5,.5],[25.2,15,.5],[25.8,20,0],[27.2,20,.5],[32,18,.4],[32.8,20,0],[38.6,22,0],[39.6,18.5,.4],[45,17,.45],[45.6,20,0],[58,20,0]];let i=0;while(i<F.length-2&&t>=F[i+1][0])i++;const q=smooth(P(t,F[i][0],F[i+1][0]));fx.foc.value=lerp(F[i][1],F[i+1][1],q);fx.dof.value=lerp(F[i][2],F[i+1][2],q);
 cam.position.set(...now.p);cam.fov=now.fov;cam.up.set(0,1,0);cam.lookAt(...now.l);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const hit=(T0,a,p,col)=>{const q=t-T0;if(q<0||q>1.1)return;fx.ca.value+=.011*a*Math.exp(-q*6);fx.flash.value+=.20*a*Math.exp(-q*9);fx.flashC.value.set(...col);const s=project(p);fx.shk.value.set(s[0]/W,1-s[1]/H,.04+q*1.25,a*Math.exp(-q*3.2));};
 hit(2.2,.7,[0,5,0],[1,.16,.12]);hit(31.38,.6,[0,8.4,Z.sk],[1,.5,.16]);hit(34.02,.55,[0,12.5,Z.va-6],[.8,.9,1]);hit(38.55,.35,[0,6,-284],[1,.16,.12]);
 const d=[now.l[0]-now.p[0],0,now.l[2]-now.p[2]],l=Math.hypot(...d);const sc=[now.p[0]+d[0]/l*19,6,now.p[2]+d[2]/l*19];
 draw({now,prev,sh:[sc,24],aoR:1.1,th:1.0});}
window.renderFrame=(t,o={})=>{t=clamp(t,0,DUR-1e-6);frame3(t);g.drawImage(gl,0,0);if(o.no2d)return;x=g;x.globalAlpha=1;overlay(t);};
const CAP=captions();
window.addCaps=(t,ctx=g)=>{x=ctx;const c=CAP.find(c=>t>=c.a&&t<c.b);if(!c)return;x.save();x.font=FT(700,50,IN);const ws=parse(c.text);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const k=o3(P(t,c.a,c.a+.12)),sc=Math.min(1,840/tot);x.translate(540,1640);x.scale((.94+.06*k)*sc,(.94+.06*k)*sc);x.fillStyle='rgba(11,16,20,.8)';x.beginPath();x.roundRect(-tot/2-28,-54,tot+56,80,16);x.fill();let q=-tot/2;x.textAlign='left';x.textBaseline='alphabetic';for(const w of ws){x.fillStyle=w.col||C.tx;x.fillText(w.w,q,4);q+=w.m;}x.restore();};
window.capsOnly=t=>{g.clearRect(0,0,W,H);addCaps(t);};
window.capKey=t=>{const i=CAP.findIndex(c=>t>=c.a&&t<c.b);if(i<0)return'-';return i+':'+Math.min(8,Math.floor((t-CAP[i].a)*60));};
const SCN=[[0,'1 HOOK'],[3.7,'2 SCENA'],[9.2,'3 MEČ'],[16.8,'4 DOKAZI'],[26,'5 SKINOVI'],[33.6,'6 VALVE'],[45.8,'7 VREMENSKA LINIJA'],[53.6,'8 PITANJE / PETLJA']];
window.animatik=t=>{renderFrame(t);x=g;const v=VO.find(v=>t>=v.a&&t<=v.b),s=SCN.filter(q=>t>=q[0]).pop();x.fillStyle='rgba(11,16,20,.92)';x.fillRect(0,1660,W,260);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=C.te;x.font=FT(700,38,IN);x.fillText('ANIMATIK · '+s[1],40,1716);x.textAlign='right';x.fillStyle=C.mu;x.fillText(t.toFixed(2)+' s',1040,1716);x.textAlign='left';x.fillStyle=C.tx;x.font=FT(500,36,IN);const tx=v?clean(v.c.join(' ')):'(pauza)';let l='',y=1772;for(const w of tx.split(' ')){if(x.measureText(l+w).width>980){x.fillText(l,40,y);y+=44;l='';}l+=w+' ';}x.fillText(l,40,y);x.fillStyle=C.or;x.fillRect(0,1908,W*t/DUR,12);};
window.cover=k=>{coverOn=true;frame3(.02);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d');q.drawImage(gl,0,0);g.fillStyle=C.bg;g.fillRect(0,0,W,H);g.drawImage(cv,-15,350,W*1.028,H*1.028);x=g;let l=x.createLinearGradient(0,0,0,860);l.addColorStop(0,'rgba(11,16,20,1)');l.addColorStop(.62,'rgba(11,16,20,.96)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,960);const o=k==='tiktok'?0:50;line('THE iBUYPOWER SCANDAL',{y:306+o,s:46,t:9,a:0,c:C.te,ls:4,max:760});line('JEDAN MEČ.',{y:440+o,s:140,t:9,a:0});line('~ČETIRI ZABRANE.~',{y:578+o,s:140,t:9,a:0,max:900});wm();};
window.lo=v=>{quality.lo=v;};
window.ready=true;
