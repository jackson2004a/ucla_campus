function landingRise(x,z){
 let h=0;
 for(const [xc,zc,d,w,up,span] of [[5.5,-24.37,1,9.2,.87,2.04],[5.5,38.16,-1,9.2,1.305,3.06],[-171.6,47.56,-1,13.42,1.475,3.47],[97.46,-26.41,1,2.94,1.43,3.58],[103.29,39.27,-1,3.3,1.67,3.97]]){
  const r=d*(z-zc);
  if(r>=-.5&&r<span)h=Math.max(h,up*clamp((span-r)/(span-.23),0,1)*clamp((w+.18-Math.abs(x-xc))/.53,0,1))
 }
 return h
}
function activeScene(){return interior?.scene||(sea?harbor.scene:world)}
function rideMode(m){
 campusReturn();setMode(m);if(route)guideTo(route.p,auto);updateExtras()
}
$('walk').onclick=()=>rideMode('walk');$('bike').onclick=()=>rideMode(mode==='bike'?'walk':'bike');
function focusAt(p){
 focusSpot=p;let f=$('finder');f.style.backdropFilter=p?'blur(4px)':'none';f.style.maskImage=p?'radial-gradient(circle at '+(p.x*100)+'% '+(p.y*100)+'%,transparent 15%,black 52%)':''
}
view.onwheel=e=>{if(!shot)return;zoom=clamp(zoom-Math.sign(e.deltaY)*.5,1,8);vp();$('lens').textContent=zoom+'×'};
view.ondblclick=()=>{if(!shot&&!sea&&!interior)view.requestPointerLock?.()?.catch(()=>{})};
let tap=null;
view.addEventListener('pointerdown',e=>tap=[e.clientX,e.clientY]);
view.addEventListener('pointerup',e=>{
 if(!tap||Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>6)return;
 if(busRide)return;
 if(shot){focusAt({x:e.clientX/innerWidth,y:e.clientY/innerHeight});return}
 if(interior?.i===1){
  if(seat?.desk)return pageTouch(e);
  const p=chairAtPointer(e);if(p)chooseDesk(p);return
 }
 if(drone||sprint||rod||interior||trip)return;
 let dir=new T.Vector3(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.4).unproject(eye).sub(eye.position).normalize();
 if(dir.y>-.02)return;
 const d=Math.min(40,(sea?1.8:1.8+air)/-dir.y);
 if(sea){if(sea.kind!=='pier'){sea.to=[x+dir.x*d,z+dir.z*d];sea.go=true}return}
 for(let r=d;r>1.7;r-=.4){const u=x+dir.x*r,v=z+dir.z*r;if(allowed(u,v)){guideTo({x:u,z:v,name:'选定位置',directory:true,b:0},true);break}}
});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===view){yaw+=e.movementX*.002*pref.sens;pitch=clamp(pitch-e.movementY*.002*pref.sens,-1.3,1.3)}});
function refresh(){
 const at=here(),p=places.reduce((a,b)=>dist(at,a)<dist(at,b)?a:b);
 const classic=views[chosen];
 const frame=courtFrames[selected];
 let name=frame&&Math.hypot(x-frame[0],z-frame[1])<5&&Math.cos(yaw-frame[2]*rad)>.52?places[selected].name:classic&&Math.hypot(x-classic[1],z-classic[2])<5?classic[0]:
  dist(p,at)<(p.i>=16?29:15)?p.name:x<-351&&z>-100&&z<405?'Athletics':z>591&&x>32?'Botanical Garden':z>255?'South Campus':z<-134?'North Campus':x<-57&&x>-128&&Math.abs(z-7)<11?'Janss Steps':
  z>132&&z<149?'Bruin Walk':Math.abs(x-5)<51&&z<45&&z>-27?'Dickson Court':'Westwood';
 name=framedLocation()||name;
 if($('location').textContent!==name)$('location').textContent=name;
 if(!trip&&!drone&&dist(p,at)<5.5&&(chosen<0||!classic||Math.hypot(x-classic[1],z-classic[2])>5||p.i===chosen))stamp(p);
 let txt=drone?'离地 '+Math.round(drone.y-height(x,z))+' m · Q / E 升降':mode==='bike'?(walkingBike()?'台阶 · 推车中':'自行车'):'';
 if(boost>0)txt+='　加速 '+Math.ceil(boost)+' s';
 $('modeInfo').hidden=!txt;$('modeInfo').textContent=txt;
 interact();drawMap()
}
function keyboard(e){
 let k=e.code;
 if(e.altKey||e.metaKey||e.ctrlKey||$('info').open)return;
 if(sheet.open){
  if(game)game.key(e);
  if(k==='KeyM'&&($('bigmap')||$('chairGrid')||$('shelves'))&&document.activeElement!==$('q'))leave();
  return
 }
 if(e.repeat)return;
 if(interior?.i===1)clearChairHint();
 if(busRide){e.preventDefault();return busKeys(k)}
 if(deskKeys(k)){e.preventDefault();return}
 if(k==='Space')e.preventDefault();
 if(k==='KeyF')return toggleScreen();
 if(k==='KeyH'&&!sprint)return controls();
 if(k==='Digit6'&&!shot&&!sprint)return activities();
 if(inHome){if(k==='Enter'&&e.target===view)beginPlay();return}
 if(trip)return stopTour();
 if(sprint){if(k==='Escape')return clearSprint();if(!/^(Key[WSAD]|Arrow)/.test(k))return}
 if(k==='Escape'){e.preventDefault();if(shot)cam();else if(rod)stopFish();else if(drone)fly();else if(seat)stand();else if(route)endRoute();else pause();return}
 if(k==='KeyP')return cam();
 if(shot){
  if(k==='Enter')return snap(true);
  if(k==='Space')return snap();
  if(k==='KeyL')return focusAt(focusSpot?null:{x:.5,y:.5})
 }else{
  if(k==='KeyV')return seeCampus();
  if(k==='KeyM')return mapNow();
  if(k==='KeyO')return dining();
  if(k==='KeyI')return bag();
  if(k==='KeyK')return putAway();
  if(k==='KeyJ')return rod?stopFish():sea?startFishing():fishMenu();
  if(k==='KeyL')return rod?fishMenu():gallery();
  if(k==='KeyG')return sea?pilot():toggleFollow();
  if(k==='KeyU')return interior?.i===9&&x<-6?poolMenu():fly();
  if(k==='KeyN'&&rod){rod.show=!rod.show;return}
  if(k==='KeyN')return character();
  if(k==='KeyY')return actOut(0);
  if(k==='KeyB')return rideMode(mode==='walk'?'bike':mode==='bike'?'low':'walk');
  if((k==='KeyE'||k==='Enter')&&interior?.i===1){
   e.preventDefault();const d=libraryDoor();
   if(d)return goWing(d[0],interior.wing);
   if(k==='KeyE')return nearSeat()?sitAt():libraryMap()
  }
  if(k==='Enter'){
   if(interior)return campusReturn();
   let i=[1,9,0].find(i=>dist(places[i],here())<10);
   if(!sea&&!drone&&i!=null)return enterRoom(i,'hall');if(ctxAction)return ctxAction()
  }
  if(/^[12345]$/.test(e.key)){let n=+e.key-1;return n<3?rideMode(rides[n][0]):launch(rides[n][0])}
  if(k==='Space'&&rod)return cast(true);
  if(k==='Space'&&carry)return bite();
  if(sea){
   if(k==='Space'){sea.speed=0;sea.go=false;sea.to=null;return}
   if(k==='KeyT')yaw=wrap(2*2.21-yaw);
   if(k==='KeyC')sea.cam=!sea.cam;
   if(k==='KeyR')sea.trim=null;
   if(k==='KeyZ'||k==='KeyX')sea.trim=clamp((sea.trim??.5)+(k==='KeyZ'?-.1:.1),0,1)
  }else{
   if(k==='KeyE'&&!drone&&ctxAction)return ctxAction();
   if(k==='KeyX')return sitAt();
   if(k==='KeyR'&&interior?.i===1)return chooseStudySeat();
   if(k==='KeyR')return cycling()?fx(1120,.52,.13,1410):$('dash').click();
   if(k==='KeyC')return ctxAction&&saveData.tour&&$('action').textContent.startsWith('收集')?ctxAction():flipPerspective();
   if(k==='Space'&&!cycling()&&!air&&!drone&&!seat)vy=5.5
  }
 }
 if(/^(Key[WSAD]|Arrow)/.test(k)){halt();stand();stopAct();if(drone)drone.ret=false}
 held.add(k)
}
onkeydown=keyboard;
onkeyup=e=>{held.delete(e.code);if(game)game.key(e);if(e.code==='Space'&&rod)cast(false)};
onblur=()=>{release();if(rod)cast(false)};
function movement(dt){
 const key=a=>+held.has(a);
 if(sprint&&performance.now()<sprint.at)return;
 let f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+push,r=key('KeyD')-key('KeyA')+pan;
 if(f||r){halt();stand();stopAct()}
 yaw+=dt*1.72*(key('ArrowRight')-key('ArrowLeft')+(drone?0:key('KeyE')-key('KeyQ')));
 pitch=clamp(pitch+dt*(key('PageUp')-key('PageDown')),-1.38,1.38);
 if(sea)return sailTick(dt,f,r);
 if(cycling()){yaw+=dt*1.7*r;r=0}
 const len=Math.max(1,Math.hypot(f,r)),d=(sprint?10.25:interior?run?5:3.7:speed())*dt/len;
 if(boost>0)boost-=dt;
 if(air>0||vy>0){vy-=14*dt;air=Math.max(0,air+vy*dt)}
 if(drone&&drone.ret){
  let h=dist(drone,here());if(h<.8)return land();
  x+=(drone.x-x)*Math.min(1,dt*55/h);z+=(drone.z-z)*Math.min(1,dt*55/h);return
 }
 let du=d*(Math.sin(yaw)*f+Math.cos(yaw)*r),dv=d*(-Math.cos(yaw)*f+Math.sin(yaw)*r);
 if(drone){
  x=clamp(x+du,west,east);z=clamp(z+dv,north,south);
  drone.y=clamp(drone.y+dt*16*(key('KeyE')-key('KeyQ')),floorAir(x,z),height(x,z)+122);return
 }
 if(f||r){
  if(clock-lastStep>(cycling()?.29:run?.32:.52)){fx(cycling()?170:85,.092,.016);lastStep=clock}
  let n=Math.ceil(Math.hypot(du,dv)/.21);
  for(let i=0;i<n;i++){
   if(interior){roomStep(x+du/n,z);roomStep(x,z+dv/n)}
   else {if(allowed(x+du/n,z))x+=du/n;if(allowed(x,z+dv/n))z+=dv/n}
  }
 }
 if(!interior)guideTick(dt)
}
function extra(text,fn,act=false){
 let b=document.createElement('button');b.textContent=text;b.className=act?'act':'';b.onclick=fn;$('contextBar').append(b);return b
}
function extraStatus(txt){if(!$('liveText'))$('contextBar').insertAdjacentHTML('afterbegin','<output id="liveText"></output>');$('liveText').textContent=txt}
let lastExtra='';
function updateExtras(){
 const wingDoor=libraryDoor();
 let near=nearSeat(),door=[1,9,0].find(i=>dist(places[i],here())<10);
 let loc=interior&&((interior.i===1&&Math.abs(x)>6.45&&Math.abs(z)>8.5||interior.books.some(p=>dist(here(),p)<2.5))?'books':interior.cafe&&dist(here(),interior.cafe)<3.9?'coffee':interior.i===9?x<-6?'pool':'bowling':'');
 const key=[!!seat,near?.x,near?.desk,!interior&&dist(here(),places[8])<9,interior?.wing,wingDoor?.[0],door,loc,interior?.i,sea?.kind,sea?.race,rod?.phase==='caught',!!rod,carry?.[0],!!drone,!!gesture,!!auto].join(':');
 if(lastExtra!==key){
  lastExtra=key;$('contextBar').replaceChildren();
  if(drone||auto)return;
  if(interior?.i===1)return libraryExtras(near,wingDoor);
  if(!interior&&!sea&&!seat&&dist(here(),places[8])<9){
   extra('五球投篮',courtMenu);
   const cafe=stalls.find(s=>s.i===8);if(cafe)extra('果汁吧',()=>shop(cafe))
  }
  if(rod){
   const b=extra(rod.phase==='caught'?'放流 / 继续':'按住抛竿 / 收线',null,true);
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);cast(true)};b.onlostpointercapture=()=>cast(false);
   extra('拟饵',()=>fishMenu());extra('收竿',stopFish)
  }else if(sea){
   if(sea.kind!=='pier'){
    extra('启 / 停',()=>{sea.go=!sea.go;sea.to=null},true);extra('视角',()=>sea.cam=!sea.cam);
    if(sea.race!=null){extra('过门',pilot);extra('计时',()=>raceBoard())}
    else extra('航线',seaMap)
   }
   if(sea.kind!=='sail')extra('钓鱼',()=>startFishing());else extra('换舷',()=>yaw=wrap(4.42-yaw));
   extra('靠岸',()=>launch('pier'));extra('回校',campusReturn)
  }else{
   if(carry){if(carry[2])extra('吃喝',bite,true);extra('收起',putAway)}
   if(near||seat)extra(seat?'起身':'坐下',()=>sitAt(),true);
   if(interior){
    extra('出门',campusReturn);
    if(loc==='coffee')extra('点单',()=>shop(stalls[interior.i===1?1:0]),true);
    if(loc==='books')extra('翻阅书架',()=>panel('西木札记',places.slice(0,8).map(p=>'<h3>'+p.name+'</h3><p>'+p.desc+'</p>').join('')));
    if(loc==='pool')extra('台球',poolMenu,true);
    if(loc==='bowling')extra('保龄球',()=>arcMenu('bowl'));
   }else if(door===9&&$('action').textContent.indexOf('进入')!==0)extra('进楼',()=>enterRoom(door));
   if(gesture)extra('结束动作',stopAct)
  }
 }
 if(rod)extraStatus(fishStatus());
 else if(sea&&sea.kind!=='pier')extraStatus(sea.race==null?(sea.speed*1.94).toFixed(1)+' kn · '+(sea.trim==null?'自动':Math.round(sea.trim*100)+'%'):'旗门 '+(sea.target+1)+' / '+courses[sea.race].length+'　'+sea.time.toFixed(1)+'s');
 else if(carry)extraStatus(carry[0]+(carry[2]?' · '+(saveData.bites?.[carry[0]]||3)+' 口':''))
}
// Indoor geometry and lighting are static. Preserve draws on idle frames.
let idleView='',lastPaint=0,lastMotion=0,poseBefore='';
function frame(t){
 const dt=Math.min(.07,(t-last)/1000);requestAnimationFrame(frame);
 if(sheet.open||$('info').open){last=t;if(game)game.draw(t);return}
 if(inHome||document.hidden&&lastPaint>0)return;

 // Limit static outdoor views, preserving immediate redraws on movement or setting changes.
 const pose=[x,z,yaw,pitch,zoom,air,mode,shot,seat?.x,interior?.i,interior?.wing,pref.light,pref.quality,pref.season,view.width,view.height,!!sea,carry?.[0]].join('/');
 const moving=pose!==poseBefore||held.size||trip||drag||stick||auto||sea||gesture||sprint||air||vy||rod;
 if(moving){lastMotion=t;poseBefore=pose}
 else if(!interior&&t-lastMotion>650&&t-lastPaint<(document.hasFocus()?(t-lastMotion>20000?166:66):400))return;
 const elapsed=Math.min(.42,(t-last)/1000);last=t;clock+=elapsed;
 if(busRide){transitFrame(dt);return}
 if(trip)tourTick(dt);else movement(dt);
 if(breeze)breeze.gain.value=sea ? sea.speed*.004+.029 : interior ? .005 : cycling() ? .025 : .011;
 eye.rotation.set(pitch,-yaw,0,'YXZ');
 eye.position.set(x,drone?drone.y:(interior?floorY():height(x,z)+landingRise(x,z))+air+(seat?1.19:mode==='low'?1.04:mode==='bike'?1.67:1.78),z);
 if(seat?.desk&&studyState.mode==='book'){
  const a=seat.facing*rad;
  eye.position.x+=Math.sin(a)*.411;eye.position.z-=Math.cos(a)*.411;
  eye.position.y=seat.top+.54
 }
 if(sea)bayView();
 if(gesture){
  let a=gesture.a,s=clock-gesture.t;
  a.position.set(x+Math.sin(yaw)*3.35+(gesture.i===3?Math.sin(s*5)*.6:0),height(x,z)+.1,z-Math.cos(yaw)*3.35);
  a.rotation.y=-yaw+(gesture.i===1?Math.sin(s*7)*.78:0);
  animatePerson(a,s,['wave','twist','up','walk'][gesture.i]);eye.rotation.x=-.22;
  if(s>6)stopAct()
 }
 cameraFollow(dt);
 sky.position.copy(eye.position);
 me.visible=!!drone&&!shot;if(drone){me.position.set(drone.x,height(drone.x,drone.z)+.1,drone.z);me.rotation.y=-drone.yaw}
 bars.visible=!trailCamera.visible&&mode==='bike'&&!shot&&!walkingBike()&&!sea&&!interior;pedal.visible=!trailCamera.visible&&mode==='low'&&!shot&&!walkingBike();
 const half=Math.tan(eye.fov*rad*.5)*.86;
 bars.scale.setScalar(Math.min(1,eye.aspect*half*1.49));bars.position.set(0,-.7*half,-.86);
 pedal.position.set(0,-half*.69,-.82);
 for(let i=0;i<2;i++)pedal.children[i].position.z=Math.sin(clock*6+i*PI)*.14;
 if(carry){hand.visible=!shot&&!trailCamera.visible;hand.position.set(Math.min(.28,half*eye.aspect*.52),-half*.44+Math.max(0,.26-(clock-(hand.userData.last??-3))),-.61)}
 if(!sea&&!interior){
  medallions.forEach((o,i)=>{if(o.visible){let p=hunts[i];o.rotation.y=Math.atan2(x-p.x,z-p.z)+.39*Math.sin(clock*2);o.position.y=height(p.x,p.z)+1.24+.105*Math.sin(clock*3.5)}});
  animatePlaces(t);
  for(let [a,u,v,b,c] of passers){
   let d=Math.hypot(b-u,c-v),k=clock*1.2/d+.46,s=Math.abs(k%2-1),ux=u+(b-u)*s,vz=v+(c-v)*s;
   const offset=Math.hypot(x-ux,z-vz);a.visible=offset<85&&offset>3.25;
   a.position.set(ux,height(ux,vz)+.1,vz);a.rotation.y=Math.atan2(b-u,c-v)+(k%2<1?PI:0);if(a.visible)animatePerson(a,clock)
  }
  for(let leaf of trees){
   const a=x-leaf.position.x,b=z-leaf.position.z;
   leaf.visible=a*a+b*b<(drone?295:178)**2;if(leaf.visible)leaf.rotation.y=Math.atan2(a,b)
  }
  if(Math.hypot(sx-x,sz-z)>43){
   sx=x;sz=z;sun.position.set(x+(pref.light?48:-48),[95,72,46,77][pref.light],z+(saveData.sunset?80:39));sun.target.position.set(x,11,z);renderer.shadowMap.needsUpdate=true
  }
 }
 if(eye.parent!==activeScene())activeScene().add(eye);
 const viewState=interior?[interior.i,interior.wing,x,z,air,yaw,pitch,trailCamera.visible,trailCamera.reach,pref.avatar,!!seat,zoom,shot,pref.light,pref.quality,view.width,view.height,carry?.[0]].join(':'):'';
 if(!interior||idleView!==viewState||t-lastPaint>(interior?.readers?(seat?.desk&&!trailCamera.visible?138:pref.quality?43:68):1200)||carry&&clock-hand.userData.last<.36){
  if(interior?.readers)interior.readers.tick(clock,eye.position);
  if(interior?.update)interior.update();
  renderer.render(activeScene(),eye);idleView=viewState;lastPaint=t
 }
 if(t-prev>100&&(!interior||t-lastPaint<135||t-prev>450)){
  $('help').textContent=sea?(rod?'空格抛竿 / 收线　·　L 拟饵　·　J 收竿':'W 前进　·　A / D 掌舵　·　G 导航　·　C 视角　·　T 换舷　·　Z / X 调帆'):interior?.i===1?'WASD 移动　·　点椅子自习　·　E 通行　·　M 楼层　·　C 视角　·　V 实拍':interior?'WASD 移动　·　X 坐下　·　M 楼层图　·　回车出门':matchMedia('(pointer:coarse)').matches?'左侧摇杆移动 · 滑动环顾 · 点小地图选地点':'WASD 移动　·　拖动环顾　·　Shift 加速　·　空格跳跃　·　1–5 出行　·　6 活动';
  if(!sea&&!interior)refresh();
  else{
   $('location').textContent=sea?'Marina del Rey':places[interior.i].name+' · '+(interior.level||(floorY()>4?'2F':'1F'));
   $('action').hidden=$('modeInfo').hidden=true;ctxAction=null;
   (sea?bayPlan:roomPlan)($('mini').getContext('2d'))
  }
  const dir=['N','NE','E','SE','S','SW','W','NW'],n=Math.round(yaw/(PI/4));
  $('bearing').innerHTML=[-1,0,1].map(i=>i===0?'<b>▾ '+dir[(n+i)&7]+'</b>':dir[(n+i)&7]).join('  · · ·  ');
  $('tagLayer').replaceChildren();
  if(pref.labels&&!shot&&!sea&&!interior&&!trip)for(let p of places){
   const d=dist(p,here());if(d>128||d<5)continue;
   const v=new T.Vector3(p.x,height(p.x,p.z)+5,p.z).project(eye);
   if(Math.abs(v.x)>.83||v.z>1||Math.abs(v.y)>.62)continue;
   const el=document.createElement('button');el.textContent=p.name;el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%';el.onclick=()=>openMap(p.i);$('tagLayer').append(el)
  }
  $('compareReal').hidden=!sourcePhotos[atBuilding()];updateExtras();prev=t
 }
}
function startTour(){
 if(inHome)beginPlay();leave();campusReturn();endRoute();trip={t:0,i:-1};
 document.body.classList.add('tour');$('tourBar').hidden=false;
 $('tourBar').innerHTML='<button id="exploreHere">在此漫游</button><span id="stopName"></span><button id="nextStop">下一站</button>';
 $('exploreHere').onclick=stopTour;$('nextStop').onclick=()=>trip.t=5
}
function stopTour(){trip=null;document.body.classList.remove('tour');$('tourBar').hidden=true}
function tourTick(dt){
 trip.t+=dt;
 if(trip.i<0||trip.t>=5){
  trip.i++;if(trip.i===6)return stopTour();
  trip.t=0;const i=[0,1,13,14,4,24][trip.i];
  courtView(i);trip.base=yaw;$('stopName').textContent=places[i].name
 }
 yaw=trip.base+.17*Math.sin(trip.t*.65-1.6)
}
function initial(){
 const src=new URL(location.href),q=src.searchParams;
 const i=+location.hash.slice(7)-1,mode=q.get('mode'),l=['morning','afternoon','sunset','night'].indexOf(q.get('light'));
 if(l>=0)pref.light=l;
 if(q.get('camera')==='third'){pref.followCam=true;syncPerspective()}
 const place=places.find(p=>tidy(p.name)===tidy(q.get('start')||''));
 const vista=places.find(p=>tidy(p.name)===tidy(q.get('view')||''));
 const custom=Number(Object.keys(photoStops).find(k=>tidy(photoStops[k][0])===tidy(q.get('view')||'')));
 if(places[i])travel(i);else if(custom)walkToView(custom);else if(vista)courtView(vista.i);else if(place)travel(place.i);else visit(0);
 lighting();vp();season();questHud();save();icons();
 if(q.get('game')==='study'&&q.has('seat')&&returnDesk(q.get('seat')))return;
 if(q.has('room')){
  const d=directory.find(p=>q.get('room').startsWith(p.name));if(d){relocate(d.x,d.z,d.a,d.b);notice(q.get('room'))}
 }else if(mode==='kayak'||mode==='sail')launch(mode);
 else if(q.get('game')==='bus'&&['U1','U2'].includes(q.get('line')))boardBus(busLines[q.get('line')==='U2'?1:0].stations[0]);
 else if(q.get('game')==='library'&&Object.hasOwn(powellStops,q.get('wing')))enterRoom(1,q.get('wing'));
 else if(q.has('game')&&events.some(e=>e[0]===q.get('game')))playEvent(events.findIndex(e=>e[0]===q.get('game')));
 else if(places[i]||place||vista||custom)rideMode(mode==='recumbent'?'low':mode==='bike'?'bike':'walk');
 else showHome()
}
window.addEventListener('resize',vp);window.addEventListener('hashchange',()=>{if(busRide){busRide.hold=1;alight()}if(shot)cam();if(sprint)clearSprint();stopTour();if(inHome)beginPlay();initial()});
initial();frame(0);
