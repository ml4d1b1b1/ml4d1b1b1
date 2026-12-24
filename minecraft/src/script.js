// JEDINI IZVOR VREMENA ZA NARACIJU. Kad stigne pravi snimak, mijenjaju se samo a/b (i k = trenutak ključne riječi).
export const DUR=57,FPS=60;
export const VO=[
{id:'hook',a:.25,b:5.8,c:['Kako je *jedan developer*','pokrenuo igru','zbog koje je _Microsoft_ platio','*dvije i po milijarde* dolara?'],say:'Kako je jedan developer pokrenuo igru zbog koje je Majkrosoft platio dvije i po milijarde dolara'},
{id:'2009',a:6.25,b:7.8,c:['Maj *2009.*'],say:'Maj dvije hiljade devete'},
{id:'notch',a:8.0,b:11.5,c:['*Markus Persson*,','poznat kao Notch, objavljuje','prvu javnu verziju Minecrafta.'],say:'Markus Person poznat kao Noč objavljuje prvu javnu verziju Majnkrafta'},
{id:'infini',a:11.7,b:15.2,c:['Inspiracija: _Infiniminer_,','igra kopanja i slaganja blokova.'],say:'Inspiracija Infinimajner igra kopanja i slaganja blokova'},
{id:'ideja',a:15.7,b:20.3,c:['Ideja je jednostavna:','*istraži*,','*preživi*,','*gradi*.'],t:[15.7,17.2,18.4,19.6],say:'Ideja je jednostavna istraži preživi gradi'},
{id:'prodaja',a:20.9,b:22.7,c:['Igra se prodaje','dok još nastaje.'],say:'Igra se prodaje dok još nastaje'},
{id:'mojang',a:23.1,b:25.7,c:['Persson sa saradnicima','osniva studio *Mojang*.'],say:'Person sa saradnicima osniva studio Mojang'},
{id:'2011',a:26.0,b:31.6,c:['Do pune verzije,','u novembru *2011*,','prodata su već','*četiri miliona* primjeraka.'],say:'Do pune verzije u novembru dvije hiljade jedanaeste prodata su već četiri miliona primjeraka'},
{id:'zajednica',a:32.0,b:34.4,c:['Zajednica pravi','_servere_, _mape_ i _videe_.'],say:'Zajednica pravi servere mape i videe'},
{id:'2014',a:35.7,b:39.9,c:['U septembru *2014*,','_Microsoft_ objavljuje','da kupuje *Mojang*.'],say:'U septembru dvije hiljade četrnaeste Majkrosoft objavljuje da kupuje Mojang'},
{id:'cijena',a:40.5,b:42.8,c:['Cijena: *dvije i po*','*milijarde* dolara.'],say:'Cijena dvije i po milijarde dolara'},
{id:'odlazak',a:43.8,b:47.2,c:['Persson odlazi.','Kaže: nije riječ o novcu,','već o zdravom razumu.'],say:'Person odlazi Kaže nije riječ o novcu već o zdravom razumu'},
{id:'danas',a:47.6,b:53.2,c:['Danas se igra i u učionicama,','a prodato je više od','*425 miliona* primjeraka.'],say:'Danas se igra i u učionicama a prodato je više od četiri stotine dvadeset pet miliona primjeraka'},
{id:'pitanje',a:53.6,b:56.3,c:['Da li je ovo *najuticajnija*','igra svih vremena?'],say:'Da li je ovo najuticajnija igra svih vremena'}];
export const clean=s=>s.replace(/[*_]/g,'');
export const syl=s=>(s.match(/[aeiou]/gi)||[]).length;
export function captions(){const r=[];for(const v of VO){const L=v.c.map(s=>clean(s).length),T=L.reduce((a,b)=>a+b);let x=v.a;v.c.forEach((s,i)=>{const a=v.t?v.t[i]:x,b=v.t?(v.t[i+1]??v.b):x+(v.b-v.a)*L[i]/T;r.push({a,b,text:s});x=b;});}return r;}
