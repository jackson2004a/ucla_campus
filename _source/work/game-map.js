const base=canvas(3740,3700),g=base.getContext('2d'),X=x=>(1300+x)*2,Z=z=>(767+z)*2;
const panels=[['中心',-68,49,497],['运动区',-467,139,534],['北区',54,-187,550],['南区',-57,365,751],['植物园',74,703,530],['全景',-366,176,2350],['艺术区',160,-384,506],['宿舍区',-718,122,634],['东区',264,38,518],['山坡西区',-980,-43,582],['日落峡谷',-923,-367,640],['医学区',-194,834,765]];
function region(p){
 if(p.region==='日落峡谷')return 10;
 if(p.region==='医学区')return 11;
 if(p.region==='山坡西区')return 9;
 if(p.x<-613)return 7;
 if(p.x>268&&p.z<245)return 8;
 if(p.z<-319&&p.x>0)return 6;
 if(p.x<-282&&p.z<249)return 1;
 if(p.z>548)return 4;
 if(p.z<-102||p.i===29)return 2;
 if(p.z>204||p.x>117)return 3;
 return 0
}
let which=0;
function crop(){
 const [,a,b,w]=panels[which];return {u:X(a),v:Z(b),k:600/w}
}
g.fillStyle='#dae6ce';g.fillRect(0,0,base.width,base.height);
for(let [name,kind,p,id] of parks)if(p.length>2)drawLine(g,p,kind==='swimming_pool'||kind==='water'||kind==='fountain'?'#65a8bb':kind==='garden'?'#90bb86':kind==='pitch'?'#95bf85':'#acd59f',1,true);
g.lineWidth=15;g.strokeStyle='#c57148';g.beginPath();g.roundRect(X(-603),Z(-59),184,357,92);g.stroke();g.lineCap='round';
function drawLine(g,points,col,w,fill=false){
 g.beginPath();for(let [x,z] of points)g.lineTo(X(x),Z(z));
 if(fill){g.fillStyle=col;g.fill()}else{g.lineWidth=w;g.strokeStyle=col;g.stroke()}
}
for(let [type,p,n,area] of dataset.ways)drawLine(g,p,type==='steps'?'#dda878':'#fffdf2',n?13:7,area||n==='Bruin Plaza');
for(let [i,[name,h,p,id]] of dataset.buildings.entries()){drawLine(g,p,overhead(i)?'#ebddca':name==='Powell Library'||name==='Royce Hall'?'#c88660':'#c9b79a',0,true);drawLine(g,p,'#b1937a',2);for(let r of dataset.patios[id]||[]){drawLine(g,r,'#dae6ce',0,true);drawLine(g,r,'#b1937a',1.3)}}
drawLine(g,[[-7.22,581.8],[10.31,581.5]],'#fffdf2',16);
let selected=0;
function drawMap(big=false){
 const c=$(big?'bigmap':'mini');if(!c)return;
 let g=c.getContext('2d');g.save();
 let {u,v,k:zoom}=crop();
 if(big){g.fillStyle='#eae9dc';g.fillRect(0,0,1200,930);g.translate(600-u*zoom,465-v*zoom);g.scale(zoom,zoom)}
 if(!big){g.fillStyle='#b3c7a7';g.fillRect(0,0,300,300);g.translate(150-X(x)*1.07,150-Z(z)*1.07);g.scale(1.07,1.07)}
 g.drawImage(base,0,0);
 let showPath=big?path(drone||here(),places[selected],(drone?.mode||mode)==='bike'):route?.pts;
 if(showPath){
  let coords=big?showPath.map(p=>[p.x,p.z]):[[x,z],...showPath.slice(1).map(p=>[p.x,p.z])];
  drawLine(g,coords,'#fffdf3',big?17/zoom:8);drawLine(g,coords,'#0079bc',big?10/zoom:4)
 }
 const dot=(a,b,r,fill,border='#fff')=>{
  g.beginPath();g.arc(X(a),Z(b),big?r/zoom:r,0,2*PI);g.fillStyle=fill;g.fill();g.strokeStyle=border;g.lineWidth=big?4/zoom:2;g.stroke()
 };
 for(let p of places){
  let hot=big?selected===p.i:route?.p===p;
  dot(p.x,p.z,big?hot?29:22:hot?12:7,hot?'#ffca4b':checks(p.i)?'#237458':'#193d5b');
  if(big){g.fillStyle=hot?'#102642':'white';g.font='bold '+27/zoom+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(p.i+1,X(p.x),Z(p.z))}
 }
 if(!big&&route?.p.i==null&&route)dot(route.p.x,route.p.z,12,'#ffc128');
 g.translate(X(x),Z(z));g.rotate(yaw);let k=big?1/zoom:.58;g.scale(k,k);
 g.beginPath();g.moveTo(0,-26);g.lineTo(17,18);g.lineTo(0,11);g.lineTo(-17,18);g.closePath();g.lineWidth=6;g.strokeStyle='white';g.stroke();g.fillStyle='#008ce0';g.fill();g.restore();return showPath
}

function openMap(i=route?.p.i??selected){
 if(sea||interior)campusReturn();
 selected=i;which=region(places[i]);
 panel('校园地图','<div class="mapGrid"><div><div id="categories" class="strip"></div><input id="q" placeholder="搜教室、楼名、餐饮、游戏…" type="search" aria-label="搜索校园"><div id="mapList"></div></div><div><div id="districts">'+panels.map(([name],n)=>'<button region="'+n+'">'+name+'</button>').join('')+'</div><canvas id="bigmap"  width="1200" height="930"></canvas><small>蓝色箭头是你 · 绿色为已打卡 · © OpenStreetMap contributors</small><div id="selected"></div></div></div>',true);
 function choose(i,move=true){
  selected=i;if(move)which=region(places[i]);
  for(let b of body.querySelectorAll('[region]'))b.classList.toggle('current',+b.getAttribute('region')===which);
  const p=places[i],pts=drawMap(true);
  for(let btn of body.querySelectorAll('[pin]'))btn.classList.toggle('mark',+btn.getAttribute('pin')===i);
  $('selected').innerHTML='<h3>'+p.name+'</h3><p>'+p.desc+'</p><div class="row"><button class="gold" id="route" '+(!pts?'disabled':'')+'>设路线 · '+(pts?Math.ceil(lengthOf(pts))+' m':'无连通路线')+'</button><button id="jumpTo">传送到达</button>'+(i<4?'<button class="alt" id="viewTo">经典机位</button>':'')+'</div>';
  $('selected').querySelector('.row').insertAdjacentHTML('beforeend','<button id="shareStop" class="alt">复制链接</button>');
  $('shareStop').onclick=async()=>{
   const url=shareURL(i);
   try{await navigator.clipboard.writeText(url);$('shareStop').textContent='已复制'}
   catch{const input=document.createElement('input');input.value=url;input.readOnly=true;input.style.width='100%';$('selected').append(input);input.select()}
  };
  appendEvents(i);if(drone)$('route').textContent='返航并设路线 · '+Math.ceil(lengthOf(pts||[]))+' m';
  $('route').onclick=()=>guideTo(p);$('jumpTo').onclick=()=>travel(i);if(i<4)$('viewTo').onclick=()=>visit(i)
 }
 let filter='所有';function results(move=true){
  const v=$('q').value.trim().toLowerCase().replace(/\s/g,'');
  if(directoryMatches(v,filter,choose))return;
  let hits=places.filter(p=>(p.name+p.alias).toLowerCase().replace(/\s/g,'').includes(v)||String(p.i+1)===v);
  $('mapList').innerHTML=hits.map(p=>'<button class="pin" pin="'+p.i+'"><span class="tag '+(checks(p.i)?'yes':'')+'">'+(p.i+1)+'</span>'+p.name+'</button>').join('')||'<p>没有匹配的地点</p>';
  buttons('pin',choose);
  if(hits.length)choose(hits.some(p=>p.i===selected)?selected:hits[0].i,move);
  else{drawMap(true);$('selected').innerHTML=''}
 }
 $('categories').innerHTML=['所有','教学楼','游戏','餐饮'].map(k=>'<button class="alt '+(filter===k?'on':'')+'" tab="'+k+'">'+k+'</button>').join('');
 binds('tab',(k,b)=>{filter=k;for(const a of $('categories').children)a.classList.toggle('on',a===b);$('q').value='';results()});
 $('q').oninput=()=>results();
 $('bigmap').onclick=e=>{
  let b=e.target.getBoundingClientRect(),u=(e.clientX-b.left)*1200/b.width,v=(e.clientY-b.top)*930/b.height;
  let rc=crop();let distance=p=>Math.hypot(u-600-(X(p.x)-rc.u)*rc.k,v-465-(Z(p.z)-rc.v)*rc.k);
  let p=places.slice().sort((a,b)=>distance(a)-distance(b))[0];
  if(distance(p)<62){filter='所有';for(let a of $('categories').children)a.classList.toggle('on',a.getAttribute('tab')===filter);$('q').value='';selected=p.i;results(false);body.querySelector('.mark')?.scrollIntoView({block:'nearest',inline:'center'})}
 };
 buttons('region',j=>{
  filter='所有';for(let a of $('categories').children)a.classList.toggle('on',a.getAttribute('tab')===filter);which=j;$('q').value='';
  if(j!==5)selected=places.find(p=>region(p)===j).i;
  results(false);body.querySelector('.mark')?.scrollIntoView({block:'nearest',inline:'center'})
 });
 results()
}
function passport(){
 const num=saveData.visits.length;
 panel('校园护照','<div class="row between"><b>'+num+' / '+places.length+' 个地点</b><span>首次到访 +5 金币</span></div><div class="progressbar"><div style="width:'+num/places.length*100+'%"></div></div><small>'+(durable?'进度保存在当前浏览器':'浏览器未开放存储，仅本次有效')+' · 点击地点查看路线</small>'+places.map(p=>'<button class="item" dest="'+p.i+'"><span class="tag '+(checks(p.i)?'yes':'')+'">'+(checks(p.i)?'✓':p.i+1)+'</span><div><strong>'+p.name+'</strong><small>'+p.alias.split(' ')[0]+'</small></div>›</button>').join(''));
 buttons('dest',i=>openMap(i))
}
$('atlas').onclick=$('radar').onclick=()=>openMap();$('passport').onclick=passport;
function stamp(p){
 if(checks(p.i)||drone)return;
 saveData.visits.push(p.i);saveData.coins+=5;save();notice(saveData.visits.length===places.length?'校园护照已集齐 · '+places.length+' / '+places.length:'打卡 '+p.name+'　+5 金币')
}
