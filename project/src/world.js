// Originalni 3D svijet: stadion, lopta→paket morf, kartice, igrači. Bez eksternih modela i tekstura.
import * as T from 'three';
import {C,clamp,lerp,rnd,P,out,io,back,smooth} from './util.js';
export const W=1080,H=1920;
export const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
export const scene=new T.Scene();scene.background=new T.Color('#0B1014');scene.fog=new T.Fog('#0B1014',90,330);
export const cam=new T.PerspectiveCamera(50,W/H,.5,900);scene.add(cam);
export const rig=new T.Group();cam.add(rig);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x;};

/* ---- teren ---- */
const pitchTex=cv(1360,2100,(g,w,h)=>{
  for(let i=0;i<14;i++){g.fillStyle=i%2?'#17523f':'#1d6249';g.fillRect(0,i*h/14,w,h/14);}
  for(let i=0;i<26000;i++){g.fillStyle=`rgba(${rnd(i)>.5?'255,255,255':'0,0,0'},.045)`;g.fillRect(rnd(i+.3)*w,rnd(i+.7)*h,2,6);}
  g.strokeStyle='rgba(245,246,244,.85)';g.lineWidth=8;const s=20;
  g.strokeRect(20,20,w-40,h-40);g.beginPath();g.moveTo(20,h/2);g.lineTo(w-20,h/2);g.stroke();
  g.beginPath();g.arc(w/2,h/2,9.15*s,0,7);g.stroke();g.fillStyle='#F5F6F4';g.beginPath();g.arc(w/2,h/2,9,0,7);g.fill();
  for(const d of[0,1]){g.save();if(d){g.translate(w,h);g.rotate(Math.PI);}
    g.strokeRect(w/2-20.15*s,20,40.3*s,16.5*s);g.strokeRect(w/2-9.16*s,20,18.32*s,5.5*s);
    g.beginPath();g.arc(w/2,20+11*s,7,0,7);g.fill();
    g.beginPath();g.arc(w/2,20+11*s,9.15*s,Math.PI*.205,Math.PI*.795);g.stroke();g.restore();}
});
const pitch=new T.Mesh(new T.PlaneGeometry(68,105),new T.MeshStandardMaterial({map:pitchTex,roughness:.9}));pitch.rotation.x=-Math.PI/2;scene.add(pitch);
const apron=new T.Mesh(new T.PlaneGeometry(130,170),new T.MeshStandardMaterial({color:'#0f2a24',roughness:1}));apron.rotation.x=-Math.PI/2;apron.position.y=-.1;scene.add(apron);
/* ---- tribine ---- */
const crowdTex=cv(2048,512,(g,w,h)=>{g.fillStyle='#0a1116';g.fillRect(0,0,w,h);
  for(let r=0;r<30;r++){for(let x=0;x<250;x++){const n=r*251+x;if(rnd(n)<.14)continue;const c=rnd(n+.5);
    g.fillStyle=c<.12?'#FF8528':c<.2?'#40C9B1':c<.5?'#5b6871':'#2c3840';g.globalAlpha=.35+.6*rnd(n+.2);g.beginPath();g.arc(x*8.2+4+rnd(n)*3,r*17+8,3.6,0,7);g.fill();g.fillRect(x*8.2+1+rnd(n)*3,r*17+11,7,6);}}
  g.globalAlpha=1;g.fillStyle='#1b252c';for(let r=0;r<3;r++)g.fillRect(0,r*170+160,w,8);});
crowdTex.wrapS=T.RepeatWrapping;
const crowdMat=new T.MeshBasicMaterial({map:crowdTex,fog:true});
function stand(w,x,z,ry){const g=new T.Group();const m=new T.Mesh(new T.PlaneGeometry(w,40),crowdMat);m.rotation.x=-.95;m.position.set(0,15,-13);g.add(m);
  const b=new T.Mesh(new T.BoxGeometry(w,3,1),new T.MeshStandardMaterial({color:'#151D23'}));b.position.set(0,1.4,4);g.add(b);
  const r=new T.Mesh(new T.BoxGeometry(w,1.2,16),new T.MeshStandardMaterial({color:'#0d1418'}));r.position.set(0,34,-24);r.rotation.x=.12;g.add(r);
  const l=new T.Mesh(new T.BoxGeometry(w,.35,.35),new T.MeshBasicMaterial({color:C.or}));l.position.set(0,33.2,-16);g.add(l);
  g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);}
stand(120,0,-66,0);stand(150,-48,0,Math.PI/2);stand(150,48,0,-Math.PI/2);
/* ---- reflektori ---- */
const glowTex=cv(256,256,(g)=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,240,220,.75)');r.addColorStop(.35,'rgba(255,190,130,.2)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,256,256);});
const lampTex=cv(256,160,(g,w,h)=>{g.fillStyle='#10171c';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<7;x++){const r=g.createRadialGradient(x*35+23,y*37+24,0,x*35+23,y*37+24,16);r.addColorStop(0,'#fff');r.addColorStop(.6,'#fff1df');r.addColorStop(1,'#10171c');g.fillStyle=r;g.fillRect(x*35+6,y*37+7,34,34);}});
const towers=[];for(const[x,y,z,s]of[[-25,47,-88,1],[25,47,-88,1],[-47,46,-34,.8],[47,46,-34,.8]]){
  const m=new T.Mesh(new T.PlaneGeometry(15*s,9*s),new T.MeshBasicMaterial({map:lampTex,fog:false}));m.position.set(x,y,z);m.lookAt(0,4,55);
  const g=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));g.position.set(x,y,z).addScaledVector(new T.Vector3(0,0,1),2);g.scale.setScalar(62*s);
  const p=new T.Mesh(new T.BoxGeometry(1.3,y,1.3),new T.MeshStandardMaterial({color:'#222d35'}));p.position.set(x,y/2-3,z-1);
  scene.add(m,g,p);towers.push({m,g,s});}
const hemi=new T.HemisphereLight('#c9dcea','#16302a',1),key=new T.DirectionalLight('#fff0df',2),rim=new T.DirectionalLight('#40C9B1',.8);
key.position.set(20,60,30);rim.position.set(-40,30,-60);scene.add(hemi,key,rim);
/* prašina u svjetlu */
const dustN=260,dp=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dp[i*3]=(rnd(i)-.5)*70;dp[i*3+1]=rnd(i+.4)*45;dp[i*3+2]=(rnd(i+.8)-.5)*110;}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
export const dust=new T.Points(dg,new T.PointsMaterial({size:.5,map:glowTex,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));scene.add(dust);
export function lights(k,ts=[1,1,1,1]){hemi.intensity=.15+.95*k;key.intensity=.15+2.1*k;rim.intensity=.25+.7*k;crowdMat.color.setScalar(.16+.75*k);dust.material.opacity=.35*k;
  towers.forEach((o,i)=>{const v=ts[i]*Math.min(1,k*1.5);o.m.material.color.setScalar(.06+v);o.g.material.opacity=v*.85;o.g.scale.setScalar(62*o.s*(.6+.4*v));});}

/* ---- lopta → paket ---- */
const f=(1+Math.sqrt(5))/2,nr=[];
for(const a of[1,-1])for(const b of[1,-1])nr.push([0,a,b*f],[a,b*f,0],[b*f,0,a]);
for(const a of[1,-1])for(const b of[1,-1]){for(const c of[1,-1])nr.push([a,b,c]);nr.push([a/f,0,b*f],[0,a*f,b/f],[a*f,b/f,0]);}
const normals=nr.map(v=>new T.Vector3(...v).normalize());
export const packTex=cv(736,1056,(g,w,h)=>{let l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,'#1d2830');l.addColorStop(.5,'#0f161b');l.addColorStop(1,'#1a242b');g.fillStyle=l;g.fillRect(0,0,w,h);
  g.save();g.translate(w/2,h*.47);for(let i=0;i<11;i++){g.rotate(Math.PI*2/11);g.fillStyle=i%2?'rgba(255,133,40,.95)':'rgba(255,133,40,.35)';g.beginPath();g.moveTo(0,0);g.lineTo(60,-900);g.lineTo(-60,-900);g.fill();}g.restore();
  g.fillStyle='#0B1014';g.beginPath();g.arc(w/2,h*.47,250,0,7);g.fill();g.lineWidth=10;g.strokeStyle='#FF8528';g.stroke();
  const pent=(r,o)=>{g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.4+o;g.lineTo(w/2+Math.cos(a)*r,h*.47+Math.sin(a)*r);}g.closePath();};
  g.fillStyle='#F5F6F4';pent(95,0);g.fill();g.lineWidth=9;g.strokeStyle='#F5F6F4';for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.4;g.beginPath();g.moveTo(w/2+Math.cos(a)*95,h*.47+Math.sin(a)*95);g.lineTo(w/2+Math.cos(a)*200,h*.47+Math.sin(a)*200);g.stroke();}
  g.fillStyle='#FF8528';g.fillRect(0,h*.79,w,h*.13);g.fillStyle='#0B1014';g.font='800 76px Sora';g.textAlign='center';g.textBaseline='middle';g.fillText('PAKET IGRAČA',w/2,h*.857);
  for(const y of[0,h-50]){g.fillStyle='#A9B4BE';g.fillRect(0,y,w,50);for(let x=0;x<w;x+=16){g.fillStyle='rgba(11,16,20,.45)';g.fillRect(x,y,7,50);}}});
const packVS=`uniform float m,R;uniform vec3 S;varying vec3 vD,vN,vP;varying vec2 vU;varying float vY,vF;void main(){vec3 d=normalize(position);vD=d;vU=vec2(position.x+.5,position.y+.5);vY=position.y;vF=normal.z;
 float bulge=(1.-pow(abs(position.x*2.),2.))*(1.-pow(abs(position.y*2.),4.));vec3 b=position*S;b.z*=1.+bulge*1.3;vec3 p=mix(d*R,b,m);vec3 bn=normalize(normal+vec3(position.x*.9,position.y*.35,0.)*step(.5,abs(normal.z)));vN=normalize(mat3(modelViewMatrix)*mix(d,bn,m));vec4 q=modelViewMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*q;}`;
const packFS=`uniform float m,cut,part,glow,sheen,dim;uniform vec3 N[32];uniform sampler2D map;varying vec3 vD,vN,vP;varying vec2 vU;varying float vY,vF;
 void main(){if(m>.99){if(part>.5&&vY<cut)discard;if(part<.5&&vY>cut)discard;}
 float a=-9.,b=-9.;int id=0;for(int i=0;i<32;i++){float h=i<12?.9393:.9149;float x=dot(vD,N[i])/h;if(x>a){b=a;a=x;id=i;}else if(x>b)b=x;}
 vec3 ball=id<12?vec3(.035,.05,.065):vec3(.9,.91,.9);float seam=smoothstep(.0,.022,a-b);ball=mix(id<12?vec3(1.,.36,.07):vec3(.12,.15,.17),ball,seam);
 vec3 pk=abs(vF)>.5?texture2D(map,vF>0.?vU:vec2(1.-vU.x,vU.y)).rgb:vec3(.35,.12,.02);
 vec3 c=mix(ball,pk,smoothstep(.35,.85,m));vec3 n=normalize(vN),v=normalize(-vP);
 float kd=max(dot(n,normalize(vec3(.45,.8,.65))),0.),rm=pow(1.-max(dot(n,v),0.),2.5);vec3 hv=normalize(normalize(vec3(.45,.8,.65))+v);float sp=pow(max(dot(n,hv),0.),48.);
 vec3 o=c*(.16+1.05*kd)+rm*mix(vec3(.05,.58,.44),vec3(1.,.3,.05),step(0.,n.x))*.8+sp*.5;
 float sh=smoothstep(.13,.0,abs(vU.x+vU.y*.45-sheen));o+=sh*m*.35*vec3(1.,.85,.7);
 o+=glow*vec3(1.,.47,.26)*smoothstep(.16,.0,abs(vY-cut))*1.35;
 gl_FragColor=vec4(o*dim,1.);
 #include <colorspace_fragment>
 }`;
const pg=new T.BoxGeometry(1,1,1,26,26,26);
const mk=part=>new T.Mesh(pg,new T.ShaderMaterial({vertexShader:packVS,fragmentShader:packFS,uniforms:{m:{value:0},R:{value:1.9},S:{value:new T.Vector3(4.6,6.6,.55)},cut:{value:9},part:{value:part},glow:{value:0},sheen:{value:-1},dim:{value:1},N:{value:normals},map:{value:packTex}}}));
export const pack=new T.Group(),body=mk(0),strip=mk(1);pack.add(body,strip);rig.add(pack);
export function setPack(o){pack.visible=o.v!==false;if(!pack.visible)return;pack.position.set(o.x||0,o.y||0,-20+(o.z||0));pack.rotation.set(o.rx||0,o.ry||0,o.rz||0);pack.scale.setScalar(o.s??1);
  const tear=o.tear||0;for(const b of[body,strip]){const u=b.material.uniforms;u.m.value=o.m??1;u.cut.value=o.cut??.4;u.glow.value=o.glow||0;u.sheen.value=o.sheen??-1;u.dim.value=o.dim??1;}
  strip.visible=(o.m??1)>.99&&tear<1;strip.position.set(tear*3.2,tear*2.4-tear*tear*1.2,tear*2);strip.rotation.set(tear*1.5,tear*.6,-tear*1.9);if((o.m??1)<=.99){body.material.uniforms.cut.value=9;}}
export const flare=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,transparent:true,color:'#e89a80'}));rig.add(flare);

/* ---- kartice (izmišljeni igrači: samo pozicija + ocjena) ---- */
const shapePts=g=>{g.moveTo(-.5,.40);g.lineTo(-.36,.5);g.lineTo(-.1,.465);g.lineTo(0,.5);g.lineTo(.1,.465);g.lineTo(.36,.5);g.lineTo(.5,.40);g.lineTo(.5,-.36);g.lineTo(0,-.5);g.lineTo(-.5,-.36);g.closePath();};
const shp=new T.Shape();shapePts(shp);const CW=10.6,CH=14.8;
const fg=new T.ShapeGeometry(shp);{const p=fg.attributes.position,u=fg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+.5,p.getY(i)+.5);}fg.scale(CW,CH,1);
const eg=new T.ExtrudeGeometry(shp,{depth:.045,bevelEnabled:false});eg.translate(0,0,-.0225);eg.scale(CW,CH,14);
export function cardArt(g,w,h,o){const px=(x,y)=>[(x+.5)*w,(.5-y)*h];const path=(k)=>{g.beginPath();shapePts({moveTo:(x,y)=>g.moveTo(...px(x*k,y*k)),lineTo:(x,y)=>g.lineTo(...px(x*k,y*k)),closePath:()=>g.closePath()});};
  const col=o.te?['#7fe6d3','#40C9B1','#0f5c50']:['#FFC08a','#FF8528','#8a3c08'];
  let l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,col[0]);l.addColorStop(.45,col[1]);l.addColorStop(1,col[2]);g.fillStyle=l;path(1);g.fill();
  l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#1c272f');l.addColorStop(1,'#0B1014');g.fillStyle=l;path(.945);g.fill();
  g.save();path(.945);g.clip();g.globalAlpha=.22;g.fillStyle=col[1];for(let i=0;i<9;i++){g.save();g.translate(w*.62,h*.36);g.rotate(i*Math.PI*2/9+.2);g.beginPath();g.moveTo(0,0);g.lineTo(w*.07,-h);g.lineTo(-w*.07,-h);g.fill();g.restore();}g.globalAlpha=1;
  // silueta
  const cx=w*.6,by=h*.665;l=g.createLinearGradient(0,h*.2,0,by);l.addColorStop(0,'#F5F6F4');l.addColorStop(1,col[1]);g.fillStyle=l;
  g.beginPath();g.ellipse(cx,h*.27,w*.092,h*.078,0,0,7);g.fill();g.fillRect(cx-w*.045,h*.32,w*.09,h*.06);
  g.beginPath();g.moveTo(cx-w*.29,by);g.bezierCurveTo(cx-w*.28,h*.41,cx-w*.2,h*.395,cx-w*.06,h*.37);g.lineTo(cx+w*.06,h*.37);g.bezierCurveTo(cx+w*.2,h*.395,cx+w*.28,h*.41,cx+w*.29,by);g.fill();
  g.fillStyle='#0B1014';g.font=`700 ${w*.17}px "Space Grotesk"`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.n,cx,h*.535);g.restore();
  g.fillStyle=col[1];g.fillRect(w*.09,by,w*.82,h*.006);
  g.textAlign='center';g.fillStyle='#F5F6F4';g.font=`700 ${w*.23}px "Space Grotesk"`;g.fillText(o.r,w*.22,h*.205);g.fillStyle=col[0];g.font=`700 ${w*.12}px "Space Grotesk"`;g.fillText(o.p,w*.22,h*.325);
  g.fillStyle='#F5F6F4';g.font=`800 ${w*.105}px Sora`;g.fillText('IGRAČ '+o.n,w*.5,h*.745);}
const cVS=`varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vN=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);vP=q.xyz;gl_Position=projectionMatrix*q;}`;
const cFS=`uniform sampler2D map;uniform float sheen,dim,flash,a;uniform vec3 tint;varying vec2 vU;varying vec3 vN,vP;void main(){vec3 c=texture2D(map,vU).rgb;float s=smoothstep(.16,0.,abs(vU.x+vU.y*.5-sheen));c+=s*.4;c=mix(c*dim,vec3(1.,.55,.25)*1.3,flash);c=mix(c,tint*dot(c,vec3(.33))*2.,0.);gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 }`;
const defs=[['GK',84],['LB',81],['CB',86],['CB',85],['RB',82],['CM',87],['CDM',83],['CM',88],['LW',86],['ST',91],['RW',89]];
export const slots=[[0,21],[-19.5,3],[-6.6,6],[6.6,6],[19.5,3],[-14.5,-11],[0,-8],[14.5,-11],[-15.5,-25],[0,-28],[15.5,-25]];
const backTex=cv(368,528,(g,w,h)=>{g.fillStyle='#151D23';g.fillRect(0,0,w,h);g.fillStyle='#c9601a';g.save();g.translate(w/2,h/2);for(let i=0;i<5;i++){g.rotate(Math.PI*.4);g.fillRect(-7,-h,14,h);}g.beginPath();for(let i=0;i<5;i++)g.lineTo(Math.cos(i*1.2566-1.57)*90,Math.sin(i*1.2566-1.57)*90);g.fill();g.restore();});
function makeCard(o){const g=new T.Group();const u={sheen:{value:-1},dim:{value:1},flash:{value:0},a:{value:1},tint:{value:new T.Color(1,1,1)}};
  const mat=m=>new T.ShaderMaterial({vertexShader:cVS,fragmentShader:cFS,uniforms:{...u,map:{value:m}}});
  const tx=cv(368,528,(c,w,h)=>cardArt(c,w,h,o));const fr=new T.Mesh(fg,mat(tx));fr.position.z=.34;const bk=new T.Mesh(fg,mat(backTex));bk.rotation.y=Math.PI;bk.position.z=-.34;
  const e=new T.Mesh(eg,new T.MeshBasicMaterial({color:o.te?C.te:C.or}));g.add(fr,bk,e);g.u=u;g.edge=e;g.front=fr;g.visible=false;return g;}
export const cards=defs.map(([p,r],i)=>{const c=makeCard({p,r,n:[1,3,4,5,2,8,6,10,11,9,7][i]});scene.add(c);return c;});
export const tealTex=defs.map(([p,r],i)=>cv(368,528,(c,w,h)=>cardArt(c,w,h,{p,r,n:[1,3,4,5,2,8,6,10,11,9,7][i],te:1})));
export const origTex=cards.map(c=>c.front.material.uniforms.map.value);
/* kartice koje izlijeću iz paketa */
export const fly=[0,1,2,3,4,5,6].map(i=>{const c=makeCard({p:defs[(i*3+1)%11][0],r:defs[(i*3+1)%11][1],n:[7,10,9,4,8,11,6][i],te:i%3==1});rig.add(c);return c;});
/* prazno mjesto */
const slotTex=cv(368,528,(g,w,h)=>{const pts=[];shapePts({moveTo:(x,y)=>pts.push([x,y]),lineTo:(x,y)=>pts.push([x,y]),closePath(){}});g.beginPath();pts.forEach(([x,y])=>g.lineTo((x*.95+.5)*w,(.5-y*.95)*h));g.closePath();g.fillStyle='rgba(245,246,244,.09)';g.fill();g.lineWidth=11;g.setLineDash([34,18]);g.strokeStyle='#fff';g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.font='700 210px "Space Grotesk"';g.textAlign='center';g.textBaseline='middle';g.fillText('?',w/2,h*.5);});
const slotTexP=cv(368,528,(g,w,h)=>{const pts=[];shapePts({moveTo:(x,y)=>pts.push([x,y]),lineTo:(x,y)=>pts.push([x,y]),closePath(){}});g.beginPath();pts.forEach(([x,y])=>g.lineTo((x*.95+.5)*w,(.5-y*.95)*h));g.closePath();g.fillStyle='rgba(245,246,244,.07)';g.fill();g.lineWidth=9;g.setLineDash([34,18]);g.strokeStyle='#fff';g.stroke();});
export const TILT=-.62;
export const slotM=slots.map(([x,z],i)=>{const m=new T.Mesh(new T.PlaneGeometry(CW,CH),new T.MeshBasicMaterial({map:i==9?slotTex:slotTexP,transparent:true,depthWrite:false,fog:false,color:i==9?C.or:'#F5F6F4'}));m.position.set(x,7,z);m.rotation.x=TILT;m.visible=false;scene.add(m);return m;});
export const slotPos=i=>new T.Vector3(slots[i][0],7.2,slots[i][1]);

/* ---- igrači (stilizovane figure) ---- */
const cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);const G={t:cap(.42,.75),a:cap(.13,.62),th:cap(.19,.55),sh:cap(.14,.6),h:new T.SphereGeometry(.3,14,12),f:new T.BoxGeometry(.22,.16,.5)};
function player(col,sk){const M=c=>new T.MeshStandardMaterial({color:c,roughness:.65}),mc=M(col),ms=M(sk),md=M('#F5F6F4'),mb=M('#0B1014');const g=new T.Group();
  const t=new T.Mesh(G.t,mc);t.position.y=2.05;t.scale.set(1,1,.72);const h=new T.Mesh(G.h,ms);h.position.y=3.05;const s=new T.Mesh(new T.CylinderGeometry(.47,.56,.62,16),md);s.position.y=1.42;s.scale.z=.86;g.add(t,h,s);const L=[];
  for(const sd of[-1,1]){const hip=new T.Group();hip.position.set(.23*sd,1.42,0);const th=new T.Mesh(G.th,ms);th.position.y=-.34;const kn=new T.Group();kn.position.y=-.7;const sh=new T.Mesh(G.sh,mc);sh.position.y=-.34;const ft=new T.Mesh(G.f,mb);ft.position.set(0,-.72,-.12);kn.add(sh,ft);hip.add(th,kn);
    const ar=new T.Group();ar.position.set(.52*sd,2.5,0);const u=new T.Mesh(G.a,mc);u.position.y=-.3;const el=new T.Group();el.position.y=-.62;const lo=new T.Mesh(G.a,ms);lo.position.y=-.25;lo.scale.y=.75;el.add(lo);ar.add(u,el);g.add(hip,ar);L.push({hip,kn,ar,el,sd});}
  g.pose=(ph)=>{for(const l of L){const a=ph+(l.sd>0?Math.PI:0);l.hip.rotation.x=Math.sin(a)*.95;l.kn.rotation.x=-(.35+Math.max(0,Math.cos(a))*1.25);l.ar.rotation.x=-Math.sin(a)*.85;l.ar.rotation.z=l.sd*.16;l.el.rotation.x=1.25;}t.rotation.x=-.16;g.position.y=Math.abs(Math.cos(ph))*.16;};
  g.scale.setScalar(1.5);g.visible=false;scene.add(g);return g;}
export const squad=[['#FF8528','#8d5a3b'],['#40C9B1','#d9a57f'],['#FF8528','#e3b48f'],['#40C9B1','#70442b'],['#FF8528','#70442b'],['#40C9B1','#e3b48f']].map(a=>player(...a));
export const ball=new T.Mesh(pg,body.material.clone());ball.material.uniforms.R.value=.75;ball.material.uniforms.N.value=normals;ball.material.uniforms.map.value=packTex;ball.material.uniforms.cut.value=9;ball.visible=false;scene.add(ball);
const shTex=cv(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,.7)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
const shad=squad.map(()=>{const m=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.05;m.visible=false;scene.add(m);return m;});
export function run(t,k=1){ // k = skala (nestajanje)
  const z=22-t*8.2,off=[[0,0],[-5.4,-3],[6.5,-9],[5.6,-1.5],[-7,-14],[1.5,-19]];
  squad.forEach((s,i)=>{const v=k>0.01;s.visible=v;shad[i].visible=v;if(!v)return;const x=off[i][0]+Math.sin(t*1.3+i*1.7)*1.1,zz=z+off[i][1]+Math.sin(t*.9+i)*1.2;s.pose(t*10.5+i*1.3);s.position.x=x;s.position.z=zz;s.rotation.y=Math.sin(t*1.3+i*1.7+1.6)*-.12;s.scale.setScalar(1.5*k);shad[i].position.set(x,.05,zz);});
  ball.visible=k>.01;const d=Math.abs(Math.sin(t*3.3));ball.position.set(squad[0].position.x+.5,.8,z-2.2-d*1.9);ball.rotation.x=-t*13;ball.scale.setScalar(k);return z;}
export function setCam(p,l,fov=50,roll=0){cam.position.set(...p);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(...l);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();}rig.scale.set(Math.tan(fov*Math.PI/360)/Math.tan(25*Math.PI/180),Math.tan(fov*Math.PI/360)/Math.tan(25*Math.PI/180),1);cam.updateMatrixWorld(true);}
export function reset(){setPack({v:false});flare.visible=false;for(const c of cards){c.visible=false;c.scale.setScalar(1);c.u.dim.value=1;c.u.flash.value=0;c.u.sheen.value=-1;}for(const c of fly)c.visible=false;for(const s of slotM)s.visible=false;run(0,0);}
export function size(w,h){const s=renderer.getSize(new T.Vector2());if(s.x!==w)renderer.setSize(w,h,false);}
export function project(v){const p=v.clone().project(cam);return[(p.x*.5+.5)*W,(-p.y*.5+.5)*H];}
export {T,CW,CH};
