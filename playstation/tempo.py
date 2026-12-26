"""Procjena trajanja naracije po slogovima (r je slogotvorno između suglasnika)."""
import re,sys
t=open(sys.argv[1],encoding='utf8').read()
rep={'PlayStation':'plejstejšn e','Play Station':'plej stejšn e','CD':'cede','3D':'tride','Sony':'soni','Do it':'du it','Ohga':'oga','Philipsom':'filipsom','Ken ':'ken '}
tot=0;clock=0
for i,p in enumerate([x for x in t.split('\n\n') if x.strip()]):
    q=p
    for a,b in rep.items(): q=q.replace(a,b)
    q=q.lower();s=len(re.findall(r'[aeiou]',q))+len(re.findall(r'(?<![aeiou])r(?![aeiou\W])(?<=[^aeiou\W]r)',q))
    pa=.28*len(re.findall(r'[.?!:]',p))+.12*len(re.findall(',',p));w=len(re.findall(r'[\w]+',p));tot+=s
    d=[s/v+pa for v in(6.0,6.5,7.0)];print(f'{i+1}: {w} riječi, {s} slogova, {d[1]:.1f} s, počinje ~{clock:.1f}');clock+=d[1]
    globals().setdefault('S',[0,0,0]);S=[a+b for a,b in zip(S,d)]
print('riječi',len(re.findall(r'\w+',t)),'slogova',tot,'trajanje 6.0/6.5/7.0 slog/s:',[round(x,1) for x in S])
