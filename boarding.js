// The cast and hinges live in vehicle space, so a stop on any of the four
// street headings uses the same contact points. Facing is local +Z.
let boarding=false,stageTime=0,waitingZ=0;
const stageLength=12.8;
const cast=group(scene);
const fabric=c=>new T.MeshPhongMaterial({color:c,shininess:7,specular:0x151b22});
function human(staff){
 const root=group(cast),hips=group(root),body=group(hips),skinTone=staff?0xce8660:0xe0a27d;
 const cloth=staff?0x009b9c:0xff9e37,pants=staff?0x142136:0x394868,shoe=staff?0x09131c:0xe3ebf3;
 const unitSphere=new T.SphereGeometry(1,10,8);
 function limb(parent,c,x,y,z,w,h,d){
  const m=mesh(parent,unitSphere,fabric(c),x,y,z);m.scale.set(w,h,d);return m
 }
 limb(hips,pants,0,0,0,.165,.12,.122);
 limb(body,cloth,0,.27,0,.201,.31,.132);
 limb(body,cloth,0,.108,0,.17,.147,.122);
 limb(body,skinTone,0,.55,0,.07,.113,.073);
 const head=group(body,0,.674,0);
 limb(head,skinTone,0,0,0,.109,.148,.116);
 limb(head,skinTone,0,-.012,.111,.017,.022,.017);
 limb(head,0x231c22,0,.074,-.023,.126,.106,.125);
 limb(head,0x231c22,0,.021,-.068,.112,.123,.073);
 for(let s of [-1,1]){
  limb(head,0x2a1d1c,s*.044,.006,.109,.009,.009,.007);
  limb(head,skinTone,s*.106,-.015,-.012,.018,.033,.023)
 }
 if(staff){
  limb(head,0x005960,0,.112,-.002,.13,.089,.139);
  limb(head,0x008587,0,.083,.116,.139,.015,.089);
  for(let s of [-1,1])rod(body,0xb1ffff,[s*.1,.51,.064],[0,.414,.131],.027);
  box(body,0xeeffff,-.09,.35,.119,.083,.038,.01)
 }else{
  limb(head,0x281923,0,-.039,-.104,.143,.243,.085);
  rod(body,0x542930,[-.176,.468,.05],[.15,.041,.118],.031);
  box(body,0x914329,.153,.056,.12,.19,.152,.087)
 }
 const legs=[],arms=[];
 for(let s of [-1,1]){
  let thigh=group(hips,.096*s,0,0),calf=group(thigh,0,-.421,0);
  limb(thigh,pants,0,-.194,0,.091,.266,.101);
  limb(calf,pants,0,-.203,0,.07,.247,.081);
  limb(calf,shoe,0,-.39,.049,.081,.061,.147);
  legs.push({thigh,calf,s});
  const upper=group(body,s*.195,.422,0),fore=group(upper,0,-.282,0);
  limb(upper,cloth,0,-.086,0,.083,.151,.09);
  limb(upper,skinTone,0,-.218,0,.056,.113,.057);
  limb(fore,skinTone,0,-.116,0,.05,.153,.052);
  limb(fore,skinTone,0,-.27,.008,.045,.08,.042);
  arms.push({upper,fore,s})
 }
 // Batch each rigid segment, preserving the animated joint hierarchy.
 const parts=[];root.traverse(o=>{if(o.isGroup)parts.push(o)});parts.forEach(o=>batch(o));
 root.scale.setScalar(staff?1:.955);
 function pose(px,pz,angle,step,motion=0,seated=0,reach=0,lean=0){
  root.position.set(px,px+x>8.55?.14:0,pz);root.rotation.y=angle;
  hips.position.y=.868+motion*.023*Math.cos(step*2)-seated*.305;
  body.rotation.x=.065+lean;head.rotation.x=-lean*.6;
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
 return {root,pose,grasp}
}
const chauffeur=human(true),rider=human(false);
const driverDoor=doors.find(h=>h.s<0&&!h.i).hinge,guestDoor=doors.find(h=>h.s>0&&h.i).hinge;
const path=new T.CatmullRomCurve3([[-1.52,-.16],[-1.56,1.88],[-1.32,2.77],[0,3.07],[1.51,2.87],[1.97,1.17]].map(([a,b])=>V(a,0,b)));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)};
const mix=(a,b,u)=>a+(b-a)*u;
function startBoarding(){
 boarding=true;stageTime=0;waitingZ=-distance();resetInput();backing=false;
 $('welcome').hidden=false;document.body.classList.add('boarding');
 silence()
}
function endBoarding(){
 if(!boarding)return;
 driverDoor.rotation.y=guestDoor.rotation.y=0;
 stageTime=0;boarding=false;arrival=0;cast.visible=false;
 $('welcome').hidden=true;document.body.classList.remove('boarding');
 state=2;tripMetres=0;gpsCue='';resetInput();reroute();updateTurns();refreshTrip();
 message('Đã đón khách · '+arrivedSite.short);say('drop');last=0
}
$('skip').onclick=endBoarding;
function serviceShot(portrait){
 const t=stageTime;
 const depart=ease(t,.42,1.46)-ease(t,11.45,12.43);
 driverDoor.rotation.y=-1.08*(ease(t,0,.7)-ease(t,1.36,1.95)+ease(t,10.93,11.57)-ease(t,12.04,12.8));
 const open=ease(t,5.16,6)-ease(t,7.81,8.62);
 guestDoor.rotation.y=1.14*open;
 const span=t<7?clamp((t-1.86)/3.21,0,1):1-clamp((t-8.51)/2.51,0,1);
 const pos=path.getPointAt(span),dir=path.getTangentAt(span),reverse=t>8.55;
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
 chauffeur.pose(mix(-.43,pos.x,depart)-service*(1-open)*.48+aside*.15,mix(-.283,pos.z,depart)-.29*open-.52*aside,angle,span*38,walking,1-depart,reach,.21*reach+.26*Math.sin(depart*pi));
 if(reach>0){
  const handle=guestDoor.localToWorld(V(.094,1.035,.877));
  chauffeur.grasp(handle,reach)
 }
 const approach=ease(t,0,5.26),stepIn=ease(t,6.09,7.73),sit=ease(t,6.87,7.73);
 const px=mix(9.59-x,2.21,approach),pz=mix(waitingZ,2.07,approach);
 rider.root.visible=t<7.75;
 rider.pose(mix(px,.423,stepIn),mix(pz,.736,stepIn),mix(Math.atan2(2.52-(9.59-x),2.32-waitingZ),-2.08,ease(t,4.23,5.38))-sit*.95,
  approach*Math.hypot(9.59-x-2.52,waitingZ-2.32)*4.9+stepIn*11,Math.sin(approach*pi)*.92+Math.sin(stepIn*pi),sit,0,Math.sin(stepIn*pi)*.32);
 write('phase',t<1.8?'Tài xế xuống xe':t<5.12?'Đón khách tại '+arrivedSite.short:t<7.86?'Mời khách lên xe':t<8.63?'Đóng cửa xe':'Tài xế trở lại ghế lái');
 const orbit=ease(t,1.6,5.44)-ease(t,8.44,11.75);
 const az=mix(-1.26,1.56,orbit),radius=(portrait?9.55:6.6)+service*.22;
 cam.position.set(x+Math.sin(az)*radius,2.12+Math.cos(az)*1.01,Math.cos(az)*radius+.38);
 look.set(x+Math.sin(az)*.66,.82,portrait?.25:.85+service*.22);
 cam.fov=portrait?74:46;cam.updateProjectionMatrix();
 car.visible=true;cabin.visible=false;stop.visible=false;
 for(const s of sites)s.post.visible=false;
 for(const a of cars)if(Math.abs(a.d)<9&&Math.abs(a.dx)<8)a.p.visible=false
}
function castFrame(){
 cast.position.x=x;cast.visible=boarding||state===1&&Math.abs(distance())<67;
 if(!cast.visible||boarding)return;
 rider.root.visible=true;chauffeur.root.visible=false;
 rider.pose(9.59-x,-distance(),-1.23,0)
}
