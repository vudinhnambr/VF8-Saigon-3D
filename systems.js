// Vehicle state, weather, traffic and real-time synthesized effects.
let panelOpen=true,head=true,wiper=true,regen=true,rainfall=true,daylight=0,cycle=true,blink=0;
let charge=84,energy=0,tripMetres=0,fines=0,gpsCue='',lastSky=0;
let audio=true,voice=true,ctx,engine,gain,noise,voiceNode,voiceId=0;
const buffers={},skyNight=new T.Color(0x101b39),skyDay=new T.Color(0x91d2f5);
const fogNight=new T.Color(0x253661),fogDay=new T.Color(0xc2dbea);
const hemi=scene.children.find(o=>o.isHemisphereLight);
const indicators=[-1,1].map(s=>box(car,0xffad32,s*.77,1.048,2.38,.28,.072,.06));
function updateEnergy(dt,dz){
 const m=Math.abs(v);
 energy=regen&&m>.2&&(!keys.gas&&!keys.reverse||keys.brake)?-Math.min(1,.18+m/39+(keys.brake?.36:0)):
  keys.gas||keys.reverse?Math.min(1,.38+m/44):0;
 charge=clamp(charge-Math.abs(dz)*.00031*(energy<0?energy*.7:1+energy*.5),0,100)
}
function environment(){
 if(cycle){
  daylight=clamp(.5-.78*Math.cos(time*pi/110),0,1);
  rainfall=Math.floor(time/72)%2===0
 }
 scene.background.copy(skyNight).lerp(skyDay,daylight);
 scene.fog.color.copy(fogNight).lerp(fogDay,daylight);
 scene.fog.density=.0078+(rainfall?.0016:0);
 hemi.intensity=1.55+daylight*1.8;
 solid.color.setRGB(1+.45*daylight,1+.47*daylight,1+.48*daylight);
 wet.uniforms.sky.value=daylight;wet.uniforms.beam.value=head?1:0;wet.uniforms.storm.value=+rainfall;
 const glassOn=!boarding&&mode===1&&!arrival&&!backing;
 $('windshield').classList.toggle('wet',glassOn&&rainfall&&!wiper);
 $('windshield').classList.toggle('wiping',glassOn&&wiper);
 indicators.forEach((o,i)=>o.visible=turnSignal()===i*2-1&&time%.8<.42)
}
function turnSignal(){
 if(blink)return blink;
 if(laneTarget!==null)return Math.sign(laneTarget-x);
 return t>L-67?sides(edge,nextEdge()):0
}
function setupTraffic(){
 cars.forEach((a,i)=>{
  a.e=edges[(i*13+9)%edges.length];a.t=30+(i*31)%137;
  a.l=Math.abs(a.l);a.v=Math.abs(a.v);
  if(i===1||i===3||i===5){
   a.e=sites[0].e;a.t=i===1?73:i===3?56:18;
   a.l=i===3?2.15:6.4
  }
  if(i===2){a.e=edgeAt(9,2);a.t=96}
  if(i===27){a.e=sites[0].e;a.t=39;a.l=6.25}
  a.indicator=box(a.p,0xffb527,0,a.bike?.768:.787,a.bike?.783:2.051,a.bike?.106:.188,.095,.039);
  a.indicator.visible=false
 })
}
// Reserve the adjacent lane before starting a lateral move. The normal
// following-distance and stop-line rules continue to apply throughout.
function gapOpen(a,to){
 return !cars.some(b=>{
  if(a===b||b.e!==a.e)return false;
  if(Math.min(Math.abs(to-b.l),Math.abs(to-(b.merge?.to??b.l)))>1.95)return false;
  let d=b.t-a.t,next=d+(b.v-a.v)*1.65;
  return Math.min(Math.abs(d),Math.abs(next))<6.3||d*next<0
 })
}
function makeWay(){
 if(backing||paused||panelOpen||arrival||boarding||state===3)return;
 let heard=false,changingLane=false;
 for(let a of cars){
  if(a.e!==edge||a.t-t<2.2||a.t-t>55||Math.abs(a.l-x)>2.35||a.merge)continue;
  heard=true;
  a.heardUntil=time+3;
  if(startMerge(a))changingLane=true
 }
 if(heard)message(changingLane?'Xe phía trước đang nhường đường':'Xe phía trước đang chờ khoảng trống')
}
function startMerge(a){
 const to=x>4.2?2.1:6.25;
 if(a.e!==edge||a.t<t+2||a.t>L-22-a.v*1.7||Math.abs(to-a.l)<2.2||!gapOpen(a,to))return false;
 a.merge={from:a.l,to,elapsed:0};a.heardUntil=0;return true
}
function yieldStep(a,dt){
 if(!a.merge&&a.heardUntil>time)startMerge(a);
 if(!a.merge)return;
 const f=a.merge;f.elapsed+=dt;
 const u=clamp((f.elapsed-.19)/1.4,0,1);
 a.l=f.from+(f.to-f.from)*u*u*(3-2*u);
 a.yaw=-Math.atan((f.to-f.from)*6*u*(1-u)/(a.v*1.4));
 if(u>=1){a.merge=null;a.yaw=0}
}
function traffic(dt){
 for(const a of cars){
  yieldStep(a,dt);
  let move=a.v*dt;
  if(signal(a.e.b,a.e.d).phase!==0&&a.t<=L-18)move=Math.min(move,L-18-a.t);
  if(a.e===edge&&Math.abs(x-a.l)<1.94){
   const gap=a.t-t;
   if(gap<=0)move=Math.min(move,Math.max(0,-gap-5));
   else if(v>0)v=Math.min(v,Math.max(0,(gap-4.75+move)/dt))
  }
  for(let b of cars)if(b!==a&&a.e===b.e&&Math.abs(a.l-b.l)<1.9&&b.t>a.t)
   move=Math.min(move,Math.max(0,b.t-a.t-5));
  a.t+=move;
  if(a.t>L){
   const opts=options(a.e);
   a.e=opts.find(f=>a.e.d===f.d)||opts[0];a.t-=L
  }
 }
}
function soundStart(){
 if(ctx){if(ctx.state==='suspended')ctx.resume();return}
 if(!window.AudioContext)return;
 ctx=new AudioContext();
 const osc=ctx.createOscillator(),amp=ctx.createGain();
 engine=osc.frequency;gain=amp.gain;gain.value=0;osc.type='sine';osc.connect(amp).connect(ctx.destination);osc.start();
 const src=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
 let data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.68+.2*Math.sin(i/3407));
 const filter=ctx.createBiquadFilter(),rainGain=ctx.createGain();filter.frequency.value=2900;
 noise=rainGain.gain;noise.value=0;src.buffer=b;src.loop=true;src.connect(filter).connect(rainGain).connect(ctx.destination);src.start();
 for(const [key,base] of Object.entries(clips)){
  let bytes=Uint8Array.from(atob(base),c=>c.charCodeAt(0));
  buffers[key]=ctx.decodeAudioData(bytes.buffer).catch(()=>null)
 }
}
function mixSound(){
 if(!ctx)return;
 const on=!paused&&!panelOpen&&!document.hidden&&audio;
 const speed=Math.abs(v);
 engine.setTargetAtTime(72+speed*14,ctx.currentTime,.06);
 gain.setTargetAtTime(on?Math.min(.06,speed*.009):0,ctx.currentTime,.05);
 noise.setTargetAtTime(on&&rainfall?.095:0,ctx.currentTime,.12)
}
function silence(){
 voiceId++;if(voiceNode){voiceNode.stop();voiceNode=null}
 window.speechSynthesis?.cancel();mixSound()
}
function horn(){
 makeWay();
 soundStart();if(!ctx||!audio)return;
 for(let hz of [366,465]){
  const o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;
  o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.13,now+.02);g.gain.setValueAtTime(.13,now+.26);g.gain.linearRampToValueAtTime(0,now+.32);
  o.connect(g).connect(ctx.destination);o.start();o.stop(now+.35)
 }
}
const spoken={left:'Rẽ trái',right:'Rẽ phải',straight:'Đi thẳng',gps:'Đi theo chỉ dẫn',stop:'Dừng xe bên phải',red:'Đèn đỏ',back:'Lùi xe',pickup:'Đi đón khách',drop:'Đã đón khách',done:'Đã đến nơi'};
async function say(id){
 if(!voice||!ctx||paused||document.hidden)return;
 silence();const seq=voiceId;
 const buffer=await buffers[id];if(seq!==voiceId)return;
 if(buffer){
  voiceNode=ctx.createBufferSource();voiceNode.buffer=buffer;voiceNode.connect(ctx.destination);voiceNode.start()
 }else if(window.speechSynthesis){
  let phrase=new SpeechSynthesisUtterance(spoken[id]);phrase.lang='vi-VN';speechSynthesis.speak(phrase)
 }
}
function announce(){
 if(!goal||arrival||panelOpen||!ctx)return;
 const dist=distance(),left=L-t;
 let cue=dist< -9.5?'back':dist<55?'stop':left<78&&left>19?['left','straight','right'][sides(edge,nextEdge())+1]:'';
 if(cue&&gpsCue!==cue){gpsCue=cue;say(cue)}
}
for(const e of ['pointerdown','keydown'])document.addEventListener(e,soundStart,{capture:true,once:true});
$('horn').onclick=horn;
function settings(){
 write('audio','Âm xe · '+(audio?'Bật':'Tắt'));write('voice','GPS giọng Việt · '+(voice?'Bật':'Tắt'));
 write('cycle','Ngày đêm tự động · '+(cycle?'Bật':'Tắt'));
 write('stats','Vượt đèn đỏ '+fines+' lần · Phạt 500.000 ₫/lần trong game')
}
$('audio').onclick=()=>{audio=!audio;settings()};
$('voice').onclick=()=>{voice=!voice;silence();gpsCue='';settings()};
$('cycle').onclick=()=>{cycle=!cycle;settings()};
$('day').onclick=()=>{cycle=false;daylight=daylight<.5?1:0;render()};
$('weather').onclick=()=>{cycle=false;rainfall=!rainfall;render()};
$('head').onclick=()=>{head=!head;render()};
$('regen').onclick=()=>{regen=!regen;tabletLive()};
$('wiper').onclick=()=>{wiper=!wiper;render()};
setupTraffic();

// Driver wellbeing is independent of the traction battery. State 4 means food,
// 5 means sleep. Accepted trips are always settled before a required break.
let fullness=100,stamina=100,restSite=null,restTime=0;
const needKind=()=>fullness<50&&(stamina>=50||fullness<=stamina)?4:stamina<50?5:0;
const needPercent=value=>value>=100?100:Math.floor(value);
const needText=kind=>kind===4?'Ăn tại quán':'Ngủ ở nhà nghỉ';
function showNeeds(){
 for(const [id,value] of [['food',fullness],['sleep',stamina]]){
  const pct=needPercent(value);
  if(prevUI[id+'Value']===pct+'%')continue;
  write(id+'Value',pct+'%');
  write(id+'TabValue',pct+'%');
  for(const button of [$(id),$(id+'Tab')]){
   button.classList.toggle('low',value<50);
   button.style.setProperty('--level',pct+'%')
  }
 }
}
function driveNeeds(dt,dz){
 if(!dz)return;
 const before=needKind(),metres=Math.abs(dz);
 fullness=Math.max(0,fullness-metres/46-dt*.042);
 stamina=Math.max(0,stamina-metres/71-dt*.029);
 const must=needKind();
 if(!must)return;
 if(!state)guideTo(must);
 else if(!before&&state<3)message('Sau cuốc này cần '+(must===4?'đi ăn':'đi ngủ'));
 else if(state>=4&&!before&&must!==state)guideTo(must)
}
function guideTo(kind){
 // Prefer a reachable curb ahead. A stop just passed is also reachable in reverse.
 function cost(s){
  const chain=pathTo(edge,s.e,t>s.t+38);
  return Math.abs((chain.length-1)*L+s.t-t)
 }
 restSite=services.filter(s=>s.kind===kind).sort((a,b)=>cost(a)-cost(b))[0];
 state=kind;chosen=locked;blink=0;gpsCue='';arrival=0;
 reroute();updateTurns();refreshTrip();
 message((kind===4?'Đi ăn tại ':'Đi ngủ tại ')+restSite.name)
}
function requestBreak(kind){
 if(paused||boarding||restTime)return;
 if(state>0&&state<4){message('Hoàn thành cuốc hiện tại trước khi nghỉ');return}
 if(needKind()){
  message('Cần '+(state===4?'ăn tại ':'ngủ tại ')+goal.name);return
 }
 if(state===kind){
  restSite=null;state=0;reroute();updateTurns();newOffer(n);message('Đã hủy chỉ đường');return
 }
 guideTo(kind)
}
for(const [id,kind] of [['food',4],['sleep',5]]){
 $(id).onclick=()=>requestBreak(kind);
 $(id+'Tab').onclick=()=>{
  requestBreak(kind);
  if(state>=4)showPanel(false)
 }
}
function startRest(){
 resetInput();backing=false;restTime=state===4?4:6;energy=0;
 silence();document.body.classList.add('resting');
 $('restCard').hidden=false;
 write('restTitle',(state===4?'Đang ăn · ':'Đang ngủ · ')+restSite.name);
 write('restHint',state===4?'Hồi độ no lên 100%':'Hồi năng lượng lên 100%')
}
function tickRest(dt){
 restTime=Math.max(0,restTime-dt);
 if(restTime)return;
 const meal=state===4;
 if(meal)fullness=100;else stamina=100;
 $('restCard').hidden=true;document.body.classList.remove('resting');
 resetInput();restSite=null;state=0;gpsCue='';
 if(needKind()){guideTo(needKind());return}
 reroute();updateTurns();newOffer(n);
 message(meal?'Đã ăn no · 100%':'Đã ngủ đủ · 100% năng lượng')
}
function restShot(portrait){
 const f=1-restTime/(state===4?4:6);
 const root=restSite.root;
 cam.position.copy(root.localToWorld(V(-2.3,2.4,portrait?24-f*2:17-f*1.4)));
 look.copy(root.localToWorld(V(0,state===4?2.97:4.03,3.5)));
 cam.fov=portrait?83:48;cam.updateProjectionMatrix();
 car.visible=true;cabin.visible=stop.visible=false;
 $('restFill').style.transform='scaleX('+f+')';
 write('restCount',Math.ceil(restTime)+' s')
}
