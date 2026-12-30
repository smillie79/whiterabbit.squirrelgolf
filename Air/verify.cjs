// Deterministic reachability using the Android game's physics module.
const {holes,tee,step,brake}=require('./app/src/main/assets/physics.js');
const assert=require('node:assert/strict');
for(const h of holes){
 let wins=0, plain=0;
 for(let vx=420;vx<=900;vx+=10)for(let vy=350;vy<=850;vy+=10){
 if(Math.hypot(vx,vy)>1050)continue;
 const p={...tee(h),vx,vy:-vy};
 for(let t=0;t<1200;t++){
 const event=step(p,h);
 assert(Number.isFinite(p.x+p.y));
 if(event==='cup'){wins++;if(!p.braked)plain++;break}
 if(event==='lost'||event==='rest')break;
 if(Math.abs(p.x-h.flag)<26&&p.y<h.green-60&&vx%20===0)brake(p);
 }
 }
 console.log(h.name,wins,'solutions including',plain,'unassisted');
 assert(wins>0);
}
let p={vx:800,vy:-200};brake(p);brake(p);assert.equal(p.vx,152);assert.equal(p.vy,0);
