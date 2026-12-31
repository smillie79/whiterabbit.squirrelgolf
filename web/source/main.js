import * as T from 'three';
import {holes,DT,WATER,surface,height,slope,clubs,trees,strike,step,run,suggest,power} from './course.js';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const boot=performance.now(),frames=[];let loadMs=0;
const view=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
view.outputColorSpace=T.SRGBColorSpace;
const cam=new T.PerspectiveCamera(52,1,.1,1400);
const scene=new T.Scene();scene.fog=new T.Fog('#bfe6f2',170,640);
scene.add(new T.HemisphereLight('#fff6e0','#5d8a4c',2.1));
const sun=new T.DirectionalLight('#fff1cf',2.1);sun.position.set(-80,120,-40);scene.add(sun);
let world=null,hole=0,h=holes[0],wood=[],ball={x:0,z:0,y:0},lie={x:0,z:0},shots=0,club=0,aim=0,pull=0,state='load',card=[],live=null,carryOver=0,needle=0,needleAt=0,time=0,swing=-9,cheer=-9,taken=[],ghost=null,sound=true,ac=null,overview=false,seen=0;
let save={best:null,ghosts:{}};try{save={...save,...JSON.parse(localStorage.getItem('acorn-3d')||'{}')}}catch{}
const keep=()=>{try{localStorage.setItem('acorn-3d',JSON.stringify(save))}catch{}};
// ---------- sound
function wake(){try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}
function tone(f,d=.12,to=f*.5,type='sine',v=.12){if(!sound||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
function hiss(d=.2,freq=1200,v=.2){if(!sound||!ac)return;const n=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=freq;g.gain.value=v;s.connect(f).connect(g).connect(ac.destination);s.start()}
// ---------- things that stay
const sky=new T.Mesh(new T.SphereGeometry(900,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;void main(){float y=max(p.y,0.);vec3 c=mix(vec3(1.,.93,.78),vec3(.55,.84,.96),smoothstep(0.,.13,y));c=mix(c,vec3(.07,.47,.86),smoothstep(.1,.62,y));float s=pow(max(dot(p,normalize(vec3(-.5,.33,-.8))),0.),60.);gl_FragColor=vec4(c+vec3(1.,.8,.4)*s*.5,1.);}'}));scene.add(sky);
const puff=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');for(const [x,y,r] of [[60,82,34],[100,60,44],[150,66,40],[196,84,30],[128,88,40]]){const a=g.createRadialGradient(x,y-8,2,x,y,r);a.addColorStop(0,'#fff');a.addColorStop(.6,'#fffdf4ee');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,256,128)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
for(let i=0;i<16;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,fog:false,depthWrite:false,opacity:.9})),a=i*2.4;s.position.set(Math.sin(a)*640,120+i*37%190,Math.cos(a)*640);s.scale.set(190+i*31%120,80+i*13%40,1);scene.add(s)}
{// ranges on the horizon
 for(const [r,c,k,top] of [[610,'#7fb3cf',5,74],[520,'#5e9d9c',9,48],[430,'#4a8b62',14,30]]){
  const n=180,v=[],f=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,y=top*(.55+.28*Math.sin(a*k)+.2*Math.sin(a*k*2.3+1)+.1*Math.sin(a*k*5.1));v.push(Math.sin(a)*r,-12,Math.cos(a)*r,Math.sin(a)*r,Math.max(6,y),Math.cos(a)*r);if(i<n){const j=i*2;f.push(j,j+1,j+2,j+1,j+3,j+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(f);scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false})))
 }}
const ballMesh=new T.Mesh(new T.SphereGeometry(.13,16,12),new T.MeshStandardMaterial({color:'#fffdf0',roughness:.4,emissive:'#fff4c0',emissiveIntensity:.35}));scene.add(ballMesh);
const stripe=new T.Mesh(new T.SphereGeometry(.132,24,16),new T.MeshBasicMaterial({color:'#0c7779'}));
stripe.scale.y=.29;ballMesh.add(stripe);
const spinAxis=new T.Vector3();
const ghostMesh=new T.Mesh(ballMesh.geometry,new T.MeshBasicMaterial({color:'#5fd8ff',transparent:true,opacity:.65}));ghostMesh.visible=false;scene.add(ghostMesh);
const blob=new T.Mesh(new T.CircleGeometry(.26,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#0b2b22',transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));scene.add(blob);
const dots=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#fff6cf',fog:false}),60);dots.frustumCulled=false;scene.add(dots);
const tail=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:'#ffd45e',transparent:true,opacity:.55,fog:false,depthWrite:false}),40);tail.frustumCulled=false;scene.add(tail);let trail=[];
const ring=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffcc4d',transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide,fog:false}));ring.renderOrder=5;scene.add(ring);
const beam=new T.Mesh(new T.CylinderGeometry(.13,.13,1,6).translate(0,.5,0),new T.MeshBasicMaterial({color:'#ffcc4d',transparent:true,opacity:.6,depthTest:false,fog:false}));beam.renderOrder=5;scene.add(beam);
const crew=[['Ace','#b85e30','#334d70',1.2,1.25,1,1,1,1.15,'Powerful drives • demanding timing'],['Nutworth','#888b91','#47704b',.95,.65,1,1,.8,.85,'Accurate shots • slower timing'],['Tank','#805035','#a54438',1.12,1.15,.85,1.35,1,1,'Strong recovery • short putting reach'],['Pip','#d78035','#7950a0',1,1.1,1,1,1,1.15,'Extra shot curvature'],['Willow','#e9dfc8','#278c87',.82,.65,1.12,1,1,.7,'Gentle drives • slow timing and longer putts'],['Rusty','#ce6024','#147969',1,.9,1,1.15,.55,1,'Reduced wind • improved recovery']];
let selected=5;
const profile=()=>crew[selected];
const spins=[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
let spin=0;
$('spin').onchange=()=>{if(state==='aim')spin=Number($('spin').value)};

function crewShot(club,aim,power,miss,kind){const p=profile();return {club,aim,rollSpin:club===7?0:spins[spin][0],sideSpin:club===7?0:spins[spin][1],power:power*(club===7?p[5]:p[3]*(['rough','bush','cane','sand'].includes(kind)?p[6]:1)),miss:miss*p[4],windFactor:p[7],curveFactor:selected===3?1.55:1}}
import {makeSquirrel,styles} from './squirrels.js';
const sheets=['@SHEET0@','@SHEET1@'].map(src=>{const image=new Image();image.src=src;return image});
const inkLayer=$('painted'),ink=inkLayer.getContext('2d');
function illustrate(ctx,i,pose,x,y,size,opacity=1){
 const id=(i+1)%6,img=sheets[Math.floor(id/3)];
 if(img.complete===false||img.naturalWidth===0)return;
 ctx.save();ctx.globalAlpha=opacity;
 ctx.fillStyle='rgba(16,61,32,.26)';ctx.beginPath();ctx.ellipse(x+.515*size,y+.944*size,.32*size,.04*size,0,0,2*Math.PI);ctx.fill();
 ctx.drawImage(img,410*pose,418*(id%3),410,418,x,y,size,size*418/410);
 ctx.restore()
}
let contactX=0,contactY=0;
function drawPlayer(){
 const w=innerWidth,H=innerHeight,k=Math.min(2,devicePixelRatio||1);
 if(inkLayer.width!==Math.round(w*k)||inkLayer.height!==Math.round(H*k)){inkLayer.width=Math.round(w*k);inkLayer.height=Math.round(H*k)}
 ink.setTransform(k,0,0,k,0,0);ink.clearRect(0,0,w,H);
 const fly=state==='fly',win=state==='done',age=time-swing,putt=club===7;
 if(overview||state==='wait'||state==='load'||fly&&age>.48)return;
 if(!fly&&!win){
  cam.updateMatrixWorld();V.copy(ballMesh.position).project(cam);
  contactX=(.5+V.x*.5)*w;contactY=(.5-V.y*.5)*H
 }
 const size=Math.min(w*(putt?.402:.47),H*(w<H?.249:.315),contactX*.99);
 if(size<=0)return;
 const phase=pending?(time-pending.start)/pending.duration:0;
 const pose=win?2:fly?(putt||age<.035?0:2):!putt&&(pull>.09||pending)&&phase<.73?1:0;
 let x=contactX-size*.945,y=contactY-size*((selected+1)%6<3?.953:.963);
 if(win)y-=size*.068*Math.abs(Math.sin((time-cheer)*7));
 if(fly&&selected===3&&!putt)y-=size*.065*Math.sin(Math.PI*age/.48);
 if(pose===1)y+=size*pull*(selected===2?.055:.023);
 if(putt&&!fly&&!win)x-=size*.09*pull*(1-phase);
 illustrate(ink,selected,pose,x,y,size,fly?clamp((.48-age)/.23,0,1):1)
}
const flag=new T.Group();{const pole=new T.Mesh(new T.CylinderGeometry(.035,.035,3.2,8).translate(0,1.6,0),new T.MeshLambertMaterial({color:'#fffae5'}));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,3.15,0,1.25,2.8,0,0,2.4,0],3));g.computeVertexNormals();const f=new T.Mesh(g,new T.MeshBasicMaterial({color:'#fc4b33',side:T.DoubleSide,fog:false}));flag.cloth=f;flag.add(pole,f);scene.add(flag)}
const cupMesh=new T.Mesh(new T.CircleGeometry(.3,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#10221c',polygonOffset:true,polygonOffsetFactor:-4}));scene.add(cupMesh);
const rim=new T.Mesh(new T.RingGeometry(.3,.36,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fffbe2',polygonOffset:true,polygonOffsetFactor:-4}));scene.add(rim);
const sparks=[];for(let i=0;i<70;i++){const m=new T.Mesh(new T.PlaneGeometry(.12,.2),new T.MeshBasicMaterial({color:['#fc5841','#ffcc4d','#fffae5','#82efd3'][i%4],side:T.DoubleSide}));m.visible=false;m.v=new T.Vector3;m.left=0;scene.add(m);sparks.push(m)}
function burst(x,y,z,n,kick,tint){let c=0;for(const s of sparks){if(s.left>0||c>=n)continue;c++;s.visible=true;s.left=.6+Math.random()*.9;s.position.set(x,y,z);s.v.set((Math.random()-.5)*kick,kick*(.5+Math.random()*.7),(Math.random()-.5)*kick);if(tint)s.material.color.set(tint);else s.material.color.set(['#fc5841','#ffcc4d','#fffae5','#82efd3'][c%4])}}
// ---------- the hole
function tuftShape(){const v=[];for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a),z=Math.sin(a),w=.035;v.push(x*.05-z*w,-.05,z*.05+x*w, x*.05+z*w,-.05,z*.05-x*w, x*.17,.3+i%2*.09,z*.17)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));return g}
const paint={tee:[128,205,84],fairway:[122,200,72],fringe:[112,196,78],green:[160,226,98],rough:[82,158,60],bush:[58,126,56],cane:[104,146,56],sand:[247,222,160],water:[70,120,100]};
function build(i){
 if(world){scene.remove(world);world.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})}
 h=holes[i];wood=trees(h,i);world=new T.Group();scene.add(world);
 const x0=-160,x1=160,z0=-60,z1=h.green.z+110,wx=x1-x0,wz=z1-z0,W=560,H=Math.round(wz/wx*W),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),img=g.createImageData(W,H),d=img.data;let seed=9;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let py=0,k=0;py<H;py++)for(let px=0;px<W;px++,k+=4){
  const x=x0+(px+.5)/W*wx,z=z1-(py+.5)/H*wz,s=surface(h,x,z),p=paint[s];
  let l=(rnd()-.5)*(s==='green'?5:s==='sand'?9:15);
  if(s==='fairway')l+=Math.floor((x+z*.6)/7)%2?7:-6;if(s==='green')l+=(Math.floor(x/2.2)+Math.floor(z/2.2))%2?5:-5;if(s==='bush'||s==='rough')l+=8*Math.sin(x*.4+Math.sin(z*.3)*2);if(s==='cane')l+=Math.sin(x*4)*13;
  d[k]=p[0]+l;d[k+1]=p[1]+l;d[k+2]=p[2]+l*.7;d[k+3]=255
 }
 g.putImageData(img,0,0);g.globalAlpha=.25;g.fillStyle='#123c2a';for(const t of wood){g.beginPath();g.ellipse((t.x+t.tall*.22-x0)/wx*W,(z1-t.z-t.tall*.15)/wz*H,t.r/wx*W*1.1,t.r/wz*H*.8,0,0,7);g.fill()}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,view.capabilities.getMaxAnisotropy());
 const nx=128,nz=Math.round(wz/2.4),geo=new T.PlaneGeometry(wx,wz,nx,nz),pos=geo.attributes.position;
 for(let j=0;j<pos.count;j++){const x=pos.getX(j)+(x0+x1)/2,z=pos.getY(j)+(z0+z1)/2;pos.setXYZ(j,x,height(h,x,z),-z)}
 geo.computeVertexNormals();world.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:tex})));
 const pond=new T.Mesh(new T.PlaneGeometry(wx,wz).rotateX(-Math.PI/2),new T.MeshPhongMaterial({color:'#1fa3b8',transparent:true,opacity:.86,shininess:140,specular:'#dffbff'}));pond.position.set(0,WATER,-(z0+z1)/2);world.add(pond);
 // trees
 const m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,col=new T.Color;
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.09,.17,1,6).translate(0,.5,0),new T.MeshLambertMaterial({color:'#8a5a3a'}),wood.length),leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({flatShading:true}),wood.length*4);
 let n=0;wood.forEach((t,j)=>{
  m.compose(new T.Vector3(t.x,t.y-.3,-t.z),q.setFromEuler(e.set(0,t.turn,.04)),new T.Vector3(t.tall/7,t.tall*.72,t.tall/7));trunk.setMatrixAt(j,m);trunk.setColorAt(j,col.set(t.kind?'#e9dfcf':'#8a5a3a'));
  const base=new T.Color(t.kind?'#8fae5a':['#2f7d3f','#3f9445','#276b3c'][j%3]);
  for(const [ox,oy,oz,s] of [[0,.74,0,.86],[.55,.63,.2,.55],[-.5,.66,-.25,.58],[.05,.9,.1,.55]]){
   const a=Math.cos(t.turn),b=Math.sin(t.turn);m.compose(new T.Vector3(t.x+(ox*a-oz*b)*t.r,t.y+oy*t.tall,-t.z+(ox*b+oz*a)*t.r),q,new T.Vector3(s*t.r,s*t.r*.86,s*t.r));leaf.setMatrixAt(n,m);leaf.setColorAt(n,col.copy(base).offsetHSL(0,0,oy>.8?.09:oy<.65?-.03:.02));n++}
 });world.add(trunk,leaf);
 // cane fields and grass tufts
 const canes=[];for(const [a,b,cc,dd] of h.cane)for(let x=a+1;x<cc;x+=2.6)for(let z=b+1;z<dd;z+=2.1){const u=x+rnd()*.7,v=z+rnd()*1.4;if(surface(h,u,v)==='cane'&&Math.min(u-a,cc-u)<26)canes.push([u,v])}
 if(canes.length){const mesh=new T.InstancedMesh(new T.ConeGeometry(.75,3.4,5).translate(0,1.6,0),new T.MeshLambertMaterial({flatShading:true}),canes.length);canes.forEach(([x,z],j)=>{m.compose(new T.Vector3(x,height(h,x,z),-z),q.setFromEuler(e.set((rnd()-.5)*.2,rnd()*6,(rnd()-.5)*.2)),new T.Vector3(1,.75+rnd()*.5,1));mesh.setMatrixAt(j,m);mesh.setColorAt(j,col.set(rnd()<.5?'#a9c05a':'#8fb04c'))});world.add(mesh)}
 const tuft=[];for(let j=0;j<5200&&tuft.length<1700;j++){const x=-90+rnd()*200,z=-12+rnd()*(h.green.z+40),s=surface(h,x,z);if(s==='rough'||s==='bush'&&rnd()<.3)tuft.push([x,z])}
 const tm=new T.InstancedMesh(tuftShape(),new T.MeshBasicMaterial({side:T.DoubleSide}),tuft.length);tuft.forEach(([x,z],j)=>{m.compose(new T.Vector3(x,height(h,x,z),-z),q.setFromEuler(e.set(0,rnd()*6,0)),new T.Vector3(1,.6+rnd()*.7,1));tm.setMatrixAt(j,m);tm.setColorAt(j,col.set(j%19===0?'#ffd84f':j%29===0?'#fffbe6':['#63a944','#72b84c','#589d40'][j%3]))});world.add(tm);
 for(const s of [-1,1]){const t=new T.Mesh(new T.SphereGeometry(.22,10,8),new T.MeshLambertMaterial({color:'#fc5841'}));t.position.set(s*2.4,height(h,s*2.4,1)+.15,-1);world.add(t)}
 if(h.croc){const cg=new T.Group,skin=new T.MeshLambertMaterial({color:'#4d6b2f',flatShading:true}),part=(sx,sy,sz,x,y,z,mat=skin)=>{const p=new T.Mesh(new T.IcosahedronGeometry(1,1),mat);p.scale.set(sx,sy,sz);p.position.set(x,y,z);cg.add(p)};
  part(.9,.4,2.6,0,0,0);part(.55,.28,1.5,0,.02,3);part(.3,.2,2.2,0,0,-3.4);for(let k=-2;k<3;k++)part(.14,.22,.3,0,.42,k*.8);const w=new T.MeshBasicMaterial({color:'#ffe66b'});for(const s of [-1,1]){part(.17,.2,.2,s*.3,.35,1.95);part(.07,.1,.06,s*.32,.42,2.13,w)}
  cg.position.set(h.croc[0],WATER+.1,-h.croc[1]);world.croc=cg;world.add(cg)}
 if(i===2){const tr=new T.Group;['#c9402f','#e0b04a','#e0b04a','#e0b04a','#e0b04a'].forEach((cc,k)=>{const b=new T.Mesh(new T.BoxGeometry(2,k?1.5:2.3,k?3.2:3.6),new T.MeshLambertMaterial({color:cc}));b.position.set(0,k?1.2:1.6,k*4);tr.add(b)});tr.position.x=31;world.train=tr;world.add(tr)}
 const [fx,fz]=h.flag,fy=height(h,fx,fz);flag.position.set(fx,fy,-fz);cupMesh.position.set(fx,fy+.03,-fz);rim.position.copy(cupMesh.position)
}
// ---------- play
const dir=()=>Math.hypot(h.flag[0]-lie.x,h.flag[1]-lie.z);
function towards(){// aim at the flag, or along the fairway when it is out of reach
 let g=h.flag;if(dir()>235){let far=-1;for(let z=lie.z+90;z<lie.z+200;z+=4)for(let x=-80;x<110;x+=3)if(surface(h,x,z)==='fairway'&&surface(h,x-7,z)==='fairway'&&surface(h,x+7,z)==='fairway'&&Math.hypot(x-lie.x,z-lie.z)<200&&z>far){far=z;g=[x,z]}}
 return Math.atan2(g[0]-lie.x,g[1]-lie.z)
}
function ready(){
 idle=0;chirped=false;
 spin=0;$('spin').value='0';
 ball={x:lie.x,z:lie.z,y:height(h,lie.x,lie.z)};club=suggest(h,lie);aim=towards();pull=0;state='aim';trail=[];ghost=null;ghostMesh.visible=false;live=null;overview=false;place(true);hud()
}
function startHole(i){
 commentator.stop();
 caption=null;trace=null;quiet=0;if(i===0)sandCount=0;$('quip').hidden=true;
 hole=i;state='load';$('card').hidden=true;$('hud').hidden=true;$('loading').hidden=false;$('loading').textContent='Mowing '+holes[i].name+'…';
 setTimeout(()=>{const t=performance.now();build(i);loadMs=Math.round(performance.now()-t);shots=0;taken=[];lie={x:0,z:0};ready();camSnap=true;$('loading').hidden=true;$('hud').hidden=false;say(h.name+'  •  Par '+h.par,2.4)},40)
}
let sayTill=0;function say(s,t=1.6){$('say').textContent=s;$('say').className='on';sayTill=time+t}
const names={tee:'Tee',fairway:'Fairway',fringe:'Fringe',green:'Green',rough:'Rough',bush:'In the bush',cane:'In the cane',sand:'Bunker'};
function hud(){
 const k=surface(h,lie.x,lie.z),d=dir();
 $('hole').innerHTML='';$('num').textContent=hole+1;$('hole').append(Object.assign(document.createElement('b'),{textContent:h.name}),Object.assign(document.createElement('small'),{textContent:'PAR '+h.par+'   •   SHOT '+(shots+1)}));
 $('dist').textContent=d<30?d.toFixed(1)+' m':Math.round(d)+' m';$('lie').textContent=names[k]||k;
 $('club').textContent=clubs[club].name;$('reach').textContent=club===7?'rolls to '+clubs[7].max+' m':Math.round(clubs[club].max*power(k,club))+' m';
 const w=Math.hypot(...h.wind);$('wind').textContent=(w*3.6).toFixed(0)+' km/h';
}
let pending=null;
function hit(miss){
 if(!['aim','needle','hit'].includes(state)||pending)return;
 pending={start:time,duration:club===7?.16:styles[selected][2],miss};
 state='strike';
}
function impact(miss){
 const shot=crewShot(club,aim,clamp(pull,.02,1),miss,surface(h,lie.x,lie.z));taken.push({from:{...lie},shot});
 trace={start:dir(),lie:surface(h,lie.x,lie.z),tree:'',height:0,miss,nearest:dir()};
 live=strike(h,lie,shot);shots++;state='fly';swing=time;trail=[];carryOver=0;
 club===7?tone(520,.08,300,'triangle',.18):(hiss(.09,2600,.5),tone(210,.13,70,'square',.1));
 if(club<6)burst(ball.x,ball.y+.1,-ball.z,6,3,surface(h,lie.x,lie.z)==='sand'?'#f7dea0':'#6fbf4a');
 if(club!==7)say(Math.abs(miss)<.09?'Pure!':Math.abs(miss)<.35?'Nice':miss<0?'Hooked it left':'Sliced it right',1.2);
 const g=save.ghosts[hole]?.[shots-1];if(g){ghost=strike(h,g.from,g.shot);ghostMesh.visible=true}
}
function ended(e){
 const p={x:live.x,z:live.z,y:live.y};live=null;if(e!=='cup')outcome(e,p);
 if(e==='cup'){
  state='done';cheer=time;tone(520,.12,780);setTimeout(()=>tone(780,.3,1180),120);burst(h.flag[0],height(h,...h.flag)+.4,-h.flag[1],60,7);
  card[hole]={shots,par:h.par};const old=save.ghosts[hole];if(!old||shots<old.length){save.ghosts[hole]=taken.slice();keep()}
  const v=shots-h.par;say(shots===1?'HOLE IN ONE!':v<=-2?'Eagle!':v===-1?'Birdie!':v===0?'Par':v===1?'Bogey':'In the hole',3);setTimeout(showCard,1700);return
 }
 if(e==='water'||e==='out'){if(e==='water'){hiss(.5,700,.5);burst(p.x,WATER+.2,-p.z,30,6,'#c9f6ff')}shots++;taken.push(null);say(e==='water'?(h.croc?'Croc’s got it. One shot penalty':'Splash. One shot penalty'):'Lost in the scrub. One shot penalty',2.4);setTimeout(ready,1100);state='wait';return}
 lie={x:p.x,z:p.z};const k=surface(h,lie.x,lie.z);if(k==='green')say('On the green');else if(k==='sand')say('Bunker');setTimeout(ready,450);state='wait'
}
function showCard(){
 const done=card.filter(Boolean),s=done.reduce((a,c)=>a+c.shots,0),p=done.reduce((a,c)=>a+c.par,0),last=hole===holes.length-1;
 $('hud').hidden=true;$('card').hidden=false;
 let best='';if(last&&done.length===holes.length){if(save.best==null||s<save.best){save.best=s;best='New best round!';keep()}else best='Best round '+save.best}
 $('title').textContent=last?'Round done':h.name;$('rows').replaceChildren(...holes.map((x,i)=>{const r=document.createElement('div');r.className='r'+(i===hole?' now':'');for(const t of [i+1+'   '+x.name,'Par '+x.par,card[i]?card[i].shots:'–']){const s=document.createElement('span');s.textContent=t;r.append(s)}return r}));
 $('sum').textContent=s+' shots, '+(s===p?'level par':Math.abs(s-p)+(s<p?' under':' over'))+(best?'   •   '+best:'')+(save.ghosts[hole]?'   •   Blue ball = your best':'');
 const line=chooseLine(shots===1?'ace':shots===8?'eight':shots<h.par?'great':shots===h.par?'par':'',last&&sandCount>=2?'holiday':'',last&&s>p+3?'roughRound':'',last?'round':'',shots===h.par+1?'bogey':shots>h.par+1?'tough':'');
 if(line)commentator.speak(line);
 $('cardLine').hidden=!line;$('cardLine').textContent=line?profile()[0]+'  •  '+line:'';
 $('next').textContent=last?'Play again':'Next hole'
}
$('next').onclick=()=>{wake();if(hole===holes.length-1){card=[];startHole(0)}else startHole(hole+1)};
$('again').onclick=()=>{wake();startHole(hole)};
$('up').onclick=()=>changeClub(-1);$('down').onclick=()=>changeClub(1);
function changeClub(d){if(state!=='aim')return;club=clamp(club+d,0,7);tone(700,.04,600);hud()}
$('look').onclick=()=>{if(state==='aim'||overview){overview=!overview;$('look').textContent=overview?'Back':'Look ahead'}};
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'Effects on':'Effects off'};
$('report').onclick=()=>{const a=frames.slice().sort((x,y)=>x-y),q=p=>a.length?Math.round(1000/a[Math.floor((a.length-1)*p)]):0,gl=view.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');
 const text='Acorn Air • 3D test\n'+[(/Android [\d.]+; ([^;)]+?)(?: Build|;|\))/.exec(navigator.userAgent)||[0,'Browser'])[1],x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL).slice(0,60):'',innerWidth+'x'+innerHeight+' @'+devicePixelRatio,'quality '+quality,'typical '+q(.5)+' fps','slowest 5% '+q(.95)+' fps','hole built in '+loadMs+' ms','scores '+card.filter(Boolean).map(c=>c.shots).join(',')].join(' | ');
 if(window.Fairways)Fairways.share(text);else if(navigator.share)navigator.share({text}).catch(()=>{});else prompt('Copy',text)};
// ---------- hands
let hand=null;const pad=$('view');
pad.onpointerdown=e=>{wake();if(!e.isPrimary)return;if(overview){$('look').onclick();return}
 if(state==='needle'){const miss=needle;state='hit';hit(miss);return}
 if(state!=='aim')return;try{pad.setPointerCapture(e.pointerId)}catch{}hand={x:e.clientX,y:e.clientY,aim}};
pad.onpointermove=e=>{if(!hand||!e.isPrimary||state!=='aim')return;const u=Math.min(innerWidth,innerHeight);
 const down=(e.clientY-hand.y)/Math.max(36,Math.min(u*.5,innerHeight-hand.y-18));pull=clamp(down,0,1);aim=hand.aim+(e.clientX-hand.x)/u*(club===7?.45:.75)*(pull>.05?.35:1);if(pull>.05&&!hand.locked){hand.locked=true;hand.x=e.clientX;hand.aim=aim}};
const lift=()=>{if(!hand)return;hand=null;if(state!=='aim')return;if(pull<.07){pull=0;return}if(club===7){hit(0)}else{state='needle';needleAt=time;hudHint()}};
pad.onpointerup=lift;pad.onpointercancel=()=>{if(hand&&state==='aim')pull=0;hand=null};
addEventListener('keydown',e=>{if(e.target===$('spin'))return;if(e.key===' '&&state==='needle'){hit(needle)}if(state==='aim'){if(e.key==='ArrowUp')changeClub(-1);if(e.key==='ArrowDown')changeClub(1)}});
function hudHint(){
 $('spin').hidden=state!=='aim'||club===7||overview||pull>.05;
 const s=overview?'':state==='needle'?'Tap when it’s in the middle':state==='aim'?pull>.05?Math.round(pull*100)+'%   •   Let go to '+(club===7?'putt':'swing'):shots===0&&hole===0?'Slide to aim • Pull down and release':club===7?'Pull down to putt':'':'';
 $('hint').textContent=s;$('hint').hidden=!s;$('meter').hidden=state!=='needle';$('power').hidden=!(state==='aim'&&pull>.05);$('fill').style.height=pull*100+'%';$('clubs').style.visibility=state==='aim'&&!overview&&pull<.05?'visible':'hidden'
}
// ---------- camera and drawing
let camSnap=true;const eye=new T.Vector3,look=new T.Vector3,wantE=new T.Vector3,wantL=new T.Vector3,M=new T.Matrix4,Q=new T.Quaternion;
function place(){blob.visible=true}
function camera(dt){
 const s=Math.sin(aim),c=Math.cos(aim),k=surface(h,lie.x,lie.z);let rate=5;
 if(overview&&cam.aspect<1){
  const a=Math.atan2(h.flag[0]-ball.x,h.flag[1]-ball.z),mx=(ball.x+h.flag[0])/2,mz=(ball.z+h.flag[1])/2;
  wantE.set(mx-2*Math.sin(a),Math.max(29,(dir()+16)/(.92*Math.tan(55*Math.PI/360))+7),-mz+2*Math.cos(a));wantL.set(mx,1,-mz);rate=5
 }
 else if(overview){const d=dir(),mx=mix(ball.x,h.flag[0],.55),mz=mix(ball.z,h.flag[1],.55);wantE.set(mx-s*d*.42,clamp(d*.5,14,150),-(mz-c*d*.42));wantL.set(mix(ball.x,h.flag[0],.72),0,-mix(ball.z,h.flag[1],.72));rate=3}
 else if(state==='fly'&&live){const v=Math.hypot(live.vx,live.vz)||1,age=time-swing,near=dir2(live)<30;const back=club===7?4.2:near?9:12,up=club===7?1.9:near?4.4:4.2;
  if(age<.44&&club!==7){wantL.set(ball.x+s*12,ball.y+1.4,-ball.z-c*12);rate=5}
  else{const ux=v>1?live.vx/v:s,uz=v>1?live.vz/v:c;wantE.set(live.x-ux*back,live.y+up,-(live.z-uz*back));wantL.set(live.x+ux*3,live.y,-(live.z+uz*3));rate=club===7?4:2.6}}
 else if(state==='aim'||state==='needle'||state==='strike'||state==='load'){
  if(cam.aspect<1){
   const putt=club===7,half=Math.tan(55*Math.PI/360),width=2*half*cam.aspect;
   const d=Math.max((putt?4.7:6.38)/width,(putt?3.86:5.45)/half),pitch=(putt?26:20)*Math.PI/180;
   const side=(putt?.174:.18)*d*width,back=d*Math.cos(pitch),up=d*Math.sin(pitch);
   const x=ball.x-c*side,z=ball.z+s*side;
   wantE.set(x-s*back,ball.y+up,-z+c*back);
   wantL.set(x,ball.y+up-back*Math.tan(pitch-Math.atan(.26*half)),-z)
  }else if(club===7&&k!=='bush'){const d=clamp(dir(),2,30);wantE.set(ball.x-s*(3.6+d*.12)+c*.25,ball.y+1.7+d*.07,-(ball.z-c*(3.6+d*.12)));wantL.set(ball.x+s*d*.55,ball.y+.1,-(ball.z+c*d*.55))}
  else{wantE.set(ball.x-s*8+c*.5,ball.y+4,-(ball.z-c*8-s*.5));wantL.set(ball.x+s*18,ball.y+1.2,-(ball.z+c*18))}rate=6}
 const floor=height(h,wantE.x,-wantE.z)+1.3;if(wantE.y<floor)wantE.y=floor;
 const t=camSnap?1:1-Math.exp(-rate*dt);eye.lerp(wantE,t);look.lerp(wantL,camSnap?1:1-Math.exp(-(rate+2)*dt));camSnap=false;cam.position.copy(eye);cam.lookAt(look);sky.position.copy(eye)
}
const dir2=p=>Math.hypot(h.flag[0]-p.x,h.flag[1]-p.z);
let shown='';
function preview(){
 const on=(state==='aim'||state==='needle')&&!overview,p=pull>.05?pull:club===7?0:1;ring.visible=beam.visible=on&&p>0&&club!==7;$('mark').hidden=!ring.visible;
 const key=[on,aim.toFixed(4),p.toFixed(3),club,lie.x,hole,selected,spin].join();if(key===shown)return;shown=key;let n=0;const pts=[];
 if(on&&p>0){
  const calm={...h,wind:selected===1?h.wind:[0,0]};let land=null;const b=strike(calm,lie,crewShot(club,aim,p,0,surface(h,lie.x,lie.z)));
  for(let i=0;i<4000;i++){const e=step(b,calm);if(i%(club===7?16:7)===0)pts.push([b.x,b.y+.05,b.z]);if(club===7?['rest','cup','out','water'].includes(e):e){land={x:b.x,y:Math.max(WATER,b.y),z:b.z};break}}
  const count=Math.min(60,Math.ceil(pts.length*(club===7?.62:.5)));for(;n<count;n++){const [x,y,z]=pts[n],d=Math.hypot(x-eye.x,y-eye.y,z+eye.z);const r=clamp(d*.006,.03,.7)*(1-.55*n/count);M.makeScale(r,r,r).setPosition(x,y,-z);dots.setMatrixAt(n,M)}
  if(land&&club!==7){const d=Math.hypot(land.x-lie.x,land.z-lie.z),r=clamp(d*.022,.8,4.2);ring.position.set(land.x,land.y+.25,-land.z);ring.scale.setScalar(r);beam.position.copy(ring.position);beam.scale.set(d*.012+.5,3+d*.045,d*.012+.5);ring.d=Math.round(d)}
 }
 for(let i=n;i<60;i++){M.makeScale(0,0,0);dots.setMatrixAt(i,M)}dots.instanceMatrix.needsUpdate=true
}
const V=new T.Vector3,ringAt=new T.Vector3;
function draw(dt){
 const b=live||ball,cd=Math.hypot(b.x-eye.x,b.y-eye.y,b.z+eye.z),r=clamp(cd*.075,1,9);
 ballMesh.position.set(b.x,b.y+.12*r,-b.z);ballMesh.scale.setScalar(r);ballMesh.visible=state!=='done';
 if(live){
  const rate=live.air?(-.48+live.rollSpin*.93):1;
  spinAxis.set(-live.vz*rate,live.air?-live.sideSpin*24:0,-live.vx*rate);
  const speed=spinAxis.length();
  if(speed>.001)ballMesh.rotateOnWorldAxis(spinAxis.normalize(),dt*Math.min(23,speed*3));
 }else ballMesh.rotation.set(.32,0,.27);
 const gy=Math.max(WATER+.02,height(h,b.x,b.z));blob.position.set(b.x,gy+.04,-b.z);blob.scale.setScalar(r*clamp(1.2-(b.y-gy)*.02,.5,1.2));blob.visible=state!=='done';
 if(ghost){ghostMesh.position.set(ghost.x,ghost.y+.12*r,-ghost.z);ghostMesh.scale.setScalar(clamp(Math.hypot(ghost.x-eye.x,ghost.y-eye.y,ghost.z+eye.z)*.07,1,9))}
 if(state==='fly'&&live&&club!==7){trail.push([b.x,b.y+.1,b.z]);if(trail.length>40)trail.shift()}else if(trail.length)trail.shift();
 for(let i=0;i<40;i++){const p=trail[i];if(p){const d=Math.hypot(p[0]-eye.x,p[1]-eye.y,p[2]+eye.z),s=d*.0065*i/trail.length;M.makeScale(s,s,s).setPosition(p[0],p[1],-p[2])}else M.makeScale(0,0,0);tail.setMatrixAt(i,M)}tail.instanceMatrix.needsUpdate=true;
 drawPlayer();
 const fd=dir2(b),fs=clamp(Math.hypot(h.flag[0]-eye.x,h.flag[1]+eye.z)/42,.85,4.4);flag.scale.setScalar(fs);flag.rotation.y=Math.atan2(-h.wind[1],h.wind[0])*-1+Math.sin(time*5)*.12;flag.visible=!(club===7&&fd<2.2&&state==='fly');
 for(const p of sparks){if(p.left<=0)continue;p.left-=dt;p.v.y-=9*dt;p.position.addScaledVector(p.v,dt);p.rotation.x+=dt*9;p.rotation.y+=dt*7;if(p.left<=0)p.visible=false}
 if(world?.croc){world.croc.position.x=h.croc[0]+Math.sin(time*.25)*11;world.croc.rotation.y=Math.cos(time*.25)>0?Math.PI/2:-Math.PI/2;world.croc.position.y=WATER+.12+Math.sin(time*1.4)*.05}
 if(world?.train){const z=(time*9)%330;world.train.position.set(133,height(h,133,z)+.2,-z)}
 if(!$('mark').hidden){V.copy(ring.position);V.y+=beam.scale.y;V.project(cam);ringAt.copy(V);const ok=V.z<1&&Math.abs(V.x)<.97;$('mark').style.opacity=ok?1:0;$('mark').style.transform='translate(-50%,-100%) translate('+(V.x*.5+.5)*innerWidth+'px,'+(-V.y*.5+.5)*innerHeight+'px)';$('mark').textContent=ring.d+' m'}
 V.set(h.flag[0],flag.position.y+3.4*fs,-h.flag[1]).project(cam);const near=!$('mark').hidden&&Math.hypot((V.x-ringAt.x)*innerWidth/2,(V.y-ringAt.y)*innerHeight/2)<46;
 if(near)$('mark').textContent=ring.d+' m  •  flag '+Math.round(fd)+' m';const pin=!near&&state==='aim'&&V.z<1&&Math.abs(V.x)<.97&&!overview&&club!==7;$('pin').hidden=!pin;if(pin){$('pin').style.transform='translate(-50%,-100%) translate('+(V.x*.5+.5)*innerWidth+'px,'+(-V.y*.5+.5)*innerHeight+'px)';$('pin').textContent=Math.round(fd)+' m'}
 $('arrow').style.transform='rotate('+(Math.atan2(h.wind[0],h.wind[1])-aim)+'rad)';
 if(state==='needle'){needle=Math.sin((time-needleAt)*3.3*profile()[8]-Math.PI/2);$('pinpoint').style.left=50+needle*48+'%'}
 if(time>sayTill)$('say').className='';hudHint();talkFrame(dt)
}
let quality=1,last=0,slowFor=0;
function resize(){const w=innerWidth,H=innerHeight;view.setPixelRatio(Math.min(2,devicePixelRatio||1)*quality);view.setSize(w,H,false);cam.aspect=w/H;cam.fov=w<H?55:50;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
function tick(dt){// one slice of game time
 time+=dt;
 if(state==='strike'&&pending&&time-pending.start>=pending.duration){
  const {miss}=pending;pending=null;impact(miss);return
 }
 if(live){carryOver+=dt;while(carryOver>=DT&&live){carryOver-=DT;const e=step(live,h,wood);
   if(trace){
    if(e==='wood'||e==='leaves')trace.tree=e==='wood'?'wood':'tree';
    trace.nearest=Math.min(trace.nearest,dir2(live));
    trace.height=Math.max(trace.height,live.y-ball.y)
   }
   if(ghost){const g=step(ghost,h,wood);if(['rest','cup','water','out'].includes(g)){ghost=null;ghostMesh.visible=g==='rest'}}
   if(e==='bounce'&&Math.abs(live.vy)>1)tone(150,.07,70,'sine',.12);if(e==='sand'){hiss(.15,900,.35);burst(live.x,live.y,-live.z,12,3,'#f7dea0')}if(e==='leaves'){hiss(.3,3200,.3);burst(live.x,live.y,-live.z,14,3,'#4fa050');say('Leaves!')}if(e==='wood'){tone(300,.1,160,'square',.16);say('Tonk!')}
   if(['rest','cup','water','out'].includes(e)){ended(e);break}}}
}
function frame(ms){

 if(document.getElementById("crewPanel")?.hidden===false && state==="aim"){last=0;requestAnimationFrame(frame);return}
 const dt=last?Math.min(.05,(ms-last)/1000):0;if(last&&state!=='load'&&!document.hidden){frames.push(ms-last);if(frames.length>1800)frames.shift();
  // drop the sharpness, not the game, on a slow phone
  slowFor=ms-last>26?slowFor+1:Math.max(0,slowFor-1.5);if(slowFor>50&&quality>.5){quality=Math.max(.5,quality-.17);slowFor=0;resize()}}
 last=ms;if(state!=='load'){tick(dt);camera(dt);preview();draw(dt)}view.render(scene,cam);requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)ac?.suspend()});
window.golf={illustrate,sheets,commentator,book,modes,setMode,get audience(){return audience},T,makeSquirrel,crew,get selected(){return selected},selectCrew(i){if(state!=='aim'||!Number.isInteger(i)||i<0||i>5)return;selected=i;hud()},get s(){return {state,hole,shots,club,aim,pull,lie,ball,card,loadMs,quality,needle,live:!!live,taken}},startHole,tick,hit,set(o){if(o.lie){lie=o.lie;ready();camSnap=true}if(o.aim!=null)aim=o.aim;if(o.pull!=null)pull=o.pull;if(o.club!=null)club=o.club},snap(){camSnap=true},holes,surface,run,suggest,trees,look:()=>$('look').onclick()};
resize();startHole(0);requestAnimationFrame(frame);
