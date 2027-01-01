const pockets=[[37,37],[450,32],[863,37],[37,435],[450,440],[863,435]];
let rack=null;
function newRack(type){
 const balls=[],put=(x,y,n)=>balls.push({x,y,n,dx:0,dy:0,down:false});put(226,236,0);
 const ids=type===0?[1,2,3,8]:[1,10,5,11,8,3,4,12,6,14,7,13,15,2,9];
 let j=0;for(let col=0;col<5;col++)for(let row=0;row<=col&&j<ids.length;row++)put(610+col*21.12,236+24.35*(row-col/2),ids[j++]);
 return {type,balls,turn:0,shots:0,angle:0,power:79,busy:false,place:false,over:false,side:[],hint:'点球或拖动瞄准，空格击球'}
}
function billiards(a,dt){
 let motion=false;
 for(const b of a.balls)if(!b.down){
  b.x+=b.dx*dt;b.y+=b.dy*dt;
  let l=Math.hypot(b.dx,b.dy),fr=Math.max(0,1-dt*(.52+128/Math.max(1,l)));
  b.dx*=fr;b.dy*=fr;
  if(pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<23)){
   b.down=true;a.sunk.push(b.n);fx(90,.22);continue
  }
  if(b.x<48||b.x>852){b.dx*=-.82;b.x=clamp(b.x,48,852)}
  if(b.y<48||b.y>424){b.dy*=-.82;b.y=clamp(b.y,48,424)}
  if(l>.01)motion=true
 }
 for(let i=0;i<a.balls.length;i++)for(let j=i+1;j<a.balls.length;j++){
  const u=a.balls[i],v=a.balls[j];if(u.down||v.down)continue;
  let dx=u.x-v.x,dy=u.y-v.y,d=Math.hypot(dx,dy);if(d>=24||!d)continue;
  dx/=d;dy/=d;
  const speed=(v.dx-u.dx)*dx+(v.dy-u.dy)*dy;
  u.x+=dx*(24-d)/2;u.y+=dy*(24-d)/2;v.x-=dx*(24-d)/2;v.y-=dy*(24-d)/2;
  if(speed<=0)continue;
  if(!i&&!a.first)a.first=v.n;
  u.dx+=dx*speed*.985;u.dy+=dy*speed*.985;v.dx-=dx*speed*.985;v.dy-=dy*speed*.985;
  if(speed>130)fx(310,.055)
 }
 return motion
}
const billiardTeam=n=>n===8?8:n<8?1:2;
function poolEnd(a){
 const vs=a.type>=2,team=a.side[a.turn],pot=a.sunk.find(n=>n&&n!==8),black=a.sunk.includes(8);
 let foul=!a.first||a.sunk.includes(0)||!!team&&billiardTeam(a.first)!==(a.onBlack?8:team)||a.first===8&&!a.onBlack;
 if(vs&&!team&&pot&&!foul&&a.shots>1){a.side[a.turn]=billiardTeam(pot);a.side[1-a.turn]=3-a.side[a.turn]}
 if(black){
  const win=a.onBlack&&!foul;
  a.hint=vs?'玩家 '+((win?a.turn:1-a.turn)+1)+' 获胜':win?'清台！共 '+a.shots+' 杆':'黑八提前落袋，挑战结束';
  a.over=true;
  if(win&&!vs){
   const key=a.type?'pool':'practice';saveData.stats[key]=Math.min(a.shots,saveData.stats[key]||999);saveData.coins+=10;save()
  }return
 }
 if(a.type===0&&a.shots>=4){a.hint='四杆用完 · 再试一次';a.over=true;return}
 if(vs&&(foul||!a.sunk.some(n=>n&&billiardTeam(n)===a.side[a.turn])))a.turn=1-a.turn;
 a.place=foul;
 a.hint=foul?'犯规 · 点击空位摆放白球':pot?'漂亮入袋！':'继续瞄准';
 if(foul)a.balls[0].down=true;
 a.cpu=performance.now()+900
}
function poolMenu(){
 panel('Ackerman · 美式台球','<p>点目标球或拖动瞄准。先清彩球，再打黑八。犯规后点台面放置白球。</p>'+['四杆练习','单人清台','对战电脑','同机双人'].map((n,i)=>item('ball',n,i<2?'最佳 '+(saveData.stats[i?'pool':'practice']||'—')+' 杆':'分全色与花色 · 犯规换手','pool="'+i+'"')).join('')+(rack&&!rack.over?'<button class="gold" id="resumePool">继续未完球局</button>':''));
 buttons('pool',i=>{rack=newRack(i);playPool()});if($('resumePool'))$('resumePool').onclick=playPool
}
function playPool(){
 if(interior?.i!==9){enterRoom(9);x=-8.4;z=5.7;yaw=-1;pitch=-.36}
 const a=rack,cue=a.balls[0],cpu=()=>a.type===2&&a.turn===1;
 panel('美式台球','<div class="scores" id="ps"></div><canvas id="pc" width="900" height="472" class="playCanvas"></canvas><div class="scores" id="ph"></div><div class="dial"><label>力度<input id="strength" type="range" min="8" max="100" value="'+a.power+'"></label><button class="gold" id="pushCue">击球</button><button class="alt" id="changePool">选模式</button></div>',true);
 const c=$('pc'),q=c.getContext('2d');
 function sync(){
  $('ps').textContent=(a.type<2?'单人':'玩家 '+(a.turn+1)+'　'+(['未分组','全色','花色'][a.side[a.turn]||0]))+'　·　第 '+a.shots+' 杆';
  $('ph').textContent=a.hint;$('pushCue').disabled=!a.over&&(a.busy||a.place||cpu());$('pushCue').textContent=a.over?'再来一局':'击球'
 }
 function free(u,v){return u>=49&&u<=851&&v>=49&&v<=423&&!a.balls.some(b=>!b.down&&Math.hypot(u-b.x,v-b.y)<25)}
 const targets=()=>a.balls.filter(b=>!b.down&&b.n&&b.n!==8&&(!a.side[a.turn]||a.side[a.turn]===billiardTeam(b.n)));
 function shoot(){
  if(a.over){rack=newRack(a.type);return playPool()}
  if(a.busy||a.place)return;
  a.busy=true;a.sunk=[];a.first=0;a.shots++;a.onBlack=!targets().length;
  cue.dx=a.power*13*Math.cos(a.angle);cue.dy=a.power*13*Math.sin(a.angle);a.hint='…';fx(270);sync()
 }
 function ai(){
  if(a.place){for(let u=101;u<840;u+=33)if(free(u,232)){cue.x=u;cue.y=232;cue.down=false;a.place=false;break}}
  const target=targets()[0]||a.balls.find(b=>b.n===8),hole=pockets.slice().sort(([u,v],[x,y])=>Math.hypot(target.x-u,target.y-v)-Math.hypot(target.x-x,target.y-y))[0];
  let k=Math.atan2(hole[1]-target.y,hole[0]-target.x);
  a.angle=Math.atan2(target.y-cue.y-22*Math.sin(k),target.x-cue.x-22*Math.cos(k))+(Math.random()-.5)*.066;
  a.power=61;shoot()
 }
 let lastTime=0;
 function draw(t){
  if(!a.busy&&!a.over&&cpu()&&t>a.cpu)ai();
  if(a.busy)for(let dt=clamp((t-lastTime)/1000,.001,.08);dt>0;dt-=.004){
   if(!billiards(a,Math.min(dt,.004))){a.busy=false;poolEnd(a);sync();break}
  }
  lastTime=t;
  q.drawImage(loaded.bark,0,0,900,472);q.fillStyle='#472515bc';q.fillRect(0,0,900,472);
  q.fillStyle='#084036';q.fillRect(17,17,866,438);const felt=q.createRadialGradient(450,225,13,450,225,460);felt.addColorStop(0,'#258a70');felt.addColorStop(1,'#0c5a4a');q.fillStyle=felt;q.fillRect(36,36,828,400);
  q.fillStyle='#f1d492';for(let i=0;i<15;i++)for(let j of [9,463])q.fillRect(65+55*i,j,3,3);
  for(let [u,v] of pockets){q.fillStyle='#071a1b';q.beginPath();q.arc(u,v,23,0,7);q.fill()}
  if(!a.busy&&!a.place&&!a.over){
   q.save();q.translate(cue.x,cue.y);q.rotate(a.angle);q.fillStyle='#d8a36b';q.fillRect(-295,-3,268,6);q.setLineDash([6,6]);q.strokeStyle='#fff9';q.beginPath();q.moveTo(20,0);q.lineTo(280,0);q.stroke();q.restore()
  }
  a.balls.filter(v=>!v.down).forEach(b=>{
   ball2d(q,b.x,b.y,12,['#fff','#e6b52d','#25469a','#be2c29','#744488','#dc671d','#00673e','#8d2334','#141414'][b.n>8?b.n-8:b.n]);
   if(!b.n)return;
   q.beginPath();q.fillStyle='white';q.ellipse(b.x,b.y,b.n>8?11:6.7,6.5,0,0,7);q.fill();q.textAlign='center';q.fillStyle='#222';q.font='bold 10px Arial';q.fillText(b.n,b.x,b.y+3.4)
  })
 }
 function aim(e){
  if(a.busy||a.over||cpu())return;
  const b=c.getBoundingClientRect(),u=(e.clientX-b.left)*900/b.width,v=(e.clientY-b.top)*472/b.height;
  if(a.place){if(!free(u,v))return;cue.x=u;cue.y=v;cue.down=a.place=false;a.hint='已放好白球';sync()}else a.angle=Math.atan2(v-cue.y,u-cue.x)
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);aim(e)};c.onpointermove=e=>{if(e.buttons)aim(e)};
 $('pushCue').onclick=shoot;$('strength').oninput=e=>a.power=+e.target.value;$('changePool').onclick=poolMenu;
 function key(e){if(e.type==='keyup'||cpu()||a.busy)return;
  if(e.code==='Space'){e.preventDefault();shoot()}else if(e.code.startsWith('Arrow')){
   e.preventDefault();a.angle+=.018*((e.code==='ArrowRight')-(e.code==='ArrowLeft'));a.power=clamp(a.power+3*((e.code==='ArrowUp')-(e.code==='ArrowDown')),8,100);$('strength').value=a.power
  }}
 sync();game={draw,key}
}
