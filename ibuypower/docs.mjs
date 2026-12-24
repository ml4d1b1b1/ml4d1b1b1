// tekst, vremena i SRT iz src/script.js (jedan izvor vremena)
import fs from 'fs';import{VO,captions,clean,syl}from'./src/script.js';const O=new URL('../isporuka_ibuypower/',import.meta.url).pathname;
const f=t=>{const m=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return`00:${p(Math.floor(m/6e4))}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`},q=t=>t.toFixed(2).padStart(5,'0');
fs.writeFileSync(O+'15_titlovi_PLANIRANI_sr.srt',captions().map((c,i)=>`${i+1}\n${f(c.a)} --> ${f(c.b)}\n${clean(c.text)}\n`).join('\n'));
const full=VO.map(v=>clean(v.c.join(' ')));
fs.writeFileSync(O+'docs/04_tekst_za_naraciju.md','# Tekst za naraciju\n\n'+full.join('\n\n')+`

---
**Izgovor:** iBUYPOWER = „aj-baj-pauer“, NetcodeGuides = „netkod-gajds“, Richard Lewis = „Ričard Luis“, Valve = „Valv“, Skadoodle = „Skadudl“, ESL = „i-es-el“.
**Broj:** 2014. = „dvije hiljade četrnaesta“.

## Pet udica i izbor

1. **„Izgubili su šesnaest–četiri. Namjerno.“** ← izabrana
2. „Jedan meč. Četiri zabrane.“
3. „Neko je znao rezultat prije nego što je meč počeo.“
4. „Najskuplji poraz u istoriji Counter-Strikea nije bio slučajan.“
5. „Šta bi uradio za sedamsto dolara u skinovima?“

Izabrana je prva: najkraća je, prva rečenica zvuči kao običan poraz, a jedna riječ je preokrene. Tačna je: DaZeD je 31. januara 2015. javno priznao dogovor. Druga je zadržana za naslovnicu. Treća je tačna, ali slabija bez konteksta. Četvrta je odbačena jer „najskuplji“ nema izvor. Peta je odbačena jer iznos potiče samo iz DaZeD-ove izjave i sve igrače svodi na jedan motiv.
`);
const w=full.join(' ').split(/\s+/).length;
fs.writeFileSync(O+'docs/05_naracija_sa_vremenima.md',`# Naracija sa planiranim vremenima\n\n${w} riječi, 58 s. Vremena su planirana. Kad snimiš glas, animacija se pomjera prema tebi.\n\n| Početak | Kraj | Tekst | Slogova/s |\n|---|---|---|---|\n`+VO.map((v,i)=>`| ${q(v.a)} | ${q(v.b)} | ${full[i]} | ${(syl(v.say)/(v.b-v.a)).toFixed(1)} |`).join('\n')+'\n');
console.log(w,'riječi',VO.map(v=>v.id+' '+(syl(v.say)/(v.b-v.a)).toFixed(1)).join(', '));
