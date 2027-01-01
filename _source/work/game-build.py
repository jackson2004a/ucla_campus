from pathlib import Path
from shutil import copyfile
from re import sub
w=Path('work')
o=Path('outputs')
o.mkdir(exist_ok=True)
def read(f):return (w/f).read_text()
if not (w/'previous.html').exists():copyfile(o/'UCLA-Walk.html',w/'previous.html')
s=read('previous.html')
def insert(a,b,c):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+c+s[j:]
insert('const dataset=','const $=','const dataset='+read('grounds.json').replace('</','<\\/')+';\n'+read('game-extent.js')+'\n')
s=s.replace('const cuts=[-590,...flights.flatMap(f=>f.slice(0,2)),445]','const cuts=[-1510,-1100,-1050,-940,-910,-880,-707,-651,...flights.flatMap(f=>f.slice(0,2)),815]').replace('],-520,cuts[i],600','],-850,cuts[i],1200')
# Raise the covered southern deck of P5 to the level of Briskin Family Plaza.
s=s.replace(" return y\n}\nconst mast=", """ if(z<-108&&z>-252&&x>-120&&x<-58){
  const k=clamp(Math.min((-108-z)/27,(z+252)/32),0,1);
  y+=k*(12.1*clamp((x+111)/20,0,1)-y)
 }
 y+=8.4*clamp((-651-x)/56,0,1)+2.9*clamp((-880-x)/30,0,1)+12.2*clamp((-940-x)/110,0,1)+4.5*clamp((-1050-x)/50,0,1)
 return y
}
const mast=""")
s=s.replace('for(let i=1;i<cuts.length;i++)plot(grass,cuts[i-1],-850,cuts[i],1200);',"""cuts.push(-111,-91);cuts.sort((a,b)=>a-b);
for(let i=1;i<cuts.length;i++){
 const zs=[-850,-252,-220,-135,-108,1200];
 for(let j=1;j<zs.length;j++)plot(grass,cuts[i-1],zs[j-1],cuts[i],zs[j])
}""")
s=s.replace("function blocked(x,z){return walls.some", "function blocked(x,z){if(youngPass(x,z))return false;return walls.some")
s=s.replace('const texData={','const texData={'+read('landmarks.json')[1:-1]+','+read('autumn.json')[1:-1]+','+read('additions.json')[1:-1]+',')
s=s.replace('if(i===1)patch(x,z,w,m,e);patch(X,Z,w,m,e)','if(i===1)patch(x,z,w,m,e);if(i===p.length-1||len>5)patch(X,Z,w,m,e)')
s=s.replace('for(let [m,{p,uv}] of bins)','for(let [m,{p,uv,tint}] of bins)').replace('if(uv.length)g.setAttribute', 'if(tint)g.setAttribute("color",new T.Float32BufferAttribute(tint,3));if(uv.length)g.setAttribute')
insert('const nearby=','const cladding=',read('game-exterior.js').replace('__PROFILES__',read('campus-profiles.json'))+'\n')
s=s.replace('const texData={','const texData={'+read('powell-detail.json')[1:-1]+','+read('scenery.json')[1:-1]+','+read('study.json')[1:-1]+','+read('campus.json')[1:-1]+',')
s=s.replace('flush();collect();\n\nconst views=',"flush();collect();shapes.clear();\n"+read('game-scenes.js')+"\n"+read('game-court.js').replace(' // Low masonry',read('game-field.js')+read('game-plaza.js')+read('game-stone.js')+read('game-commons.js')+read('game-hill.js')+'\n // Low masonry')+"\nconst views=")
assert 'function addGarden' in s
s=s.replace('照片权利归原权利人所有。','另有 <a href="https://admission.ucla.edu/visit" target="_blank" rel="noopener">UCLA 招生办 · Pauley Pavilion</a> 与 <a href="https://admission.ucla.edu/sites/default/files/slider-mid/Ostin_music_center.jpg" target="_blank" rel="noopener">Ostin 音乐中心</a> 照片。照片权利归原权利人所有。')

s=s.replace('for(let i=0;i<645;i++){', 'for(let i=0;i<645;i++){').replace('if(x>-153&&x<61','if(inPitch(x,z)||x>-153&&x<61')
s=s.replace("o.scale.set(8.48,1.34,9.95);","o.scale.set(8.64,2.59,10.01);o.position.y=mast+34.94;")
s=s.replace('roofTile=mat(0xffdfbe,photo(\'tile\',3,9))','roofTile=mat(0xfadbc2,photo(\'clayBarrel\',6,9))')
s=s.replace("photo(tex,8,1)","photo(tex==='drum'?'pwTop':tex,8,1)")
s=s.replace("const side=name==='left'||name==='right'?name:", "const side=name==='left'||name==='right'?(k<0?'royWest':'royWholeSide'):")


s=s.replace("photo('turret',4,1)","photo('eaveArc',8,1)")
s=s.replace('1–4 回到经典机位','1–4 回到经典机位')

s=s.replace('UCLA 实景贴图版','UCLA · 校园探索').replace('</style>',read('game.css')+'\n</style>')
s=s[:s.index('<header>')]+read('start.html')+read('hud.html')+s[s.index('<dialog id="info">'):]
s=s.replace('</style>',read('west.css')+'\n</style>').replace('<title>ucla_campus · UCLA · 校园探索</title>', '<title>ucla_campus · Westwood in autumn</title><meta name="theme-color" content="#152d43"><meta name="description" content="秋日 UCLA 校园单机漫游：步行、骑车、逛图书馆、航拍、玩球和扬帆出海。">')
s=s.replace('<button id="resume">','<small>秋日封面：<a href="https://assets.alumni.ucla.edu/2026-site/uploads/2026/07/Royce-Hall-Banner.jpg">UCLA Alumni</a> · 教室数据：<a href="https://registrar.ucla.edu/faculty-staff/classrooms-and-scheduling/general-assignment-classroom-inventory">UCLA Registrar</a>。<br>主阅览室：<a href="https://static.library.ucla.edu/craftassetsprod/documents/PowellArchitecture.pdf" target="_blank" rel="noopener">UCLA Library 建筑说明</a>、<a href="https://newsroom.ucla.edu/magazine/memories-of-powell" target="_blank" rel="noopener">UCLA Magazine</a> 与 <a href="https://admission.ucla.edu/sites/default/files/slider-mid/04-library-interior%402x.jpg" target="_blank" rel="noopener">招生办实拍</a>。其他建筑：<a href="https://roycehall.org/about/gallery/" target="_blank" rel="noopener">Royce Hall</a>、<a href="https://www.asucla.ucla.edu/ucla/ucla-ackerman-union" target="_blank" rel="noopener">ASUCLA</a>。照片版权归原权利人所有，部分材质经裁切、透视校正和调色。室内、海湾、餐饮与比赛均为游戏演绎。</small><button id="resume">')
s=s.replace('电脑按 WASD 或方向键移动，拖动画面环顾。手机用左侧摇杆移动。按下方地名可回到预设视角，M 开关地图，Esc 关闭面板。','WASD 移动，左右方向键转向，拖动环顾，Shift 加速，空格跳跃，1–5 切换出行，L 打开场景。手机用摇杆移动。<br>M 地图 · G 跟随 · B 骑行 · U 航拍 · P 相机 · E 互动 · 6 活动 · J 钓鱼 · Esc 返回。<br>到达地图上的目标可获得印章和金币，飞行不计打卡。进度和个人纪录保存在当前浏览器。')
s=s.replace('这是一份非官方 3D 样片。','非官方校园游戏。餐饮、价格、活动和道具均为游戏设定。')
s=s.replace("const trees=[],","const props=[];const trees=[],").replace('function tree(x,z,r,name){','function tree(x,z,r,name){ if(x>-89&&x<-41&&z>-178&&z<-137)x=-43.8;if(x>239&&x<267&&Math.abs(z+282)<9)z=-268.5;props.push([x,z,.46]);').replace('function lantern(x,z,h=4.44){','function lantern(x,z,h=4.44){ props.push([x,z,.25]);')
a=s.index('const pins=views.map(');b=s.index('const view=$(\'view\');',a)
c=s.index('onkeydown=e=>',b)
code='\n'.join(read('game-'+name+'.js') for name in ['data','venues','path','map','events','sport','tools','gallery','classes','hub','directory','life','powell','landmarks','summer','interiors','study','floors','seating','marine','fish','arcade','pool','follow','readers','badminton','transit','play'])
s=s[:a]+s[b:c]+code+s[s.index("$('opening').remove();",c):]
s=s.replace('<small>秋日封面：','<small>宿舍区：<a href="https://reslife.ucla.edu/on-campus/rieber-hall">UCLA Residential Life</a>、UCLA Housing、UCLA Conferences；北侧场馆：<a href="https://recreation.ucla.edu/facilities">UCLA Recreation</a> 与 UCLA Athletics；南侧医疗区：UCLA Health。<br>Powell 阅览室实拍：<a href="https://www.moorerubleyudell.com/project/ucla-powell-library-seismic-improvements/" target="_blank" rel="noopener">Colins Lozada / Moore Ruble Yudell · 修缮项目</a>、<a href="https://newsroom.ucla.edu/file?fid=52e858e5f6091d782f0016cd">UCLA Newsroom · 阅览室</a>。<br>户外建筑：<a href="https://socialsciences.ucla.edu/wp-content/uploads/2025/07/DicksonPlazaaerial_hero.jpg" target="_blank" rel="noopener">UCLA Social Sciences</a>、<a href="https://humanities.ucla.edu/wp-content/uploads/2023/10/2023-10-Kaplan-Hall-by-Sean-Brenner-scaled-1.jpg">UCLA Humanities</a>、UCLA Anthropology、UCLA Capital Programs 与 UCLA 各学院。IPAM 照片：Terence Tao。<a href="https://newsroom.ucla.edu/stories/what-ucla-did-during-summer-vacation-at-night" target="_blank" rel="noopener">Powell 夜景</a>：David Esquivel / UCLA，2026 年 8 月 10 日。其他来源包括 UCLA Athletics、UCLA AAP、UCLA Health、UCLA Dentistry、UCLA Education、<a href="https://www.bielskiservices.com/projects/facade-maintenance/ucla" target="_blank" rel="noopener">Bielski</a> 和 <a href="https://bencaffey.viewbook.com/album/physics-astronomy-building-ucla?p=1" target="_blank" rel="noopener">Ben Caffey</a>。楼顶采用 USDA NAIP 2024 年 5 月 6 日航拍。部分立面使用校内其他建筑的门窗补面，详见配套照片清单。<br>秋日封面：')
s=s.replace('const a=[x-r,y,z-r],b=[x-r,y,z+r],c=[x+r,y,z+r],d=[x+r,y,z-r];','const a=pt(x-r,z-r,.095),b=pt(x-r,z+r,.095),c=pt(x+r,z+r,.095),d=pt(x+r,z-r,.095);')
s=s.replace('height(x,z)+.09','height(x,z)+.094')
s=s.replace("drag=[e.pointerId","if(auto)halt();drag=[e.pointerId")
# Comparison photos use the native img element only when V opens; decode geometry in small parallel groups.
insert(" await Promise.all(Object.entries(texData)", " const sky=new", """ const referenceOnly=new Set('plHistoric plReading plCeiling plRoof hillView0 hillView1 hillView2 hillView3 hillView4 hillView5 hillView6 hillView7 hillView8 hillView9 hillView10 hillView11 hillView12 hillView13 hillView14 hillView15 hillView16 hillView17 hillView18 hillView19 hillView20 hillView21 busRef stGate bmRef reedRef broadView lawView bradView engView luskView teraView macDView covelView buDay moDay stRound stDay stOver stStair stRoom stMedia stLoan stBag stSide eaveBayFlat yrlNightGate yrlGate glowYrlRef musicCourtRef semelRef facultyRef eighthRef chsRef safetyRef powerRef fifthRef fowRoofRef hillRef eaveRef kapPlaque powellCurrent pwReference royceApproach janssSteps bearPlaza asMain asEvent khCourtyard kaDoor pwLower campWing morganGlass mooreEdge colBand pwSideRow fowlerBanner lifeBrick asHall pwBlock pwBrocade pwColumn pwLight pwLinen pwPlaster pwRose pwShelf pwShelfA pwShelfB pwShelfC pwShelfD pwSpines pwVault powellGateRef kaplanGateRef courtyardView cornView briskinView publicView gardenView gardenNorth musicView researchView paClose paOriginal paNorth sacFrontRef pwSideRef collinsRef fowlerRef woodWestRef strathRef cnsiRef gondaRef neuroRef campVisit campLearning morganVisit moVisit wassVisit mooreVisit mooreShade lawnNight nightWalk ashRef sproulRef dentalVisit pritzVisit hainesOriginal kaplanOriginal kaplanDetail royceLawn royceDay poolOriginal woodOriginal powellLawn royceOblique eaglesEye campusE kaufOriginal westSky'.split(' '));
 const pending=Object.keys(texData).filter(n=>!referenceOnly.has(n));
 await Promise.all(Array.from({length:4},async()=>{
  while(pending.length){const n=pending.pop(),i=new Image();i.src=texData[n];await i.decode();
   if(n==='sky'&&i.width>2048){const c=canvas(2048,1024);c.getContext('2d').drawImage(i,0,0,2048,1024);loaded[n]=c}
   else loaded[n]=i}
 }));
""")
s=s.replace('const loaded={},cache=new Map();','const loaded={},cache=new Map(),sharedImages=new WeakMap();')
s=s.replace('const t=new T.Texture(c);t.colorSpace','if(sharedImages.has(c))return sharedImages.get(c).clone();const t=new T.Texture(c);t.colorSpace')
s=s.replace('t.needsUpdate=true;return t}', 't.needsUpdate=true;sharedImages.set(c,t);return t.clone()}')
s=s.replace('Math.min(12,renderer.capabilities','Math.min(6,renderer.capabilities').replace('innerWidth>800?3072:2048','innerWidth>800?2048:1536')
s=s.replace('let k=clamp(3/innerWidth,.003,.006)','let k=clamp(3/innerWidth,.003,.006)*pref.sens/zoom')
(w/'game-script.js').write_text(s.split('<script>')[-1].split('</script>')[0])
(w/'new-game.html').write_text(s)
(w/'new-game.html').replace(o/'UCLA-Walk.html')
print(len(s), 'characters')
