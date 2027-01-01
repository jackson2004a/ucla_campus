// All room coordinates in metres. The two long sides run along +/-z.
function bakeDetails(group){
 group.updateWorldMatrix(true,true);
 const perGeo=new Map(),basis=group.matrixWorld.clone().invert();
 group.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||m.userData.dynamic)return;
  const key=m.material.uuid+'/'+m.geometry.uuid;
  if(!perGeo.has(key))perGeo.set(key,[]);
  perGeo.get(key).push(m)
 });
 for(const pack of perGeo.values()){
  if(pack.length<2)continue;
  const first=pack[0],batch=new T.InstancedMesh(first.geometry,first.material,pack.length);
  batch.receiveShadow=first.receiveShadow;batch.castShadow=first.castShadow;
  pack.forEach((o,i)=>{batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(basis,o.matrixWorld));o.removeFromParent()});
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();group.add(batch)
 }
}
function lit(name,color=0xffffff,r=1,t=1,rough=.67,metal=.01){
 const map=name?photo(name,r,t):null;
 return new T.MeshStandardMaterial({map,color,roughness:rough,metalness:metal,side:T.DoubleSide})
}
function archGeometry(w,h,r=w/2){
 const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-r);s.absarc(0,h-r,r,0,PI,false);s.lineTo(-w/2,0);
 let g=new T.ShapeGeometry(s,28),uv=g.attributes.uv,p=g.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);
 return g
}
function detailPlane(o,m,x,y,z,w,h,rx=0,ry=0,rz=0){
 const f=piece(o,m,x,y,z,w,h,1,plane);f.rotation.set(rx,ry,rz,'YXZ');return f
}
function buildPowellRoom(){
 const scene=new T.Scene(),A=8.5344,B=32.3088,H=10.1,top=14.06;
 const room={i:1,scene,seats:[],walls:[],books:[],cafe:null,halfX:A,halfZ:B,level:'2F',spawn:[0,21.5,0,.201]};
 const fittings=group(scene),bones=group(scene),windows=group(scene);
 const walnut=lit('pwWalnut',0x926452,1,1,.35),honey=lit('pwWalnut',0xb18169,1,1,.38),trim=lit('pwWalnut',0x74503f,1,1,.46),ebony=lit('pwWalnut',0x482b23),ironwork=lit(null,0x211a12,.5,1,.42,.39),bronze=lit(null,0xab8051,1,1,.32,.38);
 const cloth=lit('pwCloth',0xadd9be,1,1,.72),enamel=lit(null,0x1f453a,1,1,.29,.08),gilt=lit(null,0xc7a273,1,1,.54,.14),rib=lit('pwWalnut',0x73462b,2,1),coffee=lit(null,0x4b3229),marble=lit('pwTiles',0xf5d0ac,4,4);
 const star=lit('pwStars',0xf2d6a4,1,1),lattice=lit('pwRim',0xffe1bf,2,1,.64),motif=lit('pwEmblem',0xf3d7a8),sunlit=simple(photo('pwGlazing'));
 const books=lit('pwStacks',0xfffbef),cab=lit('pwCabinet',0xfaad73),goldLamp=new T.MeshBasicMaterial({color:0xfffbd3,side:T.DoubleSide});
 const volumes=new T.MeshLambertMaterial({color:0xd4bd9f,map:photo('pwRows'),side:T.DoubleSide});
 const rowSet=Array.from({length:32},(_,i)=>{
  const geo=plane.clone(),uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,.003+i%4*.25+.243*uv.getX(j),1-.125*(1+Math.floor(i/4))+.004+.116*uv.getY(j));
  return geo
 });
 const shelfBand=simple(photo('pwLedge',8,1),0xdbba93),cabinetFront=lit('pwDeskFront',0xfce4ca),tableWood=lit('pwDeskTop',0xffdfb8,3,1,.37);
 function booksAt(o,i,x,v,w){
  const seed=(i+231)*537;
  for(let j=0;j<5;j++){
   const f=((seed*31+j*17)^(j*seed))&31,k=(seed+j*23)%17;
   const span=k===0?.39:k===1?.71:k===2?.84:.992;
   piece(o,volumes,x-w*(1-span)*.5,.443+j*.466,v,w*span,.42,1,rowSet[f]);
   if(k===2)piece(o,volumes,x+w*.443,.443+j*.466,v,w*.091,.394,1,rowSet[(f+7)&31]);
   piece(o,honey,x,.221+j*.466,v+.035,w+.05,.043,.122)
  }
 }
 const wallAtlas=canvas(768,1024),p=wallAtlas.getContext('2d');
 p.fillStyle=p.createPattern(loaded.pwFinishWall,'repeat');p.fillRect(0,0,768,1024);p.globalAlpha=.38;p.fillStyle='#fff1cb';p.fillRect(0,0,768,1024);p.globalAlpha=1;
 let g=p.createLinearGradient(0,0,0,1024);
 for(let [a,c] of [[0,'#411e12ce'],[.075,'#7c533787'],[.23,'#f7a95717'],[.56,'#ffffeb0d'],[.78,'#ffde840e'],[1,'#39200dda']])g.addColorStop(a,c);
 p.fillStyle=g;p.fillRect(0,0,768,1024);
 const plaster=new T.MeshLambertMaterial({map:texture(wallAtlas),side:T.DoubleSide});
 const ceiling=lit('pwWalnut',0x764635,1,3);
 scene.background=new T.Color(0x3c2515);
 scene.fog=new T.FogExp2(0xf7d6aa,.0053);
 const ambient=new T.HemisphereLight(0xfff1df,0xe2c8b7,1.54);
 const day=new T.DirectionalLight(0xfff2d3,1.68);day.position.set(-33,28,13);
 const bounce=new T.DirectionalLight(0xe7f2ff,.68);bounce.position.set(18,14,-16);
 scene.add(ambient,day,bounce);
 const solid=(u,v,w,d)=>room.walls.push([u,v,w/2+.17,d/2+.17,0]);
 const radial=canvas(128,128),ctx=radial.getContext('2d'),a=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [s,v] of [[0,1],[.32,.68],[.71,.17],[1,0]])a.addColorStop(s,'rgba(255,255,255,'+v+')');
 ctx.fillStyle=a;ctx.fillRect(0,0,128,128);const spot=texture(radial);
 const tint=(color,opacity,add=false)=>new T.MeshBasicMaterial({map:spot,color,transparent:true,depthWrite:false,opacity,blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide});
 const shadow=tint(0x130807,.86),halo=tint(0xffd768,.22,true),lightPool=tint(0xffc87d,.19,true);
 const ao=(x,z,w,d,y=.012)=>detailPlane(fittings,shadow,x,y,z,w,d,-PI/2);
 const oak=(m,x,y,z,w,h,d,rz=0)=>{let a=piece(bones,m,x,y,z,w,h,d);a.rotation.z=rz;return a};
 const pipe=(o,m,x,y,z,w,h)=>cyl(o,m,x,y,z,w,h,w);
 function line(o,m,x0,y0,z0,x1,y1,z1,r){
  const d=new T.Vector3(x1-x0,y1-y0,z1-z0),s=pipe(o,m,(x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,r,d.length());
  s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return s
 }
 const arch=archGeometry(1.91,6.1),jamb=new T.TorusGeometry(.962,.078,8,30,PI),sill=lit('stone',0xcab28a,1,.37),metal=lit(null,0x584c39);
 const pane=group(windows);
 function windowBay(o,x,y,z){
  // Photographed reveals sit behind raised stone framing and fine leading.
  const a=group(o,x,y,z);
  piece(a,sunlit,0,0,.045,1,1,1,arch);
  piece(a,sill,0,5.145,.144,1,1,1,jamb);
  for(let s of [-1,1]){
   piece(a,sill,s*.979,2.56,.139,.105,5.15,.18);
   piece(a,metal,s*.801,2.57,.162,.032,5.16,.036);
   piece(a,metal,s*.402,2.61,.164,.017,5.23,.022)
  }
  for(let j=1;j<5;j++)piece(a,metal,0,j*1.07,.165,1.61,.026,.029);
  piece(a,sill,0,.02,.15,2.19,.18,.42);
  detailPlane(a,lightPool,0,2.95,.202,4,8);
 }

 for(let side of [-1,1]){
  const end=group(bones,0,0,side*B);end.rotation.y=side===1?PI:0;
  piece(end,plaster,0,H*.5,0,2*A,H,.16);
  const gable=new T.Shape();gable.moveTo(-A,0);gable.lineTo(A,0);gable.lineTo(2.4,top-H);gable.lineTo(-2.4,top-H);gable.closePath();
  piece(end,mat(0xc9b28e),0,H,0,1,1,1,new T.ShapeGeometry(gable));
  for(let k of [-1,0,1])windowBay(end,2.96*k,3.22,.09);
  const o=group(bones,side*A,0,0);o.rotation.y=-side*PI/2;
  for(let sign of [-1,1]){
   const u=sign*(B+8.46)/2,len=B-8.46;
   piece(o,plaster,u,H/2,0,len+.03,H,.16);
   for(let i=0;i<7;i++)windowBay(o,sign*(10.39+3.32*i),3.17,.086)
  }

  piece(o,plaster,0,7.48,0,16.94,9.65,.16);
  if(side<0){
   for(let i=-6;i<=6;i++){
    piece(o,trim,i*1.25,1.45,.28,1.24,2.91,.42);
    detailPlane(o,cab,i*1.25,1.31,.51,1.08,2.28)
   }
   piece(o,walnut,0,2.91,.29,16.55,.167,.74);
   solid(-8.25,0,.84,16.86);
   piece(o,plaster,0,1.5,0,16.94,3.1,.16);
   for(let j=-2;j<=2;j++)windowBay(o,j*3,3.25,.09)
  }else{
   const portal=new T.TorusGeometry(1.57,.167,8,40,PI);
   for(let j=-1;j<=1;j++){
    let u=j*3.4;
    piece(o,ebony,u,1.62,.095,3.32,3.24,.12);
    piece(o,trim,u,2.87,.11,1,1,1,new T.CircleGeometry(1.54,36,0,PI));
    piece(o,gilt,u,2.87,.34,1,1,1,portal);
    for(let s of [-1,1]){
     piece(o,walnut,u+.667*s,1.325,.21,1.29,2.65,.1);
     detailPlane(o,cab,u+.667*s,.66,.281,1.14,1.2);
     detailPlane(o,lit('pwWoodpanel',0xc4b198),u+.667*s,1.97,.29,1.1,1.09);
     piece(o,bronze,u+.16*s,1.14,.328,.055,.45,.093)
    }
   }
   for(let j of [-1.5,-.5,.5,1.5]){
    const u=j*3.4;
    piece(o,marble,u,1.44,.47,.39,2.8,.39,new T.CylinderGeometry(1,1,1,8));
    for(let t of [.12,2.66,2.88])piece(o,gilt,u,t,.47,.5,.19,.5,new T.CylinderGeometry(1,1,1,8))
   }
   for(let k of [-1,1])piece(o,walnut,k*7,1.5,.096,3.19,3,.15);
   solid(A-.33,0,1.27,16.9)
  }
  for(const v of [-1,1]){
   const u=v*(B+8.5)/2;
   piece(o,ebony,u,.98,.139,B-8.5,1.96,.3);
   piece(o,shelfBand,u,2.78,.29,B-8.5,.23,.51);
   piece(o,trim,u,2.98,.34,B-8.5,.11,.55);
   for(let j=0;j<20;j++){
    const c=v*(9.11+j*1.18);
    piece(o,ebony,c,1.35,.318,1.19,2.74,.42);
    booksAt(o,j*side+v*23,c,.54,1.093);
    for(let k=0;k<6;k++)piece(o,walnut,c,.215+k*.466,.57,1.13,.054,.165);
    piece(o,trim,c+.55,1.33,.54,.075,2.55,.156)
   }
   room.books.push({x:side*(A-.84),z:v*19.5});solid(side*(A-.16),u,1,B-8.5)
  }
  for(let j=-6;j<=6;j++){
   let u=j*1.21;
   piece(end,walnut,u,1.33,.29,1.214,2.75,.54);booksAt(end,j+6,u,.573,1.102);
   for(let k=0;k<=5;k++)piece(end,walnut,u,.21+k*.472,.613,1.21,.055,.21)
  }
  piece(end,honey,0,2.8,.318,A*2,.158,.81);solid(0,side*(B-.2),2*A,.98);
  // Side galleries flanking the octagonal crossing.
  let pitchR=Math.atan2(top-H,A-2.4),len=Math.hypot(top-H,A-2.4),center=(B+A)/2,depth=B-A+.15;
  oak(ceiling,0,top,side*center,4.92,.24,depth);
  for(let l of [-1,1]){
   oak(ceiling,l*(A+2.4)/2,(top+H)/2,side*center,len+.19,.23,depth,-l*pitchR);
   for(let off of [0,.32]){
    oak(ebony,l*(A-.06),H-.23-off,side*center,.47,.31,depth);
   }
   piece(bones,lit('pwRim',0xffe0c2,6,1),l*(A-.28),H-.45,side*center,.12,.49,depth);
   for(let q of [.6,6.55]){
    const u=2.4+q*Math.cos(pitchR);
    const dy=top-q*Math.sin(pitchR)-.17;
    oak(star,l*u,dy,side*center,.61,.145,depth,-l*pitchR)
   }
  }
  for(let i=0;i<=28;i++){
   let z=side*(A+i*(B-A)/28),r=i%7===0?.225:.114;
   for(let l of [-1,1]){
    oak(rib,l*(A+2.4)/2,(top+H)/2-.24,z,len+.07,.31,r,-l*pitchR);
    oak(gilt,l*(A+2.4)/2,(top+H)/2-.405,z,len,.038,.032,-l*pitchR);
    if(i%7===0)oak(trim,l*8.28,9.86,z,.41,1.35,.34)
   }
   oak(rib,0,top-.217,z,4.96,.36,r);oak(gilt,0,top-.409,z,4.85,.039,.036);
   for(const l of [-1,1])oak(honey,l*2.37,top-.37,z,.22,.43,r*2.6)
  }
 }

 // Pendentives, blind arcade and the painted octagonal crown.
 const D=19.2024,rr=A/Math.cos(PI/8),cols=56;
 const oct=(m,rt,rb,y,h)=>piece(bones,m,0,y,0,1,1,1,new T.CylinderGeometry(rt,rb,h,8,1,true,PI/8));
 const crossing=lit('pwStars',0xd6a272,.32,.32);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const beam=group(bones,0,0,0);beam.rotation.y=j*PI/2;
   const cj=group(beam,0,0,s*A);
   piece(cj,trim,0,14.68,0,16.98,1.99,.38);
   piece(cj,lattice,0,13.8,0,16.92,.36,.56);
   for(let l of [-1,1]){
    const tri=new T.Shape();tri.moveTo(2.4,13.82);tri.lineTo(A,9.89);tri.lineTo(A,14);tri.closePath();
    const f=piece(cj,trim,0,0,0,1,1,1,new T.ShapeGeometry(tri));if(l<0)f.rotation.y=PI;
    piece(cj,star,5.5*l,11.78,0,7.38,.47,.52).rotation.z=-l*.57
   }
   if(j===1)piece(cj,plaster,0,12.82,0,16.97,2.53,.38)
  }
 }
 oct(ebony,rr,rr,14.82,2.32);
 for(let k=0;k<8;k++){
  const a=group(bones);a.rotation.y=k*PI/4;
  for(let [h,t,d,m] of [[13.65,.48,1.1,trim],[13.42,.13,1.25,gilt],[13.84,.14,1.1,honey],[15.55,.31,.9,trim],[15.75,.12,.91,gilt]]){
   piece(a,m,0,h,A-.12,7.26,t,d)
  }
 }
 const corner=new T.Shape();corner.moveTo(3.12,A+.15);corner.lineTo(A+.15,A+.15);corner.lineTo(A+.15,3.12);corner.closePath();
 const cornerGeo=new T.ShapeGeometry(corner);
 for(let i=0;i<4;i++){
  const a=group(bones);a.rotation.y=i*PI/2;
  piece(a,crossing,0,13.44,0,1,1,1,cornerGeo).rotation.x=PI/2;
  piece(a,bronze,6.05,13.32,6.05,7.34,.12,.15).rotation.y=PI/4;
  piece(a,trim,8.34,11.51,8.34,.44,4.08,.44)
 }
 const arcadeArc=new T.TorusGeometry(.451,.061,8,16,PI);
 for(let i=0;i<cols;i++){
  const o=group(bones);o.rotation.y=Math.floor(i/7)*PI/4;
  let u=(i%7-3)*.973;
  piece(o,bronze,u,14.87,8.07,1,1,1,arcadeArc);
  for(let y of [14,14.81])piece(o,gilt,u-.47,y,8.08,.24,.12,.21);
  pipe(o,honey,u-.47,14.4,8.05,.116,.93);
  orb(o,bronze,u-.47,13.74,7.83,.23,.245,.24)
 }
 oct(lit('pwStars',0xd9b371,16,3),3.1,rr,17.16,3.22);
 oct(star,.01,3.2,18.95,.51);
 for(let j=0;j<40;j++){
  let o=group(bones);o.rotation.y=j*2*PI/40;
  const a=j%5-2,u=a*1.13;
  o.rotation.y=(Math.floor(j/5))*PI/4;
  const e=detailPlane(o,motif,u,16.35,6.79,1.02,1.09,PI/2+.5);
  e.material.side=T.DoubleSide
 }
 for(let j=0;j<8;j++){
  const t=PI/8+j*PI/4;
  line(bones,gilt,rr*Math.sin(t),15.53,rr*Math.cos(t),2.9*Math.sin(t),18.73,2.9*Math.cos(t),.118)
 }
 const lampCover=simple(photo('pwFixture')),ring32=new T.CylinderGeometry(.5,.5,1,40);
 const glowing=new T.SpriteMaterial({map:spot,opacity:.145,color:0xffce74,blending:T.AdditiveBlending,depthWrite:false});
 function chandelier(u,v,y,roof,r){
  let a=group(fittings,u,y,v);pipe(a,ironwork,0,(roof-y+1.4*r)/2,0,.027,roof-y-1.4*r);
  for(let y of [-.088,.014,.508])piece(a,ironwork,0,y*r,0,r*1.14,r*.048,r*1.14,ring32);
  piece(a,goldLamp,0,.216*r,0,r*1.03,.512*r,r*1.03,ring32);
  piece(a,goldLamp,0,-.118*r,0,1.02*r,.036*r,1.02*r,ring32);
  piece(a,bronze,0,-.172*r,0,.35*r,.092*r,.35*r,ring32);
  for(let k=0;k<5;k++)piece(a,ironwork,0,-.149*r,0,.032*r,.038*r,1.037*r).rotation.y=PI*k/5;
  orb(a,ironwork,0,1.55*r,0,.16*r,.27*r,.16*r);
  for(let i=0;i<14;i++){
   const b=group(a);b.rotation.y=i*2*PI/14;
   detailPlane(b,lampCover,0,.262*r,.537*r,.245*r,.453*r);
   pipe(b,ironwork,.11*r,.28*r,.557*r,.026*r,.6*r);
   if(i%3===0)line(b,bronze,0,.51*r,.526*r,0,1.55*r,0,.021*r)
  }
  const glow=new T.Sprite(glowing);glow.scale.set(3.8*r,3*r,1);glow.position.y=.3*r;a.add(glow)
 }
 for(const s of [-1,1])for(const v of [-28,-21,-14,14,21,28])chandelier(s*4.45,v,6.4,12.47,1.04);
 chandelier(0,0,8.34,D,1.84);
 for(let s of [-1,1])for(let u of [-5.78,5.78])chandelier(u,s*5.63,6.95,13.76,1.09);

 // Solid oak chairs, curved splats, seat pad, lower stretchers and carved crest rail.
 function chair(x,z,s){
  let a=group(fittings,x,0,z);a.rotation.y=s===1?0:PI;
  piece(a,honey,0,.456,0,.516,.059,.481);piece(a,walnut,0,.407,0,.48,.052,.436);
  for(let k of [-1,1]){
   piece(a,walnut,.225*k,.47,.213,.041,.956,.046).rotation.x=.054;
   piece(a,honey,.218*k,.218,-.184,.046,.431,.047).rotation.z=-k*.046;
   piece(a,honey,k*.219,.186,.018,.034,.033,.436)
  }
  for(let i=-3;i<=3;i++){
   piece(a,honey,i*.06,.715,.24-.004*i*i,.024,.447,.027).rotation.x=.068
  }
  for(let k of [-1,0,1])piece(a,walnut,.17*k,.953+.014*k*k,.238-.021*k*k,.191,.088,.056).rotation.y=k*.19;
  piece(a,walnut,0,.223,.217,.44,.047,.038);ao(x,z,1.22,1.08);
  room.seats.push({x,z,a:s===1?0:180,h:0});solid(x,z,.436,.415)
 }
 const shaded=new T.MeshBasicMaterial({color:0x5e3523,map:spot,transparent:true,opacity:.75,depthWrite:false});
 const paperStock=lit(null,0xe9dcbc),coverPaint=[0x485c52,0x492720,0x253040,0x945b2a,0x896044].map(k=>lit(null,k));
 function volume(o,u,y,v,j,angle){
  const a=group(o,u,y,v);a.rotation.y=angle;const m=coverPaint[j%5];
  detailPlane(a,shaded,.02,-.024,.012,.454,.539,-PI/2);
  piece(a,paperStock,0,0,0,.208,.042,.289);
  for(let k of [-1,1])piece(a,m,0,.022*k,0,.221,.006,.302);
  piece(a,m,.109,0,0,.012,.046,.304)
 }

 function studyTable(u,v,index,carrel=false){
  let o=group(fittings,u,0,v);
  const len=4.09;
  ao(u,v,6.7,3.62);ao(u,v,5.72,2.3,.016);
  piece(o,walnut,0,.702,0,len,.125,1.57);
  piece(o,honey,0,.779,0,len+.066,.06,1.632);
  piece(o,carrel?tableWood:cloth,0,.811,0,len-.127,.008,1.457);
  for(let s of [-1,1]){
   piece(o,trim,0,.688,s*.775,len-.07,.031,.041);
   piece(o,bronze,0,.786,s*.818,len+.054,.008,.006);
   for(let k of [-1,1]){
    const a=s*(len*.5-.146),b=k*.62;
    piece(o,walnut,a,.398,b,.152,.716,.142);
    for(let y of [.077,.16,.59])piece(o,honey,a,y,b,.185,.068,.18);
    ao(u+a,v+b,.65,.62,.018)
   }
   piece(o,honey,s*(len*.5-.15),.258,0,.132,.13,1.26);
   for(let j=-1;j<=1;j++)chair(u+1.265*j,v+1.152*s,s)
  }
  solid(u,v,len+.06,1.64);
  if(carrel){
   piece(o,honey,0,.956,0,len,.27,.364);
   piece(o,tableWood,0,1.103,0,len+.03,.045,.411);
   for(let s of [-1,1]){
    const p=piece(o,tableWood,0,.866,s*.462,len,.05,.608);
    p.rotation.x=s*.128;
    detailPlane(o,cabinetFront,s*2.062,.416,0,1.518,.76,0,PI/2*s);
    piece(o,walnut,s*2.01,.411,0,.087,.802,1.562);
    for(let l=-5;l<=5;l++)piece(o,honey,l*.365,.997,.305*s,.031,.181,.264)
   }
   for(let i of [-1,1])piece(o,walnut,.68*i,1.017,0,.049,.426,1.52)
  }
  for(let a of [-1.65,1.65]){
   pipe(o,bronze,a,1.128,0,.03,.624);pipe(o,bronze,a,.83,0,.16,.043);pipe(o,bronze,a,.881,0,.073,.108)
  }
  piece(o,goldLamp,0,1.38,0,3.6,.043,.154);
  piece(o,enamel,0,1.451,0,3.75,.143,.182);
  for(const s of [-1,1]){
   piece(o,enamel,0,1.431,.105*s,3.75,.119,.047).rotation.x=-s*.37;
   piece(o,bronze,0,1.375,.125*s,3.78,.017,.022);
   piece(o,bronze,1.87*s,1.446,0,.027,.157,.268);
   detailPlane(o,lightPool,0,.819,.29*s,5.76,.92,-PI/2)
  }
  if(index%3!==0)volume(o,-1.2,carrel?.952:.844,.458,index,.217);
  volume(o,.18,carrel?.952:.844,-.442,index+2,-.128);
  if(index%4===0&&!carrel){
   piece(o,paperStock,.12,.818,.45,.52,.002,.324);
   piece(o,trim,.12,.82,.45,.002,.0021,.309);
   for(let j=0;j<14;j++)for(let s of [-1,1])piece(o,coffee,.12+s*.128,.82,.312+j*.021,.196-.03*Math.sin(j*3),.001,.002)
  }
  if(index%4!==0&&!carrel){
   pipe(o,cloth,1.49,.892,-.37,.074,.155);pipe(o,paperStock,1.49,.977,-.37,.084,.017)
  }
 }
 let idx=0;
 for(let s of [-1,1]){
  for(let z of [-28.38,-24.49,-20.6,-16.71,-12.82,-8.93,8.93,12.82,16.71,20.6,24.49,28.38]){
   if(s<0&&z>0&&z<15)continue;
   studyTable(4.29*s,z,idx++,z<0&&s===1)
  }
 }
 // Lounge grouping at the edge of the reading room.
 const fabric=lit('pwUpholstery',0xf7ded1,1,1,.89);
 for(let a of [-1,1])for(let b of [-1,1]){
  const u=-4.69+a*1.09,v=10.86+b*1.49;
  const o=group(fittings,u,0,v);o.rotation.y=b===1?0:PI;
  piece(o,fabric,0,.287,0,.958,.385,.836);
  piece(o,fabric,0,.71,.337,.947,.865,.213).rotation.x=.12;
  for(let j of [-1,1]){
   piece(o,fabric,j*.46,.476,0,.162,.517,.926);
   piece(o,walnut,j*.395,.088,0,.092,.111,.706)
  }
  solid(u,v,.996,.89);ao(u,v,2.077,1.7);room.seats.push({x:u,z:v,a:b===1?0:180,h:0})
 }
 const loungeTable=group(fittings,-4.69,0,10.86);
 piece(loungeTable,honey,0,.445,0,2.57,.103,1.19);
 for(let a of [-1,1])for(let b of [-1,1])piece(loungeTable,walnut,1.15*a,.238,b*.48,.128,.465,.118);
 volume(loungeTable,.43,.527,.04,2,.17);
 solid(-4.69,10.86,2.58,1.2);ao(-4.69,10.86,4.19,2.1);
 // Central reference cabinetry under the crossing. Keep the long axis walkable.
 for(const s of [-1,1]){
  const u=-4.95,v=s*3.85;
  let o=group(fittings,u,0,v);ao(u,v,6.6,3.08);solid(u,v,4.1,1.21);
  piece(o,ebony,0,.525,0,4.06,1.05,1.16);
  for(const k of [-1,1])for(let j=-3;j<=3;j++)detailPlane(o,cab,j*.571,.536,k*.584,.565,.89,0,k>0?0:PI);
  piece(o,walnut,0,1.087,0,4.21,.095,1.26);
  piece(o,honey,0,.118,0,4.194,.1,1.232);
  for(let j=0;j<4;j++)volume(o,1.46,1.171+j*.053,0,j,.07*j);
  placard(o,s>0?'REFERENCE':'COLLECTIONS',0,1.235,0,1.15,.185,'#3e2b1c','#e6c990',68).rotation.y=s>0?0:PI
 }
 for(let s of [-1,1]){
  for(let i=-4;i<=4;i++){
   let u=s>0?4.16:-4.16;
   const o=group(fittings,u,0,i*.93);
   if(s<0||Math.abs(i)<2)continue;
   piece(o,walnut,0,.56,0,1.21,1.12,.926);
   for(let a of [-1,1]){
    detailPlane(o,books,a*.61,.551,0,.847,.948,0,a*PI/2);
    piece(o,honey,a*.613,.145,0,.103,.124,.916)
   }
   piece(o,honey,0,1.142,0,1.33,.081,.932);solid(u,i*.93,1.24,.93);room.books.push({x:u,z:i*.93});ao(u,i*.93,2.56,1.82)
  }
 }

 // A low resolution real, view-dependent reflection pass; only redraw after movement.
 const rt=new T.WebGLRenderTarget(624,352,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
 rt.texture.generateMipmaps=true;
 const reflected=new T.PerspectiveCamera();reflected.matrixAutoUpdate=false;
 const mirrorCam=new T.Matrix4().makeScale(1,-1,1),reverse=new T.Matrix4().makeScale(-1,1,1);
 const floorMat=lit('pwFloor',0xd6bdb0,4.48,16.96,.44,.02);
 const grain=photo('pwFinish',1,1);
 const gloss={value:1};
 floorMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{mirrorGlass:{value:rt.texture},fineFloor:{value:grain},mirrorStrength:gloss});
  shader.vertexShader='varying vec4 vClip;varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvClip=gl_Position; vLocal=position;');
  shader.fragmentShader='varying vec4 vClip; varying vec3 vLocal; uniform sampler2D mirrorGlass; uniform sampler2D fineFloor; uniform float mirrorStrength;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 suv=clamp(vClip.xy/vClip.w*vec2(-.5,.5)+.5,.002,.998);
    float fleck=texture2D(fineFloor,vLocal.xy*vec2(6.,19.)).r;
    float incidence=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    float amt=.028+.137*pow(incidence,2.);
    vec3 reflection=texture2D(mirrorGlass,suv+vec2(.002,.007)*(fleck-.35),2.03+2.*fleck).rgb;
    outgoingLight=mix(outgoingLight,reflection,amt*mirrorStrength)*(.88+.36*fleck);
    #include <opaque_fragment>
   `)
 };
 const floor=detailPlane(scene,floorMat,0,0,0,A*2.02,B*2.02,-PI/2);
 const coronas=[];
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   let m=new T.PointLight(0xffe1a5,31,14,2);m.position.set(i*4.48,6.15,j*18.36);coronas.push(m);scene.add(m)
  }
 }
 let central=new T.PointLight(0xffd498,96,20,2);central.position.set(0,8.26,0);scene.add(central);
 const lastView=new T.Matrix4(),lastProj=new T.Matrix4();
 let lastRender=-500,lastSun=-1,lastQuality=-1;
 room.update=()=>{
  let changed=lastSun!==pref.light||lastQuality!==pref.quality;
  if(changed){
   lastSun=pref.light;lastQuality=pref.quality;
   const q=pref.light;sunlit.color.setHex([0xffffff,0xfff5df,0xffc58a,0x6a7d9f][q]);
   ambient.intensity=[1.6,1.47,1.11,.83][q];day.intensity=[1.47,1.38,.57,.12][q];
   day.color.setHex([0xfff5eb,0xffedcf,0xffb378,0x6b8cd2][q]);
   coronas.forEach(m=>m.intensity=q>=2?52:28);
   gloss.value=pref.quality===0?0:1;
   if(pref.quality)rt.setSize(pref.quality===2?896:592,pref.quality===2?504:333)
  }
  if(!pref.quality)return;
  eye.updateMatrixWorld(true);
  if(!changed&&(lastView.equals(eye.matrixWorld)&&lastProj.equals(eye.projectionMatrix)||performance.now()-lastRender<(pref.quality===1?55:25)))return;
  reflected.projectionMatrix.copy(eye.projectionMatrix);
  reflected.matrix.copy(mirrorCam).multiply(eye.matrixWorld).multiply(reverse);
  reflected.matrixWorldNeedsUpdate=true;
  const old=renderer.getRenderTarget();floor.visible=false;eye.visible=false;
  try{
   renderer.setRenderTarget(rt);renderer.render(scene,reflected)
  }finally{renderer.setRenderTarget(old);floor.visible=true;eye.visible=true}
  lastView.copy(eye.matrixWorld);lastProj.copy(eye.projectionMatrix);lastRender=performance.now()
 };
 bakeDetails(bones);bakeDetails(fittings);
 return room
}
