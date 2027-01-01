const courses=[
 [[0,70],[36,21],[17,-33],[-43,-12],[-35,62]],
 [[0,65],[53,6],[76,-92],[15,-140],[-59,-111],[-113,-23],[-72,52],[-18,102]]
];
const harborStops=[['训练码头',0,114],['西岸帆影',-111,53],['外港浮标',17,-155],['东岸浅滩',112,-61]];
let harbor;
function waterMenu(){
 panel('Marina del Rey · 海湾','<p>从 UCLA Marina Aquatic Center 出发。水道、赛线与渔场为模拟布局。</p>'+[['sail','扬帆出海','顺风加速 · T 换舷 · C 切换机位'],['paddle','划皮艇','手划或选择航点跟随'],['flag','近岸竞速','5 道旗门 · '+(saveData.stats.r0||'暂无成绩')],['flag','防波堤长航','8 道旗门 · '+(saveData.stats.r1||'暂无成绩')],['star','钓鱼之旅','抛竿、扬竿与收线 · '+saveData.stages.length+' / 3'],['pin','码头散步','在观景平台看船、抛竿']].map(([k,n,d],i)=>item(k,n,d,'marine="'+i+'"')).join('')+button('返回校园','dry'));
 ops.dry=()=>{leave();campusReturn()};bindOps();buttons('marine',i=>i===4?fishMenu(true):launch(i===1?'kayak':i===5?'pier':'sail',i>=2&&i<4?i-2:null))
}
function makeBoat(kind,o){
 let b=group(o),sail=kind==='sail',c=sail?0xe7e4da:0xe6852d;
 orb(b,c,0,.045,0,sail?1.96:.76,.54,4.48);
 orb(b,0x24404e,0,.22,.13,sail?1.39:.53,.22,2.97);
 if(sail){
  for(let s of [-1,1])piece(b,0xf2bd44,.62*s,.294,.12,.28,.11,2.36);
  cyl(b,0xc7c1ad,0,2.96,-1.08,.076,5.89,.076);
  const sailWing=group(b,0,1.04,-1.08),geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute([0,4.65,0,0,0,0,0,.06,2.79],3));geom.computeVertexNormals();
  piece(sailWing,0xfff3dc,0,0,0,1,1,1,geom);piece(sailWing,0x094e80,0,0,1.41,.083,.11,2.82);
  for(let i=0;i<3;i++)piece(sailWing,i===1?0xffb92b:0x1878ad,0,1.64+i*.15,.69,.024,.13,1.35);
  piece(b,0xf04125,.26,5.78,-1.08,.51,.23,.028);b.userData.wing=sailWing
 }else{
  const paddle=group(b,0,.6,-.18);piece(paddle,0x272e30,0,0,0,2.55,.044,.044);
  for(let k of [-1,1])orb(paddle,0xffd039,k*1.1,0,0,.68,.08,.29);
  b.userData.paddle=paddle
 }
 return b
}
function makeHarbor(){
 const scene=new T.Scene(),h={scene};scene.fog=new T.FogExp2(0xe2e8ed,.00282);
 h.sky=new T.Mesh(sky.geometry,sky.material);scene.add(h.sky);
 const light=new T.DirectionalLight(0xffe8c1,2.1);light.position.set(-40,60,-20);
 scene.add(light,new T.HemisphereLight(0xffedd4,0x73999d,1.67));h.light=light;
 const water=new T.ShaderMaterial({
 uniforms:{time:{value:0},dusk:{value:0}},
 vertexShader:'varying vec3 w;uniform float time;void main(){w=position;w.y+=sin(w.x*.74+w.z*.5+time)*.034+cos(w.z*1.1-time)*.033;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform float time,dusk;
 float seaHeight(vec2 p){return sin(p.x*3.+p.y*5.+time*1.3+sin(p.x+time))+cos(p.y*9.+sin(p.x*2.-time)*2.+time*2.)*.64+sin(p.y*18.+p.x*4.-time*4.)*.3;}
 void main(){vec2 p=w.xz;float b=seaHeight(p);vec3 n=normalize(vec3(.14*(seaHeight(p+vec2(.08,0.))-b),1.,.13*(seaHeight(p+vec2(0.,.06))-b)));
 vec3 v=normalize(cameraPosition-w);float d=length(cameraPosition-w);
 float f=pow(1.-max(0.,dot(v,n)),3.);
 vec3 c=mix(vec3(.015,.22,.24),vec3(.23,.47,.62),f*.85)+b*.026;
 float l=pow(max(0.,dot(normalize(v+normalize(vec3(.42,.29,-.86))),n)),220.);
 c+=vec3(1.,.91,.62)*l*3.;c=mix(c,c*vec3(1.31,.79,.7),dusk);
 gl_FragColor=vec4(mix(c,vec3(.68,.78,.85),smoothstep(70.,490.,d)),1.);
 #include <colorspace_fragment>
 }`});
 let g=new T.PlaneGeometry(900,900,320,320);g.rotateX(-PI/2);scene.add(new T.Mesh(g,water));h.water=water;
 const pierWood=mat(0xcdaf88,photo('bark',3,1.3));
 for(let k=0;k<62;k++)piece(scene,pierWood,0,.74,118+k*.39,11,.23,.376);
 for(let k of [-1,1])for(let j=0;j<5;j++)cyl(scene,0x674535,5.31*k,.47,118+j*5,.39,2.84,.39);
 piece(scene,0xd3bb8b,0,.36,159,348,1.12,42);
 piece(scene,0xc9d1cd,0,3.54,153,36,6,14);piece(scene,0x183d52,0,6.69,153,38,.44,16);
 placard(scene,'UCLA     /     MARINA AQUATIC CENTER',0,5.33,145.88,29,1.84).rotation.y=PI;
 for(let j=-5;j<=5;j++)piece(scene,0x24465a,j*3,2.56,145.88,2.49,3,.2);
 for(let k of [-1,1]){
  piece(scene,0x908674,158*k,0,-18,16,3,380);
  for(let i=0;i<29;i++){
   let u=k*(174+rand()*24),v=-209+i*13,a=6+rand()*38;
   piece(scene,mat(i%2?0xefdbbb:0xb5c3c8,photo('windows',3,Math.floor(a/4))),u,a/2,v,19,a,15);
   let f=piece(scene,simple(photo('island_tree_01')),153*k,6.2,v,13,11.7,1,plane);f.material.alphaTest=.47;f.rotation.y=-k*1.52;
   if(i%2===0){let j=makeBoat('sail',scene);j.rotation.y=k*1.23;j.position.set(k*(133+rand()*12),0,v);j.scale.setScalar(1.8)}
  }
 }
 piece(scene,0x8f8b76,0,.24,-207,320,2.44,6);
 for(let i=0;i<30;i++)orb(scene,0x737f86,-281+i*20,2,-350,80,22+rand()*55,62);
 h.kayak=makeBoat('kayak',scene);h.sail=makeBoat('sail',scene);h.flags=group(scene);return h
}
function launch(kind='kayak',race=null){
 leave();campusReturn();endRoute();setMode('walk');
 harbor??=makeHarbor();
 sea={kind,race,target:0,time:0,go:false,speed:0,trim:null,cam:false,splits:[]};
 x=0;z=kind==='pier'?121:111;yaw=0;pitch=kind==='pier'?-.14:-.068;
 harbor.sail.visible=kind==='sail';harbor.kayak.visible=kind==='kayak';harbor.flags.clear();
 if(harbor.crew)harbor.crew.removeFromParent();
 if(kind!=='pier'){
  const person=harbor.crew=visitor(harbor[kind],pref.avatar);
  animatePerson(person,0,'sit');person.rotation.y=PI;
  person.position.set(kind==='sail'?.38:0,-.33,.54)
 }
 if(race!=null)for(const [j,[u,v]] of courses[race].entries()){
  for(const k of [-1,1]){
   const color=k===1?0xde4124:0x098569;
   cyl(harbor.flags,color,u+k*7.4,.39,v,1.19,1.5,1.19);
   cyl(harbor.flags,0xffffff,u+k*7.4,2,v,.08,4,.08);
   const f=placard(harbor.flags,''+(j+1),u+k*7.4,3.34,v,1.51,1.5,k===1?'#d3411b':'#168965','#fff',456);
   f.material.side=T.DoubleSide
  }
 }
 updateExtras();notice(kind==='pier'?'码头 · J 抛竿':'W 前进 · A / D 掌舵 · M 航线')
}
function closeSea(){if(rod)stopFish();sea=null}
function seaMap(){
 panel('海湾航图','<canvas id="bay" width="550" height="550" style="display:block;width:100%;max-height:44vh;object-fit:contain"></canvas><small>点选航点自动前往 · 拖动或按方向键接管</small><div class="strip">'+harborStops.map(([n],i)=>'<button berth="'+i+'">'+n+'</button>').join('')+'</div>'+button('回到校园','dry','gold'));
 buttons('berth',i=>{if(sea.kind==='pier')launch('kayak');leave();sea.to=harborStops[i].slice(1);sea.go=true});ops.dry=()=>{leave();campusReturn()};bindOps();bayPlan($('bay').getContext('2d'))
}
function bayPlan(q){
 let k=q.canvas.width/420;
 q.save();q.scale(k,k);q.fillStyle='#c7d8b5';q.fillRect(0,0,420,420);q.translate(210,235);q.fillStyle='#549bb2';q.fillRect(-150,-204,300,342);
 q.fillStyle='#ffefd8';q.fillRect(-6,118,12,23);
 const pts=sea.race==null?harborStops.map(a=>a.slice(1)):courses[sea.race];q.beginPath();q.strokeStyle='white';q.lineWidth=2;
 for(const [u,v] of pts)q.lineTo(u,v);if(sea.race!=null)q.stroke();
 if(sea.to){q.beginPath();q.moveTo(x,z);q.lineTo(...sea.to);q.stroke()}
 q.textAlign='center';q.font='bold 18px sans-serif';pts.forEach(([u,v],j)=>{q.beginPath();q.fillStyle=j===sea.target?'#ffbe36':'#eff6ee';q.arc(u,v,13,0,PI*2);q.fill();q.fillStyle='#203859';q.fillText(j+1,u,v+6)});
 q.translate(x,z);q.rotate(yaw);q.fillStyle='#b42b23';q.beginPath();q.moveTo(0,-18);q.lineTo(-9,10);q.lineTo(9,10);q.fill();q.restore()
}
function pilot(){if(sea.race==null)return seaMap();sea.to=courses[sea.race][sea.target];sea.go=true}
function sailTick(dt,f,r){
 const a=sea,b=harbor[a.kind];
 if(rod)return fishingTick(dt);
 if(!b){
  x=clamp(x+dt*3.6*(f*Math.sin(yaw)+r*Math.cos(yaw)),-4.95,4.95);
  z=clamp(z+dt*3.6*(r*Math.sin(yaw)-f*Math.cos(yaw)),118.4,140);return
 }
 if(r||f){a.to=null;if(f)a.go=f>0}
 if(a.to){
  const [u,v]=a.to,theta=Math.atan2(u-x,z-v);
  const d=wrap(theta-yaw);yaw+=clamp(d,-2*dt,2*dt);
  if(Math.hypot(u-x,v-z)<3){a.to=null;a.go=false}
 }else yaw+=r*dt*1.34;
 let wind=Math.abs(wrap(yaw-2.21)),ideal=.1+.82*wind/PI;
 if(a.kind==='sail'){
  b.userData.wing.rotation.y=(wrap(yaw-2.21)>0?1:-1)*(.24+(a.trim??ideal));
  b.rotation.z=.092*Math.sin(yaw-2.21)*a.speed/9*(held.has('ShiftLeft')?.48:1)
 }else b.userData.paddle.rotation.z=Math.sin(clock*4.8)*a.speed*.065;
 const pace=a.kind==='kayak'?6.2:(wind<.48?(a.to?3.6:.18):9.8*(.45+.55*Math.sin(wind*.81)))*(1-Math.abs(ideal-(a.trim??ideal))*.76);
 a.speed+=((a.go?pace:0)-a.speed)*dt*2.8;
 let u=x+Math.sin(yaw)*dt*a.speed,v=z-Math.cos(yaw)*dt*a.speed;
 if(Math.abs(u)>126||v<-185||v>128||(v>115&&Math.abs(u)<8)){a.speed=0;a.go=false;a.to=null}else{x=u;z=v}
 if(a.race!=null){
  if(a.go)a.started=true;if(a.started)a.time+=dt;
  const pts=courses[a.race],[p,q]=pts[a.target];
  if(Math.hypot(p-x,q-z)<7.25){
   a.splits.push(a.time.toFixed(2));a.target++;a.to=null;a.go=true;fx(925,.22);
   if(a.target===pts.length){
    let k='r'+a.race,time=a.time.toFixed(2);saveData.stats[k]=Math.min(+time,parseFloat(saveData.stats[k]||Infinity)).toFixed(2)+' s';saveData.coins+=20;save();a.go=false;
    raceBoard(true)
   }
  }
 }
}
function raceBoard(done=false){
 const a=sea,i=a.race;
 panel(done?'完赛 · '+a.time.toFixed(2)+' s':'帆船计时赛','<p>分段累计用时：'+(a.splits.join(' / ')||'尚未过门')+'</p><p>个人最快：'+(saveData.stats['r'+i]||'暂无')+'</p><div class="row">'+button('重赛','againSea','gold')+button('自由航行','freeSea')+(done?'':button('继续','back'))+'</div>');
 ops.againSea=()=>launch('sail',i);ops.freeSea=()=>{leave();a.race=null;harbor.flags.clear()};if(done){a.race=null;harbor.flags.clear()}bindOps()
}
function bayView(){
 const b=harbor[sea.kind];
 harbor.water.uniforms.time.value=clock;harbor.water.uniforms.dusk.value=Math.min(1,pref.light*.5);harbor.light.color.copy(sun.color);
 if(b){
  if(harbor.crew)harbor.crew.visible=sea.cam;
  b.position.set(x,.065*Math.sin(clock*2.3),z);b.rotation.y=-yaw;
  b.rotation.x=.015*Math.sin(clock*3);
  const d=sea.cam?10.65:sea.kind==='sail'?1.32:.77;
  eye.position.set(x-d*Math.sin(yaw),sea.cam?4.91:sea.kind==='sail'?1.26:.9,z+d*Math.cos(yaw));
  if(sea.cam)eye.rotation.x=pitch-.2
 }else eye.position.set(x,2.52,z);
 harbor.sky.position.copy(eye.position)
}
