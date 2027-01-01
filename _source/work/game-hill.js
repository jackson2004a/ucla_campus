 // Hill courts and a real, continuous De Neve Lobby panorama across its curved footprint.
 {
  const ring=dataset.buildings[249][2].slice(3,15),baseY=height(-733,188);
  let length=0;
  const arc=ring.map(([x,z],i)=>{
   if(i)length+=Math.hypot(x-ring[i-1][0],z-ring[i-1][1]);
   return [x,z,length]
  });
  for(let i=1;i<arc.length;i++){
   const [x,z,s]=arc[i-1],[X,Z,end]=arc[i],rot=Math.atan2(z-Z,X-x)+PI;
   const spot=face((x+X)*.5,(z+Z)*.5,rot,baseY),span=end-s;
   const u=[x,baseY-.57,z-.24],v=[X,baseY-.57,Z-.24],up=[X,baseY+8.49,Z-.24],left=[x,baseY+8.49,z-.24];
   const m=skin('dnRotunda'),a=s/length,b=end/length;
   tri(m,u,v,up,[a,0,b,0,b,1]);tri(m,up,left,u,[b,1,a,1,a,0]);
   spot.slab(0xc2ac8d,0,8.57,.2,span+.034,.321,.822);
   spot.slab(0x695341,0,4.17,.181,span+.05,.153,.663);
   spot.slab(0xb9a58a,span/2,4.11,.24,.224,8.64,.481)
  }
  const gallery=face(-733,194.06,PI,baseY);
  gallery.wall('dnTop',0,9.057,0,26.1,2.1);
  gallery.slab(0xb7aa97,0,11.229,0,26.7,.252,1.24);
  gallery.slab(0x887766,0,10.069,-.71,26.53,2.28,1.402);
  for(let j=-4;j<=4;j++)gallery.slab(0xe2d8c5,j*2.879,10.181,.028,.158,2.133,.36);
  const lobby=face(-733.4,187.86,PI,baseY);
  lobby.slab(0x665243,0,3.719,.43,7.012,.284,2.325);
  lobby.slab(0xd6be96,0,3.88,.56,7.31,.131,2.54);
  for(let x of [-2.95,2.95])lobby.post(0xc9b599,x,1.87,1.095,.167,3.77);
  board('DE NEVE  ·  COMMONS',-733.4,baseY+3.722,186.138,6.43,.5,PI,'#624f42','#f9e6bb');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const a=-746.8+i*3.4,b=156.6+j*3.71;
   plot(i===0||j===0||i===7||j===7?redpath:centerWalk,a,b,a+3.398,b+3.708,.09);
   plot(redpath,a,b,a+3.402,b+.104,.096);
   plot(redpath,a,b,a+.102,b+3.712,.096)
  }
  // Rieber and Olympic: concrete panels and inlaid clay pavers, cut from the forecourt photo.
  const aggregate=mat(0xffedd5,photo('hillPave',2.5,2.5));
  const pavers=mat(0xf0c39e,photo('hillBrick',4.1,3.3));
  function pave(a,b,w,d){
   const rows=Math.round(d/2.4),cols=Math.round(w/2.65),dx=w/cols,dz=d/rows;
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=a+dx*i,z=b+dz*j;
    plot(aggregate,x,z,x+dx,z+dz,.08);
    plot(pavers,x,z,x+dx,z+.138,.089);
    plot(pavers,x,z,x+.135,z+dz,.091)
   }
  }
  pave(-881,89.51,57,14.38);pave(-858.42,103.83,11.16,13.28);
  pave(-919.2,-33.7,49.01,13.54);pave(-910.6,-20.22,14.6,25.39);
  pave(-1022.62,-45.86,12.85,51.62);pave(-1009.88,-33.4,24.8,7.54);
  for(let [x,z,step,n] of [[-881,91.6,1.45,13],[-847,91.6,1.47,15],[-917,-32,1.22,8],[-889,-31.68,1.38,14],[-752,183,1.27,10],[-726,183,1.26,9]]){
   for(let i=0;i<n;i++)brush(x+step*i,z,.919+.121*Math.cos(i));
   box(0x9d815f,x+step*(n-1)*.5,height(x,z)+.251,z,step*n,.477,1.29)
  }
  for(const side of [-1,1])for(let j=0;j<8;j++)brush(-1017+.33*Math.cos(j),-28+side*(7+j*1.42),.795);
  const sax=face(-967.2,96.42,.135,height(-967.2,96.42));
  sax.wall('saxonBox',0,3.012,.199,9.62,4.811);
  for(const s of [-1,1])sax.slab(0x544136,4.8*s,5.381,.188,.232,4.995,.365);
  sax.slab(0x8d6844,0,3.03,.301,9.84,.24,.654);
  const stein=face(-215.7,835.6,PI,height(-215.7,835.6));
  for(let j=-3;j<=3;j++)stein.slab(0xe2d4bb,j*6.735,6.692,.33,.664,13.38,.791);
  stein.slab(0xe5d6ba,0,13.35,.41,47.91,.42,1.536);
  const hillSigns=[
   [-853,89.98,0,'RIEBER  HALL'],[-943,-14.28,0,'RIEBER  TERRACE'],[-935,6.32,PI,'RIEBER  VISTA'],
   [-1021.86,-19.8,PI/2,'OLYMPIC  HALL'],[-1056,-89.33,PI+.145,'CENTENNIAL  HALL'],[-951,-197.8,PI,'HEDRICK  SUMMIT'],
   [-968,97.1,.135,'SAXON  COMMONS'],[-726,256.04,0,'DYKSTRA  HALL']
  ];
  for(const [x,z,a,name] of hillSigns)board(name,x,height(x,z)+4.57,z,6.82,.646,a,'#34434a','#f8ecd0');
 }

 {
  const poolTexture=skin('dirksSwim',0xebffff);
  const deck=face(-775.95,-275.19,PI+.44,height(-775.95,-275.19));
  deck.wall('dirksBack',0,.17,.24,66.3,4.44,3,1);
  deck.slab(0xe1dad0,0,4.73,.38,66.45,.28,1.814);
  deck.slab(0x345470,0,4.49,1.26,66.45,.234,.17);
  for(let i=-5;i<=5;i++){
   deck.post(0xb9ae97,6.34*i,2.32,.96,.083,4.75);
   deck.slab(0x356ba4,i*6.32,3.784,1.21,5.994,.92,.084)
  }
  for(let i=0;i<3;i++){
   deck.slab(0xb2906a,0,1.05-i*.311,1.45+i*.48,61.04,.164,.54);
   deck.slab(0x776957,0,.612-i*.173,1.45+i*.48,61.04,.881-i*.294,.322)
  }
  board('UCLA   /   SPIEKER AQUATICS CENTER',-776.55,height(-776,-275)+3.776,-276.43,21,.83,PI+.44);

  for(const [,kind,ring,id] of hillPools){
   const p=ring.slice(0,-1);
   const norm=id===184623337?.448:-1.01;
   function uv(x,z){return [(.902*x-.432*z)/3.24,(.432*x+.902*z)/5.67]}
   const lev=height(...p[0]);
   const q=p.map(([x,z])=>[x,lev+.122,z]);
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(ringVectors(p),[]))tri(poolTexture,q[a],q[b],q[c],[a,b,c].flatMap(k=>uv(...p[k])));
   for(let k=1;k<ring.length;k++){
    const [x,z]=ring[k-1],[X,Z]=ring[k],a=Math.atan2(z-Z,X-x);
    box(0xddd6c6,(x+X)*.5,lev+.156,(z+Z)*.5,Math.hypot(x-X,z-Z)+.185,.223,.605,a)
   }
   if(id===184623337){
    const pool=face(-777.95,-290.34,norm,lev);
    for(let j=-4;j<=4;j++)for(let i=0;i<13;i++){
     pool.slab(i===0||i===12?0xd59941:0x30629b,2*(i-6)*2,.176,j*2.471,3.984,.082,.094)
    }
   }
  }
 }
