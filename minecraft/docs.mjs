// generiše tekst s vremenima, SRT i mapu sinhronizacije iz src/script.js (jedan izvor vremena)
import fs from 'fs';import{VO,captions,clean,syl}from'./src/script.js';const O='../isporuka_minecraft/';
const f=t=>{const m=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return`00:${p(Math.floor(m/6e4))}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`},q=t=>t.toFixed(2).padStart(5,'0');
fs.writeFileSync(O+'14_titlovi_PLANIRANI_sr.srt',captions().map((c,i)=>`${i+1}\n${f(c.a)} --> ${f(c.b)}\n${clean(c.text)}\n`).join('\n'));
const full=VO.map(v=>clean(v.c.join(' ')));fs.writeFileSync(O+'docs/04_tekst_za_naraciju.md','# Tekst za naraciju\n\n'+full.join('\n\n')+'\n\n---\nIzgovor: Persson = „Peršon“, Notch = „Noč“, Infiniminer = „Infinimajner“, Mojang = „Mojang“ (sa j).\nBrojevi: 2009. = „dvije hiljade devete“, 2011. = „dvije hiljade jedanaeste“, 2014. = „dvije hiljade četrnaeste“, 425 miliona = „četiri stotine dvadeset pet miliona“.\n');
const w=full.join(' ').split(/\s+/).length;
fs.writeFileSync(O+'docs/05_naracija_sa_vremenima.md',`# Naracija sa planiranim vremenima\n\n${w} riječi, 57 s. Vremena su planirana. Kad snimiš glas, animacija se pomjera prema tebi, ne obrnuto.\n\n| Početak | Kraj | Tekst | Slogova/s |\n|---|---|---|---|\n`+VO.map((v,i)=>`| ${q(v.a)} | ${q(v.b)} | ${full[i]} | ${(syl(v.say)/(v.b-v.a)).toFixed(1)} |`).join('\n')+'\n\nPauze između redova su namjerne: u njima slika radi sama. Najvažnija je tišina 42,8–43,8 s, dok broj stoji.\n');
console.log(w,'riječi');
