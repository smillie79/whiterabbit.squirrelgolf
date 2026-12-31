// Existing recorded voice pack is preferred. Browser speech is only a fallback for text without a clip.
function createCommentator(){
 const engine=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
 const voiceAudio=window.VOICE_AUDIO||{},voiceBook=window.VOICE_BOOK||{},provider=window.VOICE_PROVIDER||{},voiceCache=new Map();
 const hasRecorded=Object.keys(voiceAudio).some(k=>voiceAudio[k]&&Object.keys(voiceAudio[k]).length);
 const audioOK=!!(window.AudioContext||window.webkitAudioContext);
 const available=!!((hasRecorded&&audioOK)||(engine&&Utterance));
 const accents=[1,2,0,4,3,0],pitches=[1.48,1.29,1.13,1.79,1.57,1.41],rates=[1.13,1.01,.97,1.23,1.07,1.09];
 const intros=['Heads up! Big stick, tiny paws.','Hmm. Wind, slope… yes. Definitely a tree.','Right! Stand back, little nuts.','Quick, quick! Last one there’s a pine cone!','Easy, now. A little flick of the tail.','Oi, mate! Watch this little ripper.'];
 let enabled=true,active=false,job=null,id=0,timer=0,mouth=0;
 try{enabled=localStorage.getItem('acorn-voices')!=='off'}catch{}
 function status(t){const el=$('voiceStatus');if(el)el.textContent=t}
 function finish(j,msg){
  if(!j||job!==j)return;
  clearTimeout(timer);job=null;active=false;mouth=0;status(msg)
 }
 function stop(){
  const j=job;if(!j)return;
  finish(j,'Ready');
  if(j.node){j.node.onended=null;try{j.node.stop()}catch{}}
  if(engine)engine.cancel()
 }
 const voiceKey=t=>(t||'').replace(/[’‘]/g,"'").replace(/[—–]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
 function startDevice(j,text,i,preview){
  if(!(engine&&Utterance)){finish(j,'Speech unavailable here. Captions still work.');return}
  const score=v=>(/^en[-_]AU/i.test(v.lang)?10:/^en[-_]GB/i.test(v.lang)?4:0)+(v.localService?6:0);
  const all=engine.getVoices().filter(v=>/^en\b/i.test(v.lang)).sort((a,b)=>score(b)-score(a));
  const local=all.filter(v=>v.localService),pool=local.length?local:all;
  const chunks=text.split(/(?<=[!?.…])\s+(?=\S)/);
  function next(k){
   if(job!==j)return;
   const part=chunks[k],u=new Utterance(part);
   if(pool.length)u.voice=pool[accents[i]%pool.length];
   u.lang=u.voice?.lang||'en-AU';u.volume=.96;
   const excited=/[!?]$/.test(part),tilt=excited?.105:k?-.063:0;
   u.pitch=Math.min(1.98,pitches[i]+tilt+.06*(Math.random()-.5));
   u.rate=rates[i]*(excited?1.055:k?.955:1);
   u.onstart=()=>{if(job!==j)return;status(crew[i][0]+' · '+(u.voice?.name||'Device voice'))};
   u.onend=()=>{if(job!==j)return;if(k+1<chunks.length)next(k+1);else finish(j,'Ready · '+(u.voice?.name||'Device voice'))};
   u.onerror=()=>finish(j,'Speech failed. Check English text-to-speech and media volume.');
   try{engine.resume?.();engine.speak(u)}catch{u.onerror()}
  }
  next(0)
 }
 function speak(text,i=selected,preview=false){
  if(!text||document.hidden||(!preview&&(!enabled||audience==='O')))return;
  if(!available){status('Speech unavailable here. Captions still work.');return}
  stop();if(typeof wake==='function')wake();
  const j={id:++id,i,text};job=j;active=true;
  timer=setTimeout(()=>{if(job===j){stop();status('Speech timed out. Check the installed voices.')}},Math.max(14000,text.length*135));
  const av=voiceAudio[String(i)]||{},b64=av[voiceKey(text)];
  if(b64&&ac){
   (async()=>{
    try{
     let buf=voiceCache.get(b64);
     if(!buf){const data=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));buf=await ac.decodeAudioData(data.buffer);voiceCache.set(b64,buf)}
     if(job!==j)return;
     const src=ac.createBufferSource(),out=ac.createGain();
     src.buffer=buf;out.gain.value=.94;src.connect(out).connect(ac.destination);
     const pcm=buf.getChannelData(0),step=Math.max(1,Math.floor(buf.sampleRate*.044));let en=0,elapsed=0;
     const start=ac.currentTime+.05;j.motion=[];j.start=start;
     for(let n=0;n<pcm.length;n+=step){
      let energy=0;for(let k=n;k<Math.min(pcm.length,n+step);k+=4)energy+=pcm[k]*pcm[k];
      const level=Math.min(1,Math.sqrt(4*energy/step)*9);en=en*.56+level*.44;
      j.motion.push([elapsed,level]);elapsed+=step/buf.sampleRate
     }
     const label=crew[i][0]+' · '+(provider[String(i)]||'recorded')+' voice';
     j.node=src;src.onended=()=>finish(j,'Ready · '+label);status(label);src.start(start)
    }catch(e){if(job===j)startDevice(j,text,i,preview)}
   })();
   return
  }
  startDevice(j,text,i,preview)
 }
 function display(){
  const b=$('toggleVoice');b.textContent=available?(enabled?'Voices on':'Voices off'):'No device voice';
  b.disabled=!available;b.setAttribute('aria-pressed',String(available&&enabled));
  const rec=hasRecorded?'Recorded squirrel voices':'Squirrel voices · browser speech';
  status(!available?'This browser supports captions only.':audience==='O'?'Banter is off. Preview lines manually.':enabled?rec:'Captions only. Previews still work.')
 }
 function toggle(){enabled=!enabled;stop();try{localStorage.setItem('acorn-voices',enabled?'on':'off')}catch{}display()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {stop,speak,toggle,display,available,get active(){return active},get level(){
  if(!job?.motion)return null;
  const t=ac.currentTime-job.start;
  while(job.motion.length&&job.motion[0][0]<=t)mouth=job.motion.shift()[1];
  return mouth
 },intro:(i,preview=false)=>speak(intros[i],i,preview)}
}
const commentator=createCommentator();
