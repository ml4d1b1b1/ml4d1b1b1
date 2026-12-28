# Snimci koje treba snimiti

Video radi i bez njih, ali tada u njemu **nema pravog gameplaya**. Šest kratkih snimaka je dovoljno. Snimaj **privatni server sa botovima**, da ne prikazuješ tuđa imena.

**Isto za sve:** 2560×1440 ili 1920×1080, 60 fps ili više, najviši bitrate, bez motion blura, miš miran prve i posljednje pola sekunde. Radnja neka bude u srednjoj trećini ekrana, jer se bočne strane sijeku za 9:16. Snimi po 5 sekundi, ja izrežem.

| # | Igra | Mapa i pozicija | Početni kadar → završni kadar | Kretanje | Događaj | U videu | HUD | Zašto |
|---|---|---|---|---|---|---|---|---|
| 1 | CS:GO | Mirage, T ramp prema A siteu | pogled uz rampu → vidiš A site | pravo naprijed, trčanje | ništa, samo prolazak | 3,4–4,6 s (1,2 s) | ne | Generation Switch, prva polovina |
| 2 | CS2 | Mirage, **ista pozicija i isti ugao** | isto kao #1 | isto kao #1 | ništa, samo prolazak | 5,2–6,6 s (1,4 s) | ne | Generation Switch, druga polovina |
| 3 | CS2 | Mirage, smoke na Connectoru ili Windowu | pun smoke ispred tebe → vidiš kroz otvor | stojiš | jedan rafal kroz smoke, otvor se vidi | 21,3–22,5 s (1,2 s) | ne | dokaz za „smoke koji možeš da razbiješ metkom“ |
| 4 | CS2 | Dust2, Long, bot u otvorenom | crosshair pored bota → bot pada | stojiš | jedan precizan hitac AK-om | 23,4–24,3 s (0,9 s) | da | sub-tick i trenutak pucnja |
| 5 | CS2 | Mirage, izlaz iz palate ili Ninebox | ispred kutije → na kutiji | zalet i skok | jedan čist skok na ivicu | 31,8–33,2 s (1,4 s) | ne | dorada skoka |
| 6 | CS2 | Cache, mid ili A main | ulaz → otvoren pogled na A | pravo naprijed, trčanje | ništa, samo prolazak | 46,2–47,4 s (1,2 s) | ne | vraćena mapa |

Najmanji mogući paket: **#1, #2 i #3**.

## Ubacivanje

```
bash footage/pripremi.sh smoke footage/snimci/3.mp4 2.0 1.2 21.3 .5 "CS2 GAMEPLAY" "Mirage"
```

Redom: ime, fajl, početak u snimku, trajanje, mjesto u videu, horizontalni izrez (0 lijevo, 1 desno), oznaka, podnaslov. Skripta ispiše sljedeću komandu.
