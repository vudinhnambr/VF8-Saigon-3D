// A compact loop for the game. East is +X, south is +Z. Units along the road are metres.
const loopLength=2592,mod=(a,n)=>(a%n+n)%n;
const control=[[194,390],[292,392],[374,358],[404,265],[466,264],[516,359],[587,333],[656,239],[760,186],[833,121],[808,50],[601,40],[431,81],[232,88],[67,226],[18,386],[50,453],[120,434]];
const curve=new T.CatmullRomCurve3(control.map(([x,y])=>V(x,0,y)),true);
curve.arcLengthDivisions=2048;
const unit=loopLength/curve.getLength(),points=[];
for(let i=0;i<loopLength;i++){
 let p=curve.getPointAt(i/loopLength);
 points.push({x:p.x*unit,z:p.z*unit})
}
for(let i=0;i<loopLength;i++){
 const a=points[mod(i-1,loopLength)],b=points[(i+1)%loopLength],p=points[i];
 p.u=(b.x-a.x)/2;p.w=(b.z-a.z)/2
}
function at(m,lane=0){
 m=mod(m,loopLength);
 let i=Math.floor(m),a=points[i],b=points[(i+1)%loopLength],t=m-i;
 const u=a.u+(b.u-a.u)*t,w=a.w+(b.w-a.w)*t;
 return {x:a.x+(b.x-a.x)*t-lane*w,z:a.z+(b.z-a.z)*t+lane*u,u,w}
}
const sites=[
 ['Chợ Bến Thành','Bến Thành',0,'Tháp đồng hồ',0xffbf58],
 ['Phố đi bộ Nguyễn Huệ','Nguyễn Huệ',2,'Quảng trường',0x40fbd1],
 ['Nhà hát Thành phố','Nhà hát',3,'Sảnh chính',0xffcb84],
 ['Bến Bạch Đằng','Bạch Đằng',5,'Bến tàu',0x51caff],
 ['Phố Bùi Viện','Bùi Viện',16,'Cổng phố',0xff57a9],
 ['Landmark 81','Landmark 81',9,'Sảnh tháp',0x82cfff]
].map(([name,short,id,gate,color],k)=>{
 const [x,y]=control[id];let best=Infinity,m=0;
 points.forEach((p,i)=>{let d=Math.hypot(p.x/unit-x,p.z/unit-y);if(d<best){m=i;best=d}});
 return {name,short,gate,color,m,k}
});
const diff=(m,ref)=>mod(m-ref+loopLength/2,loopLength)-loopLength/2;
// Place a point on the same centreline as the navigation display, in the driver's frame.
let driverPose,driverAngle;
function placeOnStreet(obj,m,lane=0,heading=0){
 const p=at(m,lane),a=driverPose;
 const dx=p.x-a.x,dz=p.z-a.z;
 obj.position.x=-a.w*dx+a.u*dz;
 obj.position.z=-a.u*dx-a.w*dz;
 obj.rotation.y=driverAngle+Math.atan2(-p.u,-p.w)+heading
}
function streetFrame(m){
 driverPose=at(m);driverAngle=Math.atan2(driverPose.u,-driverPose.w)
}
function bendBlock(b,metres){
 // Bake each recycled section only when it wraps to the next street.
 const origin=at(metres);
 for(const o of b.children){
  if(o.isSprite){
   const p=at(metres+8,Math.sign(o.position.x)*6.5);
   o.position.x=p.x-origin.x;o.position.z=p.z-origin.z
  }else if(o.isMesh){
   const attr=o.geometry.attributes.position;
   if(!o.userData.original)o.userData.original=attr.array.slice();
   const src=o.userData.original;
   for(let i=0;i<src.length;i+=3){
    const p=at(metres-src[i+2],src[i]);
    attr.array[i]=p.x-origin.x;attr.array[i+2]=p.z-origin.z
   }
   attr.needsUpdate=true;o.geometry.computeBoundingSphere()
  }
 }
}
function alignBlock(b,i,m){
 const rel=mod(i*24-m+48,216)-48,base=Math.round(m+rel);
 if(b.userData.base!==base){
  b.userData.base=base;bendBlock(b,base);
  const hide=sites.some(s=>{let d=diff(base+12,s.m);return d>-(s.k===5?113:58)&&d<76});
  for(const o of b.children)if(o.userData.shopSide)o.visible=!hide
 }
 placeOnStreet(b,base);b.rotation.y=driverAngle;
 b.visible=rel<154;
}
const routes=[[0,1,48000],[2,3,56000],[4,5,89000],[3,5,72000],[5,4,96000]];
const routeLength=([from,to])=>mod(sites[to].m-sites[from].m,loopLength);
const jobs=routes.map(([a,b,fare])=>[sites[a].name,sites[b].name,fare,routeLength([a,b])]);
function upcoming(k,m){
 const d=diff(sites[k].m,m);
 return m+(d< -42?d+loopLength:d)
}
function drawChart(canvas,big=false){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const [a,b]=routes[n],to=state===2?b:a;
 const point=at(z,x);
 const scale=big?.79:.275;
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c1a2a';c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-426,-251);
 const path=(pts,color,l)=>{
  c.strokeStyle=color;c.lineWidth=l;c.lineJoin='round';c.lineCap='round';c.beginPath();
  for(const [x,y] of pts)c.lineTo(x,y);c.stroke()
 };
 for(let i=-20;i<32;i++){
  path([[i*45,-400],[i*45+220,850]],'#203349',i%4?2:5);
  path([[-300,i*37],[1180,i*37-124]],'#213649',i%3?2:5)
 }
 for(let [u,v] of [[270,292],[643,131],[736,425],[48,81],[841,2]]){
  c.fillStyle='#103e40';c.beginPath();c.ellipse(u,v,75,37,-.4,0,pi*2);c.fill()
 }
 const river=[[998,-122],[917,0],[883,157],[818,238],[690,294],[627,380],[556,437],[592,500],[745,650]];
 path(river,'#1e5676',59);path(river,'#123d62',50);
 function segment(start,len,col,width){
  let pts=[];
  for(let i=0;i<len;i+=4){let p=at(start+i);pts.push([p.x/unit,p.z/unit])}
  let p=at(start+len);pts.push([p.x/unit,p.z/unit]);path(pts,col,width)
 }
 segment(0,loopLength,'#081422',big?24:39);segment(0,loopLength,'#687f99',big?11:24);
 if(state!==2)segment(sites[a].m,routeLength(routes[n]),'#ffbd59',big?9:22);
 if(state)segment(Math.min(z,target),Math.abs(target-z),'#40f5d3',big?11:24);
 const tags=[[-15,56],[-11,55],[-12,-47],[52,67],[5,56],[-64,-51]];
 for(let s of sites){
  let p=at(s.m),cx=p.x/unit,cy=p.z/unit;
  let color=s.k===b?'#ffc35d':s.k===a&&state!==2?'#45ffdb':'#adc6df';
  c.fillStyle=color;c.strokeStyle='#051522';c.lineWidth=big?5:7;
  c.beginPath();c.arc(cx,cy,big?14:28,0,pi*2);c.fill();c.stroke();
  if(big){
   const [dx,dy]=tags[s.k];c.font='bold 25px Arial';c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=8;c.strokeText(s.short,cx+dx,cy+dy);c.fillText(s.short,cx+dx,cy+dy)
  }
 }
 c.save();c.translate(point.x/unit,point.z/unit);c.rotate(Math.atan2(point.w,point.u));c.scale(big?1:2.7,big?1:2.7);
 c.fillStyle='white';c.strokeStyle='#006a82';c.lineWidth=5;c.beginPath();c.moveTo(24,0);c.lineTo(-14,-15);c.lineTo(-8,0);c.lineTo(-14,15);c.closePath();c.fill();c.stroke();c.restore()
}
function navigation(){
 const [a,b]=routes[n],idx=state===2?b:a;
 if(prevUI.mapZ!==Math.floor(z)||prevUI.mapState!==state||prevUI.mapJob!==n){
  drawChart($('mini'));dashMap.needsUpdate=true;prevUI.mapZ=Math.floor(z);prevUI.mapState=state;prevUI.mapJob=n;
  write('mapLabel',state?sites[idx].short:'Bản đồ')
 }
}
function openMap(){
 if(paused)return;
 pauseGame();$('menu').close();$('chart').showModal();
 drawChart($('bigmap'),true);
 const [a,b]=routes[n];
 $('tripName').textContent=sites[a].short+'  →  '+sites[b].short;
 $('mapHint').textContent=state?(state===1?'Đón tại ':'Trả tại ')+sites[state===1?a:b].gate+' · '+Math.round(Math.abs(target-z))+' m':'Chọn chuyến để bắt đầu gần điểm đón';
 $('choices').hidden=!!state;$('choices').replaceChildren();
 if(!state)routes.forEach(([from,to],i)=>{
  const item=document.createElement('button');
  item.textContent=sites[from].short+' → '+sites[to].short+'  ·  '+routeLength(routes[i])+' m';
  item.onclick=()=>{n=i;z=sites[from].m-92;start=z;v=dir=camDir=camSpeed=0;backing=false;mode=0;x=6.25;arrival=0;closeMap();ui()};
  $('choices').append(item)
 })
}
function closeMap(){$('chart').close();pauseGame()}
$('mapOpen').onclick=openMap;$('closeMap').onclick=closeMap;
$('chart').oncancel=e=>{e.preventDefault();closeMap()};

// The six buildings sit on the right of their actual stopping zones.
function buildSite(s){
 const root=group(scene),k=s.k,accent=s.color,ivory=0xffdb9c,ink=0x132338,ice=0xe0fcff;
 const B=(color,x,y,z,w,h,d)=>box(root,color,x,y,z,w,h,d);
 const C=(color,x,y,z,r,h,rt=r,segments=16)=>mesh(root,new T.CylinderGeometry(rt,r,h,segments),color,x,y,z);
 const bar=(c,x1,y1,z1,x2,y2,z2,w)=>rod(root,c,[x1,y1,z1],[x2,y2,z2],w);
 function title(name,x,y,z,w,h,bg='#0c2235',fg='#f2ffff'){
  const m=sign(name,bg,fg,94);
  return panel(root,m,x,y,z,w,h)
 }
 function palm(x,z){
  C(0x775447,x,2.8,z,.19,5.6,.13,7);
  for(let i=0;i<8;i++){
   const a=i*pi/4;
   let leaf=mesh(root,new T.SphereGeometry(1,7,4),i%2?0x238777:0x135649,x+Math.cos(a)*1.22,5.68+Math.sin(i)*.27,z+Math.sin(a)*1.22);
   leaf.scale.set(1.7,.19,.47);leaf.rotation.y=-a;leaf.rotation.z=-.23
  }
  C(0x244749,x,.48,z,1.1,.72,1.4)
 }
 function facade(x,y,z,width,height,step,color){
  B(ink,x,y+height/2,z,width,height,4);
  for(let j=0;j<height/step;j++)B(color,x,y+j*step+.25,z+2.03,width-.3,.13,.09);
  for(let j=-width/2;j<=width/2;j+=1.5)B(0x437591,x+j,y+height/2,z+2.1,.09,height,.07)
 }
 B(0x394758,0,.08,0,50,.13,28);
 for(let j=0;j<3;j++)B(0x72828c,0,.17+j*.13,6-j,19,.16,3);
 for(let d of [-1,1]){palm(10*d,7);palm(15*d,3);for(let j=0;j<5;j++)B(accent,d*8,.23,8+j*1.25,.11,.08,1)}
 if(k===5){
  // Tapered cluster, stepped crown, illuminated ribs and spire.
  const heights=[31,46,37,53,69,57,42,61,49];
  for(let i=0;i<9;i++){
   let x=(i%3-1)*4.04,z=(Math.floor(i/3)-1)*4.04-2,h=heights[i];
   B(0x123758,x,h/2,z,4,h,4);
   for(let d of [-1,1]){
    B(i%2?0x54d7ff:0xbde5ff,x+d*1.94,h/2,z+2.03,.116,h,.08);
    B(0x7abfff,x+d*2.03,h/2,z-1.92,.08,h,.1)
   }
   for(let j=6;j<h;j+=1.18){
    const c=j>h-5?0xaf87ff:((Math.floor(j)+i)%4?0x3376ad:0xffdcaf);
    B(c,x,j,z+2.015,3.8,.14,.035);B(c,x-2.02,j,z,.03,.14,3.84)
   }
   B(ice,x,h,z,4.12,.24,4.1)
  }
  C(0xc3eeff,0,74,-2,.49,10,.1);C(0xff5169,0,79.2,-2,.19,.42);
  facade(0,0,1,23,6,1.3,0x427db6);
  B(0x09203e,0,4.1,4.3,17,.55,4);B(0x60ebff,0,4.03,6.35,17,.13,.14);
  for(let i of [-1,1])B(ice,7.6*i,2,5.92,.25,4,.24);
  title('LANDMARK 81',0,5.45,5.18,14,2.14,'#082344','#c2f6ff');
  title('81',0,15,4.12,5,5,'#123758','#ffffff');
  for(let j of [-1,1])facade(15*j,0,-8,9,20,1.4,0x657dbb)
 }else if(k===0){
  B(0xd6a264,0,2.8,-2,39,5.5,10);
  B(0xc05535,0,6,-2,40,1.5,11);
  for(let i=-8;i<=8;i++){
   B(0x4a2e22,i*2.18,2.06,3.06,1.55,3.9,.25);
   B(ivory,i*2.18,4.49,3.14,1.55,.23,.23)
  }
  B(ivory,0,6.2,1,7,12.4,6.3);
  B(0x46242a,0,2.3,4.2,4.3,4.6,.23);
  for(let j of [-1,1])B(0xf7ab64,j*3.12,6.2,4.19,.44,12.4,.43);
  B(0xffebbd,0,12.3,1,7.7,.4,7.25);C(0xd26042,0,13.55,1,5.4,2.36,.3,4).rotation.y=pi/4;
  const clock=texture(256,256,c=>{
   c.fillStyle='#482917';c.beginPath();c.arc(128,128,127,0,2*pi);c.fill();
   c.fillStyle='#fff5c6';c.beginPath();c.arc(128,128,118,0,2*pi);c.fill();
   c.translate(128,128);c.fillStyle='#322224';
   for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-4,-109,8,17)}
   c.rotate(-pi/3);c.fillRect(-7,-64,14,70);c.rotate(1.9);c.fillRect(-5,-94,10,98)
  });
  panel(root,clock,0,9.33,4.24,4,4);
  title('CHỢ BẾN THÀNH',0,5.95,4.54,8.8,1.44,'#ffdd9a','#953321')
 }else if(k===2){
  B(0xe5ac71,0,5,-3,27,10,11);
  B(0xffedc0,0,10,-3,28,.5,12);
  for(let i of [-10,-6,-2,2,6,10]){
   B(0x573539,i,4,2.74,3,7,.4);
   for(let j of [-1,1]){
    C(0xffdda8,i+1.64*j,4.25,3.54,.34,8,.26);C(0xffe7ae,i+1.64*j,8.15,3.54,.54,.51)
   }
  }
  for(let j=0;j<4;j++)B(0xffe2a6,0,8.5+j*.43,3.4,19-j,.37,2);
  mesh(root,new T.TorusGeometry(5.1,.61,6,32,pi),ivory,0,10.2,3.23);
  mesh(root,new T.CircleGeometry(5.1,32,0,pi),0xffbe73,0,10.2,3.18);
  for(let i=0;i<11;i++)B(0xaf6b43,0,10.36,3.32,.1,8.4,.12).rotation.z=i*pi/11;
  title('NHÀ HÁT THÀNH PHỐ',0,9.3,4.53,15,1.6,'#6c342b','#ffeab9')
 }else if(k===3){
  B(0x0e516f,0,.2,-13,105,.2,33);
  for(let i=0;i<62;i++)B(i%3?0x2886a8:0xffcf84,rnd(i)*68-34,.32,-rnd(i+6)*23,1+rnd(i+4)*4,.02,.14);
  B(0xeeeadd,0,1,-3,18,1.4,5);B(0x146c8c,0,2.7,-3,15,2.2,4.8);
  B(0xffcc49,0,3.93,-3,16,.35,5.4);B(ice,0,4.9,-3,9,1.7,3.8);
  for(let i=-5;i<=5;i++)B(0xffdf83,1.28*i,2.7,-.54,1,1.2,.2);
  for(let i of [-1,1])C(0xf8ede2,i*7,2.5,5,.22,5);
  title('BẾN BẠCH ĐẰNG',0,5.13,5.15,15,2,'#075073')
  for(let i=-3;i<=3;i++)facade(i*8,0,-31,7,15+12*rnd(i),1.4,0x8edfff)
 }else if(k===4){
  for(let i of [-1,1]){
   facade(i*10,0,-2,10,14,1.5,0xdb3990);
   B(0xea2164,i*6,4,5,.6,8,.66);
   title(i>0?'LIVE':'BAR',i*9,4,1,5,2.8,'#7c1665','#ffe0a7')
  }
  B(0xff4ca3,0,8.1,5,14,.31,.7);
  title('PHỐ BÙI VIỆN',0,6.76,5.47,13,2.4,'#351633','#ff98db');
  for(let j=0;j<6;j++)for(let i=-3;i<=3;i++)C([0xff295c,0xffbd51,0x5df4ff][(i+3+j)%3],i*1.46,4.7+.065*i*i,4-j*2.7,.3,.59,.32,8)
 }else{
  for(let i of [-1,1]){
   facade(i*15,0,-8,7,17,1.5,0xba9ee8);
   for(let j=0;j<4;j++)palm(i*7,-j*4)
  }
  C(0x67cdcc,0,.62,0,5.8,.96,5.8,28);
  C(0x2079af,0,1.14,0,5.52,.1,5.52,28);
  for(let j=0;j<18;j++){
   const a=j*pi/9;C(j%2?ice:0x39fafc,3.8*Math.sin(a),2,3.8*Math.cos(a),.093,2,.031,6)
  }
  C(0xc0fbff,0,3,0,.2,5,.08);
  for(let f of [-1,1])B(0xb2f4dd,f*7.4,1.6,8,.16,3,.2);
  title('PHỐ ĐI BỘ NGUYỄN HUỆ',0,3.31,8,16,1.74,'#074943')
 }
 for(let i=0;i<5;i++){
  palm(22+i*6,-8-i*3);
  palm(-21-i*4,-11-i*6)
 }
 // Roadside sign on the approach to each actual stop.
 batch(root);s.root=root;
 const post=group(scene);box(post,0x738eaa,0,1.81,0,.09,3.62,.09);
 box(post,accent,0,3.1,0,4.96,1.13,.12);
 panel(post,sign(s.short.toUpperCase(),'#0a2134','#f7fdff',84),0,3.1,.071,4.81,.98);
 batch(post);s.post=post;
}
function scenery(){
 streetFrame(z);
 towers.position.set(driverPose.w*driverPose.x-driverPose.u*driverPose.z,0,driverPose.u*driverPose.x+driverPose.w*driverPose.z);
 towers.rotation.y=driverAngle;
 blocks.forEach((b,i)=>alignBlock(b,i,z));
 for(const s of sites){
  const d=diff(s.m,z);
  s.root.visible=d> -64&&d<185;
  s.post.visible=d> -18&&d<123;
  if(s.root.visible)placeOnStreet(s.root,s.m+17,26,-.87);
  if(s.post.visible)placeOnStreet(s.post,s.m+7,10.98,-.42)
 }
 for(const a of cars)if(a.p.visible)placeOnStreet(a.p,z+a.d,a.l,a.v<0?pi:0);
 stop.visible=!!state&&Math.abs(target-z)<135;
 if(stop.visible)placeOnStreet(stop,target,6.61);
}
