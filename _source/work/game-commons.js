
// Additional facades. Normals follow the actual footprint edges; heights are visual estimates.
{
 const white=0xf1e7ce,edge=0x919599,clay=0xb4795b;
 const f=(x,z,t=0)=>face(x,z,t,height(x,z));
 const broad=f(97.1,-352.49);
 broad.wall('broadWin',0,.418,.251,46.82,7.282,11);
 broad.wall('broad',0,7.55,.244,46.82,25.086,3,2);
 for(let i=0;i<5;i++){
  broad.wall('broadWood',0,8.31+5.005*i,.456,44.137,1.102,8);
  for(let j=0;j<8;j++)broad.slab(0xa37b51,0,8.86+5.005*i+.225*j,.676,44.016,.12,.32,0,.125)
 }
 for(let i=-5;i<=5;i++)broad.slab(0xd8d5ce,4.379*i,20.04,.739,.089,25.2,.341);
 for(let j=0;j<6;j++){
  broad.slab(white,0,7.526+5.005*j,.33,47.2,.273,1.01);
  for(let a of [-22.42,22.42])broad.slab(white,a,10.1+j*5.005,.52,.802,4.999,.86)
 }
 for(let j=0;j<9;j++)broad.slab(white,-22.24+j*5.56,3.74,.49,.39,7.52,.621);
 broad.slab(white,-7.91,5.923,2.54,21.24,.27,5.06);
 for(let j=0;j<=14;j++)broad.slab(edge,-18.338+j*1.489,6.14,2.54,.109,.216,5.362);
 for(let j of [-15.98,.33])broad.post(edge,j,2.932,4.087,.167,5.855);
 const law=f(374.921,-22.345);
 law.wall('lawPair',0,.593,.31,31.625,24.391,4,3);
 for(let j=0;j<4;j++)law.slab(white,0,.619+j*8.081,.363,31.809,.224,.52);
 law.slab(clay,5.49,14.301,.516,8.99,28.388,1.06);
 law.wall('lawTop',5.49,19.115,1.098,9,9.115);
 law.wall('lawTop',5.49,1.038,1.098,9,18.079,1,2);
 law.slab(white,5.49,28.348,.362,9.368,.384,1.811);
 for(let j of [-1,1])law.slab(white,5.49+4.45*j,14.112,1.144,.275,28.201,.201);
 const brad=f(-677.152,314.014,.0029);
 brad.wall('bradPlaster',0,.373,.317,33.925,16.717,6,2);
 brad.slab(0xad624e,3.648,9.759,1.47,7.212,19.202,3.09);
 brad.wall('bradLouver',3.648,.414,3.049,4.32,8.761);
 brad.wall('bradPlaster',3.648,9.15,3.051,7.201,10.15);
 for(let s of [-1,1])brad.slab(0x633632,3.648+s*3.512,9.779,1.959,.193,19.207,2.39);
 const eng=f(-188.425,276.399,PI+.0109);
 eng.wall('engDay',0,.76,.317,42.072,16.12,4);
 eng.wall('engCore',4.56,1.55,.454,3.133,15.41);
 for(let s of [-1,1])eng.slab(edge,4.56+s*1.579,9.159,.573,.141,15.465,.444);
 const lusk=f(-329.06,284.729,PI+.004);
 lusk.wall('luskRows',0,.631,.313,65.808,12.862,10);
 for(let s of [-1,1])lusk.slab(white,0,7.06+6.423*s,.389,66.095,.449,.828);
 lusk.slab(edge,-4.592,3.877,2.061,14.295,.257,4.522);
 const tera=f(158.184,557.722,-PI/2-.455);
 tera.wall('teraRows',0,1.865,.43,43.363,21.995,3);
 for(let j=0;j<4;j++)tera.slab(white,0,2.041+j*7.197,.473,43.449,.16,.968);
}
{
 const lab=face(-209.917,611.6,-PI/2,height(-209.917,611.6));
 lab.wall('bmLow',0,.257,.232,19.601,3.279,6);
 lab.wall('bmEntry',0,.131,.37,7.552,4.321);
 lab.slab(0x993f28,0,4.504,.477,7.73,.156,.96);
 const reed=face(-240.732,686.952,.024,height(-240,687));
 reed.wall('reedStair',0,.104,.265,3.771,13.51);
 for(let s of [-1,1])reed.slab(0xdbccae,s*1.951,6.954,.298,.25,13.81,.649);
 const terrace=face(-711.557,-62.127,-.111,height(-711.557,-62.127));
 for(let j=0;j<4;j++){
  const u=-12.861+8.572*j;
  terrace.slab(0xbcb0a5,u,4.611,.94,7.036,.279,2.411);
  for(let y of [4.913,5.843])terrace.slab(0x5b5654,u,y,2.042,6.875,.086,.088);
  for(let h=-11;h<=11;h++)terrace.post(0x524c48,u+h*.307,5.373,2.046,.041,.956);
  terrace.wall('covelBand',u,4.855,2.005,6.811,.829,3);
  for(let s of [-1,1])terrace.wall('covelConcrete',u+s*3.514,4.62,2.212,.437,1.493)
 }
 const mb=face(-31.5,166.241,PI);
 mb.wall('moTrim',0,4.173,.17,14.833,.615,4);
 const bun=face(149,-229.26);
 bun.wall('buSide',0,5.861,.171,34.77,4.76,4)
}

{
 const paving=mat(0xf9edde,photo('briskinPaver',.71,.71)),setback=mat(0xf2ddc4,photo('pave',1.142,1.142));
 for(let [x,z,X,Z] of [[72,-352.34,126,-330.1],[162,-368.38,269,-356.65],[298,-40.27,345,-31],[349.74,-22.28,404,-15.289],[-748,-58,-681,-47],[-357,274,-296,284.52],[-206,266,-160,276.18]]){
  surface(paving,x,z,X,Z,.093,.6);
  surface(setback,x,Z-.94,X,Z,.097,1.16)
 }
 for(let [x,z,w] of [[84,-336.66,9.34],[119,-342.41,6.749],[189,-358.7,8.514],[238,-358.7,9.74],[312,-32.1,8.211],[395,-16,8.342],[-726,-49,9.611],[-695,-48.66,9.99]]){
  for(let j=-3;j<=3;j++)brush(x+w*j/7,z,.696+Math.cos(j*7.14)*.124)
 }
 const lawBlock=face(375,-22.379,0,height(375,-22));
 for(let i=0;i<6;i++)lawBlock.slab(0xe3c6a7,0,1.13+i*4.65,.504,31.613,.166,.268);
 const east=face(349.539,-46.045,0,height(349.539,-46.045));
 east.slab(0xc69d7c,0,2.2,1.387,12.87,4.4,2.94);
 east.wall('lawGlass',0,.304,2.919,11.994,4.042,3);
 east.slab(0xd8c7ab,0,4.533,1.541,13.458,.395,3.347);
 for(let i of [-5.99,-1.99,1.99,5.99])east.slab(0xad6f52,i,2.23,3.077,.427,4.32,.43)
}
