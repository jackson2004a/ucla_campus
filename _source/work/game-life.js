function dining(){
 panel('餐饮与商店','<div class="row between"><small>模拟餐点与价格 · '+saveData.coins+' 金币</small><button id="viewbag">我的背包</button></div>'+stalls.map((s,k)=>item('cup',s.name,s.food.map(a=>a[0]).join(' · '),'stall="'+k+'"')).join(''));
 buttons('stall',k=>shop(stalls[k]));$('viewbag').onclick=bag
}
function shop(s){
 const p=places[s.i],near=!sea&&!drone&&(interior?interior.i===s.i:dist(here(),p)<9),cart=[0,0,0,0];
 panel(s.name,'<div class="note" id="sum"></div>'+s.food.map(([n,c,t],i)=>'<div class="item"><div><strong>'+n+'</strong><small>'+c+' 金币 · '+(t?'补给 '+t+'s':'纪念品')+'</small></div>'+(near?'<button class="alt" minus="'+i+'">−</button><b id="cnt'+i+'">0</b><button plus="'+i+'">＋</button>':'')+'</div>').join('')+'<div class="row">'+(near?'<button class="gold" id="buy">购买</button>':'<button id="walkHere">自动带路</button><button class="gold" id="warp">传送点单</button>')+'<button class="alt" id="viewbag">背包</button></div>');
 const total=()=>cart.reduce((n,v,i)=>n+v*s.food[i][1],0);
 function update(){
  $('sum').textContent='余额 '+saveData.coins+' 金币　·　合计 '+total()+(total()>saveData.coins?'　金币不足':'');
  if(!near)return;
  cart.forEach((n,i)=>$('cnt'+i).textContent=n);$('buy').disabled=!total()||total()>saveData.coins
 }
 if(near){
  buttons('plus',i=>{if(cart[i]<10)cart[i]++;update()});buttons('minus',i=>{if(cart[i])cart[i]--;update()});
  $('buy').onclick=()=>{if(total()>saveData.coins||!total())return;saveData.coins-=total();cart.forEach((n,i)=>saveData.items.push(...Array(n).fill(s.food[i][0])));save();fx();bag()}
 }else{$('walkHere').onclick=()=>guideTo(p,true);$('warp').onclick=()=>{travel(p.i);shop(s)}}
 $('viewbag').onclick=bag;update()
}
function bag(){
 panel('背包 · '+saveData.coins+' 金币','<p>选一份拿在手上，空格吃喝，K 收起。吃完加速 30%。</p>'+food.map(([n,c,t],i)=>saveData.items.includes(n)?'<div class="item"><div><strong>'+n+' × '+saveData.items.filter(a=>a===n).length+'</strong><small>'+(t?'剩余 '+(saveData.bites?.[n]||3)+' 口':'可展示')+'</small></div><button hold="'+i+'">拿起</button></div>':'').join('')+'<div class="row"><button id="goEat">商店</button>'+(saveData.coins<12?'<button class="gold" id="allowance">领取 40 金币</button>':'')+'</div>');
 $('goEat').onclick=dining;if($('allowance'))$('allowance').onclick=()=>{saveData.coins+=40;save();bag()};
 buttons('hold',i=>{if(drone||sea||mode!=='walk')return noticeInSheet('请先回到陆地并切换为步行');leave();carry=food[i];displayHand()})
}
function noticeInSheet(n){let p=$('feedback');if(!p){p=document.createElement('div');p.id='feedback';p.className='note';body.prepend(p)}p.textContent=n;sheet.scrollTop=0}
function bite(){
 if(!carry||!carry[2])return;const [n,c,t]=carry;
 const b=saveData.bites??={};b[n]=(b[n]||3)-1;fx(140,.12);hand.userData.last=clock;
 if(!b[n]){saveData.items.splice(saveData.items.indexOf(n),1);boost+=t;notice(n+' · 加速 '+t+' 秒');putAway()}save()
}
function putAway(){carry=null;hand.visible=false}
const uniBox=new T.BoxGeometry(),uniPipe=new T.CylinderGeometry(.5,.5,1,14),uniBall=new T.SphereGeometry(.5,12,9),paints=new Map();
function group(parent,u=0,y=0,v=0){let f=new T.Group();parent.add(f);f.position.set(u,y,v);return f}
function piece(o,m,u,y,v,w,h,d,geometry=uniBox){
 if(typeof m==='number'){if(!paints.has(m))paints.set(m,mat(m));m=paints.get(m)}
 let f=new T.Mesh(geometry,m);o.add(f);f.position.set(u,y,v);f.scale.set(w,h,d);f.receiveShadow=true;return f
}
const cyl=(...a)=>piece(...a,uniPipe),orb=(...a)=>piece(...a,uniBall);
function placard(o,title,u,y,v,w,h,bg='#16364b',fg='#fff2cf',size=47){
 let c=canvas(640,Math.ceil(640*h/w)),q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,c.width,c.height);q.fillStyle=fg;q.font='bold '+Math.min(c.height*.7,size)+'px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillText(title,320,c.height/2,605);
 return piece(o,simple(texture(c)),u,y,v,w,h,1,plane)
}
const hand=group(eye);hand.visible=false;
function displayHand(){
 hand.clear();hand.visible=true;const [n,c,t]=carry;
 if(!t){piece(hand,0x0c467f,0,0,0,.18,.2,.045);piece(hand,0xfabc37,0,.062,.024,.18,.013,.002);placard(hand,'UCLA',0,0,.025,.18,.07,'#103d70','#ffce55',134)}
 else if(/水|饮|汁|美式|茶|奶|拿铁|咖啡|乐|苏打|冰沙/.test(n)){
  cyl(hand,0xf8ecdb,0,0,0,.115,.19,.115);cyl(hand,0x17608f,0,-.01,0,.117,.088,.117);cyl(hand,0x18333d,0,.1,0,.13,.027,.13);cyl(hand,0xffca3f,.027,.155,0,.009,.11,.009)
 }else{
  piece(hand,0xf4e9ce,0,-.049,0,.26,.017,.21);
  [0xd6873e,0x58943e,0xd24724,0x874128,0xfbc45c,0xedac63].forEach((m,i)=>orb(hand,m,0,-.03+i*.021,0,.2+.018*Math.sin(i*4),i===5?.072:.034,.18))
 }
 for(let i=0;i<4;i++)orb(hand,0xb67952,.053,-.065+i*.021,.033,.092,.024,.061)
}
const wardrobe=[0x1b5c9e,0xffbf46,0x914237,0x507849,0x973958,0x282c36,0xf8ece2,0x2e877c,0xe28d56,0x735694,0x405679,0x5695bd,0xb3b29a];
function visitor(parent,n){
 const a=group(parent),skin=[0xc78c66,0x91583c,0xe3b692,0x6a402d][n%4],top=wardrobe[n%13],denim=[0x282f38,0x394662,0xae9979][n%3];
 orb(a,top,0,1.12,0,.46,.66,.303);cyl(a,top,0,1,0,.39,.33,.27);
 cyl(a,skin,0,1.427,0,.126,.19,.126);
 orb(a,skin,0,1.589,0,.22,.286,.235);orb(a,0x39291f,0,1.66,-.022,.241,.179,.23);
 if(n%3===1)orb(a,0x342422,0,1.536,-.09,.26,.38,.149);
 if(n%3===0)orb(a,top,0,1.68,.076,.25,.04,.3);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const arm=group(a,.237*s,1.317,0);arms.push(arm);arm.rotation.z=s*.12;
  cyl(arm,top,0,-.135,0,.116,.31,.116);cyl(arm,n%2?top:skin,0,-.424,.027,.085,.29,.085).rotation.x=-.18;orb(arm,skin,0,-.589,.061,.085,.145,.085);
  const leg=group(a,.107*s,.876,0);legs.push(leg);
  cyl(leg,denim,0,-.384,0,.16,.82,.17);orb(leg,0xe4e1d8,0,-.797,.048,.163,.133,.288);
  orb(a,0x403626,s*.046,1.607,.105,.019,.012,.011)
 }
 piece(a,0x644331,0,1.106,-.171,.31,.4,.137);a.userData={arms,legs};return a
}
function animatePerson(a,t,style='walk'){
 const {arms,legs}=a.userData;
 for(let j=0;j<2;j++){
  const m=j?1:-1,s=Math.sin(t*5)*m;
  legs[j].rotation.x=style==='walk'?s*.46:style==='sit'?-1.03:0;
  arms[j].rotation.x=style==='walk'?-s*.44:style==='twist'?-.95:style==='wave'&&j?2.7:0;
  arms[j].rotation.z=m*(style==='up'?2.59+.38*s:style==='wave'&&j?.6+.34*s:.12)
 }
}
const me=visitor(world,pref.avatar);me.visible=false;
const passers=[[ -16,-14,27,-14],[-9,29,31,29],[-11,-12,-11,25],[15,28,15,-11],[-223,143,-151,143],[-98,140,-202,140],[-179,23,-179,-15],[-423,127,-375,127],[174,-265,185,-303],[8,349,45,349],[-138,6,-62,6],[-41,8,2,8]].map((p,i)=>[visitor(world,i+1),...p]);
function character(){
 panel('我的角色','<label class="line">昵称<input type="text" id="nick" placeholder="Bruin" maxlength="18"></label><h3>衣橱</h3><div class="strip">'+wardrobe.map((m,i)=>'<button outfit="'+i+'" aria-label="装束 '+(i+1)+'" style="background:#'+m.toString(16).padStart(6,'0')+';width:46px;height:46px;color:white;text-shadow:1px 1px 2px #123">'+(pref.avatar===i?'✓':i+1)+'</button>').join('')+'</div><p>选择动作，从第三人称查看角色。</p><div class="strip">'+['挥手','扭一扭','举手','滑步'].map((s,i)=>'<button act="'+i+'">'+s+'</button>').join('')+'</div>');
 $('nick').value=pref.nick;$('nick').oninput=e=>{pref.nick=e.target.value;save()};
 buttons('outfit',i=>{pref.avatar=i;save();character()});buttons('act',i=>{if(inHome)beginPlay();actOut(i)})
}
function actOut(i){leave();if(sea||drone||interior||seat)campusReturn();setMode('walk');halt();const a=visitor(world,pref.avatar);gesture={i,t:clock,a};notice((pref.nick||'Bruin')+' · 移动结束动作')}
function stopAct(){if(gesture){world.remove(gesture.a);gesture=null}}
function season(){
 for(const [key,m] of foliageMats)for(const k of ['island_tree_01','island_tree_02','tree_small_02','jacaranda_tree'])if(key.startsWith(k)){
  m.map=photo((pref.season&&!k.startsWith('island')?'fall_':'')+k);m.needsUpdate=true
 }
 renderer.shadowMap.needsUpdate=true
}
const pedal=group(eye);
for(const s of [-1,1]){
 const leg=group(pedal,s*.178,0,0);cyl(leg,0x273d55,0,.002,.14,.146,.49,.145).rotation.x=1.35;
 orb(leg,0xf1e7d9,0,.067,-.1,.134,.266,.14).rotation.x=-.45;
 piece(leg,0x19202b,0,.054,-.185,.12,.06,.068)
}
piece(pedal,0xeeb043,0,-.09,.03,.06,.07,.81)

