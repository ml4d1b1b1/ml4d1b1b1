# Dodavanje glasa

**Najlakše:** pošalji mi snimak (WAV, 48 kHz, jedan prolaz). Ja upišem vremena rečenica i ponovo renderujem. Brzinu tvog glasa ne mijenjam, pomjera se slika.

**Snimanje:** tekst je u `05_naracija.md`. Tiha soba, 15–20 cm od mikrofona. Napravi kratku pauzu poslije „nikada nije ni postojao?“, jer u tom trenutku film utihne.

**Sam, u projektu `herobrine/`:**
1. Stavi snimak kao `herobrine/glas.wav`.
2. U `herobrine/sync.json` upiši početak i kraj svake cjeline u sekundama tvog snimka, na primjer:
```json
{"hook":[0.3,5.1],"2010":[5.7,14.2],"copeland":[14.9,21.8],"2011":[22.4,27.5],"seed":[28.1,35.6],"legenda":[36.2,41.4],"modovi":[41.9,48.0],"cta":[48.5,53.7],"kraj":[54.4,57.9],"dur":60}
```
3. Pokreni: `npm i && python3 audio/synth.py && node render.mjs && node render.mjs titlovi && ./build.sh`

Animacija, efekti, muzika i titlovi se pomjeraju zajedno. Dobijaš i `00_FINAL_SA_GLASOM.mp4`, u kojem se muzika sama stišava ispod glasa.

**U CapCutu ili Premiereu, bez renderovanja:** uzmi `02_bez_naracije_BEZ_TITLOVA.mp4`, dodaj glas i trake iz foldera `audio` (sve počinju na 0:00). Muziku ispod glasa spusti za 6–8 dB. Izgovori imena modova na 40,0 · 41,3 · 42,6 · 43,9 · 45,2 s.

**Zamjena ilustracije pravim snimkom:** `./slots.sh survival 40 41.3 snimak.mp4`, pa komanda koju skripta ispiše. Vremena su uvijek ona iz planiranog timelinea (`06`), i kad je glas već dodat.
