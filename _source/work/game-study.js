// Powell study desk. The device lives in the actual seat coordinate system.
const studyKey='ucla_campus.powell.v1', studyState={pages:['','',''],page:0,mode:'laptop',elapsed:0,started:0};
let studyModel=null,studyStored=true;
try{
 const data=JSON.parse(localStorage.getItem(studyKey));
 if(Array.isArray(data?.pages)&&data.pages.length===3&&data.pages.every(p=>typeof p==='string'))studyState.pages=data.pages.map(v=>v.slice(0,420));
 if(data?.mode==='book')studyState.mode='book';
 if(Number.isInteger(data?.page))studyState.page=clamp(data.page,0,2)
}catch(e){studyStored=false}
function rememberDesk(){
 const {pages,page,mode}=studyState;
 try{localStorage.setItem(studyKey,JSON.stringify({pages,page,mode}));studyStored=true}catch(e){studyStored=false}
}
function studyDuration(){
 const t=studyState;
 const n=Math.floor((t.elapsed+(t.started?Date.now()-t.started:0))/1000);
 return [Math.floor(n/60),n%60].map(t=>String(Math.max(0,t)).padStart(2,'0')).join(':')
}
// Shallow occlusion at the point of contact, feathered out onto the writing surface.
function deskContact(parent,x,z,w,d,alpha){
 const pad=canvas(288,192),g=pad.getContext('2d');
 g.fillStyle='#0e0905';g.shadowColor='#130e08';g.shadowBlur=13;g.shadowOffsetY=6;
 g.beginPath();g.roundRect(23,22,242,148,13);g.fill();
 const shade=new T.MeshBasicMaterial({map:texture(pad),transparent:true,opacity:alpha,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 return detailPlane(parent,shade,x,.001,z,w*1.21,d*1.31,-PI/2)
}


function makeDesk(){
 const root=new T.Group(),laptop=group(root),book=group(root),steel=lit(null,0xb2b5bb,1,1,.36,.32),ink=lit(null,0x24272b),brass=lit(null,0xc19b5e);
 const screen=canvas(1200,740),page=canvas(1520,1000);
 const screenMap=texture(screen),pageMap=texture(page);
 deskContact(laptop,0,-.651,.509,.328,.51);
 deskContact(book,.002,-.674,.589,.38,.42);
 deskContact(root,-.435,-.716,.27,.176,.41).rotation.set(-PI/2,.12,0,'YXZ');
 const lid=group(laptop,0,.018,-.807);lid.rotation.x=-.247;
 piece(laptop,steel,0,.011,-.654,.496,.019,.319);
 piece(laptop,ink,0,.0052,-.653,.485,.005,.314);
 piece(laptop,0x8d8b86,0,.017,-.493,.079,.004,.003);
 for(let s of [-1,1]){
  cyl(laptop,ink,.166*s,.023,-.8,.026,.089,.026).rotation.z=PI/2;
  for(let j=0;j<4;j++)piece(laptop,ink,.248*s,.01,-.766+.03*j,.0016,.005,.018)
 }
 piece(laptop,ink,0,.018,-.693,.46,.009,.186);
 detailPlane(laptop,simple(photo('plKey')),0,.0238,-.696,.457,.173,-PI/2);
 piece(laptop,0x91979a,0,.021,-.557,.172,.002,.089);
 piece(laptop,steel,0,.022,-.557,.166,.002,.082);
 piece(lid,steel,0,.168,0,.496,.339,.013);
 piece(lid,ink,0,.168,.007,.488,.331,.004);
 const monitor=detailPlane(lid,simple(screenMap),0,.173,.011,.461,.284);
 orb(lid,0x28363b,0,.327,.012,.006,.006,.002);
 const paper=lit(null,0xf2e6ca);
 piece(book,0x49594a,0,.009,-.681,.589,.014,.377);
 piece(book,paper,0,.023,-.681,.577,.026,.369);
 const writing=detailPlane(book,simple(pageMap),0,.037,-.681,.576,.366,-PI/2);
 piece(book,0x998c7d,0,.038,-.681,.002,.002,.365);
 const pen=group(book,.338,.018,-.65);pen.rotation.x=PI/2;pen.rotation.z=.12;
 cyl(pen,0x16416a,0,0,0,.018,.211,.018);cyl(pen,brass,0,-.079,0,.019,.016,.019);cyl(pen,ink,0,.111,0,.012,.025,.012);
 const caseBox=group(root,-.437,.012,-.723);caseBox.rotation.y=.12;
 const cloth=lit('plTextile',0x83858d,3,2,.75);
 piece(caseBox,cloth,0,0,0,.266,.023,.172);
 for(let s of [-1,1])cyl(caseBox,cloth,s*.129,.001,0,.024,.169,.022).rotation.x=PI/2;
 piece(caseBox,brass,.118,.006,.067,.014,.004,.046);
 detailPlane(caseBox,simple(photo('plZip')),0,.013,0,.261,.164,-PI/2);
 root.visible=false;
 return {root,laptop,book,monitor,writing,screen,page,screenMap,pageMap}
}
const readingPrompts=[
 ['建筑观察','望向阅览室中央的穹顶。','从地面到穹顶顶部约 19.2 米。','寻找拱门、木梁与八角星纹样。'],
 ['阅读摘记','今天读到了什么？','记录一句话和它的出处，','再写下自己的理解。'],
 ['课后计划','把复杂的任务拆成三步。','写一个现在就能开始的动作，','再留一个问题给明天的自己。']
];
function pageText(q,text,x,y,width,h,rows){
 // Fit short notes generously, long notes more tightly. The editor always retains all lines.
 const base=parseInt(q.font,10),family=q.font.slice(q.font.indexOf('px')+2),maxH=rows*h;
 for(let px=base;px>=21;px--){
  q.font=px+'px'+family;
  const dy=px===base?h:Math.ceil(px*1.26),limit=Math.floor(maxH/dy);
  let lines=[],row='';
  for(const c of text){
   if(c==='\n'||q.measureText(row+c).width>width){
    lines.push(row);row='';if(lines.length>limit)break
   }
   if(c!=='\n')row+=c
  }
  lines.push(row);
  if(lines.length>limit&&px>21)continue;
  if(lines.length>limit)lines[limit-1]='…  打开「写笔记」查看全文';
  lines.slice(0,limit).forEach((v,i)=>q.fillText(v,x,y+i*dy));
  break
 }
}
function paintDesk(){
 if(!studyModel||!seat?.desk)return;
 const {laptop,book,page,screen,pageMap,screenMap}=studyModel;
 const k=studyState.page,text=studyState.pages[k],line=readingPrompts[k];
 laptop.visible=studyState.mode==='laptop';book.visible=!laptop.visible;
 const c=laptop.visible?screen:page,q=c.getContext('2d');
 q.textAlign='left';q.textBaseline='alphabetic';
 if(laptop.visible){
  q.fillStyle='#f7fafb';q.fillRect(0,0,1200,740);q.fillStyle='#122f4b';q.fillRect(0,0,1200,101);
  q.font='bold 42px Georgia';q.fillStyle='#f5cb67';q.fillText('Powell',57,65);
  q.font='30px system-ui';q.fillStyle='#fff';q.fillText('STUDY DESK',256,64);q.fillText('0'+(k+1)+'   /   03',991,62);
  q.fillStyle='#e9eef3';q.fillRect(0,101,295,639);q.font='bold 32px system-ui';
  readingPrompts.forEach((v,j)=>{if(j===k){q.fillStyle='#c6d9e9';q.fillRect(20,157+j*91,248,76)}q.fillStyle='#254666';q.fillText('0'+(j+1)+'   '+v[0],40,205+j*91)});
  q.fillStyle='#14395f';q.font='bold 52px system-ui';q.fillText(line[0],359,213);
  q.fillStyle='#c69b47';q.fillRect(361,242,113,7);q.fillStyle='#284259';
  q.font='39px system-ui';pageText(q,text||line.slice(1).join('\n'),360,323,781,49,8);
  screenMap.needsUpdate=true
 }else{
  const g=q.createLinearGradient(0,0,1520,0);
  for(let [a,b]of [[0,'#ead9bb'],[.45,'#fbf3de'],[.5,'#d5c4a8'],[.56,'#fcf5df'],[1,'#f7ecd6']])g.addColorStop(a,b);
  q.fillStyle=g;q.fillRect(0,0,1520,1000);q.fillStyle='#4c6358';q.font='bold 54px Georgia';q.fillText('Powell Library',72,108);
  q.fillStyle='#ad7341';q.font='bold 35px system-ui';q.fillText('WESTWOOD   /   0'+(k+1),74,174);q.fillText(line[0],835,122);
  for(let j=0;j<13;j++)for(let a of [62,826]){q.fillStyle='#c4c4b1';q.fillRect(a,231+56*j,627,2)}
  q.font='36px system-ui';q.fillStyle='#435049';pageText(q,line.slice(1).join('\n'),68,273,604,56,11);
  q.fillStyle='#254465';q.font='44px serif';pageText(q,text||'我的笔记',834,217,610,56,13);
  pageMap.needsUpdate=true
 }
 idleView='';lastPaint=-1000
}

function setDeskMode(mode){
 studyState.mode=mode;rememberDesk();
 pitch=mode==='book'?-1.165:seat.top>.9?-.202:-.326;zoom=mode==='book'?1.56:1.215;
 yaw=seat.facing*rad;vp();paintDesk();syncDesk()
}
function turnPage(dir){studyState.page=(studyState.page+dir+3)%3;rememberDesk();paintDesk();syncDesk()}
function syncDesk(){
 const bar=$('studyBar');if(!bar)return;
 const active=!!seat?.desk;
 bar.hidden=!active;document.body.classList.toggle('studying',active);
 if(!active)return;
 $('deskPage').textContent='0'+(studyState.page+1)+' / 03';
 $('deskLaptop').setAttribute('aria-pressed',studyState.mode==='laptop');
 $('deskBook').setAttribute('aria-pressed',studyState.mode==='book');
 $('deskTime').textContent=studyDuration();
}
function beginDesk(p){
 if(!p?.desk||interior?.i!==1)return;
 putAway();release();air=vy=0;
 seat.point=p;saveData.desk=deskIndex(interior).bySeat.get(p).key;save();
 $('studyLabel').textContent=deskTitle(interior,p);
 seat.desk=true;syncPerspective();seat.facing=p.a;seat.top=p.top;seat.originalZoom=zoom;
 studyModel??=makeDesk();const o=studyModel.root;
 interior.scene.add(o);o.visible=true;o.position.set(p.x,p.top||.818,p.z);o.rotation.y=-p.a*rad;
 studyState.started=Date.now();setDeskMode(studyState.mode);
 $('notice').hidden=true;lastExtra=''
}
function endDesk(){
 if(!seat?.desk)return;
 studyState.elapsed+=Date.now()-studyState.started;studyState.started=0;
 studyModel.root.visible=false;studyModel.root.removeFromParent();
 zoom=seat.originalZoom||1;pitch=seat.oldPitch??0;yaw=seat.oldYaw??yaw;
 seat.desk=false;syncDesk();vp();idleView='';lastExtra=''
}
function deskShortcut(){
 if(trip)stopTour();
 if(interior?.i!==1)enterRoom(1);
 if(seat?.desk)return;
 if(seat)stand();
 const p=interior.seats.filter(q=>q.desk&&!q.occupied).sort((a,b)=>dist(a,here())-dist(b,here()))[0];
 if(!p)return notice('这里没有自习桌，可从楼层图选择阅览室');
 sitAt(null,p)
}
function writePage(){
 if(!seat?.desk)return;
 const n=studyState.page;
 panel('自习笔记 · '+(n+1)+' / 3','<div class="writing"><small>POWELL LIBRARY　 /　'+readingPrompts[n][0]+'</small><textarea id="deskNote" maxlength="420" aria-label="自习笔记" placeholder="写下你的笔记…" rows="9"></textarea><div class="row between"><small id="deskStatus"></small><button class="gold" id="noteDone">回到书桌</button></div></div>');
 const note=$('deskNote');
 note.value=studyState.pages[n];
 function refresh(){ $('deskStatus').textContent=(studyStored?'保存在当前浏览器':'仅本次有效')+' · '+note.value.length+' / 420' }
 note.oninput=()=>{studyState.pages[n]=note.value;rememberDesk();paintDesk();refresh()};
 $('noteDone').onclick=()=>{leave();setDeskMode(studyState.mode)};refresh();note.focus()
}
function deskKeys(k){
 if(!seat?.desk||shot)return false;
 const use={KeyC:flipPerspective,KeyX:stand,Escape:stand,KeyT:()=>setDeskMode(studyState.mode==='laptop'?'book':'laptop'),KeyE:writePage,Enter:writePage,ArrowLeft:()=>turnPage(-1),ArrowRight:()=>turnPage(1),KeyM:floorPlan,KeyR:chooseStudySeat,KeyV:()=>seeCampus(),KeyH:controls};
 if(use[k])use[k]();
 else if(['KeyW','KeyA','KeyS','KeyD'].includes(k)){stand();return false}
 return true
}
$('deskLaptop').onclick=()=>setDeskMode('laptop');
$('deskBook').onclick=()=>setDeskMode('book');
$('deskPrev').onclick=()=>turnPage(-1);$('deskNext').onclick=()=>turnPage(1);
$('deskWrite').onclick=writePage;$('deskStand').onclick=stand;
setInterval(()=>{if(seat?.desk)$('deskTime').textContent=studyDuration()},1000)
