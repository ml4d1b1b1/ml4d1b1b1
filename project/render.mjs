// node render.mjs            → cijeli video (dvije verzije: čista i s privremenim titlovima)
// SEGS=2,3 node render.mjs → samo segmenti od po 1 s
// node render.mjs cover      → cover
// node render.mjs still 1.2 3.4 … → pojedinačni kadrovi u frames/
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=path.dirname(new URL(import.meta.url).pathname),FPS=60,DUR=38,N=FPS*DUR,JOBS=+process.env.JOBS||4;fs.mkdirSync(root+'/frames',{recursive:true});
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const url=`http://127.0.0.1:${srv.address().port}/index.html`;
const open=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:540,height:960}});p.on('console',m=>/error/i.test(m.type())&&console.log('[page]',m.text()));p.on('pageerror',e=>console.log('[err]',e.message));await p.goto(url);await p.waitForFunction('window.ready',null,{timeout:120000});return[b,p];};
const grab=(p,t,cap)=>p.evaluate(async([t,cap])=>{const o=document.getElementById('out');const j=async()=>{const b=await new Promise(r=>o.toBlob(r,'image/jpeg',.97));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};if(t!==null)renderFrame(t);const a=cap===2?null:await j();if(!cap)return[a];addCaps(t);return[a,await j()];},[t,cap]);
if(process.argv[2]==='still'){const[b,p]=await open();for(const t of process.argv.slice(3)){const s=Date.now();const r=await grab(p,+t,1);fs.writeFileSync(`${root}/frames/s${(+t).toFixed(2)}.jpg`,Buffer.from(r[1],'base64'));console.log(t,Date.now()-s,'ms');}await b.close();srv.close();process.exit();}
if(process.argv[2]==='cover'){const[b,p]=await open();const d=await p.evaluate(()=>{cover();return document.getElementById('out').toDataURL('image/png');});fs.writeFileSync(root+'/frames/cover.png',Buffer.from(d.split(',')[1],'base64'));await b.close();srv.close();process.exit();}
const enc=f=>{const c=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','8','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f]);c.stderr.pipe(process.stderr);return c;};
const put=(c,b)=>new Promise(r=>c.stdin.write(b,()=>r()));
// kratki segmenti: opterećenje se ravnomjerno raspoređuje
const SEG=60,q=process.env.SEGS?process.env.SEGS.split(',').map(Number):[...Array(Math.ceil(N/SEG)).keys()],T0=Date.now();let done=0;
await Promise.all([...Array(JOBS)].map(async()=>{let[b,p]=await open();while(q.length){const s=q.shift(),n=String(s).padStart(3,'0');const A=enc(`${root}/frames/a${n}.mp4`),B=enc(`${root}/frames/b${n}.mp4`);const ends=[A,B].map(c=>new Promise(r=>c.on('close',r)));for(let i=s*SEG;i<Math.min(N,(s+1)*SEG);i++){const r=await grab(p,i/FPS,1);await put(A,Buffer.from(r[0],'base64'));await put(B,Buffer.from(r[1],'base64'));if(++done%120===0)console.log(done+'/'+N,Math.round((Date.now()-T0)/1000)+'s');}A.stdin.end();B.stdin.end();await Promise.all(ends);}await b.close();}));
for(const k of['a','b'])fs.writeFileSync(`${root}/frames/${k}.txt`,[...Array(Math.ceil(N/SEG)).keys()].map(s=>`file '${k}${String(s).padStart(3,'0')}.mp4'`).join('\n'));
srv.close();console.log('gotovo',Math.round((Date.now()-T0)/1000)+'s');
