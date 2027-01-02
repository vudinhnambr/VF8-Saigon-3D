// One visit, one debit. The return walk is a separate phase of the same visit.
const restPrice=kind=>kind===4?30000:kind===5?80000:45000;
let visit=null;
const rooms=new Map();
function startRest(){
 if(visit||!restSite||state!==restSite.kind)return;
 resetInput();backing=false;energy=0;
 const site=restSite,meal=state===4,charging=state===6,price=restPrice(state);
 if(charging){
  restTime=6.5;
  visit={site,meal:false,charging:true,price,duration:restTime};
 }else{
  const {curve,length}=planExit(site);
  const aisle=new T.CatmullRomCurve3([...path.points.slice(0,5),V(2.21,0,2.07)]);
  const curb=aisle.getLength(),walk=length/3.05,leg=1.88+curb/2.36+walk;
  const inside=meal?8.2:11.2;
  restTime=2*leg+inside;
  visit={site,meal,charging:false,price,curve,length,aisle,curb,leg,walk,inside,duration:restTime};
 }
 total-=price;write('cash',money(total));saveProgress?.();
 silence();document.body.classList.add('resting');$('restCard').hidden=false;
 write('restHint','−'+money(price)+'  ·  Còn '+money(total));
 $('restFill').style.transform='scaleX(0)'
}
function tickRest(dt){
 restTime=Math.max(0,restTime-dt);
 if(!restTime)finishRest()
}
function driverOutside(){
 if(chauffeur.root.parent!==cast)cast.add(chauffeur.root);
 chauffeur.root.scale.setScalar(1);chauffeur.root.rotation.set(0,0,0)
}
function finishRest(){
 if(!visit)return;
 const {meal,charging,price,site}=visit;
 visit=null;restTime=0;if(!charging)lobbyDoor(site,0);driverDoor.rotation.y=0;
 driverOutside();cast.visible=chauffeur.root.visible=false;
 if(charging)charge=100;else if(meal)fullness=100;else stamina=100;
 saveProgress?.();
 $('restCard').hidden=true;document.body.classList.remove('resting');
 resetInput();restSite=null;state=0;gpsCue='';last=0;
 if(needKind()){guideTo(needKind());return}
 reroute();updateTurns();newOffer(n);
 message((charging?'Đã sạc đầy pin':meal?'Đã ăn no':'Đã ngủ đủ')+' · 100% · −'+money(price))
}
$('restSkip').onclick=()=>{if(!paused)finishRest()};
function restShot(portrait){
 const {duration,site,meal,charging,curve,length,aisle,curb,leg,walk,inside}=visit;
 const elapsed=duration-restTime;
 $('restFill').style.transform='scaleX('+(elapsed/duration)+')';
 write('restCount',Math.ceil(restTime)+' s');
 if(charging){
  const pct=Math.min(100,Math.round(charge+(100-charge)*(elapsed/duration)));
  write('restTitle','Đang sạc nhanh tại '+site.short+' · '+pct+'%');
  cast.visible=stop.visible=cabin.visible=false;car.visible=true;
  for(const s of places)s.post.visible=false;
  const az=mix(-.9,1.25,elapsed/duration),rad=portrait?8.8:6.6;
  cam.position.set(x+Math.sin(az)*rad,2.25,Math.cos(az)*rad);
  look.set(x+1.1,.95,0);cam.fov=portrait?68:48;cam.updateProjectionMatrix();
  return false
 }
 const back=elapsed>=leg+inside;
 if(elapsed>=leg&&!back){
  lobbyDoor(site,0);cast.visible=false;
  renderRoom(site,elapsed-leg,inside,portrait);return true
 }
 driverOutside();cast.visible=chauffeur.root.visible=car.visible=true;
 rider.root.visible=stop.visible=cabin.visible=false;
 for(const s of places)s.post.visible=false;
 for(const a of cars)if(Math.abs(a.d)<10&&Math.abs(a.dx)<3.5)a.p.visible=false;
 const k=back?restTime:elapsed,up=ease(k,.36,1.42);
 driverDoor.rotation.y=-1.1*(ease(k,0,.65)-ease(k,1.34,1.94));
 const u=clamp((k-1.88)/(curb/2.36),0,1);
 const w=clamp((k-leg+walk)/walk,0,1);
 const local=curve.getPointAt(w);
 const ground=site.root.localToWorld(local.clone());
 const dir=w>0?curve.getTangentAt(w).transformDirection(site.root.matrixWorld):aisle.getTangentAt(u);
 const foot=w>0?ground:aisle.getPointAt(u).add(cast.position);
 const facing=Math.atan2(dir.x,dir.z)+(back?pi:0);
 const lookAhead=ease(k,1.03,1.95);
 const angle=Math.atan2(mix(-1,Math.sin(facing),lookAhead),mix(-.22,Math.cos(facing),lookAhead));
 const gait=ease(k,1.7,2.1);
 const dx=mix(-.43,foot.x-x,up),dz=mix(-.31,foot.z,up);
 chauffeur.root.visible=k>.24;
 chauffeur.pose(dx,dz,angle,(back?-1:1)*(curb*u+length*w)*4.64,gait,1-up,0,.26*Math.sin(up*pi));
 const stairs=.11*ease(local.z,7.84,7.32)+.13*ease(local.z,6.8,6.3)+.13*ease(local.z,5.78,5.31);
 chauffeur.root.position.y=.14*ease(dx+x,8.27,8.75)+stairs;
 lobbyDoor(site,ease(local.z,7.73,5.45));
 const title=k<1.9?(back?'Trở lại ghế lái':'Tài xế xuống xe'):back?'Đi bộ về xe':'Đi vào '+site.name;
 write('restTitle',title);
 // Orbit around the tailgate before picking up the line of the walkway.
 const az=mix(-1.25,.1,ease(u,0,.88));
 const dist=portrait?8.65:6.35;
 cam.position.set(x+Math.sin(az)*dist,2.45,Math.cos(az)*dist+1);
 look.set(x+dx*.51,back?.66:.59,dz*.55);
 const follow=ease(k,leg-walk-.65,leg-walk+1.87);
 const radius=portrait?7.8:6.55;
 const target=V(foot.x-.764*radius,3.16,foot.z+.645*radius);
 cam.position.lerp(target,follow);
 look.lerp(V(foot.x,1.25+ease(w,.32,.95)*.79,foot.z),follow);
 cam.fov=portrait?73:53;cam.updateProjectionMatrix();
 return false
}
// Interior sets are built only on first entry. The same articulated chauffeur
// is moved between the street and the interior rather than cloned.
function makeRoom(site){
 const meal=site.kind===4,pho=site.short==='Phở Đêm';
 const room=new T.Scene(),shell=group(room);
 room.background=new T.Color(0x101825);
 room.add(new T.HemisphereLight(0xfff4e7,0xd7b7b0,meal?1.29:1.03));
 add(room,new T.DirectionalLight(0xffedcb,meal?1.6:.74),2,4,2);
 add(room,new T.PointLight(meal?0xffc78d:0xffa047,5.9,5.5),-.99,1.58,-.92);
 add(room,new T.DirectionalLight(0x79c3ff,.76),-4,1,-1);
 const timber=0x945136,ink=0x1f2735,brass=0xdfa651,linen=0xf2e3cc;
 const b=(c,...a)=>box(shell,fabric(c),...a);
 const o=(c,...a)=>oval(shell,fabric(c),...a);
 const cyl=(c,x,y,z,r,h,top=r)=>mesh(shell,new T.CylinderGeometry(top,r,h,24),fabric(c),x,y,z);
 const shade=(x,z,w,d,y=.004)=>{const a=contact(room,w,d,.63);a.position.set(x,y,z)};
 const lamp=(x,y,z,r)=>{
  cyl(brass,x,y-.16,z,.027,.34);
  mesh(shell,new T.CylinderGeometry(r*.71,r,.29,24),0xffc269,x,y,z);
  cyl(0xffdd99,x,y-.15,z,r+.005,.022);
  glow(room,0xffad4a,x,y-.075,z+.09,r*5,r*5,.45)
 };
 // Walnut floorboards, wall moulding and a lit city window.
 for(let j=-16;j<=16;j++){
  b([0x643d31,0x795044,0x694336,0x714b38][j&3],0,-.044,j*.31,11,.087,.306);
  for(let i=-1;i<2;i++)b(0x35212b,i*3.5+rnd(j+30)*2.3,0,j*.31,.01,.002,.31)
 }
 b(meal?0x3e544b:0x354568,0,1.84,-2.22,10,4,.17);
 b(meal?0x354b43:0x222e4d,-3.03,1.85,.3,.12,4,7);
 for(let i=-35;i<=35;i++){
  b(i%3?timber:0x744535,i*.14,.47,-2.102,.125,.96,.065);
  if(i>9)b(0x724532,i*.14,1.98,-2.102,.051,2.36,.082)
 }
 b(brass,0,.95,-2.063,10,.021,.06);
 const city=texture(768,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#091026');g.addColorStop(.62,'#305981');g.addColorStop(1,'#927a92');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<28;j++){
   const px=32*j-30,height=j===12?410:60+Math.floor(rnd(j+87)*258);
   c.fillStyle='#0c182a';c.fillRect(px,h-height,42,height);
   for(let q=0;q<height-10;q+=11)for(let k=0;k<4;k++){
    c.fillStyle=rnd(q*j+k)>.67?'#ffcc7d':'#1c4868';c.fillRect(px+1+8*k,h-q-7,5,5)
   }
   if(j===12){c.fillStyle='#97ebff';c.fillRect(px+2,h-height,2,height);c.fillRect(px+19,h-height-56,2,56)}
  }
 });
 for(let i=0;i<2;i++){
  const win=group(room);
  if(!i)b(ink,-1.46,1.79,-2.045,2.68,1.62,.06);
  panel(win,city,0,1.81,0,2.55,1.52);
  for(let s of [-1,0,1])box(win,ink,s*1.27,1.81,.03,.033,1.57,.067);
  box(win,timber,0,1.014,.07,2.78,.06,.16);
  if(i){win.position.set(-2.936,0,-.17);win.rotation.y=pi/2}
  else win.position.set(-1.46,0,-2)
 }
 function plant(x,z){
  shade(x,z,.72,.56);cyl(0xc5ad8e,x,.191,z,.14,.38,.214);
  for(let i=0;i<18;i++){
   let a=i*2.4,leaf=o(i%2?0x2a7955:0x3e956b,x+.147*Math.sin(a),.54+.25*rnd(i),z+.17*Math.cos(a),.065,.35,.049);
   leaf.rotation.z=Math.sin(a);leaf.rotation.x=-Math.cos(a)
  }
 }
 plant(-2.32,-1.4);plant(1.55,-1.59);
 const label=sign(site.name.toUpperCase(),meal?'#712c25':'#1b2c48',meal?'#ffdb9b':'#fae9c7',88);
 b(brass,.71,1.91,-2.015,1.51,.43,.06);
 panel(room,label,.71,1.91,-1.98,1.46,.38);
 let spoon,portion,duvet;
 if(meal){
  const table=(x,z)=>{
   shade(x,z,2.23,1.49);b(0x532e20,x,.709,z,1.39,.062,.77);
   for(let i=-2;i<=2;i++)b(i%2?0xc6864a:0xc98b51,x,.75,z+i*.151,1.4,.028,.15);
   for(const d of [-1,1])for(const r of [-1,1])b(0x362328,x+d*.593,.352,z+r*.289,.059,.704,.059)
  };
  table(0,.745);table(-1.91,-.36);
  for(let [x,z] of [[0,0],[-1.91,.356],[-1.91,-1.13],[0,1.55]]){
   cyl(0xa73d29,x,.42,z,.214,.066);shade(x,z,.75,.64);
   for(let d of [-1,1])for(let s of [-1,1])b(timber,x+d*.113,.195,z+s*.113,.047,.39,.047)
  }
  for(const x of [-1.95,.1]){
   cyl(ink,x,2.81,.47,.009,1.43);lamp(x,2.16,.47,.23)
  }
  for(let j=0;j<3;j++){
   const x=-.537+j*.12;
   cyl([0xaa2317,0x804323,0xf8d7a1][j],x,.866,.925,.04,.204,.033);
   cyl(brass,x,.983,.925,.016,.04)
  }
  cyl(0x769bae,-.355,.847,.545,.05,.17,.06);
  cyl(0xc57d31,-.355,.933,.545,.053,.005);
  b(0x405850,0,.768,.605,.57,.005,.425);
  shade(.035,.538,.45,.35,.774);
  cyl(linen,.04,.814,.54,.1,pho?.1:.061,.163);
  cyl(0x227a85,.04,.84,.54,.144,.009,.146);
  portion=group(room,.04,pho?.865:.849,.54);
  mesh(portion,new T.CylinderGeometry(.149,.149,.008,32),pho?0xb86931:0xeadccb);
  for(let j=0;j<44;j++){
   const a=j*2.41,r=.126*Math.sqrt(j/44);
   oval(portion,fabric([0x4d983e,0xedc492,0xfff5dc,0x9d4325][j%4]),Math.sin(a)*r,.012,Math.cos(a)*r,.023,.009,.012,8)
  }
  if(!pho){oval(portion,fabric(0xf8f2db),-.05,.019,.03,.077,.028,.071);oval(portion,0xffb82b,-.05,.044,.03,.034,.018,.034)}
  spoon=group(room);
  rod(spoon,0xdce2ef,[0,0,0],[-.117,-.025,-.097],.017);
  oval(spoon,0xc7d5dc,-.117,-.027,-.097,.036,.008,.028);
  oval(spoon,0xffcc83,-.117,-.017,-.097,.028,.007,.019)
 }else{
  shade(.016,0,2.4,3.14);
  b(0x533839,0,.213,0,1.61,.353,2.24);
  b(0x242d4c,0,.71,-1.116,1.73,1.4,.134);
  for(let j=-3;j<=3;j++)b(0x40527a,.229*j,.824,-1.02,.222,1.036,.106);
  b(linen,0,.419,0,1.55,.157,2.11);
  for(let j=-1;j<=1;j++)o(0xe5e3ed,j*.466,.553,-.713,.301,.086,.221);
  b(0x293759,0,.209,1.044,1.564,.424,.113);
  for(let x of [-1.132,1.132]){
   b(0x73473c,x,.248,-.79,.53,.5,.468);b(brass,x,.34,-.544,.179,.025,.028);
   cyl(brass,x,.514,-.788,.098,.038);lamp(x,.93,-.788,.175)
  }
  duvet=group(room,0,.526,1.068);
  for(let i=-14;i<=14;i++){
   const y=.043+.317*Math.exp(-i*i/32)+.012*Math.cos(i*2);
   box(duvet,fabric(i%2?0x24888a:0x218184),i*.053,y/2,-.596,.054,y+.037,1.21);
   box(duvet,fabric(0x9ed6cb),i*.053,y+.018,-1.15,.054,.032,.101)
  }
  batch(duvet)
 }
 batch(shell);
 return {room,spoon,portion,duvet}
}
function renderRoom(site,sec,end,portrait){
 if(!rooms.has(site))rooms.set(site,makeRoom(site));
 const {room,spoon,portion,duvet}=rooms.get(site),meal=site.kind===4;
 const {root,hips,body,head,arms,legs}=chauffeur;
 if(root.parent!==room)room.add(root);
 root.visible=true;
 const d=Math.min(sec,end-sec),out=sec>end*.5;
 const approach=ease(d,0,1.16),sit=ease(d,1.04,1.9);
 const stride=(out?-1:1)*approach*7.5;
 const step=4*approach*(1-approach);
 const breath=Math.sin(sec*3.24);
 let phase;
 if(meal){
  phase=d<1.05?(out?'Đi ra cửa':'Đến bàn ăn'):d<1.85?(out?'Đứng dậy':'Ngồi vào bàn'):'Đang ăn';
  const lift=(.5-.5*Math.cos((sec-1.93)*pi*1.18))*ease(d,1.93,2.36);
  const lean=.19*sit+.153*lift;
  const turn=(out?1:-1)*pi/2*(1-ease(d,.81,1.26));
  chauffeur.pose(1.55*(1-approach),-.09*(1-approach),turn,stride,step,sit,0,lean);
  root.position.y=0;
  head.rotation.x=.23*sit-.19*lift;
  const arm=arms[0];
  arm.upper.rotation.x-=.45*sit;arm.fore.rotation.x-=.43*sit;
  spoon.position.set(.181-.048*lift,.906+.211*lift,.631-.169*lift);
  spoon.rotation.z=-.17+.29*lift;
  spoon.visible=d>1.55;
  chauffeur.grasp(spoon.position,ease(d,1.39,1.91));
  portion.scale.setScalar(1-.32*ease(sec,2,end-1.74));
  cam.position.set(mix(1.98,.93,ease(d,.86,2.41)),1.46+lift*.04,portrait?3.16:2.51);
  look.set(.68*(1-approach),.87,.19);
  cam.fov=mix(portrait?56:49,portrait?42:36,ease(d,1.13,2.9))
 }else{
  const lie=ease(d,1.82,3.04);
  phase=d<1.04?(out?'Đi ra cửa':'Đi đến giường'):d<2.98?(out?'Thức dậy':'Lên giường'):'Đang ngủ';
  const turn=pi/2+(out?0:pi)*(1-ease(d,.71,1.27));
  chauffeur.pose(1.11+1.22*(1-approach)-.47*sit-.64*lie,0,turn*(1-lie),stride,step,sit);
  root.position.y=0;hips.position.y+=.058*sit+.008*lie*breath;
  body.rotation.x=mix(.065,-1.506+.008*breath,lie);
  chauffeur.eyes.scale.y=1-.94*lie;chauffeur.cap.visible=d<1.9;
  head.rotation.x=.186*lie;head.rotation.y=.19*lie;
  for(const {thigh,calf} of legs){
   thigh.rotation.x=mix(thigh.rotation.x,-1.584,lie);
   calf.rotation.x=mix(calf.rotation.x,.044,lie)
  }
  for(const {upper,fore,s} of arms){
   upper.rotation.x=mix(upper.rotation.x,-.16,lie);
   upper.rotation.z=s*(.11+.093*lie);
   fore.rotation.x=mix(fore.rotation.x,-.2,lie)
  }
  duvet.scale.z=.148+.852*ease(d,2.43,3.42);
  cam.position.set(portrait?4.33:3.18,2.32,portrait?2.84:1.34);
  look.set(.97*(1-sit),.87-.3*lie,.03);
  cam.fov=mix(portrait?56:49,portrait?53:34,ease(d,1.06,3.22))
 }
 write('restTitle',phase+' · '+site.name);
 cam.updateProjectionMatrix();cam.lookAt(look);
 renderer.setRenderTarget(null);renderer.render(room,cam)
}
