// JEDINI IZVOR VREMENA ZA NARACIJU. Kad stigne pravi snimak, mijenjaju se samo a/b/t.
export const DUR=58,FPS=60;
export const VO=[
{id:'hook',a:.3,b:5.7,c:['Prije nego što je postao','najveća *PC prodavnica*,','mnogi _Steam_ nisu htjeli','ni da *instaliraju*.'],t:[.3,1.85,3.2,4.5],say:'prije nego što je postao najveća pe ce prodavnica mnogi stim nisu htjeli ni da instaliraju'},
{id:'kutija',a:6.05,b:11.15,c:['Igre si tada kupovao','u *kutiji*, na *disku*.','_Zakrpe_ si često tražio','sam, po internetu.'],t:[6.05,7.5,8.8,10.0],say:'igre si tada kupovao u kutiji na disku zakrpe si često tražio sam po internetu'},
{id:'valve',a:11.5,b:18.25,c:['Valve je stalno mijenjao','*Counter-Strike*.','Zato *12. septembra 2003.*','izlazi _Steam_,','program koji igre','_ažurira sam_.'],t:[11.5,12.6,13.3,15.7,16.4,17.3],say:'valv je stalno mijenjao kaunter strajk zato dvanaestog septembra dvije hiljade treće izlazi stim program koji igre ažurira sam'},
{id:'haos',a:18.6,b:21.25,c:['Start je *haotičan*:','serveri su *preopterećeni*.'],t:[18.6,19.65],say:'start je haotičan serveri su preopterećeni'},
{id:'hl2',a:21.6,b:27.2,c:['Onda, *2004*,','stiže *Half-Life 2*.','Čak i uz disk iz radnje,','moraš ga _aktivirati_','preko _Steama_.'],t:[21.6,23.2,24.15,25.35,26.55],say:'onda dvije hiljade četvrte stiže haf lajf dva čak i uz disk iz radnje moraš ga aktivirati preko stima'},
{id:'prodaja',a:27.55,b:35.6,c:['Od *2005.* Steam prodaje','i igre *drugih studija*.','*2007.* stiže prva','velika _rasprodaja_.','Kupovina postaje','_par klikova_.'],t:[27.55,29.5,31.0,32.7,34.0,34.95],say:'od dvije hiljade pete stim prodaje i igre drugih studija dvije hiljade sedme stiže prva velika rasprodaja kupovina postaje par klikova'},
{id:'model',a:35.95,b:41.05,c:['Od standardne prodaje,','platforma uzima oko *30 odsto*.','Najveći hitovi plaćaju _manje_.'],t:[35.95,37.15,39.25],say:'od standardne prodaje platforma uzima oko trideset odsto najveći hitovi plaćaju manje'},
{id:'rekord',a:41.4,b:46.0,c:['Rekord do sada:','više od *43 miliona* naloga','_istovremeno_ na mreži.'],t:[41.4,42.4,44.6],say:'rekord do sada više od četrdeset tri miliona naloga istovremeno na mreži'},
{id:'licenca',a:46.35,b:49.95,c:['Ali u ugovoru piše:','igra ti je *licencirana*,','ne prodata.'],t:[46.35,47.7,49.1],say:'ali u ugovoru piše igra ti je licencirana ne prodata'},
{id:'pitanje',a:50.3,b:56.1,c:['Pa, da li je Steam','učinio gaming _boljim_,','ili nas je navikao da plaćamo','igre koje *ne posjedujemo*?'],t:[50.3,51.35,52.5,54.5],say:'pa da li je stim učinio gejming boljim ili nas je navikao da plaćamo igre koje ne posjedujemo'}];
export const clean=s=>s.replace(/[*_]/g,'');
export const syl=s=>(s.match(/[aeiou]/gi)||[]).length;
export function captions(){const r=[];for(const v of VO)v.c.forEach((s,i)=>r.push({a:v.t[i],b:v.t[i+1]??v.b,text:s}));return r;}
