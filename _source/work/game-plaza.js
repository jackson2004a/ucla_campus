
// Anderson Courtyard: use a shared centre for all three arcs but sample each
// building's own photograph. Keep lettering continuous across survey vertices.
{
 const buff=0xe6d2b7,terra=0xa96d51;
 const plaza=mat(0xf6eddf,photo('briskinPaver',.37,.37));
 for(let x=-150;x<-110;x+=2)for(let z=-193;z<-154;z+=2)
  if(Math.hypot(x+129,z+175)<18.6)surface(plaza,x,z,x+2,z+2,.089,1.12);
 for(let i of [2,3,5]){
  const p=dataset.buildings[i][2],edges=i===2?p.slice(3,13):i===3?p.slice(1,11):p.slice(21,-1).concat(p.slice(0,4));
  const radius=([x,z])=>Math.hypot(x+130.4,z+174.65);
  const raise=([x,z],d)=>[x-d*(x+130.4)/radius([x,z]),z-d*(z+174.65)/radius([x,z])];
  const chord=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const whole=edges.slice(1).reduce((s,p,j)=>s+chord(p,edges[j]),0);
  const top=height((Math.max(...p.map(a=>a[0]))+Math.min(...p.map(a=>a[0])))*.5,-170)+14.08;
  const facing=i===2?'goldBrick':i===3?'cornBrick':'entBrick';
  let run=0;
  for(let j=1;j<edges.length;j++){
   const a=edges[j-1],b=edges[j],l=chord(a,b),u=run/whole,v=(run+l)/whole;
   const f=face((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),0);
   function ribbon(name,y,h,d,rep,rows=1,shade=0xffffff,from=0,to=1){
    const start=Math.max(from,u),end=Math.min(to,v);if(end<=start)return;
    const edge=(k,t)=>{let q=(k-u)/(v-u),[x,z]=raise(a,d),[X,Z]=raise(b,d);return [x+(X-x)*q,t,z+(Z-z)*q]};
    const A=edge(start,y),B=edge(end,y),C=edge(end,y+h),D=edge(start,y+h);
    const U=(start-from)/(to-from)*rep,V=(end-from)/(to-from)*rep;
    const m=skin(name,shade);tri(m,A,B,C,[U,0,V,0,V,rows]);tri(m,C,D,A,[V,rows,U,rows,U,0])
   }
   ribbon('goldRear',.05,4.29,.13,11,1,0xaeadb1);
   if(Math.abs((u+v)*.5-.49)<.098)f.wall('cornDoor',0,.08,.225,l+.03,3.77);
   ribbon(facing,4.28,top-4.29,.486,9,6,0xe2c4ac);
   ribbon(facing,4.32,4.37,1.94,9,3,i===3?0xe5d0c1:0xffebdf);
   ribbon('cornShutter',9.38,1.52,.526,8,1,0xbfa696);
   f.slab(buff,0,4.36,.91,l+.21,.31,2.15);
   f.slab(buff,0,4.704,1.866,l+.09,.49,.242);
   f.slab(buff,0,8.762,1.03,l+.116,.28,2.14);
   for(let t of [5.14,6.38,8.49])f.slab(buff,0,t,1.926,l+.083,t===6.38?.135:.22,.195);
   f.slab(buff,0,top-.18,.595,l+.11,.33,.61);
   f.slab(terra,0,top-.52,.39,l+.135,.227,.78);
   if(i!==5)ribbon(i===2?'goldName':'cornName',4.465,.506,2.135,1,1,0xffffff,.278,.74);
   if(j%3===1){
    for(let sign of [-1,1]){
     let bx=sign*.336;
     f.post(0xb57557,bx,2.04,1.49,.36,4.04);
     f.wall('entCol',bx,.16,1.824,.49,3.82,1,1,0xcab6aa);
     for(let h of [.19,1.34,3.854])f.post(h===3.854?buff:0xb99077,bx,h,1.49,.39,.113);
     f.post(buff,bx,4.087,1.49,.443,.353)
    }
   }
   run+=l
  }
 }
 const mull=face(-147.75,-180.366,-.19,0);
 mull.wall('mullBay',0,4.58,.21,28.58,9.22,3);
 mull.wall('mullDoor',8.13,.16,.295,6.41,4.36,2);
 mull.wall('mullTitle',7.71,4.54,.57,11.98,.869);
 mull.slab(buff,7.71,4.46,.5,12.75,.19,1.74);
 const mar=face(-67.645,-177.87);

 for(let h of [4.356,8.51,12.48,17.02,18.78])mar.slab(buff,0,h,.115,45.63,.142,.472);
 mar.slab(terra,6.97,5.17,.978,13.79,1.19,2.11);
 mar.post(terra,10.28,2.33,1.58,.614,4.63);
 mar.wall('briskin',0,.08,.19,45.4,18.75);
 mar.slab(0xc1a389,18.51,.883,3.81,6.16,1.78,.549);
 mar.wall('briskSign',18.51,.066,4.11,6.14,1.75);
 surface(plaza,-89.97,-177.86,-40.79,-137.31,.081,1.04);
}

// Garden Pavilion: white radial rafters extend past the curved masonry shell.
{
 const p=dataset.buildings[223][2],trim=0xe8e1d3;
 for(let j=2;j<=15;j++){
  const [ax,az]=p[j-1],[bx,bz]=p[j],len=Math.hypot(bx-ax,bz-az);
  const rot=Math.atan2(az-bz,bx-ax)+PI;
  const arc=face((ax+bx)/2,(az+bz)/2,rot);
  arc.wall(j===11?'botDoor':j===8?'botBlock':j<8?'botDoor':'botBlock',0,.06,.11,len+.036,3.53,1,1,j===8?0xffffff:0xd7d9cd);
  arc.slab(trim,0,3.79,1.53,len+.41,.238,3.24);
  arc.slab(trim,0,4.197,1.59,len+.372,.272,3.4);
  arc.wall('botSlats',0,3.823,3.303,len+.36,.514);
  arc.slab(0xcabfae,0,3.616,2.19,.154,.262,5.48,0,-.047);
  if(j%3===0){
   arc.slab(trim,0,1.987,2.587,.177,3.962,.208);
   arc.slab(0x676459,0,.31,2.587,.246,.59,.255);
   arc.slab(trim,0,4.51,3.843,.19,.26,4.33,0,-.31)
  }
 }
 const desk=face(65.22,615.04,1.62);
 desk.slab(0x8e864d,0,1.694,.099,4.85,3.312,.23);
 desk.wall('botBoard',0,.116,.241,4.796,3.284);
 desk.slab(0xd7d1ac,0,1.23,.51,3.41,.093,.585);
 const bot=face(107.4,612.84);
 face(79.42,604.23,-PI/2-.024).wall('botBrick',0,.08,.222,16.91,15.16,4);
 const terrace=mat(0xe3c7a0,photo('pave',.55,.55));
 surface(terrace,63.04,605.4,81.37,623.7,.128,.51);
 surface(terrace,67.34,623.69,78.36,632.03,.134,.51);
 for(let j=0;j<14;j++){
  brush(63.37+Math.sin(j*.35)*.72,621+j*.83,.95+.48*Math.sin(j*5));
  brush(80.83+.54*Math.cos(j*.34),620+j*.72,.84+.27*Math.cos(j))
 }
 for(const k of [-1,1]){
  const a=70.63+3.56*k,b=617.84+2.3*k;
  object(cone,0xa1947b,a,mast+1.39,b,.045,2.63,.045);
  object(cone,0xe7e2d6,a,mast+.961,b,.667,.122,.667);
  object(cone,0x7a7164,a,mast+.546,b,.089,.85,.089);
  const g=new T.ConeGeometry(1.948,.62,8),cloth=finish(g,mat(0xf5f0e5),a,mast+2.91,b);
  cloth.castShadow=true
 }
 for(let j=0;j<6;j++){
  const u=4.15*(j-2.5);
  bot.wall('botPanel',u,.12,.18,4.16,15.09,1,4);
  bot.slab(0xe2c19e,u+2.01,7.57,.199,.19,15.33,.299)
 }
 const br=face(69.01,570.02);
 br.wall('bioBlock',0,3.97,.195,20.19,23.02,1,4);
 for(let j of [-1.5,-.5,.5,1.5])br.slab(0x905e4a,j*6.71,13.76,.23,.45,27.38,.88);
 br.wall('clinicBrick',0,13.97,.226,19.88,12.74,3,2);
 br.wall('bioGlass',13.88,.06,.145,6.51,26.9,1,5);
 const music=face(161.9,246.71,.137);
 music.slab(0x88462f,-2.351,4.3,.41,9.535,7.46,1.81);
 music.wall('ostinName',-2.351,.79,1.33,9.55,7.248);
 music.wall('ostinEntry',4.63,.88,.56,4.28,5.49);
 music.slab(0xb9b4a9,4.69,6.44,1.276,4.56,.281,3.14);
 for(let j=-1;j<=1;j++)music.slab(0xfdebc1,4.69+j,6.284,1.84,.093,.043,1.087);
 music.steps(4.51,5.24,6,.923);
 surface(concrete,152.02,245.9,171.23,254.58,.112,.24);
 surface(sandApron(),157.16,254.58,169.86,261.67,.103,.21);
 function sandApron(){return mat(0xe6c9b3,photo('pave',1,1))}
 music.slab(0x9c917e,-2.88,.372,3.18,8.49,.579,2.11);
 music.slab(0xe2dbc2,-2.88,.696,3.18,8.67,.102,2.22);
 for(let n of [-6.72,-3.89,-.69]){
  music.slab(0x5a5346,n,.58,4.437,.113,.82,.113);
  music.slab(0x645c49,n,.988,4.44,.229,.117,.229)
 }
 for(let j=0;j<9;j++)brush(155.27+j*.809,249.64+Math.sin(j)*.41,1.227);
}
// The west elevation of Public Affairs faces the sculpture garden.
{
 surface(concrete,241.6,-287.46,267.04,-278.07,.12,.28);
 for(let k of [-1,1])surface(redpath,241.6,-282.72+4.53*k,267.04,-282.31+4.53*k,.132,.25);
 const pub=face(267.018,-282.7,-PI/2);
 for(let j=-3;j<=3;j++){
  pub.wall('paFins',j*4.64,5.95,.174,4.657,16.82,1,2);
  pub.slab(0xd6cdbd,j*4.64+2.32,11.36,.286,.192,22.72,.583);
  for(let k=-4;k<=4;k++)pub.slab(0x84796c,j*4.64+k*.468,13.46,.223,.059,14.76,.25);
  pub.wall('paCeramic',j*4.64,.06,.13,4.65,5.83,1,2)
 }
 pub.wall('paLobby',-1.23,.094,.384,7.81,5.75);
 pub.slab(0xae9478,.169,6.2,1.86,18.16,1.31,3.67);
 pub.wall('paAwning',.169,5.574,3.718,18.15,1.31);
 pub.slab(0x71614c,.169,5.547,1.988,17.98,.118,3.45);
 for(let u of [-4.69,-2.46,0,2.34])pub.slab(0xc8c4b6,u,2.8,.472,.098,5.59,.154);
 for(let u of [-12.65,12.65]){
  pub.slab(0x938677,u,.343,1.04,6.36,.69,2.14);
  for(let j=-3;j<=3;j++)brush(265.25,-282.7+u+j*.84,1.22)
 }
}
