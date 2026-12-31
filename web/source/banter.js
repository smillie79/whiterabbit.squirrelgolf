// Audience codes M = mates, C = corporate, F = family. Empty triggers are guide-only.
const book={
 "Mates’ round":[
 ["M","opener","Tee box","Mind if I play through? Looks like you’re camping here."],
 ["M","chunk","Chunked drive","Still your turn."],
 ["M","high","Skyed shot","Did that come down with ice on it?"],
 ["MF","water","Splash","Looks like it took a crisp bounce off a fish."],
 ["M","trapped","Bunker struggles","You building a castle in there or playing golf?"],
 ["M","short","Short putt missed","You’re still away."],
 ["M","eight","Eight on a hole","Put me down for a snowman."]],
 "Corporate or client day":[
 ["C","bad","Bad shot","That’s why they call it ‘golf’ — all the other four-letter words were taken."],
 ["MC","rough","Tough lie","Looks like you’re playing from the cheap seats."],
 ["MCF","lip","Lip-out","That took a tour of the facilities and decided not to stay."],
 ["CF","long","Long walk","At least we’re getting our steps in."],
 ["MCF","save","Good recovery","Saved it like a true professional."],
 ["CF","holiday","Sandy round","I spent most of the day in the sand — felt like a holiday."]],
 "Family and mixed crowd":[
 ["MF","first","First tee mulligan","That was just a practice swing with a ball."],
 ["MF","tree","Caught in a tree","Just feeding the local koalas."],
 ["M","short","Slow putt","Does your husband play?"],
 ["MF","lucky","Member’s bounce","Member’s bounce!"],
 ["MF","bad","Terrible swing","I’m not saying I’m bad, but the course ranger just asked me to leave."],
 ["MCF","lucky","Lucky shot","Better to be lucky than good."]],
 "Lost balls and bush hunting":[
 ["MF","bush","Searching in the scrub","I’m not looking for my ball anymore — I’m just harvesting whatever’s in here."],
 ["MCF","lost","Calling off the search","Forget it, that ball belongs to the course now."],
 ["M","","Finding someone else’s Pro V1","Good news, I found a brand new ball. Bad news, it’s not mine."],
 ["MCF","lost water","Dropping a new ball","This one has a better personality anyway."]],
 "Slow play and waiting":[
 ["M","opener","Waiting on the tee","Should we order lunch while they line up that six-footer?"],
 ["MF","slow","Taking forever","Any day now, mate — the greens are growing."],
 ["M","","Slow group ahead","I think they’re reading the green in Braille."],
 ["M","slow","Long pre-shot routine","Take one more practice swing, I don’t think the grass heard you."]],
 "19th hole and scorecards":[
 ["M","roughRound","Rough scorecard","My handicap isn’t a number, it’s a cry for help."],
 ["M","","First round","I played terrible, so I’m drinking to forget. You played great, so you’re drinking to celebrate."],
 ["M","","Bad front nine","The first nine holes were just a warm-up for the back nine."],
 ["MCF","round","Closing out the day","Same time next week? I’ve got more balls to donate."]],
 "First tee and fairway":[
 ["MF","first","Nervous swing","Just warming up the turf for everyone behind us."],
 ["MF","chunk","Topped shot","Great worm-burner — no birds were harmed in that shot."],
 ["MCF","slice","Slicing right","Just taking the scenic route to the pin."],
 ["MCF","wood","Tree rebound","Pure course management."]],
 "Bunkers, scrub and lost balls":[
 ["MCF","trapped sand","Bunker","At least I’m getting my beach time in today."],
 ["MCF","bush","Searching the bush","I’m not lost, I’m just exploring parts of the course the architect forgot about."],
 ["MCF","lost","Lost ball","That one’s officially a donation to the local wildlife."]],
 "Greens and the 19th hole":[
 ["M","short","Left it short","Did you hit it with your purse?"],
 ["MF","past","Long putt","Good speed, wrong country."],
 ["M","roughRound","Tallying the score","I didn’t play golf today — I went for a long walk and occasionally swung a stick in anger."],
 ["M","roughRound","Ordering drinks","First round’s on whoever had the most fun — which by stroke count was definitely me."]],
 "Making and pressing bets":[
 ["M","","Setting the stakes","Let’s play for something small — like your pride or a round of beers."],
 ["M","","Calling a press","Double or nothing on the back nine? My game only wakes up after lunch."],
 ["M","","Asking for strokes","I’ll give you two strokes a side, plus emotional support."],
 ["M","","Risky bet","You’re writing cheques your short game can’t cash."]],
 "Longest drive and nearest the pin":[
 ["M","long","Crushing a drive","Good luck beating that — bring a packed lunch if you’re walking past it."],
 ["M","chunk","Poor tee shot","Just setting a realistic benchmark for everyone else."],
 ["M","close","Close on a par 3","Put your wallets away, boys, the tape measure stays in the bag."],
 ["M","missGreen","Missing the green","Technically, I’m still nearest the pin on the next hole over."]],
 "Gimmes, mulligans and paying up":[
 ["M","gimme","Generous gimme","That’s inside the leather — if we’re using a broomstick."],
 ["M","gimme","Denying a short putt","I’d love to give you that, mate, but I really want to see you earn it."],
 ["M","","Paid mulligan","Consider that a small donation to the clubhouse bar tab."],
 ["M","","Collecting at the 19th","Thanks for sponsoring today’s beers — same handicaps next week?"]]
};
const extras=[
 ...Object.entries({
 water:['There goes my swimming lesson.','That pond owes me a sleeve of balls.','Good depth. Wrong sport.'],
 sand:['I should’ve packed a bucket and spade.','Anyone bring a beach towel?'],
 trapped:['Found the sand again. Very consistent.','I think I live here now.'],
 short:['Ran out of petrol.','Just needed one more revolution.','Someone left the handbrake on.'],
 past:['Save that pace for the next tee.','That one’s got a train to catch.'],
 lip:['It had a look. Didn’t like the rent.','Right round the rim!'],
 tree:['Found the family tree.','Might leave that one for the cousins.'],
 wood:['Nice pass. The tree sent it straight back.','A little help from the locals.'],
 rough:['We’re going cross-country.','That grass is taller than I am.'],
 bush:['Anyone see where I parked the ball?','I know a shortcut through these bushes.'],
 lost:['If anyone asks, it was a practice ball.','Last seen heading for the coast.'],
 save:['Back in business!','Just like we drew it up.'],
 close:['I could tap that in with my tail.','Almost in the tin!'],
 lucky:['We’ll take that.','A little luck never hurt.'],
 slice:['There’s a fairway over there somewhere.','That’s a very wide right turn.'],
 chunk:['Good news. I can still see it.','A very short walk, then.'],
 long:['That one needs a boarding pass!','Send me a postcard when you land.'],
 high:['That cleared the treetops!','Tell the clouds I said hello.'],
 gimme:['Nearly home.','Just a little nudge now.'],
 great:['That’s one for the highlight reel!','How good was that?'],
 par:['All square on that one.','Right on the money.'],
 round:['Clubs away. Time for a snack.','See you at the first tee tomorrow!'],
 fairway:['Centre cut. Lovely.','Short grass. Happy days.','That’ll do nicely.','Straight down the middle.'],
 green:['We’re on the dance floor.','Time to bring out the putter.','Now for the delicate bit.'],
 bogey:['One over. We’ll get it back.','Nearly had par there.'],
 tough:['Let’s turn the page on that one.','We got there in the end.']
 }).flatMap(([tag,quotes])=>quotes.map(q=>['MCF',tag,tag,q])),

 ["F","short","Short putt","One acorn short of a picnic."],["C","short","Short putt","Let’s pencil in a follow-up."],
 ["C","water","Water","I’ll file that under liquid assets."],["F","rough","Rough","Who planted a forest in my fairway?"],
 ["F","round","Round complete","That’s a wrap. Who packed the acorns?"],["C","round","Round complete","Meeting adjourned. Same time next week?"],
 ["CF","close","Close approach","Almost saved us a putt!"],["F","slow","Waiting","I could grow an oak tree in this time."],
 ["C","slow","Waiting","Shall we set up a meeting to discuss the swing?"],
 ["MCF","ace","Hole in one","One swing. No witnesses. Typical."],
 ["MCF","great","Under par","That one’s going on the fridge."],
 ["MCF","par","Par","Right on the nut."],
 ["MF","high","High ball","Wave to the birds for me!"]
];
const lines=[...Object.values(book).flat(),...extras],modes={F:'Family',M:'Mates',C:'Corporate',O:'Off'};
let audience='F',recent=[],caption=null,quiet=0,idle=0,chirped=false,trace=null,sandCount=0;
try{const m=localStorage.getItem('acorn-banter');if(Object.hasOwn(modes,m))audience=m}catch{}
function setMode(m){
 audience=m;caption=null;$('quip').hidden=true;
 $('banterButton').textContent='Banter · '+modes[m];$('audience').value=m;
 try{localStorage.setItem('acorn-banter',m)}catch{}
}
function chooseLine(...events){
 if(audience==='O')return '';
 const sel=typeof selected==='number'?selected:5,vb=(window.VOICE_BOOK||{})[String(sel)];
 if(Array.isArray(vb)&&vb.length){
  for(const event of events){
   if(!event)continue;
   const pool=vb.filter(([who,tags,,line])=>who.includes(audience)&&tags.split(' ').includes(event)&&!recent.includes(line));
   if(pool.length){const line=pool[Math.floor(Math.random()*pool.length)][3];recent.push(line);recent=recent.slice(-12);return line}
  }
  const any=vb.filter(([who,,,line])=>who.includes(audience)&&!recent.includes(line));
  if(any.length){const line=any[Math.floor(Math.random()*any.length)][3];recent.push(line);recent=recent.slice(-12);return line}
  const rest=vb.filter(([,,,line])=>!recent.includes(line));
  if(rest.length){const line=rest[Math.floor(Math.random()*rest.length)][3];recent.push(line);recent=recent.slice(-12);return line}
 }
 for(const event of events){
  if(!event)continue;
  const pool=lines.filter(([who,tags,,line])=>who.includes(audience)&&tags.split(' ').includes(event)&&!recent.includes(line));
  if(pool.length){
   const line=pool[Math.floor(Math.random()*pool.length)][3];recent.push(line);recent=recent.slice(-12);return line
  }
 }
 return ''
}
function commentary(...tags){
 if(time<quiet||caption)return;
 const text=chooseLine(...tags);if(!text)return;
 caption={text,at:time+.14,until:time+Math.max(3.5,text.length*.053)};
 quiet=time+6;
 $('speaker').textContent=profile()[0].toUpperCase();$('words').textContent=text;
}
function talkFrame(dt){
 const visible=state==='aim'&&!overview&&!hand&&!pull&&window.crewStarted&&$('coach').hidden&&$('coachTip').hidden&&!document.hidden;
 if(visible&&document.hasFocus())idle+=dt;else idle=0;
 if(idle>24&&!chirped){chirped=true;commentary(shots===0?'opener':'slow','slow')}
 if(caption&&(time>caption.until||hand||state==='strike'||state==='needle'))caption=null;
 $('quip').hidden=!visible||!caption||time<caption.at;
 if(!$('quip').hidden&&!caption.spoken){caption.spoken=true;commentator.speak(caption.text)}
}
function outcome(e,p){
 if(!trace)return;
 const start=trace.start,end=dir2(p),distance=Math.hypot(p.x-lie.x,p.z-lie.z);
 const k=surface(h,p.x,p.z),first=shots===1,poor=['bush','sand','cane','rough'].includes(trace.lie);
 const putt=club===7;
 if(e==='water'||e==='out')return commentary(e==='water'?'water':'lost','bad');
 if(putt){
  if(trace.nearest<.48&&end>.48)return commentary('lip','past');
  if(end>2&&trace.nearest<1.4&&distance>start+1.5)return commentary('past','bad');
  if(distance<start-.25)return commentary('short','bad');
  if(end<1)return commentary('gimme');
  return
 }
 if(trace.tree&&['green','fairway'].includes(k)&&end<start*.6)return commentary('lucky');
 if(trace.tree)return commentary(trace.tree,'bad');
 if(k==='sand'){sandCount++;return commentary(trace.lie==='sand'?'trapped':'sand','sand','bad')}
 if(k==='bush'||k==='cane')return commentary('bush','rough');
 if(poor&&['green','fairway','fringe'].includes(k)&&end<start*.75)return commentary('save');
 if(first&&h.par===3&&end<3)return commentary('close','great');
 if(first&&distance<35)return commentary(hole===0?'first':'chunk','chunk','bad');
 if(trace.miss>.58&&k!=='green')return commentary('slice','bad');
 if(k==='rough')return commentary('rough',first&&h.par===3?'missGreen':'');
 if(first&&distance>208&&club===0)return commentary('long');
 if(first&&trace.height>31)return commentary('high');
 if(first&&h.par===3&&k!=='green'&&k!=='fringe')return commentary('missGreen');
 if(k==='green')return commentary('green');
 if(k==='fairway'&&distance>60&&Math.abs(trace.miss)<.16)return commentary('fairway');
}
