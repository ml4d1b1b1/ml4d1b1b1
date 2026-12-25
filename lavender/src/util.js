export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const P=(t,a,b)=>clamp((t-a)/(b-a));                       // napredak 0–1
export const smooth=k=>k*k*(3-2*k),io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,out=k=>1-(1-k)**3,out5=k=>1-(1-k)**5,inn=k=>k*k*k;
export const S=(t,a,b)=>smooth(P(t,a,b)),win=(t,a,b,d=.4,e=d)=>S(t,a,a+d)*(1-S(t,b-e,b));
export const back=k=>{const c=1.4;return k<=0?0:k>=1?1:1+(c+1)*(k-1)**3+c*(k-1)**2;};
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
export const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
// Hermite kroz ključne kadrove [t,...vrijednosti] — kamera bez trzaja
export function track(K){const n=K[0].length-1,V=K.map((k,i)=>Array.from({length:n},(_,j)=>{if(!i||i===K.length-1)return 0;const a=K[i-1],b=K[i+1],s1=(k[j+1]-a[j+1])/(k[0]-a[0]),s2=(b[j+1]-k[j+1])/(b[0]-k[0]);return s1*s2<=0?0:2*s1*s2/(s1+s2);}));
 return t=>{t=clamp(t,K[0][0],K[K.length-1][0]);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const d=K[i+1][0]-K[i][0],u=(t-K[i][0])/d,u2=u*u,u3=u2*u;
  return Array.from({length:n},(_,j)=>(2*u3-3*u2+1)*K[i][j+1]+(u3-2*u2+u)*d*V[i][j]+(3*u2-2*u3)*K[i+1][j+1]+(u3-u2)*d*V[i+1][j]);};}
