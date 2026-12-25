// tekst, vremena i SRT iz src/script.js (jedan izvor vremena)
import fs from 'fs';import{VO,captions,clean,syl}from'./src/script.js';const O=new URL('../isporuka_steam/',import.meta.url).pathname;
const f=t=>{const m=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return`00:${p(Math.floor(m/6e4))}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`},q=t=>t.toFixed(2).padStart(5,'0');
fs.writeFileSync(O+'16_titlovi_PLANIRANI_sr.srt',captions().map((c,i)=>`${i+1}\n${f(c.a)} --> ${f(c.b)}\n${clean(c.text)}\n`).join('\n'));
const full=VO.map(v=>clean(v.c.join(' ')));
fs.writeFileSync(O+'docs/04_naracija.md','# Tekst za naraciju\n\n'+full.join('\n\n')+`

---
**Izgovor:** Valve = „Valv“, Steam = „Stim“, Counter-Strike = „Kaunter-Strajk“, Half-Life 2 = „Haf-Lajf dva“, PC = „pi-si“.
**Brojevi:** 12. septembra 2003. = „dvanaestog septembra dvije hiljade treće“, 2004. = „dvije hiljade četvrte“, 2005. = „od dvije hiljade pete“, 2007. = „dvije hiljade sedme“.

**Izmjene u odnosu na prvu verziju teksta** (skraćeno sa 141 na 136 riječi radi prirodnijeg tempa):
- Haotičan start je sada jedna rečenica: „Start je haotičan: serveri su preopterećeni.“
- Datum rekorda se ne izgovara, piše na ekranu: „Rekord do sada: više od 43 miliona naloga istovremeno na mreži.“
- Iz posljednjeg pitanja je izbačeno „zapravo“.
`);
const w=full.join(' ').split(/\s+/).length;
fs.writeFileSync(O+'docs/05_naracija_sa_vremenima.md',`# Naracija sa planiranim vremenima\n\n${w} riječi, 58 s. Vremena su planirana. Kad snimiš glas, animacija se pomjera prema tebi.\n\n| Početak | Kraj | Tekst | Slogova/s |\n|---|---|---|---|\n`+VO.map((v,i)=>`| ${q(v.a)} | ${q(v.b)} | ${full[i]} | ${(syl(v.say)/(v.b-v.a)).toFixed(1)} |`).join('\n')+'\n');
console.log(w,'riječi',VO.map(v=>v.id+' '+(syl(v.say)/(v.b-v.a)).toFixed(1)).join(', '));
