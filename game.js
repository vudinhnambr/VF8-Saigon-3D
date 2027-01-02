scene.background=new T.Color(0x101b39);scene.fog=new T.FogExp2(0x253661,.009);
scene.add(new T.HemisphereLight(0xddefff,0x7894cd,1.65));
add(scene,new T.DirectionalLight(0xffedf5,2.1),-6,8,4);
add(scene,new T.DirectionalLight(0x54eeff,1.8),4,2,-4);
const rnd=i=>{let a=Math.sin(i*138.43+9)*54378;return a-Math.floor(a)};
// Combine rigid parts in local space. Wheels and the steering column stay independent.
const solid=new T.MeshBasicMaterial({vertexColors:true});
const gloss=new T.MeshPhongMaterial({vertexColors:true,specular:0xbbeeff,shininess:42,side:T.DoubleSide});
function batch(p,traffic=false){
 const groups=new Map(),xyz=V(),normal=V(),mat3=new T.Matrix3();
 for(const o of p.children.slice()){
  if(!o.isMesh||o.material.transparent)continue;
  const m=o.material, dst=m.map?m:m.isMeshPhongMaterial&&!traffic?gloss:solid;
  if(!groups.has(dst))groups.set(dst,{pos:[],col:[],uv:[],nor:[],idx:[]});
  const a=groups.get(dst),g=o.geometry,off=a.pos.length/3;
  const {position,normal:n,uv}=g.attributes;
  o.updateMatrix();mat3.getNormalMatrix(o.matrix);
  for(let i=0;i<position.count;i++){
   xyz.fromBufferAttribute(position,i).applyMatrix4(o.matrix);a.pos.push(xyz.x,xyz.y,xyz.z);
   if(dst.map){
    let u=uv.getX(i),v=uv.getY(i),tile=o.userData.tile;
    if(tile!==undefined){u=(tile%5+.003+.994*u)/5;v=(1-Math.floor(tile/5)+.003+.994*v)/2}
    a.uv.push(u,v)
   }else{
    let light=1;
    if(m.isMeshPhongMaterial){
     normal.fromBufferAttribute(n,i).applyMatrix3(mat3).normalize();
     if(traffic)light=.75+.45*Math.abs(normal.y)+.17*Math.abs(normal.x);
     else a.nor.push(normal.x,normal.y,normal.z);
    }
    a.col.push(m.color.r*light,m.color.g*light,m.color.b*light)
   }
  }
  if(g.index)for(const j of g.index.array)a.idx.push(off+j);
  else for(let j=0;j<position.count;j++)a.idx.push(off+j);
  p.remove(o)
 }
 for(const [mat,a] of groups){
  const geo=new T.BufferGeometry();
  for(const [name,arr,stride] of [['position',a.pos,3],['color',a.col,3],['normal',a.nor,3],['uv',a.uv,2]])if(arr.length)geo.setAttribute(name,new T.Float32BufferAttribute(arr,stride));
  geo.setIndex(a.idx);geo.computeBoundingSphere();
  const part=mesh(p,geo,mat);
  if(p===car||p===cabin||p===wheel||wheels.includes(p))part.layers.set(1);
 }
}
wheels.forEach(w=>batch(w));batch(car);batch(cabin);batch(wheel);
cam.layers.enable(1);
for(const o of car.children)if(o.material?.map&&!o.isSprite)o.layers.set(1);
const blocks=[],shops=['PHỞ SÀI GÒN','CÀ PHÊ','BÁNH MÌ','SÀI GÒN','BÚN BÒ HUẾ','HỦ TIẾU','TIỆM HOA','TRÀ SỮA','NHÀ HÀNG','BÁNH CUỐN'],neons=['#ff3066','#00ddff','#ffc044','#ba59ff','#25ffdc'];
const facades=shops.map((s,i)=>{let m=texture(512,1024,(c,w,h)=>{
 c.fillStyle=['#122035','#192239','#21253a'][i%3];c.fillRect(0,0,w,h);
 for(let j=0;j<6;j++)for(let k=0;k<5;k++){
 let a=16+k*101,b=15+j*116;c.fillStyle='#070f21';c.fillRect(a,b,80,95);
 c.fillStyle=rnd(i*25+j*5+k)<.46?['#ffcb84','#719fce','#e49faa'][(j+k)%3]:'#233251';c.fillRect(a+4,b+4,70,80);c.fillStyle='#0b1323';c.fillRect(a+35,b,5,88);c.fillRect(a,b+57,80,5)}
 c.fillStyle='#070b14';c.fillRect(0,710,512,116);c.shadowColor=c.fillStyle=neons[i%5];c.shadowBlur=17;c.fillRect(0,712,512,6);c.fillRect(0,818,512,6);
 c.textAlign='center';c.font='bold 78px Arial';c.fillText(s,256,792,478);c.shadowBlur=0;
 for(let j=0;j<8;j++){c.fillStyle=j%3?'#ffb76f':'#84c4ef';c.fillRect(j*64,846,58,169);c.fillStyle='#19304799';c.fillRect(j*64,909,58,102);for(let k=0;k<6;k++)c.fillRect(j*64+5,930+k*13,45,5)}
 });m.transparent=false;return m});
// One texture for every shop front instead of a separate binding per sign.
const atlas=texture(1280,1024,c=>facades.forEach((m,i)=>c.drawImage(m.map.image,(i%5)*256,Math.floor(i/5)*512,256,512)));
atlas.transparent=false;
function shop(b,k,...args){panel(b,atlas,...args).userData.tile=k}
for(const m of facades){m.map.dispose();m.dispose()}facades.length=0;
for(let i=0;i<9;i++){
 let b=group(scene);blocks.push(b);
 for(let s of [-1,1]){
 box(b,0x42445a,s*11,.06,-12,5,.16,24);
 if(s===1){
  box(b,0x152c37,25,.012,-12,23,.05,24);
  box(b,0x718293,13.52,.14,-12,.19,.15,24);
  for(let j=0;j<3;j++){
   let d=-4-j*8;
   box(b,0x314655,13.63,.52,d,.22,.87,.22);
   box(b,0xffdc9b,13.63,1,d,.26,.21,.26);
  }
 }
 const front=group(b);
 for(let j=0;j<2;j++){
 let k=(i*2+j+(s+1)*2)%10,d=-j*12-6;
 box(front,0x101b2d,s*17,10,d,10,20,11.9);
 shop(front,k,s*11.95,10,d,11.96,20,-s*pi/2);
 box(front,neons[k%5],s*11.75,4,d,.48,.13,11.94);
 let h=22+rnd(k*3+i)*37;
 box(front,0x101933,s*23,h/2,d,13,h,12);
 for(let n=21;n<h;n+=1.5)box(front,n%3?0x5594bd:0xffad85,s*16.47,n,d,.05,.14,10.8);
 if(j===1){
 box(front,black,s*10.7,5.4,d,.62,3.5,1.28);
 for(let f of [-1,1])shop(front,k,s*10.7,5.4,d+f*.65,.61,3.5,f<0?pi:0);
 box(front,neons[k%5],s*10.36,5.4,d,.07,3.5,1.25)
 }}
 batch(front);
 for(const o of front.children.slice()){o.userData.shopSide=s>0;b.add(o)}
 b.remove(front);
 box(b,0x52607a,s*8.9,3.48,-8,.11,6.95,.11);box(b,0x52607a,s*7.65,6.94,-8,2.6,.09,.14);
 box(b,0xfff1c9,s*6.5,6.89,-8,1,.08,.3);glow(b,0xffcb85,s*6.5,6.8,-8,4.6,3);
 // The right half of the boulevard goes toward negative Z, the left toward positive Z.
 if(i%2===0)for(let lane of [2.1,6.25]){
  const cx=lane*s,d=-9,mark=0x9faec2;
  box(b,mark,cx,.023,d+s*.46,.18,.009,2.42);
  for(let k of [-1,1])rod(b,mark,[cx,.024,d-s*1.52],[cx+k*.63,.024,d-s*.48],.16).scale.y=.009
 }
 for(let j=0;j<4;j++)box(b,0xc1ccdf,s*4.2,.015,-j*6,.108,.012,3);
 box(b,0xddd6be,s*8.3,.016,-12,.1,.01,24);
 box(b,0xffbb39,s*.095,.015,-12,.065,.015,24);
 if(i%3===0)for(let j=0;j<8;j++)box(b,0x9aa7be,s*(j+.5),.021,-17,.59,.01,3.1)
 }
 // Only merge road geometry, so the right-hand shops can clear the plazas.
 const stores=b.children.filter(o=>o.userData.shopSide!==undefined);
 for(const o of stores)b.remove(o);
 batch(b);b.add(...stores)
}
// A continuous skyline beyond the plazas. Keep the inside of tight curves clear.
const towers=group(scene);
const windows=texture(256,512,c=>{
 c.fillStyle='#0d162c';c.fillRect(0,0,256,512);
 for(let i=0;i<16;i++)for(let j=0;j<32;j++){
  let t=rnd(i+17*j);
  c.fillStyle=t>.94?'#ffcf90':t>.84?'#739bca':t>.62?'#375377':'#122342';
  c.fillRect(i*16+3,j*16+4,10,7)
 }
 c.fillStyle='#70addf';c.fillRect(0,1,256,2);
});
windows.transparent=false;
for(let i=0;i<loopLength;i+=20){
 let p=at(i,57+rnd(i)*35);
 if(points.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<43))continue;
 let h=19+42*rnd(i+2);
 box(towers,windows,p.x,h/2,p.z,16,h,14).rotation.y=Math.atan2(-p.u,-p.w);
}
batch(towers);
sites.forEach(buildSite);

const surface=texture(128,256,(c,w,h)=>{
 let d=c.createImageData(w,h);
 for(let j=0;j<w*h;j++){d.data[j*4]=rnd(j)*255;d.data[j*4+1]=rnd(j+123)*255;d.data[j*4+3]=255}
 c.putImageData(d,0,0)
}).map;
surface.colorSpace=T.NoColorSpace;surface.wrapS=surface.wrapT=T.RepeatWrapping;
const mirror=cam.clone(),rt=new T.WebGLRenderTarget(560,320),wet=new T.ShaderMaterial({uniforms:{surface:{value:surface},reflection:{value:rt.texture},res:{value:new T.Vector2()},offset:{value:0},cx:{value:0}},
vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
fragmentShader:`uniform sampler2D surface,reflection;uniform vec2 res;uniform float offset,cx;varying vec3 wp;
void main(){vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;vec2 pos=wp.xz-vec2(0.,offset);
vec2 grit=texture2D(surface,pos*vec2(.035,.086)).rg;
float n=grit.r,r=grit.g;
uv+=vec2(.006*(n-.5),.032*(r-.5)+.018*(n-.5));vec3 col=texture2D(reflection,uv).rgb;
float d=-wp.z;float light=smoothstep(1.,4.,d)*(1.-smoothstep(4.,25.,d))*(1.-smoothstep(0.,1.6+d*.24,abs(cx-wp.x)));
vec3 a=vec3(.009,.017,.037)*(.7+n*.6)+col*(.16+.29*r)+vec3(.08,.12,.14)*light;
gl_FragColor=vec4(mix(a,vec3(.019,.036,.112),smoothstep(45.,165.,d)),1.);
#include <colorspace_fragment>
}`});
const road=panel(scene,wet,0,0,-70,370,260,0,-pi/2);
let cars=[];
for(let i=0;i<28;i++){
 let p=group(scene),s=i%2?1:-1,bike=i%4<2,c=[0xfaa346,0x20bec4,0xcbd7e1,0xbd355c,0x427cd1][i%5];
 if(bike){
 for(let d of [-.53,.53])mesh(p,new T.CylinderGeometry(.3,.3,.155,12),black,0,.31,d).rotation.z=pi/2;
 box(p,c,0,.625,0,.42,.38,1.47);box(p,0x222c47,0,1.08,0,.45,.7,.36);
 mesh(p,new T.SphereGeometry(.198,12,8),c,0,1.615,0);
 for(let f of [-1,1])rod(p,0x242638,[f*.2,1.35,.04],[f*.29,1,-.49],.101)
 }else{
 loft(p,paint(c),[[-2,.83,.26,.82],[-1.6,.94,.24,1],[1.72,.94,.24,1],[2,.845,.28,.96]]);
 loft(p,glass,[[-1.35,.839,.96,1.04],[-.56,.73,.96,1.49],[.76,.74,.96,1.51],[1.62,.838,.96,1.03]]);
 box(p,c,0,1.511,.1,1.27,.045,1.31);
 for(let f of [-1,1])for(let d of [-1.25,1.26])mesh(p,new T.CylinderGeometry(.35,.35,.21,12),black,f*.845,.353,d).rotation.z=pi/2;
 box(p,0xffe6b9,0,.568,2.01,.47,.12,.02)}
 for(let f of [-1,1]){
 let a=bike?.073:.622,d=s*(bike?.75:2.03),color=s>0?red:0xe4ffff;
 box(p,color,f*a,.76,d,bike?.12:.47,.095,.025);glow(p,color,f*a,.76,d*1.03,1.65,.82)}
 batch(p,true);p.rotation.y=s<0?pi:0;
 cars.push({p,l:s*([2.25,6.4,6.28,2.18][i%4]),d:12+i*7.5,v:s*(i%4<2?8:12),bike})
}
let stop=group(scene),person=group(stop,2.62,.14,0);
for(let s of [-1,1]){box(stop,0x20ffcc,s*1.65,.044,0,.12,.026,19);box(stop,0x20ffcc,0,.045,s*9.5,3.3,.03,.116);box(person,black,s*.123,.41,0,.173,.82,.2)}
box(person,0xffaf29,0,1.08,0,.47,.66,.32);mesh(person,new T.SphereGeometry(.19,16,12),0xfad4af,0,1.59,0);mesh(person,new T.ConeGeometry(.73,.32,16),0xff3771,0,2.067,0);
rod(person,chrome,[.236,1,0],[.236,2.05,0],.023);const marker=mesh(stop,new T.ConeGeometry(.55,.851,6),0x23ffce,0,3.4,0);marker.rotation.x=pi;
glow(stop,0x22ffbe,0,3.39,0,3,3);
batch(person);
const markerBase=group(stop);
for(const o of stop.children.slice())if(o.isMesh&&o!==marker)markerBase.add(o);
batch(markerBase);
let rainG=new T.BufferGeometry(),pts=new Float32Array(900*6);
for(let i=0;i<pts.length;i+=6){pts[i]=Math.random()*32-16;pts[i+1]=Math.random()*16;pts[i+2]=Math.random()*48-36;pts[i+3]=pts[i]+.035;pts[i+4]=pts[i+1]-.38;pts[i+5]=pts[i+2]}
rainG.setAttribute('position',new T.BufferAttribute(pts,3));let rain=add(scene,new T.LineSegments(rainG,new T.LineBasicMaterial({color:0xb5d9ff,transparent:true,opacity:.24,depthWrite:false})));
// Drop positions wrap independently so that the whole rain field never jumps.
rainG.setAttribute('tail',new T.BufferAttribute(Float32Array.from({length:pts.length/3},(_,i)=>(i%2)*.38),1));
rain.material=new T.ShaderMaterial({transparent:true,depthWrite:false,
 uniforms:{clock:{value:0},shift:{value:0}},
 vertexShader:`attribute float tail;uniform float clock,shift;
 void main(){
 vec3 p=position;
 p.y=mod(p.y+tail-clock*11.,16.)-2.-tail;
 p.z=mod(p.z+shift+36.,48.)-36.;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`void main(){gl_FragColor=vec4(.63,.82,1.,.22);}`});
// Stream all lamp halos in one draw, including reflections.
const sources=[];
scene.traverse(o=>{if(o.isSprite){sources.push(o);o.visible=false}});
const lampGeo=new T.InstancedBufferGeometry();
lampGeo.setAttribute('position',plane.attributes.position);
lampGeo.setAttribute('uv',plane.attributes.uv);lampGeo.setIndex(plane.index);
const centers=new T.InstancedBufferAttribute(new Float32Array(sources.length*3),3).setUsage(T.DynamicDrawUsage);
const radii=new T.InstancedBufferAttribute(new Float32Array(sources.length*2),2);
const tint=new T.InstancedBufferAttribute(new Float32Array(sources.length*3),3).setUsage(T.DynamicDrawUsage);
lampGeo.setAttribute('centerWorld',centers);lampGeo.setAttribute('radius',radii);lampGeo.setAttribute('tint',tint);
const lamps=mesh(scene,lampGeo,new T.ShaderMaterial({uniforms:{spriteTex:{value:halo.map}},
 vertexShader:`attribute vec3 centerWorld,tint;attribute vec2 radius;varying vec2 tex;varying vec3 light;
 void main(){vec4 p=viewMatrix*vec4(centerWorld,1.);p.xy+=position.xy*radius;gl_Position=projectionMatrix*p;tex=uv;light=tint;}`,
 fragmentShader:`uniform sampler2D spriteTex;varying vec2 tex;varying vec3 light;
 void main(){gl_FragColor=vec4(light,texture2D(spriteTex,tex).a);
 #include <colorspace_fragment>
 }`,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
lamps.frustumCulled=false;
sources.forEach((o,i)=>radii.setXY(i,o.scale.x,o.scale.y));
function syncLights(){
 sources.forEach((o,i)=>{
  const p=o.parent,c=o.material.color;
  if(!p.visible){centers.setXYZ(i,0,-500,0);return}
  const dx=o.position.x, dz=o.position.z, a=p.rotation.y;
  centers.setXYZ(i,p.position.x+dx*Math.cos(a)+dz*Math.sin(a),p.position.y+o.position.y,p.position.z+dz*Math.cos(a)-dx*Math.sin(a));
  const intensity=o.material.opacity;
  tint.setXYZ(i,c.r*intensity,c.g*intensity,c.b*intensity)
 });
 centers.needsUpdate=tint.needsUpdate=true;lampGeo.instanceCount=sources.length
}
let smooth=true;
try{smooth=localStorage.getItem('vf8quality')!=='fine'}catch{}
let backing=false,autoFull=true,changing=false;
const reverseLights=[-1,1].map(side=>box(car,0xf5ffff,side*.57,.905,2.392,.185,.033,.012));
const cameraNames=['Sau xe','Khoang lái','Toàn cảnh','Xem đầu xe khi đỗ'];
let arrival=0,arrivedSite=null;
let z=-108,v=0,x=6.25,dir=0,mode=0,keys={},state=0,start=0,target=0,total=0,n=0,time=0,paused=false,last=0,timer;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),money=a=>a.toLocaleString('vi-VN')+' ₫';
function message(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2300)}
const prevUI={};
function write(id,val){if(prevUI[id]!==val){$(id).textContent=val;prevUI[id]=val}}
function ui(){
 navigation();
 if(prevUI.arrival!==!!arrival){document.body.classList.toggle('arrive',!!arrival);prevUI.arrival=!!arrival}
 if(prevUI.stage!==state)document.body.classList.toggle('riding',!!state);
 let j=jobs[n],d=target-z;
 write('speed',Math.round(Math.abs(v)*3.6));
 if(prevUI.rear!==backing){
  prevUI.rear=backing;document.body.classList.toggle('back',backing);
  write('gear',backing?'R':'D');write('model',backing?'CAMERA LÙI':'VINFAST VF 8')
 }
 if(prevUI.total!==total){write('cash',money(total));prevUI.total=total}
 if(prevUI.stage!==state||prevUI.job!==n){
  prevUI.stage=state;prevUI.job=n;
  write('label',['● CUỐC MỚI  •  SÀI GÒN','● ĐÓN KHÁCH','● TRẢ KHÁCH'][state]);
  write('place',j[state===2?1:0]);$('take').hidden=!!state;
  if(!state)write('info','→ '+j[1]+' · '+money(j[2]))
 }
 if(state)write('info',Math.abs(d)<=9.5?(x<5?'Sát lề phải':backing?'Thả Lùi để dừng':'Phanh dừng hẳn'):d<0?'Lùi '+Math.ceil(-d)+' m · Sát lề phải':(Math.ceil(d)+' m · '+(d<v*v/18+13?'Phanh ngay':'Sát lề phải')));
 const progress=state?Math.round(clamp((z-start)/Math.max(1,target-start),0,1)*300):0;
 if(prevUI.progress!==progress){$('bar').style.transform='scaleX('+progress/300+')';prevUI.progress=progress}
}
$('take').onclick=e=>{if(state)return;if(e.isTrusted)tryFull();arrival=0;state=1;start=z;target=upcoming(routes[n][0],z);if(mode===3)mode=0;ui()};
// A horizontal gesture picks a lane. Only movement of the car moves it sideways.
let swipe=null,laneTarget=null;
function chooseLane(lane){
 laneTarget=lane;
 $('left').classList.toggle('turn',lane===2.1);
 $('right').classList.toggle('turn',lane===6.25);
 $('laneHint').textContent=lane===null?'⇆  Vuốt đổi làn':lane===2.1?'←  Làn trái':'Làn phải  →';
}
function resetInput(){
 swipe=null;chooseLane(null);keys={};dir=0;
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
document.addEventListener('pointerdown',e=>{
 if(paused||arrival||swipe||e.button!==0||keys.left||keys.right||e.target.closest('button,dialog,aside,nav,section'))return;
 // A second touch can steer while a pedal retains capture of the first one.
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY,threshold:clamp(innerWidth*.055,28,48)};
 document.documentElement.setPointerCapture(e.pointerId)
});
function trackSwipe(e){
 if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 if(Math.abs(dy)>=swipe.threshold&&Math.abs(dy)>Math.abs(dx)){swipe=null;return}
 if(Math.abs(dx)<swipe.threshold||Math.abs(dx)<Math.abs(dy)*1.25)return;
 swipe=null;
 if(paused||arrival||keys.left||keys.right)return;
 const goal=dx<0?2.1:6.25;
 if((goal-x)*Math.sign(dx)<.04){
  chooseLane(null);dir=0;return
 }
 chooseLane(goal)
}
document.addEventListener('pointermove',trackSwipe);
document.addEventListener('pointerup',e=>{
 trackSwipe(e);
 if(swipe?.id===e.pointerId)swipe=null
});
for(const type of ['lostpointercapture','pointercancel']){
 document.addEventListener(type,e=>{if(swipe?.id===e.pointerId)swipe=null})
}
function steer(dt){
 const manual=+!!keys.right-!!keys.left;
 if(keys.left||keys.right){
  swipe=null;
  if(laneTarget!==null)chooseLane(null)
 }
 const delta=laneTarget===null?0:laneTarget-x;
 const aim=laneTarget===null?manual:clamp(delta*2.5,-1,1);
 dir+=(aim-dir)*(1-Math.exp(-(laneTarget===null?8:13)*dt));
 const shift=dir*Math.min(Math.abs(v)*.6,5)*dt;
 if(laneTarget!==null&&(Math.abs(delta)<.025||delta*(delta-shift)<=0)){
  x=laneTarget;dir=0;chooseLane(null)
 }else x=clamp(x+shift,1.32,7.10)
}
function drive(dt){
 if(arrival>0){
  if(keys.gas||keys.reverse)arrival=0;
  else{arrival=Math.max(0,arrival-dt);time+=dt;return}
 }
 time+=dt;
 const halt=rate=>Math.sign(v)*Math.max(0,Math.abs(v)-rate*dt);
 const reverse=keys.reverse&&!keys.gas&&!keys.brake;
 if(keys.brake||(keys.gas&&keys.reverse))v=halt(10);
 else if(reverse)v=v>0?halt(9):Math.max(-4.15,v-2.6*dt);
 else if(v<0)v=halt(8);
 else if(keys.gas)v=Math.min(29,v+dt*(5-.105*v));
 else v=halt(1.4+.04*v);
 backing=v<0||!!(reverse&&v===0);
 // Front inspection is available only at rest. Never drive looking into the windshield.
 if(mode===3&&(backing||v>0))mode=0;
 steer(dt);
 // Ease into the speed of slower traffic before reaching its bumper.
 for(const a of cars)if(v>a.v&&a.v>0&&a.d>0&&Math.abs(x-a.l)<(a.bike?1.27:1.93)){
  const gap=Math.max(0,a.d-4.9);
  if(v>a.v+Math.sqrt(10*gap))v=Math.max(a.v,v-7*dt)
 }
 let dz=v*dt;
 for(let a of cars){
 // Traffic leaves room behind the taxi while it backs into a pickup.
 if(a.l>0&&a.d<=0&&Math.abs(a.l-x)<1.95)a.d=Math.min(a.d+a.v*dt,-5+Math.min(0,dz));
 else a.d+=a.v*dt;
 if(dz>0&&a.l>0&&Math.abs(a.l-x)<(a.bike?1.27:1.93)&&a.d>0&&a.d-dz<4.75){dz=Math.min(dz,Math.max(0,a.d-4.75));v=Math.min(v,a.v)}
 }
 z+=dz;
 for(let a of cars){a.d-=dz;if(a.d< -38)a.d+=210;if(a.d>172)a.d-=210;a.p.position.set(a.l,0,-a.d);a.p.visible=a.d<105&&a.d> -34&&!(a.l>0&&Math.abs(a.l-x)<1.95&&a.d<0&&a.d> (backing||mode!==0?-4.95:-10))}
 for(let w of wheels)w.rotation.x-=dz/.396;
 if(state&&z-target>loopLength/2){target+=loopLength;start=z}
 if(state&&target-z>loopLength){target-=loopLength;start=z}
 if(state&&Math.abs(target-z)<=9.5&&x>=5&&Math.abs(v)<.35&&!keys.reverse){
 swipe=null;chooseLane(null);dir=0;v=0;const j=jobs[n];arrivedSite=sites[routes[n][state-1]];arrival=3.8;
 if(state===1){
  state=2;start=z;target+=j[3];message('Đã đón khách · '+j[0])
 }else{
  total+=j[2];state=0;
  n=[1,3,0,4,2][n];
  message(j[1]+'  ·  +'+money(j[2]))
 }}
 const damp=1-Math.exp(-5*dt);
 camDir+=(dir-camDir)*damp;camSpeed+=(v-camSpeed)*damp;
}
let camDir=0,camSpeed=0;
const look=V();
function render(){
 ui();
 scenery();person.visible=state===1;
 marker.position.y=3.4+.17*Math.sin(time*3);
 car.position.x=x;car.rotation.y=(backing?1:-1)*dir*.115;car.visible=backing||mode!==1;
 for(const lamp of reverseLights)lamp.visible=backing;
 cabin.visible=mode===1&&!backing;wheel.rotation.z=-dir*1.27;
 brakes.forEach(o=>o.material.opacity=keys.brake?1:.51);
 rain.material.uniforms.clock.value=time%160;rain.material.uniforms.shift.value=z%48;
 let ratio=cam.aspect,portrait=ratio<1;
 cam.fov=backing?(portrait?72:68):mode===1?(portrait?94:74):(portrait?68:54);cam.updateProjectionMatrix();
 
 // Keep world +X on screen right in every driving view, including reverse.
 if(backing){
  cam.position.set(x,portrait?10:8.9,portrait?12:10.8);
  look.set(x,0,portrait?2.35:2.0)
 }
 else if(mode===1){cabin.position.set(x-.31,1.34,0);cam.position.copy(cabin.position);look.set(x-.31,1.17,-6)}
 else if(mode===2){cam.position.set(x-1,portrait?7.3:6,portrait?11.3:9.5);look.set(x-.8,.45,-4.4)}
 else if(mode===3){cam.position.set(x+(portrait?5.6:4.3),2.05,portrait?-8.3:-5.2);look.set(x,1,0)}
 else{let f=clamp(1-Math.abs(z)/32,0,1);cam.position.set(x-(portrait?1.5:2.65)*f-camDir*.23,2.65+camSpeed*.019,portrait?8.9:7.35);look.set(x-.45,1.04,-3.9+f*3)}
 if(arrival>0&&arrivedSite){
  const p=arrivedSite.root.position,tall=arrivedSite.k===5;
  cam.position.set(x-3.4,3.35,tall?23:10);
  const dx=p.x-cam.position.x,dz=p.z-cam.position.z,h=Math.hypot(dx,dz);
  const high=Math.atan2((tall?80:19)-3.35,h),low=-.18;
  cam.fov=Math.max(portrait?77:63,(high-low)*180/pi+10);
  look.set(p.x,3.35+Math.tan((high+low)/2)*h,p.z);
  cabin.visible=false;car.visible=true;cam.updateProjectionMatrix()
 }
 syncLights();cam.lookAt(look);mirror.position.copy(cam.position);mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.layers.mask=smooth?1:3;mirror.position.y*=-1;look.y*=-1;mirror.lookAt(look);
 road.visible=false;rain.visible=false;cabin.visible=false;renderer.setRenderTarget(rt);renderer.render(scene,mirror);
 road.visible=true;rain.visible=true;cabin.visible=mode===1&&!backing&&!arrival;renderer.setRenderTarget(null);wet.uniforms.offset.value=z%64000;wet.uniforms.cx.value=x;renderer.render(scene,cam)
}
let prevWidth=0,prevHeight=0,prevQuality,resizeDue=0,downscale=1,slow=0;
function size(){
 const w=innerWidth,h=innerHeight;
 if(!w||!h)return;
 if(w===prevWidth&&h===prevHeight&&prevQuality===smooth&&downscale===size.scale)return;
 prevWidth=w;prevHeight=h;prevQuality=smooth;size.scale=downscale;
 cam.aspect=w/h;
 const scale=Math.min(devicePixelRatio,smooth?1.15:1.6,Math.sqrt((smooth?540000:1300000)/(w*h)))*downscale;
 renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
 renderer.getDrawingBufferSize(wet.uniforms.res.value);
 const r=smooth?.26:.47;rt.setSize(Math.ceil(w*r),Math.ceil(h*r));
 rainG.setDrawRange(0,smooth?760:1800);
 $('quality').textContent='Đồ họa · '+(smooth?'Mượt':'Chi tiết');
 last=0;slow=0
}
function resizeSoon(){resizeDue=performance.now()+100}
onresize=resizeSoon;size();
$('quality').onclick=()=>{
 smooth=!smooth;downscale=1;
 try{localStorage.setItem('vf8quality',smooth?'smooth':'fine')}catch{}
 size();pauseGame()
};
$('view').onclick=()=>{arrival=0;if(backing){message('Nhả nút Lùi để đổi góc nhìn');return}
 mode=(mode+1)%(v===0?4:3);message(cameraNames[mode])};
function pauseGame(){paused=!paused;last=0;resetInput();if(paused)$('menu').showModal();else $('menu').close()}
$('menu').oncancel=e=>{e.preventDefault();pauseGame()};
$('pause').onclick=$('resume').onclick=pauseGame;$('reset').onclick=()=>location.reload();
function syncFull(){
 const on=!!document.fullscreenElement;
 const label=on?'Thoát toàn màn hình':'Toàn màn hình';
 $('expand').title=$('full').textContent=label;
 $('expand').setAttribute('aria-label',label);
 $('corners').setAttribute('d',on?'M9 3v6H3M15 3v6h6M21 15h-6v6M3 15h6v6':'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6');
 resizeSoon()
}
document.addEventListener('fullscreenchange',syncFull);
async function toggleFull(){
 autoFull=false;
 if(changing)return;
 changing=true;
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen({navigationUI:'hide'});
 }catch(e){message('Không bật được toàn màn hình. Hãy mở file trực tiếp bằng Chrome.')}
 finally{changing=false;syncFull()}
}
function tryFull(){if(autoFull&&!document.fullscreenElement)toggleFull()}
$('expand').onclick=toggleFull;
$('full').onclick=()=>{pauseGame();toggleFull()};
for(let id of ['left','right','gas','brake','reverse']){
 let b=$(id);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[id]=true;b.classList.add('held')};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
  keys[id]=false;b.classList.remove('held');
  if(e.type==='pointerup'&&e.isTrusted)tryFull()
 };
 b.oncontextmenu=e=>e.preventDefault()
}
let map={r:'reverse',w:'gas',s:'brake',a:'left',d:'right',arrowup:'gas',arrowdown:'brake',arrowleft:'left',arrowright:'right'};
onkeydown=e=>{let k=e.key.toLowerCase();if(map[k]){e.preventDefault();keys[map[k]]=true}if(!e.repeat){if($('chart').open){if(k==='m'||k==='p')closeMap();return}if(k==='m'&&!paused)openMap();if(k==='p')pauseGame();if(!paused&&k==='f')toggleFull();if(!paused&&k==='c')$('view').click();if(!paused&&k==='enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();tryFull();$('take').click()}}};
onkeyup=e=>keys[map[e.key.toLowerCase()]]=false;onblur=resetInput;
document.addEventListener('visibilitychange',()=>{last=0;resetInput();slow=0});
function loop(ms){
 if(resizeDue&&ms>=resizeDue){resizeDue=0;size();if(paused)render()}
 const delta=last?Math.max(0,ms-last):0;last=ms;
 if(!paused&&!document.hidden){
  // Drop long gaps after system UI opens. Limit physics to short, stable steps.
  let dt=Math.min(.05,delta/1000);
  do{const step=Math.min(1/90,dt);drive(step);dt-=step}while(dt>1e-7);
  if(smooth&&downscale===1&&delta>0&&time>1){
   slow=Math.max(0,slow+(delta>35?1:-.65));
   if(slow>=36){downscale=.8;size()}
  }
  render()
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
