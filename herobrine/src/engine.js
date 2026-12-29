// Render jezgro ovog filma: instancirane ploče + PCF sjene + volumetrijska magla kroz mapu sjenki + SSAO + DOF + motion blur + grading.
import * as T from 'three';
export {T};
export const W=1080,H=1920;
export const renderer=new T.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.autoClear=false;renderer.outputColorSpace=T.LinearSRGBColorSpace;
export const cam=new T.PerspectiveCamera(50,W/H,.15,500);
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];};
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),V2=(x,y)=>({value:new T.Vector2(x,y)});
export const G={sunDir:{value:V3(.4,.7,-.6)},sunCol:{value:V3()},sky:{value:V3()},gnd:{value:V3()},
  pl:{value:[V3(),V3(),V3(),V3()]},pc:{value:[V3(),V3(),V3(),V3()]},shM:{value:new T.Matrix4()},shMap:{value:null},time:{value:0},
  scan:{value:-1},scanC:{value:V3(...lin('#40C9B1'))}};
const SH=`uniform highp sampler2D shMap;`;
const VS=`attribute vec3 aP,aS,aC;attribute vec4 aQ;attribute vec2 aE;uniform mat4 shM;uniform float time,wind;
varying vec3 vW,vN,vC,vL,vO,vS;varying vec2 vE;invariant gl_Position;
vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 l=rot(position*aS,aQ);vec3 w=aP+l;if(wind>0.)w.xz+=wind*(position.y+.5)*vec2(sin(time*1.7+aP.x*.7+aP.z*.4),cos(time*1.3+aP.x*.3))*.12;
 vW=w;vN=rot(normal,aQ);vC=aC;vE=aE;vO=position;vS=aS;vec4 s=shM*vec4(w,1.);vL=s.xyz*.5+.5;
 #ifdef SHADOW
 gl_Position=s;
 #else
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 #endif
}`;
const HASH=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}`;
const FS=`precision highp float;uniform vec3 sunDir,sunCol,sky,gnd,pl[4],pc[4],scanC;uniform float scan,time;`+SH+`
varying vec3 vW,vN,vC,vL,vO,vS;varying vec2 vE;`+HASH+`
float shadow(vec3 n){if(vL.x<0.||vL.x>1.||vL.y<0.||vL.y>1.||vL.z>1.)return 1.;float s=0.;const float px=1./2048.;float b=vL.z-.0012;float a0=hh(gl_FragCoord.xy)*6.28;
 for(int i=0;i<8;i++){float a=a0+float(i)*2.4,r=sqrt((float(i)+.5)/8.)*2.2;s+=step(b,texture2D(shMap,vL.xy+vec2(cos(a),sin(a))*r*px).r);}return s/8.;}
void main(){
 #if defined(SHADOW)||defined(PRE)
 gl_FragColor=vec4(1.);
 #else
 vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
 vec3 an=abs(vO)*2.;vec3 d=(1.-an)*vS*.5;                                   // udaljenost do svake ivice u jedinicama svijeta
 float m1=an.x>an.y?(an.x>an.z?min(d.y,d.z):min(d.x,d.y)):(an.y>an.z?min(d.x,d.z):min(d.x,d.y));
 float fw=length(fwidth(vW))*.7;float bev=smoothstep(0.,.035+fw,m1);float det=1.-smoothstep(.05,.25,fw);
 vec2 tp=abs(n.y)>.6?vW.xz:vec2(abs(n.x)>.6?vW.z:vW.x,vW.y);
 float g1=n2(tp*vec2(2.1,2.1)),g2=n2(tp*vec2(9.,abs(n.y)>.6?9.:23.)),g3=n2(tp*vec2(31.,37.));
 vec3 a=vC*(.72+.36*g1+det*(.22*g2+.14*g3-.12));a*=mix(1.,mix(.55,1.,bev),det);a+=vC*.5*det*smoothstep(.09,.05,m1)*bev*max(0.,n.y*.5+.5);
 float nl=max(dot(n,sunDir),0.),sh=nl>0.?shadow(n):0.;
 vec3 L=sunCol*nl*sh+mix(gnd,sky,n.y*.5+.5);float back=pow(max(dot(-v,sunDir),0.),4.);
 for(int i=0;i<4;i++){if(pc[i].x+pc[i].y+pc[i].z<=0.)continue;vec3 q=pl[i]-vW;float r=dot(q,q);L+=pc[i]*(max(dot(n,q/sqrt(r)),0.)*.85+.15)/(1.+r*.12);}
 vec3 c=a*L;float fr=pow(1.-max(dot(n,v),0.),4.);c+=sky*fr*.25+sunCol*fr*back*.35;
 c+=vC*vE.x;float sp=pow(max(dot(n,normalize(sunDir+v)),0.),60.)*vE.y;c+=sunCol*sp*sh;
 if(gl_FragCoord.x>scan*${W}.&&scan>=0.){float cl=abs(fract(vW.y*2.+.5)-.5)/max(fwidth(vW.y*2.),1e-4);float ed=1.-smoothstep(0.,1.8,m1/max(fw,1e-4)*1.4);float ds=distance(cameraPosition,vW);
  float k=max(ed*.55,abs(n.y)<.6?(1.-smoothstep(0.,1.2,cl))*.35:0.);c=a*(.10+.35*max(n.y,0.))*vec3(.5,.9,.95)*1.4+scanC*k*exp(-ds*.018)*1.5;}
 gl_FragColor=vec4(c,1.);
 #endif
}`;
export const scene=new T.Scene();const box=new T.BoxGeometry(1,1,1);export const all=[];
export class Vox{
  constructor(cap,o={}){this.cap=cap;this.n=0;const g=this.geo=new T.InstancedBufferGeometry();g.index=box.index;g.setAttribute('position',box.attributes.position);g.setAttribute('normal',box.attributes.normal);
    const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(o.dyn?T.DynamicDrawUsage:T.StaticDrawUsage);g.setAttribute(n,a);return a;};
    this.P=A('aP',3);this.S=A('aS',3);this.C=A('aC',3);this.Q=A('aQ',4);this.E=A('aE',2);
    const u={...G,wind:{value:o.wind||0}},mk=d=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d});
    this.mat=mk({});this.mat.depthFunc=T.LessEqualDepth;this.pre=mk({PRE:1});this.pre.colorWrite=false;this.shMat=mk({SHADOW:1});this.m=new T.Mesh(g,this.mat);this.m.frustumCulled=false;this.cast=o.cast!==false;scene.add(this.m);all.push(this);}
  put(p,s,c,e=0,q,gl=0){const i=this.n++;if(i>=this.cap)throw Error('Vox kapacitet '+this.cap);this.P.array.set(p,i*3);this.S.array.set(s,i*3);this.C.array.set(c,i*3);this.Q.array.set(q||[0,0,0,1],i*4);this.E.array[i*2]=e;this.E.array[i*2+1]=gl;return i;}
  reset(){this.n=0;return this;}
  done(){this.geo.instanceCount=this.n;for(const a of[this.P,this.S,this.C,this.Q,this.E])a.needsUpdate=true;return this;}
  get on(){return this.m.visible;}set on(v){this.m.visible=v;}
}
/* tekst kao predmet u prostoru: drveće ga zaklanja, magla ga guta */
export function textPlane(cv,w,h){const tx=new T.CanvasTexture(cv);tx.anisotropy=8;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;const u={m:{value:tx},op:{value:1},gain:{value:1},wipe:{value:1},pl:G.pl,pc:G.pc,lit:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,vertexShader:`varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`uniform sampler2D m;uniform float op,gain,wipe,lit;uniform vec3 pl[4],pc[4];varying vec2 v;varying vec3 w;void main(){vec4 c=texture2D(m,v);if(c.a*op<.02||v.x>wipe)discard;vec3 a=pow(c.rgb,vec3(2.2));if(lit>0.){vec3 L=vec3(.05);for(int i=0;i<4;i++){vec3 q=pl[i]-w;L+=pc[i]/(1.+dot(q,q)*.12);}a*=mix(vec3(1.),L,lit);}gl_FragColor=vec4(a*gain,c.a*op);}`}));m.u=u;m.frustumCulled=false;m.isText=true;scene.add(m);return m;}
const skyU={top:{value:V3()},hor:{value:V3()},low:{value:V3()},disc:{value:V3()},sun:G.sunDir};
const skyM=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:skyU,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 fragmentShader:`precision highp float;varying vec3 d;uniform vec3 top,hor,low,sun,disc;void main(){vec3 n=normalize(d);vec3 c=mix(hor,top,smoothstep(0.,.62,n.y));c=mix(c,low,smoothstep(.02,-.3,n.y));float s=max(dot(n,sun),0.);c+=disc*(pow(s,900.)*10.+pow(s,60.)*.5+pow(s,7.)*.22);gl_FragColor=vec4(c,1.);}`}));skyM.frustumCulled=false;skyM.renderOrder=-10;scene.add(skyM);
export const setSky=o=>{for(const k of['top','hor','low','disc'])skyU[k].value.set(...o[k]);};
const RT=(w,h,o={})=>new T.WebGLRenderTarget(Math.round(w),Math.round(h),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const rtA=RT(W,H,{samples:4});rtA.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const rtSh=RT(2048,2048,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});rtSh.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);rtSh.depthTexture.minFilter=rtSh.depthTexture.magFilter=T.NearestFilter;
const hw=W/2,hv=H/2,qw=W/4,qh=H/4,vw=W/3,vh=H/3;
const rtAO=RT(hw,hv),rtAO2=RT(hw,hv),rtV=RT(vw,vh),rtV2=RT(vw,vh),rtC=RT(W,H),rtQ=RT(qw,qh),rtQ2=RT(qw,qh),rtS=RT(qw/2,qh/2),rtS2=RT(qw/2,qh/2);
const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),fs=new T.Mesh(new T.PlaneGeometry(2,2));fs.frustumCulled=false;const fsS=new T.Scene();fsS.add(fs);
const pass=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:'precision highp float;varying vec2 v;'+f});
const run=(m,rt)=>{fs.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,ortho);};
const X=()=>({value:null}),LD=`float ld(float z){return .15*500./(500.-z*(500.-.15));}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
const mAO=pass(LD+`uniform sampler2D d;uniform vec2 px;uniform float rad,tanf;void main(){float z0=texture2D(d,v).r;float z=ld(z0);if(z0>.99999){gl_FragColor=vec4(1.);return;}float R=clamp(rad/(z*tanf),.004,.09);float a0=h(gl_FragCoord.xy)*6.28,o=0.;
 float dx=ld(texture2D(d,v+vec2(px.x,0.)).r)-z,dx2=z-ld(texture2D(d,v-vec2(px.x,0.)).r),dy=ld(texture2D(d,v+vec2(0.,px.y)).r)-z,dy2=z-ld(texture2D(d,v-vec2(0.,px.y)).r);vec2 g=vec2(abs(dx)<abs(dx2)?dx:dx2,abs(dy)<abs(dy2)?dy:dy2);
 for(int i=0;i<12;i++){float f=(float(i)+.6)/12.,a=a0+float(i)*2.4;vec2 of=vec2(cos(a),sin(a)*.5625)*R*f;float s=ld(texture2D(d,v+of).r);float df=z+dot(g,of/px)-s;o+=smoothstep(.02*rad,.35*rad,df)*(1.-smoothstep(rad*1.2,rad*3.,df));}gl_FragColor=vec4(1.-o/12.);}`,{d:X(),px:V2(1/hw,1/hv),rad:{value:1},tanf:{value:1}});
const blur4=pass(LD+`uniform sampler2D a,d;uniform vec2 px;void main(){float z=ld(texture2D(d,v).r),w=0.;vec4 s=vec4(0.);for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 o=(vec2(x,y)-.5)*px;float k=step(abs(ld(texture2D(d,v+o).r)-z),z*.06)+.001;s+=texture2D(a,v+o)*k;w+=k;}gl_FragColor=s/w;}`,{a:X(),d:X(),px:V2(0,0)});
/* volumetrija: 16 koraka kroz mapu sjenki, magla po visini + more oblaka */
export const vol={dens:{value:.05},hB:{value:0},hF:{value:6},cT:{value:-14},cD:{value:0},sc:{value:V3()},am:{value:V3()},an:{value:.6},plK:{value:1}};
const mV=pass(LD+SH+`uniform sampler2D d;uniform mat4 iVP,shM;uniform vec3 cp,sunDir,sc,am,pl[4],pc[4];uniform float dens,hB,hF,cT,cD,time,plK;
 float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){float z=texture2D(d,v).r;vec4 q=iVP*vec4(v*2.-1.,z*2.-1.,1.);vec3 w=q.xyz/q.w,r=w-cp;float D=min(length(r),260.);r=normalize(r);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float Tt=1.,pt=0.;vec3 s=vec3(0.);float mu=max(dot(r,sunDir),0.);float ph=.35+1.3*pow(mu,6.)+2.2*pow(mu,40.);
  for(int i=0;i<16;i++){float t=D*pow((float(i)+j)/16.,1.7),dt=D*pow((float(i)+1.)/16.,1.7)-D*pow(float(i)/16.,1.7);vec3 p=cp+r*t;
   float nz=n3(p*vec3(.13,.2,.13)+vec3(time*.10,0.,time*.06));float tone=1.;float de=dens*exp(-max(p.y-hB,0.)/hF)*(.45+1.1*nz);
   if(cD>0.){float c=n3(p*vec3(.045,.08,.045)+vec3(time*.02,0.,0.));de+=cD*smoothstep(cT+9.*c,cT-4.+9.*c,p.y);tone=mix(1.,.35+1.35*c,smoothstep(cT+9.,cT,p.y));}
   vec4 l=shM*vec4(p,1.);vec3 lp=l.xyz*.5+.5;float sh=1.;if(lp.x>0.&&lp.x<1.&&lp.y>0.&&lp.y<1.&&lp.z<1.)sh=step(lp.z-.002,texture2D(shMap,lp.xy).r);
   vec3 Li=am+sc*ph*sh*tone;for(int k=0;k<4;k++){vec3 e=pl[k]-p;Li+=pc[k]*plK*.16/(1.+dot(e,e)*.55);}
   float a=1.-exp(-de*dt);s+=Li*a*Tt;Tt*=1.-a;if(Tt<.01)break;}
  gl_FragColor=vec4(s,Tt);}`,{d:X(),iVP:{value:new T.Matrix4()},cp:{value:V3()},...G,...vol});
const mC=pass(LD+`uniform sampler2D c,ao,vl,d;uniform vec2 px;uniform float scan;void main(){float z=ld(texture2D(d,v).r),w=0.;vec4 f=vec4(0.);for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(px.x,0.):i==2?vec2(-px.x,0.):i==3?vec2(0.,px.y):vec2(0.,-px.y);float k=1./(.02+abs(ld(texture2D(d,v+o).r)-z)/z);f+=texture2D(vl,v+o)*k;w+=k;}f/=w;
 vec3 c0=texture2D(c,v).rgb*mix(.35,1.,texture2D(ao,v).r);if(scan>=0.&&v.x>scan)f=mix(vec4(.006,.013,.017,.75),f,.12);gl_FragColor=vec4(c0*f.a+f.rgb,1.);}`,{c:X(),ao:X(),vl:X(),d:X(),px:V2(1/vw,1/vh),scan:G.scan});
const mBr=pass(`uniform sampler2D c;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)s+=min(texture2D(c,v+vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px).rgb,vec3(9.));s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*max(0.,l-th)/max(l,.001),1.);}`,{c:X(),px:V2(1/W,1/H),th:{value:.9}});
const mBl=pass(`uniform sampler2D c;uniform vec2 dr;void main(){vec3 s=texture2D(c,v).rgb*.196;s+=(texture2D(c,v+dr*1.41).rgb+texture2D(c,v-dr*1.41).rgb)*.297;s+=(texture2D(c,v+dr*3.29).rgb+texture2D(c,v-dr*3.29).rgb)*.095;s+=(texture2D(c,v+dr*5.2).rgb+texture2D(c,v-dr*5.2).rgb)*.01;gl_FragColor=vec4(s,1.);}`,{c:X(),dr:V2(0,0)});
const mCp=pass(`uniform sampler2D c;void main(){gl_FragColor=texture2D(c,v);}`,{c:X()});
const mF=pass(LD+`uniform sampler2D c,d,b1,b2;uniform mat4 iVP,pVP;uniform float bl,vig,foc,dof,mb,sat,expo,con,grain,seed;uniform vec3 lift,gain;uniform vec2 px;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){float z=texture2D(d,v).r;vec3 s=vec3(0.);vec4 w=iVP*vec4(v*2.-1.,z*2.-1.,1.);w/=w.w;vec4 p=pVP*w;vec2 ve=(v-(p.xy/p.w*.5+.5))*mb;float vl=length(ve);if(vl>.05)ve*=.05/vl;float j=h(gl_FragCoord.xy)-.5;
  if(length(ve/px)>1.5){for(int i=0;i<9;i++)s+=texture2D(c,v+ve*((float(i)+j)/8.-.5)).rgb;s/=9.;}else s=texture2D(c,v).rgb;
  if(dof>0.){float zz=ld(z),co=clamp(abs(zz-foc)/zz*dof,0.,1.)*.014;if(co>.001){vec3 t=vec3(0.);float ww=0.;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),a=float(i)*2.39996+j;vec2 o=vec2(cos(a),sin(a)*.5625)*r*co;float z2=ld(texture2D(d,v+o).r);float k=z2<zz-.3&&abs(z2-foc)/z2*dof*.014<r*co*.6?.05:1.;t+=min(texture2D(c,v+o).rgb,vec3(6.))*k;ww+=k;}s=mix(s,t/ww,smoothstep(.001,.003,co));}}
  s+=(texture2D(b1,v).rgb*.5+texture2D(b2,v).rgb*.8)*bl;s*=expo;float mx=max(s.r,max(s.g,s.b))+1e-4;vec3 hp=s*(aces(vec3(mx)).r/mx);hp=mix(hp,vec3(1.),smoothstep(2.5,9.,mx)*.6);s=mix(aces(s),hp,.6);s=pow(s,vec3(1./2.2));
  float l=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l),s,sat);s=mix(s,s*s*(3.-2.*s),con);s=s*gain+lift*(1.-s);vec2 g=(v-.5)*vec2(.8,1.);s*=1.-vig*smoothstep(.25,.75,length(g));
  s+=(h(gl_FragCoord.xy+seed)-.5)*grain;gl_FragColor=vec4(s,1.);}`,
 {c:X(),d:X(),b1:X(),b2:X(),iVP:{value:new T.Matrix4()},pVP:{value:new T.Matrix4()},bl:{value:.5},vig:{value:.5},foc:{value:12},dof:{value:0},mb:{value:.5},sat:{value:1},expo:{value:1},con:{value:.3},grain:{value:.012},seed:{value:0},lift:{value:V3()},gain:{value:V3(1,1,1)},px:V2(1/W,1/H)});
export const fx=mF.uniforms;const shCam=new T.OrthographicCamera();
function shadowFor(c,r){const d=G.sunDir.value;shCam.left=shCam.bottom=-r;shCam.right=shCam.top=r;shCam.near=1;shCam.far=r*4;
  const tx=2*r/2048,s=c.map(v=>Math.round(v/tx/8)*tx*8);shCam.position.set(...s).addScaledVector(d,r*2);shCam.up.set(0,1,.001);shCam.lookAt(...s);shCam.updateProjectionMatrix();shCam.updateMatrixWorld(true);G.shM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);}
const cMat=o=>{cam.fov=o.fov;cam.updateProjectionMatrix();cam.position.set(...o.p);const f=V3(...o.l).sub(cam.position).normalize(),rt=V3().crossVectors(f,V3(0,1,0)).normalize(),uu=V3().crossVectors(rt,f),r=o.roll||0;cam.up.copy(uu.multiplyScalar(Math.cos(r)).addScaledVector(rt,Math.sin(r)));cam.lookAt(...o.l);cam.updateMatrixWorld(true);return new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);};
export function draw(o){
  const pr=cMat(o.prev),vp=cMat(o.now);fx.pVP.value.copy(pr);fx.iVP.value.copy(vp).invert();
  shadowFor(...o.sh);const vis=scene.children.map(m=>[m,m.visible]);skyM.visible=false;for(const m of scene.children)if(m.isText)m.visible=false;for(const v of all){if(!v.cast)v.m.visible=false;v.m.material=v.shMat;}
  G.shMap.value=null;renderer.setRenderTarget(rtSh);renderer.clear();renderer.render(scene,shCam);G.shMap.value=rtSh.depthTexture;for(const v of all)v.m.material=v.mat;vis.forEach(a=>a[0].visible=a[1]);
  renderer.setRenderTarget(rtA);renderer.clear();skyM.visible=false;const tv=scene.children.filter(m=>m.isText).map(m=>[m,m.visible]);tv.forEach(a=>a[0].visible=false);for(const v of all)v.m.material=v.pre;renderer.render(scene,cam);for(const v of all)v.m.material=v.mat;tv.forEach(a=>a[0].visible=a[1]);skyM.visible=true;renderer.render(scene,cam);const c=rtA.texture,d=rtA.depthTexture;
  mAO.uniforms.d.value=d;mAO.uniforms.tanf.value=Math.tan(cam.fov*Math.PI/360)*2;mAO.uniforms.rad.value=o.aoR||1;run(mAO,rtAO);
  const B=(a,r,w,h)=>{blur4.uniforms.a.value=a.texture;blur4.uniforms.d.value=d;blur4.uniforms.px.value.set(1/w,1/h);run(blur4,r);};B(rtAO,rtAO2,hw,hv);
  mV.uniforms.d.value=d;mV.uniforms.iVP.value.copy(fx.iVP.value);mV.uniforms.cp.value.copy(cam.position);run(mV,rtV);B(rtV,rtV2,vw,vh);
  mC.uniforms.c.value=c;mC.uniforms.ao.value=rtAO2.texture;mC.uniforms.vl.value=rtV2.texture;mC.uniforms.d.value=d;run(mC,rtC);
  mBr.uniforms.c.value=rtC.texture;run(mBr,rtQ);const bl=(a,b,w,h)=>{mBl.uniforms.c.value=a.texture;mBl.uniforms.dr.value.set(1/w,0);run(mBl,b);mBl.uniforms.c.value=b.texture;mBl.uniforms.dr.value.set(0,1/h);run(mBl,a);};
  bl(rtQ,rtQ2,qw,qh);mCp.uniforms.c.value=rtQ.texture;run(mCp,rtS);bl(rtS,rtS2,qw/2,qh/2);bl(rtS,rtS2,qw/4,qh/4);bl(rtS,rtS2,qw/8,qh/8);
  fx.c.value=rtC.texture;fx.d.value=d;fx.b1.value=rtQ.texture;fx.b2.value=rtS.texture;run(mF,null);
}
export function project(p){const v=V3(...p).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H];}
