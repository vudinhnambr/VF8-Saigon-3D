scene.background=new T.Color(0x101b39);scene.fog=new T.FogExp2(0x253661,.009);
scene.add(new T.HemisphereLight(0xddefff,0x7894cd,1.65));
add(scene,new T.DirectionalLight(0xffedf5,2.1),-6,8,4);
add(scene,new T.DirectionalLight(0x54eeff,1.8),4,2,-4);
const rnd=i=>{let a=Math.sin(i*138.43+9)*54378;return a-Math.floor(a)};
// Combine rigid parts in local space. Wheels and the steering column stay independent.
const solid=new T.MeshBasicMaterial({vertexColors:true});
const clothSurface=new T.MeshPhongMaterial({vertexColors:true,specular:0x111519,shininess:9,side:T.DoubleSide});
const gloss=new T.MeshPhongMaterial({vertexColors:true,specular:0xbbeeff,shininess:42,side:T.DoubleSide});
function batch(p,traffic=false){
 const groups=new Map(),xyz=V(),normal=V(),mat3=new T.Matrix3();
 for(const o of p.children.slice()){
  if(!o.isMesh||o.material.transparent)continue;
  const m=o.material, dst=m.map||m.userData.finish?m:m.isMeshPhongMaterial&&!traffic?(m.shininess===7?clothSurface:gloss):solid;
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
doors.forEach(h=>batch(h.door));wheels.forEach(w=>batch(w));batch(car);batch(cabin);batch(wheel);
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
  decorateShop(c,w,h,i);});m.transparent=false;return m});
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
  const lights=group(b);
  for(let j=0;j<3;j++){
   let d=-4-j*8;
   box(lights,0x314655,13.63,.52,d,.22,.87,.22);
   box(lights,0xffdc9b,13.63,1,d,.26,.21,.26);
  }
  batch(lights);lights.userData.shopSide=true
 }
 const front=group(b);
 for(let j=0;j<2;j++){
 let k=(i*2+j+(s+1)*2)%10,d=-j*12-6;
 box(front,0x101b2d,s*17,10,d,10,20,11.9);
 shop(front,k,s*11.95,10,d,11.96,20,-s*pi/2);
 box(front,neons[k%5],s*11.75,4,d,.48,.13,11.94);
 let h=25+rnd(k*3+i)*43;
 box(front,0x101933,s*23,h/2,d,13,h,12);
 for(let n=21;n<h;n+=1.5)box(front,n%3?0x5594bd:0xffad85,s*16.47,n,d,.05,.14,10.8);
 if(j===1){
 box(front,black,s*10.7,5.4,d,.62,3.5,1.28);
 for(let f of [-1,1])shop(front,k,s*10.7,5.4,d+f*.65,.61,3.5,f<0?pi:0);
 box(front,neons[k%5],s*10.36,5.4,d,.07,3.5,1.25)
 }}
 const detail=group(b);
 sidewalk(detail,s,i);roadLighting(b,s);
 batch(detail,true);
 for(const o of detail.children.slice()){o.userData.shopSide=s>0;o.userData.near=true;b.add(o)}
 b.remove(detail);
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

for(let i=-1;i<=9;i++)for(let j=-1;j<=9;j++){
 let X=i*72+7,Z=j*72+7;
 if((X>-39&&X<615&&Z>-39&&Z<615)&&(Math.abs(X-Math.round(X/L)*L)<42||Math.abs(Z-Math.round(Z/L)*L)<42))continue;
 let h=32+56*rnd(i+j*17);
 box(towers,windows,X,h/2,Z,21,h,21)
}
batch(towers);world.add(towers);
const surface=texture(128,256,(c,w,h)=>{
 let d=c.createImageData(w,h);
 for(let j=0;j<w*h;j++){d.data[j*4]=rnd(j)*255;d.data[j*4+1]=rnd(j+123)*255;d.data[j*4+3]=255}
 c.putImageData(d,0,0)
}).map;
surface.colorSpace=T.NoColorSpace;surface.wrapS=surface.wrapT=T.RepeatWrapping;
const mirror=cam.clone(),rt=new T.WebGLRenderTarget(560,320),wet=new T.ShaderMaterial({uniforms:{beam:{value:1},storm:{value:1},sky:{value:0},surface:{value:surface},reflection:{value:rt.texture},res:{value:new T.Vector2()},offset:{value:0},cx:{value:0}},
vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
fragmentShader:`uniform sampler2D surface,reflection;uniform vec2 res;uniform float offset,cx,beam,storm,sky;varying vec3 wp;
void main(){vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;vec2 pos=wp.xz-vec2(0.,offset);
vec2 grit=texture2D(surface,pos*vec2(.035,.086)).rg;
float n=grit.r,r=grit.g;
 float puddles=texture2D(surface,pos*vec2(.0028,.00064)).g;
 float worn=.5+.5*sin(wp.x*3.+puddles*.85);
 float film=storm*smoothstep(.08,.93,puddles+.13*worn);
uv+=vec2(.006*(n-.5),.032*(r-.5)+.018*(n-.5));vec3 col=texture2D(reflection,uv).rgb;
float d=-wp.z;float light=smoothstep(1.,4.,d)*(1.-smoothstep(4.,25.,d))*(1.-smoothstep(0.,1.6+d*.24,abs(cx-wp.x)));
vec3 a=vec3(.014,.021,.036)*(.47+n*.83+puddles*.24)+col*(.025+storm*(.075+.16*r)+film*.32)+vec3(.18,.22,.25)*light*beam+vec3(.105,.126,.158)*sky;
a+=vec3(.05,.018,.006)*pow(max(0.,1.-abs(abs(wp.x)-6.5)*.26),2.)*pow(max(0.,cos((wp.z+offset-8.)*.261799)),4.);

 a+=vec3(.106,.003,.004)*smoothstep(2.,2.99,wp.z)*exp(-abs(wp.x-cx)*1.5)*storm*r;
 gl_FragColor=vec4(mix(a,vec3(.019,.036,.112),smoothstep(45.,165.,d)),1.);
#include <colorspace_fragment>
}`});
const road=panel(scene,wet,0,0,-70,370,260,0,-pi/2);
// Reuse vehicle geometry across the fleet. Specular surfaces pick up skyline highlights.
const cars=[],models=new Map(),metalTraffic=new T.MeshPhongMaterial({
 vertexColors:true,envMap:cityGloss,combine:T.AddOperation,reflectivity:.11,
 shininess:48,specular:0x7a93a3,side:T.DoubleSide
});
const fleetShadow=contact(scene,1,1,.81);scene.remove(fleetShadow);
function trafficModel(bike,c,id,bus=false){
 const p=group(scene),navy=0x121b28,metal=0x8194a6,body=paint(c);
 const disk=(x,y,z,r,w,col)=>{
  const a=mesh(p,new T.CylinderGeometry(r,r,w,20),col,x,y,z);a.rotation.z=pi/2
 };
 if(bus){
  const green=paint(0x008b69),trim=0x0b222a;
  box(p,green,0,1.62,0,2.42,2.55,8.8);
  box(p,0x102836,0,2.05,0,2.46,1.12,7.9);
  box(p,0xdaf9ee,0,2.93,0,2.32,.2,8.4);
  box(p,trim,0,.44,0,2.44,.32,8.9);
  box(p,0x22ffc4,0,2.78,-4.42,1.6,.24,.06);
  for(const s of [-1,1]){
   box(p,0x22ffc4,s*1.23,1.26,0,.04,.16,8.5);
   for(let z of [-2.9,2.85]){
    disk(s*1.19,.49,z,.49,.28,0x0a0e16);
    disk(s*1.19,.49,z,.29,.3,metal)
   }
   box(p,0xff2645,s*.9,1.0,4.42,.42,.2,.06);
   box(p,0xe1f9ff,s*.88,.92,-4.42,.44,.18,.06)
  }
  batch(p);
  for(const m of p.children)if(m.material===gloss)m.material=metalTraffic;
  const shadow=fleetShadow.clone();shadow.scale.set(3.8,10.6,1);p.add(shadow);
  for(const s of [-1,1])glow(p,red,s*.9,1.0,4.45,1.5,.8,.5);
  glow(p,0xe8faff,0,.92,-4.5,2.4,.95,.65);
  return p
 }
 if(bike){
  for(let z of [-.592,.575]){
   disk(0,.294,z,.294,.131,0x090f18);disk(0,.294,z,.202,.136,metal);
   disk(0,.294,z,.166,.14,0x111927);disk(0,.294,z,.064,.178,metal);
   for(let i=0;i<5;i++){
    let a=i*pi/5;
    box(p,0x627888,0,.294,z,.146,.027,.33).rotation.x=a
   }
  }
  oval(p,body,0,.596,.36,.204,.236,.49);
  oval(p,paint(navy),0,.774,.247,.193,.089,.514);
  oval(p,body,0,.736,-.44,.227,.403,.148).rotation.x=.19;
  box(p,0x202938,0,.332,-.048,.328,.063,.72);
  oval(p,body,0,1.095,-.452,.271,.107,.151);
  oval(p,0xe4feff,0,1.103,-.581,.152,.063,.037);
  oval(p,red,0,.691,.806,.154,.051,.06);
  box(p,0xd2d9cc,0,.529,.818,.178,.132,.017).rotation.x=-.19;
  for(let j=0;j<2;j++)for(let k=0;k<6;k++)box(p,0x213447,k*.024-.061,.56-j*.044,.837,.013,.025,.01);
  const jacket=paint([0x166b66,0x324976,0xa55541,0xc8ac89,0x453c54,0x276593][id%6]);
  oval(p,jacket,0,1.126,.084,.239,.403,.164).rotation.x=-.21;
  oval(p,paint(navy),0,.898,.137,.217,.128,.177);
  oval(p,0xc78a65,0,1.554,-.011,.135,.163,.134);
  oval(p,body,0,1.631,.022,.178,.159,.185);
  oval(p,paint(0x102334),0,1.606,-.107,.164,.099,.095);
  box(p,0xbcdbde,0,1.617,.204,.118,.032,.009);
  for(const s of [-1,1]){
   rod(p,metal,[s*.096,.305,-.585],[s*.096,1.061,-.414],.038);
   rod(p,jacket,[s*.178,1.332,.054],[s*.25,1.083,-.1],.122);
   rod(p,jacket,[s*.25,1.083,-.1],[s*.258,1.112,-.404],.091);
   oval(p,0xdba481,s*.255,1.12,-.405,.051,.056,.08,8);
   rod(p,paint(navy),[s*.139,.885,.142],[s*.19,.69,-.222],.168);
   rod(p,paint(navy),[s*.19,.69,-.222],[s*.159,.406,.01],.122);
   oval(p,black,s*.166,.381,-.061,.073,.052,.147,8);
   rod(p,metal,[s*.202,1.085,-.44],[s*.343,1.284,-.468],.018);
   oval(p,metal,s*.35,1.295,-.456,.075,.048,.022,8)
  }
 }else{
  const suv=id%2,roof=suv?1.68:1.46,back=suv?1.43:.82;
  loft(p,body,[[-2.13,.697,.32,.73],[-2.03,.856,.25,.861],[-1.67,.912,.217,.943],[-1.13,.917,.201,1.004],[.78,.935,.215,1.016],[1.7,.92,.231,1.009],[2.017,.822,.284,.933],[2.074,.739,.344,.927]]);
  loft(p,paint(0x102036),[[-1.28,.835,.93,1.014],[-.51,.74,.97,roof-.023],[-.27,.745,.97,roof],[back,.749,.96,roof-.024],[suv?1.896:1.697,.843,.968,1.031]]);
  loft(p,body,[[-.53,.704,roof-.04,roof-.006],[-.24,.73,roof-.015,roof+.03],[back,.724,roof-.039,roof-.003],[back+.139,.714,roof-.064,roof-.03]]);
  box(p,navy,0,.373,2.069,1.445,.164,.05);
  box(p,navy,0,.52,-2.131,1.03,.249,.041);
  for(let j=-8;j<=8;j++)box(p,metal,j*.055,.52,-2.156,.011,.206,.012);
  box(p,0xdde5e8,0,.624,2.087,.446,.127,.019);
  for(let j=-4;j<=4;j++)box(p,navy,.042*j,.625,2.099,.022,.068,.009);
  for(const s of [-1,1]){
   for(let z of [-1.343,1.317]){
    disk(s*.847,.347,z,.347,.2,0x0a0e16);
    disk(s*.847,.347,z,.236,.211,metal);disk(s*.847,.347,z,.194,.215,navy);
    for(let j=0;j<6;j++)box(p,metal,s*.961,.347,z,.017,.036,.4).rotation.x=j*pi/6
   }
   for(let [lo,hi,c] of [[-1.31,-.525,body],[.097,.12,paint(navy)],[suv?1.91:1.71,back,body]])
    rod(p,c,[s*.844,.985,lo],[s*.74,roof-.024,hi],.067);
   rod(p,metal,[s*.884,1.004,-1.25],[s*.875,1.006,1.635],.021);
   for(let j of [0,1])box(p,metal,s*.934,.883,j+.018,.022,.033,.166);
   oval(p,body,s*.977,1.125,-.891,.134,.063,.091,8);
   box(p,navy,s*.56,.792,2.036,.514,.159,.064);
   for(let j of [0,1])box(p,0xff2645,s*.561,.779+j*.06,2.085,.476,.033,.037);
   box(p,0xe1f9ff,s*.626,.732,-2.089,.384,.081,.043);
   if(suv)rod(p,metal,[s*.617,roof+.035,-.18],[s*.617,roof+.035,1.27],.033)
  }
  box(p,red,0,roof-.083,back+.139,.416,.025,.022)
 }
 batch(p);
 for(const m of p.children)if(m.material===gloss)m.material=metalTraffic;
 const shadow=fleetShadow.clone();shadow.scale.set(bike?1.3:3.18,bike?2.69:5.97,1);p.add(shadow);
 for(const s of [-1,1])glow(p,red,s*(bike?.069:.56),bike?.699:.819,bike?.892:2.122,bike?.81:1.53,bike?.51:.66,.46);
 glow(p,0xe8faff,0,bike?1.101:.739,bike?-.691:-2.18,1.77,.78,.61);
 return p
}
for(let i=0;i<50;i++){
 const bike=i%4<2,bus=!bike&&i%12===11,id=(i*3+Math.floor(i/4))%7,key=bus?99:Number(bike)*10+id;
 const color=[0xd58c30,0x168887,0xc1c9d3,0xa02b40,0x3158a9,0x303443,0x7a7170][id];
 let p;
 if(models.has(key)){p=models.get(key).clone();scene.add(p)}
 else{p=trafficModel(bike,color,id,bus);models.set(key,p)}
 const lamps=p.children.filter(o=>o.isSprite).slice(0,2);
 for(const lamp of lamps)lamp.material=lamp.material.clone();
 cars.push({p,lamps,l:bus?6.2:[2.25,6.4,6.28,2.18][i%4],d:12+i*7.5,v:bike?8:bus?9.5:12,bike,bus,speed:bike?8:bus?9.5:12})
}
const shadeCar=contact(scene,3.46,6.85,.94);
const stop=group(scene);
for(let s of [-1,1]){box(stop,0x20ffcc,s*1.65,.044,0,.12,.026,19);box(stop,0x20ffcc,0,.045,s*9.5,3.3,.03,.116);}
const marker=mesh(stop,new T.ConeGeometry(.55,.851,6),0x23ffce,0,3.4,0);marker.rotation.x=pi;
glow(stop,0x22ffbe,0,3.39,0,3,3);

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

buildCity();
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

  if(!p.parent?.visible){centers.setXYZ(i,0,-500,0);return}
  const m=p.matrixWorld.elements,dx=o.position.x,dz=o.position.z;
  centers.setXYZ(i,m[12]+dx*m[0]+dz*m[8],m[13]+o.position.y,m[14]+dx*m[2]+dz*m[10]);
  const intensity=o.material.opacity*(1-daylight*.87);
  tint.setXYZ(i,c.r*intensity,c.g*intensity,c.b*intensity)
 });
 centers.needsUpdate=tint.needsUpdate=true;lampGeo.instanceCount=sources.length
}
let smooth=false;
try{smooth=localStorage.getItem('vf8quality')==='smooth'}catch{}
let backing=false,autoFull=true,changing=false;
const reverseLights=[-1,1].map(side=>box(car,0xf5ffff,side*.57,.905,2.392,.185,.033,.012));
const cameraNames=['Sau xe','Khoang lái','Toàn cảnh','Xem đầu xe khi đỗ'];
let arrival=0,arrivedSite=null;
let z=-108,v=0,x=6.25,dir=0,mode=0,keys={},state=0,total=0,n=0,time=0,paused=false,last=0,timer;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),money=a=>a.toLocaleString('vi-VN')+' ₫';
function message(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2300)}

const prevUI={};
function write(id,val){if(prevUI[id]!==val){$(id).textContent=val;prevUI[id]=val}}
// A horizontal gesture picks a lane. Only movement of the car moves it sideways.
let swipe=null,laneTarget=null;
function chooseLane(lane){
 laneTarget=lane;
 $('left').classList.toggle('turn',lane===2.1);
 $('right').classList.toggle('turn',lane===6.25);
 $('laneHint').textContent=lane===null?'⇆  Vuốt đổi làn':lane===2.1?'←  Làn trái':'Làn phải  →';
}
function resetInput(){
 wheelTouch=null;wheelInput=0;swipe=null;chooseLane(null);keys={};dir=0;
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
document.addEventListener('pointerdown',e=>{
 if(restTime||boarding||panelOpen||paused||arrival||swipe||e.button!==0||keys.left||keys.right||e.target.closest('button,dialog,aside,nav,section'))return;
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
 const manual=wheelTouch?wheelInput:padAxis||(+!!keys.right-!!keys.left);
 if(keys.left||keys.right||wheelTouch||padAxis){
  swipe=null;
  if(laneTarget!==null)chooseLane(null)
 }
 const delta=laneTarget===null?0:laneTarget-x;
 const aim=laneTarget===null?manual:clamp(delta*2.5,-1,1);
 dir+=(aim-dir)*(1-Math.exp(-(laneTarget===null?8:13)*dt));
 const shift=dir*Math.min(Math.abs(v)*.6,5)*dt;
 if(laneTarget!==null&&(Math.abs(delta)<.025||delta*(delta-shift)<=0)){
  x=laneTarget;dir=0;chooseLane(null)
 }else x=clamp(x+shift,-6.9,7.10)
}

function drive(dt){
 if(restTime){time+=dt;traffic(dt);tickRest(dt);return}
 if(boarding){stageTime+=dt;time+=dt;traffic(dt);if(stageTime>=stageLength)endBoarding();return}
 if(arrival>0){
  if(keys.gas||keys.reverse)arrival=0;
  else{arrival=Math.max(0,arrival-dt);time+=dt;return}
 }
 time+=dt;
 if(state===3){v=0;return}
 const halt=rate=>Math.sign(v)*Math.max(0,Math.abs(v)-rate*dt);
 const reverse=keys.reverse&&!keys.gas&&!keys.brake;
 if(keys.brake||(keys.gas&&keys.reverse))v=halt(10);
 else if(reverse)v=v>0?halt(9):Math.max(-4.15,v-2.6*dt);
 else if(v<0)v=halt(8);
 // Full throttle on level road reaches 50 km/h in about 7 seconds.
 else if(keys.gas)v=Math.min(29,v+dt*(2.35-.05*v));
 else v=halt(regen?1.65+.05*v:.45+.02*v);
 backing=v<0||!!(reverse&&v===0);
 // Front inspection is available only at rest. Never drive looking into the windshield.
 if(mode===3&&(backing||v>0))mode=0;

 if(t>L-42&&sides(edge,nextEdge())!==0)
  v=Math.min(v,8+Math.max(0,L-R-t)*.56);
 steer(dt);
 traffic(dt);
 const dz=v*dt;
 z+=dz;advance(dz);
 for(let w of wheels)w.rotation.x-=dz/.396;
 updateEnergy(dt,dz);driveNeeds(dt,dz);checkLane();checkSpeed(dt);
 if(state===2){
  tripMetres+=Math.max(0,dz);
  if(Math.abs(v)<.2){waitClock+=dt;if(waitClock>=6){waitClock-=6;waitFee+=1000}}
  if(tripRush>0)tripRush=Math.max(0,tripRush-dt)
 }
 if(goal&&Math.abs(distance())<=9.5&&x>=5&&Math.abs(v)<.35&&!keys.reverse){
  swipe=null;chooseLane(null);dir=v=0;arrivedSite=goal;arrival=0;
  if(state>=4)startRest();else startBoarding();return
 }
 const damp=1-Math.exp(-5*dt);
 camDir+=(dir-camDir)*damp;camSpeed+=(v-camSpeed)*damp
}
let camDir=0,camSpeed=0;
const look=V();
function render(){
 environment();ui();
 scenery();castFrame();streetLife();
 marker.position.y=3.4+.17*Math.sin(time*3);
 shadeCar.position.x=x;car.position.x=x;car.rotation.y=(backing?1:-1)*dir*.115;car.visible=backing||mode!==1;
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
 else if(mode===1){
  wheel.position.x=portrait?-.143:-.08;wheel.scale.setScalar(portrait?.84:1);
  const scale=portrait?Math.min(1,ratio*1.68):1;
  dashMount.scale.setScalar(scale);dashMount.position.x=portrait?Math.min(.318,.36*ratio):.318;
  cabin.position.set(x-.31,1.34,0);cam.position.copy(cabin.position);look.set(x-.31,1.17,-6)}
 else if(mode===2){cam.position.set(x-1,portrait?7.3:6,portrait?11.3:9.5);look.set(x-.8,.45,-4.4)}
 else if(mode===3){cam.position.set(x+(portrait?5.6:4.3),2.05,portrait?-8.3:-5.2);look.set(x,1,0)}
 else{let f=.16;cam.position.set(x-(portrait?1.5:2.65)*f-camDir*.23,2.65+camSpeed*.019,portrait?9.1:7.88);look.set(x-.26,1.09,-4.45)}
 if(restTime){if(restShot(portrait))return}
 else if(boarding)serviceShot(portrait);
 else if(arrival>0&&arrivedSite){
  const pointInView=relative(arrivedSite.root.position,driver()),p={x:pointInView.x,z:-pointInView.d},tall=arrivedSite.k===5;
  cam.position.set(x-3.4,3.35,tall?23:10);
  const dx=p.x-cam.position.x,dz=p.z-cam.position.z,h=Math.hypot(dx,dz);
  const high=Math.atan2((tall?80:19)-3.35,h),low=-.18;
  cam.fov=Math.max(portrait?77:63,(high-low)*180/pi+10);
  look.set(p.x,3.35+Math.tan((high+low)/2)*h,p.z);
  cabin.visible=false;car.visible=true;cam.updateProjectionMatrix()
 }
 if(cast.visible)actorShadows();
 syncLights();cam.lookAt(look);mirror.position.copy(cam.position);mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.layers.mask=smooth?1:3;mirror.position.y*=-1;look.y*=-1;mirror.lookAt(look);
 road.visible=false;rain.visible=false;cabin.visible=false;renderer.setRenderTarget(rt);renderer.render(scene,mirror);
 road.visible=true;rain.visible=rainfall;cabin.visible=mode===1&&!backing&&!arrival&&!boarding&&!restTime;renderer.setRenderTarget(null);wet.uniforms.offset.value=z%64000;wet.uniforms.cx.value=x;renderer.render(scene,cam);dashPosition()
}
let prevWidth=0,prevHeight=0,prevQuality,resizeDue=0,downscale=1,slow=0;
function size(){
 const w=innerWidth,h=innerHeight;
 if(!w||!h)return;
 if(w===prevWidth&&h===prevHeight&&prevQuality===smooth&&downscale===size.scale)return;
 prevWidth=w;prevHeight=h;prevQuality=smooth;size.scale=downscale;
 cam.aspect=w/h;
 const scale=Math.min(devicePixelRatio||1,smooth?1.25:2,Math.sqrt((smooth?1200000:4000000)/(w*h)))*downscale;
 renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
 renderer.getDrawingBufferSize(wet.uniforms.res.value);
 const r=smooth?.35:.6;rt.setSize(Math.ceil(w*r),Math.ceil(h*r));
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

function pauseGame(){
 paused=!paused;last=0;resetInput();if(paused){silence();settings();$('menu').showModal()}else{silence();$('menu').close()}
}
$('menu').oncancel=e=>{e.preventDefault();pauseGame()};
$('pause').onclick=$('resume').onclick=pauseGame;$('reset').onclick=()=>{try{localStorage.removeItem('vf8save')}catch{}location.reload()};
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

onkeyup=e=>keys[map[e.key.toLowerCase()]]=false;onblur=resetInput;
document.addEventListener('visibilitychange',()=>{last=0;resetInput();slow=0;silence()});
function loop(ms){
 if(resizeDue&&ms>=resizeDue){resizeDue=0;size();if(paused||panelOpen)render()}
 const delta=last?Math.max(0,ms-last):0;last=ms;
 pollGamepad();
 if(!paused&&!document.hidden){
  if(!state)offerClock(delta);
  if(!panelOpen){
   let dt=Math.min(boarding||restTime?.22:.075,delta/1000);
   do{const step=Math.min(1/90,dt);drive(step);dt-=step}while(dt>1e-7);
   if(smooth&&downscale===1&&delta>0&&time>1){
    slow=Math.max(0,slow+(delta>35?1:-.65));
    if(slow>=36){downscale=.8;size()}
   }
   render()
  }else if(ms-lastTablet>350){lastTablet=ms;tabletLive()}
 }
 mixSound();
 requestAnimationFrame(loop)
}
