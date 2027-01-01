// Run after verify.py, so this uses the same collision grid and OSM geometry as the build.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('work/game-transit.js','utf8');
const env=fs.readFileSync('work/verify.js','utf8').split('const cameraList=')[0];
const scene=new Function(env+'\nconst wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));\n'+source.split('function buildCoach')[0]+source.slice(source.indexOf('function busProgress'),source.indexOf('function transitFrame'))+';return {busLines,allowed,path,busProgress,blocked,places,props}')();
const {busLines,allowed,path,busProgress,blocked,places,props}=scene;
for(let route of busLines){
 const {stations,pose}=route;
 const corners=[],obstacles=new Set();
 for(let s of stations){
  assert(allowed(s.x,s.z),'Blocked curb: '+s.name);
  assert(path(places[0],s,false)?.length,'Missing walking route: '+s.name)
 }
 for(let t=stations[0].t;t<=stations.at(-1).t;t+=.45){
  const p=pose(t),c=Math.cos(p.angle),s=Math.sin(p.angle);
  for(let dx of [-1.26,0,1.26])for(let dz of [-5,-3,0,3,5]){
   let u=p.x+dx*c-dz*s,v=p.z+dx*s+dz*c;
   if(blocked(u,v))corners.push([t,u,v].map(Math.round));
  }
  for(let [x,z] of props)if(Math.hypot(x-p.x,z-p.z)<1.99)obstacles.add(x+','+z)
 }
 const ride={route,at:0,t:stations[0].t,speed:0,hold:1.5,request:false};
 let prev=ride.t;
 for(let f=0;f<25000;f++){
  const state=busProgress(ride,1/60);assert(ride.t>=prev&&Number.isFinite(ride.speed));prev=ride.t;
  if(state==='finish')break
 }
 assert.equal(ride.at,3);assert.equal(ride.t,stations[3].t);
 for(let s of stations.slice(0,3)){
  const r={route,at:s.i,t:s.t,speed:0,hold:0,request:true};
  for(let j=0;j<6000;j++)if(busProgress(r,.0167)==='finish')break;
  assert.equal(r.at,s.i+1);assert(r.hold>0)
 }
 console.log(route.line,stations.map(s=>[s.name,s.t,Math.round(s.x),Math.round(s.z)]),'building collisions:',corners.length,corners.slice(0,4),'props:',[...obstacles].slice(0,10));
 if(corners.length||obstacles.size)process.exitCode=1
}
