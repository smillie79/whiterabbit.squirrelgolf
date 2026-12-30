'use strict';
// Course coordinates are independent of screen shape. Platforms are [left,right,top].
const holes = [
 ['Fern Hollow',2,0,990, [[-60,338,452],[735,1260,445]], [[352,303],[581,250],[799,308]],[]],
 ['Honey Bend',2,45,1010,[[-60,300,432],[468,654,385],[823,1260,358]], [[342,257],[550,218],[817,244]],[]],
 ['Mushroom Mile',3,-55,1030,[[-60,315,394],[415,714,468],[893,1260,380]], [[384,319],[590,367],[849,212]],[[568,468]]],
 ['Gumtree Gap',3,85,972,[[-60,274,472],[425,620,328],[840,1110,440]], [[354,279],[593,223],[813,291]],[]],
 ['Bluebell Bay',3,-82,1070,[[-60,292,399],[425,590,462],[720,851,406],[950,1260,339]], [[325,342],[566,225],[916,225]],[[495,462]]],
 ['The Saddle',3,65,1042,[[-60,306,459],[386,591,388],[666,801,305],[906,1170,451]], [[372,328],[610,225],[858,263]],[[469,388]]],
 ['Tailwind Tarn',3,130,952,[[-60,281,420],[370,552,460],[627,762,414],[861,1066,352]], [[334,279],[594,334],[780,216]],[[700,414]]],
 ['Cradle Climb',3,-95,1025,[[-60,266,483],[352,515,425],[602,778,372],[905,1174,313]], [[323,383],[551,232],[815,215]],[[444,425]]],
 ['The Nut',4,-120,1058,[[-60,292,421],[396,550,470],[639,810,336],[972,1145,411]], [[335,283],[564,221],[883,298]],[[480,470],[700,336]]]
].map(([name,par,wind,flag,land,nuts,pads])=>({name,par,wind,flag,land,nuts,pads,green:land[land.length-1][2]}));
const R=24,DT=1/120;
function tee(h){return {x:180,y:h.land[0][2]-R,vx:0,vy:0,braked:false}}
function brake(p){if(!p.braked){p.braked=true;p.vx*=.19;p.vy=Math.max(0,p.vy)*.5;return true}}
function step(p,h){
 const old=p.y+R;
 p.vy+=1040*DT;
 if(!p.ground)p.vx+=h.wind*DT;
 p.x+=p.vx*DT;p.y+=p.vy*DT;p.ground=false;
 if(p.x<12||p.x>1188||p.y>620)return 'lost';
 for(const [l,r,y] of h.land){
  if(p.x<l||p.x>r||old>y+.01||p.y+R<y||p.vy<0)continue;
  if(y===h.green&&Math.abs(p.x-h.flag)<34)return 'cup';
  p.y=y-R;
  if(h.pads.some(([x,py])=>py===y&&Math.abs(p.x-x)<39)){
   p.vy=-635;p.vx=Math.max(240,Math.abs(p.vx)*.78)*Math.sign(p.vx||1);return 'spring'
  }
  if(p.vy>146){p.vy*=-.34;p.vx*=.71;return 'bounce'}
  p.vy=0;p.ground=true;p.vx*=.965;
  if(Math.abs(p.vx)<9){p.vx=0;return 'rest'}
 }
 return ''
}
if(typeof module!=='undefined')module.exports={holes,tee,step,brake,DT};
