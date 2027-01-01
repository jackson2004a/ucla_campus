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
// All linear maps are clones: the global photo cache also serves sRGB previews.
function finishMaterial(albedo,color,u=1,v=1,relief=null,amount=.24,rough=.57){
 const m=lit(albedo,color,u,v,rough,.013);
 if(relief){
  m.normalMap=photo(relief,u,v).clone();
  m.normalMap.colorSpace=T.NoColorSpace;m.normalMap.needsUpdate=true;
  m.normalScale.set(amount,amount)
 }
 return m
}
function roomOak(tone=0xfff3df,horizontal=true){
 return finishMaterial(horizontal?'plOak':'plWalnut',tone,1,1,'plWoodRelief',.24,.41)
}
// A shelf is a sequence of narrow volumes, not a stretched flat image. All rooms share one print atlas.
// The four front corners of each group use their own crop of UCLA's actual book spines.
function stacksForRoom(){
 const paper=lit('plBookRows',0xfff8ed,1,1,.73);
 const editions=[];
 for(let i=0;i<16;i++){
  const geo=uniBox.clone(),uv=geo.attributes.uv,ns=geo.attributes.normal;
  const color=[];
  for(let j=0;j<uv.count;j++){
   let a=uv.getX(j),b=uv.getY(j);
   let brightness=.96;
   if(Math.abs(ns.getX(j))>.1){a=.034+.13*a;brightness=.53}
   if(Math.abs(ns.getY(j))>.1){b=.036+.075*b;brightness=.73}
   uv.setXY(j,(i%4*384+6+a*371)/1536,1-(Math.floor(i/4)*256+244-b*191)/1024);
   const l=brightness*(b>.9?.91:1);color.push(l,l,l)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  editions.push(geo)
 }
 paper.vertexColors=true;
 return function(parent,key,x,bottom,z,w,h){
  const pick=(i)=>{const t=Math.sin(78.233*i+key*11.49)*43758.545;return t-Math.floor(t)};
  const law=pick(4)>.56;
  const fill=pick(9)<.17?.335+pick(12)*.41:.88+pick(71)*.115;
  const n=Math.max(1,Math.round(w*fill/(law?.48:.62)));
  const off=pick(11)>.45?0:w*(1-fill);
  for(let j=0;j<n;j++){
   const width=w*fill/n,m=width*(j+.5)-w*.5+off;
   const bookHeight=h*((law?.79:.663)+pick(33+j)*.139);
   const k=(law?8:0)+Math.floor(pick(31+j*7)*8);
   const o=piece(parent,paper,x+m,bottom+bookHeight*.5,z+.023*pick(16+j),width-.004,bookHeight,.134,editions[k]);
   if(fill<.8&&j===n-1&&off===0)o.rotation.z=-.029;
  }
 }
}
// Fit one photograph to a sloping polygon. Set UVs explicitly to avoid stretching the ornamental borders.
function heritagePlane(parent,material,points,uv){
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
 shape.setIndex(points.length===4?[0,1,2,2,3,0]:[0,1,2]);
 shape.computeVertexNormals();
 return piece(parent,material,0,0,0,1,1,1,shape)
}
function readingLampParts(){
 const shade=new T.CylinderGeometry(.103,.24,.136,36,1,true,PI),rim=new T.TorusGeometry(.233,.007,5,32);
 const green=lit('plGreen',0xf7fff4,1,1,.255,.13);
 const stem=lit(null,0x20473e,1,1,.32,.31),brass=lit(null,0xb6955b,1,1,.326,.48);
 const white=new T.MeshBasicMaterial({color:0xffecc1});
 return function(parent,u,y,z){
  cyl(parent,stem,u,y+.016,z,.244,.031,.244);
  cyl(parent,brass,u,y+.04,z,.156,.019,.156);
  cyl(parent,stem,u,y+.251,z,.04,.433,.04);
  for(let b of [.083,.277,.399])cyl(parent,brass,u,y+b,z,.046,.012,.046);
  piece(parent,green,u,y+.452,z,1,1,1,shade);
  cyl(parent,stem,u,y+.372,z,.481,.033,.481);
  piece(parent,brass,u,y+.354,z,1,1,1,rim).rotation.x=PI/2;
  cyl(parent,white,u,y+.354,z,.444,.014,.444);
  cyl(parent,brass,u,y+.526,z,.212,.016,.212);
  orb(parent,stem,u,y+.547,z,.061,.035,.061);
 }
}

// The cross-room light is evaluated in metres, so a patch of daylight continues from chair to floor.
// Every room owns these materials. Do not modify the shared swatches also used by the outdoor world.
function shelfLight(materials){
 const sunlight={value:1},afternoon={value:0};
 for(const m of new Set(materials)){
  const before=m.onBeforeCompile;
  const polished=!!m.roughnessMap;
  m.customProgramCacheKey=()=>polished?'pl-reading-polished-v2':'pl-reading-diffuse-v2';
  m.onBeforeCompile=function(sh,renderer){
   before.call(this,sh,renderer);
   sh.uniforms.roomDay=sunlight;sh.uniforms.roomWest=afternoon;
   sh.fragmentShader='uniform float roomDay; uniform float roomWest;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
     float nearSide=abs(wp.x),along=abs(wp.z);
     float cornice=1.-smoothstep(0.,1.95,abs(wp.y-3.13));
     float sideReturn=max(smoothstep(6.9,8.64,nearSide),smoothstep(30.4,32.24,along));
     float bay=1.-smoothstep(.83,1.62,abs(mod(along-10.39+1.66,3.32)-1.66));
     float clearWall=smoothstep(8.22,9.53,along)*(1.-smoothstep(30.78,32.04,along));
     float highWall=smoothstep(2.65,4.6,wp.y)*(1.-smoothstep(7.42,10.3,wp.y));
     float windowFill=clearWall*(.32+.68*bay)*highWall*sideReturn;
     float shadeWall=1.-.31*sideReturn*(1.-smoothstep(.0,2.6,wp.y))-.175*cornice*sideReturn;
     float rafterShadow=smoothstep(8.36,10.17,wp.y)*sideReturn;
     float pool=1.-smoothstep(.0,4.2,abs(nearSide-4.35));
     float westDist=8.49+mix(wp.x,-wp.x,roomWest);
     vec2 lead=vec2(wp.z+westDist*.31,wp.y+westDist*.67);
     float ax=mod(lead.x-10.39+1.66,3.32)-1.66;
     float projected=clearWall*(1.-smoothstep(.665,1.26,abs(ax)))*
          smoothstep(2.95,4.03,lead.y)*(1.-smoothstep(8.27,9.62,lead.y+abs(ax)*.76));
     float lower=1.-smoothstep(.02,.895,wp.y);
     float tableOcclusion=smoothstep(1.51,3.26,nearSide)*(1.-smoothstep(5.58,6.92,nearSide))*
          (1.-smoothstep(.52,1.76,abs(mod(along-8.93+1.945,3.89)-1.945)))*smoothstep(7.4,8.26,along)*(1.-smoothstep(28.44,30.15,along));
     float contact=1.-.345*tableOcclusion*lower;
     vec3 wash=mix(vec3(1.,.947,.843),vec3(1.23,1.38,1.47),roomDay*.39);
     vec3 light=vec3(.845,.844,.84)*shadeWall*contact*(1.-.35*rafterShadow);
     light+=roomDay*(vec3(.54,.594,.665)*windowFill+wash*projected*.235*contact);
     light+=vec3(.13,.087,.052)*pool*(1.-smoothstep(1.26,3.65,wp.y))*(1.-lower*.849);
     light+=vec3(.34,.249,.14)*smoothstep(10.75,14.72,wp.y);
     outgoingLight*=light;
     #include <opaque_fragment>
   `)
  }
 }
 return q=>{sunlight.value=[1,.91,.53,.012][q];afternoon.value=q===1||q===2?1:0}
}

function buildPowellRoom(){
 const scene=new T.Scene(),A=8.5344,B=32.3088,H=10.1,top=14.06;
 const room={i:1,scene,seats:[],walls:[],books:[],cafe:null,halfX:A,halfZ:B,wing:'main',level:'2F · 主厅',spawn:[0,21.5,0,.201]};
 const fittings=group(scene),bones=group(scene);
 const walnut=roomOak(0xd2aba3,false),honey=roomOak(),trim=roomOak(0xf8dfc7),ebony=roomOak(0x765b50,false);
 const ironwork=lit(null,0x261d16,1,1,.38,.36),bronze=lit(null,0xa07949,1,1,.36,.32);
 const cloth=finishMaterial('plFelt',0xf6fff8,3,1,'plFeltRelief',.25,.54);
 const enamel=lit(null,0x234c42,1,1,.29,.17),gilt=lit(null,0xad8653,1,1,.43,.22),rib=roomOak(0xccad91,false);
 const coffee=lit(null,0x4b3229),marble=lit('plLime',0xe2ccaa,1,3);
 const star=lit('plCross',0xffeddb,3,1),lattice=lit('plCarving',0xffe8cf,2,1),motif=lit('plBoss',0xfff5e4);
 const books=lit('plPanel',0x9f715d),cab=lit('plPanel',0xe3c1aa),goldLamp=new T.MeshBasicMaterial({color:0xfff7d8,side:T.DoubleSide});
 const shelfBand=lit('plCornice',0xffead8,7,1),cabinetFront=lit('plDeskSide',0xffe8d4);
 const tableWood=finishMaterial('plOak',0xf6ceaa,2,1,'plWoodRelief',.27,.359),readingLamp=readingLampParts();
 const bookRow=stacksForRoom();
 function booksAt(o,i,x,v,w){
  for(let j=0;j<5;j++){
   bookRow(o,(i+311)*71+j*13,x,.246+j*.466,v+.05,w-.023,.429);
   piece(o,honey,x,.221+j*.466,v+.049,w+.05,.045,.184);
   piece(o,ebony,x,.186+j*.466,v+.058,w+.016,.026,.138)
  }
  for(let side of [-1,1])piece(o,walnut,x+side*w*.5,1.361,v+.055,.046,2.342,.206);
 }
 const sunlit=['plWindowN','plWindowE','plWindowW'].map(n=>simple(photo(n)));
 const warmTrim=lit('plCarving',0xf9ddc0,3,1),pediment=lit('plPediment',0xf6d5b4);
 const cornice=lit('plCornice',0xf4e2ca,6,1);
 const plaster=finishMaterial('plLime',0xfff9ec,4,2,'plLimeRelief',.33,.91);
 const ceiling=lit('plCoffer',0xffe6ce,6.96,1);
 const slabOak=roomOak(0xc3a185);
 scene.background=new T.Color(0x3c2515);
 scene.fog=new T.FogExp2(0xf6deba,.0039);
 const ambient=new T.HemisphereLight(0xfff7ee,0xe7dbd3,1.54);
 const day=new T.DirectionalLight(0xfff2d3,1.68);day.position.set(-33,28,13);
 const bounce=new T.DirectionalLight(0xe7f2ff,.68);bounce.position.set(18,14,-16);
 scene.add(ambient,day,bounce);
 const solid=(u,v,w,d)=>room.walls.push([u,v,w/2+.17,d/2+.17,0]);
 const radial=canvas(128,128),ctx=radial.getContext('2d'),a=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [s,v] of [[0,1],[.32,.68],[.71,.17],[1,0]])a.addColorStop(s,'rgba(255,255,255,'+v+')');
 ctx.fillStyle=a;ctx.fillRect(0,0,128,128);const spot=texture(radial);
 const tint=(color,opacity,add=false)=>new T.MeshBasicMaterial({map:spot,color,transparent:true,depthWrite:false,opacity,blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide});
 const shadow=tint(0x0d0604,.82),halo=tint(0xffd768,.22,true),lightPool=tint(0xffdb93,.26,true);
 const ao=(x,z,w,d,y=.012)=>detailPlane(fittings,shadow,x,y,z,w,d,-PI/2);
 const oak=(m,x,y,z,w,h,d,rz=0)=>{let a=piece(bones,m,x,y,z,w,h,d);a.rotation.z=rz;return a};
 const pipe=(o,m,x,y,z,w,h)=>cyl(o,m,x,y,z,w,h,w);
 function line(o,m,x0,y0,z0,x1,y1,z1,r){
  const d=new T.Vector3(x1-x0,y1-y0,z1-z0),s=pipe(o,m,(x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,r,d.length());
  s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return s
 }
 const arch=archGeometry(1.91,6.1),jamb=new T.TorusGeometry(.964,.039,7,36,PI),sill=lit('plLime',0xffecd1,1,.71),metal=lit(null,0x464034);
 const lining=lit('plArchLining',0xfff6df);
 const curve=new T.CylinderGeometry(.96,.96,.386,38,1,true,-PI/2,PI);
 let windowNumber=0;

 function windowBay(o,x,y,z){
  const a=group(o,x,y,z),glass=sunlit[windowNumber++%3];
  piece(a,glass,0,0,.051,1,1,1,arch);
  piece(a,sill,0,5.145,.408,1,1,1,jamb);
  piece(a,sill,0,5.145,.232,1,1,1,curve).rotation.x=-PI/2;
  for(let s of [-1,1]){
   piece(a,sill,s*.988,2.56,.243,.095,5.15,.419);
   piece(a,lining,s*.94,2.56,.214,.017,5.13,.299);
   piece(a,metal,s*.906,2.57,.087,.027,5.16,.041);
   piece(a,metal,s*.456,2.59,.083,.015,5.16,.019)
  }
  piece(a,metal,0,2.56,.089,.021,5.145,.027);
  for(let j=1;j<5;j++)piece(a,metal,0,j*1.027,.089,1.841,.025,.032);
  piece(a,sill,0,.025,.276,2.11,.137,.613);
  piece(a,sill,0,-.083,.209,2.147,.061,.505);
  for(let k=0;k<3;k++){
   const t=(k+1)*PI/4;
   line(a,metal,0,5.145,.087,Math.cos(t)*.92,5.145+Math.sin(t)*.92,.087,.018)
  }
  detailPlane(a,lightPool,0,2.94,.46,3.82,7.73)
 }

 const travelTag=simple(photo('plTravel'));
 // Photographed numerals, with hands that follow time in Los Angeles.
 const timepiece=group(scene,A-.268,10.42,0);timepiece.rotation.y=-PI/2;
 const dial=simple(photo('plArcClock'));dial.transparent=true;dial.depthWrite=false;
 detailPlane(timepiece,dial,0,0,0,1.823,1.823);
 const hourHand=group(timepiece,0,0,.049),minuteHand=group(timepiece,0,0,.071);
 piece(hourHand,ironwork,0,.174,0,.054,.427,.029);
 piece(minuteHand,ironwork,0,.248,0,.029,.567,.021);
 orb(timepiece,ironwork,0,0,.082,.117,.117,.068);
 const westwood=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
 let shownMinute=-1;
 for(let side of [-1,1]){
  const end=group(bones,0,0,side*B);end.rotation.y=side===1?PI:0;
  piece(end,plaster,0,H*.5,0,2*A,H,.16);
  const gable=new T.Shape();gable.moveTo(-A,0);gable.lineTo(A,0);gable.lineTo(2.4,top-H);gable.lineTo(-2.4,top-H);gable.closePath();
  piece(end,plaster,0,H,0,1,1,1,new T.ShapeGeometry(gable));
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
    if(j===0){readingDoor(room,A-.107,0,-PI/2,2.68,walnut,lit('pwWoodpanel',0xc4b198),bronze);continue}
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
   piece(o,cornice,u,2.843,.584,B-8.5,.158,.123);
   detailPlane(o,pediment,8.93*v,3.149,.653,1.97,.516);
   if(side===1&&v===1)detailPlane(o,travelTag,u,2.816,.656,1.32,.286);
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
  piece(end,honey,0,2.8,.318,A*2,.158,.81);piece(end,cornice,0,2.71,.736,A*2,.149,.071);solid(0,side*(B-.2),2*A,.98);
  // Side galleries flanking the octagonal crossing.
  const pitchR=Math.atan2(top-H,A-2.4),len=Math.hypot(top-H,A-2.4),center=(B+A)/2,depth=B-A+.15;
  const z0=side*(A-.15),z1=side*(B+.12);
  function coffers(x0,y0,x1,y1){
   heritagePlane(bones,ceiling,[[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1]],[[0,0],[0,1],[1,1],[1,0]])
  }
  coffers(-2.43,top,2.43,top);
  for(let l of [-1,1]){
   coffers(l*2.4,top,l*(A+.034),H-.013);
   oak(warmTrim,l*(A-.129),H-.068,side*center,.294,.427,depth);
   oak(rib,l*(A-.18),H-.317,side*center,.39,.142,depth);
   oak(warmTrim,l*(A-.24),H-.483,side*center,.174,.232,depth);
   oak(walnut,l*2.421,top-.157,side*center,.174,.32,depth);
   oak(ebony,l*2.41,top-.311,side*center,.234,.071,depth)
  }
  for(let i=0;i<=28;i++){
   let z=side*(A-.14+i*(B-A+.25)/28),r=i%4===0?.143:.084;
   for(let l of [-1,1]){
    oak(rib,l*(A+2.4)/2,(top+H)/2-.058,z,len+.045,.142,r,-l*pitchR);
    oak(honey,l*(A+2.4)/2,(top+H)/2-.137,z,len,.018,.045,-l*pitchR);
    if(i%4===0)oak(trim,l*8.28,9.86,z,.312,.819,.25)
   }
   oak(rib,0,top-.088,z,4.93,.189,r);
   oak(honey,0,top-.187,z,4.883,.025,.049)
  }
 }

 // Pendentives, blind arcade and the painted octagonal crown.
 const D=19.2024,rr=A/Math.cos(PI/8);
 const oct=(m,rt,rb,y,h)=>piece(bones,m,0,y,0,1,1,1,new T.CylinderGeometry(rt,rb,h,8,1,true,PI/8));
 const crossing=lit('plTriangle',0xffe4c7);
 const crown=lit('plCrown',0xffe5ca),fret=lit('plFrieze',0xffe6d2);
 const latticeCrown=lit('plCross',0xffecd2,1,1);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const beam=group(bones,0,0,0);beam.rotation.y=j*PI/2;
   const cj=group(beam,0,0,s*A);
   piece(cj,slabOak,0,14.68,0,16.98,1.99,.38);
   piece(cj,lattice,0,13.8,0,16.92,.36,.56);
   detailPlane(cj,fret,0,14.704,s*.236,6.99,1.51,0,s>0?0:PI);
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
 for(let i=0;i<4;i++){
  const a=group(bones);a.rotation.y=i*PI/2;
  heritagePlane(a,crossing,[[3.12,13.44,A+.15],[A+.15,13.44,A+.15],[A+.15,13.44,3.12]],[[.97,.304],[.028,.061],[.012,.94]]);
  piece(a,bronze,6.05,13.32,6.05,7.34,.12,.15).rotation.y=PI/4;
  piece(a,trim,8.34,11.51,8.34,.44,4.08,.44)
 }
 const arcadeArc=new T.TorusGeometry(.489,.053,8,16,PI);
 for(let i=0;i<8;i++){
  const o=group(bones);o.rotation.y=i*PI/4;
  detailPlane(o,fret,0,14.614,A-.284,7.144,1.696,0,PI);
  for(let j=0;j<6;j++){
   let u=(j-2.5)*1.169;
   piece(o,rib,u,14.727,A-.331,1,1,1,arcadeArc);
   for(let y of [14.071,14.733])piece(o,trim,u-.568,y,A-.341,.211,.097,.175);
   pipe(o,honey,u-.568,14.412,A-.352,.111,.725)
  }
  // The photographed octant tapers to the central pendant. Leave the other sectors independent.
  const left=rr*Math.sin(PI/8),near=4.072,wide=near*Math.tan(PI/8);
  heritagePlane(o,crown,[[-left,15.521,A],[left,15.521,A],[wide,18.513,near],[-wide,18.513,near]],
   [[.041,.025],[.963,.025],[.713,.924],[.291,.924]]);
  heritagePlane(o,latticeCrown,[[-wide,18.507,near],[wide,18.507,near],[0,D,0]],[[.23,0],[.71,0],[.468,1]]);
  line(o,honey,-left,15.489,A,-wide,18.47,near,.104);
  line(o,trim,-wide,18.458,near,0,D,0,.12)
 }
 const lampCover=simple(photo('plLamp')),ring32=new T.CylinderGeometry(.5,.5,1,40);
 const lampUnderside=simple(photo('plLampBase')),diffuser=new T.CircleGeometry(.508,40);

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
  piece(a,lampUnderside,0,-.139*r,0,r,r,1,diffuser).rotation.x=PI/2;
  const glow=new T.Sprite(glowing);glow.scale.set(3.8*r,3*r,1);glow.position.y=.3*r;a.add(glow)
 }
 for(const s of [-1,1])for(const v of [-28,-21,-14,14,21,28])chandelier(s*4.45,v,6.4,12.47,1.04);
 chandelier(0,0,8.34,D,1.84);
 for(let s of [-1,1])for(let u of [-5.78,5.78])chandelier(u,s*5.63,6.95,13.76,1.09);

 // Solid oak chairs, curved splats, seat pad, lower stretchers and carved crest rail.
 function chair(x,z,s,high){
  let a=group(fittings,x,0,z);a.rotation.y=s===1?0:PI;
  piece(a,honey,0,.456,0,.516,.059,.481);piece(a,walnut,0,.407,0,.48,.052,.436);
  for(let k of [-1,1]){
   piece(a,walnut,.225*k,.47,.213,.041,.956,.046).rotation.x=.054;
   piece(a,honey,.218*k,.218,-.184,.046,.431,.047).rotation.z=-k*.046;
   piece(a,honey,k*.219,.186,.018,.034,.033,.436)
  }
  piece(a,trim,0,.98,-.266,1,.044,1,curvedBack);
  for(let i=-3;i<=3;i++){
   piece(a,honey,i*.06,.715,.24-.004*i*i,.024,.447,.027).rotation.x=.068
  }
  for(let k of [-1,0,1])piece(a,walnut,.17*k,.953+.014*k*k,.238-.021*k*k,.191,.088,.056).rotation.y=k*.19;
  piece(a,walnut,0,.223,.217,.44,.047,.038);ao(x,z,1.22,1.08);
  room.seats.push({x,z,a:s===1?0:180,h:0,desk:true,top:high?.945:.821});solid(x,z,.436,.415)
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

 const punched=lit('plPanel',0xd8ad89),lampStrip=lit('plLampBar',0xfef3e7);
 const curvedBack=new T.CylinderGeometry(.522,.522,1,22,1,true,-.49,.98);
 function studyTable(u,v,index,carrel=false){
  let o=group(fittings,u,0,v);
  const len=4.09;
  ao(u,v,6.7,3.62);ao(u,v,5.72,2.3,.016);
  piece(o,walnut,0,.702,0,len,.125,1.57);
  piece(o,honey,0,.779,0,len+.066,.06,1.632);
  for(const a of [-1,1]){
   piece(o,trim,0,.801,a*.808,len+.065,.022,.019);
   piece(o,ebony,0,.739,a*.792,len,.022,.022);
   piece(o,bronze,0,.811,a*.738,len-.099,.007,.009);
   for(let b of [-1,1])piece(o,walnut,1.892*a,.39,b*.595,.093,.624,.12);
  }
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
   for(let j=-1;j<=1;j++)chair(u+1.265*j,v+1.152*s,s,carrel)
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
    for(let l=-5;l<=5;l++)piece(o,honey,l*.365,.997,.206*s,.031,.181,.048)
   }
   for(let i of [-1,1])piece(o,walnut,.68*i,1.017,0,.049,.426,1.52)
  }
  if(!carrel){
   for(let q of [-1.26,0,1.26]){
    readingLamp(o,q,.823,0);
    detailPlane(o,lightPool,q,.8215,0,1.63,1.59,-PI/2);
    detailPlane(o,shaded,q,.824,0,.432,.402,-PI/2)
   }
   for(let s of [-1,1]){
    piece(o,punched,s*1.996,.405,0,.089,.7,1.339);
    piece(o,walnut,s*2.028,.132,0,.108,.071,1.377)
   }
  }else{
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
  for(let s of [-1,1])detailPlane(o,lampStrip,0,1.456,s*.101,3.7,.103,0,s<0?PI:0);
  }
  // Keep the writing area clear at each working seat.
  if(!carrel&&index%3===0)volume(o,1.821,.847,.503,index,.12)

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
 const floorMat=finishMaterial('plTile',0xfff2e3,4.66,17.6,'plRelief',.237,.57);
 const grain=photo('plScuff',1.00001,1.00001).clone();
 grain.colorSpace=T.NoColorSpace;grain.needsUpdate=true;
 floorMat.roughnessMap=grain.clone();floorMat.roughnessMap.repeat.set(4.66,17.6);
 const gloss={value:1};
 floorMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{mirrorGlass:{value:rt.texture},fineFloor:{value:grain},mirrorStrength:gloss});
  shader.vertexShader='varying vec4 vClip;varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvClip=gl_Position; vLocal=position;');
  shader.fragmentShader='varying vec4 vClip; varying vec3 vLocal; uniform sampler2D mirrorGlass; uniform sampler2D fineFloor; uniform float mirrorStrength;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 suv=clamp(vClip.xy/vClip.w*vec2(-.5,.5)+.5,.002,.998);
    float fleck=texture2D(fineFloor,(vLocal.xy+.5)*vec2(4.66,17.6)).r;
    float incidence=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    float amt=(.012+.072*pow(incidence,2.5))*(1.3-.56*fleck);
    vec3 reflection=texture2D(mirrorGlass,suv+vec2(.002,.007)*(fleck-.35),2.8+2.3*fleck).rgb;
    outgoingLight=mix(outgoingLight,reflection,amt*mirrorStrength)*(.94+.094*fleck);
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
 const changeLight=shelfLight([floorMat,plaster,walnut,honey,trim,ebony,tableWood,cloth,cabinetFront,ceiling,rib,books,cab,punched,cornice,crown,fret,crossing,sill,lining,slabOak]);
 const lastView=new T.Matrix4(),lastProj=new T.Matrix4();
 let lastRender=-500,lastSun=-1,lastQuality=-1;
 room.update=()=>{
  const minute=Math.floor(Date.now()/60000);
  if(minute!==shownMinute){
   shownMinute=minute;
   const [h,m]=westwood.format(new Date()).split(':').map(Number);
   hourHand.rotation.z=-(h+m/60)*PI/6;minuteHand.rotation.z=-m*PI/30
  }
  let changed=lastSun!==pref.light||lastQuality!==pref.quality;
  if(changed){
   lastSun=pref.light;lastQuality=pref.quality;
   const q=pref.light;changeLight(q);for(const pane of sunlit)pane.color.setHex([0xffffff,0xfff5df,0xffc58a,0x6a7d9f][q]);
   ambient.intensity=[1.84,1.62,1.27,.83][q];day.intensity=[1.47,1.38,.57,.12][q];
   day.color.setHex([0xfff5eb,0xffedcf,0xffb378,0x6b8cd2][q]);
   coronas.forEach(m=>m.intensity=q>=2?52:28);
   gloss.value=pref.quality===0?0:1;
   if(pref.quality)rt.setSize(pref.quality===2?896:592,pref.quality===2?504:333)
  }
  if(!pref.quality)return;
  eye.updateMatrixWorld(true);
  if(!changed&&(lastView.equals(eye.matrixWorld)&&lastProj.equals(eye.projectionMatrix)&&(!room.readers||performance.now()-lastRender<240)||performance.now()-lastRender<(pref.quality===1?55:25)))return;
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
