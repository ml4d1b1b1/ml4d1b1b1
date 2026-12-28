// GAME CHECK render: dnevno svjetlo, beton, sjene, SSAO, volumetrijski dim, zamućenje pokreta kamere, grading.
import * as T from 'three';export {T};
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];};
export const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.autoClear=false;renderer.outputColorSpace=T.LinearSRGBColorSpace;
export const cam=new T.PerspectiveCamera(58,W/H,.12,260);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SUN=V(.62,.70,.52).normalize();
/* šum: 2D za beton, 3D za dim */
function noise2(n,seed){const r=rng(seed),L=[4,8,16,32,64,128].map(k=>({k,v:Float32Array.from({length:k*k},r)}));const d=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let o=[0,0];L.forEach((l,i)=>{const u=x/n*l.k,v=y/n*l.k,a=u|0,b=v|0,f=u-a,g=v-b,s=f*f*(3-2*f),t=g*g*(3-2*g),q=(i,j)=>l.v[(j%l.k)*l.k+i%l.k],m=lerp(lerp(q(a,b),q(a+1,b),s),lerp(q(a,b+1),q(a+1,b+1),s),t);if(i<4)o[0]+=m*[.5,.28,.15,.07][i];if(i>1)o[1]+=m*[0,0,.4,.3,.2,.1][i];});const p=(y*n+x)*4;d[p]=o[0]*255;d[p+1]=o[1]*255;d[p+2]=r()*255;d[p+3]=255;}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
function noise3(n,seed){const r=rng(seed),L=[4,8,16].map(k=>({k,v:Float32Array.from({length:k*k*k},r)}));const d=new Uint8Array(n*n*n);
 for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){let o=0;L.forEach((l,i)=>{const k=l.k,c=[x,y,z].map(q=>q/n*k),a=c.map(Math.floor),f=c.map((q,j)=>{const e=q-a[j];return e*e*(3-2*e);});let m=0;for(let c8=0;c8<8;c8++){const e=[c8&1,c8>>1&1,c8>>2];m+=l.v[((a[2]+e[2])%k*k+(a[1]+e[1])%k)*k+(a[0]+e[0])%k]*(e[0]?f[0]:1-f[0])*(e[1]?f[1]:1-f[1])*(e[2]?f[2]:1-f[2]);}o+=m*[.55,.3,.15][i];});d[(z*n+y)*n+x]=o*255;}
 const t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;}
const N2=noise2(512,11),N3=noise3(48,5);
/* svjetlo */
const G={sun:{value:SUN},shM:{value:new T.Matrix4()},shMap:{value:null},n2:{value:N2},flat:{value:0},lamp:{value:V()},lampC:{value:V()}};
export const uni=G;
const LIB=`uniform vec3 sun,lamp,lampC;uniform mat4 shM;uniform highp sampler2D shMap;uniform sampler2D n2;uniform float flat_;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.80,.70,.58),vec3(.20,.36,.52),pow(h,.55));c+=vec3(1.,.72,.42)*pow(max(dot(d,sun),0.),10.)*.35;return c;}
float shad(vec3 w,vec3 n){vec4 s=shM*vec4(w+n*.035,1.);vec3 q=s.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float a=0.;float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;for(int i=0;i<8;i++){float g=float(i)*2.4+r;vec2 o=vec2(cos(g),sin(g))*sqrt((float(i)+.5)/8.)*2.4/2048.;a+=step(q.z-.0012,texture2D(shMap,q.xy+o).r);}return a/8.;}
vec3 lit(vec3 a,vec3 n,vec3 w,float gl,float me){vec3 v=normalize(cameraPosition-w);float s=shad(w,n);float nl=max(dot(n,sun),0.)*s;vec3 amb=mix(vec3(.17,.145,.12),vec3(.21,.27,.34),n.y*.5+.5)+vec3(.09,.07,.05)*max(dot(n,normalize(vec3(-sun.x,.1,-sun.z))),0.);
 vec3 c=a*(1.-me)*(vec3(2.55,2.08,1.55)*nl+amb*1.35);vec3 hv=normalize(sun+v);float p=mix(8.,260.,gl*gl);vec3 f0=mix(vec3(.04),a,me);float fr=pow(1.-max(dot(n,v),0.),5.);
 c+=(f0+fr*.3*gl)*(vec3(2.5,2.,1.5)*pow(max(dot(n,hv),0.),p)*s*mix(.15,3.5,gl)+sky(reflect(-v,n))*mix(.08,.95,gl));
 vec3 l=lamp-w;c+=a*lampC*max(dot(n,normalize(l)),0.)/(1.+dot(l,l)*2.);return c;}
vec3 haze(vec3 c,vec3 w){vec3 d=w-cameraPosition;float l=length(d);float f=1.-exp(-pow(l*.0145,1.7));return mix(c,sky(normalize(vec3(d.x,abs(d.y)*.3+.02*l,d.z)))*.92,f);}`.replace('uniform float flat_;','');
export const scene=new T.Scene(),shScene=new T.Scene();
/* instancirani blokovi od betona: aM = [vrsta, sjaj, metal, faza] ; vrsta 0 beton,1 obojen, 2 pod */
const VI=`attribute vec3 aP,aS,aC;attribute vec4 aQ,aM;varying vec3 vW,vN,vC,vO,vS;varying vec4 vM;vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#ifdef SH
uniform mat4 shM;
#endif
void main(){vec3 w=aP+rot(position*aS,aQ);vN=rot(normal,aQ);vW=w;vC=aC;vO=position*aS;vS=aS;vM=aM;
#ifdef SH
gl_Position=shM*vec4(w,1.);
#else
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
#endif
}`;
const FI=`precision highp float;varying vec3 vW,vN,vC,vO,vS;varying vec4 vM;`+LIB+`void main(){vec3 n=normalize(vN);vec3 an=abs(n);float ph=vM.w;vec3 P=vW;if(ph>5.){ph-=10.;P-=vec3(9.6,-8.9,-138.);}vec3 lo=vO+ph*3.7;
 vec3 e=vS*.5-abs(vO);float ed=min(max(e.x,min(e.y,e.z)),max(min(e.x,e.y),e.z)); // rastojanje do ivice
 bool top=an.y>.6;vec2 uv=top?P.xz:(an.x>an.z?vec2(lo.z,P.y):vec2(lo.x,P.y));
 vec3 b1=texture2D(n2,uv*.09+ph).rgb,b2=texture2D(n2,uv*.61+ph*2.).rgb;vec3 a=vC;float gl=vM.y;
 if(vM.x<1.5){float big=b1.r-.5,fine=b2.g-.5;a*=1.+big*.55+fine*.34;
  float st=texture2D(n2,vec2(uv.x*.55,uv.y*.035)).g;if(!top)a*=1.-smoothstep(.5,.72,st)*.22*smoothstep(0.,2.5,vS.y);
  if(vM.x<.5){vec2 g=abs(fract(uv/vec2(1.8,1.2)+vec2(.5,.0))-.5)*vec2(1.8,1.2);float fw=length(fwidth(uv))*.8+.0015;float ln=1.-smoothstep(.007,.007+fw,min(.9-g.x,.6-g.y));a*=1.-ln*.42*(top?.5:1.);
   vec2 h=abs(fract(uv/vec2(.9,1.2)+vec2(.0,.0))-.5)*vec2(.9,1.2);float ho=length(h);a*=1.-.5*(1.-smoothstep(.026,.026+fw,ho))*(top?0.:1.);}
  float we=1.-smoothstep(.0,.035,ed);a=mix(a,a*1.35+.03,we*.6*smoothstep(.35,.6,b2.r));}
 else {a*=1.+(b1.r-.5)*.6+(b2.g-.5)*.45;gl*=.6+b1.r;}
 n=normalize(n+(b2.rgb-.5).xzy*.10*(vM.x<1.5?1.:.6));vec3 c=lit(a,n,vW,gl,vM.z);gl_FragColor=vec4(haze(c,vW),1.);}`;
const box=new T.BoxGeometry(1,1,1),FSH=`void main(){gl_FragColor=vec4(1.);}`;
export class Blocks{constructor(cap,dyn){this.n=0;this.cap=cap;const g=this.g=new T.InstancedBufferGeometry();g.index=box.index;g.setAttribute('position',box.attributes.position);g.setAttribute('normal',box.attributes.normal);const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);if(dyn)a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a;};this.P=A('aP',3);this.S=A('aS',3);this.C=A('aC',3);this.Q=A('aQ',4);this.M=A('aM',4);
  this.m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:VI,fragmentShader:FI,uniforms:G}));this.s=new T.Mesh(g,new T.ShaderMaterial({vertexShader:VI,fragmentShader:FSH,uniforms:G,defines:{SH:1},side:T.DoubleSide}));for(const o of[this.m,this.s])o.frustumCulled=false;scene.add(this.m);shScene.add(this.s);}
 put(p,s,c,m=[0,.2,0],ry=0,rx=0){const i=this.n++;if(i>=this.cap)throw Error('Blocks cap');this.P.array.set(p,i*3);this.S.array.set(s,i*3);this.C.array.set(c,i*3);const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0,'YXZ'));this.Q.array.set([q.x,q.y,q.z,q.w],i*4);this.M.array.set([...m,(i*.137)%1],i*4);return i;}
 done(){this.g.instanceCount=this.n;for(const a of[this.P,this.S,this.C,this.Q,this.M])a.needsUpdate=true;return this;}}
/* obična mreža + boja nanijeta na zid (dekal) */
const VM=`varying vec3 vW,vN;varying vec2 vU;varying vec3 vO;
#ifdef SH
uniform mat4 shM;
#endif
void main(){vU=uv;vO=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;
#ifdef SH
gl_Position=shM*w;
#else
gl_Position=projectionMatrix*viewMatrix*w;
#endif
}`;
const FD=`precision highp float;varying vec3 vW,vN;varying vec2 vU;uniform sampler2D map;uniform float rev,op,glow;`+LIB+`void main(){vec4 m=texture2D(map,vU);vec3 w1=texture2D(n2,vU*vec2(1.7,1.3)).rgb;float al=m.a*smoothstep(.10,.27,w1.g)*op;al*=smoothstep(0.,.05,rev*1.06-vU.x-(w1.r-.5)*.05);if(al<.004)discard;vec3 a=pow(m.rgb/max(m.a,.001),vec3(2.2));vec3 c=lit(a*(.85+.3*w1.g),normalize(vN),vW,.25,0.)+a*glow;gl_FragColor=vec4(haze(c,vW),al);}`;
const FO=`precision highp float;varying vec3 vW,vN,vO;uniform float em;`+LIB+`void main(){vec3 n=normalize(vN);float y=vO.y,r=length(vO.xz);vec3 a=vec3(.030,.040,.050);float gl=.62,me=.0;vec3 e=vec3(0.);
 float an=atan(vO.z,vO.x);
 if(abs(y-.055)<.030){a=vec3(1.,.235,.022);gl=.5;}
 if(abs(y+.075)<.008){a=vec3(.05,.58,.44);e=a*(.55+2.2*em);}
 if(y>.142){a=vec3(.56,.57,.56);me=.85;gl=.72;}
 if(y<-.142){a=vec3(.30,.31,.32);me=.85;gl=.6;}
 float k=step(.5,fract(an*3.5))*step(abs(y+.018),.028);a*=1.-.45*k;
 float w=texture2D(n2,vec2(an*.5,y*3.)).g;a*=.75+.5*w;gl*=.7+.5*w;a+=vec3(.12)*smoothstep(.63,.70,w)*step(y,.142)*.5;
 gl_FragColor=vec4(haze(lit(a,n,vW,gl,me)+e,vW),0.);}`;
const FE=`precision highp float;uniform vec3 col;uniform float op;varying vec2 vU;void main(){float a=op;gl_FragColor=vec4(col*a,a);}`;
export function mesh(geo,fs,u={},o={}){const m=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:VM,fragmentShader:fs,uniforms:{...G,...u},side:o.side??T.FrontSide,transparent:!!o.tr,depthWrite:!o.tr,blending:o.add?T.AdditiveBlending:T.NormalBlending,polygonOffset:!!o.tr,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.u=m.material.uniforms;m.frustumCulled=!!o.tr;scene.add(m);if(o.cast){m.sh=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:VM,fragmentShader:FSH,uniforms:G,defines:{SH:1},side:T.DoubleSide}));m.sh.frustumCulled=false;m.sh.matrixAutoUpdate=false;shScene.add(m.sh);}return m;}
/* tekst nanijet na površinu: linije {t,s,w,c,f,y,x,al} u pikselima platna */
export function decal(w,h,lines,o={}){const px=o.px||200,c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(h*px);const g=c.getContext('2d');if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height);}
 for(const l of lines){if(l.rect){g.fillStyle=l.c;g.fillRect(...l.rect.map(v=>v*px));continue;}let s=l.s*px;g.fillStyle=l.c||'#0B1014';g.textBaseline='middle';const F=()=>g.font=`${l.w||700} ${s}px "${l.f||'Space Grotesk'}"`;F();const mx=(l.max||w*.96)*px;const mw=g.measureText(l.t).width;if(mw>mx){s*=mx/mw;F();}g.textAlign=l.al||'left';g.fillText(l.t,(l.x??.02*w)*px,l.y*px);}
 const t=new T.CanvasTexture(c);t.anisotropy=8;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const m=mesh(new T.PlaneGeometry(w,h),FD,{map:{value:t},rev:{value:1},op:{value:1},glow:{value:o.glow||0}},{tr:1});m.position.set(...(o.p||[0,0,0]));m.rotation.order='YXZ';m.rotation.set(o.rx||0,o.ry||0,0);return m;}
export const canister=()=>{const p=[[0,-.165],[.062,-.165],[.074,-.155],[.074,-.142],[.082,-.136],[.082,.136],[.074,.142],[.074,.150],[.05,.166],[.034,.168],[.034,.196],[.026,.202],[0,.202]].map(q=>new T.Vector2(...q));const g=new T.LatheGeometry(p,40);const m=mesh(g.toNonIndexed(),FO,{em:{value:0}},{cast:1,side:T.DoubleSide});m.geometry.computeVertexNormals();const h=new T.LatheGeometry(p,40);m.geometry=h;m.sh.geometry=h;return m;};
export const glowMesh=(geo,col)=>mesh(geo,FE,{col:{value:V(...lin(col))},op:{value:1}},{tr:1,add:1,side:T.DoubleSide});
/* nebo */
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{...G,iv:{value:new T.Matrix4()}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:`varying vec2 q;uniform mat4 iv;`+LIB+`void main(){vec4 a=iv*vec4(q,1.,1.);vec3 d=normalize(a.xyz/a.w-cameraPosition);gl_FragColor=vec4(sky(d),1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
/* mete */
const mk=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const shRT=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter});G.shMap.value=shRT.depthTexture;
const main=mk(W,H,{samples:4,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)}),ao=mk(W/2,H/2),vol=mk(W/2,H/2),comp=mk(W,H),blur=mk(W,H),b1=mk(W/4,H/4),b2=mk(W/4,H/4);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();quad.frustumCulled=false;qs.add(quad);
const pass=(fs,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;varying vec2 u;`+fs});
const draw=(m,rt)=>{quad.material=m;renderer.setRenderTarget(rt);renderer.render(qs,oc);};
const D={value:main.depthTexture},IP={value:new T.Matrix4()},IV={value:new T.Matrix4()},PV={value:new T.Matrix4()},CP={value:V()},TM={value:0};
const POS=`uniform highp sampler2D D;uniform mat4 IP,IV;vec3 vp(vec2 q){vec4 a=IP*vec4(q*2.-1.,texture2D(D,q).r*2.-1.,1.);return a.xyz/a.w;}`;
const aoM=pass(POS+`void main(){float d=texture2D(D,u).r;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u);vec2 e=vec2(2./1080.,2./1920.);vec3 a=vp(u+vec2(e.x,0.))-p,b=vp(u-vec2(e.x,0.))-p,c=vp(u+vec2(0.,e.y))-p,f=vp(u-vec2(0.,e.y))-p;vec3 dx=abs(a.z)<abs(b.z)?a:-b,dy=abs(c.z)<abs(f.z)?c:-f;vec3 n=normalize(cross(dx,dy));float r=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283,o=0.;float R=.55;float sr=clamp(R/-p.z*.9,.004,.12);for(int i=0;i<12;i++){float g=float(i)*2.4+r;vec2 q=u+vec2(cos(g),sin(g)*.5625)*sr*sqrt((float(i)+.5)/12.);vec3 v=vp(q)-p;float l=length(v);o+=max(0.,dot(n,v)/(l+.001)-.08)*smoothstep(R*1.6,R*.3,l);}gl_FragColor=vec4(clamp(1.-o/12.*1.9,0.,1.));}`,{D,IP,IV});
export const NS=3;export const SM={c:{value:[...Array(NS)].map(()=>new T.Vector4())},s:{value:[...Array(NS)].map(()=>new T.Vector4(1,1,1,0))},ha:{value:V()},hb:{value:V(0,0,-1)},hr:{value:0}};
// c = centar.xyz, gustina ; s = poluose.xyz , provrtač (0/1)
const volM=pass(POS+`uniform highp sampler3D n3;uniform vec4 c[${NS}],s[${NS}];uniform vec3 ha,hb,sun,cp;uniform float hr,tm;
float den(vec3 w,int k){vec4 C=k==0?c[0]:k==1?c[1]:c[2],S=k==0?s[0]:k==1?s[1]:s[2];vec3 q=(w-C.xyz)/S.xyz;float r=length(q);if(r>1.35)return 0.;float t=tm;if(k==0&&C.z<-100.){w-=vec3(9.6,-8.9,-138.);t-=58.;}float n=texture(n3,w*.115+vec3(0.,-t*.012,t*.006)).r*.62+texture(n3,w*.41+vec3(t*.02,-t*.03,0.)).r*.38;float d=smoothstep(.0,.22,1.02-r+(n-.5)*1.15);
 if(S.w>.5&&hr>0.){vec3 a=w-ha;vec3 l=a-hb*dot(a,hb);d*=smoothstep(hr*.72,hr*1.12,length(l)+(n-.5)*.5);}return d*C.w;}
void main(){float z=texture2D(D,u).r;vec4 a=IP*vec4(u*2.-1.,z*2.-1.,1.);vec3 p=a.xyz/a.w;float L=length(p);vec3 rd=normalize((IV*vec4(p,0.)).xyz);vec3 col=vec3(0.);float tr=1.;float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 for(int k=0;k<${NS};k++){vec4 C=k==0?c[0]:k==1?c[1]:c[2],S=k==0?s[0]:k==1?s[1]:s[2];if(C.w<=0.)continue;vec3 o=(cp-C.xyz)/S.xyz/1.35,r=rd/S.xyz/1.35;float A=dot(r,r),B=dot(o,r),Q=B*B-A*(dot(o,o)-1.);if(Q<0.)continue;Q=sqrt(Q);float t0=max(0.,(-B-Q)/A),t1=min(L,(-B+Q)/A);if(t1<=t0)continue;float dt=(t1-t0)/26.;
  for(int i=0;i<26;i++){vec3 w=cp+rd*(t0+(float(i)+j)*dt);float d=den(w,k);if(d<.0004)continue;float sh=den(w+sun*.45,k)*.6+den(w+sun*1.1,k)*.4;float l=exp(-sh*1.5);vec3 lc=mix(vec3(.30,.36,.44),vec3(1.42,1.22,.98),l*(.75+.25*smoothstep(-1.,1.,(w.y-C.y)/S.y)));float e=exp(-d*dt*2.3);col+=tr*(1.-e)*lc*.80;tr*=e;if(tr<.02)break;}}
 gl_FragColor=vec4(col,tr);}`,{D,IP,IV,n3:{value:N3},c:SM.c,s:SM.s,ha:SM.ha,hb:SM.hb,hr:SM.hr,sun:G.sun,cp:CP,tm:TM});
const cmpM=pass(POS+`uniform sampler2D A,O,Vl;void main(){vec4 c=texture2D(A,u);vec2 e=vec2(1./540.,1./960.);float o=0.;vec4 v=vec4(0.);float z0=vp(u).z,ws=0.;for(int i=0;i<9;i++){vec2 q=u+vec2(float(i%3)-1.,float(i/3)-1.)*e;float w=exp(-abs(vp(q).z-z0)*3.)+.001;o+=texture2D(O,q).r*w;ws+=w;v+=texture2D(Vl,q);}v/=9.;gl_FragColor=vec4(c.rgb*mix(.18,1.,o/ws)*v.a+v.rgb,c.a);}`,{D,IP,IV,A:{value:main.texture},O:{value:ao.texture},Vl:{value:vol.texture}});
const mbM=pass(POS+`uniform sampler2D A;uniform mat4 PV;uniform float k;void main(){vec4 c=texture2D(A,u);vec3 w=(IV*vec4(vp(u),1.)).xyz;vec4 q=PV*vec4(w,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*k;float l=length(v*vec2(1080.,1920.));if(l>70.)v*=70./l;if(c.a<.5||l<.7){gl_FragColor=c;return;}float j=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));vec3 s=vec3(0.);float ws=0.;for(int i=0;i<9;i++){vec4 t=texture2D(A,u+v*((float(i)+j)/9.-.5));float g=t.a<.5?.0:1.;s+=t.rgb*g;ws+=g;}gl_FragColor=vec4(ws>0.?s/ws:c.rgb,1.);}`,{D,IP,IV,PV,A:{value:comp.texture},k:{value:.55}});
const brM=pass(`uniform sampler2D A;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(A,u+(vec2(float(i%2),float(i/2))-.5)*vec2(2./1080.,2./1920.)).rgb,vec3(6.));c/=4.;gl_FragColor=vec4(max(c-1.15,0.),1.);}`,{A:{value:blur.texture}});
const blM=pass(`uniform sampler2D A;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=texture2D(A,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`,{A:{value:null},d:{value:new T.Vector2()}});
const fnM=pass(`uniform sampler2D A,B;uniform float tm,ex;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(A,u).rgb+texture2D(B,u).rgb*.35;vec2 q=u-.5;c*=1.-dot(q,q)*.55;c=aces(c*ex);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.12);c=mix(c*vec3(.93,1.,1.06),c*vec3(1.04,1.,.95),smoothstep(.1,.7,l));c=pow(c,vec3(1./2.2));float g=fract(sin(dot(gl_FragCoord.xy+tm*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c+g*.022,1.);}`,{A:{value:blur.texture},B:{value:b2.texture},tm:TM,ex:{value:.80}});
export const expo=fnM.uniforms.ex;
const shC=new T.OrthographicCamera(-22,22,22,-22,1,90);
export function frame(t,prev,focus){ // prev = matrica pogleda prethodnog kadra
 TM.value=t;cam.updateMatrixWorld();CP.value.copy(cam.position);IP.value.copy(cam.projectionMatrixInverse);IV.value.copy(cam.matrixWorld);PV.value.copy(prev);sky.material.uniforms.iv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
 const s=44/2048;shC.position.copy(focus).addScaledVector(SUN,45);shC.up.set(0,1,0);shC.lookAt(focus);shC.updateMatrixWorld();const o=V().copy(focus).applyMatrix4(shC.matrixWorldInverse.copy(shC.matrixWorld).invert());const k=V(0,0,0).applyMatrix4(shC.matrixWorldInverse);const dx=k.x-Math.round(k.x/s)*s,dy=k.y-Math.round(k.y/s)*s;const X=V().setFromMatrixColumn(shC.matrixWorld,0),Y=V().setFromMatrixColumn(shC.matrixWorld,1);shC.position.addScaledVector(X,dx).addScaledVector(Y,dy);shC.updateMatrixWorld();shC.matrixWorldInverse.copy(shC.matrixWorld).invert();G.shM.value.multiplyMatrices(shC.projectionMatrix,shC.matrixWorldInverse);
 for(const m of scene.children)if(m.sh){m.updateMatrixWorld();m.sh.matrix.copy(m.matrixWorld);m.sh.matrixWorldNeedsUpdate=true;m.sh.visible=m.visible;}
 renderer.setRenderTarget(shRT);renderer.clear();renderer.render(shScene,shC);renderer.setRenderTarget(main);renderer.clear();renderer.render(scene,cam);
 draw(aoM,ao);const any=SM.c.value.some(c=>c.w>0);if(any)draw(volM,vol);else{renderer.setRenderTarget(vol);renderer.setClearColor(0,1);renderer.clear();}
 draw(cmpM,comp);draw(mbM,blur);draw(brM,b1);blM.uniforms.A.value=b1.texture;blM.uniforms.d.value.set(1/270*1.3,0);draw(blM,b2);blM.uniforms.A.value=b2.texture;blM.uniforms.d.value.set(0,1/480*1.3);draw(blM,b1);fnM.uniforms.B.value=b1.texture;draw(fnM,null);}
