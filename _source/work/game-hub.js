const pref=saveData.prefs=Object.assign({quality:1,sound:true,labels:false,season:false,light:saveData.sunset?2:0,avatar:0,nick:'',sens:1},saveData.prefs);
saveData.stats??={};saveData.log??={};saveData.stages??=[];
let inHome=false,trip=null,interior=null,sea=null,rod=null,seat=null,gesture=null,carry=null,focusSpot=null,openMode='walk';
const binds=(attr,fn,root=body)=>root.querySelectorAll('['+attr+']').forEach(el=>el.onclick=()=>fn(el.getAttribute(attr),el));
const button=(text,op,style='alt')=>'<button data-op="'+op+'" class="'+style+'">'+text+'</button>';
const icon=n=>'<i data-i="'+n+'"></i>';
Object.assign(glyphs,{
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sound:'M11 4 5 9H2v6h3l6 5ZM15 9q3 3 0 6M18 5q7 7 0 14',
 tune:'M3 6h8m5 0h5M3 12h2m5 0h11M3 18h10m5 0h3M11 4h5v4h-5zM5 10h5v4H5zM13 16h5v4h-5z',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',pause:'M8 5v14m8-14v14',
 jump:'M12 20V4M5 11l7-7 7 7M4 21h16',
 run:'M17 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M3 10l5-3 5 2 3 4 5-1M12 9l-3 5 6 2 2 5M10 14l-5 5H2',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
 games:'M5 7q7-3 14 0l3 10q-1 5-6-2H8q-5 7-6 2ZM6 11h4M8 9v4m7-2h.4M18 10h.4',
 low:'M8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 5l5 9h6l6-8h-3',
 paddle:'M2 3l5 1 2 3-2 2-3-1ZM8 8l8 8M16 14l4 1 2 6-6-2-2-3ZM3 17Q8 9 21 6q-4 11-18 11Z',
 sail:'M2 17h20l-4 4H6ZM11 14H3l8-12ZM14 5l6 9h-6Z'
});
const rides=[['walk','步行','walk'],['bike','骑行','bike'],['low','躺车','low'],['kayak','皮艇','paddle'],['sail','帆船','sail']];
$('firstRide').innerHTML=rides.map(([id,n,k])=>'<button ride="'+id+'">'+icon(k)+n+'</button>').join('');
$('bike').insertAdjacentHTML('afterend','<button id="low">'+icon('low')+'躺车</button><button id="water">'+icon('sail')+'水上</button>');
$('low').onclick=()=>rideMode('low');$('water').onclick=waterMenu;
const refreshOps=()=>{document.querySelectorAll('[data-op=sound]').forEach(e=>{e.style.opacity=pref.sound?1:.55;e.title=pref.sound?'关闭环境音':'开启环境音'})};
let audioCtx,breeze,sfxGain,lastStep=0;
function initSfx(){
 if(!pref.sound||!window.AudioContext)return;
 if(!audioCtx){
  const a=audioCtx=new AudioContext();sfxGain=a.createGain();sfxGain.connect(a.destination);
  const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource(),low=a.createBiquadFilter();low.frequency.value=450;s.buffer=b;s.loop=true;
  breeze=a.createGain();breeze.gain.value=.012;s.connect(low).connect(breeze).connect(sfxGain);s.start()
 }
 audioCtx.resume();sfxGain.gain.value=1
}
function fx(f=240,d=.14,g=.055,to=f*.6){
 if(!audioCtx||!pref.sound)return;const a=audioCtx,t=a.currentTime,o=a.createOscillator(),v=a.createGain();
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.00001,t+d);o.connect(v).connect(sfxGain);o.start();o.stop(t+d)
}
function toggleSound(){pref.sound=!pref.sound;if(pref.sound)initSfx();else if(sfxGain)sfxGain.gain.value=0;refreshOps();save()}
function toggleScreen(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>notice('此浏览器未允许全屏'))}
function cycleTime(){pref.light=(pref.light+1)%4;lighting();save();notice(['清晨 · 晴空','午后 · 金阳','日落 · 晚霞','夜晚 · 灯火'][pref.light])}
$('day').onclick=cycleTime;
const ops={sound:toggleSound,full:toggleScreen,options,controls,activities,character,about:()=>{leave();$('about').click()},tour:startTour,home:showHome,back:leave};
function bindOps(root=body){binds('data-op',op=>ops[op](),root);refreshOps()}
bindOps($('startMenu'));$('more').onclick=pause;
$('dash').onclick=()=>{run=!run;$('dash').classList.toggle('on',run)};
$('jump').onclick=()=>{if(!drone&&!seat&&!sea&&!air)vy=5.5};
function options(){
 panel('环境设置','<div class="row">'+button(icon('sound')+' 环境音','sound')+button(icon('full')+' 全屏','full')+'</div>'+[['light','光照',['清晨','午后','黄昏','夜晚']],['quality','画面',['流畅','均衡','精细']],['season','植被',['常绿','秋色']],['labels','场景地名',['隐藏','显示']]].map(([k,n,v])=>'<h3>'+n+'</h3><div class="strip">'+v.map((a,i)=>'<button class="alt '+(+pref[k]===i?'on':'')+'" opt="'+k+':'+i+'">'+a+'</button>').join('')+'</div>').join('')+'<label class="line">环顾速度<input type="range" id="sensi" min=".4" max="2" step=".1" value="'+pref.sens+'"></label>'+button('完成','back','gold'));
 bindOps();binds('opt',v=>{let [k,n]=v.split(':');pref[k]=+n;lighting();season();vp();save();options()});$('sensi').oninput=e=>{pref.sens=+e.target.value;save()}
}
function controls(){panel('操作指南',[
['移动','WASD 或左摇杆 · 拖动环顾 · 点击地面前往 · 双击自由视角 · Q / E 转向 · PageUp / PageDown 俯仰'],
['出行','1 步行 · 2 骑车 · 3 躺车 · 4 皮艇 · 5 帆船 · Shift 加速 · R 跑步或车铃 · 空格跳跃 / 刹车'],
['探索','V 看实景 · M 地图 · G 跟随 · L 场景 · 6 活动 · C 寻章 · Enter 进出建筑 · X 坐下 / 起身 · N 动作 · Y 挥手'],
['生活','O 商店 · I 背包 · 空格吃喝 · K 收起 · E 互动 · J 钓鱼 · U 球桌旁打台球'],
['拍摄','U 无人机 · Q / E 升降 · P 取景 · 滚轮变焦 · 点按对焦 · L 取消或居中对焦 · Enter 保存'],
['海湾','W 开船 · A / D 转向 · T 换舷 · Z / X 收放帆 · R 自动调帆 · C 视角 · 空格停船 · M 航线'],
['校巴','活动 → BruinBus · E 或回车按铃，C 切换靠窗，空格加速。'],
['视角','C 键或右上角人像键 · 第一 / 第三人称。自习时用「看自己」切换。'],
['图书馆','点击空椅或平面图选座 · M 选楼层 · 靠近门按 E · X 坐下或起身 · T 切换电脑与笔记本 · ← → 翻页 · E 写笔记'],
['菜单','Esc 暂停 / 返回 · H 帮助 · F 全屏']].map(([t,v])=>'<h3>'+t+'</h3><p>'+v+'</p>').join('')+button('知道了','back','gold'));bindOps()}
function pause(){
 panel('暂停漫游','<div class="row">'+button('继续','back','gold')+button('返回首页','home')+button('环境设置','options')+'</div>'+[['games','游戏和活动','球类、水上、寻章与室内','activities'],['person','我的角色','更换装束、查看动作','character'],['map','地图与场景','地标 · 教室 · 航线','map'],['cup','餐饮与纪念品','浏览餐台或打开背包','food'],['info','操作指南','键盘与触控','controls'],['flag','关于','地图与照片来源','about']].map(([i,a,b,k])=>item(i,a,b,'data-op="'+k+'"')).join(''));ops.map=mapNow;ops.food=dining;bindOps()
}
const events=[
 ['bowling','保龄球','Ackerman Union · 3 或 10 局',9,()=>arcMenu('bowl'),'games'],
 ['bags','沙包投板','Dickson Court · 单人 / 人机 / 双人',4,()=>arcMenu('bags'),'flag'],
 ['kick','橄榄球射门','Spaulding Field · 五轮定胜负',20,()=>arcMenu('kick'),'ball'],
 ['hunt','西木寻章','找齐七枚藏在校园里的徽章',0,journal,'star'],
 ['pool','美式台球','Ackerman Union · 八球与练习',9,poolMenu,'ball'],
 ['fish','海湾垂钓','三站挑战 · 试试六种鱼饵',-1,()=>fishMenu(true),'flag'],
 ['sprint','近岸帆船赛','5 道旗门 · 计时',-1,()=>launch('sail',0),'sail'],
 ['reach','防波堤长航','8 道旗门 · 计时',-1,()=>launch('sail',1),'sail'],
 ['basket','五球投篮','John Wooden Center',8,courtMenu,'ball'],
 ['dash','百米冲刺','Drake Stadium',16,startSprint,'run'],
 ['water','海湾自由行','Marina del Rey · 皮艇、帆船、垂钓',-1,waterMenu,'paddle'],
 ['seat','坐看庭院','Dickson Court · 林荫长椅',4,()=>sitAt(0),'sun'],
 ['library','Powell 主阅览室','2F · 书架、彩绘穹顶与自习桌',1,()=>enterRoom(1),'stamp'],
 ['union','学生活动厅','Ackerman Union · 咖啡、球桌',9,()=>enterRoom(9),'cup'],
 ['loft','双塔艺术廊','Royce Hall · 上楼到画廊',0,()=>enterRoom(0),'flag'],
 ['food','美食与商店','餐台、背包和纪念品',10,dining,'cup'],
 ['tour','校园导览','途中随时下车',-2,startTour,'camera'],
 ['passport','校园护照','看看还差几个地标',-2,passport,'stamp'],
 ['cards','明信片取景','选择机位拍照',-2,oldActivities,'camera'],
 ['study','图书馆自习','Powell · 电脑、笔记与专注计时',1,()=>{leave();deskShortcut()},'stamp'],
 ['badminton','羽毛球','John Wooden Center · Pardee Gym · 练习或单打',8,shuttleMenu,'ball'],
 ['bus','BruinBus 校园巴士','U1 南行 · U2 北行 · 靠窗看校园',-2,()=>busMenu(),'flag']
];
function playEvent(i){if(inHome)beginPlay();if(shot)cam();events[i][4]()}
function activities(){
 panel('游戏与活动','<div class="activityGrid">'+events.map(([id,n,d,p,fn,k],i)=>item(k,n,d,'eventid="'+i+'"')).join('')+'</div>',true);
 buttons('eventid',playEvent)
}
$('quests').onclick=activities;
$('favorites').innerHTML=[events.findIndex(e=>e[0]==='study'),events.findIndex(e=>e[0]==='badminton'),events.findIndex(e=>e[0]==='bus'),5].map((i,k)=>'<button eventid="'+i+'" style="--cover:url('+texData[['pwRoomPhoto','woodOriginal','busRef','fishGame'][k]]+')">'+events[i][1]+'</button>').join('');
binds('eventid',i=>playEvent(+i),$('favorites'));
$('startMenu').style.setProperty('--cover','url('+texData.westwood+')');
const origin=$('origin');
origin.innerHTML=places.map(p=>'<option value="'+p.i+'">'+p.name+'</option>').join('')+'<option value="-1">Marina Aquatic Center</option>';
function firstRide(m){openMode=m;document.querySelectorAll('[ride]').forEach(b=>b.classList.toggle('on',b.getAttribute('ride')===m));if(['sail','kayak'].includes(m))origin.value=-1;else if(+origin.value<0)origin.value=0}
binds('ride',firstRide,$('firstRide'));origin.onchange=()=>firstRide(+origin.value<0?'kayak':openMode==='sail'||openMode==='kayak'?'walk':openMode);
function showHome(){
 leave();if(shot)cam();stopTour();campusReturn();endRoute();setMode('walk');visit(0);inHome=true;
 $('startMenu').hidden=false;document.body.classList.add('home');$('notice').hidden=true;firstRide(openMode)
}
function beginPlay(){
 leave();inHome=false;$('startMenu').hidden=true;document.body.classList.remove('home');initSfx();
 const i=+origin.value;if(i<0)return launch(openMode);
 if(courtFrames[i])courtView(i);else if(i<4)visit(i);else travel(i);rideMode(openMode)
}
$('begin').onclick=beginPlay;
