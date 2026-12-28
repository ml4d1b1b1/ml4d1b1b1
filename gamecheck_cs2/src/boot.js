const t='ČĆŽŠĐčćžšđ0123 A';await Promise.all(['500 40px "Space Grotesk"','700 40px "Space Grotesk"','500 40px Inter','700 40px Inter'].map(f=>document.fonts.load(f,t)));
await import('./main.js');
