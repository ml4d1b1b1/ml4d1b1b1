# Minecraft epizoda: projekat
- `src/script.js` tekst i sva vremena (jedini izvor vremena)
- `src/content.js` svi originalni 3D modeli i likovi; `src/main.js` kamera, animacija, natpisi; `src/engine.js` render
- `audio/synth.py` muzika, efekti, ambijent, foley (Python + numpy + scipy)
Pokretanje: `npm install`, zatim `python3 audio/synth.py`, `node render.mjs`, `node render.mjs animatik`, `node render.mjs cover tiktok`, `node render.mjs cover reels`, `node render.mjs titlovi`, `./build.sh`, `./qc.sh`. Potrebni su Playwright Chromium i ffmpeg.
Samo neke sekunde: `SEGS=12,13 node render.mjs`.
