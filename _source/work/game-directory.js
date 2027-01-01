const directory=[],campusCode={'Math Sciences':'Mathematical Sciences','Physics & Astronomy Building':'Physics and Astronomy Building','Kinsey Teaching Pavilion':'Kinsey Pavilion'};
const tidy=v=>v.toLowerCase().replace(/[\s.·-]/g,'');
function indexCampus(){
 const connected=new Uint8Array(N),list=new Int32Array(N);
 let end=1;list[0]=nearestCell(places[0].x,places[0].z);connected[list[0]]=1;
 for(let k=0;k<end;k++)for(const i of [list[k]-1,list[k]+1,list[k]-W,list[k]+W])if(cost[i]&&!connected[i]){connected[i]=1;list[end++]=i}
 function approach(a,b){
  let out=null,score=Infinity;
  paint(a,b,a,b,72,(x,z,i)=>{let d=Math.hypot(a-x,b-z)+cost[i]*2;if(connected[i]&&d<score&&allowed(x,z)){out={x,z};score=d}});
  return out
 }

 for(const [raw,h,poly] of dataset.buildings){
  if(!raw)continue;
  const name=campusCode[raw]||raw;
  if(directory.some(e=>e.name===name))continue;
  const center=poly.reduce((o,[u,v])=>({x:o.x+u/poly.length,z:o.z+v/poly.length}),{x:0,z:0});
  const target=places.find(p=>p.name===raw);
  let point=target,best=Infinity;
  if(!point)for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   for(const t of [.2,.5,.8]){
    let u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t;
    for(let k=0;k<12;k++){
     const x=Math.round(u+4*Math.sin(k*PI/6)),z=Math.round(v+4*Math.cos(k*PI/6));
     if(!connected[indexOf(x,z)]||!allowed(x,z))continue;
     let d=cost[indexOf(x,z)]*22+dist(center,{x,z});if(d<best){point={x,z,a:Math.atan2(center.x-x,z-center.z)/rad,b:11};best=d}
    }
   }
  }
  if(!point&&classList[name])point={...approach(center.x,center.z),a:0,b:10};if(point)directory.push({name,x:point.x,z:point.z,a:point.a,b:point.b,directory:true,alias:raw})
 }
 for(const [name,u,v] of [['Geology Building',67,354],['Slichter',111,352],['Broad Art Center',116,-351]]){
  if(!directory.some(e=>e.name===name))directory.push({name,...approach(u,v),a:0,b:10,directory:true,alias:'',approx:true})
 }
 directory.sort((a,b)=>a.name.localeCompare(b.name));
 for(const d of directory){d.code=classCodes[d.name]||'';d.rooms=classList[d.name]||[]}
}
indexCampus();
function shareURL(i,room){
 let url=new URL(location.href);url.search='';url.hash='';
 if(room)url.searchParams.set('room',room);else url.hash='scene-'+(i+1);
 url.searchParams.set('mode',mode==='low'?'recumbent':mode);url.searchParams.set('light',['morning','afternoon','sunset','night'][pref.light]);return url.href
}
function appendEvents(i){
 const el=$('selected');
 for(let [j,ev] of events.entries())if(ev[3]===i)el.insertAdjacentHTML('beforeend','<button class="alt" launch="'+j+'">'+ev[1]+' →</button>');
 buttons('launch',playEvent)
}
function directoryMatches(v,filter,choose){
 if(filter==='所有'&&!v)return false;
 let items=[],local=filter==='所有';
 const match=a=>tidy(a).includes(v);
 if(local)for(let p of places)if(match(p.alias+p.name)||v===''+(p.i+1))items.push([p.name,()=>choose(p.i),p.i+1]);
 if(v&&local)for(let stop of busStations)if(match(stop.line+stop.name+stop.cn+'校巴 BruinBus')){
  items.push([stop.name,()=>{
   choose(stop.near);const el=$('selected');
   el.innerHTML='<h3>'+stop.line+' · '+stop.name+'</h3><p>'+stop.cn+'　/　Charles E. Young Dr.</p><div class="row"><button class="gold" id="stopNav">步行去站台</button><button class="alt" id="routeTimes">站点与乘车</button></div>';
   $('stopNav').onclick=()=>guideTo(stop,true);$('routeTimes').onclick=()=>busMenu(stop.line==='U2'?1:0)
  },stop.line])
 }
 if(v&&(local||filter==='教学楼'))for(let r of powellDeskRooms){
  const label='Powell '+r[1];
  if(match(label+' '+r[2]+' 鲍威尔图书馆')||match('Powell Library '+r[1])){
   items.push([label+' · '+r[2],()=>{
    choose(1);const b=document.createElement('button');b.className='gold';
    b.textContent='进入 '+label;b.onclick=()=>roomVisit(r);$('selected').prepend(b)
   },powellStops[r[0]][0]])
  }
 }
 if(local||filter==='教学楼')for(const [i,p] of directory.entries()){
  const short=p.name.replace(' Hall','').replace(' Building','');
  if(match(p.name+p.code+p.alias))items.push([p.name,()=>showClass(p),'楼']);
  for(const room of p.rooms)if(v&&[p.name,p.code,short,p.alias].some(t=>match(t+room[0])))items.push([p.name+' '+room[0],()=>showClass(p,room),'课'])
 }
 if(local||filter==='游戏')for(let [i,ev] of events.entries())if(match(ev[0]+ev[1]+ev[2]))items.push([ev[1],()=>{if(ev[3]>=0)choose(ev[3]);else{$('selected').innerHTML='';drawMap(true)}$('selected').insertAdjacentHTML('afterbegin','<h3>'+ev[1]+'</h3><button id="playNow" class="gold">开始活动</button>');$('playNow').onclick=()=>playEvent(i)},'玩']);
 if(local||filter==='餐饮')for(const s of stalls)if(match(s.name+s.food.flat().join('')))items.push([s.name,()=>{choose(s.i);$('selected').insertAdjacentHTML('afterbegin','<button class="gold" id="toBuy">查看菜单</button>');$('toBuy').onclick=()=>shop(s)},'店']);
 $('mapList').innerHTML=items.map(([n,f,t],i)=>'<button class="pin" hit="'+i+'"><span class="tag">'+t+'</span>'+n+'</button>').join('')||'<p>没有匹配结果</p>';
 buttons('hit',i=>{items[i][1]();body.querySelectorAll('[hit]').forEach(e=>e.classList.toggle('mark',+e.getAttribute('hit')===i))});
 if(items.length)$('mapList').firstChild.click();else $('selected').replaceChildren();
 return true
}
function showClass(p,room){
 const name=p.name+(room?' '+room[0]:'');which=region(p);
 const idx=places.length;
 places.push({...p,i:idx});selected=idx;const pts=drawMap(true);places.pop();selected=places.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b).i;
 $('selected').innerHTML='<h3>'+name+'</h3><p>'+(room?room[2]+' · '+room[1]+' 座　':'')+(p.code||'')+' · 导航至'+(p.approx?'附近步道':'楼外')+'</p><div class="row"><button id="schoolRoute" class="gold" '+(!pts?'disabled':'')+'>设路线 · '+(pts?Math.round(lengthOf(pts))+' m':'不可达')+'</button><button id="schoolJump">传送到达</button><button class="alt" id="schoolLink">复制链接</button></div><div class="strip">'+p.rooms.map(([n],i)=>'<button class="alt '+(room&&room[0]===n?'on':'')+'" classid="'+i+'">'+n+'</button>').join('')+'</div>';
 buttons('classid',i=>showClass(p,p.rooms[i]));
 $('schoolRoute').onclick=()=>guideTo({...p,name});
 $('schoolJump').onclick=()=>{relocate(p.x,p.z,p.a,p.b);notice(name+' · 楼外')};
 $('schoolLink').onclick=()=>navigator.clipboard.writeText(shareURL(0,name)).then(()=>$('schoolLink').textContent='已复制').catch(()=>prompt('复制地址',shareURL(0,name)))
}
function mapNow(){if(sea)return seaMap();if(interior)return floorPlan();openMap()}
$('atlas').onclick=$('radar').onclick=mapNow;
