// csv of people's drawings -> compact strokes: [u16 bytes][u8 strokes]([u8 n][x y]*n)
const fs=require('fs'),D=process.argv[3],O='data/';
const fsl=fs.readdirSync(D).sort(),part=+process.argv[2],MAX=13000;
fsl.forEach((f,k)=>{if(k%2!==part)return;const t=fs.readFileSync(D+f,'latin1');let p=t.indexOf('\n')+1,b=[],n=0;
 while(p<t.length&&n<MAX){const e=t.indexOf('\n',p),l=t.slice(p,e<0?t.length:e);p=e<0?t.length:e+1;const a=l.indexOf('[[['),z=l.lastIndexOf(']]]');if(a<0||z<0)continue;
  let d;try{d=JSON.parse(l.slice(a,z+3))}catch(x){continue}
  d=d.slice(0,250);let s=3;for(const q of d)s+=1+2*Math.min(255,q[0].length);if(s>65000)continue;const c=Buffer.alloc(s);c.writeUInt16LE(s,0);c[2]=d.length;let o=3;
  for(const q of d){const m=Math.min(255,q[0].length);c[o++]=m;for(let i=0;i<m;i++){c[o++]=q[0][i];c[o++]=q[1][i]}}b.push(c);n++}
 fs.writeFileSync(O+f.slice(0,-4)+'.bin',Buffer.concat(b));if(n<MAX)console.log(f,n)});
