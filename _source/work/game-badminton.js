// A single-player rally at Pardee Gym. x across court, +z toward the player.
const shuttleStyles=[
 {label:'高远',code:'J',depth:5.89,arc:4.22,time:1.96},
 {label:'吊球',code:'K',depth:1.56,arc:1.98,time:1.46},
 {label:'扣杀',code:'L',depth:4.56,arc:.94,time:.91}
];
let shuttleMatch=null,woodenCourt=null;
function makeRally(level=1,limit=11){
 const person=(z)=>({x:0,z,swing:0,hand:1,step:0});
 return {level,limit,score:[0,0],side:0,phase:'ready',players:[person(3.95),person(-3.95)],aim:0,deep:0,held:new Set(),shot:null,flight:null,streak:0,longest:0,clock:0,last:0,hint:'按 J 发球，或轻点高远',cool:0,press:null,paused:false,over:false}
}
function shuttlePos(f,u){
 // Air resistance slows horizontal travel toward the landing point.
 const q=u*(1.32-.32*u);
 return {x:f.x+(f.tx-f.x)*q,z:f.z+(f.tz-f.z)*q,y:f.h*(1-u)+4*f.arc*u*(1-u)+.029}
}
function shuttleStroke(m,who,kind,power=1){
 const side=who?-1:1,p=m.players[who],other=m.players[1-who];
 const service=m.phase==='ready',s=shuttleStyles[service?0:kind];
 const spread=who?[.83,.48,.32][m.level]:.12+(1-power)*.57;
 const target=who?(m.level===2&&Math.abs(other.x)>.28?-Math.sign(other.x):Math.random()<.5?-1:1)*(.78+.236*m.level+Math.random()*1.27):m.aim*2.183;
 let tx=target+spread*(Math.random()*2-1);
 if(service)tx=who?-.87:Math.abs(m.aim)>.1?m.aim*1.87:.87;
 const z=service?p.z:m.ball.z,x=service?p.x:m.ball.x;
 const h=service?1.016:Math.min(2.64,Math.max(.542,m.ball.y));
 const aimD=who?Math.random()*.92-.46:m.deep;
 const tz=-side*(s.depth+aimD*.644+(1-power)*.41),arc=s.arc+(service?.36:0);
 const time=s.time*(who?[1.27,1.06,.955][m.level]:1+(1-power)*.31);
 const f={x,z,h,tx,tz,arc,time,kind:service?0:kind,who,t:0};
 const b=4*arc-h;
 f.meet=clamp((b+Math.sqrt(Math.max(0,b*b-16*arc*(1.718-h))))/(8*arc),.5,.95);
 const cross=z/(z-tz);
 f.cross=(1.32-Math.sqrt(1.32**2-1.28*cross))/.64;
 f.meet=Math.max(f.meet,f.cross+.083);
 f.contact=shuttlePos(f,f.meet);
 f.net=shuttlePos(f,f.cross).y<1.536;
 f.react=who?0:[.336,.219,.117][m.level];
 f.botShot=m.level===0?0:Math.random()<.42?0:Math.random()<.54?1:2;
 const armed=who===1&&m.buffered!=null?m.buffered:null;
 m.buffered=null;m.flight=f;m.phase='play';m.shot=null;
 if(!who)m.press=null;
 if(armed!=null)m.shot={kind:armed,quality:.43};m.ball=shuttlePos(f,0);
 m.streak++;m.longest=Math.max(m.longest,m.streak);
 p.hand=x<p.x?-1:1;p.swing=.363;
 m.hint=armed!=null?'预备 · '+shuttleStyles[armed].label:who?'看准时机，选择回球':'对手接球中'
}
function shuttlePoint(m,winner,why){
 m.score[winner]++;m.side=winner;m.cool=1.55;m.press=m.shot=m.buffered=null;m.phase='point';
 m.hint=(winner?'对方得分':'你得分了')+' · '+why;
 const high=Math.max(...m.score);
 if(high>=m.limit&&(Math.abs(m.score[0]-m.score[1])>=2||high>=m.limit+9)){
  m.over=true;m.phase='end';m.hint=(winner?'比赛结束':'你赢了')+' · 最长 '+m.longest+' 拍'
 }
}
function shuttleRelease(m,kind){
 if(m.paused||m.over||m.phase==='point')return;
 if(m.phase==='ready'){shuttleStroke(m,m.side,0);return}
 if(m.shot)return;
 if(m.flight.who===0){
  if(m.flight.meet*m.flight.time-m.flight.t<.51){m.buffered=kind;m.hint='预备 · '+shuttleStyles[kind].label}
  else m.hint='等对手挥拍后再回球';
  return
 }
 const f=m.flight,until=f.meet*f.time-f.t;
 m.shot={kind,quality:clamp(1-Math.abs(until-.104)*.84,.17,1)};
 m.hint=shuttleStyles[kind].label+(until>.48?' · 提早准备':until>-.079?' · 节奏很好':' · 稍晚')
}

function tickShuttle(m,dt){
 if(m.over||m.paused)return;
 m.clock+=dt;
 const down=k=>Number(m.held.has(k));
 const lateral=down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft');
 const longitudinal=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown');
 if(lateral)m.aim=clamp(m.aim+lateral*dt*2.6,-1,1);
 if(longitudinal)m.deep=clamp(m.deep+longitudinal*dt*2.6,-1,1);
 for(let p of m.players)p.swing=Math.max(0,p.swing-dt);
 if(m.phase==='point'){
  m.cool-=dt;if(m.cool>0)return;
  m.phase='ready';m.streak=0;
  for(let [j,p]of m.players.entries()){p.x=0;p.z=(j?-1:1)*3.95}
  m.hint=m.side?'对手发球 · 预备':'你的发球 · J 或点高远';
  m.cool=.935
 }
 if(m.phase==='ready'){
  const p=m.players[m.side];m.ball={x:p.x+.215,y:1.08,z:p.z};
  if(m.side&&(m.cool-=dt)<0)shuttleStroke(m,1,0);
  return
 }
 const f=m.flight,r=1-f.who,p=m.players[r];
 f.t+=dt;
 const u=Math.min(1,f.t/f.time);
 m.ball=shuttlePos(f,u);
 if(f.net&&u>=f.cross)return shuttlePoint(m,r,'触网未过');
 const out=Math.abs(f.tx)>2.616||Math.abs(f.tz)>6.733;
 function advance(p,tx,tz,speed){
  const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  if(d<.046)return;
  const next=Math.min(d,speed*dt);
  p.x+=dx*next/d;p.z+=dz*next/d;p.step+=next*4
 }
 if(f.t>f.react){
  const target=f.contact;
  const fatigue=1/(1+Math.max(0,m.streak-5)*.046);
  const pace=(r?[2.285,3.33,3.99][m.level]:[5.22,4.38,3.84][m.level])*fatigue;
  advance(p,target.x-.256*Math.sign(target.x),target.z+(r?-.31:.31),pace);
 }
 advance(m.players[f.who],0,f.who?-3.77:3.77,1.426);
 if(u>=f.meet&&!out&&m.ball.y>.275&&(r||m.shot)){
  const reach=Math.hypot(p.x-m.ball.x,p.z-m.ball.z);
  if(reach<(r?[.935,1.09,1.206][m.level]:1.36)){
   const kind=r?f.botShot:m.shot.kind;
   const power=r?.92:m.shot.quality;
   shuttleStroke(m,r,kind,power);return
  }
 }
 if(u===1)shuttlePoint(m,out?r:f.who,out?'出界':f.who&&!m.shot?'错过击球':'落地')
}

function buildPardee(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.08,85),root=group(scene);
 const bounce=new T.HemisphereLight(0xfffaf0,0xe4edf4,1.72);
 const side=new T.DirectionalLight(0xfff4e7,1.04);side.position.set(3,9,-4);scene.add(bounce,side);
 scene.background=new T.Color(0x283b53);scene.fog=new T.FogExp2(0x44617d,.012);
 const blue=lit(null,0x204e79),cream=lit(null,0xe0e0d3),trim=lit(null,0x818c91),bright=new T.MeshBasicMaterial({color:0xfffae8});
 const floor=canvas(1536,2048),g=floor.getContext('2d');
 // Maple parquet and continuous singles / doubles markings, expressed in metres.
 g.fillStyle='#c89d64';g.fillRect(0,0,1536,2048);
 for(let i=0;i<120;i++){
  let y=-100*((i*31)%4);
  for(let j=0;y<2100;j++){
   const d=175+(j*29+i*53)%134;
   g.fillStyle='hsl('+(31+(i*91+j*17)%7)+' 46% '+(58+(i*83+j*41)%10)+'%)';
   g.fillRect(i*13,y,12.46,d-.74);
   for(let k=0;k<7;k++){
    g.fillStyle=k%2?'#a663242b':'#ffefc12b';g.fillRect(i*13+k*1.87,y+(j*37+k*31)%71,.72,d*.61)
   }
   y+=d
  }
 }
 g.save();g.translate(768,1024);g.scale(102.4,102.4);
 g.fillStyle='#166654';g.fillRect(-3.505,-7.21,7.01,14.42);
 for(let j=-7;j<=7;j++){
  g.fillStyle=j%2?'#13334516':'#a6d5b309';
  g.fillRect(-3.5,j-.207,7,.998)
 }
 g.strokeStyle='#fffae8';g.lineWidth=.047;
 g.strokeRect(-3.05,-6.7,6.1,13.4);
 g.strokeRect(-2.59,-6.7,5.18,13.4);
 for(let s of [-1,1]){
  g.beginPath();g.moveTo(-3.05,1.98*s);g.lineTo(3.05,1.98*s);g.moveTo(0,1.98*s);g.lineTo(0,6.7*s);
  g.moveTo(-3.05,5.94*s);g.lineTo(3.05,5.94*s);g.stroke()
 }
 g.restore();
 const parquet=lit(null,0xfffcf8);parquet.map=texture(floor);parquet.roughness=.57;
 detailPlane(root,parquet,0,0,0,15,20,-PI/2);
 detailPlane(root,lit('pwDeskTop',0xe5bb84,8,2),0,-.009,14,25,8,-PI/2);
 for(let s of [-1,1]){
  piece(root,cream,s*7.49,4.55,0,.22,9.1,22);if(s<0)piece(root,cream,0,4.55,10*s,15,9.1,.226);
  piece(root,blue,s*7.339,1.161,0,.148,2.322,19.962);
  if(s<0)piece(root,blue,0,1.164,9.828*s,14.88,2.328,.167);
  if(s<0)for(let j=-7;j<=7;j++)piece(root,0x1e405f,j,.997,9.727*s,.97,1.994,.06);
  for(let j=-4;j<=4;j++){
   piece(root,trim,s*7.31,5.36,j*2.282,.188,6.266,.178);
   piece(root,0x1e405f,s*7.208,1.033,j*2.184,.066,2.066,2.139)
  }
  piece(root,0xe6b64a,s*7.21,2.31,0,.077,.074,20);
  for(let j=-3;j<=3;j++){
   piece(root,0x4c7391,s*7.36,6.416,2.57*j,.09,2.12,2.493);
   piece(root,0xbac6c4,s*7.279,6.396,2.57*j,.105,.088,2.49);
   piece(root,bright,3.44*s,7.72,2.6*j,2.217,.063,.41)
  }
  for(let i=0;i<4;i++){
   const z=-6.313+i*4.22;
   piece(root,0xcf9f62,6.27*s,.514,z,.681,.132,3.713);
   for(let v of [-1.33,1.33])piece(root,0x263547,6.27*s,.247,z+v,.527,.495,.086)
  }
  cyl(root,0x18314b,3.09*s,.807,0,.103,1.614,.103);
  cyl(root,blue,3.09*s,.088,0,.45,.177,.45)
 }
 piece(root,0xd5d4ca,0,9.11,0,15,.2,20);
 for(let u of [-5.458,5.458]){
  piece(root,0x15293b,u,1.179,-9.602,1.993,2.358,.109);
  for(let side of [-1,1]){
   piece(root,0x275477,u+side*.476,1.166,-9.532,.915,2.241,.049);
   piece(root,0x8aafbc,u+side*.476,1.677,-9.494,.635,.787,.042);
   piece(root,rimPaint,u+side*.476,1.034,-9.461,.73,.066,.081)
  }
  placard(root,'EXIT',u,2.59,-9.521,.752,.329,'#2b5945','#edfbeb',135)
 }
 for(let s of [-1,1])for(let j of [-4.52,2.02]){
  const o=group(root,s*7.118,0,j);o.rotation.y=-s*PI/2;
  piece(o,blue,0,3.617,0,4.808,1.729,.068);
  placard(o,'B R U I N S',0,3.667,.064,4.251,1.16,'#204e79','#f4c955',94);
  piece(o,0xdee6e9,0,2.794,.052,4.814,.069,.066)
 }
 for(let j=-4;j<=4;j++)piece(root,trim,0,8.164,2.37*j,15,.31,.173);
 placard(root,'P A R D E E    G Y M',0,4.353,-9.833,8.64,1.244,'#153b60','#ffda61',47);
 placard(root,'W E S T W O O D      /      L O S   A N G E L E S',0,3.339,-9.813,8.607,.768,'#153b60','#f8f4df',20);
 for(let u of [-5.68,5.68]){
  piece(root,blue,u,4.153,-9.84,1.274,2.566,.042);
  placard(root,'UCLA',u,4.53,-9.79,1.195,.695,'#204e79','#fffbe7',170);
  piece(root,0xf1c55c,u,3.258,-9.785,1.214,.156,.067)
 }
 const thread=canvas(256,128),net=thread.getContext('2d');
 net.strokeStyle='rgba(24,38,43,.68)';net.lineWidth=1.83;
 for(let j=0;j<=16;j++){
  net.beginPath();net.moveTo(j*16,0);net.lineTo(j*16,128);net.moveTo(0,j*16);net.lineTo(256,j*16);net.stroke()
 }
 const strands=simple(texture(thread));strands.map.repeat.set(8,2);strands.transparent=true;strands.depthWrite=false;
 detailPlane(root,strands,0,1.14,0,6.143,.766);
 piece(root,bright,0,1.524,0,6.189,.058,.046);piece(root,0x283748,0,.754,0,6.152,.025,.021);
 bakeDetails(root);
 const shuttle=group(scene),skirt=new T.CylinderGeometry(.084,.023,.174,12,1,true);
 piece(shuttle,bright,0,.091,0,1,1,1,skirt);orb(shuttle,0xe8c177,0,-.02,0,.089,.088,.089);
 const ring=(color,r,d)=>{let o=piece(scene,new T.MeshBasicMaterial({color,side:T.DoubleSide}),0,.012,0,1,1,1,new T.RingGeometry(r-d,r,48));o.rotation.x=-PI/2;return o};
 const landing=ring(0xffe487,.397,.061),aim=ring(0xfffcde,.265,.042),outer=ring(0x59d7ec,.5,.035);
 const targetMat=new T.MeshBasicMaterial({color:0x112619,transparent:true,opacity:.33});
 const shadow=piece(scene,targetMat,0,.016,0,1,1,1,new T.CircleGeometry(.109,24));shadow.rotation.x=-PI/2;
 const team=[0,1].map(i=>{
  const athlete=makeWalker();
  const body=lit(null,i?0xd06444:0x428fce),grip=group(athlete.arms[1].elbow,0,-.298,0);
  athlete.root.traverse(o=>{if(o.material===coatPaint)o.material=body});
  athlete.pack.visible=athlete.bike.visible=false;athlete.root.rotation.y=i?PI:0;
  cyl(grip,0x181d29,0,-.138,-.015,.042,.318,.042);
  cyl(grip,rimPaint,0,-.32,-.015,.018,.19,.018);
  piece(grip,i?0xfcf2cd:0xffd24b,0,-.546,-.01,1,1.324,1,new T.TorusGeometry(.124,.013,7,32));
  detailPlane(grip,strands,0,-.54,0,.215,.247);scene.add(athlete.root);
  return {...athlete,grip}
 });
 return {scene,cam,team,landing,aim,outer,shadow,shuttle}
}

function shuttleMenu(){
 const resume=shuttleMatch&&!shuttleMatch.over;
 panel('羽毛球 · Pardee Gym','<div class="birdieCover" style="--shot:url('+texData.woodOriginal+')"><small>JOHN WOODEN CENTER</small><b>Westwood Singles</b></div><p>你是蓝方，自动跑位。瞄准空当，在来球的两个光圈重合时按下击球键，或按住提前准备、重合时松开。</p><div class="row between"><label>对手 <select id="skill"><option>入门</option><option selected>标准</option><option>挑战</option></select></label><label>赛制 <select id="targetScore"><option>7</option><option>11</option><option>15</option><option>21</option></select> 分</label></div><p><b>J</b> 打高远　 <b>K</b> 轻吊　 <b>L</b> 扣杀<br>方向键或点对方半场瞄准。Esc 暂停。</p><div class="row">'+(resume?'<button class="gold" id="resumeShuttle">继续比赛</button>':'')+'<button class="'+(resume?'alt':'gold')+'" id="rallyStart">新比赛</button><button class="alt" id="rallyFeed">自由练球</button><button class="alt" id="rallyWalk">步行到球馆</button></div><p>个人最长回合：'+(saveData.stats.badRally||0)+' 拍   ·   胜场：'+(saveData.stats.badWin||0)+'</p>');
 $('rallyStart').onclick=()=>launchShuttle(makeRally($('skill').selectedIndex,+$('targetScore').value));
 $('rallyFeed').onclick=()=>launchShuttle(makeRally(0,Infinity));
 $('rallyWalk').onclick=()=>guideTo(places[8],true);
 if(resume)$('resumeShuttle').onclick=()=>launchShuttle(shuttleMatch)
}

function renderShuttle(m){
 const {team,scene,cam,shuttle,shadow,landing,aim,outer}=woodenCourt;
 const ratio=innerWidth/innerHeight;
 cam.fov=clamp(43/Math.min(1,ratio*1.16),42,73);
 cam.aspect=ratio;cam.updateProjectionMatrix();
 cam.position.set(m.players[0].x*.184,6.22,ratio<.89?16.94:14.875);cam.lookAt(0,1.152,.55);
 const f=m.flight,b=m.ball,live=m.phase==='play';
 if(!b)return;
 for(let i=0;i<2;i++){
  const p=m.players[i],a=team[i],sw=Math.sin(PI*clamp(p.swing/.363,0,1)),stride=Math.sin(p.step);
  a.root.position.set(p.x,0,p.z);
  a.hips.position.y=.868+.056*sw+.029*Math.abs(stride);
  a.chest.rotation.set(-.18+.15*sw,sw*.331,.081*p.x);
  a.head.rotation.x=.11+Math.atan2(b.y-1.66,Math.max(1,Math.abs(b.z-p.z)))*.592;
  a.arms[0].upper.rotation.set(.237+.486*sw,0,-.58);
  a.arms[1].upper.rotation.set(.306+2.02*sw,.05,.818-sw*.213);
  a.arms[1].elbow.rotation.set(.631-.38*sw,.2,.053);
  a.grip.rotation.set(.818-.49*sw,-.24,1.22-.59*sw);
  for(let j=0;j<2;j++){
   const l=a.legs[j],s=j===0?-1:1;
   l.thigh.rotation.set(.21+.41*stride*s,0,.285*s);l.shin.rotation.x=-.349;
   l.shoe.rotation.x=.14-.41*stride*s
  }
 }
 shuttle.position.set(b.x,b.y,b.z);
 shuttle.rotation.x=live?(f.who?-1:1)*(.46+Math.sin(Math.PI*f.t/f.time)*1.4):0;
 shadow.position.set(b.x,.024,b.z);
 const incoming=live&&f.who===1;
 landing.visible=outer.visible=incoming;
 let time=0;
 if(incoming){
  time=f.meet*f.time-f.t;
  landing.position.set(f.contact.x,.022,f.contact.z);
  outer.position.copy(landing.position);outer.position.y=.031;
  outer.scale.setScalar(.795+clamp(time-.06,-.18,1.15)*1.083);
  outer.material.color.setHex(time<.29?0xffd761:0xb5eeff)
 }
 aim.position.set(m.aim*2.183,.023,-(shuttleStyles[m.press??m.shot?.kind??0].depth+.644*m.deep));
 $('shuttleBand').style.setProperty('--remaining',incoming?(100*clamp(1-time/1.44,0,1))+'%':'0%');
 $('shuttleBand').classList.toggle('inTime',incoming&&time<.326);
 const status=m.paused?'已暂停':m.hint;
 if($('rallyHint').textContent!==status)$('rallyHint').textContent=status;
 $('rallyScore').textContent=m.score[0]+'　:　'+m.score[1];
 $('rallyCount').textContent=m.streak+' 拍　/　最长 '+m.longest;
 renderer.render(scene,cam)
}
function launchShuttle(m){
 if(inHome)beginPlay();
 if(trip)stopTour();
 if(shot)cam();
 if(sprint)clearSprint();
 travel(8);setMode('walk');endRoute();shuttleMatch=m;m.paused=false;m.held.clear();m.last=0;m.press=null;
 woodenCourt??=buildPardee();
 const title=m.limit===Infinity?'自由练习':['入门','标准','挑战'][m.level]+' · '+m.limit+' 分制';
 panel('Pardee Gym','<section id="rallyBox" aria-label="Pardee Gym 单打"><div class="courtHeading"><b>PARDEE GYM</b><span>'+title+'</span></div><div class="courtScore"><b>你</b><strong id="rallyScore"></strong><b>电脑</b><small id="rallyCount"></small></div><button id="pauseShuttle">暂停</button><div id="shuttleBand"><output id="rallyHint"></output><div class="rallyMeter"></div></div><div id="courtInputs"><div id="aimShots"><button aim="-1" aria-label="瞄准左侧">↖</button><button aim="0" aria-label="瞄准中路">↑</button><button aim="1" aria-label="瞄准右侧">↗</button></div><div id="returnShots">'+shuttleStyles.map((v,i)=>'<button strike="'+i+'"><small>'+v.code+'</small>'+v.label+'</button>').join('')+'</div></div><section id="courtWait" hidden><div><strong id="courtResult"></strong><p id="courtDetails"></p><button class="gold" id="keepRally">继续</button><button class="alt" id="newRally">重新开始</button><button class="alt" id="rallyExit">退出球馆</button></div></section></section>',true);
 const pause=()=>{
  if(m.over)return;
  m.paused=!m.paused;m.held.clear();m.press=null;m.last=0;
  $('courtWait').hidden=!m.paused;$('keepRally').hidden=false;
  $('courtResult').textContent='暂停比赛';$('courtDetails').textContent='按方向键瞄准，按 J、K、L 或点下方按钮回球。'
 };
 const keys=['KeyJ','KeyK','KeyL'];
 function press(i){
  if(m.paused||m.over)return;
  if(m.phase==='ready'){shuttleRelease(m,i);return}
  if(m.phase==='play'&&!m.shot){m.press=i;m.hint=shuttleStyles[i].label+' · 等光圈重叠松开'}
 }
 function releaseShot(i){
  if(m.press===i){shuttleRelease(m,i);m.press=null}
 }
 function key(e){
  const k=e.code;
  if(k==='Escape'){if(e.type==='keydown'&&!e.repeat){e.preventDefault();if(m.over)leave();else pause()}return}
  if(m.paused||m.over)return;
  if(!/^(Key[WASDJKL]|Arrow|Space)/.test(k))return;
  e.preventDefault();
  const i=k==='Space'?0:keys.indexOf(k);
  if(e.type==='keyup'){m.held.delete(k);if(i>=0)releaseShot(i);return}
  if(!e.repeat){m.held.add(k);if(i>=0)press(i)}
 }
 binds('aim',u=>m.aim=Number(u));
 for(let node of body.querySelectorAll('[strike]')){
  const i=+node.getAttribute('strike');
  node.onpointerdown=e=>{node.setPointerCapture(e.pointerId);press(i)};
  node.onlostpointercapture=()=>releaseShot(i);
  node.onclick=e=>{if(e.detail===0){press(i);releaseShot(i)}};
 }
 $('rallyBox').onpointerdown=e=>{
  if(e.target!==$('rallyBox')||m.paused||m.over)return;
  const ray=new T.Raycaster();
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},woodenCourt.cam);
  const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
  if(p&&p.z<.8){m.aim=clamp(p.x/2.18,-1,1);m.deep=clamp((-p.z-3.93)/2.5,-1,1)}
 };
 $('pauseShuttle').onclick=$('keepRally').onclick=pause;
 $('newRally').onclick=()=>launchShuttle(makeRally(m.level,m.limit));$('rallyExit').onclick=leave;
 function draw(t){
  if(m.paused||m.over)return;
  if(document.hidden){pause();return}
  const before=m.phase;
  let dt=m.last?clamp((t-m.last)/1000,0,.127):.01;m.last=t;
  while(dt>0){const h=Math.min(.0167,dt);tickShuttle(m,h);dt-=h}
  if(m.phase==='end'){
   if(m.score[0]>m.score[1]){saveData.stats.badWin=(saveData.stats.badWin||0)+1;saveData.coins+=5}
   $('courtWait').hidden=false;$('keepRally').hidden=true;
   $('courtResult').textContent=m.score[0]>m.score[1]?'获胜 · +5 金币':'比赛结束';
   $('courtDetails').textContent=m.score.join(' : ')+'　/　最长回合 '+m.longest+' 拍'
  }
  if((m.phase==='point'||m.over)&&before!==m.phase){
   saveData.stats.badRally=Math.max(saveData.stats.badRally||0,m.longest);save()
  }
  renderShuttle(m)
 }
 game={draw,key,pause}
}
