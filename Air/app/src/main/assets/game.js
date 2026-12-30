'use strict';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const crews=['Pip','Chatter','Vix','Shadow','Dash','Professor','Ranger','Rescue'];
const ink='#103b42',deep='#082e37',cream='#fffae5',honey='#ffcc4d',mint='#82efd3',red='#fc5841';
const art={},images={hills:'hills.png',golfer:'golfer.png'};
crews.forEach(n=>images[n]='ss_'+n.toLowerCase()+'.webp');
let scale,ox,oy,W,H,rot=false,targets=[],time=0,last=0,carry=0,mode='title',previous='';
let hole=0,h,p,lie,shots=0,records=[],mask=0,hero=0,drag=null,flight=false,flair=[],trail=[],message='',until=0;
let best=0,saved=null,sound=true,audio,showHelp=true;
try{
 let d=JSON.parse(localStorage.getItem('acorn-1'))||{};
 best=d.best||0;saved=d.saved||null;hero=d.hero||0;sound=d.sound!==false;
}catch(e){}
function store(){try{localStorage.setItem('acorn-1',JSON.stringify({best,saved,hero,sound}))}catch(e){}}
function saveLie(){
 saved={hole,records:records.slice(),shots,mask,x:lie.x,y:lie.y};store()
}
function resize(){
 rot=innerWidth<innerHeight;
 const width=rot?innerHeight:innerWidth,height=rot?innerWidth:innerHeight;
 scale=Math.min(width/1200,height/600);
 const d=Math.min(2,devicePixelRatio||1,2200/Math.max(width,height));
 canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);
 W=width/scale;H=height/scale;ox=(W-1200)/2;oy=(H-600)/2;
 ctx.setTransform(scale*d,0,0,scale*d,ox*scale*d,oy*scale*d);
 if(rot)ctx.setTransform(0,scale*d,-scale*d,0,(height-oy*scale)*d,ox*scale*d);
 drag=null
}
addEventListener('resize',resize);resize();
function wake(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch(e){}}
function fx(freq,duration=.12,end=freq*.5,type='sine'){
 if(!sound||!audio)return;
 const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 a.type=type;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 a.connect(g);g.connect(audio.destination);a.start(t);a.stop(t+duration)
}
function shape(col){ctx.fillStyle=col;ctx.fill()}
function box(x,y,w,h,r,col,stroke='',lw=2){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();shape(col);
 if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
}
function oval(x,y,r,s,col){ctx.beginPath();ctx.ellipse(x,y,r,s,0,0,Math.PI*2);shape(col)}
function line(x,y,X,Y,col,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
function txt(text,x,y,size,col=cream,align='center',outline=0,edge=ink){
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='700 '+size+'px N,sans-serif';
 if(outline){ctx.strokeStyle=edge;ctx.lineWidth=outline;ctx.strokeText(text,x,y)}
 ctx.fillStyle=col;ctx.fillText(text,x,y)
}
function img(name,x,y,w){ctx.drawImage(art[name],x-w/2,y-w/2,w,w)}
function tap(x,y,w,h,fn){targets.push({x,y,w,h,fn})}
function button(x,y,w,text,fn,col=honey){
 box(x,y+6,w,68,30,deep);box(x,y,w,68,30,col,deep,4);
 box(x+20,y+5,w-40,4,2,'#ffffff77');txt(text,x+w/2,y+35,28,ink,'center',.9,ink);tap(x,y,w,73,fn)
}
function disk(x,y,icon,fn){
 oval(x,y+4,33,33,deep);oval(x,y,32,32,cream);oval(x,y,28,28,ink);
 if(icon==='pause'){for(let a of [-9,3])box(x+a,y-11,6,22,2,cream)}
 if(icon==='sound'){
  box(x-15,y-5,11,11,2,cream);ctx.beginPath();ctx.moveTo(x-10,y-4);ctx.lineTo(x-2,y-12);ctx.lineTo(x-2,y+12);ctx.lineTo(x-10,y+4);shape(cream);
  if(sound){for(const r of [8,14]){ctx.beginPath();ctx.arc(x-1,y,r,-.83,.83);ctx.strokeStyle=mint;ctx.lineWidth=3;ctx.stroke()}}
  else {line(x+4,y-5,x+13,y+5,red,3);line(x+4,y+5,x+13,y-5,red,3)}
 }else if(icon!=='pause')txt(icon,x,y+2,30);
 tap(x-36,y-36,72,72,fn)
}
function nut(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(.32);
 line(0,-8,3,-20,ink,5);oval(0,3,13,16,ink);oval(0,3,10,13,'#ffb720');oval(-4,4,3,6,'#ffed92');
 box(-16,-13,32,13,6,'#ba6024',ink,3);line(-10,-9,7,-9,'#ffad57',2);ctx.restore()
}
function sky(){
 const a=art.hills,r=Math.max(W/a.width,H/a.height);
 ctx.drawImage(a,600-r*a.width/2,300-r*a.height/2,r*a.width,r*a.height);
 if(hole>=3&&mode!=='title'&&mode!=='crew'){
   ctx.fillStyle=hole>=6?'rgba(52,41,137,.24)':'rgba(251,111,27,.12)';ctx.fillRect(-ox,-oy,W,H)
 }
 for(let j=0;j<14;j++){
  let x=(j*327+time*(7+j%4))%(W+50)-ox;
  oval(x,95+j*29+Math.sin(time+j)*14,2,2,'#fffdd89c')
 }
}
function grass(l,r,y){
 const w=r-l;
 box(l,y+15,w,H+100,28,'#502f2b',deep,5);
 box(l+6,y+19,w-12,H+100,22,'#965430');
 ctx.save();ctx.beginPath();ctx.rect(l+9,y+23,w-18,H);ctx.clip();
 for(let j=0;j<130;j++){
  let x=l+((j*153.43)%(w-5)),z=y+37+(j*71%280);
  oval(x,z,6+j%18,4+j%8,j%2?'#77442e':'#ac6939')
 }
 ctx.restore();
 for(let j=0;j<w-15;j+=15)oval(l+12+j,y+20,14,14+7*Math.sin(j*1.8),'#38602b');
 box(l-3,y-2,w+6,29,14,'#5fba31',ink,3);box(l-1,y-2,w+2,13,7,'#b5ee49');
 line(l+12,y+1,r-12,y+1,'#edff94',5);
 for(let j=18;j<w-18;j+=23){
  const x=l+j;
  if(Math.abs(x-180)<64||(h&&Math.abs(x-h.flag)<75)||h&&h.pads.some(a=>Math.abs(x-a[0])<50))continue;
  line(x,y,x-5,y-7,'#61ad2c',3);line(x,y,x+4,y-9,'#388233',3);
  if(j%3===0){oval(x+3,y-11,5,5,j%2?'#ffdb45':'#fff9d9');oval(x+3,y-11,2,2,'#ef713b')}
 }
}
function pond(){
 ctx.fillStyle='#147e8b';ctx.fillRect(-ox,518,W,H);
 for(let j=-ox-20;j<W;j+=34)oval(j,523+Math.sin(time*3+j)*3,24,10,'#52dadd');
 for(let j=0;j<45;j++){const x=(j*91-time*22+5000)%W-ox;line(x,536+j%8*9,x+19,536+j%8*9,'#7ef9e799',3)}
}
function flag(){
 const x=h.flag,y=h.green;
 line(x,y-120,x,y,ink,8);line(x,y-121,x,y,cream,4);oval(x,y-123,6,6,honey);
 ctx.beginPath();ctx.moveTo(x+3,y-120);ctx.lineTo(x+72,y-99+Math.sin(time*4)*4);ctx.lineTo(x+3,y-74);ctx.closePath();shape(red);ctx.strokeStyle='#982f29';ctx.lineWidth=2;ctx.stroke();txt(hole+1,x+22,y-97,23);
 oval(x,y,42,11,'#e0ff70');oval(x,y,38,9,'#194433');oval(x,y+2,32,6,'#10252b')
}
function pod(x,y,r,who){
 oval(x,y,r+4,r+4,deep);oval(x,y,r+1,r+1,honey);oval(x,y,r-3,r-3,'#246a65');
 img(who,x,y-1,r*1.84);oval(x-r*.56,y-r*.62,r*.19,r*.1,'#fff9')
}
function scenery(){
 pond();
 for(const [l,r,y] of h.land)grass(l<0?-ox-80:l,r>1200?1200+ox+80:r,y);
 flag();
 for(const [x,y] of h.pads){
  box(x-11,y-20,22,25,10,cream,ink,3);oval(x,y-16,40,15,ink);oval(x,y-18,38,13,red);
  for(let k=-1;k<=1;k++)oval(x+k*20,y-21,5,4,cream)
 }
 h.nuts.forEach(([x,y],i)=>{
  if(mask>>i&1)return;
  y+=Math.sin(time*3+i)*4;
  oval(x,y,27,27,'#ffed8a4d');oval(x,y,21,21,'#fff2b4aa');nut(x,y,1);
  const k=3+Math.sin(time*4+i)*2;line(x+17-k,y-19,x+17+k,y-19,cream,2);line(x+17,y-19-k,x+17,y-19+k,cream,2)
 });
}
function count(n){return (n&1)+((n>>1)&1)+((n>>2)&1)}
function total(key){return records.reduce((x,r)=>x+r[key],0)}
function setHole(i,resume){
 hole=i;h=holes[i];p=tee(h);mask=shots=0;
 if(resume){p.x=resume.x;p.y=resume.y;mask=resume.mask;shots=resume.shots}
 lie={...p};flight=false;drag=null;message='';flair=[];trail=[];mode='play';saveLie()
}
function start(resume){
 const d=resume?saved:null;
 records=d?d.records.slice():[];showHelp=!d;
 setHole(d?d.hole:0,d)
}
function say(word){message=word;until=time+1.35}
function burst(x,y,color,n){
 for(let j=0;j<n;j++)flair.push({x,y,v:(Math.random()-.5)*410,u:-100-Math.random()*310,t:.4+Math.random()*.55,c:color||[red,honey,cream,mint][j%4]})
}
function confetti(dt){
 for(let z of flair){z.u+=700*dt;z.x+=z.v*dt;z.y+=z.u*dt;z.t-=dt;oval(z.x,z.y,4,6,z.c)}
 flair=flair.filter(z=>z.t>0)
}
function shoot(dx,dy){
 if(flight||mode!=='play')return;
 let f=Math.min(4.6,1050/Math.hypot(dx,dy));p={...lie,vx:dx*f,vy:Math.min(-40,dy*f),braked:false};
 shots++;flight=true;showHelp=false;trail=[];saveLie();fx(450,.19,95);burst(p.x,p.y,honey,9)
}
function advance(){
 if(!flight||mode!=='play')return;
 let event=step(p,h);
 h.nuts.forEach(([x,y],j)=>{
  if(!(mask>>j&1)&&Math.hypot(x-p.x,y-p.y)<46){
   mask|=1<<j;burst(x,y,honey,12);fx(850,.15,1450)
  }
 });
 if(event==='cup'){
  records.push({shots,nuts:count(mask)});flight=false;mode='scored';burst(p.x,p.y,null,60);fx(220,.43,1290);
  if(hole===8){
   const score=points();best=Math.max(score,best);saved=null;store()
  }else{const t=tee(holes[hole+1]);saved={hole:hole+1,x:t.x,y:t.y,shots:0,mask:0,records:records.slice()};store()}
 }else if(event==='lost'){
  flight=false;burst(Math.min(1180,Math.max(20,p.x)),520,'#9ffafa',20);p={...lie};say('Back to your lie!');saveLie();fx(190,.35,50)
 }else if(event==='rest'){
  flight=false;p.braked=false;lie={...p};saveLie();fx(160)
 }else if(event==='spring'){say('Boing!');fx(140,.3,790)}
 else if(event==='bounce')fx(220,.09,80)
}
function points(){return records.reduce((sum,r,i)=>sum+Math.max(10,150+30*(holes[i].par-r.shots))+r.nuts*40,0)}
function soundToggle(){sound=!sound;store();if(sound)fx(730)}
function title(){
 h=null;grass(-ox-65,600,493);grass(730,1250+ox,546);
 oval(325,491,206,19,'#102e3a55');img('golfer',318,284+Math.sin(time*2)*3,467);
 pod(556,459,30,crews[hero]);
 ctx.save();ctx.translate(830,208);ctx.rotate(-.065);
 for(const [word,y,size,color] of [['ACORN',-51,120,cream],['AIR',56,151,honey]]){
  txt(word,0,y+11,size,deep,'center',24,deep);txt(word,0,y,size,color,'center',20,ink);txt(word,0,y,size,color,'center',4,color)
 }
 for(let s of [-1,1])for(let j=0;j<3;j++)line(s*(150+8*j),30+18*j,s*(217-10*j),30+18*j,cream,8);
 ctx.restore();
 box(684,334,292,43,21,ink);txt('S Q U I R R E L   G O L F',830,357,19,mint);
 button(662,397,336,saved?'Resume round':'Play  •  9 holes',()=>start(!!saved));
 button(676,485,308,'Crew   /   '+crews[hero],()=>{mode='crew'},cream);
 if(best){box(69,35,220,47,22,ink);nut(100,58,.8);txt('Best   '+best,187,60,23)}
 disk(1127,64,'sound',soundToggle);disk(1045,64,'?',()=>{previous='title';mode='help'});
 if(saved){box(78,514,225,57,27,ink);txt('Start fresh',190,544,23);tap(78,514,225,57,()=>{mode='confirm'})}
}
function crew(){
 box(128,47,944,507,46,deep,cream,4);
 txt('Choose your flyer',600,107,43,honey);
 crews.forEach((name,i)=>{
  const x=266+i%4*222,y=225+Math.floor(i/4)*182;
  box(x-98,y-82,196,163,26,i===hero?'#296a58':'#154751',i===hero?honey:'#34727a',i===hero?5:2);
  img(name,x,y-18+Math.sin(time*3+i)*3,112);txt(name,x,y+55,24,i===hero?honey:cream);
  tap(x-98,y-82,196,164,()=>{hero=i;store();mode='title'})
 });
 txt('Pick a squirrel to take to the tee',600,521,19,mint);
 disk(1090,62,'×',()=>mode='title')
}
function aim(){
 if(!drag)return;
 const f=Math.min(4.6,1050/Math.max(1,Math.hypot(drag.dx,drag.dy)));
 const probe={...lie,vx:drag.dx*f,vy:Math.min(-40,drag.dy*f)};
 for(let j=0;j<160;j++){
  const e=step(probe,h);if(e)break;
  if(j%6===0&&j>3){oval(probe.x,probe.y,6,6,'#0c384977');oval(probe.x,probe.y,4,4,cream)}
 }
 const x=drag.x,y=drag.y,len=Math.min(228,Math.hypot(drag.dx,drag.dy)),theta=Math.atan2(drag.dy,drag.dx);
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);line(0,0,len,0,deep,10);line(0,0,len,0,honey,6);
 for(const s of [-1,1])line(len,0,len-14,s*10,honey,6);
 ctx.restore();oval(x,y,10,10,cream);
 box(427,510,346,62,30,ink);txt('Power',491,542,22);box(545,530,190,20,10,deep);
 if(len>6)box(545,530,len/228*190,20,Math.min(10,len/3),honey)
}
function hud(){
 box(53,30,328,76,30,deep,cream,3);oval(94,68,29,29,honey);txt(hole+1,94,70,33,ink);
 txt(h.name,139,56,25,cream,'left');txt('PAR '+h.par+'    /    SHOTS '+shots,140,85,17,mint,'left');
 box(489,35,222,59,29,deep,cream,3);txt(h.wind===0?'Calm':('Wind   '+(h.wind>0?'→  ':'←  ')+Math.abs(h.wind/10).toFixed(1)),600,66,23);
 box(866,34,178,62,31,deep,cream,3);
 for(let i=0;i<3;i++){let x=905+i*49;ctx.globalAlpha=mask>>i&1?1:.33;nut(x,65,1.05);ctx.globalAlpha=1}
 disk(1119,65,'pause',pause);
 if(time<until&&message)txt(message,600,144,32,cream,'center',8);
 if(flight){
  if(!p.braked){box(415,511,370,60,28,ink,cream,3);txt('Tap anywhere to brake',600,543,25,honey)}
  else{box(477,516,246,50,23,ink);txt('Tail brake!',600,541,23,mint)}
 }else if(!drag){
  const tutorial=showHelp||shots===0&&hole===0;
  const s=tutorial?'Drag up and right anywhere  •  Release to fly':hole===2&&shots===0?'Red mushrooms give you a boost':'Drag towards the flag to shoot';
  box(600-s.length*6.4-24,515,s.length*12.8+48,54,26,deep);txt(s,600,543,22,cream)
 }
}
function play(){
 scenery();
 if(mode!=='scored'&&mode!=='final'){
  if(shots===0&&!flight){img('golfer',86,h.land[0][2]-63,133)}
  if(flight){
   if(mode==='play'){trail.push([p.x,p.y]);if(trail.length>13)trail.shift()}
   trail.forEach(([x,y],i)=>oval(x,y,2+i,2+i,'#fff4bf85'))
  }else oval(p.x,p.y+R,31,6,'#13362866');
  if(p.y<0)txt('▲',p.x,19,24,honey,'center',5);
  else{
   if(p.braked&&flight){for(let s of [-1,1]){line(p.x,p.y,p.x+s*34,p.y-40,cream,2);oval(p.x+14*s,p.y-40,24,10,mint)}}
   pod(p.x,p.y-(flight?0:5+Math.sin(time*3)*2),flight?25:30,crews[hero])
  }
  if(mode==='play'){aim();hud()}
 }
}
function panel(){
 targets=[];ctx.fillStyle='#05252ea8';ctx.fillRect(-ox,-oy,W,H);
 box(267,54,666,494,43,ink,cream,4)
}
function modal(){
 panel();
 if(mode==='pause'){
  txt('Round paused',600,120,40,cream);txt(h.name+'   •   Hole '+(hole+1)+' of 9',600,166,24,mint);
  button(410,205,380,'Resume',unpause);
  button(410,298,380,'How to play',()=>{previous='pause';mode='help'},cream);
  button(410,391,380,'Save & exit',()=>{mode='title';flight=false},mint);
  txt('Exit returns to the last lie. Shots still count.',600,504,19);
  disk(868,118,'sound',soundToggle)
 }else if(mode==='help'){
  txt('Flight school',600,120,43,honey);
  ['Drag in the direction you want to fly.','A longer drag adds power. Watch the wind.','Release to shoot. Tap once in flight to brake.','Land in the cup. Red mushrooms bounce you.','Each acorn adds 40 points. Save shots for more.','Water returns you to your previous lie.'].forEach((t,j)=>txt(t,600,189+39*j,23,cream));
  button(453,434,294,'Got it',()=>mode=previous)
 }else if(mode==='confirm'){
  txt('Start a new round?',600,170,40);txt('This replaces your saved round.',600,234,25,mint);
  button(420,294,360,'Start fresh',()=>start(false));
  button(420,388,360,'Keep playing',()=>start(true),cream)
 }else if(mode==='scored'){
  const delta=shots-h.par;
  txt(shots===1?'Hole in one!':delta===-2?"Eagle!":delta<0?'Birdie!':delta===0?'Par!':'In the cup!',600,120,50,honey);
  img(crews[hero],600,237,155);
  txt(shots+' shot'+(shots===1?'':'s')+'   •   '+count(mask)+'/3 acorns',600,347,28);
  txt('Round score   '+points(),600,393,22,mint);
  button(405,434,390,hole===8?'See scorecard':'Next hole   ›',()=>{if(hole===8)mode='final';else setHole(hole+1)})
 }else if(mode==='final'){
  txt('Highlands Cup',600,120,44,honey);txt(points()+' points   •   Best '+best,600,181,28);
  txt(total('shots')+' shots    /    '+total('nuts')+' of 27 acorns',600,225,22,mint);
  records.forEach((s,j)=>{const x=347+j*63;txt(j+1,x,292,20,mint);oval(x,340,26,26,s.shots<=holes[j].par?honey:cream);txt(s.shots,x,341,25,ink)});
  txt('Gold = par or better',600,392,19);
  button(425,433,350,'Back to clubhouse',()=>{mode='title';hole=0})
 }
}
function pause(){if(mode==='play'){drag=null;mode='pause'}}
function unpause(){mode='play';last=0}
window.suspendGame=()=>{pause();if(audio)audio.suspend()};
window.gameBack=()=>{
 if(mode==='title')return false;
 if(mode==='play')pause();else if(mode==='pause')unpause();else if(mode==='help')mode=previous;else mode='title';return true
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.suspendGame()});
function pos(e){return rot?[e.clientY/scale-ox,(innerWidth-e.clientX)/scale-oy]:[e.clientX/scale-ox,e.clientY/scale-oy]}
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 wake();canvas.setPointerCapture(e.pointerId);
 const [x,y]=pos(e);
 let target=targets.slice().reverse().find(t=>x>=t.x&&y>=t.y&&x<t.x+t.w&&y<t.y+t.h);
 if(target){targets=[];target.fn();fx(510,.075,350);return}
 if(mode!=='play')return;
 if(flight){if(brake(p))fx(550,.2,140);return}
 drag={x,y,dx:0,dy:0}
};
canvas.onpointermove=e=>{if(drag&&e.isPrimary){let [x,y]=pos(e);drag.dx=x-drag.x;drag.dy=Math.min(0,y-drag.y)}};
canvas.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 canvas.onpointermove(e);if(Math.hypot(drag.dx,drag.dy)>10)shoot(drag.dx,drag.dy);drag=null
};
canvas.onpointercancel=()=>drag=null;
addEventListener('keydown',e=>{if(e.key==='Escape')window.gameBack()});
function frame(ms){
 const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;time+=dt;
 carry+=dt;while(carry>=DT){advance();carry-=DT}
 targets=[];sky();
 if(mode==='title')title();else if(mode==='crew')crew();
 else{if(mode!=='confirm'&&!(mode==='help'&&previous==='title'))play();if(mode!=='play')modal()}
 if(mode==='scored'||mode==='play')confetti(dt);
 requestAnimationFrame(frame)
}
Promise.all([document.fonts.load('700 24px N'),...Object.entries(images).map(([key,src])=>new Promise((ok,no)=>{
 const a=new Image();art[key]=a;a.onload=ok;a.onerror=no;a.src=src
}))]).then(()=>{document.querySelector('#loading').remove();requestAnimationFrame(frame)}).catch(()=>document.querySelector('#loading').textContent='Artwork unavailable. Please reopen the game.');
