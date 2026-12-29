// caps.json → ffmpeg concat lista providnih PNG titlova; bez argumenata piše SRT i dokumente s vremenima
import fs from 'fs';import{VO,captions,clean,warp,DUR}from'./src/script.js';
const [,,a,o]=process.argv;
if(a){const c=JSON.parse(fs.readFileSync(a)),d=o.replace(/[^/]+$/,'');const L=[];let t=0;const put=(f,s)=>{if(s>.0005)L.push(`file '${f}'\nduration ${s.toFixed(4)}`);};
 c.forEach((q,i)=>{put('blank.png',q.a-t);put(String(i).padStart(2,'0')+'.png',q.b-q.a);t=q.b;});put('blank.png',4);fs.writeFileSync(o,'ffconcat version 1.0\n'+L.join('\n')+"\nfile 'blank.png'\n");}
else{const O='../isporuka_herobrine/';let S={};try{S=JSON.parse(fs.readFileSync('sync.json'));}catch{}const W=warp(S),f=t=>{const m=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return`00:${p(Math.floor(m/6e4))}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`};
 fs.writeFileSync(O+'03_titlovi_sr.srt',captions().map((c,i)=>`${i+1}\n${f(W.real(c.a))} --> ${f(W.real(c.b))}\n${clean(c.text)}\n`).join('\n'));
 fs.writeFileSync(O+'docs/05_naracija.md','# Naracija\n\nTvoj tekst. Jedina izmjena: „uskoro stiže“ je sada „te čeka“, jer video izlazi kada je server otvoren. Vremena su planirana i nisu obavezna.\n\n| Početak | Kraj | Tekst |\n|---|---|---|\n'+VO.map(v=>`| ${W.real(v.a).toFixed(2)} | ${W.real(v.b).toFixed(2)} | ${v.text} |`).join('\n')+'\n\n## Samo tekst\n\n'+VO.map(v=>v.text).join('\n\n')+'\n');console.log('SRT i naracija zapisani');}
