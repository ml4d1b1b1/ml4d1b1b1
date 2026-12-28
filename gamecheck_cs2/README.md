# GAME CHECK 004: CS2 vs CS:GO

```
npm install                  # three.js i fontovi; potrebni su i Node 20+, Playwright sa Chromiumom, FFmpeg, Python 3 (numpy, scipy)
python3 audio/synth.py       # muzika, efekti, ambijent, zvučni potpis
node caps.mjs                # titlovi i SRT
node render.mjs              # 58 segmenata od 1 s (SEGS=2,3 za samo neke)
bash build.sh                # pregled bez glasa; VO=audio/naracija.wav bash build.sh za finalnu verziju
bash qc.sh                   # tehnička kontrola
```

- `src/data.js` svi podaci i ocjene, `src/script.js` tekst i vremena, `src/world.js` prostor, `src/main.js` kamera, kanister i oznake, `src/engine.js` render.
- `node render.mjs still 12.5` pravi jedan kadar u `frames/`. `node render.mjs audit` provjerava da li je kanister u kadru.
- Gameplay snimci: `footage/README.md`. Dodavanje glasa: `docs/Dodavanje_glasa.md` u isporuci.
