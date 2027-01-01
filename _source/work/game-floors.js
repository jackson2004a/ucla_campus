// Public areas only. Room locations follow the UCLA Library directory;
// intermediate circulation and unmeasured walls are adapted to walking scale.
const powellStops={
 hall:['1F','夜间自习厅','Night Powell · 6 间小组室','stStair'],
 lab:['1F','电脑区 145','CLICC Lab · 设备借用','stLoan'],
 main:['2F','主阅览室','Main Reading Room','plReading'],
 dome:['2F','圆厅与期刊区','Rotunda · Rose Gilbert','stRound'],
 media:['2F','影音室 270','Instructional Media Lab','stMedia'],
 upper:['3F','技术教室','307 · 320B · 320 · 330','stRoom']
};
const powellShots={hall:[['stStair','Powell 楼梯 · UCLA Facilities 修复记录'],['stLoan','CLICC 借用柜台 · UCLA Library']],lab:[['stLoan','CLICC · UCLA Library'],['stBag','CLICC · UCLA Library']],media:[['stMedia','Powell 270 · UCLA Library'],['stSide','影音室工位 · UCLA Library']],upper:[['stRoom','Powell 307 · Kelly Ma / UCLA Library'],['stBag','CLICC 设备 · UCLA Library']],main:[['plReading','主阅览室 · Colins Lozada / Moore Ruble Yudell'],['plCeiling','八角穹顶彩绘 · Colins Lozada / Moore Ruble Yudell'],['plRoof','雕花与木格 · Colins Lozada / Moore Ruble Yudell'],['plHistoric','阅览室高窗 · UCLA Newsroom · 2013.11.22'],['stDay','Powell 自习桌 · UCLA Library · 2025.04 文件名'],['pwReference','Powell · UCLA Magazine']],dome:[['stRound','Powell 圆厅 · UCLA Library'],['stStair','楼梯间 · UCLA Facilities'],['pwReference','Powell 馆内 · UCLA Magazine']]};
const powellDeskRooms=[
 ['hall','Night Powell','夜间自习 小组室 讨论室'],
 ['lab','145','电脑区 CLICC Lab'],['main','Main Reading Room','主阅览室 主厅'],
 ['dome','Rotunda','圆厅 期刊区 Rose Gilbert'],['media','270','影音室 Instructional Media Lab'],
 ['upper','307','CLICC A',-3.85,-3.66,-.67],
 ['upper','320B','CLICC B',3.85,-3.66,.67],
 ['upper','320','CLICC C',-3.85,13.31,-.67],
 ['upper','330','小组教室',3.85,13.31,.67]
];
function roomVisit(r){
 enterRoom(1,r[0]);
 if(r.length>3){
  [x,z,yaw]=r.slice(3);
  lastExtra='';updateExtras();notice('Powell '+r[1]+' · '+r[2])
 }
}
function libraryMap(){
 panel('Powell Library · 楼层导览','<div class="row between"><span>当前：'+interior.level+'</span><button class="gold" id="pickStudy">就近自习</button></div><div id="shelves">'+Object.entries(powellStops).map(([k,[floor,name,desc,img]])=>'<button data-wing="'+k+'" aria-current="'+(interior.wing===k)+'" style="--shot:url('+texData[img]+')"><em>'+floor+'</em><b>'+name+'</b><small>'+desc+'</small></button>').join('')+'</div><div class="row"><button id="floorZoom" class="gold">平面选座</button><button id="backToQuad" class="alt">回到校园</button></div>',true);
 binds('data-wing',k=>goWing(k));
 $('backToQuad').onclick=()=>{leave();campusReturn()};
 $('pickStudy').onclick=()=>{leave();deskShortcut()};
 $('floorZoom').onclick=chooseStudySeat
}
function goWing(k,from=''){
 if(k==='out'){leave();campusReturn();return}
 if(!powellStops[k])return;
 leave();stand();release();document.body.classList.add('powell');air=vy=0;zoom=1;
 const id=k==='main'?1:'powell:'+k;
 if(!rooms.has(id))rooms.set(id,k==='main'?buildPowellRoom():powellInterior(k));
 interior=rooms.get(id);installReaders(interior);[x,z,yaw,pitch]=interior.spawn;
 if(k==='main'&&from==='dome'){x=6.5;z=0;yaw=-PI/2;pitch=.28}
 if(k==='dome'&&from==='main'){x=-7;z=0;yaw=PI/2;pitch=.24}
 idleView='';lastExtra='';lastPaint=-1000;vp();updateExtras();notice(interior.level+' · M 楼层导览')
}
function libraryDoor(){
 if(interior?.i!==1||seat)return null;
 if(interior.wing==='main')return Math.abs(z)<4.32&&x>4.5?['dome','前往圆厅']:null;
 return interior.doors.find(([,n,u,v])=>Math.hypot(u-x,v-z)<2.85)
}
function libraryExtras(near,door){
 if(seat?.desk)return;
 if(door)extra(door[1]+' · E',()=>goWing(door[0],interior.wing),true);
 if(!seat)extra(near?.desk?'坐下自习 · X':'就近自习',near?.desk?()=>sitAt():deskShortcut,!door);
 if(seat)extra('起身',stand,true);
 else if(near&&!near.desk)extra('坐下',()=>sitAt());
 if(!seat&&interior.books.some(p=>dist(here(),p)<2.5))extra('翻阅书架',()=>panel('西木札记',places.slice(0,8).map(p=>'<h3>'+p.name+'</h3><p>'+p.desc+'</p>').join('')));
 extra('选座',chooseStudySeat);extra('楼层 · M',libraryMap);if(door?.[0]!=='out')extra('出馆',campusReturn)
}
function powellInterior(k){
 const isHall=k==='hall',upper=k==='upper',circle=k==='dome',media=k==='media',lab=k==='lab';
 const [A,B,H]=isHall?[20,18,5.66]:circle?[11.8,18,6.36]:upper?[21.8,17.2,3.96]:[12.2,12.2,3.66];
 const scene=new T.Scene(),root=group(scene),room={i:1,wing:k,level:powellStops[k].slice(0,2).join(' · '),halfX:A,halfZ:B,scene,books:[],walls:[],seats:[],doors:[],spawn:[0,B-4.46,0,-.029]};
 scene.background=new T.Color(0xd3c8b2);
 const hemi=new T.HemisphereLight(0xfff8e9,0xc5bfb8,1.95),sun=new T.DirectionalLight(0xfff4da,1.17);
 sun.position.set(-11,17,7);scene.add(hemi,sun);
 const oak=roomOak(0xe2c4aa),metal=lit(null,0x494c50),gold=lit(null,0xb49658),slate=lit(null,0x20465d),cream=lit(null,0xeee7d9);
 const traditional=isHall||circle;
 const finish=circle?finishMaterial('plClay',0xf9eadf,5,5,'plBrickRelief',.37,.77):isHall?finishMaterial('plLime',0xf8f1e6,6,1,'plLimeRelief',.26,.91):lit('stWall',0xd2dade,1,1);

 const white=lit(null,0xe6e4de);
 const plaster=traditional?finish:white,wood=traditional?oak:metal;
 const chairSeat=traditional?roomOak(0xd3b49b):lit('plTextile',0xb9cbdd,3,3);
 const neon=new T.MeshBasicMaterial({color:0xfff7dc}),windowMat=simple(photo('stArch')),blue=simple(photo('stBlue')),glass=simple(photo('plBlindSide'));
 const box=(m,x,h,z,w,b,d)=>piece(root,m,x,h,z,w,b,d);
 const barrier=(x,z,w,d)=>room.walls.push([x,z,w*.5+.2,d*.5+.2,0]);
 const solid=(m,x,z,w,d,h)=>{box(m,x,h*.5,z,w,h,d);barrier(x,z,w,d)};
 function print(txt,x,h,z,w,b,a=0){
  const m=placard(root,txt,x,h,z,w,b,'#153345','#fff0d3',56);m.rotation.y=a;return m
 }
 function portal(label,dest,x,z,a=0,width=3.8){
  const f=group(root,x,0,z);f.rotation.y=a;
  piece(f,wood,0,1.39,0,width,2.78,.132);
  readingDoor(room,x,z,a,width,oak,slate,gold);
  placard(f,label,0,2.937,.142,width,.461,'#163142','#f9eacd',57);
  room.doors.push([dest,powellStops[dest]?.[1]||'出馆',x+Math.sin(a)*.82,z+Math.cos(a)*.82])
 }
 const swivelBack=lit('plTextile',0x8697aa,3,1),metalLeg=lit(null,0x49505a,1,1,.38,.56);
 const wheels=lit(null,0x292a2d),woodSide=roomOak(0x9e7960,false),cushion=lit('plTextile',0x919faa,3,3);
 const backArc=new T.CylinderGeometry(.437,.425,1,14,1,true,-.59,1.18);
 function seatAt(x,z,s,desk=true,h=.81){
  const seat=group(root,x,0,z);seat.rotation.y=s===1?0:PI;
  if(traditional){
   piece(seat,oak,0,.477,0,.508,.069,.491);
   piece(seat,chairSeat,0,.514,0,.485,.032,.457);
   for(let k of [-1,1]){
    piece(seat,woodSide,k*.215,.508,.212,.049,.996,.048).rotation.x=.059;
    piece(seat,woodSide,k*.211,.232,-.184,.051,.449,.051);
    piece(seat,oak,k*.203,.211,0,.032,.034,.424)
   }
   for(let k=-3;k<=3;k++)piece(seat,oak,k*.059,.738,.248-k*k*.003,.032,.451,.032).rotation.x=.041;
   piece(seat,woodSide,0,.987,-.171,1,.088,1,backArc);
   piece(seat,oak,0,.156,.204,.422,.039,.041)
  }else{
   cyl(seat,metalLeg,0,.267,0,.068,.413,.068);
   cyl(seat,wheels,0,.397,0,.128,.142,.128);
   for(let k=0;k<5;k++){
    const arm=group(seat);arm.rotation.y=k*PI*.4;
    piece(arm,metalLeg,0,.092,.133,.038,.038,.28).rotation.x=.14;
    cyl(arm,wheels,0,.048,.256,.084,.054,.084).rotation.z=PI/2
   }
   orb(seat,wheels,0,.455,0,.566,.104,.518);
   orb(seat,cushion,0,.497,0,.551,.103,.505);
   for(let k of [-1,1])piece(seat,metalLeg,k*.203,.672,.221,.025,.437,.036).rotation.x=.102;
   for(let j=0;j<6;j++)piece(seat,swivelBack,0,.718+.059*j,-.163+.006*j,1,.041,1,backArc);
   piece(seat,wheels,0,1.066,-.124,1,.059,1,backArc)
  }
  shade(x,z,1.14,1.16);
  barrier(x,z,.448,.447);room.seats.push({x,z,a:s===1?0:180,h:0,desk,top:h+.009})
 }

 const floor=traditional?finishMaterial('plTile',0xffefdb,A*.52,B*.52,'plRelief',.22,.495):finishMaterial('plCarpet',0xe7e1d4,A*.58,B*.58,'plCarpetRelief',.386,.74);
 const beam=lit('stTimber',0xd7af9a,4,1),band=lit('stBand',0xe3c1aa,3,1);
 const ceiling=traditional?lit('plCoffer',0xffebd2,12,9):lit('plCeil',0xecf0f2,14,13);
 const deskWood=finishMaterial('plOak',traditional?0xffecd4:0xfde6ce,2,1,'plWoodRelief',.23,.398);
 const booksAlong=stacksForRoom(),readingLamp=readingLampParts();
 const mediaBack=lit('plPCBack',0xfffbf6),felt=finishMaterial('plFelt',0xfff5dd,2,1,'plFeltRelief',.28,.46);
 const divider=lit('plCubicle',0xfbc7b2),display=simple(photo('stMonitor')),boards=lit('stBoard',0xffffff),shelves=lit('plPanel',0xb9a186);
 const shadowMap=canvas(128,128),ctx=shadowMap.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 for(let [i,o] of [[0,.72],[.45,.44],[.8,.12],[1,0]])grad.addColorStop(i,'rgba(19,11,5,'+o+')');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const soft=new T.MeshBasicMaterial({map:texture(shadowMap),transparent:true,depthWrite:false});
 const shade=(x,z,w,d)=>detailPlane(root,soft,x,.013,z,w,d,-PI/2);
 function table(x,z,n=2,double=true,pc=false,step=1.31){
  const w=n*step-.072,d=double?1.52:1.42;
  if(traditional)box(felt,x,.8105,z,w-.105,.003,d-.114);
  box(deskWood,x,.769,z,w,.082,d);box(wood,x,.68,z,w-.128,.1,d-.19);
  barrier(x,z,w-.084,d-.15);shade(x,z,w+1.75,3.8);
  for(let i of [-1,1])for(let j of [-1,1])box(wood,x+i*(w*.5-.114),.363,z+j*(d/2-.128),.088,.725,.088);
  for(let j=0;j<n;j++){
   const u=x+step*(j-(n-1)*.5);
   seatAt(u,z+1.152,1);
   if(double)seatAt(u,z-1.152,-1);
   if(pc){
    box(metal,u,.837,z-.409,.373,.047,.242);
    box(metal,u,1.053,z-.421,.068,.422,.061);
    box(0x202226,u,1.269,z-.4,.741,.473,.063);
    const monitor=detailPlane(root,quietScreen,u,1.27,z-.365,.697,.419);
    monitor.userData.dynamic=true;
    room.workstations.push({spot:room.seats.at(-1),monitor,awakeScreen});
    box(0xaab2a5,u+.26,1.048,z-.363,.019,.004,.007);
    detailPlane(root,soft,u,.813,z-.186,.815,.823,-PI/2);
    detailPlane(root,soft,u,.814,z+.361,.765,.427,-PI/2);
    detailPlane(root,mediaBack,u,1.269,z-.434,.725,.451,0,PI);
    box(0x333943,u,.828,z+.348,.423,.026,.194);
    detailPlane(root,computerKeys,u,.844,z+.348,.408,.17,-PI/2);
    orb(root,metal,u+.318,.842,z+.35,.074,.045,.127);
    if(media){
     box(divider,u,1.09,z-.673,step,.622,.047);
     for(let s of [-1,1])box(divider,u+s*(step/2-.019),1.09,z-.053,.039,.613,1.23);
     piece(root,metal,u+.451,1.15,z+.181,1,1,1,phones)
    }
   }else if(traditional&&double&&j<n-1){
    const a=u+step/2;
    readingLamp(root,a,.817,z);detailPlane(root,lampLight,a,.814,z,1.31,1.362,-PI/2)
   }
  }
 }
 function pendant(x,z,h=H-1.39){
  cyl(root,metal,x,(H+h)/2,z,.029,H-h,.029);cyl(root,metal,x,h,z,.68,.131,.68);
  cyl(root,neon,x,h-.166,z,.587,.25,.587);cyl(root,gold,x,h-.29,z,.635,.043,.635);
  for(let i=0;i<6;i++)box(metal,x+Math.cos(i*PI/3)*.293,h-.159,z+Math.sin(i*PI/3)*.293,.026,.266,.026)
 }
 function cases(x,z,w,a=0){
  const o=group(root,x,0,z);o.rotation.y=a;
  piece(o,oak,0,1.24,0,w,2.48,.45);
  for(let i=0,n=Math.ceil(w/1.2);i<n;i++){
   let u=(i+.5)*w/n-w/2;
   detailPlane(o,shelves,u,1.2,.227,w/n-.05,2.21);
   for(let j=0;j<5;j++)booksAlong(o,(i+3)*311+j+Math.floor(z*4),u,.147+j*.439,.269,w/n-.094,.42);
   piece(o,oak,u-w/(2*n),1.23,.266,.056,2.365,.179);
   for(let j=0;j<6;j++)piece(o,oak,u,.124+j*.439,.282,w/n,.037,.183)
  }
  piece(o,oak,0,2.467,0,w+.099,.116,.569);
  if(a)barrier(x,z,.46,w);else barrier(x,z,w,.46);
  room.books.push({x,z})
 }
 const computerKeys=simple(photo('plKey'));
 const quietScreen=simple(photo('plSleep'),0x8395ab),awakeScreen=simple(photo('plMedia'),0xc6d2de);
 const lampLight=new T.MeshBasicMaterial({map:texture(shadowMap),color:0xfad892,transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending});
 room.workstations=[];
 const phones=new T.TorusGeometry(.104,.014,7,17,PI);
 box(floor,0,-.092,0,2*A,.184,2*B);
 for(let s of [-1,1]){
  box(plaster,s*A,H/2,0,.18,H,B*2);box(plaster,0,H/2,s*B,A*2,H,.18);
  box(wood,s*(A-.112),.112,0,.09,.224,2*B);box(wood,0,.112,s*(B-.112),2*A,.224,.09);
  if(traditional){
   box(band,s*(A-.128),.55,0,.071,.67,2*B);
   box(band,0,.55,s*(B-.128),2*A,.67,.071)
  }
 }
 if(!circle)box(ceiling,0,H+.087,0,2*A,.172,2*B);
 if(!traditional){
  for(let u=-A+1.2;u<A;u+=1.2)box(white,u,H-.018,0,.027,.033,B*2);
  for(let v=-B+1.2;v<B;v+=1.2)box(white,0,H-.018,v,A*2,.033,.027);
  for(let u=-A+2.4;u<A-1;u+=4.8)for(let v=-B+2.4;v<B-1;v+=4.8)box(neon,u,H-.042,v,1.14,.033,1.14)
 }
 const stone=lit('plLime',0xd8bc9e,1,1),star=lit('plBoss',0xffd9ac);
 const shaft=new T.CylinderGeometry(.39,.418,1,8);
 function pillar(x,z){
  piece(root,finish,x,H*.5,z,1,H,1,shaft);
  for(let y of [.25,H-.25]){box(stone,x,y,z,1,.5,1);box(band,x,y,z,1.052,.16,1.052)}
  barrier(x,z,.93,.93);shade(x,z,2.56,2.56)
 }
 function steps(x,start,target){
  const rise=2.52,l=5.76,w=4.625,count=16,back=-B+.23;
  room.stairs={x,start,l,rise,w};
  for(let j=1;j<=count;j++){
   const h=rise*j/count,v=start-l*(j-.5)/count;
   box(stone,x,h/2,v,w,h,l/count);
   box(oak,x,h-.036,v+.16,w,.048,.07)
  }
  const landing=start-l-back;
  box(stone,x,rise/2,back+landing/2,w,rise,landing);
  for(let s of [-1,1]){
   const u=x+s*(w/2+.01);
   const length=start-back;
   solid(finish,u,back+length/2,.36,length,.47);
   box(stone,u,.56,start,.539,1.12,.539);orb(root,stone,u,1.19,start,.225,.225,.225);
   for(let v=start;v>back;v-=.36){
    const t=Math.min(1,(start-v)/l)*rise;
    box(stone,u,t/2+.109,v,.308,t+.218,.365);
    cyl(root,stone,u,t+.566,v,.152,.76,.152);
    cyl(root,stone,u,t+.345,v,.221,.192,.221)
   }
   box(stone,u,1+rise/2,start-l/2,.396,.117,Math.hypot(l,rise)).rotation.x=Math.atan(rise/l);
   box(stone,u,1+rise,back+landing/2,.396,.117,landing)
  }
  const winH=H-rise-.51;
  detailPlane(root,windowMat,x,H-.224-winH/2,back+.01,winH*1.113,winH);
  box(band,x,rise+.141,back+.027,w,.28,.063);
  print('↑   '+(target==='dome'?'2F    /    ROTUNDA':'3F    /    CLICC'),x,H-.813,start+.14,3.62,.517);
  for(let s of [-1,1])box(metal,x+1.5*s,H-.281,start+.14,.031,.61,.031);
  room.doors.push([target,'上楼 · '+powellStops[target][1],x,start-l-1.23])
 }
 function panelWall(x,z,w,a=0){
  const f=group(root,x,0,z);f.rotation.y=a;
  piece(f,metal,0,1.649,0,w,1.519,.09);
  detailPlane(f,boards,0,1.65,.055,w-.066,1.445);
  piece(f,white,0,.904,.066,w,.044,.142);
  for(let i=0;i<3;i++)piece(f,[0x24375d,0x258b73,0x963e2a][i],w*.17+.181*i,.945,.115,.145,.031,.031)
 }
 function deskCounter(x,z,txt){
  solid(oak,x,z,5.9,1.21,1.08);box(deskWood,x,1.124,z,6.1,.086,1.36);
  for(let i=-2;i<=2;i++)box(traditional?band:cream,x+1.16*i,.562,z+.612,1.109,.9,.036);
  for(let u of [x-1.91,x+1.91]){
   box(metal,u,1.27,z,.061,.224,.092);box(metal,u,1.594,z,.754,.46,.067);
   box(0x282933,u,1.212,z+.417,.21,.085,.137)
  }
  print(txt,x,.625,z+.659,3.2,.427);
  print(txt,x,2.782,z,4.8,.48);
  for(let u of [-1.91,1.91])box(metal,x+u,(3+H)/2,z,.023,H-3,.023);
  shade(x,z,7.5,2.76)
 }
 if(isHall){
  for(let i=-4;i<=4;i++){
   const v=i*4;
   box(beam,0,H-.225,v,2*A,.449,.411);
   for(let j=-4;j<=4;j++)box(star,j*4,H-.461,v,.55,.042,.524);
   if(!(i%2))for(let s of [-1,1]){
    pillar(s*8.54,v);pendant(s*5.32,v+1.25)
   }
  }
  for(let i=-16;i<=16;i++)box(oak,1.2*i,H-.09,0,.103,.173,2*B);
  for(let v of [-5,3,11])pendant(0,v);
  for(let s of [-1,1]){
   for(let v of [-5.08,.62,6.32,12.02]){
    table(s*4.747,v,4);
    detailPlane(root,windowMat,s*(A-.15),3.17,v,3.21,3.26,0,-s*PI/2)
   }
   for(let v of [-15,-7,1,9])solid(finish,s*15.49,v,9.02,.24,H);
   for(let j=0;j<3;j++){
    const v=-11+8*j;
    solid(finish,11*s,v-1.05,.202,5.87,H);
    box(oak,s*10.852,1.529,v-1.15,.125,1.69,4.216);
    detailPlane(root,glass,s*10.779,1.53,v-1.15,4.06,1.549,0,-s*PI/2);
    box(beam,11*s,4.198,v+2.93,.385,2.906,2.118);
    print('GROUP   0'+(j+1+(s>0?3:0)),10.769*s,3.019,v+2.889,1.81,.43,-s*PI/2);
    table(15.419*s,v,3);pendant(15.419*s,v,3.466);
    panelWall(16*s,v-3.798,3.62);
    box(metal,12.91*s,1.731,v-3.814,1.785,1.058,.067);
    detailPlane(root,display,12.91*s,1.732,v-3.767,1.63,.91)
   }
   cases(17*s,9.489,4.637);cases(5.953*s,-17.368,5.3)
  }
  steps(0,-9.54,'dome');
  portal('145   /   CLICC LAB','lab',A-.225,13.04,-PI/2);
  deskCounter(-14,12.25,'NIGHT POWELL');
  portal('EXIT    /    DICKSON COURT','out',0,B-.22,PI)
 }
 if(circle){
  // Octagonal pendentives, continuous clerestory and four shallow book alcoves.
  const R=8.78,top=13.716,base=9.589,sector=PI/4;
  const corner=R/Math.cos(PI/8),edge=2*R*Math.tan(PI/8);
  const shape=new T.Shape();shape.moveTo(-A,-B);shape.lineTo(A,-B);shape.lineTo(A,B);shape.lineTo(-A,B);shape.closePath();
  const hole=new T.Path();
  for(let j=0;j<=8;j++){
   const a=sector*j+PI/8;
   hole[j?'lineTo':'moveTo'](Math.cos(a)*corner,Math.sin(a)*corner)
  }
  shape.holes.push(hole);
  piece(root,finish,0,H,0,1,1,1,new T.ShapeGeometry(shape)).rotation.x=PI/2;
  const brick=finishMaterial('plClay',0xfff0e7,2,3,'plBrickRelief',.44,.78),mosaic=lit('plBrickwork',0xffe9d9,1,1);
  const vault=finishMaterial('plLime',0xffceb1,4,3,'plLimeRelief',.334,.936);
  const well=lit('plRotundaTrim',0xffedd8,5,1);
  const cove=lit('plRotundaTrim',0xffe8cf,4,1),border=lit('plRim',0xffebd8,3,1);
  const clerestory=archGeometry(1.04,2.51),light=simple(photo('plRotundaPane'));
  const molding=new T.TorusGeometry(.547,.09,9,26,PI);
  piece(root,vault,0,top,0,1,1,1,new T.CircleGeometry(corner+.025,8,PI/8)).rotation.x=PI/2;
  const roseGeo=new T.CircleGeometry(1.67,16,PI/16);
  piece(root,lit('plRose',0xffeed7),0,top-.034,0,1,1,1,roseGeo).rotation.x=PI/2;
  const terracotta=lit('plLime',0xb85c43),creamTrim=lit('plLime',0xffe0c5),keystone=lit('plBrickwork',0x824434);
  const voussoir=new T.RingGeometry(.513,.629,4,1,0,PI/13);
  for(let j=0;j<8;j++){
   const t=sector*j,g=group(root,-Math.sin(t)*R,0,-Math.cos(t)*R);
   g.rotation.y=t;
   piece(g,brick,0,(base+H)/2,-.081,edge+.161,base-H+.29,.188);
   piece(g,vault,0,(top+base)/2,-.09,edge+.146,top-base,.218);
   piece(g,cove,0,top-.19,.044,edge,.391,.189);
   piece(g,mosaic,0,base-.759,.052,edge,1.004,.165);
   piece(g,border,0,base-.121,.19,edge,.247,.056);
   piece(g,well,0,H+.139,.165,edge,.279,.042);
   for(let h of [base-.024,base-1.212,H+.178])piece(g,brick,0,h,.077,edge,.148,.183);
   // Five lights on each cardinal wall, two on each diagonal.
   for(let u of j%2?[-.69,.69]:[-2.535,-1.273,0,1.273,2.535]){
    piece(g,light,u,base+.26,.098,1,1,1,clerestory);
    piece(g,stone,u,base+2.251,.159,1,1,1,molding);
    for(let s of [-1,1])piece(g,stone,u+s*.53,base+1.251,.135,.106,2.021,.13);
    piece(g,metal,u,base+1.388,.155,.023,2.204,.043);
    piece(g,metal,u,base+1.288,.158,1.045,.021,.042);
    for(let b=0;b<13;b++)piece(g,b%2?terracotta:creamTrim,u,base+2.251,.268,1,1,1,voussoir).rotation.z=PI*b/13;
    for(let b=0;b<7;b++){
     const phi=PI*(b+.5)/7;
     piece(g,keystone,u+.7*Math.cos(phi),base+2.251+.7*Math.sin(phi),.14,.16,.085,.046).rotation.z=phi
    }
   }
  }
  const iron=lit(null,0x302632),diffuser=simple(photo('stLampBelow'));
  const pendantY=7.38;
  for(let h of [pendantY-.348,pendantY+.347]){
   piece(root,iron,0,h,0,1,1,1,new T.TorusGeometry(1.59,.067,9,72)).rotation.x=PI/2
  }
  cyl(root,iron,0,12.15,0,.053,3.12,.053);
  cyl(root,iron,0,10.56,0,.219,.267,.219);
  const shadeWall=simple(photo('plDrum',10,1),0xe0d8d1);
  cyl(root,shadeWall,0,pendantY,0,3.125,.674,3.125);
  for(let r of [.47,.824,1.254])piece(root,iron,0,pendantY-.392,0,1,1,1,new T.TorusGeometry(r,.021,6,48)).rotation.x=PI/2;
  piece(root,diffuser,0,pendantY-.361,0,1,1,1,new T.CircleGeometry(1.58,64)).rotation.x=PI/2;
  for(let j=0;j<20;j++){
   const a=j*PI/10,u=Math.cos(a)*1.567,v=Math.sin(a)*1.567;
   cyl(root,iron,u,pendantY,v,.036,.669,.036);
   if(j%5===0){
    let d=new T.Vector3(u,pendantY+.347-10.56,v);
    cyl(root,iron,u/2,(pendantY+.347+10.56)/2,v/2,.033,d.length(),.033).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
   }
  }
  piece(root,oak,0,.015,0,1,1,1,new T.TorusGeometry(3.9,.025,8,70)).rotation.x=PI/2;
  const lanternLight=new T.PointLight(0xffe9c2,52,18,1.83);lanternLight.position.set(0,7,0);scene.add(lanternLight);
  const rose=lit('plBoss',0xffe4b3);
  piece(root,rose,0,.012,0,6.94,6.94,1,new T.CircleGeometry(.5,64)).rotation.x=-PI/2;
  const span=new T.TorusGeometry(3.35,.193,12,42,PI);
  const archStone=new T.RingGeometry(3.181,3.551,3,1,0,PI/31-.004);
  for(let j=0;j<8;j++){
   const t=j*PI/4;
   const frame=group(root,-Math.sin(t)*R,0,-Math.cos(t)*R);
   frame.rotation.y=t;
   piece(frame,brick,0,2.75,0,1,1,1,span);
   for(let b=0;b<31;b++)piece(frame,b%2?brick:finish,0,2.75,.199,1,1,1,archStone).rotation.z=b*PI/31;
   for(let s of [-1,1])piece(frame,brick,3.35*s,1.38,0,.392,2.77,.386);
   pillar(-Math.sin(t+PI/8)*9.475,-Math.cos(t+PI/8)*9.475);
   if(j%2){
    const u=-Math.sin(t)*7.356,v=-Math.cos(t)*7.356;
    table(u,v,2);pendant(u,v)
   }
  }
  for(let s of [-1,1]){
   cases(s*11.28,12.88,7.98,-s*PI/2);
   cases(s*11.28,-12.88,7.98,-s*PI/2);
   table(s*4.346,11.22,3);table(s*4.346,15.45,3);
   for(let j of [10.25,14.68])pendant(s*4.346,j);
   detailPlane(root,windowMat,s*5.162,3.296,B-.216,4.01,4.136,0,PI)
  }
  room.spawn=[0,7.428,0,.635];
  deskCounter(-6.196,-10.807,'CIRCULATION');
  print('ROSE GILBERT    /    PERIODICALS',0,3.24,B-.214,5.806,.526,PI);
  steps(1.76,-9.345,'upper');
  portal('1F    /    NIGHT POWELL','hall',7.66,-B+.235);
  portal('MAIN READING ROOM','main',-A+.226,0,PI/2,5.552);
  portal('270    /    MEDIA LAB','media',A-.226,0,-PI/2)
 }
 if(media||lab){
  const ifLab=lab?'145    /    CLICC LAB':'270    /    INSTRUCTIONAL MEDIA LAB';
  for(let s of [-1,1]){
   for(let v of [-8.8,-4.4,0,4.4,8.8]){
    box(metal,s*(A-.136),1.916,v,.111,1.777,4.248);
    detailPlane(root,glass,s*(A-.196),1.916,v,4.108,1.635,0,-s*PI/2);
    box(white,s*(A-.263),.977,v,.271,.074,4.278)
   }
   for(let v of [-4.43,-.51,3.41,7.33]){
    table(s*4.736,v,media?3:4,false,true,media?1.746:1.52);
    if(lab)table(s*9.91,v,1,false,true)
   }
   if(media)for(let v of [-4.46,0,4.36])table(s*9.771,v,1,false,true,1.65)
  }
  deskCounter(0,-7.669,ifLab);
  for(let u of [-7.16,7.16]){
   if(media){
    solid(metal,u,-11.508,4.237,.899,2.744);
    detailPlane(root,lit('stRack',0xf7f4ed,4,2),u,1.361,-11.048,4.088,2.619)
   }else{
    box(slate,u,1.81,-B+.113,6.528,3.62,.041);
    for(let i=-2;i<=2;i++){
     box(white,u+1.235*i,1.276,-11.587,1.173,2.556,.731);
     detailPlane(root,simple(photo('stBeam')),u+1.235*i,1.28,-11.202,1.134,2.47)
    }
    barrier(u,-11.587,6.234,.737)
   }
  }
  panelWall(0,-B+.152,6.64);
  portal(media?'2F    /    ROTUNDA':'1F    /    NIGHT POWELL',media?'dome':'hall',0,B-.234,PI);
  room.spawn[3]=-.112
 }
 if(upper){
  const latch=lit(null,0x4b6981);
  for(let [s,t,tag,label,count] of [[-1,-1,'307','CLICC A',25],[1,-1,'320B','CLICC B',26],[-1,1,'320','CLICC C',32],[1,1,'330','COLLABORATIVE',28]]){
   const a=s*12.189,v=t*8.6,left=v-8.6;
   solid(white,s*2.72,v-2.56,.184,12.08,H);solid(white,s*2.72,v+7.31,.184,2.58,H);
   box(latch,s*2.72,3.36,v+4.75,.25,1.19,2.55);
   for(let l of [3.49,6.038])box(wood,s*2.72,1.403,v+l,.296,2.806,.081);
   print(tag+'   /   '+label,2.569*s,3.119,v+4.75,2.537,.413,-s*PI/2);
   if(t===1)solid(white,a,0,19.14,.177,H);
   box(blue,a,H/2,left+.122,18.88,H,.051);
   panelWall(a,left+.181,8.68);
   print('POWELL    /    '+tag,a,3.034,left+.177,4.2,.558);
   for(let j=-1;j<=1;j++){
    box(wood,s*(A-.152),1.949,v+4.746*j,.12,2.096,4.541);
    detailPlane(root,glass,s*(A-.218),1.949,v+4.746*j,4.445,1.991,0,-s*PI/2)
   }
   if(tag==='330'){
    for(let [du,dv] of [[-5,-3.97],[0,-3.97],[5,-3.97],[-5,1],[0,1],[5,1],[0,5.625]])table(a+du,v+dv)
   }else if(tag==='320'){
    for(let j=0;j<4;j++)for(let u of [-6.54,-2.18,2.18,6.54])table(a+u,v-5.26+3.453*j,2,false)
   }else{
    for(let j=0;j<5;j++){
     let n=j===4&&count===26?6:5;
     for(let i=0;i<n;i++)table(a+(i-(n-1)/2)*2.807,v-5.808+2.815*j,1,false,false,1.583)
    }
   }
   solid(metal,a-6*s,left+1.503,1.557,.765,1.105);
   box(white,a-6*s,1.153,left+1.503,1.653,.096,.876);
   box(metal,a-6*s,1.38,left+1.503,.572,.437,.064);
   box(metal,a,3.513,v-.314,.51,.243,.475);
   cyl(root,metal,a,3.809,v-.314,.061,.38,.061)
  }
  portal('2F    /    ROTUNDA','dome',0,-B+.179);
  print('←   320      /      330   →',0,3.263,10.42,4.538,.465);
  print('←   307      /      320B   →',0,3.263,-6.78,4.538,.465);
  for(let v of [-6.78,10.42])for(let s of [-1,1])box(metal,2.076*s,3.737,v,.026,.505,.026);
  room.spawn=[-4.653,14.587,-.671,.003]
 }
 room.update=()=>{
  const night=pref.light===3;
  hemi.intensity=night?(traditional?1.35:1.7):1.84;
  sun.intensity=night?.413:1.06;
  sun.color.setHex(pref.light===2?0xffd5a3:traditional?0xffefdc:0xfffaf1);
  windowMat.color.setHex(night?0x435376:0xfffdf9);
  glass.color.setHex(night?0x8a99b5:0xffffff)
 };
 bakeDetails(root);
 return room
}
