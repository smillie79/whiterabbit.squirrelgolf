import {holes,trees,run,strike,step,surface,height,suggest,clubs,power,slope} from './course.js';
import assert from 'node:assert/strict';
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
holes.forEach((h,i)=>{
 const wood=trees(h,i);
 assert.equal(surface(h,...h.flag),'green',h.name);assert.equal(surface(h,0,0),'tee');
 assert.deepEqual(trees(h,i),wood);
 // the same swing always ends in the same place
 const s={club:0,aim:.05,power:.9,miss:.2};assert.deepEqual(run(h,{x:0,z:0},s,wood),run(h,{x:0,z:0},s,wood));
 // wild swings never break it
 let ends={};
 for(let n=0;n<1500;n++){
  const from={x:-60+rnd()*140,z:rnd()*h.green.z},k=surface(h,from.x,from.z);if(k==='water')continue;
  const r=run(h,from,{club:Math.floor(rnd()*8),aim:rnd()*6.28,power:rnd(),miss:rnd()*2-1},wood);
  assert(['rest','cup','water','out'].includes(r.end)&&Number.isFinite(r.ball.x+r.ball.y+r.ball.z),r.end);ends[r.end]=(ends[r.end]||0)+1
 }
 // three kinds of golfer play the hole
 const play=skill=>{
  let p={x:0,z:0},shots=0;
  while(shots<15){
   const goal=()=>{const d=Math.hypot(h.flag[0]-p.x,h.flag[1]-p.z);if(d<230)return h.flag;let best=h.flag,far=-1;for(let z=p.z+60;z<p.z+205;z+=5)for(let x=-70;x<110;x+=4){if(surface(h,x,z)==='fairway'&&Math.hypot(x-p.x,z-p.z)<205&&z>far+4){far=z;best=[x,z]}}return best};
   const g=goal(),d=Math.hypot(g[0]-p.x,g[1]-p.z),k=surface(h,p.x,p.z);let c=g===h.flag?suggest(h,p):0;
   const base=Math.atan2(g[0]-p.x,g[1]-p.z);let aim=base,pw=Math.min(1,d/clubs[c].max/power(k,c));
   if(c===7){// read the green a few times, as a player with the guide would
    let best=1e9;for(let a=-.25;a<=.25;a+=.025)for(let q=.03;q<=1;q+=.03){const r=run(h,p,{club:7,aim:base+a,power:q,miss:0},wood),m=r.end==='cup'?0:Math.hypot(r.ball.x-g[0],r.ball.z-g[1]);if(m<best){best=m;aim=base+a;pw=q}}
   }else if(skill<1){let best=1e9;for(let a=-.12;a<=.12;a+=.03)for(let q=.75;q<=1.15;q+=.05){const o=Math.min(1,pw*q),r=run(h,p,{club:c,aim:base+a,power:o,miss:0},wood),m=Math.hypot(r.ball.x-g[0],r.ball.z-g[1])+(r.end==='water'||r.end==='out'?99:0);if(m<best){best=m;aim=base+a;var o2=o}}pw=o2}
   const r=run(h,p,{club:c,aim:aim+(rnd()-.5)*skill*.09,power:Math.min(1,Math.max(.02,pw*(1+(rnd()-.5)*skill*.22))),miss:(rnd()*2-1)*skill*.7},wood);shots++;
   if(r.end==='cup')return shots;if(r.end==='rest')p={x:r.ball.x,z:r.ball.z};else shots++
  }return 15};
 const avg=s=>{let t=0;for(let n=0;n<12;n++)t+=play(s);return (t/12).toFixed(1)};
 console.log(h.name.padEnd(12),'par',h.par,'| sharp',avg(.15),'| decent',avg(.6),'| beginner',avg(1.3),'| trees',wood.length,'| wild shots',JSON.stringify(ends))
});
