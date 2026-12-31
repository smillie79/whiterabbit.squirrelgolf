const assert=require('node:assert/strict'),html=require('fs').readFileSync('Acorn-Air-3D.html','utf8');
const ids=[...html.matchAll(/ id="([\w-]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
const noop=()=>{},intervals=[],frames=[],timers=[];
const context=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
class Element{
 constructor(){this.style={};this.children=[];this.hidden=true;this.classList={add:noop,remove:noop,toggle:noop};this.clientWidth=550;this.clientHeight=450}
 before(){} append(...a){this.children.push(...a)} setAttribute(k,v){this[k]=v} getContext(){return context} toDataURL(){return ''} focus(){} addEventListener(){} matches(){return false}
}
const elements={},el=id=>elements[id]??=new Element();
Object.assign(global,{window:global,document:{hasFocus:()=>true,getElementById:el,createElement:()=>new Element,body:new Element,addEventListener:noop,querySelectorAll:()=>Array.from({length:5},()=>new Element)},innerWidth:+process.argv[2]||1100,innerHeight:+process.argv[3]||720,devicePixelRatio:1,Image:Element,matchMedia:()=>({matches:false}),addEventListener:noop,requestAnimationFrame:f=>frames.push(f),cancelAnimationFrame:noop,setInterval:f=>intervals.push(f),setTimeout:f=>timers.push(f)});
let course,testCam;class MockRenderer{constructor(){this.capabilities={getMaxAnisotropy:()=>1}} setSize(){}setPixelRatio(){}render(scene,camera){if(scene.fog){course=scene;testCam=camera;}scene.updateMatrixWorld();camera.updateMatrixWorld();scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}}
for(let [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))eval(s.replace('WebGLRenderer:hl','WebGLRenderer:MockRenderer'));
timers.forEach(f=>f());const poll=()=>intervals.forEach(f=>f());poll();
assert.equal(golf.s.state,'aim');assert.equal(el('crewPanel').hidden,false);assert.equal(el('coach').hidden,true);
assert.equal(el('who').textContent,'RUSTY');assert.equal(golf.selected,5);
for(const name of ['ACE','NUTWORTH','TANK','PIP','WILLOW','RUSTY']){
 el('crewNext').onclick();assert.equal(el('who').textContent,name);frames.at(-1)(720);
}
el('crewClose').onclick();poll();assert.equal(el('coach').hidden,false);el('coachSkip').onclick();poll();
frames[0](1000);
if(innerWidth<innerHeight){
 const project=(x,y,z)=>new golf.T.Vector3(x,y,-z).project(testCam);
 for(const club of [7,0]){
  golf.set({club});golf.snap();frames[0](1001+7-club);
  const {x,y,z}=golf.s.ball,b=project(x,y,z);
  assert(Math.abs(b.y+.26)<.015 && b.x>.30 && b.x<.43,JSON.stringify(b));
 }
 golf.look();golf.snap();frames[0](1009);
 const [x,z]=golf.holes[0].flag;
 for(const b of [project(x,0,z),project(0,0,0)])assert(Math.abs(b.x)<.01&&Math.abs(b.y)<.50,JSON.stringify(b));
 golf.look();golf.snap();frames[0](1010);
 console.log('PASS portrait projections', innerWidth,innerHeight);
}
for(let i=0;i<6;i++){el('crewBtn').onclick();el('crewChoices').children[i].onclick();el('crewClose').onclick();assert.equal(golf.selected,(i+5)%6);frames[0](1016+i*16)}
let ms=1200;
const painted=[];
context.drawImage=(...a)=>painted.push(a);
for(let i=0;i<6;i++)for(const club of [0,7])for(const pull of [0,.8]){
 golf.selectCrew(i);golf.set({aim:0,club,pull});golf.snap();frames[0](ms+=16);
 const [img,u,v,sw,sh,x,y,w,h]=painted.pop();
 assert.equal(img,golf.sheets[Math.floor(((i+1)%6)/3)]);
 assert.equal(v,((i+1)%3)*418);assert.equal(u,club!==7&&pull?410:0);
 assert(x>0&&y>0&&x+w<innerWidth&&y+h<innerHeight);
 if(!pull){
  const b=golf.s.ball;
  const center=new golf.T.Vector3(b.x,b.y+.12,-b.z).project(testCam);
  assert(Math.abs((center.x+1)*innerWidth/2-(x+w*389/410))<w*.016);
  assert(Math.abs((1-center.y)*innerHeight/2-(y+h*394/418))<h*.03);
 }
}
console.log('PASS: illustrated poses, placement and putts');
golf.set({aim:0,club:0});
golf.selectCrew(5);el('spin').value='5';el('spin').onchange();golf.set({pull:.75});golf.hit(0);assert.equal(golf.s.state,'strike');golf.tick(.28);assert.equal(golf.s.taken[0].shot.windFactor,.55);console.log('PASS: RUSTY, carousel, Flight School, six illustrated golfers, shot modifiers (mock renderer)');
const record=golf.s.taken[0];
assert.equal(record.shot.rollSpin,-1);assert.equal(record.shot.sideSpin,-1);
const shotEnd=r=>golf.run(golf.holes[0],r.from,r.shot,golf.trees(golf.holes[0],0));
assert.deepEqual(shotEnd(record),shotEnd(JSON.parse(JSON.stringify(record))));
const T=golf.T,backs=new Set(),ends=new Set();
for(let i=0;i<6;i++){
 const model=golf.makeSquirrel(T,golf.crew,()=>i);
 for(const putt of [false,true]){
  const at=(state,age,phase)=>{
   model.pose(3,state,1,age,putt,.05,phase);model.updateMatrixWorld();
   return model.children[1].children[2].getWorldPosition(new T.Vector3());
  };
  const start=at('needle',0,0);
  if(!putt){backs.add(start.toArray().join());assert(start.y>1.6)}
  else assert(start.y<.5);
  for(let k=0;k<=20;k++)assert(at('strike',0,k/20).toArray().every(Number.isFinite));
  const contact=at('strike',0,1);
  assert(contact.distanceTo(new T.Vector3(0,.15,putt?1.25/.72:1.75))<.001);
  assert(contact.distanceTo(at('fly',0,0))<.001);
  if(!putt)ends.add(at('fly',.46,0).toArray().join());
 }
}
assert.equal(backs.size,6);assert.equal(ends.size,6);
const h={...golf.holes[0],wind:[0,0]};
function trial(rollSpin,sideSpin,club=3){
 let first;
 const shot={club,aim:0,power:.83,miss:0,rollSpin,sideSpin};
 const {ball}=golf.run(h,{x:0,z:0},shot,[],(b,e)=>{if(e&&!first)first=b.z});
 return [ball.x,ball.z-(first||0)]
}
for(let s of [-1,0,1])assert(trial(s,-1)[0]<trial(s,0)[0]&&trial(s,0)[0]<trial(s,1)[0]);
assert(trial(-1,0)[1]<trial(0,0)[1]&&trial(0,0)[1]<trial(1,0)[1]);
assert.deepEqual(trial(1,1,7),trial(0,0,7));assert.deepEqual(trial(undefined,undefined),trial(0,0));
console.log('PASS: six unique backswings and finishes, 12 impacts, nine spin settings, replay, neutral and putts');
assert.equal(Object.values(golf.book).flat().length,54);
assert.equal(golf.audience,'F');
for(const mode of ['C','M','O','F']){
 el('audience').value=mode;el('audience').onchange();
 assert.equal(golf.audience,mode);assert(el('banterButton').textContent.endsWith(golf.modes[mode]));
}
const banterSource=require('fs').readFileSync('banter.js','utf8');
eval(banterSource+`
 window.VOICE_BOOK=undefined;
 const $=el,profile=()=>['Rusty'],time=50,lie={x:0,z:0},h={par:4},hole=0,shots=1;
 let club=0,kind='fairway';const surface=()=>kind,dir2=p=>Math.hypot(p.x,p.z-100);
 function simulate(mode,event,k='fairway',start='tee',putt=false,z=54,tree='',nearest=25){
  setMode(mode);caption=null;recent=[];quiet=0;club=putt?7:0;kind=k;
  trace={start:100,lie:start,tree,nearest,miss:0,height:5};outcome(event,{x:0,z});return caption?.text||''
 }
 for(const mode of ['M','F','C']){
  for(const args of [['water'],['out'],['rest','sand','sand'],['rest','rough'],['rest','fairway','rough'],['rest','green','green',true,102,'',.42],['rest','bush']]){
   const result=simulate(mode,...args);
   assert(result,mode+' '+args);assert(lines.some(([who,,,text])=>text===result&&who.includes(mode)));
   assert.equal(simulate('O',...args),'')
  }
 }
 assert(!lines.some(([who,,,text])=>who.includes('F')&&/husband|purse|beers|drinking/.test(text)));
 setMode('M');recent=[];assert.equal(chooseLine('eight'),'Put me down for a snowman.');assert.equal(chooseLine('eight'),'');
 setMode('O');assert.equal(chooseLine('round'),'');
 setMode('F');window.VOICE_BOOK={'5':[['MCF','water','Splash','Existing recorded water line.']]};
 assert.equal(simulate('F','water'),'Existing recorded water line.');window.VOICE_BOOK=undefined;
 console.log('PASS: 54 guide lines, 4 settings, audience filters, event selection, repeat suppression and Off');
 console.log('PASS: existing recorded VOICE_BOOK preferred for in-game commentary');
`);
{
 const calls=[],session={},listeners={},document={hidden:false,addEventListener:(k,f)=>listeners[k]=f};
 const localStorage={getItem:k=>session[k],setItem:(k,v)=>session[k]=v};
 const window={SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{
  getVoices:()=>[{lang:'en-AU',localService:true,name:'Local'}],cancel:noop,speak:u=>{calls.push(u);u.onstart()}
 }};
 const crew=golf.crew,$=el;let selected=5,audience='F';
 const talk=eval(require('fs').readFileSync('voices.js','utf8').split('const commentator=')[0]+';createCommentator()');
 function drain(){
  let text=[];
  while(talk.active&&text.length<16){const u=calls.at(-1);text.push(u.text);u.onend()}
  assert(!talk.active);return text.join(' ')
 }
 const pitch=[];
 for(let i=0;i<6;i++){talk.intro(i);assert(talk.active);pitch.push(calls.at(-1).pitch);drain()}
 assert(pitch[3]>pitch[2]);
 for(const [,,,line] of Object.values(golf.book).flat()){
  talk.speak(line,5,true);assert.equal(drain(),line)
 }
 talk.toggle();talk.speak('muted');assert(!talk.active);talk.toggle();
 audience='O';talk.speak('off');assert(!talk.active);
 talk.intro(5,true);assert(talk.active);document.hidden=true;listeners.visibilitychange();assert(!talk.active);
 assert(calls.length>=61);console.log('PASS: six intros, all 54 preview requests, mute, Off, manual preview and tab pause (mock speech engine)')
}
(async function recordedVoiceChecks(){
 const fs=require('fs'),nodes=[],localStorage={getItem:()=>null},document={hidden:false,addEventListener:noop};
 const $=el,crew=golf.crew,selected=5,audience='F';
 const fakeB64=Buffer.from('ID3fake-recorded-voice').toString('base64');
 const window={AudioContext:class{},
  VOICE_AUDIO:{'5':{'oi, mate! watch this little ripper.':fakeB64,'untested clip':'YWJj'}},
  VOICE_BOOK:{'5':[['MCF','intro','intro','Oi, mate! Watch this little ripper.']]},
  VOICE_PROVIDER:{'5':'ElevenLabs'}};
 function connect(to){return to}
 const ac={currentTime:0,decodeAudioData:async()=>({sampleRate:16000,getChannelData:()=>Float32Array.from({length:24000},(_,i)=>.17*Math.sin(i*.09)*Math.sin(i*.00019))}),
 createBufferSource(){const o={connect,start:noop,stop:noop};nodes.push(o);return o},
 createGain:()=>({gain:{},connect})};
 ac.destination={};
 const talk=eval(fs.readFileSync('voices.js','utf8').split('const commentator=')[0]+';createCommentator()');
 talk.speak('untested clip',5,true);talk.stop();await new Promise(r=>setImmediate(r));assert.equal(nodes.length,0);
 talk.intro(5);assert(talk.active);await new Promise(r=>setImmediate(r));assert.equal(nodes.length,1);
 assert(talk.level!==null);nodes.at(-1).onended();assert(!talk.active);
 talk.intro(5);assert.equal(nodes.length,2);talk.stop();assert(!talk.active);await new Promise(r=>setImmediate(r));assert.equal(nodes.length,2);
 console.log('PASS: recorded voice clips preferred, decoded audio playback, mouth motion, stop and no stale callback')
})().catch(err=>{console.error(err);process.exitCode=1});
