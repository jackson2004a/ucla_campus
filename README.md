# ucla_campus · Westwood in autumn

[在线试玩](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97) · [De Neve 广场](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&start=DeNevePlaza) · [Olympic Hall](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&start=OlympicHall) · [主阅览室](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=library&wing=main) · [直接自习](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=study) · [U1 校巴](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=bus&line=U1) · [U2 校巴](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=bus&line=U2) · [羽毛球](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=badminton) · [主厅 18-D](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=study&seat=main-18-4) · [Powell 圆厅](https://jackson2004a.github.io/ucla_campus/?v=powell-cdc4de2e97&game=library&wing=dome) · [照片取材册](https://jackson2004a.github.io/ucla_campus/UCLA-Photo-Atlas.html?v=powell-cdc4de2e97)

![Powell 主厅彩绘、绿灯书桌、圆厅与夜间自习厅](UCLA-Powell-Life.jpg)

![De Neve、Olympic Hall、Powell 主厅和同桌自习](UCLA-Campus-Life.jpg)

![自习选座、第三人称和羽毛球](UCLA-Bruin-Views.jpg)

![Powell 图书馆实机画面](UCLA-Study-Views.jpg)

![BruinBus 两条校内路线](UCLA-Bus-Views.jpg)

仓库根目录的 `index.html` 是 GitHub Pages 单机版，可下载后直接打开。源码在 `_source/work/`。在 `_source/` 运行 `python3 work/game-build.py` 可以生成同版本离线文件；网页版另有图标、分享信息与版本标记。

用支持 WebGL 2 的桌面浏览器打开 UCLA-Walk.html。离线单机、无需账号。可两人使用一台设备轮流玩部分活动。浏览器保存护照、金币、背包、衣橱、寻章和最佳成绩；隐私窗口、文件路径变化或清除浏览器数据可能影响存档。

## Powell · 修缮后的阅览室

打开 `?game=library&wing=main` 站在二层主厅。按 **V** 依次对照修缮项目的全景、八角穹顶、星形木格和历史高窗照片；按 **M** 可去圆厅或其他楼层。平桌用单盏绿灯，斜面书桌用长条灯，坐下按 **C** 看桌面或自己。

- [Colins Lozada / Moore Ruble Yudell · Powell Library Seismic Improvements](https://www.moorerubleyudell.com/project/ucla-powell-library-seismic-improvements/)：[主厅](https://www.moorerubleyudell.com/wp-content/uploads/2025/07/598-Pow_0039.jpg)、[穹顶](https://www.moorerubleyudell.com/wp-content/uploads/2025/07/598-Pow_0044.jpg)、[木格](https://www.moorerubleyudell.com/wp-content/uploads/2025/07/598-Pow_0049.jpg)。2025-07 是上传路径，非已核实拍摄日。
- [UCLA Newsroom · Powell Library Reading Room](https://newsroom.ucla.edu/file?fid=52e858e5f6091d782f0016cd)：原图 5616 × 3744，EXIF 2013-11-22，用于高窗、灰泥和局部木作。圆厅和设备照片来自 UCLA Library，见取材册。
- `work/powell-detail.json` 包含新贴图、表面细节及原图对照；`game-powell.js` 负责主厅、书架、绿灯和光照。拱窗、地砖、彩绘与设备取自照片，重复区域经透视矫正和拼接，尺寸、家具与光线部分为模拟。

## The Hill 与图书馆里的同学

- 按 **L** 去 De Neve Plaza、Rieber、Olympic、Centennial、Saxon、Hitch、Hedrick 或 Sunset Canyon。按 **M** 可以搜索地名，或按分区查看路线。按 **V** 可在有照片的机位查看校方原图。地址参数可用 `?start=DeNevePlaza` 或 `?start=RieberHall`。
- The Hill 的坡道按街区分段近似。Rieber 的窗排、玻璃梯间和广场铺砖、De Neve 的弧形门厅、Hitch 的木挂板、Stein Plaza 的柱列和玻璃用实拍裁片重建。局部遮挡和转角用校内其他素材补齐。资料：[UCLA Residential Life](https://reslife.ucla.edu/on-campus/rieber-hall)、[UCLA Housing](https://portal.housing.ucla.edu/new-students/deluxe-residence-hall)、[UCLA Conferences](https://conferences.ucla.edu/meeting-event-spaces/de-neve-plaza/)、[UCLA Recreation](https://recreation.ucla.edu/facilities)、[UCLA Health](https://www.uclahealth.org/locations/ucla-doris-stein-eye-research-center)。
- 使用 `?game=library&wing=main` 进入主阅览室。六个区域共 116 名学生在打字或写笔记，另有 11 条来回行走的路线，经过门口、楼梯和过道。只更新玩家所在的房间。灰色座位有人，原有的分享链接和上次座位优先保留。人数和走动是单机模拟。
- `game-readers.js` 控制学生、座位状态和门扇；`game-hill.js` 负责山坡的精细部件；`scenery.json` 包含新纹理和校方对照照片。使用 `python3 work/verify.py` 检查 2,862 条步行和骑行路线，使用 `node work/check-library.cjs` 检查室内动线和座位。

## 第三人称、选座与座位链接

- 在校园、馆内或自行车上，按 **C** 或点右上角的角色图标切换镜头；如果后方空间不够，镜头会临时收近。寻章时站在徽章旁，C 仍优先收集。
- 在 Powell 直接点椅子，或点「选座」从平面图挑区域、桌号和座位。坐下后按 **C** 或点「看自己」查看动作；「看桌面」回到近景。点电脑左侧页签翻页，点正文写笔记。
- 「分享座位」生成当前位置的单机链接，打开后在同一张椅子入座。链接不传递笔记、角色和进度。示例：`?game=study&seat=main-18-4`。座号为游戏编号。
- `game-seating.js` 根据实体桌椅生成座位图，`game-follow.js` 控制人物、镜头和遮挡。

## 先去 Powell 自习

首页点 **图书馆自习** 直接坐到二层长桌。也可以从户外走到 Powell 的北门按 **E** 进入一层。走到桌椅旁按 **X** 坐下，或点「就近自习」；再次按 X、Esc 或直接走动就能起身。专注时间只累计当前游戏内坐在自习桌前的时间。

| 按键 | 在馆内做什么 |
| --- | --- |
| M | 楼层导览，选择房间或查看本层平面 |
| E / Enter | 靠近门、到楼梯平台时通行；坐下后打开笔记 |
| T | 切换笔记本电脑与纸质笔记本 |
| ← / → | 上一页 / 下一页（自习时） |
| V | 对照实地照片与拍摄来源 |

电脑和纸质本共享三页笔记，每页可写 420 个字符。输入时自动保存在当前设备的同一浏览器、同一站点或本地文件下；不会上传。临时窗口或浏览器限制可能导致本次关闭后不保留，以编辑框中的提示为准。

| 楼层 | 可以探索的空间 | 直达参数 |
| --- | --- | --- |
| 1F | Night Powell、6 间小组室，CLICC 145 电脑与设备区 | `?game=library&wing=hall` 或 `lab` |
| 2F | 主阅览室、圆厅与 Rose Gilbert 期刊区、270 影音室 | `?game=library&wing=main`、`dome` 或 `media` |
| 3F | 307、320B、320、330，单人桌、双人桌与小组桌 | `?game=library&wing=upper` |

在外面按 **M** 搜索「Powell 307」「Powell 330」「圆厅」等，点击「进入」即可到达。

453 个自习座为游戏内数量，默认有 337 个空位。三层教室按 25、26、32、28 席布置。一层与二层桌数、部分位置、楼梯转场、通道尺寸和摆设为步行体验调整。按馆方公布的读者空间取舍，未制作员工区、设备间或其他未证实的楼层。

- 楼层用途来自 [Powell Library](https://www.library.ucla.edu/visit/locations/powell-library/)、[CLICC 教室配置](https://www.library.ucla.edu/help/services-resources/clicc-classrooms/)、[CLICC 服务](https://www.library.ucla.edu/about/programs/campus-library-instructional-computing-commons-clicc/)和[影音室 270](https://www.library.ucla.edu/help/services-resources/instructional-media-lab/)。二层圆厅按馆方建筑指南的 45 英尺与 28 个高窗建模。
- 室内原片和实际裁片见附带的取材册。室内图与设备部分来源：[夜间自习厅与小组室](https://facilities.ucla.edu/sites/default/files/media/images/powell%20stairway.jpg)、[圆厅 · 高窗、星饰与吊灯](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/powell-ceiling.jpg)、[主阅览室 · 绿色自习桌](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/For-Hub-Powell-2504162025_04_17_UCLA_Library_resized.jpg)、[270 · 影音室](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/COM_IMCS-hero.jpg)、[307 · CLICC 教室 A](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/CLICC-Classroom-A-photo-by-Kelly-Ma.jpg)、[CLICC · 设备](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/CLICC-Laptop-on-Desk.jpg)、[145 · CLICC 服务](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/CLICC-250417UCLA_Library444_resized.jpg)、[影音设备](https://static.library.ucla.edu/craftassetsprod/FTVA/_fullscreen/2504162025_04_17_UCLA_Library_postprocessed407.jpg)、[楼梯砖带](https://facilities.ucla.edu/sites/default/files/media/images/powell%20stairs.jpg)、[设备架](https://static.library.ucla.edu/craftassetsprod/FTVA/2504162025_04_17_UCLA_Library_postprocessed432.png)。摄影版权归原作者及机构；桌面的文字界面为游戏制作。
- 庭院取材还包括 [Powell 正面](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/UCLA-POWELL-LIBRARY_Colins-Lozada-_-Moore-Ruble-Yudell.png) 与 [Royce 柱廊](https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/Powell-from-Royce.jpg)。高分辨率或近期实拍优先，资料时间不详的不会按下载时间标注。
- 新增山坡西区、日落峡谷、医学区分图，共 54 站。地图边界由 1,206 × 1,370 米扩至 1,753 × 1,743 米，约增 85%，这是矩形范围而非新增建筑面积。原有打卡编号不变。

## 从图书馆看中央庭院

进入游戏按 **L** 打开场景，前四个机位是 Powell、Royce、Haines 和 Kaplan。可以直接步行，或按 **V** 对照实拍，点「下一张」看细节；按 **U** 从空中看屋顶。首页「校园导览」串起四栋楼、Dickson Court 和 Shapiro Fountain。双击本地 HTML 即可游戏；如已启动预览服务，也可以在地址后加 `?view=PowellLibrary`、`?view=RoyceHall`、`?view=HainesHall` 或 `?view=KaplanHall`。

- Powell 门楼、窗洞、花窗、两翼、八角塔及后侧屋顶，取材于 [Hon Hoang · 2026 年 6 月 15 日](https://assets.alumni.ucla.edu/2026-site/uploads/2026/07/ZHH_5995-HDR.jpg) 和 [UCLA Social Sciences · 斜航拍](https://socialsciences.ucla.edu/wp-content/uploads/2025/07/DicksonPlazaaerial_hero.jpg)。[Royce 侧景](https://humanities.ucla.edu/wp-content/uploads/2015/09/2024-04-UCLA-lawn-and-Royce-Hall-for-web.jpg) 的 EXIF 日期为 2024 年 4 月 2 日，正面保留 UCOP 2018 年照片，并叠加 UCLA Humanities 和 UCLA Alumni 发布的拱廊和塔楼照片。
- [Haines](https://anthro.ucla.edu/wp-content/uploads/2025/03/haines-scaled.jpg) 和 [Kaplan](https://humanities.ucla.edu/wp-content/uploads/2023/10/2023-10-Kaplan-Hall-by-Sean-Brenner-scaled-1.jpg) 依据各自的外景照分段建模。其他照片来自 UCLA 各学院、UCLA Recreation、ASUCLA、UCLA Capital Programs 等。IPAM 新图摄影：Terence Tao。文件名或网页上传月份不等于实拍时间。
- 地图包含 304 个地面轮廓（303 个地图轮廓和一栋按航片补绘的楼），含 114 个未命名轮廓及校界附近建筑。屋顶映射 [USDA NAIP 2024-05-06 原图](https://planetarycomputer.microsoft.com/dataset/naip)，影像编号 `ca_m_3411861_nw_11_060_20240506`；部分坡顶在航片底面上另建，使用实拍瓦片。航片会有树冠、阴影和高楼视差，未做激光扫描。
- 99 个轮廓有本楼实拍局部，另有 12 个用同组楼照片，2 个用所在场馆照片；其余 191 个轮廓用 UCLA 其他建筑的实拍材质补面。并非逐面测绘，旧照、日期未核实的资料和共用材质均见 `UCLA-Photo-Sources.csv`。同目录的独立 `UCLA-Photo-Atlas.html` 可离线检索航片位置和墙面示例，访问原图链接需要联网。
- 主要文件：`work/game-exterior.js` 负责楼顶地理投影和通用墙体，`work/game-court.js` 负责现场特征和细节；`work/campus-profiles.json` 对应每个轮廓的墙面材质及重复间距，`work/campus.json` 是离线实拍贴图。

### 从西侧看图书馆

- 按 **L** 选择「图书馆檐口」看七连拱、雕花和角塔，按 **V** 对照 [Hon Hoang / UCLA Alumni 屋檐照片](https://assets.alumni.ucla.edu/2026-site/uploads/2026/11/Powell-Library-HHM_4607.jpg)。日期 2026-11 指上传月份。[正面图](https://assets.alumni.ucla.edu/2026-site/uploads/2026/11/Powell-Library-HHM_4611.jpg) 用来补三联窗与外墙，排列参考 [UCLA Semel Institute 西侧全景](https://www.semel.ucla.edu/wp-content/uploads/2026/09/home-Picture1.jpg)。西立面为同楼材质重建。对照机位与原摄影机高度及视角有差别。
- 「研究图书馆入口」可切换夜晚查看窗内灯光。另有工程五号楼、教职工俱乐部、塞梅尔研究所、校警楼、南区能源站、八号停车楼和健康科学中心南楼。可在地址后使用 `?view=PowellGable`、`?view=PowellWest` 或 `?view=YoungLibraryEntrance&light=night`。建筑机位共享步行导航与摄影功能，独立于护照打卡。
- 贴图与建模依据：[UCLA Capital Programs 建筑导览册 2023 年 10 月版](https://www.capitalprograms.ucla.edu/file/pdf/UCLA_Architecture_October_2023.pdf) 图 9、21、24、26、30、32；[Fowler 天井瓦顶](https://facilities.ucla.edu/news/new-roof-helps-prevent-maintenance-issues)、[Faculty Club 入口](https://facilities.ucla.edu/news/george-tsutakawas-fountain-10-relocation-faculty-club)、[UCLA Health 门厅照片](https://www.uclahealth.org/sites/default/files/images/LOC0000053029-90813.jpg)、[ASUCLA 停车楼](https://www.asucla.ucla.edu/ucla/ucla-parking)。入口与塔身的局部实拍不能代表整栋建筑已测绘。细节见 `work/game-stone.js`，夜景见 `work/game-summer.js`。

### 商学院、花园与图书馆门楼

- 按 **L** 找「图书馆门楼」「卡普兰门廊」「商学院圆庭」「康奈尔厅」「安德森大厅」「植物园展亭」「公共事务楼」「奥斯汀音乐中心 B」「骨科研究楼」。按 **V** 对照对应照片。在中央庭院可查看门板和雕花，启动参数可用 `?view=PowellEntrance`、`?view=AndersonCourtyard`、`?view=MarionAndersonHall`、`?view=LaKretzGardenPavilion`。
- [UCLA Anderson 导览图](https://www.anderson.ucla.edu/sites/default/files/styles/max_1300x1300/public/images/2017/sites/degrees/mba/team/MBA-map-3.jpg?itok=BmlAScF0) 标出了四栋围绕圆庭的教学楼，以及 G 楼 Marion Anderson Hall 和 Briskin Family Plaza。根据照片和 2024 年航片，停车楼上方改为广场并补绘 G 楼；原停车范围保存在 `parkingBelow`，补绘楼在清单中用 -1 作内部编号。顶棚位置沿用地图，场地布置会随时间变化。
- [商学院圆庭](https://www.anderson.ucla.edu/sites/default/files/images/2017/sites/additional-sites/facility-use/Courtyard-01.jpg)、[Marion Anderson Hall](https://www.anderson.ucla.edu/sites/default/files/images/2017/sites/additional-sites/facility-use/briskin_family_plaza_GALLERY_781A8240.jpg)、[植物园](https://www.botgard.ucla.edu/wp-content/uploads/sites/120/2022/12/untitled-7-1500x630.jpg)、[音乐中心](https://schoolofmusic.ucla.edu/app/uploads/2018/08/JT_S6495a-1024x646.jpg)、[公共事务楼](https://luskin.ucla.edu/wp-content/uploads/2025/02/Luskin-School-entrance_16x9.jpg)。`game-plaza.js` 建立弧墙、柱廊、门楣等，比例与地形高差为估计。
- 22 栋楼共 28 个天井已从屋顶切开，地图及图册也标出内院。按 **U** 可从上方查看。封闭天井不开放穿墙步行。Ackerman 和 Kerckhoff 连接桥下允许通行。用 `node work/check-roofs.cjs` 检查贴图坐标与开孔面积。

### 物理楼、夜景和新增外墙

- L 能直接切到 87 个地面视角。标有「建筑」的 33 个取景位不增加护照数量，40 个原有打卡目标、已有存档保持兼容。部分新增机位位于狭窄过道或场地倾斜处。
- 右上角的光照按钮依次切换清晨、午后、黄昏、夜晚。建议从图书馆的庭院机位观看。夜间拱窗和门厅按 [David Esquivel / UCLA，2026 年 8 月 10 日的照片](https://newsroom.ucla.edu/stories/what-ucla-did-during-summer-vacation-at-night) 剪裁，立面照明和夜空为游戏模拟。按 V 打开日景或夜景照片。预览参数：`?view=PowellLibrary&light=night`。
- 物理与天文楼使用 [Ben Caffey 摄影](https://bencaffey.viewbook.com/album/physics-astronomy-building-ucla?p=1)、[实拍红砖立面](https://www.bielskiservices.com/school-building-restoration-category/33-ucla/529-ucla-physics-astronomy-building) 和 [UCLA Physics & Astronomy 2025–26 年报](https://www.pa.ucla.edu/annual-reports/Newsletter-2025-2026.pdf) 内页门厅照片，未使用封面插画。更多外景来自 [UCLA AAP](https://www.aap.ucla.edu/about-aap/aap-learning-pavilion/)、UCLA Education、[UCLA Athletics](https://uclabruins.com/facilities)、[Bielski](https://www.bielskiservices.com/projects/facade-maintenance/ucla)、UCLA Health、UCLA Dentistry。
- `game-field.js` 负责新增的校舍和运动场馆立面，`game-summer.js` 负责夜间窗光，`game-gallery.js` 保存机位。`campus.json` 已内置照片和纹理，离线构建不下载来源网站的文件。

## Powell 主阅览室与校园建筑

从首页点「全部活动 → Powell 主阅览室」，或使用预览地址 `/UCLA-Walk.html?game=library`。沿主通道走到中庭，拖动鼠标抬头看穹顶。按 X 坐下，按 V 对照多张 UCLA 实拍，M 打开楼层导览，选择「回到校园」出馆。需要提高帧率时，可在「环境设置」选择流畅画质，关闭室内地板反射。

- 主阅览室在二楼。长宽高依据 [UCLA Library 的建筑指南（第 2 页）](https://static.library.ucla.edu/craftassetsprod/documents/PowellArchitecture.pdf) 中的 212 × 56 英尺及穹顶顶高 63 英尺设定。灯罩、窗格、书脊、桌板、柜面材质取自真实照片，经裁切、校色和透视校正。黑红地砖和八角星纹以实拍校正，家具排布和光照为游戏重建，未作现场扫描。按键进出主厅，未模拟从一层到二层的完整路线。
- 参考与材质：[UCLA 招生办主阅览室](https://admission.ucla.edu/sites/default/files/slider-mid/04-library-interior%402x.jpg)、[UCLA Magazine 图集](https://newsroom.ucla.edu/magazine/memories-of-powell)、[UCLA 新闻室](https://newsroom.ucla.edu/search?q=powell+reading+room)、[UCLA Library](https://www.library.ucla.edu/visit/locations/powell-library/)。
- 其他地标：[Royce Hall 官方摄影](https://roycehall.org/about/gallery/)、[Ackerman Union](https://www.asucla.ucla.edu/ucla/ucla-ackerman-union-1)、[ASUCLA 活动室照片](https://www.asucla.ucla.edu/ucla/ucla-ackerman-union)、[Kerckhoff Hall](https://www.asucla.ucla.edu/ucla/history-of-kerckhoff-hall)、[UCLA 校园图集](https://admission.ucla.edu/visit)。各处功能区为游玩做了调整，礼堂细节引用在可步行的画廊中。
- 源文件：`game-powell.js` 主厅几何、灯光和反射，`game-landmarks.js` 校园外墙与实拍面板，`game-interiors.js` 室内家具、碰撞和座位。`game-floors.js` 负责 Powell 楼层，`game-study.js` 管理电脑、笔记与计时；`game-commons.js` 细化外围建筑。贴图分别内嵌于 `work/landmarks.json` 和 `work/study.json`。

## 第一局

- 首页选 Royce Hall，点击「开始漫游」。拖动环顾，按 W 穿过中央庭院。身后的 Powell Library 也可以直接按回车进入。
- 按 6 看全部活动。试试「西木寻章 → 自动带路」，到达后按 E 拿起金色纪念章。7 枚解锁蓝金相纸。
- M 打开校园地图，输入 Boelter 2444 或 MS 4000A，可查看公开房间资料，选择「设路线」后按 G 自动跟随。路线到达教学楼外，不能作为实地导航使用。楼名、房号和容量来自 UCLA Registrar；地图共 183 个可查楼名，教学目录覆盖 21 栋楼的 190 间普通教室，部分地点指向附近步道。
- 按 6 进入 Powell 阅览室、Ackerman 学生活动厅、Royce 双塔艺术廊。走近书架、餐吧或台球桌；Royce 右侧有楼梯可以通往二层，M 看楼层图。进出建筑按 Enter，空椅旁按 X 坐下或起身。
- 按 O 浏览 23 个模拟摊位的 92 件商品。选摊位 → 传送点单 → 加减数量 → 购买。I 打开背包，拿起饮品，空格分三次喝完或 K 收起。余额低于 12 可在背包领取补给。

## 出行、摄影和角色

| 快捷键 | 功能 |
| --- | --- |
| 1 / 2 / 3 / 4 / 5 | 步行 / 骑车 / 躺车 / 皮艇 / 帆船 |
| WASD / Shift / R | 移动 / 加速 / 跑步或车铃 |
| 空格 / 拖动 / 双击 | 跳跃、刹车或吃喝 / 环顾 / 自由视角 |
| M / G / L | 地图 / 自动跟随 / 场景速览 |
| 6 / H / Esc | 所有活动 / 操作指南 / 关闭面板或暂停 |
| U / Q、E | 室外航拍、返航 / 飞行时下降、上升 |
| P / 滚轮 / 轻点 / L | 取景 / 1–8 倍变焦 / 对焦 / 取消对焦 |
| 空格 / Enter | 拍照预览并下载 JPG / 取景时保存 PNG |
| N / Y | 角色衣橱与动作 / 挥手 |
| F | 全屏（视浏览器权限而定） |

## BruinBus · 两条校园区间线

首页「BruinBus 校园巴士」、活动菜单和地图都可以打开线路。地图输入校巴、U1、U2 或站名可找站台。步行到站牌附近按 **E** 上车，也可以在巴士卡片上选一个途经站直接乘车。

| 线路 | 游戏内站序 | 直达参数 |
| --- | --- | --- |
| U1 南行 | Wyton South → Murphy Hall South → Molecular Science → Gonda | `?game=bus&line=U1` |
| U2 北行 | Botany → Parking Structure 2 → Murphy Hall North → Wyton North | `?game=bus&line=U2` |

- **C** 切换车内靠窗和跟车镜头，拖动画面可环顾；空格或 **1× / 2×** 加速。行驶时按 **E** 或 **Enter** 预约在下一站下车，再按一次取消。停站时可以当场下车；终点自动下车。想跳过路程可用「直达下一站」。
- 站序参考 [UCLA Transportation · BruinBus](https://transportation.ucla.edu/getting-around-campus/bruinbus)，仅呈现校内区间，站位、乘车和停站时间为游戏估算，不是实时班表。车身、窗格、轮毂与灯箱取自 UCLA Transportation 公开的[车头与右侧](https://transportation.ucla.edu/sites/default/files/media/images/Electrified%2BRoad_Bruin%2BBus%2B1200_hero.jpg)、[前门与轮毂](https://transportation.ucla.edu/sites/default/files/styles/sf_landscape_16x9/public/media/images/BruinBus%20operators.png?h=281d5b0b&itok=GyzpO9MM)及[车尾](https://transportation.ucla.edu/sites/default/files/styles/sf_landscape_16x9/public/media/images/Alexis%20Powell%20-%20BruinBus%20Operator.jpg?h=bdbd4510&itok=0Mi3WUo5)照片。
- `game-transit.js` 负责车身建模、站点、道路标线与行车控制。先运行 `python3 work/verify.py`，再运行 `node work/check-bus.cjs`，即可检查实际站台、车身通行和按铃下车。

## John Wooden Center · 羽毛球

首页「羽毛球」、地图搜索「Pardee」、活动菜单及 John Wooden Center 门口都能进入。可用链接 `?game=badminton`。地点依据 [UCLA Recreation · John Wooden Center](https://recreation.ucla.edu/facilities/john-wooden-center) 与 [Open Rec Hours](https://recreation.ucla.edu/openrec)，球馆内部、比赛时段及计分是单机游戏设定。

- 蓝方自动跑位，方向键或点对方半场瞄准。按 J 发球；对方回球后，按住 J 高远、K 吊球或 L 扣杀，等两个圆环重叠松开。也可点击下方按钮。按 Esc 暂停。
- 三种难度，练习不限分数；比赛可选 7、11、15 或 21 分，平分后需领先 2 分，到目标分加 9 封顶。赢球得 5 金币。最长回合和胜场存在本机，未打完的对局在本次页面内可继续。
- `game-badminton.js` 包含球馆、击球、自动跑位与计分。执行 `node work/check-shuttle.cjs` 检查回合、落点及赛点。地图上原有的五球投篮仍能从球馆旁或活动列表进入。

## 球类与海湾

- 保龄球：选 3 或 10 局，左右瞄准、上下调速、A/D 调曲线，空格投球。投沙包：L 切换滑投和高抛。橄榄球射门：调整力量、注意横风，空格踢球。三项都可以用滑杆、按钮或拖动瞄准，支持本机轮流和慢放。
- 台球：点击球桌或拖动瞄准，选择力度再击球。四杆练习、单人清台、电脑对手和双人轮流均可用。保龄球、台球等对局可在当前页面中途返回；刷新将结束本局。篮球和百米冲刺在活动菜单里。
- 海湾：W 出发，A/D 转向，空格停船，C 切机位，Z/X 调帆，R 自动，T 换舷。M 打开航图，计时赛按 G 导向下一旗门。点击回校返回 Westwood。
- 钓鱼：J 装备或收竿，L 换拟饵、查看纪录。面朝水纹按住空格蓄力，松开投出；等咬钩提示出现再按住空格收线，张力过高时松手。P 拍照、N 隐藏鱼获、空格放流。

## 工程与资料

源码包解压后在含 work 文件夹的目录运行 `python3 work/game-build.py`，生成 `outputs/UCLA-Walk.html`，无须联网安装依赖。用 `node work/check-library.cjs` 验算馆内六个区域的门、楼梯和座位可达性，用 `node work/play-checks.mjs` 验算球类、水上比赛、楼梯逻辑，用 `python3 work/verify.py` 运行寻路检查（需要 Node.js）。本机预览可用 `python3 -m http.server 4186 --bind 127.0.0.1 --directory outputs`，访问 `http://127.0.0.1:4186/UCLA-Walk.html`。

- `work/previous.html`：原 UCLA 基础 3D 场景及 Three.js；`grounds.json`、`additions.json`、`autumn.json`：校园地图、照片贴图与秋色素材。
- `game-hub.js`、`start.html`、`west.css`：首页和设置。地图与教学楼目录见 `game-directory.js`、`game-classes.js`。室内、角色、水上和球类分别见 `game-interiors.js`、`game-life.js`、`game-marine.js`、`game-fish.js`、`game-arcade.js` 与 `game-pool.js`。
- 参考 [Madverse](https://github.com/odysa/madverse) 单机玩法。UCLA 校园、室内布局、人物、海湾与赛道是游戏演绎，非官方或实地导览。该版本不含在线房间；独立的 Powell 建筑精细渲染实验没有嵌入本游戏。
- [UCLA 注册处教室目录](https://registrar.ucla.edu/faculty-staff/classrooms-and-scheduling/general-assignment-classroom-inventory) · [楼宇缩写](https://registrar.ucla.edu/faculty-staff/classrooms-and-scheduling/building-list) · [Marina Aquatic Center](https://recreation.ucla.edu/rec-programs/marina-aquatic-center)
- 地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。照片：UCLA Alumni、UCOP / UCLA College、UCLA Undergraduate Admission，照片权利归原权利人所有。地表、天空、树木：Poly Haven（CC0）。Three.js：MIT。详情和地图数据见游戏「关于」。
