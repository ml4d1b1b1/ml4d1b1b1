export const C={bg:'#0B1014',bg2:'#151D23',or:'#FF8528',te:'#40C9B1',tx:'#F5F6F4',mu:'#A9B4BE'};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const P=(t,a,b)=>clamp((t-a)/(b-a));
export const out=k=>k>=1?1:1-Math.pow(2,-10*k)*(1), io=k=>k<.5?8*k**4:1-Math.pow(-2*k+2,4)/2, inn=k=>k**4;
export const back=k=>{const c=1.4;return 1+(c+1)*(k-1)**3+c*(k-1)**2;};
export const smooth=k=>k*k*(3-2*k);
export const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);};
