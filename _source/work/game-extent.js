const edges={west:-1242,east:511,north:-694,south:1049};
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
 ['Anderson Plaza','安德森商学院 商学院广场',-162,-123,30,10,'沿着砖石小广场穿过校园西北角的商学院建筑群。','商学院广场','北校区'],
 ['Broad Art Center','布罗德艺术中心 艺术楼',128,-320,-41,19,'从艺术中心前的广场端详水平遮阳板。向东走，转过雕塑花园就是戏剧学院。','布罗德艺术中心','艺术区'],
 ['MacGowan Hall','麦高恩剧院 戏剧 电影 电视 TFT',213,-337,-2,16,'从雕塑花园北缘望向戏剧学院，沿北墙小径可以绕回 Broad Art Center。','麦高恩剧院','艺术区'],
 ['School of Law','法学院 法学图书馆 Hugh & Hazel Darling Law Library',365,22,9,15,'法学院位于东侧校园边缘。沿南面的人行道回望塔楼，再沿树荫往西回到 Dickson Court。','法学院','东校区'],
 ['Covel Commons (Sunset Village)','山坡宿舍 会议中心 宿舍区 日落村 The Hill',-712,-31,0,13,'沿露台下方绕到日落村，再从山坡东侧俯瞰运动区。','日落村露台','宿舍区'],
 ['Bradley International Hall','布拉德利 国际中心 留学生 Dashew',-709,308,101,13,'在宿舍区南侧的草坡前回望国际中心。向东穿过网球场旁的步道可回到校园。','国际中心','宿舍区'],
 ['Luskin Conference Center','卢斯金会议中心 酒店 Luskin',-330,253,178,11,'在北侧步道看会议中心的红砖与浅色窗框，再沿 Westwood Plaza 向北。','卢斯金会议中心','南校区'],
 ['Engineering VI','工程六号楼 工学院',-176,255,-148,14,'从北侧近看竖向玻璃带和砖墙窗格，沿东侧步道前往科学广场。','工程六号楼','南校区'],
 ['Terasaki Life Sciences Building','寺崎生命科学楼 生物',126,562,84,13,'沿植物园北侧绕行，观察生命科学楼的玻璃与金属遮阳板。','寺崎生命科学楼','南校区'],
 ['Rieber Hall','里伯厅 宿舍 The Hill Rieber Court',-851,111,1,21,'沿西侧步道上坡，向北是里伯宿舍。顺着楼前小路往西走，可以到 Saxon。','里伯宿舍','山坡西区'],
 ['Rieber Terrace','里伯露台 Vista 宿舍',-901,-6,9,23,'Rieber Terrace 与 Vista 之间的步行街，向西通向 Olympic 与 Centennial。','里伯露台','山坡西区'],
 ['De Neve Plaza','德内夫广场 大学宿舍 Acacia Birch Cedar',-732,168,180,14,'广场两侧是浅色的住宿楼，正对着 De Neve Commons 的弧形门厅。','德内夫广场','宿舍区'],
 ['Hitch Residential Suites','希奇套房 宿舍区 Hitch Suites',-1052,-147,157,6,'沿低层套房之间的小路穿行，观察深色横挂板和黄色窗边。','希奇套房','山坡西区'],
 ['Olympic Hall','奥林匹克宿舍 Makerspace',-990,-15,-89,17,'从东侧看玻璃转角与红色板材，往北走可到 Centennial Hall。','奥林匹克厅','山坡西区'],
 ['Hedrick Summit','海德里克山顶 Hedrick Hall',-948,-222,182,21,'从北侧步道回望宿舍高楼，再沿小路向北去泳池和林荫草地。','山顶宿舍','山坡西区'],
 ['Centennial Hall','百年厅 宿舍',-1061,-106,174,19,'宿舍坐落在山坡北面，隔着小路能看到 Hitch 套房。','百年厅','山坡西区'],
 ['Saxon Commons','萨克森公共空间 Saxon Suites',-966,109,-29,7,'庭院北边是带落地窗的公共空间，西侧小路通向宿舍。','萨克森庭院','山坡西区'],
 ['Spieker Aquatics Center','水上运动中心 Dirks Pool 游泳池',-786,-305,151,1,'从西北侧看室外泳道和岸边看台，东南面是网球场。','露天泳池','日落峡谷'],
 ['Sunset Canyon Recreation Center','日落峡谷休闲中心 公园 Park Pool',-856,-245,-41,9,'穿过林荫步道，向西是家庭泳池，向北可以去 Easton 球场。','日落峡谷','日落峡谷'],
 ['Melnitz Hall','梅尔尼茨楼 影视学院 James Bridges Theater',208,-421,1,11,'从电影学院前的步道向南走，可以回到戏剧学院和雕塑花园。','影视学院','艺术区'],
 ['Geffen Hall','格芬大厅 医学院 David Geffen School of Medicine',-4,917,2,14,'医学院楼前的步道向东连接植物园，西侧是 Stein Plaza。','医学院','医学区'],
 ['Wasserman Building','沃瑟曼楼 眼科中心 Stein Plaza Jules Stein',-212,821,-7,16,'站在 Stein Plaza 中间，东侧是眼科研究所，北侧是 Wasserman。','眼科中心','医学区'],
 ['Dykstra Hall','迪克斯特拉楼 住宿区',-669,267,-60,18,'沿宿舍楼外侧看连续的阳台和玻璃楼梯间，再向北进入 De Neve 广场。','迪克斯特拉楼','宿舍区']
].map(([name,alias,x,z,a,b,desc,cn,region],j)=>({name,alias,x,z,a,b,desc,cn,region,i:j+16}));
const parks=dataset.areas;
const pondRing=parks.find(p=>p[3]===1562288508)[2];
const hillPools=parks.filter(p=>[184623337,44664327,44664328,44664330].includes(p[3]));
const extraWalls=[pondRing,...hillPools.map(p=>p[2])];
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
const youngPass=(x,z)=>x>-8.1&&x<11.1&&Math.abs(z-581.78)<5.26;
