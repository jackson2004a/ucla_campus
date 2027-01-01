// Survey grid: x east, z south. Local roof displacement compensates for relief in the May 2024 NAIP frame.
// Facades are upright terrestrial photography. No aerial texture is used on walls.
const nearby=new Map(),roofAir=simple(photo('airLA'),0xfff8f1);
roofAir.userData.caster=true;
function airUV(x,z){return [(.00876+x/92309)/.014,(.00826-z/110927)/.013]}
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
const extProfiles=__PROFILES__;
const centerHeights={36:15.82,51:31.91,166:14.16,181:13.96,193:9.3,225:18.38,230:5.57,0:6.2,245:18.85,219:8.08,11:8.25,40:4,46:3.87,47:3.03,198:5.38,214:3.38,218:3.34,221:3.36,222:3.36,223:4.33,213:13.38,29:23.05,30:15.5,32:15.4,17:18.63,18:18.32,27:17,48:11.4,33:15.7,22:16,31:15.9,23:22.12,10:22.3};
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
  if(l<1.25)continue;
  const angle=Math.atan2(z-Z,X-x)+(ccw?PI:0),sx=Math.sin(angle),sz=Math.cos(angle);
  const y0=under?bottom:Math.min(height(x,z),height(X,Z)),rise=top-y0;
  const n=Math.max(1,Math.round(l/width)),f=story===0?1:Math.max(1,Math.round((rise-.8)/story));
  const side=sz>.72?0xfff9f3:sx<-.5?0xf1ebe4:sz<-.52?0xd1d5dc:0xe1dfe1;
  const foot=Math.min(1.24,Math.max(.42,(rise-1)*.061));
  elevation(tex,a+sx*.045,y0+foot,b+sz*.045,l,rise-foot-.23,angle,n,f,side);
  box(low,a,y0+foot*.5,b,l+.014,foot,.23,angle);
  box(cap,a,top-.15,b,l+.12,.32,.45,angle);
  if(l<5||Math.abs(a)>335||Math.abs(b)>392)continue;
  box(brick?0x704d3b:0x646668,a,top-.43,b,l,.15,.28,angle);
  if(brick&&rise>10)box(0xc09d83,a,y0+foot+.14,b,l,.23,.37,angle);
  if(l>10&&n<=19)for(let j=1;j<n;j++){
   const t=j/n;
   box(brick?0xa56a50:cap,x+t*(X-x)+sx*.06,y0+rise*.5,z+t*(Z-z)+sz*.06,brick?.205:.151,rise-.45,.28,angle)
  }
  if(!brick&&rise>12)for(let k=1;k<f;k++)box(cap,a,y0+foot+k*(rise-foot-.23)/f,b,l,.16,.54,angle)
 }
}
flush();
