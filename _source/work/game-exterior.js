// Survey grid: x east, z south. Local roof displacement compensates for relief in the May 2024 NAIP frame.
// Facades are upright terrestrial photography. No aerial texture is used on walls.
const nearby=new Map(),roofAir=simple(photo('airLA'),0xfff8f1);
roofAir.userData.caster=true;
function airUV(x,z){return [(.01476+x/92309)/.0212,(.00976-z/110927)/.0177]}
function roofTri(a,b,c,dx=0,dz=0,cx=0,cz=0,t=1){
 tri(roofAir,a,b,c,[a,b,c].flatMap(([x,y,z])=>airUV(cx+t*(x-cx)+dx,cz+t*(z-cz)+dz)))
}
function airCap(x,z,w,d,y,dx=0,dz=0,rise=0,stretch=.945){
 let a=[x-w/2,y,z-d/2],b=[x-w/2,y,z+d/2],c=[x+w/2,y,z+d/2],e=[x+w/2,y,z-d/2];
 const draw=(a,b,c)=>roofTri(a,b,c,dx,dz,x,z,stretch);
 if(!rise){draw(a,b,c);draw(a,c,e);return}
 const q=Math.min(w,d)*.4,l=w>d?[x-w/2+q,y+rise,z]:[x,y+rise,z-d/2+q],r=w>d?[x+w/2-q,y+rise,z]:[x,y+rise,z+d/2-q];
 if(w>d){draw(a,b,l);draw(l,b,c);draw(l,c,r);draw(c,e,r);draw(e,a,l);draw(e,l,r)}
 else {draw(a,b,l);draw(l,b,r);draw(b,c,r);draw(r,c,e);draw(r,e,l);draw(e,a,l)}
}
function skin(n,shade=0xffffff){
 const key=n+':'+shade;
 if(!nearby.has(key))nearby.set(key,simple(photo(n,1.0000001,1.0000001),shade));
 return nearby.get(key)
}
// Front normal = (sin(angle), cos(angle)); repeating UV coordinates count *complete* bays.
function elevation(n,x,y,z,w,h,angle=0,u=1,v=1,shade=0xffffff){
 const m=skin(n,shade),dx=w*.5*Math.cos(angle),dz=-w*.5*Math.sin(angle);
 const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],c=[x+dx,y+h,z+dz],d=[x-dx,y+h,z-dz];
 tri(m,a,b,c,[.001,.001,u-.001,.001,u-.001,v-.001]);tri(m,c,d,a,[u-.001,v-.001,.001,v-.001,.001,.001])
}
// Keep one material per photo. Bake soft overhang, edge and street shadows into the wall vertices.
const profileShadow=new Map();
function streetWall(tex,x,y,z,w,h,rot,n,f,tone,salt){
 const id=tex+':street';
 if(!profileShadow.has(id)){
  const m=simple(photo(tex,1.0000001,1.0000001));m.vertexColors=true;m.userData.caster=true;profileShadow.set(id,m)
 }
 const m=profileShadow.get(id),c=new T.Color(tone),cs=Math.cos(rot),sn=Math.sin(rot);
 const cols=Math.min(28,Math.max(1,n)),sx=w/cols;
 const foot=Math.min(.25,1.08/h),crown=Math.min(.21,.61/h);
 const rows=[0,foot,...Array.from({length:f-1},(_,j)=>(j+1)/f).filter(t=>t>foot&&t<1-crown),1-crown,1];
 function point(t,v){return [x+(t-w*.5)*cs,y+h*v,z-(t-w*.5)*sn]}
 function light(i,v){
  let u=i/cols;
  const contact=v===0?.58:v===1?.66:.974;
  const edge=(i===0||i===cols)&&cols>1?.84:1;
  return contact*edge*(.88+.12*v)*(.98+.048*Math.cos(i*7.243+salt+v*13.2))
 }
 function emit(a,b,d){
  tri(m,a[0],b[0],d[0],[...a[1],...b[1],...d[1]]);
  const buf=bin(m);buf.tint??=[];
  for(const [,uv,l] of [a,b,d])buf.tint.push(c.r*l,c.g*l,c.b*l)
 }
 const vert=(j,v)=>[point(j*sx,v),[.001+(n-.002)*j/cols,.001+v*(f-.002)],light(j,v)];
 for(let j=0;j<cols;j++){
  let a=vert(j,0),b=vert(j+1,0);
  for(let i=1;i<rows.length;i++){
   const e=vert(j,rows[i]),d=vert(j+1,rows[i]);
   emit(a,b,d);emit(d,e,a);a=e;b=d
  }
 }
}
// Each highlighted elevation uses a measured window bank and an independent lobby or stair tower.
const schoolBays={
 164:['dykGlass',2,3,0xe4d7c1],195:['sprGlass',1,1,0xaa8978],284:['sprGlass',1,1,0xbaa599],
 187:['sprCorner',2,2,0xc0ab99],276:['sprCorner',2,5,0xc7ac94],
 256:['hedrickGlass',2,4,0xd9cbb4],257:['summitGap',1,1,0xe1d1c5],
 259:['dnGate',2,3,0xbeb3a2],255:['dnGate',2,3,0xb8b0a2],
 266:['rhVistaGlass',3,4,0xe6cfb2],267:['rhGlass',3,3,0xe1d6bf],268:['rhVistaGlass',3,4,0xcaa58d],
 282:['cenGlass',2,2,0x676364],283:['cenGlass',3,4,0x8d5640],
 292:['steinColumns',1,3,0xdbc9af],293:['wassermanBand',3,3,0xccc8bb]
};
const custom=new Set([0,2,3,4,5,10,11,17,18,19,22,23,25,27,29,30,32,33,35,36,46,47,48,166,171,181,193,213,218,219,223,225,230,245,246,247,249,281]);
const extProfiles=__PROFILES__;
const centerHeights={249:9.04,247:4.86,246:5.2,36:15.82,51:31.91,166:14.16,181:13.96,193:9.3,225:18.38,230:5.57,0:6.2,245:18.85,219:8.08,11:8.25,40:4,46:3.87,47:3.03,198:5.38,214:3.38,218:3.34,221:3.36,222:3.36,223:4.33,213:13.38,29:23.05,30:15.5,32:15.4,17:18.63,18:18.32,27:17,48:11.4,33:15.7,22:16,31:15.9,23:22.12,10:22.3};
const courtAir=simple(photo('airLA'),0xb8c1bf);
const ringVectors=r=>r.map(([x,z])=>new T.Vector2(x,z));
const winding=p=>p.slice(1).reduce((a,[x,z],i)=>a+p[i][0]*z-p[i][1]*x,0)>0;
const roofDisplacement={17:[-3,-1],18:[-3,-1],30:[-2.4,-1.4],32:[-3.2,-1.1],33:[-3,0],48:[-2,-1],234:[-2,0],163:[-3,0],22:[-3,-1],243:[-7,-2]};

for(const [idx,[name,h,p,id]] of dataset.buildings.entries()){
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),x0=Math.min(...xs),z0=Math.min(...zs),x1=Math.max(...xs),z1=Math.max(...zs);
 if(!overhead(idx))walls.push([x0,z0,x1,z1,p]);
 if([28,161,220,243].includes(idx))continue;
 const xc=(x1+x0)/2,zc=(z1+z0)/2,base=height(xc,zc),top=base+(centerHeights[idx]??Math.min(42,h*.88)),p2=p.slice(0,-1);
 const [dx,dz]=roofDisplacement[idx]||[-Math.min(4,h*.12),-.7];
 const patios=dataset.patios[id]||[],holes=patios.map(r=>r.slice(0,-1)),points=p2.concat(...holes);
 const faces=T.ShapeUtils.triangulateShape(ringVectors(p2),holes.map(ringVectors));
 for(const f of faces)roofTri(...f.map(i=>[points[i][0],top,points[i][1]]),dx,dz,xc,zc,.975);
 let front=0,bestFront=0;
 for(let j=1;j<p.length;j++){
  const d=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);
  if(d>bestFront){front=j;bestFront=d}
 }
 const [tex,width,story,trim]=extProfiles[idx],ccw=winding(p);
 const brick=trim===0,low=brick?0xb39c85:0x8c8780,cap=brick?0xd5bba1:0xcac6bb;
 for(const r of patios){
  const orient=winding(r)?0:PI;
  for(const f of T.ShapeUtils.triangulateShape(ringVectors(r.slice(0,-1)),[])){
   const pts=f.map(j=>[r[j][0],height(...r[j])+.12,r[j][1]]);
   tri(courtAir,...pts,pts.flatMap(([x,,z])=>airUV(x,z)))
  }
  for(let j=1;j<r.length;j++){
   const [x,z]=r[j-1],[X,Z]=r[j],a=(x+X)*.5,b=(z+Z)*.5,l=Math.hypot(X-x,Z-z);
   if(l<.01)continue;
   const rot=Math.atan2(z-Z,X-x)+orient,y=Math.min(height(x,z),height(X,Z)),rise=top-y;
   const count=Math.max(1,Math.round(l/width)),rows=story?Math.max(1,Math.round(rise/story)):1;
   elevation(tex,a,y+.39,b,l,rise-.52,rot,count,rows,0xb5b6bb);
   box(low,a,y+.235,b,l+.038,.47,.22,rot);
   box(cap,a,top-.125,b,l+.114,.27,.4,rot);
  }
 }
 if(idx===171){
  box(0xa9a098,1.632,base+5.719,581.78,16.43,.26,14.04);
  for(let side of [-1,1]){
   box(0x988774,1.64,base+2.84,581.78+side*5.79,16.242,5.73,.324);
   for(let k of [-5,0,5])box(0xffe6bd,1.64+k,base+5.483,581.78+side*3.22,2.417,.104,.314)
  }
 }
 if(idx===11){
  box(0xbba893,xc,4.73,zc,14.64,.5,3.91);
  box(0x947159,xc,top-.21,zc,14.64,.4,3.96);
  for(const side of [-1,1]){
   const edge=zc+side*1.88;
   elevation(tex,xc,5,edge,14.64,2.88,side>0?0:PI,5);
   for(let j=-2;j<=2;j++)box(0xd6c1a9,xc+j*2.92,6.41,edge,.13,2.99,.18);
   box(0xd4bda8,xc,5.19,edge,14.69,.47,.32)
  }
  continue
 }
 if(idx===46||idx===47){
  const floor=idx===46?height(-65,zc):0;
  for(let side of [-1,1]){
   const edge=xc+side*((x1-x0)/2-.23);
   for(let j=0;j<=6;j++)box(0xb8b8b5,edge,(floor+top)*.5,z0+.37+j*(z1-z0-.74)/6,.115,top-floor,.115);
   box(0xdfdbce,edge,top-.1,zc,.18,.22,z1-z0)
  }
  continue
 }
 for(let i=1;i<p.length;i++){
  let [x,z]=p[i-1],[X,Z]=p[i],l=Math.hypot(x-X,z-Z);
  if(l<.01)continue;
  // Life Sciences spans the Young Dr South right-of-way. Leave the lower deck passable.
  const under=idx===171&&Math.max(z,Z)>575.8&&Math.min(z,Z)<587.8;
  const bottom=under?base+5.72:-3;
  const u=l/6,v=(top-bottom)/6;
  tri(baseMat,[x,bottom,z],[X,bottom,Z],[X,top,Z],[0,0,u,0,u,v]);tri(baseMat,[X,top,Z],[x,top,z],[x,bottom,z],[u,v,0,v,0,0]);
  const a=(x+X)*.5,b=(z+Z)*.5;
  if((idx===29&&b<151)||(idx===33&&b<50)||(idx===10&&Math.min(z,Z)<149.1&&a>-206&&a<-178)||(idx===23&&Math.max(z,Z)<180)||
     (idx===32&&b>-31)||(idx===30&&b<43)||(idx===17&&b>-27)||(idx===18&&b<40.1&&a>72)||
     (idx===48&&b>-45.7&&a>-99)||(idx===33&&a>-184&&a<-158&&b>90))continue;
  if(idx===2&&i>=4&&i<=12||idx===3&&i>=2&&i<=10||idx===5&&(i<=3||i>=22)||idx===223&&i>=2&&i<=15||idx===245&&i===3)continue;
  if(l<.43)continue;
  const angle=Math.atan2(z-Z,X-x)+(ccw?PI:0),sx=Math.sin(angle),sz=Math.cos(angle);
  const y0=under?bottom:Math.min(height(x,z),height(X,Z));
  const ground=Math.min(height(x,z),height(X,Z)),rise=top-y0;
  const n=Math.max(1,Math.round(l/width)),f=story===0?1:Math.max(1,Math.round((rise-.8)/story));
  const side=sz>.72?0xfff9f3:sx<-.5?0xf1ebe4:sz<-.52?0xd1d5dc:0xe1dfe1;
  const foot=Math.min(1.24,Math.max(.32,(rise-1)*.053));
  const info=schoolBays[idx],isHall=idx>=246&&idx<=285||[153,160,164,187,195].includes(idx);
  const pale=info?.[3]??cap,mid=Math.cos(angle),full=Math.max(.34,rise-foot-.23);
  function panel(tint,u,v,d,w,h,depth){box(tint,a+u*mid+sx*d,v,b-u*sx+sz*d,w,h,depth,angle)}
  function patchWall(photo,u,v,d,w,h,tiles=1,rows=1,shade=side){
   elevation(photo,a+u*mid+sx*d,v,b-u*sx+sz*d,w,h,angle,tiles,rows,shade)
  }
  const trimTop=top-.23;
  if(idx===249&&i>=4&&i<=14||idx===247&&i===1)continue;
  if(idx===246){
   panel(0x938778,0,ground+1.51,0,l,3.02,.21);patchWall('eastonRail',0,ground+2.32,.13,l,.71);
  }else if(l<width*.54){
   // Short returns use masonry; a complete bay squeezed onto a narrow pier distorts the windows.
   const solid=isHall?'dnMasonry':brick?'stBrick':'dnCanyon';
   elevation(solid,a+sx*.044,y0+foot,b+sz*.044,l,full,angle,Math.max(.37,l/4),Math.max(1,Math.round(full/4.8)),side)
  }else streetWall(tex,a+sx*.045,y0+foot,b+sz*.045,l,full,angle,n,f,side,i*.38+idx);
  panel(low,0,y0+foot*.5,.021,l+.014,foot,.23);
  panel(pale,0,top-.15,.032,l+.12,.32,.45);
  if(l<3.32||rise<2.35)continue;
  panel(brick?0x704d3b:0x636261,0,top-.428,.034,l,.14,.27);
  if(brick&&rise>10)panel(0xc09d83,0,y0+foot+.14,.065,l,.23,.34);
  if(l>8.1&&n<=24)for(let j=1;j<n;j++){
   const u=(j/n-.5)*l;
   panel(info?pale:brick?0x995c43:0xa69b8c,u,y0+rise*.5,.088,info?.214:brick?.178:.105,rise-.45,info?.427:.212)
  }
  if(l>=6.1&&rise>=5.61){
   const levels=info?Math.min(16,f*info[2]):isHall?Math.round(full/3.57):f;
   for(let k=1;k<levels;k++){
    const sill=y0+foot+k*full/levels;
    if(under||idx===246)continue;
    panel(info?pale:brick?0x975e48:cap,0,sill,.096,l+.041,info?.141:.104,info?.495:.331);
    if(info&&l>14)panel(0x756e64,0,sill-.129,.118,l,.097,.287)
   }
  }
  if(info&&l>21&&rise>10.1&&![255,259,292].includes(idx)){
   const offset=l*((idx===266||idx===164)?.085:(i%2?-.28:.29)),wide=Math.min(9.4,Math.max(5.24,l*.176));
   const h=Math.max(1,full-3.84);
   panel(0x384550,offset,trimTop-h*.5,.306,wide+.092,h,.302);
   patchWall(info[0],offset,trimTop-h,.482,wide,h,1,idx===267?1:Math.max(1,Math.round(h/12.6)));
   for(let t of [-1,1])panel(idx===268||idx===267?0xa86d55:pale,offset+t*wide/2,trimTop-h*.5,.359,.32,h+.22,.693);
   for(let k=-2;k<=2;k++)panel(0x756f67,offset+k*wide/5,trimTop-h*.5,.534,.064,h,.125);
   for(let k=1;k<h/3.54;k++)panel(0x585552,offset,trimTop-k*3.54,.525,wide,.093,.133);
   panel(pale,offset,trimTop+.11,.41,wide+.68,.31,.825)
  }
  if(!under&&rise>5.4&&i===front&&l>9&&!custom.has(idx)){
   const width=Math.min(6.2,l*.49),grade=height(a,b),dial=idx===278?'sunEntry':idx===259||idx===255?'dnGate':info&&isHall?[267,266,268].includes(idx)?'rhLobby':'hillLobby':brick?'haDoor':'briskinGlass';
   const mainHeight=Math.min(4.05,top-grade-.45);
   if(mainHeight>2.2){
    panel(0x524a43,0,grade+mainHeight/2,.38,width+.36,mainHeight,.231);
    patchWall(dial,0,grade+.045,.51,width,mainHeight-.087,1,1,0xe1e4e2);
    for(const k of [-1,1]){
     panel(pale,k*width/2,grade+mainHeight/2,.377,.294,mainHeight,.67);
     panel(0x403b33,k*.929,grade+1.459,.542,.069,2.91,.129);
     panel(0xc5a975,k*.107,grade+1.22,.619,.034,.48,.105)
    }
    panel(0x413c34,0,grade+1.46,.578,.058,2.9,.102);
    panel(0x4b4338,0,grade+2.861,.567,width,.093,.126);
    panel(0x69594a,0,grade+mainHeight-.077,.95,width+.63,.163,1.948);
    panel(pale,0,grade+mainHeight+.065,.955,width+.68,.153,2.067);
    for(let k of [-1,1])panel(0xffedc1,k*1.621,grade+mainHeight-.169,1.247,.39,.026,.156)
   }
  }
 }
}
flush();
