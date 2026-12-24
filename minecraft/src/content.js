// Svi 3D modeli su originalni i nastaju proceduralno u ovom fajlu. Bez teksture, modela ili zvuka iz Minecrafta.
import {Vox,scene,room,lin,mixc,T} from './engine.js';
import {rnd,clamp,lerp,smooth} from './util.js';
export const L={gr:lin('#5f9a3c'),gr2:lin('#79b04a'),gr3:lin('#467f38'),dirt:lin('#74502f'),dirt2:lin('#5a3c24'),rock:lin('#7a828a'),rock2:lin('#5b636c'),snow:lin('#eef4f6'),sand:lin('#d9c08a'),wat:lin('#2c8fa6'),wat2:lin('#3fb5bd'),
 wood:lin('#8a5a33'),wood2:lin('#b98350'),leaf:lin('#3f8a3e'),leaf2:lin('#5da544'),leaf3:lin('#d2762c'),pine:lin('#2d6a4a'),or:lin('#FF8528'),te:lin('#40C9B1'),wh:lin('#F5F6F4'),mu:lin('#A9B4BE'),bg:lin('#0B1014'),bg2:lin('#151D23'),dk:lin('#232d35'),dk2:lin('#34414b'),
 stone:lin('#b9b3a4'),stone2:lin('#8f8a7e'),skin:lin('#e0a980'),skin2:lin('#8d5a3b'),skin3:lin('#c98a5e'),hair:lin('#4a2f1f'),red:lin('#c4513a'),blue:lin('#3f78b5'),cream:lin('#e8d9b8')};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=smooth(x-i),g=smooth(y-j),h=(a,b)=>rnd(a*1.37+b*57.31+3.1);return lerp(lerp(h(i,j),h(i+1,j),f),lerp(h(i,j+1),h(i+1,j+1),f),g);};
const fbm=(x,y)=>n2(x,y)*.55+n2(x*2.1+9,y*2.1+4)*.28+n2(x*4.3+2,y*4.3+7)*.17;
export const RAD=76;
const S=smooth,cl=clamp;
const river=z=>7*Math.sin(z*.065+.4)*cl((z-4)/14);
function hRaw(x,z){const d=Math.hypot(x,z);let h=1.5+fbm(x*.045+20,z*.045+11)*8;
  h+=S(cl((-z-24)/22))*(6+fbm(x*.08+3,z*.08)*24)*S(cl((74-d)/14));                      // planine u pozadini
  h+=S(cl((Math.abs(x)-24)/22))*S(cl((40-z)/30))*fbm(x*.07+50,z*.07+8)*15*S(cl((74-d)/14));
  const p=S(cl((21-Math.hypot(x,(z+6)*1.0))/6));h=lerp(h,5,p);                            // plato za gradnju
  const r=Math.abs(x-river(z)),v=S(cl(1-(r-3)/8))*S(cl((z-9)/8));h=lerp(h,-1.6,v);       // rijeka
  return h;}
const hm=new Map();
export const H=(x,z)=>{const k=(x+200)*1000+z+200;let v=hm.get(k);if(v===undefined){v=Math.round(hRaw(x,z));hm.set(k,v);}return v;};
/* ---------------- teren ---------------- */
export const terr=new Vox(46000,{bend:1});
const wNoise=(x,z)=>fbm(x*.09+70,z*.09+33);
for(let x=-RAD;x<=RAD;x++)for(let z=-RAD;z<=RAD;z++){const d=Math.hypot(x,z);if(d>RAD)continue;const h=H(x,z);const dl=d+wNoise(x,z)*9;
  let lo=h;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){lo=Math.min(lo,Math.hypot(x+a,z+b)>RAD?h-3:H(x+a,z+b));}lo=Math.max(lo+1,h-9);
  const r=rnd(x*3.3+z*77.7),m=n2(x*.12+5,z*.12+9);
  for(let y=Math.min(h,Math.max(lo,-3));y<=h;y++){const top=y===h;let c,t;
    if(h>17+m*4){c=top?L.snow:L.rock;t=L.snow;if(!top)t=c;}
    else if(h>11+m*4){c=mixc(L.rock,L.rock2,r);t=c;}
    else if(h<=0){c=L.sand;t=L.sand;}
    else{c=mixc(L.dirt,L.dirt2,r);t=top?mixc(mixc(L.gr3,L.gr,clamp(m*1.5-.2)),mixc(L.gr2,L.sand,.18),r*.75*clamp(m*1.6)):c;if(!top&&y<h-2){c=mixc(L.rock2,L.dirt2,r*.6);t=c;}}
    terr.put(x,y,z,1,1,1,c,t,[0,h<=0?.1:.03],dl);}
  if(h<0)terr.put(x,-.12,z,1,.8,1,mixc(L.wat,L.wat2,r*.5+m*.3),mixc(L.wat,L.wat2,r*.6+m*.4),[.05,.95,1],dl+2);}
terr.u.uFrom.value.set(0,-16,0);terr.u.uSpan.value=16;terr.done();
/* ---------------- drveće, cvijeće, pećina ---------------- */
export const flora=new Vox(9000,{bend:1});
const free=(x,z,c=20)=>{const h=H(x,z);return h>=1&&h<=11&&Math.hypot(x,z+6)>c&&Math.abs(x-river(z))>5;};
let tr=0;for(let i=0;i<900&&tr<175;i++){const x=Math.round((rnd(i+.11)-.5)*138),z=Math.round((rnd(i+.77)-.5)*138);if(Math.hypot(x,z)>70||!free(x,z)||n2(x*.07+90,z*.07)<.42||(Math.abs(x)<19&&z>0&&z<44&&!(x<-13&&z<14))||(x<-4&&x>-22&&z>12&&z<40))continue;tr++;const h=H(x,z)+.5,d=Math.hypot(x,z)+7+rnd(i)*5,s=.85+rnd(i+.5)*.5,k=rnd(i+.9);
  if(k<.42){const n=3+Math.floor(rnd(i+.2)*2);flora.put(x,h+.6*s,z,.6*s,1.4*s,.6*s,L.wood,L.wood,null,d);for(let j=0;j<n+1;j++){const w=(n+1-j)*.95*s;for(const[a,b]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]])flora.put(x+a*w,h+(1.5+j*.85)*s,z+b*w,w*.5,.9*s,w*.5,mixc(L.pine,L.leaf,rnd(i+j+a)*.4),mixc(L.pine,L.leaf2,.35+j*.08),null,d+j*.7);}}
  else{const au=k>.9,c1=au?L.leaf3:L.leaf,c2=au?lin('#e59a45'):L.leaf2;for(let j=0;j<3;j++)flora.put(x,h+(.5+j)*s,z,.62*s,1*s,.62*s,L.wood,L.wood2,null,d+j*.3);
    for(let j=0;j<11;j++){const a=j*2.4,r=j===0?0:1.05*s,yy=j===0?1.1:(rnd(i*9+j)-.4)*1.5;flora.put(x+Math.cos(a)*r,h+3.6*s+yy,z+Math.sin(a)*r,(1.5-rnd(i+j*.3)*.3)*s,1.3*s,1.5*s,mixc(c1,c2,rnd(i*3+j)*.5),mixc(c1,c2,.4+rnd(i*5+j)*.6),null,d+1+j*.25);}}}
for(let i=0;i<900;i++){const x=Math.round((rnd(i+.21)-.5)*110),z=Math.round((rnd(i+.57)-.5)*110),h=H(x,z);if(!(h>=1&&h<=10)||Math.hypot(x,z)>60||Math.abs(x-river(z))<5)continue;const k=rnd(i+.4),d=Math.hypot(x,z)+12;
  if(k<.7)flora.put(x+rnd(i)*.5-.25,h+.5+.22,z+rnd(i+.1)*.5-.25,.16,.45+rnd(i)*.3,.16,L.gr2,L.gr2,null,d);else{const c=k<.8?L.or:k<.9?L.wh:lin('#e6c24a');flora.put(x,h+.72,z,.1,.45,.1,L.gr3,L.gr3,null,d);flora.put(x,h+1,z,.32,.26,.32,c,c,[.1,0],d+1);}}
flora.u.uFrom.value.set(0,-3,0);flora.u.uSpan.value=9;flora.done();
// pećina sa svijetlećim kristalima
export const cave=new Vox(700,{bend:1});export const CV=[-14.5,0,21];CV[1]=Math.max(1,H(-15,21));
{const[cx,cy,cz]=CV;for(let x=-5;x<=5;x++)for(let y=0;y<=7;y++)for(let z=-3;z<=3;z++){const r=Math.hypot(x*.95,(y-.5)*.95),e=Math.hypot(x/5.4,y/7.6,z/4);if(e>1)continue;if(r<3.1&&z>-2)continue;cave.put(cx+z*-.0+x*.75+z*.35,cy+y,cz+z*.95-x*.45,1,1,1,mixc(L.rock2,L.rock,rnd(x*7+y*3+z)),y>5?L.gr:mixc(L.rock2,L.rock,.6),null,30+y);}
 for(let i=0;i<34;i++){const a=rnd(i)*3.1,r=2.5+rnd(i+.2)*.5,o=i%3===0;const x=Math.cos(a)*r,y=Math.sin(a)*r;cave.put(cx+x*.8-.3,cy+y+.4,cz-1+rnd(i+.4)*2.6,.34,.5+rnd(i+.7)*.9,.34,o?L.or:L.te,o?L.or:L.te,[3.2,.6],33+i*.1);}}
cave.u.uFrom.value.set(0,-6,0);cave.u.uSpan.value=8;cave.done();
/* ---------------- gradnja: kućica → tvrđava ---------------- */
export const castle=new Vox(9000,{bend:1});{const q=[];const B=(x,y,z,c,t,e,o)=>q.push([x,y,z,c,t||c,e,o]);const by=6,cz=-9;
  const st=(x,y,z)=>mixc(L.stone,L.stone2,rnd(x*3.1+y*7.7+z*1.9));const win=[2.6,.2];
  const tower=(cx,z0,r,h,o,col)=>{for(let y=0;y<h;y++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;if(Math.abs(x)===r&&Math.abs(z)===r&&r>1&&y<h-1&&0)continue;const w=(y%4===2)&&((x===0)||(z===0));B(cx+x,by+y,z0+z,w?L.or:(y%6===5?L.stone2:st(x+cx,y,z)),null,w?win:null,o+y*.55+rnd(x*5+z*3+y)*1.6);}
    for(let x=-r-1;x<=r+1;x++)for(let z=-r-1;z<=r+1;z++)if(Math.max(Math.abs(x),Math.abs(z))===r+1){B(cx+x,by+h,z0+z,L.stone2,L.stone,null,o+h*.55+1);if((x+z)&1)B(cx+x,by+h+1,z0+z,L.stone,null,null,o+h*.55+1.6);}
    for(let k=0;k<=r*2+1;k++){const w=r+.6-k*.5;for(let x=-Math.ceil(w);x<=Math.ceil(w);x++)for(let z=-Math.ceil(w);z<=Math.ceil(w);z++)if(Math.max(Math.abs(x),Math.abs(z))<=w&&(Math.max(Math.abs(x),Math.abs(z))>w-1.1))B(cx+x,by+h+1+k,z0+z,mixc(col,L.bg2,rnd(x+z*3+k)*.25),col,null,o+h*.55+2+k*.5);}
    B(cx,by+h+r*2+3,z0,L.wood,null,null,o+h*.55+5);B(cx+.8,by+h+r*2+3.4,z0,L.or,null,[1,0],o+h*.55+5.5);};
  // početna kućica
  for(let y=0;y<4;y++)for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){if(Math.abs(x)<3&&Math.abs(z)<2)continue;if(z===2&&x===0&&y<2)continue;const w=z===2&&Math.abs(x)===2&&y===1;B(x,by+y,3+z,w?L.or:mixc(L.wood,L.wood2,rnd(x+y*5)),null,w?win:null,y*.9+rnd(x*3+z)*1.0);}
  for(let k=0;k<4;k++)for(let x=-4;x<=4;x++)for(const s of k===3?[0]:[-1,1])B(x,by+4+k*.7,3+s*(3-k),mixc(L.red,L.or,.35),L.red,null,4+k*.8+rnd(x)*.6);
  // tvrđava raste iza nje
  tower(-10,cz+2,2,10,7,L.te);tower(10,cz+2,2,10,8,L.te);tower(-6,cz-5,2,16,10,L.or);tower(6,cz-5,2,16,11,L.or);tower(0,cz-6,3,20,13,L.te);
  for(const[a,b,z]of[[-8,-3,cz+1],[3,8,cz+1]])for(let x=a;x<=b;x++)for(let y=0;y<6;y++)B(x,by+y,z,st(x,y,z),null,null,8+y*.7+rnd(x*y)*1.5);
  for(let x=-8;x<=8;x++)if((x&1)===0&&Math.abs(x)>2)B(x,by+6,cz+1,L.stone,null,null,13);
  for(let y=0;y<9;y++)for(let x=-4;x<=4;x++){const r=Math.hypot(x,Math.max(0,y-3));if(r<2.6&&y<6)continue;B(x,by+y,cz+1,st(x,y,1),null,null,9+y*.6);}
  // most preko zraka između tornjeva
  for(let x=-4;x<=4;x++){const y=12-Math.abs(x)*.25;B(x,by+y,cz-1,L.wood2,null,null,17+Math.abs(x)*.2);if(x%2===0)B(x,by+y+1,cz-.2,L.or,null,[2.2,0],18);}
  for(const[x,y,z,c,t,e,o]of q)castle.put(x,y,z,1,1,1,c,t,e||[0,.06],o);}
castle.u.uFrom.value.set(0,13,0);castle.u.uSpan.value=2.2;castle.done();
/* ---------------- naselja (rast prodaje) ---------------- */
export const town=new Vox(4200,{bend:1});export const HOUSES=[];{const used=[];
 for(let i=0;i<2600&&HOUSES.length<170;i++){const x=Math.round((rnd(i+.13)-.5)*140),z=Math.round((rnd(i+.63)-.5)*140),d=Math.hypot(x,z);if(d>70||Math.hypot(x,z+6)<19||Math.abs(x-river(z))<6)continue;const h=H(x,z);if(h<1||h>13||Math.max(Math.abs(H(x+1,z)-h),Math.abs(H(x-1,z)-h),Math.abs(H(x,z+1)-h),Math.abs(H(x,z-1)-h))>1)continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<5.2))continue;used.push([x,z]);
  const o=d*.55+rnd(i)*9,c=[L.cream,L.wood2,L.stone,mixc(L.cream,L.te,.35)][i%4],rf=[L.red,L.or,L.te,L.blue][Math.floor(rnd(i+.4)*4)],tall=rnd(i+.8)>.7?1.7:1;HOUSES.push([x,h,z]);const y=h+.5;
  town.put(x,y+1.1*tall,z,3,2.4*tall,3,c,c,null,o);for(let k=0;k<3;k++)town.put(x,y+2.4*tall+.3+k*.55,z,3.7-k*1.15,.6,3.7,rf,rf,null,o+.5+k*.3);town.put(x,y+.7,z+1.52,.8,1.4,.12,L.wood,L.wood,null,o+1);
  for(const s of[-1,1])for(let f=0;f<(tall>1?2:1);f++){town.put(x+s*.95,y+1.45+f*1.7,z+1.52,.62,.7,.1,L.or,L.or,[2.4,0],o+1.3);town.put(x+1.52*s,y+1.45+f*1.7,z,.1,.7,.7,L.or,L.or,[2.4,0],o+1.3);}
  town.put(x+1,y+2.4*tall+1.2,z-.8,.5,1.5,.5,L.stone2,L.stone2,null,o+1.4);}}
town.u.uFrom.value.set(0,5,0);town.u.uSpan.value=2.4;town.done();
/* ---------------- piksel-font (originalan) ---------------- */
const PF={M:['10001','11011','10101','10101','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],J:['00111','00010','00010','00010','10010','10010','01100'],A:['01110','10001','10001','11111','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],G:['01111','10000','10000','10011','10001','10001','01110'],I:['111','010','010','010','010','010','111'],C:['01111','10000','10000','10000','10000','10000','01111'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],F:['11111','10000','10000','11110','10000','10000','10000'],T:['11111','00100','00100','00100','00100','00100','00100'],B:['11110','10001','10001','11110','10001','10001','11110'],'+':['00000','00100','00100','11111','00100','00100','00000'],'1':['010','110','010','010','010','010','111'],'2':['01110','10001','00001','00110','01000','10000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],'=':['00000','00000','11111','00000','11111','00000','00000']};
export function word(s){const r=[];let x=0;for(const ch of s){if(ch===' '){x+=3;continue;}const g=PF[ch];g.forEach((row,j)=>[...row].forEach((b,i)=>b==='1'&&r.push([x+i,6-j])));x+=g[0].length+1;}const w=x-1;return r.map(([a,b])=>[a-(w-1)/2,b]);}
export const mojang=new Vox(900,{bend:1});word('MOJANG').forEach(([a,b],i)=>{for(let z=0;z<2;z++)mojang.put(a*.86,H(0,8)+2.3+b*.98,9.5-z*.9,.84,.96,.88,z?L.or:mixc(L.wh,L.cream,rnd(i)*.5),z?L.or:L.wh,[z?.25:.42,.15],(a+15)*.32+b*.35+rnd(i));});
for(let x=-15;x<=15;x++)for(let z=0;z<3;z++)mojang.put(x*.9,H(0,8)+1.3,10-z*.9,.88,.88,.88,mixc(L.stone2,L.dk2,rnd(x+z*9)*.5),L.gr2,null,(x+15)*.2);
mojang.u.uFrom.value.set(0,16,4);mojang.u.uSpan.value=2.6;mojang.done();
/* ---------------- kreativni svijet (nasljeđe) ---------------- */
export const legacy=new Vox(5200,{bend:1});{const P=(x,y,z,s,c,o,e,t)=>legacy.put(x,y,z,s,s,s,c,t||c,e||[0,.1],o);
  // raketa
  {const cx=13,cz=19,by=H(13,19)+1;for(let y=0;y<19;y++)for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const r=y<12?2.6:2.6*(1-(y-12)/7.2),d=Math.hypot(x,z);if(d>r+.2||d<r-1)continue;const w=y===9&&z>1.5&&Math.abs(x)<=1;P(cx+x*.62,by+1.6+y*.62,cz+z*.62,.62,y>13?L.or:(y===4||y===5)?L.te:L.wh,y*.35,w?[1.4,.8]:null);}
   for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=0;k<5;k++)for(let j=0;j<=k;j++)P(cx+a*(2+(4-k)*.38),by+.3+j*.62+(4-k)*.5,cz+b*(2+(4-k)*.38),.62,L.or,k*.3);}
  // vazdušni brod
  {const cx=-10.5,cy=18.5,cz=20,Q=.62;for(let x=-9;x<=9;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){const e=Math.hypot(x/9.4,y/3.4,z/3.4);if(e>1||e<.74)continue;P(cx+x*Q,cy+y*Q,cz+z*Q,Q,(x+30)%6<3?L.or:L.cream,8+(x+9)*.25,[.12,.1]);}
   for(let x=-4;x<=4;x++)for(let z=-1;z<=1;z++){P(cx+x*.55,cy-3.3,cz+z*.55,.55,L.wood,12+x*.1);if(Math.abs(z)===1)P(cx+x*.55,cy-2.8,cz+z*.55,.55,x%2?L.wood2:L.or,12.5,x%2?null:[2,0]);}
   for(let k=0;k<4;k++){P(cx-6-k*.45,cy+1.1+k*.6,cz,Q,L.te,13);P(cx-6-k*.45,cy-1.1-k*.6,cz,Q,L.te,13);}}
  // učionica pod vedrim nebom: tabla, klupe
  {const cx=0,cz=19,by=6;for(let x=-9;x<=9;x++)for(let z=-11;z<=3;z++)if(rnd(x*3+z)>.02)legacy.put(cx+x,by-.55,cz+z,.97,.5,.97,mixc(L.wood,L.wood2,rnd(x+z*7)),null,null,1+Math.abs(x)*.2);for(const q of[-8,8])for(const w of[-9,2])for(let y=0;y<7;y++)legacy.put(cx+q,by-1.4-y,cz+w,.8,1,.8,L.wood,null,null,1);for(let x=-7;x<=7;x++)for(let y=0;y<=6;y++){const f=Math.abs(x)===7||y===0||y===6;P(cx+x*.9,by+1.6+y*.9,cz-9,.9,f?L.wood2:lin('#1f4d43'),4+y*.3+Math.abs(x)*.1);}
   word('1+2=3').forEach(([a,b])=>legacy.put(cx+a*.42,by+2.9+b*.5,cz-8.5,.42,.5,.14,L.wh,L.wh,[1.3,0],9+a*.09));
   for(const s of[-5,5])for(let y=0;y<2;y++)P(cx+s,by+y*.8,cz-9,.8,L.wood,3);
   for(let r=0;r<2;r++)for(const s of[-4.2,0,4.2]){legacy.put(cx+s,by+.95,cz-5.4+r*3.4,2.6,.25,1,L.wood2,L.wood2,null,6+r);for(const q of[-1,1])legacy.put(cx+s+q,by+.4,cz-5.4+r*3.4,.2,.9,.8,L.wood,L.wood,null,6+r);}}}
legacy.u.uFrom.value.set(0,14,0);legacy.u.uSpan.value=2.4;legacy.done();
/* ---------------- likovi ---------------- */
export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export const qa=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)];};
export const qv=(q,v)=>{const[x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];};
// dio: [zglob, dx,dy,dz, sx,sy,sz, boja, emisija]; proporcije su svoje: velika glava, kratke noge, šal
const PIV={b:[0,.62,0],h:[0,1.32,0],lA:[-.42,1.22,0],rA:[.42,1.22,0],lL:[-.17,.62,0],rL:[.17,.62,0]};
export function figure(o){const c=o,p=[['lL',0,-.24,0,.27,.5,.3,c.pants],['rL',0,-.24,0,.27,.5,.3,c.pants],['lL',0,-.53,.05,.3,.18,.42,c.boot],['rL',0,-.53,.05,.3,.18,.42,c.boot],
  ['b',0,.33,0,.66,.68,.42,c.top],['b',0,.08,0,.69,.12,.45,c.belt||c.boot],['b',0,.62,0,.54,.14,.5,c.scarf],['lA',-.04,-.2,0,.22,.5,.26,c.top],['rA',.04,-.2,0,.22,.5,.26,c.top],['lA',-.04,-.5,0,.2,.16,.22,c.skin],['rA',.04,-.5,0,.2,.16,.22,c.skin],
  ['h',0,.36,0,.74,.66,.64,c.skin],['h',-.17,.38,.33,.1,.14,.04,L.bg],['h',.17,.38,.33,.1,.14,.04,L.bg]];
  if(c.hat)p.push(['h',0,.70,0,.98,.08,.9,c.hat],['h',0,.86,0,.74,.28,.66,c.hat],['h',0,.77,0,.77,.09,.69,c.scarf]);else p.push(['h',0,.72,-.02,.8,.18,.7,c.hair],['h',0,.48,-.3,.78,.42,.12,c.hair]);
  if(c.beard)p.push(['h',0,.12,.12,.78,.24,.5,c.beard],['h',0,.2,.34,.3,.05,.04,L.skin]);if(c.bag)p.push(['b',0,.34,-.32,.46,.5,.24,c.bag]);if(c.torch)p.push(['rA',.04,-.62,.2,.09,.5,.09,L.wood],['rA',.04,-.34,.2,.17,.2,.17,L.or,[6,0]]);return p;}
export function drawFig(v,i0,parts,o){ // o:{p,yaw,s,ph,amp,sit,type,wave,bob}
  const s=o.s||1,Y=qa(0,1,0,o.yaw||0),ph=o.ph||0,A=o.amp??.7,sw=Math.sin(ph)*A,by=(o.sit?-.05:Math.abs(Math.cos(ph))*.07*A)+(o.bob||0);const lean=qa(1,0,0,o.lean||0);
  const J={b:lean,h:qm(lean,qm(qa(0,1,0,o.look||0),qa(1,0,0,o.nod||0))),lA:qm(qa(1,0,0,o.type?-1.15+Math.sin(ph*2.3)*.12:-sw),qa(0,0,1,-.08-(o.lift||0))),rA:qm(qa(1,0,0,o.torch?-1.35:o.type?-1.15+Math.sin(ph*2.9+1)*.12:o.wave?-2.7+Math.sin(ph*2)*.25:sw),qa(0,0,1,.08+(o.lift||0))),lL:qa(1,0,0,o.sit?-1.5:sw),rL:qa(1,0,0,o.sit?-1.5:-sw)};
  parts.forEach((p,k)=>{const q=J[p[0]],pv=PIV[p[0]],r=qv(q,[p[1],p[2],p[3]]);const l=qv(Y,[(pv[0]+r[0])*s,(pv[1]+r[1]+by)*s,(pv[2]+r[2])*s]);v.set(i0+k,o.p[0]+l[0],o.p[1]+l[1],o.p[2]+l[2],p[4]*s,p[5]*s,p[6]*s,p[7],p[7],p[8]||[0,.05],o.d||0,qm(Y,q));});return i0+parts.length;}
const pick=(a,i)=>a[Math.floor(rnd(i)*a.length)];
export const NOTCH=figure({skin:L.skin,hair:L.hair,beard:lin('#7a4a2a'),hat:L.dk,top:L.dk2,pants:lin('#2f3f5a'),boot:L.wood,scarf:L.or});
export const CREW=[...Array(80)].map((_,i)=>figure({skin:pick([L.skin,L.skin2,L.skin3],i+.1),hair:pick([L.hair,L.bg2,lin('#c98f3e'),L.red],i+.2),top:pick([L.or,L.te,L.blue,L.cream,L.red,L.leaf],i+.3),pants:pick([L.dk2,L.wood,lin('#2f3f5a')],i+.4),boot:pick([L.wood,L.dk],i+.5),scarf:pick([L.te,L.wh,L.or],i+.6),hat:i%7===3?pick([L.wood2,L.dk],i):null,bag:i%3===0?pick([L.wood,L.te],i+.7):null}));
export const HERO=figure({skin:L.skin3,hair:lin('#3a2418'),top:L.te,pants:L.dk2,boot:L.wood,scarf:L.or,bag:L.wood,torch:1});
export const crowd=new Vox(2600,{dyn:1,bend:1}),actors=new Vox(400,{dyn:1,bend:0}),actorsR=new Vox(60,{dyn:1,scene:room});
/* životinje: originalna rogata "ovca" */
export function beast(v,i,x,y,z,yaw,ph,s,col){const Y=qa(0,1,0,yaw),q=(a,b,c,sx,sy,sz,cc,r)=>{const l=qv(Y,[a*s,b*s,c*s]);v.set(i++,x+l[0],y+l[1],z+l[2],sx*s,sy*s,sz*s,cc,cc,[0,.03],0,r?qm(Y,r):Y);};q(0,.85,0,.9,.75,1.3,col);q(0,1.15,.8,.5,.5,.5,L.dk2);q(-.32,1.45,.8,.14,.3,.14,L.cream);q(.32,1.45,.8,.14,.3,.14,L.cream);for(const[a,b,o]of[[-.28,-.42,0],[.28,-.42,3.1],[-.28,.42,3.1],[.28,.42,0]])q(a,.25,b+Math.sin(ph+o)*.12,.2,.52,.2,L.dk2);return i;}
/* ---------------- roj: isti blokovi grade sve ključne oblike ---------------- */
export const NS=10500;
const mk=()=>({p:new Float32Array(NS*3),s:new Float32Array(NS*3),c:new Float32Array(NS*3),t:new Float32Array(NS*3),e:new Float32Array(NS*2),n:0});
const push=(f,x,y,z,sx,sy,sz,c,t,e)=>{const i=f.n++;if(i>=NS)throw Error('roj');f.p.set([x,y,z],i*3);f.s.set([sx,sy,sz],i*3);f.c.set(c,i*3);f.t.set(t||c,i*3);f.e.set(e||[0,.1],i*2);};
export const F={};
export const H1=[0,14,64];           // mjesto prvog bloka
export const HB=4,HN=14;             // travnati blok: 14³ mikro-voksela
export const heroIdx=[];
{const f=F.hero=mk(),u=HB/HN;for(let x=0;x<HN;x++)for(let y=0;y<HN;y++)for(let z=0;z<HN;z++){if(x>0&&x<HN-1&&y>0&&y<HN-1&&z>0&&z<HN-1)continue;const r=rnd(x*5.1+y*17.3+z*3.7),n=n2(x*.5+z*.7+3,y*.5);const fr=HN-1-y,th=2+Math.floor(rnd(x*3+z*11)*3);let c,e=[0,.05];
  if(fr<th)c=mixc(L.gr3,L.gr2,.25+r*.75);else{c=mixc(L.dirt2,L.dirt,.3+n*.6+r*.3);if(r>.93)c=L.rock;if(r<.045)c=mixc(L.dirt,L.sand,.5);}
  const seam=fr>=th&&[[0,3,3],[0,8,10],[13,4,9],[13,7,2],[4,3,13],[10,6,13],[7,2,0],[3,8,0]].some(q=>Math.hypot(x-q[0],(y-q[1])*1.1,z-q[2])+rnd(x*7+y*13+z*29)*1.5<2.15);if(seam){c=L.or;e=[1.5,.3];}
  const out=fr===0?(r>.6?.10:0):0,j=seam?-.05:(r-.5)*.07;const g=a=>(a-(HN-1)/2)*u;const nx=x===0?-1:x===HN-1?1:0,nz=z===0?-1:z===HN-1?1:0;
  heroIdx.push([x,y,z]);push(f,g(x)+nx*j,g(y)+out,g(z)+nz*j,u*.985,u*(1+out*2),u*.985,c,c,e);}
 f.core=f.n;for(let i=0;i<60;i++){const x=(rnd(i)-.5)*3.7,z=(rnd(i+.3)-.5)*3.7,h=.22+rnd(i+.6)*.5;push(f,x,2+h/2,z,.09,h,.09,L.gr2,L.gr2);}
 for(let i=0;i<5;i++){const x=(rnd(i+5.1)-.5)*3,z=(rnd(i+7.3)-.5)*3;push(f,x,2.35,z,.07,.7,.07,L.gr3,L.gr3);push(f,x,2.76,z,.24,.2,.24,i%2?L.wh:L.or,null,[.3,0]);}}
// brojevi: rasterizovani Space Grotesk → vokseli
function raster(rows,px){const c=document.createElement('canvas');c.width=600;c.height=px*1.4|0;const g=c.getContext('2d',{willReadFrequently:true});g.font=`700 ${px/.7}px "Space Grotesk"`;g.textBaseline='alphabetic';const o=[];
  const W=s=>g.measureText(s).width;const dw=Math.round(W('0'));rows.forEach((row,ri)=>{let x=row.x*dw;for(const ch of row.t){const w=ch==='.'?dw*.40:ch===' '?dw*.12:dw;if(ch!==' '){g.clearRect(0,0,600,c.height);g.fillStyle='#fff';g.fillText(ch,40+(w-W(ch))/2,px*1.12);const d=g.getImageData(0,0,120,c.height).data;for(let b=0;b<c.height;b++)for(let a=0;a<120;a++)if(d[(b*120+a)*4+3]>120)o.push([x+a-40,px*1.12-b-ri*px*1.26,ri]);}x+=w+1;}});return o;}
export const NU=.34;
{const pts=raster([{t:'2.500',x:-1.46},{t:'.000',x:-.42},{t:'.000 $',x:-.42}],18);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of pts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}
 const set=new Set(pts.map(p=>p[0].toFixed(0)+','+p[1].toFixed(0)));const f=F.num=mk();for(const[x,y,ri]of pts){const X=(x-(a+b)/2)*NU,Y=(y-(c+d)/2)*NU;const ed=!(set.has((x+1).toFixed(0)+','+y.toFixed(0))&&set.has((x-1).toFixed(0)+','+y.toFixed(0))&&set.has(x.toFixed(0)+','+(y+1).toFixed(0))&&set.has(x.toFixed(0)+','+(y-1).toFixed(0)));
  for(let z=0;z<(ed?5:1);z++){const r=rnd(x*3+y*7+z);const cc=z===0?mixc(L.or,lin('#ff9d50'),r*.7):mixc(lin('#8a3f0c'),L.or,.15+r*.3);push(f,X,Y,(2-z)*NU+(z===0?r*.05:0),NU*.98,NU*.98,NU*.98,cc,cc,[z===0?.42:.12,.55]);}}
 f.w=(b-a)*NU;f.h=(d-c)*NU;console.log('broj voksela',f.n,f.w,f.h);}
export const SCR={w:9,h:5.6,p:[0,14,46]}; // ekran = prozor u svijet
/* radni prostor (ilustracija, nije rekonstrukcija) */
{const f=F.desk=mk(),[X,Y,Z]=SCR.p,B=(x,y,z,sx,sy,sz,c,t,e)=>push(f,X+x,Y+y,Z+z,sx,sy,sz,c,t,e);const wd=(i)=>mixc(L.wood,L.wood2,rnd(i));
 const fl=-9.4,dt=-4.6; // pod, ploča stola
 for(let x=-9;x<=9;x++)for(let z=-3;z<=12;z++){const e=Math.max(Math.abs(x)/9.5,Math.abs(z-4.5)/8);if(e>1)continue;const rug=Math.hypot(x,(z-7)*1.1)<5.6;B(x,fl-.5-rnd(x*z+x)*.12,z,.97,1,.97,rug?((Math.round(Math.hypot(x,(z-7)*1.1))%2)?L.te:mixc(L.te,L.bg2,.5)):mixc(L.dk2,L.wood,.25+rnd(x+z*9)*.3));if(e>.86)B(x,fl-1.5-rnd(x*3+z)*.6,z,.97,1.2,.97,mixc(L.dk,L.wood,rnd(z*3+x)*.3));}
 for(let x=-14;x<=14;x++)for(let z=0;z<9;z++)B(x*.6,dt,-1.6+z*.6,.59,.42,.59,wd(x*.4+z*13));
 for(const a of[-7.8,7.8])for(const z of[-1.2,2.8])for(let y=0;y<8;y++)B(a,dt-.5-y*.56,z,.5,.56,.5,L.dk2);
 const w2=SCR.w/2,h2=SCR.h/2,s=.3;for(let i=0;i*s<=SCR.w+s*2;i++)for(const q of[-1,1])for(let z=0;z<2;z++)B(-w2-s+i*s+0*s,q*(h2+s/2),-.06-z*s,s*.98,s*.98,s*.98,z?L.dk:L.dk2,null,[0,.5]);
 for(let j=0;j*s<SCR.h;j++)for(const q of[-1,1])for(let z=0;z<2;z++)B(q*(w2+s/2),-h2+s/2+j*s,-.06-z*s,s*.98,s*.98,s*.98,z?L.dk:L.dk2,null,[0,.5]);
 B(w2-.3,-h2-s/2,.12,.16,.1,.08,L.te,null,[5,0]);
 for(let y=0;y<4;y++)for(let x=-1;x<=1;x++)B(x*.45,-h2-.45-y*.3,-.3,.44,.3,.4,L.dk);for(let x=-3;x<=3;x++)for(let z=0;z<3;z++)B(x*.45,dt+.3,-.75+z*.45,.44,.2,.44,L.dk2);
 for(let r=0;r<5;r++)for(let k=0;k<15;k++){const sp=r===4&&k>3&&k<10;const c=sp?L.wh:(rnd(r*15+k)>.93?L.or:(r===2&&k<3)?L.te:L.mu);B(-2.35+k*.336,dt+.36,1.55+r*.336,.29,.2,.29,c,null,rnd(r*15+k)>.93?[1.2,0]:[0,.2]);}for(let x=0;x<9;x++)for(let z=0;z<3;z++)B(-2.35+x*.59,dt+.24,1.7+z*.6,.6,.08,.62,L.dk);
 f.keys=[f.n-27-75,75];
 for(const[a,b]of[[0,0],[.25,0],[0,.27],[.25,.27],[0,.54],[.25,.54]])B(3.4+a,dt+.36,1.9+b,.24,.24,.26,b?L.mu:L.wh,null,[0,.4]);
 for(let x=0;x<4;x++)for(let y=0;y<9;y++)for(let z=0;z<7;z++){if(x>0&&x<3&&y>0&&y<8&&z>0&&z<6)continue;const vent=z===6&&y>4&&x>0&&x<3,led=z===6&&y===2&&x===1;B(6+x*.5,dt+.45+y*.5,-1.2+z*.5,.49,.49,.49,led?L.te:vent?L.bg:mixc(L.dk2,L.mu,.2+rnd(x+y*3+z)*.08),null,led?[5,0]:[0,.3]);}
 for(let y=0;y<8;y++)B(-7.1,dt+.4+y*.42,-.7,.2,.42,.2,L.dk2);for(let k=0;k<5;k++)B(-7.1+k*.4,dt+3.7+k*.12,-.7+k*.1,.4,.18,.2,L.dk2);for(let x=0;x<4;x++)for(let z=0;z<4;z++)B(-5.5+x*.34,dt+3.95,-.85+z*.34,.34,.34,.34,L.or,null,[.5,.3]);B(-5,dt+3.7,-.35,.85,.14,.85,lin('#ffd9a0'),null,[7,0]);
 for(let y=0;y<4;y++)for(let a=0;a<8;a++){const q=a*Math.PI/4;B(5+Math.cos(q)*.33,dt+.35+y*.22,1.8+Math.sin(q)*.33,.24,.22,.24,y===2?L.or:L.wh);}
 for(let k=0;k<4;k++)B(-6.3,dt+.32+k*.22,1.6,1.7-k*.15,.2,1.2,[L.or,L.te,L.cream,L.red][k]);
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)B(x*.6,fl+2.9,6.3+z*.6,.59,.45,.59,L.dk2);for(let x=-2;x<=2;x++)for(let y=0;y<5;y++)B(x*.6,fl+3.6+y*.6,7.9,.59,.59,.4,y===4?L.or:L.dk);for(let y=0;y<4;y++)B(0,fl+.7+y*.55,6.3,.4,.55,.4,L.mu);for(let a=0;a<5;a++)for(let k=1;k<4;k++)B(Math.cos(a*1.257)*k*.55,fl+.25,6.3+Math.sin(a*1.257)*k*.55,.45,.3,.45,L.dk2);
 // biljka i polica
 for(let y=0;y<3;y++)for(const[a,b]of[[0,0],[.5,0],[0,.5],[.5,.5]])B(-8.4+a,fl+.3+y*.5,8+b,.52,.5,.52,L.cream);for(let k=0;k<26;k++){const a=k*2.4,r=.25+rnd(k)*.9;B(-8.15+Math.cos(a)*r,fl+2+rnd(k+.4)*2.4,8.25+Math.sin(a)*r,.42,.42,.42,mixc(L.leaf,L.leaf2,rnd(k)));}
 f.base=f.n;f.dio=[f.n,125];for(let i=0;i<125;i++)B(0,0,0,0,0,0,L.wh);} // rezervisano za dioramu
/* dva sučeljena spomenika */
export const DU={mo:[0,25.2,0],ms:[0,7.2,0]};
{const f=F.duel=mk();const u=.62;word('MOJANG').forEach(([a,b],i)=>{for(let z=0;z<4;z++)push(f,a*u,22.2+b*u,(1.5-z)*u,u*.97,u*.97,u*.97,z?mixc(L.wood,L.dirt,rnd(i+z)):mixc(L.or,L.wood2,rnd(i)*.2),L.gr2,[z?0:.55,.2]);});
 for(let x=-15;x<=15;x++)for(let z=-5;z<=5;z++){const r=Math.hypot(x/15.5,z/5.6);if(r>1)continue;const n=1+Math.floor((1-r)*7*(.6+rnd(x*3+z)*.6));for(let y=0;y<n;y++)if(y===0||y===n-1||r>.55)push(f,x*.8,21.2-y*.8,z*.8,.79,.79,.79,mixc(y>2?L.rock2:L.dirt,L.dirt2,rnd(x+y*3+z*7)*.6),y===0?mixc(L.gr,L.gr2,rnd(x*z+x)):null,rnd(x*9+z+y*5)>.95?[2.5,0]:null);}
 const m=.46;word('MICROSOFT').forEach(([a,b],i)=>{for(let z=0;z<4;z++)push(f,a*m,2.1+b*m,(3.5+1.5-z)*m,m*.97,m*.97,m*.97,z?L.dk2:L.wh,null,[z?0:.12,.6]);});
 for(let k=-4;k<=4;k++){const hh=6+4*(1-Math.abs(k)/4)+((k&1)?1:0);for(let y=0;y<Math.floor(hh*1.4);y++)for(let z=0;z<3;z++)for(let q=0;q<2;q++){if(z===1&&y>0)continue;const w=z===0&&rnd(k*31+y*7+q)>.62;push(f,k*2.45+(q-.5)*1.0,.35+y*.72,-1.2-z*.8,.98,.7,.78,w?L.te:mixc(lin('#2b3f4c'),lin('#51707e'),rnd(k+y)*.6),null,w?[1.7,.9]:[0,.95]);}}}
export const swarm=new Vox(NS,{dyn:1,scene:room,mirror:1});
/* sateliti planete: serveri, mape, video, konzola, telefon */
export const sat=new Vox(1500,{dyn:1,cast:false});
const spr=(rows,col)=>{const r=[];rows.forEach((l,j)=>[...l].forEach((c,i)=>c!=='.'&&r.push([i-(l.length-1)/2,(rows.length-1)/2-j,col[c]])));return r;};
const W1=[L.wh,[.25,.3]],D1=[L.dk2,[0,.5]],T1=[L.te,[1.6,.3]],O1=[L.or,[1.4,.3]],G1=[L.gr,[.25,0]],B1=[L.wat2,[.35,.3]],S1=[L.sand,[.2,0]];const K={m:[L.mu,[.12,.4]],w:W1,d:D1,t:T1,o:O1,g:G1,b:B1,s:S1};
export const ICON={srv:spr(['ddddddddd','dtwwwwtod','ddddddddd','.........','ddddddddd','dtwwwwttd','ddddddddd','.........','ddddddddd','dowwwwttd','ddddddddd'],K),map:spr(['wgggwbbww','wggobbbgw','wggsbbggw','wsssbbggw','wbbbbsogw','wgbbsssgw','wggbbsggw','wwggbbwgw'],K),vid:spr(['ooooooooooo','ooooooooooo','oooowwooooo','oooowwwoooo','oooowwwwooo','oooowwwoooo','oooowwooooo','ooooooooooo','ooooooooooo'],K),pad:spr(['..mmm...mmm..','mmmmmmmmmmmmm','mmdmmmmmmtmmm','mdddmmmmtmomm','mmdmmmmmmdmmm','mmmmmmmmmmmmm','mmmm.....mmmm','mmm.......mmm'],K),tel:spr(['mmmmmm','mbbbbm','mbbobm','mbgbbm','mgggbm','mggggm','mggggm','mmddmm'],K)};
