// node cover.mjs → TikTok i Instagram naslovna; ../isporuka_gamecheck_cs2/10_CHILIFY_GameCheck_CS2_Cover.png (kadar iz scene + naslov)
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');const root=path.dirname(new URL(import.meta.url).pathname);
const mt={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction('!!window.ready');
// logo i naslov su u srednjih 3:4 (y 240–1680), jer mreža profila siječe vrh i dno
const V=[['10_CHILIFY_GameCheck_CS2_Cover',.12,[['STARIJI','#F5F6F4'],['IMA BOLJU','#F5F6F4'],['OCJENU','#FF8528']]],['10b_CHILIFY_GameCheck_CS2_Cover_Instagram',.27,[['BOLJA IGRA,','#F5F6F4'],['GORA','#FF8528'],['OCJENA','#FF8528']]]];
fs.mkdirSync(root+'/../isporuka_gamecheck_cs2',{recursive:true});
for(const[n,t,L]of V){const d=await p.evaluate(`(async()=>{window.cisto=true;await renderFrame(${t});const o=document.getElementById('out'),g=o.getContext('2d');g.textAlign='left';g.textBaseline='alphabetic';
 const v=g.createLinearGradient(0,1040,0,1920);v.addColorStop(0,'rgba(11,16,20,0)');v.addColorStop(.3,'rgba(11,16,20,.6)');v.addColorStop(1,'rgba(11,16,20,.85)');g.fillStyle=v;g.fillRect(0,1040,1080,880);
 g.fillStyle='rgba(11,16,20,.62)';g.fillRect(64,270,162,192);g.drawImage(logo,190,95,660,810,77,282,136,167);
 ${JSON.stringify(L)}.forEach(([s,c],i)=>{g.font='700 156px "Space Grotesk"';g.fillStyle=c;g.fillText(s,64,1290+i*146);});g.fillStyle='#40C9B1';g.fillRect(68,1140,120,8);return o.toDataURL('image/png').split(',')[1];})()`);
 fs.writeFileSync(root+'/../isporuka_gamecheck_cs2/'+n+'.png',Buffer.from(d,'base64'));}
await b.close();srv.close();
