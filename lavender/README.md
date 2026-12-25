# Lavender Town: projekat
- `src/script.js`: tekst naracije i sva vremena (`VO`, `CUE`). Slika i zvuk čitaju isti fajl.
- `npm install`, zatim: `node render.mjs`, `python3 audio/synth.py` (numpy, scipy), `node render.mjs cover`, `./build.sh`, `node docs.mjs`, `./qc.sh`.
- Potrebni su Playwright sa Chromiumom i ffmpeg. `node render.mjs still 12.5` pravi jedan kadar, `node render.mjs animatik` brzu probu.

## Kad stigne glas
1. Upiši stvarni početak i kraj svake rečenice u `VO`, a ključne riječi u `CUE`.
2. Napravi animatik i provjeri ritam, pa pokreni cijeli render i zvuk.
3. Glas miksaj preko `Sound_Design.wav`; efekti su već nešto tiši u opsegu govora (1–3,5 kHz).
