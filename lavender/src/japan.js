// Scena B: pikseli ekrana → 3D mapa Japana → dva kertridža.
import {T,lin,Inst} from './engine.js';import {rnd} from './util.js';import {cart,mkRed,mkGreen} from './console.js';
export const B=new T.Scene();B.background=lin('#090b12');
// pojednostavljena obalna linija (geografska širina/dužina, ručno unesena)
const I=[[[140,41.5],[140.5,41.75],[141,41.8],[140.9,42.2],[140.3,42.3],[140.7,42.6],[141,42.35],[141.7,42.6],[142.4,42.3],[143.25,41.95],[143.35,42.5],[144.3,42.98],[145.5,43.3],[145.1,43.6],[145.3,44.3],[144.3,43.95],[143,44.5],[142,45.45],[141.65,45.4],[141.75,44.4],[141.4,43.3],[140.9,43.2],[140.5,43.35],[140.35,42.95],[139.85,42.6],[139.8,42.25],[140.05,41.9]],
[[141.45,41.4],[141.5,40.6],[141.95,39.9],[142.05,39.5],[141.6,38.9],[141.5,38.3],[140.95,38.15],[141,37.3],[140.6,36.4],[140.85,35.75],[140.35,35.2],[139.85,34.9],[139.8,35.3],[139.75,35.6],[139.65,35.25],[139.15,35.2],[138.85,34.6],[138.5,35.1],[138.2,34.6],[137,34.6],[136.9,35],[136.5,34.6],[136.85,34.3],[136.3,34.15],[135.8,33.45],[135.2,33.9],[135.1,34.3],[135.45,34.65],[134.7,34.75],[134,34.6],[133.3,34.35],[132.5,34.3],[132.1,33.85],[131,33.95],[130.9,34.35],[131.4,34.45],[132.1,34.9],[132.6,35.4],[133.3,35.55],[134.2,35.55],[135.2,35.75],[135.95,35.7],[136.1,36.2],[136.7,36.9],[136.75,37.35],[137.3,37.5],[137,36.85],[137.4,36.75],[138.2,37.15],[138.8,37.8],[139.45,38.2],[139.85,39],[140,39.7],[139.75,39.9],[140,40.4],[139.9,40.6],[140.3,41.15],[140.65,41.15],[140.75,40.85],[141.2,40.9],[141.25,41.15],[140.85,41.15],[140.9,41.5]],
[[132.05,33.35],[132.7,33.9],[133.1,34],[133.6,34.25],[134.4,34.35],[134.7,34.1],[134.75,33.8],[134.2,33.3],[133.6,33.5],[133,32.75],[132.6,32.9],[132.4,33.3]],
[[130.95,33.9],[131.7,33.65],[131.85,33.25],[132,32.8],[131.5,31.8],[131.1,31.3],[130.7,31],[130.65,31.6],[130.25,31.25],[130.2,31.9],[130.6,32.5],[130.2,32.8],[129.75,32.6],[129.6,33.2],[129.9,33.5],[130.4,33.65]]];
const ins=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;};
export const ST=.17,SCL=.485,land=[];for(let y=45.6;y>30.8;y-=ST)for(let x=129.4;x<145.8;x+=ST/.79)if(I.some(p=>ins(x,y,p)))land.push([(x-137.4)*.79*SCL,(y-38.1)*SCL]);
export const NC=36*64,cell=.2;export const px=new Inst(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.55,emissive:lin('#8970B4'),emissiveIntensity:.0}),NC);px.mesh.castShadow=px.mesh.receiveShadow=true;B.add(px.mesh);
// parovi piksel → polje mape, sortirano po visini radi uređenog leta
const ids=[...Array(NC).keys()],pick=ids.map(i=>[rnd(i*1.7),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]).slice(0,land.length).sort((a,b)=>(b/36|0)-(a/36|0)||a%36-b%36);
export const target=new Map();[...land].sort((a,b)=>b[1]-a[1]).forEach((l,k)=>target.set(pick[k],l));
export const wallPos=i=>[(i%36-17.5)*cell,((i/36|0)-31.5)*cell];
export const r=mkRed(),g=mkGreen();[r,g].forEach(c=>{c.traverse(o=>{o.castShadow=true;});B.add(c);});
B.add(new T.HemisphereLight('#b7a4e6','#171226',.8));export const key=new T.SpotLight('#ffe9d2',420,60,.5,.7,1.7);key.position.set(6,9,15);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=4;key.shadow.bias=-.0008;B.add(key,key.target);const rim=new T.PointLight('#8970B4',160,40,1.7);rim.position.set(-7,4,3);B.add(rim);
