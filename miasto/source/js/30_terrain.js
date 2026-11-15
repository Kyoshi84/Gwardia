// ===================== terrain, water, escarpment, stairs, piers, city walls =====================
let maskTex,tintTex;
const terrU={maskTex:{value:null},tintTex:{value:null},grassTex:{value:grassTex},dirtTex:{value:dirtTex},rockTex:{value:null},WS:{value:new THREE.Vector2(W*S,H*S)}};
function terrainMat(){
  const m=new THREE.MeshPhongMaterial({map:cobTex,normalMap:cobNTex,normalScale:new THREE.Vector2(.45,.45),shininess:14,specular:0x1c1c1c});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,terrU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying float vNy;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vNy=normal.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D maskTex,tintTex,grassTex,dirtTex;uniform vec2 WS;varying vec3 vWp;varying float vNy;vec3 MASK;float STEEPW;`)
      .replace('#include <map_fragment>',`
      vec2 muv=vec2(vWp.x/WS.x+.5,vWp.z/WS.y+.5);
      MASK=texture2D(maskTex,muv).rgb;
      vec3 tint=texture2D(tintTex,clamp(muv,0.,1.)).rgb;
      vec3 cob=texture2D(map,vUv).rgb;
      vec3 grs=texture2D(grassTex,vWp.xz/7.).rgb*mix(vec3(1.),tint*1.5,.35);
      vec3 drt=texture2D(dirtTex,vWp.xz/6.).rgb;
      float nb=texture2D(dirtTex,vWp.xz/41.).r;
      vec3 rk=texture2D(dirtTex,vec2(vWp.x+vWp.z,vWp.y*1.6)/9.).rgb*vec3(.95,.95,.9)+.06;
      vec3 base=mix(drt,grs,smoothstep(.25,.75,MASK.g+nb*.3-.15));
      base=mix(base,cob,smoothstep(.35,.7,MASK.r));
      STEEPW=smoothstep(.72,.42,vNy);
      float wet=MASK.b;
      base=mix(base,base*.52+vec3(.015,.02,.02),clamp(wet,0.,1.)*.85);
      base=mix(base,rk*vec3(.62,.6,.56),STEEPW);
      diffuseColor.rgb*=base*.98;`)
      .replace('#include <normal_fragment_maps>',`
      vec3 mapN=texture2D(normalMap,vUv).xyz*2.-1.;
      mapN.xy*=normalScale*smoothstep(.35,.7,MASK.r)*(1.-STEEPW)*(1.-MASK.b*.7);
      normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);`)
      .replace('#include <specularmap_fragment>','float specularStrength=.25+MASK.b*2.2;');};
  m.customProgramCacheKey=()=>'terrain';return m;}
function buildTerrain(){
  const step=2,nx=Math.floor((W-1)/step)+1,nz=Math.floor((H-1)/step)+1;
  const pos=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const px=Math.min(W-1,i*step),py=Math.min(H-1,j*step),k=j*nx+i;
    const x=toX(px),z=toZ(py);pos[k*3]=x;pos[k*3+1]=HT[py*W+px];pos[k*3+2]=z;uv[k*2]=x/3.0;uv[k*2+1]=-z/3.0;}
  // along the quay the 2-px grid would smear the bank into a ramp: those cells are meshed at full resolution instead
  const fineQ=new Uint8Array(nx*nz);for(const [kx,ky] of D.quayKerb){const ci=Math.floor(kx/step),cj=Math.floor(ky/step);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=ci+b,j=cj+a;if(i>=0&&j>=0&&i<nx-1&&j<nz-1)fineQ[j*nx+i]=1;}}
  const idx=new Uint32Array((nx-1)*(nz-1)*6);let n=0;const fP=[],fU=[],fI=[];
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
    if(fineQ[j*nx+i]&&(i+1)*step<W&&(j+1)*step<H){const b0=fP.length/3;
      for(let v=0;v<=step;v++)for(let u=0;u<=step;u++){const px=i*step+u,py=j*step+v,x=toX(px),z=toZ(py);fP.push(x,HT[py*W+px],z);fU.push(x/3.0,-z/3.0);}
      for(let v=0;v<step;v++)for(let u=0;u<step;u++){const a=b0+v*(step+1)+u,b=a+1,c=a+step+1,d=c+1;fI.push(a,c,b,b,c,d);}continue;}
    const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx[n++]=a;idx[n++]=c;idx[n++]=b;idx[n++]=b;idx[n++]=c;idx[n++]=d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx.subarray(0,n),1));g.computeVertexNormals();
  const mat=terrainMat();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);
  if(fI.length){const gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(fP,3));gf.setAttribute('uv',new THREE.Float32BufferAttribute(fU,2));gf.setIndex(fI);gf.computeVertexNormals();
    const mf=new THREE.Mesh(gf,mat);mf.receiveShadow=true;scene.add(mf);}
  // coarse surround (clamped heights) so the river and fields run on past the map edge
  const st=16,M0=-480,ox=Math.ceil((W+960)/st),oz=Math.ceil((H+960)/st);const P=[],U=[],I=[];
  for(let j=0;j<=oz;j++)for(let i=0;i<=ox;i++){const px=M0+i*st,py=M0+j*st;const x=toX(px),z=toZ(py);P.push(x,terrainH(px,py)-.12,z);U.push(x/3.0,-z/3.0);}
  for(let j=0;j<oz;j++)for(let i=0;i<ox;i++){const px=M0+i*st,py=M0+j*st;if(px>=0&&px+st<=W&&py>=0&&py+st<=H)continue;const a=j*(ox+1)+i,b=a+1,c=a+ox+1,d=c+1;I.push(a,c,b,b,c,d);}
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g2.setIndex(I);g2.computeVertexNormals();
  const m2=new THREE.Mesh(g2,mat);m2.receiveShadow=true;scene.add(m2);
}
// ---------- river ----------
// stylised river: flat blue-grey bands, drifting wave dashes, a pale foam line along the banks
const waterU={time:{value:0},light:{value:1},shore:{value:null},WS:{value:new THREE.Vector2(W*S,H*S)},fogC:{value:FOG},fogD:{value:scene.fog.density},
  deep:{value:new THREE.Color(0x4a6878)},mid:{value:new THREE.Color(0x6d8c98)},foam:{value:new THREE.Color(0xd6dcd2)}};
const waterMat=new THREE.ShaderMaterial({uniforms:waterU,
  vertexShader:'varying vec3 vW;varying float vZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform float time,light,fogD;uniform sampler2D shore;uniform vec2 WS;uniform vec3 fogC,deep,mid,foam;varying vec3 vW;varying float vZ;
  void main(){vec2 p=vW.xz;
    float b=sin(p.x*.021+time*.18)+sin(p.y*.034-time*.13)+sin((p.x+p.y)*.012+time*.1);
    vec3 c=mix(deep,mid,step(.2,b)*.45+step(1.4,b)*.4);
    // wave dashes: thin light strokes that drift downstream and break up
    float ln=sin(p.y*.42+sin(p.x*.05+time*.35)*2.2+time*.6);float brk=sin(p.x*.19+floor(p.y*.0668+.5)*7.3+time*.25);
    c=mix(c,foam,step(.965,ln)*step(.25,brk)*.55);
    float sh=texture2D(shore,vec2(p.x/WS.x+.5,p.y/WS.y+.5)).r;float wob=sin(time*1.3+p.x*.3+p.y*.25)*.04;
    c=mix(c,mid*1.12,step(.3+wob,sh)*.7);c=mix(c,foam,step(.62+wob,sh)*.85);c=mix(c,deep*.75,step(.52+wob,sh)*(1.-step(.62+wob,sh))*.6);
    c*=mix(.82,1.04,light);float f=1.-exp(-fogD*fogD*vZ*vZ);gl_FragColor=vec4(mix(c,fogC,f),1.);}`});
const water=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),waterMat);water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water);
function buildShoreTex(){const d=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++){const v=clamp((HT[i]+2.6)/2.6,0,1)*255;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;}
  const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;waterU.shore.value=t;}
const WATER_Y=0;

// ---------- the escarpment of the high town: rock face, parapet, stair flights ----------
function nearRamp(px,py,r=16){return D.ramps.some(([x,y])=>Math.hypot(px-x,py-y)<r);}
function buildEscarpment(){
  const ring=D.parapet;let cx=0,cy=0;ring.forEach(p=>{cx+=p[0];cy+=p[1];});cx/=ring.length;cy/=ring.length;
  for(let i=0;i<ring.length-1;i++){const [ax,ay]=ring[i],[bx,by]=ring[i+1];const L=Math.hypot(bx-ax,by-ay);const n=Math.ceil(L/3);
    let nx=-(by-ay)/L,ny=(bx-ax)/L;if(nx*((ax+bx)/2-cx)+ny*((ay+by)/2-cy)<0){nx=-nx;ny=-ny;} // outward normal
    for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,mx=ax+(bx-ax)*(t0+t1)/2,my=ay+(by-ay)*(t0+t1)/2;if(nearRamp(mx,my))continue;
      const len=L*(t1-t0)*S+0.2,yaw=-Math.atan2(by-ay,bx-ax);
      // parapet on the rim
      const qx=mx-nx*2.1,qy=my-ny*2.1,top=terrainH(qx,qy);
      const ck=chunkFor(qx,qy);K.at(toX(qx),top-0.6,toZ(qy),yaw);box(ck.w,0,0,0,len,1.7,0.8,T.ST_PLAIN,[.85,.83,.8],{tv:3,solid:true,solidV:3});
      // dressed retaining face hiding the raw slope of the escarpment
      const lo=terrainH(mx+nx*2.4,my+ny*2.4);if(top-lo>4&&!(Math.abs(mx-D.dragon.x)<20.5&&my>425)){K.at(toX(mx+nx*.15),lo-2,toZ(my+ny*.15),yaw);box(ck.w,0,0,0,len,top-lo+1.7,10.6,T.ROCK,[.78,.76,.72],{tv:9,tu:9,top:T.ST_PLAIN,solid:true,solidV:4});}}}
}
const stairQ=[];
function buildStairs(){
  for(const [x0,y0,x1,y1,wid] of D.stairs){
    const X0=toX(x0),Z0=toZ(y0),X1=toX(x1),Z1=toZ(y1),L=Math.hypot(X1-X0,Z1-Z0),yaw=-Math.atan2(Z1-Z0,X1-X0);
    const ck=chunkFor((x0+x1)/2,(y0+y1)/2);const n=Math.max(2,Math.round(L/0.9));
    const hA=terrainH(x0,y0),hB=terrainH(x1,y1);const down=hB<hA;
    const tops=[];for(let i=0;i<n;i++){let m=-1e9;for(let q=0;q<=4;q++){const t=(i+q/4)/n;m=Math.max(m,terrainH(x0+(x1-x0)*t,y0+(y1-y0)*t));}tops.push(m+.05);}
    // monotonic flight: every tread at least as high as the ground under it
    if(down){for(let i=n-2;i>=0;i--)tops[i]=Math.max(tops[i],tops[i+1]);}else{for(let i=1;i<n;i++)tops[i]=Math.max(tops[i],tops[i-1]);}
    // no riser taller than 0.6 m: lift the treads below a steep stretch
    if(down){for(let i=1;i<n;i++)tops[i]=Math.max(tops[i],tops[i-1]-.6);}else{for(let i=n-2;i>=0;i--)tops[i]=Math.max(tops[i],tops[i+1]-.6);}
    if(down&&tops[n-1]<0.25)tops[n-1]=0.25;
    for(let i=0;i<n;i++){const t=(i+.5)/n,cx=X0+(X1-X0)*t,cz=Z0+(Z1-Z0)*t;K.at(cx,0,cz,yaw);
      box(ck.w,0,tops[i]-3,0,L/n+0.02,3,wid,T.ST_PLAIN,[.8,.78,.74],{tv:3,top:T.ST_PLAIN});
      // low side walls
      for(const s of [-1,1])box(ck.w,0,tops[i]-1,s*(wid/2+.3),L/n+0.02,1.9,0.6,T.ST_PLAIN,[.72,.7,.66],{tv:3});}
    // walkable surface: a smooth line through the tread nosings (no cell-size jumps)
    freeLine(X0,Z0,X1,Z1,wid,t=>{const f=clamp(t*n-.5,0,n-1),i=Math.floor(f),j=Math.min(n-1,i+1);return lerp(tops[i],tops[j],f-i)+.12;});
    for(const s of [-1,1]){const nx=-(Z1-Z0)/L,nz=(X1-X0)/L;const ox=nx*s*(wid/2+.3),oz=nz*s*(wid/2+.3);
      for(let i=0;i<=n*2;i++){const t=i/(n*2);const j=gIdx(X0+(X1-X0)*t+ox,Z0+(Z1-Z0)*t+oz);if(j>=0)grid[j]=3;}}
  }
}
// ---------- stone quay: a kerb wall with capstones along the town's bank ----------
function buildQuay(){
  const open=[];for(const st of D.stairs)open.push([toX(st[0]),toZ(st[1])],[toX(st[2]),toZ(st[3])],[toX((st[0]+st[2])/2),toZ((st[1]+st[3])/2)]);
  for(const p of D.piers)open.push([toX(p[0]),toZ(p[1])]);
  for(const [px,py,ang] of D.quayKerb){const dx=Math.cos(ang),dy=Math.sin(ang);   // (dx,dy) points away from the water
    const X=toX(px),Z=toZ(py),yaw=Math.atan2(-dx,-dy),ck=chunkFor(px,py);          // local +z looks out over the water
    const gap=open.some(q=>Math.hypot(q[0]-X,q[1]-Z)<3.6);
    K.at(X,-3,Z,yaw);const k=.9+((Math.round(px*13+py*7))%10)/60;
    // quay wall with a slab of dressed stone on top, and a raised kerb stone at the water's edge
    box(ck.w,0,0,.2,4.3,D.quay+3.04,3.8,T.ST_PLAIN,[.8*k,.77*k,.72*k],{tv:3,tu:4,top:T.ST_PLAIN,topCol:[.9*k,.87*k,.8*k]});
    if(!gap)box(ck.w,0,D.quay+3,1.75,4.3,.42,.9,T.ST_PLAIN,[1*k,.97*k,.9*k],{tv:3,tu:4});}
}
// ---------- wooden piers and quays ----------
function buildPiers(){
  const postG=new THREE.CylinderGeometry(.22,.26,4,6);postG.translate(0,-1,0);const posts=[];
  for(const [x0,y0,x1,y1] of D.piers){const X0=toX(x0),Z0=toZ(y0),X1=toX(x1),Z1=toZ(y1),L=Math.hypot(X1-X0,Z1-Z0),yaw=-Math.atan2(Z1-Z0,X1-X0);
    const ck=chunkFor(x0,y0),dh=D.quay-.2;K.at((X0+X1)/2,dh,(Z0+Z1)/2,yaw);box(ck.w,0,-0.3,0,L,0.3,2.6,T.WOOD,[.9,.85,.8],{tv:1,tu:3,top:T.PLANK_DECK});
    for(let s=0;s<=L;s+=3)for(const side of [-1.1,1.1]){posts.push([X0+(X1-X0)*s/L-(Z1-Z0)/L*side,Z0+(Z1-Z0)*s/L+(X1-X0)/L*side]);}
    freeLine(X0,Z0,X1,Z1,2.4,()=>dh);}
  const im=new THREE.InstancedMesh(postG,new THREE.MeshLambertMaterial({color:0x3b2c20}),posts.length);const o=new THREE.Object3D();
  posts.forEach(([x,z],i)=>{o.position.set(x,D.quay-.3,z);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
}
// ---------- city walls, towers and gatehouses following the ground ----------
const merlonPos=[],gateR=4;
function nearGate(px,py){for(const g of D.gates){if(Math.hypot(px-g[0],py-g[1])<gateR)return true;}return false;}
function buildWall(pts,height,thick){
  for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1];const L=Math.hypot(bx-ax,by-ay);const n=Math.ceil(L/2.5);const yaw=-Math.atan2(by-ay,bx-ax);
    for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,mx=ax+(bx-ax)*(t0+t1)/2,my=ay+(by-ay)*(t0+t1)/2;if(nearGate(mx,my))continue;
      const len=L*(t1-t0)*S+0.15;const g0=Math.min(terrainH(ax+(bx-ax)*t0,ay+(by-ay)*t0),terrainH(ax+(bx-ax)*t1,ay+(by-ay)*t1));
      const gtop=Math.max(terrainH(mx,my),g0)+height;const ck=chunkFor(mx,my);
      K.at(toX(mx),g0-2,toZ(my),yaw);box(ck.w,0,0,0,len,gtop-g0+2,thick,T.ST_PLAIN,[.86,.84,.8],{tv:3.2,top:T.ST_PLAIN,solid:true,solidV:3});
      const cnt=Math.max(1,Math.floor(len/2.4));for(let q=0;q<cnt;q++){const tt=t0+(t1-t0)*(q+.5)/cnt;merlonPos.push([toX(ax+(bx-ax)*tt),gtop,toZ(ay+(by-ay)*tt),yaw,thick]);}
      if(k%5===0&&rand()<.5)ivyPatch(toX(mx),g0,toZ(my),yaw,thick/2+.06,len*.8,(gtop-g0)*(.4+rand()*.5));}}
}
function ivyPatch(x,y,z,yaw,off,w,h){K.at(x,y,z,yaw);const t=[0,0,1,1];const c=[.8+rand()*.3,.9,.8];
  quad(XB.ivy,[-w/2,0,off],[w/2,0,off],[w/2,h,off],[-w/2,h,off],[0,0],[1,0],[1,1],[0,1],t,c);
  quad(XB.ivy,[w/2,0,-off],[-w/2,0,-off],[-w/2,h,-off],[w/2,h,-off],[0,0],[1,0],[1,1],[0,1],t,c);}
const towerSpots=[];
function buildTowersAndGates(){
  const placeTower=(qx,qy,rad=5.5,h=19)=>{const g=terrainH(qx,qy),ck=chunkFor(qx,qy);K.at(toX(qx),g-3,toZ(qy),0);
    cyl(ck.w,0,0,0,rad+.6,rad,h+3,14,T.ST_PLAIN,[.84,.82,.78],{solid:true,solidV:3,extraTop:9});
    cyl(ck.w,0,h+3,0,rad+.5,rad+.5,1.2,14,T.ST_PLAIN,[.8,.78,.74],{cap:true});
    cyl(ck.r,0,h+4.2,0,rad+1.2,0,8.5,14,R_SLATE,[.85,.8,.8],{roof:true});towerSpots.push([toX(qx),g+h+12.7,toZ(qy)]);};
  for(const [px,py] of D.towers){const isGate=D.gates.some(g=>Math.hypot(g[0]-px,g[1]-py)<1);
    if(!isGate){placeTower(px,py);continue;}
    const inCity=D.cityWall.findIndex(p=>p[0]===px&&p[1]===py)>=0;const pts=inCity?D.cityWall:D.fortWall;const j=pts.findIndex(p=>p[0]===px&&p[1]===py);
    const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    const off=gateR+1;placeTower(px-dx*off,py-dy*off,6,21);placeTower(px+dx*off,py+dy*off,6,21);
    // gatehouse bridge over the passage
    const g=Math.max(terrainH(px,py),terrainH(px-dx*off,py-dy*off),terrainH(px+dx*off,py+dy*off)),yaw=-Math.atan2(dy,dx),span=off*2*S,ck=chunkFor(px,py);
    K.at(toX(px),g,toZ(py),yaw);const side=(span-6)/2;
    for(const sx of [-1,1])box(ck.w,sx*(3+side/2),-2,0,side,17.5,9,T.ST_WIN,[.85,.82,.78],{tv:4,solid:true,solidV:3});
    box(ck.w,0,7,0,6.2,8.5,9,T.ST_PLAIN,[.85,.82,.78],{tv:4,bottom:T.ST_PLAIN});
    for(let q=-2.6;q<=2.6;q+=.65)box(XB.iron,q,5.6,3.6,.12,1.5,.12,T.BLACK);
    crenel(ck.w,0,15.5,0,span,9);
    solidRect(toX(px),toZ(py),6,9,yaw,g+17,0);
    gable(ck.w,ck.r,0,15.5,0,span*.6,7,5,{roof:R_SLATE,gt:T.ST_PLAIN,tv:3});
    flagAt(toX(px-dx*off),g+33,toZ(py-dy*off),'city');}
}
