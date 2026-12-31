// The course and the flight of the ball. No graphics here, so a server or a second phone can replay a shot.
// Metres. x is right, z is towards the flag, y is up.
export const DT=1/120,WATER=-.6,CUP=.34;
const S=Math.sin,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const holes=[
 {name:'Barron Bend',par:4,wind:[2.2,-1.5],path:[[0,0],[0,120],[14,190],[52,262],[70,318]],wide:17,
  green:{x:70,z:318,r:13,tilt:[.012,-.02]},flag:[73,322],sand:[[52,310,6,9],[88,322,6,8],[-20,196,8,13],[34,196,7,10]],water:[[-46,120,22,60]],cane:[[60,60,130,190]]},
 {name:'Croc Creek',par:3,wind:[-3.4,.8],path:[[0,0],[4,60],[8,148]],wide:11,
  green:{x:8,z:148,r:14,tilt:[-.022,-.012]},flag:[3,151],sand:[[-9,140,5,8],[24,152,5,9]],water:[[0,82,95,26],[40,120,18,30]],croc:[-6,84],cane:[]},
 {name:'Cane Train',par:5,wind:[1.2,3.6],path:[[0,0],[-6,140],[-34,240],[-30,330],[10,410],[18,452]],wide:18,
  green:{x:18,z:452,r:13,tilt:[.018,.014]},flag:[22,448],sand:[[2,446,6,9],[33,440,6,8],[-10,226,8,12],[-54,300,8,14]],water:[[14,356,34,17]],cane:[[34,40,130,300],[-150,30,-52,190]]}
];
function nearPath(h,x,z){
 let best=1e9;
 for(let i=1;i<h.path.length;i++){
  const [ax,az]=h.path[i-1],[bx,bz]=h.path[i],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  const d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<best)best=d
 }
 return best
}
const oval=(e,x,z)=>Math.hypot((x-e[0])/e[2],(z-e[1])/e[3]);
const wobble=(x,z)=>.07*S(x*.21+z*.13)+.05*S(z*.31-x*.17);
export function surface(h,x,z){
 const g=Math.hypot(x-h.green.x,z-h.green.z)/h.green.r+wobble(x,z)*.7;
 if(g<1)return 'green';
 for(const s of h.sand)if(oval(s,x,z)+wobble(x,z)<1)return 'sand';
 for(const w of h.water)if(oval(w,x,z)+wobble(x,z)<1)return 'water';
 if(Math.abs(x)<4&&Math.abs(z)<5)return 'tee';
 if(g<1.32)return 'fringe';
 const d=nearPath(h,x,z)+3*S(z*.045)+S(z*.13+x*.1);
 if(d<h.wide&&z>38-h.wide)return 'fairway';
 for(const [a,b,c,e] of h.cane)if(x>a&&x<c&&z>b&&z<e)return 'cane';
 return d<h.wide*1.9?'rough':'bush'
}
export function height(h,x,z){
 const d=nearPath(h,x,z),wild=smooth(h.wide,h.wide*3.4,d);
 let y=1.5+.45*S(x*.045+1)*S(z*.032)+.35*S(z*.057+x*.02)+wild*(2.6+2.4*S(x*.03+z*.021)+1.5*S(z*.05-x*.043));
 const flat=smooth(12,4,Math.hypot(x,z));y+=(1.7-y)*flat;
 const g=h.green,gd=Math.hypot(x-g.x,z-g.z);
 y+=(2.2+(x-g.x)*g.tilt[0]+(z-g.z)*g.tilt[1]+.1*S((x-g.x)*.35)*S((z-g.z)*.3)-y)*smooth(g.r*2.3,g.r*1.15,gd);
 for(const s of h.sand)y-=.75*smooth(1.12,.5,oval(s,x,z)+wobble(x,z));
 for(const w of h.water)y+=(-2-y)*smooth(1.22,.9,oval(w,x,z)+wobble(x,z));
 return y
}
export function slope(h,x,z){const e=.25;return [(height(h,x+e,z)-height(h,x-e,z))/(2*e),(height(h,x,z+e)-height(h,x,z-e))/(2*e)]}
export const clubs=[
 {name:'Driver',max:215,loft:15},{name:'3 wood',max:185,loft:19},{name:'5 iron',max:155,loft:25},{name:'7 iron',max:130,loft:31},
 {name:'9 iron',max:105,loft:39},{name:'Wedge',max:75,loft:50},{name:'Chip',max:32,loft:34},{name:'Putter',max:26,loft:0}
];
const DRAG=.0021;
function carry(v,loft){
 let y=0,d=0,a=loft*Math.PI/180,vx=v*Math.cos(a),vy=v*Math.sin(a);
 do{const k=DRAG*Math.hypot(vx,vy)*DT;vx-=vx*k;vy-=vy*k+9.81*DT;d+=vx*DT;y+=vy*DT}while(y>0);
 return d
}
const speeds=new Map();
export function speedFor(club,power){
 const c=clubs[club],want=Math.max(1.5,c.max*power),key=club+' '+Math.round(want*4);
 if(!c.loft)return Math.sqrt(2*1.55*Math.max(.4,c.max*power));
 if(speeds.has(key))return speeds.get(key);
 let a=1,b=95;for(let i=0;i<26;i++){const m=(a+b)/2;if(carry(m,c.loft)<want)a=m;else b=m}
 speeds.set(key,a);return a
}
// Trees are placed by a fixed recipe, so every phone grows the same ones.
export function trees(h,index){
 const out=[];let s=index*7919+17;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 const end=h.green.z+46;
 for(let i=0;i<1500&&out.length<300;i++){
  const x=-125+rnd()*250,z=-30+rnd()*(end+30),d=nearPath(h,x,z);
  if(d<h.wide*1.75+4||Math.hypot(x-h.green.x,z-h.green.z)<h.green.r+9||surface(h,x,z)!=='bush'&&surface(h,x,z)!=='rough'||z<14&&Math.abs(x)<16)continue;
  if(height(h,x,z)<.4||out.some(t=>Math.hypot(t.x-x,t.z-z)<4.5))continue;
  const tall=6+rnd()*6;out.push({x,z,y:height(h,x,z),tall,r:tall*.27+rnd(),kind:rnd()<.22?1:0,turn:rnd()*6})
 }
 return out
}
const lie={tee:1,fairway:1,fringe:.97,green:1,rough:.8,bush:.62,cane:.6,sand:.62,water:1};
export const power=(kind,club)=>club===7||kind==='sand'&&club>=5?1:lie[kind];
export function strike(h,from,shot){
 // shot: {club, aim, power 0..1, miss -1..1}
 const kind=surface(h,from.x,from.z),c=clubs[shot.club],v=speedFor(shot.club,shot.power*power(kind,shot.club));
 const rollSpin=c.loft?clamp(shot.rollSpin??0,-1,1):0,sideSpin=c.loft?clamp(shot.sideSpin??0,-1,1):0;
 const a=c.loft*Math.PI/180,go=shot.aim+(c.loft?shot.miss*.035:shot.miss*.02);
 return {x:from.x,z:from.z,y:height(h,from.x,from.z)+.02,vx:Math.sin(go)*v*Math.cos(a),vz:Math.cos(go)*v*Math.cos(a),vy:v*Math.sin(a),
  rollSpin,sideSpin,windFactor:shot.windFactor??1,curl:c.loft?(shot.miss*7.5+sideSpin*1.85)*(c.max/215)*(shot.curveFactor??1):0,air:!!c.loft,hit:-1,t:0}
}
const bounce={tee:.36,fairway:.38,fringe:.3,green:.3,rough:.2,bush:.15,cane:.08,sand:0};
const grip={tee:3.4,fairway:3.4,fringe:3.4,green:1.55,rough:9,bush:13,cane:18,sand:30};
export function step(b,h,wood=[]){
 b.t+=DT;
 if(b.t>40)return 'rest';
 if(b.air){
  const v=Math.hypot(b.vx,b.vy,b.vz),k=DRAG*v*DT,flat=Math.hypot(b.vx,b.vz)||1;
  const low=clamp((b.y-height(h,b.x,b.z))/8,0,1);
  const nx=b.vz/flat,nz=-b.vx/flat;
  b.vx+=(-b.vx*k)+(h.wind[0]*(b.windFactor??1)*.42*low+nx*b.curl*low)*DT;b.vz+=(-b.vz*k)+(h.wind[1]*(b.windFactor??1)*.42*low+nz*b.curl*low)*DT;b.vy-=b.vy*k+9.81*DT;
  b.vy-=b.rollSpin*Math.min(1.15,flat*.023)*low*DT;
  b.x+=b.vx*DT;b.y+=b.vy*DT;b.z+=b.vz*DT;
  for(let i=0;i<wood.length;i++){
   const t=wood[i],dx=b.x-t.x,dz=b.z-t.z,d=Math.hypot(dx,dz);if(d>t.r+1||i===b.hit)continue;
   const up=b.y-t.y;
   if(up<t.tall*.5&&d<.35){const out=(b.vx*dx+b.vz*dz)/(d||1);if(out<0){b.vx-=1.5*out*dx/(d||1);b.vz-=1.5*out*dz/(d||1);b.hit=i;return 'wood'}}
   else if(up>t.tall*.42&&up<t.tall*1.05&&Math.hypot(d,(up-t.tall*.74)*.95)<t.r){b.vx*=.3;b.vz*=.3;b.vy*=.35;b.curl=0;b.hit=i;return 'leaves'}
  }
  const y=height(h,b.x,b.z),kind=surface(h,b.x,b.z);
  if(kind==='water'&&b.y<WATER)return 'water';
  if(b.y>y)return out(b,h);
  if(kind==='water')return 'water';
  b.y=y;b.hit=-1;b.curl*=.3;
  const [sx,sz]=slope(h,b.x,b.z),n=1/Math.hypot(sx,1,sz),into=(-sx*b.vx+b.vy-sz*b.vz)*n;
  if(cup(b,h))return 'cup';
  if(into<0){const e=1+bounce[kind];b.vx+=e*into*sx*n;b.vz+=e*into*sz*n;b.vy-=e*into*n}
  const keep=kind==='green'?.62:kind==='fairway'||kind==='tee'||kind==='fringe'?.72:.5;const retention=keep*(1+(b.rollSpin<0?.48:.22)*b.rollSpin);
  b.vx*=retention;b.vz*=retention;b.rollSpin*=.32;b.sideSpin*=.35;
  if(b.vy<1.1||kind==='sand'){b.air=false;b.vy=0}
  return kind==='sand'?'sand':'bounce'
 }
 const kind=surface(h,b.x,b.z);if(kind==='water')return 'water';
 const [sx,sz]=slope(h,b.x,b.z),v=Math.hypot(b.vx,b.vz),g=grip[kind]*DT;
 if(cup(b,h))return 'cup';
 if(v<=g+.02&&9.81*Math.hypot(sx,sz)<grip[kind]*1.05){b.vx=b.vz=0;return 'rest'}
 b.vx-=9.81*sx*DT+(v?b.vx/v*g:0);b.vz-=9.81*sz*DT+(v?b.vz/v*g:0);
 b.x+=b.vx*DT;b.z+=b.vz*DT;b.y=height(h,b.x,b.z);
 return out(b,h)
}
function cup(b,h){return Math.hypot(b.x-h.flag[0],b.z-h.flag[1])<CUP&&Math.hypot(b.vx,b.vz)<4.6&&Math.abs(b.vy)<14}
function out(b,h){return Math.abs(b.x)>150||b.z<-40||b.z>h.green.z+60?'out':''}
export function run(h,from,shot,wood,each){
 const b=strike(h,from,shot);let e='';
 for(let i=0;i<6000;i++){e=step(b,h,wood);each?.(b,e);if(['rest','cup','water','out'].includes(e))break}
 return {end:e,ball:b}
}
export function suggest(h,p){
 const d=Math.hypot(h.flag[0]-p.x,h.flag[1]-p.z),kind=surface(h,p.x,p.z);
 if(kind==='green'||kind==='fringe'&&d<20)return 7;
 const need=d/power(kind,kind==='sand'?5:0);
 if(need<28)return kind==='sand'?5:6;
 let c=0;for(let i=0;i<6;i++)if(clubs[i].max>=need*.98)c=i;
 if(kind!=='tee'&&c===0)c=1;
 return kind==='sand'&&c<3?3:c
}
