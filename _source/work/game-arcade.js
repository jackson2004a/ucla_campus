const matchNames={bowl:'十瓶保龄球',bags:'草坪沙包投板',kick:'橄榄球射门'},matches={};
function arcMenu(id){
 const desc={bowl:'拖动球道瞄准，设定速度与曲线。十瓶全倒得全中，两球击倒得补中。V 切换远近视角。',bags:'在木板上停住得 1 分，入洞得 3 分。每方四袋，双方分数相抵，平局加投。L 换抛法。',kick:'五次踢球，从 23 码到 50 码。根据横风修正方向；向上滑动也可直接射门。'}[id];
 const resume=matches[id]&&!matches[id].over;
 panel(matchNames[id],'<p>'+desc+'</p><div class="note">本机最佳：'+(saveData.stats[id]??'—')+'</div><div class="line"><label>玩法 <select id="local"><option>单人练习</option><option>双人轮流</option>'+(id==='bags'?'<option>对战电脑</option>':'')+'</select></label>'+(id==='bowl'?'<select id="rounds"><option value="3">3 局</option><option value="10">10 局</option></select>':'')+'</div><div class="row"><button id="startMatch" class="gold">开始新局</button>'+(resume?'<button id="resumeMatch">继续上次</button>':'')+'</div>');
 $('startMatch').onclick=()=>arcade(id,$('local').selectedIndex,Number($('rounds')?.value||0));if(resume)$('resumeMatch').onclick=()=>arcade(id,-1,0)
}
function rackPins(){return Array.from({length:10},(_,i)=>{const j=Math.floor((Math.sqrt(1+8*i)-1)/2);return {x:(i-j*(j+1)/2-j/2)*.415,z:.845+j*.042,up:true}})}
function bowlingScore(frames){
 const rolls=frames.flat();let total=0,n=0;
 for(let i=0;i<frames.length;i++){
  const a=frames[i],v=a.reduce((s,p)=>s+p,0);
  total+=v;if(i<frames.length-1){
   if(a[0]===10)total+=(rolls[n+1]||0)+(rolls[n+2]||0);
   else if(v===10)total+=rolls[n+2]||0
  }n+=a.length
 }
 return total
}
function makeMatch(id,type,count){
 const p=()=>({pins:rackPins(),frames:[[]],score:0,tries:0});
 return {id,type,players:type?[p(),p()]:[p()],count:count||(id==='kick'?5:4),turn:0,wind:id==='bowl'?0:.11,over:false,aim:0,speed:62,curl:0,marks:[],label:'拖动瞄准 · 空格出手',high:false}
}
function resolvePlay(m,s){
 const p=m.players[m.turn],ball=m.id==='bowl',bags=m.id==='bags';let next=true,r=0;
 if(ball){
  const standing=p.pins.filter(k=>k.up);
  let hit=standing.filter(k=>Math.abs(k.x-(s.aim+Math.pow(k.z,2)*s.curl*.006))<.256&&Math.abs(s.aim)<1.08);
  for(let n=0;n<4;n++){
   const spread=hit.slice();
   for(const q of standing)if(!hit.includes(q)&&hit.some(k=>q.z>k.z&&Math.abs(q.x-k.x)<.272&&s.speed>12+n*9+Math.abs(q.x)*24))spread.push(q);
   hit=spread
  }
  if(Math.abs(s.aim+s.curl*.0045)<.044&&hit.length===10)hit=hit.filter(q=>q.x<.61);
  if(s.speed>=59&&Math.abs(Math.abs(s.aim+s.curl*.0045)-.115)<.068&&hit.length>=6)hit=standing;
  hit.forEach(k=>k.up=false);r=hit.length;
  const f=p.frames.at(-1),clear=p.pins.every(k=>!k.up);f.push(r);
  const last=p.frames.length===m.count;
  next=last?(f.length===3||f.length===2&&f[0]+f[1]<10):clear||f.length===2;
  if(next){p.tries++;if(!last)p.frames.push([])}
  if(clear||next)p.pins=rackPins();
  p.score=bowlingScore(p.frames);
  m.label=r===10?'全中！':clear?'补中！':'击倒 '+r+' 瓶'
 }else{
  if(bags){
   const d=Math.hypot(s.x*.31,(s.z-.81)*1.65);
   r=d<.079?3:Math.abs(s.x)<.93&&s.z>.39&&s.z<.985?1:0;
   m.marks.push({...s,player:m.turn,pts:r});m.label=['滑出木板','落在板上 +1','','入洞！+3'][r]
  }else{
   r=Number(Math.abs(s.x)<.51&&s.speed>=30+(.92*[23,30,36,43,50][p.tries]));
   m.label=r?'命中！':Math.abs(s.x)>=.51?'偏出门柱':'力量不够'
  }
  p.score+=r;p.tries++
 }
 m.previous=s;
 if(next)m.turn=(m.turn+1)%m.players.length;
 m.over=m.players.every(q=>q.tries>=m.count);
 if(m.over&&bags&&m.type&&m.players[0].score===m.players[1].score){m.count++;m.over=false;m.label+=' · 平局加投'}
 m.wind=ball?0:Math.sin((p.tries+1)*5.2+m.turn*2)*.29;
 if(m.over&&m.type){
  let d=m.players[0].score-m.players[1].score;
  m.label=!d?'平局':(d>0?'玩家 1':m.type===2?'电脑':'玩家 2')+' 胜出 · 净胜 '+Math.abs(d)+' 分'
 }
 return r
}
function makeShot(m){
 let x=m.aim+m.wind*(m.high?1.35:1),z=m.id==='bags'?(m.speed/100*1.06+(m.high?.025:.145)):1;
 return {x,z,aim:m.aim,speed:m.speed,curl:m.curl,high:m.high}
}
function ball2d(g,x,y,r,color,oval=1){
 g.save();g.translate(x,y);g.scale(1,oval);
 const c=g.createRadialGradient(-.34*r,-.41*r,.03*r,0,0,r);c.addColorStop(0,'#fffbde');c.addColorStop(.37,color);c.addColorStop(1,'#131924');g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,PI*2);g.fill();g.restore()
}
function drawField(c,m,s,t){
 const q=c.getContext('2d'),b=m.id==='bowl',l=m.id==='bags',p=m.players[m.turn],h=m.far?102:132;
 const poly=(col,...a)=>{q.fillStyle=col;q.beginPath();for(let k=0;k<a.length;k+=2)q.lineTo(a[k],a[k+1]);q.closePath();q.fill()};
 const text=(txt,x,y,size=23,color='#fff')=>{q.fillStyle=color;q.font='bold '+size+'px Georgia';q.textAlign='center';q.fillText(txt,x,y)};
 q.save();q.fillStyle='#152332';q.fillRect(0,0,900,510);
 if(b){
  q.fillStyle='#0c121c';q.fillRect(0,0,900,131);
  for(let j=-1;j<=1;j++){
   q.fillStyle='#225d77';q.fillRect(311+j*311,20,278,78);
   text(j===0?'W E S T W O O D':'LANE  0'+(j+3),450+j*311,67,23,'#ffdf8b')
  }
 }else{q.drawImage(loaded[l?'westwood':'paul'],0,-95,900,365);q.drawImage(loaded.grass,0,168,900,342)}

 const X=(a,d)=>450+a*(b?(m.far?247:301)-d*(m.far?148:195):l?216-107*d:274-118*d);
 const Y=d=>470-(b?470-h:l?289:261)*d;
 if(b){
  for(let j=-2;j<=2;j++){
   for(let i=0;i<20;i++){
    const u=j*2.58-1+i*.1;
    poly(['#ac7138','#d8a568','#eab56f','#c68e54'][i%4],X(u,0),510,X(u,1),h-12,X(u+.104,1),h-12,X(u+.104,0),510)
   }
   for(let i=0;i<7;i++)text('▲',X((i-3)*.24+j*2.58,.46),Y(.46)+Math.abs(3-i)*8,13,'#723923')
  }
  for(let v of p.pins.slice().reverse())if(v.up){
   let u=X(v.x,v.z),y=Y(v.z);
   q.save();q.translate(u,y);if(s&&t>.9&&Math.abs(v.x-s.x)<.65)q.rotate((t-.9)*13);
   ball2d(q,0,-16,12,'white',1.6);q.fillStyle='#e8e1da';q.fillRect(-6,-43,12,22);q.fillStyle='#b33219';q.fillRect(-6,-39,12,6);ball2d(q,0,-46,8,'white');q.restore()
  }
 }else if(l){
  const board=(a,d,y,w,col)=>poly(col,X(a,d),Y(d),X(-a,d),Y(d),X(-w,y),Y(y),X(w,y),Y(y));
  board(.94,.39,.99,.94,'#d0a66c');board(.88,.41,.976,.88,'#10537c');board(.67,.41,.97,.67,'#eec465');board(.63,.42,.96,.63,'#286a91');
  q.fillStyle='#101720';q.beginPath();q.ellipse(450,Y(.81),32,18,0,0,7);q.fill();text('U C L A',450,Y(.56),25,'#f8e8c5');
  for(let a of m.marks)if(a.pts===1){q.fillStyle=a.player?'#ffe181':'#b22e1b';q.fillRect(X(a.x,a.z)-16,Y(a.z)-10,32,21)}
 }else{
  for(let i=0;i<7;i++){let y=Y(i/6);q.fillStyle='#fffafaad';q.fillRect(0,y,900,3);text(''+(i+1)*1+'0',170,y-6,18)}
  q.fillStyle='#ffcc35';q.fillRect(447,121,7,92);q.fillRect(365,121,170,7);for(let x of [365,529])q.fillRect(x,12,7,115)
 }
 q.strokeStyle='#fffce5';q.lineWidth=3;q.setLineDash([9,9]);q.beginPath();q.moveTo(450,468);q.lineTo(X(m.aim,b?.9:l?.81:1),b?Y(.9):l?Y(.81):100);q.stroke();q.setLineDash([]);
 const shot=s||{x:0,z:0,aim:0,curl:0,speed:0};
 let d=t*shot.z,u=X(b?t*(shot.aim+shot.curl*.006*t*t):t*shot.x,d),v=Y(d)-(b?0:Math.sin(t*PI)*(l?(shot.high?202:99):211));
 if(!l&&!b)v-=t*(shot.speed-([23,30,36,43,50][Math.min(4,p.tries)]*.92))*3.1;
 if(l){q.fillStyle=m.turn?'#ffe181':'#b22e1b';q.fillRect(u-25+9*t,v-17,51-17*t,34-12*t)}
 else ball2d(q,u,v-21,33-22*t,b?'#2d8db1':'#b9552a',b?1:1.43);
 q.restore()
}
function arcade(id,type,count){
 const b=id==='bowl',l=id==='bags';
 if(b)enterRoom(9);else travel(l?4:20);
 const m=type===-1?matches[id]:(matches[id]=makeMatch(id,type,count));
 const dial=(name,k,min,max)=>'<label>'+name+'<input type="range" id="'+k+'" min="'+min+'" max="'+max+'"></label>';
 panel(matchNames[id],'<div class="scores" id="score"></div><canvas id="arc" class="playCanvas" width="900" height="510"></canvas><div class="scores" id="playInfo"></div><div class="dial">'+dial('瞄准','aim',-130,130)+dial(b?'球速':'力量','speed',10,100)+(b?dial('曲线','curl',-100,100):'')+'</div><div class="row"><button class="gold" id="strike"></button>'+(b||l?'<button id="variation"></button>':'')+'<button id="repeatPlay" class="alt">慢放</button><button class="alt" id="resetPlay">选模式</button></div>',true);
 let active=null,at=0,replay=false,c=$('arc'),cpuAt=0;
 function ui(){
  const q=m.players[m.turn],bot=m.type===2&&m.turn;
  $('score').textContent=m.players.map((p,i)=>((m.turn===i&&!m.over)?'▶ ':'')+(m.type===2&&i?'电脑':'P'+(i+1))+'　'+p.score+' 分'+(b?'　'+p.frames.map(a=>a.map((n,k)=>n===10?'X':k&&n+a[k-1]===10?'/':n).join(' ')).join(' | '):'')).join('　　 ')+(m.over?'　终场':'　· '+Math.min(q.tries+1,m.count)+' / '+m.count);
  $('playInfo').textContent=m.label+(m.over?'':b?'':('　'+(l?'':([23,30,36,43,50][q.tries]+' 码　'))+'风 '+(m.wind>0?'→':'←')+Math.abs(m.wind*10).toFixed(1)+' m/s'));
  $('aim').value=m.aim*100;$('speed').value=m.speed;if(b)$('curl').value=m.curl;
  if(b||l)$('variation').textContent=b?(m.far?'近景':'远景'):(m.high?'高抛':'滑投');
  $('strike').textContent=m.over?'再来一局':bot?'电脑出手中':b?'投球':l?'抛出':'射门';
  $('strike').disabled=!!active||!!(bot&&!m.over);$('repeatPlay').disabled=!m.previous||!!active;
  if(bot&&!active&&!m.over)cpuAt=performance.now()+850;
 }
 function go(again=false){
  if(active)return;
  if(m.over&&!again)return arcade(id,m.type,b?m.count:0);
  replay=again;active=again?m.previous:makeShot(m);at=performance.now();fx(115);ui()
 }
 function draw(t){
  if(!active&&cpuAt&&t>cpuAt&&m.type===2&&m.turn&&!m.over){
   m.aim=-m.wind+(Math.random()-.5)*1.03;m.speed=62+(Math.random()-.5)*19;go()
  }
  const k=active?clamp((t-at)/(replay?2430:963),0,1):0;drawField(c,m,active,k);
  if(k<1)return;
  if(!replay){
   const r=resolvePlay(m,active);fx(r?720:142,.23);
   if(m.over){saveData.coins+=8;saveData.stats[id]=Math.max(saveData.stats[id]||0,m.players[0].score);save()}
  }active=null;ui()
 }
 const busy=()=>active||m.over||m.type===2&&m.turn;
 let start;
 function aim(e){
  if(busy())return;
  const a=c.getBoundingClientRect();
  m.aim=clamp((900*(e.clientX-a.left)/a.width-450)/(b?120:l?128:156),-1.3,1.3);ui()
 }
 c.onpointerdown=e=>{start=e.clientY;c.setPointerCapture(e.pointerId);aim(e)};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))aim(e)};
 c.onpointerup=e=>{if(!b&&!l&&!busy()&&start-e.clientY>25){m.speed=clamp(160*(start-e.clientY)/c.clientHeight,10,100);go()}};
 for(let k of ['speed','aim','curl'])if($(k))$(k).oninput=e=>{if(!busy())m[k]=+e.target.value/(k==='aim'?100:1);ui()};
 $('strike').onclick=()=>go();$('resetPlay').onclick=()=>arcMenu(id);$('repeatPlay').onclick=()=>go(true);
 if(b||l)$('variation').onclick=()=>{if(b)m.far=!m.far;else m.high=!m.high;ui()};
 function key(e){
  if(e.type!=='keydown'||e.code==='Escape')return;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('strike').click();return}
  if(busy())return;
  const d=e.shiftKey?1:5;
  const cmd={ArrowLeft:['aim',-d],ArrowRight:['aim',d],ArrowUp:['speed',d],ArrowDown:['speed',-d],KeyA:['curl',-d],KeyD:['curl',d]}[e.code];
  if(cmd&&$(cmd[0])){let el=$(cmd[0]);el.value=+el.value+cmd[1];el.dispatchEvent(new Event('input'));e.preventDefault()}
  if(e.code==='KeyC'){m.aim=0;ui()}
  if(['KeyL','KeyV'].includes(e.code))$('variation')?.click()
 }
 ui();game={draw,key}
}
