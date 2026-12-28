# CHILIFY GAME CHECK Brand Kit

| Element | Fajl | Upotreba |
|---|---|---|
| CHILIFY Scan | `CHILIFY_Scan.mov` | 1,2 s, providna pozadina. Jednom po videu, na trenutku koji mjeriš. |
| CHILIFY Verdict | `CHILIFY_Verdict.mov` | 4 s, providna pozadina. Tekst i ocjene su u `podaci.json`, pa `node render.mjs`. |
| Zvučni potpis | `zvuk/CHILIFY_zvucni_potpis.wav` | 0,70 s, 48 kHz. Pada na ocjenu, ne na početak videa. |
| Paleta | `paleta.css` | #0B1014 tamna, #151D23 panel, #FF8528 glavni podatak, #40C9B1 skener i pozitivno, #F5F6F4 tekst, #A9B4BE sporedno |
| Tipografija | `fontovi/` | Space Grotesk 700 za naslove i brojeve, Inter 500 i 700 za izvore i oznake. Licenca OFL. |
| Logo | `logo.png` | Gore lijevo, uvijek na istom mjestu, bez animacije i razvlačenja. |

**Titlovi:** Space Grotesk 700, 58 px, jedan red, sredina na y=1405, podloga #0B1014 sa 74 %. Istaknuta je najviše jedna riječ ili broj po titlu.

**Izvor:** Inter 700, 24 px, gore desno, samo dok je podatak na ekranu. Ono što nije snimak ni mjerenje nosi oznaku ILUSTRACIJA.

**Ocjenjivanje:** Gameplay 30, Performanse 20, Sadržaj 15, Matchmaking i anti-cheat 15, Grafika i audio 10, Zajednica 10. Svaka kategorija od 1 do 10, ponderisan zbir zaokružen na jednu decimalu. Prikazuju se najviše četiri kategorije.

**Animacija:** kretanje ima brz početak i miran kraj (ease-out, 0,4–0,6 s). Tekst se otkriva slijeva nadesno. Bez odskakanja, treperenja i glitcha.

`elementi.html` je izvorni kod obje animacije. Za pregled u pregledaču pokreni `python3 -m http.server` u ovom folderu. 3D verzije iz epizode 004 su u projektu, u `src/world.js`.
