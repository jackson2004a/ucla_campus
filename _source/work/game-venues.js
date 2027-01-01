// Outdoor activity fixtures, in the same metre grid as the map.
const fixtureList=[[-193,146.25,4.45,1.85],[-118,169.4,4.45,1.85],[-230,120.5,1.25,1.25]];
for(const [a,b,w,d] of fixtureList){
 const l=a-w/2,r=a+w/2,u=b-d/2,v=b+d/2;
 walls.push([l,u,r,v,[[l,u],[l,v],[r,v],[r,u]]])
}
const navy=mat(0x163852),brass=mat(0xe3a443),linen=mat(0xf4e4c4),iron=mat(0x33373a),timber=mat(0x855238,photo('bark',1,1.5));
function sign(x,y,z,w,h,bg,lines,angle=PI){
 const c=canvas(1024,Math.round(1024*h/w)),g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#fbe1aa';g.lineWidth=3;g.strokeRect(9,9,c.width-18,c.height-18);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff5da';
 for(let i=0;i<lines.length;i++){
  g.font='bold '+Math.min(114,c.height*.59/lines.length)+'px Georgia';g.fillText(lines[i],512,(i+.5)*c.height/lines.length,930)
 }
 const m=finish(plane,simple(texture(c)),x,y,z);m.rotation.y=angle;m.scale.set(w,h,1)
}
function counter(a,b,coffee){
 const y=height(a,b),paint=coffee?navy:timber;
 block(paint,a,y+.55,b,4.12,1.06,1.58);
 for(let j=-9;j<=9;j++)block(timber,a+j*.212,y+.55,b-.81,.129,.94,.041);
 block(linen,a,y+1.12,b,4.28,.11,1.87);
 for(let k of [-1,1]){
  block(iron,a+2*k,y+1.88,b+.27,.084,2.02,.084);
  block(brass,a+2*k,y+2.8,b,.115,.11,2.06)
 }
 block(paint,a,y+1.86,b+.7,4.12,1.52,.13);
 for(let i=0;i<17;i++){
  const m=i%2?linen:coffee?navy:brass;
  block(m,a+(i-8)*.27,y+2.91,b,.271,.09,2.52,0,-.145);
  block(m,a+(i-8)*.27,y+2.6,b-1.245,.271,.28,.043)
 }
 sign(a,y+2.57,b-1.27,3.45,.5,'#122f46',[coffee?'KERCKHOFF  /  COFFEE':'ACKERMAN  /  LUNCH']);
 sign(a-.62,y+1.84,b+.626,2.01,1.22,'#244138',coffee?['ICED LATTE      5','MATCHA          6']:['CHICKEN WRAP    9','VEGGIE CLUB     6']);
 for(let j=0;j<3;j++){
  const x=a+1.25+j*.21;
  finish(new T.CylinderGeometry(.079,.052,.2,22),linen,x,y+1.275,b-.4);
  finish(new T.CylinderGeometry(.084,.081,.029,22),navy,x,y+1.387,b-.4)
 }
 block(iron,a-1.4,y+1.34,b-.51,.42,.31,.065,0,.27);
 block(iron,a-1.4,y+1.21,b-.45,.47,.09,.28);
}
counter(-193,146.25,false);counter(-118,169.4,true);

{
 const x=-230,z=120.5,y=height(x,z);
 block(navy,x,y+1.7,z,.28,3.4,.28);
 block(navy,x+.67,y+3.47,z,1.46,.18,.19);
 block(navy,x+1.44,y+3.47,z,.12,1.28,2.18);
 block(linen,x+1.51,y+3.47,z,.048,1.19,2.07);
 for(let k of [-1,1]){
  block(navy,x+1.55,y+3.31,z+k*.37,.048,.55,.052);
  block(navy,x+1.55,y+3.31+k*.25,z,.048,.05,.75)
 }
 const rim=finish(new T.TorusGeometry(.287,.024,9,42),mat(0xe4552c),x+1.84,y+3.05,z);
 rim.rotation.x=PI/2;
 const net=finish(new T.CylinderGeometry(.281,.161,.47,12,4,true),new T.MeshBasicMaterial({color:0xfff6d9,wireframe:true}),x+1.84,y+2.81,z);
 sign(x+.15,y+1.42,z,.74,.82,'#153355',['ucla_campus','HOOPS','05'],PI/2);
}

