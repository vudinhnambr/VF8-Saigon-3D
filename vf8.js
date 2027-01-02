const T=THREE,$=id=>document.getElementById(id),pi=Math.PI,V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.035,320),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',stencil:false});
document.body.prepend(renderer.domElement);
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),mats={},basic=c=>typeof c==='object'?c:mats[c]??=new T.MeshBasicMaterial({color:c}),paint=c=>new T.MeshPhongMaterial({color:c,specular:0xbbeeff,shininess:42,side:T.DoubleSide});
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...a){return add(p,new T.Group(),...a)}
function mesh(p,g,c,...a){return add(p,new T.Mesh(g,basic(c)),...a)}
function box(p,c,x,y,z,w,h,l){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,l);return o}
function panel(p,c,x,y,z,w,h,ry=0,rx=0){let o=mesh(p,plane,c,x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0);return o}
function rod(p,c,a,b,r){a=V(...a);b=V(...b);let o=box(p,c,...a.clone().lerp(b,.5).toArray(),r,r,a.distanceTo(b));o.lookAt(p.localToWorld(b));return o}
function texture(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return new T.MeshBasicMaterial({map:t,transparent:true})}
function sign(s,bg,fg='#fff',size=78){return texture(512,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,256,67,480)})}
const halo=texture(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'white');f.addColorStop(.28,'#ffffff55');f.addColorStop(1,'#ffffff00');c.fillStyle=f;c.fillRect(0,0,128,128)});
function glow(p,c,x,y,z,w,h,opacity=.65){let a=add(p,new T.Sprite(new T.SpriteMaterial({map:halo.map,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity})),x,y,z);a.scale.set(w,h,1);return a}
const black=0x08101b,chrome=0xc8e2ef,glass=paint(0x10243b),aqua=paint(0x00898d),red=0xff1944,car=group(scene),wheels=[],brakes=[];
function loft(p,mat,rows){
 let pos=[],idx=[];
 rows.forEach(([z,w,low,high],i)=>{
 let h=high-low,points=[[-w*.85,low],[-w,low+h*.22],[-w,low+h*.74],[-w*.92,high-.045],[-w*.76,high],[0,high+.018],[w*.76,high],[w*.92,high-.045],[w,low+h*.74],[w,low+h*.22],[w*.85,low]];
 for(let [x,y] of points)pos.push(x,y,z);
 for(let j=0;j<11;j++){let a=i*11+j,b=i*11+(j+1)%11;if(i)idx.push(a,b,a-11,b,b-11,a-11);if(j>0&&j<10&&(i===0||i===rows.length-1))idx.push(i*11,a,b)}
 });
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,mat)
}
// Procedural city panorama for the clear coat and dark privacy glass.
function reflections(){
 const sides=[];
 for(let i=0;i<6;i++){
  const el=document.createElement('canvas');el.width=el.height=256;const c=el.getContext('2d');
  let g=c.createLinearGradient(0,0,0,256);
  for(let [u,v] of [[0,'#243c68'],[.36,'#5a8bc2'],[.61,'#182035'],[.67,'#232e39'],[1,'#080e17']])g.addColorStop(u,v);
  c.fillStyle=i===2?'#334e7a':i===3?'#10182b':g;c.fillRect(0,0,256,256);
  if(i!==2&&i!==3)for(let j=0;j<12;j++){
   const top=16+Math.floor(Math.abs(Math.sin(i*45+j*7))*90);
   c.fillStyle=j%2?'#081728':'#1f334b';c.fillRect(j*22,top,21,155-top);
   for(let k=top+3;k<145;k+=9){c.fillStyle=k%3?'#93ceee':'#f9a869';c.fillRect(j*22+1,k,17,2)}
   c.fillStyle=['#8afffb','#ff8ca4','#ffe2ae'][j%3];c.fillRect(j*22,133,20,9);c.fillRect(j*22,148,20,3)
  }
  sides.push(el)
 }
 const cubeMap=new T.CubeTexture(sides);cubeMap.colorSpace=T.SRGBColorSpace;cubeMap.needsUpdate=true;return cubeMap
}
const cityGloss=reflections();
function coat(color,power){
 const m=new T.MeshPhongMaterial({color,envMap:cityGloss,reflectivity:power,combine:T.AddOperation,specular:0xa2ccd3,shininess:78,side:T.DoubleSide});
 m.userData.finish=true;return m
}
const teal=coat(0x008d91,.22),tintGlass=coat(0x071523,.29),trim=coat(0x1b2738,.13),alloy=coat(0x738695,.55);
tintGlass.specular.setHex(0x16253b);
function skin(p,c,sections){
 let verts=[],idx=[];
 const count=sections[0].length;
 sections.forEach((row,i)=>row.forEach((v,j)=>{
  verts.push(...v);let n=i*count+j;
  if(i&&j)idx.push(n-count-1,n-count,n,n-count-1,n,n-1)
 }));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,c)
}
function oval(p,c,x,y,z,w,h,d,detail=12){
 let o=mesh(p,new T.SphereGeometry(1,detail,Math.max(6,detail/2)),c,x,y,z);o.scale.set(w,h,d);return o
}
// The cabin has real apertures. The fenders end at the door jambs.
loft(car,teal,[[-2.38,.71,.33,.9],[-2.34,.842,.29,.96],[-2.26,.905,.26,1.006],[-2.1,.939,.24,1.06],[-1.68,.974,.22,1.12],[-1.32,.973,.22,1.14],[-.98,.956,.27,1.14]]);
loft(car,teal,[[1.23,.97,.28,1.16],[1.45,.989,.21,1.19],[1.71,.974,.23,1.18],[2,.955,.26,1.15],[2.22,.922,.27,1.13],[2.35,.836,.31,1.105]]);
loft(car,teal,[[-.57,.715,1.60,1.625],[-.39,.75,1.62,1.668],[.25,.78,1.632,1.70],[1.12,.78,1.62,1.68],[1.61,.758,1.545,1.606]]);
for(let [a,b,y,u,j,k] of [[-1.32,-.52,1.14,1.637,.884,.743],[1.52,2.22,1.612,1.145,.76,.9]]){
 skin(car,tintGlass,[0,.3,.7,1].map(f=>[-1,-.85,-.4,0,.4,.85,1].map(r=>[r*(j+(k-j)*f),y+f*(u-y)+.039*(1-r*r),a+f*(b-a)+Math.sign(a)*.075*(1-r*r)])))
}
const doors=[];
for(let s of [-1,1]){
 box(car,black,.82*s,.744,.16,.14,.781,.103);
 rod(car,trim,[s*.884,1.136,-1.32],[s*.736,1.65,-.52],.077);
 rod(car,teal,[s*.894,1.12,-1.34],[s*.755,1.642,-.51],.05);
 rod(car,black,[s*.89,1.142,.16],[s*.768,1.646,.16],.098);
 rod(car,teal,[s*.759,1.6,1.478],[s*.904,1.132,1.995],.18);
 skin(car,tintGlass,[[[s*.89,1.14,1.21],[s*.765,1.623,1.21]],[[s*.9,1.14,1.86],[s*.756,1.61,1.53]],[[s*.906,1.14,2.23],[s*.77,1.59,1.575]]]);
 rod(car,alloy,[s*.626,1.681,-.32],[s*.623,1.685,1.363],.024);
 rod(car,teal,[s*.59,1.125,-1.22],[s*.452,.98,-2.29],.017);
 for(let i=0;i<2;i++){
  let z0=i?.17:-.98,len=i?1.06:1.13;
  const hinge=group(car),door=group(hinge);
  const side=[[.864,.34],[.94,.44],[.953,.56],[.966,.87],[.972,1.02],[.953,1.094],[.9,1.151]];
  skin(door,teal,[0,.12,.65,.995].map(u=>side.map(([cx,cy])=>[s*(cx+.011*Math.sin(pi*u)),cy,z0+len*u])));
  box(door,0x182634,s*.873,.78,z0+len*.5,.076,.716,len-.023);
  box(door,0x526373,s*.825,.872,z0+len*.5,.077,.069,len*.68);
  box(door,0xaad6e0,s*.789,.995,z0+len*.65,.019,.024,.156);
  const topz=i?z0:-.5;
  skin(door,tintGlass,[0,.4,.985].map(u=>[[s*.895,1.149,z0+len*u],[s*.846,1.37,z0+len*u+(topz-z0)*.46*(1-u)],[s*.765,1.629,topz+(z0+len-topz)*u]]));
  if(!i)skin(door,tintGlass,[[[s*.886,1.14,-1.31],[s*.736,1.629,-.51]],[[s*.896,1.14,-.97],[s*.765,1.629,-.491]]]);
  rod(door,alloy,[s*.91,1.146,z0],[s*.91,1.146,z0+len],.017);
  rod(door,trim,[s*.901,1.126,z0+len-.03],[s*.77,1.63,z0+len-.03],.049);
  rod(door,black,[s*.95,.43,z0],[s*.95,.43,z0+len],.056);
  rod(door,alloy,[s*.96,.457,z0],[s*.96,.457,z0+len],.012);
  box(door,trim,s*.979,1.027,z0+len-.183,.029,.05,.195);
  box(door,alloy,s*.994,1.035,z0+len-.183,.02,.025,.177);
  if(!i){
   rod(door,black,[s*.907,1.154,-.79],[s*1.054,1.226,-.838],.054);
   oval(door,teal,s*1.057,1.253,-.855,.148,.083,.106);
   oval(door,alloy,s*1.057,1.25,-.794,.119,.062,.06);
   panel(door,sign('NAM  SM','transparent','#ffffff',92),s*.988,.827,-.417,.818,.215,s*pi/2)
  }
  hinge.position.set(s*.9,0,z0);door.position.copy(hinge.position).multiplyScalar(-1);
  doors.push({s,i,hinge,door});
  const seat=group(car,s*.437,.46,i?.78:-.358);
  box(seat,0x273340,0,.048,0,.595,.143,.618);
  box(seat,0x2a394a,0,.418,.239,.558,.733,.173).rotation.x=.164;
  oval(seat,0x314156,0,.899,.307,.189,.153,.103)
 }
 box(car,trim,s*.906,.333,.07,.156,.146,2.259);
 for(let axle of [-1.47,1.48]){
  let arch=mesh(car,new T.TorusGeometry(.445,.053,8,34,pi),trim,s*.974,.385,axle);
  arch.rotation.y=s*pi/2;
 }
}
box(car,0x141a22,0,.361,0,1.83,.163,2.97);
box(car,0x28384c,0,.954,-.919,1.728,.257,.32);
const steering=mesh(car,new T.TorusGeometry(.188,.022,8,24),black,-.435,1.026,-.667);steering.rotation.x=-.41;
box(car,black,0,.28,0,1.86,.19,4.55);
box(car,trim,0,.39,2.325,1.72,.245,.084);
box(car,alloy,0,.333,2.37,1.28,.043,.028);
box(car,trim,0,.49,-2.37,1.45,.235,.05);
for(let i=-12;i<=12;i++)box(car,0x45566c,i*.049,.5,-2.402,.01,.154,.013).rotation.z=.15;
box(car,0x091522,0,.594,2.36,.62,.176,.021);
box(car,0x09121a,0,1.618,1.618,1.545,.038,.26);
box(car,teal,0,1.639,1.618,1.549,.028,.275);
box(car,red,0,1.582,1.742,.61,.024,.03);
box(car,black,0,1.241,2.179,.61,.028,.026);
oval(car,trim,0,1.713,1.265,.056,.107,.115);
for(let s of [-1,1]){
 for(let i=0;i<4;i++){
  box(car,red,s*(.525+i*.083),.995,2.416,.055,.033,.017);
  box(car,0xcaffff,s*(.539+i*.065),.72,-2.412,.039,.044,.011)
 }
 box(car,trim,s*.663,.746,-2.369,.352,.132,.057);
 box(car,trim,s*.736,.469,-2.351,.161,.157,.049);
 rod(car,black,[s*.134,.986,2.363],[s*.854,1.089,2.351],.065);
 for(let i=0;i<4;i++)box(car,0x172531,s*(.184+i*.095),.312,2.391,.027,.066,.045)
}
// Sculpted tailgate recess, rear wiper, defroster wires, lamp lenses and diffuser.
skin(car,teal,[[.5,2.37],[.558,2.359],[.694,2.359],[.753,2.375],[.91,2.36],[.96,2.367]].map(([y,z])=>
 [-1,-.88,-.61,-.36,0,.36,.61,.88,1].map(r=>[r*.841,y-.008*r*r,z-.04*r*r])));
box(car,trim,0,.602,2.377,.604,.166,.01);
for(let side of [-1,1]){
 box(car,alloy,side*.235,.724,2.384,.093,.014,.016);
 rod(car,trim,[side*.767,.845,2.353],[side*.725,.496,2.353],.012);
 rod(car,teal,[side*.75,.473,2.352],[side*.86,.55,2.287],.028);
 rod(car,trim,[side*.82,1.075,2.332],[side*.935,1.069,2.012],.062);
 rod(car,red,[side*.82,1.083,2.37],[side*.954,1.105,2.023],.024);
 for(let k=0;k<3;k++){
  rod(car,0xff5161,[side*(.46+k*.104),1.015,2.415],[side*(.535+k*.104),1.03,2.415],.012);
  box(car,0x1f2a36,side*(.39+k*.117),.39,2.378,.043,.051,.021);
 }
}
for(let j=1;j<=6;j++){
 const u=.08+j*.115,y=1.612-.467*u,z=1.52+.70*u;
 for(let side of [-1,1])rod(car,0x344359,[0,y+.038,z+.079],[side*(.697+.11*u),y+.009,z+.024],.004)
}
rod(car,0x0b1628,[-.29,1.258,2.126],[.292,1.271,2.131],.022);
rod(car,0x132134,[.17,1.204,2.23],[.012,1.257,2.139],.032);
box(car,trim,0,.779,2.374,.074,.026,.018);
const plate=sign('51H-888.08','#ffd24d','#142135',85),badge=sign('V  I  N  -  F  É  T','transparent','#fff',70);
panel(car,plate,0,.602,2.386,.57,.141);panel(car,plate,0,.47,-2.429,.49,.12,pi);
panel(car,badge,0,.816,2.38,.88,.142);panel(car,sign('VF 8','transparent','#fff',110),.575,.707,2.381,.25,.082);
const taxiFree=sign('TAXI','#dcffff','#055965',107),taxiBusy=sign('TAXI','#ff5964','#ffffff',107);
const taxiBox=box(car,0xb5ffff,0,1.775,.195,.59,.16,.205),taxiPanels=[];
for(let s of [-1,1]){
 taxiPanels.push(panel(car,taxiFree,0,1.776,.195+s*.104,.58,.15,s<0?pi:0));
 rod(car,chrome,[0,.946,2.394],[s*.126,1.065,2.394],.029);
 rod(car,chrome,[0,.999,2.38],[s*.126,1.065,2.38],.018);
 rod(car,chrome,[0,.766,-2.405],[s*.125,.886,-2.405],.029);
 for(let [d,c,y] of [[2.373,red,1.04],[-2.397,0xf0ffff,.862]]){
 let k=Math.sign(d);
 rod(car,c,[s*.117,y-.045,d],[s*.34,y+.036,d],.028);
 rod(car,c,[s*.34,y+.036,d],[s*.835,y+.063,d-k*.025],.035);
 rod(car,c,[s*.835,y+.063,d-k*.025],[s*.949,y+.08,d-k*.34],.04)
 }
 box(car,black,s*.641,.976,2.36,.39,.12,.04);
 box(car,red,s*.641,.988,2.388,.34,.018,.015);
 brakes.push(glow(car,red,s*.657,1.018,2.433,1.25,.54));
 glow(car,0xe2ffff,s*.68,.75,-2.44,1.4,.7);
 box(car,chrome,s*.718,.735,-2.386,.25,.08,.03);
 box(car,red,s*.697,.45,2.378,.18,.032,.025);
 for(let a of [-1.47,1.48]){
 let wheel=group(car,s*.921,.382,a);wheels.push(wheel);
 for(let [rad,h,c,dx] of [[.404,.211,0x080b12,0],[.291,.22,0x354454,0],[.254,.23,black,0],[.086,.243,chrome,0]]){
 let part=mesh(wheel,new T.CylinderGeometry(rad,rad,h,32),c,dx,0,0);part.rotation.z=pi/2}
 for(let j=0;j<10;j++)box(wheel,chrome,s*.12,.163*Math.sin(j*pi/5),.163*Math.cos(j*pi/5),.012,.039,.196).rotation.x=-j*pi/5
 }
}

panel(car,0x070e19,0,1.695,.43,1.12,1.24,0,-pi/2);
const cabin=group(scene),wheel=group(cabin,-.08,-.306,-.49);
box(cabin,0x112334,.2,-.44,-.856,2.35,.45,.42);
box(cabin,0x15e4d3,.2,-.245,-.639,2.32,.009,.01);
box(cabin,aqua,.2,-.263,-1.48,1.9,.04,.89);
for(let s of [-1,1])rod(cabin,0x111925,[s*.89,-.26,-.86],[s*.64,.5,-.56],.09);
mesh(wheel,new T.TorusGeometry(.201,.019,10,48),paint(0x17222e));
box(wheel,black,0,0,0,.39,.055,.032);box(wheel,0x223349,0,0,.018,.155,.118,.042);
for(let s of [-1,1])rod(wheel,chrome,[0,-.021,.047],[s*.036,.013,.047],.007);
const dashMount=group(cabin,.318,-.19,-.621);
box(dashMount,black,0,0,-.014,.33,.194,.024);
const smallDash=document.createElement('canvas');smallDash.width=640;smallDash.height=360;
const dashMap=new T.CanvasTexture(smallDash);
dashMap.colorSpace=T.SRGBColorSpace;
panel(dashMount,new T.MeshBasicMaterial({map:dashMap}),0,0,0,.31,.174375);
