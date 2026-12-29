const t='ČĆŽŠĐčćžšđ0123 A';await Promise.all(['500 40px "Space Grotesk"','700 40px "Space Grotesk"','800 40px Sora','600 40px Inter','400 40px "Jersey 10"'].map(f=>document.fonts.load(f,t)));
window.SYNC=await fetch('sync.json').then(r=>r.ok?r.json():{}).catch(()=>({}));window.SLOTS=await fetch('slots/slots.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
await import('./main.js');
