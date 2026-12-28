import * as T from 'three';
const J=u=>fetch(u).then(r=>r.json()),tm=await J('/film/tajming.json'),geo=await J('/bake/geo.json'),L=await J('/board/layout.json');
const SK=+new URLSearchParams(location.search).get('s')||1,W=1080*SK,H=1920*SK,FOV=35,D2R=Math.PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rn=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rn.setSize(W,H,false);rn.outputColorSpace=T.LinearSRGBColorSpace;rn.autoClear=false;
const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('nema '+u));i.src=u});
const tex=async(u,mip=true)=>{const t=new T.Texture(await img(u));t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t};
const base=await tex('/bake/baza.jpg'),kon=await tex('/bake/konac.jpg'),clipT=[new T.Texture(),new T.Texture()];clipT.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter});
const buf=await(await fetch('/bake/geo.bin')).arrayBuffer(),G={};
for(const g of geo.groups){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,g.o,g.nv*3),3));let o=g.o+g.nv*12;if(g.nn){b.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf,o,g.nn*3),3));o+=g.nn*12;}b.setIndex(new T.BufferAttribute(new Uint32Array(buf,o,g.ni),1));G[g.n]=b;}
const sc=new T.Scene(),cam=new T.PerspectiveCamera(FOV,W/H,.3,80);cam.matrixAutoUpdate=false;
const U={uQ:{value:0},uW:{value:0},uT:{value:0},uC:{value:new T.Vector3()},uK:{value:0},uV:{value:clipT[0]},uM:{value:clipT[1]},uMa:{value:0},uR:{value:0}};
const light=`uniform float uQ,uW,uT;uniform vec3 uC;
float lit(vec2 p){vec2 d=max(abs(p-vec2(.65,-6.75))-vec2(1.95,1.12),0.);float q=1.-smoothstep(.0,.75,length(d));float a=mix(1.,mix(.006,1.,uQ),q);vec2 e=max(abs(p-vec2(-3.3,-4.7))-vec2(1.4,.62),0.);a*=mix(1.,mix(.012,1.,uW),1.-smoothstep(0.,.55,length(e)));vec2 h=max(abs(p-vec2(3.55,-.55))-vec2(1.05,1.75),0.);a*=mix(1.,mix(.03,1.,uT),1.-smoothstep(0.,.5,length(h)));return a*mix(1.,.5,smoothstep(.35,1.25,length((p-uC.xy)/vec2(uC.z,uC.z*1.6))));}`;
const cb=L.papers.cabin,vs='varying vec3 P;varying vec3 V;void main(){P=position;V=cameraPosition-position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
const baked=(map,vid)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,m:{value:map}},vertexShader:vs,fragmentShader:`varying vec3 P;uniform sampler2D m,uV;${light}
void main(){vec3 c=texture2D(m,vec2(P.x/12.2+.5,P.y/19.2+.5)).rgb;
${vid?`vec2 q=P.xy-vec2(${cb.x.toFixed(3)},${cb.y.toFixed(3)});float a=${(-cb.r*D2R).toFixed(5)};q=mat2(cos(a),sin(a),-sin(a),cos(a))*q/vec2(${cb.w.toFixed(3)},${cb.h.toFixed(3)})+.5;
vec2 i=(q-vec2(.06,.15))/vec2(.88,.795);if(i.x>0.&&i.x<1.&&i.y>0.&&i.y<1.&&P.z>.0){vec3 v=texture2D(uV,i).rgb;c=pow(v,vec3(.88))*(c/.50)*1.5;}`:''}
gl_FragColor=vec4(c*lit(P.xy),1.);}`});
sc.add(new T.Mesh(G.baza,baked(base,1)),new T.Mesh(G.konac,baked(kon,0)));
// okruzenje za metal: topla lampa gore desno, tamna soba, pluta ispod
const ec=document.createElement('canvas');ec.width=1024;ec.height=512;{const x=ec.getContext('2d');let g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#1c130c');g.addColorStop(.5,'#120c08');g.addColorStop(1,'#3a2614');x.fillStyle=g;x.fillRect(0,0,1024,512);const bl=(a,b,r,c)=>{const q=x.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,c);q.addColorStop(.35,c);q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,1024,512)};bl(700,150,70,'#fff0d0');bl(690,160,190,'#a8703a88');bl(200,250,120,'#40506055');bl(420,330,170,'#6b482a77');}
const et=new T.CanvasTexture(ec);et.mapping=T.EquirectangularReflectionMapping;et.colorSpace=T.SRGBColorSpace;const env=new T.PMREMGenerator(rn).fromEquirectangular(et).texture;
const lp=new T.PointLight(0xffc27a,170,0,2);lp.position.set(5.2,8.6,9.5);const lf=new T.PointLight(0xffb070,26,0,2);sc.add(lp,lf,new T.AmbientLight(0xffc890,.10));
const met=(c,r)=>{const m=new T.MeshStandardMaterial({color:c,roughness:r,metalness:1,envMap:env,envMapIntensity:2.6});m.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader='varying vec3 P;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nP=position;');h.fragmentShader='varying vec3 P;\n'+light+'\n'+h.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb*=lit(P.xy);');};return m};
sc.add(new T.Mesh(G.mesing,met(0xc79a58,.24)),new T.Mesh(G.caura,met(0xc39650,.2)),new T.Mesh(G.celik,met(0xa09a90,.3)),new T.Mesh(G.gvozdje,met(0x3a342e,.5)));
const mi=L.mirror;
sc.add(new T.Mesh(G.staklo,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:`varying vec3 P;varying vec3 V;uniform sampler2D uM;uniform float uMa,uR;${light}
void main(){vec2 q=(P.xy-vec2(${mi.x},${mi.y}))/${mi.rad};float r=length(q);vec3 v=normalize(V);vec2 f=q*.22-v.xy*vec2(1.,1.);
vec3 g=vec3(.012,.009,.007)+vec3(.55,.36,.18)*.16*exp(-14.*dot(f-vec2(.22,.30),f-vec2(.22,.30)))+vec3(.03,.02,.012)*smoothstep(-1.,1.,q.y);
vec3 c=texture2D(uM,q*.5+.5).rgb*mix(1.,.25,smoothstep(.72,1.,r));c=pow(c,vec3(1.05))*1.35;c=mix(g,c+g*.10,uMa);
vec2 e=(q-vec2(.10,-.04))/vec2(.29,.62);float a=atan(e.y,e.x)+.12*sin(3.*atan(e.y,e.x)),rr=length(e)+.03*sin(4.*a+1.);float ph=mod(atan(e.y,e.x)+2.2,6.28318)/6.28318;float w=.055+.012*sin(ph*40.);
float ring=smoothstep(w,w-.03,abs(rr-1.))*step(ph,uR)*step(.001,uR);c=mix(c,vec3(.50,.028,.022),ring*.92);gl_FragColor=vec4(c*lit(P.xy),1.);}`})));
// prasina
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77),NP=260,dp=new Float32Array(NP*3),dv=[];for(let i=0;i<NP;i++)dv.push([rnd()*12-6,rnd()*20-10,.7+rnd()*5,rnd()*6.28,.3+rnd()]);
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dm=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying float a;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(34./-m.z,1.5,9.);a=smoothstep(-9.,8.,position.x+position.y);}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.42)*.16*a*smoothstep(1.,0.,r),1.);}'}));dm.frustumCulled=false;sc.add(dm);
const PT={type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,magFilter:T.LinearFilter,minFilter:T.LinearFilter},A=new T.WebGLRenderTarget(W,H,PT),B=new T.WebGLRenderTarget(W,H,{...PT,depthBuffer:false});
const q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();q.frustumCulled=false;qs.add(q);const qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const add=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{t:{value:A.texture},w:{value:1}},vertexShader:qv,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(2.6))*w,1.);}'});
const fin=new T.ShaderMaterial({depthTest:false,uniforms:{t:{value:B.texture},s:{value:0}},vertexShader:qv,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float s;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture2D(t,u).rgb,b=vec3(0.);for(int i=0;i<16;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.5)*.011;b+=max(texture2D(t,u+vec2(cos(a),sin(a)*.5625)*r).rgb-.55,0.);}c+=b/16.*.28;
vec2 d=(u-.5)*vec2(1.05,1.);c*=1.-.72*smoothstep(.26,.78,length(d));c*=1.12;c=c/(1.+max(c-.75,0.)*.55);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
float n=h(floor(gl_FragCoord.xy/1.5)+s*vec2(17.3,9.1))-.5;c+=n*.034*(1.-.5*c);gl_FragColor=vec4(c,1.);}`});
// monotona kubna interpolacija: bez preletanja, zastoji ostaju zastoji
const K=tm.keys,nk=K.length,sl=[];for(let c=1;c<7;c++){const d=[],m=[];for(let i=0;i<nk-1;i++)d.push((K[i+1][c]-K[i][c])/(K[i+1][0]-K[i][0]));m.push(d[0]*.5);for(let i=1;i<nk-1;i++){if(d[i-1]*d[i]<=0)m.push(0);else{const a=K[i+1][0]-K[i][0],b=K[i][0]-K[i-1][0],w1=2*a+b,w2=a+2*b;m.push((w1+w2)/(w1/d[i-1]+w2/d[i]));}}m.push(m[0]);sl.push(m);}
const at=t=>{t=clamp(t,0,tm.dur);let i=0;while(i<nk-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],s=(t-K[i][0])/h,r=[];for(let c=1;c<7;c++){const m=sl[c-1];r.push((2*s**3-3*s*s+1)*K[i][c]+(s**3-2*s*s+s)*h*m[i]+(3*s*s-2*s**3)*K[i+1][c]+(s**3-s*s)*h*m[i+1]);}return r;};
window.camAt=at;
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),PS=new T.Vector3();
function pose(t,ox,oy,jx,jy){let[x,y,w,p,ya,ro]=at(t);y+=.035*Math.sin(t*.9)*w*.05;x+=.03*Math.sin(t*.7+1)*w*.05;const D=w/(2*Math.tan(FOV*D2R/2)*W/H);p*=D2R;ya*=D2R;Z.set(Math.sin(ya)*Math.cos(p),-Math.sin(p),Math.cos(ya)*Math.cos(p));const ty=y-w*.10;X.set(0,1,0).cross(Z).normalize();Y.copy(Z).cross(X);const c=Math.cos(ro*D2R),s=Math.sin(ro*D2R),x2=X.clone().multiplyScalar(c).addScaledVector(Y,s),y2=Y.clone().multiplyScalar(c).addScaledVector(X,-s);
const A=w*.036*(w>8?.25:1);ox*=A;oy*=A;PS.set(x,ty,.15).addScaledVector(Z,D).addScaledVector(x2,ox).addScaledVector(y2,oy);cam.matrix.makeBasis(x2,y2,Z).setPosition(PS);cam.matrixWorld.copy(cam.matrix);cam.matrixWorldInverse.copy(cam.matrix).invert();cam.updateProjectionMatrix();const e=cam.projectionMatrix.elements;e[8]=-e[0]*ox/D+jx*2/W;e[9]=-e[5]*oy/D+jy*2/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();U.uC.value.set(x,y,w);lf.position.set(x+2.2,y+2.6,3.4);}
cam.matrixWorldAutoUpdate=false;
const hal=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},cache={},NF={koliba:tm.nk,ogledalo:tm.no};
const cnt={koliba:0,ogledalo:0};for(const k in cnt)cnt[k]=await J('/broj/'+k);
async function clip(k,i,t){const n=clamp(Math.floor(i),0,cnt[k]-1)+1;if(cache[k]===n)return;cache[k]=n;t.image=await img(`/clip/${k}/${String(n).padStart(3,'0')}.jpg`);t.needsUpdate=true;}
const logo=await img('/assets/logo.png'),lc=await (async()=>{const c=document.createElement('canvas');c.width=logo.width;c.height=logo.height;const x=c.getContext('2d');x.drawImage(logo,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let a=1e9,b=1e9,e=0,f=0;for(let j=0;j<c.height;j+=2)for(let i=0;i<c.width;i+=2)if(d[(j*c.width+i)*4+3]>12){a=Math.min(a,i);b=Math.min(b,j);e=Math.max(e,i);f=Math.max(f,j)}return[a,b,e-a,f-b]})();
for(const[f,s]of[['CP','courier-prime-latin-700-normal']])document.fonts.add(await new FontFace(f,`url(/fonts/${s}.woff2)`).load());
const out=document.getElementById('out');out.width=W;out.height=H;const o2=out.getContext('2d');
window.renderFrame=async(t,N=18,ov=true)=>{await clip('koliba',Math.round((t-tm.koliba[0])*30),clipT[0]);await clip('ogledalo',Math.round((t-tm.ogledalo[0])*30),clipT[1]);
U.uQ.value=ss(tm.lampa[0],tm.lampa[0]+tm.lampa[1],t)*(1-ss(57.2,58.6,t));U.uT.value=ss(33,33.9,t)*(1-ss(57.2,58.6,t));U.uW.value=ss(46,47,t)*(1-ss(57.2,58.6,t));U.uMa.value=ss(28.2,29.1,t)*(1-.75*ss(33.2,35,t));U.uR.value=clamp((t-tm.krug[0])/tm.krug[1])*(t>57.5?0:1);
for(let i=0;i<NP;i++){const v=dv[i];dp[i*3]=v[0]+.25*Math.sin(t*.21*v[4]+v[3]);dp[i*3+1]=v[1]+.3*Math.sin(t*.17*v[4]+v[3]*2);dp[i*3+2]=v[2]+.2*Math.sin(t*.25+v[3]);}dg.attributes.position.needsUpdate=true;
rn.setRenderTarget(B);rn.setClearColor(0,1);rn.clear();for(let i=0;i<N;i++){const r=Math.sqrt((i+.5)/N),a=i*2.39996;pose(t+(hal(i+1,2)-.5)*.5/30,r*Math.cos(a),r*Math.sin(a),hal(i+1,3)-.5,hal(i+1,5)-.5);rn.setRenderTarget(A);rn.setClearColor(0x030201,1);rn.clear();rn.render(sc,cam);rn.setRenderTarget(B);q.material=add;add.uniforms.w.value=1/N;rn.render(qs,qc);}
rn.setRenderTarget(null);q.material=fin;fin.uniforms.s.value=Math.round(t*30)%997;rn.render(qs,qc);o2.drawImage(rn.domElement,0,0);
if(ov){const[a,b,w,h]=lc,s=Math.min(170/w,190/h);const g=o2.createRadialGradient(56+w*s/2,140+h*s/2,10,56+w*s/2,140+h*s/2,170);g.addColorStop(0,'rgba(8,6,4,.50)');g.addColorStop(.55,'rgba(8,6,4,.30)');g.addColorStop(1,'rgba(8,6,4,0)');o2.fillStyle=g;o2.fillRect(0,0,400,460);o2.globalAlpha=.92;o2.drawImage(logo,a,b,w,h,56,140,w*s,h*s);o2.globalAlpha=1;
const k=ss(0,.15,t)*(1-ss(3.6,4,t));if(k>0){o2.globalAlpha=k*.95;o2.font='700 30px CP';o2.textAlign='right';o2.textBaseline='middle';const x=1010,tt='SPOJLERI: RDR1 i RDR2',ww=o2.measureText(tt).width;o2.fillStyle='rgba(12,9,6,.72)';o2.fillRect(x-ww-20,150,ww+40,56);o2.fillStyle='#e9ddc5';o2.fillText(tt,x,180);o2.globalAlpha=1;}}};
window.ready=true;
