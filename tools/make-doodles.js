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
key(){const s=[],r=U(.26,.4),k=R();s.push(k<.75?A(0,-1+r,r,r,0,2*PI):k<.9?A(0,-1+r,r*1.2,r*.8,0,2*PI):L([-r,-1],[r,-1],[r,-1+2*r],[-r,-1+2*r],[-r,-1]));if(P(.25))s.push(A(0,-1+r,r*.45,r*.45,0,2*PI,12));
  if(P(.7))s.push(L([0,-1+2*r],[0,1]));else s.push(L([-.07,-1+2*r],[-.07,1],[.07,1],[.07,-1+2*r]));const d=P(.5)?1:-1,t=U(.2,.36);if(P(.75)){const m=pick([2,2,3]);for(let i=0;i<m;i++)s.push(L([0,1-i*.24],[d*t*(i%2?.8:1),1-i*.24]))}else s.push(L([0,1],[d*t,1],[d*t,.62],[0,.62]));return rot(s,pick([0,PI/2,-PI/2,PI/4,-PI/4,3*PI/4,-3*PI/4,PI]))},
ladder(){const w=U(.3,.55),m=pick([3,4,4,5,6,7]),s=[L([-w,-1],[-w,1]),L([w,-1],[w,1])];for(let i=0;i<m;i++){const y=-.85+1.7*(i+.5)/m;s.push(L([-w*U(.95,1.15),y],[w*U(.95,1.15),y]))}return rot(s,P(.4)?U(-.5,.5):0)},
moon(){const o=U(.95,1.25),d=U(.25,.65),e=o*.5,a=[];const x0=Math.cos(o)*1,y0=Math.sin(o);const s=[A(0,0,1,1,o,2*PI-o,34)];const px=x0,py=-y0,R0=Math.hypot(px-d*.6,py);const a0=Math.atan2(-y0,x0-d*.6+0);s.push(B([x0,-y0],[x0-1*U(.7,1.15),-y0*.55],[x0-1*U(.7,1.15),y0*.55],[x0,y0],20));if(P(.12))s.push(A(-.62,-.15,.07,.07,0,2*PI,8));const f=P(.4)?s.map(mir):s;return rot(f,U(-.45,.45))},
sun(){const m=pick([6,7,8,8,9,10,12,14]),r=U(.4,.62),g=P(.35)?0:U(.05,.13),s=[A(0,0,r,r,0,2*PI*U(.97,1.03))],t=P(.22);for(let i=0;i<m;i++){const a=i*2*PI/m,q=t?.16:0;if(t)s.push(L([r*Math.cos(a-q),r*Math.sin(a-q)],[Math.cos(a),Math.sin(a)],[r*Math.cos(a+q),r*Math.sin(a+q)]));else{const e=U(.85,1.05);s.push(L([(r+g)*Math.cos(a),(r+g)*Math.sin(a)],[e*Math.cos(a),e*Math.sin(a)]))}}if(P(.2))s.push(A(-.17,-.1,.05,.05,0,2*PI,6),A(.17,-.1,.05,.05,0,2*PI,6),A(0,.03,.2,.17,.3,PI-.3,8));return s},
snowflake(){const m=pick([3,3,3,4]),s=[],b=U(.5,.72),l=U(.18,.32),two=P(.3),o=P(.5)?PI/2:0;for(let i=0;i<2*m;i++){const a=o+i*PI/m,c=Math.cos(a),d=Math.sin(a);if(i<m)s.push(L([-c,-d],[c,d]));for(const q of two?[b,b*.55]:[b])for(const w of [-1,1]){const z=a+w*.75;s.push(L([q*c,q*d],[q*c+l*Math.cos(z),q*d+l*Math.sin(z)]))}}return s},
fish(){const s=[],h=U(.35,.6),k=R();if(k<.4)s.push(B([.55,.0],[.1,-h*1.5],[-.7,-h*1.4],[-1,0]).concat(B([-1,0],[-.7,h*1.4],[.1,h*1.5],[.55,0])),L([.5,0],[1,-h],[1,h],[.5,0]));else if(k<.75)s.push(B([1,h],[.4,-h*.4],[-.5,-h*1.6],[-1,0]).concat(B([-1,0],[-.5,h*1.6],[.4,h*.4],[1,-h])),...(P(.65)?[L([1,-h],[U(.8,.95),0],[1,h])]:[]));else s.push(A(-.2,0,.75,h,0,2*PI),L([.5,0],[1,-h*.9],[1,h*.9],[.5,0]));if(P(.75))s.push(A(-.62,-.1,.06,.06,0,2*PI,8));if(P(.25))s.push(B([-.35,-h*.6],[-.2,-.1],[-.2,.1],[-.35,h*.6]));if(P(.25))s.push(L([-.3,-h*.8],[0,-h*1.5],[.2,-h*.6]));const f=P(.45)?s.map(mir):s;return rot(f,U(-.2,.2))},
flower(){const m=pick([4,5,5,5,6,7,8]),st=P(.7),r=st?U(.4,.52):.72,cy=st?-.5:0,s=[],q=U(.14,.24)*(st?1:1.4),k=R();if(k<.16){const w=U(.4,.55);s.push(L([-w,-.95],[-w*.5,-.55],[0,-.98],[w*.5,-.55],[w,-.95]),B([w,-.95],[w*1.1,.05],[-w*1.1,.05],[-w,-.95]))}else{s.push(A(0,cy,q,q,0,2*PI,16));for(let i=0;i<m;i++){const a=i*2*PI/m-PI/2,d=(q+r)/2+.05,px=(r-q)/2+.08,py=Math.min(.95*Math.PI*d/m,px*1.2),o=A(0,0,px,py,0,2*PI,14).map(([x,y])=>{x+=d;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)+cy]});s.push(o)}}
  if(st||k<.16){s.push(L([0,k<.16?-.2:cy+r],[0,1]));if(P(.6)){s.push(B([0,.7],[.2,.35],[.5,.35],[.55,.35]).concat(B([.55,.35],[.45,.65],[.2,.75],[0,.75])));if(P(.5))s.push(B([0,.85],[-.2,.5],[-.5,.5],[-.55,.5]).concat(B([-.55,.5],[-.45,.8],[-.2,.9],[0,.9])))}}return s},
note(){const k=R(),fill=P(.6),head=(x,y,r)=>fill?Array.from({length:36},(_,i)=>{const t=i/36*6*PI,q=r*(1-i/45);return[x+q*1.25*Math.cos(t),y+q*.85*Math.sin(t)]}):A(x,y,r*1.25,r*.85,0,2*PI,16);const r=U(.17,.27);if(k<.55){const s=[head(-.2,.78,r),L([-.2+r*1.2,.75],[-.2+r*1.2,-1])],x=-.2+r*1.2;if(P(.8))s.push(P(.6)?B([x,-1],[x+.1,-.6],[x+.6,-.5],[x+.35,.05]):L([x,-1],[x+.5,-.55]));return s}const w=U(.45,.65),d=U(0,.15);const s=[head(-w,.78,r),head(w,.78-d,r),L([-w+r,.76],[-w+r,-.75]),L([w+r,.76-d],[w+r,-.75-d]),L([-w+r,-.75],[w+r,-.75-d])];if(P(.35))s.push(L([-w+r,-.5],[w+r,-.5-d]));return s},
boat(){const w=U(.8,1),y=U(.35,.5),s=[P(.6)?L([-w,y],[w,y],[w*.6,.95],[-w*.6,.95],[-w,y]):[...L([-w,y],[w,y]),...B([w,y],[w*.8,1.1],[-w*.8,1.1],[-w,y])]],k=R();s.push(L([0,y],[0,-1]));if(k<.4)s.push(L([.03,-.95],[U(.6,.8),y-.15],[.03,y-.15]));else if(k<.75)s.push(L([.05,-.95],[.7,y-.15],[.05,y-.15]),L([-.05,-.75],[-.55,y-.15],[-.05,y-.15]));else if(k<.9)s.push(L([-.5,-.7],[.5,-.7],[.55,y-.25],[-.55,y-.25],[-.5,-.7]));else s.push(L([0,-1],[.4,-.8],[0,-.6]));if(P(.2))s.push(Array.from({length:24},(_,i)=>[-1+i/11.5,1.05+.05*Math.sin(i*1.3)]));return P(.4)?s.map(mir):s},
hammer(){const h=U(.18,.3),w=U(.5,.8),k=R(),s=[];if(k<.75)s.push(L([-w,-1],[w,-1],[w,-1+2*h],[-w,-1+2*h],[-w,-1]));else s.push(L([-w,-1],[w*.5,-1],[w,-.75],[w*.5,-1+2*h],[-w,-1+2*h],[-w,-1]));if(P(.55))s.push(L([0,-1+2*h],[0,1]));else s.push(L([-.09,-1+2*h],[-.09,1],[.09,1],[.09,-1+2*h]));return rot(s,pick([0,0,0,PI/4,-PI/4,PI/2,-PI/2,.5,-.5]))},
sandwich(){const k=R(),s=[];if(k<.34){const w=U(.85,1),h=U(.6,.85),c=pick([.1,.2]);s.push(L([-w,h*.7],[0,-h],[w,h*.7],[-w,h*.7]));s.push(L([-w,h*.7],[-w*.98,h*.7+.28],[w*.98,h*.7+.28],[w,h*.7]));const m=pick([1,1,2]);for(let i=0;i<m;i++){const y=h*.7+.28*(i+1)/(m+1);s.push(P(.5)?L([-w,y],[w,y]):Array.from({length:30},(_,j)=>[-w+2*w*j/29,y+.045*Math.sin(j*1.3)]))}}
 else if(k<.72){const top=P(.6),y0=U(.12,.3),lay=pick([1,2,2,3]),b=U(.55,.75);s.push(top?A(0,-y0,1,U(.45,.7),PI,2*PI):L([-1,-y0],[-1,-y0-.36],[1,-y0-.36],[1,-y0]));s.push(L([-1,-y0],[1,-y0]));for(let i=0;i<lay;i++){const y=-y0+(y0*2)*(i+.6)/lay;s.push(P(.55)?Array.from({length:36},(_,j)=>[-1.03+2.06*j/35,y+.05*Math.sin(j*1.2)]):L([-1.02,y],[1.02,y]))}s.push(P(.5)?L([-.97,y0+.05],[.97,y0+.05],[.92,b],[-.92,b],[-.97,y0+.05]):[...L([-.97,y0+.05],[.97,y0+.05]),...B([.97,y0+.05],[.9,b+.1],[-.9,b+.1],[-.97,y0+.05])]);if(top&&P(.4))for(let i=0;i<5;i++)s.push(A(-.5+i*.25,-y0-.28-.08*Math.sin(i),.035,.02,0,2*PI,5))}
 else{const w=U(.85,1),h=U(.3,.5),o=U(.14,.3);s.push(L([-w,-h],[w,-h],[w,h],[-w,h],[-w,-h]).map(p=>p));const m=pick([2,2,3]);for(let i=0;i<m;i++){const y=-h+2*h*(i+1)/(m+1);s.push(P(.5)?L([-w,y],[w,y]):Array.from({length:30},(_,j)=>[-w+2*w*j/29,y+.05*Math.sin(j*1.3)]))}if(P(.4))s.push(L([-w,-h],[-w+o,-h-o],[w+o,-h-o],[w,-h]),L([w+o,-h-o],[w+o,h-o],[w,h]))}return s},
pizza(){const w=U(.65,.9),t=U(-.75,-.6),s=[L([-w,t],[0,1],[w,t])];s.push(P(.6)?B([-w,t],[-w*.5,t-.35],[w*.5,t-.35],[w,t]):L([-w,t],[w,t]));if(P(.7))s.push(B([-w*.93,t+.18],[-w*.5,t-.1],[w*.5,t-.1],[w*.93,t+.18]));for(let i=0;i<pick([2,3,3,4]);i++){const y=U(t+.3,.45),x=U(-.6,.6)*w*(1-(y-t)/(1-t));s.push(A(x,y,.11,.11,0,2*PI,10))}return rot(s,pick([0,0,0,PI/2,-PI/2,.4,-.4,PI]))},
house(){const w=U(.6,.85),r=U(-.25,.05),e=U(0,.2),s=[L([-w,r],[-w,1],[w,1],[w,r]),L([-w-e,r],[0,-1],[w+e,r],[-w-e,r])];if(P(.85)){const d=U(-.2,.2),h=U(.3,.45);s.push(L([d-.13,1],[d-.13,1-h],[d+.13,1-h],[d+.13,1]))}if(P(.6))for(const x of P(.5)?[-1,1]:[1]){const X=x*w*.6;s.push(L([X-.13,.25],[X+.13,.25],[X+.13,.5],[X-.13,.5],[X-.13,.25]));if(P(.4))s.push(L([X,.25],[X,.5]),L([X-.13,.37],[X+.13,.37]))}if(P(.35))s.push(L([w*.4,-.55],[w*.4,-.95],[w*.65,-.95],[w*.65,-.35]));return s},
tree(){const k=R(),w=U(.08,.16),s=[];if(k<.45){s.push(L([-w,1],[-w,.15],[w,.15],[w,1]).filter(()=>1));const m=pick([7,8,9]),o=[];for(let i=0;i<=m;i++){const a=PI*.62+i*(2*PI*.94)/m;o.push([.72*Math.cos(a),-.38+.6*Math.sin(a)])}for(let i=0;i<m;i++){const a=o[i],b=o[i+1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=Math.hypot(b[0]-a[0],b[1]-a[1])/2,q=Math.atan2(a[1]-y,a[0]-x);s.push(A(x,y,r,r,q,q+PI,9))}}else if(k<.68){s.push(L([-w,1],[-w,.2],[w,.2],[w,1]),A(0,-.38,U(.55,.75),.62,0,2*PI))}else{const m=pick([1,2,3,3]);let y=-1;for(let i=0;i<m;i++){const h=1.55/m,q=.35+.4*(i+1)/m;s.push(L([0,y],[q,y+h*1.15],[-q,y+h*1.15],[0,y]));y+=h*.85}s.push(L([-w,y+.25],[-w,1],[w,1],[w,y+.25]))}return s},
cat(){const s=[A(0,.1,.8,.72,0,2*PI)];for(const q of [-1,1])s.push(L([q*.72,-.2],[q*U(.68,.8),-1],[q*.22,-.6]));for(const q of [-1,1])s.push(A(q*.3,0,.08,U(.08,.13),0,2*PI,10));s.push(L([-.08,.25],[.08,.25],[0,.34],[-.08,.25]));if(P(.75))s.push(A(-.12,.36,.12,.12,0,PI*.95,8),A(.12,.36,.12,.12,.05,PI,8));if(P(.8))for(const q of [-1,1])for(let i=0;i<pick([2,3]);i++)s.push(L([q*.35,.28+i*.1],[q*1.05,.16+i*.15]));return s},
smiley(){const s=[A(0,0,.97,.97,0,2*PI*U(.96,1.03))],e=U(.06,.12),y=U(-.38,-.22);for(const q of [-1,1])s.push(P(.75)?A(q*.35,y,e,e*U(1,1.7),0,2*PI,10):L([q*.35,y-.15],[q*.35,y+.12]));const m=R();s.push(m<.75?A(0,.05,U(.45,.62),U(.4,.6),.25,PI-.25,16):m<.88?A(0,.8,.45,.4,PI+.3,2*PI-.3,14):L([-.4,.4],[.4,.4]));if(P(.15))s.push(L([0,-.1],[-.08,.15],[.05,.15]));return s},
car(){const y=.25,s=[],k=R();s.push(k<.6?L([-1,.45],[-1,.05],[-.62,-.02],[-.38,-.5],[.35,-.5],[.62,-.02],[1,.08],[1,.45],[-1,.45]):[...L([-1,.45],[-1,0]),...B([-1,0],[-.6,-.75],[.5,-.75],[.7,0]),...L([.7,0],[1,.08],[1,.45],[-1,.45])]);for(const q of [-1,1]){const r=U(.18,.25);s.push(A(q*.55,.5,r,r,0,2*PI,18));if(P(.35))s.push(A(q*.55,.5,r*.4,r*.4,0,2*PI,8))}if(P(.75)){s.push(L([-.5,-.04],[-.3,-.4],[-.03,-.4],[-.03,-.04],[-.5,-.04]));if(P(.7))s.push(L([.07,-.04],[.07,-.4],[.3,-.4],[.5,-.04],[.07,-.04]))}return P(.5)?s.map(mir):s},
mushroom(){const w=U(.18,.32),h=U(.7,.95),y=U(-.05,.15),s=[[...A(0,y,1,h+y*.5,PI,2*PI),...(P(.5)?B([1,y],[.5,y+.2],[-.5,y+.2],[-1,y]):L([1,y],[-1,y]))]];s.push([...B([-w,y+.06],[-w*.8,.5],[-w*1.1,.8],[-w*1.2,.95]),...B([-w*1.2,.95],[-w*.5,1.05],[w*.5,1.05],[w*1.2,.95]),...B([w*1.2,.95],[w*1.1,.8],[w*.8,.5],[w,y+.06])]);if(P(.75))for(let i=0;i<pick([2,3,4]);i++)s.push(A(-.55+i*.38+U(-.05,.05),-.3-.25*Math.sin(i+.7),U(.09,.15),U(.08,.14),0,2*PI,10));return s},
apple(){const a=B([0,-.42],[.2,-.75],[.95,-.75],[.9,.05]).concat(B([.9,.05],[.85,.7],[.4,1.1],[0,.88])),s=[a,mir(a)];s.push(B([0,-.45],[0,-.65],[.05,-.85],[U(.05,.2),-1]));if(P(.7))s.push(B([.05,-.7],[.2,-1.05],[.5,-1],[.6,-.95]).concat(B([.6,-.95],[.5,-.7],[.2,-.6],[.05,-.7])));if(P(.15))s.push(A(.95,.1,.3,.35,PI*.6,PI*1.4,10));return s},
cup(){const w=U(.5,.7),b=w*U(.75,1),s=[];if(P(.6))s.push(A(-.12,-.55,w,.14,0,2*PI,20),L([-.12-w,-.55],[-.12-b,.85],[-.12+b,.85],[-.12+w,-.55]));else s.push(L([-.12-w,-.55],[-.12+w,-.55],[-.12+b,.85],[-.12-b,.85],[-.12-w,-.55]));s.push([...B([-.12+w,-.25],[w+.45,-.3],[w+.4,.5],[-.12+b,.4])]);if(P(.35))s.push(B([-.12+w,-.1],[w+.22,-.12],[w+.2,.32],[-.12+b,.25]));if(P(.5))for(let i=0;i<pick([2,3]);i++){const x=-.4+i*.28;s.push(B([x,-.75],[x+.12,-.85],[x-.12,-.95],[x+.04,-1.08]))}return P(.4)?s.map(mir):s},
crown(){const m=pick([3,3,3,5]),s=[],y=U(-.35,0),p=[[-.9,.6]];p.push([-1,-.55]);for(let i=0;i<m-1;i++){p.push([-1+2*(i+.5)/(m-1),y]);if(i<m-2)p.push([-1+2*(i+1)/(m-1),-.75+(m===3?-.05:0)])}p.push([1,-.55],[.9,.6],[-.9,.6]);s.push(L(...p));if(P(.6))s.push(L([-.9,.32],[.9,.32]));if(P(.6))for(let i=0;i<m;i++){const x=-1+2*i/(m-1);s.push(A(x,(i===0||i===m-1)?-.64:-.88,.08,.08,0,2*PI,8))}if(P(.4))for(let i=-1;i<2;i++)s.push(A(i*.45,P(.5)?.46:.1,.07,.07,0,2*PI,8));return s},
skull(){const s=[[...A(0,-.2,.85,.75,PI*.82,PI*2.18),...L([.62,.3],[.42,.42],[.42,.9],[-.42,.9],[-.42,.42],[-.62,.3])]];for(const q of [-1,1])s.push(A(q*.33,-.15,.2,.22,0,2*PI,14));s.push(P(.5)?L([0,.12],[-.08,.28],[.08,.28],[0,.12]):L([0,.12],[0,.28]));for(let i=0;i<pick([2,3]);i++)s.push(L([-.2+i*.2,.55],[-.2+i*.2,.9]));if(P(.4))s.push(L([-.42,.55],[.42,.55]));return s},
balloon(){const s=[A(0,-.42,U(.45,.55),.58,0,2*PI)];s.push(L([0,.16],[-.08,.27],[.08,.27],[0,.16]));const w=U(-.2,.2);s.push(B([0,.27],[w,.5],[-w,.75],[U(-.1,.1),1]));if(P(.3))s.push(A(-.12,-.55,.25,.3,PI*1.05,PI*1.4,8));if(P(.15))return[...s.map(q=>q.map(([x,y])=>[x*.7-.35,y])),...s.map(q=>q.map(([x,y])=>[x*.7+.35,y*.8-.1]))];return s},
icecream(){const w=U(.4,.52),s=[L([-w,0],[0,1],[w,0],[-w,0])],k=R();if(k<.55)s.push(A(0,-.02,w*1.12,U(.5,.65),PI,2*PI));else if(k<.85)s.push(A(-w*.5,-.28,.34,.34,PI*.75,PI*2.1),A(w*.5,-.28,.34,.34,PI*.9,PI*2.25),A(0,-.68,.32,.32,PI*.8,PI*2.2));else s.push(A(0,-.3,.48,.36,PI*.8,PI*2.2),A(0,-.72,.36,.3,PI*.85,PI*2.15));if(P(.6)){s.push(L([-w*.6,.4*1],[w*.4,0]),L([-w*.3,.7],[w*.8,.1]),L([w*.6,.4],[-w*.4,0]))}if(P(.3))s.push(A(0,-1,.09,.09,0,2*PI,8));return s},
bone(){const h=U(.12,.2),r=U(.2,.28),s=[[...L([-.6,-h],[.6,-h]),...A(.72,-h-r*.45,r,r,PI*.8,PI*2.3,12),...A(.72,h+r*.45,r,r,-PI*.3,PI*1.2,12),...L([.6,h],[-.6,h]),...A(-.72,h+r*.45,r,r,-PI*.2,PI*1.3,12),...A(-.72,-h-r*.45,r,r,PI*.7,PI*2.2,12)]];return rot(s,P(.5)?U(-.9,.9):0)},
arrow(){const k=R();let s;if(k<.45)s=[L([0,1],[0,-1]),L([-U(.3,.55),-.5],[0,-1],[U(.3,.55),-.5])];else if(k<.65)s=[L([0,1],[0,-1]),L([-.3,-.55],[0,-1],[.3,-.55],[-.3,-.55])];else{const w=U(.13,.25),y=U(-.3,0),q=U(.45,.65);s=[L([0,-1],[q,y],[w,y],[w,1],[-w,1],[-w,y],[-q,y],[0,-1])]}return rot(s,pick([0,PI/2,-PI/2,PI,PI/4,-PI/4,PI*.75,-PI*.75]))}
};
const blob=(n,r=.35)=>{const o=[];let a=U(0,6);for(let i=0;i<n;i++){a+=U(.35,.9);const q=1-r*R();o.push([Math.cos(a)*q,Math.sin(a)*q])}return o};
const LOOSE={
shield(){const k=R();if(k<.3){const w=U(.7,1);return[L([-w,-.8],[w,-.8],[U(-.1,.1),1],[-w,-.8])]}if(k<.5){const w=U(.6,.9);return[L([-w,-1],[-w,U(-.2,.2)]).concat(B([-w,0],[-w,.7],[-w*.5,1],[0,1]),B([0,1],[w*.5,1],[w,.7],[w,0]),L([w,0],[w,-1]))]}if(k<.7){const w=U(.7,1);return[L([-w,-1],[w,-1],[w,.3],[0,1],[-w,.3],[-w,-1])]}{const w=U(.6,1),h=U(.7,1);return[L([-w,-h],[w,-h],[w,h],[-w,h],[-w,-h])]}},
sword(){const k=.3+.7*R();let s;if(k<.25)s=[L([0,-1],[0,1])];else if(k<.45)s=[L([0,-1],[0,1]),L([-.35,U(.2,.6)],[.35,U(.2,.6)])];else if(k<.6){const y=U(-.6,.6);s=[L([0,-1],[0,1]),L([-.7,y],[.7,y])]}else s=[L([-.12,1],[-.12,-.8],[0,-1],[.12,-.8],[.12,1],[-.12,1])];return rot(s,U(0,2*PI))},
flame(){const k=.35+.65*R();if(k<.35)return[L([0,-1],[U(.7,1),.8],[-U(.7,1),.8],[0,-1])];if(k<.7){const m=pick([3,4,5]),p=[[-.9,1]];for(let i=0;i<m;i++){p.push([-.9+1.8*(i+.5)/m,-U(.3,1)]);p.push([-.9+1.8*(i+1)/m,i<m-1?U(.1,.5):1])}return[L(...p)]}return[-.5,0,.5].map(x=>Array.from({length:18},(_,i)=>[x+.13*Math.sin(i*.6),1-i/17*U(1.5,2)]))},
water(){const k=.3+.7*R();if(k<.3){const f=U(1.5,3.5),a=U(.15,.35);return[Array.from({length:40},(_,i)=>[-1+i/19.5,a*Math.sin(i/39*2*PI*f)])]}if(k<.6){const m=pick([2,3,4]);return Array.from({length:m},(_,j)=>Array.from({length:30},(_,i)=>[-1+i/14.5,(j-(m-1)/2)*.45+.14*Math.sin(i/29*PI*U(3.9,4.1)+j)]))}if(k<.8){const o=[];for(let i=0;i<pick([4,5,6,8]);i++){const x=U(-.9,.9),y=U(-.9,.6);o.push(L([x,y],[x-.06,y+U(.25,.4)]))}return o}return[P(.5)?-.45:0,.45].map(x=>B([x,-.8],[x+.45,.1],[x+.35,.8],[x,.8]).concat(B([x,.8],[x-.35,.8],[x-.45,.1],[x,-.8])))},
lightning(){const k=R();if(k<.4)return rot([L([-.6,-1],[.5,-1],[-.5,1],[.6,1])],U(-.4,.4));if(k<.75){const m=pick([3,4,5,6]);const s=[L(...Array.from({length:m+1},(_,i)=>[(i%2?1:-1)*U(.2,.6),-1+2*i/m]))];return P(.4)?rot(s,PI/2+U(-.3,.3)):s}return[L([-1,0],[-.35,.7],[1,-.8])]},
heart(){const k=R();if(k<.6)return[L([0,-.4],[.5,-1],[1,-.4],[0,1],[-1,-.4],[-.5,-1],[0,-.4])];return[A(-.45,-.45,.5,.5,PI*.75,2*PI),A(.45,-.45,.5,.5,PI,2*PI+PI*.25),L([-.85,-.1],[0,1],[.85,-.1])]},
star(){const m=pick([7,8,9]);return[L(...Array.from({length:2*m+1},(_,i)=>{const t=i*PI/m,q=i%2?.6:1;return[q*Math.cos(t),q*Math.sin(t)]}))]},
bubble(){const k=.4+.6*R();if(k<.4){const t=U(1.6,4)*2*PI;return[Array.from({length:70},(_,i)=>[i/70*Math.cos(t*i/70),i/70*Math.sin(t*i/70)])]}if(k<.6)return[A(-.4,.2,.6,.6,0,2*PI),A(.6,-.5,.35,.35,0,2*PI),A(.65,.6,.22,.22,0,2*PI,10)];return[A(0,0,1,1,U(0,6),0).slice(0,1).concat(A(0,0,1,1,.4,PI*2*U(.7,.9)))]},
cloud(){const k=R();if(k<.55){const m=pick([12,18,26,40]);return[blob(m,U(.3,.9)).map(([x,y])=>[x,y*U(.6,.65)])]}if(k<.8){const m=pick([3,4]);const o=[];for(let i=0;i<m;i++){const x=-1+2*(i+.5)/m;o.push(A(x,-.1,1.15/m,U(.4,.7),PI,2*PI,12))}o.push(L([-1,-.05],[-.9,.3],[.9,.3],[1,-.05]));return o}return[A(-.45,.1,.5,.4,0,2*PI),A(.4,.1,.5,.4,0,2*PI),A(0,-.25,.5,.45,0,2*PI)]},
key(){const s=C.key();return s.slice(0,2)},
ladder(){const w=U(.3,.6),m=pick([2,3]);return[L([-w,-1],[-w*.95,1]),L([w,-1],[w*.95,1]),...Array.from({length:m},(_,i)=>L([-w,-.6+1.2*i/(m-1)],[w,-.6+1.2*i/(m-1)]))]},
moon(){const a=U(.7,1.1),s=[A(0,0,1,1,PI*.5,PI*1.5),B([0,-1],[-.5*a,-.5],[-.5*a,.5],[0,1])];return rot(P(.5)?s.map(mir):s,U(-.3,.3))},
sun(){const m=pick([5,6,8]),s=[A(0,.6,.55,.55,PI,2*PI)];if(P(.5))return[A(0,0,.75,.75,0,2*PI),...Array.from({length:m},(_,i)=>{const t=i*2*PI/m;return L([.75*Math.cos(t),.75*Math.sin(t)],[Math.cos(t),Math.sin(t)])})];s.push(L([-1,.6],[1,.6]));for(let i=0;i<m;i++){const t=PI+PI*(i+.5)/m;s.push(L([.68*Math.cos(t),.6+.68*Math.sin(t)],[Math.cos(t),.6+Math.sin(t)]))}return s},
snowflake(){const m=pick([3,3,4,4,5]);return Array.from({length:m},(_,i)=>{const t=i*PI/m+.1;return L([Math.cos(t),Math.sin(t)],[-Math.cos(t),-Math.sin(t)])})},
fish(){const s=[A(-.25,0,.7,U(.35,.6),0,2*PI),L([.42,0],[1,-.45]),L([.42,0],[1,.45])];return P(.5)?s.map(mir):s},
flower(){const m=pick([4,5,6]);return[...Array.from({length:m},(_,i)=>{const t=i*2*PI/m-PI/2;return A(.42*Math.cos(t),-.45+.42*Math.sin(t),.24,.24,0,2*PI,12)}),L([0,.1],[0,1])]},
note(){return[A(-.25,.78,.25,.2,0,2*PI,12),L([0,.78],[0,-1]),L([0,-1],[.45,-.8])]},
boat(){const w=U(.8,1);return[L([-w,.4],[w,.4],[w*.55,.95],[-w*.55,.95],[-w,.4]),L([0,.4],[0,-1],[.65,.2],[0,.2])]},
hammer(){return rot([L([0,-.9],[0,1]),L([-.6,-.9],[.6,-.9]),...(P(.5)?[L([-.6,-.75],[.6,-.75])]:[])],pick([0,0,.5,-.5]))},
umbrella(){const k=R();if(k<.4)return[A(0,0,1,U(.6,1),PI,2*PI),L([-1,0],[1,0]),L([0,0],[0,1])];if(k<.7)return[A(0,0,1,U(.6,1),PI,2*PI),L([0,-.6],[0,1])];if(k<.85)return[A(0,.4,1,1,PI,2*PI),L([-1,.4],[1,.4])];return[L([-1,0],[0,-.9],[1,0],[-1,0]),L([0,0],[0,.8]),A(.15,.8,.15,.15,PI,0,8)]}
};
// what hurried fingers do to a drawing
function messy(s){
  if(P(.14)&&s.length>1)s=s.filter((_,i)=>i!==s.length-1);                                   // forgot a bit
  if(P(.16))s=s.concat(s.map(q=>q.map(([x,y])=>[x*U(.985,1.015)+.035,y+.03])));                 // drawn over twice
  if(P(.1)){const n=pick([1,1,2]);for(let i=0;i<n;i++){const x=U(-.9,.9),y=U(-.9,.9);s=s.concat([L([x,y],[x+U(-.3,.3),y+U(-.3,.3)])])}} // stray marks
  if(P(.1)){const n=pick([5,7,9]),o=[];for(let i=0;i<n;i++){const y=-.55+i/n*1.1;o.push([-.45,y],[.45,y+.06])}s=s.concat([L(...o)])}    // shaded in
  if(P(.16)){const k=pick([3,4,5]);s=s.map(q=>q.length>12?q.filter((_,i)=>i%k===0||i===q.length-1):q)} // quick, corner to corner
  if(P(.16))s=s.map(q=>{if(q.length<9)return q;const o=[q[0]];for(let i=1;i<q.length;i++){const l=o[i-1];o.push([l[0]+(q[i][0]-l[0])*.45,l[1]+(q[i][1]-l[1])*.45])}return o}); // rounded corners
  if(P(.12))s=s.map(q=>{const m=Math.max(3,Math.round(q.length*U(.72,.95)));return P(.5)?q.slice(0,m):q.slice(q.length-m)});           // stopped early
  return s}
function rot(s,a){const c=Math.cos(a),d=Math.sin(a);return s.map(q=>q.map(([x,y])=>[x*c-y*d,x*d+y*c]))}
function aug(s,name){
  const lvl=U(.2,1)**1.4*2.1,a=U(-.18,.18)*Math.min(lvl,1.5),sh=U(-.15,.15)*lvl,ax=Math.exp(U(-.34,.34)),c=Math.cos(a),d=Math.sin(a);
  const w=Array.from({length:3},()=>[U(.8,3.6),U(.8,3.6),U(0,6),U(-.075,.075)*lvl,U(-.075,.075)*lvl]);
  return s.map(q=>{
    if(q.length>9){ if(P(.3)){const m=Math.floor(q.length*U(0,.09));q=P(.5)?q.slice(m):q.slice(0,q.length-m)} }
    const ox=U(-.045,.045)*lvl,oy=U(-.045,.045)*lvl,f=U(1.5,5),p=U(0,6),j=U(0,.022)*lvl,n=q.length;
    return q.map(([x,y],i)=>{
      x*=ax;let X=x*c-y*d+sh*y,Y=x*d+y*c;
      for(const [kx,ky,ph,m1,m2] of w){X+=m1*Math.sin(kx*x+ky*y+ph);Y+=m2*Math.cos(kx*y-ky*x+ph)}
      return[X+ox+j*Math.sin(f*i/n*6+p)+U(-1,1)*j*.6,Y+oy+j*Math.cos(f*i/n*5+p)+U(-1,1)*j*.6]})})}

const zz=(m,a)=>L(...Array.from({length:m+1},(_,i)=>[-1+2*i/m,(i%2?1:-1)*a]));
const poly=(m,r0=0)=>L(...Array.from({length:m+1},(_,i)=>[Math.cos(r0+i*2*PI/m),Math.sin(r0+i*2*PI/m)]));
const man=(hat)=>{const s=[],r=U(.16,.28),y=-1+r,b=U(.15,.4);s.push(A(0,y,r,r,0,2*PI));if(P(.5))s.push(A(-r*.35,y-.03,.02,.02,0,2*PI,4),A(r*.35,y-.03,.02,.02,0,2*PI,4),A(0,y,r*.5,r*.5,.4,PI-.4,8));s.push(L([0,y+r],[0,b]));const l=U(.25,.5);s.push(L([0,b],[-l,1]),L([0,b],[l,1]));const a=y+r+U(.08,.25),k=R(),w=U(.4,.65);if(k<.5)s.push(L([-w,a+U(-.3,.3)],[0,a],[w,a+U(-.3,.3)]));else s.push(L([-w,a],[w,a]));
 if(hat){const h=U(.45,.8),q=r*U(1.1,1.5);s.push(L([-q,y-r*.6],[U(-.12,.12),y-r*.6-h],[q,y-r*.6]),P(.5)?L([-q*1.4,y-r*.6],[q*1.4,y-r*.6]):A(0,y-r*.6,q*1.4,.07,0,2*PI));if(P(.35)){s.push(L([w,-.7],[w+.02,1]));if(P(.4))s.push(A(w,-.8,.09,.09,0,2*PI))}if(P(.4))s.push(L([-r*.7,y+r*.6],[0,y+r+.35],[r*.7,y+r*.6]));if(P(.4))s.push(L([0,y+r],[-.45,1],[.45,1],[0,y+r]))}return s};
const PROC={
'line'(){const a=U(0,PI);return[L([Math.cos(a),Math.sin(a)],[-Math.cos(a),-Math.sin(a)])]},
'square'(){const w=P(.5)?1:U(.55,1);return[rot([L([-1,-w],[1,-w],[1,w],[-1,w],[-1,-w])],P(.2)?U(-.5,.5):0)[0]]},
'triangle'(){const a=U(-.3,.3),w=U(.7,1.1);return rot([L([a,-.9],[w,.8],[-w,.8],[a,-.9])],P(.25)?U(0,6):0)},
'hexagon'(){return[poly(6,P(.5)?0:PI/6)]},'octagon'(){return[poly(8,P(.7)?PI/8:0)]},
'zigzag'(){return rot([zz(pick([4,5,6,7,8,9,11]),U(.15,.5))],P(.25)?PI/2:0)},
'stairs'(){const m=pick([3,4,5,6]),p=[[-1,1]];for(let i=0;i<m;i++){p.push([-1+2*i/m,1-2*(i+1)/m],[-1+2*(i+1)/m,1-2*(i+1)/m])}if(P(.5))p.push([1,1],[-1,1]);const s=[L(...p)];return P(.5)?s.map(mir):s},
'hockey stick'(){const s=P(.5)?[L([.5,-1],[-.3,.75],[-.8,.85])]:[L([.5,-1],[-.35,.65],[-.85,.72],[-.85,.95],[-.2,.9],[.62,-.95],[.5,-1])];if(P(.4))s.push(A(-.95,.95,.12,.05,0,2*PI,10));return P(.5)?s.map(mir):s},
'stick person'(){return man(0)},'wizard'(){return man(1)},
'witch hat'(){const w=U(.4,.55),b=U(-.3,.3),y=U(.4,.65),s=[P(.5)?L([-w,y],[b,-1],[w,y]):[...B([-w,y],[-.3,0],[-.2,-.6],[b+.15,-1]),...B([b+.15,-1],[.1,-.6],[.3,0],[w,y])],P(.6)?A(0,y+.05,1,U(.12,.25),0,2*PI):L([-1,y],[1,y],[.9,y+.15],[-.9,y+.15],[-1,y])];if(P(.6))s.push(L([-w*.85,y-.25],[w*.85,y-.25]));if(P(.5))s.push(L([-.1,y-.25],[-.1,y-.02],[.1,y-.02],[.1,y-.25]));if(P(.25))s.push(...STAR(0,-.1,.15));return s},
'candy cane'(){const r=U(.3,.45),t=U(.14,.24),d=P(.75);let s;if(d){s=[[...L([r+t,1],[r+t,-.5]),...A(0,-.5,r+t,r+t,0,-PI,16),...L([-r-t,-.5],[-r-t,-.2],[-r+t*.2,-.2],[-r+t*.2,-.5]),...A(0,-.5,r-t*.2,r-t*.2,-PI,0,16),...L([r-t*.2,-.5],[r-t*.2,1],[r+t,1])]];const m=pick([3,4,5]);for(let i=0;i<m;i++){const y=-.35+1.3*i/m;s.push(L([r-t*.2,y+.12],[r+t,y]))}for(let i=1;i<3;i++){const a=-i*PI/3;s.push(L([(r-t*.2)*Math.cos(a),-.5+(r-t*.2)*Math.sin(a)],[(r+t)*Math.cos(a),-.5+(r+t)*Math.sin(a)]))}}else s=[[...L([r,1],[r,-.5]),...A(0,-.5,r,r,0,-PI,16),...L([-r,-.5],[-r,-.25])]];return P(.5)?s.map(mir):s},
'scribble'(){const k=R(),m=Math.floor(U(25,70));if(k<.6)return[L(...Array.from({length:m},()=>[U(-1,1),U(-1,1)]))];if(k<.8){const o=[];let a=0;for(let i=0;i<m*3;i++){a+=U(.3,.7);const q=U(.3,1);o.push([q*Math.cos(a),q*Math.sin(a)])}return[o]}return[zz(m,1)]},
'dot'(){return P(.6)?[[[0,0],[U(0,.001),0]]]:[A(0,0,1e-4,1e-4,0,2*PI,5)]},
'robot'(){const w=U(.4,.55),h=U(.28,.36),s=[L([-w,-.95+.2],[w,-.75],[w,-.75+2*h],[-w,-.75+2*h],[-w,-.75])],y=-.75+2*h;for(const q of [-1,1])s.push(P(.5)?A(q*w*.45,-.75+h*.8,.09,.09,0,2*PI,10):L([q*w*.45-.08,-.75+h*.6],[q*w*.45+.08,-.75+h*.6],[q*w*.45+.08,-.75+h],[q*w*.45-.08,-.75+h],[q*w*.45-.08,-.75+h*.6]));s.push(L([-w*.5,y-.13],[w*.5,y-.13]));if(P(.8))s.push(L([0,-.75],[0,-.95]),A(0,-1,.05,.05,0,2*PI,8));if(P(.75)){const b=U(.35,.6);s.push(L([-b,y+.06],[b,y+.06],[b,.65],[-b,.65],[-b,y+.06]));for(const q of [-1,1]){s.push(L([q*b,y+.2],[q*(b+.3),y+.4],[q*(b+.3),y+.6]),L([q*b*.5,.65],[q*b*.5,1]))}}return s},
'ghost'(){const w=U(.6,.8),m=pick([3,3,4,5]),b=U(.6,.95),o=[...A(0,-.25,w,.75,PI,2*PI,20),...L([w,-.25],[w,b])];for(let i=1;i<=m;i++){const x=w-2*w*i/m;o.push([x+w/m,b-.22],[x,b])}o.push([-w,-.25]);const s=[o];for(const q of [-1,1])s.push(A(q*w*.35,-.3,.09,U(.09,.16),0,2*PI,10));if(P(.6))s.push(P(.5)?A(0,.02,.12,.15,0,2*PI,10):A(0,-.05,.2,.15,.2,PI-.2,8));return s},
'poop'(){const s=[A(0,.65,.95,.33,0,2*PI),A(0,.15,.68,.3,PI*.95,PI*2.05,18),A(0,-.25,.42,.26,PI*.95,PI*2.05,14),B([-.3,-.4],[-.2,-.75],[.15,-.7],[.05,-1])];s[0]=A(0,.65,.95,.33,-PI*.2,PI*1.2);if(P(.5))for(const q of [-1,1])s.push(A(q*.25,.15,.08,.12,0,2*PI,10));if(P(.4))s.push(A(0,.35,.3,.2,.2,PI-.2,10));return s},
'fly'(){const s=[],k=R(),legs=(n,x0,y0,y1)=>{for(const q of [-1,1])for(let i=0;i<n;i++){const y=y0+(y1-y0)*(n<2?.5:i/(n-1)),o=U(.25,.5),d=(i-(n-1)/2)*.25;s.push(P(.6)?L([q*x0,y],[q*(x0+o*.6),y+d*.4-.06],[q*(x0+o),y+d+.14]):L([q*x0,y],[q*(x0+o),y+d+.08]))}},el=(x,y,a,b,r)=>rot([A(0,0,a,b,0,2*PI,18)],r)[0].map(([p,q])=>[p+x,q+y]);
 if(k<.6){const bw=U(.17,.32),bh=U(.35,.6),hr=U(.14,.27),by=U(.05,.25),hy=by-bh-hr*.8,a=U(.35,1.25),wl=U(.35,.62),ww=U(.13,.26),wy=by-bh*U(.1,.6);s.push(el(0,by,bw,bh,0),el(0,hy,hr,hr*U(.8,1.05),0));
  for(const q of [-1,1])s.push(el(q*(bw*.6+wl*Math.sin(a)*.95),wy+wl*Math.cos(a)*.8*(P(.8)?1:-1),ww,wl,-q*a));if(P(.75))for(const q of [-1,1])s.push(A(q*hr*.7,hy-hr*.15,hr*U(.35,.6),hr*U(.35,.6),0,2*PI,10));if(P(.8))legs(pick([2,3,3,3]),bw,by-bh*.5,by+bh*.5);if(P(.3))for(const q of [-1,1])s.push(L([q*.06,hy-hr],[q*.2,hy-hr-.2]));if(P(.35))for(let i=0;i<pick([1,2,3]);i++)s.push(L([-bw*.9,by-.1+i*.17],[bw*.9,by-.1+i*.17]))}
 else if(k<.88){const bw=U(.45,.65),bh=U(.18,.3),hr=U(.16,.26);s.push(el(.1,.2,bw,bh,U(-.1,.1)),el(.1-bw-hr*.7,.12,hr,hr,0));if(P(.85))s.push(A(.1-bw-hr*.8,.06,hr*U(.3,.6),hr*U(.3,.6),0,2*PI,10));const m=pick([1,2,2]);for(let i=0;i<m;i++)s.push(el(.1+i*.22,-.02-U(.2,.32),U(.13,.2),U(.3,.45),U(.2,.8)-i*.25));if(P(.85))for(let i=0;i<pick([2,3,3]);i++)s.push(L([-.2+i*.3,.2+bh*.85],[-.25+i*.3+U(-.06,.06),.2+bh+U(.2,.35)]));if(P(.3))s.push(L([.1-bw-hr*1.5,.2],[.1-bw-hr*1.8,.4]));return P(.5)?s.map(mir):s}
 else{const r=U(.2,.32);s.push(A(0,0,r,r*U(.8,1.2),0,2*PI));for(const q of [-1,1])s.push(el(q*U(.38,.55),-U(.2,.38),U(.3,.4),U(.14,.22),q*-U(.3,.7)));if(P(.6))legs(3,r*.9,-.05,.15);if(P(.5))for(const q of [-1,1])s.push(A(q*r*.4,-r*.2,.06,.06,0,2*PI,8))}
 if(P(.12)){const o=[];for(let i=0;i<26;i++){o.push([1.1+i*.05,.3+.25*Math.sin(i*.5)])}s.push(o)}return P(.35)?rot(s,U(-.9,.9)):s},
};
const STAR=(x,y,r)=>[L(...[0,2,4,1,3,0].map(i=>{const t=-PI/2+i*2*PI/5;return[x+r*Math.cos(t),y+r*Math.sin(t)]}))];
const MERGE={'smiley face':'smiley',face:'smiley',mug:'cup','coffee cup':'cup',sailboat:'boat',circle:'bubble',campfire:'flame','ice cream':'icecream','birthday cake':'cake','pickup truck':'truck','school bus':'bus',cello:'violin'};
const IMERGE={'pine tree':'tree','party balloon':'balloon',quill:'feather',tulip:'flower',rose:'flower',sunflower:'flower',crystal:'diamond','top hat':'hat'};
const DIR='data/',W='data/';
const SP=Object.keys(C),SRC={};const src=k=>SRC[k]||(SRC[k]={h:[],i:[],p:0,c:0});
SP.forEach(k=>src(k).c=1);
for(const f of fs.readdirSync(DIR).sort())if(f.endsWith('.bin')){const n=f.slice(0,-4);src(MERGE[n]||n).h.push(n)}
const IC=JSON.parse(fs.readFileSync(W+'icons2.json')),LE=JSON.parse(fs.readFileSync(W+'letters.json'));
delete IC.knife[2];delete IC.knife[4];
const norm=o=>o.map(q=>{const p=[];for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(d/7));for(let j=1;j<=m;j++)p.push([(a[0]+(b[0]-a[0])*j/m-68)/64,(a[1]+(b[1]-a[1])*j/m-68)/64])}return p});
for(const k in IC)src(IMERGE[k]||k).i.push(...Object.values(IC[k]).map(norm));
for(const k in LE){src(k).i.push(...Object.values(LE[k]).map(norm));SRC[k].let=1}
for(const k in PROC)src(k).p=1;
const names=Object.keys(SRC);
if(process.argv[2]==='names'){fs.writeFileSync('data/names.json',JSON.stringify(names));console.log(names.length,names.filter(k=>SRC[k].h.length).length);process.exit()}
// people's drawings
const HB={};for(const k of names)for(const n of SRC[k].h){const b=fs.readFileSync(DIR+n+'.bin'),o=[];let p=0;while(p<b.length){o.push(p);p+=b.readUInt16LE(p)}HB[n]=[b,o]}
const TEST=process.argv[5]==='test';
function human(k){const n=pick(SRC[k].h),[b,o]=HB[n],cut=o.length-1000;let p=o[TEST?cut+Math.floor(R()*1000):Math.floor(R()*cut)]+2,m=b[p++];const s=[];for(let i=0;i<m;i++){const c=b[p++],q=[];for(let j=0;j<c;j++)q.push([(b[p++]-128)/128,(b[p++]-128)/128]);s.push(q)}return s}
function soft(s){const lv=U(0,1),a=U(-.16,.16)*lv,ax=Math.exp(U(-.22,.22)*lv),sh=U(-.12,.12)*lv,c=Math.cos(a),d=Math.sin(a),m=P(.25)?-1:1,k=U(1,3),ph=U(0,6),w=U(0,.05)*lv;return s.map(q=>q.map(([x,y])=>{x*=ax*m;const X=x*c-y*d+sh*y,Y=x*d+y*c;return[X+w*Math.sin(k*Y+ph),Y+w*Math.cos(k*X+ph)]}))}
function icon(k){let s=pick(SRC[k].i);if(s.length>5&&P(.5)){const d=U(0,.3);s=s.filter(q=>q.length>12||!P(d))}if(P(.35)&&!SRC[k].let)s=s.map(mir);
  if(!SRC[k].let&&P(.2))s=rot(s,U(-.35,.35));return aug(P(.45)?messy(s):s)}
function make(k){const S=SRC[k];if(TEST&&S.h.length)return human(k);
  const c=[];if(S.h.length)c.push(['h',S.c?.7:S.i.length?.8:1]);if(S.c)c.push(['c',S.h.length?.3:1]);if(S.i.length)c.push(['i',S.p?.5:S.h.length||S.c?.12:1]);if(S.p)c.push(['p',S.i.length?.5:1]);
  let t=c.reduce((a,x)=>a+x[1],0)*R(),w=c[0][0];for(const x of c){if((t-=x[1])<=0){w=x[0];break}}
  if(w==='h')return soft(human(k));if(w==='i')return icon(k);
  if(w==='p'){const b=PROC[k]();return k==='dot'||k==='scribble'?b:aug(P(.3)?messy(b):b)}
  const b=LOOSE[k]&&P(.15)?LOOSE[k]():C[k]();return aug(P(.55)?messy(b):b)}
const ONLY=process.env.ONLY;const deck=[];names.forEach((k,i)=>{if(ONLY&&k!==ONLY)return;const S=SRC[k];let w=TEST?1:S.c?14:S.h.length?11:S.let?5:S.p&&!S.i.length?6:8;while(w--)deck.push(i)});
const fd=fs.openSync(out+'.x','w'),Y=Buffer.alloc(n*2),BS=4096,X=Buffer.alloc(BS*N*N);let bag=[];
for(let i=0;i<n;i++){if(!bag.length){bag=deck.slice();for(let j=bag.length-1;j>0;j--){const q=Math.floor(R()*(j+1));[bag[j],bag[q]]=[bag[q],bag[j]]}}
  const c=bag.pop();let s=make(names[c]);if(!s.length||!s[0].length)s=[[[0,0],[1,1]]];const im=raster(s,U(.45,1)),o=(i%BS)*N*N;for(let j=0;j<N*N;j++)X[o+j]=im[j]*255;Y.writeUInt16LE(c,i*2);
  if(i%BS===BS-1||i===n-1)fs.writeSync(fd,X,0,(i%BS+1)*N*N)}
fs.writeFileSync(out+'.y',Y);
