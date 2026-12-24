// Render jezgro: instancirani vokseli + sjene + SSAO + bloom + volumetrijske zrake + DOF + motion blur + grading.
import * as T from 'three';
import {clamp,lerp,rnd} from './util.js';
export {T};
export const W=1080,H=1920;
export const renderer=new T.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.autoClear=false;renderer.outputColorSpace=T.LinearSRGBColorSpace;
export const cam=new T.PerspectiveCamera(50,W/H,.3,600);
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];};            // sRGB hex → linearno
export const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

/* zajednički uniformi */
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const G={sunDir:{value:V3(.5,.8,.4)},sunCol:{value:V3(3,2.8,2.4)},sky:{value:V3(.3,.4,.5)},gnd:{value:V3(.1,.1,.1)},
  fogCol:{value:V3(.01,.015,.02)},fogD:{value:.008},rimCol:{value:V3(0,0,0)},
  pl:{value:[V3(),V3(),V3(),V3()]},pc:{value:[V3(),V3(),V3(),V3()]},
  shM:{value:new T.Matrix4()},shMap:{value:null},shOn:{value:1},time:{value:0},
  bend:{value:0},bendR:{value:26},expl:{value:0},lift:{value:0},fl:{value:0},tgt:{value:V3()}};
const VS=`
attribute vec3 aP,aS,aC,aT;attribute vec4 aQ,aE;attribute float aD;
uniform float uWave,uSpan,uOut,uOutSpan,time,bend,bendR,uBend,expl,uMir;uniform vec3 uFrom,tgt;uniform mat4 shM;uniform float lift,fl;
varying vec3 vW,vN,vC,vTp,vL;varying vec2 vU;varying vec4 vE,vS;varying float vF,vSeed;
vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){
 float seed=fract(dot(aP,vec3(.137,.731,.319))+aD*.01);vSeed=seed;
 float k=clamp((uWave-aD)/uSpan,0.,1.);float c1=1.25;float bk=k<=0.?0.:1.+(c1+1.)*pow(k-1.,3.)+c1*pow(k-1.,2.);
 float o=clamp((uOut-(90.-min(aD,90.))*.22-seed*3.)/uOutSpan,0.,1.);float oe=o*o*(3.-2.*o);
 vec3 s=aS*min(1.,k*2.2)*(1.-.82*oe)*step(.0001,k)*(1.-step(.999,o));
 vec3 c=aP+uFrom*(1.-bk);c.y+=aE.z*sin(time*2.1+aP.x*.55+aP.z*.42)*.13;
 vec4 q=aQ;vec3 l=rot(position*s,q),n=rot(normal,q);
 if(uBend>.5&&bend>.0001){float d=length(c.xz);vec2 u=d>.001?c.xz/d:vec2(1.,0.);float R=bendR/bend,th=d/R;float y=c.y*mix(1.,.5,bend);
  vec3 up=vec3(u.x*sin(th),cos(th),u.y*sin(th)),ra=vec3(u.x*cos(th),-sin(th),u.y*cos(th)),ta=vec3(-u.y,0.,u.x);
  float rt=d>.001?sin(th)*R/d:1.;vec3 lr=vec3(dot(l.xz,u),l.y*mix(1.,.5,bend),dot(l.xz,ta.xz));
  l=ra*lr.x+up*lr.y+ta*lr.z*max(rt,.02);vec3 nr=vec3(dot(n.xz,u),n.y,dot(n.xz,ta.xz));n=normalize(ra*nr.x+up*nr.y+ta*nr.z);
  c=up*(R+y)-vec3(0.,R-lift,0.);
  if(expl>0.){float e=max(0.,expl-seed*.35);c+=(up*(.6+h1(seed*7.)*1.6)+vec3(h1(seed)-.5,h1(seed+.3)-.5,h1(seed+.6)-.5)*.9)*e*e*46.;l*=1.+e*.2;float a=e*(4.+6.*seed);float ca=cos(a),sa=sin(a);mat3 r=mat3(ca,sa,0.,-sa,ca,0.,0.,0.,1.);l=r*l;n=r*n;}
 }
 if(o>0.){float a=oe*(2.6+seed*1.5);vec3 dl=c-tgt;float ca=cos(a),sa=sin(a);dl.xz=mat2(ca,sa,-sa,ca)*dl.xz;dl.y+=sin(o*3.1416)*(4.+seed*9.);c=tgt+dl*(1.-pow(oe,1.4));}
 vec3 w=c+l;if(uMir>.5){w.y=2.*fl-w.y;n.y=-n.y;}
 vW=w;vN=n;vC=aC;vTp=aT;vE=aE;vU=uv;vF=abs(normal.y)>.5?(normal.y>0.?1.:-1.):0.;vS=vec4(aS,uMir);
 vec4 sh=shM*vec4(w,1.);vL=sh.xyz*.5+.5;
 #ifdef SHADOW
 gl_Position=sh;
 #else
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 #endif
}`;
const FS=`precision highp float;
uniform vec3 sunDir,sunCol,sky,gnd,fogCol,rimCol,pl[4],pc[4];uniform float fogD,shOn,time,uGlow,uDim,fl;uniform highp sampler2D shMap;
varying vec3 vW,vN,vC,vTp,vL;varying vec2 vU;varying vec4 vE,vS;varying float vF,vSeed;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float shadow(){if(shOn<.5||vL.x<.0||vL.x>1.||vL.y<0.||vL.y>1.||vL.z>1.)return 1.;float s=0.;const float px=1./2048.;float b=vL.z-.0011;
 for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.1,.5):i==2?vec2(-.5,1.1):i==3?vec2(-1.1,-.5):vec2(.5,-1.1);s+=step(b,texture2D(shMap,vL.xy+o*px*1.4).r);}return s*.2;}
void main(){
 #ifdef SHADOW
 gl_FragColor=vec4(1.);
 #else
 vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
 vec2 u=vU;float fw=max(fwidth(u.x),fwidth(u.y));float det=1.-smoothstep(.03,.12,fw);
 vec2 cell=floor(u*8.);float r=hh(cell+floor(vSeed*997.)+vF*13.);
 float fr=step(.70+.16*hh(vec2(cell.x,vSeed*31.)),(cell.y+.5)/8.);                         // nazubljeni gornji rub
 vec3 a=vF>.5?vTp:(vF<-.5?vC:mix(vC,vTp,mix(.24,fr,det)));
 float big=step(.55,max(vS.x,vS.y));
 a*=1.+(r-.5)*.30*det*big*(1.-step(.5,vE.x));
 vec2 e=min(u,1.-u);float ed=min(e.x,e.y);float bev=smoothstep(.0,.045+fw,ed);
 a*=mix(1.,mix(.62,1.,bev),det*.85);a+=a*.35*det*(smoothstep(.10,.05,ed)*bev);             // ivica bloka
 float nl=max(dot(n,sunDir),0.),sh=nl>0.?shadow():1.;
 vec3 L=sunCol*nl*sh+mix(gnd,sky,n.y*.5+.5);
 for(int i=0;i<4;i++){if(pc[i].x+pc[i].y+pc[i].z<=0.)continue;vec3 d=pl[i]-vW;float q=dot(d,d);L+=pc[i]*max(dot(n,d/sqrt(q)),0.)/(1.+q*.09);}
 vec3 c=a*L;vec3 hv=normalize(sunDir+v);float sp=pow(max(dot(n,hv),0.),mix(18.,90.,vE.y))*vE.y;c+=sunCol*sp*sh*.8;
 float fres=pow(1.-max(dot(n,v),0.),3.);c+=rimCol*fres*(.35+vE.y);c+=sky*fres*vE.y*.8;
 c+=a*vE.x*uGlow;c*=uDim;
 float dist=length(cameraPosition-vW);float f=1.-exp(-pow(dist*fogD,1.6));c=mix(c,fogCol,f*(1.-.4*step(.5,vE.x)));
 if(vS.w>.5)c*=.55*exp((vW.y-fl)*.09);
 gl_FragColor=vec4(c,1.);
 #endif
}`;
const box=new T.BoxGeometry(1,1,1);
export const scene=new T.Scene(),room=new T.Scene();
export const all=[];
export class Vox{
  constructor(cap,o={}){this.cap=cap;this.n=0;const g=this.geo=new T.InstancedBufferGeometry();g.index=box.index;g.setAttribute('position',box.attributes.position);g.setAttribute('normal',box.attributes.normal);g.setAttribute('uv',box.attributes.uv);
    const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(o.dyn?T.DynamicDrawUsage:T.StaticDrawUsage);g.setAttribute(n,a);return a;};
    this.P=A('aP',3);this.S=A('aS',3);this.C=A('aC',3);this.Tp=A('aT',3);this.Q=A('aQ',4);this.E=A('aE',4);this.D=A('aD',1);
    this.u={...G,uWave:{value:1e6},uSpan:{value:1},uOut:{value:-1},uOutSpan:{value:1},uFrom:{value:V3()},uBend:{value:o.bend?1:0},uGlow:{value:1},uDim:{value:1},uMir:{value:0}};
    const mk=(d,x={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{...this.u,...x},defines:d});
    this.mat=mk({});this.shMat=mk({SHADOW:1});this.m=new T.Mesh(g,this.mat);this.m.frustumCulled=false;(o.scene||scene).add(this.m);this.m.vox=this;this.cast=o.cast!==false;all.push(this);
    if(o.mirror){const mm=mk({},{uMir:{value:1}});mm.side=T.BackSide;this.mir=new T.Mesh(g,mm);this.mir.frustumCulled=false;this.mir.visible=false;(o.scene||scene).add(this.mir);}
  }
  // p,s: položaj i veličina; c,t: boja strane i vrha; e: [emisija, sjaj, voda, -]
  put(x,y,z,sx,sy,sz,c,t,e,d=0,q){const i=this.n++;if(i>=this.cap)throw Error('Vox kapacitet '+this.cap);this.set(i,x,y,z,sx,sy,sz,c,t,e,d,q);return i;}
  set(i,x,y,z,sx,sy,sz,c,t,e,d=0,q){let a=this.P.array,j=i*3;a[j]=x;a[j+1]=y;a[j+2]=z;a=this.S.array;a[j]=sx;a[j+1]=sy;a[j+2]=sz;if(c){a=this.C.array;a[j]=c[0];a[j+1]=c[1];a[j+2]=c[2];const tt=t||c;a=this.Tp.array;a[j]=tt[0];a[j+1]=tt[1];a[j+2]=tt[2];}
    j=i*4;a=this.Q.array;if(q){a[j]=q[0];a[j+1]=q[1];a[j+2]=q[2];a[j+3]=q[3];}else{a[j]=a[j+1]=a[j+2]=0;a[j+3]=1;}if(e){a=this.E.array;a[j]=e[0]||0;a[j+1]=e[1]||0;a[j+2]=e[2]||0;a[j+3]=0;}this.D.array[i]=d;}
  done(n=this.n){this.n=n;this.geo.instanceCount=n;for(const a of[this.P,this.S,this.C,this.Tp,this.Q,this.E,this.D])a.needsUpdate=true;return this;}
  get visible(){return this.m.visible;} set visible(v){this.m.visible=v;if(this.mir&&!v)this.mir.visible=false;}
}
/* nebo */
const skyU={top:{value:V3()},hor:{value:V3()},sun:{value:V3(0,1,0)},sunC:{value:V3()},stars:{value:0},neb:{value:0},time:G.time};
const skyM=new T.Mesh(new T.SphereGeometry(400,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:skyU,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 fragmentShader:`precision highp float;varying vec3 d;uniform vec3 top,hor,sun,sunC;uniform float stars,neb,time;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(hor,top,smoothstep(-.05,.55,y));float s=max(dot(n,sun),0.);c+=sunC*(pow(s,700.)*14.+pow(s,24.)*.35+pow(s,5.)*.10);
 if(neb>0.){float q=ns(n*2.3+4.)*.6+ns(n*5.1)*.3+ns(n*11.)*.1;c+=neb*(vec3(.03,.16,.14)*smoothstep(.45,.85,q)+vec3(.075,.03,.008)*smoothstep(.5,.9,ns(n*2.7+19.)*.7+ns(n*6.+3.)*.3));}
 if(stars>0.){vec3 p=n*95.;vec3 i=floor(p);float r=h(i);vec3 o=vec3(h(i+3.),h(i+7.),h(i+13.))*.6+.2;float ds=length(fract(p)-o);c+=stars*step(.955,r)*smoothstep(.13,.02,ds)*(1.+3.*fract(r*77.))*vec3(.85,.95,1.);}
 gl_FragColor=vec4(c,1.);}`}));skyM.frustumCulled=false;skyM.renderOrder=-10;scene.add(skyM);
const skyR=skyM.clone();room.add(skyR);
export const setSky=o=>{const S=(u,v)=>u.value.set(...v);S(skyU.top,o.top);S(skyU.hor,o.hor);S(skyU.sunC,o.sunC||[0,0,0]);skyU.sun.value.copy(G.sunDir.value);skyU.stars.value=o.stars||0;skyU.neb.value=o.neb||0;};
/* prašina / iskre */
const pN=700,pp=new Float32Array(pN*3),ps=new Float32Array(pN);for(let i=0;i<pN;i++){pp[i*3]=rnd(i)-.5;pp[i*3+1]=rnd(i+.31)-.5;pp[i*3+2]=rnd(i+.67)-.5;ps[i]=rnd(i+.9);}
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('s',new T.BufferAttribute(ps,1));
export const dust={u:{time:G.time,box:{value:V3(30,30,30)},ctr:{value:V3()},col:{value:V3(1,1,1)},a:{value:.5},vel:{value:V3(0,.3,0)},sz:{value:1}}};
const dm=new T.Points(pg,new T.ShaderMaterial({uniforms:dust.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float s;uniform float time,sz;uniform vec3 box,ctr,vel;varying float a;void main(){vec3 p=fract(position+vec3(sin(time*.3+s*40.)*.02,0.,cos(time*.25+s*50.)*.02)+vel*time*(.4+s)/box+.5)-.5;a=.35+.65*s;vec4 q=viewMatrix*vec4(ctr+p*box,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(sz*(40.+90.*s)/max(1.,-q.z),1.5,26.);a*=smoothstep(.6,3.,-q.z)*smoothstep(.5,.42,max(abs(p.x),max(abs(p.y),abs(p.z))));}`,
 fragmentShader:`uniform vec3 col;uniform float a;varying float a_;varying float aa;void main(){vec2 p=abs(gl_PointCoord-.5);gl_FragColor=vec4(col,1.)*a;}`.replace('varying float a_;varying float aa;','')}));dm.frustumCulled=false;dust.m=dm;scene.add(dm);
/* ciljevi rendera */
const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const mkMain=()=>{const r=RT(W,H,{samples:4});r.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);return r;};
export const rtA=mkMain(),rtB=mkMain();
const rtSh=RT(2048,2048,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});rtSh.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);rtSh.depthTexture.minFilter=rtSh.depthTexture.magFilter=T.NearestFilter;G.shMap.value=rtSh.depthTexture;
const hw=W/2,hh=H/2,qw=W/4,qh=H/4,rtAO=RT(hw,hh),rtAO2=RT(hw,hh),rtQ=RT(qw,qh),rtQ2=RT(qw,qh),rtS=RT(qw/2|0,qh/2),rtS2=RT(qw/2|0,qh/2),rtG=RT(qw,qh);
const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),fs=new T.Mesh(new T.PlaneGeometry(2,2));fs.frustumCulled=false;const fsS=new T.Scene();fsS.add(fs);
const pass=(frag,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:'precision highp float;varying vec2 v;'+frag});
const run=(m,rt)=>{fs.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,ortho);};
const X=()=>({value:null}),V2=(x,y)=>({value:new T.Vector2(x,y)});
const LD=`uniform float near,far;float ld(float z){return near*far/(far-z*(far-near));}`;
const nf={near:{value:.3},far:{value:600}};
const mAO=pass(LD+`uniform sampler2D d;uniform vec2 px;uniform float rad,tanf;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float z0=texture2D(d,v).r;float z=ld(z0);if(z0>.9999){gl_FragColor=vec4(1.);return;}float R=rad/(z*tanf);R=clamp(R,.004,.09);float a0=h(gl_FragCoord.xy)*6.28,o=0.;
 float dx=ld(texture2D(d,v+vec2(px.x,0.)).r)-z,dx2=z-ld(texture2D(d,v-vec2(px.x,0.)).r);float dy=ld(texture2D(d,v+vec2(0.,px.y)).r)-z,dy2=z-ld(texture2D(d,v-vec2(0.,px.y)).r);
 vec2 g=vec2(abs(dx)<abs(dx2)?dx:dx2,abs(dy)<abs(dy2)?dy:dy2);
 for(int i=0;i<10;i++){float f=(float(i)+.6)/10.;float a=a0+float(i)*2.4;vec2 of=vec2(cos(a),sin(a)*.5625)*R*f;float s=ld(texture2D(d,v+of).r);float pl=z+dot(g,of/px);float df=pl-s;o+=smoothstep(.02*rad,.35*rad,df)*(1.-smoothstep(rad*1.2,rad*3.,df));}
 gl_FragColor=vec4(1.-o/10.);}`,{d:X(),px:V2(1/hw,1/hh),rad:{value:1.2},tanf:{value:.46},...nf});
const mAOb=pass(LD+`uniform sampler2D a,d;uniform vec2 px;void main(){float z=ld(texture2D(d,v).r),s=0.,w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 o=(vec2(x,y)-.5)*px;float q=ld(texture2D(d,v+o).r);float k=step(abs(q-z),z*.03)+.001;s+=texture2D(a,v+o).r*k;w+=k;}gl_FragColor=vec4(s/w);}`,{a:X(),d:X(),px:V2(1/hw,1/hh),...nf});
const mBr=pass(`uniform sampler2D c;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);s+=min(texture2D(c,v+o*px).rgb,vec3(12.));}s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*max(0.,l-th)/max(l,.001),1.);}`,{c:X(),px:V2(1/W,1/H),th:{value:1}});
const mBl=pass(`uniform sampler2D c;uniform vec2 dr;void main(){vec3 s=texture2D(c,v).rgb*.196;s+=(texture2D(c,v+dr*1.41).rgb+texture2D(c,v-dr*1.41).rgb)*.297;s+=(texture2D(c,v+dr*3.29).rgb+texture2D(c,v-dr*3.29).rgb)*.095;s+=(texture2D(c,v+dr*5.2).rgb+texture2D(c,v-dr*5.2).rgb)*.01;gl_FragColor=vec4(s,1.);}`,{c:X(),dr:V2(0,0)});
const mCp=pass(`uniform sampler2D c;void main(){gl_FragColor=texture2D(c,v);}`,{c:X()});
const mGr=pass(`uniform sampler2D c;uniform vec2 sp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=(sp-v)/26.;vec2 p=v+d*h(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;for(int i=0;i<26;i++){s+=texture2D(c,p).rgb*w;w*=.955;p+=d;}gl_FragColor=vec4(s/18.,1.);}`,{c:X(),sp:V2(.5,.5)});
const mFin=pass(LD+`uniform sampler2D c,d,ao,b1,b2,gr;uniform mat4 iVP,pVP;uniform float bl,gk,aoK,vig,foc,dof,mb,ca,flash,sat,expo;uniform vec3 lift,gain,flashC;uniform vec2 px;uniform vec4 shk;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 vec2 warp(vec2 u){if(shk.z<=0.)return u;vec2 q=(u-shk.xy)*vec2(.5625,1.);float r=length(q),w=exp(-pow((r-shk.z)*16.,2.))*shk.w;return u-normalize(q+1e-5)*vec2(1.777,1.)*w*.05;}
 void main(){vec2 u=warp(v);float z=texture2D(d,u).r;vec3 s=vec3(0.);
  vec4 q=vec4(u*2.-1.,z*2.-1.,1.);vec4 w=iVP*q;w/=w.w;vec4 p=pVP*w;vec2 vel=(u-(p.xy/p.w*.5+.5))*mb;float vl=length(vel);if(vl>.075)vel*=.075/vl;
  if(z>.99999)vel*=.8;
  float j=h(gl_FragCoord.xy)-.5;
  if(length(vel/px)>1.2){for(int i=0;i<9;i++){s+=texture2D(c,u+vel*((float(i)+j)/8.-.5)).rgb;}s/=9.;}else s=texture2D(c,u).rgb;
  float A=mix(1.,texture2D(ao,u).r,aoK);s*=A;
  if(dof>0.){float zz=ld(z);float co=clamp(abs(zz-foc)/zz*dof,0.,1.)*.016;if(co>.0011){vec3 t=vec3(0.);float ww=0.;for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996+j*1.2;vec2 o=vec2(cos(a),sin(a)*.5625)*r*co;float z2=ld(texture2D(d,u+o).r);float k=z2<zz-.4&&abs(z2-foc)/z2*dof*.016<r*co*.6?.04:1.;t+=min(texture2D(c,u+o).rgb,vec3(6.))*k;ww+=k;}s=mix(s,t/ww*A,smoothstep(.0011,.003,co));}}
  if(ca>0.){vec2 o=(u-.5)*ca;s.r=mix(s.r,texture2D(c,u+o).r*A,.8);s.b=mix(s.b,texture2D(c,u-o).b*A,.8);}
  s+=(texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.75)*bl;s+=texture2D(gr,u).rgb*gk;
  s+=flash*flashC;s*=expo;float mx=max(s.r,max(s.g,s.b))+1e-4;vec3 hp=s*(aces(vec3(mx)).r/mx);hp=mix(hp,vec3(1.),smoothstep(2.2,9.,mx)*.55);s=mix(aces(s),hp,.72);s=pow(s,vec3(1./2.2));
  float l=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l),s,sat);s=mix(s,s*s*(3.-2.*s),.30);s=s*gain+lift*(1.-s);
  vec2 g=(v-.5)*vec2(.8,1.);s*=1.-vig*smoothstep(.28,.78,length(g));
  s+=(h(gl_FragCoord.xy+.37)-.5)/170.;gl_FragColor=vec4(s,1.);}`,
 {c:X(),d:X(),ao:X(),b1:X(),b2:X(),gr:X(),iVP:{value:new T.Matrix4()},pVP:{value:new T.Matrix4()},bl:{value:.6},gk:{value:0},aoK:{value:.9},vig:{value:.45},foc:{value:20},dof:{value:0},mb:{value:.5},ca:{value:0},flash:{value:0},flashC:{value:V3(1,.75,.5)},sat:{value:1.06},expo:{value:1},lift:{value:V3(.012,.018,.022)},gain:{value:V3(1,1,1)},px:V2(1/W,1/H),shk:{value:new T.Vector4(.5,.5,0,0)},...nf});
export const fx=mFin.uniforms;
const shCam=new T.OrthographicCamera();
export const quality={lo:false};
export function shadowFor(c,r){ // centar i poluprečnik scene
  const S=Math.round,d=G.sunDir.value;shCam.left=-r;shCam.right=r;shCam.top=r;shCam.bottom=-r;shCam.near=1;shCam.far=r*4;shCam.position.set(...c).addScaledVector(d,r*2);shCam.up.set(0,1,0.001);shCam.lookAt(...c);shCam.updateProjectionMatrix();shCam.updateMatrixWorld(true);
  G.shM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);
}
function shadowPass(s){for(const v of all){v._v=v.m.visible;if(!v.cast)v.m.visible=false;v.m.material=v.shMat;if(v.mir){v._m=v.mir.visible;v.mir.visible=false;}}
  const o=[skyM,skyR,dm,...extra].map(m=>[m,m.visible]);o.forEach(a=>a[0].visible=false);
  renderer.setRenderTarget(rtSh);renderer.clear();G.shMap.value=null;renderer.render(s,shCam);G.shMap.value=rtSh.depthTexture;
  o.forEach(a=>a[0].visible=a[1]);for(const v of all){v.m.visible=v._v;v.m.material=v.mat;if(v.mir)v.mir.visible=v._m;}}
export const extra=[]; // obične mreže (podloga, ekran)
export const portal={tex:{value:null}};
const cMat=(pos,look,fov,roll)=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(...pos);const f=V3(...look).sub(cam.position).normalize();const up=V3(0,1,0);if(Math.abs(f.y)>.98)up.set(0,0,-1);const rt=V3().crossVectors(f,up).normalize(),uu=V3().crossVectors(rt,f);cam.up.copy(uu.multiplyScalar(Math.cos(roll)).addScaledVector(rt,Math.sin(roll)));cam.lookAt(...look);cam.updateMatrixWorld(true);return new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);};
// view = {scene, room?, cams:{now,prev}, sun:{c,r}}
export function draw(o){
  const pr=cMat(o.prev.p,o.prev.l,o.prev.fov,o.prev.roll||0),vp=cMat(o.now.p,o.now.l,o.now.fov,o.now.roll||0);
  fx.pVP.value.copy(pr);fx.iVP.value.copy(vp).invert();
  let out=rtA;
  if(o.world){G.shOn.value=o.sh===false?0:1;if(o.sh!==false){shadowFor(...o.sh);shadowPass(scene);}renderer.setRenderTarget(rtA);renderer.setClearColor(0,1);renderer.clear();if(o.wNear){cam.near=o.wNear;cam.updateProjectionMatrix();}renderer.render(scene,cam);if(o.wNear){cam.near=.3;cam.updateProjectionMatrix();}}
  if(o.room){const k=o.roomLight();if(o.roomSh){G.shOn.value=1;shadowFor(...o.roomSh);shadowPass(room);}portal.tex.value=rtA.texture;renderer.setRenderTarget(rtB);renderer.clear();renderer.render(room,cam);out=rtB;}
  const c=out.texture,d=out.depthTexture;
  if(!quality.lo){mAO.uniforms.d.value=d;mAO.uniforms.tanf.value=Math.tan(cam.fov*Math.PI/360)*2;mAO.uniforms.rad.value=o.aoR||1.2;run(mAO,rtAO);mAOb.uniforms.a.value=rtAO.texture;mAOb.uniforms.d.value=d;run(mAOb,rtAO2);}else{renderer.setRenderTarget(rtAO2);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.setClearColor(0,1);}
  mBr.uniforms.c.value=c;mBr.uniforms.th.value=o.th??1;run(mBr,rtQ);
  const bl=(a,b,w,h)=>{mBl.uniforms.c.value=a.texture;mBl.uniforms.dr.value.set(1/w,0);run(mBl,b);mBl.uniforms.c.value=b.texture;mBl.uniforms.dr.value.set(0,1/h);run(mBl,a);};
  if(fx.gk.value>0){const s=V3(...(o.ray||[0,0,0])).project(cam);mGr.uniforms.sp.value.set(s.x*.5+.5,s.y*.5+.5);mGr.uniforms.c.value=rtQ.texture;run(mGr,rtG);}
  bl(rtQ,rtQ2,qw,qh);mCp.uniforms.c.value=rtQ.texture;run(mCp,rtS);bl(rtS,rtS2,qw/2,qh/2);bl(rtS,rtS2,qw/4,qh/4);bl(rtS,rtS2,qw/8,qh/8);
  Object.assign(fx.c,{value:c});fx.d.value=d;fx.ao.value=rtAO2.texture;fx.b1.value=rtQ.texture;fx.b2.value=rtS.texture;fx.gr.value=rtG.texture;
  run(mFin,null);
}
export function project(p){const v=V3(...p).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H,v.z<1];}
// površina ekrana monitora: prozor u drugi svijet
export function screenMesh(w,h){const u={tx:portal.tex,on:{value:1},t:G.time,base:{value:V3(.01,.02,.025)}};const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,fragmentShader:`precision highp float;uniform sampler2D tx;uniform float on,t;uniform vec3 base;varying vec2 v;varying vec3 n,p;void main(){vec2 s=gl_FragCoord.xy/vec2(${W}.,${H}.);vec3 c=texture2D(tx,s).rgb;float dist=length(p);float far=smoothstep(3.,12.,dist);c*=1.-.10*far*step(.5,fract(v.y*110.));float f=pow(1.-abs(dot(normalize(n),normalize(p))),3.);vec2 e=min(v,1.-v);c*=mix(1.,smoothstep(0.,.03,min(e.x,e.y)),far);c+=vec3(.05,.3,.26)*f*far;float w=smoothstep(on-.0,on-.05,abs(v.y-.5)*2.*.999);c=mix(base,c,w*step(.001,on));c+=vec3(.25,1.,.85)*2.*exp(-pow((abs(v.y-.5)*2.-on)*30.,2.))*step(on,.985)*step(.01,on);gl_FragColor=vec4(c,1.);}`}));m.u=u;extra.push(m);return m;}
