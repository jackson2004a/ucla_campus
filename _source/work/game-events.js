const hunts=[
 ['回声','从 Royce Hall 面朝草坪，往西边的路灯走。',-12,-15,0],
 ['书签','图书馆北面台阶，靠东边的花坛。',17,30,1],
 ['日光','Janss Steps 两段台阶之间，靠近北侧的灯。',-95,4,2],
 ['涟漪','穿过 Wilson Plaza，往学生中心北面去。',-173,34,15],
 ['晚风','从 Bruin Plaza 向东走，过了第一排树就是。',-210,141.5,3],
 ['跃动','到 Pauley Pavilion 正门前的步行区。',-422,129,17],
 ['书页','往北走，在 Young Research Library 南侧寻找。',62,-234,30]
].map(([label,clue,a,b,near],i)=>({label,name:'纪念章 · '+label,clue,near,...safe(a,b),id:i}));
const stalls=[[9, "Ackerman 午餐站", "鸡肉卷 蔬菜三明治 沙拉杯 燕麦拿铁"], [10, "Kerckhoff Coffee", "冰拿铁 抹茶牛奶 美式咖啡 可颂"], [8, "Wooden 果汁吧", "甜橙汁 红莓汁 芒果冰沙 燕麦棒"], [2, "Janss 野餐车", "鸡蛋三明治 曲奇 柠檬茶 蓝莓派"], [3, "Bruin 商店", "蓝金帽 双塔徽章 明信片 帆布包"], [4, "Dickson 烘焙摊", "核桃面包 拿铁 草莓塔 肉桂卷"], [6, "Fowler 小馆", "红茶 火鸡卷 水果杯 青酱面"], [7, "Kaufman 简餐", "蔬菜卷 花生饼 苏打水 香蕉"], [11, "Bruin Walk 餐车", "牛肉塔可 玉米饼 西瓜汁 鳄梨酱"], [12, "Moore 面包房", "贝果 奶酪蛋糕 燕麦奶 草莓苏打水"], [13, "Kaplan 茶摊", "乌龙茶 奶茶 茉莉茶 绿豆糕"], [14, "Haines 三明治", "牛肉堡 素汉堡 土豆条 青柠水"], [15, "SAC 小食站", "酸奶 芝士条 鸡柳 椰子水"], [16, "Drake 运动站", "运动饮料 蛋白棒 坚果包 苹果"], [17, "Pauley 零食车", "爆米花 热狗 可乐 橙味苏打水"], [18, "Tennis 冰饮", "葡萄汁 青瓜水 桃子冰茶 冰激凌"], [19, "草场披萨", "芝士披萨 蘑菇披萨 辣肉披萨 葡萄汽水"], [21, "南区咖啡车", "浓缩咖啡 焦糖拿铁 热巧克力 松饼"], [22, "雕塑园小铺", "画册 纪念笔 书签 水壶"], [25, "科学广场食堂", "鸡肉饭 牛肉饭 咖喱饭 味噌汤"], [27, "Ostin 甜品站", "布丁 甜甜圈 鲜奶 冰美式"], [30, "YRL 阅览咖啡", "冷萃咖啡 抹茶拿铁 巧克力 芝士贝果"], [31, "Anderson 轻食", "沙拉碗 金枪鱼卷 热牛奶 冰红茶"]].map(([i,name,list],j)=>({i,name,food:list.split(' ').map((n,k)=>[n,j<2&&k<2?[[9,6],[5,6]][j][k]:4+(j+k)%8,[4,18].includes(j)?0:25+k*5])}));
const food=stalls.flatMap(s=>s.food);
const item=(icon,name,sub,attr)=>'<button class="item" '+attr+'><i data-i="'+icon+'"></i><div><strong>'+name+'</strong><small>'+sub+'</small></div>›</button>';
views.push(...zones.map(p=>[p.name,p.x,p.z,p.a,p.b]));
function oldActivities(){panel('明信片机位',views.map(([n],i)=>item('camera',n,'前往经典机位并开启取景器','scene="'+i+'"')).join(''));buttons('scene',i=>{visit(i);cam()})}
const medallions=[];
for(let p of hunts){
 let o=new T.Group();o.position.set(p.x,height(p.x,p.z)+1.25,p.z);
 const m=new T.Mesh(new T.CylinderGeometry(.4,.4,.085,36),new T.MeshStandardMaterial({color:0xf9c13e,roughness:.32,metalness:.32,emissive:0x8c5005}));
 m.rotation.x=PI/2;o.add(m);
 const ring=new T.Mesh(new T.TorusGeometry(.36,.024,8,48),new T.MeshBasicMaterial({color:0xffedac}));ring.position.z=.05;o.add(ring);
 const star=new T.Shape();for(let i=0;i<10;i++){let a=i*PI/5,r=i%2?.13:.278;star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 star.closePath();const core=new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:0x123a60,side:T.DoubleSide}));core.position.z=.051;o.add(core);
 world.add(o);medallions.push(o)
}
function questHud(){
 $('challenge').hidden=!saveData.tour;$('objective').textContent='西木寻章　'+saveData.found.length+' / 7';
 medallions.forEach((o,i)=>o.visible=saveData.tour&&!saveData.found.includes(i));
}

function journal(){
 const next=hunts.find(p=>!saveData.found.includes(p.id)),on=saveData.tour;
 panel('西木寻章 · '+saveData.found.length+' / 7',next?
 '<div class="note"><b>下一枚 · '+next.label+'</b><p>'+next.clue+'</p>靠近金色纪念章，按 E 或点收集。顺序不限。</div><div class="row"><button id="startH" class="gold">'+(on?'跟随线索':'开始寻章')+'</button><button id="helpH">自动带路</button>'+(on?'<button class="alt" id="quitH">暂停任务</button>':'')+'</div>'+hunts.map(p=>'<div class="item"><span class="tag '+(saveData.found.includes(p.id)?'yes':'')+'">'+(saveData.found.includes(p.id)?'✓':p.id+1)+'</span><div><strong>'+p.label+'</strong><small>'+places[p.near].name+'</small></div></div>').join(''):
 '<div class="note">七枚纪念章已集齐。蓝金相纸已永久解锁，还可以重新体验寻章。</div><div class="row"><button class="gold" id="album">拍一张纪念照</button><button id="again">再玩一次</button></div>');
 if(next){
  const start=f=>{campusReturn();saveData.tour=true;save();questHud();guideTo(next,f)};
  $('startH').onclick=()=>start(false);$('helpH').onclick=()=>start(true);
  if(on)$('quitH').onclick=()=>{saveData.tour=false;save();questHud();endRoute();leave()}
 }else{
  $('album').onclick=()=>{leave();paper=true;cam()};
  $('again').onclick=()=>{saveData.found=[];save();journal()}
 }
}
$('hint').onclick=journal;
function take(p){
 if(saveData.found.includes(p.id))return;
 fx(780,.18);saveData.found.push(p.id);saveData.coins+=8;if(route?.p===p)endRoute();
 if(saveData.found.length===7){saveData.tour=false;saveData.unlocked=true;journal()}
 notice('收集「'+p.label+'」　+8 金币');save();questHud()
}
function interact(){
 let act=null,label='';
 if(!drone&&!shot&&!auto){
  let token=hunts.find(p=>saveData.tour&&!saveData.found.includes(p.id)&&dist(p,here())<3.3);
  const s=stalls.find(s=>dist(here(),places[s.i])<8);
  const stop=nearestBus();
  if(token){label='收集「'+token.label+'」';act=()=>take(token)}
  else if(stop){label='上车 · '+stop.line+' '+stop.name;act=()=>boardBus(stop)}
  else if(dist(here(),places[8])<9){label='羽毛球 · Pardee Gym';act=shuttleMenu}
  else if(s){label=s.name+' · 点单';act=()=>shop(s)}
  else if(nearHoop()){label='五球挑战 · 开始';act=courtMenu}
 }
 if(!shot&&!drone&&!auto&&dist(here(),places[16])<8){label='百米冲刺';act=startSprint}
 if(!drone&&!shot&&!auto&&!label){
  const i=[1,0,9].find(i=>dist(here(),places[i])<9);
  const ev=[[19,1],[4,1],[20,2]].find(([idx])=>dist(here(),places[idx])<6);
  if(i!=null&&!(i===1&&chosen===0&&yaw>-1.4&&yaw<1.4)&&!(i===0&&chosen===1&&Math.cos(yaw)<0)){label='进入 '+places[i].name;act=()=>enterRoom(i,'hall')}
  else if(ev){label=events[ev[1]][1];act=()=>playEvent(ev[1])}
 }
 if(seat||interior||sea)act=null;
 ctxAction=act;$('action').hidden=!act;
 if(act)$('action').textContent=label+'　E'
}
$('action').onclick=()=>ctxAction?.();

