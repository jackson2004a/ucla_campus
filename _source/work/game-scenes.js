// Outdoor landmarks share the base campus metre grid and its pathfinder.
for(const p of extraWalls){
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);walls.push([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p])
}
function endBatch(){flush();collect();shapes.clear()}
const white=0xfffcdf,blue=0x0e4273,gold=0xf6bc3b;
const surf=(col,n='stone',h=2)=>mat(col,photo(n,h,h));
const turf=surf(0x88b479,'grass',.74),whitePaint=mat(white),rubber=surf(0x2476ad),ocean=surf(0x3472a9),greenCourt=surf(0x379083);
const discGeo=new T.CylinderGeometry(1,1,1,64);
function tile(x,z,w,d,m,y=.11){plot(m,x-w/2,z-d/2,x+w/2,z+d/2,y)}
function stripe(x,z,w,d,y=.158){tile(x,z,w,d,whitePaint,y)}
function stripeBox(x,z,w,d,s=.14){for(let k of [-1,1]){stripe(x+k*w/2,z,s,d);stripe(x,z+d/2*k,w,s)}}
function circleBand(x,z,r,R,m,y,from=0,len=PI*2){
 for(let i=0;i<96;i++){
  let t=from+len*i/96,u=t+len/96;
  const a=(rad,k)=>pt(x+rad*Math.cos(k),z+rad*Math.sin(k),y);
  quad(m,a(r,t),a(r,u),a(R,u),a(R,t))
 }
}
function poster(n,x,y,z,w,h,angle=0){
 let m=simple(photo(n)),o=finish(plane,m,x,y,z);o.rotation.y=angle;o.scale.set(w,h,1);return o
}
function board(text,x,y,z,w,h,angle=0,bg='#123f6a',fg='#fff8db'){
 const c=canvas(1024,Math.max(64,Math.round(1024*h/w))),q=c.getContext('2d');
 q.fillStyle=bg;q.fillRect(0,0,1024,c.height);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';q.font='italic bold '+Math.min(142,c.height*.61)+'px Georgia';q.fillText(text,512,c.height*.53,947);
 const o=finish(plane,simple(texture(c)),x,y,z);o.rotation.y=angle;o.scale.set(w,h,1);return o
}
function lampTower(x,z,h=24){
 object(cone,0x89979d,x,h/2,z,.19,h,.19);
 box(0x394e60,x,h,z,4.4,2.8,.29);
 for(let j=-2;j<3;j++)for(let k=-1;k<=1;k++)
 object(ball,0xf0eee2,x+.82*j,h+.86*k,z,.352,.352,.28)
}
function goal(x,z,sgn){
 for(let a of [-1,1]){
  box(white,x+a*3.65,1.36,z,.125,2.48,.125);
  box(white,x+3.65*a,.21,z+sgn,.093,.093,2)
 }
 box(white,x,2.6,z,7.4,.12,.12);
 const o=finish(new T.PlaneGeometry(7.3,3.09,22,9),new T.MeshBasicMaterial({wireframe:true,color:0xffffff,transparent:true,opacity:.48}),x,1.4,z+sgn*.96);
 o.rotation.x=-sgn*.684
}
function soccer(x,z){
 tile(x,z,68,108,turf);
 for(let j=-4;j<=4;j++)tile(x,z+12*j,68,6,grass,.12);
 stripeBox(x,z,62,100);stripe(x,z,62,.15);circleBand(x,z,9,9.15,whitePaint,.16);
 for(let k of [-1,1]){goal(x,z+50*k,k);stripeBox(x,z+42*k,39,16);stripeBox(x,z+47*k,18,6)}
}
function addTrack(){
 const x=-557,z=30,r=36.5,h=42.2;
 tile(x,z,102,192,turf,.084);soccer(x,z);
 for(let s of [-1,1]){
  tile(x+s*(r+5),z,10,2*h,rubber,.18);
  circleBand(x,z+s*h,r,r+10,rubber,.18,s<0?PI:0,PI);
  for(let j=0;j<=8;j++){
   let R=r+j*1.25;
   stripe(x+s*R,z,.078,h*2,.193);circleBand(x,z+s*h,R-.046,R+.046,whitePaint,.194,s<0?PI:0,PI)
  }
 }

 tile(-515.5,26,10,125,rubber,.20);
 for(let i=0;i<=8;i++)stripe(-520.5+1.25*i,26,.085,125,.216);
 for(let i of [-22,78])stripe(-515.5,i,10,.24,.218);
 for(let i=0;i<27;i++){
  box(0xafaca2,-613.6-i*.88,.28+i*.24,30,.95,.55+.48*i,115);
  for(let j=0;j<7;j++){
   box(i%5===0?0x3c6895:0x164b7c,-613.6-i*.88,.78+i*.48,30+(j-3)*16,.55,.23,14.6)
  }
 }
 box(0xd6d6c5,-634,14.8,30,6,3.8,48);
 box(0x284967,-630.9,15,30,.25,2.4,47);
 box(white,-634,17,30,9,.5,51);
 board('DRAKE  STADIUM',-630.6,15,30,26,2.85,PI/2);
 for(const a of [-610,-502])for(let b of [-39,99])lampTower(a,b);
 for(let a of [-522,-510])box(blue,a,3.3,-22,.23,6.6,.23);
 board('FINISH    /    100 M',-516,5.9,-22,12,1.49);
}
addTrack();endBatch();
function addCourts(){
 for(let [a,b] of [[-574,215],[-578,278],[-558,278],[-538,278]]){
  tile(a,b,a===-574?40:19,a===-574?51:35,greenCourt);
  tile(a,b,14,28,ocean,.13);
  stripeBox(a,b,10.98,23.8,.077);stripeBox(a,b,8.24,23.8,.075);stripeBox(a,b,8.24,12.8,.066);stripe(a,b,.072,12.8);
  for(let k of [-1,1])box(0x164933,a+k*6.18,.73,b,.12,1.25,.12);
  finish(new T.PlaneGeometry(12.4,.98,100,9),new T.MeshBasicMaterial({color:0x162a2e,wireframe:true,transparent:true,opacity:.74}),a,.74,b);
  box(white,a,1.24,b,12.42,.065,.035)
 }
 for(let k of [-1,1]){
  for(let i=0;i<10;i++)for(let j=-1;j<=1;j++){
   let a=-574+k*(20+i*.82),b=215+15*j;
   box(0x9da5a4,a,.23+i*.23,b,.85,.52+i*.46,15);
   box(i%2?0x337caa:0x275484,a,.6+i*.46,b,.68,.35,13.7);
  }
  for(let j of [-1,1])lampTower(-574+20*k,215+j*27,17)
 }
 for(let i=-3;i<=3;i++){
  box(blue,-574+i*5,1.58,193,5,3,.25)
 }
 board('LOS ANGELES TENNIS CENTER',-574,1.73,193.16,20,2.4);
 board('UCLA',-588,1.7,193.16,6,2,0,'#124a80','#ffcb52');
 board('UCLA',-560,1.7,193.16,6,2,0,'#124a80','#ffcb52');
 tile(-430,15,140,204,turf,.083);
 soccer(-435,39);soccer(-298,-41);
 for(let a of [-498,-364])for(let b of [-83,108])lampTower(a,b);
 for(let z of [309,367]){
  tile(-427,z,102,53,turf);
  for(let k=-9;k<=9;k++){
   stripe(-427+k*4.57,z,.11,48);
   for(let d of [-9,9])stripe(-427+k*4.57,d+z,.37,.13)
  }
  stripeBox(-427,z,91.4,48);
  for(let k of [-1,1]){
   tile(-427+k*48,z,5,48,mat(0x155988),.128);
   box(gold,-427+k*49,1.7,z,.19,3.2,.19);box(gold,-427+k*49,3.35,z,.16,.16,5.75);
   for(let d of [-1,1])box(gold,-427+k*49,7.32,z+2.83*d,.14,8,.14)
  }
 }
 for(let a of [-479,-375])for(let z of [276,398])lampTower(a,z);
}
addCourts();endBatch();
function modern(x,z,w,h,d,dir=1){
 let y=height(x,z);
 box(0x476177,x,y+h/2,z,w,h,d);
 for(let f=0;f<=h;f+=4.1)box(f<1?0x364659:0xd6d0c2,x,y+f,z,w+.92,.81,d+1.24);
 for(let dx=-w/2;dx<=w/2;dx+=3.8){
  for(let s of [-1,1])box(0xede7d8,x+dx,y+h/2,z+s*d*.5,.22,h,.62)
 }
 for(let dz=-d/2;dz<=d/2;dz+=4.2)for(let s of [-1,1])box(0xbdbab1,x+s*w/2,y+h/2,z+dz,.48,h,.15)
 box(0xdad6c8,x,y+h,z,w+1.5,.68,d+1.5);
}

function facades(){
 const x=-419,z=153;
 tile(-419,146,124,22,sand,.096);
 modern(x,208,123,16.4,105);
 box(0x2f4b5d,x,16.8,208,129,.73,111);
 for(let i=-5;i<=5;i++){
  const a=x+i*10.9;
  box(0xe2e7e6,a,9,153.2,.24,16,.35);
  box(0xe3eceb,a,10,153.35,.38,15.8,.36,0,0,.63);
  box(0xdce5e8,a,10,153.15,.38,15.8,.36,0,0,-.63);
 }
 poster('paul',-422,8.21,152.43,28.9,16.23,PI);
 for(let i of [-1,1]){
  box(blue,-422+i*18,9,152.2,3.3,13.1,.21);
  board('UCLA',-422+i*18,12,152,3,1.4,PI,'#144784','#ffcf44');
  for(let j=0;j<7;j++){
   box(0x515863,-422+i*(12+j*3.8),.62,148,.2,1.25,.2);
   tree(-422+i*(24+j*5.42),134,3.6,'jacaranda_tree')
  }
 }
 modern(149,-240,76,49.2,20);modern(205,-223,32,11.8,57);
 for(let j=0;j<=19;j++)box(0xeee3d4,112+j*3.9,mast+25,-229.4,1.05,48.4,1.55);
 board('BUNCHE HALL',150,mast+4,-228.44,16,1.42);
 modern(69,-301,73,25,55);

 // Thin slab edges sit behind the photograph-covered projecting window frames.
 for(let j=0;j<=3;j++)box(0xe9dec6,69,mast+5.925+j*6.21,-273.27,74.061,.193,1.062);
 modern(154,184,18,13.7,24);
 const wood=surf(0xc07953,'bark',4);
 block(wood,147.5,mast+8,184,7,11.2,24);
 poster('ostin',143.78,mast+6.83,184,24.2,13.6,-PI/2);
 for(let j=-5;j<=5;j++)box(0xcda16e,143.46,mast+9,184+j*2.12,.56,9.3,.11);
 board('OSTIN MUSIC CENTER',143.2,mast+4.2,184,16.2,1.26,-PI/2);
 block(stone,-156,1.12,-134.3,17,2.22,.86);
 board('ANDERSON',-156,1.25,-133.81,15.9,1.62,0,'#254456','#eddb9e');
 for(let i=-1;i<=1;i+=2)for(let j=0;j<6;j++){
  tree(-156+13*i,-130+j*4,3.34,'tree_small_02');
  brush(-156+12*i,-130+j*4);
 }
 for(let i=0;i<6;i++)for(let k of [-1,1]){
  const a=187+33*k,b=-80+i*13;
  tree(a,b,5.8,'jacaranda_tree');lantern(a-2*k,b+4)
 }
 for(let i=0;i<8;i++)for(let k of [-1,1])tree(188+37*k,14+i*10,5);
}
facades();endBatch();
const waterFX=[],motion=[];
function waterSurface(geo,x,y,z){
 const tm={value:0};waterFX.push(tm);
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tm,env:{value:photo('sky')},stoneMap:{value:photo('stone')}},
 vertexShader:'varying vec3 w; void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform float tm;uniform sampler2D env,stoneMap;varying vec3 w;
 void main(){
 vec2 p=w.xz;
 float d=sin(8.*p.y+tm+1.7*sin(p.x*2.+tm*.53))+sin(11.*p.x+sin(8.*p.y-tm*1.5)+tm*2.)*.34;
 vec3 v=normalize(cameraPosition-w);
 vec2 noise=vec2(texture2D(stoneMap,p*.124+vec2(tm*.012,0.)).r,texture2D(stoneMap,p.yx*.223+vec2(.0,tm*.023)).g)-.4;
 vec3 n=normalize(vec3(noise.x*.32+d*.034,1.,noise.y*.31+d*.051));
 vec3 refl=reflect(-v,n);
 vec2 uv=vec2(.5+atan(refl.z,refl.x)/6.2832,.5+asin(clamp(refl.y,-1.,1.))/3.14159);
 vec3 sky=texture2D(env,uv).rgb;
 vec3 col=mix(vec3(.06,.255,.231)+noise.x*.14,sky*vec3(.57,.72,.79),.13+.56*pow(1.-clamp(dot(n,v),0.,1.),3.));
 col+=.36*pow(max(dot(refl,normalize(vec3(-.3,.45,-.8))),0.),160.);
 gl_FragColor=vec4(col,1.);}`});
 return finish(geo,m,x,y,z)
}
function addWater(){
 const limestone=surf(0xfadaba,'pave',2);
 const ring=(x,z,r,h)=>{
  const y=height(x,z);
  finish(new T.CylinderGeometry(r,r,h,72),x<0?simple(photo('shapiroRim',33,1)):surf(0xc9836b,'brick',5),x,y+h/2,z);
  finish(new T.CylinderGeometry(r+.08,r+.08,.175,72),limestone,x,y+h,z);
  waterSurface(new T.CylinderGeometry(r-.42,r-.42,.07,72),x,y+h+.1,z)
 };
 ring(-29.5,7,4.68,.56);
 ring(134.8,242.3,7.78,.4);
 for(let k of [-1,1]){
  block(limestone,-31.75,mast+.36,7+k*7.7,1,.72,7.7);
  for(let j=0;j<4;j++)tree(134+k*12,232+j*6,3.08,'jacaranda_tree')
 }
 object(cone,0xddd4c4,-32,mast+9,7,.075,18,.075);
 for(let i=0;i<12;i++){
  let a=i*2*PI/12;
  const u=134.8+9.4*Math.cos(a),v=242.3+9.4*Math.sin(a);
  block(moulding,u,mast+.31,v,2.51,.52,.49,PI/2-a);
  block(limestone,u,mast+.612,v,2.78,.121,.66,PI/2-a)
 }

 for(let i=0;i<166;i++){
  let a=i*2.3979,r=Math.sqrt(i/166)*3.3,s=.19+rand()*.25;
  object(ball,[0x776c5b,0x5c5750,0x615c52,0xa09990][i%4],134.8+r*Math.cos(a),mast+.57,242.3+r*Math.sin(a),s*1.3,.13+rand()*.35,s*.79,a,.23)
 }
 const effects=new T.BufferGeometry(),pts=new Float32Array(720*3);
 effects.setAttribute('position',new T.BufferAttribute(pts,3));
 const jet=new T.Points(effects,new T.PointsMaterial({color:0xe4fbff,size:.064,opacity:.52,transparent:true,depthWrite:false}));
 jet.frustumCulled=false;world.add(jet);
 motion.push(t=>{
  for(let i=0;i<720;i++){
   let a=i*2.39996,q=(t*.81+i*.03171)%1,rad=i<500?q*(.23+.81*(i%11)/10):5.34-2.65*q;
   pts[i*3]=(i<500?-29.5:134.8)+rad*Math.cos(a);
   pts[i*3+2]=(i<500?7:242.3)+rad*Math.sin(a);
   pts[i*3+1]=mast+(i<500?.66+q*(1-q)*(12+i%13*.47):.54+q*(1-q)*.65)
  }
  effects.attributes.position.needsUpdate=true
 });
}
addWater();endBatch();
function animatePlaces(t){for(let m of waterFX)m.value=t*.001;for(let f of motion)f(.001*t);sprintTick(t)}

function addGarden(){
 const edge=pondRing.slice(0,-1);
 const verts=edge.map(([x,z])=>new T.Vector2(x,z));
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(edge.flatMap(([x,z])=>[x,.176,z]),3));
 g.setIndex(T.ShapeUtils.triangulateShape(verts,[]).flat());
 waterSurface(g,0,mast,0);
 for(let [a,b] of edge){
  const r=rand()*.39+.24;
  object(ball,[0x867c71,0x977f69,0x584c42][Math.floor(rand()*3)],a,mast+.2,b,r,r*.64,r,rand()*PI);
  if(rand()<.42)brush(a,b,.6)
 }
 for(let i=0;i<75;i++){
  const a=98+rand()*16,b=752+rand()*28;
  if(!inside(a,b,pondRing))continue;
  const r=.15+rand()*.26;
  object(discGeo,0x537645,a,mast+.209,b,r,.021,r);
  if(i%3===0)for(let j=0;j<8;j++){
   const u=j*PI/4;
   object(ball,i%2?0xffbccc:0xfff6e8,a+.08*Math.sin(u),mast+.28,b+.08*Math.cos(u),.054,.052,.13,u,-.35)
  }
 }
 for(let i=0;i<145;i++){
  let x=52+rand()*114,z=626+rand()*172;
  if((x>84&&x<124&&z>739)||blocked(x,z))continue;
  if(walkLines.some(([a,b,c,d,w])=>gap(x,z,a,b,c,d)<w+.9))continue;
  tree(x,z,2.6+rand()*5.1);
  for(let j=0;j<2;j++)brush(x+rand()*3,z+rand()*3,1.8*rand()+.74)
 }
 for(let j=0;j<41;j++){
  const a=j*.155;
  if(a>2.13&&a<3.1)continue;
  const x=106+Math.cos(a)*(13+5*rand()),z=766+Math.sin(a)*(18+4*rand());
  tree(x,z,4+2.67*rand(),j%3?'island_tree_01':'jacaranda_tree');brush(x,z,1.7)
 }
 for(let j=0;j<11;j++){
  const a=87+j*.85;
  box(0x69503a,a,mast+.61,777.95,.12,1.22,.12)
 }
 box(0x805c37,91.3,mast+1.18,777.95,8.9,.13,.17);
 for(let i=0;i<24;i++)box(i%2?0x976c49:0xa17850,91.4,mast+.091,771.8+i*.26,9.1,.102,.251);
 // The timber path weaves between planted rows.
 for(let j=0;j<104;j++){
  const t=j*.36,x=94+t*.32+Math.sin(t*.21)*1.25,z=631+t,a=.32+.26*Math.cos(t*.21);
  box(j%3?0x9c7150:0x875d38,x,mast+.13,z,4,.12,.405,Math.atan(a));
  if(j%3===0)for(let k of [-1,1]){
   let u=x+k*(3.1+rand()*2.7);brush(u,z,1.12);
   for(let n=0;n<5;n++){
    let h=4+rand()*6;
    object(cone,[0x917e3a,0x657738,0x97a14a][n%3],u+rand()*.89,mast+h*.5,z+rand(),.065,h,.065,0,0,k*.062*rand())
   }
   if(j%6===0)tree(u,z,4.58,'tree_small_02')
  }
 }
 board('MATHIAS BOTANICAL GARDEN',96,mast+1.62,626,7.4,.83,PI,'#1d433c');
}
addGarden();endBatch();

function artPark(){
 for(let [x,z] of [[187,-291],[215,-308],[156,-312],[0,376]])block(moulding,x,mast+.32,z,5.65,.64,5.65);
 const copper=new T.MeshStandardMaterial({color:0xbf6337,metalness:.31,roughness:.39});
 const weave=finish(new T.TorusKnotGeometry(2.17,.37,180,12,2,3),copper,187,mast+3.6,-291);weave.castShadow=true;
 for(let k of [-1,1])block(mat(k<0?0x49606a:0xa48253),215+k*.86,mast+3.93,-308,.73,7.04,1.35,.58,0,-k*.25);
 object(ball,0xdcbc61,215,mast+6.7,-308,1.28,1.28,1.28);
 for(let k=0;k<9;k++)box(0x356862,156,mast+1+k*.56,-312,4,.44,1.5,k*.39);
 for(let i=0;i<56;i++){
  const a=125+rand()*140,b=-347+rand()*84;
  if(inside(a,b,parks.find(q=>q[3]===443668571)[2])&&Math.hypot(a-185,b+284)>14)tree(a,b,3.1+rand()*3.74);
 }
 for(let j of [-1,1]){
  for(let i=0;i<14;i++){
   tree(12*j,329+i*6,3.37,'jacaranda_tree');
   if(i%3===0)lantern(8*j,329+i*6)
  }
 }
 object(ball,0x297e93,0,mast+4,376,1.37,1.37,1.37);
 for(let j=0;j<5;j++){
  const band=finish(new T.TorusGeometry(2.62,.074,8,68),mat(j%2?gold:0xad7b41),0,mast+4,376);
  band.rotation.set(.52,j*.62,-.44);
  motion.push(t=>band.rotation.y=t*.12+j*.62)
 }
 box(0x514942,0,mast+1.5,376,.48,2,.48)
}
artPark();endBatch();
// Additional tree belts at open perimeter and alongside sports grounds.
for(let z=-100;z<390;z+=12){
 for(let a of [-660,-351]){
  if(!blocked(a,z)&&!inPitch(a,z))tree(a,z,4+rand()*2.2)
 }
}
for(let j=0;j<630;j++){
 let a=-655+rand()*950,b=-355+rand()*1075;
 if(inPitch(a,b)||a>-284&&a<115&&b>-134&&b<191||a>25&&b>577||blocked(a,b)||zones.some(p=>Math.hypot(a-p.x,b-p.z)<16))continue;
 if(walkLines.some(([u,v,w,h,r])=>gap(a,b,u,v,w,h)<r+1.75))continue;
 tree(a,b,3.3+rand()*4)
}
endBatch();


// Tree groups at the new periphery and along the public walks.
{
 const rows=[
  [78,-335,6.32],[101,-342,5.08],[124,-346,4.86],[140,-329,5.52],[164,-355,5.66],
  [177,-342,6.24],[234,-346,4.831],[254,-337,6.12],[301,-15,5.254],[333,-13,7.244],
  [350,4,6.123],[390,3,5.514],[408,-14,6.84],[-735,-38,6.51],[-695,-43,6.271],
  [-757,-49,5.434],[-682,-39,6.117],[-719,-50,4.178],[-652,357,5.573],
  [-350,270,3.679],[-312,273,4.151],[-204,259,5.416],[-161,258,5.474],[138,542,6.431],
  [126,580,5.422],[175,599,6.356]
 ];
 for(let [x,z,r] of rows)if(!blocked(x,z)&&!zones.some(q=>Math.hypot(q.x-x,q.z-z)<6))tree(x,z,r,Math.round(r*10)%2?'island_tree_01':'tree_small_02');
 for(let j=0;j<478;j++){
  let a=-782+rand()*1198,b=-478+rand()*1356;
  if(a>-655&&a<295&&b>-354&&b<739||inPitch(a,b)||a>26&&a<193&&b>623||blocked(a,b)||zones.some(p=>Math.hypot(a-p.x,b-p.z)<22))continue;
  if(walkLines.some(([u,v,w,h,r])=>gap(a,b,u,v,w,h)<r+1.61))continue;
  tree(a,b,3+rand()*3.7)
 }
 for(let [u,v] of [[117,-331],[140,-362],[191,-355],[242,-357],[321,-21],[387,-8],[-743,-51],[-678,-53],[-323,277],[-188,265]])if(!blocked(u,v))lantern(u,v)
}
endBatch();
// Shelter belts and the denser canopy above the residence halls.
for(const [ox,oz,w,d,count] of [[-1250,-553,482,759,525],[-1260,215,482,838,272],[-782,-710,1304,238,420],[-731,878,1252,216,174],[409,-442,171,1315,217]]){
 for(let k=0;k<count;k++){
  const a=ox+rand()*w,b=oz+rand()*d;
  if(blocked(a,b)||zones.some(q=>Math.hypot(q.x-a,q.z-b)<20))continue;
  if(parks.some(([,t,r])=>['pitch','swimming_pool','stadium'].includes(t)&&inside(a,b,r)))continue;
  if(walkLines.some(([u,v,w,h,r])=>gap(a,b,u,v,w,h)<r+1.48))continue;
  tree(a,b,3.5+rand()*4.4);
 }
}
endBatch();
// Place trees and lights beside paths; these positions are also used by navigation.
for(let [u,v,r] of [
 [-872,98,5.34],[-839,99,4.74],[-860,94,4.09],[-826,102,5.16],[-840,112,4.42],
 [-916,-18,4.64],[-885,-21,5.01],[-879,-28,4.62],[-913,2,4.28],
 [-751,174,4.94],[-715,172,5.42],[-721,181,3.8],[-745,182,3.43],
 [-1007,-34,5.42],[-1006,2,6.3],[-1013,-27,4.41],[-1017,-4,3.7],
 [-1010,-79,3.75],[-1052,-101,5.6],[-1076,-104,5.39],[-1084,-86,3.36],
 [-938,-204,4.83],[-967,-211,4.6],[-954,108,3.88],[-986,116,4.31],
 [-159,836,4.11],[-232,811,5.7],[-190,806,5.26],[-18,903,4.46],[12,899,4.117]
])if(!blocked(u,v))tree(u,v,r,r>5?'island_tree_02':'tree_small_02');
for(let [u,v] of [[-865,93],[-843,92],[-742,181],[-725,181],[-910,-27],[-890,-28],[-1014,-5],[-1014,-39]])lantern(u,v);
endBatch();
