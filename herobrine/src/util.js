export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>clamp((t-a)/(b-a));
export const sm=k=>k*k*(3-2*k),io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,out=k=>1-Math.pow(1-k,3),inn=k=>k*k*k;
export const S=(t,a,b)=>sm(P(t,a,b)),win=(t,a,b,f=.25)=>S(t,a,a+f)*(1-S(t,b-f,b));
export const mix3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const rnd=(n,m=0)=>{const x=Math.sin(n*127.1+m*311.7+11.3)*43758.5453;return x-Math.floor(x);};
const vh=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);};
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=sm(x-i),v=sm(z-j);return lerp(lerp(vh(i,j),vh(i+1,j),u),lerp(vh(i,j+1),vh(i+1,j+1),u),v);};
