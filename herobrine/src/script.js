// JEDINI IZVOR VREMENA. Animacija je pisana na planiranim vremenima; sync.json ih preslikava na tvoj snimak.
export const DUR=59,FPS=60;
// a,b: planirano; c: titlovi [početak, tekst]; *riječ* = narandžasto
export const VO=[
{id:'hook',a:.30,b:4.70,text:'Zašto je Minecraft godinama uklanjao Herobrinea ako nikada nije ni postojao?',c:[[.3,'Zašto je *Minecraft* godinama'],[1.75,'uklanjao *Herobrinea*'],[3.0,'ako nikada nije ni postojao?']]},
{id:'2010',a:5.30,b:13.30,text:'Sve je počelo 2010. godine, kada je anonimni igrač tvrdio da je u singleplayeru ugledao Stevea sa potpuno bijelim očima.',c:[[5.3,'Sve je počelo *2010. godine*,'],[7.6,'kada je anonimni igrač tvrdio'],[9.35,'da je u singleplayeru'],[10.55,'ugledao Stevea'],[11.6,'sa potpuno *bijelim očima*.']]},
{id:'copeland',a:13.95,b:20.55,text:'Ubrzo je streamer Copeland prikazao Herobrinea uživo, a zapravo je samo promijenio teksturu obične slike u Minecraftu.',c:[[13.95,'Ubrzo je streamer *Copeland*'],[15.55,'prikazao Herobrinea *uživo*,'],[17.1,'a zapravo je samo'],[18.1,'promijenio *teksturu*'],[19.2,'obične slike u Minecraftu.']]},
{id:'2011',a:21.10,b:26.10,text:'Mojang je 2011. počeo da dodaje "Removed Herobrine" u svoje patch notes.',c:[[21.1,'Mojang je *2011.* počeo da dodaje'],[23.7,'*"Removed Herobrine"*'],[24.95,'u svoje patch notes.']]},
{id:'seed',a:26.70,b:33.90,text:'Deset godina kasnije pronađen je seed originalne fotografije, a 2024. čak i izgubljeni livestream.',c:[[26.7,'Deset godina kasnije'],[28.0,'pronađen je *seed*'],[29.1,'originalne fotografije,'],[30.75,'a *2024.* čak i'],[32.5,'izgubljeni *livestream*.']]},
{id:'legenda',a:34.50,b:39.55,text:'Legenda je opstala do danas, a na CHILIFY.GG uskoro stiže pet Minecraft game modeova.',c:[[34.5,'Legenda je opstala do danas,'],[36.3,'a na *CHILIFY.GG* uskoro stiže'],[38.1,'pet Minecraft game modeova.']]},
{id:'modovi',a:40.00,b:46.50,text:'Survival, Skyblock, Oneblock, Lifesteal i Minigames.',c:[[40,'*Survival*,'],[41.3,'*Skyblock*,'],[42.6,'*Oneblock*,'],[43.9,'*Lifesteal*'],[45.2,'i *Minigames*.']]},
{id:'cta',a:47.00,b:52.40,text:'Okupi ekipu, sačuvaj IP mc.chilify.gg i pridruži se našem Discordu.',c:[[47,'Okupi ekipu,'],[48.1,'sačuvaj IP *mc.chilify.gg*'],[50.7,'i pridruži se našem *Discordu*.']]},
{id:'kraj',a:53.10,b:56.90,text:'A Herobrine? Nadamo se da smo ga i mi uklonili.',c:[[53.1,'A *Herobrine*?'],[54.4,'Nadamo se da smo ga i mi uklonili.']]}];
export const captions=()=>VO.flatMap(v=>v.c.map((c,i)=>({a:c[0],b:i+1<v.c.length?v.c[i+1][0]:v.b+.25,text:c[1]})));
export const clean=s=>s.replace(/\*/g,'');
// sync: {"copeland":[start,kraj],...,"dur":60.2} u stvarnom vremenu snimka → monotona kriva stvarno→planirano
export function warp(sync){if(!sync||!Object.keys(sync).length)return{dur:DUR,plan:t=>t,real:t=>t};
  const x=[0],y=[0];for(const v of VO){const s=sync[v.id];if(!s)continue;x.push(s[0],s[1]);y.push(v.a,v.b);}const dur=sync.dur||x.at(-1)+DUR-y.at(-1);x.push(dur);y.push(DUR);
  const n=x.length,d=[],m=[];for(let i=0;i<n-1;i++){if(x[i+1]<=x[i])throw Error('sync.json: vremena moraju rasti');d.push((y[i+1]-y[i])/(x[i+1]-x[i]));}m.push(d[0]);for(let i=1;i<n-1;i++)m.push(2/(1/d[i-1]+1/d[i]));m.push(d.at(-1));
  const plan=t=>{t=Math.min(Math.max(t,0),dur);let i=0;while(i<n-2&&t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h;return(2*u**3-3*u*u+1)*y[i]+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*y[i+1]+(u**3-u*u)*h*m[i+1];};
  const real=p=>{let a=0,b=dur;for(let i=0;i<40;i++){const c=(a+b)/2;plan(c)<p?a=c:b=c;}return(a+b)/2;};return{dur,plan,real};}
