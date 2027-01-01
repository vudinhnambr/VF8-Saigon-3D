const T=THREE,$=id=>document.getElementById(id),pi=Math.PI,V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.035,320),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',stencil:false});
document.body.prepend(renderer.domElement);
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),mats={},basic=c=>typeof c==='object'?c:mats[c]??=new T.MeshBasicMaterial({color:c}),paint=c=>new T.MeshPhongMaterial({color:c,specular:0xbbeeff,shininess:42,side:T.DoubleSide});
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...a){return add(p,new T.Group(),...a)}
function mesh(p,g,c,...a){return add(p,new T.Mesh(g,basic(c)),...a)}
function box(p,c,x,y,z,w,h,l){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,l);return o}
function panel(p,c,x,y,z,w,h,ry=0,rx=0){let o=mesh(p,plane,c,x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0);return o}
function rod(p,c,a,b,r){a=V(...a);b=V(...b);let o=box(p,c,...a.clone().lerp(b,.5).toArray(),r,r,a.distanceTo(b));o.lookAt(p.localToWorld(b));return o}
function texture(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,transparent:true})}
function sign(s,bg,fg='#fff',size=78){return texture(512,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,256,67,480)})}
const halo=texture(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'white');f.addColorStop(.28,'#ffffff55');f.addColorStop(1,'#ffffff00');c.fillStyle=f;c.fillRect(0,0,128,128)});
function glow(p,c,x,y,z,w,h,opacity=.65){let a=add(p,new T.Sprite(new T.SpriteMaterial({map:halo.map,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity})),x,y,z);a.scale.set(w,h,1);return a}
const black=0x08101b,chrome=0xc8e2ef,glass=paint(0x10243b),aqua=paint(0x00bfbf),red=0xff1944,car=group(scene),wheels=[],brakes=[];
function loft(p,mat,rows){
 let pos=[],idx=[];
 rows.forEach(([z,w,low,high],i)=>{
 let h=high-low,points=[[-w*.85,low],[-w,low+h*.22],[-w,low+h*.74],[-w*.92,high-.045],[-w*.76,high],[0,high+.018],[w*.76,high],[w*.92,high-.045],[w,low+h*.74],[w,low+h*.22],[w*.85,low]];
 for(let [x,y] of points)pos.push(x,y,z);
 for(let j=0;j<11;j++){let a=i*11+j,b=i*11+(j+1)%11;if(i)idx.push(a,b,a-11,b,b-11,a-11);if(j>0&&j<10&&(i===0||i===rows.length-1))idx.push(i*11,a,b)}
 });
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,mat)
}
loft(car,aqua,[[-2.38,.71,.28,.9],[-2.28,.91,.23,1],[-1.68,.966,.22,1.115],[-1.05,.952,.21,1.15],[.2,.943,.21,1.15],[1.45,.977,.21,1.19],[2.16,.94,.24,1.17],[2.35,.84,.29,1.105]]);
loft(car,glass,[[-1.36,.88,1.07,1.13],[-.49,.80,1.10,1.626],[-.12,.785,1.1,1.66],[1.05,.79,1.1,1.646],[1.48,.82,1.1,1.57],[2.17,.88,1.11,1.18]]);
loft(car,aqua,[[-.52,.75,1.61,1.64],[-.1,.79,1.65,1.693],[1.1,.78,1.63,1.68],[1.71,.76,1.53,1.59]]);
box(car,black,0,.28,0,1.86,.19,4.55);
box(car,black,0,.39,2.325,1.62,.23,.08);
box(car,chrome,0,.328,2.37,1.38,.043,.028);
box(car,black,0,.49,-2.37,1.45,.235,.05);
const plate=sign('51H-888.08','#ffd24d','#142135',85),badge=sign('V  I  N  F  A  S  T','transparent','#fff',70);
panel(car,plate,0,.602,2.358,.51,.127);panel(car,plate,0,.47,-2.405,.49,.12,pi);
panel(car,badge,0,.816,2.36,.88,.142);panel(car,sign('VF 8','transparent','#fff',110),.575,.707,2.36,.25,.082);
box(car,0xb5ffff,0,1.775,.195,.59,.16,.205);
for(let s of [-1,1]){
 panel(car,sign('TAXI','#dcffff','#055965',107),0,1.776,.195+s*.104,.58,.15,s<0?pi:0);
 rod(car,chrome,[0,.946,2.38],[s*.126,1.065,2.38],.029);
 rod(car,chrome,[0,.999,2.38],[s*.126,1.065,2.38],.018);
 rod(car,chrome,[0,.766,-2.405],[s*.125,.886,-2.405],.029);
 for(let [d,c,y] of [[2.373,red,1.04],[-2.397,0xf0ffff,.862]]){
 let k=Math.sign(d);
 rod(car,c,[s*.117,y-.045,d],[s*.34,y+.036,d],.028);
 rod(car,c,[s*.34,y+.036,d],[s*.835,y+.063,d-k*.025],.035);
 rod(car,c,[s*.835,y+.063,d-k*.025],[s*.949,y+.08,d-k*.34],.04)
 }
 box(car,black,s*.641,.976,2.36,.39,.12,.04);
 box(car,red,s*.641,.988,2.388,.34,.042,.015);
 brakes.push(glow(car,red,s*.657,1.018,2.433,1.25,.54));
 glow(car,0xe2ffff,s*.68,.75,-2.44,1.4,.7);
 box(car,chrome,s*.718,.735,-2.386,.25,.08,.03);
 box(car,red,s*.697,.45,2.378,.18,.032,.025);
 rod(car,aqua,[s*.863,1.12,-1.34],[s*.735,1.64,-.46],.065);
 rod(car,black,[s*.818,1.13,.185],[s*.767,1.638,.185],.105);
 rod(car,aqua,[s*.784,1.57,1.36],[s*.9,1.138,1.96],.135);
 rod(car,chrome,[s*.892,1.16,-1.23],[s*.898,1.179,1.87],.026);
 rod(car,chrome,[s*.597,1.684,-.31],[s*.597,1.7,1.31],.036);
 box(car,black,s*.947,.315,0,.058,.15,2.1);
 box(car,chrome,s*.979,.323,0,.01,.025,2);
 box(car,black,s*.959,1.193,-.86,.25,.074,.11);
 box(car,aqua,s*1.065,1.252,-.88,.24,.127,.18);
 box(car,chrome,s*1.067,1.26,-.785,.19,.081,.012);
 for(let a of [.06,1.104])box(car,chrome,s*.96,1.01,a,.045,.034,.181);
 panel(car,sign('XANH  SM','transparent','#fff',85),s*.965,.806,-.393,.82,.21,s*pi/2);
 for(let a of [-1.47,1.48]){
 let wheel=group(car,s*.921,.382,a);wheels.push(wheel);
 for(let [rad,h,c,dx] of [[.404,.211,0x080b12,0],[.291,.22,0x354454,0],[.254,.23,black,0],[.086,.243,chrome,0]]){
 let part=mesh(wheel,new T.CylinderGeometry(rad,rad,h,32),c,dx,0,0);part.rotation.z=pi/2}
 for(let j=0;j<10;j++)box(wheel,chrome,s*.12,.163*Math.sin(j*pi/5),.163*Math.cos(j*pi/5),.012,.039,.196).rotation.x=-j*pi/5
 }
}
box(car,red,0,1.534,1.731,.61,.024,.03);
panel(car,0x070e19,0,1.695,.43,1.12,1.24,0,-pi/2);
const cabin=group(scene),wheel=group(cabin,-.08,-.306,-.49);
box(cabin,0x112334,.2,-.44,-.856,2.35,.45,.42);
box(cabin,0x15e4d3,.2,-.245,-.639,2.32,.009,.01);
box(cabin,aqua,.2,-.263,-1.48,1.9,.04,.89);
for(let s of [-1,1])rod(cabin,0x111925,[s*.89,-.26,-.86],[s*.64,.5,-.56],.09);
mesh(wheel,new T.TorusGeometry(.201,.019,10,48),paint(0x17222e));
box(wheel,black,0,0,0,.39,.055,.032);box(wheel,0x223349,0,0,.018,.155,.118,.042);
for(let s of [-1,1])rod(wheel,chrome,[0,-.021,.047],[s*.036,.013,.047],.007);
box(cabin,black,.318,-.19,-.635,.33,.204,.024);
panel(cabin,texture(512,300,c=>{c.fillStyle='#10233a';c.fillRect(0,0,512,300);for(let i=-2;i<11;i++){c.fillStyle='#274466';c.fillRect(i*64,0,7,300);c.fillRect(0,i*49,512,6)}c.fillStyle='#30ffce';c.fillRect(241,80,14,200);c.fillRect(241,80,180,14);c.fillStyle='white';c.font='bold 26px Arial';c.fillText('QUẬN 1    •    VF 8',24,39)}),.318,-.19,-.621,.31,.187);
