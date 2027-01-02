// One trip state drives the touch screen, navigation, dashboard and shortcuts.
let lastTablet=0,seconds=10,refreshAt=0,prevMap='',wheelTouch=null,wheelInput=0,padAxis=0;
const arrows=['turnL','forward','turnR'],direction=['Rẽ trái','Đi thẳng','Rẽ phải'];
const gear=()=>restTime||state===3||panelOpen&&Math.abs(v)<.1?'P':backing?'R':Math.abs(v)<.05&&!keys.gas?'N':'D';
const surgeNow=()=>rainfall?1.2:daylight<.4?1.15:1;
const meter=()=>{
 const s=state>=2?tripSurge:surgeNow();
 const base=state===3?jobs[n][2]:12000+Math.max(0,jobs[n][2]-12000)*Math.min(.995,tripMetres/jobs[n][3]);
 return Math.round((base+(state>=2?waitFee:0))*s/100)*100
};
function renderModel(){
 // Use the same VF 8 geometry and materials, with a dedicated studio camera.
 const studio=new T.Scene(),camera=new T.PerspectiveCamera(27,680/342,.1,40);
 camera.layers.enableAll();camera.position.set(-6.3,3.67,-6.35);camera.lookAt(0,.88,0);
 const copy=car.clone();copy.traverse(o=>{if(o.isSprite)o.visible=false});studio.add(copy);
 studio.add(new T.HemisphereLight(0xeaffff,0xaebfcc,1.5));
 add(studio,new T.DirectionalLight(0xc1f6ff,2),2,5,-4);
 add(studio,new T.DirectionalLight(0xe6ffff,1.6),-5,2,-1);
 const shade=texture(256,256,c=>{
  const g=c.createRadialGradient(128,128,0,128,128,127);
  g.addColorStop(0,'#000e');g.addColorStop(.6,'#0008');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,256,256)
 });
 panel(studio,shade,0,-.02,0,3.5,6.5,0,-pi/2);
 const dst=$('model'),w=dst.width,h=dst.height,out=new T.WebGLRenderTarget(w,h,{samples:2});
 out.texture.colorSpace=T.SRGBColorSpace;
 const data=new Uint8Array(w*h*4);
 renderer.setClearColor(0,0);renderer.setRenderTarget(out);renderer.render(studio,camera);renderer.readRenderTargetPixels(out,0,0,w,h,data);renderer.setRenderTarget(null);
 let c=dst.getContext('2d'),im=c.createImageData(w,h);
 for(let j=0;j<h;j++)im.data.set(data.subarray(j*w*4,(j+1)*w*4),(h-1-j)*w*4);
 c.putImageData(im,0,0);out.dispose();shade.map.dispose()
}
function dashPosition(){
 const hit=$('dashHit');hit.hidden=mode!==1||backing||!!arrival;
 if(hit.hidden)return;
 const p=dashMount.position.clone().add(cabin.position).project(cam);
 const w=innerHeight*.31*dashMount.scale.x/(1.242*Math.tan(cam.fov*pi/360));
 Object.assign(hit.style,{width:w+'px',height:w*9/16+'px',left:((p.x+1)*innerWidth-w)/2+'px',top:((1-p.y)*innerHeight-w*9/16)/2+'px'})
}
// Trace the real lane and the selected branch, including the arc through the junction.
// In free drive only the tablet previews an offer. The HUD shows the road ahead.
function roadTrace(start){
 const route=goal?plan:[edge,nextEdge()];
 const line=[start],lane=x;
 for(let i=0;i<route.length;i++){
  const e=route[i],f=route[i+1];
  if(!f){line.push(point(e,goal?goal.t:78,goal?6.25:lane));break}
  const a=point(e,L-R,lane),b=point(f,R,lane);
  const turn=sides(e,f);
  if(!i&&t>=L-R&&locked){
   const u=clamp((t-L+R)/(2*R),0,1);
   for(let j=1;j<=6;j++)line.push(bendPoint(e,f,lane,u+(1-u)*j/6));
  }else{
   line.push(a);
   if(turn)for(let j=1;j<6;j++)line.push(bendPoint(e,f,lane,j/6));
   line.push(b)
  }
 }
 return line
}
function drawMap(canvas,kind){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,full=kind==='full',mini=kind==='mini';
 const resting=state>=4,a=resting?null:sites[routes[n][0]],b=resting?restSite:sites[routes[n][1]],pos=driver();
 const carPoint={x:pos.x+x*Math.cos(pos.theta),z:pos.z+x*Math.sin(pos.theta)};
 const preview=!state&&!mini;
 const trace=preview?[point(a.e,a.t),...jobs[n][4].slice(1).map(e=>e.a),point(b.e,b.t)]:
  state===3?[carPoint]:roadTrace(carPoint);
 const free=mini&&!state;
 const xs=trace.map(p=>p.x),ys=trace.map(p=>p.z);
 let cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 let scale=Math.min(w/(Math.max(...xs)-Math.min(...xs)+200),h*.39/(Math.max(...ys)-Math.min(...ys)+65),3.2);
 if(full){cx=cy=288;scale=.79}
 if(mini){cx=carPoint.x;cy=carPoint.z;scale=.88}
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#0d2133';c.fillRect(0,0,w,h);
 c.translate(w/2,h*(mini?.69:full?.5:.33));if(mini)c.rotate(-pos.theta);c.scale(scale,scale);c.translate(-cx,-cy);
 function line(points,col,size){
  c.beginPath();for(const p of points)c.lineTo(p.x,p.z);
  c.strokeStyle=col;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.stroke()
 }
 for(let i=-8;i<=20;i++){
  let a=i*48;
  line([{x:a,z:-400},{x:a,z:1200}],'#19354a',3);
  line([{x:-500,z:a},{x:1300,z:a}],'#19354a',4);
  for(let j=-5;j<18;j++){
   const area=rnd(i*30+j);c.fillStyle=area>.89?'#12423f':area>.45?'#152e41':'#122739';
   c.fillRect(a+5,j*48+5,38,16+area*21)
  }
 }
 const river=[{x:507,z:-380},{x:625,z:-48},{x:660,z:142},{x:627,z:340},{x:710,z:590},{x:710,z:1100}];
 line(river,'#185675',65);line(river,'#104263',57);
 for(let e of edges)if(e.d<2){line([e.a,e.b],'#36526a',15);line([e.a,e.b],'#1f394f',11)}
 c.shadowColor='#00ffe8';c.shadowBlur=mini?7:16;
 line(trace,free?'#399de3':'#00d2b8',Math.max(5,9/scale));c.shadowBlur=0;
 line(trace,free?'#b7defe':'#87ffeb',Math.max(1,2/scale));
 for(let s of places){
  const p=point(s.e,s.t),active=!free&&(s===b||s===a&&state<=1);
  const color=s.kind?(s.kind===4?'#ffc16c':'#bdaaff'):!free&&s===b?'#ffc052':active?'#00d2b8':'#7798ad';
  const r=(active?full?9:mini?8:15:full?5:4)/scale;
  c.beginPath();c.arc(p.x,p.z,r,0,2*pi);c.fillStyle=color;c.fill();c.strokeStyle='#091b2e';c.lineWidth=3/scale;c.stroke();
  if(!mini&&(full||active)){
   const font=full?(s.kind?16:19):30;
   c.font='bold '+font/scale+'px Arial';c.textAlign='center';c.lineWidth=9/scale;
   let px=p.x,pz=p.z+((s===a||s.k===5)?-1.12:1.88)*font/scale;
   const label=s.kind===5?'Nghỉ · '+s.short:s.short;
   c.strokeText(label,px,pz);c.fillStyle=s.kind?color:active?'#fff':'#afc9dc';c.fillText(label,px,pz)
  }
 }
 if(state||full||mini||Math.abs(t-a.t)>12&&edge===a.e){
  c.save();c.translate(carPoint.x,carPoint.z);c.rotate(pos.theta);
  const r=(mini?14:full?12:23)/scale;
  c.fillStyle='#01efce33';c.beginPath();c.arc(0,0,1.75*r,0,2*pi);c.fill();
  c.beginPath();c.moveTo(0,-r);c.lineTo(r*.8,r);c.lineTo(0,r*.64);c.lineTo(-.8*r,r);c.closePath();
  c.fillStyle='white';c.fill();c.strokeStyle='#089d9a';c.lineWidth=3/scale;c.stroke();c.restore()
 }
}
function renderDash(){
 const c=smallDash.getContext('2d');
 c.fillStyle='#081626';c.fillRect(0,0,640,360);
 c.fillStyle='#fff';c.font='bold 29px Arial';c.fillText('VF  8',21,43);
 c.drawImage($('model'),0,54,218,112);
 c.fillStyle='#00d2b8';c.fillText(gear()+'   '+Math.ceil(charge)+'%',24,196);
 c.fillRect(22,218,180*charge/100,7);
 c.font='bold 23px Arial';c.fillText(Math.round(charge*4.2)+' km',23,266);
 c.fillStyle='#8fffe9';c.fillText('MỞ BẢNG ĐK',23,329);
 c.drawImage($('mini'),224,0,416,220);
 c.fillStyle='#112c3f';c.fillRect(224,220,416,140);c.fillStyle='#fff';c.font='bold 33px Arial';
 c.fillText(goal?goal.name:jobs[n][state===3?1:0],242,273,384);
 c.fillStyle='#65ffe7';c.fillText(state===2?money(meter()):state===1||state>=4?Math.round(Math.abs(distance()))+' m':money(jobs[n][2]),242,328);
 dashMap.needsUpdate=true
}
function maps(force=false){
 const key=[panelOpen,n,state,edge.a.id,edge.d,chosen?.d,locked?.d,Math.floor(t*(locked?4:1)),Math.round(x*2)].join('/');
 if(key===prevMap&&!force)return;
 prevMap=key;
 drawMap($('mini'),'mini');
 renderDash()
 if(panelOpen)drawMap($('chartMap'),'tablet')
}
function showPanel(open){
 if(open)$('reward').hidden=$('toast').hidden=true;
 panelOpen=open;resetInput();last=0;
 $('tablet').hidden=$('shade').hidden=!open;$('driveUI').hidden=open;
 if(open){silence();refreshTrip();tabletLive()}else{maps(true);updateTurns();render()}
}
function tripStars(){
 const rush=jobs[n][5]||0;
 const s=5-Math.min(3,tripFines)-(tripBumps>=2?1:0)-(rush>0&&tripRush<=0?1:0);
 return Math.max(1,s)
}
function refreshTrip(){
 let job=jobs[n];
 const service=state>=4;
 const rush=job[5]||0;
 const s=state>=2?tripSurge:surgeNow();
 const surgeTag=s>1?(s>1.18?' · Mưa ×1.2':' · Đêm ×1.15'):'';
 const name=wardrobe[guestIndex][0];
 write('pickup',service?'Vị trí của bạn':job[0]);write('dropoff',service?restSite.name:job[1]);
 write('tripStatus',service?needText(state):['●  Cuốc mới'+(rush?' · VỘI':'')+surgeTag,'●  Đang đón'+surgeTag,'●  Đang chở'+(rush?' · '+Math.ceil(tripRush)+'s':'')+surgeTag,'●  Đã đến nơi'][state]+' · '+name);
 write('length',service?Math.ceil(Math.abs(distance()))+' m · Dừng lề phải':state===2?Math.round(tripMetres)+' m'+(waitFee?' · Chờ +'+money(waitFee):' đã đi'):job[3]+' m  ·  '+(state===3?'Tổng cước':rush?'Vội '+rush+'s +15k':'Mở cửa 12k'));
 write('fare',service?money(restPrice(state)):money(meter()));
 for(const id of ['seconds','decline','take','countdown'])$(id).hidden=!!state;
 const st=tripStars();write('stars','★'.repeat(st)+'☆'.repeat(5-st));
 $('stars').hidden=state<2||service;$('finish').hidden=state!==3;$('finishQuick').hidden=state!==3;
 $('continueTrip').hidden=state===0||state===3;
 $('offerOpen').hidden=!!state;
 const card=$('tripCard');card.classList.remove('enter');void card.offsetWidth;card.classList.add('enter');
 maps(true)
}
function offerClock(dt){
 if(state)return;
 seconds-=dt/1000;
 if(seconds<=0){newOffer();return}
 write('seconds',Math.ceil(seconds)+' s');write('offerOpen','Nhận cuốc · '+Math.ceil(seconds)+' s');
 $('countdown').firstElementChild.style.transform='scaleX('+seconds/10+')'
}
function newOffer(i=(n+1)%jobs.length){
 if(state)return;
 if(needKind()){guideTo(needKind());return}
 selectGuest();n=i;seconds=10;refreshTrip();offerClock(0)
}
function accept(){
 if(state)return;
 if(needKind()){guideTo(needKind());showPanel(false);return}
 soundStart();tryFull();state=1;arrival=0;tripMetres=0;tripFines=0;tripBumps=0;waitFee=0;waitClock=0;tripSurge=surgeNow();tripRush=jobs[n][5]||0;chosen=locked;blink=0;gpsCue='';
 reroute();refreshTrip();showPanel(false);say('pickup')
}
function finish(){
 if(state!==3)return;
 const stars=tripStars(),rush=jobs[n][5]||0,onTime=rush>0&&tripRush>0;
 streak=stars===5?streak+1:0;
 const tip=(stars>=4?stars*2000:0)+(onTime?15000:0)+Math.min(streak,5)*3000;
 const fare=meter(),paid=fare+tip;total+=paid;tripsDone++;totalStars+=stars;saveProgress();fx('cash');
 arrival=0;state=0;waitFee=0;waitClock=0;reroute();newOffer((n+1)%jobs.length);showPanel(false);
 const r=$('reward');r.textContent='+'+money(paid)+' · '+'★'.repeat(stars)+' · Boa '+money(tip)+(onTime?' (Đúng giờ!)':'')+(streak>=2?' · Combo x'+streak:'');
 r.hidden=false;r.getAnimations().forEach(a=>{a.cancel();a.play()});
 if(stars===5)message('Khách: Cảm ơn bác tài, chạy rất êm!');
 clearTimeout(refreshAt);refreshAt=setTimeout(()=>r.hidden=true,3200)
}
function tabletLive(){
 showNeeds();
 const pct=Math.ceil(charge);
 write('percent',pct+'%');write('range',Math.round(charge*4.2)+' km còn lại');
 $('battery').style.setProperty('--cell',charge<15?'var(--red)':charge<=30?'var(--amber)':'var(--cyan)');
 $('batteryRail').firstElementChild.style.transform='scaleX('+charge/100+')';
 [...$('gears').children].forEach(b=>b.classList.toggle('active',b.textContent===gear()));
 for(let [id,on] of Object.entries({head,wiper,regen}))$(id).setAttribute('aria-pressed',on);
 if($('radio'))$('radio').setAttribute('aria-pressed',radio);
 $('day').lastElementChild.textContent=daylight>=.5?'Ban ngày':'Ban đêm';
 $('weather').lastElementChild.textContent=rainfall?'Mưa':'Trời khô';
 write('clock',new Date().toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'}));
 maps()
}
function updateTurns(){
 arrows.forEach((id,i)=>{
  const f=options(edge).find(f=>sides(edge,f)===i-1);
  $(id).disabled=!f||!!locked;
  $(id).classList.toggle('selected',!!f&&chosen===f);
  $(id).classList.toggle('suggest',!!f&&!chosen&&plan[1]===f)
 })
}
function ui(){
 if(boarding||restTime)return;
 showNeeds();maps();announce();
 document.body.classList.toggle('arrive',arrival>0);
 $('finishQuick').hidden=state!==3;
 const kmh=Math.round(Math.abs(v)*3.6);
 write('speed',kmh);write('gear',gear());write('cash',money(total));
 if($('limit'))$('limit').classList.toggle('over',kmh>50);
 write('label',['CUỐC MỚI','ĐÓN KHÁCH','TRẢ KHÁCH','ĐÃ ĐẾN','ĐI ĂN','ĐI NGỦ','SẠC PIN'][state]+(state>=4?' · '+money(restPrice(state)):state===2&&tripRush>0?' · '+Math.ceil(tripRush)+'s':''));
 write('place',goal?goal.short:state===3?jobs[n][1]:jobs[n][0]);
 const dist=distance(),stopDist=L-t-18;
 write('info',!state?'→ '+sites[routes[n][1]].short+(jobs[n][5]?' · VỘI':'') :state===3?money(meter())+' · '+'★'.repeat(tripStars()):Math.abs(dist)<=9.5?(x<5?'Sát lề phải':'Phanh dừng hẳn'):
  (dist<0?'Lùi ':'')+Math.ceil(Math.abs(dist))+' m · '+(dist<v*v/18+12&&dist>0?'Phanh ngay':state===2?money(meter()):'Lề phải'));
 const sig=signal(edge.b,edge.d),bulb=$('signal').firstElementChild;
 bulb.style.background=bulb.style.color=['var(--green)','var(--amber)','var(--red)'][sig.phase];
 $('signal').lastElementChild.textContent=sig.sec+' s';
 write('guide',(stopDist<0?'Qua giao lộ':direction[sides(edge,nextEdge())+1]+' · '+Math.ceil(stopDist)+' m'));
 const turn=turnSignal();
 for(let [id,on] of Object.entries({leftLed:turn===2||turn<0,rightLed:turn===2||turn>0,lightLed:head,blind:cars.some(a=>a.bike&&Math.abs(a.dx)<4.8&&a.d>=-6&&a.d<2.5)}))$(id).classList.toggle('lit',on);
 const bar=$('gauge').firstElementChild;
 bar.style.width=Math.abs(energy)*(energy<0?38:62)+'%';
 bar.style.left=energy<0?'auto':'38%';bar.style.right=energy<0?'62%':'auto';
 bar.style.background=bar.style.color=energy<0?'var(--green)':'var(--blue)';
 $('rim').firstElementChild.style.transform='rotate('+(wheelTouch?wheelInput*105:dir*82)+'deg)';
}
let routeCursor=0;
function moveCursor(step){
 routeCursor=(routeCursor+step+routes.length)%routes.length;
 [...$('choices').children].forEach((b,i)=>b.classList.toggle('selected',i===routeCursor));
 $('choices').children[routeCursor]?.scrollIntoView({block:'nearest'})
}
function openMap(){
 if(paused)return;
 paused=true;resetInput();silence();$('chart').showModal();
 drawMap($('bigmap'),'full');
 write('tripName',state>=4?needText(state):sites[routes[n][0]].short+' → '+sites[routes[n][1]].short);
 write('mapHint',state?(goal?goal.name+' · '+Math.round(Math.abs(distance()))+' m':'Đã đến nơi'):'Chọn cuốc để bắt đầu gần điểm đón');
 $('choices').replaceChildren();
 if(!state)routes.forEach(([from,to],i)=>{
  const btn=document.createElement('button');
  btn.textContent=sites[from].short+' → '+sites[to].short+' · '+jobs[i][3]+' m';
  btn.onclick=()=>{
   edge=sites[from].e;t=25;v=dir=camDir=camSpeed=arrival=blink=0;x=6.25;
   chosen=locked=null;tail=[];violation=backing=false;mode=0;
   closeMap();reroute();newOffer(i);showPanel(true);render()
  };
  $('choices').append(btn)
 });
 if(!state){routeCursor=n;moveCursor(0)}
}
function closeMap(){$('chart').close();paused=false;last=0}
$('mapOpen').onclick=$('routesBtn').onclick=openMap;$('closeMap').onclick=closeMap;
$('chart').oncancel=e=>{e.preventDefault();closeMap()};
$('offerOpen').onclick=$('screen').onclick=$('dashHit').onclick=()=>showPanel(true);
$('driveNow').onclick=$('continueTrip').onclick=()=>{tryFull();showPanel(false)};
$('decline').onclick=()=>newOffer();$('take').onclick=accept;$('finishQuick').onclick=$('finish').onclick=finish;
arrows.forEach((id,i)=>$(id).onclick=()=>selectTurn(i-1));
function rimAngle(e){
 const r=$('rim').getBoundingClientRect();
 return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)
}
$('rim').onpointerdown=e=>{
 if(wheelTouch)return;
 wheelTouch={id:e.pointerId,angle:rimAngle(e)};wheelInput=0;chooseLane(null);$('rim').setPointerCapture(e.pointerId)
};
$('rim').onpointermove=e=>{
 if(wheelTouch?.id!==e.pointerId)return;
 let a=rimAngle(e),d=a-wheelTouch.angle;
 wheelInput=clamp(wheelInput+Math.atan2(Math.sin(d),Math.cos(d))*180/(105*pi),-1,1);
 wheelTouch.angle=a
};
$('rim').onlostpointercapture=$('rim').onpointerup=$('rim').onpointercancel=e=>{
 if(wheelTouch?.id===e.pointerId){wheelTouch=null;wheelInput=0}
};
function shortcut(k){
 if(restTime&&k!=='p'&&k!=='f'){
  if(!paused&&k==='enter')finishRest();
  return
 }
 if(boarding&&k!=='p'&&k!=='f'){
  if(!paused&&(k==='enter'||k==='escape'))endBoarding();
  return
 }
 if($('chart').open){if(k==='m'||k==='p')closeMap();return}
 if(k==='p'){pauseGame();return}
 if(paused)return;
 if(k==='t')showPanel(!panelOpen);
 else if(k==='m')openMap();
 else if(k==='enter'){if(!state)accept();else if(state===3)finish();else showPanel(false)}
 else if(k==='escape'&&panelOpen)showPanel(false);
 else if(k==='delete'&&!state)newOffer();
 else if(k==='f')toggleFull();
 else if(k==='j')toggleRadio();
 else if(['l','g','b','y','u'].includes(k))$(({l:'head',g:'wiper',b:'regen',y:'day',u:'weather'})[k]).click();
 else if(!panelOpen){
  if(k==='1'||k==='2'||k==='3')requestBreak(+k+3);
  if(k==='c')$('view').click();
  if(k==='h')horn();
  if(['q','e','x'].includes(k))selectTurn(['q','e','x'].indexOf(k)-1)
 }
}
onkeydown=e=>{
 const k=e.key.toLowerCase();
 if(map[k]&&!panelOpen&&!paused){e.preventDefault();keys[map[k]]=true}
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(k==='enter'&&document.activeElement?.matches('button:focus-visible')&&paused)return;
 if(k==='enter')e.preventDefault();
 shortcut(k)
};
let padButtons=[],padActive=false;
function pollGamepad(){
 let gp;try{gp=navigator.getGamepads?.()?.[0]}catch{return}
 if(!gp){if(padActive){padActive=false;padAxis=0;padButtons=[];resetInput()}return}
 const now=gp.buttons.map(b=>b.pressed);
 for(let [i,k] of Object.entries({0:'enter',1:'delete',2:'t',3:'c',4:'q',5:'x',8:'m',9:'p',10:'h',12:'e',13:'',14:'q',15:'x'}))
  if(now[i]&&!padButtons[i]){
   soundStart();
   if($('chart').open){
    if(k==='enter'&&!state)$('choices').children[routeCursor]?.click();
    else if(k==='delete'||k==='m')closeMap();
    else if(!state&&[12,13,14,15].includes(+i))moveCursor([12,14].includes(+i)?-1:1);
   }else shortcut(k)
  }
 padActive=true;padAxis=Math.abs(gp.axes[0])>.14?gp.axes[0]:0;
 if(!panelOpen&&!paused)for(let [i,key] of [[7,'gas'],[6,'brake'],[13,'reverse']])if(now[i]||padButtons[i])keys[key]=now[i];
 padButtons=now
}
renderModel();reroute();showPanel(true);offerClock(0);render();requestAnimationFrame(loop)
