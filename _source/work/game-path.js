const {west,east,north,south}=edges;
const W=east-west+3,H=south-north+3,N=W*H,indexOf=(a,b)=>(Math.round(b)-north+1)*W+Math.round(a)-west+1,
 gx=i=>i%W+west-1,gz=i=>Math.floor(i/W)+north-1;
const cost=new Float32Array(N).fill(3.7),stair=new Uint8Array(N);
function paint(x,z,X,Z,r,fn){
 for(let v=Math.max(north,Math.floor(Math.min(z,Z)-r));v<=Math.min(south,Math.ceil(Math.max(z,Z)+r));v++)
 for(let u=Math.max(west,Math.floor(Math.min(x,X)-r));u<=Math.min(east,Math.ceil(Math.max(x,X)+r));u++)
 fn(u,v,indexOf(u,v))
}
for(const [a,b,c,d,w] of walkLines)paint(a,b,c,d,w+1,(u,v,i)=>{
 const t=gap(u,v,a,b,c,d);
 if(t<=w+.5)cost[i]=Math.min(cost[i],1+.15*t)
});
for(const [type,p] of dataset.ways)if(type==='steps')for(let j=1;j<p.length;j++){
 let [a,b]=p[j-1],[c,d]=p[j];
 paint(a,b,c,d,2,(u,v,i)=>{if(gap(u,v,a,b,c,d)<1.8)stair[i]=1})
}
for(let i=0;i<N;i++){
 let u=gx(i),v=gz(i);
 if(u<west||u>east||v<north||v>south){cost[i]=0;continue}
 if(u>=-132&&u<=56&&Math.abs(v-7)<4||u>-1&&u<12&&v>-22&&v<38||u>-34&&u<46&&(v>-21&&v<-12||v>=26&&v<35)||Math.hypot(u+233,v-142)<17)cost[i]=1.08;
 if(u>=-120&&u<=-58&&Math.abs(v-7)<=5)stair[i]=1;
}
for(const [a,b,c,d,p] of walls)paint(a,b,c,d,2,(u,v,i)=>{
 if(inside(u,v,p)||inside(u+.87,v,p)||inside(u-.87,v,p)||inside(u,v+.87,p)||inside(u,v-.87,p))cost[i]=0
});
paint(-8,577,11,587,0,(u,v,i)=>{if(youngPass(u,v))cost[i]=Math.abs(v-581.78)<3?1.17:1.38});
for(let [a,b,r] of props)paint(a,b,a,b,1,(u,v,i)=>{if(Math.hypot(u-a,v-b)<r+.42)cost[i]=0});
for(let s of [-1,1])for(let v of [-23,37])paint(5.5+11*s,v,5.5+34*s,v,1,(u,z,i)=>cost[i]=0);
for(const [a,b] of flights)for(let v of [2,12])paint(a,v,b,v,0,(u,z,i)=>cost[i]=0);
function allowed(a,b){return a>west-.45&&a<east+.45&&b>north-.45&&b<south+.45&&cost[indexOf(a,b)]>0&&!blocked(a,b)}
function nearestCell(a,b){
 let best=-1,min=Infinity;
 paint(a,b,a,b,5,(u,v,i)=>{let r=Math.hypot(a-u,b-v);if(cost[i]&&r<min){min=r;best=i}});
 if(best<0)throw Error('blocked stop: '+a+' / '+b);
 return best
}
function safe(a,b){
 if(allowed(a,b))return {x:a,z:b};let i=nearestCell(a,b);return {x:gx(i),z:gz(i)}
}
for(let p of places)Object.assign(p,safe(p.x,p.z));
function lineFree(a,b){
 let n=Math.ceil(dist(a,b)*4);
 for(let j=1;j<=n;j++)if(!allowed(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false;
 return true
}

const prevNode=new Int32Array(N),score=new Float32Array(N),seen=new Uint16Array(N);
let searchRound=0;
function path(from,to,cycling=false){
 const src=nearestCell(from.x,from.z),end=nearestCell(to.x,to.z);
 // Odd marks are open cells, even marks are closed. Avoid clearing the full campus on every route.
 if(searchRound>=65534){seen.fill(0);searchRound=0}
 const open=++searchRound,closed=++searchRound;
 prevNode[src]=-1;seen[src]=open;
 const heap=[];
 function push(id,f){
  let i=heap.length;while(i&&heap[(i-1)>>1][1]>f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
  heap[i]=[id,f]
 }
 function pop(){
  let id=heap[0][0],last=heap.pop();
  if(heap.length){
   let i=0,k;
   while((k=2*i+1)<heap.length){
    if(k+1<heap.length&&heap[k+1][1]<heap[k][1])k++;
    if(heap[k][1]>=last[1])break;
    heap[i]=heap[k];i=k
   }
   heap[i]=last
  }
  return id
 }
 score[src]=0;push(src,0);
 while(heap.length){
  let i=pop();if(i===end)break;
  if(seen[i]===closed)continue;seen[i]=closed;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   let k=i+a+b*W;
   if(!cost[k]||seen[k]===closed||(a&&b&&(!cost[i+a]||!cost[i+b*W])))continue;
   const g=score[i]+(a&&b?1.414:1)*cost[k]*(cycling&&stair[k]?2.1:1);
   if(seen[k]===open&&g>=score[k])continue;seen[k]=open;
   const dx=Math.abs(gx(k)-gx(end)),dz=Math.abs(gz(k)-gz(end));
   score[k]=g;prevNode[k]=i;push(k,g+1.86*(Math.max(dx,dz)+.414*Math.min(dx,dz)))
  }
 }
 if(seen[end]!==open)return null;
 let pts=[];
 for(let i=end;i>=0;i=prevNode[i])pts.push({x:gx(i),z:gz(i)});
 pts.reverse();pts.unshift(from);pts.push({x:to.x,z:to.z});
 const result=[from];
 for(let i=0;i<pts.length-1;){
  let j=Math.min(i+8,pts.length-1);
  while(j>i+1&&!lineFree(pts[i],pts[j]))j--;
  result.push(pts[j]);i=j
 }
 return result
}
const lengthOf=pts=>pts.slice(1).reduce((s,b,i)=>s+dist(pts[i],b),0);
function ahead(pts,d){
 for(let i=1;i<pts.length;i++){
  let a=pts[i-1],b=pts[i],len=dist(a,b);if(len<.0001)continue;
  if(d<=len)return {x:a.x+(b.x-a.x)*d/len,z:a.z+(b.z-a.z)*d/len,heading:Math.atan2(b.x-a.x,a.z-b.z)};
  d-=len
 }
 return pts[pts.length-1]
}

const marks=new T.Group();world.add(marks);
const arrowShape=new T.Shape();arrowShape.moveTo(0,.64);arrowShape.lineTo(.63,-.44);arrowShape.lineTo(0,-.1);arrowShape.lineTo(-.63,-.44);arrowShape.closePath();
const arrowGeo=new T.ShapeGeometry(arrowShape);arrowGeo.rotateX(-PI/2);
const arrowMat=new T.MeshBasicMaterial({color:0xffd34c,side:T.DoubleSide}),outline=new T.MeshBasicMaterial({color:0x104974,side:T.DoubleSide});
function trail(){
 marks.clear();if(!route)return;
 let len=lengthOf(route.pts);
 for(let d=2;d<len;d+=3.2){
  let p=ahead(route.pts,d);
  if(!Number.isFinite(p.heading))continue;
  for(let k of [0,1]){
   const a=new T.Mesh(arrowGeo,k?arrowMat:outline);
   a.scale.setScalar(k?.74:1);a.position.set(p.x,height(p.x,p.z)+.43+k*.045,p.z);
   a.rotation.z=Math.atan((height(p.x+.7,p.z)-height(p.x-.7,p.z))/1.4);
   a.rotateY(-p.heading);marks.add(a)
  }
 }
}
function halt(){auto=false;$('follow').textContent='跟随'}
function endRoute(){halt();route=null;marks.clear();$('guide').hidden=true}
function guideTo(p,follow=false){
 campusReturn();leave();land();endRoute();
 const pts=path(here(),p,cycling());
 if(!pts){notice('此处没有连通的路，请换个位置或使用传送');return}
 route={p,pts};$('guide').hidden=false;$('goal').textContent=p.name;trail();
 if(follow)toggleFollow()
}
function toggleFollow(){if(auto)return halt();if(!route)return;auto=true;$('follow').textContent='暂停';release()}
$('follow').onclick=toggleFollow;$('end').onclick=endRoute;
function guideTick(dt){
 if(!route)return;
 let {p,pts}=route;let cur=here();
 if(dist(p,cur)<1.7){
  endRoute();yaw=p.a==null?Math.atan2(p.x-x,z-p.z):p.a*rad;pitch=(p.b??-10)*rad;
  if(p.directory)notice('已到达 · '+p.name);else if(p.i==null)notice('已到达 · 按 E 收集');
  else{stamp(p);notice('已到达 · '+p.name)}
  return
 }
 while(pts.length>2&&dist(cur,pts[1])<.32)pts.shift();
 if(!auto&&dist(cur,pts[0])>7&&dist(cur,pts[1])<3){pts[0]=cur;trail()}
 if(!auto&&(dist(cur,pts[1])>11||gap(x,z,pts[0].x,pts[0].z,pts[1].x,pts[1].z)>2.9||!lineFree(cur,pts[1]))){
  const alt=path(cur,p,cycling());if(alt){route.pts=pts=alt;trail()}
 }
 const line=[cur,...pts.slice(1)],next=ahead(line,4.6),ang=Math.atan2(next.x-x,z-next.z);
 if(!route.recent||dist(route.recent,cur)>3.3){route.recent=cur;const head=pts[0];pts[0]=cur;trail();pts[0]=head}
 if(auto){
  const d=dist(cur,pts[1]),s=Math.min(1,speed()*dt/Math.max(.00001,d));
  x+=(pts[1].x-x)*s;z+=(pts[1].z-z)*s;
  yaw+=wrap(ang-yaw)*Math.min(1,dt*6);pitch+=(-.048-pitch)*Math.min(1,dt*5)
 }
 $('direction').style.transform='rotate('+wrap(ang-yaw)+'rad)';
 $('meters').textContent=Math.ceil(lengthOf(line))+' m · '+(auto?'自动跟随中':'沿箭头前进')
}
