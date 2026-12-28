// node caps.mjs → frames/caps.mov (titlovi sa providnošću) i ../isporuka_gamecheck_cs2/04_..._Subtitles.srt, oba iz src/script.js
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';
import {captions,DUR,FPS} from './src/script.js';
const {chromium}=createRequire(import.meta.url)('playwright');const root=path.dirname(new URL(import.meta.url).pathname);
const mt={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction('!!window.ready');
await p.evaluate(`window.cap=async t=>{const o=document.getElementById('out'),g=o.getContext('2d');g.clearRect(0,0,o.width,o.height);addCaps(t);const c=document.createElement('canvas');c.width=1080;c.height=100;c.getContext('2d').drawImage(o,0,-1355);return c.toDataURL('image/png').split(',')[1];}`);
const c=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','png','-i','-','-c:v','qtrle','-pix_fmt','argb',root+'/frames/caps.mov']);c.stderr.pipe(process.stderr);const end=new Promise(r=>c.on('close',r));
let k=null,buf;for(let i=0;i<DUR*FPS;i++){const t=i/FPS,q=await p.evaluate(`capKey(${t})`);if(q!==k){k=q;buf=Buffer.from(await p.evaluate(`cap(${t})`),'base64');}await new Promise(r=>c.stdin.write(buf,()=>r()));}
c.stdin.end();await end;await b.close();srv.close();
const f=t=>{const m=Math.round(t*1000),z=(v,n=2)=>String(v).padStart(n,'0');return`${z(m/36e5|0)}:${z((m/6e4|0)%60)}:${z((m/1e3|0)%60)},${z(m%1000,3)}`;};
fs.mkdirSync(root+'/../isporuka_gamecheck_cs2',{recursive:true});fs.writeFileSync(root+'/../isporuka_gamecheck_cs2/04_CHILIFY_GameCheck_CS2_Subtitles.srt',captions().map((c,i)=>`${i+1}\n${f(c.a)} --> ${f(c.b)}\n${c.text.replace(/[*_]/g,'')}\n`).join('\n'));console.log('titlova:',captions().length);
