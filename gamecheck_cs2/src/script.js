// JEDINI IZVOR VREMENA. Kad stigne pravi snimak glasa, mijenjaju se samo a/b/t (sekunde), slika i titlovi idu za njim.
export const DUR=58,FPS=60;
export const VO=[
{id:'hook',a:.25,b:8.7,c:['CS:GO je opet na *Steamu*','i ima _95 odsto_','pozitivnih recenzija.','CS2 ima *79*.','Jesmo li onda prešli','na goru igru?'],t:[.25,2.0,3.5,4.95,6.75,7.85]},
{id:'gasenje',a:9.05,b:19.3,c:['Kad je Valve *2023.* ugasio','stari matchmaking,','CS2 je došao bez dijela','mapa i modova.','Pozitivne recenzije su sa _90_','pale na *62 odsto*.'],t:[9.05,11.55,13.0,14.4,15.6,17.9]},
{id:'smoke',a:19.65,b:28.1,c:['Dobili smo _smoke_ koji možeš','da razbiješ metkom','i _sub-tick_,','koji serveru javlja','tačan trenutak pucnja,','a igrači su se svejedno','žalili na *pucanje*.'],t:[19.65,21.2,22.7,23.95,25.05,26.25,27.25]},
{id:'zakrpe',a:28.45,b:33.5,c:['Valve to popravlja od početka:','smanjio je _peeker\'s advantage_,','a ove godine je','doradio i *skok*.'],t:[28.45,29.95,31.7,32.6]},
{id:'cheateri',a:33.85,b:42.5,c:['I otvorenih cheatera je *manje*.','U najjačem Premieru','_Leetify_ ih je nalazio','u *više od trećine* mečeva,','a od oktobra','u _manje od jednog odsto_.'],t:[33.85,35.65,36.85,37.95,39.6,40.65]},
{id:'povratak',a:42.85,b:47.5,c:['Dio mapa i modova *se vratio*,','dok CS:GO nema','zvanični matchmaking.'],t:[42.85,44.75,46.1]},
{id:'presuda',a:47.85,b:55.1,c:['Zato je _CS2_','danas *bolja igra*.','Ali dok se pucanje','ne bude osjećalo kao nekad,','CS:GO će imati','*bolju ocjenu*.'],t:[47.85,48.75,49.95,51.0,52.95,54.0]}];
export function captions(){const r=[];for(const v of VO)v.c.forEach((s,i)=>r.push({a:v.t[i],b:v.t[i+1]??v.b,text:s}));return r;}
