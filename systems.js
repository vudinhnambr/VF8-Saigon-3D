// Vehicle state, weather, traffic and real-time synthesized effects.
let panelOpen=true,head=true,wiper=true,regen=true,rainfall=true,daylight=0,cycle=true,blink=0;
let charge=84,energy=0,tripMetres=0,fines=0,gpsCue='',lastSky=0;
let tripsDone=0,totalStars=0,streak=0,tripFines=0,tripBumps=0,tripRush=0,bumpCool=0,laneFines=0,lanePenaltyAt=0,speedFines=0,speedClock=0,waitFee=0,waitClock=0,tripSurge=1,radio=false,radioTimer=null,radioStep=0;
function loadProgress(){
 try{
  const s=JSON.parse(localStorage.getItem('vf8save')||'null');
  if(!s)return;
  if(Number.isFinite(s.total))total=s.total;
  if(Number.isFinite(s.tripsDone))tripsDone=Math.max(0,s.tripsDone);
  if(Number.isFinite(s.totalStars))totalStars=Math.max(0,s.totalStars);
  if(Number.isFinite(s.streak))streak=Math.max(0,s.streak);
  if(Number.isFinite(s.fines))fines=Math.max(0,s.fines);
  if(Number.isFinite(s.laneFines))laneFines=Math.max(0,s.laneFines);
  if(Number.isFinite(s.speedFines))speedFines=Math.max(0,s.speedFines);
  if(Number.isFinite(s.charge))charge=clamp(s.charge,0,100);
  if(Number.isFinite(s.fullness))fullness=clamp(s.fullness,0,100);
  if(Number.isFinite(s.stamina))stamina=clamp(s.stamina,0,100);
 }catch{}
}
function saveProgress(){
 try{
  localStorage.setItem('vf8save',JSON.stringify({total,tripsDone,totalStars,streak,fines,laneFines,speedFines,charge:Math.round(charge*10)/10,fullness:Math.round(fullness*10)/10,stamina:Math.round(stamina*10)/10}))
 }catch{}
}
function fx(kind){
 if(!ctx||!audio||paused||document.hidden)return;
 const now=ctx.currentTime,notes=kind==='cash'?[880,1174.66]:[330,220];
 notes.forEach((hz,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=kind==='cash'?'sine':'triangle';o.frequency.value=hz;
  g.gain.setValueAtTime(.0001,now+i*.11);
  g.gain.linearRampToValueAtTime(kind==='cash'?.09:.08,now+i*.11+.02);
  g.gain.exponentialRampToValueAtTime(.0001,now+i*.11+.26);
  o.connect(g).connect(ctx.destination);o.start(now+i*.11);o.stop(now+i*.11+.28)
 })
}
function checkLane(){
 if(x<0.1&&Math.abs(v)>0.5){
  if(time>=lanePenaltyAt){
   lanePenaltyAt=time+4.5;
   total-=200000;laneFines++;
   if(state===1||state===2)tripFines++;
   saveProgress();fx('fine');
   message(state===2?'Khách: Lấn làn nguy hiểm quá! (−200.000 ₫)':'Lấn làn ngược chiều   −200.000 ₫');
   write('cash',money(total))
  }
 }else if(x>=0.6){
  lanePenaltyAt=Math.min(lanePenaltyAt,time)
 }
}
function checkSpeed(dt){
 if(v>18.05){
  speedClock+=dt;
  if(speedClock>=4.5){
   speedClock=0;total-=300000;speedFines++;
   if(state===1||state===2)tripFines++;
   saveProgress();fx('fine');
   message(state===2?'Khách: Chạy chậm thôi bác tài! (−300.000 ₫)':'Quá tốc độ (65+ km/h)   −300.000 ₫');
   write('cash',money(total))
  }
 }else speedClock=Math.max(0,speedClock-dt*1.5)
}
let audio=true,voice=true,ctx,engine,gain,noise,voiceNode,voiceId=0;
const buffers={},skyNight=new T.Color(0x0b1530),skyDay=new T.Color(0x2d5885);
const fogNight=new T.Color(0x16264a),fogDay=new T.Color(0x3a648a);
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
  daylight=clamp(.32-.52*Math.cos(time*pi/110),0,1);
  rainfall=Math.floor(time/72)%2===0
 }
 scene.background.copy(skyNight).lerp(skyDay,daylight);
 scene.fog.color.copy(fogNight).lerp(fogDay,daylight);
 scene.fog.density=.0052+(rainfall?.0014:0);
 hemi.intensity=1.65+daylight*1.15;
 solid.color.setRGB(1+.28*daylight,1+.27*daylight,1+.25*daylight);
 wet.uniforms.sky.value=daylight;wet.uniforms.beam.value=head?1:0;wet.uniforms.storm.value=+rainfall;
 const glassOn=!restTime&&!boarding&&mode===1&&!arrival&&!backing;
 $('windshield').classList.toggle('wet',glassOn&&rainfall&&!wiper);
 $('windshield').classList.toggle('wiping',glassOn&&wiper);
 const sig=turnSignal();
 indicators.forEach((o,i)=>o.visible=(sig===2||sig===i*2-1)&&time%.8<.42);
 const busy=state===2;
 if(taxiPanels[0].material!==(busy?taxiBusy:taxiFree)){
  taxiBox.material=basic(busy?0xff6b6b:0xb5ffff);
  taxiPanels.forEach(p=>p.material=busy?taxiBusy:taxiFree)
 }
}
function turnSignal(){
 if(boarding||restTime||arrival>0||state===3)return 2;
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
  a.indicator=box(a.p,0xffb527,0,a.bike?.721:.788,a.bike?.865:2.118,a.bike?.106:.188,.095,.039);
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
 if(restTime||backing||paused||panelOpen||arrival||boarding||state===3)return;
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
// Use the same bend as the taxi, limiting speed before the turn.
function trafficExit(e){
 const opts=options(e);
 return opts.find(f=>f.d===e.d)||opts[0]
}
function placeTraffic(a){
 const e=a.e;
 if(a.t>L-R&&trafficExit(e).d!==e.d){
  const p=bendPoint(e,trafficExit(e),a.l,(a.t-L+R)/(2*R));
  a.p.position.set(p.x,0,p.z);a.p.rotation.y=-p.theta
 }else place(a.p,e,a.t,a.l,a.yaw||0);
 a.p.rotation.z=a.bike?-(a.yaw||0)*.31:0;
 a.p.rotation.x=a.braking?-.016:0;
 for(const light of a.lamps)light.material.opacity=a.braking?.99:.37
}
function traffic(dt){
 for(const a of cars){
  yieldStep(a,dt);
  let room=Infinity;
  if(a.t<=L-18&&signal(a.e.b,a.e.d).phase!==0)room=L-18-a.t;
  const inLane=a.e===edge&&Math.abs(x-a.l)<1.94,gap=a.t-t;
  if(inLane&&gap<=0)room=Math.min(room,-gap-(boarding||restTime?10:5));
  for(const b of cars)if(b!==a&&a.e===b.e&&Math.abs(a.l-b.l)<1.9&&b.t>a.t)
   room=Math.min(room,b.t-a.t-(a.bus||b.bus?8.5:5));
  room=Math.max(0,room);
  const turning=a.t>L-31&&trafficExit(a.e).d!==a.e.d;
  const limit=Math.min(turning?7.3:a.v,Math.sqrt(9*room));
  a.braking=limit<a.speed-.1||room<.5;
  a.speed=Math.min(limit,a.speed+dt*(a.bike?3.4:a.bus?2:2.7));
  const move=Math.min(room,a.speed*dt);
  if(inLane&&gap>0&&v>0){
   if(gap<(a.bus?7.2:5.2)&&v>8&&time>bumpCool&&(state===1||state===2)){
    tripBumps++;bumpCool=time+3;fx('fine');
    if(state===2)message('Khách: Giật mình quá, chạy êm hơn nhé!')
   }
   v=Math.min(v,Math.max(0,(gap-(a.bus?6.8:4.75)+move)/dt))
  }
  a.t+=move;
  if(a.t>=L+R){
   a.e=trafficExit(a.e);a.t-=L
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
 const filter=ctx.createBiquadFilter(),rainGain=ctx.createGain();filter.type='lowpass';filter.frequency.value=1450;filter.Q.value=.5;
 const lowCut=ctx.createBiquadFilter();lowCut.type='highpass';lowCut.frequency.value=145;
 noise=rainGain.gain;noise.value=0;src.buffer=b;src.loop=true;src.connect(lowCut).connect(filter).connect(rainGain).connect(ctx.destination);src.start();
 for(const [key,base] of Object.entries(clips)){
  let bytes=Uint8Array.from(atob(base),c=>c.charCodeAt(0));
  buffers[key]=ctx.decodeAudioData(bytes.buffer).catch(()=>null)
 }
}
function mixSound(){
 if(!ctx)return;
 const on=!restTime&&!paused&&!panelOpen&&!document.hidden&&audio;
 const speed=Math.abs(v);
 engine.setTargetAtTime(72+speed*14,ctx.currentTime,.06);
 gain.setTargetAtTime(on?Math.min(.06,speed*.009):0,ctx.currentTime,.05);
 const rainGain=on&&rainfall?.095*rainVolume/100*(gpsSpeaking?.20:1):0;
 noise.setTargetAtTime(rainGain,ctx.currentTime,gpsSpeaking?.04:.22)
}
function silence(){
 voiceId++;clearTimeout(voiceTimer);gpsSpeaking=false;activePhrase=null;
 if(voiceNode){voiceNode.stop();voiceNode=null}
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
// Keep the in-game audio preferences separate from the driver's saved progress.
const synth=window.speechSynthesis;
const spoken={
 left:'Rẽ trái ở phía trước.',right:'Rẽ phải ở phía trước.',straight:'Tiếp tục đi thẳng.',
 gps:'Đi theo đường trên bản đồ nhé.',stop:'Tấp vào lề phải nhé.',red:'Chú ý, đèn đỏ!',
 back:'Lùi xe một chút nhé.',pickup:'Mình đi đón khách nhé.',drop:'Đã đón khách.',done:'Đã đến nơi rồi.'
};
let gpsSpeaking=false,voiceTimer,activePhrase,voiceList=[];
function audioPref(key,fallback){
 try{return localStorage.getItem('nam.'+key)??fallback}catch{return fallback}
}
function saveAudio(key,value){
 try{localStorage.setItem('nam.'+key,value)}catch{}
}
let rainVolume=Number(audioPref('rain',15)),voiceChoice=audioPref('speaker','auto');
if(!Number.isFinite(rainVolume)||rainVolume<0||rainVolume>100)rainVolume=15;
voice=audioPref('gps','on')!=='off';
function rainUI(){
 $('rainVolume').value=rainVolume;
 $('rainLevel').textContent=rainVolume?rainVolume+'%':'Tắt'
}
rainUI();
$('rainVolume').oninput=e=>{
 rainVolume=Number(e.target.value);saveAudio('rain',rainVolume);rainUI();mixSound()
};
function loadSpeakers(){
 const picker=$('speaker');
 voiceList=(synth?.getVoices?.()||[]).filter(v=>/^vi(?:[-_]|$)/i.test(v.lang));
 const rank=v=>/natural|neural|premium|enhanced/i.test(v.name)?3:/google|microsoft/i.test(v.name)?2:v.default?1:0;
 voiceList.sort((a,b)=>rank(b)-rank(a));
 picker.replaceChildren(new Option(voiceList.length?'Tự động · Tiếng Việt':'Tự động · Giọng dự phòng','auto'));
 voiceList.forEach(v=>picker.add(new Option(v.name,v.voiceURI)));
 picker.add(new Option('Giọng trong game · Ngoại tuyến','offline'));
 picker.value=voiceList.some(v=>v.voiceURI===voiceChoice)||voiceChoice==='offline'?voiceChoice:'auto'
}
loadSpeakers();synth?.addEventListener?.('voiceschanged',loadSpeakers);
$('speaker').onchange=e=>{
 voiceChoice=e.target.value;saveAudio('speaker',voiceChoice);silence();gpsCue=''
};
$('listen').onclick=()=>{soundStart();say('right',true)};
function finishVoice(seq){
 if(seq!==voiceId)return;
 clearTimeout(voiceTimer);activePhrase=null;voiceNode=null;gpsSpeaking=false;mixSound()
}
async function say(id,preview=false){
 if((!preview&&(!voice||paused))||!ctx||document.hidden)return;
 silence();const seq=voiceId;
 gpsSpeaking=true;mixSound();
 let usedBackup=false;
 async function backup(){
  if(seq!==voiceId||usedBackup)return;
  usedBackup=true;clearTimeout(voiceTimer);
  if(activePhrase){activePhrase=null;synth.cancel()}
  const buffer=await buffers[id];if(seq!==voiceId)return;
  if(!buffer){finishVoice(seq);return}
  const node=voiceNode=ctx.createBufferSource();
  node.buffer=buffer;node.connect(ctx.destination);
  node.onended=()=>finishVoice(seq);node.start()
 }
 const selected=voiceList.find(v=>v.voiceURI===voiceChoice)||voiceList[0];
 if(voiceChoice==='offline'||!selected||!window.SpeechSynthesisUtterance)return backup();
 try{
  const phrase=activePhrase=new SpeechSynthesisUtterance(spoken[id]);
  phrase.lang='vi-VN';phrase.voice=selected;phrase.rate=.98;phrase.volume=.9;
  phrase.onstart=()=>{if(seq===voiceId&&!usedBackup){
   clearTimeout(voiceTimer);voiceTimer=setTimeout(()=>{if(seq===voiceId)silence()},6500)
  }};
  phrase.onend=()=>{if(!usedBackup)finishVoice(seq)};
  phrase.onerror=backup;
  voiceTimer=setTimeout(backup,1800);
  synth.speak(phrase)
 }catch{return backup()}
}
function announce(){
 if(!goal||arrival||panelOpen||!ctx)return;
 const dist=distance(),left=L-t;
 let cue=dist< -9.5?'back':dist<55?'stop':left<78&&left>19?['left','straight','right'][sides(edge,nextEdge())+1]:'';
 if(cue&&gpsCue!==cue){gpsCue=cue;say(cue)}
}
for(const e of ['pointerdown','keydown'])document.addEventListener(e,soundStart,{capture:true,once:true});
$('horn').onclick=horn;
const radioChords=[[293.66,349.23,440,523.25,659.25],[196,246.94,349.23,440,659.25],[261.63,329.63,392,493.88,587.33],[220,277.18,392,466.16,523.25]];
function playRadioChord(){
 if(!radio||!ctx||paused||document.hidden||restTime||!audio)return;
 const chord=radioChords[radioStep%radioChords.length];radioStep++;
 const now=ctx.currentTime,filter=ctx.createBiquadFilter(),bus=ctx.createGain();
 filter.type='lowpass';filter.frequency.value=920;
 bus.gain.setValueAtTime(.0001,now);bus.gain.linearRampToValueAtTime(.045,now+.32);
 bus.gain.exponentialRampToValueAtTime(.0008,now+3.1);
 filter.connect(bus).connect(ctx.destination);
 chord.forEach((hz,i)=>{
  const o=ctx.createOscillator();o.type=i===0?'triangle':'sine';
  o.frequency.value=i===0?hz*.5:hz;
  o.connect(filter);o.start(now+i*.035);o.stop(now+3.2)
 })
}
function toggleRadio(){
 soundStart();radio=!radio;
 if(radio){playRadioChord();radioTimer??=setInterval(playRadioChord,3200)}
 else if(radioTimer){clearInterval(radioTimer);radioTimer=null}
 $('radio')?.setAttribute('aria-pressed',radio);
 settings();message('Radio đêm · '+(radio?'Bật':'Tắt'))
}
function settings(){
 loadSpeakers();
 write('audio','Âm xe · '+(audio?'Bật':'Tắt'));write('voice','GPS giọng Việt · '+(voice?'Bật':'Tắt'));
 write('cycle','Ngày đêm tự động · '+(cycle?'Bật':'Tắt'));
 if($('radioBtn'))write('radioBtn','Radio đêm · '+(radio?'Bật':'Tắt'));
 const avg=tripsDone?(totalStars/tripsDone).toFixed(1):'5.0';
 write('stats','Đã chạy '+tripsDone+' cuốc · Đánh giá '+avg+'★ · Combo '+streak+' · Đèn đỏ '+fines+' · Lấn làn '+laneFines+' · Tốc độ '+speedFines)
}
$('audio').onclick=()=>{audio=!audio;settings()};
$('voice').onclick=()=>{voice=!voice;saveAudio('gps',voice?'on':'off');silence();gpsCue='';settings()};
$('cycle').onclick=()=>{cycle=!cycle;settings()};
$('radioBtn')&&($('radioBtn').onclick=toggleRadio);
$('radio')&&($('radio').onclick=toggleRadio);
$('day').onclick=()=>{cycle=false;daylight=daylight<.5?1:0;render()};
$('weather').onclick=()=>{cycle=false;rainfall=!rainfall;render()};
$('head').onclick=()=>{head=!head;render()};
$('regen').onclick=()=>{regen=!regen;tabletLive()};
$('wiper').onclick=()=>{wiper=!wiper;render()};
setupTraffic();

// Driver wellbeing is independent of the traction battery. State 4 means food,
// 5 means sleep, 6 means EV fast charging. Accepted trips settle before breaks.
let fullness=100,stamina=100,restSite=null,restTime=0;
loadProgress();
const needKind=()=>fullness<50&&(stamina>=50||fullness<=stamina)?4:stamina<50?5:charge<25?6:0;
const needPercent=value=>value>=100?100:Math.floor(value);
const needText=kind=>kind===4?'Ăn tại quán':kind===5?'Ngủ ở nhà nghỉ':'Sạc pin nhanh';
function showNeeds(){
 for(const [id,value,low] of [['food',fullness,50],['sleep',stamina,50],['charge',charge,25]]){
  if(!$(id))continue;
  const pct=needPercent(value);
  if(prevUI[id+'Value']===pct+'%')continue;
  write(id+'Value',pct+'%');
  if($(id+'TabValue'))write(id+'TabValue',pct+'%');
  for(const button of [$(id),$(id+'Tab')]){
   if(!button)continue;
   button.classList.toggle('low',value<low);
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
 else if(!before&&state<3)message('Sau cuốc này cần '+(must===4?'đi ăn':must===5?'đi ngủ':'đi sạc pin'));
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
 message((kind===4?'Đi ăn tại ':kind===5?'Đi ngủ tại ':'Sạc pin tại ')+restSite.name+' · '+money(restPrice(kind)))
}
function requestBreak(kind){
 if(paused||boarding||restTime)return;
 if(state>0&&state<4){message('Hoàn thành cuốc hiện tại trước khi dừng nghỉ');return}
 if(needKind()){
  message('Cần '+(state===4?'ăn tại ':state===5?'ngủ tại ':'sạc pin tại ')+goal.name);return
 }
 if(state===kind){
  restSite=null;state=0;reroute();updateTurns();newOffer(n);message('Đã hủy chỉ đường');return
 }
 guideTo(kind)
}
for(const [id,kind] of [['food',4],['sleep',5],['charge',6]]){
 if($(id))$(id).onclick=()=>requestBreak(kind);
 if($(id+'Tab'))$(id+'Tab').onclick=()=>{
  requestBreak(kind);
  if(state>=4)showPanel(false)
 }
}
