const lures=['亮片','波爬','铅头钩','软虾','鱼形饵','羽毛钩'],species=['加州大比目鱼','斑点沙鲈','白海鲈','黄鳍石首鱼','太平洋鲭鱼','沙丁鱼','蓝鲈'];
const trips=['码头 · 亮片引鱼','西岸 · 水面扬竿','外港 · 沉底后钓起'];
let fishProps;
function fishMenu(start=false){
 panel('海湾钓鱼','<div class="note">朝涟漪长按抛竿，松开投出。出现「咬钩」时再按；收线时让张力保持在 25–80%，松手减压。</div>'+trips.map((n,i)=>item('flag',n,saveData.stages.includes(i)?'已完成 · 可重玩':'第 '+(i+1)+' 站','step="'+i+'"')).join('')+'<h3>自由钓鱼 · 选择拟饵</h3><div class="strip">'+lures.map((n,i)=>'<button class="alt '+((pref.lure||0)===i?'on':'')+'" bait="'+i+'">'+n+'</button>').join('')+'</div><h3>鱼获记录</h3><small>'+species.map(n=>n+' '+(saveData.log[n]?saveData.log[n]+' cm':'—')).join('　')+'</small><div class="row">'+(rod?button('收竿','rodOff'):'')+'</div>');
 buttons('step',i=>startFishing(i));buttons('bait',i=>{pref.lure=i;save();startFishing()});ops.rodOff=()=>{stopFish();leave()};bindOps()
}
function startFishing(i=null){
 if(i!=null||!sea||sea.kind==='sail')launch(i>0?'kayak':'pier');else leave();
 if(rod)stopFish();
 if(i>0)[,x,z]=harborStops[i];
 sea.cam=false;sea.to=null;sea.go=false;sea.speed=0;
 if(!fishProps){
  const a=group(eye,.32,-.31,-.49);cyl(a,0x784329,0,0,0,.06,.33,.06);cyl(a,0x343536,0,.79,0,.018,1.42,.018);orb(a,0xe2b349,0,.23,0,.087,.113,.104);
  const bob=orb(harbor.scene,0xff6633,0,0,0,.18,.32,.18),line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xfdfae8,transparent:true,opacity:.75}));harbor.scene.add(line);
  const ring=piece(harbor.scene,0xb4ffff,0,.12,0,1,1,1,new T.RingGeometry(1.07,1.14,42));ring.rotation.x=-PI/2;
  const fish=group(eye,0,-.16,-.95);orb(fish,0xb2b696,0,0,0,.57,.16,.12);orb(fish,0x557366,0,.047,0,.53,.094,.115);
  orb(fish,0x102432,-.213,.021,.046,.022,.022,.022);orb(fish,0x61755e,.286,0,0,.068,.151,.038);
  fishProps={a,bob,line,ring,fish}
 }
 rod={stage:i,bait:i??pref.lure??0,phase:'ready',power:0,t:0,held:false,show:true};
 Object.values(fishProps).forEach(a=>a.visible=false);yaw=0;pitch=-.16;
 fishProps.a.visible=fishProps.ring.visible=true;fishProps.ring.position.set(x,.14,z-18);updateExtras()
}
function stopFish(){if(fishProps)Object.values(fishProps).forEach(a=>a.visible=false);rod=null}
function cast(down){
 let a=rod;if(!a||a.held===down)return;a.held=down;
 if(down){
  if(a.phase==='ready'){a.phase='power';a.power=0;a.t=0}
  else if(a.phase==='strike'){a.phase='reel';a.strain=32;fx(360)}
  else if(a.phase==='caught')releaseFish()
 }else if(a.phase==='power'){
  a.phase='cast';a.t=0;a.len=4+26*a.power;a.dx=Math.sin(yaw);a.dz=-Math.cos(yaw);a.offset=Math.hypot(x+a.dx*a.len-fishProps.ring.position.x,z+a.dz*a.len-fishProps.ring.position.z);fx(385)
 }
}
function releaseFish(){
 const i=rod.stage;if(i!=null&&i<2)return startFishing(i+1);
 startFishing()
}
function fishingTick(dt){
 const r=rod,{bob,ring,line,a,fish}=fishProps;r.t+=dt;
 ring.scale.setScalar(.91+.16*Math.sin(clock*3));
 const fail=n=>{notice(n);r.phase='ready';r.power=0};
 if(r.phase==='power')r.power=.5-.5*Math.cos(r.t*2.4);
 a.rotation.x=-1.21+r.power*.34+(r.phase==='reel'?r.strain*.004:0);
 a.rotation.z=.15;
 if(r.phase==='cast'&&r.t>.7){r.phase='wait';r.t=0;fx(300,.25,.07,55)}
 if(r.phase==='wait'&&r.t>(r.bait===2?3.6:1.8)+Math.min(4,r.offset*.19)){
  r.phase='strike';r.t=0;fx(910,.35);if(r.stage===0)completeStop(0)
 }
 if(r.phase==='strike'&&r.t>2.45)fail('鱼跑掉了，再抛一次');
 if(r.phase==='reel'){
  if(r.stage===1)completeStop(1);
  r.strain+=dt*(r.held?38+12*Math.sin(5*r.t):-42);
  if(r.held&&r.strain>18&&r.strain<84)r.len-=dt*6;
  if(r.strain>100||r.strain<-15)fail(r.strain>100?'断线了 · 记得松手':'鱼脱钩了');
  if(r.len<1){
   r.phase='caught';r.species=species[(Math.floor(Math.random()*3)+r.bait)%7];r.size=Math.round(16+Math.random()*44+Math.max(0,13-r.offset));
   saveData.log[r.species]=Math.max(r.size,saveData.log[r.species]||0);saveData.coins+=5;save();fx(740,.28);if(r.stage===2)completeStop(2)
  }
 }
 fish.visible=r.phase==='caught'&&r.show;a.visible=r.phase!=='caught';
 bob.visible=line.visible=['cast','wait','strike','reel'].includes(r.phase);
 if(bob.visible){
  let t=r.phase==='cast'?Math.min(1,r.t/.7):1;
  bob.position.set(x+r.len*t*r.dx,Math.sin(t*PI)*3.4+.19+Math.cos(clock*6)*.074,z+r.len*t*r.dz);
  const p=a.localToWorld(new T.Vector3(0,1.5,0));
  line.geometry.setFromPoints([p,bob.position]);line.frustumCulled=false
 }
}
function completeStop(i){
 if(saveData.stages.includes(i))return;saveData.stages.push(i);save();notice('挑战达成 · '+trips[i])
}
function fishStatus(){
 let a=rod;return ({ready:'对准水纹 · 按住抛竿',power:'力度 '+Math.round(a.power*100)+'%',cast:'抛投中',wait:a.bait===2&&a.t<3?'正在下沉…':'等待咬钩…',strike:'咬钩！现在按下',reel:'张力 '+Math.floor(a.strain||0)+'% · '+Math.ceil(a.len||0)+' m'+(a.strain>76?' 松手！':' 收线'),caught:a.species+' '+a.size+' cm'})[a.phase]
}
