// Desk identity comes from real place in the room, not a parallel copy of the floor plan.
const numberDesk=n=>String(n).padStart(2,'0');
function studyZone(wing,p){
 if(wing==='upper')return p.z<0?(p.x<0?'307 · CLICC A':'320B · CLICC B'):(p.x<0?'320 · CLICC C':'330 · 小组桌');
 if(wing==='hall'){
  if(Math.abs(p.x)>11)return '小组室 '+numberDesk(Math.round((p.z+11)/8)+(p.x<0?1:4));
  return '夜间自习厅'
 }
 if(wing==='dome')return p.z>8?'期刊阅览区':'圆厅'
 if(wing==='main')return p.top>.9?'独立书桌':p.z<0?'北侧长桌':'南侧长桌';
 return wing==='lab'?'145 · 电脑区':'270 · 影音室'
}
function deskIndex(r){
 if(r.arrangement)return r.arrangement;
 const desks=r.seats.filter(p=>p.desk);
 const tables=[];
 for(let p of desks){
  const z=p.z+(p.a===0?-1:1)*1.152;
  const box=r.walls.find(([u,v,w,d])=>Math.abs(v-z)<.015&&Math.abs(u-p.x)<w&&d>.70);
  let table=tables.find(t=>box&&t.box===box);
  if(!table){
   table={box,x:box?.[0]??p.x,z,zone:studyZone(r.wing,p),entries:[]};
   tables.push(table)
  }
  table.entries.push(p)
 }
 tables.sort((a,b)=>a.z-b.z||a.x-b.x);
 const bySeat=new Map();
 for(const [i,t] of tables.entries()){
  t.n=i+1;
  t.entries.sort((a,b)=>a.z-b.z||a.x-b.x);
  t.entries.forEach((p,k)=>bySeat.set(p,{table:t,key:r.wing+'-'+t.n+'-'+(k+1),tag:numberDesk(t.n)+' · '+String.fromCharCode(65+k)}))
 }
 return r.arrangement={tables,bySeat,desks}
}
function deskTitle(r,p){
 const entry=deskIndex(r).bySeat.get(p);
 return entry?entry.table.zone+'　'+entry.tag:''
}
function deskLanding(r,p){
 // A remote seat change must return to the aisle on this side of the desk.
 const normal=p.a===0?1:-1;
 for(const depth of [.73,.57,.91,1.14,.48,.26,.05]){
  for(let i=0;i<=22;i++){
   const u=p.x+(i%2?-1:1)*Math.ceil(i/2)*.12,v=p.z+depth*normal;
   if(Math.abs(u)>r.halfX-.63||Math.abs(v)>r.halfZ-.74)continue;
   if(!r.walls.some(([a,b,w,d])=>Math.abs(u-a)<w+.035&&Math.abs(v-b)<d+.035))return [u,v]
  }
 }
 return null
}
function chooseDesk(p){
 const r=interior;
 if(!r||r.i!==1||!p?.desk)return;
 if(p.occupied)return notice('这个位置有人，试试旁边的空座');
 if(sheet.open)leave();
 if(seat?.point===p)return;
 if(seat)stand();
 const landing=deskLanding(r,p);
 if(landing){[x,z]=landing;yaw=p.a*rad;pitch=-.19}
 sitAt(null,p)
}
function returnDesk(k){
 if(typeof k!=='string')return false;
 const wing=k.split('-')[0];
 if(!Object.hasOwn(powellStops,wing)||!/^[a-z]+-\d{1,3}-[1-8]$/.test(k))return false;
 if(interior?.wing!==wing)enterRoom(1,wing);
 const {bySeat,desks}=deskIndex(interior);
 const spot=desks.find(p=>bySeat.get(p).key===k);
 if(!spot||spot.occupied)return false;chooseDesk(spot);return true
}
function reserveDeskLink(){
 if(!seat?.point)return;
 const u=new URL(location.href);u.hash='';const release=u.searchParams.get('v');u.search='';
 if(release)u.searchParams.set('v',release);
 u.searchParams.set('game','study');u.searchParams.set('seat',deskIndex(interior).bySeat.get(seat.point).key);
 panel('分享这个座位','<p id="placeCaption"></p><p>链接只包含座位位置。对方会在自己的单机校园入座，无法看到你的笔记。</p><input aria-label="座位链接" id="seatHref" readonly><div class="row"><button class="gold" id="copyChair">复制链接</button><button class="alt" id="returnChair">回到书桌</button></div>');
 $('placeCaption').textContent=interior.level+' / '+deskTitle(interior,seat.point);
 const field=$('seatHref');field.value=u.href;field.onclick=()=>field.select();
 $('copyChair').onclick=async()=>{try{await navigator.clipboard.writeText(u.href);$('copyChair').textContent='已复制'}catch{field.focus();field.select();$('copyChair').textContent='已选中，请复制'}};
 $('returnChair').onclick=leave
}

function chooseStudySeat(){
 const r=interior;
 if(r?.i!==1)return;
 const {tables,bySeat,desks}=deskIndex(r);
 const free=desks.filter(p=>!p.occupied);
 const last=free.find(p=>bySeat.get(p).key===saveData.desk);
 let pick=seat?.point||last||free.reduce((a,p)=>dist(a,here())<dist(p,here())?a:p);
 const zones=[...new Set(tables.map(t=>t.zone))];
 panel('挑一个座位','<div id="chairGrid"><div class="roomPrint"><div class="row between"><b>'+r.level+'</b><span>'+free.length+' / '+desks.length+' 席可选</span></div><canvas width="900" height="740" id="chairPlan" aria-label="图书馆选座平面图"></canvas><div class="chartKey"><span>我的位置</span><span>空座</span><span class="taken">有人</span><span>已选</span></div></div><div class="chairChoice"><div class="deskZones">'+zones.map((z,j)=>'<button zoneId="'+j+'">'+z+'</button>').join('')+'</div><div class="deskNumber"><button id="tableBack" aria-label="上一桌">‹</button><b id="tableName"></b><button id="tableForward" aria-label="下一桌">›</button></div><div id="tableSeats"></div><div id="chairInfo"></div><button class="gold" id="toSeat">入座自习</button><div class="row"><button id="seatsByFloor" class="alt">其他楼层</button>'+(last?'<button id="lastChair" class="alt">上次的座位</button>':'')+'</div></div></div>',true);
 const cv=$('chairPlan'),q=cv.getContext('2d'),rot=r.halfZ/r.halfX>1.7;
 const scale=Math.min(820/((rot?r.halfZ:r.halfX)*2),667/((rot?r.halfX:r.halfZ)*2));
 const map=(u,v)=>[450+scale*(rot?v:u),370+scale*(rot?-u:v)];
 function rect(u,v,w,d,c){
  let [a,b]=map(u,v),dw=(rot?d:w)*scale,dh=(rot?w:d)*scale;
  q.fillStyle=c;q.fillRect(a-dw,b-dh,2*dw,2*dh)
 }
 function dot(u,v,r,c){
  q.fillStyle=c;q.beginPath();q.arc(...map(u,v),r,0,2*PI);q.fill()
 }
 function render(){
  let {table:t,tag}=bySeat.get(pick);
  q.clearRect(0,0,900,740);
  rect(0,0,r.halfX+.22,r.halfZ+.22,'#9cb6af');rect(0,0,r.halfX,r.halfZ,'#f3eee1');
  for(let [u,v,w,d] of r.walls)if(w>.56||d>.56)rect(u,v,w,d,'#c8b99e');
  for(let b of tables)if(b.box)rect(b.x,b.z,b.box[2],b.box[3],b===t?'#b88438':'#90755b');
  for(let p of desks)dot(p.x,p.z,Math.max(4,.335*scale),p.occupied?'#857f84':'#237969');
  for(let [,,u,v]of r.doors||[['dome','',7.85,0]])rect(u,v,.644,.64,'#ce7457');
  if(r.stairs)for(let i=0;i<14;i++)rect(r.stairs.x,r.stairs.start-i*.41,r.stairs.w/2,.124,'#859da8');
  for(let p of t.entries)if(!p.occupied)dot(p.x,p.z,Math.max(5,.428*scale),'#f0b231');
  dot(x,z,13,'#fffeef');dot(x,z,9,'#157ac4');
  q.lineWidth=4;q.strokeStyle='#5b3d1d';q.beginPath();q.arc(...map(pick.x,pick.z),14,0,PI*2);q.stroke();
  $('tableName').textContent='第 '+numberDesk(t.n)+' 桌';
  for(const b of body.querySelectorAll('[zoneId]'))b.setAttribute('aria-pressed',zones[+b.getAttribute('zoneId')]===t.zone);
  let chairs='';
  for(let side of [180,0]){
   let choices=t.entries.filter(p=>p.a===side);
   if(side===0)chairs+='<div class="deskEdge">POWELL　 /　 '+numberDesk(t.n)+'</div>';
   if(!choices.length)continue;
   chairs+='<div class="chairs">'+choices.map(p=>{
    const j=t.entries.indexOf(p),name=String.fromCharCode(65+j);
    if(p.occupied)return '<button disabled aria-label="座位 '+name+' · 有人" title="有人在自习">'+name+'</button>';
    return '<button placeId="'+j+'" aria-pressed="'+(pick===p)+'" aria-label="座位 '+name+'">'+name+'</button>'
   }).join('')+'</div>'
  }
  $('tableSeats').innerHTML=chairs;
  $('chairInfo').textContent=t.zone+'　/　'+tag+'　'+(pick.a?'朝南':'朝北');
  buttons('placeId',j=>{pick=t.entries[j];render()});
  $('toSeat').textContent=pick===seat?.point?'回到书桌':'入座自习 · '+tag;
  $('tableBack').onclick=()=>change(-1);$('tableForward').onclick=()=>change(1)
 }
 function change(step){
  const t=bySeat.get(pick).table,group=tables.filter(b=>b.zone===t.zone&&b.entries.some(p=>!p.occupied));
  const b=group[(group.indexOf(t)+step+group.length)%group.length];
  const same=b.entries[t.entries.indexOf(pick)];pick=same&&!same.occupied?same:b.entries.find(p=>!p.occupied);render()
 }
 cv.onclick=e=>{
  const b=cv.getBoundingClientRect(),u=(e.clientX-b.left)*900/b.width,v=(e.clientY-b.top)*740/b.height;
  let d=43;
  for(let p of free){
   const [a,b]=map(p.x,p.z),t=Math.hypot(u-a,v-b);
   if(t<d){d=t;pick=p}
  }
  render()
 };
 buttons('zoneId',i=>{pick=free.find(p=>bySeat.get(p).table.zone===zones[i])||pick;render()});
 if(last)$('lastChair').onclick=()=>{pick=last;render()};
 $('toSeat').onclick=()=>chooseDesk(pick);$('seatsByFloor').onclick=libraryMap;
 render()
}
// Intersect the camera ray with chairs before accepting a click. Respect partition walls.
const pickRay=new T.Raycaster();
function chairAtPointer(e){
 if(interior?.i!==1||shot||seat||sheet.open)return null;
 pickRay.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye);
 const ray=pickRay.ray,hit=new T.Vector3(),box=new T.Box3();
 let best=8.2,spot=null;
 for(const p of deskIndex(interior).desks){
  const s=p.a===0?1:-1;
  for(let [a,b,d,h] of [[.53,p.z,.287,.105],[.81,p.z+.22*s,.075,.271]]){
   box.min.set(p.x-.275,a-h,b-d);box.max.set(p.x+.275,a+h,b+d);
   if(!ray.intersectBox(box,hit))continue;
   const len=ray.origin.distanceTo(hit);
   if(len<best){best=len;spot=p}
  }
 }
 if(!spot||spot.occupied)return null;
 for(let [a,b,w,d] of interior.walls){
  const partition=Math.max(w,d)>2.52&&Math.min(w,d)<.42;
  if(!partition&&Math.max(w,d)<.67)continue;
  box.min.set(a-w+.187,0,b-d+.187);box.max.set(a+w-.187,partition?4.14:.818,b+d-.187);
  if(ray.intersectBox(box,hit)&&ray.origin.distanceTo(hit)<best-.08)return null
 }
 return spot
}
function pageTouch(e){
 if(!seat?.desk||!studyModel)return;
 const book=studyState.mode==='book';
 const screen=book?studyModel.writing:studyModel.monitor;
 pickRay.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye);
 const hit=pickRay.intersectObject(screen,false)[0]?.uv;
 if(!hit)return setDeskMode(studyState.mode);
 if(book){
  if(hit.x<.1||hit.x>.942)return turnPage(hit.x<.1?-1:1)
 }else if(hit.x<.247){
  let row=Math.floor(((1-hit.y)*740-148)/91);
  if(row>=0&&row<3)turnPage(row-studyState.page);
  return
 }
 writePage()
}
let hoverAt=0;
view.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||performance.now()-hoverAt<58)return;
 hoverAt=performance.now();
 if(interior?.i!==1||e.buttons||shot||seat){view.style.removeProperty('cursor');return}
 const p=chairAtPointer(e);view.style.cursor=p?'pointer':'';
 const tip=$('chairHint');tip.hidden=!p;
 if(p){
  tip.style.left=clamp(e.clientX,111,innerWidth-111)+'px';tip.style.top=clamp(e.clientY-48,12,innerHeight-82)+'px';
  tip.textContent=deskTitle(interior,p)+'  ·  入座'
 }
});
function clearChairHint(){$('chairHint').hidden=true;view.style.removeProperty('cursor')}
view.addEventListener('pointerleave',clearChairHint);
view.addEventListener('pointerdown',clearChairHint);
$('deskSwap').onclick=chooseStudySeat;
$('deskLink').onclick=reserveDeskLink;
