// Exercise the same trajectory, collision, point and deuce rules as the game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('work/game-badminton.js','utf8').split('function buildPardee')[0];
const rng=Object.create(Math);let state=37;
rng.random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
const {makeRally,shuttleRelease,shuttlePoint,tickShuttle,shuttlePos}=new Function('Math','clamp',src+';return {makeRally,shuttleRelease,shuttlePoint,tickShuttle,shuttlePos}')(rng,(x,a,b)=>Math.min(b,Math.max(a,x)));
for(const n of [7,11,15,21]){
 let m=makeRally(1,n);m.score=[n-1,n-1];
 shuttlePoint(m,0,'');assert(!m.over);
 shuttlePoint(m,1,'');assert(!m.over);
 shuttlePoint(m,0,'');shuttlePoint(m,0,'');assert(m.over);
}
let miss=makeRally();shuttleRelease(miss,0);
for(let i=0;i<600&&miss.phase==='play';i++)tickShuttle(miss,.01);
assert.deepEqual(miss.score,[0,1]);
for(let level=0;level<3;level++){
 let won=0,loss=0,long=0,contact=0;
 for(let n=0;n<8;n++){
  let m=makeRally(level,7);
  for(let i=0;i<38000&&!m.over;i++){
   if(m.phase==='ready'&&!m.side)shuttleRelease(m,0);
   if(m.phase==='play'){
    const f=m.flight;
    assert(Math.abs(shuttlePos(f,f.cross).z)<.0001);
    if(f.who&&!m.shot&&f.meet*f.time-f.t<.11){
     m.aim=m.players[1].x>0?-1:1;
     shuttleRelease(m,[2,1,0,1,2][contact++%5])
    }
   }
   tickShuttle(m,1/60)
  }
  assert(m.over,'Game stuck at '+JSON.stringify(m.score));
  long=Math.max(long,m.longest);won+=m.score[0];loss+=m.score[1]
 }
 console.log('level',level,'player',won,'cpu',loss,'longest',long);
 assert(long>=3)
}
let frozen=makeRally();shuttleRelease(frozen,0);frozen.paused=true;
tickShuttle(frozen,60);assert.equal(frozen.flight.t,0);

let early=makeRally(1);
shuttleRelease(early,0);
while(early.flight.meet*early.flight.time-early.flight.t>.33)tickShuttle(early,.01);
shuttleRelease(early,2);
for(let j=0;j<440&&early.streak<3&&early.phase==='play';j++)tickShuttle(early,.01);
assert.equal(early.streak,3,'The buffered return should send the third shot');
assert.equal(early.flight.kind,2);
let fault=makeRally();shuttleRelease(fault,0);fault.flight.net=true;
for(let j=0;j<150&&fault.phase==='play';j++)tickShuttle(fault,.01);
assert.equal(fault.score[1],1);
