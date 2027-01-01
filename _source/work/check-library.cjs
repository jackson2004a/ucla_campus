// Walk the real game collision map using a 20 cm grid; rendering is disabled.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('outputs/UCLA-Walk.html','utf8');
const T={};new Function('exports','module',html.split('<script>')[1].split('</script>')[0])(T,{exports:T});
const code=html.split('<script>').at(-1).split('</script>')[0];
const part=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)+a.length));
const lib=fs.readFileSync('work/game-readers.js','utf8')+part('const uniBox=','const hand=')+fs.readFileSync('work/game-powell.js','utf8')+fs.readFileSync('work/game-floors.js','utf8')+fs.readFileSync('work/game-seating.js','utf8').split('const pickRay=')[0]+part('function floorY','function campusReturn');
const textures=new Set(Object.keys(JSON.parse(part('const texData=','const loaded=').split('texData=')[1].trim().slice(0,-1))));
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>ctx,createRadialGradient:()=>ctx},{get:(o,k)=>o[k]||noop});
const canvas=(w,h)=>({width:w,height:h,getContext:()=>ctx});
const photo=n=>{assert(textures.has(n),'Unknown photo '+n);return new T.Texture()};
const build=new Function('T','canvas','photo',String.raw`
const PI=Math.PI,rad=PI/180,plane=new T.PlaneGeometry(),pref={quality:0,light:0},loaded={},clamp=(x,a,b)=>Math.min(Math.max(a,x),b);
const texture=()=>new T.Texture(),simple=map=>new T.MeshBasicMaterial({map}),mat=color=>new T.MeshBasicMaterial({color});
let x,z,interior,seat;const saveData={desk:"main-13-5"};
`+lib+String.raw`
return k=>{
 interior=k==='main'?buildPowellRoom():powellInterior(k);
 installReaders(interior,"main-14-4");
 interior.update();
 interior.readers.tick(1.42,{x:0,z:0});
 interior.readers.tick(12.97,{x:0,z:0});
 return {r:interior,deskIndex,deskLanding,entrances:powellDeskRooms.filter(r=>r[0]===k&&r.length>3),go:(a,b,u,v)=>{x=a;z=b;roomStep(u,v);return x===u&&z===v},door:(u,v)=>{x=u;z=v;return libraryDoor()?.[0]},floorY}
}`)(T,canvas,photo);
let total=0;
for(let k of ['hall','lab','dome','main','media','upper']){
 const {r,go,door,floorY,deskIndex,deskLanding,entrances}=build(k),[a,b]=r.spawn;
 const desk=r.seats.filter(p=>p.desk);
 const occupied=desk.filter(p=>p.occupied);
 assert(occupied.length&&occupied.length===r.readers.total);
 const entries=deskIndex(r).bySeat;
 for(const key of ["main-13-5","main-14-4","main-18-4"])assert(!occupied.some(p=>entries.get(p).key===key));
 for(const t of deskIndex(r).tables)assert(desk.some(p=>!p.occupied&&entries.get(p).table.zone===t.zone));
 for(const {route} of r.readers.walkers){
  for(let j=1;j<route.length;j++){
   const [x,z]=route[j-1],[u,v]=route[j];
   const n=Math.ceil(Math.hypot(x-u,z-v)*14);
   for(let l=0;l<=n;l++){
    const px=x+(u-x)*l/n,pz=z+(v-z)*l/n;
    if(Math.abs(px)>r.halfX-1.18||Math.abs(pz)>r.halfZ-.8)continue;
    assert(go(px,pz,px,pz),k+' walker through furniture at '+px+','+pz);
   }
  }
 }
 console.log(k,occupied.length,'readers,',r.readers.walkers.length,'routes');
 total+=desk.length;
 assert(go(a,b,a,b),'Blocked spawn in '+k);
 const visited=new Set([0]),q=[[0,0]],found=new Set();
 const want=new Set(r.doors?.map(d=>d[0])||['dome']);
 let peak=0;
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],u=a+x/5,v=b+z/5;
  want.delete(door(u,v));
  peak=Math.max(peak,floorY(u,v));
  for(let [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const A=x+dx,B=z+dz,id=A+B*1024;
   if(!visited.has(id)&&go(u,v,a+A/5,b+B/5)){visited.add(id);q.push([A,B])}
  }
 }
 for(const [,number,,u,v] of entrances){
  assert(go(u,v,u,v),'Blocked arrival for Powell '+number);
  assert(visited.has(Math.round((u-a)*5)+1024*Math.round((v-b)*5)),'No route to '+number)
 }
 const {tables,bySeat}=deskIndex(r);
 assert.equal(new Set([...bySeat.values()].map(e=>e.key)).size,desk.length);
 for(let t of tables)assert(t.box&&t.entries.length<=8,k+' orphan desk '+t.n);
 for(let p of desk){
  const aisle=deskLanding(r,p);
  assert(aisle&&go(...aisle,...aisle),'Blocked exit next to '+bySeat.get(p).key);
  assert(q.some(([i,j])=>Math.hypot(a+i/5-aisle[0],b+j/5-aisle[1])<.275),'Isolated arrival '+bySeat.get(p).key);
  for(let dx=-8;dx<=8;dx++)for(let dz=-8;dz<=8;dz++){
   let x=Math.round((p.x-a)*5)+dx,z=Math.round((p.z-b)*5)+dz;
   if(!visited.has(x+z*1024))continue;
   const u=a+x/5,v=b+z/5;
   let nearest=null,d=1.7;
   for(let m of r.seats){let t=(u-m.x)**2+(v-m.z)**2;if(t<d*d){nearest=m;d=Math.sqrt(t)}}
   if(nearest===p)found.add(p)
  }
 }
 console.log(k,'reachable seats:',found.size,'/',desk.length,'missing doors:',[...want],'rise:',peak);
 if(want.size||found.size!==desk.length||!desk.length||r.stairs&&peak<2.5){
  console.log(desk.filter(p=>!found.has(p)).slice(0,3));process.exitCode=1
 }
}
console.log('Study seats:',total)
