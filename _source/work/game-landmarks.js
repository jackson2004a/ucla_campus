function decorateInterior(room,ceil,loft){
 const o=group(room.scene);
 const bronze=lit(null,0xc39553,1,1,.43,.31),walnut=lit('pwWalnut',0x935e43),stoneTrim=lit('stone',0xfaece0,1,.36),lights=new T.MeshBasicMaterial({color:0xfff6cd}),rack=lit(null,0x363132);
 const panel=(m,x,y,z,w,h,d)=>piece(o,m,x,y,z,w,h,d);
 if(loft){
  const glass=archGeometry(1.12,4.64),stained=simple(photo('royGlass')),head=new T.TorusGeometry(.602,.091,8,32,PI),wallSkin=lit('royBrick',0xf9e5cf,17,4),relief=simple(photo('royGold'),0xf5d39b);
  for(let s of [-1,1]){
   panel(wallSkin,s*15.8,5,0,.16,10,25.8);
   for(let z of [-9.5,-4.8,0,4.8,9.5]){
    const bay=group(o,s*15.65,2.86,z);bay.rotation.y=-s*PI/2;
    for(let j of [-1,1]){
     let u=j*.785;
     piece(bay,stained,u,0,.098,1,1,1,glass);
     piece(bay,stoneTrim,u,4.058,.137,1,1,1,head);
     piece(bay,stoneTrim,u,0,.146,1.46,.17,.32);
     for(let k of [-1,1])cyl(bay,stoneTrim,u+.613*k,2,.157,.134,4.1,.134)
    }
    cyl(bay,stoneTrim,2.21,1.28,.18,.49,8.22,.49);
    for(let y of [-2.72,5.01,5.31])cyl(bay,bronze,2.21,y,.18,.68,.19,.68)
   }
  }
  panel(walnut,0,1.35,12.56,31.8,2.65,.28);
  for(let k=-2;k<=2;k++){
   const u=k*5.88;
   detailPlane(o,simple(photo('royDoor')),u,3.17,12.35,3.89,6.34,0,PI);
   for(let s of [-1,1])panel(stoneTrim,u+s*1.89,2.15,12.31,.178,4.33,.29);
   panel(walnut,u,2.06,12.215,.051,4.08,.075);
   for(let s of [-1,1])panel(bronze,u+s*.18,1.26,12.182,.039,.42,.092)
  }
  const royRail=lit('pwWalnut',0xad7556);
  const capital=lit('royTrim',0xffdfaa),arch=new T.TorusGeometry(1.88,.163,9,36,PI);
  for(const k of [-12,-8,-4,0,4,8]){
   cyl(o,stoneTrim,k,1.938,-2.62,.49,3.89,.49);
   for(let h of [.153,.32,2.561,2.76,3.818])cyl(o,h===2.561?capital:stoneTrim,k,h,-2.62,.69,.176,.69);
   if(k<8)piece(o,stoneTrim,k+2,2.73,-2.62,1,.584,1,arch);
   room.walls.push([k,-2.62,.406,.406,0])
  }
  for(let i=0;i<73;i++){
   const u=-15.52+i*.336;
   cyl(o,royRail,u,4.836,-2.55,.064,1.272,.064);
   cyl(o,bronze,u,5.251,-2.55,.098,.074,.098)
  }
  panel(royRail,-3.45,5.46,-2.55,24.38,.122,.136);
  panel(capital,-.04,4.021,-2.412,31.27,.23,.083);
  const gallery=['royHall','royStage','royPortal','roySeats','westwood'];
  for(let k=-2;k<=2;k++){
   const u=k*5.8;
   detailPlane(o,simple(photo(gallery[k+2])),u,6.7,-11.34,4.88,3.14);
   for(let s of [-1,1]){
    panel(bronze,u+s*2.47,6.7,-11.287,.061,3.28,.063);
    panel(bronze,u,6.7+s*1.6,-11.287,4.94,.057,.066)
   }
  }
  for(let x=-14;x<=14;x+=4)for(let z=-10;z<=10;z+=4){
   detailPlane(o,relief,x,9.816,z,3.91,3.91,PI/2);
   panel(walnut,x+1.97,9.72,z,.16,.26,4);
   panel(bronze,x+1.97,9.57,z,.078,.065,4)
  }
  const borders=simple(photo('royTrim',9,1));
  for(let z=-12;z<=12;z+=4){
   panel(walnut,0,9.72,z,31.92,.24,.28);
   detailPlane(o,borders,0,9.58,z,31.9,.25,PI/2)
  }
  for(let s of [-1,1]){
   for(let k=0;k<=22;k++){
    const h=4.2*k/22;
    cyl(o,walnut,11+s*1.71,h+.49,9-k*.5,.085,.98,.085);
    cyl(o,bronze,11+s*1.71,h+.79,9-k*.5,.112,.075,.112)
   }
   panel(walnut,11+s*1.71,3.1,3.5,.17,.13,11.83).rotation.x=.365
  }
 }else{
  const blueStone=lit(null,0x567e98),golden=lit(null,0xffbd23);
  for(let s of [-1,1]){
   panel(blueStone,s*15.73,3.48,0,.21,7,26);
   panel(lit(null,0x153f66),s*15.55,.54,0,.22,1.09,26);
   panel(golden,s*15.37,1.04,0,.09,.071,26);
   for(let k=-1;k<=1;k++){
    detailPlane(o,simple(photo(k?'asPanel':'asBand')),s*15.55,2.63,7.77*k,5.55,2.7,0,-s*PI/2)
   }
   for(let v of [-6,5.5]){
    panel(golden,s*7.36,3.47,v,.53,6.92,.62);panel(rack,s*7.36,.16,v,.57,.31,.65);
    room.walls.push([s*7.36,v,.44,.49,0])
   }
  }
  panel(blueStone,0,3.48,12.56,31.93,7,.21);
  detailPlane(o,simple(photo('asDoor')),0,1.77,12.38,4.29,3.56,0,PI);
  for(let k=-3;k<=3;k++)for(let j=-2;j<=2;j++){
   panel(lights,k*4.2,6.823,j*5,2.63,.08,1.29);panel(rack,k*4.2,6.89,j*5,2.78,.085,1.42)
  }
 }
 bakeDetails(o)
}
// Detailed frontages share the outdoor walk grid and the original photo-corrected elevations.
function campusArchitecture(){
 const base=group(world),plinth=lit('stone',0xf3dbb5,2,1),bronze=lit(null,0x5c4535),ash=lit('brick',0xd2ad92,2,3),fascia=lit('stone',0xede2c4,1,.42);
 const facadeAt=(x,y,z,angle)=>{let a=group(base,x,y,z);a.rotation.y=angle;return a};
 const pic=(o,name,x,y,z,w,h,t=1,v=1)=>detailPlane(o,simple(photo(name,t,v)),x,y,z,w,h);
 const plain=(o,m,x,y,z,w,h,d)=>piece(o,m,x,y,z,w,h,d);
 const shaft=(o,m,x,y,z,r,h)=>cyl(o,m,x,y,z,r,h,r);
 const portal=facadeAt(5.65,mast+1.29,37.84,PI);
 const lip=new T.TorusGeometry(2.211,.112,9,62,PI);

 // Project the elevation onto the sides of the archivolt as well as the front face.
 const section=(parent,name,w,h,bottom,back,gridW,gridH,displace)=>{
  const geo=new T.PlaneGeometry(w,h,gridW,gridH),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)+h*.5;
   p.setZ(i,displace(x,y))
  }
  geo.computeVertexNormals();
  const m=piece(parent,simple(photo(name)),0,bottom+h/2,back,1,1,1,geo);
  m.castShadow=true;return m
 };
 section(portal,'pwNorth',5.788,7.026,.001,.055,128,141,(u,y)=>{
  let arc=Math.hypot(u-.084,Math.max(y-3.91,0));
  return .05+.51*T.MathUtils.smoothstep(arc,1.99,2.14)+.085*Math.exp(-(((arc-2.32)/.084)**2))
 });
 piece(portal,plinth,.08,3.92,.634,1,1,1,lip);
 for(let s of [-1,1]){
  const x=s*2.424+.075;
  shaft(portal,plinth,x,1.96,.56,.32,3.87);
  for(let h of [.09,.26,3.54,3.85])shaft(portal,fascia,x,h,.56,.457,.13);
  plain(portal,ash,.058+1.43*s,7.459,.26,3.127,.168,.81).rotation.z=-s*.346;
  plain(portal,fascia,.058+1.43*s,7.527,.321,3.15,.103,.925).rotation.z=-s*.346;
  const g=new T.Shape();g.moveTo(-2.88,0);g.lineTo(2.88,0);g.lineTo(0,1.05);g.closePath();
  if(s===1)piece(portal,plinth,.046,6.989,.583,1,1,1,new T.ShapeGeometry(g));
  plain(portal,plinth,6.81*s,5.85,-.01,7.72,.16,.165);
  plain(portal,plinth,6.81*s,8.45,-.01,7.72,.118,.186);
  for(let y of [8.62,8.8])plain(portal,plinth,0,y,-.01,19.8,.086,.177);
  shaft(portal,plinth,s*2.047+.1,11.289,.048,.367,5.151);
  for(let y of [8.736,8.89,13.86,14.12])shaft(portal,fascia,s*2.047+.1,y,.045,.549,.159)
 }
 for(let j=-1;j<=1;j++){
  const u=.113+3.89*j;
  piece(portal,simple(photo('stPane'+(j+1))),u,8.971,-.224,1,1,1,archGeometry(2.505,6.445));
  const arch=new T.TorusGeometry(1.47,.088,9,50,PI);
  piece(portal,plinth,u,14.14,.049,1,1,1,arch);
  for(let s of [-1,1])plain(portal,fascia,u+1.43*s,11.412,.005,.099,5.42,.153);
  plain(portal,fascia,u,8.703,.01,3.69,.137,.265)
 }
 // ASUCLA: retain the carved stone tracery, cropped to its circular reveal.
 piece(portal,simple(photo('libRosette')),.122,18.96,.027,1,1,1,new T.CircleGeometry(1.355,80));
 piece(portal,plinth,.122,18.96,.06,1,1,1,new T.TorusGeometry(1.346,.083,9,56));
 for(const q of [-1,1])for(const u of [4.83,8.22]){
  for(let j of [0,4,8]){
   shaft(portal,bronze,q*u,.48-j*.145,.27+j*.34,.052,.98)
  }
  plain(portal,bronze,q*u,.402,1.63,.073,.071,3.044).rotation.x=.402
 }
 const roy=facadeAt(5.5,mast+.85,-23.705,0);
 detailPlane(roy,simple(photo('stPortico',4,1)),0,.036,-.38,16.95,.788,-PI/2);
 for(let s of [-1,1]){
  pic(roy,'stRoyArc',2.726*s,2.722,-.022,.934,5.475);
  pic(roy,'stRoyBrick',s*5.05,.144,.04,7.11,.272,2,1)
 }
 for(let u of [-5.52,-.06,5.42]){
  const arc=new T.TorusGeometry(2.131,.092,10,48,PI);
  piece(roy,fascia,u,5.21,0,1,1,1,arc);
  for(let s of [-1,1]){
   shaft(roy,plinth,u+2.134*s,2.62,.004,.256,5.23);
   for(let y of [.09,.23,4.85,5.08])shaft(roy,fascia,u+2.134*s,y,.015,.411,.142)
  }
 }
 for(const s of [-1,1]){
  plain(roy,plinth,s*12.73,1.3,-.487,8.18,.156,.284);
  for(let k=0;k<4;k++){
   let u=s*(19.45+5.325*k);
   shaft(roy,plinth,u,2.51,-2.48,.224,5.02)
  }
 }
 const ack=facadeAt(-192.1,0,148.04,PI);
 const tileWall=simple(photo('asStone',3.1,5.5));
 plain(ack,tileWall,0,11.2,-.06,25.96,22.12,.316);
 pic(ack,'asFront',0,9.63,.136,15.8,18.99);
 for(const s of [-1,1]){
  pic(ack,'asSide',10.447*s,6.428,.149,5.17,12.56);
  plain(ack,plinth,s*7.82,9.64,.24,.148,19.077,.439);
  plain(ack,plinth,s*3.264,12.62,.239,.147,10.19,.265);
  for(let j of [0,1,2,3])plain(ack,fascia,0,7.58+j*3.34,.23,6.59,.075,.148);
  plain(ack,bronze,0,4.143,.328,6.85,.186,.67)
 }
 pic(ack,'asWindow',0,20.473,.194,4.12,2.61);
 plain(ack,plinth,0,22.24,.05,26.32,.242,.58);

 const ker=facadeAt(-117.86,0,176.93,PI);
 const stoneK=lit('stone',0xf3e4c6),tracery=simple(photo('khTower'));
 const tower=group(ker,4.95,0,-7.3);
 plain(tower,tracery,0,19.48,0,9.86,20.04,9.86);
 for(let y of [14.18,22.84,28.92,29.42])plain(tower,stoneK,0,y,0,10.31,.25,10.31);
 for(let s of [-1,1])for(let l of [-1,1]){
  const u=4.725*s,v=4.725*l;
  plain(tower,stoneK,u,22.87,v,.67,18.76,.67);
  piece(tower,stoneK,u,33.46,v,1,1,1,new T.ConeGeometry(.63,3.07,8));
  for(let h of [30.52,31.37,31.92])plain(tower,stoneK,u,h,v,.848,.148,.848)
 }

 for(let i=-3;i<=3;i++){
  let u=i*5.58;
  let v=i>=2?3.77:i>=1?1.08:.9;
  plain(ker,simple(photo(i<1?'khBay':'khWall',1.00001,3)),u,14.77,v-.52,5.61,14.76,1.06);
  plain(ker,simple(photo('khWall',1.00001,1)),u,3.71,v-.52,5.6,7.36,1.067);
  plain(ker,stoneK,u+2.72,11.46,v+.07,.268,22.58,.34);
  for(let y of [7.39,12.3,17.29,22.18])plain(ker,stoneK,u,y,v+.05,5.73,.189,.29)
 }
 for(let i=-1;i<=1;i++)pic(ker,'khArch',4.13*i-.49,3.16,1.293,4.17,6.16);
 for(let j=-1;j<=2;j++)plain(ker,plinth,4.13*j-2.6,2.75,1.44,.34,5.44,.322);
 plain(ker,plinth,-.47,6.27,1.44,12.96,.212,.824);
 const bn=facadeAt(149,mast,-229.86,0);
 pic(bn,'bunchePanel',0,28.23,.21,74.25,40.4,5,6);
 for(let k=0;k<7;k++)plain(bn,fascia,0,8.025+k*6.717,.244,75.22,.123,.225);
 const pavilion=facadeAt(-422,0,152.35,PI);
 for(let s of [-1,1]){
  plain(pavilion,bronze,0,4.64,.31,29,.137,.87);
  for(let i=1;i<6;i++)plain(pavilion,bronze,i*2.49*s,2.42,.18,.096,4.67,.21)
 }
 bakeDetails(base)
}
campusArchitecture()

// Real on-site views, kept separate from the navigable scene.
const sourcePhotos={
 0:[['royceDay','Royce Hall · UCLA Humanities'],['royceOblique','Royce Hall · UCLA Alumni'],['royceApproach','Royce Hall · UCLA Undergraduate Admission'],['westwood','Royce Hall · UCLA Alumni'],['royHall','Royce Hall · Auditorium'],['royPortal','Royce Hall · Portico']],
 1:[['powellLawn','Powell Library · Hon Hoang · 2026.06.15'],['lawnNight','Powell Library · David Esquivel / UCLA · 2026.08.10'],['powellCurrent','Powell Library · UCLA Undergraduate Admission'],['pwRoomPhoto','Powell Library · UCLA Newsroom'],['pwReference','Powell Library · UCLA Magazine']],
 2:[['janssSteps','Janss Steps · UCLA Undergraduate Admission'],['janssView','Janss Steps · UCLA Undergraduate Admission']],
 3:[['bearPlaza','Bruin Plaza · UCLA Undergraduate Admission']],
 4:[['eaglesEye','Dickson Plaza · UCLA Social Sciences'],['campusE','North Campus · UCLA Social Sciences'],['westwood','Dickson Court · UCLA Alumni']],
 6:[['fowlerRef','Fowler Museum · Bielski']],
 7:[['kaufOriginal','Kaufman Hall · UCLA World Arts and Cultures / Dance']],
 8:[['woodOriginal','John Wooden Center · UCLA Recreation']],
 12:[['mooreVisit','Moore Hall · UCLA Social Sciences'],['mooreShade','Moore Hall · UCLA Education']],
 13:[['kaplanOriginal','Kaplan Hall · Sean Brenner'],['kaplanDetail','Kaplan Hall · UCLA Humanities']],
 14:[['hainesOriginal','Haines Hall · UCLA Anthropology']],
 15:[['sacFrontRef','Student Activities Center · Bielski'],['poolOriginal','Student Activities Center · UCLA Recreation']],
 5:[['westSky','Hedrick · UCLA College'],['royceLawn','Royce Hall · UCLA Humanities · 2024.04.02'],['janssSteps','Janss Steps · UCLA Undergraduate Admission']],
 9:[['asMain','Ackerman Union · ASUCLA'],['asEvent','Bruin Reception Room · ASUCLA']],
 10:[['khCourtyard','Kerckhoff Hall · ASUCLA']],
 17:[['paul','Pauley Pavilion · UCLA Undergraduate Admission']],
 27:[['ostin','Ostin Music Center · UCLA Undergraduate Admission']]
};
for(const [k,[name,cn,a,b,c,d,ref,credit]] of Object.entries(photoStops))sourcePhotos[k]=[[ref,name+' · '+credit]];
sourcePhotos[0].push(['stOver','Royce 拱廊向南望 · UCLA Library']);
sourcePhotos[1].unshift(['stGate','Powell 正门 · UCLA Library / Collins Lozada · Moore Ruble Yudell']);
sourcePhotos[1].push(['eaveRef','Powell Library · Hon Hoang / UCLA Alumni · 2026.11 上传'],['hillRef','西侧实景 · UCLA Semel Institute']);
sourcePhotos[6].push(['fowRoofRef','Fowler Museum · UCLA Facilities · 2024.10 报道']);
for(const [i,n] of [[32,'broad'],[34,'law'],[36,'brad'],[37,'lusk'],[38,'eng'],[39,'tera']])sourcePhotos[i]=[[n+'View',places[i].name+' · UCLA Capital Programs']];
sourcePhotos[35]=[['covelView','Covel Commons 露台 · UCLA Conferences']];
(sourcePhotos[12]??=[]).push(['moDay','Moore Hall · UCLA Education']);
(sourcePhotos[26]??=[]).push(['buDay','Bunche Hall · UCLA Undergraduate Admission']);
sourcePhotos[30]=[['glowYrlRef','Young Research Library · UCLA Capital Programs']];
sourcePhotos[159].push(['musicCourtRef','Ostin Music Center · UCLA Capital Programs']);
sourcePhotos[157].push(['gardenNorth','La Kretz Garden Pavilion · UCLA Botanical Garden · 2022.04.29']);
sourcePhotos[13].push(['kaplanGateRef','Kaplan Hall · UCLA College']);
sourcePhotos[1].push(['powellGateRef','Powell Library · ASUCLA'],['pwSideRef','Powell Library · Bielski']);
sourcePhotos[147].push(['paClose','Physics & Astronomy · UCLA 2025–26'],['paNorth','Physics & Astronomy · Bielski']);
sourcePhotos[140].push(['campLearning','Campbell Hall · UCLA AAP']);
for(const [i,refs] of [[40,[0]],[41,[1,14]],[42,[2,18,17,19]],[43,[3]],[44,[4]],[45,[5]],[46,[6]],[47,[7]],[48,[8]],[49,[9]],[52,[11,10]],[53,[12]],[35,[13,20,21]]]){
 for(const j of refs){
  const tag=['Rieber Hall','Rieber Terrace','De Neve Commons','Hitch Suites','Olympic / Centennial','Hedrick Summit','Centennial Hall','Saxon Commons','Spieker Aquatics Center','Sunset Canyon Recreation Center','Doris Stein','Wasserman Building','Dykstra Hall','Sproul Cove','Rieber Vista','The Tiverton','Easton Stadium','De Neve West','De Neve East','Holly','Canyon Point','Delta Terrace'][j];
  const by={2:'UCLA Conferences',4:'UCLA Housing',8:'UCLA Athletics',9:'UCLA Recreation',10:'UCLA Health',11:'UCLA Health'}[j]||'UCLA Residential Life';
  (sourcePhotos[i]??=[]).push(['hillView'+j,tag+' · '+by])
 }
}
function atBuilding(){
 if(interior)return interior.i;
 if(shot||sprint||drone||sea||trip||gesture)return -1;
 if(framedLocation())return activeStop;
 if(courtFrames[selected]&&Math.hypot(x-courtFrames[selected][0],z-courtFrames[selected][1])<6)return selected;
 if(chosen>=0&&chosen<=3&&Math.hypot(x-views[chosen][1],z-views[chosen][2])<6)return chosen;
 const p=places.reduce((a,b)=>dist(here(),a)<dist(here(),b)?a:b);
 return dist(here(),p)<20?p.i:-1
}
function seeCampus(i=atBuilding(),idx=0){
 if(!sourcePhotos[i])return notice('靠近主校区地标后可查看对应实拍');
 let shots=interior?.i===1?(powellShots[interior.wing]||sourcePhotos[1]):sourcePhotos[i];
 if(i===1&&pref.light===3&&!interior)shots=[shots[2],shots[0],shots[1],...shots.slice(3)];
 const [img,title]=shots[idx];halt();
 panel('校园实拍 · '+(idx+1)+' / '+shots.length,
  '<img class="sitePhoto" alt="'+title+'" src="'+texData[img]+'"><div class="row between"><small>'+title+'</small><div class="row">'+(shots.length>1?'<button class="alt" id="moreRef">下一张</button>':'')+'<button class="gold" id="backRef">回到原位</button></div></div>',true);
 if($('moreRef'))$('moreRef').onclick=()=>seeCampus(i,(idx+1)%shots.length);
 $('backRef').onclick=leave
}
$('compareReal').onclick=()=>seeCampus();
