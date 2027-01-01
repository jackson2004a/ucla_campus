
{
// Hon Hoang's 7 relief arches, unwrapped along the two rakes. The vertical
// courses are level again when the photo coordinates follow the gable slope.
 const stoneLeaf=skin('eaveRelief',0xfff7f1);
 function rake(x,z,rot,w,y,slope,h){
  for(let sign of [-1,1]){
   const c=Math.cos(rot)*sign,s=-Math.sin(rot)*sign;
   const A=[x,mast+y-h,z],B=[x+c*w,mast+y-slope-h,z+s*w],C=[B[0],B[1]+h,B[2]],D=[x,mast+y,z];
   tri(stoneLeaf,A,B,C,[.003,.003,.997,.003,.997,.997]);
   tri(stoneLeaf,C,D,A,[.997,.997,.003,.997,.003,.003]);
   for(let j=0;j<7;j++){
    const u=(j+.5)/7,py=mast+y-slope*u-h*.752;
    const chip=finish(new T.CircleGeometry(h*.093,24),skin('eaveRosette'),x+c*w*u+Math.sin(rot)*.022,py,z+s*w*u+Math.cos(rot)*.022);
    chip.rotation.y=rot
   }
  }
 }
 rake(5.65,38.012,PI,8.26,24.668,2.91,1.958);
 // Upper blind lancets wrap the octagonal drum, below the set-back belfry.
 const drum=finish(new T.CylinderGeometry(12.879,12.879,2.66,8,1,true,PI/8),simple(photo('eaveUpper',16,1),0xecc6b3),5.65,mast+23.991,53.8);
 drum.receiveShadow=true;
 const west=face(-28.194,49.923,-PI/2);
 west.slab(0xa46d55,0,10.48,-.2,18.88,20.97,.552);
 west.wall('eaveBrick',0,.105,.121,18.96,20.836,9,15,0xfff3e9);
 west.wall('eaveWestThree',0,10.286,.158,11.58,8.11);
 west.wall('eaveCorn',0,7.566,.177,18.87,2.644,3);
 for(let j=-1;j<=1;j++){
  west.wall('eaveSash',j*5.54,2.932,.175,4.576,3.928);
  west.slab(0xceb399,j*5.54,2.883,.184,4.89,.167,.38);
  west.slab(0xcbac91,j*5.54,6.91,.153,4.77,.115,.33)
 }
 for(const y of [2.69,7.397,10.209,20.809])west.slab(stone,0,y,.147,19.033,.179,.464);
 for(const x of [-5.73,-1.91,1.91,5.73]){
  west.post(stone,x,13.416,.29,.194,6.239);
  for(const t of [10.419,16.344])west.post(0xdac7ba,x,t,.29,.293,.184)
 }
 for(let j=0;j<9;j++){
  const z=62.65+j*5.87;
  const stack=face(-27.093+.0066*(z-60),z,-PI/2-.0066);
  stack.wall('eaveLoft',0,12.708,.215,5.828,2.26);
  stack.slab(stone,0,12.593,.192,5.89,.118,.266);
  stack.slab(0xcd9779,2.824,7.595,.123,.305,15.19,.473);
  stack.wall('eaveSideTile',0,15.018,.249,5.872,.553)
 }
 const under=face(-28.196,48.4,-PI/2);
 under.wall('eaveBrick',0,20.917,.02,16.9,.329,7);
 // The brick end extends the gable out to the surveyed extremity.
 const wFront=face(-27.95,48.4,-PI/2);
 for(const sign of [-1,1]){
  const A=[-28.225,mast+20.87,48.4],B=[-28.225,mast+20.87,48.4+sign*8.497],C=[-28.225,mast+24.928,48.4];
  tri(skin('eaveBrick'),A,B,C,[0,0,4,0,0,3]);
  wFront.slab(terra,4.245*sign,22.938,.274,9.44,.226,1.298,-sign*.442)
 }
 rake(-28.266,48.4,-PI/2,8.364,24.697,3.79,1.61);

 // Fowler: the 2024 roofing report shows small paired arcades with tiled caps.
 const datum=height(-91.55,-77)+11.4;
 for(const [x,z]of [[-94.43,-83.08],[-77.61,-83.08],[-94.43,-66.24],[-77.61,-66.24]]){
  box(0x995e4a,x,datum+1.21,z,4.21,2.52,4.21);
  for(let j=0;j<4;j++){
   const rot=j*PI/2,cup=face(x,z,rot,datum);
   cup.wall(j%2?'fowlerLight':'fowlerCrown',0,.168,2.126,3.59,2.115);
   cup.slab(0xdda88c,0,2.428,2.091,4.4,.212,.381)
  }
  finish(new T.CylinderGeometry(.063,3.247,1.18,4,1,false,PI/4),hip,x,datum+3.076,z).castShadow=true;
 }
}

// Engineering V — recessed central bay and an exposed horizontal brise-soleil.
{
 const e=face(-144.92,277.324,PI,0);
 e.wall('fifthPier',0,.11,.103,26.8,15.71,5);
 e.wall('fifthEnd',-11.86,2.22,.18,2.037,10.97);
 e.wall('fifthShade',-4.86,3.08,.171,9.37,11.43,1,2);
 e.wall('fifthDay',7.7,.74,.242,11.17,13.54,2);
 e.wall('fifthDoor',-1.49,.121,.238,2.44,3.021);
 for(let k=-2;k<=2;k++)e.slab(0xc0b5a1,-4.84+k*2.346,8.8,.497,.092,11.86,.69);
 for(let h of [4.51,8.42,12.32])for(let n=0;n<6;n++)e.slab(0x8c8881,-4.85,h+n*.267,.761,9.42,.067,.571,0,-.21);
 e.slab(0x746b60,-4.84,14.62,.42,10.32,.24,1.38);
 e.slab(0x544e45,-1.481,3.24,.546,3.75,.176,1.429);
 for(let x of [-12.96,-10.46,.342,1.722,13.27]){
  e.slab(0xae7154,x,7.916,.213,.461,15.745,.502);
  for(let j=0;j<10;j++)e.slab(0x835b48,x,1.116+j*1.51,.486,.483,.063,.069)
 }
 for(let j=0;j<6;j++)brush(-156.4+j*1.48,276.55,1.019);
 surface(concrete,-146.02,268.28,-140.36,277.43,.128,.23)
}
// The canopies and sign belong to the Institute, not the new hospital.
{
 const m=face(-244.24,732.91,-PI/2,0);
 m.wall('smBrick',-8.084,.123,.193,11.925,31.73,5,8);
 m.wall('smBrick',.88,3.082,.135,8.62,2.35,4,1);
 m.wall('smDoor',.88,.099,.498,6.515,3.782);
 m.slab(0xdcc597,.88,4.364,.675,7.295,1.13,1.077);
 m.wall('smTitle',.88,3.849,1.237,7.276,1.012);
 for(const u of [-2.75,4.515])m.slab(0xb37d61,u,1.945,.343,.311,3.837,.464);
 for(let k=0;k<6;k++)m.slab(0xacafb0,-3.21+k*1.718,6.13,.279,.076,2.063,.081);
 m.slab(0xc7c3bd,.922,7.16,.277,8.8,.094,.099);
 for(let j=0;j<6;j++){
  for(let k=0;k<3;k++)m.slab(0x686359,8.49,7.09+j*4.14+k*.31,.259,6.94,.079,.466,0,.17)
 }
 const redTile=mat(0xeedbce,photo('smWalk',.71,.71));
 surface(redTile,-256.59,730.01,-244.65,737.59,.105,.37);
 for(const z of [723.6,726,728.5]){
  // Retain the photographed palm bark directly beside the glass doors.
  const h=14.31+(z-723.6)*.303;
  finish(new T.CylinderGeometry(.195,.245,h,10),mat(0xe9d6c5,photo('palmTrunk',3,3)),-245.93,h*.5,z).castShadow=true;
  card('tree_small_02',-245.93,h-2.14,z,5,5.633,0xabc79e);
  brush(-245.9,z,1.09)
 }
}
// Westwood Plaza: flat brick bands, recessed entrance and two storeys of fins.
{
 const police=face(-282.67,548.91,PI/2-.119,0);
 police.wall('stationBrick',0,.05,.216,39.638,9.155,12);
 police.wall('stationShade',-.04,3.047,.324,26.94,4.357,5);
 police.wall('stationGate',-16.522,.137,.497,4.15,3.657,2);
 police.slab(0xe8d8bf,-16.51,3.821,.589,5.945,.34,1.157);
 police.slab(0x957658,-.104,2.937,.449,27.21,.203,.815);
 for(let j=0;j<=7;j++)police.slab(0x4b493e,0,3.064+j*.608,.686,27.165,.102,.653,0,-.264);
 for(let j=-3;j<=3;j++)police.slab(0x89786a,4.45*j,5.16,.737,.105,4.424,.439);
 const util=face(-340.98,572.5,-.125,0);
 for(let j=-2;j<=2;j++){
  const x=10.92*j;
  util.wall('utilityBrick',x,2.28,.426,10.76,11.39,2);
  util.wall('utilityDark',x+4.251,1.69,.488,2.041,12.112,1,3);
  util.slab(0x79493b,x,7.96,.277,10.87,11.55,.249);
  util.slab(0x634231,x,2.331,.387,10.884,.23,.518);
  if(j%2===0)util.wall('utilityDoor',x,0,.521,3.731,5.877);
  const vent=face(-341+x,562.2+x*.126,-.125,0);
  vent.slab(0x827a71,0,18.173,0,9.94,9.22,2.853);
  vent.wall('utilityVent',0,14.081,1.46,9.628,8.55,2);
  for(const u of [-4.971,0,4.971])vent.slab(0xccc6b7,u,18.41,1.49,.213,8.833,.226);
  if(j%2===0){
   object(cone,0xb3a397,-341+x,21.1,549,.986,14.3,.986);
   for(let i=0;i<6;i++)object(cone,0x81756b,-341+x,15.8+2.28*i,549,1.132,.219,1.132)
  }
 }
}

// UCLA Facilities' 2022 photograph locates Fountain #10 by the exterior screen.
{
 const club=face(253.47,214.13,-PI/2);
 club.wall('clubStack',0,.051,.129,14.815,2.709,6);
 club.slab(0xd4b78a,0,2.807,.05,15.1,.146,.395);
 for(let i=-2;i<=2;i++){
  club.slab(0xefe8d5,i*3.426,2.226,.406,.218,4.463,.296);
  club.slab(0xf4ecdb,i*3.426,2.226,3.826,.221,4.463,.225);
 }
 for(let i=0;i<12;i++)club.slab(0xe7dfc9,0,4.41,.138+i*.366,14.861,.224,.185);
 club.wall('clubRoof',0,4.33,4.304,14.793,.264,3);
 surface(concrete,245.81,206.51,253.67,221.67,.073,.33);
 const X=251.825,Z=212.27,bowl=0xe6d7c5,bronze=0x554939;
 const ring=new T.CylinderGeometry(1.05,1.011,.588,42);
 object(ring,bowl,X,mast+.362,Z,1,1,1);
 const water=finish(new T.CylinderGeometry(.969,.964,.031,40),mat(0x4f6961),X,mast+.659,Z);
 object(cone,bronze,X,mast+1.446,Z,.045,1.69,.045);
 for(let j=0;j<8;j++){
  const side=j%2?-1:1,r=.189+.036*Math.sin(j);
  object(ball,bronze,X,mast+.822+j*.188,Z+side*.044,r,.081,r,.492,-side*.32);
  object(cone,0x8faeae,X-.085,mast+.756+j*.188,Z+side*.139,.016,.228,.016)
 }
 for(let j of [-1.51,-1.874,1.577,1.923])brush(X,Z+j,.591)
}
// The rooftop visitor entrance of P8 is on the northern side at Strathmore.
{
 const floor=face(-295.76,408.313,PI,0);
 floor.wall('eighthBrick',0,.11,.295,21.704,3.44,7,3);
 floor.wall('eighthStone',0,3.517,.302,21.704,.874,7);
 floor.wall('eighthWall',.196,1.41,.331,3.431,1.846);
 floor.slab(0xaba79b,-5.246,.337,2.56,1.952,.664,.554);
 floor.slab(0x323438,-5.246,2.091,2.56,1.892,2.889,.418);
 floor.wall('eighthSign',-5.246,.717,2.778,1.881,2.821);
 for(let u of [-8.18,-2.56,2.82,6.24])floor.post(0xe4dbcb,u,.511,1.088,.122,1.031);
 for(let j=0;j<7;j++)brush(-301.6+j*.794,406.61,.685)
}
// CHS south tower set back above the narrower projecting wings.
{
 const x=-87.123,z=705.71,Y=height(x,z)+18.38;
 box(0xa26a53,x,Y+10.628,z,110.81,21.27,14.806);
 const south=face(x,z,0,Y);
 for(let dir of [-1,1]){
  const side=face(x,z,dir===1?0:PI,Y);
  side.wall('chsRibbon',0,.01,7.444,110.82,21.23,9,3);
  side.slab(0xa76b57,0,21.281,7.37,111.01,.409,.397);
  side.wall('chsReveal',-1,.015,7.486,4.382,19.11);
  const end=face(x,z,dir*PI/2,Y);
  end.wall('chsBrick',0,.026,55.471,14.86,21.05,3,9);
  end.wall('chsReveal',2.06,.01,55.539,3.74,20.63)
 }
 for(let j of [-42,-15,13,40])south.slab(0xd59879,j,10.447,7.492,.226,20.909,.242);
 airCap(x,z,111.07,14.86,Y+21.526,-4.1,-.835,0,.985);
 const east=face(158.81,209.23,PI);
 east.wall('eastMusic',0,1.29,.045,10.83,6.351,2);
}
