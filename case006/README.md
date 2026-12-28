# CHILIFY.GG CASE FILE #006: izvorni projekat

1. `node board/papers.mjs` crta papire u `board/tex/` (raspored je u `board/layout.json`).
2. `python board/scene.py <tabla|hook|otkrice|izjava|zavrsni> <širina> <visina> <uzorci> <izlaz.png>` gradi i renderuje 3D tablu. Potreban je paket `bpy` 5.3.1.
3. `python board/zavrsi.py <folder projekta> <folder sa kadrovima f_*.png>` dodaje završnu obradu i logo. Pokreće se jednom nad svježim renderom table.

`board/tabla.blend` se može otvoriti u Blenderu, sa upakovanim teksturama.
Fontovi: Courier Prime i Caveat (SIL Open Font License).
Portret i kadrovi iz igre nisu dio projekta; dodaje ih vlasnik projekta.
