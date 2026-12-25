// node docs.mjs  → svi tekstovi i PDF-ovi u ../isporuka_lavender (vremena dolaze iz src/script.js)
import fs from 'fs';import {createRequire} from 'module';import {execFileSync} from 'child_process';import {VO,CUE as Q,DUR} from './src/script.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const R=new URL('.',import.meta.url).pathname,O=R+'../isporuka_lavender/';fs.mkdirSync(O,{recursive:true});
const f=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`,by=Object.fromEntries(VO.map(v=>[v.id,v]));
const words=VO.map(v=>v.say).join(' ').replace(/[.,?]/g,'').split(/\s+/).length;
fs.writeFileSync(O+'Voiceover.txt',VO.map(v=>v.say).join('\n\n')+'\n');
/* naglasak, pauza poslije rečenice, ključna riječ → događaj na slici */
const D={hook:['melodiju, ubijala djecu','0,45 s: slika ulazi u ekran konzole',[['melodiju',Q.naslov,'na ekranu se ispisuje LAVENDER TOWN']]],
japan:['navodno, 1996','0,65 s: ulazak u kertridž',[['Japanu',Q.japan,'natpis JAPAN'],['1996',Q.datum,'27. FEBRUAR 1996.'],['Pokémon Red i Green',Q.kertridzi,'crveni i zeleni kertridž, natpis naziva']]],
grad:['kula, preminuli Pokémoni','0,60 s: prozori postaju talasi',[['Lavender Town',Q.grad+1.15,'natpis LAVENDER TOWN'],['kula',Q.kula,'kamera kreće uz kulu, natpis POKÉMON TOWER']]],
glasina:['po legendi, samo djeca, navodno','1,25 s: puna tišina na 28,70 do 29,15 s, kursor trepće',[['frekvencije',Q.frekv,'NAVODNE SKRIVENE FREKVENCIJE'],['čuju samo djeca',Q.slusalice,'linija postaje slušalice'],['teško škode',Q.sirenje,'prozori se množe; bez prikaza posljedica']]],
preokret:['ne uklapa, 2010, ČETRNAEST','0,50 s: brojka 14 stoji',[['izvor priče',Q.linija,'linija postaje vremenska osa'],['iz 2010',Q.g2010,'osa staje na 2010.'],['Četrnaest godina',Q.g14,'14 GODINA KASNIJE']]],
internet:['grešku u igri, tek kasnije, creepypasta','0,50 s: povratak na konzolu',[['Najstarija poznata verzija',Q.objave[0],'prva objava, feb. 2010.'],['grešku u igri',Q.istaknuto[0],'istaknuto „skrivena greška“'],['Frekvencije su dopisane',Q.objave[1],'muzika, pa tajne frekvencije, pa „istinita priča“'],['creepypasta',Q.pasta,'CREEPYPASTA / Internet horor priča']]],
dokazi:['nikada nisu pronađeni','0,80 s: tišina prije pitanja',[['Dokazi',Q.dokazi,'NEMA VJERODOSTOJNIH DOKAZA na ekranu konzole']]],
pitanje:['prije nego što si čuo','1,00 s: ekran se gasi, kreće petlja',[['A tebi?',Q.potpis,'potpis THE GAMING FILES / CHILIFY.GG'],['ovu priču',Q.gasi,'ekran se gasi u početni kadar']]]};
fs.writeFileSync(O+'Voiceover_Timing.txt',`TAJMING NARACIJE: ISTINA O LAVENDER TOWN SINDROMU
Trajanje videa ${DUR},00 s, ${words} riječi. Vremena su PLANIRANA, jer snimak glasa još ne postoji.
Kad stigne snimak, u Editable_Project/src/script.js mijenjaju se VO (početak i kraj) i CUE (događaji). Slika i efekti se pomjeraju zajedno.

IZGOVOR: Lavender Town = „Lavender Taun“, Red i Green = „Red i Grin“, creepypasta = „kripipasta“.
1996 = „hiljadu devetsto devedeset šeste“, 2010 = „dvije hiljade desete“.
TON: miran, kao da prijatelju pričaš nešto čudno. Bez glume i bez „strašnog“ glasa.

`+VO.map((v,i)=>{const[e,p,c]=D[v.id];return `${i+1}. ${f(v.a)} – ${f(v.b)}  (${(v.b-v.a).toFixed(1)} s)\n   TEKST:     ${v.say}\n   NAGLASAK:  ${e}\n   PAUZA:     ${p}\n   KLJUČNE RIJEČI:\n${c.map(([w,t,x])=>`     ${f(t)}  „${w}“ → ${x}`).join('\n')}\n`}).join('\n'));
fs.writeFileSync(O+'Naslovi_opisi_komentari.md',`# Naslovi
1. Melodija iz Pokémona koja je „ubijala djecu“
2. Lavender Town: legenda koja kasni 14 godina
3. Šta je istina o Lavender Town sindromu?

# Opisi
**TikTok**
Priča kaže da se sve desilo u Japanu 1996. Najraniji pronađeni zapisi su iz 2010. Jesi li ti vjerovao u ovo? #pokemon #lavendertown #creepypasta #gaming #thegamingfiles

**Instagram**
Godinama se pričalo da muzika iz jednog gradića u Pokémonu ubija djecu.

Pratili smo priču unazad i došli do 2010. godine, četrnaest godina poslije igre. Najstarija poznata verzija čak ne krivi muziku, nego skrivenu grešku. Frekvencije su došle kasnije.

Dokazi da je ta muzika ikoga ubila nikada nisu pronađeni.

THE GAMING FILES × CHILIFY.GG
#pokemon #lavendertown #creepypasta #retrogaming #gameboy

**YouTube Shorts**
Lavender Town sindrom je internet horor priča o muzici iz igara Pokémon Red i Green. Igre su izašle u Japanu 27. februara 1996, a najraniji pronađeni zapisi priče su iz februara 2010. U videu: šta legenda tvrdi, kako se mijenjala i zašto za nju nema vjerodostojnih dokaza. Objave prikazane u videu su ilustracija. #shorts #pokemon #lavendertown

# Zakačeni komentar
1. Kad si prvi put čuo za Lavender Town: iz igre ili sa interneta?
2. Koja ti je muzika iz igara bila najjezivija kad si bio mali?
3. Koju gejming legendu da provjerimo sljedeću?
`);
/* ---------- PDF ---------- */
const b64=p=>`data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}`,FN=R+'node_modules/@fontsource/',ff=(n,d,w)=>['latin','latin-ext'].map(s=>`@font-face{font-family:"${n}";font-weight:${w};src:url(${b64(`${FN}${d}/files/${d}-${s}-${w}-normal.woff2`)});unicode-range:${s==='latin'?'U+0000-00FF,U+2000-206F,U+20AC,U+2190-21FF':'U+0100-02FF'}}`).join('');
const css=ff('Inter','inter',400)+ff('Inter','inter',700)+ff('Sora','sora',800)+`@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;font:400 9.6pt/1.42 Inter,"WenQuanYi Zen Hei",sans-serif;color:#151D23}h1{font:800 21pt/1.15 Sora;margin:0 0 6pt;color:#302043}h2{font:800 13pt/1.2 Sora;margin:14pt 0 6pt;color:#302043}p{margin:0 0 6pt;max-width:200mm}table{border-collapse:collapse;width:100%}th{background:#302043;color:#F5F6F4;text-align:left;padding:5pt 6pt;font-size:8.6pt}td{border-bottom:.6pt solid #C4B2E8;padding:5pt 6pt;vertical-align:top;font-size:8.8pt}tr{break-inside:avoid}thead{display:table-header-group}a{color:#5a3f8c;word-break:break-all}.s{display:grid;grid-template-columns:repeat(2,1fr);gap:8mm}.c{display:flex;gap:5mm;break-inside:avoid;height:88mm;margin-bottom:4mm}.c img{height:86mm;border-radius:3mm}.c b{display:block;font:800 11.5pt Sora;color:#302043;margin-bottom:3pt}.c div{font-size:8.6pt;line-height:1.38}.c p{margin:0 0 3.5pt}.k{font-weight:700;color:#6b4fa0}`;
const SC=[
['1. Melodija',[1.2,3.2],0,Q.mapa,'hook','Prekidač konzole, zvučnik, ekran','Makro uz zvučnik, vožnja ka ekranu i ulazak u njega','Linija izlazi iz zvučnika i postaje talas na ekranu; pikseli ekrana se razlijeću u mapu','Klik prekidača, tihi elektronski pad','LAVENDER TOWN / INTERNET LEGENDA'],
['2. Japan, 1996.',[8.6,10.3],Q.mapa,Q.ulice,'japan','Mapa Japana od piksela, crveni i zeleni kertridž','Mapa se naginje, kamera se spušta do zlatnih kontakata','Kontakti kertridža postaju ulice grada','Pucketanje piksela, brojčanik, dva udarca kertridža','JAPAN / 27. FEBRUAR 1996. / POKÉMON RED & GREEN'],
['3. Grad',[13.8,17.2],Q.ulice,Q.prozori,'grad','Originalni gradić u magli i kula sa prozorima','Let kroz ulicu, pa uspon uz kulu','Osvijetljeni prozori se izdužuju u zvučne stubiće','Vjetar, daleko zvono bez melodije','LAVENDER TOWN / POKÉMON TOWER'],
['4. Glasina',[24.4,27.4],Q.prozori,Q.stop,'glasina','Talas, slušalice, monitor, prozori','Frontalno, pa brzo udaljavanje','Ista linija crta slušalice, zatim monitor; prozori se gomilaju i sve staje','Tipkanje, gomilanje, prekid u tišinu','NAVODNE SKRIVENE FREKVENCIJE / ILUSTRACIJA ŠIRENJA GLASINE'],
['5. Preokret',[33.6,36.9],Q.stop,Q.forum,'preokret','Tišina i kursor, zatim vremenska osa','Vožnja po osi od 1996. do 2010, pa udaljavanje','Kursor se širi u osu; osa se uspravlja u ivicu foruma','0,45 s tišine, 14 otkucaja, jedan dubok udarac','14 GODINA KASNIJE'],
['6. Forum',[40.9,43.2],Q.forum,Q.kopije,'internet','Četiri objave, svaka mijenja prethodnu','Spuštanje niz forum','Nova objava izlazi iz stare; kopije prekrivaju kadar i stišću se u liniju','Klik i potez markera za svaku izmjenu','ILUSTRACIJA, NE STVARNE OBJAVE'],
['7. Creepypasta',[44.6,47.2],Q.kopije,Q.nazad,'internet','Kopije se sabijaju u jednu riječ','Mirno, frontalno','Linija ispod riječi ulazi u ekran konzole','Vrtlog, pa mek udar','CREEPYPASTA / Internet horor priča'],
['8. Dokazi i kraj',[51.4,55.2],Q.nazad,DUR,'dokazi','Konzola na dnevnom svjetlu','Polako udaljavanje, pa povratak u makro','Ekran se gasi u isti kadar kojim video počinje (petlja)','Topao akord, gašenje ekrana','NEMA VJERODOSTOJNIH DOKAZA / THE GAMING FILES / CHILIFY.GG']];
const vid=O+'CHILIFY_LavenderTown_Clean.mp4',shot=t=>'data:image/jpeg;base64,'+execFileSync('ffmpeg',['-loglevel','error','-ss',String(t),'-i',vid,'-frames:v','1','-vf','scale=405:-1','-q:v','3','-f','mjpeg','-'],{maxBuffer:1e8}).toString('base64');
const say=(s,i)=>i===6?by.internet.say.split('. ').slice(-1)[0]:i===5?by.internet.say.split('. ').slice(0,2).join('. ')+'.':s==='dokazi'?by.dokazi.say+' '+by.pitanje.say:by[s].say;
const story=()=>`<h1>Storyboard: Istina o Lavender Town sindromu</h1><p>CHILIFY.GG × THE GAMING FILES. ${DUR} s, 1080 × 1920, 60 FPS. Sličice su kadrovi iz konačnog videa. Jedna ljubičasta linija prolazi kroz sve scene i mijenja oblik: zvuk, talas, slušalice, monitor, vremenska osa, forum, ekran.</p><div class="s">`+SC.map(([n,ts,a,b,v,o,k,p,z,x],i)=>`<div class="c">${(ts.slice(0,1)).map(t=>`<img src="${shot(t)}">`).join('')}<div><b>${n}</b><p><span class="k">${f(a)} – ${f(b)}</span></p><p>„${say(v,i)}“</p><p><span class="k">Slika:</span> ${o}</p><p><span class="k">Kamera:</span> ${k}</p><p><span class="k">Prelaz:</span> ${p}</p><p><span class="k">Zvuk:</span> ${z}</p><p><span class="k">Tekst:</span> ${x}</p></div></div>`).join('')+'</div>';
const L={rg:['Zvanična stranica igara Red i Green (Pokémon Japan)','https://www.pokemon.co.jp/game/other/gb-rg/'],vc:['Zvanična stranica Virtual Console izdanja (Pokémon Japan)','https://www.pokemon.co.jp/ex/VCAMAP/game/'],mz:['L. Manzinali, 2021, Disenchantment, Re-enchantment and Folklore Genres, str. 217–236','https://spokus.eu/wp-content/uploads/2021/12/MANZINALI_2021-Lavender-Town-Syndrome.pdf'],kym:['Know Your Meme','https://knowyourmeme.com/memes/lavender-town-syndrome-creepypasta'],kot:['Kotaku','https://kotaku.com/pokemons-creepy-lavender-town-myth-explained-1651851621'],scr:['ScreenRant','https://screenrant.com/pokemon-rumor-lavender-town-syndrome-fake-suicide-music/'],wiki:['Wikipedia: Lavender Town','https://en.wikipedia.org/wiki/Lavender_Town'],pm:['PubMed, pregled radova','https://pubmed.ncbi.nlm.nih.gov/?term=pokemon+seizures']};
const l=(...k)=>k.map(q=>`${L[q][0]}<br><a href="${L[q][1]}">${L[q][1]}</a>`).join('<br>');
const rows=[
['Pokémon Red i Green izašli su u Japanu 27. februara 1996.',l('rg','vc'),'1996.','POTVRĐENO. Otvorene obje zvanične stranice.','Datum stoji u videu. Blue je u Japanu izašao kasnije, zato se ne spominje.'],
['U igri postoji Lavender Town, sa kulom u kojoj počivaju preminuli Pokémoni.',l('mz','wiki'),'1996. (igra)','POTVRĐENO. Rad pročitan u cjelini, Wikipedia samo kroz pretragu.','Kula u videu je originalan dizajn, nije kopija iz igre.'],
['Muzika je jeziva.',l('mz','wiki'),'–','DOJAM, ne mjerljiva činjenica. Čest opis u izvorima.','U naraciji je izrečeno kao dojam. Melodija igre se ne koristi i ne oponaša.'],
['Legenda tvrdi da muzika krije frekvencije koje čuju samo djeca i koje im škode.',l('mz','kot'),'od jula 2010.','TVRDNJA LEGENDE, nije činjenica.','Uvijek ide uz „po legendi“ i „navodno“. Bez broja žrtava i bez opisa posljedica.'],
['Najraniji pronađeni zapisi su iz 2010.',l('mz','kym'),'21. 2. 2010. (Pastebin); 3. 3. 2010. (4chan /x/)','POTVRĐENO KAO NAJRANIJI PRONAĐENI ZAPIS, ne kao apsolutni početak.','Jedan blog navodi 1. februar. Uzet je 21. februar jer se slažu akademski rad i Know Your Meme. U videu piše samo „feb. 2010.“'],
['Najstarija poznata verzija krivi grešku u igri, a ne muziku.',l('mz'),'21. 2. 2010.','POTVRĐENO u jednom akademskom radu. Rezultati pretrage opisuju isto.','Verzija se zove „Come Follow Me“. Zato se kaže „najstarija poznata“.'],
['Muzika i frekvencije dopisane su kasnije.',l('mz'),'11. i 26. 7. 2010; 25. 8. 2010.','POTVRĐENO u istom radu.','Osnova za četiri objave u šestoj sceni. Njihov tekst je naš i označen je kao ilustracija.'],
['Prošlo je četrnaest godina.','Račun: 2010 − 1996','–','POTVRĐENO računom.','Od februara do februara, tačno 14 godina.'],
['Creepypasta je izmišljena horor priča koja se širi internetom.',l('mz'),'izraz od 2007.','POTVRĐENO.','Izraz je spoj riječi creepy i copypasta.'],
['Dokazi da je muzika ikoga ubila nisu pronađeni.',l('mz','kot','scr'),'provjereno 2026.','POTVRĐENO KAO NEDOSTATAK DOKAZA. Rad priču obrađuje kao legendu, mediji je opisuju kao izmišljenu.','Pretraga na japanskom nije našla savremene vijesti ni izvještaje. Kaže se „nisu pronađeni“, ne „nemoguće je“.'],
['TV epizoda iz decembra 1997. poslije koje su djeca imala napade.',l('pm','mz'),'16. 12. 1997.','STVARAN, ALI ODVOJEN DOGAĐAJ. Povezan je sa svjetlosnim bljeskovima, ne sa muzikom igre.','Nije u videu da se ne pomiješa sa legendom. Rad navodi da je vjerovatno pomogao da se u legendu povjeruje.']];
const research=`<h1>Istraživanje i izvori</h1><p>Za svaku tvrdnju: odakle je, iz kog je vremena, koliko je sigurna i kako je zbog toga napisana. U samom videu nema linkova ni fusnota.</p><table><thead><tr><th style="width:19%">Tvrdnja</th><th style="width:29%">Izvor</th><th style="width:12%">Datum</th><th style="width:18%">Status</th><th>Kako je korišteno</th></tr></thead><tbody>${rows.map(r=>'<tr>'+r.map((c,i)=>`<td>${i?c:`<b>${c}</b>`}</td>`).join('')+'</tr>').join('')}</tbody></table>
<h2>Šta sam zaista otvorio</h2><p><b>Pročitano direktno:</b> obje zvanične japanske Pokémon stranice, cijeli rad L. Manzinalija i spisak radova na PubMedu (naslovi i sažeci u rezultatima, ne cijeli radovi).</p><p><b>Viđeno samo kroz rezultate pretrage:</b> Know Your Meme, Kotaku, ScreenRant i Wikipedia. Te stranice nisu otvorene u cjelini, pa nijedna ključna tvrdnja ne počiva samo na njima, osim što medijski opisi podupiru zaključak da dokaza nema.</p>
<h2>Nedostupni izvori i zamjene</h2><p><b>Ars Technica:</b> mreža ovog okruženja je ne dozvoljava. Zamjena su PubMed i Manzinali.</p><p><b>Bulbapedia:</b> odbija automatske posjete (greška 403) i to nije zaobilaženo. Zamjena su zvanične Pokémon stranice i Manzinali.</p>
<h2>Šta namjerno nije u videu</h2><p>Broj navodnih žrtava, imena, navodni izvještaji, policijski i bolnički dokumenti, konkretne frekvencije i navodne izjave zaposlenih. Sve to postoji samo unutar same legende.</p>`;
if(process.argv[2]!=='txt'){const b=await chromium.launch(),mk=async(h,n)=>{const p=await b.newPage();await p.setContent(`<html lang="sr"><meta charset=utf8><style>${css}</style>${h}`,{waitUntil:'load'});await p.evaluate('document.fonts.ready');await p.pdf({path:O+n,preferCSSPageSize:true,printBackground:true});};
await mk(research,'Research_Sources.pdf');if(fs.existsSync(vid))await mk(story(),'Storyboard.pdf');await b.close();}
console.log('riječi',words);
