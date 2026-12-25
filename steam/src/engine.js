// Render jezgro: PBR-nalik materijali + sjene + ravanska refleksija + SSAO + bloom + DOF + motion blur + grading.
import * as T from 'three';
import {clamp,lerp,rnd} from './util.js';
export {T};
export const W=1080,H=1920;
export const renderer=new T.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.autoClear=false;renderer.outputColorSpace=T.LinearSRGBColorSpace;
export const cam=new T.PerspectiveCamera(50,W/H,.3,600);
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];};
export const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const NL=6;
export const G={sunDir:{value:V3(.35,.85,.45).normalize()},sunCol:{value:V3(2,2,2)},fogCol:{value:V3(.006,.012,.016)},fogD:{value:.0105},envT:{value:V3(.10,.42,.36)},envO:{value:V3(.75,.28,.06)},envK:{value:1},
  pl:{value:[...Array(NL)].map(()=>V3())},pc:{value:[...Array(NL)].map(()=>V3())},shM:{value:new T.Matrix4()},shMap:{value:null},shOn:{value:1},time:{value:0},mir:{value:0}};
export const LIGHT=`uniform vec3 sunDir,sunCol,fogCol,envT,envO,pl[${NL}],pc[${NL}];uniform float fogD,shOn,time,mir,envK;uniform highp sampler2D shMap;varying vec3 vL;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float shadow(){if(mir>.5||shOn<.5||vL.x<.0||vL.x>1.||vL.y<0.||vL.y>1.||vL.z>1.)return 1.;float s=0.;const float px=1./2048.;float b=vL.z-.0016;for(int i=0;i<8;i++){float a=float(i)*2.4+.3;vec2 o=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.)*2.6;s+=step(b,texture2D(shMap,vL.xy+o*px).r);}return s/8.;}
vec3 env(vec3 r){ // proceduralni studio: hladna traka gore, topla lijevo, tirkizna desno
 float up=smoothstep(-.1,1.,r.y);vec3 c=mix(vec3(.004,.007,.009),vec3(.03,.045,.055),up);
 float st=smoothstep(.10,.03,abs(r.x))*smoothstep(.55,.8,r.y);c+=vec3(.9,1.05,1.1)*st*.75;
 c+=envO*smoothstep(.55,.95,-r.x)*smoothstep(.55,.1,abs(r.y-.12))*.8;c+=envT*smoothstep(.55,.95,r.x)*smoothstep(.55,.1,abs(r.y-.1))*.9;return c*envK;}
vec3 light(vec3 a,vec3 n,vec3 p,float gl,float me,float em){ // gl sjaj 0..1, me metal 0..1
 vec3 v=normalize(cameraPosition*vec3(1.,mir>.5?-1.:1.,1.)-p);float nv=max(dot(n,v),0.);float sh=shadow();float nl=max(dot(n,sunDir),0.)*sh;vec3 f0=mix(vec3(.045),a,me);float pw=mix(12.,220.,gl*gl);
 vec3 d=a*(1.-me)*(sunCol*nl+mix(vec3(.018,.022,.026),vec3(.06,.08,.095),n.y*.5+.5)),s=f0*sunCol*pow(max(dot(n,normalize(sunDir+v)),0.),pw)*sh*mix(.3,2.6,gl);
 for(int i=0;i<${NL};i++){if(pc[i].x+pc[i].y+pc[i].z<=0.)continue;vec3 q=pl[i]-p;float l2=dot(q,q);vec3 l=q/sqrt(l2);float at=1./(1.+l2*.045);d+=a*(1.-me*.85)*pc[i]*max(dot(n,l),0.)*at;s+=f0*pc[i]*pow(max(dot(n,normalize(l+v)),0.),pw)*at*mix(.3,2.4,gl);}
 vec3 F=f0+(1.-f0)*pow(1.-nv,5.);s+=env(reflect(-v,n))*F*mix(.25,1.5,gl);s+=(envT*.10+vec3(.02))*pow(1.-nv,3.5)*(.4+gl);
 return d+s+a*em;}
vec3 fog(vec3 c,vec3 p,float em){float f=1.-exp(-pow(distance(cameraPosition*vec3(1.,mir>.5?-1.:1.,1.),p)*fogD,1.5));return mix(c,fogCol,f*(1.-.35*em));}`;
export const scene=new T.Scene();export const casters=[];
/* ---------- instancirani kvadri ---------- */
const VSI=`attribute vec3 aP,aS,aC;attribute vec4 aQ,aE;uniform mat4 shM;uniform float mir;varying vec3 vW,vN,vC,vS,vL,vO;varying vec4 vE;
vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 w=aP+rot(position*aS,aQ);vN=rot(normal,aQ);vC=aC;vE=aE;vS=aS;vO=position;vec4 sh=shM*vec4(w,1.);vL=sh.xyz*.5+.5;vW=w;
#ifdef SHADOW
gl_Position=sh;
#else
if(mir>.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
#endif
}`;
const FSI=`precision highp float;varying vec3 vW,vN,vC,vS,vO;varying vec4 vE;`+LIGHT+`
void main(){
#ifdef SHADOW
gl_FragColor=vec4(1.);
#else
if(mir>.5&&vW.y<0.)discard;vec3 n=normalize(vN);
vec3 q=(.5-abs(vO))*vS;float e=min(max(q.x,min(q.y,q.z)),max(min(q.x,q.y),q.z));float b=min(.06,.12*min(vS.x,min(vS.y,vS.z)));float fw=length(fwidth(vW))*.7;float ed=(1.-smoothstep(b*.4,b+fw,e))*b/(b+fw);
vec3 a=vC*(1.+.06*(hh(floor(vW.xz*3.)+floor(vW.y*3.))-.5));vec3 c=light(a,n,vW,vE.y,vE.z,vE.x);c+=(a*.7+vec3(.02))*ed*(.35+vE.x)*(1.+2.*max(0.,n.y));
gl_FragColor=vec4(fog(c,vW,step(.5,vE.x)),1.);
#endif
}`;
const box=new T.BoxGeometry(1,1,1);
export class Inst{
 constructor(cap,o={}){this.cap=cap;this.n=0;const b=o.geo||box,g=this.geo=new T.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);
  const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(o.dyn?T.DynamicDrawUsage:T.StaticDrawUsage);g.setAttribute(n,a);return a;};this.P=A('aP',3);this.S=A('aS',3);this.C=A('aC',3);this.Q=A('aQ',4);this.E=A('aE',4);
  this.mat=new T.ShaderMaterial({vertexShader:VSI,fragmentShader:FSI,uniforms:{...G},side:T.DoubleSide});this.shMat=new T.ShaderMaterial({vertexShader:VSI,fragmentShader:FSI,uniforms:{...G},defines:{SHADOW:1},side:T.DoubleSide});this.m=new T.Mesh(g,this.mat);this.m.frustumCulled=false;scene.add(this.m);if(o.cast!==false)casters.push(this);else noCast.push(this.m);}
 // e: [emisija, sjaj, metal]
 put(p,s,c,e,q){const i=this.n++;if(i>=this.cap)throw Error('Inst kapacitet '+this.cap);this.P.array.set(p,i*3);this.S.array.set(s,i*3);this.C.array.set(c,i*3);this.Q.array.set(q||[0,0,0,1],i*4);this.E.array.set([e?.[0]||0,e?.[1]??.35,e?.[2]||0,0],i*4);return i;}
 done(n=this.n){this.n=n;this.geo.instanceCount=n;for(const a of[this.P,this.S,this.C,this.Q,this.E])a.needsUpdate=true;return this;}
 reset(){this.n=0;return this;}
 get visible(){return this.m.visible;}set visible(v){this.m.visible=v;}}
export const noCast=[];
/* ---------- obična mreža: ekstrudovana slova i predmeti, paneli sa teksturom ---------- */
const VSM=`uniform mat4 shM;uniform float mir;varying vec3 vW,vN,vL,vO,vNo,vR;varying vec2 vU;void main(){vU=uv;vO=position;vNo=normal;vR=mat3(modelMatrix)*vec3(position.xy,0.);vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vec4 sh=shM*w;vL=sh.xyz*.5+.5;vW=w.xyz;
#ifdef SHADOW
gl_Position=sh;
#else
if(mir>.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*w;
#endif
}`;
const FSM=`precision highp float;varying vec3 vW,vN,vO,vNo,vR;varying vec2 vU;uniform vec3 col,edge,tint;uniform float pat,em,gl,me,edK,emT,tK,dim,cut,sweep;uniform vec2 size;uniform vec4 uvr;uniform sampler2D map;`+LIGHT+`
void main(){
#ifdef PANEL
 vec2 q=abs((vU-.5)*size)-size*.5+cut;float sd=length(max(q,0.))-cut;bool fr=vNo.z>.5;if(fr&&sd>0.)discard;
#endif
#ifdef SHADOW
 gl_FragColor=vec4(1.);
#else
 if(mir>.5&&vW.y<0.)discard;vec3 n=normalize(vN);if(!gl_FrontFacing&&mir<.5)n=-n;vec3 a=col,e=vec3(0.);float g=gl;
 if(pat>3.5){float r=length(vO.xy);vec3 R=normalize(vR+1e-5),v=normalize(cameraPosition*vec3(1.,mir>.5?-1.:1.,1.)-vW);float dat=smoothstep(.355,.365,r)*(1.-smoothstep(.972,.980,r));vec3 rb=vec3(0.);for(int i=0;i<6;i++){vec3 pcI=pc[i];if(pcI.x+pcI.y+pcI.z<=0.)continue;vec3 l=normalize(pl[i]-vW);float u=abs(dot(l+v,R))*1600.;vec3 T=normalize(cross(n,R));float an=exp(-pow(dot(normalize(l+v),T)*5.6,2.));for(int k=1;k<5;k++){float y=u/float(k);vec3 x=(vec3(y)-vec3(615.,535.,455.))/vec3(48.,42.,38.);rb+=exp(-x*x)*an*(.35+.65*min(1.,dot(pcI,vec3(.12))));}}vec3 rr=reflect(-v,n);float bl=smoothstep(.35,.65,fract(rr.y*9.))*smoothstep(-.75,-.35,rr.x)*smoothstep(.15,-.2,rr.x)*smoothstep(-.35,-.05,rr.y)*smoothstep(.6,.3,rr.y);rb=max(rb-dot(rb,vec3(.333))*.22,0.);e+=dat*(rb*.85+vec3(1.,.40,.10)*bl*.34);a=mix(vec3(.10,.12,.14),vec3(.13,.14,.16),dat);if(r<.345&&r>.30)a=vec3(.03,.035,.045);e+=vec3(.012,.014,.018)*(.5+.5*sin(r*900.))*dat;}
 else if(pat>.5){vec2 q=vO.xy*(pat>2.5?2.2:1.7);vec2 sk=vec2(q.x+q.y*.58,q.y*1.15);vec2 ci=floor(sk),cf=fract(sk);float tr=step(cf.x,cf.y);float r=hh(ci+tr*7.3+pat*13.);vec3 b=pat<1.5?vec3(.62,.05,.02):pat<2.5?vec3(.01,.10,.22):vec3(.05,.07,.09);a=mix(a,b,smoothstep(-3.5,4.,vO.x)*.75);a*=.55+.75*r;a=mix(a,vec3(.9,.92,.9),step(.90,r)*.7);float ln=min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y));a*=mix(.55,1.,smoothstep(.02,.06,ln));g*=.75+.25*r;if(abs(n.z)<.5)a=mix(a,vec3(.03,.04,.045),.7);}
#ifdef PANEL
 if(fr){vec4 m=texture2D(map,uvr.xy+vU*uvr.zw);vec3 mc=pow(m.rgb,vec3(2.2));a=mix(mix(col,mc,m.a),tint,tK);e=mix(mc*m.a,tint,tK)*emT;float fw=fwidth(sd);float ln=smoothstep(-.05-fw,-.05,sd)*edK;e+=edge*ln;e+=edge*edK*.10*exp(sd*2.2);}
 else e=edge*edK*.35;
#endif
 float sw=exp(-pow((vW.x+vW.y*.45-sweep)*.9,2.));vec3 c=light(a,n,vW,g,me,em)+e+(a*.6+.1)*sw*.9*step(-900.,sweep);
 gl_FragColor=vec4(fog(c,vW,step(.4,em+emT))*dim,1.);
#endif
}`;
const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;
export function mesh(geo,o={}){const c=v=>({value:V3(...(v||[0,0,0]))}),u={...G,col:c(o.col||[.5,.5,.5]),edge:c(o.edge),tint:c(o.tint),em:{value:o.em||0},gl:{value:o.gl??.6},me:{value:o.me||0},edK:{value:o.edK||0},emT:{value:o.emT||0},tK:{value:0},pat:{value:o.pat||0},dim:{value:1},cut:{value:o.cut??.18},sweep:{value:-1e3},size:{value:new T.Vector2(...(o.size||[1,1]))},uvr:{value:new T.Vector4(...(o.uvr||[0,0,1,1]))},map:{value:o.map||white}};
 const df=o.panel?{PANEL:1}:{};const mk=d=>new T.ShaderMaterial({vertexShader:VSM,fragmentShader:FSM,uniforms:u,defines:d,side:T.DoubleSide});const m=new T.Mesh(geo,mk({...df}));m.frustumCulled=false;m.u=u;m.matL=m.material;m.matS=mk({...df,SHADOW:1});(o.parent||scene).add(m);if(o.cast===false)noCast.push(m);else casters.push({m,mat:m.matL,shMat:m.matS});return m;}
export function panel(w,h,d,o={}){return mesh(new T.BoxGeometry(w,h,d),{...o,panel:1,size:[w,h]});}
/* ---------- nebo ---------- */
const skyM=new T.Mesh(new T.SphereGeometry(400,16,10),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{f:G.fogCol},vertexShader:`void main(){gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,fragmentShader:`uniform vec3 f;void main(){gl_FragColor=vec4(f,1.);}`}));skyM.frustumCulled=false;skyM.renderOrder=-10;scene.add(skyM);
/* ---------- svjetlosni snop ---------- */
const beamG=new T.CylinderGeometry(.12,1,1,28,1,true);beamG.translate(0,-.5,0);
export const beams=[];
export function beam(col){const u={c:{value:V3(...col)},k:{value:1},time:G.time};const m=new T.Mesh(beamG,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec3 n,p;varying float y;void main(){y=-position.y;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,fragmentShader:`precision highp float;uniform vec3 c;uniform float k;varying vec3 n,p;varying float y;void main(){float f=pow(abs(dot(normalize(n),normalize(p))),2.6);gl_FragColor=vec4(c*k*f*pow(1.-y,1.5)*smoothstep(0.,.03,y)*smoothstep(2.,9.,-p.z),1.);}`}));m.frustumCulled=false;m.u=u;scene.add(m);noCast.push(m);beams.push(m);return m;}
export function aim(m,from,to,r,k){m.visible=k>.002;if(!m.visible)return;const d=V3(...to).sub(V3(...from)),l=d.length();m.position.set(...from);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(V3(0,-1,0),d.normalize());m.u.k.value=k;}
/* prašina / iskre */
const pN=600,pp=new Float32Array(pN*3),ps=new Float32Array(pN);for(let i=0;i<pN;i++){pp[i*3]=rnd(i)-.5;pp[i*3+1]=rnd(i+.31)-.5;pp[i*3+2]=rnd(i+.67)-.5;ps[i]=rnd(i+.9);}
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('s',new T.BufferAttribute(ps,1));
export const dust={u:{time:G.time,box:{value:V3(30,30,30)},ctr:{value:V3()},col:{value:V3(1,1,1)},a:{value:.5},vel:{value:V3(0,.3,0)},sz:{value:1}}};
const dm=new T.Points(pg,new T.ShaderMaterial({uniforms:dust.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float s;uniform float time,sz;uniform vec3 box,ctr,vel;varying float a;void main(){vec3 p=fract(position+vec3(sin(time*.3+s*40.)*.02,0.,cos(time*.25+s*50.)*.02)+vel*time*(.4+s)/box+.5)-.5;a=.35+.65*s;vec4 q=viewMatrix*vec4(ctr+p*box,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(sz*(40.+90.*s)/max(1.,-q.z),1.5,26.);a*=smoothstep(.6,3.,-q.z)*smoothstep(.5,.42,max(abs(p.x),max(abs(p.y),abs(p.z))));}`,
 fragmentShader:`uniform vec3 col;uniform float a;varying float a_;varying float aa;void main(){vec2 p=abs(gl_PointCoord-.5);gl_FragColor=vec4(col,1.)*a;}`.replace('varying float a_;varying float aa;','')}));dm.frustumCulled=false;dust.m=dm;scene.add(dm);noCast.push(dm);
/* ciljevi rendera */
const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
export const rtMir=RT(W/2,H/2);
const mkMain=()=>{const r=RT(W,H,{samples:4});r.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);return r;};
export const rtA=mkMain();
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
function shadowPass(){const o=noCast.concat(skyM,floor).map(m=>[m,m.visible]);o.forEach(a=>a[0].visible=false);for(const v of casters)v.m.material=v.shMat;
 renderer.setRenderTarget(rtSh);renderer.clear();G.shMap.value=null;renderer.render(scene,shCam);G.shMap.value=rtSh.depthTexture;for(const v of casters)v.m.material=v.mat;o.forEach(a=>a[0].visible=a[1]);}
/* ---------- pod sa refleksijom ---------- */
const flV=`uniform mat4 shM;varying vec3 vW,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 s=shM*w;vL=s.xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const floor=new T.Mesh(new T.PlaneGeometry(400,900),new T.ShaderMaterial({uniforms:{...G,rf:{value:rtMir.texture}},vertexShader:flV,fragmentShader:`precision highp float;varying vec3 vW;uniform sampler2D rf;`+LIGHT+`
void main(){vec2 s=gl_FragCoord.xy/vec2(${W}.,${H}.);float ds=distance(cameraPosition,vW);vec2 g=vW.xz/vec2(4.,5.);vec2 f=abs(fract(g)-.5);float fw=fwidth(g.x)+fwidth(g.y);float ln=smoothstep(.49-fw,.5,max(f.x,f.y))*exp(-ds*.02);float r=hh(floor(g+.5));
 vec3 n=vec3(0.,1.,0.),v=normalize(cameraPosition-vW);float gr=hh(floor(vW.xz*40.));vec3 rc=vec3(0.);float bl=.0025+.006*r;float a0=hh(gl_FragCoord.xy)*6.28;for(int i=0;i<16;i++){float a=a0+float(i)*2.4,q=sqrt((float(i)+.5)/16.);rc+=min(texture2D(rf,s+vec2(cos(a)*.6,sin(a)*1.4)*q*bl).rgb,vec3(.6));}rc/=16.;
 vec3 a=vec3(.020,.026,.031)*(.8+.4*r);vec3 c=light(a,n,vW,.35,0.,0.);float F=.16+.75*pow(1.-max(v.y,0.),3.);c+=rc*F*(.75+.25*r);c*=1.-.55*ln;c+=vec3(.012,.05,.045)*ln;gl_FragColor=vec4(fog(c,vW,0.),1.);}`}));floor.rotation.x=-Math.PI/2;floor.position.z=-215;floor.frustumCulled=false;scene.add(floor);
const cMat=(pos,look,fov,roll)=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(...pos);const f=V3(...look).sub(cam.position).normalize();const up=V3(0,1,0);if(Math.abs(f.y)>.98)up.set(0,0,-1);const rt=V3().crossVectors(f,up).normalize(),uu=V3().crossVectors(rt,f);cam.up.copy(uu.multiplyScalar(Math.cos(roll)).addScaledVector(rt,Math.sin(roll)));cam.lookAt(...look);cam.updateMatrixWorld(true);return new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);};
export function draw(o){
  const pr=cMat(o.prev.p,o.prev.l,o.prev.fov,o.prev.roll||0),vp=cMat(o.now.p,o.now.l,o.now.fov,o.now.roll||0);
  fx.pVP.value.copy(pr);fx.iVP.value.copy(vp).invert();
  G.shOn.value=1;shadowFor(...o.sh);shadowPass();
  G.mir.value=1;const fv=floor.visible;floor.visible=false;const bv=beams.map(b=>b.visible);beams.forEach(b=>b.visible=false);const dv=dust.m.visible;dust.m.visible=false;renderer.setRenderTarget(rtMir);renderer.setClearColor(0,1);renderer.clear();renderer.render(scene,cam);G.mir.value=0;floor.visible=fv;beams.forEach((b,i)=>b.visible=bv[i]);dust.m.visible=dv;
  renderer.setRenderTarget(rtA);renderer.clear();renderer.render(scene,cam);
  const c=rtA.texture,d=rtA.depthTexture;
  if(!quality.lo){mAO.uniforms.d.value=d;mAO.uniforms.tanf.value=Math.tan(cam.fov*Math.PI/360)*2;mAO.uniforms.rad.value=o.aoR||1.2;run(mAO,rtAO);mAOb.uniforms.a.value=rtAO.texture;mAOb.uniforms.d.value=d;run(mAOb,rtAO2);}else{renderer.setRenderTarget(rtAO2);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.setClearColor(0,1);}
  mBr.uniforms.c.value=c;mBr.uniforms.th.value=o.th??1;run(mBr,rtQ);
  const bl=(a,b,w,h)=>{mBl.uniforms.c.value=a.texture;mBl.uniforms.dr.value.set(1/w,0);run(mBl,b);mBl.uniforms.c.value=b.texture;mBl.uniforms.dr.value.set(0,1/h);run(mBl,a);};
  if(fx.gk.value>0){const s=V3(...(o.ray||[0,0,0])).project(cam);mGr.uniforms.sp.value.set(s.x*.5+.5,s.y*.5+.5);mGr.uniforms.c.value=rtQ.texture;run(mGr,rtG);}
  bl(rtQ,rtQ2,qw,qh);mCp.uniforms.c.value=rtQ.texture;run(mCp,rtS);bl(rtS,rtS2,qw/2,qh/2);bl(rtS,rtS2,qw/4,qh/4);bl(rtS,rtS2,qw/8,qh/8);
  Object.assign(fx.c,{value:c});fx.d.value=d;fx.ao.value=rtAO2.texture;fx.b1.value=rtQ.texture;fx.b2.value=rtS.texture;fx.gr.value=rtG.texture;
  run(mFin,null);
}
export function project(p){const v=V3(...p).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H,v.z<1];}
