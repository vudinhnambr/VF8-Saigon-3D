// The cast and hinges live in vehicle space, so a stop on any of the four
// street headings uses the same contact points. Facing is local +Z.
let boarding=false,stageTime=0,waitingZ=0;
let stageLength=12.8;
const cast=group(scene);
const driverShade=contact(cast,1.05,.74,.7),guestShade=driverShade.clone();
cast.add(guestShade);
function actorShadows(){
 for(const [person,shadow] of [[chauffeur,driverShade],[rider,guestShade]]){
  const r=person.root;
  shadow.visible=r.visible&&r.parent===cast;
  if(shadow.visible)shadow.position.copy(r.position).y+=.022
 }
}
const fabric=c=>new T.MeshPhongMaterial({color:c,shininess:7,specular:0x151b22});
// Each accepted booking keeps its passenger until settlement, including both cutscenes.
// name, top, trousers, shoes, skin, height, hairstyle, accessories
const wardrobe=[
 ['Mai',0xff9e37,0x394868,0xe3ebf3,0xe0a27d,.955,'long','satchel'],
 ['Tuấn',0xe2efff,0x1b304a,0x361f22,0xc98057,1.055,'short','tie'],
 ['Linh',0xcc396d,0x4c245d,0xffc38e,0xf2ba92,.975,'bun','dress'],
 ['Huy',0x2655b1,0x39465a,0xf8faff,0xc58860,1.025,'short','pack'],
 ['Thảo',0x89e1c2,0xfdeac6,0x743f30,0xeab38a,.945,'bob','scarf'],
 ['Khoa',0xae2638,0x1d2a40,0xffdf9e,0xbb7855,1.075,'short','sport'],
 ['An',0x8d70e3,0x304763,0xfef4ff,0xe6a682,.99,'long','pack'],
 ['Minh',0x18324a,0x25314a,0x18121d,0xd89968,1.035,'short','jacket']
];
let guestIndex=Math.floor(Math.random()*wardrobe.length);
const guests=[];
function selectGuest(){
 rider.root.visible=false;
 guestIndex=(guestIndex+1)%wardrobe.length;
 rider=guests[guestIndex]??=human(false);
 rider.root.visible=false
}
function human(staff,person=guestIndex){
 const root=group(cast),hips=group(root),body=group(hips);
 const [,cloth,pants,shoe,skinTone,height,hair,style]=staff?
  ['',0x009b9c,0x142136,0x09131c,0xce8660,1,'short','staff']:wardrobe[person];
 const sleeve=['jacket','pack','scarf','dress'].includes(style);
 const unitSphere=new T.SphereGeometry(1,staff?20:12,staff?14:8);
 function limb(parent,c,x,y,z,w,h,d){
  const m=mesh(parent,unitSphere,fabric(c),x,y,z);m.scale.set(w,h,d);return m
 }
 limb(hips,pants,0,0,0,.165,.12,.122);
 limb(body,cloth,0,.27,0,.201,.31,.132);
 limb(body,cloth,0,.108,0,.17,.147,.122);
 limb(body,skinTone,0,.55,0,.07,.113,.073);
 const head=group(body,0,.674,0),cap=group(head),eyes=group(head,0,.007,0);
 limb(head,skinTone,0,0,0,.109,.148,.116);
 limb(head,skinTone,0,-.014,.11,.015,.027,.021);
 limb(head,skinTone,0,-.061,.039,.084,.084,.078);
 limb(head,0x923f3a,0,-.059,.117,.028,.005,.006);
 limb(head,0xbb6253,0,-.065,.116,.025,.006,.005);
 for(const side of [-1,1]){
  limb(head,0x392829,side*.043,.031,.11,.029,.006,.006).rotation.z=-.1*side;
  limb(eyes,0xfff0de,side*.044,.007,.105,.019,.0095,.007);
  limb(eyes,0x261d1b,side*.043,.007,.112,.009,.009,.005);
  limb(eyes,0xfdfdfa,side*.04,.01,.117,.002,.002,.002);
  limb(head,0x221820,side*.099,.041,-.015,.022,.056,.066)
 }
 if(staff){
  for(let i=0;i<4;i++)limb(body,0xebffff,0,.37-.062*i,.132,.006,.006,.006);
  for(let s of [-1,1]){
   box(body,0x047d82,.104*s,.479,.086,.093,.082,.029).rotation.z=s*.45;
   rod(hips,0x0c1923,[s*.011,.055,.127],[s*.15,.055,.074],.036)
  }
  box(hips,0xbac5cc,0,.055,.137,.048,.032,.009)
 }
 limb(head,0x231c22,0,.074,-.023,.126,.106,.125);
 limb(head,0x231c22,0,.021,-.068,.112,.123,.073);
 for(let s of [-1,1]){
  limb(eyes,0x2a1d1c,s*.044,.006,.109,.009,.009,.007);
  limb(head,skinTone,s*.106,-.015,-.012,.018,.033,.023)
 }
 if(staff){
  limb(cap,0x005960,0,.112,-.002,.13,.089,.139);
  limb(cap,0x008587,0,.083,.116,.139,.015,.089);
  for(let s of [-1,1])rod(body,0xb1ffff,[s*.1,.51,.064],[0,.414,.131],.027);
  box(body,0xeeffff,-.09,.35,.119,.083,.038,.01)
 }else{
  const dark=0x261c22,cream=0xffe6b2;
  if(hair==='long')limb(head,dark,0,-.039,-.104,.143,.243,.085);
  if(hair==='bun')limb(head,dark,0,.131,-.119,.083,.082,.083);
  if(hair==='bob')for(let s of [-1,1])limb(head,0x4f2b2b,s*.105,-.029,-.02,.044,.15,.108);
  if(style==='satchel'||style==='scarf'){
   rod(body,0x542930,[-.176,.468,.05],[.15,.041,.118],.031);
   box(body,0x914329,.153,.056,.12,.19,.152,.087);
   box(body,cream,.153,.084,.164,.18,.012,.011)
  }
  if(style==='scarf'){
   limb(body,0xe63c47,0,.506,0,.152,.059,.141);
   rod(body,0xe63c47,[-.063,.483,-.113],[-.137,.232,-.128],.054)
  }
  if(style==='dress'){
   mesh(hips,new T.CylinderGeometry(.17,.244,.372,16),fabric(cloth),0,-.088,0);
   mesh(hips,new T.CylinderGeometry(.237,.244,.024,16),fabric(cream),0,-.26,0);
   limb(body,cream,0,.119,0,.18,.023,.143);
   for(let i=0;i<7;i++)limb(body,cream,.12*Math.sin(i*.52),.442-i*.036,.121,.012,.012,.011)
  }
  if(style==='pack'){
   const cover=hair==='short'?0xec8236:0x79e9db;
   limb(body,0x142238,0,.265,-.148,.178,.246,.115);
   limb(body,cover,0,.245,-.196,.164,.187,.089);
   box(body,0x293657,0,.18,-.269,.225,.109,.038);
   box(body,cream,0,.302,-.289,.051,.037,.008);
   for(let s of [-1,1])rod(body,0x15273c,[s*.143,.5,.04],[s*.127,.123,.093],.043)
  }
  if(style==='sport'){
   limb(head,cloth,0,.11,0,.134,.083,.147);
   limb(head,0xffebbb,0,.092,.118,.13,.012,.092);
   for(let a of [.24,.31])limb(body,cream,0,a,0,.206,.023,.136)
  }
  if(style==='tie'||style==='jacket'){
   for(let s of [-1,1]){
    rod(body,0xfbfbfa,[s*.083,.518,.067],[0,.374,.137],.047);
    if(style==='jacket'){
     box(head,0x151c28,s*.05,.006,.115,.083,.049,.018);
     rod(body,0x517095,[s*.136,.491,.076],[0,.192,.128],.045)
    }
   }
   rod(body,0xb32342,[0,.452,.12],[0,.162,.14],.039);
   box(body,0x2b2023,0,.063,0,.33,.045,.22)
  }
 }
 const legs=[],arms=[];
 for(let s of [-1,1]){
  let thigh=group(hips,.096*s,0,0),calf=group(thigh,0,-.421,0);
  limb(thigh,pants,0,-.194,0,.091,.266,.101);
  limb(calf,style==="dress"?skinTone:pants,0,-.203,0,.07,.247,.081);
  limb(calf,shoe,0,-.39,.049,.081,.061,.147);
  limb(calf,0x707d89,0,-.433,.053,.08,.017,.135);
  for(let j=0;j<3;j++)box(calf,0x94a1ab,0,-.344,.073+j*.021,.077,.008,.009);
  legs.push({thigh,calf,s});
  const upper=group(body,s*.195,.422,0),fore=group(upper,0,-.282,0);
  limb(upper,cloth,0,-.086,0,.083,.151,.09);
  limb(upper,sleeve?cloth:skinTone,0,-.218,0,.056,.113,.057);
  limb(fore,sleeve?cloth:skinTone,0,-.116,0,.05,.153,.052);
  limb(fore,skinTone,0,-.27,.008,.045,.08,.042);
  if(staff){
   limb(upper,0x05545c,0,-.172,0,.077,.021,.077);
   if(s<0){
    limb(fore,0x202736,0,-.213,0,.055,.024,.054);
    box(fore,0x589799,-.047,-.215,0,.018,.042,.042)
   }
  }
  limb(fore,skinTone,-s*.033,-.266,.031,.019,.038,.02);
  arms.push({upper,fore,s})
 }
 // Batch each rigid segment, preserving the animated joint hierarchy.
 const parts=[];root.traverse(o=>{if(o.isGroup)parts.push(o)});parts.forEach(o=>batch(o));
 root.scale.setScalar(height);
 function pose(px,pz,angle,step,motion=0,seated=0,reach=0,lean=0){
  root.position.set(px,px+x>8.55?.14:0,pz);root.rotation.y=angle;
  hips.position.y=.868+motion*.023*Math.cos(step*2)-seated*.305;
  body.rotation.x=.065+lean;head.rotation.set(-lean*.57+.018*Math.cos(step*2)*motion,.04*motion*Math.sin(step),0);
  eyes.scale.y=1-.88*Math.pow(Math.max(0,Math.cos(time*1.53+height*19)),430);
  cap.visible=true;
  body.rotation.y=.079*Math.sin(step)*motion;
  for(let {thigh,calf,s} of legs){
   const swing=s*Math.sin(step);
   thigh.rotation.x=-.075-motion*.51*swing-seated*1.345;
   calf.rotation.x=.12+motion*.67*Math.max(0,s*Math.cos(step))+seated*1.27
  }
  for(let {upper,fore,s} of arms){
   upper.rotation.x=-.08+s*Math.sin(step)*motion*.39-(s===-1?reach*.97:0)-seated*.45;
   upper.rotation.z=s*(.12+(s===-1?reach*.21:0));
   fore.rotation.x=-.19-seated*.63-(s===-1?reach*.47:0)
  }
 }
 // Place the wrist on the moving handle with a two-link arm.
 function grasp(handle,weight){
  if(!weight)return;
  const {upper,fore}=arms[1],up=V(0,-1,0);
  body.updateWorldMatrix(true,false);
  const shoulder=upper.position,axis=body.worldToLocal(handle.clone()).sub(shoulder);
  const span=Math.min(.557,axis.length());
  axis.normalize();
  const bend=V(0,-1,0);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  const elbow=axis.clone().multiplyScalar(span*.5).addScaledVector(bend,Math.sqrt(.28**2-span**2/4));
  const qa=new T.Quaternion().setFromUnitVectors(up,elbow.clone().normalize());
  const qb=new T.Quaternion().setFromUnitVectors(up,axis.multiplyScalar(span).sub(elbow).normalize());
  upper.quaternion.slerp(qa,weight);fore.quaternion.slerp(qa.clone().invert().multiply(qb),weight)
 }
 return {root,hips,body,head,eyes,cap,legs,arms,pose,grasp}
}
const chauffeur=human(true);
let rider=guests[guestIndex]=human(false);
const driverDoor=doors.find(h=>h.s<0&&!h.i).hinge,guestDoor=doors.find(h=>h.s>0&&h.i).hinge;
const path=new T.CatmullRomCurve3([[-1.52,-.16],[-1.56,1.88],[-1.32,2.77],[0,3.07],[1.51,2.87],[1.97,1.17]].map(([a,b])=>V(a,0,b)));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)};
const mix=(a,b,u)=>a+(b-a)*u;
// Store the curb-to-entrance path in the site's own frame. This keeps it
// aligned even when the taxi stops at either end of the 19 m stopping zone.
let exitWalk=null;
function planExit(site){
 scenery();
 const root=site.root;
 const local=(px,pz)=>root.worldToLocal(V(px,.14,pz));
 const points=[local(x+2.21,2.07),local(11.7,1.8),V(0,.14,17.8),V(0,.14,9.6)];
 for(const [px,pz] of site.entry.points)points.push(V(px,.14,pz));
 const curve=new T.CatmullRomCurve3(points),length=curve.getLength();
 // Use distance along the path for a constant stride. Play the longer walk
 // at a modestly accelerated rate, keeping the door action in real time.
 return {site,curve,length,duration:length/2.32}
}
function lobbyDoor(site,open){
 for(const {leaf,base,side} of site.sliders||[])leaf.position.x=base+side*open*1.02
}
function leaving(t){
 const {curve,site,length,duration}=exitWalk;
 const step=ease(t,6.06,7.73),rise=ease(t,6.05,6.97);
 const u=clamp((t-7.73)/duration,0,1);
 const local=curve.getPointAt(u),tan=curve.getTangentAt(u);
 const foot=site.root.localToWorld(local.clone());
 const dir=tan.transformDirection(site.root.matrixWorld);
 const face=Math.atan2(dir.x,dir.z),rotate=ease(t,7.12,8.24);
 const angle=mix(3.14,1.04,rise)+rotate*(face-1.04);
 const px=mix(.423,foot.x-x,step),pz=mix(.736,foot.z,step);
 const pace=Math.sin(step*pi)*.87+ease(t,7.59,7.93)*(1-ease(u,.967,1));
 rider.root.visible=t>5.24;
 rider.pose(px,pz,angle,step*8.9+length*u*4.9,pace,1-rise,0,.39*Math.sin(rise*pi));
 const stair=ease(local.z,7.8,7.32)*.11+ease(local.z,6.78,6.33)*.13+ease(local.z,5.77,5.32)*.13;
 rider.root.position.y=.14*ease(x+px,8.31,8.82)+stair;
 if(site.sliders){
  const opening=ease(local.z,site.entry.glass+3,site.entry.glass+.65);
  lobbyDoor(site,opening*(1-ease(t,7.73+duration+.05,7.73+duration+.84)))
 }
 return {u,foot:rider.root.position.clone().add(cast.position)}
}
function followPassenger(t,portrait,walk){
 const {site}=exitWalk;
 // Arc around behind the passenger as the driver closes the door.
 const transition=ease(t,8.16,10.92),approach=ease(walk.u,.18,.84);
 if(!transition)return;
 const offset=portrait?8.25:6.45;
 const angle=mix(1.56,-.87,ease(t,8.16,11.48));
 const focus=walk.foot.clone();focus.y+=mix(1.01,site.k===5?2.56:2.13,approach);
 const radius=mix(offset,portrait?7.35:8.05,approach);
 const tracking=V(walk.foot.x+Math.sin(angle)*radius,walk.foot.y+mix(3.28,1.92,approach),walk.foot.z+Math.cos(angle)*radius);
 cam.position.lerp(tracking,transition);look.lerp(focus,transition);
 cam.fov=mix(cam.fov,portrait?66:51,transition);
 cam.updateProjectionMatrix()
}
function startBoarding(){
 exitWalk=state===2?planExit(arrivedSite):null;
 stageLength=exitWalk?7.73+exitWalk.duration+1.19:12.8;
 boarding=true;stageTime=0;waitingZ=-distance();resetInput();backing=false;
 $('welcome').hidden=false;document.body.classList.add('boarding');
 silence()
}
function endBoarding(){
 if(!boarding)return;
 driverDoor.rotation.y=guestDoor.rotation.y=0;
 stageTime=0;boarding=false;arrival=0;cast.visible=false;
 $('welcome').hidden=true;document.body.classList.remove('boarding');
 if(exitWalk){
  lobbyDoor(exitWalk.site,0);exitWalk=null;
  state=3;arrival=3.4;
  message('Đã trả khách · '+arrivedSite.short);say('done')
 }else{
  state=2;tripMetres=0;
  message('Đã đón khách · '+arrivedSite.short);say('drop')
 }
 gpsCue='';resetInput();reroute();updateTurns();refreshTrip();last=0
}
$('skip').onclick=endBoarding;
function serviceShot(portrait){
 const t=stageTime;
 const depart=ease(t,.42,1.46)-ease(t,11.45,12.43);
 driverDoor.rotation.y=-1.08*(ease(t,0,.7)-ease(t,1.36,1.95)+ease(t,10.93,11.57)-ease(t,12.04,12.8));
 const open=ease(t,5.16,6)-ease(t,7.81,8.62);
 guestDoor.rotation.y=1.14*open;
 const span=t<7?clamp((t-1.86)/3.21,0,1):1-clamp((t-8.51)/2.51,0,1);
 const pos=path.getPointAt(span),dir=path.getTangentAt(span),reverse=t>=8.51;
 const walking=ease(t,1.74,2.09)-ease(t,4.84,5.16)+ease(t,8.46,8.86)-ease(t,10.79,11.21);
 const service=ease(t,4.7,5.23)-ease(t,8.53,8.96);
 const facing=Math.atan2(dir.x,dir.z)+(reverse?pi:0);
 let angle=facing;
 if(t<2.1)angle=mix(-1.9,facing,ease(t,1.04,2.1));
 if(t>10.93)angle=mix(facing,1.64,ease(t,10.93,11.62));
 angle=Math.atan2(mix(Math.sin(angle),-.84+open*.78,service),mix(Math.cos(angle),-.48,service));
 const reach=ease(t,4.89,5.16)-ease(t,6.05,6.34)+ease(t,7.47,7.81)-ease(t,8.62,8.9);
 const aside=ease(t,5.93,6.51)-ease(t,7.29,7.78);
 chauffeur.root.visible=t>.3&&t<12.52;
 chauffeur.pose(mix(-.43,pos.x,depart)-service*(1-open)*.48+aside*.15,mix(-.283,pos.z,depart)-.29*open-.52*aside,angle,(reverse?2-span:span)*38,walking,1-depart,reach,.21*reach+.26*Math.sin(depart*pi));
 if(reach>0){
  const handle=guestDoor.localToWorld(V(.094,1.035,.877));
  chauffeur.grasp(handle,reach)
 }
 const walk=exitWalk?leaving(t):null;
 if(!walk){
 const approach=ease(t,0,5.26),stepIn=ease(t,6.09,7.73),sit=ease(t,6.87,7.73);
 const px=mix(9.59-x,2.21,approach),pz=mix(waitingZ,2.07,approach);
 rider.root.visible=t<7.75;
 rider.pose(mix(px,.423,stepIn),mix(pz,.736,stepIn),mix(Math.atan2(2.52-(9.59-x),2.32-waitingZ),-2.08,ease(t,4.23,5.38))-sit*.95,
  approach*Math.hypot(9.59-x-2.52,waitingZ-2.32)*4.9+stepIn*11,Math.sin(approach*pi)*.92+Math.sin(stepIn*pi),sit,0,Math.sin(stepIn*pi)*.32);
 write('phase',t<1.8?'Tài xế xuống xe':t<5.12?'Đón khách tại '+arrivedSite.short:t<7.86?'Mời khách lên xe':t<8.63?'Đóng cửa xe':'Tài xế trở lại ghế lái');
 }else{
  write('phase',t<1.8?'Tài xế xuống xe':t<5.12?'Trả khách tại '+arrivedSite.short:t<7.73?'Mời khách xuống xe':t<8.64?'Đóng cửa xe':arrivedSite.entry.label)
 }
 const orbit=ease(t,1.6,5.44)-(walk?0:ease(t,8.44,11.75));
 const az=mix(-1.26,1.56,orbit),radius=(portrait?9.55:6.6)+service*.22;
 cam.position.set(x+Math.sin(az)*radius,2.12+Math.cos(az)*1.01,Math.cos(az)*radius+.38);
 look.set(x+Math.sin(az)*.66,.82,portrait?.25:.85+service*.22);
 cam.fov=portrait?74:46;cam.updateProjectionMatrix();
 if(walk)followPassenger(t,portrait,walk);
 car.visible=true;cabin.visible=false;stop.visible=false;
 for(const s of places)s.post.visible=false;
 for(const a of cars)if(Math.abs(a.d)<9&&Math.abs(a.dx)<3.5)a.p.visible=false
}
function castFrame(){
 cast.position.x=x;cast.visible=boarding||state===1&&Math.abs(distance())<67;
 if(!cast.visible||boarding)return;
 rider.root.visible=true;chauffeur.root.visible=false;
 rider.pose(9.59-x,-distance(),-1.23,0)
}
// Pedestrians keep their own stride and pace on each pavement. Share the rigs
// across city blocks and only animate those within view.
const walkers=[];
for(let i=0;i<6;i++){
 const actor=human(false,[2,1,4,3,5,0][i]);
 const anchor=group(world);
 anchor.add(actor.root);
 const shade=contact(anchor,1.13,.66,.71);shade.position.y=.154;
 walkers.push({anchor,actor})
}
function streetLife(){
 for(let i=0;i<walkers.length;i++){
  const {anchor,actor}=walkers[i];
  const side=i%2?1:-1,dir=i%3?1:-1;
  const pace=.96+.15*(i%4);
  const offset=(i*33+29+dir*time*pace)%196;
  const cycle=((offset+196)%196);
  const d=cycle>98?196-cycle:cycle;
  const along=34+d*1.29,delta=along-t;
  anchor.visible=(!(boarding||restTime)||side<0)&&delta>-6&&delta<(smooth?60:93)&&Math.abs(delta)>1;
  if(!anchor.visible)continue;
  place(anchor,edge,along,side*(i<4?9.53:10.68));
  const step=time*pace*5.63+2.4*i,sign=dir*(cycle>98?-1:1);
  actor.pose(0,0,sign>0?pi:0,step,.77);
  actor.root.position.y=.14
 }
}
