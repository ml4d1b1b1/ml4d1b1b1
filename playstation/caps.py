"""Titlovi iz VO teksta. SADA privremeno (raspored po slogovima unutar rečenice); poslije snimanja vremena dolaze iz glasa."""
import re,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
m=dict((k,float(v)) for k,v in re.findall(r'(\w+):([\d.]+)',re.search(r'M=\{(.*?)\}',open('src/marks.js').read()).group(1)));DUR=float(re.search(r'DUR=(\d+)',open('src/marks.js').read()).group(1))
C=[('hook',['Ovo je PlayStation','koji pokreće Nintendo igrice.']),('nije',['Nije prepravljen.']),('razvijao',['Sony ga je početkom devedesetih','razvijao zajedno sa Nintendom.']),('kutaragi',['Sonyjev inženjer Ken Kutaragi','već je napravio zvučni čip|za Super Nintendo,']),('cd',['a sljedeći korak bio je CD,','sa mnogo više prostora|od kertridža.']),('zapelo',['Zapelo je oko licenci.']),('igre',['Igre na disku|kontrolisao bi Sony,']),('licence',['a Nintendo je baš|na licencama zarađivao.']),('cikago',['Juna 1991. Sony u Čikagu','predstavlja Play Station.']),('sutradan',['Već sutradan Nintendo objavljuje','da CD pravi sa Philipsom.']),('pregovori',['Pregovori se vuku još godinu dana,','a mnogi u Sonyju ne žele|da se bave igricama.']),('tvrdi',['Kutaragi tvrdi da u tajnosti','razvija 3D sistem.']),('ohga',['Predsjednik Norio Ohga|traži dokaz,','udara šakom o sto i viče:']),('doit',['„Do it!“']),('decembar',['Decembra 1994. izlazi PlayStation,','bez Nintenda.']),('isporuceno',['Isporučeno je preko|102 miliona komada.']),('dva',['Danas se zna|za dva stara prototipa.']),('jedan',['Jedan je prodat|za 360.000 dolara,']),('drugi',['a drugi je Kutaragi čuvao','kod kuće, u ormaru.'])]
ks=[m[k] for k,_ in C]+[DUR];out=[]
for i,(k,q) in enumerate(C):
    w=[max(4,len(re.findall('[aeiouAEIOU]',s))+3*len(re.findall(r'\d{2,}',s))) for s in q];t=ks[i];d=ks[i+1]-t-.12
    for s,v in zip(q,w): e=t+d*v/sum(w);out.append([round(t,2),round(e,2),s.split('|')]);t=e
json.dump(out,open('src/caps.json','w'),ensure_ascii=False)
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t*1000)%1000)
open('../isporuka_playstation/titlovi_PRIVREMENI.srt','w',encoding='utf8').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b)}\n'+'\n'.join(s)+'\n' for i,(a,b,s) in enumerate(out)))
print(len(out),'titlova, najduži red',max(len(l) for _,_,s in out for l in s),'najkraći prikaz',min(b-a for a,b,_ in out))
