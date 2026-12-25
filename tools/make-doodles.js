const fs=require('fs'),{raster,N}=require('../js/recog.js');
let seed=+process.argv[2],n=+process.argv[3],out=process.argv[4];
const R=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const U=(a,b)=>a+(b-a)*R(),P=p=>R()<p,pick=a=>a[Math.floor(R()*a.length)],PI=Math.PI;
const L=(...p)=>{const o=[];for(let i=1;i<p.length;i++)for(let t=0;t<8;t++)o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t/8,p[i-1][1]+(p[i][1]-p[i-1][1])*t/8]);o.push(p.at(-1));return o};
const B=(a,b,c,d,m=14)=>Array.from({length:m+1},(_,i)=>{const t=i/m,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const A=(x,y,rx,ry,a,b,m=28)=>Array.from({length:m+1},(_,i)=>{const t=a+(b-a)*i/m;return[x+rx*Math.cos(t),y+ry*Math.sin(t)]});
const mir=s=>s.map(([x,y])=>[-x,y]);
const C={
shield(){
  const v=R(),s=[];let w=U(.62,.9),top=-.95;
  if(v<.68){ // heater / kite: flat, dipped, peaked or domed top, sides curving to a point
    const c=U(-.5,.3),bulge=U(.85,1.15),low=U(.35,.85);
    const side=B([w,top],[w*bulge,c],[w*U(.6,1),low],[0,1]);
    const tk=pick(['flat','flat','flat','dip','peak','dome','horn']);
    const d=U(.08,.28);
    const half={flat:L([0,top],[w,top]),dip:B([0,top+d],[w*.4,top+d],[w*.7,top+d*.3],[w,top]),peak:B([0,top-d],[w*.3,top-d*.2],[w*.6,top],[w,top]),dome:B([0,top-d*1.4],[w*.6,top-d*1.4],[w,top-d*.6],[w,top]),horn:L([0,top-d*.5],[w*.5,top+d*.5],[w,top])}[tk];
    s.push(half,side,mir(half),mir(side));
  } else if(v<.8){ // U shaped
    const b=U(.2,.5);const side=L([w,top],[w*U(.95,1.05),b]).concat(B([w,b],[w,.8],[w*.5,1],[0,1]));s.push(L([-w,top],[w,top]),side,mir(side));
  } else if(v<.93){ // round, always with a boss, rim or cross
    s.push(A(0,0,.95,.95,0,2*PI*U(.96,1.04)));const k=R();
    if(k<.4){const r=U(.18,.5);s.push(A(0,0,r,r,0,2*PI))}
    else if(k<.6){s.push(A(0,0,.72,.72,0,2*PI));if(P(.5))s.push(A(0,0,.2,.2,0,2*PI))}
    else{s.push(L([0,-.95],[0,.95]),L([-.95,0],[.95,0]));if(P(.4))s.push(A(0,0,.25,.25,0,2*PI))}
    return s;
  } else { w=U(.6,.75);s.push(L([-w,-1],[w,-1],[w,1],[-w,1],[-w,-1]));const k=R();
    if(k<.5)s.push(L([0,-1],[0,1]),L([-w,U(-.3,0)],[w,U(-.3,0)]));else s.push(A(0,0,.25,.25,0,2*PI));return s}
  const k=R(),my=U(-.45,-.05);
  if(k<.2)s.push(L([0,top],[0,1]),L([-w,my],[w,my]));
  else if(k<.32)s.push(L([0,top],[0,1]));
  else if(k<.4)s.push(L([-w,my],[w,my]));
  else if(k<.5)s.push(L([0,-.6],[0,.4]),L([-.35,-.2],[.35,-.2]));
  else if(k<.57)s.push(A(0,-.15,.25,.25,0,2*PI));
  else if(k<.66)s.push(...s.slice(0,4).map(q=>q.map(([x,y])=>[x*.74,y*.74-.03])));
  else if(k<.7)s.push(L([-w*.9,-.1],[0,.3],[w*.9,-.1]));
  return s},
sword(){const w=U(.07,.17),g=U(.25,.5),y=U(.35,.6),s=[];
  if(P(.75))s.push(L([-w,y],[-w,-.75],[0,-1],[w,-.75],[w,y]));else s.push(L([0,-1],[0,y]));
  if(P(.6))s.push(L([-g,y],[g,y]));else s.push(L([-g,y],[g,y],[g,y+.1],[-g,y+.1],[-g,y]));
  if(P(.5))s.push(L([0,y],[0,1]));else s.push(L([-.06,y],[-.06,.95],[.06,.95],[.06,y]));
  if(P(.4))s.push(A(0,1,.08,.08,0,2*PI));if(P(.2))s.push(L([0,-.8],[0,y]));
  return rot(s,pick([0,0,0,PI,PI/4,-PI/4,PI/2,-PI/2,3*PI/4,-3*PI/4]))},
flame(){const s=[],w=U(.6,.8);
  if(P(.5)){const o=B([0,1],[-w*1.4,1],[-w*1.1,0],[-w*.55,-.35]).concat(B([-w*.55,-.35],[-w*.5,0],[-.15,.1],[-.2,-.1]),B([-.2,-.1],[-.3,-.6],[.1,-.7],[U(0,.2),-1]),B([.1,-1],[.2,-.5],[w,-.3],[w,.3]),B([w,.3],[w*1.05,.8],[w*.5,1],[0,1]));s.push(o)}
  else {const m=pick([3,3,5]),p=[[-w*.8,.7],[-w,.1]];for(let i=0;i<m;i++){const x=-w+2*w*(i+.5)/m;const pk=1-Math.abs(i-(m-1)/2)/(m);p.push([x-.08+U(-.05,.05),-pk+U(-.1,.1)]);if(i<m-1)p.push([-w+2*w*(i+1)/m,U(-.25,.15)])}p.push([w,.1],[w*.8,.7]);s.push(L(...p),B([w*.8,.7],[w*.4,1.05],[-w*.4,1.05],[-w*.8,.7]))}
  if(P(.45))s.push(B([0,.9],[-.5,.85],[-.2,.3],[0,.05]).concat(B([0,.05],[.2,.3],[.5,.85],[0,.9])));
  if(P(.4))return s.map(mir);return s},
water(){const w=U(.55,.75),y=U(.2,.4),s=[];const a=B([0,-1],[w*.15,-.6],[w,-.1],[w,y]).concat(B([w,y],[w,.8],[w*.55,1],[0,1]));s.push(a,mir(a));
  if(P(.3))s.push(A(-.05,y,w*.6,.4,PI*.55,PI*.95));
  if(P(.15)){const t=[-.9,-.5];return [...s.map(q=>q.map(([x,y])=>[x*.6-.5,y*.6-.3])),...s.map(q=>q.map(([x,y])=>[x*.6+.5,y*.6+.35]))]}
  if(P(.12)){return [-.6,0,.6].map(o=>Array.from({length:30},(_,i)=>[-1+i/14.5,o+.18*Math.sin(i/29*PI*4)]))}
  return s},
lightning(){let s;if(P(.6))s=[L([.25,-1],[-.45,.12],[-.02,.1],[-.3,1],[.5,-.2],[.08,-.18],[.55,-1],[.25,-1])];
  else{const m=pick([2,2,3]),p=[[U(0,.4),-1]];for(let i=0;i<m;i++){const y=-1+2*(i+1)/(m+1);p.push([-.4+U(-.1,.1),y+.12],[.35+U(-.1,.1),y-.12])}p.push([U(-.4,0),1]);s=[L(...p)]}
  return P(.35)?s.map(mir):s},
heart(){const d=U(.35,.65),a=B([0,-1+d],[.15,-1.1],[1,-1.15],[.98,-.3]).concat(B([.98,-.3],[.95,.2],[.4,.6],[0,.98]));return[a,mir(a)]},
star(){const m=pick([5,5,5,5,4,6]),s=[];if(m===5&&P(.55)){s.push(L(...[0,2,4,1,3,0].map(i=>{const t=-PI/2+i*2*PI/5;return[Math.cos(t),Math.sin(t)]})))}else{const r=U(.36,.5);s.push(L(...Array.from({length:2*m+1},(_,i)=>{const t=-PI/2+i*PI/m,q=i%2?r:1;return[q*Math.cos(t),q*Math.sin(t)]})))}return s},
bubble(){const s=[A(0,0,.95,.95,U(0,6),0)];s[0]=A(0,0,.95,.95,0,2*PI*U(.93,1.08)).map(p=>p);if(P(.35))s.push(A(0,0,.68,.68,PI*1.08,PI*U(1.25,1.45)));if(P(.1))s.push(A(.4,-.4,.13,.13,0,2*PI));return rot(s,P(.5)?U(0,.5):0)},
cloud(){const m=pick([5,6,7,8]),s=[],flat=P(.6);const c=[];for(let i=0;i<=m;i++){const t=(flat?PI:0)+(flat?PI:2*PI)*i/m;c.push([Math.cos(t),Math.sin(t)*.55+(flat?.25:0)])}
  for(let i=0;i<m;i++){const a=c[i],b=c[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,r=Math.hypot(b[0]-a[0],b[1]-a[1])/2,q=Math.atan2(a[1]-my,a[0]-mx);s.push(A(mx,my,r,r,q,q+PI*U(.9,1.05),12))}
  if(flat)s.push(L([-1,.25],[1,.25]));
  if(P(.3))for(let i=-1;i<2;i++)s.push(L([i*.5,.5],[i*.5-.12,.9]));return s},
umbrella(){const s=[A(0,0,1,U(.75,1),PI,2*PI)],k=R();if(k<.6){const m=pick([3,4,5]);for(let i=0;i<m;i++){const w=2/m;s.push(A(-1+w*(i+.5),0,w/2,.14,PI,2*PI,8))}}else s.push(L([-1,0],[1,0]));
  const y=U(.7,1);s.push(L([0,P(.5)?0:-.85],[0,y]));const h=U(.1,.2)*(P(.5)?1:-1);if(P(.85))s.push(A(h,y,Math.abs(h),Math.abs(h),h>0?PI:0,h>0?0:PI,10));if(P(.3))s.push(L([-.35,0],[0,-.9],[.35,0]));return s},
scribble(){const k=R();
  if(k<.24){const m=Math.floor(U(3,16));return[L(...Array.from({length:m},()=>[U(-1,1),U(-1,1)]))]}
  if(k<.34){let x=0,y=0,a=U(0,6),d=U(-.3,.3),q=[];for(let i=0;i<U(20,90);i++){a+=d+U(-.5,.5);d+=U(-.12,.12);x+=Math.cos(a)*.15;y+=Math.sin(a)*.15;q.push([x,y])}return[q]}
  if(k<.40)return[L([-1,U(-1,1)],[1,U(-1,1)])];
  if(k<.44)return rot([L([0,-1],[0,1])],U(-.3,.3));
  if(k<.48)return[L([-1,-1],[1,1]),L([1,-1],[-1,1])];
  if(k<.52){const t=U(2,4)*2*PI;return[Array.from({length:70},(_,i)=>[i/70*Math.cos(t*i/70),i/70*Math.sin(t*i/70)])]}
  if(k<.57)return[L([0,-1],[1,.8],[-1,.8],[0,-1])];
  if(k<.62)return[A(0,0,1,1,0,2*PI),A(-.35,-.3,.08,.08,0,2*PI,8),A(.35,-.3,.08,.08,0,2*PI,8),A(0,.1,.5,.45,.3,PI-.3)];
  if(k<.67)return[A(0,-.75,.24,.24,0,2*PI),L([0,-.5],[0,.3]),L([-.5,-.15],[.5,-.15]),L([-.4,1],[0,.3],[.4,1])];
  if(k<.71)return[L([-.7,-.1],[.7,-.1],[.7,1],[-.7,1],[-.7,-.1]),L([-.9,-.1],[0,-1],[.9,-.1])];
  if(k<.75)return[A(0,0,.5,.5,0,2*PI),...Array.from({length:8},(_,i)=>{const t=i*PI/4;return L([.65*Math.cos(t),.65*Math.sin(t)],[Math.cos(t),Math.sin(t)])})];
  if(k<.79)return[A(0,0,.8,.45,0,2*PI),L([.75,0],[1.2,-.4],[1.2,.4],[.75,0])];
  if(k<.83){const y=U(-.5,0);return[L([0,1],[0,-1]),L([-.4,-1+.45],[0,-1],[.4,-.55])]}
  if(k<.87){return[L([-1,.9],[0,.9],[1,.9]),...[-1,-.33,.33,1].map(x=>L([x,.9],[x,.2]))]}
  if(k<.9){const a=A(0,0,1,1,PI*.6,PI*1.75);return[a,B(a.at(-1),[-.1,-.5],[-.3,.5],a[0])]}
  if(k<.94)return[A(-.55,0,.4,.4,0,2*PI),L([-.15,0],[1,0],[1,.3]),L([.7,0],[.7,.25])];
  if(k<.97)return[L([-1,0],[-.35,.7],[1,-.8])];
  const a=C[pick(['shield','sword','heart','umbrella'])]().slice(0,1);return a.map(q=>q.slice(0,Math.max(3,q.length*U(.2,.5)|0)))}
};
function rot(s,a){const c=Math.cos(a),d=Math.sin(a);return s.map(q=>q.map(([x,y])=>[x*c-y*d,x*d+y*c]))}
function aug(s,name){
  const lvl=U(.25,1.25),a=U(-.16,.16)*lvl,sh=U(-.15,.15)*lvl,ax=Math.exp(U(-.26,.26)),c=Math.cos(a),d=Math.sin(a);
  const w=Array.from({length:3},()=>[U(.8,3.6),U(.8,3.6),U(0,6),U(-.075,.075)*lvl,U(-.075,.075)*lvl]);
  return s.map(q=>{
    if(q.length>9){ if(P(.3)){const m=Math.floor(q.length*U(0,.09));q=P(.5)?q.slice(m):q.slice(0,q.length-m)} }
    const ox=U(-.045,.045)*lvl,oy=U(-.045,.045)*lvl,f=U(1.5,5),p=U(0,6),j=U(0,.022)*lvl,n=q.length;
    return q.map(([x,y],i)=>{
      x*=ax;let X=x*c-y*d+sh*y,Y=x*d+y*c;
      for(const [kx,ky,ph,m1,m2] of w){X+=m1*Math.sin(kx*x+ky*y+ph);Y+=m2*Math.cos(kx*y-ky*x+ph)}
      return[X+ox+j*Math.sin(f*i/n*6+p)+U(-1,1)*j*.6,Y+oy+j*Math.cos(f*i/n*5+p)+U(-1,1)*j*.6]})})}
const names=Object.keys(C),X=Buffer.alloc(n*N*N),Y=Buffer.alloc(n);
for(let i=0;i<n;i++){let c=i%(names.length+3);if(c>=names.length)c=[0,0,10][c-names.length];const im=raster(aug(C[names[c]](),names[c]),U(.75,1.4));for(let k=0;k<N*N;k++)X[i*N*N+k]=im[k]*255;Y[i]=c}
fs.writeFileSync(out+'.x',X);fs.writeFileSync(out+'.y',Y);fs.writeFileSync('names.json',JSON.stringify(names));
