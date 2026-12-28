# CHILIFY.GG CASE FILE #006: izvorni projekat

1. `node board/papers.mjs` crta papire u `board/tex/` (raspored je u `board/layout.json`).
2. `python board/scene.py <tabla|hook|otkrice|izjava|zavrsni> <širina> <visina> <uzorci> <izlaz.png>` gradi i renderuje 3D tablu. Potreban je paket `bpy` 5.3.1.
3. `python board/zavrsi.py <folder projekta> <folder sa kadrovima f_*.png>` dodaje završnu obradu i logo. Pokreće se jednom nad svježim renderom table.

`board/tabla.blend` se može otvoriti u Blenderu, sa upakovanim teksturama.
Fontovi: Courier Prime i Caveat (SIL Open Font License).
Portret i kadrovi iz igre nisu dio projekta; dodaje ih vlasnik projekta.

## Film
4. Svjetlo se računa jednom: `python board/scene.py geo|bake0|bake1 ...` pa `python bake/spremi.py`.
5. `cd film && npm i`, zatim `node film/render.mjs still 4.8 31` za probne kadrove ili `node film/render.mjs` za cijeli film (nastavlja gdje je stao).
6. `python audio/synth.py` pravi muziku i efekte (sve je sintetisano, bez uzoraka i bez zvuka igre).
7. `bash film/sklopi.sh` pravi 01, 02 i 03.
8. `bash film/dodaj_glas.sh glas.wav izlaz.mp4 0.6` dodaje snimljen glas na verziju bez titlova; treći broj je pomak u sekundama.

Vremena, kamera i titlovi su u `film/tajming.json`. Tok: koraci 1, 2, 4, 5, 6, 7.
Portret, kadrovi iz snimka i velike teksture nisu u repozitoriju; nalaze se u `07_CHILIFY_Case006_Project.zip`.
