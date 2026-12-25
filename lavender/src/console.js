// Scena A: originalna prenosiva konzola na stolu + dva originalna kertridža.
import {T,lin,cv,tex} from './engine.js';import {rnd,lerp} from './util.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const A=new T.Scene();A.background=lin('#050709');
export const SC={x:0,y:1.75,z:.60,w:3.72,h:3.348,cw:160,ch:144};export const CELL=SC.w/SC.cw;
/* okruženje: nekoliko mekih svjetlosnih panela, bez HDRI fotografije */
export function env(renderer){const s=new T.Scene();s.background=lin('#07090d');const p=(w,h,c,k,pos)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:lin(c,k),side:T.DoubleSide}));m.position.set(...pos);m.lookAt(0,0,0);s.add(m);};
 p(7,1.4,'#C4B2E8',9,[-3,9,5]);p(1.2,9,'#8fa6c9',6,[-9,0,4]);p(1,7,'#ffb27a',3.2,[9,3,3]);p(4,4,'#8970B4',1.6,[2,-8,8]);p(9,.5,'#dfe6f2',7,[2,6,9]);
 const g=new T.PMREMGenerator(renderer),r=g.fromScene(s,.03).texture;return r;}
const noiseN=(w,k)=>cv(w,w,(g)=>{const h=new Float32Array(w*w);for(let i=0;i<w*w;i++)h[i]=rnd(i*.731+3);const f=h.map((_,i)=>{const x=i%w,y=i/w|0;let s=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)s+=h[((y+a+w)%w)*w+(x+b+w)%w];return s/9;});const d=g.createImageData(w,w);for(let i=0;i<w*w;i++){const x=i%w,y=i/w|0;const dx=f[y*w+(x+1)%w]-f[y*w+(x-1+w)%w],dy=f[((y+1)%w)*w+x]-f[((y-1+w)%w)*w+x];d.data.set([128-dx*k,128-dy*k,255,255],i*4);}g.putImageData(d,0,0);});
const wear=cv(1024,1024,(g,w)=>{g.fillStyle='rgb(0,150,0)';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,${120+rnd(i)*110|0},0,.12)`;const r=8+rnd(i+.4)*60;g.beginPath();g.ellipse(rnd(i+.1)*w,rnd(i+.2)*w,r,r*.6,rnd(i)*3,0,7);g.fill();}
 for(let i=0;i<240;i++){const x=rnd(i+.7)*w,y=rnd(i+.8)*w,a=rnd(i+.9)*6.3,l=10+rnd(i+.35)**3*220;g.strokeStyle=`rgba(0,${rnd(i+.5)>.4?235:70},0,${.2+rnd(i+.6)*.55})`;g.lineWidth=.6+rnd(i+.55)*1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}});
const nT=tex(noiseN(256,300),false,false,[1.4,1.4]),wT=tex(wear,false,false,[.12,.12]);wT.offset.set(.5,.5);
const std=o=>new T.MeshStandardMaterial(o);
export const M={body:std({color:lin('#4a4360'),roughness:.62,metalness:0,normalMap:nT,normalScale:new T.Vector2(.35,.35),roughnessMap:wT}),
 dark:std({color:lin('#14161d'),roughness:.42,normalMap:nT,normalScale:new T.Vector2(.18,.18)}),bezel:std({color:lin('#0c0d13'),roughness:.24}),btn:std({color:lin('#FF7a1c',.42),roughness:.36}),pad:std({color:lin('#171922'),roughness:.5,normalMap:nT,normalScale:new T.Vector2(.25,.25)}),
 gold:std({color:lin('#e0a94c'),roughness:.28,metalness:1}),in:std({color:lin('#07080b'),roughness:.9})};
export const G=new T.Group();A.add(G);
const rr=(s,x,y,w,h,r,ccw)=>{const X=x-w/2,Y=y-h/2;s.moveTo(X+r,Y);s.lineTo(X+w-r,Y);s.absarc(X+w-r,Y+r,r,-Math.PI/2,0);s.lineTo(X+w,Y+h-r);s.absarc(X+w-r,Y+h-r,r,0,Math.PI/2);s.lineTo(X+r,Y+h);s.absarc(X+r,Y+h-r,r,Math.PI/2,Math.PI);s.lineTo(X,Y+r);s.absarc(X+r,Y+r,r,Math.PI,Math.PI*1.5);return s;};
const mesh=(g,m,p=[0,0,0],r)=>{const o=new T.Mesh(g,m);o.position.set(...p);r&&o.rotation.set(...r);o.castShadow=o.receiveShadow=true;return o;};
export const SPK=[.95,-3.15];
{const bodyW=5,bodyH=9.1,s=rr(new T.Shape(),0,0,bodyW,bodyH,.72);
 // prave rupe zvučnika, izrezane u ploči
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i+j*.5,y=j*.866;if(Math.hypot(x,y)>3.15)continue;const h=new T.Path();h.absarc(SPK[0]+x*.27,SPK[1]+y*.27,.082,0,Math.PI*2,true);s.holes.push(h);}
 const win=rr(new T.Path(),SC.x,SC.y,4.2,3.86,.2);s.holes.push(win);
 G.add(mesh(new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelThickness:.05,bevelSize:.035,bevelOffset:-.035,bevelSegments:4,curveSegments:14}),M.body,[0,0,.30]));
 G.add(mesh(new RoundedBoxGeometry(bodyW-.02,bodyH-.02,.86,6,.36),M.body,[0,0,-.12]));
 G.add(mesh(new T.BoxGeometry(2.6,2.6,.02),M.in,[SPK[0],SPK[1],.33]));
 // okvir ekrana
 const b=rr(new T.Shape(),SC.x,SC.y,4.18,3.84,.19);b.holes.push(rr(new T.Path(),SC.x,SC.y,SC.w,SC.h,.05));G.add(mesh(new T.ExtrudeGeometry(b,{depth:.06,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2,bevelOffset:-.02}),M.bezel,[0,0,.575]));
 // kružna komanda (originalni oblik) i dva kosa dugmeta
 G.add(mesh(new T.CylinderGeometry(.98,.98,.08,64),M.dark,[-1.25,-1.55,.69],[Math.PI/2,0,0]));const pad=mesh(new T.CylinderGeometry(.8,.86,.2,64),M.pad,[-1.25,-1.55,.78],[Math.PI/2,0,0]);G.add(pad);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;G.add(mesh(new RoundedBoxGeometry(.12,.3,.05,3,.025),M.body,[-1.25+Math.cos(a)*.55,-1.55+Math.sin(a)*.55,.885],[0,0,a+Math.PI/2]));}
 G.add(mesh(new T.SphereGeometry(.2,32,16),M.dark,[-1.25,-1.55,.75]));
 for(const[x,y]of[[1.02,-1.72],[1.72,-1.28]])G.add(mesh(new T.CapsuleGeometry(.25,.32,12,28),M.btn,[x,y,.66],[0,0,-.42]));
 for(const x of[-1.7,-1.05])G.add(mesh(new T.CapsuleGeometry(.075,.32,8,16),M.dark,[x,-3.2,.67],[0,0,1.2]));
 // vijci, spoj kućišta
 for(const[x,y]of[[-2.08,4.12],[2.08,4.12],[-2.08,-4.12],[2.08,-4.12]]){G.add(mesh(new T.CylinderGeometry(.09,.09,.03,24),M.dark,[x,y,.695],[Math.PI/2,0,0]));}
 }
export const sw=mesh(new RoundedBoxGeometry(.24,.62,.3,4,.06),M.btn,[2.5,-.1,.1]);G.add(sw);
/* ekran 160×144 */
export const sc=cv(SC.cw,SC.ch);export const sg=sc.getContext('2d',{willReadFrequently:true});const sT=new T.CanvasTexture(sc);sT.colorSpace=T.SRGBColorSpace;sT.magFilter=sT.minFilter=T.NearestFilter;sT.generateMipmaps=false;
export const scrM=new T.ShaderMaterial({uniforms:{c:{value:sT},k:{value:0},g:{value:0},n:{value:new T.Vector2(SC.cw,SC.ch)},r:{value:.02}},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;varying vec3 w;uniform sampler2D c;uniform vec2 n;uniform float k,g,r;void main(){vec2 q=v*n,f=fract(q),fw=fwidth(q);vec2 uv2=(floor(q)+clamp(f/fw,0.,.5)+clamp((f-1.)/fw+.5,0.,.5))/n;vec3 s=texture2D(c,(floor(q)+.5)/n).rgb;
 vec2 e=smoothstep(vec2(0.),vec2(.10)+fw,f)*smoothstep(vec2(0.),vec2(.10)+fw,1.-f);float grid=mix(1.,e.x*e.y,clamp(.55-max(fw.x,fw.y)*1.1,0.,.55)+g*.45);s*=grid;vec2 d=v-.5;s*=1.-dot(d,d)*.7;
 float sh=smoothstep(.10,.0,abs(v.x*.8+v.y*.6-1.02))*.016+smoothstep(.02,.0,abs(v.x*.8+v.y*.6-.84))*.01;gl_FragColor=vec4(s*k+vec3(.75,.8,1.)*sh*r*50.*.6+vec3(.003,.0035,.006),1.);}`});
const scr=new T.Mesh(new T.PlaneGeometry(SC.w,SC.h),scrM);scr.position.set(SC.x,SC.y,SC.z);G.add(scr);
export const flushScreen=()=>{sT.needsUpdate=true;};
/* sto */
const wood=cv(1024,1024,(g,w)=>{g.fillStyle='#1b1a20';g.fillRect(0,0,w,w);for(let i=0;i<1500;i++){const y=rnd(i)*w;g.strokeStyle=`rgba(${rnd(i+.2)>.5?'70,62,72':'6,6,9'},${.05+rnd(i+.3)*.12})`;g.lineWidth=.5+rnd(i+.4)*2.4;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=64)g.lineTo(x,y+Math.sin(x*.0061*(1+(i%3))+i*.02)*7);g.stroke();}});
const wR=cv(512,512,(g,w)=>{g.fillStyle='rgb(0,125,0)';g.fillRect(0,0,w,w);for(let i=0;i<500;i++){g.fillStyle=`rgba(0,${70+rnd(i)*150|0},0,.12)`;g.beginPath();g.ellipse(rnd(i+.1)*w,rnd(i+.2)*w,50*rnd(i+.3)+6,8*rnd(i+.5)+2,0,0,7);g.fill();}});
const table=new T.Mesh(new T.PlaneGeometry(60,60),std({map:tex(wood,false,true,[5,5]),roughnessMap:tex(wR,false,false,[6,6]),roughness:.95,color:lin('#8d86a0')}));table.position.z=-.56;table.receiveShadow=true;A.add(table);
const ao=new T.Mesh(new T.PlaneGeometry(9,13.4),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(cv(256,384,(g,w,h)=>{g.filter='blur(16px)';g.fillStyle='rgba(0,0,0,.95)';g.beginPath();g.roundRect(w*.24,h*.17,w*.52,h*.66,24);g.fill();}))}));ao.position.z=-.55;A.add(ao);
/* kertridž: originalan oblik, izloženi zlatni kontakti */
export const PIN={n:12,w:.17,s:.235,h:.62,y:-1.62};
export function cart(col,emb){const g=new T.Group(),w=3.3,h=3.1,s=new T.Shape();const a=w/2,b=h/2,c=.34;s.moveTo(-a+.12,-b);s.lineTo(a-.12,-b);s.lineTo(a,-b+.12);s.lineTo(a,b-c);s.lineTo(a-c,b);s.lineTo(-a+.15,b);s.lineTo(-a,b-.15);s.lineTo(-a,-b+.12);s.closePath();
 const m=std({color:lin(col),roughness:.5,normalMap:nT,normalScale:new T.Vector2(.25,.25),roughnessMap:wT}),m2=std({color:lin(col,.45),roughness:.6});
 const e=new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:4});e.translate(0,0,-.18);g.add(mesh(e,m,[0,.25,0]));
 for(let i=0;i<6;i++)g.add(mesh(new RoundedBoxGeometry(2.3,.055,.07,2,.02),m2,[-.2,1.62-i*.095,.235]));
 const lab=cv(256,176,(q,W,H)=>{q.fillStyle='#15121d';q.fillRect(0,0,W,H);emb(q,W,H);});g.add(mesh(new RoundedBoxGeometry(2.62,1.72,.03,3,.014),m2,[0,-.02,.232]));const l=mesh(new T.PlaneGeometry(2.5,1.6),std({map:tex(lab,true),roughness:.42}),[0,-.02,.252]);l.castShadow=false;g.add(l);
 g.add(mesh(new T.BoxGeometry(3,.72,.1),std({color:lin('#16261f'),roughness:.55}),[0,PIN.y,.0]));for(let i=0;i<PIN.n;i++)g.add(mesh(new RoundedBoxGeometry(PIN.w,PIN.h,.03,2,.012),M.gold,[(i-(PIN.n-1)/2)*PIN.s,PIN.y+.0,.06]));return g;}
const px=(g,W,H,rows,c)=>{const u=8,ox=W/2-rows[0].length*u/2,oy=H/2-rows.length*u/2;rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(c[k]){g.fillStyle=c[k];g.fillRect(ox+i*u,oy+j*u,u,u);}}));for(let i=0;i<W;i+=8){g.fillStyle=c.a;g.globalAlpha=.25;g.fillRect(i,H-14,5,5);g.fillRect(i,9,5,5);g.globalAlpha=1;}};
// apstraktni znakovi: iskra i list, bez likova
export const mkRed=()=>cart('#9c1f2a',(g,W,H)=>px(g,W,H,['....a....','....a....','...aba...','..abbba..','aabbcbbaa','..abbba..','...aba...','....a....','....a....'],{a:'#e2504f',b:'#ff9a6b',c:'#fff0d8'}));
export const mkGreen=()=>cart('#1f6b41',(g,W,H)=>px(g,W,H,['......aaa','....aabba','...abbcba','..abbcbba','.abbcbba.','.abcbba..','.acbba...','.caaa....','c........'],{a:'#3fae6c',b:'#8fe0a0',c:'#e8ffe2'}));
export const c1=mkRed(),c2=mkGreen();c1.position.set(-4.15,-2.6,-.34);c1.rotation.z=.42;c2.position.set(4.05,3.4,-.34);c2.rotation.z=-.5;A.add(c1,c2);
/* svjetla */
export const key=new T.SpotLight('#cfd8ff',0,60,.42,.8,1.6);key.position.set(-7,8,12);key.target.position.set(0,0,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.camera.near=4;key.shadow.camera.far=30;A.add(key,key.target);
export const glow=new T.PointLight('#a893d2',0,16,1.7);glow.position.set(0,1.75,2.4);A.add(glow);export const spk=new T.PointLight('#a893d2',0,4,2);spk.position.set(SPK[0],SPK[1],.45);A.add(spk);export const warm=new T.PointLight('#ffb27a',0,40,1.5);warm.position.set(8,7,7);A.add(warm);
