function courtMenu(){
 const near=!drone&&nearHoop();
 panel('五球挑战','<div class="note"><b>John Wooden Center</b><p>点篮筐附近调整瞄准方向，按住蓄力，指针到达金色区域时松开。每次出手都有不同的目标力度。</p>每命中一球获得 2 金币 · 最佳 '+Math.max(0,saveData.best)+' / 5</div><div class="row">'+(near?'<button id="startBall" class="gold">开始投篮</button>':'<button id="courtWalk">带我过去</button><button id="startBall" class="gold">传送并开始</button>')+'</div>');
 if(!near)$('courtWalk').onclick=()=>guideTo(places[8],true);
 $('startBall').onclick=()=>{if(!near)travel(8);startBall()}
}

function startBall(){
 endRoute();panel('五球挑战','<canvas id="playfield" width="800" height="740" aria-label="点画面调整投篮方向"></canvas><div id="score" class="note"></div><div class="row fill"><button id="minus" class="alt">← 左移</button><button id="fire" class="gold">按住蓄力</button><button id="plus" class="alt">右移 →</button></div>');
 const c=$('playfield'),p=c.getContext('2d'),fire=$('fire');
 let count=0,made=0,charging=false,start=0,power=0,aim=400,target=400,ideal=.58,throwAt=null,hit=false,done=false;
 const bg=canvas(800,740),q=bg.getContext('2d');
 let skyFill=q.createLinearGradient(0,0,0,445);skyFill.addColorStop(0,'#5793c6');skyFill.addColorStop(1,'#e9f4ff');
 q.fillStyle=skyFill;q.fillRect(0,0,800,450);
 for(let i=0;i<9;i++)q.drawImage(loaded[i%2?'jacaranda_tree':'tree_small_02'],i*120-210,118+i%3*20,340,354);
 q.fillStyle='#263b48ba';q.fillRect(0,357,800,120);
 q.strokeStyle='#fff4';q.lineWidth=2;
 for(let j=0;j<3;j++){q.beginPath();q.moveTo(0,363+j*39);q.lineTo(800,363+j*39);q.stroke()}
 q.fillStyle='#3f857d';q.fillRect(0,457,800,300);
 q.fillStyle='#20609a';q.strokeStyle='#f8f5dd';q.lineWidth=4;
 q.beginPath();q.moveTo(230,470);q.lineTo(570,470);q.lineTo(700,622);q.lineTo(100,622);q.closePath();q.fill();q.stroke();
 q.beginPath();q.ellipse(400,622,300,71,0,0,PI);q.stroke();
 q.fillStyle='#fff9';q.font='italic bold 30px Georgia';q.textAlign='center';q.fillText('ucla_campus',400,535);
 function update(msg='点画面对准篮筐，按住蓄力，进入金区时松手'){
  $('score').textContent='已投 '+count+' / 5　命中 '+made+'　·　'+msg
 }
 function line(color,width,...pts){
  p.beginPath();p.strokeStyle=color;p.lineWidth=width;
  for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);p.stroke()
 }
 function draw(t){
  p.drawImage(bg,0,0);
  if(charging){let k=(t-start)/1100;power=1-Math.abs(k%2-1)}
  line('#1e3949',22,target,460,target,202);
  p.fillStyle='#fffffff2';p.fillRect(target-138,102,276,156);
  p.strokeStyle='#284868';p.lineWidth=6;p.strokeRect(target-138,102,276,156);p.strokeRect(target-52,157,104,74);
  for(let i=-5;i<=5;i++){
   let u=target+i*10;
   line('#fff',2,u,241,target+i*6+5,310);
   line('#fff',2,u,241,target+i*6-7,310)
  }
  for(let i=0;i<5;i++)line('#fff',2,target-50+4*i,247+i*14,target+50-4*i,247+i*14);
  p.strokeStyle='#e65425';p.lineWidth=10;p.beginPath();p.ellipse(target,239,55,10,0,0,PI*2);p.stroke();
  let bx=400,by=589,r=63,flight=throwAt!==null;
  if(!flight&&!done){
   for(let i=1;i<13;i++){let f=i/13;p.fillStyle='#ffdf89';p.beginPath();p.arc(400+(aim-400)*f,by+(239-by)*f,4,0,PI*2);p.fill()}
   p.strokeStyle='#febe2f';p.lineWidth=4;p.beginPath();p.arc(aim,239,18,0,PI*2);p.stroke()
  }

  if(flight){
   const k=(t-throwAt)/850,f=Math.min(1,k);
   bx=400+(aim-400)*f;by=589-350*f-970*f*(1-f)+(ideal-power)*410*f;r=63-42*f;
   if(k>=1){
    if(hit)by=239+Math.pow(k-1,1.35)*510;
    else{by+=320*(k-1);bx+=(aim>=target?1:-1)*125*(k-1)}
   }
   if(k>1.53){
    throwAt=null;count++;
    if(hit){made++;saveData.coins+=2;save()}
    if(count===5){
     done=true;saveData.best=Math.max(saveData.best,made);save();update('本轮 +'+made*2+' 金币，最佳 '+saveData.best+' / 5');
     fire.textContent='再玩一次';$('minus').disabled=$('plus').disabled=true
    }else{
     target=[400,272,505,322,478][count];ideal=[.58,.72,.46,.67,.81][count];power=0;
     update(hit?'命中！+2 金币':'未命中，再试一次');fire.textContent='按住蓄力'
    }
    fire.disabled=false
   }
  }
  p.save();p.translate(bx,by);p.scale(r/60,r/60);p.rotate(flight?(t-start)*.007:0);
  const grad=p.createRadialGradient(-23,-27,3,0,0,65);grad.addColorStop(0,'#ffb568');grad.addColorStop(.6,'#d75e23');grad.addColorStop(1,'#69240b');
  p.fillStyle=grad;p.beginPath();p.arc(0,0,60,0,PI*2);p.fill();p.clip();
  line('#391e17',4,-60,0,60,0);line('#391e17',4,0,-60,0,60);
  for(let s of [-1,1]){p.beginPath();p.moveTo(50*s,-57);p.quadraticCurveTo(s*4,0,50*s,57);p.stroke()}p.restore();
  p.fillStyle='#12324d';p.fillRect(70,686,660,24);p.fillStyle='#ffcc4e';p.fillRect(70+660*(ideal-.093),686,122,24);
  p.fillStyle='white';p.fillRect(66+660*power,679,8,38)
 }

 function begin(){if(throwAt!==null||charging||done)return;charging=true;start=performance.now();power=0;fire.textContent='松手投篮'}
 function shootBall(){
  if(!charging)return;charging=false;
  throwAt=performance.now();power=1-Math.abs((throwAt-start)/1100%2-1);hit=Math.abs(aim-target)<=35&&Math.abs(power-ideal)<=.093;
  fire.disabled=true;fire.textContent='出手'
 }
 function move(a){if(throwAt===null&&!done)aim=clamp(a,120,680)}
 c.onpointerdown=e=>{let b=c.getBoundingClientRect(),k=Math.min(b.width/800,b.height/740);move((e.clientX-b.left-b.width/2)/k+400)};
 $('minus').onclick=()=>move(aim-16);$('plus').onclick=()=>move(aim+16);
 fire.onpointerdown=e=>{if(!done){fire.setPointerCapture(e.pointerId);begin()}};
 fire.onpointerup=shootBall;fire.onpointercancel=()=>{charging=false;fire.textContent='按住蓄力'};
 fire.onclick=()=>{if(done)startBall()};
 game={draw,key:e=>{if(e.code==='Space'){e.preventDefault();if(done&&e.type==='keydown'&&!e.repeat){startBall();return}if(e.type==='keydown')begin();else shootBall()}else if(e.type==='keydown'&&e.code.startsWith('Arrow'))move(aim+(e.code==='ArrowLeft'?-16:16))}};
 update();draw(performance.now())
}
