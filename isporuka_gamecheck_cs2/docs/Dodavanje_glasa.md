# Kad snimiš glas

**Snimanje:** WAV, 48 kHz, mono, bez muzike i bez efekata. Ostavi sekundu tišine na početku. Pročitaj u jednom cugu, prirodnim tempom. Ciljaj 50–54 sekunde. Bolje malo pauze između pasusa nego brže čitanje.

Najlakše je da mi pošalješ snimak u ovu sesiju. Tada izmjerim pauze i naglaske, pomjerim sliku i titlove na tvoj glas i napravim `01_CHILIFY_GameCheck_CS2_Final.mp4`.

**Ako radiš sam:**

1. Snimak stavi kao `audio/naracija.wav`, isječen tako da prva riječ počne u 0,25 s.
2. U `src/script.js` upiši stvarna vremena titlova (`t`) i krajeve pasusa (`b`).
3. `node caps.mjs` pravi titlove i SRT.
4. `VO=audio/naracija.wav bash build.sh` pravi finalni video. Muzika i efekti se stišavaju ispod glasa, ukupno na oko −14 LUFS. Glas se ne ubrzava i ne mijenja mu se boja, osim filtera ispod 75 Hz i nivoa.

Ako se rečenica pomjeri više od pola sekunde od radnje, mijenja se i kamera u `src/main.js` (niz `K`) i kanister (niz `A`).
