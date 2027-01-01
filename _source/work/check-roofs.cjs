// Use the actual bundled renderer and projection code (no npm install).
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('outputs/UCLA-Walk.html','utf8');
const T={};new Function('exports','module',html.split('<script>')[1].split('</script>')[0])(T,{exports:T});
const s=html.split('<script>').at(-1).split('</script>')[0];
const piece=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
let owner=-1;
const stats=new Map(),floors=new Map(),omitted=new Set([28,220,161,243]);
function triangle(m,a,b,c,uv,roof,floor){
 if(m!==roof&&m!==floor)return;
 const dest=m===roof?stats:floors;
 assert(uv.length===6&&uv.every(x=>x>=0&&x<=1),'Invalid ortho coordinate at '+owner);
 const area=Math.abs((a[0]-b[0])*(a[2]-c[2])-(a[2]-b[2])*(a[0]-c[0]))*.5;
 dest.set(owner,(dest.get(owner)||0)+area);
}
const caps=s.split('\n').map(q=>q.trim()).filter(q=>/^airCap\((-419,|154,184,|69,-301,|149,-240,|205,-223,)/.test(q));
assert.equal(caps.length,5);
const code=piece('const dataset=','const $=')+piece('let seed=','const canvas=')+piece('const flights=','function finish(')+
 'const bin=()=>({}),noop=()=>{},photo=noop,box=noop,simple=()=>({userData:{}}),baseMat={},walls=[],flush=noop;function tri(...v){triangle(...v,roofAir,courtAir)}'+
 piece('const nearby=','const cladding=').replace(' const xs=p.map',' mark(idx);const xs=p.map')+
 caps.map((v,i)=>'mark('+[28,220,161,243,243][i]+');'+v).join('\n')+
 ';return dataset';
const {patios,buildings}=new Function('T','triangle','mark',code)(T,triangle,i=>owner=i);
function area(p){return Math.abs(p.slice(1).reduce((a,[x,z],j)=>a+p[j][0]*z-p[j][1]*x,0))/2}
let removed=0;
for(const [i,[name,h,p,id]] of buildings.entries()){
 assert(stats.get(i)>0,'Missing roof '+i);
 if(omitted.has(i))continue;
 const cut=(patios[id]||[]).reduce((s,q)=>s+area(q),0);
 const error=Math.abs(stats.get(i)-area(p)+cut);
 assert(error<.002,'Roof '+i+' area mismatch: '+error);
 assert(Math.abs((floors.get(i)||0)-cut)<.002,'Courtyard '+i);
 removed+=cut;
}
console.log(stats.size,'mapped roofs;',floors.size,'buildings with',Object.values(patios).flat().length,'openings;',removed.toFixed(1),'square metres open.');
