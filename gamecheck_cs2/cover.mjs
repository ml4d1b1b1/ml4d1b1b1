// node cover.mjs [t] → ../isporuka_gamecheck_cs2/10_CHILIFY_GameCheck_CS2_Cover.png (kadar iz scene + naslov)
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');const root=path.dirname(new URL(import.meta.url).pathname),t=+process.argv[2]||.22;
const mt={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction('!!window.ready');
const d=await p.evaluate(`(async()=>{await renderFrame(${t});const o=document.getElementById('out'),g=o.getContext('2d');g.textAlign='left';g.textBaseline='alphabetic';
 const v=g.createLinearGradient(0,1080,0,1920);v.addColorStop(0,'rgba(11,16,20,0)');v.addColorStop(.35,'rgba(11,16,20,.55)');v.addColorStop(1,'rgba(11,16,20,.8)');g.fillStyle=v;g.fillRect(0,1080,1080,840);
 const L=[['STARIJI','#F5F6F4'],['IMA BOLJU','#F5F6F4'],['OCJENU','#FF8528']];L.forEach(([s,c],i)=>{g.font='700 158px "Space Grotesk"';g.fillStyle=c;g.fillText(s,64,1330+i*150);});
 g.fillStyle='#40C9B1';g.fillRect(68,1176,120,8);return o.toDataURL('image/png').split(',')[1];})()`);
fs.mkdirSync(root+'/../isporuka_gamecheck_cs2',{recursive:true});fs.writeFileSync(root+'/../isporuka_gamecheck_cs2/10_CHILIFY_GameCheck_CS2_Cover.png',Buffer.from(d,'base64'));await b.close();srv.close();
