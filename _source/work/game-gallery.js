const nearHoop=()=>[8,17].some(i=>dist(here(),places[i])<9);
const thumbnails=new Map();
const courtFrames={
 0:[5.5,27.4,0,13.8],1:[5.61,-9.8,180,14.5],13:[95,8,184,12.45],14:[89,6,5,13.6],
 6:[-88,-24,11,13],12:[-43,138,178,12],15:[-173,19,180,13],10:[-117,143,180,16],8:[-225,132,-51,10],9:[-193,130,180,22],
 24:[-14,6,279,5],4:[-15,24,24,14],5:[-149,7,89,9],7:[-170,-5,0,11],11:[-133,143,90,3]
};
function courtView(i){
 if(!courtFrames[i])return travel(i);
 chosen=i<=1?i:-1;selected=i;relocate(...courtFrames[i]);if(i<2)chosen=i
}
// Photo locations share navigation and camera controls, but never mint passport entries.
const photoStops={
 163:['Powell West','图书馆西山墙',-49.5,43,106,17,'hillRef','UCLA Semel Institute · 远景对照'],
 164:['Powell Gable','图书馆檐口',4.7,20.5,178,43,'eaveRef','Hon Hoang · UCLA Alumni'],
 165:['Engineering V','工程五号楼',-141,254,190,14,'fifthRef','UCLA Capital Programs'],
 166:['Semel Institute','塞梅尔研究所',-259,735,85,17,'semelRef','UCLA Health · 2021.05.18'],
 167:['Faculty Club','教职工俱乐部',244,217,66,5,'facultyRef','UCLA Facilities'],
 168:['UCLA Police Station','校警楼',-258,548,271,6.5,'safetyRef','UCLA Capital Programs'],
 169:['South Campus Cogeneration','南区能源站',-332,591,337,22,'powerRef','UCLA Capital Programs'],
 170:['Parking 8','八号停车楼',-293,395,164,6,'eighthRef','ASUCLA'],
 171:['CHS South Tower','健康科学中心南楼',-104,792,11,14,'chsRef','UCLA Capital Programs'],
 172:['Young Library Entrance','研究图书馆入口',68,-249,0,19,'glowYrlRef','UCLA Capital Programs'],
 154:['Anderson Courtyard','商学院圆庭',-120,-180,-133,14,'courtyardView','UCLA Anderson'],
 155:['Cornell Hall','康奈尔厅',-139,-168,48,17,'cornView','UCLA Anderson'],
 156:['Marion Anderson Hall','安德森大厅',-69,-142,3,11,'briskinView','UCLA Anderson'],
 157:['La Kretz Garden Pavilion','植物园展亭',78,625,-46,6,'gardenView','Reed · UCLA Life Sciences'],
 158:['Public Affairs Building','公共事务楼',240,-283,90,17,'publicView','UCLA Luskin'],
 159:['Ostin Music Center B','奥斯汀音乐中心 B',159,264,12,9,'musicView','UCLA Music'],
 160:['Orthopaedic Hospital Research Center','骨科研究楼',70,591,0,21,'researchView','Bielski'],
 161:['Powell Entrance','图书馆门楼',16,17,207,24,'powellGateRef','ASUCLA'],
 162:['Kaplan Entrance','卡普兰门廊',102,26,178,16,'kaplanGateRef','UCLA College'],
 140:['Campbell Hall','坎贝尔楼',79,-119,1,14,'campVisit','UCLA AAP'],
 141:['J.D. Morgan Center','摩根中心',-281,125,183,10,'morganVisit','UCLA Athletics'],
 142:['Mo Ostin Basketball Center','篮球训练馆',-554,266,197,10,'moVisit','UCLA Athletics'],
 143:['Wasserman Football Center','橄榄球中心',-432,319,270,6.4,'wassVisit','UCLA Athletics'],
 144:['Pritzker Hall','普利兹克楼',130,253,165,27,'pritzVisit','UCLA Newsroom'],
 145:['Ashe Center','学生健康中心',-236,132,0,15,'ashRef','UCLA Student Health'],
 147:['Physics & Astronomy','物理与天文楼',55.8,122.8,180,19.5,'paOriginal','Ben Caffey'],
 148:['Collins Center','科林斯中心',-182,-101,-29,14,'collinsRef','Bielski'],
 149:['Wooden West','伍登西馆',-341,147,0,21,'woodWestRef','Bielski'],
 150:['Gonda Center','贡达中心',-226,487,184,23,'gondaRef','Bielski'],
 151:['Strathmore Building','斯特拉斯莫尔楼',-245,451,-86,13,'strathRef','Bielski'],
 152:['California NanoSystems Institute','纳米科学研究所',-69,421,180,36,'cnsiRef','Bielski'],
 153:['Neuroscience Research Building','神经科学研究楼',-109,498,173,31,'neuroRef','Bielski'],
 146:['School of Dentistry','牙科学院',13,634,181,22,'dentalVisit','UCLA Dentistry']
};
let activeStop=-1;
function walkToView(i){
 const spot=photoStops[i];
 if(!spot)return courtFrames[i]?courtView(i):i<4?visit(i):travel(i);
 chosen=-1;relocate(...spot.slice(2,6));activeStop=i;selected=places.reduce((a,b)=>dist(here(),a)<dist(here(),b)?a:b).i
}
function framedLocation(){
 if(activeStop<0)return null;
 const [name,cn,u,v,a]=photoStops[activeStop];
 return Math.hypot(x-u,z-v)<8&&Math.cos(yaw-a*rad)>.45?name:null
}
const previewOrder=[1, 0, 40, 42, 44, 41, 43, 46, 47, 45, 48, 49, 50, 51, 52, 53, 14, 13, 161, 164, 163, 162, 172, 32, 33, 34, 35, 36, 37, 38, 39, 165, 167, 166, 168, 169, 170, 171, 154, 156, 155, 157, 158, 159, 160, 147, 140, 12, 4, 24, 2, 6, 15, 148, 145, 141, 143, 142, 149, 144, 146, 150, 151, 152, 153, 9, 10, 8, 3, 5, 7, 11, 30, 26, 27, 17, 16, 23, 22, 21, 28, 18, 19, 25, 20, 31, 29];
function renderTile(id,out){
 let p=places[id];
 let [a,b,h,v]=photoStops[id]?.slice(2,6)||courtFrames[id]||(id>=16?[p.x,p.z,p.a,p.b]:views[id].slice(1));
 const cam=new T.PerspectiveCamera(61,320/186,.17,616);
 cam.position.set(a,height(a,b)+1.8,b);cam.rotation.set(v*rad,-h*rad,0,'YXZ');
 const orig=sky.position.clone(),active=marks.visible,show=bars.visible;
 sky.position.copy(cam.position);marks.visible=false;bars.visible=false;
 let target=new T.WebGLRenderTarget(320,186,{colorSpace:T.SRGBColorSpace});
 const buffer=new Uint8Array(320*186*4);
 let states=trees.map(l=>[l.visible,l.rotation.y]);
 try{
  trees.forEach(o=>{let u=a-o.position.x,z=b-o.position.z;o.rotation.y=Math.atan2(u,z);o.visible=u*u+z*z<180**2});
  renderer.setRenderTarget(target);renderer.render(world,cam);
  renderer.readRenderTargetPixels(target,0,0,320,186,buffer);
  let q=out.getContext('2d'),data=q.createImageData(320,186);
  for(let j=0;j<186;j++)data.data.set(buffer.subarray(j*1280,(j+1)*1280),(185-j)*1280);
  q.putImageData(data,0,0);thumbnails.set(id,out)
 }finally{
  renderer.setRenderTarget(null);target.dispose();
  sky.position.copy(orig);marks.visible=active;bars.visible=show;
  trees.forEach((l,i)=>{l.visible=states[i][0];l.rotation.y=states[i][1]})
 }
}
function gallery(){
 const cn=['双塔正面','图书馆','百级台阶','校园广场'];
 panel('探索场景','<div class="row between"><small>点画面直接出发 · 地图里可设路线</small><button id="race" class="gold">百米挑战</button></div><div class="sceneGrid">'+previewOrder.map(i=>{
  const p=photoStops[i]?{name:photoStops[i][0],cn:photoStops[i][1],region:'建筑'}:places[i];return '<button scene="'+i+'"><canvas width="320" height="186" aria-hidden="true"></canvas><span>'+(p.region||'经典')+'</span><div><b>'+(p.cn||cn[i]||p.alias.split(' ')[0])+'</b><small>'+p.name+'</small></div></button>'
 }).join('')+'</div>',true);
 buttons('scene',walkToView);
 $('race').onclick=startSprint;
 const grid=body.querySelector('.sceneGrid');
 // Render only thumbnails in or next to the scroll viewport.
 const queue=new Set();let painting=false;
 const paint=()=>{
  if(!grid.isConnected||!sheet.open||!queue.size){painting=false;return}
  const c=queue.values().next().value;queue.delete(c);
  const id=+c.parentElement.getAttribute('scene');
  renderTile(id,c);observer.unobserve(c);
  requestAnimationFrame(paint)
 };
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting)queue.add(e.target);else queue.delete(e.target);
  if(!painting&&queue.size){painting=true;requestAnimationFrame(paint)}
 },{rootMargin:'100px'});
 sheet.addEventListener('close',()=>{observer.disconnect();queue.clear()},{once:true});
 for(let el of grid.children){
  let i=+el.getAttribute('scene'),c=el.firstChild;
  if(thumbnails.has(i))c.getContext('2d').drawImage(thumbnails.get(i),0,0);
  else observer.observe(c)
 }
}
$('scenes').onclick=gallery;
let sprint=null;
function startSprint(){
 panel('Drake Stadium · 百米冲刺','<p>从起跑线向正前方的终点门冲刺，别跑出直道。倒数结束后按住 W 或向前推摇杆，比赛时自动加速。</p><div class="note">完赛奖励 10 金币 · 最佳成绩 '+(saveData.fastest?saveData.fastest.toFixed(2)+' 秒':'未完赛')+'</div><div class="row"><button id="start100" class="gold">前往起跑线并倒数</button><button id="trackOnly">先看看跑道</button></div>');
 $('trackOnly').onclick=()=>travel(16);
 $('start100').onclick=()=>{
  travel(16);setMode('walk');pitch=0;yaw=0;
  sprint={at:performance.now()+3000};document.body.classList.add('racing');$('notice').hidden=true;$('sprint').hidden=false;
 }
}

function clearSprint(){
 sprint=null;document.body.classList.remove('racing');$('sprint').hidden=true
}
$('stop100').onclick=clearSprint;
function sprintTick(t){
 if(!sprint)return;
 let s=(t-sprint.at)/1000;
 $('raceInfo').textContent=s<0?'准备　'+Math.ceil(-s):Math.round(clamp(78-z,0,100))+' / 100 m　·　'+s.toFixed(2)+' s';
 if(x<-520.6||x>-510.4||z>81){clearSprint();notice('已离开赛道 · 按 L 重新挑战');return}
 if(z<=-22){
  clearSprint();const best=!saveData.fastest||s<saveData.fastest;
  if(best)saveData.fastest=s;
  saveData.coins+=10;save();
  panel(best?'刷新纪录！':'冲刺完成','<div class="note">用时 '+s.toFixed(2)+' 秒 · 最快 '+saveData.fastest.toFixed(2)+' 秒 · +10 金币</div><div class="row"><button id="rerun">再跑一次</button><button id="explore">继续逛校园</button></div>');
  $('rerun').onclick=startSprint;$('explore').onclick=leave
 }
}
