// 4 x 4 junctions, metres. Directed edges keep every pickup on the right.
const L=192, R=16, U=[1,0,-1,0], W=[0,1,0,-1];
const nodes=Array.from({length:16},(_,i)=>({x:i%4*L,z:Math.floor(i/4)*L,id:i,edges:[]}));
const edges=[];
for(const a of nodes)for(let d=0;d<4;d++){
 const b=nodes.find(o=>o.x===a.x+U[d]*L&&o.z===a.z+W[d]*L);
 if(b){let e={a,b,d,theta:(1+d)*pi/2};a.edges.push(e);edges.push(e)}
}
const edgeAt=(id,d)=>nodes[id].edges.find(e=>e.d===d);
const point=(e,t,x=0)=>({x:e.a.x+t*U[e.d]-x*W[e.d],z:e.a.z+t*W[e.d]+x*U[e.d]});
const sides=(e,f)=>((f.d-e.d+5)%4)-1;
const options=e=>e.b.edges.filter(f=>f.b!==e.a);
const sites=[
 ['Chợ Bến Thành','Bến Thành',8,0,0xffbf58],
 ['Phố đi bộ Nguyễn Huệ','Nguyễn Huệ',9,3,0x40fbd1],
 ['Nhà hát Thành phố','Nhà hát',5,0,0xffcb84],
 ['Bến Bạch Đằng','Bạch Đằng',6,1,0x51caff],
 ['Phố Bùi Viện','Bùi Viện',12,0,0xff57a9],
 ['Landmark 81','Landmark 81',6,0,0x82cfff],
 ['Nhà thờ Đức Bà','Đức Bà',2,1,0xe87b54],
 ['Cầu Ba Son','Cầu Ba Son',11,2,0x62f2ff]
].map(([name,short,id,d,color],k)=>({name,short,k,color,e:edgeAt(id,d),t:106}));
// The service locations are separate from passenger destinations.
const services=[
 ['Phở Đêm','Phở Đêm',4,4],['Cơm Tấm','Cơm Tấm',10,4],
 ['Nhà nghỉ An Bình','An Bình',1,5],['Nhà nghỉ Sao Mai','Sao Mai',13,5],
 ['NAM Charge Q1','Sạc Q1',0,6],['NAM Charge Q3','Sạc Q3',14,6]
].map(([name,short,id,kind],i)=>({name,short,kind,k:i+8,e:edgeAt(id,0),t:106,color:kind===4?0xffb454:kind===5?0xab98ff:0x22ffc4}));
const places=[...sites,...services];
const routes=[[0,1,48000,0],[2,3,56000,0],[4,5,89000,75],[3,5,72000,0],[5,4,96000,80],[6,7,68000,0],[0,6,54000,65],[7,5,84000,0]];
function pathTo(e,goal,passed=false){
 if(e===goal&&!passed)return [e];
 const seen=new Set([e]),queue=[[e]];
 for(let path of queue){
  for(let next of options(path.at(-1))){
   if(next===goal)return [...path,next];
   if(!seen.has(next)){seen.add(next);queue.push([...path,next])}
  }
 }
 throw Error('Disconnected city')
}
const jobs=routes.map(([a,b,fare,rush=0])=>{
 const route=pathTo(sites[a].e,sites[b].e);
 return [sites[a].name,sites[b].name,fare,(route.length-1)*L,route,rush]
});
let edge=sites[0].e,t=25,plan=[edge],chosen=null,locked=null,tail=[],goal=null,violation=false;
function reroute(){
 goal=state>=4?restSite:state===1||state===2?sites[routes[n][state-1]]:null;
 const forced=locked||chosen;
 if(!goal)plan=[edge];
 else if(forced&&(edge!==goal.e||t>goal.t+38))plan=[edge,...pathTo(forced,goal.e)];
 else plan=pathTo(edge,goal.e,t>goal.t+38);
 gpsCue='';prevMap='';
}
function nextEdge(){
 const opts=options(edge);
 return locked||chosen||plan[1]||opts.find(f=>f.d===edge.d)||opts[0]
}
function distance(){return goal?(plan.length-1)*L+goal.t-t:0}
function selectTurn(turn){
 if(locked||arrival||state===3||paused)return;
 const e=options(edge).find(f=>sides(edge,f)===turn);
 if(!e)return;
 const expected=plan[1];
 chosen=chosen===e?null:e;
 reroute();maps(true);
 if(goal&&chosen&&chosen!==expected&&plan[1])message('Đã tính lại đường · '+Math.ceil(distance())+' m');
 blink=chosen?turn:0;
 updateTurns();say(chosen?['left','straight','right'][turn+1]:'gps')
}
function signal(node,d){
 const s=(time+node.id*4+(d%2)*12)%24;
 return {phase:s<9?0:s<12?1:2,sec:Math.ceil((s<9?9:s<12?12:24)-s)}
}
function advance(dz){
 const old=t;t+=dz;
 if(old<L-18&&t>=L-18&&!violation){
  violation=true;
  if(signal(edge.b,edge.d).phase===2){
   total-=500000;fines++;if(state===1||state===2)tripFines++;saveProgress?.();fx?.('fine');message(state===2?'Khách: Cẩn thận đèn đỏ bác tài! (−500.000 ₫)':'Vượt đèn đỏ   −500.000 ₫');say('red')
  }
 }
 if(t>=L-R&&!locked){locked=nextEdge();reroute();updateTurns()}
 if(t>=L+R){
  tail.push(edge);if(tail.length>6)tail.shift();
  edge=locked;t-=L;locked=chosen=null;violation=false;blink=0;
  reroute();gpsCue='';updateTurns()
 }else if(t<L-R&&locked){locked=null;updateTurns()}
 if(t<R&&tail.length){
  locked=edge;edge=tail.pop();t+=L;chosen=locked;violation=true;reroute();updateTurns()
 }else if(!tail.length&&t<0){t=0;v=0}
 if(goal&&edge===goal.e&&((old<=144&&t>144)||(old>144&&t<=144))){
  reroute();updateTurns();
  if(t>144)message('Đã qua điểm dừng · GPS dẫn đường vòng lại')
 }
}
function bendPoint(e,next,lane,f){
 const a=point(e,L-R),b=e.b,c=point(next,R);
 const theta=e.theta+sides(e,next)*Math.atan2(f,1-f);
 return {x:(1-f)**2*a.x+2*f*(1-f)*b.x+f*f*c.x+lane*Math.cos(theta),
  z:(1-f)**2*a.z+2*f*(1-f)*b.z+f*f*c.z+lane*Math.sin(theta),theta}
}
function driver(){
 if(!locked||locked.d===edge.d)return {...point(edge,t),theta:edge.theta};
 return bendPoint(edge,locked,0,(t-L+R)/(2*R))
}
function place(o,e,m,lane=0,extra=0){
 let p=point(e,m,lane);o.position.x=p.x;o.position.z=p.z;o.rotation.y=-e.theta+extra
}
function relative(p,origin){
 const a=origin.theta,u=p.x-origin.x,w=p.z-origin.z;
 return {x:u*Math.cos(a)+w*Math.sin(a),d:u*Math.sin(a)-w*Math.cos(a)}
}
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
 if(s.kind===6){
  B(0x0c2430,0,.2,0,22,.4,8);
  for(let d of [-1,1]){
   B(0x0e444a,d*8.5,3,0,.45,6,.45);
   B(0x162b3a,d*3.4,1.35,2.4,.95,2.7,.68);
   B(0x22ffc4,d*3.4,1.75,2.76,.62,.95,.05);
   B(0x00d2b8,d*3.4,2.5,2.74,.78,.14,.08);
   bar(0x121820,d*3.4,1.1,2.75,d*3.4+.5,.75,3.2,.06);
   B(0x22ffc4,d*6.8,.23,5.2,.18,.12,1.6)
  }
  B(0x102936,0,5.8,0,20,.6,7.5);
  B(0x22ffc4,0,5.55,3.8,20,.2,.14);
  B(0x22ffc4,0,6.12,3.8,20,.14,.14);
  title('NAM CHARGE  ⚡',0,6.75,3.45,15.5,1.8,'#063136','#5effdb')
 }else if(s.kind){
  const inn=s.kind===5,trim=inn?0xbcb7ff:0xff922d;
  B(0x14243a,0,2.8,0,20,5.5,6);
  if(inn){
   facade(0,5.5,0,19,12,3,0x9b86ed);
   for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
    const px=i*3.6,py=7+j*3;
    B((i+j)%3?0xf8c38b:0x306487,px,py,2.15,2.45,1.85,.09);
    B(ink,px,py,2.23,.11,1.85,.08);
    B(0x786bb5,px,py-.94,2.38,2.78,.1,.78)
   }
   title('24H',0,19,1.5,6,2.9,'#271e58','#efe1ff')
  }else{
   B(0x802930,0,5.6,0,21,.7,7);
   for(let i=-10;i<=10;i++){
    B(i%2?0xf9c681:0xc24132,i,3.81,4.27,1,.13,2.76).rotation.x=.14;
    B(i%2?0xf9c681:0xc24132,i,3.49,5.62,1,.36,.08)
   }
  }
  for(let d of [-1,1]){
   B(0xffcf8c,d*5.76,1.95,3.07,6.8,2.83,.09);
   for(let j=0;j<5;j++){
    B(ink,d*(2.57+j*1.57),1.95,3.17,.085,2.85,.11);
    if(!inn)C(0xff5243,d*(3.35+j*1.41),3.12,5.66,.23,.45)
   }
   B(trim,d*9.39,2.65,3.31,.13,4.8,.2);
   if(!inn)for(let j=0;j<2;j++){
    const px=d*(4+j*2.8);
    C(0x542f26,px,.97,5,.08,.96);C(0xeaad68,px,1.46,5,.76,.085);
    for(let side of [-1,1])C(0xb33b29,px+side*.94,.75,5,.217,.49,.252)
   }
  }
  B(0x35435b,0,1.95,3.12,3.47,2.91,.14);
  B(trim,0,1.95,3.21,.054,2.91,.08);
  title(s.name.toUpperCase(),0,4.86,3.67,16.8,1.86,inn?'#301e5a':'#76282d',inn?'#e6dfff':'#ffe9a2');
  B(trim,0,5.88,3.7,17.1,.08,.08)
 }else if(k===5){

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
 }else if(k===6){
  B(0xa84b36,0,6.5,-4,18,13,10);
  B(0x7c3323,0,13.5,-4,18.4,1.2,10.5);
  for(let s of [-1,1]){
   B(0xb8523a,s*7,14,-1,4.8,28,4.8);
   B(0xf2e4d0,s*7,28.5,-1,5,1.2,5);
   C(0x4b5563,s*7,33.5,-1,2.3,9,.12,4).rotation.y=pi/4;
   B(0xffefc2,s*7,38.4,-1,.2,1.6,.2);B(0xffefc2,s*7,38.7,-1,.9,.18,.18);
   B(0x3a2420,s*7,6,1.45,1.8,4.2,.18);
   B(0xffd28c,s*7,21,1.45,1.6,3.4,.12)
  }
  C(0xffd28c,0,9.5,1.05,2.2,.2,2.2,16).rotation.x=pi/2;
  B(0x3a2420,0,2.5,1.06,3.8,5,.2);
  title('NHÀ THỜ ĐỨC BÀ',0,15.5,1.5,12.5,1.7,'#5c2119','#ffe8c2')
 }else if(k===7){
  B(0x0c425d,0,.2,-15,105,.2,34);
  B(0xcde2ee,0,2.1,-2,44,1.1,6.5);
  for(let s of [-1,1])B(0x52ebff,0,2.75,-2+s*3.15,44,.16,.18);
  const pylon=group(root,0,2,-2);
  box(pylon,0xf4faff,0,17,0,2.3,34,2.8);
  pylon.rotation.z=-.18;
  for(let j=0;j<7;j++){
   const y=9+j*3.6;
   bar(0x9befff,j*.45-2,y,-1,-20+j*1.6,2.8,-2,.09);
   bar(0xeefaff,j*.45-2,y,-1,20-j*1.5,2.8,-2,.09)
  }
  title('CẦU BA SON',0,4.8,1.9,13,1.8,'#06324a','#98f6ff')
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
 for(let i=0;i<3;i++){
  palm(22+i*6,-8-i*3);
  palm(-21-i*4,-11-i*6)
 }
 // Walkways and entrances use the same local coordinates as the site mesh.
 // The final waypoints are beyond the gate, or on the public plaza/pier.
 s.entry=[
  {label:'Vào chợ Bến Thành',points:[[0,5.9],[0,4.68]],glass:5.65},
  {label:'Vào phố đi bộ Nguyễn Huệ',points:[[2.5,8.5],[3.6,6.8],[4.1,5.45]]},
  {label:'Vào Nhà hát Thành phố',points:[[2,6],[2,3.27]],glass:4.55},
  {label:'Đến cầu tàu Bạch Đằng',points:[[0,5],[0,2.6],[1.6,.74]]},
  {label:'Vào phố Bùi Viện',points:[[0,5],[0,1.2],[1,-3],[.6,-7]]},
  {label:'Vào sảnh Landmark 81',points:[[0,5.9],[0,3.79]],glass:5.62},
  {label:'Đến Nhà thờ Đức Bà',points:[[0,5.2],[0,2.4]]},
  {label:'Lên cầu Ba Son',points:[[0,5.2],[0,1.4]]}
 ][k];
 if(s.kind)s.entry={points:[[0,5.15],[0,3.63]],glass:4.78};
 B(0x425263,0,.075,17.28,6,.138,6.62);
 // Join the drop-off curb to the forecourt, even for stops near the ends of the bay.
 B(0x38485a,-3,.064,17.45,10,.126,9);
 for(let s of [-1,1]){
  B(0x879bad,2.92*s,.15,17.36,.14,.08,6.4);
  for(let i=0;i<3;i++)B(0xffdea8,s*2.9,.199,15.1+i*2.28,.09,.02,.68)
 }
 if(s.entry?.glass){
  const X=s.entry.points.at(-1)[0],Z=s.entry.glass;
  const back=s.entry.points.at(-1)[1]-.28,len=Z-back;
  B(0x263246,X,1.96,back,4.38,3.4,.085);
  B(0xb99a6f,X,1.88,back+.054,3.65,2.87,.03);
  for(let j=-5;j<=5;j++)B(0x725845,X+j*.33,1.88,back+.09,.04,2.87,.04);
  B(0x8d969c,X,.435,Z-len*.5,4.45,.17,len+.1);
  B(ink,X,3.45,Z-len*.5,4.6,.25,len+.25);
  B(ivory,X,3.31,Z-len*.5,3.85,.035,.24);
  B(accent,X,3.48,Z+.183,4.56,.086,.064);
  s.sliders=[];
  for(let side of [-1,1]){
   B(ink,X+side*2.17,1.94,Z-len*.5,.18,3.04,len+.2);
   B(ivory,X+side*2.13,1.9,Z+.14,.054,2.71,.035);
   B(0x25405a,X+side*1.6,1.927,Z-.05,1,2.84,.071);
   const leaf=group(root,X+side*.55,0,Z+.09);
   box(leaf,0x18354a,0,1.92,0,1.088,2.81,.049);
   box(leaf,0x437189,0,2.21,.03,1.005,2.15,.014);
   box(leaf,accent,0,1.72,.057,1.071,.047,.045);
   box(leaf,0xd9e8eb,-side*.485,1.87,.082,.038,.56,.038);
   batch(leaf);s.sliders.push({leaf,side,base:X+side*.55})
  }
 }else if(k===3){
  B(0xb98b5b,0,.43,2.06,5.1,.154,5);
  for(let i=0;i<12;i++)B(0x916846,0,.51,i*.41-.26,5.1,.014,.036);
  for(let side of [-1,1]){
   for(let i=0;i<4;i++)B(ice,side*2.52,1.02,i*1.4,.081,1,.081);
   B(0xfbc45c,side*2.52,1.53,2.1,.105,.093,4.35)
  }
 }else if(k===4){
  B(0x4b394c,0,.395,-4,9.9,.221,15);
  for(let i=0;i<7;i++)for(let side of [-1,1]){
   B(i%2?0xff5598:0x66d9ff,side*3.74,.53,1-i*1.92,.08,.04,1.58)
  }
 }
 // Roadside sign on the approach to each actual stop.
 batch(root);s.root=root;
 const post=group(scene);box(post,0x738eaa,0,1.81,0,.09,3.62,.09);
 box(post,accent,0,3.1,0,4.96,1.13,.12);
 panel(post,sign(s.short.toUpperCase(),'#0a2134','#f7fdff',84),0,3.1,.071,4.81,.98);
 batch(post);s.post=post;
}
const world=group(scene),streets=[],signals=[];
// Cache LED faces by phase and second. All lamps share these textures.
const digits=new Map();
function countdownFace(phase,sec){
 const key=100*phase+sec;
 if(!digits.has(key)){
  const ink=['#47ff98','#ffcf42','#ff495a'][phase];
  const m=texture(192,144,(c,w,h)=>{
   c.fillStyle='#030914';c.fillRect(0,0,w,h);
   c.fillStyle=c.shadowColor=ink;c.shadowBlur=9;
   c.font='bold 132px monospace';c.textAlign='center';
   c.fillText(String(sec).padStart(2,'0'),96,119,174)
  });
  m.transparent=false;m.fog=false;digits.set(key,m)
 }
 return digits.get(key)
}
function buildCity(){
 // Share meshes between street sections. Leave a square open at each junction.
 for(const b of blocks)scene.remove(b);
 for(const e of edges.filter(e=>e.d<2)){
  const s=places.find(s=>s.e===e||s.e.a===e.b&&s.e.b===e.a);
  const road=group(world);place(road,e,0);
  for(let i=0;i<7;i++){
   let tile=blocks[(e.a.id+e.d+i)%9].clone();
   tile.position.z=-12-i*24;road.add(tile);
   if(s&&i>=2&&i<=6)for(const o of tile.children)if(o.userData.shopSide===(s.e===e))o.visible=false
  }
  for(const tile of road.children)for(const o of tile.children)if(o.userData.near&&!o.visible)o.userData.plaza=true;
  streets.push({road,e});
 }
 for(let s of places){
  buildSite(s);world.add(s.root,s.post);
  place(s.root,s.e,s.t+17,29,-.87);place(s.post,s.e,s.t+7,10.98,-.42)
 }
 for(let node of nodes){
  let stand=group(world,node.x,0,node.z),lights=[];
  for(let out of node.edges){
   const d=(out.d+2)%4,e=edgeAt(out.b.id,d),post=group(stand);
   post.rotation.y=-e.theta;
   box(post,0xe5eee6,4.1,.028,16,8,.018,.44);
   for(let j=-7;j<=7;j++)box(post,0xaebac9,j,.026,12.9,.53,.016,1.8);
   box(post,0x526781,9.15,3.4,10,.16,6.8,.16);
   box(post,0x526781,6.5,6.65,10,5.45,.16,.16);
   box(post,0x071220,4.7,5.97,10,2.55,1.05,.38);
   const streetName=d%2?['LÊ DUẨN','ĐỒNG KHỞI','LÊ LỢI','BÙI VIỆN'][node.id>>2]:['NGUYỄN TRÃI','NGUYỄN HUỆ','TÔN ĐỨC THẮNG','NGUYỄN HỮU CẢNH'][node.id%4];
   box(post,0xbed4e8,8.21,4.43,10,3.83,.94,.118);
   panel(post,sign(streetName,'#134896','#ffffff',73),8.21,4.43,10.071,3.76,.87);
   let bulbs=[0,1,2].map(j=>mesh(post,new T.CircleGeometry(.315,12),0x234059,5.5-j*.8,5.97,10.22));
   box(post,0x526781,3.39,6.64,10,1.71,.106,.1);
   box(post,0x101a27,2.702,6.03,10,1.37,1.16,.42);
   box(post,0x253345,2.702,6.63,10.24,1.5,.08,.62);
   const counter=panel(post,countdownFace(0,9),2.702,6.03,10.222,1.31,1.06);
   for(const bulb of bulbs){
    const p=bulb.position;
    box(post,0x172235,p.x,p.y+.38,10.31,.74,.066,.51);
    mesh(post,new T.TorusGeometry(.338,.033,6,24),0x283542,p.x,p.y,10.237)
   }
   lights.push({d,bulbs,counter})
  }
  signals.push({node,stand,lights})
 }
 world.add(stop);
 for(let a of cars)world.add(a.p)
}
function scenery(){
 const pos=driver(),angle=pos.theta,q=relative({x:0,z:0},pos);
 world.rotation.y=angle;world.position.set(q.x,0,-q.d);
 for(let {road,e} of streets){
  const dx=pos.x-Math.max(e.a.x,Math.min(pos.x,e.b.x)),dz=pos.z-Math.max(e.a.z,Math.min(pos.z,e.b.z));
  road.visible=dx*dx+dz*dz<175**2;
  if(road.visible)road.children.forEach((o,i)=>{
   const r=relative(point(e,24+24*i),pos);
   o.visible=r.d> -53&&r.d<160&&Math.abs(r.x)<144;
   if(o.visible)for(const part of o.children)if(part.userData.near&&!part.userData.plaza)part.visible=Math.hypot(r.d,r.x)<(smooth?65:105)
  })
 }
 for(let s of places){
  let p=relative(s.root.position,pos);
  s.root.visible=s.post.visible=p.d> -65&&Math.hypot(p.x,p.d)<190
 }
 for(let {node,stand,lights} of signals){
  stand.visible=Math.hypot(node.x-pos.x,node.z-pos.z)<160;
  if(stand.visible)for(let {d,bulbs,counter} of lights){
   const {phase,sec}=signal(node,d);
   counter.material=countdownFace(phase,sec);
   bulbs.forEach((o,i)=>o.material=basic(i===phase?[0x30ff98,0xffc644,0xff284a][i]:0x263547))
  }
 }
 stop.visible=!!goal&&distance()<138;
 if(stop.visible)place(stop,goal.e,goal.t,6.6);
 for(const a of cars){
  placeTraffic(a);
  a.indicator.visible=!!a.merge&&a.merge.elapsed%.6<.34;
  if(a.merge)a.indicator.position.x=Math.sign(a.merge.to-a.merge.from)*(a.bike?.145:.741);
  const r=relative(a.p.position,pos);a.dx=r.x-x;a.d=r.d;
  a.p.visible=r.d<125&&r.d> -30&&Math.abs(r.x)<108&&!(r.d<0&&r.d> -8&&Math.abs(a.dx)<1.95)
 }
 world.updateMatrixWorld();
}
