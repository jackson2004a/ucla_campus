let paper=false;
function vp(){
 let w=innerWidth,h=innerHeight;
 eye.aspect=w/h;eye.zoom=seat?.desk&&pref.studyView?1:seat?.desk?Math.min(zoom,(studyState.mode==='book'?1.54:2.32)*eye.aspect):zoom;eye.fov=clamp((interior?.i===1?72:60)/Math.sqrt(eye.aspect/1.44),56,94)+(mode==='bike'?4:0);
 eye.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min([1,1.65,2][pref.quality],devicePixelRatio,Math.sqrt([940000,2300000,4000000][pref.quality]/(w*h))));
 renderer.setSize(w,h,false)
}
function lighting(){
 const evening=saveData.sunset=pref.light===2;
 sun.color.setHex(evening?0xffaf68:pref.light===1?0xffdbad:0xfff1de);sun.intensity=evening?2.05:2.74;
 const ambient=world.children.find(o=>o.isHemisphereLight);
 ambient.intensity=evening?1.05:1.33;
 sky.material.color.setHex(evening?0xffcca8:pref.light===1?0xffefdf:0xffffff);
 world.fog.color.setHex(evening?0xffd5ae:0xe5eae6);
 view.style.filter=evening?'sepia(.16) saturate(1.24) brightness(.94)':'none';
 outsideLight(pref.light===3);thumbnails.clear();sx=-999;$('day').title=['切换午后','切换黄昏','切换夜晚','切换清晨'][pref.light]
}
$('day').onclick=()=>{saveData.sunset=!saveData.sunset;lighting();save();notice(saveData.sunset?'黄昏 · 暖光':'午后 · 晴朗')};
function cam(){
 if(sheet.open)return;halt();release();shot=!shot;zoom=1;focusAt(null);document.body.classList.toggle('camera',shot);vp();lighting();
 $('capture').hidden=!shot;$('hud').hidden=shot;document.querySelector('footer').hidden=shot;
 $('styleCam').textContent=paper?'蓝金':'原片';$('lens').textContent='1×';
 document.querySelector('.veil').hidden=shot;marks.visible=!shot;medallions.forEach(o=>o.visible=false);if(!shot)questHud()
}
$('camera').onclick=$('exitCam').onclick=cam;
$('lens').onclick=()=>{zoom=zoom===1?1.5:zoom===1.5?2:zoom<8?zoom+1:1;$('lens').textContent=zoom+'×';eye.zoom=seat?.desk&&pref.studyView?1:seat?.desk?Math.min(zoom,(studyState.mode==='book'?1.54:2.32)*eye.aspect):zoom;eye.updateProjectionMatrix()};
$('styleCam').onclick=()=>{if(!saveData.unlocked)return notice('完成西木寻章解锁蓝金相纸');paper=!paper;$('styleCam').textContent=paper?'蓝金':'原片'};
function snap(png=false){
 if(!shot||sheet.open)return;
 const w=view.width,h=view.height,b=paper?Math.round(.03*w):0,caption=paper?Math.max(58,Math.round(w*.094)):0;
 const photoCanvas=canvas(w+2*b,h+2*b+caption),q=photoCanvas.getContext('2d');
 q.fillStyle='#123462';q.fillRect(0,0,photoCanvas.width,photoCanvas.height);
 renderer.render(activeScene(),eye);q.filter=view.style.filter||'none';q.drawImage(view,b,b);q.filter='none';
 if(focusSpot){
  q.save();q.filter='blur(6px)';q.beginPath();q.rect(b,b,w,h);q.arc(b+focusSpot.x*w,b+focusSpot.y*h,Math.min(w,h)*.255,0,2*PI,true);q.clip('evenodd');q.drawImage(view,b,b);q.restore()
 }
 const label=$('location').textContent;
 if(paper){
  q.fillStyle='#ffd46c';q.font='italic '+w*.05+'px Georgia';q.fillText(label,b,h+2*b+caption*.57,w*.64);
  q.textAlign='right';q.font='bold '+w*.022+'px sans-serif';q.fillText('ucla_campus',w+b,h+2*b+caption*.46);
  q.fillStyle='#fffcf8';q.font=w*.018+'px sans-serif';q.fillText('UCLA    /    '+new Date().toLocaleDateString(),w+b,h+2*b+caption*.77)
 }

 panel('照片预览','<img id="shot" alt="校园照片"><div class="row"><a class="save" id="dl">保存 JPG</a><button id="morePhoto">继续拍摄</button><button class="alt" id="backWalk">返回漫游</button></div>');
 const url=photoCanvas.toDataURL(png?'image/png':'image/jpeg',.955);$('shot').src=$('dl').href=url;
 $('dl').download='UCLA-'+label+'-'+Date.now()+(png?'.png':'.jpg');if(png){$('dl').textContent='保存 PNG';$('dl').click()}
 $('morePhoto').onclick=leave;$('backWalk').onclick=()=>{leave();cam()}
}
$('shutter').onclick=()=>snap();

const bars=new T.Group();eye.add(bars);world.add(eye);
function handle(points,color,r){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
 bars.add(new T.Mesh(new T.TubeGeometry(curve,24,r,10,false),new T.MeshStandardMaterial({color,roughness:.45})))
}
handle([[-.51,0,.05],[-.27,.01,0],[0,-.032,-.025],[.27,.01,0],[.51,0,.05]],0x293035,.018);
for(let s of [-1,1]){
 handle([[s*.335,.01,.013],[s*.423,.005,.03],[s*.522,0,.05]],0x15181d,.029);
 handle([[s*.325,.013,.01],[s*.38,.025,-.06],[s*.5,.02,-.052]],0xb1bcc5,.009);
 handle([[s*.3,0,0],[s*.16,-.045,-.15],[s*.04,-.24,-.13]],0x181a21,.005)
}
handle([[0,-.03,0],[0,-.12,.1],[0,-.27,.14]],0x0d578b,.04);
function setMode(m){
 mode=m;for(let id of ['walk','bike','low','drone'])$(id).classList.toggle('on',id===mode);
 $('flykeys').hidden=!drone;air=vy=0;vp()
}
function land(){
 if(!drone)return;
 const a=drone;drone=null;x=a.x;z=a.z;yaw=a.yaw;pitch=a.pitch;setMode(a.mode)
}
function fly(){
 if(sea||interior)return notice('请先返回校园室外');stand();stopAct();putAway();
 if(drone){if(drone.ret)return land();drone.ret=true;drone.y=Math.max(drone.y,76);notice('自动返航 · U 跳过');return}
 endRoute();drone={x,z,yaw,pitch,mode,y:height(x,z)+49};setMode('drone');pitch=-.67;notice('航拍 · Q 下降 / E 上升 · U 返航')
}
$('walk').onclick=()=>{land();setMode('walk')};
$('bike').onclick=()=>{land();setMode(mode==='bike'?'walk':'bike');if(route)guideTo(route.p,auto)};
$('drone').onclick=fly;
function relocate(X,Z,a,b){
 activeStop=-1;
 leave();campusReturn();endRoute();release();
 const point=safe(X,Z);x=point.x;z=point.z;yaw=a*rad;pitch=b*rad;air=vy=0
}
function travel(i){const p=places[i];chosen=-1;selected=i;relocate(p.x,p.z,p.a,p.b);stamp(p)}
function visit(i){if(i>=4)return travel(i+12);const [,X,Z,a,b]=views[i];chosen=i;selected=i;relocate(X,Z,a,b)}
for(let [id,k] of [['up','KeyE'],['down','KeyQ']]){
 let el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held.add(k)};el.onlostpointercapture=()=>held.delete(k)
}
function walkingBike(){return cycling()&&stair[indexOf(x,z)]}
function cycling(){return mode==='bike'||mode==='low'}
function speed(){const fast=held.has('ShiftLeft')||held.has('ShiftRight');
 return drone?fast?36:19:(walkingBike()?3.8:cycling()?held.has('Space')?0:mode==='low'?fast?9:6.26:fast?10.3:7.16:fast||run?9.5:stick!==null?6.4:4.95)*(boost>0?1.3:1)}
const roofIndex=dataset.buildings.map(([name,h,ls],i)=>[ls,name==='Powell Library'?39:name==='Royce Hall'?36:(centerHeights[i]??h)]);
function floorAir(u,v){
 let y=height(u,v)+5;
 if(u>-144&&u<-30&&v>695&&v<714)y=Math.max(y,height(-87,704)+44.14);
 if(u>-368&&u<-311&&v>545&&v<569)y=Math.max(y,32.6);
 for(let [ls,h] of roofIndex)if(inside(u,v,ls))y=Math.max(y,height(u,v)+h+4);return y
}

