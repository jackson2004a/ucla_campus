// Hand-fitted outer elevations. Local +z faces the quad; columns, rails and lintels stand proud of the image plane.
function dicksonCourt(){
 const sand=0xd8b490,stone=0xdfc6a5,terra=0xac5d3a,brass=0x564335,slate=0x363237;
 const face=(x,z,rot=0,y=mast)=>{
  const c=Math.cos(rot),s=Math.sin(rot);
  function at(u,v,d){return [x+u*c+d*s,y+v,z-u*s+d*c]}
  function wall(n,u,v,d,w,h,nx=1,ny=1,tone=0xffffff){elevation(n,...at(u,v,d),w,h,rot,nx,ny,tone)}
  function slab(col,u,v,d,w,h,t,roll=0,tilt=0){box(col,...at(u,v,d),w,h,t,rot,tilt,roll)}
  function post(col,u,v,d,r,h){object(cone,col,...at(u,v,d),r,h,r,rot)}
  function steps(u,w,n,h,r=.34){
   for(let i=0;i<n;i++){
    let b=h*(1-i/n);slab(sand,u,b/2,.34+r*i,w,b,r+.009);slab(stone,u,b-.035,.35+r*i,w+.026,.07,r+.036)
   }
   for(let k of [-1,1]){
    let a=u+k*(w/2-.25);
    for(let j of [0,Math.floor(n/2),n-1])post(slate,a,h*(1-j/n)+.42,.36+r*j,.042,.88);
    slab(slate,a,h*.5+.91,.34+r*(n-1)*.5,.077,.074,Math.hypot(n*r,h),0,Math.atan(h/n/r))
   }
  }
  return {wall,slab,post,steps}
 };
 const h=face(92.35,-26.41);
 for(let i=-3;i<=3;i++){
  let u=i*5.11;
  h.wall(i===1?'haDoor':'haWindow',u,1.41,.04,5.126,17.21);
  if(i!==3)h.slab(0x9b5b41,u+2.55,9.72,.065,.118,16.75,.135);
  for(let side of [-1,1]){
   let v=u+side*1.11;
   h.slab(0xc79674,v,12.45,.088,1.63,.12,.23);
   if(i!==1)h.slab(0xc98e6c,v,2.29,.096,1.47,.105,.227)
  }
  h.post(sand,u,8.01,.115,.108,2.98);
  h.slab(stone,u,9.52,.114,.37,.127,.33)
 }
 h.slab(0xc6a487,0,.705,0,38.86,1.41,.32);
 for(let s of [-1,1])h.wall('haEnd',s*18.67,1.41,.124,1.64,17.22);
 h.wall('haBand',0,17.426,.137,38.88,1.18,4);
 h.slab(terra,0,18.72,.011,39.48,.21,.99);
 h.slab(0xb57250,0,12.122,.076,35.88,.128,.212);
 h.steps(5.11,5.87,10,1.43,.336);
 for(let s of [-1,1]){
  h.slab(sand,5.11+s*1.76,3.61,.158,.222,4.58,.32);
  h.slab(0x413625,5.11+s*.14,2.44,.169,.045,.53,.057);
  h.slab(0xc4a37b,5.11,5.83,.172,3.79,.18,.44)
 }
 airCap(92.3,-35.57,39.55,18.67,mast+18.85,-3,-1,3.09);
 airCap(93.2,-103.12,39.35,19.84,mast+18.7,-3,-.5,3.07);

 const k=face(92.45,39.27,PI);
 // Unequal end bays: western entry is second from the left when seen from the court.
 k.slab(sand,0,.84,0,40.35,1.68,.39);
 for(let i=-3;i<=3;i++){
  let u=5.42*i;
  k.wall(i===-2?'kaGate':'kaWindow',u,1.67,i===-2?.255:.09,5.44,16.68,1,1,0xf7f3ec);
  if(i!==-2){
   k.post(stone,u,8.06,.13,.117,4.22);
   for(let s of [-1,1]){k.wall('kaMosaic',u+s*.923,6.23,.161,1.4,1.33);k.slab(sand,u+s*.94,6.13,.165,1.65,.125,.284)}
  }
  k.slab(0xba8d75,u,12.89,.095,5.42,.135,.26)
 }
 for(let s of [-1,1]){
  k.wall('kaWindow',19.53*s,1.67,.085,1.23,16.63);
  k.slab(stone,-10.84+2.65*s,10.1,.151,.24,16.78,.48);
  k.slab(terra,-10.84+s*2.11,18.91,.24,.81,1.13,.67)
 }
 k.wall('kaTrim',0,16.514,.147,40.4,1.836,4);
 k.slab(terra,0,18.42,0,40.84,.216,.825);
 k.wall('kaCrown',-10.84,18.21,.592,5.54,1.49);
 k.wall('kapFull',-10.84,1.668,.31,5.15,5.078);
 k.wall('kapKnock',-10.84,1.679,.351,2.31,3.248);
 k.slab(brass,-10.84,3.236,.375,.063,3.118,.085);
 for(let u of [-11.06,-10.62])k.post(0xc8a478,u,2.876,.414,.032,.408);
 k.slab(0xb09575,-10.84,6.81,.755,4.63,.26,1.232);
 k.slab(sand,-10.84,7.41,1.22,4.34,1.12,.25);
 k.wall('kaBalcony',-10.84,6.87,1.36,4.39,1.135);
 for(let i=-2;i<=2;i++)k.slab(0xb89c80,-10.84+i*.886,6.483,.674,.196,.553,.876,0,-.16);
 k.slab(stone,-10.84,8.054,1.19,4.64,.149,.53);
 k.wall('kapFrieze',-10.84,6.904,1.407,4.38,.865);
 k.steps(-10.84,6.6,11,1.67);
 
 // Hipped auditorium mass visible behind the twin towers from Janss and the side walks.
 box(0x964e39,1.5,mast+17.8,-66.3,31.86,4.8,46);
 airCap(1.5,-66.3,32.3,46.56,mast+20.26,-2.5,-.96,2.32);
 for(const s of [-1,1]){
  const run=face(1.5+s*15.974,-66.3,s*PI/2);
  run.wall('royNorth',0,15.39,.031,45.98,4.8,9,1,0xd6cfc7);
  run.slab(terra,0,20.22,0,46.2,.23,.42);
  const t=face(5.5+s*12.73,-24.17);
  t.wall(s<0?'royTop':'royTopR',0,26.32,.003,8.12,7.13);
  t.slab(0x925635,0,33.59,0,8.61,.219,.56);
  t.slab(sand,0,26.36,0,8.26,.123,.36);
  for(let j=-6;j<=6;j++)t.slab(0xc9946d,j*.606,33.24,.124,.151,.379,.252);

  const f=face(5.65+s*22.01,39.87,PI);
  f.slab(0xa37655,0,20.703,0,22.62,.135,.53);
  f.wall('pwCourse',0,7.51,.064,22.44,1.55,3);
  f.slab(stone,0,7.41,.05,22.6,.157,.33);
  f.slab(0xc59773,0,9.158,.05,22.6,.195,.31);
  for(let b=-2;b<=2;b++){
   let x=b*4.494;
   f.slab(0xc3a17f,x,2.57,.078,3.29,.151,.286);
   f.slab(0xd5a988,x,9.32,.084,3.38,.096,.252)
  }
  const w=face(5.65+33.29*s,48.34,s*PI/2);
  w.wall('pwWingMason',0,1.1,.056,16.58,19.68,2,1,0xe4dede);
  w.slab(stone,0,9.139,.02,16.63,.151,.27);
  w.slab(0xc79775,0,7.47,.02,16.63,.153,.31);
  const g=face(5.5+s*27.41,-26.1);
  g.wall('royWingDay',0,.611,.008,21.3,15.87,4);
  g.slab(0xc28d6f,0,8.27,.06,21.3,.131,.231);
  g.slab(sand,0,5.83,.06,21.3,.117,.27);
  for(let j=0;j<12;j++){
   let u=(j-5.5)*1.775;
   g.post(stone,u,2.34,.083,.089,3.46);
   for(let h of [.73,3.97])g.slab(sand,u,h,.089,.286,.17,.24)
  }
 }
 // The green volcanic stone and brass lanterns frame the Powell landing.
 const l=face(5.65,37.808,PI);
 l.slab(0xcfb696,0,9.81,0,16.7,.097,.334);
 for(let s of [-1,1]){
  const pier=face(5.65+s*9.53,37.946,PI);
  pier.wall('libStripe',0,11.43,.024,2.417,9.11,1,1,0xf3e7db);
  pier.wall('libMedal',0,8.02,.049,2.12,2.16);
  for(let j of [7.89,10.28,20.62,21.59])pier.slab(stone,0,j,.048,2.528,.146,.274);
  const a=s*3.34;
  l.slab(slate,a,4.01,.136,.122,.66,.437);
  l.slab(0x413e36,a,4.42,.47,.34,.128,.33);
  l.slab(0xfce5b8,a,4.096,.457,.243,.51,.249);
  for(let t of [-1,1])l.post(brass,a+.124*t,4.14,.55,.021,.577);
  l.slab(brass,a,3.81,.42,.327,.134,.355)
 }
 // Long wings of Moore Hall and the central court of the SAC.
 airCap(-32.94,203.8,18.91,75.03,mast+17.08,-2,-.81,3.4);
 for(let z of [181.4,226.15])airCap(-53.21,z,25.35,18.56,mast+17.07,-2.32,-.65,3.55);
 for(const [x,z,w] of [[-33.01,166.297,18.04],[-53.26,172.149,22.69]]){
  const mo=face(x,z,PI);
  mo.wall('mooreMasonry',0,.19,.113,w,6.26,Math.round(w/2.5),1,0xcdbbb1);
  mo.slab(0xdfb799,0,6.47,.036,w+.05,.22,.53);
  mo.slab(0xb87e60,0,15.74,.029,w+.05,.17,.38);
  mo.slab(0xd7b190,0,16.36,.026,w+.06,.24,.49);
  for(let j=-1;j<=1;j++){
   const u=w/3*j;
   mo.slab(stone,u,6.69,.072,w/3-.15,.168,.27);
   for(let a of [-1,1])mo.slab(0x8c6149,u+w/6*a,10.68,.12,.202,11.44,.379);
  }
 }
 const m=face(-41.85,203.9,-PI/2);
 m.wall('mooreBay',0,1.18,.04,26.12,15.52,5);
 for(let j=0;j<6;j++){
  let x=-63.2+j*3.64;
  brush(x,171.68,1.46+j%2*.46);shadow(x,171.33,1.13)
 }
 const a=face(-171.159,90.74,0,0);
 a.wall('sacSouth',0,.19,.09,25.34,15.36);
 for(let s of [-1,1])a.wall('sacSide',s*16.17,7.03,2.93,7.31,7.96);
 airCap(-171.6,73.12,62.89,35.4,15.78,-2.6,-.6,4.19);

 const f=face(-80.01,-45.24,0,height(-80,0));
 f.wall('fowBrick',0,.17,.028,37.85,11.2,7);
 for(let s of [-1,1]){
  f.wall('fowSlot',s*12.36,4.6,.092,11.93,4.51,3);
  f.slab(0xc5aa90,s*12.36,4.5,.004,12.2,.22,.42)
 }
 f.wall('fowDoor',-2.16,.18,.12,5.2,11.15);
 f.slab(0x874d3c,4.07,6.83,.44,5.35,13.66,1.33);
 f.wall('fowSign',4.07,.094,1.132,5.39,13.53);
 f.slab(0xe3c09f,4.07,13.69,.443,5.674,.24,1.51);
 f.slab(0x895540,-5.56,6.2,.261,1.34,12.4,.86);
 f.wall('fowBrick',-5.56,0,.718,1.35,12.41);
 for(let j=0;j<8;j++)f.slab(sand,-5.56,1.22+j*1.46,.73,1.37,.13,.18);
 const path=mat(0xf1ebdf,photo('fowPath',2,3));
 block(path,-82.27,height(-80,0)-.087,-42.28,5.49,.17,6);
 for(let j=0;j<5;j++)block(moulding,-82.27,height(-80,0)-.09-j*.138,-39+j*.33,5.53,.16,.345);
 f.wall('fowBrick',-11.09,-2.08,.039,15.65,2.16,3);
 for(let i=0;i<15;i++)brush(-98.4+i*.826,-44.44,1.1);
 const rWest=face(-21.25,-188.99,-PI/2);
 rWest.wall('rolfeLouvers',0,2.1,.099,20.1,12.5,1,3);
 face(205,-194.29,0).wall('buncheCourt',0,.15,.042,31.8,11.61,8);
 const r=face(14.23,-146.06);
 r.wall('rolfe',0,.08,.29,4.49,8.9);
 r.slab(stone,0,8.97,1.13,8.3,.34,3.07);
 for(let i of [-1,1])r.slab(0xcfb993,3.5*i,4.58,2.25,.52,9.04,.71);
 const wood=face(-247.1,116.4,.837,0);
 wood.wall('woodEntry',0,.07,.3,18.71,13.67);
 wood.slab(0x6d685c,0,.195,.8,19.03,.36,1.66);
 const science=face(-8,305.84);
 science.wall('mathPortal',0,.02,.078,6.19,11.56);
 science.wall('mathBand',0,7.21,.135,18.41,4.33,3);
 for(let i of [-3,-1,1,3])science.slab(stone,i*3.08,5.77,.15,.51,11.55,.676);
 const young=face(85,347.84,PI);
 young.wall('youngGate',0,.16,.026,22.27,10.26);
 young.slab(0xd1c5b2,0,10.43,.44,22.57,.35,1.3);
 // Special structural meshes: cap every high point, including the north and east annexes.
 airCap(-419,208,129.12,111.05,17.212,-2.5,0,0,.917);
 airCap(154,184,19.54,25.6,mast+14.096,-2,0,0,.834);
 airCap(69,-301,74.58,56.52,mast+25.396,-4,-1);
 airCap(149,-240,77.55,21.52,mast+49.587,-7,-1);
 airCap(205,-223,33.55,58.51,mast+12.193,-2,0);
 for(let s of [-1,1]){
  face(-419+s*61.6,208,s*PI/2,0).wall('pavGlass',0,.7,.072,104.98,15.38,17,3,0xc5d5e4);
  face(69+36.64*s,-301,s*PI/2).wall('yrlWindow',0,3.81,.05,54.9,20.82,5,3,0xd5d9de);
  face(149+s*38.19,-240,s*PI/2).wall('bunchePanel',0,4.99,.041,19.93,43.55,2,7)
 }

 const yrl=face(69,-273.16);
 yrl.wall('yrlWindow',0,5.94,.38,73,18.62,7,3);
 for(let i=-18;i<=18;i++)yrl.slab(0xb9b0a7,i*1.986,15.112,.45,.146,18.741,.239);
 yrl.slab(0xc8c1b4,0,5.775,.624,73.825,.439,.625);
 yrl.wall('yrlTitle',-.61,5.455,.953,6.17,.486);
 for(let x of [-10.32,-3.85,2.64,9.22])yrl.slab(0xcfc0a4,x,2.729,.74,.272,5.505,.484);
 for(let x of [-6.002,4.425])yrl.slab(slate,x,.569,1.064,.083,1.16,.925);
 surface(concrete,56.47,-272.76,79.44,-264.36,.117,.282);
 yrl.wall('yrlMiddle',-.606,.108,.372,6.484,5.335);
 yrl.wall('yrlLeft',-7.087,.108,.372,6.476,5.335);
 yrl.wall('yrlRight',5.941,.108,.372,6.632,5.335);
 face(69,-328.69,PI).wall('yrlWindow',0,1,.04,73,23.81,7,3);
 face(149,-250.34,PI).wall('bunchePanel',0,4,.02,75.74,44.66,5,7);
 for(let s of [-1,1])face(154,184+s*12.11,s>0?0:PI).wall('ostPanel',0,.39,.09,17.91,12.97,3);
 const pavilion=face(-419,155.27,PI,0);
 for(let s of [-1,1]){
  pavilion.wall('pavGlass',s*39.08,3.96,.04,44.24,12.36,8,3,0xd3e7f7);
  pavilion.wall('pavDoor',s*39.08,.125,.04,44.23,3.85,7,1,0xd4dce4)
 }
 face(-419,260.64,0,0).wall('pavGlass',0,.64,.06,122.92,15.55,22,3,0xc6d3e5);
 // The rear lantern and the two ridges are visible in UCLA Social Sciences' oblique photograph.
 const shingle=mat(0xf1c3a1,photo('clayBarrel',4,3)),hip=mat(0xedbc91,photo('clayBarrel',9,3));
 function gable(x,z,w,d,y,h,rot=0,brick='royBrick'){
  const angle=Math.atan2(h,w/2),len=Math.hypot(w/2,h);
  for(const s of [-1,1]){
   block(shingle,x+s*w*.25*Math.cos(rot),y+h/2,z-s*w*.25*Math.sin(rot),len+.22,.19,d+.29,rot,0,-s*angle);
   const rx=x+s*d*.5*Math.sin(rot),rz=z+s*d*.5*Math.cos(rot);
   facade(brick,rx,y-.05,rz,w,h+.06,rot+(s>0?0:PI),h,brick==='paBrick'?8:5,brick==='paBrick'?0xfff1ee:0xc29479);
  }
  box(0x975632,x,y+h+.061,z,.23,.25,d+.54,rot)
 }
 for(let s of [-1,1]){
  gable(5.5+s*27.41,-34.26,16.21,21.46,mast+16.73,3.02,PI/2);
  gable(5.65+s*22.01,48.4,16.97,22.69,mast+21,3.93,PI/2);
  // Long barrel-tile ridges along both book stacks.
  const sx=s<0?-19.13:31.5;
  gable(sx,85.66,15.26,58.24,mast+15.71,3.99);
  const end=face(sx,115.04);
  end.wall('powRear',0,.32,.063,15.1,15.31,1,1,0xd1bfb0);
  end.slab(sand,0,14.16,.12,15.32,.268,.58);
  for(let j of [-1,1])end.slab(0x955b42,6.99*j,7.76,.102,.32,15.52,.34)
 }
 const lanternTower=(r,h,y,mat)=>{
  const obj=finish(new T.CylinderGeometry(r,r,h,8,1,false,PI/8),mat,5.65,mast+y+h*.5,75.56);
  obj.castShadow=true;obj.receiveShadow=true
 };
 lanternTower(10.2,3.06,15.44,simple(photo('drumbase',8,1),0xb99485));
 lanternTower(9.66,4.38,18.4,simple(photo('pwTop',8,1),0xe2d4c7));
 for(const v of [15.8,18.36,22.74])lanternTower(10.24,.286,v,moulding);
 finish(new T.CylinderGeometry(.358,10.68,4.36,8,1,false,PI/8),hip,5.65,mast+25.06,75.56).castShadow=true;
 object(cone,0x4f766a,5.65,mast+27.59,75.56,.15,1.39,.15);

 const kauf=face(-172.02,-31.49,0,0);
 kauf.slab(0xae6b50,0,8.21,.047,21.09,16.4,.36);
 for(let i=-1;i<=1;i++)kauf.wall('kaufman',6.8*i,.17,.254,6.82,16.15);
 for(let i of [-1.5,-.5,.5,1.5]){
  const u=i*6.796;
  kauf.wall('kaufColumn',u,.16,.438,1.09,16.16);
  for(let j=0;j<18;j++)kauf.slab(j%2?0xdaa680:0xdbc9a9,u,.51+.875*j,.206,1.13,.18,.57);
 }
 kauf.slab(0xe5c7a4,0,16.501,.227,21.63,.249,.89);
 gable(-171.99,-48.53,23.06,32.63,16.47,4.6);
 face(-204.3,-57,-PI/2,0).wall('kaufSide',0,.16,.128,33.93,15.94);
 const ip=face(22.16,194.92,PI);
 ip.wall('ipamNew',0,.126,.029,18.76,6.91);
 ip.slab(0xebddcd,0,7.09,.02,19.07,.255,.53);
 face(12.71,209.1,-PI/2).wall('ipam',0,.04,.148,13.57,6.99);
 const kd=face(102.8,150.47,PI);
 kd.wall('knudsen',0,9.6,.03,20.26,16.83,2);
 for(let u=-3;u<=3;u++)kd.slab(stone,u*3.36,17.88,.13,.16,17.39,.347);
 const law=face(308.97,-56,-PI/2);
 law.slab(0xaa6951,0,2.9,.03,11.7,5.8,.35);
 law.wall('lawName',0,1.26,.234,10.61,2.49);
 law.slab(0xd4b69c,0,3.83,.102,10.76,.185,.38);
 const dd=face(262.02,-22.51);
 dd.slab(0x995f40,0,14.06,-5.01,10.94,28.12,10.59);
 for(let j=0;j<4;j++){
  const t=j*PI*.5,section=face(262.02+Math.sin(t)*5.54,-27.52+Math.cos(t)*5.54,t);
  section.wall('doddTower',0,14.8,.029,10.98,13.29);
  section.slab(sand,0,28.136,.0,11.36,.21,.45)
 }
 finish(new T.CylinderGeometry(.27,7.99,2.88,4,1,false,PI/4),hip,262.02,mast+29.63,-27.52);
 dd.wall('doddGate',0,.71,.652,7.13,10.14);
 dd.steps(0,8.59,5,.71);


 // Daytime paving in front of Powell, taken from the unobstructed center strip.
 const walkNorth=simple(photo('stPowTile',3,4));
 const ptile=(x,z)=>[x,height(x,z)+.128,z];
 const pa=ptile(1.04,18.21),pb=ptile(1.04,35.18),pc=ptile(10.21,35.18),pd=ptile(10.21,18.21);
 tri(walkNorth,pa,pb,pc,[0,0,0,1,1,1]);tri(walkNorth,pc,pd,pa,[1,1,1,0,0,0]);
 // Low masonry, two hedges cut back from each stair, and the tiled thresholds.
 const gardens=(front,x,z,dir,width,u,stair,h)=>{
  front.wall('pwBase',0,.08,.203,width,h-.07,Math.round(width/.91),1,0xb8ada0);
  front.slab(stone,0,h-.057,.167,width+.05,.152,.29);
  for(const s of [-1,1]){
   const l=width*.5-s*u-stair*.5-.67,dx=u+s*(stair*.5+l*.5+.39);
   block(hedgeMat,x+dx*dir,mast+h*.58,z+dir*1.23,l,h*.92,1.77);
   block(sideStone,x+dx*dir,mast+.217,z+dir*1.24,l+.18,.437,2.06);
   const n=Math.floor(l/1.27);
   for(let j=0;j<n;j++){
    let X=x+(dx-l*.5+(j+.5)*l/n)*dir,Z=z+dir*(1.96+.1*Math.sin(j*4));
    brush(X,Z,1.1+.22*Math.cos(j*7));
    if(j%3===1)brush(X+.21,Z+dir*.57,.53)
   }
   shadow(x+dx*dir,z+dir*1.51,2.6)
  }
  const a=x+u*dir,b=z+dir*5.68;
  surface(centerWalk,a-stair/2,b-2.11,a+stair/2,b+2.11,.082,.24);
  for(const s of [-1,1])surface(redpath,a+(stair/2-.1)*s-.08,b-2.11,a+(stair/2-.1)*s+.08,b+2.11,.086,.23)
 };
 gardens(h,92.35,-26.41,1,38.86,5.11,5.87,1.42);
 gardens(k,92.45,39.27,-1,40.35,-10.84,6.6,1.68);
 endBatch()
}
dicksonCourt();

