import {DUR,M} from './marks.js';
const cv=document.getElementById('c'),x=cv.getContext('2d'),W=1080,H=1920;
const C={bg:'#0B1014',bg2:'#151D23',or:'#FF8528',te:'#40C9B1',tx:'#F5F6F4',mu:'#A9B4BE',rd:'#C8242B'};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),L=(a,b,k)=>a+(b-a)*k,io=k=>{k=cl(k);return k*k*k*(k*(6*k-15)+10);},ou=k=>1-Math.pow(1-cl(k),4),P=(t,a,d)=>cl((t-a)/d);
const I={};const load=(n,s)=>new Promise(r=>{const i=new Image();i.onload=()=>{I[n]=i;r();};i.onerror=()=>r();i.src='assets/'+s;});
const F=(w,s,f='Space Grotesk')=>`${w} ${s}px "${f}"`;
const G=(fn,a=1)=>{if(a<=.002)return;x.save();x.globalAlpha*=a;fn();x.restore();};
const T=(s,X,Y,z,{w=700,c=C.tx,al='left',ls=0,f}={})=>{x.font=F(w,z,f);x.letterSpacing=ls+'px';x.textAlign=al;x.fillStyle=c;x.fillText(s,X,Y);const m=x.measureText(s).width;x.letterSpacing='0px';return m;};
// natpis koji izlazi iza linije (maska)
const R=(s,X,Y,z,k,o={})=>{if(k<=0)return;x.save();x.beginPath();x.rect(0,Y-z*1.02,W,z*1.34);x.clip();T(s,X,Y+(1-ou(k))*z*1.3,z,o);x.restore();};
// kamera nad fotografijom: centar (cx,cy) i širina isječka u pikselima izvora
const cam=(im,cx,cy,w,oy=960)=>{const s=W/w;x.drawImage(im,W/2-cx*s,oy-cy*s,im.width*s,im.height*s);};
const shot=(cx,cy,w,oy,p,q=0)=>{x.fillStyle=C.bg;x.fillRect(0,0,W,H);cam(I.amb,cx,cy,w,oy);G(()=>cam(I.proto,cx,cy,w,oy),p);G(()=>cam(I.ps1p,cx,cy,w,oy),q);};
const line=(a,b,c,d,k,col=C.te,lw=4,dash)=>{if(k<=0)return;x.save();x.strokeStyle=col;x.lineWidth=lw;x.lineCap='round';if(dash)x.setLineDash(dash);x.beginPath();x.moveTo(a,b);x.lineTo(L(a,c,k),L(b,d,k));x.stroke();x.restore();};
const studio=(y=1000,c='#1d2830')=>{x.fillStyle=C.bg;x.fillRect(0,0,W,H);const g=x.createRadialGradient(540,y,40,540,y,900);g.addColorStop(0,c);g.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=g;x.fillRect(0,0,W,H);};
const box=(X,Y,w,h,r,fill,st,lw=3)=>{x.beginPath();x.roundRect(X,Y,w,h,r);if(fill){x.fillStyle=fill;x.fill();}if(st){x.strokeStyle=st;x.lineWidth=lw;x.stroke();}};
/* predmeti: generički kertridž i disk (ilustracija) */
const cart=(cx,cy,s,k=1)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=50;x.shadowOffsetY=34;let g=x.createLinearGradient(0,-130,0,130);g.addColorStop(0,'#c9c6bf');g.addColorStop(1,'#85837e');box(-210,-130,420,260,16,g);x.shadowColor='transparent';x.fillStyle='#6f6d69';for(let i=0;i<6;i++){x.fillRect(-206,-92+i*26,26,10);x.fillRect(180,-92+i*26,26,10);}box(-160,-100,320,176,10,'#20282e');x.fillStyle=C.rd;x.fillRect(-160,-34,320,12);T('KERTRIDŽ',0,28,42,{al:'center'});x.fillStyle='#5d5b57';x.fillRect(-120,104,240,26);x.restore();};
const disc=(cx,cy,r,a)=>{x.save();x.translate(cx,cy);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=60;x.shadowOffsetY=34;x.beginPath();x.arc(0,0,r,0,7);x.fillStyle='#aeb6bb';x.fill();x.shadowColor='transparent';x.rotate(a);const g=x.createConicGradient(0,0,0);['#dfe6e8','#8f9aa1','#c9e6e0','#a8b7d6','#e8d9ea','#929da3','#e8eded','#8d989e','#d6e8d4','#e9dcc4','#a3adb2','#dfe6e8'].forEach((c,i,q)=>g.addColorStop(i/(q.length-1),c));x.fillStyle=g;x.beginPath();x.arc(0,0,r*.985,0,7);x.arc(0,0,r*.31,0,7,true);x.fill();x.rotate(-a);x.fillStyle='rgba(225,232,234,.9)';x.beginPath();x.arc(0,0,r*.3,0,7);x.arc(0,0,r*.13,0,7,true);x.fill();x.strokeStyle='rgba(40,50,56,.35)';x.lineWidth=2;for(const q of[.31,.22,.13]){x.beginPath();x.arc(0,0,r*q,0,7);x.stroke();}x.fillStyle=C.bg;x.beginPath();x.arc(0,0,r*.128,0,7);x.fill();x.restore();};
const node=(s,X,Y,k,col,w=360)=>{const q=ou(k);G(()=>{box(X-w/2,Y-62,w,124,14,C.bg2,col,4);T(s,X,Y+20,56,{al:'center'});},q);};
const kick=(s,k,col=C.te)=>{G(()=>{x.fillStyle=col;x.fillRect(90,352,56*ou(k),6);T(s,90,408,34,{w:500,c:C.mu,ls:2});},ou(k));};
/* žičani model: znak stvarnog 3D prostora, bez navodnog snimka prototipa */
const wire=(cx,cy,R0,a,k)=>{if(k<=0)return;const v=[],n=9,m=14;for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const p=i/n*Math.PI,q=j/m*6.2832;const r=R0*(1+.16*Math.sin(3*p)*Math.cos(2*q));v.push([r*Math.sin(p)*Math.cos(q),r*Math.cos(p),r*Math.sin(p)*Math.sin(q)]);}const pr=([X,Y,Z])=>{const u=X*Math.cos(a)+Z*Math.sin(a),z=-X*Math.sin(a)+Z*Math.cos(a),b=Y*Math.cos(.35)-z*Math.sin(.35),d=Y*Math.sin(.35)+z*Math.cos(.35),s=1500/(1500+d);return[cx+u*s,cy+b*s,d];};const e=v.map(pr);let c=0;const tot=n*m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){if(c++>tot*k)return;const A=e[i*m+j],B=e[i*m+(j+1)%m],D=e[(i+1)*m+j],E=e[(i+1)*m+(j+1)%m];const nz=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])||(E[0]-D[0])*(A[1]-D[1])-(E[1]-D[1])*(A[0]-D[0]);const f=cl(.5-A[2]/R0*.5);x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.lineTo(E[0],E[1]);x.lineTo(D[0],D[1]);x.closePath();x.strokeStyle=`rgba(64,201,177,${.1+.75*f})`;x.lineWidth=2+f*2;x.stroke();}};
const photo=(im,X,Y,w,h,fx,fy,z,k)=>{x.save();x.beginPath();x.rect(X,Y+h*(1-ou(k)),w,h*ou(k));x.clip();const s=Math.max(w/im.width,h/im.height)*z;let dx=X+w/2-im.width*s*fx,dy=Y+h/2-im.height*s*fy;dx=cl(dx,X+w-im.width*s,X);dy=cl(dy,Y+h-im.height*s,Y);x.drawImage(im,dx,dy,im.width*s,im.height*s);const g=x.createLinearGradient(0,Y+h*.55,0,Y+h);g.addColorStop(0,'rgba(11,16,20,0)');g.addColorStop(1,'rgba(11,16,20,.95)');x.fillStyle=g;x.fillRect(X,Y,w,h);x.restore();};
/* ---------- scene ---------- */
const S=[
 // 1: Nintendo kertridž → cijeli Sonyjev uređaj
 [M.hook,t=>{const e=io(t/2.7);shot(L(2890,2540,e),L(410,850,e),L(1020,2560,e),L(860,1010,e),1);
  const k=P(t,1.25,.5),b=P(t,1.7,.5);G(()=>{line(560,716,560,620,ou(k),C.te);},k);R('NINTENDO KERTRIDŽ',90,596,58,k);G(()=>line(140,1190,140,1290,ou(b),C.or),b);R('SONY UREĐAJ',90,1362,58,b);}],
 [M.nije,t=>{const u=t-M.nije,e=io(u/5);shot(L(2540,2480,e),850,L(2560,2300,e),1010,1);kick('PROTOTIP',P(t,M.nije+.1,.4));R('SONY',90,520,112,P(t,M.razvijao,.45),{c:C.tx});R('+ NINTENDO',90,636,112,P(t,M.razvijao+1.9,.45),{c:C.or});}],
 // 2: Kutaragi i zvučni čip
 [M.kutaragi,t=>{const u=t-M.kutaragi;studio(900);if(I.kut){x.save();x.filter='brightness(.74) saturate(.5) contrast(1.06)';photo(I.kut,0,0,W,1330,.393,.48,1.4+u*.014,P(t,M.kutaragi-.12,.45));x.restore();const g=x.createRadialGradient(150,225,30,150,225,330);g.addColorStop(0,'rgba(11,16,20,.85)');g.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=g;x.fillRect(0,0,520,600);}R('KEN KUTARAGI',90,1150,96,P(u,.25,.5));G(()=>{T('Sonyjev inženjer',90,1212,40,{w:500,c:C.mu});T('fotografija: 2014.',990,1212,28,{w:500,c:C.mu,al:'right'});},P(u,.5,.4));
  const k=P(u,1.7,.6);G(()=>{const y=L(1420,1330,ou(k));box(90,y-60,600,150,12,C.bg2,C.te,3);for(let i=0;i<9;i++){x.fillStyle='#8b979f';x.fillRect(130+i*18,y-24,8,12);x.fillRect(130+i*18,y+42,8,12);}box(122,y-12,164,54,6,'#0a0d10','#4a565e',2);T('ZVUČNI ČIP',318,y+6,44);T('za Super Nintendo',318,y+54,32,{w:500,c:C.mu});},k);}],
 // 3: kertridž → CD (isti centar, match cut na okrugli otvor)
 [M.cd,t=>{const u=t-M.cd,e=io(P(u,.7,.9));studio(900,'#22303a');cart(L(540,285,e),L(860,1130,e),L(1.75,.84,e));disc(L(1500,700,e),L(860,830,e),270,u*1.1);kick('SLJEDEĆI KORAK',P(u,.05,.4));R('CD UMJESTO KERTRIDŽA',90,506,72,P(u,.7,.5));
  const k=P(u,1.7,.6);G(()=>{T('najviše 6 MB',285,1310,44,{al:'center',c:C.mu});T('više od 600 MB',720,1200,60,{al:'center',c:C.or});},k);}],
 // 4: licence
 [M.zapelo,t=>{const u=t-M.zapelo;studio(900);kick('ZAPELO JE OKO LICENCI',P(u,0,.4),C.or);const a=P(t,M.igre-.6,.5),b=P(t,M.igre+.7,.5),c=P(t,M.licence,.6);
  R('KO NAPLAĆUJE',90,500,88,P(u,.15,.45));R('IGRE?',90,594,88,P(u,.3,.45),{c:C.or});
  node('IZDAVAČI IGARA',540,820,P(u,.4,.5),'#5d6b75',560);disc(290,1120,96*ou(a)+.01,t*.8);G(()=>cart(790,1120,.42),a);line(420,884,310,1010,a,C.mu,4);line(660,884,770,1050,a,C.mu,4);
  node('SONY',290,1330,b,C.or,320);node('NINTENDO',790,1330,b,C.rd,380);line(290,1222,290,1262,b,C.or,6);line(790,1190,790,1262,b,C.rd,6);
  G(()=>{T('igre na disku',290,1434,34,{al:'center',w:500,c:C.mu});T('igre na kertridžu',790,1434,34,{al:'center',w:500,c:C.mu});},b);
  if(c>0){const p=(t*1.2)%1;for(let i=0;i<4;i++){const q=(p+i/4)%1;x.fillStyle=C.or;x.beginPath();x.arc(L(420,310,q),L(884,1010,q),9*Math.sin(q*3.14)*c,0,7);x.fill();}}}],
 // 5: CES, dan 1 / dan 2: veza prelazi sa Sonyja na Philips
 [M.cikago,t=>{const u=t-M.cikago,d=P(t,M.sutradan,.5),off=io(P(t,M.sutradan+.35,.55)),e=io(u/7);
  const j=P(t,M.sutradan+1.0,.5),h=P(t,M.sutradan+2.0,.5);shot(L(2620,2500,e),900,L(2750,2620,e),1080,io(P(u,.05,.45))*(1-off));
  kick('CES SAJAM · ČIKAGO · JUN 1991.',P(u,0,.4));G(()=>{R('DAN 1',90,540,150,P(u,.15,.5));R('SONY PREDSTAVLJA PLAY STATION',90,622,50,P(u,1.0,.5));},1-d);
  R('DAN 2',90,540,150,d,{c:C.or});
  if(j>0){const k=ou(j),q=ou(h);x.fillStyle=C.rd;x.fillRect(0,900,W*k,190);x.fillStyle=C.or;x.fillRect(W*(1-q),1090,W*q,190);x.save();x.beginPath();x.rect(0,900,W*k,190);x.clip();T('NINTENDO',90,1040,126);x.restore();x.save();x.beginPath();x.rect(W*(1-q),1090,W*q,190);x.clip();T('+ PHILIPS',90,1230,126,{c:C.bg});x.restore();G(()=>T('umjesto Sonyja',90,1346,46,{w:500,c:C.tx}),P(t,M.sutradan+2.4,.4));}}],
 // 6: odluka u Sonyju
 [M.pregovori,t=>{const u=t-M.pregovori,q=io(P(t,M.ohga-.2,.8));shot(2600-u*26,900,2700-u*60,1080,.34*(1-io(P(t,M.tvrdi-.9,.9))));x.fillStyle=`rgba(11,16,20,${.9*io(P(t,M.tvrdi-.7,.9))})`;x.fillRect(0,0,W,H);kick('SONY · 1992.',P(u,0,.4));R('NASTAVITI',90,520,104,P(u,.5,.45));R('ILI ODUSTATI?',90,630,104,P(u,1.6,.45),{c:C.mu});
  const w=P(t,M.tvrdi-.1,2.6);G(()=>wire(540,L(1040,1040,q),330+20*q,t*.7,w),1);G(()=>T('3D SISTEM · ilustracija',540,1440,32,{al:'center',w:500,c:C.mu}),P(t,M.tvrdi+.4,.4));}],
 [M.doit,t=>{const u=t-M.doit,h=Math.exp(-u*9);x.fillStyle=C.or;x.fillRect(0,0,W,H);x.save();x.translate(0,h*26);T('„DO IT!“',540,1010,L(268,250,ou(u*2)),{al:'center',c:C.bg});T('Norio Ohga, predsjednik Sonyja',540,1110,42,{al:'center',w:500,c:C.bg});T('Izvor: zvanična istorija Sonyja',540,1172,32,{al:'center',w:500,c:'#3a2412'});x.restore();}],
 // 7: PlayStation
 [M.decembar,t=>{const u=t-M.decembar,n=P(t,M.isporuceno+.2,1.6);studio(1010,'#33414b');if(I.ps1){const s=L(1040,980,io(u/6)),h=s*I.ps1.height/I.ps1.width;G(()=>{x.drawImage(I.ps1,540-s/2,1010-h/2,s,h);},ou(P(u,0,.5)));}
  G(()=>{kick('JAPAN',P(u,.1,.4));R('3. 12. 1994.',90,540,150,P(u,.2,.5));},1-P(t,M.isporuceno-.1,.25));
  if(n>0||t>M.isporuceno){kick('PLAYSTATION, ISPORUČENO U SVIJETU',P(t,M.isporuceno,.4),C.or);T((102.4*ou(n)).toFixed(1).replace('.',','),90,560,190,{c:C.or});T('miliona komada',90,628,48,{w:500});G(()=>T('Sony Interactive Entertainment, sell-in',90,1420,30,{w:500,c:C.mu}),P(t,M.isporuceno+.8,.4));}}],
 // 8: povratak: svjetlo prelazi sa PS1 na prototip, pa makro kertridža = prvi kadar
 [M.dva,t=>{const u=t-M.dva,e=io(P(u,.3,1.9)),z=io(P(t,M.drugi+.9,DUR-M.drugi-.95));const cx=L(L(4750,2540,e),2890,z),cy=L(L(1130,850,e),410,z),w=L(L(2020,2560,e)-60*P(u,1.5,5),1020,z),oy=L(1010,860,z);shot(cx,cy,w,oy,io(P(u,.7,1.1))*(1-.86*io(P(t,M.drugi-.1,.5))*(1-io(P(t,M.drugi+1.5,1.2)))),1-io(P(u,.4,1.1)));
  const a=1-P(t,M.drugi-.15,.25),b=1-P(t,DUR-.9,.35);G(()=>{kick('AUKCIJA, MART 2020.',P(t,M.jedan-.1,.4),C.or);R('360.000 $',90,540,150,P(t,M.jedan+.4,.5));G(()=>{T('sa provizijom kupca',90,600,40,{w:500,c:C.mu});T('na slici: upravo taj primjerak',90,1400,32,{w:500,c:C.mu});},P(t,M.jedan+.8,.4));},a);
  G(()=>{kick('DRUGI PRIMJERAK',P(t,M.drugi,.4));R('KOD KUTARAGIJA,',90,510,84,P(t,M.drugi+.2,.45));R('U ORMARU',90,604,84,P(t,M.drugi+1.2,.45),{c:C.or});},b);}],
];
const post=t=>{const g=x.createLinearGradient(0,0,0,420);g.addColorStop(0,'rgba(11,16,20,.55)');g.addColorStop(1,'rgba(11,16,20,0)');x.fillStyle=g;if(!(t>=M.doit&&t<M.decembar))x.fillRect(0,0,W,420);};
const wm=()=>{const l=I.logo,s=112;/* isječak providnih margina, proporcije iste */x.drawImage(l,225,125,575,775,90,150,s,s*775/575);};
let CAP=[];export const caps=t=>{const c=CAP.find(c=>t>=c[0]&&t<c[1]);if(!c||(t>=M.doit&&t<M.decembar))return;x.font=F(700,56);const q=c[2];q.forEach((s,i)=>{x.lineWidth=14;x.lineJoin='round';x.strokeStyle='rgba(11,16,20,.9)';x.textAlign='center';const y=1540+i*70;x.strokeText(s,540,y);x.fillStyle=C.tx;x.fillText(s,540,y);});};
window.render=(t,o={})=>{t=cl(t,0,DUR-1e-4);let i=S.length-1;while(S[i][0]>t)i--;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;S[i][1](t);post(t);if(t>=M.doit&&t<M.decembar){x.fillStyle=C.bg;box(66,128,160,198,14,C.bg);}wm();if(o.caps)caps(t);if(o.tag){T('ANIMATIK · bez glasa',1020,1880,28,{al:'right',w:500,c:C.mu});}};
await Promise.all([load('amb','photos/a_amb.jpg'),load('proto','photos/a_proto.jpg'),load('ps1p','photos/a_ps1.jpg'),load('kut','photos/kutaragi.jpg'),load('ps1','photos/ps1_cut.png'),load('logo','logo.png'),...[500,700].map(w=>document.fonts.load(F(w,40),'AČĆŠĐŽčćšđž„“'))]);
CAP=await fetch('src/caps.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
window.DUR=DUR;window.ready=true;
