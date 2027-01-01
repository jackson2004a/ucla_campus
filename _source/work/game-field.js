// Field elevations use the local axes of dicksonCourt: +u to the right of the viewer,
// +d toward the viewer. The wall photos are cut at slab edges and control joints.
{
 const camp=face(79.29,-145.46),exposed=0xb59175,lintel=0xd7c7b9;
 camp.wall('campSlab',0,.12,.012,35.81,15.83,5);
 camp.wall('campGallery',-7.21,.28,.065,9.81,15.31);
 camp.wall('campGlass',6.19,.65,.07,13.64,12.04,6);
 camp.wall('campDoor',4.81,.29,.105,3.44,5.94);
 camp.slab(0x7b7263,4.81,6.35,.455,5.07,.23,1.69);
 camp.steps(4.81,5.72,2,.302);
 // Recessed flights have solid plaster guards rather than exposed diagonal beams.
 for(let i=0;i<3;i++){
  const dir=i===1?1:-1;
  for(let j=0;j<2;j++){
   let z=.42-.24*j,off=j===0?-1:1;
   camp.slab(0xc2ac95,-7.1+dir*off*2.03,1.91+4.97*i+j*2.46,z,4.884,.83,.491,.542*dir);
   camp.slab(0xe0d4c3,-7.1+dir*off*2.03,2.349+4.97*i+j*2.46,z,4.91,.092,.529,.542*dir)
  }
 }
 for(const a of [-12.05,-2.14,13.17])camp.slab(0xa16c56,a,8.24,.164,.33,16.37,.66);
 for(const a of [-12.1,-2.06])camp.slab(lintel,a,8,.21,.27,15.81,.7);
 for(let i=0;i<3;i++){
  const up=.52+i*4.98;
  camp.slab(lintel,-7.03,up,.18,9.64,.38,1.33);
  camp.slab(exposed,-7.1,up+1.35,.41,9.4,.13,.25);
  camp.slab(lintel,6.76,up,.035,15.03,.227,.35)
 }
 camp.slab(0xe2d4c2,0,15.91,.11,36.37,.31,1.22);
 const campWest=face(61.2,-151,-PI/2);
 campWest.wall('campSlab',0,0,.06,9.96,15.66);
 campWest.wall('campDoor',0,.26,.103,3.83,6.11);
 const court=face(79.12,-188.74,-PI/2);
 court.wall('campFrame',0,1,.11,40.62,7.78,12);
 for(let i=-6;i<=6;i++)court.slab(0xb9b7ac,3.39*i,4.95,.125,.132,8.17,.37);
 court.slab(0xe1d8cb,0,8.82,.17,40.72,.416,.66);
 // Moore's east-facing three-arch projection and the north end of its east wing.
 const lawn=face(-33.02,166.155,PI);
 for(const s of [-1,1]) {
  lawn.wall('mooreShaft',s*8.11,.89,.351,1.94,16.02);
  lawn.wall('mooreGlass',s*5.43,5.53,.348,3.43,11.33);
  lawn.wall('mooreGate',s*1.835,5.53,.349,3.77,11.33);
  lawn.slab(0xb18461,s*3.58,10.65,.335,.162,10.96,.38)
 }
 lawn.wall('mooreBand',0,4.63,.408,17.55,1.13,2);
 lawn.slab(stone,0,4.51,.366,18.11,.132,.494);
 lawn.wall('mooreMasonry',0,.18,.272,17.98,4.42,10);
 lawn.wall('mooreBottom',0,.51,.406,16.75,3.71,6);
 for(let i=-7;i<=7;i++)brush(-33.02+i*1.11,165.41,.974+.13*Math.sin(i));
 lawn.slab(0xb57854,0,16.98,.08,18.47,.127,1.03);
 const portico=face(-22.08,203.61,PI/2);
 portico.wall('mooreArch',0,.74,.066,15.49,16.16,3);
 for(let n of [-3,-1,1,3])portico.slab(0x9e5e45,n*2.573,8.23,.158,.296,16.17,.677);
 gable(-26.36,203.61,15.78,8.75,mast+17.11,2.48,PI/2);

 // West edge of Bruin Plaza: the Ashe exterior stairs and the athletics lobby.
 const ashe=face(-237.13,111.48,0,0);
 ashe.wall('asheStair',1.43,.56,.014,7.8,14.78);
 for(const u of [-3,5.93]){
  ashe.wall('asheBand',u,.26,.35,1.42,15.46);
  ashe.slab(0xa08a77,u,7.99,.025,1.53,15.68,.586)
 }
 for(let i=0;i<4;i++)ashe.slab(0xbab1a2,1.43,.395+i*4.52,.34,7.82,.26,.49);
 ashe.wall('ashePlaque',5.54,4.05,.621,3.15,3.04);
 const mo=face(-282.57,144.89,PI,0);
 mo.wall('morganEntry',0,.13,.056,14.9,10.36);
 mo.wall('morganSign',-9.38,.109,.145,3.91,10.5);
 for(let i of [-1,1]){
  mo.slab(0xd3c5ad,i*7.52,5.36,.068,.17,10.65,.296);
  mo.slab(0x566067,i*2.81,6.99,.109,.101,6.59,.17);
  mo.slab(0xd1ccc4,i*3.12,1.75,.103,.078,3.28,.15)
 }
 mo.slab(0xbab4a3,1.27,3.79,.312,17.62,.16,1.03);
 mo.slab(0xcfcabc,-1.103,10.54,.023,20.18,.34,.864);
 const ac=face(-511.37,148.88,PI,0);
 ac.wall('acostaFront',-7.86,.516,.107,8.44,8.75);
 ac.wall('acostaBrick',5.26,1.73,.176,17.54,6.45);
 ac.wall('acostaLogo',12.68,1.22,.248,5.36,1.05);
 ac.slab(lintel,2.88,8.16,.148,23.31,.196,.417);
 const xc=-475.33,zc=319.01,theta=Math.atan2(71.8,-4.5);
 const wfc=face(xc,zc,theta,0);
 wfc.wall('wassGlass',0,4.11,.092,71.74,9.27);
 wfc.wall('wassLobby',0,.062,.105,71.74,4.09);
 for(let s of [-1,1]){
  wfc.slab(0xe4d9c7,s*35.58,8.37,.349,.76,10.56,1.45);
  wfc.slab(0xd1c7bf,0,8.6+s*4.95,.356,72.04,.851,1.775)
 }
 for(let i=-17;i<=17;i++)if(Math.abs(i)>6)wfc.slab(0x333737,i*2,8.46,.218,.104,8.61,.401);
 airCap(-487.1,318.9,22,70.3,13.953,-2,-1);

 // Mo Ostin: the sawtooth roof line over the north wall, facing the tennis courts.
 const practice=face(-565.82,297.02,PI,0);
 practice.wall('moStone',0,0,.018,42.8,14.17,4,3);
 for(let s of [-1,1]){
  practice.wall('moGlass',s*10.54,4.12,.133,20.81,8.85,1,1);
  for(let j=0;j<10;j++)practice.slab(0xb1b8ae,s*(j+.75)*2.08,8.57,.193,.086,9.15,.287);
  practice.slab(0xbfc2b8,s*10.57,8.65,.097,22.04,.45,.622,.156*s);
  practice.slab(0xdad8cc,s*10.57,12.64,.448,21.66,.493,1.06,.132*s);
  practice.slab(0xadb0ad,s*10.57,4.23,.416,21.66,.277,.66,-.095*s)
 }
 practice.wall('moDoor',-15.39,.159,.26,5.36,4.06);
 practice.slab(0xb6b3a6,-15.47,4.33,.651,6.17,.246,1.583);
 for(let j of [-1,0,1])practice.slab(0xeee8de,j*21.15,7.1,.19,.49,14.2,.85)
}
{
 const pritz=face(136.73,274.51,PI);
 pritz.wall('pritzFresh',0,7.39,.057,30.78,28.2);
 pritz.wall('pritzLobby',0,.32,.083,29.87,6.74,2);
 for(let n=-12;n<=12;n++)pritz.slab(0xc7cccb,1.195*n,21.65,.115,.119,27.97,.38);
 pritz.slab(0xb9bec0,0,7.16,.15,31.41,.454,.75);
 for(let n=-2;n<=2;n++)pritz.slab(0xb2adac,n*6.91,3.7,.145,.48,6.85,.62);
 const dentist=face(12.85,639.24,PI);
 dentist.wall('dentEntry',0,.12,.116,8.33,5.68);
 dentist.slab(0xa08c76,0,5.53,.81,11.73,.64,1.78);
 dentist.wall('dentLetters',0,5.22,1.741,10.21,.64);
 for(let u of [-5.405,5.405])dentist.slab(stone,u,2.77,1.42,.334,5.53,.41);
 const manouk=face(-334.29,715.65,PI,0);
 manouk.wall('manoukEntry',0,.19,.18,16.25,8.94);
 manouk.wall('manoukFacet',0,9.18,.18,16.25,20.27,1,3);
 for(let u of [-8.21,8.21])manouk.slab(0xcbc0b5,u,14.79,.057,.371,29.42,.71);
 face(-392.63,718.73,PI,0).wall('mortonFront',0,.077,.117,9.07,26.98);
 const sproul=face(-705.95,83.53,-.051,0);
 for(let s of [-1,1])sproul.wall('sLandingBay',s*13.08,.69,.22,5.32,27.86,1,2);
}

// The Physics & Astronomy Building is set across Bruin Walk from the library stacks.
// The west gable projects beyond the flat lintel; the entrance is recessed between the two wings.
{
 const g=face(44.91,149.64,PI),portal=face(56.1,148.91,PI);
 const rust=0x996049,clay=0xb17451,ash=0xd4bc98;
 g.wall('paBrick',0,.348,.059,14.63,22.73,5,7);
 g.wall('paStone',0,.37,.106,14.56,6.42,12);
 for(let j=-1;j<=1;j++){
  const u=3.085*j;
  g.wall('paTall',u,.29,.126,3.14,18.32);
  for(let y of [1.01,6.11,11.38,15.61])g.slab(ash,u,y,.169,1.67,.114,.208);
  g.slab(rust,u+1.54,12.27,.12,.112,12.22,.231)
 }
 g.wall('paSlot',-5.58,6.27,.13,1.98,10.74);
 for(let sign of [-1,1])g.slab(ash,sign*4.942,16.29,.213,.357,4.612,.34);
 g.wall('paCourse',0,14.21,.167,9.33,4.42);
 g.wall('paVent',-.134,19.556,.171,1.4,3.27);
 g.slab(ash,0,14.08,.134,14.93,.128,.284);
 g.slab(0xba856b,0,23.131,.153,15.44,.21,.391);
 gable(45.31,172.814,15.48,46.42,mast+23.134,3.507,0,'paBrick');
 portal.wall('paDoor',0,.286,.124,8.39,21.674);
 portal.wall('paInscription',0,.309,.162,4.16,5.021);
 portal.slab(0xcaa68c,0,10.59,.19,8.26,.138,.391);
 for(const s of [-1,1]){
  portal.slab(ash,s*2.575,5.25,.11,.58,10.13,.792);
  portal.slab(0x413327,s*.643,2.02,.276,.041,.61,.055);
  portal.slab(0x625450,s*3.291,5.92,.254,.268,1.61,.297);
  portal.wall('paLamp',s*3.291,5.13,.413,.352,1.61);
  portal.slab(0xc4a182,s*4.051,11.02,.015,.177,21.94,.39)
 }
 portal.slab(ash,0,10.12,.26,5.68,.39,.576);
 portal.steps(0,6.18,2,.326);
 const east=face(72.78,149.43,PI);
 east.wall('paBay',0,6.56,.073,24.96,16.39,3,2);
 east.wall('paStone',0,.32,.082,25.01,6.26,22);
 for(let i of [-1,1])east.slab(rust,i*4.16,11.65,.148,.225,22.96,.41);
 const west=face(37.55,179.51,-PI/2);
 west.wall('paStone',0,.131,.148,32.956,6.16,27);
 west.wall('paBay',0,6.29,.113,32.93,16.73,4,2);
 west.slab(ash,0,6.21,.197,33.12,.136,.372)
}

// South entry on the Wilson Plaza edge, not the pool entrance on the opposite side.
{
 const front=face(-171.6,47.56,PI,0);
 front.wall('sacPiers',0,1.51,.083,26.27,14.1,3);
 for(let n=-3;n<=3;n++){
  let u=n*4.32;
  front.slab(0x9e624a,u,7.73,.156,.62,12.98,.89);
  for(let j=0;j<7;j++)front.slab(0xdab188,u,1.91+1.78*j,.188,.642,.166,.89)
 }
 front.steps(0,26.84,10,1.475,.322);
 for(let s of [-1,1])front.wall('sacSeal',s*15.46,.523,.112,4.64,14.98);
 face(-146.77,54.79,PI,0).wall('sacGate',0,.095,.132,10.27,13.28);
 const ww=face(-340,133.69,0,0);
 ww.wall('wwBuff',0,.39,.09,19.19,15.64,4);
 const strath=face(-271.56,440.5,1.438,0);
 strath.wall('strathTower',-25.07,.09,.156,13.19,19.08);
 const collins=face(-195.91,-125.216,.48,0);
 collins.wall('colSign',0,4.478,.49,9.95,1.05);
 collins.slab(0xd5ae85,0,4.39,.416,10.06,.166,.51);
 for(const u of [-4,0,4])collins.post(0xdcc7a6,u,2.165,.524,.318,4.33);
 const gd=face(-227.98,515.1,PI-.103,0);
 gd.wall('gondaDiamond',0,2.1,.216,26.64,4.91,6);
 const c=face(-68.27,431.07,PI);
 c.wall('cnsiPanel',0,.33,.18,29.12,28.48,4);
 for(let u of [-9,0,9])c.wall('cnsiGlass',u,1.56,.312,3.21,24.97,1,3);
 const nr=face(-106.51,508.66,PI);
 nr.wall('neuroBase',0,.12,.068,47.91,9.82,6);
 const fowl=face(-61.08,-72.17,PI/2,height(-80,0));
 fowl.wall('fowlerWindow',0,5.414,.103,48.75,5.71,6)
}
