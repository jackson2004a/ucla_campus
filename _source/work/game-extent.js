const edges={west:-661,east:308,north:-357,south:796};
const zones=[
 ['Drake Stadium','德雷克田径场 跑道 冲刺',-516,78,-22,2,'在白色起跑线挑战百米冲刺。沿弯道跑一圈，也可以从空中看椭圆跑道。','百米跑道','运动区'],
 ['Pauley Pavilion','保利体育馆 球馆 体育馆',-422,129,180,9,'透过钢桁架看蓝色玻璃幕墙，在球馆前挑战五球投篮。','球馆北门','运动区'],
 ['Los Angeles Tennis Center','洛杉矶网球中心 网球场',-574,231,0,0,'穿过蓝色硬地球场，试试从球网边缘拍一张低机位照片。','蓝色球场','运动区'],
 ['Intramural Field','校内运动场 IM 草场 足球',-417,81,-12,0,'从草地南端穿过白色中线，在球门前回望 Pauley Pavilion。','绿茵球场','运动区'],
 ['Spaulding Field','橄榄球 训练场',-468,319,82,-2,'两片训练场并排铺开，沿白线寻找蓝金色端区。','橄榄球训练场','运动区'],
 ['Inverted Fountain','倒置喷泉 南校区 水景',135,256,0,-5,'看水面向中央收拢。围着石环绕半圈，试试在黄昏拍照。','倒置喷泉','南校区'],
 ['Murphy Sculpture Garden','墨菲雕塑花园 北校区 雕塑园',181,-272,15,4,'沿草坪小路寻找三组原创抽象雕塑。作品为游戏创作。','雕塑花园','北校区'],
 ['Serenity Pond','静谧池塘 植物园 水池 池畔',95,775,48,-6,'植物园南边的水池。在池畔看涟漪，或从岸边看水中的睡莲。','静谧池塘','植物园'],
 ['Shapiro Fountain','夏皮罗喷泉 喷水池',-17,7,270,1,'喷泉位于 Janss Steps 上方，沿喷泉两侧的路可走到大台阶。','阶顶喷泉','中轴区'],
 ['Court of Sciences','科学广场 南校区 科学庭院 日晷',1,356,180,3,'穿过两栋教学楼之间的林荫道，广场上的天球仪是游戏中的观景装置。','科学庭院','南校区'],
 ['Bunche Hall','邦奇楼 高楼 北校区',149,-180,0,19,'北校区的高层地标，抬头看竖向窗格，还可以用无人机观察露台。','北区高楼','北校区'],
 ['Ostin Music Center','奥斯汀音乐中心 百叶窗',129,184,90,14,'从西侧观察遮阳板、玻璃和金属条交错的立面。','音乐中心','南校区'],
 ['Mathias Botanical Garden','马蒂亚斯植物园 竹林 花园',94,634,160,0,'从北端步道穿过绿荫和竹林，向南前往 Serenity Pond。','竹林步道','植物园'],
 ['Dickson Court North','迪克森北草坪 北庭院',187,-4,0,3,'沿交叉步道穿过草坪，路的另一头是 Perloff Hall。','林荫庭院','北校区'],
 ['Young Research Library','杨氏研究图书馆 YRL',62,-234,0,12,'水平挑檐环绕的研究图书馆。向东走就是雕塑花园。','研究图书馆','北校区'],
 ['Anderson Plaza','安德森商学院 商学院广场',-162,-123,30,10,'沿着砖石小广场穿过校园西北角的商学院建筑群。','商学院广场','北校区']
].map(([name,alias,x,z,a,b,desc,cn,region],j)=>({name,alias,x,z,a,b,desc,cn,region,i:j+16}));
const parks=dataset.areas;
const pondRing=parks.find(p=>p[3]===1562288508)[2];
const extraWalls=[pondRing];
function rectangle(x,z,w,d){
 return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
}
function blockRound(x,z,r){
 extraWalls.push(Array.from({length:28},(_,i)=>[x+r*Math.cos(i*Math.PI/14),z+r*Math.sin(i*Math.PI/14)]))
}
for(const args of [[-29.5,7,4.8],[134.8,242.3,7.85],[0,376,3],[187,-291,2.55],[215,-308,3],[156,-312,2.5]])blockRound(...args);
for(let args of [[-626,30,25,115],[-599,216,8,54],[-539,216,8,54],[-574,215,27,.2],[-422,154,110,5],[144,184,1,25],[-158,-136,20,3]])extraWalls.push(rectangle(...args));
const inPitch=(u,v)=>u>-655&&u<-357&&v>-104&&v<132||u>-616&&u<-526&&v>172&&v<292||u>-480&&u<-375&&v>275&&v<395;


const overhead=idx=>idx===11||idx===46;

// Pairs of piers at the gallery edge, and the posts below the garden pergola.
for(let i of [2,3,5,223]){
 const p=dataset.buildings[i][2],a=i===2?p.slice(3,13):i===3?p.slice(1,11):i===5?p.slice(21,-1).concat(p.slice(0,4)):p.slice(1,16);
 for(let j=i===223?2:1;j<a.length;j+=3){
  const [x,z]=a[j-1],[X,Z]=a[j],t=Math.atan2(z-Z,X-x)+(i===223?Math.PI:0);
  const d=i===223?2.587:1.49;
  blockRound((x+X)/2+Math.sin(t)*d,(z+Z)/2+Math.cos(t)*d,i===223?.16:.61)
 }
}

// Ground clearance at the Faculty Club planter, the P8 sign and Semel palms.
for(const [x,z,r] of [[251.825,212.27,1.03],[-290.51,405.75,.73],[-245.9,723.6,.29],[-245.9,726,.29],[-245.9,728.5,.29]])blockRound(x,z,r);
for(let j=-2;j<=2;j++)blockRound(249.644,214.13+j*3.426,.16);
