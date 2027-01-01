import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const code=readFileSync('work/game-script.js','utf8');
function parts(a,b){const i=code.indexOf(a),j=code.indexOf(b,i);assert(i>=0&&j>i);return code.slice(i,j)}
const exercise=new Function('assert',
 parts('function rackPins','function ball2d')+
 parts('const pockets=','function poolMenu')+
 parts('const courses=','let harbor;')+
 parts('function sailTick','function raceBoard')+
 parts('function floorY','function campusReturn')+
 `
const fx=()=>{},save=()=>{},saveData={stats:{},coins:0},PI=Math.PI,wrap=v=>Math.atan2(Math.sin(v),Math.cos(v)),clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
assert.equal(bowlingScore(Array.from({length:10},(_,i)=>i===9?[10,10,10]:[10])),300);
assert.equal(bowlingScore(Array.from({length:10},(_,i)=>i===9?[5,5,5]:[5,5])),150);
let m=makeMatch('bowl',1,10);m.aim=.115;
for(let i=0;i<24;i++)resolvePlay(m,makeShot(m));assert(m.over);assert.deepEqual(m.players.map(p=>p.score),[300,300]);
m=makeMatch('bags',1);for(let i=0;i<8;i++)resolvePlay(m,{x:0,z:.81});assert.equal(m.count,5);assert(!m.over);resolvePlay(m,{x:1.2,z:1.2});resolvePlay(m,{x:0,z:.6});assert(m.over);assert.equal(m.players[1].score,13);
m=makeMatch('kick',0);for(let i=0;i<5;i++)resolvePlay(m,{x:0,speed:100});assert(m.over);assert.equal(m.players[0].score,5);
let p=newRack(1);p.sunk=[];p.balls[0].dx=1120;let i=0;while(billiards(p,.003)&&++i<5000){}assert(p.first);assert(i<5000);
p=newRack(2);p.sunk=[8];p.first=8;poolEnd(p);assert(p.over&&p.hint.includes('2 获胜'));
let rod,sea,x,z,yaw,finished;const held=new Set(),harbor={sail:{userData:{wing:{rotation:{}}},rotation:{}}};
function raceBoard(){finished=true}
for(let race of [0,1]){
 sea={race,kind:'sail',target:0,go:false,splits:[],time:0,speed:0,trim:null};
 finished=false;x=0;z=111;yaw=0;
 for(let j=0;j<18000&&!finished;j++){if(!sea.to){sea.go=true;sea.to=courses[race][sea.target]}sailTick(1/60,0,0)}
 assert(finished,'course '+race+' stopped at '+sea.target);assert.equal(sea.splits.length,courses[race].length);
}
const interior={i:0,walls:[],up:false};x=11;z=10;
for(let j=0;j<73;j++)roomStep(x,z-.2);
assert.equal(floorY(),4.2);for(let j=0;j<73;j++)roomStep(x,z+.2);assert.equal(floorY(),0);
console.log('Bowling, extra innings, kicks, pool, both sailing courses and two-way stairs passed.');
`);
exercise(assert);
