// JEDINO MJESTO ZA TAJMING NARACIJE. Kad snimiš glas, promijeni a/b (sekunde) i ponovo pokreni render.
// *riječ* = narandžasto, _riječ_ = tirkizno. s = broj slogova kada se izgovor razlikuje od zapisa.
export const VO=[
 {a:0.10,b:3.90,chunks:['Kako je *EA*','od obične','fudbalske igre','napravio','*milijarderski*','*biznis?*'],s:[5,4,6,4,5,2]},
 {a:4.15,b:7.75,chunks:['Prva FIFA,','*1993:*','kupiš igru','i igraš.'],s:[4,10,4,3]},
 {a:8.10,b:14.55,chunks:['Onda, *2009,*','stiže','*Ultimate Team:*','igrače tražiš','*u paketima.*','Danas:','_novčićima iz igre_','ili','*pravim novcem.*'],s:[10,2,4,5,5,3,8,2,5]},
 {a:15.10,b:21.30,chunks:['U fiskalnoj *2021.*','Ultimate Team donosi','*1,6 milijardi*','*dolara,*','značajnim dijelom','_iz FIFA-e._'],s:[13,7,9,3,5,4]},
 {a:21.60,b:24.80,chunks:['Danas','*live servisi*','čine *71 odsto*','prihoda EA.'],s:[2,4,10,5]},
 {a:25.10,b:29.70,chunks:['*2023.* ime FIFA','nestaje.','Stiže','_EA Sports FC,_','a Ultimate Team','*ostaje.*'],s:[13,3,2,5,5,3]},
 {a:30.10,b:31.80,chunks:['Paketi su stigli','i pred *sudove.*'],s:[6,5]},
 {a:32.10,b:36.15,chunks:['Da li EA prodaje','*fudbal,*','ili osjećaj','da ti uvijek','nedostaje','još jedan *igrač?*'],s:[7,2,5,5,4,5]},
];
export function captions(){const o=[];for(const v of VO){const T=v.s.reduce((x,y)=>x+y,0);let t=v.a;
 v.chunks.forEach((c,i)=>{const d=(v.b-v.a)*v.s[i]/T;o.push({a:t,b:t+d,text:c});t+=d;});}return o;}
