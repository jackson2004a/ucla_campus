const glyphs={
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 stamp:'M4 21h16M3 17v-3c0-2 6-2 6-5 0-2-2-3-1-5 2-4 6-4 8 0 1 2-1 3-1 5 0 3 6 3 6 5v3Z',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7l4 5-4 5-4-5Z',
 star:'M12 2l3.1 6.4 7 1-5.1 5 .9 7-5.9-3.3-6 3.3 1-7-5-5 7-1Z',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-11v1',
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5 13l2-4 5-1 3 4 4 1M12 8l-2 7 5 2 2 5M10 15l-1 3-4 4',
 bike:'M9 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 16l4-8 4 8H5m8 0 3-8H9L7 5H5m14 11L15 4h-3',
 drone:'M7 5a3 3 0 1 1-3-3m13 3a3 3 0 1 0 3-3M7 19a3 3 0 1 0-3 3m13-3a3 3 0 1 1 3 3M5 5l14 14M5 19 19 5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',

 camera:'M3 6h5l2-3h4l2 3h5l1 2v11l-2 1H4l-2-1V8ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 bag:'M4 7h16l1 14H3ZM8 10V6a4 4 0 0 1 8 0v4',
 arrow:'M12 2 4 21l8-5 8 5Z',
 cup:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 2v2m5-2v2',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2v20M5 5q7 7 0 14M19 5q-7 7 0 14',
 flag:'M5 22V3m0 1c6-6 8 4 15 0v10c-7 4-9-6-15 0'
};
function icons(){document.querySelectorAll('i[data-i]:empty').forEach(i=>i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="'+glyphs[i.dataset.i]+'"/></svg>')}
const places=[
 ['Royce Hall','罗伊斯礼堂 双塔',5.5,-17,0,23,'从双塔下抬头看，左右两侧的钟楼开口并不对称。'],
 ['Powell Library','鲍威尔图书馆 藏书',5.6,30,180,24,'三扇高窗上方是圆形花窗，转身就是 Royce Hall。'],
 ['Janss Steps','扬斯阶梯 台阶 百步梯',-127,7,90,8,'沿着台阶向东上坡，穿过中轴广场到达两座红砖建筑之间。'],
 ['Bruin Plaza','布鲁因广场 熊广场',-233,141.5,90,4,'向东是 Bruin Walk。顺着人行道可以一路走到教学区。'],
 ['Dickson Court','中央庭院 草坪 毕业照',5.5,7,0,18,'站在两座校园地标之间，试试把它们分别拍成明信片。'],
 ['Wilson Plaza','威尔逊广场 广场西',-175,7,90,5,'站在草坡西侧看向 Janss Steps，这里也是穿越校园的好起点。'],
 ['Fowler Museum','福勒博物馆 艺术',-83,-37,0,12,'从博物馆南侧向东走，可以绕到 Royce Hall 的西侧。'],
 ['Kaufman Hall','考夫曼 舞蹈',-169,-28,0,14,'南边就是 Wilson Plaza，适合从这里开始广场漫步。'],
 ['John Wooden Center','伍登体育中心 篮球 投篮 健身',-221,118,253,9,'在运动中心旁挑战五球投篮，看看能否五投全中。'],
 ['Ackerman Union','阿克曼 学生中心 午餐 食堂 餐饮',-193,142,180,18,'在 Bruin Walk 旁补充能量。可在模拟餐台购买午餐。'],
 ['Kerckhoff Hall','克尔克霍夫 咖啡 café coffee',-118,164,180,15,'在学生中心附近停下来喝杯咖啡，再沿 Bruin Walk 出发。'],
 ['Bruin Walk','布鲁因步行道 骑行',-133,143,90,3,'连接学生生活区与教学区的东西向通道。'],
 ['Moore Hall','摩尔 教育',-48,154,180,14,'从教学楼北侧的小路向北，可以走到 Powell 图书馆。'],
 ['Kaplan Hall','卡普兰 人文',55,60,90,11,'人文楼的西侧与图书馆隔路相望。'],
 ['Haines Hall','海恩斯 社会学',86,-16,0,14,'从南侧沿东西向步道往西，可以回到双塔前。'],
 ['Student Activities Center','学生活动中心 SAC',-173,37,180,12,'位于 Wilson Plaza 南侧，沿西面的通道可步行到 Bruin Plaza。']
].map(([name,alias,x,z,a,b,desc],i)=>({name,alias,x,z,a,b,desc,i}));

places.push(...zones);
const storeKey='westwood.explorer.v2';
let durable=true,saveData={visits:[],found:[],coins:65,items:[],best:-1,sunset:false,tour:false};
try{const obj=JSON.parse(localStorage.getItem(storeKey));if(obj)Object.assign(saveData,obj)}catch{durable=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(saveData))}catch{durable=false}
 $('progress').textContent='护照 '+saveData.visits.length+' / '+places.length;$('balance').textContent=saveData.coins}
let noticeTime, x,z,yaw,pitch,mode='walk',drone=null,run=false,boost=0,chosen=0,held=new Set(),drag=null,stick=null,pan=0,push=0,zoom=1,shot=false,auto=false,route=null,last=0,prev=0,sx=-999,sz=-999,air=0,vy=0,game=null,ctxAction=null,clock=0;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),here=()=>({x,z}),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),sheet=$('sheet'),body=$('sheetBody'),rad=PI/180;
function notice(msg){clearTimeout(noticeTime);$('notice').hidden=false;$('notice').textContent=msg;noticeTime=setTimeout(()=>$('notice').hidden=true,3000)}
function release(){held.clear();pan=push=0;stick=drag=null;$('knob').style.transform='none'}
function leave(){game=null;if(sheet.open)sheet.close();release();view.focus({preventScroll:true})}
function panel(title,content,wide=false){
 release();game=null;$('title').textContent=title;body.innerHTML=content;icons();
 sheet.classList.toggle('wide',wide);
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
$('close').onclick=leave;sheet.oncancel=e=>{e.preventDefault();if(game?.pause&&!shuttleMatch?.over)game.pause();else leave()};
sheet.onclick=e=>{if(e.target===sheet){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leave()}};
$('about').onclick=()=>{release();$('info').showModal()};
const buttons=(selector,fn)=>body.querySelectorAll('['+selector+']').forEach(el=>el.onclick=()=>fn(+el.getAttribute(selector)));
const checks=i=>saveData.visits.includes(i);

