import {T,W,H,G,vol,fx,Vox,all,draw,cam,renderer,setSky,textPlane,project,lin} from './engine.js';
import {clamp,lerp,P,sm,io,out,inn,S,win,mix3,rnd,noise} from './util.js';
import {C,FH,forest,tree,figure,explorer,island,picture,picFig,picLand,paper,eul} from './world.js';
import {VO,captions,warp} from './script.js';
import {cv,x,K,F,font,tx,tag,shade,plate,drawLogo} from './type.js';
const WP=warp(window.SYNC);window.DURR=WP.dur;const GL=renderer.domElement,V=(a,b,k)=>mix3(a,b,k);
/* ================= SVIJET ================= */
const fo=forest();const forestV=fo;
const dyn=new Vox(9000,{dyn:1});
// arhipelag: položaji ostrva (x,y,z) biraju se tako da se iz završnog kadra vide svih pet
const I={sur:[-19,3,-104],sky:[3,27,-138],one:[17,10,-96],life:[27,20,-150],mini:[-24,25,-164]};
const sky=new Vox(16000),fire={p:[I.sur[0]+3,I.sur[1]+1.2,I.sur[2]+7]};
const hs=island(sky,...I.sur,11,3,{h:(x,z)=>Math.hypot(x,z)<7.5?0:Math.round(noise(x*.25,z*.25)*3)/2});for(const[a,b,s,k]of[[-8,-4,.9],[-7,4,.8],[8,-5,1],[5,-8,.85],[-2,-9,1.05],[9,2,.7]])tree(sky,I.sur[0]+a,I.sur[1],I.sur[2]+b,s,k);
for(let i=0;i<7;i++){const a=i/7*6.28;sky.put([fire.p[0]+Math.cos(a)*.9,I.sur[1]+.12,fire.p[2]+Math.sin(a)*.9],[.5,.35,.4],C.stone,0,eul(0,-a,0));}
// skyblock: niz sve manjih ostrva u dubinu
const SK=[[0,0,0,5],[-7,-9,-5,3],[6,-17,-9,3],[-5,-27,-14,4],[7,-36,-6,3],[-9,-46,2,4]];SK.forEach((s,i)=>island(sky,I.sky[0]+s[0],I.sky[1]+s[1],I.sky[2]+s[2],s[3],20+i,{b:.4,deep:.8}));tree(sky,I.sky[0]-1.5,I.sky[1],I.sky[2]-1.5,1.05,1);tree(sky,I.sky[0]-8,I.sky[1]-9,I.sky[2]-6,.55,3);tree(sky,I.sky[0]-5,I.sky[1]-27,I.sky[2]-15,.8,1);
// arena
island(sky,...I.life,9,31,{h:(x,z)=>Math.hypot(x,z)>7.4?1:0,top:(x,z,q)=>Math.hypot(x,z)>7.4?C.slate2:(Math.floor(Math.hypot(x,z)/2)%2?C.stone:C.slate),mid:C.slate});for(let i=0;i<8;i++){const a=i/8*6.28+.3,X=I.life[0]+Math.cos(a)*8,Z=I.life[2]+Math.sin(a)*8;sky.put([X,I.life[1]+2.2,Z],[.7,3.6,.7],C.slate2);sky.put([X,I.life[1]+4.15,Z],[1.1,.35,1.1],C.stone);sky.put([X,I.life[1]+4.6,Z],[.45,.55,.45],i%2?C.or:C.te,3);}
// minigames: staza od platformi
const MG=[...Array(13)].map((_,i)=>({x:I.mini[0]+Math.sin(i*1.15)*3.2,y:I.mini[1]+i*.75,z:I.mini[2]+12-i*3.6,w:i===12?5:i%3===1?1.8:2.5}));
island(sky,I.mini[0],I.mini[1]-.4,I.mini[2]+17,5,44,{b:0});
MG.forEach((m,i)=>{if(i!==5&&i!==8){sky.put([m.x,m.y-.25,m.z],[m.w,.5,m.w],[C.te,C.or,C.violet,C.gold][i%4]);sky.put([m.x,m.y-.65,m.z],[m.w*.7,.4,m.w*.7],C.slate2);}});
{const m=MG[12];for(const s of[-1,1])sky.put([m.x+s*2.2,m.y+2.4,m.z],[.5,4.8,.5],C.cream);sky.put([m.x,m.y+5,m.z],[5.4,1.1,.6],C.or,.4);for(let i=0;i<10;i++)sky.put([m.x-2.25+i*.5,m.y+5+(i%2?.24:-.24),m.z+.32],[.5,.5,.08],C.white,.4);}
sky.done();
// soba
const RM=[0,0,300],room=new Vox(5200);{for(let i=-7;i<=7;i++)for(let j=0;j<16;j++){const r=rnd(i,j),o=j%2?.5:0;room.put([i+o,j*.5+.25,293.4+r*.06],[.97,.47,.5],C.slate.map(v=>v*(.75+r*.5)));}
 for(const s of[-1,1])for(let k=0;k<17;k++)for(let j=0;j<16;j++){const z=293.5+k;if(s>0&&k>8&&k<12&&j<10)continue;const r=rnd(k*s,j+9);room.put([s*(6.2+r*.05),j*.5+.25,z+(j%2?.5:0)],[.5,.47,.97],C.slate2.map(v=>v*(.8+r*.5)));}
 for(let i=-6;i<=6;i++)for(let k=0;k<17;k++){const r=rnd(i,k+40);room.put([i,-.15,293.5+k],[.98,.3+r*.03,.98],C.wood2.map(v=>v*(.6+r*.6)));}
 for(let k=0;k<6;k++)room.put([0,7.9,294.5+k*3],[13,.5,.6],C.wood2);room.put([0,8.3,302],[13,.3,18],C.slate2);
 for(const s of[-1,1]){room.put([s*3.7,4.6,293.95],[.25,.7,.5],C.ink);room.put([s*3.7,5.05,294.1],[.42,.5,.42],C.gold,1.2);room.put([s*3.7,5.4,294.1],[.6,.12,.6],C.ink);}
 room.put([0,3.52,293.72],[4.1,5.6,.1],C.ink);const fr=(X,Y,a,b)=>room.put([X,Y,293.86],[a,b,.34],C.wood);fr(0,6.42,4.6,.3);fr(0,.42+.2,4.6,.3);fr(-2.18,3.52,.3,5.6);fr(2.18,3.52,.3,5.6);
 room.put([-4.8,.55,295.2],[1.3,1.1,1.3],C.wood);room.put([-4.8,1.4,295.1],[.9,.7,.9],C.wood2,0,eul(0,.4,0));room.put([4.7,.5,295],[1.2,1,1.2],C.wood,0,eul(0,-.2,0));room.done();}
/* tekst u prostoru */
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c;};
const T10=textPlane(mk(2048,820,c=>{c.font='900px "Jersey 10"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e9e4d6';c.fillText('2010.',1024,420);}),9.6,3.84);T10.position.set(.4,6.5,1.5);
const docC=mk(1152,1584,c=>{c.fillStyle='#e9dcc3';c.fillRect(0,0,1152,1584);c.fillStyle='#14181c';c.font='110px "Jersey 10"';c.fillText('Minecraft Beta 1.6.6',90,360);c.fillStyle='#b4531a';c.font='190px "Jersey 10"';c.fillText('31. maj 2011.',84,530);c.fillStyle='#14181c';c.fillRect(90,580,972,6);
 [700,560,820,480,760].forEach((w,i)=>{c.fillStyle='#14181c';c.fillRect(90,656+i*78,18,8);c.fillStyle='rgba(20,24,28,.20)';c.fillRect(134,640+i*78,w,38);});
 c.fillStyle='#14181c';c.font='124px "Jersey 10"';c.fillText('- Removed Herobrine',86,1138);});
const DOC=textPlane(docC,4,5.5);DOC.position.set(0,3.52,294.02);DOC.u.lit.value=.5;DOC.u.gain.value=.5;
const HL=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true,fragmentShader:'void main(){gl_FragColor=vec4(1.,.36,.055,1.);}',vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}));HL.isText=true;HL.frustumCulled=false;T10.parent.add(HL);
/* ================= SVJETLO ================= */
const LK={fog10:{sun:[.35,.55,-.75],sc:[.62,.68,.72],sk:[.30,.35,.39],gn:[.09,.10,.10],top:[.10,.125,.145],hor:[.25,.285,.30],low:[.13,.15,.165],disc:[.10,.10,.10],dens:.085,hB:2,hF:9,vsc:[.12,.13,.135],vam:[.115,.132,.145],cD:0,sat:.62,gain:[.97,1,1.02],vig:.72,expo:1.0},
 day:{sun:[.42,.27,-.86],sc:[3.6,2.15,1.15],sk:[.42,.52,.66],gn:[.26,.18,.13],top:[.035,.13,.24],hor:[1.0,.38,.11],low:[.40,.20,.16],disc:[1.0,.50,.18],dens:.0016,hB:0,hF:30,vsc:[.80,.36,.13],vam:[.13,.15,.22],cD:.10,sat:1.12,gain:[1.02,1,.98],vig:.42,expo:.98}};
function look(a,b,k,o={}){const m=q=>Array.isArray(a[q])?V(a[q],b[q],k):lerp(a[q],b[q],k),s=u=>u.value;s(G.sunDir).set(...(o.sun||m('sun'))).normalize();s(G.sunCol).set(...m('sc'));s(G.sky).set(...m('sk'));s(G.gnd).set(...m('gn'));setSky({top:m('top'),hor:m('hor'),low:m('low'),disc:m('disc')});vol.dens.value=o.dens??Math.exp(lerp(Math.log(a.dens),Math.log(b.dens),k));vol.hB.value=m('hB');vol.hF.value=m('hF');s(vol.sc).set(...m('vsc'));s(vol.am).set(...m('vam'));vol.cD.value=m('cD');vol.cT.value=o.cT??-13;fx.sat.value=m('sat');s(fx.gain).set(...m('gain'));fx.vig.value=m('vig');fx.expo.value=m('expo');}
const lights=(...l)=>{for(let i=0;i<4;i++){const q=l[i];G.pl.value[i].set(...(q?q[0]:[0,-99,0]));G.pc.value[i].set(...(q?q[1]:[0,0,0]));}};
const sway=(t,a=.05)=>[Math.sin(t*.9)*a+Math.sin(t*2.1)*a*.3,Math.sin(t*1.25+1)*a*.7];
const flick=t=>1+.12*Math.sin(t*17)+.09*Math.sin(t*29+1)+.05*Math.sin(t*47);
const y0=(X,Z)=>FH(Math.round(X),Math.round(Z));
/* ================= KADROVI: svaki vraća kameru i popunjava scenu ================= */
const HK=[[0,.75,-3.5],[1.0,1.72,1.6],[2.0,2.62,5.6],[2.86,3.72,8.55]];            // pojave figure u uvodu: od, do, z
const shots={
 hook:{t0:0,t1:5,cam:t=>{const s=sway(t),k=io(P(t,2.5,2.95));return{p:[.2+s[0],2.35+s[1]+k*.6,12.4-t*.12-k*.1],l:[s[0]*.4,lerp(3.6,3.75,k),0+k*8.4],fov:lerp(50,41,k)};},
  set(t){look(LK.fog10,LK.day,0,{dens:t>3.72?lerp(.05,.085,S(t,3.8,5)):.075});dyn.reset();for(const[a,b,z]of HK){if(t<a-.12||t>b+.16)continue;const inn_=a?S(t,a-.12,a+.05):1,ou=S(t,b,b+.16);figure(dyn,.0,0,z,{t,split:Math.max(1-inn_,ou)*.98,ei:6});}
   lights();fx.dof.value=t<3.72?.6:0;const z=(HK.find(h=>t<h[1]+.16)||HK[3])[2];fx.foc.value=12.2-z;},on:['forest'],sh:[[0,0,0],34]},
 t2010:{t0:5,t1:13.42,cam:t=>{const s=sway(t,.045),a=io(P(t,5,8.4)),b=io(P(t,8.2,11)),c=io(P(t,11.25,13.3));let p=V([3.2,5.0,20],[1.9,3.2,14.2],a),l=V([.6,5.4,-3],[.2,3.9,-2],a);p=V(p,[1.5,2.7,7.8],b);l=V(l,[-.1,3.3,-8],b);const f=ZF;p=V(p,[0,3.50,f+.54+1.57],c);l=V(l,[0,3.485,f],c);return{p:[p[0]+s[0]*(1-c),p[1]+s[1]*(1-c),p[2]],l,fov:lerp(50,42,c)};},
  set(t){look(LK.fog10,LK.day,0,{dens:.05});dyn.reset();const w=clamp((t-5)/5.3),z=lerp(9.6,1.2,out(w)*.25+w*.75),wk=1-S(t,9.9,10.4),X=-.42;const ex=[X,.05,z];if(t<12.45)explorer(dyn,...ex,{ry:Math.PI+S(t,12,12.4)*-.6,walk:t*8.2*(wk>0?1:0),pw:wk,t,c:C.or,lamp:1,arm:lerp(.25,1.3,S(t,10.7,11.1))});
   const fg=S(t,10.45,11.0);if(t>10.4)figure(dyn,0,0,ZF,{t,split:(1-fg)*.98,ei:lerp(3,7,S(t,11,13))});const L=flick(t);lights([[ex[0]+.5,.8,ex[2]-.5],[3.4*L,2.0*L,.85*L]]);T10.u.op.value=1-S(t,7.2,7.6);T10.u.gain.value=.85;fx.dof.value=S(t,11.3,12.4)*.7;fx.foc.value=lerp(12,2,S(t,11.3,13));},on:['forest','t10'],sh:[[0,0,0],34]},
 cope:{t0:13.42,t1:21,cam:t=>{const s=sway(t,.03),a=io(P(t,13.9,16.3)),b=io(P(t,16.9,18.0)),c=io(P(t,19.1,20.9));let p=V([0,4.29,296.95],[.9,3.2,304.6],a),l=V([0,4.27,293.9],[0,3.6,293.9],a);p=V(p,[5.3,3.7,298.0],b);l=V(l,[.95,3.75,293.9],b);p=V(p,[0,3.3,302.4],c);l=V(l,[0,3.3,293.9],c);return{p:[p[0]+s[0]*a,p[1]+s[1]*a,p[2]],l,fov:lerp(42,50,a)};},
  set(t){roomSet(t);},on:['room'],sh:[[0,2,300],13]},
 doc:{t0:21,t1:27.2,cam:t=>{const s=sway(t,.02),a=io(P(t,21.2,23.6)),b=S(t,24.2,27);const p=V([0,3.3,302.4],[-.42,2.9,300.95],a),l=V([0,3.3,293.9],[-.14,2.98,293.95],a);return{p:[p[0]+s[0]+b*.55,p[1]+s[1],p[2]-b*.12],l:[l[0],l[1],l[2]],fov:50,roll:-.03*a};},
  set(t){roomSet(t);fx.dof.value=0;},on:['room','doc'],sh:[[0,2,300],13]},
 scan:{t0:26.2,t1:31.3,cam:t=>{const k=P(t,26.2,31.3);return{p:[-3.6+k*1.1,4.1,13.8-k*1.1],l:[1.6,3.3,-8],fov:52};},
  set(t){look(LK.fog10,LK.day,0,{dens:.042});dyn.reset();if(t<30.6)figure(dyn,.6,0,-1.5,{t,ry:-.2,ei:5});lights();fx.dof.value=0;G.scan.value=t<28.0?-1:lerp(1,-.001,io(P(t,28.0,30.3)));if(t>=30.3)G.scan.value=0;},on:['forest'],sh:[[0,0,0],34]},
 tape:{t0:31.3,t1:34.6,cam:t=>{const s=sway(t,.05),k=P(t,31.3,34.6);return{p:[1.6-k*1.4+s[0],3.3+s[1],305.6-k*1.6],l:[0,3.5,293.9],fov:46};},set(t){roomSet(14.9+(t-31.3)*.4);fx.sat.value=.35;},on:['room'],sh:[[0,2,300],13]},
 rise:{t0:34.45,t1:40,cam:t=>{const a=io(P(t,34.9,38.3)),b=S(t,37.4,40.2),s=sway(t,.05);const p=[lerp(0,-1,a)+s[0],lerp(3,25,a)+s[1]+b*2.5,lerp(11,14,a)-b*7],l=V([0,3.1,-3],[0,17,-90],io(P(t,35.0,38.1)));return{p,l,fov:lerp(46,54,a)};},
  set(t){const k=S(t,35.1,38);look(LK.fog10,LK.day,k,{sun:V([.35,.25,-.9],LK.day.sun,k)});dyn.reset();figure(dyn,0,0,-3,{t,ei:6,split:S(t,36.0,36.5)*.98});sites(t);lights();fx.dof.value=0;},on:['forest','sky'],sh:[[0,4,-22],60]},
 sur:{t0:40,t1:41.3,cam:t=>{const k=P(t,40,41.3),[a,b,c]=I.sur;return{p:[a+5.6-k*3.4,b+2.6+k*.5,c+17.5-k*1.2],l:[a+.5,b+2.9,c+1],fov:52};},set(t){day(t);sites(t);const f=flick(t);lights([[fire.p[0],fire.p[1]+.3,fire.p[2]],[3.2*f,1.5*f,.5*f]]);},on:['sky'],sh:[[I.sur[0],I.sur[1],I.sur[2]],17]},
 skyb:{t0:41.3,t1:42.6,cam:t=>{const k=io(P(t,41.25,42.75)),[a,b,c]=I.sky;return{p:[a+4.5+k*3.5,b+3.4+k*8,c+12.5-k*2.5],l:[a-.2-k*2,b+2.6-k*15,c-1-k*7],fov:lerp(54,66,k),roll:k*.10};},set(t){day(t);sites(t);lights();},on:['sky','forest'],sh:[[I.sky[0],I.sky[1]-14,I.sky[2]-5],32]},
 one:{t0:42.6,t1:43.9,cam:t=>{const k=P(t,42.6,43.9),a=-.5+k*1.25,r=lerp(6.6,11.5,io(k)),[X,Y,Z]=I.one;return{p:[X+Math.sin(a)*r,Y+1.5+k*3.2,Z+Math.cos(a)*r],l:[X,Y+.8-k*.6,Z],fov:48};},set(t){day(t);sites(t);lights();},on:['sky'],sh:[I.one,12]},
 life:{t0:43.9,t1:45.2,cam:t=>{const k=P(t,43.9,45.2),h=S(t,44.38,44.5)*(1-S(t,44.5,45.1)),[X,Y,Z]=I.life;return{p:[X+1.8-k*3.2,Y+1.7+h*.12,Z+12.2-out(k)*2.2-h*.5],l:[X,Y+2.5,Z],fov:48,roll:lerp(.05,-.05,k)};},set(t){day(t);sites(t);const q=heartPos(t);lights([[q[0],q[1],q[2]+.8],[.5,.14,.1]]);},on:['sky'],sh:[I.life,12]},
 mini:{t0:45.2,t1:46.75,cam:t=>{const k=P(t,45.2,46.75),n=1.2+k*6.4,m=mgAt(n);return{p:[lerp(m[0],I.mini[0],.5)+2.2-k*1.4,m[1]+3.9,m[2]+8.6],l:[m[0]*.6+I.mini[0]*.4,m[1]+1.1,m[2]-5],fov:56,roll:Math.sin(k*3)*.05};},set(t){day(t);sites(t);lights();},on:['sky'],sh:[[I.mini[0],I.mini[1]+4,I.mini[2]-10],26]},
 cta:{t0:46.75,t1:60,cam:t=>{const k=out(P(t,46.75,49.5)),d=P(t,49,59),s=sway(t,.04),e=io(P(t,53.0,55.6));return{p:[lerp(1.4,0,k)+s[0],lerp(11,6.6,k)+s[1]-e*.6,lerp(-17,-23.6,k)-d*.6-e*1.6],l:[0,lerp(4,.6,k)+e*.4,-60],fov:54};},
  set(t){const k=S(t,53.0,56.2);look(LK.day,LK.fog10,k*.86,{dens:lerp(.0016,.024,k*k),cT:lerp(-13,2,k)});dyn.reset();crew(t);sites(t);const L=.6+.4*k;lights([[0,7.2,CZ+2.6],[2.6*L,1.5*L,.7*L]]);fx.dof.value=0;fx.expo.value*=1-.32*k;},on:['forest','sky'],sh:[[0,6,-34],40]}};
const ZF=-9.5,CZ=-36;
const day=t=>{look(LK.day,LK.day,0);dyn.reset();fx.dof.value=0;};
function roomSet(t){look(LK.fog10,LK.fog10,0,{dens:.012,sun:[.5,.75,.42]});G.sunCol.value.set(0,0,0);G.sky.value.set(.05,.065,.08);G.gnd.value.set(.03,.03,.03);vol.am.value.set(.03,.036,.04);vol.sc.value.set(0,0,0);fx.sat.value=.92;dyn.reset();
  const on=S(t,13.95,14.5)*(t<14.5?(.75+.25*Math.sin(t*70)):1),f=flick(t*.5);lights([[-3.7,5,295.2],[4.4*on*f,2.5*on*f,1.1*on*f]],[[3.7,5,295.2],[4.4*on,2.5*on,1.1*on]],[[1,6.5,303],[1.6*on,1.7*on,1.8*on]]);
  // tekstura: figura(0) → obična slika(1) → figura(2) → papir(3)
  const wv=(i,j,a,d)=>io(P(t,a+(i/16*.6+j/22*.4)*d,a+(i/16*.6+j/22*.4)*d+.42));const flip=(i,j)=>wv(i,j,17.95,.55)+wv(i,j,19.05,.5)+wv(15-i,j,20.55,.5);
  picture(dyn,{x:0,y:3.52,z:293.86,eyeFace:Math.abs(t-19)<9&&t<21.4?(t<18.8?0:2):9,ei:lerp(7,3.2,on),em:.10},flip,[picFig,picLand,picFig,paper]);
  DOC.u.op.value=S(t,21.2,21.7);const h=out(P(t,23.75,24.5));HL.scale.set(3.4*h+.001,.42,1);HL.position.set(-1.76+1.7*h,3.52+2.75-5.5*1098/1584,294.035);HL.visible=t>23.7;fx.dof.value=0;}
const CREW=[[-2.75,.5,C.te],[-1.38,-.2,C.violet],[1.38,-.1,C.gold],[2.75,.6,C.blue]];
function crew(t){const Y=z=>FH(0,Math.round(z));CREW.forEach(([X,Z,c],i)=>{const g=y0(X,CZ+Z);const j=Math.abs(Math.sin(t*3.1+i*1.3))*.12*win(t,47,53,.8),tn=S(t,55.6+i*.07,56.1+i*.07);explorer(dyn,X,g+j,CZ+Z,{ry:Math.PI-X*.05+tn*(X<0?1:-1)*1.2,t:t+i,c,pw:0,arm:i===1&&t<52?2.6+Math.sin(t*7)*.25:.1,s:1});});
  const g=y0(0,CZ-.6),tr=io(P(t,54.95,55.55));if(t<53.55)explorer(dyn,0,g,CZ-.6,{ry:Math.PI,t,c:C.or,pw:0,arm:.1,s:1.05});else figure(dyn,0,g,CZ-.6,{t,s:.78,ry:Math.PI*(1-tr),split:(1-S(t,53.5,53.8))*.98,ei:lerp(3,9,S(t,55.4,56.4))});}
const mgAt=n=>{const i=clamp(Math.floor(n),0,11),f=n-i,a=MG[i],b=MG[i+1];return[lerp(a.x,b.x,sm(f)),lerp(a.y,b.y,f)+Math.sin(f*Math.PI)*1.1,lerp(a.z,b.z,f)];};
const heartPos=t=>{const[X,Y,Z]=I.life,k=io(P(t,44.5,45.05));return[lerp(X+1.5,X-1.5,k),Y+lerp(2.0,3.4,Math.min(1,k*1.5))+Math.sin(k*Math.PI)*.8,Z+.6];};
// znak života: tri zarotirane ploče, bez pikselnog srca
function heart(p,s,ry,e=.6){const at=(u,w,sz,c,d)=>dyn.put([p[0]+u*Math.cos(ry)+d*Math.sin(ry),p[1]+w,p[2]-u*Math.sin(ry)+d*Math.cos(ry)],sz,c,e,(()=>{const a=eul(0,ry,Math.PI/4);return a;})());at(0,0,[s,s,s*.5],C.red,0);at(-.354*s,.354*s,[s,s*.98,s*.46],C.red,0);at(.354*s,.354*s,[s*.98,s,s*.46],C.red,0);at(-.42*s,.55*s,[s*.22,s*.22,s*.52],C.white,.02);}
const bar=(X,Y,Z,n,c)=>{dyn.put([X,Y,Z-.03],[2.3,.34,.1],C.ink);for(let i=0;i<5;i++)if(i<n)dyn.put([X-.88+i*.44,Y,Z+.04],[.38,.22,.1],c,1.1);};
function sites(t){let[X,Y,Z]=I.sur; // SURVIVAL: vatra i kuća koju igrač upravo gradi
  const fl=flick(t);for(let i=0;i<5;i++){const h=(.35+rnd(i)*.7)*fl*(1-.3*Math.sin(t*9+i*2));dyn.put([fire.p[0]+(rnd(i,2)-.5)*.7,Y+.2+h/2,fire.p[2]+(rnd(i,3)-.5)*.7],[.17,h,.17],i%2?C.or:C.gold,2.4,eul(0,i+t,0));}for(let i=0;i<14;i++){const u=(t*.7+rnd(i))%1;dyn.put([fire.p[0]+Math.sin(i+u*4)*.5*u,Y+1+u*4.5,fire.p[2]+Math.cos(i*2+u*3)*.4*u],[.06,.06,.06].map(v=>v*(1-u)),C.gold,6);}
  const bk=t<39.9?1:t>46?1:lerp(.35,1,P(t,39.95,41.15));let id=0,N=0;const put=(p,s,c,e)=>{N++;};const list=[];for(let j=0;j<6;j++)for(let i=0;i<5;i++){const c=j%2?C.wood:C.wood2;if(!(i>=1&&i<=2&&j<4))list.push([[X-3.6+i*1,Y+.25+j*.5,Z+3.5],[1,.48,.4],c]);list.push([[X-3.6+4,Y+.25+j*.5,Z+3-i*.9],[.4,.48,.9],c]);list.push([[X-3.6,Y+.25+j*.5,Z+3-i*.9],[.4,.48,.9],c]);}for(let j=0;j<5;j++)for(const s of[-1,1])list.push([[X-1.6+s*(2.6-j*.58),Y+3.2+j*.42,Z+1.3],[.75,.3,5.6],C.or.map(v=>v*.75)]);
  list.forEach((b,i)=>{const k=out(P(bk,i/list.length*.86,i/list.length*.86+.14));if(k>0)dyn.put([b[0][0],b[0][1]+(1-k)*1.6,b[0][2]],b[1].map(v=>v*Math.min(1,k*1.6)),b[2].map((v,q)=>v*(.8+.4*rnd(i,1))));});dyn.put([X-2.1,Y+1.0,Z+3.3],[1.9,1.95,.12],C.gold.map(v=>v*.8),.9*bk);
  explorer(dyn,X-.2,Y,Z+5.4,{ry:-2.7,t,c:C.or,pw:0,arm:1.2+Math.sin(t*16)*.7,tool:'pick'});explorer(dyn,X+4.9,Y,Z+7.6,{ry:-1.9,t:t+2,c:C.te,pw:0,arm:.3});
  [X,Y,Z]=I.sky;explorer(dyn,X+2,Y+.1,Z+2.6,{ry:.6,t,c:C.te,pw:0,arm:.2,lean:.12}); // SKYBLOCK: most se slaže ka sljedećem ostrvu
  for(let i=0;i<9;i++){const k=t<41?1:out(P(t,41.35+i*.09,41.6+i*.09)),u=i/8;if(k>0)dyn.put([lerp(X-3,X-6,u),lerp(Y-.4,Y-8.6,u)-(1-k)*-2,lerp(Z-1.4,Z-4.2,u)],[1.5*k,.22,.6],C.wood);}
  [X,Y,Z]=I.one; // ONEBLOCK: svaki udar dodaje prsten
  const ht=[42.72,42.94,43.16,43.38,43.60],lv=t<42.6||t>=43.9?5:ht.filter(h=>t>=h).length,lh=ht.filter(h=>t>=h).at(-1)??-9,pu=t<43.9?Math.exp(-(t-lh)*16):0;
  const cols=[C.moss,C.moss2,C.straw,C.stone,C.moss];for(let x_=-5;x_<=5;x_++)for(let z_=-5;z_<=5;z_++){const d=Math.max(Math.abs(x_),Math.abs(z_))*.6+Math.hypot(x_,z_)*.4;if(d>5||(!x_&&!z_))continue;const r=Math.ceil(d),h=ht[r-1]+rnd(x_,z_)*.12,k=(t<42.6||t>=43.9)?1:out(P(t,h,h+.25));if(k<=0||r>5)continue;const dp=lerp(3.2,.6,d/5);dyn.put([X+x_*1.2,Y-.6-(1-k)*2.4,Z+z_*1.2],[1.18*k,1.0*k,1.18*k],cols[r-1].map(v=>v*(.85+rnd(x_,z_)*.3)));dyn.put([X+x_*1.2,Y-1.1-dp/2-(1-k)*2.4,Z+z_*1.2],[1.16*k,dp*k,1.16*k],C.soil.map(v=>v*(.7+rnd(z_,x_)*.4)));}
  const s1=1.2*(1+pu*.12);dyn.put([X,Y-.6,Z],[s1,s1,s1],C.or,.25+pu*1.2);dyn.put([X,Y-.6,Z],[s1*1.03,s1*.2,s1*1.03],C.gold,.5+pu);if(lv>=4)dyn.put([X-2.6,Y+.5,Z-2.4],[.5,1.6,.5],C.bark),dyn.put([X-2.6,Y+1.7,Z-2.4],[2.2,.5,2.2],C.pine2),dyn.put([X-2.6,Y+2.3,Z-2.4],[1.4,.5,1.4],C.moss2);
  explorer(dyn,X+.0,Y+.02,Z-1.05+.4,{ry:.15,t,c:C.te,pw:0,arm:.5+1.6*(1-pu)*S((t-42.72)%.22,.05,.2),tool:'pick',lean:.22});
  for(let i=0;i<10;i++){const u=t-lh;if(u<.4&&u>0&&t<43.9)dyn.put([X+(rnd(i,lv)-.5)*5*u+(rnd(i)-.5),Y+.2+u*(3+rnd(i,2)*3)-9*u*u,Z+(rnd(i,lv+3)-.5)*5*u+.3],[.16,.16,.16],i%2?C.gold:C.or,1.2,eul(u*9,i,0));}
  [X,Y,Z]=I.life; // LIFESTEAL: srce prelazi sa jednog borca na drugog
  const run_=S(t,43.8,44.42),bk2=S(t,44.45,44.9);explorer(dyn,lerp(X-4,X-1.2,run_),Y,Z,{ry:1.57,t,c:C.te,walk:t*17,pw:1-S(t,44.35,44.45),arm:lerp(2.9,.7,S(t,44.32,44.46)),tool:'blade',bc:C.te,lean:.15});
  explorer(dyn,lerp(X+4,X+1.2,run_)+bk2*.5,Y+Math.sin(bk2*3.14)*.4,Z,{ry:-1.57,t,c:C.red,walk:t*17,pw:1-S(t,44.35,44.45),arm:lerp(2.4,1.3,S(t,44.3,44.45)),tool:'blade',bc:C.or,lean:.15-bk2*.55});
  if(t>43.4&&t<46){const u=t-44.45;if(u>0&&u<.35)for(let i=0;i<22;i++){const a=rnd(i)*6.28,q=2+rnd(i,2)*6;dyn.put([X+Math.cos(a)*q*u*.6,Y+1.5+Math.sin(a)*q*u*.7,Z+.4+rnd(i,4)*u*3],[.3*(1-u*2.6),.05,.05],C.gold,6,eul(0,0,a));}const p=heartPos(t),g=t>45.0;bar(X-1.35,Y+2.9,Z,g?4:3,C.te);bar(X+1.35+bk2*.3,Y+2.9,Z,t>44.45?3:4,C.or);if(t>44.44)heart(p,.42*S(t,44.44,44.6)+.28*Math.sin(P(t,44.45,45.1)*3.14),(1-S(t,44.45,44.85))*3.14,1.0);}
  // MINIGAMES: trka, dvije platforme propadaju
  const rn=[[1.6,C.or,0],[.7,C.te,.5],[2.7,C.violet,-.5],[-.1,C.gold,.2]];rn.forEach(([o,c,dx],i)=>{const n=clamp(o+(t-45.2)*4.35*(1+i*.02),.05,11.95),p=mgAt(n);explorer(dyn,p[0]+dx,p[1],p[2],{ry:Math.PI,t:t+i,c,walk:t*15+i,pw:1,s:.95,arm:i===2?2.7:null,lean:.18});});
  for(const i of[5,8]){const m=MG[i],f=t<45.2||t>46.75?0:Math.max(0,t-(45.2+(i-1.6)/4.35)-.12);dyn.put([m.x,m.y-.25-f*f*16,m.z],[m.w,.5,m.w],C.red,.15,eul(f*2,0,f*1.4));}}
const setOn=on=>{const h=k=>on.includes(k);forestV.forEach(v=>v.on=h('forest'));sky.on=h('sky');room.on=h('room');T10.visible=h('t10')&&T10.u.op.value>.01;DOC.visible=h('doc')||h('room');HL.visible=HL.visible&&(h('doc')||h('room'));};
function shoot(n,t){const s=shots[n];G.time.value=t;G.scan.value=-1;s.set(t);dyn.done();setOn(s.on);const pt=Math.max(s.t0,t-1/60);fx.mb.value=.55;fx.seed.value=Math.floor(t*30)%97;fx.grain.value=['hook','t2010','scan'].includes(n)?.035:.014;draw({now:s.cam(t),prev:s.cam(pt),sh:s.sh,aoR:.9});}
const shotAt=t=>Object.keys(shots).find(n=>t<shots[n].t1&&t>=shots[n].t0&&!(n==='doc'&&t>=27.2))||'cta';
/* ================= GRAFIKA ================= */
const M=72;
function slot(n,t){const s=window.SLOTS[n];if(!s||t<s.a||t>=s.b||!s.imgs)return false;const im=s.imgs[Math.min(s.imgs.length-1,Math.floor((t-s.a)*60))];const k=Math.max(1080/im.width,1920/im.height);x.drawImage(im,540-im.width*k/2,960-im.height*k/2,im.width*k,im.height*k);return true;}
const SEED='478868574082066804';
function gfx(t){const A={t};
 if(t<5.05){shade(0,860,.6);tx('MINECRAFT',M,322,{...A,f:'so',px:118,b:4.95,ls:-3});
  const L=[[.62,'- Removed Herobrine'],[1.62,'- Removed Herobrine'],[2.52,'- Removed Herobrine']];L.forEach(([a,s],i)=>{const k=out(P(t,a,a+.14));if(k<=0)return;const q=P(t,4.75,4.95);x.save();x.globalAlpha=(1-q)*k;const n=i===2||t<L[i+1]?.[0];x.fillStyle=t<(L[i+1]?.[0]??9)?K.or:'rgba(245,246,244,.88)';x.fillRect(M-14-(1-k)*60,352+i*112,820,98);font('px',98);x.fillStyle=K.dk;x.textBaseline='middle';x.fillText(s,M+6-(1-k)*60,399+i*112);x.restore();});
  if(t>3.76)tx('NIKADA NIJE POSTOJAO',M,768,{...A,a:3.8,b:4.95,f:'sg',px:60});}
 if(t>5&&t<13.42){shade(0,620,.45*S(t,5,5.4)*(1-S(t,12.6,13.3)));
  tx('OBJAVA NA 4CHANU',M,300,{...A,a:7.55,b:9.3,px:62});tx('AUTOR: ANONIMAN',M,372,{...A,a:7.75,b:9.3,f:'pm',px:62,c:K.or});
  const two=t>=10.62,b=12.35;tx('SINGLEPLAYER',M,290,{...A,a:9.35,b,px:62});const w=tx('IGRAČA U SVIJETU:',M,372,{...A,a:9.5,b,f:'pm',px:66,c:K.mu});if(w&&t>9.5){const k=two?out(P(t,10.62,10.8)):1;tx(two?'2':'1',M+w+22,374,{...A,a:two?10.62:9.5,b,f:'px',px:two?lerp(170,120,k):84,c:two?K.or:K.wh});}}
 if(t>13.42&&t<21.05){shade(0,640,.6*S(t,14,14.5));const w=tag('UŽIVO',M,232,{...A,a:14.35,b:17,bg:K.red,c:'#fff',dot:1,px:36});if(w)tx('30. AVGUST 2010.',M+w+22,280,{...A,a:14.5,b:17,f:'pm',px:62});tx('COPELAND',M,392,{...A,a:14.55,b:17,f:'so',px:92});
  tx('OBIČNA SLIKA.',M,292,{...A,a:17.95,b:19.15,px:74});tx('IZMIJENJENA TEKSTURA',M,376,{...A,a:17.25,b:20.9,f:'px',px:80,c:K.or});if(t>19.05)tx('ISTI OKVIR, DRUGI MOTIV',M,286,{...A,a:19.1,b:20.9,px:52});
  // strelica dokaza: prati stvarnu ivicu okvira
  const k=out(P(t,17.45,17.85))*(1-S(t,19.0,19.2));if(k>0){const a=project([2.33,2.3,294.03]),b=project([2.33,2.3,293.75]),p=[(a[0]+b[0])/2,(a[1]+b[1])/2];x.save();x.strokeStyle=K.or;x.lineWidth=5;x.beginPath();x.moveTo(...p);x.lineTo(p[0]-60*k,p[1]+110*k);x.lineTo(p[0]-60*k-300*k,p[1]+110*k);x.stroke();x.fillStyle=K.or;x.beginPath();x.arc(...p,11,0,7);x.fill();x.restore();if(k>.8)tx('RAVNO, BEZ DUBINE',p[0]-360,p[1]+96,{...A,a:17.7,b:19.15,f:'pm',px:50});}}
 if(t>21&&t<27){shade(0,330,.6*S(t,21,21.4)*(1-S(t,26.4,26.8)));tag('MOJANGOVA ŠALA',M,1246,{...A,a:24.45,b:26.4,px:48});}
 if(t>=26.35&&t<31.4){shade(0,720,.6);shade(1920,1200,.35);const Lx=G.scan.value>=0?G.scan.value*W:null;if(Lx!=null&&t<30.4){x.fillStyle=K.or;x.fillRect(Lx-3,0,6,1920);const op=1-S(t,30.1,30.35);tx('2010.',Lx-28,1210,{t,f:'px',px:124,al:'right',op:op*clamp((Lx-300)/60)});tx('2021.',Lx+28,1210,{t,f:'px',px:124,c:K.te,op:op*clamp((770-Lx)/60)});}
  tx('PRONAĐENI SEED',M,286,{...A,a:27.55,b:31.15,px:58});
  if(t>27.7){const q=P(t,30.97,31.15);x.save();x.globalAlpha=1-q;font('px',124);x.textBaseline='alphabetic';x.shadowColor='rgba(5,8,11,.85)';x.shadowBlur=16;for(let i=0;i<18;i++){const lk=28.0+i*.075,ok=t>=lk,c=ok?SEED[i]:String(Math.floor(rnd(i,Math.floor(t*24))*10));const pop=ok?Math.exp(-(t-lk)*9):0;x.fillStyle=ok?(pop>.25?K.or:K.wh):'rgba(169,180,190,.55)';x.fillText(c,M+(i%9)*68,398+(i>8?104:0)-pop*10);}x.restore();}
  tx('ALPHA 1.0.16_02',M,582,{...A,a:29.5,b:31.15,f:'pm',px:60,c:K.te});tx('X 5.06   Y 71   Z -298.54',M,644,{...A,a:29.65,b:31.15,f:'pm',px:60,c:K.wh});}
 if(t>=34.45&&t<40.05){shade(0,760,.45*S(t,36,36.6));if(t>36.2){const k=out(P(t,36.35,36.85)),q=S(t,39.75,40);drawLogo(M+118,226-(1-k)*24,276,k*(1-q));}
  tx('CHILIFY',M+262,346,{...A,a:36.5,b:39.95,f:'so',px:110});tx('NETWORK',M+266,428,{...A,a:36.65,b:39.95,f:'so',px:62,c:K.or});tx('USKORO: 5 GAME MODEOVA',M,610,{...A,a:37.95,b:39.95,px:64});}
 const MD=[[40,41.3,'SURVIVAL'],[41.3,42.6,'SKYBLOCK'],[42.6,43.9,'ONEBLOCK'],[43.9,45.2,'LIFESTEAL'],[45.2,46.75,'MINIGAMES']];MD.forEach(([a,b,s],i)=>{if(t<a||t>=b)return;shade(0,640,.55);tx('0'+(i+1),M,318,{...A,a:a+.0,f:'px',px:130,c:K.or,d:.2});tx(s,M,452,{...A,a:a+.04,f:'so',px:s.length>8?134:142,ls:-3,d:.24});tag('COMING SOON',M+140,252,{...A,a:a+.1,px:34});for(let j=0;j<5;j++){x.fillStyle='rgba(245,246,244,.35)';x.fillRect(M+j*92,494,80,8);if(j<=i){x.fillStyle=K.or;x.fillRect(M+j*92,494,80*(j<i?1:P(t,a,b)),8);}}});
 if(t>=46.75){const e=io(P(t,52.75,53.25));plate(900,1230,.66*S(t,46.9,47.6)*(1-.35*e));
  const kl=out(P(t,46.95,47.35));drawLogo(lerp(540,150,e),lerp(214,214,e),lerp(262,190,e),kl);if(e<.02)tag('COMING SOON',540,494,{...A,a:47.35,px:44,al:'center'});
  const c=(1-e);const row=(l,v,a,Y,px,Y2,px2,cc)=>{const k=out(P(t,a,a+.3));if(k<=0)return;x.save();x.globalAlpha=k;x.shadowColor='rgba(5,8,11,.9)';x.shadowBlur=16;x.textBaseline='alphabetic';const y=lerp(Y,Y2,e)+(1-k)*30,p=lerp(px,px2,e);x.textAlign='left';font(v[0]==='m'?'px':'sg',p);const w=x.measureText(v).width,X=lerp(540-w/2,262,e);x.fillStyle=cc;x.fillText(v,X,y);if(c>.02){x.globalAlpha=k*c;font('sg',36);x.letterSpacing='3px';const lw=x.measureText(l).width;x.fillStyle=K.mu;x.fillText(l,540-lw/2,Y-(v[0]==='m'?px*.68:px*.98));}x.restore();};
  row('MINECRAFT IP','mc.chilify.gg',48.0,752,176,276,92,K.wh);row('DISCORD','discord.gg/chilifygg',50.55,906,72,340,48,K.te);row('WEBSITE','chilify.gg',51.5,1036,62,400,44,K.or);
  if(t>53.1){const k=out(P(t,53.15,53.5));x.save();x.beginPath();x.rect(M,440,936,700*k);x.clip();x.fillStyle='rgba(11,16,20,.86)';x.fillRect(M,440,936,630);x.fillStyle=K.or;x.fillRect(M,440,936,8);x.restore();
   tx('CHILIFY NETWORK',M+40,520,{...A,a:53.3,f:'px',px:84,ns:1});tx('PRE-LAUNCH',M+896,518,{...A,a:53.4,f:'pm',px:58,c:K.mu,al:'right',ns:1});
   ['SURVIVAL','SKYBLOCK','ONEBLOCK','LIFESTEAL','MINIGAMES'].forEach((s,i)=>{const a=53.5+i*.14;tx('+',M+42,600+i*66,{...A,a,f:'px',px:72,c:K.te,ns:1});tx(s,M+98,600+i*66,{...A,a,f:'pm',px:72,ns:1});});
   const z=55.45;if(t>z){const k2=out(P(t,z,z+.16));x.fillStyle=K.or;x.fillRect(M,928,936*k2,142);x.save();x.beginPath();x.rect(M,928,936*k2,142);x.clip();font('px',92);x.fillStyle=K.dk;x.textBaseline='middle';x.textAlign='center';x.fillText('FAILED TO REMOVE',540,968);x.fillText('HEROBRINE.',540,1032);x.restore();}else if(t>54.3){x.fillStyle=Math.floor(t*4)%2?K.or:'transparent';x.fillRect(M+42,960,30,52);}}}
 if(t>47){x.save();x.globalAlpha=.9*S(t,47.1,47.5);font('inn',24);x.fillStyle=K.wh;x.textAlign='center';x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=8;x.fillText('NOT AN OFFICIAL MINECRAFT SERVICE. NOT APPROVED BY',540,158);x.fillText('OR ASSOCIATED WITH MOJANG OR MICROSOFT.',540,190);x.restore();}
 // stalni potpis i oznaka
 if(t<36.2||(t>40&&t<46.9)){x.save();font('sg',30);x.globalAlpha=.72;x.fillStyle=K.wh;x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=8;x.textAlign='right';x.letterSpacing='1px';x.fillText('CHILIFY.GG',1080-M,196);x.restore();}
 if(t<46.75){x.save();font('inn',30);x.globalAlpha=.7;x.fillStyle=K.wh;x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=8;x.fillText('Ilustracija',M,196);x.restore();}
}
/* izgubljeni snimak: kadar unutar kadra, pa se otvara u današnjicu */
const FR=[72,520,936,700];
function tape(t){const grow=io(P(t,34.55,35.25)),shr=t<34.45?io(P(t,31.3,31.75)):1,k=shr*(1-grow),r=[lerp(0,FR[0],k),lerp(0,FR[1],k),lerp(1080,FR[2],k),lerp(1920,FR[3],k)];
 x.fillStyle=K.dk;x.fillRect(0,0,1080,1920);x.save();x.globalAlpha=.30;x.filter='blur(40px) saturate(.6)';x.drawImage(GL,-120,-200,1320,2320);x.restore();
 x.save();x.beginPath();x.rect(...r);x.clip();const sc=Math.max(r[2]/1080,r[3]/1920),w=1080*sc,h=1920*sc;x.drawImage(GL,r[0]+(r[2]-w)/2,r[1]+(r[3]-h)*lerp(.5,.42,k),w,h);
 // oštećeni redovi se popunjavaju dok traka napreduje
 const rec=P(t,31.9,33.6);if(t<34.45)for(let j=0;j<35;j++){const q=rnd(j,2);if(q>rec*1.05){x.fillStyle=`rgba(11,16,20,${.93})`;x.fillRect(r[0],r[1]+r[3]*j/35,r[2],r[3]/35+1);if(q<rec+.12){x.fillStyle=K.or;x.fillRect(r[0],r[1]+r[3]*j/35,r[2]*P(q,rec,rec+.12),3);}}}x.restore();
 x.globalAlpha=k;x.strokeStyle='rgba(245,246,244,.85)';x.lineWidth=4;x.strokeRect(...r);x.globalAlpha=1;
 if(t<34.7){const A={t},b=34.65;tx('IZGUBLJENI LIVESTREAM',M,370,{...A,a:32.3,b,px:68});tx('PRONAĐEN 2024.',M,456,{...A,a:32.75,b,f:'px',px:104,c:K.or});
  const y=1284,L=M,Rr=1008,kk=S(t,31.6,31.95)*(1-S(t,34.45,34.65));x.save();x.globalAlpha=kk;x.fillStyle='rgba(245,246,244,.25)';x.fillRect(L,y,Rr-L,8);const g=io(P(t,31.9,33.6));x.fillStyle=K.or;x.fillRect(L,y,(Rr-L)*g,8);for(let i=0;i<=14;i++){x.fillStyle=i/14<=g?K.or:'rgba(245,246,244,.5)';x.fillRect(L+(Rr-L-4)*i/14,y-14,4,36);}x.beginPath();x.arc(L+(Rr-L)*g,y+4,16,0,7);x.fillStyle=K.wh;x.fill();font('px',72);x.fillStyle=K.wh;x.fillText('2010.',L,y+82);x.textAlign='right';x.fillText('2024.',Rr,y+82);x.textAlign='center';font('pm',58);x.fillStyle=K.mu;x.fillText(Math.round(g*14)+' GODINA',540,y+82);x.restore();}}
const blit=()=>x.drawImage(GL,0,0);
window.renderFrame=(T_,o={})=>{const t=clamp(WP.plan(T_),0,58.9999);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.filter='none';
 const n=shotAt(t);
 if(t>=26.35&&t<27.05){shoot('doc',t);blit();const L=io(P(t,26.35,27.05))*1080;shoot('scan',t);x.save();x.beginPath();x.rect(0,0,L,1920);x.clip();blit();x.restore();x.fillStyle=K.or;x.fillRect(L-3,0,6,1920);}
 else if(t>=31.3&&t<35.3){shoot(t<34.45?'tape':'rise',t);tape(t);}
 else{shoot(n==='doc'&&t>=27.05?'scan':n,t);blit();}
 for(const s in window.SLOTS)slot(s,t);if(!o.noGfx)gfx(t);};
/* titlovi kao poseban sloj */
export function capDraw(c){x.clearRect(0,0,1080,1920);x.textBaseline='alphabetic';x.textAlign='left';const parts=c.split('*');let px=62,w;do{font('sg',--px);w=parts.reduce((s,p)=>s+x.measureText(p).width,0);}while(w>860);let X=540-w/2;x.lineJoin='round';x.strokeStyle='rgba(8,11,14,.92)';x.lineWidth=16;let q=X;for(const p of parts){x.strokeText(p,q,1440);q+=x.measureText(p).width;}parts.forEach((p,i)=>{x.fillStyle=i%2?K.or:K.wh;x.fillText(p,X,1440);X+=x.measureText(p).width;});return w;}
window.capDraw=capDraw;window.CAPS=captions().map(c=>({...c,a:WP.real(c.a),b:WP.real(c.b)}));
window.cover=()=>{shoot('hook',3.3);x.setTransform(1,0,0,1,0,0);blit();shade(0,900,.75);shade(1920,1150,.8);tag('MINECRAFT',M,262,{t:9,a:0,px:50});tx('FAILED TO',M,480,{t:9,f:'so',px:142,ls:-4});tx('REMOVE',M,622,{t:9,f:'so',px:142,ls:-4,c:K.or});tx('HEROBRINE',M,1490,{t:9,f:'so',px:146,ls:-5});tx('Prava priča iza legende',M+4,1570,{t:9,px:58,c:K.wh});drawLogo(930,215,150);};
for(const s in window.SLOTS){const q=window.SLOTS[s];if(q.n){q.imgs=await Promise.all([...Array(q.n)].map(async(_,i)=>{const im=new Image();im.src=`slots/_${s}/${String(i+1).padStart(5,'0')}.jpg`;await im.decode();return im;}));}}
window.ready=true;
