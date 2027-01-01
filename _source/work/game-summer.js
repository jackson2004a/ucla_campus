// UCLA Newsroom: Powell Library glowing on the court, D. Esquivel, August 2026.
// Glazing is mounted inside the physical arches, so the masonry stays visible at any angle.
const campusAfterDark=group(world),tintAtNight=[];
campusAfterDark.visible=false;
function setUpDark(){
 const seen=new Set(),byPhoto=new Set(Object.values(loaded));
 world.traverse(o=>{
  const m=o.material;
  if(!m||o===sky||!m.isMeshBasicMaterial||seen.has(m)||!m.map)return;
  if(!byPhoto.has(m.map.image))return;
  seen.add(m);tintAtNight.push([m,m.color.clone()])
 });
 const win=(parent,n,u,low,v,w,h,r=w/2,col=0xffffff)=>{
  const glass=piece(parent,simple(photo(n),col),u,low,v,1,1,1,archGeometry(w,h,r));
  glass.receiveShadow=false;glass.castShadow=false;
  return glass
 };
 const lamps=new Map();
 function glow(parent,x,y,z,w,h,lit=0xffcb7b,strength=.27){
  let k=lit+':'+strength;
  if(!lamps.has(k)){
   const a=canvas(100,100),q=a.getContext('2d'),g=q.createRadialGradient(50,50,0,50,50,50);
   for(const [n,t] of [[0,1],[.16,.58],[.45,.146],[.78,.043],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+t+')');
   q.fillStyle=g;q.fillRect(0,0,100,100);
   lamps.set(k,new T.SpriteMaterial({map:texture(a),color:lit,transparent:true,opacity:strength,depthWrite:false,blending:T.AdditiveBlending}))
  }
  const sprite=new T.Sprite(lamps.get(k));sprite.position.set(x,y,z);sprite.scale.set(w,h,1);parent.add(sprite)
 }
 const yrl=group(campusAfterDark,69,mast,-273.16);
 detailPlane(yrl,simple(photo('yrlNight',8,1)),0,15.19,.483,73.04,18.514);
 detailPlane(yrl,simple(photo('yrlPan')),-.582,2.77,.466,19.778,5.375);
 detailPlane(yrl,simple(photo('yrlLamp')),-.61,5.704,.973,6.19,.506);
 for(let u of [-7.09,-.62,5.84])glow(yrl,u,3.14,1.235,8.76,6.79,0xffe4b6,.134);
 const pw=group(campusAfterDark,5.65,mast+1.29,38.21);
 pw.rotation.y=PI;
 for(let j=-1;j<=1;j++){
  const dx=.109+3.887*j;
  win(pw,j?'lawnLeft':'lawnPane',dx,8.97,.239,2.53,6.46,1.265);
  glow(pw,dx,12.13,.59,7.66,11.92,0xffb96a,.215)
 }
 win(pw,'lawnGate',.07,.073,.571,3.804,5.72,1.902);
 glow(pw,.09,2.39,1.07,8.61,8.5,0xffcc80,.35);
 const roof=finish(new T.CylinderGeometry(10.97,10.97,5.6,8,1,true,PI/8),simple(photo('lawnDrum',8,1)),5.65,mast+28.62,53.8);
 campusAfterDark.add(roof);

 for(let s of [-1,1]){
  for(let b=-2;b<=2;b++){
   const u=22.01*s+4.494*b;
   // Isolate each arch from the actual north-wing window pair.
   win(pw,'lawnSide',u+.238,10.805,-1.765,2.306,6.075,1.153,b%2?0xa08c83:0xffecca);
   if(b%3===0)glow(pw,u+.254,13.47,-1.525,5.03,8.96,0xffc479,.112);
   detailPlane(pw,simple(photo('lawnLowPane'),b%2?0xe5dcce:0xa39687),u+.65,4.55,-1.757,1.16,2.733)
  }
  for(const z of [-11,23]){
   const u=5.5+15.7*s;
   glow(campusAfterDark,u,mast+4.72,z,7.31,7.31,0xffdcac,.67);
   glow(campusAfterDark,u,mast+4.72,z,1.6,1.6,0xfffced,.96)
  }
  glow(pw,3.34*s,2.83,1.14,4.5,4.5,0xffad48,.74);
  const lamp=new T.PointLight(0xffc373,8.5,12.4,1.61);
  lamp.position.set(5.65+s*3.47,mast+4.12,36.8);campusAfterDark.add(lamp)
 }
 const fill=new T.PointLight(0xfac488,8,13,1.37);
 fill.position.set(5.49,mast+3.47,-21.64);campusAfterDark.add(fill);
 for(let u=-1;u<=1;u++)glow(campusAfterDark,5.5+5.55*u,mast+4.29,-23.48,6.83,9.23,0xfbb068,.41);
}
setUpDark();
function outsideLight(night){
 campusAfterDark.visible=night;
 const tint=new T.Color(0x565c72);
 for(const [m,t]of tintAtNight){m.color.copy(t);if(night)m.color.multiply(tint)}
 if(!night)return;
 sky.material.color.setHex(0x18263c);world.fog.color.setHex(0x1d293b);
 sun.intensity=.195;sun.color.setHex(0xafd2fe);
 world.children.find(o=>o.isHemisphereLight).intensity=.31
}
