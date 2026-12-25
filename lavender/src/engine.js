import * as T from 'three';export {T};
export const W=1080,H=1920;let q=1;
export const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.LinearSRGBColorSpace;
export const cam=new T.PerspectiveCamera(32,W/H,.05,400);
const HF={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};let main,half,B;
const full=new T.Mesh(new T.PlaneGeometry(2,2)),fs=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);fs.add(full);full.frustumCulled=false;
const mat=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
export const fx={focus:10,aper:0,bloom:.5,ca:.0012,grain:.03,vig:.55,scan:0,sat:1,warm:0,fade:1,exp:1};
const dofM=mat({c:{value:null},d:{value:null},n:{value:.05},f:{value:400},fo:{value:10},ap:{value:0},as:{value:H/W}},`uniform sampler2D c,d;uniform float n,f,fo,ap,as;
float L(vec2 p){float z=texture2D(d,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}float C(float z){return clamp(ap*abs(z-fo)/z,0.,.028);}
void main(){float z=L(v),r=C(z);vec3 s=min(texture2D(c,v).rgb,vec3(24.));float w=1.;float mx=max(r,.0);
for(int i=0;i<30;i++){float k=float(i)+.5,a=k*2.39996,R=sqrt(k/30.)*.024*step(.00001,ap);vec2 o=vec2(cos(a),sin(a)/as)*R;float zz=L(v+o),cc=C(zz);if(zz>z)cc=min(cc,r*1.4);float g=smoothstep(R-.0025,R+.0025,cc);s+=min(texture2D(c,v+o).rgb,vec3(24.))*g;w+=g;mx=max(mx,cc*g*.8);}
gl_FragColor=vec4(s/w,mx);}`);
const downM=mat({c:{value:null},p:{value:new T.Vector2()},th:{value:0}},`uniform sampler2D c;uniform vec2 p;uniform float th;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=min(texture2D(c,v+vec2(x,y)*p).rgb,vec3(14.));s/=9.;float l=max(s.r,max(s.g,s.b));s*=mix(1.,smoothstep(.55,1.5,l),th);gl_FragColor=vec4(s,1.);}`);
const upM=mat({c:{value:null},b:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D c,b;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture2D(b,v+vec2(x,y)*p).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(texture2D(c,v).rgb+s/16.,1.);}`);
const compM=mat({c:{value:null},h:{value:null},b:{value:null},t:{value:0},px:{value:new T.Vector2(W,H)},...Object.fromEntries(['bloom','ca','grain','vig','scan','sat','warm','fade','exp'].map(k=>[k,{value:0}]))},`uniform sampler2D c,h,b;uniform vec2 px;uniform float t,bloom,ca,grain,vig,scan,sat,warm,fade,exp;
float R(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 S(vec2 p){vec4 k=texture2D(h,p);return mix(texture2D(c,p).rgb,k.rgb,smoothstep(.0006,.0026,k.a));}
vec3 A(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=v-.5;vec2 o=d*dot(d,d)*ca*8.;vec3 k=vec3(S(v+o).r,S(v).g,S(v-o).b);k+=texture2D(b,v).rgb*bloom;k*=exp;
k*=1.-vig*smoothstep(.12,.62,dot(d*vec2(.95,.8),d*vec2(.95,.8))*2.6);float l0=max(dot(k,vec3(.3,.5,.2)),1e-4);vec3 hp=k*A(vec3(l0)).r/l0;hp=mix(hp,vec3(1.),smoothstep(1.3,4.,max(hp.r,max(hp.g,hp.b)))*.85);k=mix(A(k),clamp(hp,0.,1.),.68);float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,sat);k*=vec3(1.+warm*.09,1.+warm*.01,1.-warm*.1);
k=mix(k*12.92,1.055*pow(max(k,vec3(.00001)),vec3(1./2.4))-.055,step(.0031308,k));k=k*.985+vec3(.0128,.0142,.020);float y=v.y*px.y;k*=1.-scan*(.5+.5*sin(y*6.28318/4.));
k+=(R(gl_FragCoord.xy+fract(t*7.13)*311.)+R(gl_FragCoord.xy+fract(t*3.77)*173.)-1.)*grain*(.45+.9*(1.-l));gl_FragColor=vec4(k*fade,1.);}`);
export function quality(k){q=k;const w=W*k|0,h=H*k|0;renderer.setSize(w,h,false);[main,half,...(B||[])].forEach(r=>r&&r.dispose());main=new T.WebGLRenderTarget(w,h,{...HF,depthBuffer:true,samples:k<1?0:4});main.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);half=new T.WebGLRenderTarget(w>>1,h>>1,HF);B=[1,2,3,4,5,6].map(i=>new T.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),HF));B.up=[1,2,3,4,5].map(i=>new T.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),HF));}
quality(1);
const pass=(m,to)=>{full.material=m;renderer.setRenderTarget(to);renderer.render(fs,oc);};
export function draw(scene,t){renderer.setRenderTarget(main);renderer.render(scene,cam);
 const u=dofM.uniforms;u.c.value=main.texture;u.d.value=main.depthTexture;u.n.value=cam.near;u.f.value=cam.far;u.fo.value=fx.focus;u.ap.value=fx.aper;pass(dofM,half);
 let src=half;B.forEach((r,i)=>{downM.uniforms.c.value=src.texture;downM.uniforms.p.value.set(.9/src.width,.9/src.height);downM.uniforms.th.value=i?0:1;pass(downM,r);src=r;});
 for(let i=4;i>=0;i--){upM.uniforms.c.value=B[i].texture;upM.uniforms.b.value=src.texture;upM.uniforms.p.value.set(1/src.width,1/src.height);pass(upM,B.up[i]);src=B.up[i];}
 const c=compM.uniforms;c.c.value=main.texture;c.h.value=half.texture;c.b.value=src.texture;c.t.value=t;c.px.value.set(W,H);for(const k of['bloom','ca','grain','vig','scan','sat','warm','fade','exp'])c[k].value=fx[k];c.bloom.value*=.22;pass(compM,null);}
/* ---------- pomoćnici ---------- */
export const lin=(h,k=1)=>new T.Color(h).multiplyScalar(k);   // hex → linearno, uz HDR faktor
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});f&&f(g,w,h);return c;}
export function tex(c,near=false,srgb=true,rep){const x=new T.CanvasTexture(c);x.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(near){x.magFilter=T.NearestFilter;x.minFilter=T.LinearMipmapLinearFilter;}x.anisotropy=8;if(rep){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(...rep);}return x;}
// Tanka linija: traka okrenuta ka kameri, HDR sjaj
export class Line{constructor(n=520){this.n=n;const g=new T.BufferGeometry();this.pos=new Float32Array(n*6);this.uv=new Float32Array(n*4);const id=[];for(let i=0;i<n;i++){this.uv.set([i/(n-1),0,i/(n-1),1],i*4);if(i<n-1){const a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2);}}
 g.setAttribute('position',new T.BufferAttribute(this.pos,3));g.setAttribute('uv',new T.BufferAttribute(this.uv,2));g.setIndex(id);
 this.m=new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,uniforms:{c:{value:new T.Color()},a:{value:1},s:{value:0},e:{value:1},f0:{value:.0},f1:{value:.0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform vec3 c;uniform float a,s,e,f0,f1;void main(){float w=abs(v.y-.5)*2.;float k=smoothstep(1.,.55,w);float m=step(s,v.x)*step(v.x,e);float fd=(f0>0.?smoothstep(0.,f0,v.x):1.)*(f1>0.?smoothstep(1.,1.-f1,v.x):1.);gl_FragColor=vec4(c,k*m*a*fd);if(gl_FragColor.a<.06)discard;}'});
 this.mesh=new T.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.renderOrder=20;}
 set(f,w,col,{a=1,s=0,e=1,f0=0,f1=0}={}){const n=this.n,p=[],A=new T.Vector3(),D=new T.Vector3(),V=new T.Vector3();for(let i=0;i<n;i++)p.push(f(i/(n-1)));
  for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],o=p[i];D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);V.set(cam.position.x-o[0],cam.position.y-o[1],cam.position.z-o[2]);A.crossVectors(D,V).normalize().multiplyScalar((typeof w==='function'?w(i/(n-1),V.length()):w)/2);this.pos.set([o[0]+A.x,o[1]+A.y,o[2]+A.z,o[0]-A.x,o[1]-A.y,o[2]-A.z],i*6);}
  this.mesh.geometry.attributes.position.needsUpdate=true;const u=this.m.uniforms;u.c.value.copy(col);u.a.value=a;u.s.value=s;u.e.value=e;u.f0.value=f0;u.f1.value=f1;this.mesh.visible=a>.003;}}
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color();
export class Inst{constructor(geo,m,n){this.mesh=new T.InstancedMesh(geo,m,n);this.mesh.frustumCulled=false;this.mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);this.max=n;this.n=0;}
 reset(){this.n=0;}put(p,s,r,col,k=1){if(this.n>=this.max)return;_p.set(...p);_s.set(...s);_e.set(...(r||[0,0,0]));_q.setFromEuler(_e);_m.compose(_p,_q,_s);this.mesh.setMatrixAt(this.n,_m);if(col){_c.copy(col).multiplyScalar(k);this.mesh.setColorAt(this.n,_c);}this.n++;}
 done(){this.mesh.count=this.n;this.mesh.visible=this.n>0;this.mesh.instanceMatrix.needsUpdate=true;this.mesh.instanceColor.needsUpdate=true;}}
