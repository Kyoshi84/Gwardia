// ===================== the dragon carved into the cliff below the high town =====================
K.basis=(xv,yv,zv,p)=>{K.m.makeBasis(xv,yv,zv).setPosition(p);K.nm.getNormalMatrix(K.m);};
function quadAuto(b,a,bb,c,d,ua,ub,uc,ud,tile,col,hint){const n=faceN(a,bb,d);
  if(n[0]*hint[0]+n[1]*hint[1]+n[2]*hint[2]<0)quad(b,bb,a,d,c,ub,ua,ud,uc,tile,col);else quad(b,a,bb,c,d,ua,ub,uc,ud,tile,col);}
// half-tube relief along a polyline lying in the cliff plane (z = 0, relief toward +z)
function reliefTube(b,pts,radius,fz=.75,M=12,tile=T.ROCK){
  DRF();
  const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],c=pts[i+1];const n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/1.2));
    for(let k=0;k<n;k++){const t=k/n;P.push([lerp(a[0],c[0],t),lerp(a[1],c[1],t),lerp(a[2]||0,c[2]||0,t)]);}}P.push(pts[pts.length-1]);
  // smooth
  for(let it=0;it<2;it++)for(let i=1;i<P.length-1;i++)for(let k=0;k<3;k++)P[i][k]=(P[i-1][k]+P[i][k]*2+P[i+1][k])/4;
  let acc=0;const rings=[];const tl=tileOf(tile);
  for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)];let tx=c[0]-a[0],ty=c[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    const nx=-ty,ny=tx,r=radius(i/(P.length-1)),ring=[];if(i>0)acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    for(let j=0;j<=M;j++){const th=-Math.PI/2-.35+(Math.PI+.7)*j/M;const s=Math.sin(th),co=Math.cos(th);
      ring.push({p:[P[i][0]+nx*r*s,P[i][1]+ny*r*s,(P[i][2]||0)+r*co*fz],n:[nx*s,ny*s,co/fz],u:acc/5,v:j/M*r*2/4});}
    rings.push(ring);}
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<M;j++){const A=rings[i][j],B=rings[i+1][j],C=rings[i+1][j+1],Dd=rings[i][j+1];
    const h=[A.n[0]+C.n[0],A.n[1]+C.n[1],A.n[2]+C.n[2]];
    quadAuto(b,A.p,B.p,C.p,Dd.p,[A.u,A.v],[B.u,B.v],[C.u,C.v],[Dd.u,Dd.v],tl,WHITE,h);}
  return P;}
function reliefCone(b,base,dir,len,r,out=1){ // spike/claw/horn
  const y=new THREE.Vector3(...dir).normalize(),x=new THREE.Vector3(0,0,1).cross(y);if(x.lengthSq()<1e-4)x.set(1,0,0);x.normalize();const z=new THREE.Vector3().crossVectors(x,y);
  x.multiplyScalar(DRS);y.multiplyScalar(DRS);z.multiplyScalar(DRS);K.basis(x,y,z,new THREE.Vector3(base[0]*DRS+DR0[0],base[1]*DRS+DR0[1],base[2]*DRS+DR0[2]));cyl(b,0,0,0,r,0,len,6,T.ROCK,WHITE,{tu:3,tv:3});}
function buildDragon(){
  const d=D.dragon,px=d.x,py=d.y+2.1;const baseY=terrainH(px,py+3)-.5,topY=D.plat+.3;
  const ck=chunkFor(px,py),b=new Bucket();
  const X0=toX(px),Z0=toZ(py);DR0=[X0,baseY,Z0];DRS=clamp((topY-baseY-.5)/30.5,.55,1.15);
  // backing face of dressed rock
  K.at(X0,baseY-3,Z0,0);box(ck.w,0,0,-6.5,118,topY-baseY+3,13,T.ROCK,[.95,.9,.82],{tu:10,tv:10,top:T.ROCK,solid:true,solidV:4});
  for(const s of [-1,1])box(ck.w,s*60,0,-4,4,topY-baseY+5,9,T.ST_PLAIN,[.8,.77,.72],{tv:3});
  box(ck.w,0,topY-baseY+2,-1,124,1.6,3,T.ST_PLAIN,[.82,.8,.76],{tv:3});
  DRF();
  // body: tail curling at the left, chest at the centre, neck rising to the head at the right
  const body=[[-52,6,0],[-49,10],[-44,8.5],[-38,5.5],[-30,6.5],[-22,9],[-13,11],[-4,12],[3,13.5],[8,17],[11,21],[14,24.5],[17.5,26.5]];
  const rad=t=>t<.3?lerp(.6,4.4,t/.3):t<.62?lerp(4.4,6.2,Math.sin((t-.3)/.32*Math.PI)):lerp(4.6,2.8,(t-.62)/.38);
  const P=reliefTube(b,body,rad,.8,16);
  // dorsal spikes along the top line
  for(let i=4;i<P.length-6;i+=3){const a=P[i-1],c=P[i+1];let tx=c[0]-a[0],ty=c[1]-a[1];const l=Math.hypot(tx,ty)||1;const nx=-ty/l,ny=tx/l;const r=rad(i/(P.length-1));
    reliefCone(b,[P[i][0]+nx*r*.82,P[i][1]+ny*r*.82,r*.45],[nx,ny,.35],1.2+r*.4,.55+r*.12);}
  // belly plates: shallow ridges
  for(let i=6;i<P.length-8;i+=2){const a=P[i-1],c=P[i+1];let tx=c[0]-a[0],ty=c[1]-a[1];const l=Math.hypot(tx,ty)||1;const nx=-ty/l,ny=tx/l;const r=rad(i/(P.length-1));
    K.basis(new THREE.Vector3(tx/l*DRS,ty/l*DRS,0),new THREE.Vector3(nx*DRS,ny*DRS,0),new THREE.Vector3(0,0,DRS),new THREE.Vector3((P[i][0]-nx*r*.55)*DRS+DR0[0],(P[i][1]-ny*r*.55)*DRS+DR0[1],r*.55*DRS+DR0[2]));box(b,0,-.2,0,.35,.4,r*.9,T.ROCK,WHITE,{tv:3,tu:3});}
  // the head
  DRF();K.push(19.5,27,1.6,-.55);
  const h=b;box(h,1.2,-1.1,0,4.2,2.6,3.2,T.ROCK,WHITE,{tv:4,tu:4});           // cranium
  K.push(3.3,-.9,0,0);box(h,2.4,0,0,5.2,1.5,2.4,T.ROCK,WHITE,{tv:4,tu:4});box(h,4.6,.9,0,1.2,.6,1.6,T.ROCK,WHITE,{tv:3});K.pop(); // upper jaw + nose
  K.push(3.2,-1.4,0,0);K.m.multiply(new THREE.Matrix4().makeRotationZ(-.42));K.nm.getNormalMatrix(K.m);box(h,2.2,-1,0,4.8,1,2,T.ROCK,WHITE,{tv:4,tu:4});
  for(let i=0;i<5;i++)for(const s of [-.8,.8])cyl(h,.8+i*.85,0,s,.18,0,.55,4,T.ROCK);K.pop();
  for(let i=0;i<6;i++)for(const s of [-1,1]){K.push(3.8+i*.8,-.95,s*1.05,0);K.m.multiply(new THREE.Matrix4().makeRotationX(Math.PI));K.nm.getNormalMatrix(K.m);cyl(h,0,0,0,.17,0,.6,4,T.ROCK);K.pop();}
  box(h,1.9,1.5,0,2.6,.5,3.4,T.ROCK,WHITE,{tv:3});                           // brow
  box(XB.dark,2.4,.6,1.62,1,.5,.1,0);box(XB.dark,7.6,-.05,.45,.25,.25,.5,0);   // eye socket, nostril
  K.pop();
  DRF();
  reliefCone(b,[18.5,28.6,.8],[-1,.6,-.1],4.5,.9);reliefCone(b,[18.2,28,2.6],[-1,.35,.5],4,.8);reliefCone(b,[17.6,26.6,2.2],[-1,-.2,.6],2.4,.5);
  // left wing spread up across the cliff: arm bones and a scalloped membrane
  const sh=[-5,15.5,2.2],el=[-13,24,1.5],wr=[-21,28.6,1],tips=[[-50,24,.6],[-45,29.3,.6],[-35,30,.6],[-27,22.5,.8]];
  reliefTube(b,[sh,el,wr],t=>lerp(2.2,1.2,t),.8,10);
  for(const tp of tips)reliefTube(b,[wr,tp],t=>lerp(1.05,.35,t),.8,8);
  DRF();const mem=[],tl=tileOf(T.ROCK),mc=[.7,.67,.63];
  const memPt=(a,c,f,pull)=>[lerp(a[0],c[0],f)+(wr[0]-lerp(a[0],c[0],f))*pull,lerp(a[1],c[1],f)+(wr[1]-lerp(a[1],c[1],f))*pull,.45];
  const fan=[...tips,[-20,11,.4],[-8,13,.4]];
  for(let i=0;i<fan.length-1;i++){const a=fan[i],c=fan[i+1],m=memPt(a,c,.5,i<tips.length-1?.22:0);
    for(const [p,q] of [[a,m],[m,c]]){const A=[wr[0],wr[1],.5],Bp=[p[0],p[1],.4],Cp=[q[0],q[1],.4];const n=faceN(A,Bp,Cp);
      if(n[2]>0)tri(b,A,Bp,Cp,[0,0],[3,0],[0,3],tl,mc);else tri(b,A,Cp,Bp,[0,0],[3,0],[0,3],tl,mc);}}
  // right wing, half folded down behind the body
  const sh2=[2,13,1.4],wr2=[22,13.5,1],tips2=[[44,19,.5],[49,10,.5],[41,4,.5]];
  reliefTube(b,[sh2,[12,16,1.2],wr2],t=>lerp(1.3,.8,t),.8,10);for(const tp of tips2)reliefTube(b,[wr2,tp],t=>lerp(.7,.25,t),.8,8);
  DRF();const fan2=[[14,9,.4],...tips2.slice().reverse(),[30,22,.4]];
  for(let i=0;i<fan2.length-1;i++){const a=fan2[i],c=fan2[i+1],m=memPt(a,c,.5,0);m[0]=lerp(m[0],wr2[0],.2);m[1]=lerp(m[1],wr2[1],.2);
    for(const [p,q] of [[a,m],[m,c]]){const A=[wr2[0],wr2[1],.45],Bp=[p[0],p[1],.35],Cp=[q[0],q[1],.35];const n=faceN(A,Bp,Cp);
      if(n[2]>0)tri(b,A,Bp,Cp,[0,0],[3,0],[0,3],tl,mc);else tri(b,A,Cp,Bp,[0,0],[3,0],[0,3],tl,mc);}}
  // legs gripping a ledge
  reliefTube(b,[[1,10,1.6],[5,6,1.4],[7,2.4,1.2]],t=>lerp(1.8,1,t),.8,10);reliefTube(b,[[-25,8,1.6],[-28,4.5,1.4],[-24,2.2,1.2]],t=>lerp(2,1.1,t),.8,10);
  for(const [cx,cy] of [[7,2.2],[-24,2]])for(let k=-1;k<=1;k++)reliefCone(b,[cx+k*.9,cy,1.4],[k*.3,-1,.5],1.3,.38);
  DRF();box(b,-8,-1,1.2,46,1.6,2.6,T.ROCK,WHITE,{tv:3,tu:4});
  // weathering: grime, moss on upward faces, rain streaks under ridges
  for(let i=0;i<b.P.length/3;i++){const x=b.P[i*3],y=b.P[i*3+1],z=b.P[i*3+2],ny=b.N[i*3+1];
    const lz=z-DR0[2],ao=clamp(lz/2.2,0,1),n=fbm(x*.11,y*.11+z*.07),k=(.5+ao*.45)*(.8+n*.4)-(1-clamp((y-baseY)/30,0,1))*.08;let r=.86*k,g=.83*k,bl=.76*k;
    if(ny>.45){const m=clamp((ny-.45)*2*(n+.2),0,.55);r=lerp(r,.38,m);g=lerp(g,.45,m);bl=lerp(bl,.26,m);}
    if(ny<-.3){r*=.78;g*=.78;bl*=.8;}
    b.C[i*3]=r;b.C[i*3+1]=g;b.C[i*3+2]=bl;}
  const m=meshFrom(b,wallMat);
  landmarkExtra.push([0,'Smok Carroburga – płaskorzeźba w klifie','dragon',px,py+6,0,baseY]);
}
const landmarkExtra=[];let DR0=[0,0,0],DRS=1;const DRF=()=>{K.at(DR0[0],DR0[1],DR0[2],0);K.m.multiply(new THREE.Matrix4().makeScale(DRS,DRS,DRS));K.nm.getNormalMatrix(K.m);};
