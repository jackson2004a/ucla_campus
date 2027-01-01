from pathlib import Path
import subprocess
w=Path('work')
f=(w/'game-script.js').read_text()
def chunk(a,b):
 i=f.index(a)
 return f[i:f.index(b,i)]
# Execute the same world layout and walkability rules with rendering stripped.
s=chunk('const dataset=','const $=')+chunk('let seed=','const canvas=')+chunk('const flights=','function finish(')+"""
const walkLines=[];
for(let [t,p,n,area] of dataset.ways)if(!area&&n!=='Bruin Plaza')for(let j=1;j<p.length;j++)if(Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])>=.08)walkLines.push([...p[j-1],...p[j],n==='Janss Steps'?5:n==='Bruin Walk'?4:t==='steps'?1.6:!['footway','pedestrian','path','cycleway'].includes(t)?3.2:t==='pedestrian'?2.7:1.36]);
const walls=dataset.buildings.filter((_,i)=>!overhead(i)).map(([,h,p])=>{let x=p.map(q=>q[0]),z=p.map(q=>q[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),p]});
function block(){};const cladding=1,props=[];
"""+chunk("function inside(","const nearby=")+chunk("function structural(","function buildingFace(")+"""
function buildingFace(n,x,z,w,h,d,s){structural(x,z-s*d/2,w,d,h)}
"""+chunk("buildingFace('arches'"," const roof=new T.CylinderGeometry")+chunk(" buildingFace('wing'"," const tur=finish(")+chunk(" buildingFace('libwing'","for(let [bottom,")+chunk("function gap(","const shadowTile=")
s+="function card(){rand()}function shadow(){}function lantern(x,z){props.push([x,z,.25])}"+chunk('function tree(x,z,r,name)','function lantern(').replace('loaded[name].width/loaded[name].height','1')+chunk('for(let i=0;i<645;i++)','flush();collect();')
s+=chunk('for(const p of extraWalls)','function endBatch')
s+="""
const stub=()=>{};const fake=class {constructor(){this.position={};this.rotation={set:stub};this.scale={};this.userData={}} setAttribute(){}setIndex(){}};
const T=new Proxy({ShapeUtils:{triangulateShape:()=>[]}},{get:(o,k)=>o[k]||fake});
const finish=()=>new fake(),mat=()=>new fake(),photo=stub,object=stub,box=stub,world={add:stub},plot=stub,quad=stub,pt=stub,flush=stub,collect=stub,shapes={clear:stub},cone=0,stone=0,moulding=0,grass=0,ball=0,sand=0,simple=stub,plane=0;
function board(){}function poster(){}
"""+chunk('function endBatch','function poster(')+chunk('function lampTower','function animatePlaces(')+chunk('function addGarden','function dicksonCourt(')
s+=chunk('const fixtureList=','const navy=')+chunk('const places=','const storeKey=')+'const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);\n'+chunk('const {west','const marks=')
s+=chunk('const hunts=','const stalls=')+(w/'game-classes.js').read_text()+'const rad=PI/180;'+chunk('const directory=[]','function shareURL(')
s+=chunk('const courtFrames=','function courtView(')+chunk('const photoStops=','let activeStop=')
s+='''
const cameraList=[...Object.entries(courtFrames),...Object.values(photoStops).map(v=>[v[0],v.slice(2)])];
const landIssues=[];
if(!lineFree({x:-149,z:181},{x:-149,z:197}))landIssues.push('bridge clearance');
for(let [name,[x,z]] of cameraList){
 if(!allowed(x,z)){landIssues.push(name+' (blocked)');continue}
 for(let byBike of [true,false]){
  const line=path(places[0],{x,z},byBike);
  if(!line||line.some((q,i)=>i&&!lineFree(line[i-1],q)))landIssues.push(name+' (path)')
 }
}
console.log(cameraList.length,'gallery locations;',landIssues.length,'failures',landIssues);
if(landIssues.length)process.exitCode=1;
'''
s+="""
const tests=[...hunts,...directory];let bad=[];
for(let stop of tests){
 for(const bike of [true,false]){
 let pts=path(places[0],stop,bike);
 if(!pts||pts.some((q,i)=>i&&!lineFree(pts[i-1],q)))bad.push(stop.name)
 }}
console.log(directory.length,'campus buildings;',directory.reduce((s,p)=>s+p.rooms.length,0),'rooms;',hunts.length,'medals; missing rooms:',Object.keys(classList).filter(n=>!directory.some(d=>d.name===n)), 'unreachable:',bad);
if(bad.length||directory.reduce((s,p)=>s+p.rooms.length,0)!==190)process.exitCode=1;
let failures=[],n=0;
for(let i=-22;i<=78;i++)if(!allowed(-516,i))throw Error('Track obstructed at '+i);
for(let a of places)for(let b of places)if(a.i<b.i)for(let cycling of [true,false]){
 let p=path(a,b,cycling);n++;
 if(!p||p.some((v,i)=>i&&!lineFree(p[i-1],v)))failures.push([a.name,b.name,cycling])
}
console.log(n,'routes;',failures.length,'failures',failures.slice(0,6));
if(failures.length)process.exitCode=1;
"""
(w/'verify.js').write_text(s)
subprocess.run(['node','work/verify.js'],check=True)

