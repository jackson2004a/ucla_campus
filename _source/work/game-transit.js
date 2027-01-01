// Westwood: two in-bounds service segments, on the surveyed road polylines.
// Station order: UCLA Transportation. The individual curb points and times are game estimates.
function makeLine(line){
 const south=line==='U1';
 const road=i=>dataset.ways[i][1].map(p=>p.slice()),rev=i=>road(i).reverse();
 const stops=south?
 [['Wyton South','法学院',353,2,34],['Murphy Hall South','行政楼',239,93,29],['Molecular Science','科学区',177,414,25],['Gonda','神经科学区',-228,583,39]]:
 [['Botany','植物园',78,581,28],['Parking Structure 2','二号停车楼',177,389,25],['Murphy Hall North','行政楼',241,93,29],['Wyton North','法学院',351,10,34]];
 const points=(south?[[[371,1.65],[257,1.9],[248,2],[243,4],[240,8]],rev(638),rev(907),rev(692),rev(1046),rev(844),rev(601),rev(600),rev(636),rev(681)]:
 [[[59,581.3],...road(844).slice(3)],road(1046),road(692),road(907),road(638).slice(0,-1),[[240,18],[241,14],[246,11]],road(1314).slice(1,4)]).flat();
 const smooth=poly=>{
  let out=[poly[0]];
  for(let i=1;i<poly.length-1;i++){
   let a=poly[i-1],b=poly[i],c=poly[i+1];
   for(let p of [a,c]){
    let dx=p[0]-b[0],dz=p[1]-b[1],q=Math.min(.3,4.9/Math.max(.001,Math.hypot(dx,dz)));
    out.push([b[0]+dx*q,b[1]+dz*q])
   }
  }
  out.push(poly.at(-1));return out
 };
 const spine=smooth(smooth(points.filter(([u,v],i)=>!i||Math.hypot(u-points[i-1][0],v-points[i-1][1])>.15)));

 const track=[];let total=0;
 for(let i=0;i<spine.length;i++){
  const [u,v]=spine[i],[a,b]=spine[Math.max(i-1,0)],[c,d]=spine[Math.min(i+1,spine.length-1)];
  const angle=Math.atan2(c-a,b-d),offset=v<21&&u>243?0:1.296;
  const x=u+offset*Math.cos(angle),z=v+offset*Math.sin(angle);
  if(i)total+=Math.hypot(x-track.at(-1).x,z-track.at(-1).z);
  track.push({x,z,l:total})
 }
 function sample(t){
  const last=track.length-1;
  let lo=0,hi=last;while(hi-lo>1){const k=(hi+lo)>>1;if(track[k].l<t)lo=k;else hi=k}
  const a=track[lo],b=track[hi],s=clamp((t-a.l)/(b.l-a.l),0,1);
  return {x:a.x+(b.x-a.x)*s,z:a.z+(b.z-a.z)*s}
 }
 function pose(t){
  const a=sample(t-3.72),b=sample(t+3.72);
  const p=sample(t),angle=Math.atan2(b.x-a.x,a.z-b.z);
  return {...p,angle,y:height(p.x,p.z),slope:Math.atan2(height(b.x,b.z)-height(a.x,a.z),7.44)}
 }
 const stations=stops.map(([name,cn,u,v,near],i)=>{
  let t=0,best=1e6;
  for(let j=0;j<=total;j++){let q=sample(j),d=Math.hypot(q.x-u,q.z-v);if(d<best){best=d;t=j}}
  const curb=pose(t),pt=safe(curb.x+Math.cos(curb.angle)*3.35,curb.z+Math.sin(curb.angle)*3.35);
  return {...pt,name,cn,near,line,i,t,angle:curb.angle,a:curb.angle/rad-90,b:0,directory:true}
 });
 return {line,stations,track,sample,pose,total}
}
const busLines=[makeLine('U1'),makeLine('U2')];
const busStations=busLines.flatMap(l=>l.stations);
function nearestBus(){
 if(interior||drone||sea||trip||shot||seat||sprint||rod)return null;
 return busStations.find(s=>s.i<3&&dist(s,here())<6)
}
function buildCoach(line){
 const root=new T.Group(),body=group(root),wheelList=[],skins=group(root);
 const busBlue=lit(null,0x267cb6),black=lit(null,0x1c2830),school=lit(null,0xf5bf27),shell=lit(null,0xebe9e2),metal=lit(null,0x919a9e),rubber=lit(null,0x222731);
 const faint=new T.MeshBasicMaterial({transparent:true,opacity:.117,color:0x9fdafe,side:T.DoubleSide,depthWrite:false});
 const pane=simple(photo('coachGlass'),0x99a7b6),tire=new T.CylinderGeometry(.498,.498,.327,28);
 const sideImage=(o,n,s,y,z,w,h,offset=1.273)=>detailPlane(o,simple(photo(n)),offset*s,y,z,w,h,0,PI/2*s);
 piece(body,black,0,.599,0,2.45,.69,10.01);
 piece(body,shell,0,.93,0,2.491,.712,10.018);
 piece(body,black,0,2.784,0,2.495,.248,9.968);
 piece(body,busBlue,0,3.011,.161,2.45,.337,9.559);
 piece(body,school,0,3.024,-3.22,2.47,.34,3.59);
 piece(body,metal,0,3.253,1.65,2.136,.196,5.62);
 for(let j=0;j<7;j++)piece(body,rubber,0,3.366,2.726+.124*j,1.859,.036,.056);
 piece(body,metal,0,.668,-5.055,2.46,.221,.171);
 piece(body,black,0,.45,5.023,2.457,.229,.222);
 detailPlane(body,simple(photo('coachFace')),0,.941,-5.108,2.427,.666,0,PI);
 detailPlane(skins,simple(photo('coachMain')),0,1.968,-5.063,2.366,1.386,0,PI);
 detailPlane(body,faint,0,1.967,-5.028,2.371,1.386,0,PI);
 placard(body,line+(line==='U1'?'   WEYBURN':'   WILSHIRE'),0,2.802,-5.014,2.21,.34,'#122730','#faca52',65).rotation.y=PI;
 piece(body,shell,0,1.927,4.971,2.48,1.822,.128);
 detailPlane(body,simple(photo('coachTail')),0,1.144,5.06,1.83,.664);
 detailPlane(body,simple(photo('coachFan')),0,2.056,5.059,2.04,.714);
 placard(body,line,0,2.735,5.081,.95,.337,'#192630','#ffdb60',134);
 for(let s of [-1,1]){
  for(let v of [-3.057,3.152]){
   const wheel=group(root,s*1.132,.523,v);
   piece(wheel,rubber,0,0,0,1,1,1,tire).rotation.z=PI/2;
   piece(wheel,simple(photo('coachRim')),s*.169,0,0,1,1,1,new T.CircleGeometry(.326,36)).rotation.y=s*PI/2;
   wheelList.push(wheel)
  }
  for(let y of [.85,1.13,1.435,2.193])orb(body,y<2?0xc23e2d:0xffcb58,1.107*s,y,5.082,.135,.145,.085);
  for(let z of [-4.975,-3.427,-1.823,-.207,1.4,3.002,4.899]){
   piece(body,black,s*1.186,1.973,z,.081,1.478,.096);
   piece(body,metal,s*1.223,1.271,z,.073,.083,.157)
  }
  for(let y of [1.277,2.668])piece(body,black,s*1.21,y,0,.111,.066,10.063);
  detailPlane(body,faint,s*1.218,1.953,-.035,9.831,1.372,0,s*PI/2);
  for(let j=0;j<6;j++){
   const v=-4.104+j*1.637;
   detailPlane(skins,pane,s*1.23,1.961,v,1.593,1.364,0,s*PI/2);
   piece(body,black,s*1.234,1.959,v-.808,.038,1.361,.057)
  }
  sideImage(body,'busRoute',s,2.934,0,9.963,.447);
  sideImage(body,'coachBand',s,2.962,-3.126,2.131,.41,1.286);
  sideImage(skins,'coachW',s,2.219,-1.047,3.041,.749,1.248);
  if(s>0)for(let v of [-4.18,.567])sideImage(skins,'coachDoor',s,1.535,v,1.238,2.286,1.286);
  piece(body,black,s*1.186,1.95,-4.978,.097,1.406,.131);
  piece(body,black,s*1.354,2.516,-4.841,.482,.049,.066);
  piece(body,rubber,s*1.563,2.322,-4.802,.166,.434,.222);
  for(let v of [-3.433,-.119,1.435,3.04])cyl(body,school,s*.963,1.977,v,.042,1.377,.042)
 }
 const seatCloth=lit('pwUpholstery',0x28659a);
 for(let v=-2.2;v<4.6;v+=.991)for(let s of [-1,1]){
  if(s===1&&Math.abs(v-.62)<.68)continue;
  piece(body,black,s*.807,1.457,v,.197,.39,.248);
  piece(body,seatCloth,s*.807,1.685,v,.594,.141,.537);
  piece(body,seatCloth,s*.807,2.013,v+.265,.584,.633,.125).rotation.x=.092;
  piece(body,school,s*.807,2.317,v+.296,.582,.048,.122)
 }
 for(let j of [-1,1]){
  piece(body,metal,j*.736,2.652,0,.059,.151,9.268);
  piece(body,school,j*.703,2.495,0,.035,.044,9.219)
 }
 piece(body,black,-.651,1.544,-4.665,.998,.533,.623);
 piece(body,school,.023,1.694,-4.097,.053,.819,.055);
 piece(body,rubber,-.65,1.941,-4.216,1,1,1,new T.TorusGeometry(.241,.019,7,28)).rotation.x=-.716;
 piece(body,black,-.665,1.779,-3.746,.648,.865,.18);
 const staff=visitor(root,10);staff.position.set(-.66,.523,-3.919);staff.rotation.y=PI;animatePerson(staff,0,'sit');
 staff.userData.arms.forEach(a=>a.rotation.x=-1);
 piece(body,school,0,1.271,0,.044,.012,9.834);
 bakeDetails(body);bakeDetails(skins);
 root.visible=false;world.add(root);return {root,skins,wheelList}
}
function installStops(){
 const fixtures=group(world);
 for(const s of busStations){
  const p=group(fixtures,s.x+Math.sin(s.angle)*1.862,height(s.x,s.z)+.095,s.z-Math.cos(s.angle)*1.862);
  p.rotation.y=-s.angle;
  cyl(p,0x47505a,0,1.474,0,.068,2.953,.068);
  piece(p,0x225479,0,2.397,0,1.392,1.073,.094);
  for(let sign of [-1,1]){
   const t=group(p);if(sign<0)t.rotation.y=PI;
   placard(t,s.line+'     BRUINBUS',0,2.718,.066,1.338,.345,'#fdcd50','#193858',65);
   placard(t,s.name,0,2.319,.065,1.32,.431,'#154569','#ffffff',61);
   placard(t,s.line==='U1'?'WEYBURN    ↓':'WILSHIRE    ↑',0,2.021,.063,1.319,.202,'#154569','#b4d7e6',43);
  }
 }
 bakeDetails(fixtures)
}
installStops();
// Ground ribbons follow the same polylines and height profile as the bus tyres.
function busMarkings(){
 const meshes=new Map();
 function dash(color,x,z,X,Z,r,w,level=.061){
  const len=Math.hypot(X-x,Z-z);if(len<.01)return;
  const a=-(Z-z)/len,b=(X-x)/len;
  function pos(u,v,l){u+=l*a;v+=l*b;return [u,height(u,v)+level,v]}
  const p=pos(x,z,r-w/2),q=pos(x,z,r+w/2),s=pos(X,Z,r+w/2),t=pos(X,Z,r-w/2);
  if(!meshes.has(color))meshes.set(color,[]);
  meshes.get(color).push(...p,...q,...s,...p,...s,...t)
 }
 const ochre=0xd6aa50,chalk=0xe7e5d9;
 for(let i of [638,907,692,1046,844,601,600,636,681]){
  const points=dataset.ways[i][1];
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[X,Z]=points[j];
   if(i===638&&z<31)continue;
   const n=Math.max(1,Math.ceil(Math.hypot(x-X,z-Z)/1.8));
   const pointAt=t=>[x+(X-x)*t/n,z+(Z-z)*t/n];
   for(let k=0;k<n;k++){
    const u=pointAt(k),v=pointAt(k+1);
    if(u[0]>-122&&u[0]<-55)continue;
    for(let side of [-1,1]){
     dash(ochre,...u,...v,.111*side,.076);
     dash(chalk,...u,...v,2.942*side,.097)
    }
   }
  }
 }
 for(const [x,z,along] of [[239.52,32,0],[240.59,119.59,0],[239.56,193.6,0],[176.66,351.2,0],[177,421.8,0],[75.7,581.21,1],[-229,584.08,1]]){
  for(let j=-5;j<=5;j++){
   const o=j*.504;
   if(along)dash(chalk,x-1.557,z+o,x+1.557,z+o,0,.253,.077);
   else dash(chalk,x+o,z-1.557,x+o,z+1.557,0,.253,.077)
  }
 }
 for(const [color,pts] of meshes){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
  world.add(new T.Mesh(geo,lit(null,color)))
 }
}
busMarkings();
const coaches=new Map();
let busRide=null;
function showCoach(route,t,windowView=false){
 if(!coaches.has(route.line))coaches.set(route.line,buildCoach(route.line));
 const obj=coaches.get(route.line),p=route.pose(t);
 obj.root.visible=true;obj.skins.visible=!windowView;
 obj.root.rotation.set(p.slope,-p.angle,0,'YXZ');
 obj.root.position.set(p.x,p.y+.103,p.z);
 obj.wheelList.forEach(w=>w.rotation.x=-t/.506);
 return obj
}
showCoach(busLines[0],busLines[0].stations[0].t);
showCoach(busLines[1],busLines[1].stations[0].t);
function busMenu(i=0){
 const route=busLines[i],sign=i?'U2 · Wilshire 北行':'U1 · Weyburn 南行';
 const stations=route.stations;
 panel('BruinBus · 校园巴士','<div id="busPoster" style="--photo:url('+texData.busRef+')"><b>'+sign+'</b><small>CHARLES E. YOUNG DRIVE</small></div><div class="row busTabs"><button id="southLine" class="'+(i?'alt':'gold')+'">U1 南行</button><button id="northLine" class="'+(i?'gold':'alt')+'">U2 北行</button></div><div class="busList">'+stations.map((s,j)=>'<div class="busItem"><span class="busDot">'+(j+1)+'</span><div><strong>'+s.name+'</strong><small>'+s.cn+(j===3?'　/　区间终点':'')+'</small></div><button class="alt" buswalk="'+j+'">导航</button>'+(j<3?'<button class="gold" busat="'+j+'">乘车</button>':'')+'</div>').join('')+'</div><small>本站起乘，沿途可下车。仅含校内路段，站位和用时为游戏模拟。</small>');
 $('southLine').onclick=()=>busMenu(0);$('northLine').onclick=()=>busMenu(1);
 buttons('busat',j=>boardBus(stations[j]));buttons('buswalk',j=>guideTo(stations[j],true))
}
function boardBus(s){
 if(s.i>=3||busRide)return;
 if(inHome)beginPlay();if(shot)cam();if(sprint)clearSprint();if(trip)stopTour();
 leave();campusReturn();endRoute();release();setMode('walk');putAway();
 const route=busLines[s.line==='U1'?0:1];
 busRide={route,at:s.i,t:s.t,speed:0,hold:1.51,request:false,inside:false,heading:0,fast:false};
 document.body.classList.add('onBus');$('coachPanel').hidden=false;
 zoom=1;yaw=pitch=0;vp();lastExtra='';busUI()
}
function busUI(){
 const r=busRide;if(!r)return;
 const stop=r.route.stations[r.at],next=r.route.stations[r.at+1];
 $('coachStatus').textContent=r.hold>0?stop.name:'下一站 · '+next.name;
 $('coachNumber').textContent=r.route.line;
 $('exitBus').textContent=r.hold>0?'本站下车':r.request?'已按铃 · 取消':'下一站下车';
 $('exitBus').setAttribute('aria-pressed',r.request);
 $('busLens').textContent=r.inside?'看车外':'靠窗坐';
 $('busPace').textContent=r.fast?'2×':'1×'
}
function alight(){
 const r=busRide;if(!r)return;
 const stop=r.route.stations[r.at];
 if(r.hold<=0){r.request=!r.request;if(r.request)fx(692,.11,.063);busUI();return}
 busRide=null;document.body.classList.remove('onBus');$('coachPanel').hidden=true;
 showCoach(r.route,r.route.stations[0].t);
 relocate(stop.x,stop.z,stop.angle/rad+90,-4);vp();lastExtra='';
 notice(stop.name+' · 已下车')
}
function busLens(){
 if(!busRide)return;
 busRide.inside=!busRide.inside;yaw=pitch=0;busUI()
}
function busKeys(k){
 if(k==='Enter'||k==='KeyE'||k==='Escape')alight();
 else if(k==='KeyC')busLens();
 else if(k==='KeyF')toggleScreen();
 else if(k==='Space')$('busPace').click()
}
$('exitBus').onclick=alight;$('busLens').onclick=busLens;
$('busPace').onclick=()=>{if(busRide){busRide.fast=!busRide.fast;busUI()}};
$('busNext').onclick=()=>{
 const r=busRide;if(!r)return;
 const n=r.route.stations[r.at+1];if(!n)return;
 r.hold=0;r.t=n.t-.015;r.speed=2.74;busUI()
};

function busProgress(r,dt){
 if(r.hold>0){
  r.hold=Math.max(0,r.hold-dt);
  if(r.hold===0)return 'leave'
 }else{
  const next=r.route.stations[r.at+1];
  if(!next)return 'finish';
  const left=next.t-r.t,p=r.route.pose(r.t),q=r.route.pose(r.t+14);
  const target=Math.min(Math.sqrt(6.4*left),Math.abs(wrap(q.angle-p.angle))>.36?5.67:12.1);
  r.speed=clamp(target,r.speed-dt*4.39,r.speed+dt*3.64);
  r.t+=Math.max(.81,r.speed)*dt;
  if(r.t>=next.t){
   r.at++;r.t=next.t;r.speed=0;r.hold=3.7;
   return r.request||r.at===r.route.stations.length-1?'finish':'arrive'
  }
 }
 return ''
}
function transitFrame(dt){
 const r=busRide;
 let change=busProgress(r,dt*(r.fast&&r.hold<=0?2:1));
 if(change==='finish'){alight();return}
 if(change)busUI();
 const station=r.route.stations[r.at],next=r.route.stations[r.at+1];
 const p=r.route.pose(r.t),obj=showCoach(r.route,r.t,r.inside);
 x=p.x;z=p.z;
 if(r.inside){
  const seat=new T.Vector3(.672,2.387,-2.144);
  obj.root.localToWorld(seat);eye.position.copy(seat);
  eye.rotation.set(clamp(pitch-.12,-.84,.67),-p.angle-.304-yaw,0,'YXZ')
 }else{
  const a=p.angle+yaw-.489,space=youngPass(x,z)||Math.abs(x)<24&&z>571?4.46:5.32;
  const u=x-Math.sin(a)*11.51,v=z+Math.cos(a)*11.51;
  if(blocked(u,v)||height(u,v)>p.y+3.6){
   const prev=r.route.pose(Math.max(0,r.t-10.8));
   eye.position.set(prev.x,Math.max(prev.y,p.y)+4.32,prev.z)
  }else eye.position.set(u,Math.max(p.y+.96,height(u,v)+.871,p.y+space-pitch*4.115),v);
  eye.lookAt(x+Math.sin(p.angle)*1.6,p.y+1.56,z-Math.cos(p.angle)*1.6)
 }
 $('busMeters').textContent=r.hold>0?'停靠中　/　'+station.cn:Math.ceil(next.t-r.t)+' m　/　'+next.cn;
 $('busFill').style.width=100*clamp((r.t-station.t)/(next.t-station.t),0,1)+'%';
 if(eye.parent!==world)world.add(eye);
 sky.position.copy(eye.position);hand.visible=me.visible=bars.visible=pedal.visible=false;
 if(trailCamera.avatar)trailCamera.avatar.root.visible=false;
 for(let leaf of trees){
  const a=x-leaf.position.x,b=z-leaf.position.z;
  leaf.visible=a*a+b*b<180*180;if(leaf.visible)leaf.rotation.y=Math.atan2(a,b)
 }
 for(let [a,u,v] of passers)a.visible=Math.hypot(x-u,z-v)<62;
 if(Math.hypot(sx-x,sz-z)>55){
  sx=x;sz=z;sun.position.set(x-48,83,z+39);sun.target.position.set(x,p.y,z);renderer.shadowMap.needsUpdate=true
 }
 renderer.render(world,eye)
}
