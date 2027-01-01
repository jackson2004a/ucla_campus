// All activity is local to the current room. Keep the published chair IDs even when a chair is in use.
const readerPalette=[0x253d5b,0x7d4136,0xb0aa99,0x374d45,0x5a6e8a,0x303339,0x8a7255,0x7a7c86,0xcbad71,0x526b78,0x4a3644];
function scholar(parent,id,seated){
 const base=group(parent),hips=group(base,0,seated?.593:.944),body=group(hips),head=group(body,0,.61,-.01);
 const tone=[0xbc825e,0xc89373,0x935d43,0x674338,0xe2b693,0xad765b,0xc59679][id%7];
 const hair=[0x201a18,0x493120,0x16161b,0x2e201c,0x80604a,0x241b1a][id%6];
 const coat=readerPalette[id%readerPalette.length],pants=[0x282c33,0x394351,0x3f3935,0x222634,0x6c6353][id%5];
 const arms=[],legs=[],style=id%5;
 body.scale.set(.92+.037*style,.938+.026*(id%6),1);
 orb(hips,pants,0,.01,0,.353,.194,.269);
 cyl(body,coat,0,.269,0,.368,.424,.261);
 orb(body,coat,0,.455,0,.484,.206,.301);
 orb(body,coat,0,.11,0,.388,.176,.283);
 cyl(body,tone,0,.56,-.019,.128,.172,.131);
 orb(body,coat,0,.525,.076,.333,.123,.246);
 if(id%2)orb(body,coat,0,.421,.124,.405,.291,.169);
 else piece(body,0x4f5150,0,.293,-.134,.009,.375,.008);
 orb(head,tone,0,.054,-.021,.198,.259,.239);
 orb(head,tone,0,.006,-.062,.157,.157,.171);
 orb(head,hair,0,.116,.007,.232,.209,.251);
 orb(head,hair,0,.061,.061,.213,.201,.153);
 orb(head,hair,.03,.153,-.065,.178,.104,.172).rotation.z=-.23;
 orb(head,tone,0,.029,-.145,.025,.044,.026);
 orb(head,0x875b51,0,-.005,-.146,.052,.006,.005);
 if(id%9===2)orb(head,hair,0,-.039,-.104,.125,.061,.081);
 if(style===1||style===2){
  orb(head,hair,0,.015,.082,.224,.258,.17);
  if(style===1)orb(head,hair,0,.169,.115,.128,.134,.142);
  else orb(head,hair,0,-.081,.164,.122,.297,.111).rotation.x=-.33
 }
 for(const s of [-1,1]){
  orb(head,tone,s*.102,.041,-.009,.034,.062,.042);
  orb(head,hair,s*.038,.054,-.136,.022,.006,.006);
  orb(head,hair,s*.039,.068,-.133,.035,.006,.008).rotation.z=-.064*s;
  if(style===3){
   for(const v of [-1,1])piece(head,0x2b2828,s*.043,.061+v*.02,-.141,.074,.004,.008);
   piece(head,0x2b2828,s*.081,.061,-.141,.004,.044,.009);
   piece(head,0x2b2828,s*.089,.074,-.075,.006,.008,.143)
  }
  if(style===0){
   orb(head,0x212429,s*.113,.056,-.007,.06,.111,.099);
   orb(head,0x55575a,s*.14,.056,-.007,.018,.078,.062);
   piece(head,0x242228,s*.105,.121,-.007,.022,.106,.029).rotation.z=.37*s
  }
  const thigh=group(hips,s*.104),shin=group(thigh,0,-.437),shoe=group(shin,0,-.416);
  cyl(thigh,pants,0,-.207,0,.164,.435,.172);
  orb(shin,pants,0,0,0,.157,.158,.162);
  cyl(shin,pants,0,-.191,0,.123,.398,.128);
  cyl(shin,0xc9c5b8,0,-.391,0,.106,.061,.108);
  orb(shoe,id%2?0xd6d1bc:0x26272c,0,-.015,-.05,.15,.117,.272);
  orb(shoe,0xaaa697,0,-.058,-.055,.156,.052,.274);
  if(seated){thigh.rotation.x=1.385;shin.rotation.x=-1.57;shoe.rotation.x=.185}
  legs.push({thigh,shin,shoe,s});
  const upper=group(body,s*.213,.462,0),elbow=group(upper,0,-.3,0);
  orb(upper,coat,0,-.011,0,.153,.153,.152);
  cyl(upper,coat,0,-.15,0,.139,.31,.148);
  orb(elbow,coat,0,0,0,.123,.128,.126);
  cyl(elbow,coat,0,-.119,0,.109,.243,.114);
  cyl(elbow,pants,0,-.233,0,.105,.031,.104);
  orb(elbow,tone,0,-.287,0,.076,.109,.049);
  orb(elbow,tone,-s*.037,-.297,.009,.029,.063,.034);
  for(let j=0;j<4;j++)orb(elbow,tone,(j-1.5)*.016,-.345,.005,.017,.054-Math.abs(1.4-j)*.008,.018);
  arms.push({upper,elbow,s})
 }
 if(!seated){
  orb(body,pants,0,.29,.191,.365,.502,.225);
  orb(body,coat,0,.219,.263,.317,.242,.148);
  piece(body,0xb8966a,0,.416,.304,.072,.037,.01);
  for(const s of [-1,1])piece(body,pants,.156*s,.367,-.106,.037,.352,.041).rotation.x=-.11;
  base.scale.setScalar(.957+.024*(id%5))
 }
 return {base,hips,body,head,legs,arms,id}
}
function studyCompanion(actor,desk,p,wing){
 const {base,body,arms,id}=actor,h=p.top,pc=wing==='lab'||wing==='media';
 const notebook=!pc&&id%3===1;
 base.position.set(p.x,0,p.z);base.rotation.y=-p.a*rad;
 body.rotation.x=notebook?-.248:-.169;
 const table=group(desk,p.x,h,p.z);table.rotation.y=base.rotation.y;
 const ink=0x292e37,paper=0xeaddbf;
 if(notebook){
  const book=group(table,0,.012,-.594);
  book.rotation.y=-.11;
  piece(book,0x584132,0,-.009,0,.454,.008,.317);
  for(const s of [-1,1]){
   piece(book,paper,s*.109,0,0,.214,.016,.301);
   for(let q=0;q<9;q++)piece(book,0x6e7170,s*.107,.009,-.109+q*.026,.127+.039*Math.cos(q*5+id),.001,.004)
  }
 }else{
  piece(table,0x737477,0,.006,-.609,.388,.02,.251);
  piece(table,ink,0,.018,-.641,.354,.006,.144);
  piece(table,0xb8b7b3,0,.018,-.531,.143,.003,.062);
  if(!pc){
   const lid=group(table,0,.017,-.737);lid.rotation.x=-.178;
   piece(lid,0x383942,0,.128,0,.392,.253,.013);
   piece(lid,0xb5cede,0,.131,.009,.366,.226,.005);
   piece(lid,0x254669,-.139,.131,.013,.087,.225,.005);
   piece(lid,0xe7e6dd,.04,.131,.014,.222,.207,.006);
   for(let q=0;q<8;q++)piece(lid,0x63728c,.024,.208-.021*q,.018,.114+.022*Math.cos(id+q),.005,.002)
  }
 }
 if(id%2){
  cyl(table,readerPalette[(id+2)%11],-.334,.104,-.683,.084,.21,.084);
  cyl(table,0x393530,-.334,.219,-.683,.073,.026,.073)
 }else{
  piece(table,pantsColor(id),.328,.025,-.694,.187,.056,.251).rotation.y=.086;
  piece(table,paper,.328,.025,-.694,.19,.037,.254).rotation.y=.086
 }
 for(const {upper,elbow,s} of arms){
  upper.rotation.z=-s*.17;elbow.rotation.z=-s*.153;
  upper.rotation.x=.968-body.rotation.x;
  if(notebook&&s===1)piece(elbow,0x375379,0,-.327,.029,.01,.012,.176).rotation.y=.24
 }
 function pantsColor(i){return readerPalette[(i+5)%11]}
 return t=>{
  const slow=t*.765+id*1.28,glance=Math.pow(Math.max(0,Math.sin(slow*.48)),14);
  actor.head.rotation.x=(notebook?-.54:pc?-.09:-.236)+.036*Math.sin(slow*2.1)+glance*.259;
  actor.head.rotation.y=.077*Math.cos(slow)+glance*.32;
  body.rotation.z=.012*Math.sin(slow);
  for(const {elbow,s} of arms){
   const motion=notebook?(s>0?Math.sin(t*5.8+id)*.024:0):.027*Math.cos(t*8+id+s*1.5);
   elbow.rotation.x=.593+(h-.812)*3.4+(1-body.scale.y)*.97+motion;
   if(notebook&&s>0)elbow.rotation.z=-.205+.111*Math.cos(slow*2.5)
  }
 }
}
// Collapse all posed actors into shared boxes, spheres and cylinders. Only moving joints need new transforms.
function studentBatch(scene,root){
 const bins=new Map(),paint=mat(0xffffff);
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(!bins.has(o.geometry))bins.set(o.geometry,[]);
  bins.get(o.geometry).push(o)
 });
 const groups=[];
 for(const [shape,nodes] of bins){
  const pack=new T.InstancedMesh(shape,paint,nodes.length);
  pack.frustumCulled=false;pack.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(pack);nodes.forEach((n,k)=>pack.setColorAt(k,n.material.color));groups.push([pack,nodes])
 }
 return ()=>{
  root.updateMatrixWorld(true);
  for(const [batch,list] of groups){
   for(let i=0;i<list.length;i++)batch.setMatrixAt(i,list[i].matrixWorld);
   batch.instanceMatrix.needsUpdate=true
  }
 }
}
// Walkable polylines in metres, through the openings between furniture, to the doors.
const visitingPlans={
 main:[
  [[8.48,-.36],[6.18,-.36],[2,-.36],[.86,1.8],[.86,13.5],[.86,24.72],[.86,29.8],[2.93,30.43,3]],
  [[8.48,.35],[5.88,.35],[1.96,.35],[-.81,-1.11],[-.81,-15.6],[-.81,-29.83],[-3.7,-30.55,5]],
  [[8.48,0],[5.72,0],[1.5,0],[-4.55,0],[-6.91,-.38,5]]],
 hall:[
  [[.6,17.8],[.6,8.7],[.6,1.7],[.6,-8.5],[.6,-16.59,3]],
  [[-.44,17.8],[-.44,15.16],[9.07,15.16],[10.7,13.23],[19.8,13.1,4]]],
 dome:[
  [[-11.43,-.49],[-4.8,-.49],[4.3,-.49],[11.52,-.49,3]],
  [[11.49,.55],[3.65,.55],[1.751,-1.42],[1.751,-16.44,4]]],
 upper:[
  [[-.6,-17.12],[-.6,-5],[-.6,13.459],[-4.02,13.459],[-7.1,14.72,4]],
  [[.64,-17.12],[.64,-3.95],[3.84,-3.9],[4.65,-3.9,4]]],
 lab:[[[.5,12.07],[.5,-4.95],[2.74,-5.99,5]]],
 media:[[[-.5,12.07],[-.5,-4.93],[-3.86,-5.98,5]]]
};
function studentRoute(actor,route,phase){
 const {base,hips,body,head,arms,legs,id}=actor;
 const pace=1.009+.047*(id%6),segments=[];
 let duration=0;
 const add=(p,q,pause=0)=>{
  const dx=q[0]-p[0],dz=q[1]-p[1];
  const walk=Math.hypot(dx,dz)/pace;
  segments.push({p,q,dx,dz,start:duration,walk,pause,yaw:Math.atan2(-dx,-dz)});
  duration+=walk+pause
 };
 for(let j=1;j<route.length;j++)add(route[j-1],route[j],route[j][2]||0);
 for(let j=route.length-1;j>0;j--)add(route[j],route[j-1]);
 const loop=duration+3.7+id%4;
 function locationAt(t){
  let local=(t+duration*phase)%loop;
  if(local>=duration)return null;
  const seg=segments.find(s=>local<s.start+s.walk+s.pause);
  const {p,dx,dz,start,walk,pause,yaw}=seg,elapsed=local-start;
  const k=Math.min(1,elapsed/walk),u=p[0]+dx*k,v=p[1]+dz*k;
  const next=segments[(segments.indexOf(seg)+1)%segments.length];
  let turn=clamp((elapsed-walk-pause+.47)/.47,0,1);
  turn*=turn*(3-2*turn);
  const angle=yaw+Math.atan2(Math.sin(next.yaw-yaw),Math.cos(next.yaw-yaw))*turn;
  const moving=pause?clamp((walk-elapsed)*3.25,0,1):1;
  return {u,v,angle,moving}
 }
 return {route,locationAt,animate(t,cam,doors){
  const pose=locationAt(t);
  if(!pose){base.position.y=-60;return}
  const {u,v,angle,moving}=pose;
  for(let gate of doors)gate.proximity=Math.min(gate.proximity,Math.hypot(u-gate.x,v-gate.z));
  if(Math.hypot(cam.x-u,cam.z-v)<.61){base.position.y=-60;return}
  const ph=t*pace*5.01+id,step=Math.sin(ph)*moving;
  base.position.set(u,floorY(u,v)+.025,v);base.rotation.y=angle;
  hips.position.y=.938+.031*Math.abs(step);
  body.rotation.set(-.062,.097*step,.02*step);
  head.rotation.set(-.03+.034*Math.sin(t*2+id),.13*Math.sin(t*.87+id)+(1-moving)*.31,0);
  for(const {thigh,shin,shoe,s} of legs){
   thigh.rotation.x=.454*step*s;
   shin.rotation.x=-.086-.53*Math.max(0,-Math.cos(ph)*s)*moving;
   shoe.rotation.x=-thigh.rotation.x-shin.rotation.x
  }
  for(const {upper,elbow,s} of arms){
   upper.rotation.z=.108*s;upper.rotation.x=.083-.322*step*s;
   elbow.rotation.x=.23+.083*Math.sin(ph+s);
   if(s===1&&id%2){upper.rotation.x=.48;elbow.rotation.x=1.61;elbow.rotation.z=-.21}
  }
 }}
}
// Hinges remain outside the static instance batch. The old solid surface backs the dim entrance.
function readingDoor(room,x,z,angle,width,wood,inlay,handle){
 const frame=group(room.scene,x,0,z);frame.rotation.y=angle;
 const gate={x,z,proximity:Infinity,panels:[]};
 (room.gates??=[]).push(gate);
 piece(frame,0x181e23,0,1.322,.092,width,2.65,.057);
 for(const s of [-1,1]){
  const leaf=group(frame,s*width*.49,0,.145);
  gate.panels.push({leaf,s});
  piece(leaf,wood,-s*width*.244,1.322,0,width*.488,2.632,.084);
  piece(leaf,inlay,-s*width*.244,1.652,.054,width*.374,1.453,.028);
  piece(leaf,handle,-s*(width*.49-.122),1.164,.114,.034,.46,.049)
 }
}
function installReaders(r,reserved=new URL(location.href).searchParams.get('seat')){
 if(r.readers)return;
 const {tables,bySeat}=deskIndex(r),protectedKeys=new Set([reserved,saveData.desk,'main-18-4','main-2-5']);
 const cast=new T.Group(),staticProps=new T.Group(),studying=[],walkers=[],gates=r.gates||[];
 let total=0;
 const n=Object.keys(visitingPlans).indexOf(r.wing);
 for(const table of tables){
  const seats=table.entries,len=seats.length;
  const count=len===1?(table.n%5===1?1:0):len===2?(table.n%2===0?1:0):1+(len>=6&&table.n%3!==1?1:0);
  for(let i=0;i<count;i++){
   const start=(table.n*5+n+Math.floor(i*len*.5)+Math.floor(table.n/3))%len;
   for(let j=0;j<len;j++){
    const p=seats[(start+j)%len];
    if(p.occupied||protectedKeys.has(bySeat.get(p).key))continue;
    p.occupied=true;
    const id=++total+11*n;
    studying.push(studyCompanion(scholar(cast,id,true),staticProps,p,r.wing));
    break
   }
  }
 }
 for(const [j,route] of visitingPlans[r.wing].entries()){
  const actor=scholar(cast,123+j+7*n,false);
  walkers.push(studentRoute(actor,route,[.266,.682,.047][j]));
 }
 for(const pc of r.workstations||[])if(pc.spot.occupied)pc.monitor.material=pc.awakeScreen;
 const redraw=studentBatch(r.scene,cast);
 studentBatch(r.scene,staticProps)();
 r.readers={total,walkers,tick(t,cam){
  for(const door of gates)door.proximity=Infinity;
  for(const update of studying)update(t);
  for(const w of walkers)w.animate(t,cam,gates);
  for(const {proximity,panels} of gates){
   const lift=clamp((2.34-proximity)/1.55,0,1);
   for(const {leaf,s} of panels)leaf.rotation.y=s*1.408*lift*lift*(3-2*lift)
  }
  redraw()
 }}
}
