// Backswing, finish, seconds to impact, finish time, shoulder turn, dip, plane tilt, acceleration
export const styles=[
 [2.54,2.78,.212,.31,1.08,.09,.76,2.45], // Ace, explosive
 [1.85,1.93,.334,.41,.54,.025,.63,1.55], // Nutworth, measured
 [2.18,2.34,.294,.35,.84,.21,.53,2.62], // Tank, compress and drive
 [2.36,2.82,.184,.25,1.19,.08,.87,1.72], // Pip, flick and hop
 [2.19,2.52,.358,.46,.86,.04,.79,1.38], // Willow, sweeping
 [2.31,2.44,.267,.38,.79,.095,.59,1.95] // Rusty, planted
];
// Shared by the portrait renderer, the clubhouse and the course.
export function makeSquirrel(T,crew,who){
 const root=new T.Group(),fine=new T.SphereGeometry(1,40,28),medium=new T.SphereGeometry(1,26,18),small=new T.SphereGeometry(1,16,12);
 function joint(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.78});
 const fur=mat('#ba5928'),top=mat('#09796e'),cream=mat('#ffe2ac'),ink=mat('#28171b'),gold=mat('#ffb324'),white=mat('#fffbee'),leather=mat('#733a28'),steel=mat('#99adbb'),rose=mat('#f18c73');
 function ball(p,m,x,y,z,a,b,c,r=0){const size=Math.max(a,b,c);let o=new T.Mesh(size>.325?fine:size>.104?medium:small,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.z=r;p.add(o);return o}
 const body=joint(root),head=joint(body,0,1.615),tail=joint(body,0,.48,-.24),cap=joint(head,0,.345),arms=[],eyes=[];
 const chestnut=mat('#502929'),pupil=mat('#160f18'),honey=mat('#b45b22'),flare=mat('#ffd182'),mint=mat('#60e2c1'),navy=mat('#132c42'),wool=mat('#fff2d8'),trim=mat('#ffbe36');
 pupil.roughness=.21;steel.metalness=.26;
 // Smooth tapered sweeps for the plumed tail, fur locks and facial details.
 function sweep(parent,m,path,depth=1,N=16){
  if(path.length>=3&&path.length<20){
   const curve=[],at=j=>path[Math.max(0,Math.min(path.length-1,j))];
   for(let j=0;j<path.length-1;j++)for(const t of [0,.1667,.3333,.5,.6667,.8333]){
    curve.push(at(j).map((b,k)=>{
     const a=at(j-1)[k],c=at(j+1)[k],d=at(j+2)[k];
     return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
    }))
   }
   path=curve.concat([path.at(-1)]);
  }
  const geom=new T.BufferGeometry(),pos=[],idx=[];
  const at=(j,k)=>path[Math.max(0,Math.min(path.length-1,j))][k];
  for(let j=0;j<path.length;j++){
   const [x,y,z,r]=path[j],a=Math.atan2(at(j+1,1)-at(j-1,1),at(j+1,0)-at(j-1,0));
   for(let k=0;k<N;k++){
    const phi=2*Math.PI*k/N,d=Math.max(0,r)*Math.cos(phi);
    pos.push(x-d*Math.sin(a),y+d*Math.cos(a),z+depth*Math.max(0,r)*Math.sin(phi));
    if(j){const b=(j-1)*N+k,c=(j-1)*N+(k+1)%N;idx.push(b,c,b+N,c,c+N,b+N)}
   }
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(idx);geom.computeVertexNormals();
  const o=new T.Mesh(geom,m);parent.add(o);return o
 }
 const plume=[[0,0,0,.01],[-.19,.045,-.12,.155],[-.43,.105,-.19,.212],[-.69,.23,-.22,.247],[-.895,.444,-.22,.291],[-1,.721,-.22,.361],[-.987,1.02,-.22,.406],[-.9,1.234,-.22,.407],[-.734,1.412,-.22,.354],[-.54,1.48,-.22,.257],[-.355,1.46,-.22,.154],[-.25,1.39,-.22,.055],[-.20,1.32,-.22,.001]];
 sweep(tail,fur,plume,.86,36);
 for(const sign of [-1,1]){
  sweep(tail,flare,[[-.42,.13,-.22+sign*.17,0],[-.747,.327,-.22+sign*.222,.038],[-.887,.57,-.22+sign*.267,.061],[-.925,.837,-.22+sign*.322,.079],[-.861,1.115,-.22+sign*.33,.09],[-.71,1.32,-.22+sign*.29,.083],[-.51,1.42,-.22+sign*.22,.055],[-.349,1.46,-.22+sign*.135,0]],.49);
 }
 for(let j=0;j<3;j++)sweep(tail,fur,[[-1,.68+j*.19,-.22,0],[-1.17,.895+j*.19,-.22,.17-j*.02],[-1.34+j*.09,1.18+j*.18,-.22,.001]],1.18);
 ball(body,navy,0,.51,0,.414,.263,.34);
 ball(body,top,0,.864,0,.465,.46,.378);
 ball(body,leather,0,.595,0,.41,.081,.342);
 ball(body,gold,0,.588,.344,.093,.067,.023);
 ball(body,cream,0,1.17,0,.365,.205,.29);
 const collar=joint(body,0,1.124,0);
 ball(collar,trim,0,0,0,.417,.096,.365);
 for(let x of [-1,1])ball(collar,wool,x*.142,-.025,.327,.165,.068,.065,x*.45);
 for(let j=0;j<3;j++)ball(body,wool,0,1.01-j*.105,.377,.025,.024,.018);
 ball(head,fur,0,.006,0,.583,.513,.48);
 ball(head,cream,0,-.196,.252,.484,.269,.237);
 const mouth=joint(head,0,-.243,.478);
 ball(mouth,chestnut,0,0,0,.156,.112,.036);
 ball(mouth,rose,0,-.052,.027,.089,.044,.018);
 const gear=Array.from({length:6},()=>joint(head)),brows=[];
 const [ace,prof,tank,pip,willow,rusty]=gear;
 for(let x of [-1,1]){
  ball(body,navy,x*.205,.365,.012,.158,.173,.17);
  const shoe=joint(body,x*.25,.157,.095);
  ball(shoe,navy,0,0,0,.223,.161,.32);
  ball(shoe,wool,0,-.073,.003,.227,.084,.334);
  ball(shoe,top,0,.082,-.048,.205,.131,.224);
  for(let j=0;j<2;j++)ball(shoe,trim,0,.125-j*.034,.152+j*.055,.105,.019,.025);
  const ear=joint(head,x*.403,.37,-.04);ear.rotation.z=-x*.34;
  ball(ear,fur,0,.033,0,.164,.26,.126);
  ball(ear,chestnut,0,.058,.065,.119,.195,.08);
  ball(ear,rose,0,.035,.108,.082,.136,.041);
  sweep(ear,fur,[[0,.12,0,0],[0,.225,0,.092],[x*.064,.353,0,0]]);
  for(let j=0;j<2;j++)sweep(head,j?cream:fur,[[x*.22,-.13,.21,0],[x*.44,-.111-j*.088,.22,.126-j*.02],[x*(.65-j*.055),-.055-j*.185,.153,0]],1.04);
  ball(head,wool,x*.166,-.159,.427,.212,.131,.12);
  ball(mouth,white,x*.036,-.004,.038,.035,.055,.018);
  for(let j=0;j<3;j++)ball(head,leather,x*(.21+j*.035),-.155+(j%2)*.033,.54-j*.005,.009,.009,.009);
  const eye=joint(head,x*.223,.049,.418);eyes.push(eye);eye.rotation.y=x*.37;
  ball(eye,wool,0,0,0,.136,.177,.058);
  ball(eye,chestnut,-x*.009,.002,.025,.112,.151,.067);
  ball(eye,honey,-x*.009,-.039,.041,.097,.105,.059);
  ball(eye,pupil,-x*.016,.015,.061,.085,.116,.051);
  ball(eye,white,-.042,.079,.103,.036,.04,.014);
  ball(eye,white,.03,-.04,.109,.015,.016,.009);
  const brow=joint(head,x*.235,.254,.365);brows.push(brow);
  sweep(brow,chestnut,[[-.116,-.007,0,0],[-.063,.013,.022,.024],[0,.022,.024,.027],[.075,.014,.012,.018],[.109,-.004,0,0]]);
  ball(ace,navy,x*.229,.047,.494,.211,.175,.064);
  ball(ace,mat('#236285'),x*.229,.046,.51,.191,.147,.058);
  ball(ace,mint,x*.259,.087,.562,.079,.012,.008,.77);
  const ring=[];for(let j=0;j<=32;j++){const a=j*Math.PI/16;ring.push([x*.225+.198*Math.cos(a),.049+.195*Math.sin(a),.54,.017])}
  sweep(prof,leather,ring);ball(prof,gold,x*.424,.066,.53,.025,.024,.02);
  ball(prof,wool,x*.17,-.187,.527,.201,.067,.054,-x*.31);
  for(let j=0;j<2;j++)ball(willow,ink,x*(.339+j*.019),.119-j*.04,.426,.059,.013,.019,x*.6);
  const a=joint(body,x*.383,1.096);arms.push(a);
  ball(a,fur,0,-.26,0,.119,.32,.128);
  ball(a,top,0,-.087,0,.157,.207,.162);
  ball(a,trim,0,-.216,0,.136,.042,.141);
  ball(a,leather,0,-.404,.018,.128,.05,.125);
  ball(a,wool,0,-.51,.03,.133,.143,.141);
  ball(a,wool,-x*.103,-.47,.105,.062,.086,.062);
 }
 ball(ace,navy,0,.097,.535,.073,.021,.016);
 ball(prof,leather,0,.103,.548,.058,.017,.011);
 ball(head,ink,0,-.07,.542,.108,.072,.069);
 ball(head,white,-.029,-.04,.6,.024,.01,.008);
 // Brimmed bush hat, racing cap, sweatband and individual hair silhouettes.
 const hat=ball(cap,top,0,.08,0,.475,.201,.426);
 const rim=ball(cap,top,0,0,.056,.69,.04,.602);
 const band=ball(cap,leather,0,.044,0,.482,.068,.436);
 ball(cap,gold,0,.09,.435,.058,.071,.028);
 ball(cap,leather,0,.129,.444,.069,.033,.032);
 ball(cap,gold,.015,.164,.444,.012,.026,.014,-.45);
 ball(rusty,trim,-.405,.561,.074,.065,.171,.039,.46);
 ball(tank,top,0,.324,0,.544,.097,.428);
 ball(tank,wool,0,.335,0,.55,.019,.431);
 for(let j=0;j<3;j++){
  const x=(j-1)*.137;
  sweep(pip,fur,[[x,.34,.04,0],[x,.46,.08,.13],[x+.034,.55,.071,.091],[x+.123,.665-.055*Math.abs(j-1),.045,0]]);
  sweep(prof,wool,[[x,.353,.026,0],[x,.467,.04,.089],[x-.085,.573,.044,0]]);
 }
 for(let x of [-1,1])ball(willow,top,.342+x*.107,.366,.289,.13,.109,.066,.34*x);
 ball(willow,trim,.342,.366,.361,.062,.069,.044);
 for(let x of [-1,1])ball(prof,top,x*.109,-.492,.38,.119,.081,.049,x*.22);
 ball(prof,gold,0,-.492,.415,.054,.052,.035);
 const club=joint(arms[1],0,-.51,.03);
 ball(club,leather,0,.03,0,.044,.236,.044);
 ball(club,steel,0,-.34,0,.021,.54,.021);
 ball(club,ink,.084,-.852,0,.167,.078,.093);
 const shoulders=joint(body),inverse=new T.Quaternion();
 for(const child of [...body.children]){
  if(child===collar||child===head||arms.includes(child)||(child.isMesh&&child.position.y>.65))shoulders.add(child);
 }
 const grip=joint(root),shaft=ball(grip,steel,0,0,0,.022,1,.022);
 const handle=ball(grip,leather,0,0,0,.043,.17,.043);
 const iron=ball(grip,ink,0,0,0,.076,.077,.154);
 const down=new T.Vector3(0,-1,0),v=new T.Vector3(),hand=new T.Vector3();
 let prev=-1;
 root.pose=(t,state,pull=0,age=5,putt=false,ground=.05,phase=0)=>{
  const i=who(),show=state==='show',wave=Math.sin(t*2),beat=Math.max(0,Math.sin(t*1.6))**6;
  if(i!==prev){
   prev=i;fur.color.set(crew[i][1]);top.color.set(crew[i][2]);   gear.forEach((g,j)=>g.visible=j===i);
   cap.visible=i===5||i===0;
   rim.scale.set(i===5?.688:.452,.042,i===5?.584:.349);rim.position.z=i===5?.044:.327;
   band.material=i===5?leather:trim;
   trim.color.set(['#ffb625','#e7bb68','#ffb544','#63e7da','#ff80a5','#ffbe36'][i]);
   flare.color.set(['#ffb968','#d9d6d0','#bc7447','#ffc758','#fff9e6','#ffbb5b'][i]);
   cream.color.set(i===4?'#fff8ed':'#ffdaa0');
   head.scale.set([.98,1,1.02,1.02,.97,1][i],[.95,1,.9,1.02,1,1][i],1);
   tail.scale.setScalar([.95,.96,.89,1.02,1.06,1][i]);
   brows.forEach((b,j)=>b.rotation.z=(j?1:-1)*[.1,-.14,.39,.21,-.1,.11][i]);
  }
  const swing=state==='fly'&&age<.65?Math.sin(age/.65*Math.PI):0,win=state==='done';
  body.scale.set(i===2?1.16:1,1+.012*wave,1);
  tail.rotation.z=Math.sin(t*(i===3?5:2))*.085;head.rotation.y=.11*Math.sin(t*1.55);
  head.rotation.z=show?i===4?.16*wave:i===5?-.125*beat:.04*wave:0;
  cap.rotation.x=show&&i===5?-.23*beat:0;
  mouth.scale.y=typeof commentator!=='undefined'&&commentator.active?.54+.61*(commentator.level??(.51+.31*Math.sin(t*21)+.17*Math.sin(t*37))):win?1.17:show?.92+.08*wave:.64;
  eyes.forEach(e=>e.scale.y=t%3.9<.105?.08:1);
  grip.visible=!show&&!win;
  tail.rotation.y=grip.visible?-1.04:0;
  head.rotation.x=grip.visible?.41:0;
  body.rotation.set(0,0,0);body.position.y=0;
  shoulders.rotation.set(0,0,0);shoulders.position.set(0,0,0);
  if(grip.visible){
   club.visible=false;
   const [windUp,finish,duration,through,turn,dip,tilt,acceleration]=styles[i];
   const flying=state==='fly',driving=state==='strike';
   const power=Math.sqrt(pull),u=Math.min(1,age/(putt?.23:through));
   const follow=flying?1-(1-u)**3:0;
   const back=flying?0:driving?1-phase**acceleration:1;
   const weight=power*(follow-back),load=power*back;
   const arc=power*((putt?.42:finish)*follow-(putt?.35:windUp)*back);
   const lift=1-Math.cos(arc),dx=Math.sin(arc);
   const jump=i===3&&flying&&!putt?.21*Math.sin(Math.PI*Math.min(1,age/.42)):0;
   const shift=putt?0:weight;
   body.position.y=jump;
   shoulders.rotation.y=turn*shift;
   shoulders.position.set(shift*(i===5?.05:.105),putt?0:-dip*load+.045*follow,0);
   inverse.copy(shoulders.quaternion).invert();
   head.rotation.y=-shoulders.rotation.y+.65*follow;
   head.rotation.x=.41-.39*follow;
   tail.rotation.z+=shift*(i===3?.56:.24);
   grip.position.set(.46*Math.sin(arc*.75),.77+.41*lift+shoulders.position.y+jump,.48-.115*lift);
   for(let j=0;j<2;j++){
    const a=arms[j];
    hand.copy(grip.position);hand.x+=j?.065:-.065;hand.y+=j?.028:-.028;
    hand.sub(body.position).divide(body.scale).sub(shoulders.position).applyQuaternion(inverse).sub(a.position);
    a.scale.y=hand.length()/.51;
    a.quaternion.setFromUnitVectors(down,hand.normalize());
   }
   const reach=(putt?1.25/.72:1.75)-.48;
   const drop=.77-ground-.10;
   // Rotate a constant-length shaft in an inclined swing plane.
   const angle=putt?.56:tilt,sy=Math.sin(angle),cz=Math.cos(angle);
   const radius=drop*sy+reach*cz,offset=-.21*(flying?0:back);
   const rise=radius*lift+offset*dx;
   v.set(radius*dx+offset*Math.cos(arc),-drop+rise*sy,reach-rise*cz);
   iron.position.copy(v);iron.rotation.y=arc;
   shaft.position.copy(v).multiplyScalar(.5);shaft.scale.y=v.length()*.51;
   shaft.quaternion.setFromUnitVectors(down,v.normalize());
   handle.quaternion.copy(shaft.quaternion);
   return
  }
  for(const arm of arms){arm.rotation.set(0,0,0);arm.scale.y=1}
  arms[1].rotation.z=win?2.35+.36*wave:.47+pull*1.24+swing*2.85+(show&&i===2?.19*wave:0);
  arms[0].rotation.z=win?-2.35-.36*wave:-.29-pull*.65-swing*1.4-(show?[.7,1.95,.41,2.4,1.25,2.46][i]*beat:0);
  arms[0].rotation.x=show?-.35:0;
  body.rotation.y=swing*(i===0?1.3:.7)+(show&&i===0?.18*wave:0);
  body.rotation.z=win?.15*Math.sin(t*6):show&&i===1?.08*beat:0;
  body.position.y=show&&i===3?.14*beat:0;
  club.visible=!win;club.rotation.z=.205;
 };
 return root
}
