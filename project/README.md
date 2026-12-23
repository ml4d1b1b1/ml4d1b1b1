# Projektni fajlovi (editabilni)

Potrebno: Node, Playwright s Chromiumom, Python (numpy, scipy), ffmpeg.

    npm install
    python3 audio/synth.py     # muzika.wav, efekti.wav, miks.wav
    node render.mjs            # svih 2280 kadrova
    node render.mjs cover      # cover
    ./build.sh                 # MP4 fajlovi u ../isporuka

- `src/script.js`: tekst i tajming naracije i titlova; `node srt.mjs` pravi novi SRT
- `src/main.js`: scene, tekst na ekranu, grafikoni
- `src/world.js`: 3D stadion, kartice, paket, igrači
- `SEGS=2,3 node render.mjs`: renderuje samo te sekunde videa
