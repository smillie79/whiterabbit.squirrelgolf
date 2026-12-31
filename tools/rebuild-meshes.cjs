const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/mesh-source/'+f,'utf8');
eval(r('three-core.js')+'\n'+r('squirrels.js').replaceAll('export ','')+'\n'+r('crew.js').match(/const crew=.*;/)[0]+r('course.js').replaceAll('export ','')+`
const asset=__dirname+'/../app/src/main/assets/';
let buf=Buffer.alloc(24e6),off=0;
const I=v=>{buf.writeInt32BE(v,off);off+=4}, F=v=>{if(!Number.isFinite(v))throw Error();buf.writeFloatBE(v,off);off+=4};
let idx=0,s=makeSquirrel(T,crew,()=>idx),parts=[],geo=[];
s.traverse(m=>{if(m.isMesh){parts.push(m);if(!geo.includes(m.geometry))geo.push(m.geometry)}});
I(geo.length);
for(let g of geo){
 let p=g.attributes.position.array,n=g.attributes.normal.array;
 I(p.length/3);for(let a=0;a<p.length;a+=3){for(let j=0;j<3;j++)F(p[a+j]);for(let j=0;j<3;j++)F(n[a+j])}
 I(g.index.count);for(let k of g.index.array){buf.writeUInt16BE(k,off);off+=2}
}
I(parts.length);for(let m of parts)I(geo.indexOf(m.geometry));
function sample(t,state,p,age,putt=false){
 s.pose(t,state,p,age,putt);s.updateMatrixWorld();
 const visible=new Set();s.traverseVisible(m=>visible.add(m));
 for(let m of parts){
  if(!visible.has(m)){I(0);continue}
  I(m.material.color.getHex()+1);m.matrixWorld.elements.forEach(F)
 }
}
for(idx=0;idx<6;idx++){
 for(let k=0;k<48;k++)sample(k/12,'show',0,0);
 for(const putt of [false,true]){
  for(let k=0;k<=24;k++)sample(1.8,'aim',k/24,0,putt);
  for(let k=0;k<=24;k++)sample(1.8+k*.022,'fly',1,k*.022,putt)
 }
 for(let k=0;k<16;k++)sample(k/12,'done',0,0);
}
fs.writeFileSync(asset+'players.bin',buf.subarray(0,off));console.log('mesh',parts.length,geo.length,off)
for(let [i,h] of holes.entries()){
 off=0;const woods=trees(h,i),surfaces=['tee','fairway','fringe','green','rough','bush','cane','sand','water'];
 I(woods.length);for(const w of woods)[w.x,w.z,w.y,w.tall,w.r].forEach(F);
 for(let j=0;j<=1120;j++)for(let k=0;k<=640;k++){
  let x=k*.5-160,z=j*.5-48;
  buf.writeInt16BE(Math.round(height(h,x,z)*1000),off);off+=2;
  buf[off++]=surfaces.indexOf(surface(h,x,z))
 }
 fs.writeFileSync(asset+'hole'+i+'.bin',buf.subarray(0,off))
}
`)
