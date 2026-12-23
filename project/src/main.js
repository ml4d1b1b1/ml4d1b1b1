import {W,H,renderer,scene,cam,lights,setPack,flare,cards,fly,slotM,slotPos,slots,TILT,run,setCam,reset,size,project,origTex,tealTex,rig,T,CW,CH} from './world.js';
import {C,clamp,lerp,P,out,io,inn,back,smooth,rnd} from './util.js';
import {captions} from './script.js';
const cvs=document.getElementById('out'),g=cvs.getContext('2d',{willReadFrequently:false});
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
const A=layer(),tmp=layer(),acc=layer();const gl=renderer.domElement;
let x=g; // aktivni 2D kontekst
const SG='"Space Grotesk"',SO='Sora',IN='Inter';
const F=(w,s,f)=>`${w} ${s}px ${f}`;
/* ================= TIPOGRAFIJA ================= */
const parse=s=>{const r=[];let col=null;for(const tok of s.split(/([*_])/)){if(tok==='*')col=col===C.or?null:C.or;else if(tok==='_')col=col===C.te?null:C.te;else if(tok)for(const w of tok.split(/(\s+)/))if(w!=='')r.push({w,col});}return r;};
// red teksta: riječi izranjaju iza maske, izlaz naviše
function line(str,o){const {y,size:s,t,t0,t1=99,wt=700,f=SG,color=C.tx,al='center',st=.05,d=.45,ls=0}=o;let px=o.x??540;if(t<t0||t>t1+.35)return 0;
  x.save();x.font=F(wt,s,f);x.letterSpacing=ls+'px';x.textBaseline='alphabetic';x.textAlign='left';const ws=parse(str);let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}
  let sc=1;if(o.max&&tot>o.max){sc=o.max/tot;}
  x.translate(px,y);x.scale(sc,sc);let cx=al==='center'?-tot/2:al==='right'?-tot:0;let i=0;
  const pop=o.pulse?1+.05*Math.exp(-Math.max(0,t-o.pulse)*7)*(t>o.pulse):1;x.scale(pop,pop);
  for(const w of ws){if(w.w.trim()){const k=out(P(t,t0+i*st,t0+i*st+d)),e=inn(P(t,t1+i*.02,t1+.3+i*.02));i++;if(k>0&&e<1){x.save();x.beginPath();x.rect(cx-s*.12,-s*1.02,w.m+s*.24,s*1.32);x.clip();x.fillStyle=w.col||color;x.globalAlpha=o.a??1;x.fillText(w.w,cx,(1-k)*s*1.25-e*s*1.3);x.restore();}}cx+=w.m;}
  x.restore();return tot*sc;}
function plain(str,px,y,s,o={}){x.save();x.font=F(o.wt||500,s,o.f||IN);x.letterSpacing=(o.ls||0)+'px';x.textAlign=o.al||'center';x.textBaseline='alphabetic';x.globalAlpha=(o.a??1)*x.globalAlpha;x.fillStyle=o.c||C.mu;x.fillText(str,px,y);const m=x.measureText(str).width;x.restore();return m;}
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
function shade(top,bot,a=1){let l=x.createLinearGradient(0,0,0,H);l.addColorStop(0,`rgba(11,16,20,${.92*top*a})`);l.addColorStop(.2,`rgba(11,16,20,${.78*top*a})`);l.addColorStop(.42,'rgba(11,16,20,0)');l.addColorStop(.62,'rgba(11,16,20,0)');l.addColorStop(.78,`rgba(11,16,20,${.8*bot*a})`);l.addColorStop(1,`rgba(11,16,20,${.96*bot*a})`);x.fillStyle=l;x.fillRect(0,0,W,H);}
const dimAll=a=>{x.fillStyle=`rgba(11,16,20,${a})`;x.fillRect(0,0,W,H);};
function src(s,t,t0,t1,y=1292){const k=out(P(t,t0,t0+.4))*(1-P(t,t1-.25,t1));if(k<=0)return;x.save();x.globalAlpha=k;const ls=s.split('\n');x.font=F(500,26,IN);const mw=Math.max(...ls.map(l=>x.measureText(l).width))+44;rr(540-mw/2,y-32,mw,14+ls.length*34,16);x.fillStyle='rgba(11,16,20,.78)';x.fill();ls.forEach((l,i)=>plain(l,540,y+i*34,26,{wt:500,c:'#C3CCD4'}));x.restore();}
function chip(s,cx,y,t,t0,t1,col=C.te,sz=36){const k=back(P(t,t0,t0+.35)),e=P(t,t1-.2,t1);if(t<t0||e>=1)return;x.save();x.font=F(700,sz,SG);const w=x.measureText(s).width+64;x.translate(cx,y);x.scale(k,k);x.globalAlpha=1-e;rr(-w/2,-sz*.95,w,sz*1.9,sz*.95);x.fillStyle=col;x.fill();x.fillStyle=C.bg;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,2);x.restore();}
/* ================= 3D POMOĆNE ================= */
const draw3=(ctx=x,w=W,h=H)=>{size(w,h);renderer.render(scene,cam);ctx.imageSmoothingEnabled=w===W;ctx.drawImage(gl,0,0,w,h,0,0,W,H);ctx.imageSmoothingEnabled=true;};
const setTex=(i,te)=>{const c=cards[i];c.front.material.uniforms.map.value=(te?tealTex:origTex)[i];c.edge.material.color.set(te?C.te:C.or);};
// kartica i iz visine slijeće na svoje mjesto
function land(i,t,t0){const c=cards[i],k=P(t,t0,t0+.6);c.visible=k>0;if(!c.visible)return;const e=out(k),p=slotPos(i);const sd=i%2?1:-1;c.position.set(lerp(p.x+sd*30,p.x,e),lerp(75,p.y,e),lerp(p.z+34,p.z,e));c.rotation.set(TILT+(1-e)*1.4,(1-e)*Math.PI*2*sd,(1-e)*.9*sd);c.u.flash.value=Math.exp(-Math.max(0,t-t0-.33)*9)*(t>t0+.33?.75:0);c.u.sheen.value=lerp(-.3,1.8,P(t,t0+.4,t0+1.1));}
function formation(t,o={}){for(let i=0;i<11;i++){const c=cards[i];if(i===9&&o.empty){c.visible=false;continue;}c.visible=true;const p=slotPos(i);c.position.copy(p);c.position.y+=Math.sin(t*1.6+i)*.25;c.rotation.set(TILT,Math.sin(t*.9+i*.8)*.09,0);c.u.dim.value=o.dim??1;}}
const TOP=[[0,92,100],[0,0,-6]];
function burst(t,t0,n=7,dur=.95,far=1){fly.slice(0,n).forEach((c,i)=>{const k=P(t,t0+i*.045,t0+i*.045+dur);c.visible=k>0&&k<1;if(!c.visible)return;const a=(i/(n-1)-.5)*2,e=out(k);c.position.set(a*4.2*e*far,1.2+e*(2.6+Math.cos(a*1.4)*2.2),-19.2+k*k*13);c.rotation.set(-.3*(1-k),(1-e)*5+a*.5*k,-a*.55*e);c.scale.setScalar(.17+.05*e);c.u.sheen.value=lerp(-.3,2,k);});}
/* ================= SCENE ================= */
function s1(t){ // 0–4 HOOK
  const f=T=>t<T?0:(t<T+.05?1:t<T+.1?.35:1);lights(.35+.65*P(t,.05,.75),[f(.08),f(.3),f(.5),f(.65)]);
  setCam([Math.sin(t*.5)*3,5.5+t*.5,58-t*3.2],[0,15.5,-40],50,Math.sin(t*.7)*.012);
  const e=out(P(t,.0,1.0)),m=io(P(t,1.25,1.95)),tear=P(t,2.42,3.1),z=lerp(-150,0,e),hit=Math.exp(-Math.max(0,t-1.95)*9)*(t>1.95);
  setPack({m,x:lerp(9,0,e)*(1-e*.0),y:lerp(8,-1.9,e)+Math.sin(t*3)*.08,z,rx:-t*5*(1-m)+(m)*-.08,ry:m*Math.PI*2+ (1-m)*.6+Math.sin(t*2)*.12*m,rz:(1-m)*t*1.4,s:(1-.0*m)*(1+hit*.12),cut:.4,glow:smooth(P(t,2.15,2.42)),tear,sheen:lerp(-.3,1.7,P(t,1.95,2.45)),dim:1-P(t,3.2,3.9)*.5});
  flare.visible=t>2.2;if(flare.visible){flare.position.set(0,.9,-17);flare.scale.setScalar(4+16*out(P(t,2.35,2.8)));flare.material.opacity=smooth(P(t,2.2,2.45))*(1-P(t,2.6,3.7)*.75);}
  burst(t,2.5,7,1.35,1);draw3();shade(1,.75);
  line('KAKO JE *EA* OD OBIČNE',{y:372,size:62,t,t0:-.4,t1:1.72,wt:700});
  line('FUDBALSKE IGRE',{y:478,size:104,t,t0:-.3,t1:1.76,wt:800,f:SO,max:880});
  line('NAPRAVIO',{y:352,size:56,t,t0:2.1,t1:3.68});
  line('*MILIJARDERSKI*',{y:462,size:112,t,t0:2.35,t1:3.7,wt:800,f:SO,max:900,pulse:2.5});
  line('BIZNIS?',{y:612,size:160,t,t0:2.55,t1:3.72,wt:800,f:SO,pulse:3});
  // tizer sa stvarnom, dokumentovanom brojkom
  const k=P(t,2.75,3.55);if(t>2.7){const n=Math.round(1623*(1-Math.pow(1-k,3)))*1e6;x.save();x.globalAlpha=P(t,2.7,2.95)*(1-P(t,3.72,3.9));rr(150,1130,780,176,26);x.fillStyle='rgba(11,16,20,.86)';x.fill();x.strokeStyle='rgba(255,133,40,.6)';x.lineWidth=2;x.stroke();plain(n.toLocaleString('de-DE')+' $',540,1222,86,{wt:700,f:SG,c:C.tx});plain('Ultimate Team, sve EA sportske igre · fiskalna 2021.',540,1276,28,{c:C.mu});x.restore();}
}
const LV=[[90,160],[120,213],[180,320],[288,512],[1080,1920]];
function s2(t){ // 4–8 EVOLUCIJA
  const L=t<5.5?0:t<6.0?1:t<6.5?2:t<7.0?3:4;lights(1);
  const up=io(P(t,7.2,8.15)),rt=t-4;const z=run(rt*.8,1-P(t,7.75,8.05));
  const a=[13-rt*1.6,8.5,z+19],b=TOP[0];setCam([lerp(a[0],b[0],up),lerp(a[1],b[1],up),lerp(a[2],b[2],up)],[lerp(0,TOP[1][0],up),lerp(3.6,0,up),lerp(z-6,-6,up)],lerp(46,50,up));
  draw3(x,...LV[L]);
  if(L<4){ // ograničena paleta stare generacije
    if(L<2){x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.35-.15*L;x.fillStyle='#6ed16a';x.fillRect(0,0,W,H);x.restore();}
    x.save();x.globalAlpha=.16-.04*L;x.fillStyle='#000';for(let y=0;y<H;y+=12)x.fillRect(0,y,W,4);x.restore();}
  for(const T0 of[5.5,6,6.5,7]){const k=P(t,T0,T0+.3);if(k>0&&k<1){const yy=lerp(-60,H+60,k);const l=x.createLinearGradient(0,yy-160,0,yy);l.addColorStop(0,'rgba(64,201,177,0)');l.addColorStop(1,'rgba(64,201,177,.55)');x.fillStyle=l;x.fillRect(0,yy-160,W,160);x.fillStyle=C.tx;x.fillRect(0,yy,W,5);}}
  shade(.95,.8);
  // godina koja se kotrlja
  const yk=io(P(t,5.45,7.6)),yr=t<5.45?1993:lerp(1993,2008,yk);roll(yr,540,584,250,t,4.05,7.68);
  line('FIFA INTERNATIONAL SOCCER',{y:372,size:44,t,t0:4.1,t1:5.35,color:C.tx,ls:2,max:860});
  line('GRAFIKA SE MIJENJA',{y:372,size:44,t,t0:5.7,t1:7.55,color:C.te,ls:2});
  // poslovni model: jedna kupovina
  const a0=out(P(t,5.0,5.4))*(1-P(t,7.5,7.7));if(a0>0){x.save();x.globalAlpha=a0;x.translate(0,(1-a0)*60);rr(130,1118,820,150,28);x.fillStyle='rgba(11,16,20,.88)';x.fill();
    plain('KUPIŠ IGRU',300,1208,46,{wt:700,f:SG,c:C.or});plain('IGRAŠ',800,1208,46,{wt:700,f:SG,c:C.te});
    const p=P(t,5.35,5.9);x.strokeStyle=C.mu;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(460,1193);x.lineTo(460+230*p,1193);x.stroke();if(p>=1){x.beginPath();x.moveTo(672,1175);x.lineTo(690,1193);x.lineTo(672,1211);x.stroke();}
    plain('1 kupovina',574,1168,30,{wt:700,c:C.tx,a:p});x.restore();}
  src('Ilustracija, nije snimak igre',t,4.15,7.6,1316);
}
function roll(v,cx,y,s,t,t0,t1){const k=out(P(t,t0,t0+.5)),e=inn(P(t,t1,t1+.3));if(k<=0||e>=1)return;x.save();x.font=F(700,s,SG);x.textAlign='center';x.textBaseline='alphabetic';const w=s*.63;x.beginPath();x.rect(0,y-s*.86,W,s*1.0);x.clip();x.translate(0,(1-k)*s-e*s);x.fillStyle=C.tx;
  for(let i=0;i<4;i++){const pw=10**(3-i);let d=Math.floor(v/pw)%10,fr=i===3?v%1:((v%pw)/pw>1-1/pw?(((v%pw)/pw)-(1-1/pw))*pw:0);fr=smooth(fr);const px=cx+(i-1.5)*w;x.fillText(d,px,y-fr*s);if(fr>0)x.fillText((d+1)%10,px,y+(1-fr)*s);}x.restore();}
function s3(t){ // 8–15 ULTIMATE TEAM
  lights(lerp(1,.62,P(t,8,9)));const dim=io(P(t,12,12.4))*(1-0);const dr=t-8;
  const push=io(P(t,10.5,11.4))*(1-io(P(t,11.55,12.2)));
  setCam([Math.sin(dr*.45)*7,92-dr*1.1-push*6,100-dr*1.2],[0,0,-6],50);
  const ord=[0,2,3,1,4,6,5,7,8,10];ord.forEach((c,i)=>land(c,t,8.1+i*.19));
  slotM.forEach((s,i)=>{const seq=ord.indexOf(i),e=i===9?11.95:8.1+seq*.19+.35;const v=P(t,8.05,8.5)*(t<e?1:0);s.visible=v>0;s.material.opacity=v*(i===9&&t>10?.75+.25*Math.sin(t*12):.6);s.scale.setScalar(1);});
  // paket ulazi, otvara se, kartica leti na prazno mjesto
  const inn_=back(P(t,10.35,10.85)),tear=P(t,11.15,11.7);
  if(t>10.3&&t<12.35){setPack({y:lerp(-14,-3.1,inn_),ry:(1-inn_)*2.2+Math.sin(t*3)*.12,rx:-.06,s:.74,cut:.4,glow:smooth(P(t,10.95,11.15)),tear,sheen:lerp(-.3,1.7,P(t,10.75,11.1)),x:0});
    if(t>11.9){const q=io(P(t,11.9,12.35));setPack({y:lerp(-3.1,-.6,q),s:lerp(.74,.62,q),ry:q*Math.PI*2,rx:-.06,cut:9,m:1});}
    flare.visible=t>10.95&&t<11.9;flare.position.set(0,-1.2,-17);flare.scale.setScalar(3+11*out(P(t,11.1,11.5)));flare.material.opacity=smooth(P(t,10.95,11.15))*(1-P(t,11.35,11.9));}
  if(t>=12.35)setPack({y:-.6,s:.62*(1+.05*pulse(t)),ry:Math.sin(t*2)*.14,rx:-.06,cut:9,sheen:lerp(-.3,1.7,((t-12.35)*.8)%1.3)});
  const c=cards[9],k=P(t,11.25,11.95);if(k>0){c.visible=true;const e=io(k),p0=rig.localToWorld(new T.Vector3(0,-.8,-17.5)),p=slotPos(9);c.position.lerpVectors(p0,p,e);c.position.y+=Math.sin(e*Math.PI)*9;const s0=.22*Math.tan(25*Math.PI/180)/Math.tan(25*Math.PI/180);c.scale.setScalar(lerp(s0,1,e));c.rotation.set(lerp(cam.rotation.x,TILT,e),e*Math.PI*4,0);c.u.flash.value=t>11.93?Math.exp(-(t-11.93)*6)*.9:0;c.u.sheen.value=lerp(-.3,1.8,P(t,12,12.6));}
  for(const q of cards)q.u.dim.value=1-dim*.72;
  draw3();shade(.95,.75);if(dim)dimAll(dim*.55);
  line('*2009.*',{y:380,size:92,t,t0:8.0,t1:11.75,pulse:8.05});
  line('ULTIMATE TEAM',{y:496,size:116,t,t0:8.35,t1:11.8,wt:800,f:SO,max:880,pulse:8.6});
  line('Sastavi tim od digitalnih kartica',{y:562,size:42,t,t0:8.9,t1:10.4,wt:500,color:C.mu});
  line('Igrače tražiš *u paketima*',{y:562,size:46,t,t0:10.6,t1:11.7});
  src('Izmišljeni igrači · ilustracija, nije snimak igre',t,8.6,11.95,1316);
  if(t>12)econ(t);
}
const pulse=t=>{let v=0;for(let b=12.75;b<14.9;b+=.25)if(t>b)v=Math.exp(-(t-b)*14);return v;};
function econ(t){const o=P(t,14.72,15);x.save();x.globalAlpha=1-o;
  line('DVA NAČINA DO PAKETA',{y:372,size:58,t,t0:12.1,t1:14.7,wt:800,f:SO,max:860});
  const lane=(sd,t0,col,h,a,b,icon)=>{const k=out(P(t,t0,t0+.45));if(k<=0)return;x.save();x.globalAlpha*=k;const cx=540+sd*216;x.translate(sd*(1-k)*200,0);rr(cx-204,432,408,232,28);x.fillStyle='rgba(21,29,35,.96)';x.fill();x.lineWidth=3;x.strokeStyle=col;x.stroke();
    plain(h,cx,508,52,{wt:700,f:SG,c:col});plain(a,cx,572,31,{wt:700,c:C.tx});plain(b,cx,622,30,{wt:500,c:C.mu});x.restore();
    for(let i=0;i<9;i++){const q=((t-t0-.2)*1.15-i*.24);if(q<0||t-t0<.3)continue;const f=q%2.16;if(f>1)continue;const e=smooth(f),px=lerp(cx,540+sd*34,e)+sd*Math.sin(e*Math.PI)*70,py=lerp(690,890,e);token(px,py,30*(1-e*.35),col,icon,f*9,1-inn(e));}};
  lane(-1,12.3,C.te,'FC COINS','zaradiš igrajući','i na transfer marketu',0);lane(1,13.25,C.or,'FC POINTS','kupuješ pravim novcem','paketi i drugi sadržaj',1);
  chip('PLAĆANJE NIJE OBAVEZNO',540,1236,t,13.75,15.1,C.tx,40);src('Izvor: EA Help, zvanična pomoć za EA SPORTS FC',t,12.5,15,1326);x.restore();}
function token(px,py,r,col,ic,ro,a){x.save();x.globalAlpha*=clamp(a);x.translate(px,py);x.scale(Math.max(.18,Math.abs(Math.cos(ro))),1);x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=col;x.fill();x.lineWidth=r*.14;x.strokeStyle=C.bg;x.beginPath();x.arc(0,0,r*.76,0,7);x.stroke();if(ic)plain('$',0,r*.42,r*1.15,{wt:700,f:SG,c:C.bg});else{x.fillStyle=C.bg;x.beginPath();for(let i=0;i<5;i++)x.lineTo(Math.cos(i*1.2566-1.57)*r*.42,Math.sin(i*1.2566-1.57)*r*.42);x.fill();}x.restore();}
/* ---- finansije ---- */
const UT=[['2019.',1369],['2020.',1491],['2021.',1623]],BY=1190,BMAX=1800,BHT=430; // nulta osnova, linearna skala
const bh=v=>v/BMAX*BHT;const bx=i=>[250,505,760][i],bwid=150;
function bar3(i,t,k){const h=bh(UT[i][1])*k,X=bx(i)-bwid/2,Y=BY-h,d=26,hot=i===2;x.save();const l=x.createLinearGradient(0,Y,0,BY);l.addColorStop(0,hot?'#FF8528':'#66737d');l.addColorStop(1,hot?'#c55b0c':'#46525b');x.fillStyle=l;
  if(h>1){rr(X,Y,bwid,h,[6,6,0,0]);x.fill();x.fillStyle=hot?'#8f420a':'#323c43';x.beginPath();x.moveTo(X+bwid,Y+4);x.lineTo(X+bwid+d,Y-d*.6+4);x.lineTo(X+bwid+d,BY-d*.6);x.lineTo(X+bwid,BY);x.fill();x.fillStyle=hot?'#ffb070':'#8793a0';x.beginPath();x.moveTo(X+3,Y);x.lineTo(X+d,Y-d*.6);x.lineTo(X+bwid+d,Y-d*.6);x.lineTo(X+bwid,Y);x.fill();
    if(hot){const q=P(t,17.2,17.9);if(q>0&&q<1){x.save();x.beginPath();x.rect(X,Y,bwid,h);x.clip();const yy=lerp(BY,Y-120,q);const s=x.createLinearGradient(0,yy,0,yy+140);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,.5)');s.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=s;x.fillRect(X,yy,bwid,140);x.restore();}}}
  x.restore();}
function s4(t){
  const dd=P(t,15,15.6);lights(lerp(.62,.12,dd));setCam([Math.sin(8*.45)*0+(t-15)*.9,80-(t-15)*1.6,92-(t-15)*1.2],[0,0,-6],50);formation(t,{dim:lerp(.28,.13,dd)});draw3();dimAll(lerp(.55,.82,dd));
  // perspektivna mreža dashboarda
  x.save();x.globalAlpha=.16*dd;x.strokeStyle=C.mu;x.lineWidth=1.5;for(let i=-9;i<=9;i++){x.beginPath();x.moveTo(540+i*62,1330);x.lineTo(540+i*230,1920);x.stroke();}for(let j=0;j<9;j++){const q=((j+t*.5)%9)/9,yy=1330+590*q*q;x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke();}x.restore();
  if(t<21.9)s4a(t);if(t>21.3)s4b(t);}
function s4a(t){const oX=P(t,21.3,21.55);x.save();x.globalAlpha=1-oX;
  line('ULTIMATE TEAM · FISKALNA *2021.*',{y:338,size:44,t,t0:15.1,t1:21.3,max:860});
  const n=1623*(1-Math.pow(1-P(t,16.0,18.1),3)),shown=(n/1000).toFixed(3).replace('.',',');
  if(t>15.6){const k=out(P(t,15.6,16.0)),pp=1+.06*Math.exp(-Math.max(0,t-18.1)*8)*(t>18.1);x.save();x.globalAlpha*=k;x.translate(540,502);x.scale(pp,pp);plain(shown,0,0,214,{wt:700,f:SG,c:C.tx});x.restore();}
  line('*MILIJARDE DOLARA*',{y:606,size:58,t,t0:16.7,t1:21.3,wt:800,f:SO,max:700});
  const doc=io(P(t,19.25,19.75));
  x.save();x.globalAlpha*=1-doc*.85;x.translate(0,-doc*30);
  // osa
  const ak=out(P(t,15.3,15.8));x.globalAlpha*=1;x.strokeStyle='rgba(169,180,190,.28)';x.lineWidth=2;for(const v of[500,1000,1500]){const y=BY-bh(v);x.beginPath();x.moveTo(150,y);x.lineTo(150+760*ak,y);x.stroke();plain((v/1000).toFixed(1).replace('.',','),134,y+9,26,{al:'right',a:ak});}
  x.strokeStyle=C.mu;x.lineWidth=3;x.beginPath();x.moveTo(150,BY);x.lineTo(150+760*ak,BY);x.stroke();plain('0',134,BY+9,26,{al:'right',a:ak});
  UT.forEach((u,i)=>{const t0=[15.5,15.9,16.3][i],k=i===2?1-Math.pow(1-P(t,16.3,18.1),3):out(P(t,t0,t0+.9));bar3(i,t,k);plain(u[0],bx(i),BY+48,36,{wt:700,f:SG,c:i===2?C.tx:C.mu,a:ak});const a=P(t,t0+.35,t0+.7);if(i<2)plain((u[1]/1000).toFixed(3).replace('.',','),bx(i)+8,BY-bh(u[1])*k-34,42,{wt:700,f:SG,c:C.tx,a});});
  const a29=back(P(t,18.2,18.6));if(t>18.2){x.save();x.translate(275,712);x.scale(a29,a29);rr(-140,-58,280,114,22);x.fillStyle=C.bg2;x.fill();x.strokeStyle=C.or;x.lineWidth=3;x.stroke();plain('29 %',0,-2,62,{wt:700,f:SG,c:C.tx});plain('neto prihoda EA',0,38,28,{wt:500,c:C.mu});x.restore();}
  x.restore();
  src('mlrd $, neto prihod po fiskalnim godinama (do 31. marta)\nZbir svih sportskih franšiza, ne samo FIFA · Izvor: EA, SEC',t,15.6,19.6,1296);
  // dokument
  if(doc>0){x.save();x.translate(540,lerp(1700,940,doc));x.transform(1,-.035*doc,.0,1,0,0);x.globalAlpha*=doc;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=50;rr(-420,-268,840,536,10);x.fillStyle='#F5F6F4';x.fill();x.shadowBlur=0;
    x.fillStyle='#0B1014';x.fillRect(-420,-268,840,78);plain('ELECTRONIC ARTS · SEC, FORM 10-K',-388,-218,32,{wt:700,f:SG,c:C.tx,al:'left'});plain('FY 2021',388,-218,32,{wt:700,f:SG,c:C.or,al:'right'});
    const L=['“…represented 29 percent of our total net','revenue during fiscal year 2021, a substantial','portion of which was derived from','FIFA Ultimate Team…”'];
    const hl=[[0,0,0],[1,'revenue during fiscal year 2021, ','a substantial'],[2,'','portion of which was derived from'],[3,'','FIFA Ultimate Team']];x.font=F(500,34,IN);
    hl.forEach(([i,pre,s],j)=>{if(!s)return;const a=x.measureText(pre).width,w=x.measureText(s).width,k=smooth(P(t,19.85+(j-1)*.24,20.12+(j-1)*.24));x.fillStyle='rgba(255,133,40,.55)';x.fillRect(-388+a-4,-130+i*58-34,(w+8)*k,46);});
    L.forEach((l,i)=>plain(l,-388,-130+i*58,34,{c:'#0B1014',al:'left'}));
    x.fillStyle='#0B1014';x.globalAlpha*=P(t,20.2,20.5);plain('Znatan dio potiče iz FIFA Ultimate Teama.',-388,148,37,{wt:700,f:SG,c:'#0B1014',al:'left'});plain('Tačan udio FIFA-e EA nije naveo u ovom citatu.',-388,200,29,{wt:500,c:'#3d4952',al:'left'});x.restore();}
  src('Tipografski prikaz citata, nije snimak dokumenta',t,19.8,21.5,1296);
  x.restore();}
function s4b(t){const o=P(t,24.75,25);x.save();x.globalAlpha=1-o;
  line('CIJELA KOMPANIJA EA · FISKALNA *2026.*',{y:338,size:44,t,t0:21.5,t1:24.7,max:880});
  const k=1-Math.pow(1-P(t,22.1,23.2),3);if(t>21.7){x.save();x.globalAlpha*=P(t,21.7,21.95);plain(Math.floor(71*k+.001)+' %',540,520,200,{wt:700,f:SG,c:C.tx});x.restore();}
  line('prihoda čine *live servisi*',{y:586,size:50,t,t0:21.9,t1:24.7});
  // 100 kartica = 100 % neto prihoda
  const cw=62,ch=42,gp=8,X0=540-(10*cw+9*gp)/2,Y0=636;for(let i=0;i<100;i++){const c=i%10,r=Math.floor(i/10),t0=21.35+(c+r)*.022,e=out(P(t,t0,t0+.5));if(e<=0)continue;const tx=X0+c*(cw+gp)+cw/2,ty=Y0+r*(ch+gp)+ch/2,b=i%3,sx=bx(b)+(rnd(i)-.5)*bwid,sy=BY-rnd(i+.5)*bh(UT[b][1]);
    const idx=r*10+c,ft=22.1+1.1*(1-Math.cbrt(Math.max(0,1-idx/71.48)))-.11,fl=P(t,ft,ft+.22),frac=idx<71?1:idx===71?.48:0;x.save();x.translate(lerp(sx,tx,e),lerp(sy,ty,e));x.rotate((1-e)*3*(rnd(i+.2)-.5));if(frac)x.scale(1,Math.max(.05,Math.abs(Math.cos(fl*Math.PI))));rr(-cw/2,-ch/2,cw,ch,7);x.fillStyle='#53606a';x.fill();if(frac&&fl>.5){x.save();x.clip();x.fillStyle=C.or;x.fillRect(-cw/2,-ch/2,cw*frac,ch);x.restore();}x.restore();}
  const leg=(sd,t0,col,v,l)=>{const q=out(P(t,t0,t0+.4));if(q<=0)return;x.save();x.globalAlpha*=q;const cx=540+sd*190;x.fillStyle=col;rr(cx-168,1166,18,74,5);x.fill();plain(v,cx-134,1202,44,{wt:700,f:SG,c:C.tx,al:'left'});plain(l,cx-134,1240,29,{c:C.mu,al:'left'});x.restore();};
  leg(-1,22.7,C.or,'5,383 mlrd $','live servisi i ostalo');leg(1,23.0,'#53606a','2,148 mlrd $','prodaja igara');
  src('Sve igre EA zajedno. Live servisi su širi pojam od Ultimate Teama.\nUkupno 7,531 mlrd $ · Izvor: EA 10-K, SEC',t,22.2,24.9,1300);x.restore();}
/* ---- rebrend ---- */
function s5(t){const ch=io(P(t,27.2,28.5));lights(.55);setCam([lerp(-9,6,P(t,25,30)),88-(t-25)*1.4,96-(t-25)*1.5],[0,0,-6],50);formation(t);
  const front=lerp(-40,40,io(P(t,28.35,28.95)));for(let i=0;i<11;i++){const te=slots[i][0]<front&&t>28.3;setTex(i,te);const c=cards[i];const dd=Math.abs(slots[i][0]-front);c.u.flash.value=t>28.3&&t<29?Math.exp(-dd*.25)*.6:0;c.u.sheen.value=lerp(-.3,1.8,P(t,29+i*.03,29.6+i*.03));}
  draw3();shade(1,.75);
  const gate=inn(P(t,28.0,28.5)),sw=io(P(t,26.75,27.25)); // sw: FC ulazi zdesna, gate: vrata se otvaraju
  if(gate<1){const mid=lerp(W+260,540,sw),sk=170,off=gate*900;
    const half=(L)=>{x.save();x.translate(L?-off:off,0);x.beginPath();if(L){x.moveTo(-20,-20);x.lineTo(mid+sk,-20);x.lineTo(mid-sk,H+20);x.lineTo(-20,H+20);}else{x.moveTo(mid+sk,-20);x.lineTo(W+500,-20);x.lineTo(W+500,H+20);x.lineTo(mid-sk,H+20);}x.closePath();x.clip();
      const gr=x.createLinearGradient(0,0,0,H);if(L){gr.addColorStop(0,'#2a1a10');gr.addColorStop(.5,'#5a2c0c');gr.addColorStop(1,'#151d23');}else{gr.addColorStop(0,'#0d2622');gr.addColorStop(.5,'#125247');gr.addColorStop(1,'#151d23');}x.globalAlpha=.95;x.fillStyle=gr;x.fillRect(-20,-20,W+600,H+40);x.globalAlpha=.10;x.fillStyle=C.tx;for(let i=0;i<9;i++){x.save();x.translate(L?300:820,L?700:1150);x.rotate(i*.698+t*.05*(L?1:-1));x.fillRect(-14,0,28,1500);x.restore();}x.globalAlpha=1;
      if(L){ // FIFA nestaje: horizontalne trake se razilaze
        const q=P(t,26.1,27.3),cx=lerp(540,300,sw),sc=lerp(1,.62,sw);const word=()=>{x.font=F(700,360*sc,SG);x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=C.tx;x.fillText('FIFA',cx,lerp(960,700,sw));};const y0=lerp(960,700,sw)-300*sc,n=9;for(let i=0;i<n;i++){const h=340*sc/n,yy=y0+i*h,dx=(rnd(i+Math.floor(t*14)*.1)-.5)*240*inn(q)*2+Math.sin(i*2)*60*q*q;x.save();x.beginPath();x.rect(-400,yy,W+900,h+1);x.clip();x.translate(dx,0);x.globalAlpha=(1-q*.78)*out(P(t,25.0+i*.025,25.3+i*.025));word();x.restore();}
        x.save();x.globalAlpha=out(P(t,25.2,25.6));plain('FIFA 23 · 2022.',cx,lerp(1050,770,sw),lerp(52,38,sw),{wt:700,f:SG,c:C.or});x.restore();
      }else{const k=back(P(t,27.0,27.5));x.save();x.translate(745,1010);x.scale(k,k);plain('EA SPORTS',0,-120,64,{wt:700,f:SG,c:C.te});plain('FC',0,90,250,{wt:700,f:SG,c:C.tx});plain('FC 24 · 29. 9. 2023.',0,160,38,{wt:700,f:SG,c:C.te});x.restore();}
      x.restore();};half(1);if(sw>0)half(0);
    if(sw>0){x.save();x.strokeStyle=C.tx;x.lineWidth=6;x.globalAlpha=1-gate;for(const s of[-off,off]){x.beginPath();x.moveTo(mid+sk+s,0);x.lineTo(mid-sk+s,H);x.stroke();}x.restore();}
    line('*2023.*',{y:470,size:170,t,t0:25.1,t1:26.7,pulse:25.15});}
  line('NOVO IME.',{y:380,size:76,t,t0:28.45,t1:29.75,wt:800,f:SO});
  line('ULTIMATE TEAM _OSTAJE._',{y:490,size:92,t,t0:28.7,t1:29.8,wt:800,f:SO,max:880,pulse:29});
  src('Nazivi su ispisani tipografski, bez zvaničnih logotipa',t,25.4,27.9,1316);
}
/* ---- kontroverza i pitanje ---- */
function s6(t){
  if(t<32.05){const c2=tmp.getContext('2d');lights(1);const q=t-30;const z=run(1.2+q*.8,1);setCam([10,7,z+15],[0,3.2,z-5],46);const old=x;x=c2;draw3(c2);x=old;x.save();x.beginPath();x.rect(0,0,W,955);x.clip();x.drawImage(tmp,0,-430);x.restore();
    reset();lights(.25);setCam([0,6,58],[0,15,-40],50);const lp=q;setPack({y:-.4,s:.78,ry:Math.sin(t*3)*.15,cut:.4,glow:smooth(P(lp,.1,.35)),tear:P(lp,.4,1),rx:-.05});flare.visible=true;flare.position.set(0,1.6,-17);flare.scale.setScalar(13*out(P(lp,.3,.7)));flare.material.opacity=.8*(1-P(lp,.8,1.9)*.6);burst(t,30.5,7,1.6,.95);
    x=c2;draw3(c2);x=old;x.save();x.beginPath();x.rect(0,965,W,955);x.clip();x.drawImage(tmp,0,330);x.restore();x.fillStyle=C.tx;x.fillRect(0,955,W*out(P(t,30,30.4)),8);
    const sh=x.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(11,16,20,.9)');sh.addColorStop(.17,'rgba(11,16,20,.74)');sh.addColorStop(.3,'rgba(11,16,20,.1)');sh.addColorStop(.38,'rgba(11,16,20,.85)');sh.addColorStop(.495,'rgba(11,16,20,.85)');sh.addColorStop(.5,'rgba(11,16,20,.82)');sh.addColorStop(.555,'rgba(11,16,20,.7)');sh.addColorStop(.6,'rgba(11,16,20,.15)');sh.addColorStop(.68,'rgba(11,16,20,.9)');sh.addColorStop(1,'rgba(11,16,20,.96)');x.fillStyle=sh;x.fillRect(0,0,W,H);
    line('VRIJEME I _VJEŠTINA_',{y:362,size:56,t,t0:30.05,t1:31.8,wt:800,f:SO});line('DODATNA *POTROŠNJA*',{y:1052,size:56,t,t0:30.15,t1:31.8,wt:800,f:SO});
    const rl=(y,t0,a,b,c)=>{const k=out(P(t,t0,t0+.4));if(k<=0)return;x.save();x.globalAlpha=k;x.translate((1-k)*-80,0);x.fillStyle=C.or;x.fillRect(96,y-50,8,112);plain(a,128,y-10,42,{wt:700,f:SG,c:C.tx,al:'left'});plain(b,128,y+42,36,{wt:500,c:C.tx,al:'left'});x.restore();};
    rl(836,30.3,'BELGIJA · 2019.','EA povlači FIFA Points iz prodaje');rl(1252,30.6,'HOLANDIJA · 2022.','Sud ukida kaznu: nije igra na sreću');
    if(t>31.7)dimAll(smooth(P(t,31.7,32.05)));return;}
  const k=P(t,32,36.3),dk=P(t,33.6,34.4);lights(lerp(.5,.1,dk));setCam([0,lerp(84,44,io(k)),lerp(92,28,io(k))],[0,lerp(0,5,io(k)),lerp(-6,-27,io(k))],50);formation(t,{empty:t>33.95,dim:lerp(.75,.3,dk)});
  if(t<=33.95){cards[9].u.dim.value=1;}
  if(t>33.6&&t<=33.95){const q=inn(P(t,33.6,33.95));cards[9].position.y+=q*60;cards[9].rotation.y=q*7;cards[9].u.flash.value=q;}
  slotM[9].visible=t>33.75;slotM[9].material.opacity=P(t,33.75,34)*(.72+.28*Math.sin((t-34)*Math.PI*4));slotM[9].scale.setScalar(1+.03*Math.sin((t-34)*Math.PI*4));
  if(t>33.75){flare.visible=true;const w=slotPos(9),l=rig.worldToLocal(w.clone());l.multiplyScalar(17/-l.z);flare.position.copy(l);flare.scale.setScalar(9+Math.sin(t*12)*.8+60*inn(P(t,36.0,36.45)));flare.material.opacity=.3*P(t,33.75,34.2)+.7*P(t,36.05,36.4);}
  draw3();shade(1,.85);dimAll(.5*(1-smooth(P(t,32,32.4)))+.1);
  line('DA LI EA PRODAJE',{y:400,size:62,t,t0:32.1,t1:33.75});
  line('*FUDBAL*',{y:572,size:176,t,t0:32.75,t1:33.8,wt:800,f:SO,max:880,pulse:33});
  line('ILI OSJEĆAJ DA TI',{y:352,size:56,t,t0:33.85,t1:36.0});
  line('UVIJEK NEDOSTAJE',{y:432,size:72,t,t0:34.2,t1:36.0,max:880});
  line('*JOŠ JEDAN IGRAČ?*',{y:560,size:112,t,t0:34.95,t1:36.02,wt:800,f:SO,max:890,pulse:35.5});
  chip('TVOJ ODGOVOR U KOMENTARIMA',540,1262,t,35.2,36.3,C.tx,36);
}
const logo=new Image();
function end(t){ // 36.25–38
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);const r=x.createRadialGradient(540,860,0,540,860,900);r.addColorStop(0,'#1d2a32');r.addColorStop(1,C.bg);x.fillStyle=r;x.fillRect(0,0,W,H);
  line('THE GAMING FILES',{y:392,size:60,t,t0:36.3,wt:800,f:SO,ls:6,max:860,color:C.tx});
  const k=smooth(P(t,36.35,36.95)),s=850+(t-36.3)*26;x.save();const oy=880;x.beginPath();x.rect(0,oy+s/2-s*k,W,s*k);x.clip();x.drawImage(logo,540-s/2,oy-s/2,s,s);x.restore();
  const y=oy+s/2-s*k;if(k>0&&k<1){const l=x.createLinearGradient(0,y-4,0,y+130);l.addColorStop(0,'rgba(255,190,120,.8)');l.addColorStop(.06,'rgba(255,133,40,.3)');l.addColorStop(1,'rgba(255,133,40,0)');x.fillStyle=l;x.fillRect(150,y,780,130);}
  const sw=P(t,37.05,37.85);if(sw>0&&sw<1){const c=tmp.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.drawImage(logo,540-s/2,oy-s/2,s,s);c.globalCompositeOperation='source-in';const X=lerp(150,930,smooth(sw)),l=c.createLinearGradient(X-120,0,X+120,60);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.5,'rgba(255,255,255,.8)');l.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=l;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';x.drawImage(tmp,0,0);}
  line('CHILIFY.GG',{y:1310,size:56,t,t0:36.85,color:C.or,ls:4});
  const fl=1-P(t,36.25,36.6);if(fl>0){x.fillStyle=`rgba(255,176,112,${fl*.9})`;x.fillRect(0,0,W,H);}
}
/* ================= STALNI ELEMENTI ================= */
const NOD=[['IGRA',4.3],['ULTIMATE TEAM',8.3],['PAKETI',11.2],['PRIHOD',15.1]];
function hud(t){ // vodeni žig: isti položaj u svakom kadru
  x.save();x.globalAlpha=.9;x.drawImage(logo,227,127,570,771,56,132,96,130);x.restore();
  const a=P(t,4.05,4.4)*(1-P(t,29.7,30));if(a<=0)return;x.save();x.globalAlpha=a;let px=196;const y=212;x.font=F(700,30,SG);const ws=NOD.map(n=>x.measureText(n[0]).width),tot=ws.reduce((a,b)=>a+b,0),gap=(1000-196-tot)/3;let cur=0;NOD.forEach((n,i)=>{if(t>=n[1])cur=i;});
  NOD.forEach((n,i)=>{const k=P(t,n[1],n[1]+.35);if(i){const q=P(t,n[1]-.1,n[1]+.25);x.strokeStyle='rgba(169,180,190,.4)';x.lineWidth=3;x.beginPath();x.moveTo(px-gap+14,y-10);x.lineTo(px-14,y-10);x.stroke();if(q>0){x.strokeStyle=C.or;x.beginPath();x.moveTo(px-gap+14,y-10);x.lineTo(lerp(px-gap+14,px-14,q),y-10);x.stroke();}}
    plain(n[0],px,y,30,{wt:700,f:SG,al:'left',c:k>0?(i===cur?C.or:C.tx):'rgba(169,180,190,.65)'});px+=ws[i]+gap;});x.restore();}
const CAP=captions();
function caps(t){const c=CAP.find(c=>t>=c.a&&t<c.b);if(!c)return;const ws=parse(c.text);x.save();x.font=F(800,62,SO);x.textBaseline='alphabetic';x.textAlign='left';let tot=0;for(const w of ws){w.m=x.measureText(w.w).width;tot+=w.m;}const s=Math.min(1,840/tot)*lerp(.82,1,back(P(t,c.a,c.a+.13)));x.translate(540,1428);x.scale(s,s);let cx=-tot/2;x.lineJoin='round';for(const w of ws){x.lineWidth=16;x.strokeStyle='rgba(11,16,20,.92)';x.strokeText(w.w,cx,0);cx+=w.m;}cx=-tot/2;for(const w of ws){x.fillStyle=w.col||C.tx;x.fillText(w.w,cx,0);cx+=w.m;}x.restore();}
function transitions(t){
  const p=P(t,3.72,4.0);if(p>0&&p<1){const n=Math.round(lerp(1080,90,Math.sqrt(p))),h=Math.round(n*16/9),c=tmp.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(x.canvas,0,0,n,h);x.imageSmoothingEnabled=false;x.drawImage(tmp,0,0,n,h,0,0,W,H);x.imageSmoothingEnabled=true;}
  for(const[T0,a]of[[11.15,.35],[25.0,.25],[30.0,.3],[34.0,.2]]){const k=P(t,T0,T0+.22);if(k>0&&k<1){x.fillStyle=`rgba(255,205,160,${a*(1-k)})`;x.fillRect(0,0,W,H);}}}
function scenes(t){x=A.getContext('2d');x.globalAlpha=1;x.globalCompositeOperation='source-over';reset();for(let i=0;i<11;i++)setTex(i,t>=30);
  if(t<4)s1(t);else if(t<8)s2(t);else if(t<15)s3(t);else if(t<25)s4(t);else if(t<30)s5(t);else if(t<36.4)s6(t);else end(t);transitions(t);}
// zamućenje pokreta: više poduzoraka samo gdje je kretanje brzo
const FAST=[[.05,.8],[1.25,2],[2.45,3.4],[7.4,8.1],[8.1,10.6],[10.35,10.9],[11.15,12.35],[21.35,22.0],[26.8,27.3],[28,28.5],[30.5,31.6],[33.6,33.95]];
window.renderFrame=(t,ns)=>{const n=ns??(FAST.some(([a,b])=>t>=a&&t<b)?4:1),c=acc.getContext('2d');for(let i=0;i<n;i++){scenes(t+(i/n)*(1/120));c.globalAlpha=1/(i+1);c.drawImage(A,0,0);}
  x=g;g.globalAlpha=1;g.drawImage(acc,0,0);hud(t);
  const v=x.createRadialGradient(540,900,700,540,960,1250);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=v;x.fillRect(0,0,W,H);};
window.addCaps=t=>{x=g;caps(t);};window.CAP=CAP;window.lib={T,scene,cam};
window.cover=()=>{x=A.getContext('2d');reset();lights(1);setCam([2,6,55],[0,14,-40],50);setPack({y:-4.25,s:.82,ry:.28,rx:-.04,rz:-.05,cut:.4,glow:1,tear:1});flare.visible=true;flare.position.set(0,-1.9,-18);flare.scale.setScalar(15);flare.material.opacity=.42;
 [0,1,2,3,4].forEach(i=>{const c=fly[i],a=(i-2)/2;c.visible=true;c.position.set(a*3.5,-1.0-Math.abs(a)*1.05,-18.6+Math.abs(a)*-.5-i*.02);c.rotation.set(-.1,a*-.25,-a*.42);c.scale.setScalar(.235);c.u.sheen.value=.35+i*.2;});
 draw3();shade(1,.7);{const l=x.createLinearGradient(0,0,0,H);l.addColorStop(0,'rgba(11,16,20,.6)');l.addColorStop(.42,'rgba(11,16,20,.72)');l.addColorStop(.5,'rgba(11,16,20,0)');x.fillStyle=l;x.fillRect(0,0,W,H);}x=g;g.drawImage(A,0,0);const T0=99;
 line('KAKO *FIFA*',{y:624,size:150,t:9,t0:0,t1:T0,wt:800,f:SO,max:900});line('ZARAĐUJE',{y:758,size:140,t:9,t0:0,t1:T0,wt:800,f:SO,max:900});line('*MILIJARDE?*',{y:896,size:150,t:9,t0:0,t1:T0,wt:800,f:SO,max:920});
 rr(300,430,480,62,31);x.fillStyle=C.tx;x.fill();x.save();x.letterSpacing='3px';x.restore();plain('THE GAMING FILES',540,473,34,{wt:700,f:SG,c:C.bg,ls:3});
 x.drawImage(logo,227,127,570,771,469,246,125,169);};
await new Promise((r,j)=>{logo.onload=r;logo.onerror=j;logo.src='assets/logo.png';});
window.ready=1;
