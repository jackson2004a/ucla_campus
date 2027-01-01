const benchSeats=[],rooms=new Map();
for(const [u,v,a] of [[-8,9,90],[19,3,-90],[-44,15,90],[-143,19,90],[27,16,-90],[-193,137,180],[190,-267,20],[89,636,180],[-130,161,0],[-171,-121,0]]){
 const p=group(world,u,height(u,v)+.12,v);p.rotation.y=-a*rad;
 for(let j=0;j<5;j++)piece(p,0x854b29,0,.43,.1*j-.2,2.1,.075,.09);
 for(let j=0;j<3;j++)piece(p,0x995629,0,.62+.125*j,.25,2.1,.109,.064);
 for(let s of [-1,1])piece(p,0x273332,.8*s,.22,0,.088,.46,.46);
 benchSeats.push({x:u,z:v,a})
}
function nearSeat(){let near=interior?.i===1?1.7:interior?2.6:3.6,chosen=null;for(const p of interior?.seats||benchSeats){if(p.occupied)continue;const d=dist(p,here());if(d<near&&Math.abs((p.h||0)-(interior?floorY():0))<1){near=d;chosen=p}}return chosen}
function sitAt(k,assigned){
 if(k!=null){campusReturn();leave();let p=benchSeats[k];relocate(p.x,p.z,p.a,0)}
 if(seat){stand();return}
 let p=assigned||(k!=null?benchSeats[k]:nearSeat());
 if(!p||p.occupied)return notice('走近一把空椅子，按 X 坐下');
 if(drone||sea)return;endRoute();setMode('walk');seat={x,z,oldPitch:pitch,oldYaw:yaw};x=p.x;z=p.z;yaw=p.a*rad;pitch=-.02;if(p.desk)beginDesk(p)
}
function stand(){if(seat){endDesk();x=seat.x;z=seat.z;seat=null;lastExtra=""}}
function buildRoom(i){
 if(i===1)return buildPowellRoom();
 const scene=new T.Scene(),room={i,scene,seats:[],walls:[],books:[],cafe:null,spawn:i===0?[-1,10.8,.13,.14]:[1.2,9.9,-.21,.02]},loft=i===0;
 scene.background=new T.Color(0xffedcb);
 const mwood=lit('pwWalnut',0xdca777),paving=loft?lit('pave',0xf5d8ad,7,6):lit('asCarpet',0xc8d3e1,5,4),cream=loft?lit('stone',0xffedd2,3,1):lit(null,0xc9cdcf),oak=0x683821,teal=0x244f54;
 scene.add(new T.HemisphereLight(0xfff5e2,0xffdeba,1.46));
 const sun2=new T.DirectionalLight(0xffedc9,1.76);sun2.position.set(-6,8,2);scene.add(sun2);
 const boxIn=(...args)=>piece(scene,...args);
 function solid(u,v,w,d,h=0){room.walls.push([u,v,w/2+.18,d/2+.18,h])}
 const ceil=loft?10:7;
 boxIn(paving,0,-.13,0,32,.25,26);boxIn(cream,0,ceil,0,32,.21,26);
 for(const s of [-1,1]){
  boxIn(cream,16*s,ceil/2,0,.36,ceil,26);boxIn(cream,0,ceil/2,13*s,32,ceil,.32);
  boxIn(mwood,0,.6,12.76*s,32,1.2,.12);
  boxIn(mwood,15.75*s,.6,0,.11,1.2,26)
 }
 const outside=loft?loaded.westwood:loaded.janssView;
 const shade=canvas(192,192),gl=shade.getContext('2d'),shadowGrad=gl.createRadialGradient(96,96,7,96,96,95);
 shadowGrad.addColorStop(0,'rgba(30,12,4,.68)');shadowGrad.addColorStop(.59,'rgba(41,27,13,.4)');shadowGrad.addColorStop(1,'rgba(41,27,13,0)');
 gl.fillStyle=shadowGrad;gl.fillRect(0,0,192,192);
 const aoMat=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false});
 function contact(u,v,w,d,h=0){piece(scene,aoMat,u,h+.017,v,w,d,1,plane).rotation.x=-PI/2}
 for(let k=-2;k<=2;k++){
  let u=k*6;
  if(!loft&&k===0){boxIn(simple(photo('asInterior')),u,3.15,-12.44,5.02,4.18,1,plane)}
  if(loft)boxIn(oak,u,ceil-.3,0,.34,.54,26);
  if(loft)for(const v of [-7,1,8]){
   cyl(scene,0x664326,u,ceil-1,v,.045,1.52,.045);
   cyl(scene,0xba7739,u,ceil-1.7,v,.87,.16,.87);orb(scene,new T.MeshBasicMaterial({color:0xfff2bd}),u,ceil-1.83,v,.74,.35,.74)
  }
  const windowPhoto=photo(loft?'westwood':'janssView').clone();
  windowPhoto.repeat.set(.17,.245);windowPhoto.offset.set(.012+(k+2)*.2,loft?.116:.42);
  boxIn(simple(windowPhoto),u,3.2,-12.76,5.02,4.1,1,plane);
  for(let j=0;j<5;j++){
   const tc=new T.MeshBasicMaterial({color:0xffdc8c,transparent:true,opacity:.22,depthWrite:false});
   const patch=piece(scene,tc,u-.85+j*.77,.018,-9.5,.68,5.6,1,plane);
   patch.rotation.x=-PI/2;patch.rotation.z=.19
  }
 
  for(let j=-3;j<=3;j++)boxIn(oak,u+j*.84,3.2,-12.67,.07,4.22,.12);
  for(let y of [1.2,3.1,5.2])boxIn(oak,u,y,-12.64,5.16,.09,.14);
  if(loft){
   let a=piece(scene,0x945834,u,4.9,-12.57,1,1,1,new T.TorusGeometry(2.52,.22,8,24,Math.PI));a.scale.y=.61;
   for(let s of [-1,1])cyl(scene,0xc99061,u+2.54*s,2.42,-12.48,.39,4.91,.39)
  }
 }
 boxIn(oak,0,1.8,12.72,3.4,3.6,.15);
 placard(scene,'EXIT    /    WESTWOOD',0,2.64,12.58,3,.5).rotation.y=PI;
 function table(u,v,h=0){
  contact(u,v,6,4.4,h);boxIn(mwood,u,h+.77,v,3.42,.12,1.28);solid(u,v,3.42,1.28,h);
  for(let s of [-1,1]){
   boxIn(oak,u+s*1.39,h+.38,v,.17,.76,1.06);
   for(let j of [-1,1]){
    let a=u+j*.89,b=v+s*1.18;
    contact(a,b,1.55,1.55,h);boxIn(loft?oak:teal,a,h+.45,b,.55,.075,.53);
    boxIn(loft?oak:teal,a,h+.79,b+.26*s,.55,.42,.056).rotation.x=.08*s;
    for(let m of [-1,1]){
     cyl(scene,loft?oak:0x777570,a+m*.228,h+.235,b-.191*s,.041,.47,.041);
     cyl(scene,loft?oak:0x777570,a+m*.228,h+.459,b+.216*s,.041,.918,.041).rotation.x=.065*s
    }
    room.seats.push({x:a,z:b,a:s>0?0:180,h});solid(a,b,.48,.48,h)
   }
  }
 }
 for(let u of [-10,-5,1,7,12])table(u,-9);
 for(let u of [-5,5])for(let v of [-3,3])table(u,v);
 if(i===9){
  for(let v of [-3,2,7]){
   boxIn(oak,-11,.52,v,3.14,.99,1.68);boxIn(0x147259,-11,1.035,v,2.95,.044,1.5);solid(-11,v,3.14,1.66);
   for(let j of [-1,0,1])for(let s of [-1,1])cyl(scene,0x111d20,-11+1.4*j,1.08,v+.69*s,.144,.044,.144)
   for(let j=0;j<8;j++)orb(scene,wardrobe[j],-11+.12*(j%3),1.134,v+.13*(j%4),.108,.108,.108);
  }
  placard(scene,'BILLIARDS',-11,3.5,-5,4,.74);
  placard(scene,'TEN PIN  /  BOWLING',0,3.3,-12.46,5,.75)
 }
 if(!loft){
  boxIn(mwood,9.4, .64,8.41,6,1.26,1.26);solid(9.4,8.41,6,1.26);room.cafe={x:9.4,z:8.41};
  boxIn(0xeee1b4,9.4,1.3,8.41,6.3,.11,1.42);
  placard(scene,'ACKERMAN  /  LUNCH',9.4,2.94,8.35,6,.85);
  for(let j=0;j<7;j++)cyl(scene,0xf7db96,7+j*.21,1.5,8.38,.15,.28,.15)
  const server=visitor(scene,2);server.position.set(10,0,7.29)
 }
 if(loft){
  for(let k=0;k<22;k++){
   let h=4.2*(k+1)/22;boxIn(mwood,11,h/2,8.75-k*.5,3.6,h,.505)
  }
  boxIn(mwood,0,4.08,-7.55,31.6,.24,10.2);
  for(let u=-12;u<=6;u+=4){
   boxIn(oak,u,5,-2.58,.12,1.64,.12)
  }
  boxIn(oak,-3.34,5.8,-2.58,24.5,.1,.1);
  placard(scene,'GALLERY   /   2F    →',11,4.42,-2.5,3.3,.48);
  for(let k=-2;k<=2;k++){
   boxIn(oak,k*5.8,6.71,-11.6,5.12,3.36,.14);
   boxIn(simple(photo(['royHall','royStage','royPortal','roySeats','westwood'][k+2])),k*5.8,6.71,-11.51,4.9,3.15,1,plane)
  }
  for(let u of [-10,-4,3])table(u,-5.5,4.2)
 }
 for(let k=0;k<4;k++){
  let s=room.seats.splice(k*3,1)[0],a=visitor(scene,k+3);a.position.set(s.x,.14,s.z);a.rotation.y=PI-s.a*rad;animatePerson(a,0,'sit')
 }
 bakeDetails(scene);decorateInterior(room,ceil,loft);return room
}
function enterRoom(i,wing='main'){
 campusReturn();travel(i);setMode('walk');endRoute();
 if(i===1)return goWing(wing);
 if(!rooms.has(i))rooms.set(i,buildRoom(i));interior=rooms.get(i);interior.up=false;[x,z,yaw,pitch]=interior.spawn||[0,10.6,0,-.07];vp();updateExtras();
 notice(['右手边上楼 · 二层画廊','靠近书架翻阅 · X 坐下'][i]||'左侧台球 · 右侧餐吧')
}
function floorY(u=x,v=z){
 if(interior?.stairs){
  const {x,start,l,w,rise}=interior.stairs;
  return Math.abs(x-u)<w*.5?clamp((start-v)/l,0,1)*rise:0
 }
 if(interior?.i!==0)return 0;
 if(Math.abs(u-11)<1.86&&v<=9&&v>=-2.55)return clamp((9-v)*4.2/11,0,4.2);
 return v<-2.5&&interior.up?4.2:0
}
function roomStep(u,v){
 if(Math.abs(u)>(interior.halfX?interior.halfX-.58:15.37)||Math.abs(v)>(interior.halfZ?interior.halfZ-.69:12.26))return;
 if(interior.i===1){
  if(Math.abs(floorY()-floorY(u,v))>.39||interior.walls.some(([a,b,w,d])=>Math.abs(u-a)<w&&Math.abs(v-b)<d))return;
  x=u;z=v;return
 }
 const prevY=floorY(),onStairs=interior.i===0&&Math.abs(u-11)<1.86&&v<=9&&v>=-2.55;
 if(onStairs&&Math.abs(prevY-floorY(u,v))>.45)return;
 if(interior.i===0&&prevY>.35&&!onStairs&&(v> -2.5||prevY<3.9))return;
 let h=onStairs?floorY(u,v):prevY>=3.93?4.2:0;
 if(interior.walls.some(([a,b,w,d,k])=>Math.abs(u-a)<w&&Math.abs(v-b)<d&&Math.abs(h-k)<1))return;
 interior.up=h>3.9;x=u;z=v
}
function campusReturn(){
 stopAct();putAway();stand();land();
 if(interior||sea){const p=places[interior?.i??4];interior=null;document.body.classList.remove('powell');vp();if(sea)closeSea();x=p.x;z=p.z;yaw=p.a*rad;pitch=(p.i===1?20:p.b)*rad;setMode('walk');sx=-999}
}
function roomPlan(q){
 const a=interior.halfX||16,b=interior.halfZ||13,span=Math.max(a,b)+3,k=q.canvas.width/(span*2);
 q.save();q.translate(span*k,span*k);q.scale(k,k);q.fillStyle='#eae4cc';q.fillRect(-span,-span,span*2,span*2);q.fillStyle='#ffffef';q.fillRect(-a,-b,2*a,2*b);q.fillStyle='#ab7956';
 for(let [a,b,w,d,h] of interior.walls)if((floorY()>3.9)===(h>3.9))q.fillRect(a-w,b-d,w*2,d*2);
 if(interior.i===0){q.fillStyle='#6891aa';q.fillRect(9.2,-2.55,3.6,11.5)}
 q.fillStyle='#d34224';if(interior.doors){
  if(interior.stairs){
   const {x,start,w}=interior.stairs;
   q.fillStyle='#6b9bbb';q.fillRect(x-w/2,-b,w,b+start)
  }
  q.fillStyle='#ae3020';
  for(let [dest,label,u,v] of interior.doors)q.fillRect(u-.96,v-.96,1.92,1.92)
 }else if(interior.i===1)q.fillRect(a-1.4,-4.4,1.4,8.8);else q.fillRect(-1.7,12,3.4,1);
 q.translate(x,z);q.rotate(yaw);q.beginPath();q.moveTo(0,-1.5);q.lineTo(1,1.1);q.lineTo(-1,1.1);q.closePath();q.fillStyle='#0072ac';q.fill();q.restore()
}
function floorPlan(plain=false){
 if(interior.i===1&&plain!==true)return libraryMap();
 panel(places[interior.i].name+' · '+(interior.level||(floorY()>=4?'2F':'1F')),'<canvas id="floor" width="600" height="600" style="width:100%;max-height:48vh;object-fit:contain"></canvas><p>红色：通道或出口　蓝色：楼梯或当前位置　棕色：家具</p>'+button('回到校园','outside','gold')+button('校园地图','campus'));
 ops.outside=()=>{leave();campusReturn()};ops.campus=()=>openMap(interior.i);bindOps();roomPlan($('floor').getContext('2d'))
}
