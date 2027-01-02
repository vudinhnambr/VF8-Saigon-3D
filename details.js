// Reusable phố-house parts. Everything stationary is merged into its block.
function decorateShop(c,w,h,i){
 const rand=n=>rnd(119*i+71*n);
 // Two shop windows with aluminium frames, interior lights and shelving.
 let gradient=c.createLinearGradient(0,822,0,1024);
 gradient.addColorStop(0,['#834b31','#23435b','#452c47'][i%3]);
 gradient.addColorStop(.25,['#ffc384','#f7e8c0','#8fc6dc'][i%3]);
 gradient.addColorStop(1,'#2d2734');c.fillStyle=gradient;c.fillRect(0,823,w,201);
 c.fillStyle='#ffeedb';for(let n=0;n<6;n++)c.fillRect(22+84*n,840,55,4);
 for(let j=0;j<4;j++){
  const y=894+j*32;
  c.fillStyle='#2f2231';c.fillRect(0,y,512,6);
  for(let k=0;k<41;k++){
   let t=rand(3*k+j),height=11+t*13;c.fillStyle=['#51333c','#806041','#fe9b44','#972f37','#f5efcb','#6c4829'][Math.floor(t*6)];
   c.fillRect(k*13,y-height,9,height);
   c.fillStyle='#fffa';c.fillRect(k*13,y-height+4,8,4)
  }
 }
 c.fillStyle='#0f192d77';c.fillRect(175,849,162,175);
 for(let f=0;f<=6;f++){c.fillStyle='#141c29';c.fillRect(84*f,825,7,199);c.fillStyle='#c0e2f5';c.fillRect(84*f+7,825,1,199)}
 c.fillStyle='#141b29';c.fillRect(0,1003,w,22);
 for(let j=0;j<6;j++)for(let k=0;k<5;k++){
  let a=16+k*101,b=15+j*116;
  c.fillStyle='#0b132390';c.fillRect(a+2,b+4,25*rand(22*j+k),83);
  c.fillStyle='#0005';c.fillRect(a,b,80,13);
  if(rand(12*j+k)>.48){
   c.fillStyle='#d3e4f235';for(let m=0;m<65;m+=6)c.fillRect(a+5,b+10+m,68,2)
  }
  c.fillStyle='#060d18';c.fillRect(a-6,b+91,92,6)
 }
 if([0,1,4,5,8].includes(i)){
  const room=c.createLinearGradient(0,826,0,1020);
  room.addColorStop(0,'#ffe2ad');room.addColorStop(.3,i===4?'#a67655':'#6f473d');room.addColorStop(1,'#1e1b29');
  c.fillStyle=room;c.fillRect(0,826,512,197);
  for(let n=0;n<6;n++){
   let x=41+86*n;
   c.fillStyle='#392223';c.fillRect(x,826,2,41);
   c.fillStyle='#ffb653';c.beginPath();c.arc(x,868,12,Math.PI,2*Math.PI);c.fill();
   c.fillStyle='#fff3bf';c.fillRect(x-10,868,20,5);
   c.fillStyle='#1d1b21';c.fillRect(x-28,945,58,7);c.fillRect(x-2,950,5,59);
   c.fillStyle='#341b17';c.fillRect(x-32,941,5,64);c.fillRect(x-29,970,22,5)
  }
  for(let n=0;n<5;n++){c.fillStyle='#141926';c.fillRect(126*n,826,7,198)}
  c.fillStyle='#242439';c.fillRect(0,1013,512,10)
 }
 for(let k=0;k<11000;k++){
  c.fillStyle=k%2?'#05091526':'#ecfaff16';c.fillRect(512*rand(k+99),1024*rand(k*3),1,1)
 }
}
function scooter(p,x,z,s,t){
 const bodyColor=[0x5c1a25,0x203549,0xaebcc6,0x172531][t%4];
 for(let i of [-1,1]){
  const px=x+i*.32*s,pz=z-.45*i;
  for(let [r,c] of [[.269,0x0a0d13],[.162,0x455265]]){
   let m=mesh(p,new T.CylinderGeometry(r,r,r>.2?.128:.133,10),c,px,.413,pz);
   m.rotation.order='YXZ';m.rotation.z=pi/2;m.rotation.y=-s*.615
  }
 }
 rod(p,bodyColor,[x-.38*s,.759,z+.527],[x+.34*s,.577,z-.46],.301);
 rod(p,0x141820,[x-.38*s,.94,z+.54],[x+.056*s,.94,z-.08],.203);
 rod(p,bodyColor,[x+.32*s,.435,z-.45],[x+.195*s,1.23,z-.27],.134);
 rod(p,0x253341,[x-.009*s,1.233,z-.439],[x+.41*s,1.233,z-.135],.05);
 box(p,0xe37d64,x-.4*s,.799,z+.57,.13,.091,.12)
}
function sidewalk(p,s,i){
 const seed=i+(s+1)*4,at=(x,y,z,w,h,d,c)=>box(p,c,x*s,y,z,w,h,d);
 // Balcony slabs and railings, striped awnings, air-conditioning units.
 for(let j=0;j<2;j++){
  const d=-j*12-6,k=(seed+j)%7;
  at(11.39,3.83,d,1.23,.125,11.95,0x263549);
  for(let n=0;n<12;n++){
   at(11.17,3.42,d+n-5.5,1.68,.12,.998,n%2?0xbbb6a5:[0x275d53,0x843341,0x334561][k%3]).rotation.z=.23*s
  }
  at(10.352,3.17,d,.057,.126,11.91,0x171f2c);
  for(let m=0;m<3;m++){
   let y=5.93+2.29*m;
   if((m+k)%3===1)continue;
   at(11.45,y,d,1.34,.149,11.7,0x526174);
   at(10.78,y+.73,d,.05,.06,11.72,0x7f8997);
   for(let a=-5;a<=5;a++)at(10.78,y+.36,d+a,.047,.7,.052,0x29384b);
   at(11.41,y+.39,d+3,.6,.69,1.1,0x738596);
   mesh(p,new T.CylinderGeometry(.253,.253,.06,8),0x263344,s*11.1,y+.397,d+3).rotation.z=pi/2
  }
  at(11.747,1.76,d+5.9,.34,3.35,.33,0x465565);
  if(k!==3)for(let n=0;n<(k%3)+1;n++)scooter(p,s*9.92,d+1.74+n*1.03,s,seed+n)
 }
 if(seed%3!==2){
  let d=-11.3,xx=9.26;
  at(xx,.303,d,1.04,.29,1.13,0x475062);
  rod(p,0x604642,[s*xx,.24,d],[s*(xx+.16),5.76,d+.25],.22);
  for(let j=0;j<12;j++){
   const f=j*2.4,r=.6+1.02*rnd(j+seed),y=4.41+2.37*rnd(j*5+seed);
   if(j<4)rod(p,0x4b4239,[s*xx,3.24,d],[s*xx+Math.sin(f)*r,y,d+Math.cos(f)*r],.085);
   const leaf=mesh(p,new T.IcosahedronGeometry(1,1),[0x1b4940,0x165343,0x0d3837,0x256152][j%4],s*xx+Math.sin(f)*r,y,d+Math.cos(f)*r);
   leaf.scale.set(1.1,1.04,1.36);
   for(let n=0;n<4;n++){
    const a=f+n*2.13;
    const twig=mesh(p,new T.IcosahedronGeometry(1,0),[0x1d5141,0x26705a,0x295850,0x184644][n],
     leaf.position.x+Math.cos(a)*.77,y+.41*Math.sin(j*n),leaf.position.z+Math.sin(a)*1.14);
    twig.scale.set(.62,.56,.77)
   }
  }
 }
 if(seed%2){
  // Street food cart, canopy, stools and warm bulbs.
  at(9.94,.564,-4,1.04,.85,1.68,0x96303c);
  at(9.94,1,-4,1.14,.103,1.83,0xe2bd85);
  for(let dz of [-.8,.8])at(10.31,1.76,-4+dz,.046,1.55,.052,0xb8bfc1);
  at(9.97,2.47,-4,1.71,.19,2.4,0xf8813c);
  at(9.45,2.3,-4,.078,.069,2,0xffdf9f);
  for(let dz of [-1.54,-2.25])at(9.55,.4,-4+dz,.4,.48,.4,0xb3343e)
 }
 for(let y of [6.04,6.22,6.45]){
  for(let j=0;j<6;j++){
   const h=n=>y-.59*Math.sin(n*pi/6);
   rod(p,0x0e1825,[s*9.1,h(j),-j*4],[s*9.1,h(j+1),-(j+1)*4],.025)
  }
 }
}
function roadLighting(b,s){
 for(let j=0;j<24;j++){
  box(b,j%4<2?0x973940:0xbfbbb6,s*8.52,.113,-j-.5,.21,.2,1);
  if(j%2===0)box(b,0x292f3d,s*11,.145,-j,4.76,.011,.025)
 }
 for(let j=0;j<5;j++)box(b,0x17212e,s*8.04,.021,-8-j*.13,.38,.009,.075);
 box(b,0x263340,s*8.9,.444,-8,.312,.844,.32);
 for(let j=0;j<3;j++)box(b,0xe0ab46,s*8.9,.67+j*.154,-8,.171,.045,.17)
}
// Soft tyre and contact shadows, excluded from the reflected scene.
function contact(p,w,d,opacity){
 let mat=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#000000');g.addColorStop(.65,'#000000cd');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 mat.opacity=opacity;mat.depthWrite=false;
 const o=panel(p,mat,0,.034,0,w,d,0,-pi/2);o.layers.set(1);return o
}
