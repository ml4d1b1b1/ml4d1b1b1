// JEDINI IZVOR VREMENA ZA NARACIJU. Kad stigne pravi snimak, mijenjaju se samo a/b.
export const DUR=58,FPS=60;
export const VO=[
{id:'hook',a:.3,b:3.2,c:['Izgubili su *šesnaest–četiri*.','*Namjerno*.'],t:[.3,2.2],say:'Izgubili su šesnaest četiri namjerno'},
{id:'2014',a:3.9,b:8.9,c:['*2014.*','_iBUYPOWER_ je u vrhu','sjevernoameričkog','Counter-Strikea.'],t:[3.9,5.35,6.95,8.05],say:'dvije hiljade četrnaesta ajbajpauer je u vrhu sjevernoameričkog kaunter strajka'},
{id:'avgust',a:9.4,b:16.6,c:['U avgustu, kao *veliki favoriti*,','gube od _NetcodeGuidesa_.','Ubrzo procuri *prepiska*:','ishod je neko znao unaprijed.'],t:[9.4,11.45,13.05,14.65],say:'u avgustu kao veliki favoriti gube od netkod gajdsa ubrzo procuri prepiska ishod je neko znao unaprijed'},
{id:'lewis',a:17.2,b:25.8,c:['Novinar *Richard Lewis*','objavljuje prve sumnje,','ali mu mnogi ne vjeruju.','U januaru donosi *nove dokaze*:','_poruke_ i _tragove opklada_.'],t:[17.2,18.65,20.05,21.55,24.1],say:'novinar ričard luis objavljuje prve sumnje ali mu mnogi ne vjeruju u januaru donosi nove dokaze poruke i tragove opklada'},
{id:'skinovi',a:26.4,b:33.3,c:['Ulog su bili *skinovi*.','Opklade protiv favorita,','prema istrazi, donijele su','preko *deset hiljada dolara*.'],t:[26.4,28.0,29.65,31.35],say:'ulog su bili skinovi opklade protiv favorita prema istrazi donijele su preko deset hiljada dolara'},
{id:'valve',a:34.0,b:38.1,c:['_Valve_ potvrđuje trag predmeta','i izriče zabrane','za *sedam osoba*.'],t:[34.0,35.95,37.05],say:'valv potvrđuje trag predmeta i izriče zabrane za sedam osoba'},
{id:'cetiri',a:38.4,b:41.4,c:['Među njima su *četiri igrača*','_iBUYPOWER-a_.'],t:[38.4,40.3],say:'među njima su četiri igrača ajbajpauera'},
{id:'ska',a:41.8,b:45.6,c:['_Skadoodle_ nije:','po izvještajima,','nije uzeo dobitak.'],t:[41.8,43.05,44.3],say:'skadudl nije po izvještajima nije uzeo dobitak'},
{id:'kasnije',a:46.4,b:53.4,c:['Zabrane postaju *trajne*.','_ESL_ kasnije ukida svoje.','Valveove, za *dvojicu*,','ističu tek poslije *deset godina*.'],t:[46.4,48.05,50.05,51.6],say:'zabrane postaju trajne i es el kasnije ukida svoje valveove za dvojicu ističu tek poslije deset godina'},
{id:'pitanje',a:54.0,b:57.0,c:['Da li je *doživotna zabrana*','bila pravedna?'],t:[54.0,55.7],say:'da li je doživotna zabrana bila pravedna'}];
export const clean=s=>s.replace(/[*_]/g,'');
export const syl=s=>(s.match(/[aeiou]/gi)||[]).length;
export function captions(){const r=[];for(const v of VO)v.c.forEach((s,i)=>r.push({a:v.t[i],b:v.t[i+1]??v.b,text:s}));return r;}
