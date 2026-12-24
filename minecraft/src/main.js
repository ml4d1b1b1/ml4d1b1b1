import {T,W,H as HH,renderer,cam,scene,room,G,fx,draw,project,setSky,dust,screenMesh,extra,quality,lin,mixc} from './engine.js';
import * as M from './content.js';
import {C,clamp,lerp,P,out,io,inn,back,smooth,rnd} from './util.js';
import {captions,VO,clean} from './script.js';
const {F,swarm,NS,H1,L}=M,H=HH;
const out2=document.getElementById('out'),g=out2.getContext('2d');let x=g;const gl=renderer.domElement;
const DUR=57,io3=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,o3=k=>1-(1-k)**3;
/* ================= KAMERA: jedna neprekinuta putanja ================= */
const h=(a,b,c)=>[H1[0]+a,H1[1]+b,H1[2]+c],H8=[0,24,0],e8=(a,b,c)=>[H8[0]+a,H8[1]+b,H8[2]+c];
const C0=[0,4.2,17.5],L0=[0,.35,0];
const K=[ // t, položaj, pogled, fov, nagib
 [0,h(...C0),h(...L0),50,0],[1.1,h(1.2,3.4,14.6),h(0,.2,0),50,0],[2.0,h(-5,4,30),h(0,.5,0),52,-.03],[3.0,h(-14,-3,50),h(0,1,0),54,-.05],[4.25,h(-6,-3,78),h(.1,2,0),50,0],[5.2,h(2,-1,73),h(.1,1.7,0),50,.01],[5.85,h(3.2,1,20),h(1,-1,-14),56,.05],[6.5,[12,16,73],[0,13,48],56,.03],
 [7.5,[19,15,62],[1,14.2,49],50,0],[9.4,[12,15.5,69],[.4,15,48],48,0],[11.2,[-5,17,71],[0,15.6,47],48,0],[12.6,[-6,19,74],[0,19.6,47],48,-.01],[13.7,[-2.5,18.6,69],[0,18.4,46],49,0],[14.8,[.2,15.2,52],[0,13.9,40],54,0],[15.3,[0,14,46],[0,12.6,20],58,0],
 [16.1,[2,14.5,40],[-6,8,14],60,.03],[17.2,[-5,8.2,35],[-13,6.8,20],58,.05],[17.8,[2.6,8.9,28],[-1.6,7.2,10.5],56,.02],[18.4,[8.6,9.2,21.5],[1.4,7.6,8],54,.01],[19.2,[11,9.6,20],[1,8.5,2],52,0],[20.2,[17,15,29],[0,11,-4],54,-.02],[21.6,[15,22,44],[0,14.5,-7],54,-.02],
 [23.2,[6,18,70],[0,15.5,0],52,0],[25.4,[-7,20,73],[0,14.5,0],52,0],[27.2,[-15,31,71],[0,15.5,-2],54,.02],[29.4,[-6,45,73],[0,13.5,-4],54,0],[31.2,[3,60,84],[0,11,-3],53,0],[32.8,[18,42,122],[0,16,0],50,0],[34.3,[-6,26,130],[0,17,0],50,0],[35.3,[-12,17,98],[0,15,0],52,0],[36.2,[-9,17,62],[0,15.2,0],52,.0],
 [38.0,[4,18,58],[0,15.2,0],52,0],[39.8,[9,17,57],[0,15.4,0],52,0],[40.6,[5,15,62],[0,17,0],54,0],[41.4,[-1,13,72],[0,18.4,0],52,0],[43.6,[-8,10,68],[.4,18,0],52,0],[46.5,[-4,9,71],[0,17.4,0],52,0],[47.2,[-1,17,44],[0,17,0],54,0],[47.85,[1,25,12],[0,17,-22],62,.05],
 [48.6,[22,31,10],[1,10.5,6],60,.05],[49.5,[24,20,36],[0,10.5,10],54,.02],[51.2,[18,23,55],[0,15,5],54,0],[52.8,[2,25,65],[0,16,4],54,0],[54.2,e8(-3,12,56),e8(0,-4,0),54,0],[55.3,e8(-1.5,6.5,28),e8(0,-.4,0),52,0],[56.3,e8(-.2,4.5,18.9),e8(0,.3,0),50,0],[57,e8(...C0),e8(...L0),50,0]];
// kubni Hermite kroz ključeve; na šavu petlje brzina je ista s obje strane
const flat=K.map(k=>[...k[1],...k[2],k[3],k[4]]);
const vel=K.map((k,i)=>{if(i===0||i===K.length-1)return flat[i].map(()=>0);const a=K[i-1],b=K[i+1];return flat[i].map((v,j)=>{const s1=(v-flat[i-1][j])/(k[0]-a[0]),s2=(flat[i+1][j]-v)/(b[0]-k[0]);if(s1*s2<=0)return 0;const w1=2*(b[0]-k[0])+(k[0]-a[0]),w2=(b[0]-k[0])+2*(k[0]-a[0]);const hm=(w1+w2)/(w1/s1+w2/s2);return hm;});});
function camAt(t){t=clamp(t,0,57);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const d=K[i+1][0]-K[i][0],u=(t-K[i][0])/d,u2=u*u,u3=u2*u;const v=flat[i].map((a,j)=>(2*u3-3*u2+1)*a+(u3-2*u2+u)*d*vel[i][j]+(-2*u3+3*u2)*flat[i+1][j]+(u3-u2)*d*vel[i+1][j]);
  let s=0;for(const[T0,A]of HITS)if(t>T0)s+=A*Math.exp(-(t-T0)*6.5);const n=(q,f)=>Math.sin(t*f+q)*s;
  return{p:[v[0]+n(0,47),v[1]+n(2,53),v[2]],l:[v[3]+n(1,41)*.6,v[4]+n(4,59)*.6,v[5]],fov:v[6],roll:v[7]+n(5,37)*.012};}
const HITS=[[4.32,.55],[23.2,.12],[40.72,.5],[41.25,.8],[55.25,.12]];
/* ================= SVJETLO ================= */
const N3=v=>{const l=Math.hypot(...v);return v.map(a=>a/l);};
const LT={
 dark:{d:[.55,.62,.6],s:[3.3,2.75,2.1],k:[.10,.17,.2],g:[.07,.04,.03],top:[.0015,.003,.005],hor:[.006,.014,.019],sc:[0,0,0],st:.9,nb:.34,f:.0045,r:[.05,.42,.34],e:1.05},
 room:{d:[-.35,.75,.55],s:[.62,.72,.85],k:[.085,.115,.15],g:[.05,.035,.03],top:[.0015,.003,.005],hor:[.006,.014,.019],sc:[0,0,0],st:.7,nb:.3,f:.004,r:[.03,.2,.17],e:1.25},
 day:{d:[.5,.62,.5],s:[3.1,2.7,2.15],k:[.40,.54,.68],g:[.24,.2,.14],top:[.07,.24,.50],hor:[.46,.64,.74],sc:[.5,.4,.25],st:0,nb:0,f:.0062,r:[0,0,0],e:.86},
 night:{d:[-.45,.6,.45],s:[.16,.26,.46],k:[.035,.06,.11],g:[.015,.02,.03],top:[.002,.005,.016],hor:[.012,.035,.055],sc:[0,0,0],st:1,nb:.25,f:.010,r:[.01,.05,.07],e:1.25},
 dawn:{d:[.72,.36,.5],s:[3.7,2.2,1.1],k:[.30,.36,.48],g:[.2,.13,.08],top:[.12,.25,.52],hor:[1.0,.50,.26],sc:[1,.5,.2],st:0,nb:0,f:.0065,r:[.1,.05,.02],e:.9},
 noon:{d:[.5,.62,.5],s:[3.2,2.7,2.1],k:[.38,.52,.66],g:[.24,.2,.14],top:[.06,.21,.46],hor:[.42,.60,.72],sc:[.5,.4,.25],st:0,nb:0,f:.0042,r:[0,0,0],e:.86},
 space:{d:[.62,.42,.66],s:[3.5,3.0,2.4],k:[.07,.11,.14],g:[.03,.04,.05],top:[.0015,.003,.005],hor:[.005,.012,.017],sc:[0,0,0],st:1,nb:.5,f:.0012,r:[.05,.38,.34],e:1.02},
 stage:{d:[.4,.55,.73],s:[2.7,2.25,1.8],k:[.09,.14,.18],g:[.10,.05,.025],top:[.0015,.003,.005],hor:[.010,.020,.026],sc:[0,0,0],st:.8,nb:.6,f:.0035,r:[.05,.30,.27],e:1.05}};
for(const k in LT)LT[k].d=N3(LT[k].d);
const LK=[[0,'dark'],[14,'day'],[17.7,'day'],[18.35,'night'],[19.35,'night'],[20.5,'dawn'],[22.6,'dawn'],[24.5,'noon'],[30.6,'noon'],[32.4,'space'],[35.4,'space'],[36.4,'stage'],[47.2,'stage'],[48.4,'noon'],[52,'noon'],[53.6,'noon'],[55.1,'dark'],[57,'dark']];
const mixL=(a,b,k)=>{const r={};for(const q in a)r[q]=Array.isArray(a[q])?mixc(a[q],b[q],k):lerp(a[q],b[q],k);r.d=N3(r.d);return r;};
const lightAt=t=>{let i=0;while(i<LK.length-2&&t>=LK[i+1][0])i++;return mixL(LT[LK[i][1]],LT[LK[i+1][1]],smooth(P(t,LK[i][0],LK[i+1][0])));};
function applyL(l,sky=true){const S=(u,v)=>u.value.set(...v);S(G.sunDir,l.d);S(G.sunCol,l.s);S(G.sky,l.k);S(G.gnd,l.g);S(G.fogCol,l.hor);S(G.rimCol,l.r);G.fogD.value=l.f;if(sky)setSky({top:l.top,hor:l.hor,sunC:l.sc,stars:l.st,neb:l.nb});fx.expo.value=l.e;}
const lamp=(i,p,c)=>{G.pl.value[i].set(...(p||[0,0,0]));G.pc.value[i].set(...(c||[0,0,0]));};
/* ================= ROJ ================= */
const a3=swarm.P.array,sA=swarm.S.array,cA=swarm.C.array,tA=swarm.Tp.array,qA=swarm.Q.array,eA=swarm.E.array;
const R0=new Float32Array(NS),R1=new Float32Array(NS),R2=new Float32Array(NS),R3=new Float32Array(NS);for(let i=0;i<NS;i++){R0[i]=rnd(i+.13);R1[i]=rnd(i+.37);R2[i]=rnd(i+.71);R3[i]=rnd(i+.93);}
const setI=(i,X,Y,Z,s0,s1,s2,c,ci,t,ti,e0,e1,ax,an)=>{const j=i*3,k=i*4;a3[j]=X;a3[j+1]=Y;a3[j+2]=Z;sA[j]=s0;sA[j+1]=s1;sA[j+2]=s2;cA[j]=c[ci];cA[j+1]=c[ci+1];cA[j+2]=c[ci+2];tA[j]=t[ti];tA[j+1]=t[ti+1];tA[j+2]=t[ti+2];eA[k]=e0;eA[k+1]=e1;
  if(an){const s=Math.sin(an/2),u=R1[i]*2-1,v=R2[i]*2-1,w=R3[i]*2-1,l=1/Math.max(.001,Math.hypot(u,v,w));qA[k]=u*l*s;qA[k+1]=v*l*s;qA[k+2]=w*l*s;qA[k+3]=Math.cos(an/2);}else{qA[k]=qA[k+1]=qA[k+2]=0;qA[k+3]=1;}};
const cc=new Float32Array(3),ct=new Float32Array(3);
const colMix=(A,a,B,b,k,o)=>{o[0]=A[a]+(B[b]-A[a])*k;o[1]=A[a+1]+(B[b+1]-A[a+1])*k;o[2]=A[a+2]+(B[b+2]-A[a+2])*k;};
const heroRot=t=>(t>28?t-57:t)*.52,heroBob=t=>Math.sin((t>28?t-57:t)*Math.PI*2/3.8)*.16;
function hero(t,ctr,k=1){const f=F.hero,a=heroRot(t),ca=Math.cos(a),sa=Math.sin(a),b=heroBob(t),y=[0,Math.sin(a/2),0,Math.cos(a/2)];for(let i=0;i<f.n;i++){const j=i*3;const q=k>=1?1:back(clamp(k*1.9-R0[i]*.9));const far=(1-q)*9;const X=f.p[j]*(1+far*.25),Y=f.p[j+1]*(1+far*.2),Z=f.p[j+2]*(1+far*.25);setI(i,ctr[0]+X*ca+Z*sa,ctr[1]+Y+b,ctr[2]-X*sa+Z*ca,f.s[j]*q,f.s[j+1]*q,f.s[j+2]*q,f.c,j,f.t,j,f.e[i*2]*(1+.25*Math.sin((t>28?t-57:t)*Math.PI*2/1.9)),f.e[i*2+1]);qA.set(y,i*4);}return f.n;}
const GR=new Float32Array([...L.gr,...L.gr2,...L.gr3]),DI=new Float32Array([...L.dirt,...L.dirt2,...L.rock2]);
// 0–6.2: jedan blok → 8 → 64 → hiljade → broj
function cloudPos(i,t,o){const f=F.hero,cn=f.core,own=i>=cn&&i<f.n,p=i<cn||own?i:(i*7)%cn,qi=v=>clamp(Math.round(v/M.HB*M.HN+(M.HN-1)/2),0,M.HN-1),[ix,iy,iz]=own?[qi(f.p[i*3]),M.HN-1,qi(f.p[i*3+2])]:M.heroIdx[p];const d1=io3(P(t,1.15,1.65))*3.1,d2=io3(P(t,1.5,2.05))*2.5,d3=io3(P(t,1.9,2.5))*2.2,d4=io3(P(t,2.2,3.0))*7;const q=v=>{const a=v<7?-1:1,b=(v%7)<3.5?-1:1,c=((v%7)%3.5)<1.75?-1:1;return a*d1+b*d2*.62+c*d3*.42;};
  const a=heroRot(t)*(1+.15*d1),ca=Math.cos(a),sa=Math.sin(a),j=p*3;const g=1+io3(P(t,1.9,2.7))*.9;let X=f.p[j]*g+q(ix),Y=f.p[j+1]*g+q(iy)*1.15,Z=f.p[j+2]*g+q(iz);const kx=i<cn?.35:1;X+=(R1[i]-.5)*d4*1.6*kx;Y+=(R2[i]-.5)*d4*2.6*kx;Z+=(R3[i]-.5)*d4*1.7*kx;o[0]=X*ca+Z*sa;o[1]=Y+heroBob(t)*(1-P(t,1.2,2));o[2]=-X*sa+Z*ca;}
const op=[0,0,0];
function sw1(t){if(t<1.1)return hero(t,H1);const f=F.hero,B=F.num,D=F.desk,nn=Math.max(B.n,D.n,f.n);const rw=1-io3(P(t,2.5,3.2)),ra=heroRot(t)*(1+.15*io3(P(t,1.15,1.65))*3.1)*rw/2,rs=Math.sin(ra),rc=Math.cos(ra);
  for(let i=0;i<nn;i++){const j=i*3;cloudPos(i,t,op);const inC=i<f.n,born=inC?1:back(P(t,2.05+R0[i]*.8,2.35+R0[i]*.8));const kb=P(t,1.7,2.4);
    const bs=lerp(.2857,.62+R1[i]*.5,kb)*born;let s0=inC&&kb<1?lerp(f.s[j],bs,kb):bs,s1=inC&&kb<1?lerp(f.s[j+1],bs,kb):bs,s2=inC&&kb<1?lerp(f.s[j+2],bs,kb):bs;
    const gi=(i%3)*3;if(inC)colMix(f.c,j,DI,gi,kb,cc);else cc.set(DI.subarray(gi,gi+3));if(inC)colMix(f.t,j,GR,gi,kb,ct);else ct.set(GR.subarray(gi,gi+3));let e0=inC?f.e[i*2]*(1-kb):0,e1=.08;
    let X=op[0],Y=op[1],Z=op[2],an=kb*(t-1.7)*(1.2+R2[i]*2);
    if(i<B.n){const dl=2.95+R0[i]*.45+Math.abs(B.p[j+1])/B.h*.15,k=io3(P(t,dl,dl+.85));if(k>0){const sw=Math.sin(k*Math.PI)*5;X=lerp(X,B.p[j],k)+sw*(R1[i]-.5);Y=lerp(Y,B.p[j+1],k)+sw*(R2[i]-.5);Z=lerp(Z,B.p[j+2],k)+sw*(R3[i]-.2);s0=lerp(s0,B.s[j],k);s1=lerp(s1,B.s[j+1],k);s2=lerp(s2,B.s[j+2],k);an*=1-k;if(k>.999)an=0;colMix(cc,0,B.c,j,k*k,cc);colMix(ct,0,B.t,j,k*k,ct);e0=lerp(e0,B.e[i*2],k);e1=lerp(e1,B.e[i*2+1],k);}}
    else{const k=P(t,2.9+R0[i]*.5,3.6+R0[i]*.5);s0*=1-k;s1*=1-k;s2*=1-k;Y+=k*6;}
    // broj se otvara oko kamere i slaže u radni prostor
    const od=5.28+Math.hypot(B.p[j]-2,B.p[j+1])*.018+R0[i]*.12,kx=P(t,od,od+.75);if(kx>0){const r=Math.max(1.5,Math.hypot(X-2.5,Y-1)),e=o3(kx)*7.5;X+=(X-2.5)/r*e;Y+=(Y-1)/r*e;Z+=(R3[i]-.4)*e*1.3;an+=kx*(2+R2[i]*4);}
    X+=H1[0];Y+=H1[1];Z+=H1[2];
    const kd0=5.75+R1[i]*.75,kd=io3(P(t,kd0,kd0+.95));if(kd>0){const has=i<D.n;const q=i<D.n?j:(i%D.n)*3;const sw=Math.sin(kd*Math.PI)*3;X=lerp(X,D.p[q],kd)+sw*(R2[i]-.5);Y=lerp(Y,D.p[q+1],kd)+sw*(R0[i]-.2);Z=lerp(Z,D.p[q+2],kd);const m=has?1:0;s0=lerp(s0,D.s[q]*m,kd);s1=lerp(s1,D.s[q+1]*m,kd);s2=lerp(s2,D.s[q+2]*m,kd);an*=1-kd;if(kd>.999)an=0;colMix(cc,0,D.c,q,kd,cc);colMix(ct,0,D.t,q,kd,ct);e0=lerp(e0,D.e[q/3*2],kd);e1=lerp(e1,D.e[q/3*2+1],kd);}
    setI(i,X,Y,Z,s0,s1,s2,cc,0,ct,0,e0,e1,0,an);
    if(inC&&rw>0){const k=i*4,qx=qA[k],qy=qA[k+1],qz=qA[k+2],qw=qA[k+3];qA[k]=qx*rc-qz*rs;qA[k+1]=qw*rs+qy*rc;qA[k+2]=qz*rc+qx*rs;qA[k+3]=qw*rc-qy*rs;}}
  return nn;}
// radni prostor + ilustracija koncepta kopanja i slaganja
const ORE=[L.rock,L.rock2,L.dirt,L.or,L.te].map(c=>new Float32Array(c));
function sw2(t){const D=F.desk;for(let i=0;i<D.base;i++){const j=i*3;let y=0;if(i>=D.keys[0]&&i<D.keys[0]+D.keys[1]){const n=Math.floor(t*9);y=-.1*Math.max(0,1-Math.abs(((t*9)%1)-.4)*3)*(rnd(n*3.7+Math.floor((i-D.keys[0])*1))>.93?1:0);}setI(i,D.p[j],D.p[j+1]+y,D.p[j+2],D.s[j],D.s[j+1],D.s[j+2],D.c,j,D.t,j,D.e[i*2],D.e[i*2+1]);}
  const b=.74,cx=[-2.75,20.4,47],n0=D.base;const ain=P(t,11.35,11.95),aout=P(t,13.95,14.4);
  let mv=0;for(let i=0;i<125;i++){const a=i%5,y=Math.floor(i/25),z=Math.floor(i/5)%5,I=n0+i;const k0=back(clamp(ain*2-R0[i]));const type=y===4?2:R1[i]>.86?3:R1[i]<.14?4:R2[i]>.5?0:1;
    let X=cx[0]+(a-2)*b*.86,Y=cx[1]+(y-2)*b,Z=cx[2]+(z-2)*b*.86,s=b*.84*k0,an=0;
    const m=(y>=2&&(a+z*2+y)%3!==0&&mv<26)?mv++:-1;if(m>=0){const t0=12.05+m*.065,k=P(t,t0,t0+.42);if(k>0){const c=m%2,r=Math.floor(m/2),lx=r%2,ly=Math.floor(r/2);const tx=2.75+(lx-.5)*b*.86+(m>=20?0:0),ty=cx[1]-2*b+ly*b,tz=cx[2]+(c-.5)*b*.86;const e=io3(k);X=lerp(X,tx,e);Y=lerp(Y,ty,e)+Math.sin(e*Math.PI)*2.2;Z=lerp(Z,tz,e);an=(1-e)*e*8;}}
    s*=1-inn(aout);Y+=inn(aout)*-3;const o=ORE[type];setI(I,X,Y+Math.sin(t*1.8)*.08,Z,s,s,s,o,0,type===2?GR:o,0,type>2?1.5:.04,.2,0,an);}
  return D.base+125;}
const ST=[0,17.2,0];
// 35–47.4: dva spomenika → 2.500.000.000 $
function sw3(t){const A=F.duel,B=F.num,n=Math.max(A.n,B.n);const sway=Math.sin(t*.9)*.35;
  for(let i=0;i<n;i++){const ia=i<A.n?i:i%A.n,j=ia*3,jb=i*3;const k0=35.15+R0[i]*.55,k=o3(P(t,k0,k0+.95));if(k<=0){setI(i,0,-99,0,0,0,0,A.c,0,A.t,0,0,0);continue;}
    const up=A.p[j+1]>14;const fy=up?sway:-sway*.0;const a0=k*0;const th=(1-k)*(5+R1[i]*3),r0=(1-k)*(3+R2[i]*5);let X=A.p[j]*k+Math.cos(th*2+i)*r0,Y=lerp(ST[1],A.p[j+1]+fy,k)+Math.sin(th+i)*r0,Z=A.p[j+2]*k+Math.sin(th*2+i)*r0;const m=i<A.n?1:0,q=Math.min(1,k*1.5);let s0=A.s[j]*q*m,s1=A.s[j+1]*q*m,s2=A.s[j+2]*q*m,an=(1-k)*6;if(k>.999)an=0;cc.set(A.c.subarray(j,j+3));ct.set(A.t.subarray(j,j+3));let e0=A.e[ia*2],e1=A.e[ia*2+1];
    const g0=40.02+R0[i]*.22+Math.abs(Y-ST[1])*.006,kp=inn(P(t,g0,g0+.5)),kn=o3(P(t,40.62+R1[i]*.22,41.2+R1[i]*.22));
    if(kp>0){const px=(R1[i]-.5)*5,py=ST[1]+(R2[i]-.5)*5,pz=(R3[i]-.5)*5;const sw=Math.sin(kp*Math.PI)*4;X=lerp(X,px,kp)+sw*(Z>0?1:-1)*.5;Y=lerp(Y,py,kp);Z=lerp(Z,pz,kp)+sw*(X>0?-1:1)*.5;an+=kp*5;e0=lerp(e0,1.6,kp);if(!m){s0=s1=s2=.4*kp;}}
    if(kn>0){const m2=i<B.n?1:0,b=i<B.n?jb:0;const sw=Math.sin(kn*Math.PI)*7;X=lerp(X,m2?B.p[b]:X*4,kn)+sw*(R1[i]-.5);Y=lerp(Y,m2?ST[1]+B.p[b+1]:Y+(R2[i]-.5)*20,kn)+sw*(R2[i]-.5);Z=lerp(Z,m2?B.p[b+2]:Z*3,kn)+sw*(R3[i]-.1);s0=lerp(s0,B.s[b]*m2,kn);s1=lerp(s1,B.s[b+1]*m2,kn);s2=lerp(s2,B.s[b+2]*m2,kn);an*=1-kn;if(kn>.999)an=0;colMix(cc,0,B.c,b,kn,cc);colMix(ct,0,B.t,b,kn,ct);e0=lerp(e0,B.e[b/3*2],kn);e1=lerp(e1,B.e[b/3*2+1],kn);
      const w=Math.exp(-(((B.p[b]+B.p[b+1]*.35)-(-22+(t-41.5)*24))**2)/9)+Math.exp(-(((B.p[b]+B.p[b+1]*.35)-(-22+(t-44.6)*20))**2)/9);e0+=w*.5*(t>41.4);
      const td=47.0+Math.hypot(B.p[b]-.5,B.p[b+1]-3)*.028+R0[i]*.12,f=Math.max(0,t-td);if(f>0){const vx=B.p[b]*.55+(R1[i]-.5)*9,vy=5+R2[i]*9+(B.p[b+1])*.15,vz=(R3[i]-.45)*16;X+=vx*f;Y+=vy*f-13*f*f;Z+=vz*f;an+=f*(3+R1[i]*6);const gk=1-P(f,.75,1.5);s0*=gk;s1*=gk;s2*=gk;}}
    setI(i,X,Y,Z,s0,s1,s2,cc,0,ct,0,e0,e1,0,an);}
  return n;}
/* ================= POD POZORNICE ================= */
const flU={a:{value:0},c:{value:new T.Vector3(.004,.008,.011)},g:{value:new T.Vector3()},t:G.time,...{fogCol:G.fogCol}};
const floor=new T.Mesh(new T.CircleGeometry(120,48),new T.ShaderMaterial({transparent:true,uniforms:flU,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`precision highp float;varying vec3 w;uniform float a,t;uniform vec3 c,g,fogCol;void main(){vec2 q=w.xz/2.4;vec2 f=abs(fract(q)-.5);float fw=fwidth(q.x)+fwidth(q.y);float ln=1.-smoothstep(.0,.03+fw,.5-max(f.x,f.y));float r=length(w.xz);vec3 k=c+g*exp(-r*r*.0035)+vec3(.02,.09,.075)*ln*.22*exp(-r*.03);k=mix(k,fogCol,smoothstep(30.,110.,r));gl_FragColor=vec4(k,a*mix(.80,1.,smoothstep(10.,60.,r)));}`}));
floor.rotation.x=-Math.PI/2;floor.visible=false;scene.add(floor);extra.push(floor);
const screen=screenMesh(M.SCR.w,M.SCR.h);screen.position.set(...M.SCR.p);room.add(screen);
/* ================= LIKOVI ================= */
const {crowd,actors,actorsR,sat}=M;const HTS=M.H;
const spots=[...Array(80)].map((_,i)=>{if(i<30){const a=rnd(i+.2)*Math.PI,r=11+rnd(i+.6)*6;return[Math.cos(a)*r,-3+Math.sin(a)*r];}const q=M.HOUSES[(i*3)%M.HOUSES.length];return[q[0]+2.6,q[2]+2.4+rnd(i)];}).map(([a,b])=>[a,HTS(Math.round(a),Math.round(b))+.5,b]);
function people(t){let n=0;const s7=t>47;const vis=t>19.6&&t<35.8||t>48.5&&t<55.4;crowd.visible=vis;if(!vis)return;const cnt=s7?80*o3(P(t,48.8,50.6)):1+23*o3(P(t,20.4,22.6))+56*P(t,25.8,30);
  for(let i=0;i<80;i++){const k=back(clamp(cnt-i));if(k<=0)continue;const[a,y,b]=spots[i],w=i%3!==0,an=t*.8*(w?1:0)+i*2.1,rr=w?1.1:0;const X=a+Math.cos(an)*rr,Z=b+Math.sin(an)*rr;const hop=i%5===0?Math.abs(Math.sin(t*5+i))*.5:0;
    n=M.drawFig(crowd,n,M.CREW[i],{p:[X,Math.max(y,HTS(Math.round(X),Math.round(Z))+.5)+hop,Z],yaw:w?-an:rnd(i)*6.28*0+Math.atan2(10-X,60-Z),s:1.15*k,ph:t*7+i,amp:w?.7:0,wave:i%5===0,d:0});}
  if(!s7||t>49)for(let i=0;i<9;i++){const q=M.HOUSES[(i*7+5)%M.HOUSES.length],an=t*.25+i;n=M.beast(crowd,n,q[0]-3+Math.cos(an),q[1]+.5,q[2]+2+Math.sin(an)*1.2,-an,t*5+i,1.1*(s7?P(t,49,50):P(t,20.5,22)),i%2?L.wh:L.cream);}
  if(s7){const k=back(P(t,48.75,49.3));for(let i=0;i<6;i++)n=M.drawFig(crowd,n,M.CREW[i+40],{p:[-4.2+(i%3)*4.2,6.05,15.5+Math.floor(i/3)*3.4],yaw:Math.PI,s:1.25*k,sit:1,type:0,ph:t*3+i,amp:0,look:Math.sin(t+i)*.3,wave:i===1||i===3});n=M.drawFig(crowd,n,M.CREW[12],{p:[6.7,5.75,11.5],yaw:-.6,s:1.55*k,ph:t*3,amp:0,wave:1});}
  crowd.done(n);}
function acts(t){let n=0;const a=t>15&&t<23||t>43&&t<48.3;actors.visible=a;if(!a)return;
  if(t<23){const k=1,wx=P(t,16.6,18.3),X=lerp(-2.5,1.6,smooth(wx)),Z=lerp(12.5,8.6,smooth(wx)),y=HTS(Math.round(X),Math.round(Z))+.5;n=M.drawFig(actors,n,M.HERO,{p:[X,y,Z],yaw:lerp(2.2,.75,smooth(P(t,17.9,18.6))),s:1.5,ph:t*8,amp:wx<1&&wx>0?.7:.05,torch:1,look:t>18.4?Math.sin((t-18.4)*4)*.45:0});actT=[X-.6,y+2.6,Z+.9];
    // nepoznata stvorenja u tami: samo svijetle oči i siluete
    for(let i=0;i<5;i++){const kk=P(t,18.3+i*.09,18.6+i*.09)*(1-P(t,19.35,19.7));if(kk<=0)continue;const p=[[-5.5,5.5],[-3,3.6],[6.4,3.4],[-7.4,9],[4,1.5]][i],py=HTS(Math.round(p[0]),Math.round(p[1]))+.5;const s=(1+rnd(i)*.7)*kk,bl=Math.sin(t*3+i*9)>.93?0:1;actors.set(n++,p[0],py+s*.8,p[1],s*.9,s*1.6,s*.8,L.bg2,L.bg2,[0,.2]);for(const e of[-.2,.2])actors.set(n++,p[0]+e*s,py+s*1.25,p[1]+s*.41,.17*s,.1*s*bl+.01,.04,L.te,L.te,[7,0]);}}
  else{const k=P(t,43.7,48.0),X=lerp(-10,16.5,k),Z=lerp(13,21,k),am=P(t,43.6,44);n=M.drawFig(actors,n,M.NOTCH,{p:[X,0,Z],yaw:1.25,s:3.5*back(P(t,43.35,43.8)),ph:t*6.2,amp:.62*am});}
  actors.done(n);}
let actT=[0,0,0],NOS=0;
/* ================= SATELITI ================= */
const icons=[['srv',-.5,17,1],['map',.62,10,1],['vid',2.45,18.5,1],['pad',3.85,8,1],['tel',5.25,-1,1]];
const satPos=(i,t)=>{const[k,a,y]=icons[i],an=a+(t-33.5)*.42,r=33.5;return[Math.cos(an)*r*.62,13+y*.95-6+Math.sin(t*1.7+i)*.6,Math.sin(an)*r*.5+20];};
const IPOS=[[-14.5,41,14],[14.5,37,14],[13.5,7,31],[-14.5,3,31],[1,-9.5,30]];
function flow(t){let n=0;const A=P(t,37.6,38.4)*(1-P(t,40.1,40.5));sat.visible=A>0;if(!A)return;for(let i=0;i<150;i++){const w=(rnd(i+.3)+t*(.42+rnd(i)*.25))%1;if(rnd(i+.8)>A)continue;const a=w*7+i*2.4,r=(1.2+rnd(i+.5)*4.5)*(.35+Math.abs(w-.5)*1.7),s=(.28+rnd(i+.6)*.4)*Math.sin(w*3.14);sat.set(n++,Math.cos(a)*r,lerp(8.5,18.5,w),Math.sin(a)*r,s,s,s,w<.5?L.te:L.or,null,[1.5,.3],0,M.qa(0,1,0,a));}sat.done(n);}
function sats(t){if(t>37){flow(t);return;}const v=t>31.9&&t<36.6;sat.visible=v;if(!v)return;let n=0;const c=cam.position;icons.forEach(([key],i)=>{const t0=32.0+i*.32,k=back(P(t,t0,t0+.5)),ex=inn(P(t,34.95,35.7));if(k<=0)return;const b=IPOS[i],pos=[b[0]*(1+ex*2.4),b[1]+Math.sin(t*1.7+i*2)*.5+(b[1]-13)*ex*2.4,b[2]+ex*46];const yaw=(1-k)*3+Math.sin(t*1.1+i)*.28,q=M.qa(0,1,0,yaw),u=.72*k;
    for(const[a,y,c0]of M.ICON[key]){for(let z=0;z<2;z++){const l=M.qv(q,[a*u,y*u,-z*u]);sat.set(n++,pos[0]+l[0],pos[1]+l[1],pos[2]+l[2],u*.95,u*.95,u*.95,z?L.dk:c0[0],null,z?[0,.3]:c0[1],0,q);}}
    // veza sa planetom
    const kl=P(t,t0+.15,t0+.75);for(let s=0;s<16;s++){const w=(s+((t*1.6)%1))/16;if(w>kl)continue;const o=i<2?[b[0]*.5,30,14]:[b[0]*.55,13+(b[1]-13)*.5,25];sat.set(n++,lerp(o[0],pos[0],w),lerp(o[1],pos[1],w),lerp(o[2],pos[2],w)+Math.sin(w*3.14)*5-1,.3,.3,.3,i%2?L.te:L.or,null,[3*Math.sin(w*3.14)*(1-ex),0]);}});
  sat.done(n);}
/* ================= SVIJET PO VREMENU ================= */
const MO=t=>[[3.9,.35],[23.2,.1]];
function world(t){const{terr,flora,cave,castle,town,mojang,legacy}=M;const s7=t>46.9;const all=[terr,flora,cave,castle,town,mojang,legacy];
  G.bend.value=s7?0:io3(P(t,30.9,32.7));G.lift.value=G.bend.value*M.RAD/Math.PI*0+smooth(P(t,30.9,32.7))*(s7?0:1)*(13);G.bendR.value=M.RAD/Math.PI;G.expl.value=s7?0:Math.max(0,(t-34.95)/1.15);
  const on=!(t>36.7&&t<47.15);for(const v of all)v.visible=on;
  if(!s7){const w=t<15?lerp(12,92,smooth(P(t,7.1,9.9))):lerp(92,120,smooth(P(t,14.9,16.4)));terr.u.uWave.value=w;flora.u.uWave.value=w-10;cave.u.uWave.value=t<15?0:lerp(20,60,P(t,15.4,16.4));castle.u.uWave.value=(t-19.35)*8.2;town.u.uWave.value=(t-25.7)*11.5;mojang.u.uWave.value=(t-22.75)*9;legacy.visible=false;castle.visible=on&&t>19.3;town.visible=on&&t>25.6;mojang.visible=on&&t>22.7;}
  else{const w=lerp(-14,120,o3(P(t,47.35,50.4)));terr.u.uWave.value=w;flora.u.uWave.value=w-8;cave.u.uWave.value=w;castle.u.uWave.value=(t-47.9)*17;town.u.uWave.value=(t-48.5)*24;legacy.u.uWave.value=(t-47.75)*13;mojang.visible=false;}
  const uo=lerp(-1,29.5,Math.pow(P(t,53.45,55.35),1.25));for(const v of all){v.u.uOut.value=t>53.4?uo:-1;v.u.uOutSpan.value=5;}
  crowd.u.uDim.value=1;G.tgt.value.set(...H8);
  const nightK=P(t,17.7,18.3)*(1-P(t,19.5,20.6));castle.u.uGlow.value=1+nightK;town.u.uGlow.value=.7;mojang.u.uGlow.value=.8;cave.u.uGlow.value=1.2;}
/* ================= TIPOGRAFIJA ================= */
const SG='"Space Grotesk"',SO='Sora',IN='Inter',FT=(w,s,f)=>`${w} ${s}px ${f}`;
const parse=s=>{const r=[];let col=null;for(const tok of s.split(/([*_])/)){if(tok==='*')col=col===C.or?null:C.or;else if(tok==='_')col=col===C.te?null:C.te;else if(tok)for(const w of tok.split(/(\s+)/))if(w!=='')r.push({w,col});}return r;};
function line(str,o){const{y,s,t,a,b=99,wt=700,f=SG,c=C.tx,st=.06,d=.5,ls=0,max=880}=o;if(t<a||t>b+.35)return;x.save();x.font=FT(wt,s,f);x.letterSpacing=ls+'px';x.textBaseline='alphabetic';x.textAlign='left';const ws=parse(str);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const sc=tot>max?max/tot:1;x.translate(o.x??540,y);x.scale(sc,sc);let cx=o.al==='left'?0:-tot/2,i=0;
  for(const w of ws){if(w.w.trim()){const k=out(P(t,a+i*st,a+i*st+d)),e=inn(P(t,b+i*.02,b+.3+i*.02));i++;if(k>0&&e<1){x.save();x.beginPath();x.rect(cx-s*.12,-s*1.08,w.m+s*.24,s*1.36);x.clip();x.shadowColor='rgba(11,16,20,.55)';x.shadowBlur=s*.22;x.fillStyle=w.col||c;x.fillText(w.w,cx,(1-k)*s*1.3-e*s*1.4);x.restore();}}cx+=w.m;}x.restore();}
// niz blokova koji "gradi" podvlaku
function bricks(y,t,a,b,n=7,c=C.or){for(let i=0;i<n;i++){const k=back(P(t,a+i*.035,a+i*.035+.3)),e=P(t,b+i*.02,b+.2+i*.02);if(k<=0||e>=1)continue;const s=15*k*(1-e);x.fillStyle=i===n-1?C.te:c;x.fillRect(540+(i-(n-1)/2)*22-s/2,y-s/2-(1-k)*40,s,s);}}
function shade(top,bot){let l=x.createLinearGradient(0,0,0,H*.42);l.addColorStop(0,`rgba(11,16,20,${.82*top})`);l.addColorStop(.55,`rgba(11,16,20,${.62*top})`);l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,H*.42);if(bot){l=x.createLinearGradient(0,H*.62,0,H);l.addColorStop(0,'rgba(11,16,20,0)');l.addColorStop(1,`rgba(11,16,20,${.85*bot})`);x.fillStyle=l;x.fillRect(0,H*.62,W,H*.38);}}
const fmt=n=>Math.round(n).toLocaleString('de-DE');
// brojač sa stabilnom širinom cifara
function counter(str,y,s,t,a,b,c=C.tx){const k=out(P(t,a,a+.45)),e=inn(P(t,b,b+.3));if(k<=0||e>=1)return;x.save();x.font=FT(700,s,SG);x.textAlign='center';x.textBaseline='alphabetic';const dw=x.measureText('0').width*1.02,ws=[...str].map(q=>/\d/.test(q)?dw:x.measureText(q).width),tot=ws.reduce((p,q)=>p+q);const sc=Math.min(1,900/tot);x.translate(540,y+(1-k)*60-e*60);x.scale(sc,sc);x.globalAlpha=k*(1-e);x.shadowColor='rgba(11,16,20,.6)';x.shadowBlur=30;x.fillStyle=c;let X=-tot/2;[...str].forEach((q,i)=>{if(q==='+')x.fillStyle=C.or;x.fillText(q,X+ws[i]/2,0);X+=ws[i];});x.restore();}
const logo=new Image();logo.src='assets/logo.png';await logo.decode();
function overlay(t){
  const inA=(a,b,d=.35)=>smooth(P(t,a,a+d))*(1-smooth(P(t,b-d,b)));
  const sh=Math.max(inA(.1,6)*.8,inA(6.2,15.3)*.8,inA(17,20.9)*.55,inA(20.7,32)*.88,inA(35.8,40.4)*.8,inA(40.4,47.4)*.35,inA(48.2,53.6)*.9,inA(53.4,57)*.7);shade(sh,.55*Math.max(inA(3,6),inA(28.4,31.9)*1.25,inA(40.6,47.3),inA(53.5,57)));
  // 1 · hook
  line('JEDAN *DEVELOPER*.',{y:372,s:84,t,a:.25,b:1.5});line('JEDNA *IGRA*.',{y:372,s:104,t,a:1.75,b:2.75});
  line('_MICROSOFT_ JE PLATIO',{y:352,s:72,t,a:2.95,b:5.3});bricks(402,t,3.2,5.3);line('DOLARA',{y:1500,s:92,t,a:4.35,b:5.35,ls:10});
  // 2 · 2009
  line('2009.',{y:470,s:250,t,a:6.55,b:11.25,wt:700});line('*MARKUS PERSSON*',{y:566,s:76,t,a:8.05,b:11.25});line('NOTCH',{y:640,s:56,t,a:8.85,b:11.25,c:C.mu,ls:12});
  line('INSPIRACIJA',{y:322,s:50,t,a:11.65,b:13.75,c:C.mu,ls:8});line('_INFINIMINER_',{y:424,s:104,t,a:12.1,b:13.75});
  // 3 · istraži, preživi, gradi
  line('ISTRAŽI',{y:440,s:170,t,a:17.15,b:18.1,wt:800,f:SO});line('PREŽIVI',{y:440,s:170,t,a:18.38,b:19.25,wt:800,f:SO});line('GRADI',{y:440,s:170,t,a:19.56,b:20.65,wt:800,f:SO});
  // 4 · prodaja, Mojang, 2011
  line('PRODAJA PRIJE',{y:352,s:72,t,a:20.95,b:22.75});line('*PUNE VERZIJE*',{y:438,s:84,t,a:21.35,b:22.75});
  line('NOVI STUDIO',{y:372,s:72,t,a:23.35,b:25.75,ls:6});bricks(424,t,23.7,25.75);
  line('*2011.*',{y:462,s:230,t,a:27.0,b:31.35});line('ZVANIČNO IZDANJE',{y:552,s:64,t,a:27.55,b:31.35,ls:2});
  const n4=4e6*(1-Math.pow(1-P(t,28.7,30.35),3));counter(fmt(n4)+(t>=30.35?'+':''),1470,150,t,28.7,31.45);line('PRODATO PRIJE PUNE VERZIJE',{y:1546,s:50,t,a:28.95,b:31.4,c:C.tx});
  // 5 · zajednica
  for(const[i,s,a,dy]of[[0,'SERVERI',32.75,-6.6],[1,'MAPE',33.3,-5.4],[2,'VIDEO',33.8,-5.8]]){const b=34.85,k=back(P(t,a,a+.35)),e=P(t,b,b+.2);if(k<=0||e>=1)continue;const p=project([IPOS[i][0],IPOS[i][1]+dy,IPOS[i][2]]);x.save();x.translate(clamp(p[0],190,890),p[1]);x.scale(k,k);x.globalAlpha=1-e;x.font=FT(700,50,SG);x.textAlign='center';x.textBaseline='middle';const w=x.measureText(s).width+52;x.fillStyle='rgba(11,16,20,.82)';x.fillRect(-w/2,-42,w,84);x.fillStyle=i===2?C.or:C.te;x.fillRect(-w/2,34,w,8);x.fillStyle=C.tx;x.fillText(s,0,0);x.restore();}
  // 6 · akvizicija
  line('SEPTEMBAR *2014.*',{y:320,s:88,t,a:36.05,b:39.95});line('_MICROSOFT_ KUPUJE *MOJANG*',{y:404,s:62,t,a:37.7,b:39.95});
  line('VRIJEDNOST AKVIZICIJE',{y:330,s:70,t,a:41.05,b:43.45,ls:2});bricks(382,t,41.35,43.45);
  line('*PERSSON* NAPUŠTA',{y:320,s:80,t,a:43.85,b:46.85});line('MOJANG',{y:412,s:88,t,a:44.1,b:46.85});
  // 7 · danas
  line('I U *UČIONICAMA*',{y:380,s:92,t,a:48.55,b:49.98});
  const n5=425e6*(1-Math.pow(1-P(t,50.45,52.35),3));counter(fmt(n5)+(t>=52.35?'+':''),400,150,t,50.45,53.2);line('PRODATIH PRIMJERAKA',{y:474,s:54,t,a:50.7,b:53.2});line('SEPTEMBAR 2026.',{y:536,s:44,t,a:50.9,b:53.2,c:C.or,ls:3});
  // 8 · pitanje i petlja
  line('DA LI JE MINECRAFT',{y:330,s:70,t,a:53.6,b:56.55});line('*NAJUTICAJNIJA*',{y:432,s:112,t,a:53.95,b:56.6});line('IGRA SVIH VREMENA?',{y:516,s:70,t,a:54.4,b:56.65});
  line('THE GAMING FILES',{y:1452,s:44,t,a:55.0,b:56.6,ls:6});line('CHILIFY.GG',{y:1506,s:36,t,a:55.2,b:56.6,c:C.mu,ls:4});
  x.globalAlpha=.92;x.drawImage(logo,227,127,570,771,56,132,96,130);x.globalAlpha=1;}
/* ================= KADAR ================= */
function place(v,s){for(const m of[v.m,v.mir])if(m&&m.parent!==s)s.add(m);}
function frame3(t){
  G.time.value=t;const now=camAt(t),prev=camAt(t-1/60);if(t<1/60||t>57-1/120)Object.assign(prev,now);
  const inRoom=t<15.275,wo=t>7.3&&t<57;place(swarm,inRoom?room:scene);
  world(t);people(t);acts(t);
  // roj
  let n=0;swarm.visible=true;swarm.u.uGlow.value=1;if(t<7.6)n=sw1(t);else if(t<15.275)n=sw2(t);else if(t>35.1&&t<49.2)n=sw3(t);else if(t>54.3)n=hero(t,H8,P(t,54.3,55.45));else swarm.visible=false;if(swarm.visible)swarm.done(n);
  if(t>3&&t<6)swarm.u.uGlow.value=1+1.6*Math.exp(-Math.max(0,t-4.32)*4)*(t>4.32);if(t>40&&t<47.5)swarm.u.uGlow.value=1+2*Math.exp(-Math.max(0,t-41.25)*3)*(t>41.25);
  const stage=t>35.4&&t<48.2;floor.visible=stage;flU.a.value=smooth(P(t,35.7,36.6))*(1-smooth(P(t,47.2,47.9)));swarm.mir.visible=stage&&swarm.visible;const gk=P(t,40.6,41.3)*(1-P(t,47,47.7));flU.g.value.set(.11*gk+.02,.036*gk+.02,.006*gk+.02);G.fl.value=0;
  // programer za stolom
  actorsR.visible=t>6.3&&inRoom;if(actorsR.visible){let k=M.drawFig(actorsR,0,M.NOTCH,{p:[0,7.05,52.3],yaw:Math.PI,s:2.75*back(P(t,6.7,7.3)),sit:1,type:1,ph:t*8,amp:.7,look:Math.sin(t*.8)*.12,nod:t>11.6?-.28*smooth(P(t,11.6,12.2)):0,lean:.06});actorsR.done(k);}
  if(NOS)sat.visible=false;else sats(t);
  const l=lightAt(t);applyL(l);for(let i=0;i<4;i++)lamp(i);
  const nk=P(t,17.75,18.35)*(1-P(t,19.6,20.7));if(t>15.4&&t<22){const fl=1+.12*Math.sin(t*23)+.08*Math.sin(t*37);lamp(0,actT,[9*nk*fl+.01,4.2*nk*fl,1.3*nk*fl]);lamp(1,[M.CV[0]+1,M.CV[1]+3,M.CV[2]+2],[.4,4,3.4]);}
  if(t>35.3&&t<48.5){const a=P(t,35.6,36.4)*(1-P(t,40.4,41));const b=P(t,40.6,41.25)*(1-P(t,47,48));lamp(0,[0,30,16],[9*a,4.4*a,1.2*a]);lamp(1,[0,5,15],[.8*a,4.4*a,4.6*a]);lamp(2,[-14,8,26],[1.2*b,3*b,2.7*b]);lamp(3,[14,22,18],[2.4*b,1.3*b,.5*b]);}
  // čestice
  const D=dust.u;D.a.value=.5*Math.min(P(t,.1,1.4),1-P(t,55.6,56.9));D.sz.value=1;if(t<2||t>55)D.a.value*=.35;D.col.value.set(.5,.8,.7);D.vel.value.set(0,.35,0);const inS=inRoom||(t>31.5&&t<48)||t>54;D.ctr.value.set(...now.l).lerp(cam.position.clone().set(...now.p),.55);D.box.value.set(34,42,40);if(!inS){D.col.value.set(1,.8,.5);D.a.value*=.35;}if(t>40.6&&t<47.3){D.col.value.set(1.6,.75,.25);D.vel.value.set(0,1.8,0);D.a.value=.8;}
  dust.m.visible=true;(inRoom?room:scene).add(dust.m);
  // optika
  fx.bl.value=.8;fx.mb.value=.55*(t>14.6&&t<15.275?1-.98*smooth(P(t,14.6,15.2)):1);fx.aoK.value=.9;fx.vig.value=.42;fx.dof.value=0;fx.foc.value=20;fx.ca.value=0;fx.gk.value=0;fx.flash.value=0;fx.sat.value=1.1;fx.flashC.value.set(1,.42,.12);fx.shk.value.w=0;
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  if(t<2)fx.dof.value=.9*(1-P(t,1.1,1.8)),fx.foc.value=dist(now.p,H1)-1.5;if(t>55)fx.dof.value=.9*P(t,55.2,56.3),fx.foc.value=dist(now.p,H8)-1.5;
  if(t>6.6&&t<14.8){fx.foc.value=lerp(20,21,P(t,11,12));fx.dof.value=.35*P(t,6.8,7.6)*(1-P(t,14,14.7));}
  if(t>17.7&&t<19.6){fx.foc.value=dist(now.p,actT);fx.dof.value=.7*P(t,17.9,18.4)*(1-P(t,19.1,19.6));}
  if(t>43.4&&t<47){fx.foc.value=50;fx.dof.value=0;}
  const hit=(T0,a,p)=>{const q=t-T0;if(q<0||q>1.1)return;fx.ca.value+=.012*a*Math.exp(-q*6);fx.flash.value+=.32*a*Math.exp(-q*9);const s=project(p);fx.shk.value.set(s[0]/W,1-s[1]/H,.04+q*1.25,a*Math.exp(-q*3));};
  cam.position.set(...now.p);cam.fov=now.fov;cam.up.set(0,1,0);cam.lookAt(...now.l);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  hit(4.32,.8,H1);hit(41.25,1.15,ST);hit(40.72,.15,ST);hit(55.3,.3,H8);if(t>55)fx.flash.value=0;
  if(t>40.3&&t<47.6){fx.gk.value=.2*P(t,40.5,41.3)*(1-P(t,46.8,47.5));}if(t>3.9&&t<5.9)fx.gk.value=.2*P(t,3.9,4.4)*(1-P(t,5.2,5.8));if(t>35&&t<36.6)fx.gk.value=.8*Math.sin(P(t,35,36.6)*Math.PI);
  if(t>40.6&&t<47.4||t>3.8&&t<5.8)fx.bl.value=.5;const ray=t<6?H1:ST;screen.visible=t>7;screen.u.on.value=out(P(t,7.35,7.95));
  const sr=t<17?60:t<21.5?34:t<30?52:t<37?46:t<47.3?30:t<54.6?58:34,sc=t<17?[0,4,10]:t<21.5?[0,6,2]:t<30?[0,4,4]:t<47.3?[0,14,0]:t<54.6?[0,6,4]:H8;
  draw({world:!inRoom||wo,wNear:inRoom?Math.max(.3,(now.p[2]-46.5)*.95+16*(1-smooth(P(t,9.5,14)))):0,room:inRoom,now,prev,sh:t>36.7&&t<47.2?[ST,28]:[sc,sr],roomSh:t<6.3?[H1,20]:[[0,12,50],16],ray,aoR:t<2||t>55.6?.7:inRoom&&t>6?.9:1.6,th:inRoom?1:t<35||t>47.3?1.7:1.05,
    roomLight:()=>{const q=P(t,5.6,7);const r=mixL(LT.dark,LT.room,smooth(q));applyL(r);fx.expo.value=lerp(r.e,LT.day.e*1.12,smooth(P(t,13.9,15.2)));for(let i=0;i<4;i++)lamp(i);const sc=P(t,7.3,8);lamp(0,[0,13.6,49.2],[1.3*sc,3.4*sc,3.2*sc]);lamp(1,[-5,12.6,47.2],[9*q,4.8*q,1.7*q]);lamp(2,[7,22,60],[1.2*q,1.0*q,.9*q]);const d=P(t,11.5,12)*(1-P(t,14.4,14.8));lamp(3,[0,21,51],[2*d,3*d,2.6*d]);}});
}
window.renderFrame=(t,o={})=>{t=clamp(t,0,57-1e-6);frame3(t);g.drawImage(gl,0,0);if(o.no2d)return;x=g;x.globalAlpha=1;overlay(t);};
const CAP=captions();
window.addCaps=(t,ctx=g)=>{x=ctx;const c=CAP.find(c=>t>=c.a&&t<c.b);if(!c)return;x.save();x.font=FT(700,50,IN);const ws=parse(c.text);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const k=o3(P(t,c.a,c.a+.12));x.translate(540,1612);x.scale(.94+.06*k,.94+.06*k);x.fillStyle='rgba(11,16,20,.74)';x.beginPath();x.roundRect(-tot/2-28,-54,tot+56,80,16);x.fill();let X=-tot/2;x.textAlign='left';x.textBaseline='alphabetic';for(const w of ws){x.fillStyle=w.col||C.tx;x.fillText(w.w,X,4);X+=w.m;}x.restore();};
window.capsOnly=t=>{g.clearRect(0,0,W,H);addCaps(t);};
window.capKey=t=>{const i=CAP.findIndex(c=>t>=c.a&&t<c.b);if(i<0)return'-';return i+':'+Math.min(8,Math.floor((t-CAP[i].a)*60));};
const SCN=[[0,'1 HOOK'],[6,'2 RADNI PROSTOR'],[15.3,'3 SVIJET'],[20.9,'4 MOJANG / 2011'],[31.5,'5 PLANETA'],[36,'6 AKVIZICIJA'],[47.4,'7 NASLJEĐE'],[53.4,'8 PETLJA']];
window.animatik=t=>{renderFrame(t);x=g;const v=VO.find(v=>t>=v.a&&t<=v.b),s=SCN.filter(q=>t>=q[0]).pop();x.fillStyle='rgba(11,16,20,.9)';x.fillRect(0,1640,W,280);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=C.te;x.font=FT(700,40,IN);x.fillText('ANIMATIK · '+s[1],40,1700);x.textAlign='right';x.fillStyle=C.mu;x.fillText(t.toFixed(2)+' s',1040,1700);x.textAlign='left';x.fillStyle=C.tx;x.font=FT(500,38,IN);const tx=v?clean(v.c.join(' ')):'(pauza)';let l='',y=1760;for(const w of tx.split(' ')){if(x.measureText(l+w).width>980){x.fillText(l,40,y);y+=48;l='';}l+=w+' ';}x.fillText(l,40,y);x.fillStyle=C.dk||'#34414b';x.fillRect(0,1908,W,12);x.fillStyle=C.or;x.fillRect(0,1908,W*t/57,12);};
window.cover=k=>{if(k==='tiktok'){frame3(.55);g.drawImage(gl,0,0);const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.drawImage(out2,0,0);x=g;x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.drawImage(c,-150,240,W*1.28,H*1.28);let l=x.createLinearGradient(0,0,0,900);l.addColorStop(0,'rgba(11,16,20,1)');l.addColorStop(.72,'rgba(11,16,20,.82)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,900);}
 else{NOS=1;frame3(33.0);NOS=0;g.fillStyle='#060c10';g.fillRect(0,0,W,H);g.drawImage(gl,0,110);x=g;let l=x.createLinearGradient(0,0,0,1000);l.addColorStop(0,'rgba(11,16,20,1)');l.addColorStop(.7,'rgba(11,16,20,.86)');l.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,1000);}
 const o=k==='tiktok'?0:60;line('OD JEDNOG BLOKA DO',{y:372+o,s:74,t:9,a:0});line('*2,5*',{y:606+o,s:290,t:9,a:0});line('*MILIJARDI $*',{y:776+o,s:134,t:9,a:0});x.drawImage(logo,227,127,570,771,56,132,96,130);line('THE GAMING FILES',{y:290+o,s:38,t:9,a:0,ls:8,c:C.te});};
window.lo=v=>{quality.lo=v;};
window.ready=true;
