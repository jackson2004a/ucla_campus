// A small articulated walker, in metres. The local forward direction is -Z.
const trailCamera={avatar:null,px:0,pz:0,travel:0,reach:0,shoulder:0,visible:false};
const coatPaint=lit(null,wardrobe[pref.avatar]),rimPaint=lit(null,0xcbc8b8);
function makeWalker(){
 const root=new T.Group(),hips=group(root),chest=group(hips),head=group(chest,0,.635,-.013),pack=group(chest,0,.318,.145);
 const indigo=lit(null,0x26374b),skin=lit(null,0xaa7150),stitch=lit(null,0x102c45),hair=lit(null,0x231c1a),brass=lit(null,0xa98b51),rubber=lit(null,0x22252a),sock=lit(null,0xedeae1),sole=lit(null,0xc7c4b4);
 const limb=(p,m,x,y,z,rt,rb,h)=>piece(p,m,x,y,z,1,1,1,new T.CylinderGeometry(rt,rb,h,18));
 const bar=(p,m,a,b,d)=>{
  const v=new T.Vector3(...a),q=new T.Vector3(...b).sub(v);v.addScaledVector(q,.5);
  const rod=cyl(p,m,v.x,v.y,v.z,d,q.length(),d);
  rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.normalize());return rod
 };
 orb(hips,indigo,0,.019,0,.36,.211,.26);
 limb(chest,coatPaint,0,.272,0,.212,.178,.451).scale.z=.719;
 orb(chest,coatPaint,0,.47,.014,.485,.212,.305);
 orb(chest,coatPaint,0,.116,0,.376,.188,.281);
 cyl(chest,stitch,0,.076,0,.384,.04,.286);
 cyl(chest,skin,0,.578,0,.126,.136,.131);
 orb(chest,coatPaint,0,.543,.083,.336,.152,.289);
 orb(chest,indigo,0,.569,.11,.251,.076,.199);
 orb(head,skin,0,.069,-.022,.208,.275,.247);
 orb(head,hair,0,.119,.011,.227,.213,.247);
 orb(head,hair,0,.05,.073,.192,.156,.117);
 for(let side of [-1,1])orb(head,skin,side*.103,.039,-.009,.036,.065,.042);
 orb(head,stitch,0,.183,0,.258,.147,.271);
 orb(head,stitch,0,.151,-.142,.229,.02,.148);
 piece(head,brass,0,.17,.133,.053,.017,.007);
 // Padded daypack, shoulder straps, zipper tape and side pockets.
 orb(pack,stitch,0,0,.023,.369,.516,.215);
 piece(pack,indigo,0,-.05,.082,.298,.284,.112);
 orb(pack,stitch,0,-.106,.147,.275,.178,.064);
 piece(pack,brass,0,-.01,.15,.236,.006,.009);
 piece(pack,brass,.083,-.024,.159,.012,.036,.009);
 piece(pack,0xad8053,0,.106,.126,.072,.057,.014).rotation.z=PI/4;
 for(let side of [-1,1]){
  orb(pack,indigo,side*.167,-.088,.061,.067,.184,.126);
  bar(pack,stitch,[.12*side,.194,-.001],[.19*side,-.086,-.059],.04);
  bar(pack,stitch,[.11*side,.204,-.042],[.153*side,.22,-.232],.035);
  bar(chest,stitch,[.153*side,.538,-.087],[.15*side,.19,-.089],.031)
 }
 const arms=[],legs=[];
 for(let sign of [-1,1]){
  const upper=group(chest,.229*sign,.465,0),elbow=group(upper,0,-.299,0);
  orb(upper,coatPaint,0,-.014,0,.147,.148,.156);
  limb(upper,coatPaint,0,-.154,0,.071,.056,.305);
  limb(upper,0xe5c880,0,-.17,0,.071,.069,.019);
  orb(elbow,coatPaint,0,0,0,.108,.122,.115);
  limb(elbow,coatPaint,0,-.121,0,.06,.046,.245);
  cyl(elbow,stitch,0,-.238,0,.098,.033,.094);
  orb(elbow,skin,0,-.302,0,.085,.151,.084);
  const thigh=group(hips,sign*.104,0,0),shin=group(thigh,0,-.436,0),shoe=group(shin,0,-.424,0);
  limb(thigh,indigo,0,-.22,0,.098,.074,.446);
  orb(shin,indigo,0,0,0,.146,.155,.155);
  limb(shin,indigo,0,-.193,.006,.078,.055,.39);
  cyl(shin,sock,0,-.391,0,.109,.073,.117);
  orb(shoe,sock,0,-.01,-.056,.154,.108,.277);
  orb(shoe,sole,0,-.047,-.06,.163,.055,.29);
  piece(shoe,coatPaint,sign*.067,-.004,-.041,.021,.026,.112);
  arms.push({upper,elbow,sign});legs.push({thigh,shin,shoe,sign})
 }
 const bike=group(root),ring=new T.TorusGeometry(.318,.026,8,44),wheel=[];
 for(let z of [-.585,.538]){
  const axle=group(bike,0,.351,z);
  piece(axle,rubber,0,0,0,1,1,1,ring).rotation.y=PI/2;
  for(let i=0;i<9;i++)bar(axle,rimPaint,[0,Math.cos(i*PI/9)*.314,Math.sin(i*PI/9)*.314],[0,-Math.cos(i*PI/9)*.314,-Math.sin(i*PI/9)*.314],.006);
  wheel.push(axle)
 }
 for(let [a,b]of [[[0,.35,.535],[0,.36,0]],[[0,.35,.535],[0,.871,.124]],[[0,.36,0],[0,.947,.122]],[[0,.36,0],[0,.84,-.455]],[[0,.87,.123],[0,.84,-.455]],[[0,.35,-.584],[0,1.09,-.423]]])bar(bike,coatPaint,a,b,.047);
 bar(bike,stitch,[-.309,1.076,-.42],[.309,1.076,-.42],.033);
 orb(bike,stitch,0,.933,.122,.171,.086,.246);
 const ao=canvas(80,80),c=ao.getContext('2d'),v=c.createRadialGradient(40,40,2,40,40,39);
 v.addColorStop(0,'#0a071499');v.addColorStop(1,'#0a071400');c.fillStyle=v;c.fillRect(0,0,80,80);
 const shade=detailPlane(root,new T.MeshBasicMaterial({map:texture(ao),transparent:true,depthWrite:false}),0,.018,0,1.25,.93,-PI/2);
 root.traverse(o=>{if(o.isMesh&&o!==shade)o.castShadow=true});
 return {root,hips,chest,head,pack,legs,arms,bike,wheel,shade}
}

function followEnabled(){
 return seat?.desk?!!pref.studyView:!!pref.followCam
}
function flipPerspective(){
 if(shot||gesture||trip||drone||sea||rod||sprint)return;
 const k=seat?.desk?'studyView':'followCam';
 pref[k]=!pref[k];save();vp();idleView='';lastPaint=-1000;trailCamera.reach=0;
 if(seat?.desk)setDeskMode(studyState.mode);
 syncPerspective();
 if(!seat?.desk)notice(pref[k]?'第三人称 · C 回到第一人称':'第一人称 · C 切换视角')
}
function syncPerspective(){
 $('perspective').setAttribute('aria-pressed',!!pref.followCam);
 $('perspective').title=pref.followCam?'第一人称 C':'第三人称 C';
 $('deskPerson').textContent=pref.studyView?'看桌面':'看自己'
}
function poseWalker(a,walk,cycle,sitting,dt){
 const {hips,chest,head,pack,legs,arms,bike,wheel,shade}=a,ph=trailCamera.travel;
 const writing=seat?.desk&&studyState.mode==='book';
 const lean=sitting?seat?.desk?-.19:-.055:cycle?-.39:walk?-.087:-.019;
 const still=sitting||cycle||!walk,wave=still?0:Math.sin(ph);
 coatPaint.color.setHex(wardrobe[pref.avatar]||wardrobe[0]);
 hips.position.set(0,sitting?(seat?.desk ? .58 : .55):cycle?1.003:.938+.028*Math.abs(wave),cycle?.105:sitting?-.019:0);
 chest.rotation.set(lean,.072*wave,.026*wave);
 head.rotation.x=seat?.desk?(writing?-.49:-.18):cycle?.27:.015;
 pack.visible=!sitting;
 bike.visible=cycle;
 bike.scale.y=mode==='low'?.903:1;
 for(let w of wheel)w.rotation.x=-ph;
 for(const {thigh,shin,shoe,sign} of legs){
  const crank=ph+sign*PI/2;
  const up=sitting?1.403:cycle?.845+Math.sin(crank)*.456:wave*.492*sign+(air?.4:0);
  const down=sitting?-1.503:cycle?-1.12+Math.cos(crank)*.47:-.056-Math.max(0,-Math.cos(ph)*sign)*.53*(walk?1:0);
  thigh.rotation.x=up;shin.rotation.x=down;shoe.rotation.x=-up-down+(cycle?.19:0)
 }
 for(const {upper,elbow,sign} of arms){
  upper.rotation.z=sign*(seat?.desk?-.16:cycle?.061:.092);
  const bend=seat?.desk ? .95 : sitting?.62:cycle?1.31:.13-.413*sign*wave;
  upper.rotation.x=bend-lean;
  elbow.rotation.x=seat?.desk?(writing&&sign>0?.653:.607)+(seat.top-.82)*3:sitting?.23:cycle?-.314:.19+.12*Math.abs(wave);
  elbow.rotation.z=seat?.desk?-.133*sign:0
 }
 shade.visible=!sitting&&!air;shade.scale.set(cycle?1.26:1.045,cycle?2.53:1.075,1)
}
// A collision probe travels from shoulder to lens. Use the actual walking outlines, not a second campus mesh.
function followReach(r,x0,z0,dx,dz,baseY,rider){
 const length=Math.hypot(dx,dz),n=Math.ceil(length/.14);
 for(let i=1;i<=n;i++){
  const t=i/n,u=x0+dx*t,v=z0+dz*t;
  if(r){
   if(Math.abs(u)>(r.halfX||16)-.42||Math.abs(v)>(r.halfZ||13)-.46)return Math.max(0,(i-2)/n);
   if(r.walls.some(([a,b,w,d,y])=>{
    if(Math.abs(u-a)>w+.052||Math.abs(v-b)>d+.052||Math.abs(y-baseY)>2.86)return false;
    if(w<.51&&d<.51)return false;
    const table=w<2.95&&d<1.09&&d>.638;
    return !table
   }))return Math.max(0,(i-2)/n)
  }else if(blocked(u,v)||height(u,v)>baseY+1.08||u<west||u>east||v<north||v>south)return Math.max(0,(i-2)/n)
 }
 return 1
}
function cameraFollow(dt){
 const c=trailCamera;
 c.visible=false;
 if(c.avatar)c.avatar.root.visible=false;
 const step=Math.hypot(x-c.px,z-c.pz),walk=step>.0001&&step<1.4;
 c.px=x;c.pz=z;
 $('perspective').hidden=!!(seat?.desk||shot||gesture||trip||drone||sea||rod||sprint);
 if(!followEnabled()||shot||drone||sea||gesture||rod||trip||sprint||inHome){c.reach=0;return}
 const cycle=cycling()&&!walkingBike(),sitting=!!seat;
 const ground=interior?floorY():height(x,z)+landingRise(x,z)+.107;
 const a=c.avatar??=makeWalker(),o=a.root,desk=seat?.desk;
 const angle=desk?seat.facing*rad:yaw;
 const aim=desk?angle+clamp(wrap(yaw-angle),-1.91,1.91):yaw;
 const back=desk?1.86:seat?2.69:interior?2.68:cycle?4.51:3.07;
 const side=desk?1.02:interior?.23:.148;
 let dx=-Math.sin(aim)*back+Math.cos(aim)*side,dz=Math.cos(aim)*back+Math.sin(aim)*side;
 let room=followReach(interior,x,z,dx,dz,ground,cycle);
 if(desk&&room<.89){
  let bx=dx-2*Math.cos(aim)*side,bz=dz-2*Math.sin(aim)*side,r=followReach(interior,x,z,bx,bz,ground,cycle);
  if(r>room){dx=bx;dz=bz;room=r}
 }
 c.reach=!c.reach||room<c.reach?room:Math.min(room,c.reach+dt*2.84);
 const reach=c.reach;
 if(reach*back<.83)return;
 if(o.parent!==activeScene())activeScene().add(o);
 o.visible=c.visible=true;o.position.set(x,ground+air,z);o.rotation.y=-angle;
 if(walk)c.travel+=step*(cycle?2.93:4.64);
 poseWalker(a,walk,cycle,sitting,dt);
 const delta=desk?pitch-(studyState.mode==='book'?-1.165:seat.top>.9?-.202:-.365):pitch;
 const rise=desk?.92:cycle?1.35:interior?.847:1.062;
 const floor=interior?floorY(x+dx*reach,z+dz*reach):height(x+dx*reach,z+dz*reach);
 const h=ground+air+(sitting?1.202:1.508)+reach*(rise-Math.tan(clamp(delta,-.58,.55))*back);
 eye.position.set(x+dx*reach,Math.max(h,floor+.59),z+dz*reach);
 const ahead=desk?.418:interior?.568:1.07;
 eye.lookAt(x+Math.sin(angle)*ahead,ground+air+(desk?.937:sitting?1.096:1.326)+.45*delta,z-Math.cos(angle)*ahead);
 if(hand.visible)hand.visible=false
}
$('perspective').onclick=$('deskPerson').onclick=flipPerspective;
syncPerspective();
