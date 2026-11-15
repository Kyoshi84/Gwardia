// ===================== signs, street props, markets, trees, ships, smoke, flags, crows =====================
// ---------- signboards: atlas of painted boards with the names from the legend ----------
const SG_W=2048,SG_H=2048,SGC=256,SGR=128;const signC=mkCanvas(SG_W,SG_H);let signN=0;
function iconFor(name,kind){const n=name.toLowerCase();const m=[['karczm','mug'],['tawern','mug'],['pijalni','mug'],['kawiarni','mug'],['piekar','bread'],['płatner','helm'],['architekt','compass'],
  ['cegieł','brick'],['murarz','brick'],['farb','vat'],['drwal','axe'],['szewc','boot'],['bednar','barrel'],['protet','leg'],['rzeźnik','cleaver'],['stolar','saw'],['złotnik','ring'],['zboż','wheat'],
  ['włókn','spool'],['alchem','flask'],['łaźn','bucket'],['hotel','key'],['szermier','swords'],['kurier','scroll'],['szklar','flask'],['miar','scales'],['gildii','scales'],['garbar','hide'],['uciech','rose']];
  for(const [k,v] of m)if(n.includes(k))return v;return kind==='tavern'?'mug':'scales';}
function drawIcon(g,ic,x,y,s){g.save();g.translate(x,y);g.scale(s/40,s/40);g.fillStyle='#d9c08a';g.strokeStyle='#d9c08a';g.lineWidth=3;
  const P=(pts)=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();};
  switch(ic){case'mug':g.fillRect(-12,-14,20,28);g.lineWidth=4;g.beginPath();g.arc(10,0,7,-1.5,1.5);g.stroke();g.fillStyle='#efe6d0';g.beginPath();g.ellipse(-2,-15,13,5,0,0,7);g.fill();break;
    case'bread':g.beginPath();g.ellipse(0,0,18,10,0,0,7);g.fill();g.strokeStyle='#5a3a20';for(let i=-8;i<=8;i+=8){g.beginPath();g.moveTo(i-3,-6);g.lineTo(i+3,6);g.stroke();}break;
    case'helm':P([[-14,10],[-14,-6],[0,-16],[14,-6],[14,10],[6,4],[-6,4]]);break;
    case'compass':g.lineWidth=4;g.beginPath();g.moveTo(0,-16);g.lineTo(-12,16);g.moveTo(0,-16);g.lineTo(12,16);g.moveTo(-8,6);g.lineTo(8,6);g.stroke();break;
    case'brick':for(let r=0;r<3;r++)for(let c=0;c<3-(r%2);c++)g.fillRect(-18+c*13+(r%2)*6,-12+r*9,11,7);break;
    case'vat':g.fillRect(-14,-8,28,20);g.fillStyle='#7a2a6a';g.fillRect(-12,-8,24,5);break;
    case'axe':g.fillRect(-2,-16,4,32);P([[2,-14],[16,-18],[16,0],[2,-4]]);break;
    case'boot':P([[-8,-16],[4,-16],[4,6],[16,8],[16,14],[-8,14]]);break;
    case'barrel':g.beginPath();g.ellipse(0,0,12,16,0,0,7);g.fill();g.strokeStyle='#3a2a1a';g.beginPath();g.moveTo(-12,-6);g.lineTo(12,-6);g.moveTo(-12,6);g.lineTo(12,6);g.stroke();break;
    case'leg':g.fillRect(-4,-16,8,20);P([[-4,4],[4,4],[1,16],[-1,16]]);break;
    case'cleaver':P([[-16,-10],[8,-10],[8,6],[-16,6]]);g.fillRect(8,-4,10,4);break;
    case'saw':P([[-18,-4],[14,-10],[14,2],[-18,6]]);g.fillRect(14,-10,6,12);break;
    case'ring':g.lineWidth=5;g.beginPath();g.arc(0,4,10,0,7);g.stroke();P([[-5,-6],[5,-6],[0,-16]]);break;
    case'wheat':g.fillRect(-1,-4,2,20);for(let i=0;i<4;i++){g.beginPath();g.ellipse(-5,-14+i*5,4,2,-.5,0,7);g.fill();g.beginPath();g.ellipse(5,-14+i*5,4,2,.5,0,7);g.fill();}break;
    case'spool':g.fillRect(-12,-16,24,5);g.fillRect(-12,11,24,5);g.fillStyle='#8a2a22';g.fillRect(-8,-11,16,22);break;
    case'flask':P([[-4,-16],[4,-16],[4,-4],[14,14],[-14,14],[-4,-4]]);break;
    case'bucket':P([[-12,-8],[12,-8],[8,14],[-8,14]]);g.beginPath();g.arc(0,-8,12,Math.PI,0);g.stroke();break;
    case'key':g.lineWidth=4;g.beginPath();g.arc(-8,0,7,0,7);g.stroke();g.fillRect(-1,-2,18,4);g.fillRect(12,2,3,7);break;
    case'swords':g.lineWidth=4;g.beginPath();g.moveTo(-14,-14);g.lineTo(14,14);g.moveTo(14,-14);g.lineTo(-14,14);g.stroke();break;
    case'scroll':g.fillRect(-12,-12,24,24);g.fillStyle='#3a2a1a';for(let i=-6;i<=6;i+=6)g.fillRect(-8,i-1,16,2);break;
    case'hide':P([[-14,-12],[0,-8],[14,-12],[10,4],[14,14],[0,10],[-14,14],[-10,4]]);break;
    case'rose':g.fillStyle='#9a2a2a';g.beginPath();g.arc(0,-4,9,0,7);g.fill();g.fillStyle='#3a5a2a';g.fillRect(-1,4,2,14);break;
    default:g.lineWidth=3;g.beginPath();g.moveTo(-14,-6);g.lineTo(14,-6);g.moveTo(0,-14);g.lineTo(0,14);g.stroke();g.beginPath();g.arc(-12,4,5,0,Math.PI);g.arc(12,4,5,0,Math.PI);g.fill();}
  g.restore();}
function signCell(name,ic,num){const i=signN++;const x=(i%8)*SGC,y=(i/8|0)*SGR;const g=signC.getContext('2d');const r=rnd(i+3);
  g.fillStyle='#3e2a1a';g.fillRect(x,y,SGC,SGR);for(let k=0;k<8;k++){g.fillStyle=`rgba(${80+r()*30|0},${54+r()*16|0},30,.5)`;g.fillRect(x,y+k*16,SGC,14);}
  g.strokeStyle='#b08a3a';g.lineWidth=4;g.strokeRect(x+6,y+6,SGC-12,SGR-12);
  drawIcon(g,ic,x+38,y+SGR/2,44);
  g.fillStyle='#efe2c4';g.textBaseline='middle';const words=name.split(' ');const lines=[];let cur='';const maxW=SGC-86;
  let fs=22;g.font=`${fs}px "IM Fell English SC", Georgia, serif`;
  for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}lines.push(cur);
  if(lines.length>3){fs=17;g.font=`${fs}px "IM Fell English SC", Georgia, serif`;}
  const lh=fs*1.1,y0=y+SGR/2-(lines.length-1)*lh/2;lines.slice(0,4).forEach((l,k)=>g.fillText(l,x+74,y0+k*lh));
  if(num){g.font='14px Georgia, serif';g.fillStyle='#b08a3a';g.fillText(num,x+SGC-30,y+SGR-18);}
  return [x/SG_W,1-(y+SGR)/SG_H,SGC/SG_W,SGR/SG_H];}
const signB=new Bucket();
function hangSign(hh,uvc,big=false){ // board hanging off the street-facing side of a house
  const {x,z,yaw,Lm,Dm,jt,gTop}=hh;let side=1;const c=Math.cos(yaw),s=Math.sin(yaw);
  const free=sd=>{let f=0;for(const d of [2.5,4.5])for(const u of [-.25,0,.25]){const lx=u*Lm,lz=sd*(Dm/2+d);const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;if(cell(wx,wz)===0)f++;}return f;};
  if(free(-1)>free(1))side=-1;
  K.at(x,gTop,z,yaw);const fz=side*(Dm/2),ux=Lm*.3,sw=big?2.6:1.8,shh=sw/2,y=3.8;
  box(XB.iron,ux,y+.55,fz+side*(sw/2+.25),.08,.08,sw+.7,0);box(XB.iron,ux,y+.55-.6,fz+side*.25,.08,.7,.08,0);
  const z0=fz+side*.45,z1=fz+side*(.45+sw);const [u0,v0,du,dv]=uvc;const t=[0,0,1,1];
  const A=[ux,y+.5-shh,z0],B=[ux,y+.5-shh,z1],C2=[ux,y+.5,z1],Dd=[ux,y+.5,z0];
  const uvA=[u0,v0],uvB=[u0+du,v0],uvC=[u0+du,v0+dv],uvD=[u0,v0+dv];
  if(side>0){quad(signB,A,B,C2,Dd,uvA,uvB,uvC,uvD,t,WHITE);quad(signB,B,A,Dd,C2,uvA,uvB,uvC,uvD,t,WHITE);}
  else{quad(signB,B,A,Dd,C2,uvA,uvB,uvC,uvD,t,WHITE);quad(signB,A,B,C2,Dd,uvA,uvB,uvC,uvD,t,WHITE);}
  const sp=K.world(ux,0,fz+side*1.6);signSpots.push({x:sp.x,z:sp.z,idx:hh.idx,side,ux});
  return K.world(ux,0,fz+side*2.5);}
const signSpots=[];
const GENERIC=['mug','bread','boot','key','scales','barrel','spool','ring'];
function buildSigns(){
  const genericCells=GENERIC.map(ic=>signCell('',ic));
  for(const [L,h] of tagged){const hh=houseList.find(q=>q.idx===h.builtIdx);if(!hh)continue;const cellUV=signCell(L[1],iconFor(L[1],L[2]),L[0]);const p=hangSign(hh,cellUV,true);
    L.signAt=[p.x,p.z];
    if(L[2]==='tavern'){barrelsAt.push([p.x,p.z]);}
    if(L[2]==='guild'||L[2]==='hall'){const c=Math.cos(hh.yaw),s=Math.sin(hh.yaw);}}
  for(const sg of shopSigns)hangSign(sg.h,genericCells[sg.icon]);
  const t=texFrom(signC,false);meshFrom(signB,new THREE.MeshLambertMaterial({map:t,side:THREE.FrontSide}),false);}
const barrelsAt=[];

// ---------- instanced street furniture ----------
function inst(geo,mat,list,cast=false){if(!list.length)return null;const im=new THREE.InstancedMesh(geo,mat,list.length);const o=new THREE.Object3D();
  list.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,p[3]||0,0);const sc=p[4]||1;o.scale.set(sc,sc,sc);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(p[5])im.setColorAt(i,p[5]);});
  im.castShadow=cast;im.receiveShadow=true;scene.add(im);return im;}
function mergeGeos(list){const P=[],N=[],U=[];for(const [g,m] of list){const gg=g.index?g.toNonIndexed():g.clone();gg.applyMatrix4(m);
  P.push(...gg.attributes.position.array);N.push(...gg.attributes.normal.array);U.push(...gg.attributes.uv.array);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g;}
const M4=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s));
const woodMat=new THREE.MeshLambertMaterial({color:0x6a4c34}),darkWood=new THREE.MeshLambertMaterial({color:0x3d2b1e}),ironM=new THREE.MeshLambertMaterial({color:0x2b2a28}),
  stoneM=new THREE.MeshLambertMaterial({color:0x8a857a}),sackM=new THREE.MeshLambertMaterial({color:0xa08f6a}),glassM=new THREE.MeshLambertMaterial({color:0xc9a85a,emissive:0x2a1a06});
function freeAt(x,z){return cell(x,z)===0;}
function propW(p,dist=0){const x=toX(p[0]+.5),z=toZ(p[1]+.5);const a=p[2];return [x+Math.sin(a)*dist,groundH(x,z),z+Math.cos(a)*dist,a];}
function buildProps(){
  const P=D.props;
  // lanterns on iron brackets (wall side)
  const lan=[];   // wall lanterns are hung on the real façades by the decor layer (66_life.js)
  const brG=mergeGeos([[new THREE.BoxGeometry(.08,.08,.9),M4(0,4.2,.45)],[new THREE.BoxGeometry(.06,.6,.06),M4(0,3.9,.05)],[new THREE.BoxGeometry(.04,.5,.04),M4(0,4,.85)]]);
  const lampG=mergeGeos([[new THREE.BoxGeometry(.32,.42,.32),M4(0,3.55,.85)],[new THREE.ConeGeometry(.28,.25,4),M4(0,3.88,.85,0,Math.PI/4)]]);
  inst(brG,ironM,lan);inst(lampG,glassM,lan);
  const sel=(arr,d)=>arr.map(p=>propW(p,d)).filter(q=>freeAt(q[0],q[2]));
  // (barrels, crates, carts, benches... are placed by the contextual decor system, 65_decor.js)
  const wellG=mergeGeos([[new THREE.CylinderGeometry(1.3,1.4,1,12,1,true),M4(0,.5,0)],[new THREE.TorusGeometry(1.3,.18,6,14),M4(0,1,0,Math.PI/2)],[new THREE.BoxGeometry(.2,2.6,.2),M4(1.2,1.3,0)],[new THREE.BoxGeometry(.2,2.6,.2),M4(-1.2,1.3,0)],
    [new THREE.CylinderGeometry(.12,.12,2.6,6),M4(0,2.3,0,0,0,Math.PI/2)]]);
  const wells=sel(P.well,0).map(([x,y,z])=>[x,y,z,rand()*3]);inst(wellG,stoneM,wells,true);wells.forEach(([x,y,z])=>solidCircle(x,z,1.5,y+2.6,5));
  const wroofG=new THREE.ConeGeometry(1.8,1.2,4);wroofG.translate(0,3.1,0);inst(wroofG,new THREE.MeshLambertMaterial({color:0x5a3a2a}),wells.map(w=>[w[0],w[1],w[2],w[3]+Math.PI/4]),true);
  // statues on the larger squares: a plinth and a robed figure with a raised hammer (Sigmar) or a sword
  const stG=mergeGeos([[new THREE.BoxGeometry(2.6,2.4,2.6),M4(0,1.2,0)],[new THREE.BoxGeometry(3.2,.4,3.2),M4(0,.2,0)],[new THREE.BoxGeometry(2.9,.3,2.9),M4(0,2.45,0)],
    [new THREE.CylinderGeometry(.55,.85,2.4,8),M4(0,3.8,0)],[new THREE.CylinderGeometry(.42,.5,.9,8),M4(0,5.3,0)],[new THREE.SphereGeometry(.3,8,6),M4(0,6.0,0)],
    [new THREE.CylinderGeometry(.13,.15,1.2,6),M4(.5,5.6,0,0,0,-.5)],[new THREE.CylinderGeometry(.07,.07,1.6,5),M4(.95,6.4,0,0,0,-.2)],[new THREE.BoxGeometry(.6,.35,.35),M4(1.1,7.2,0)]]);
  const statues=(P.statue||[]).map(p=>propW(p,0)).filter(q=>freeAt(q[0],q[2]));inst(stG,new THREE.MeshLambertMaterial({color:0x7d7a72}),statues,true);statues.forEach(([x,y,z])=>solidRect(x,z,3.2,3.2,0,y+7,5));
  const waterDisc=new THREE.CircleGeometry(1.2,12);waterDisc.rotateX(-Math.PI/2);waterDisc.translate(0,.7,0);inst(waterDisc,new THREE.MeshPhongMaterial({color:0x1a2422,shininess:80}),wells);
}
// ---------- market squares: stalls with awnings, goods, a market cross ----------
function buildMarkets(){
  const frames=[],awn=[],goods=[],crosses=[];const cols=[0x7a2a22,0x6a5a2a,0x3a4a3a,0x8a6a4a,0x5a3a4a,0x7a6a5a].map(c=>new THREE.Color(c));
  for(const L of D.landmarks){if(L[2]!=='market')continue;const cx=toX(L[3]),cz=toZ(L[4]);const r=rnd(L[0]*13);const placed=[];
    crosses.push([cx,groundH(cx,cz),cz,0]);solidCircle(cx,cz,1.2,groundH(cx,cz)+6,5);
    for(let tries=0;tries<160&&placed.length<14;tries++){const a=r()*Math.PI*2,d=7+r()*30;const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
      let ok=true;for(const [qx,qz] of [[0,0],[1.8,1.4],[-1.8,1.4],[1.8,-1.4],[-1.8,-1.4],[0,2.5],[0,-2.5]])if(!freeAt(x+qx,z+qz)){ok=false;break;}
      if(!ok||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<6))continue;placed.push([x,z]);
      const yaw=Math.atan2(cx-x,cz-z)+Math.PI,y=groundH(x,z);frames.push([x,y,z,yaw]);awn.push([x,y,z,yaw,1,cols[(r()*cols.length)|0]]);goods.push([x,y,z,yaw]);solidRect(x,z,3.4,2.4,yaw,y+2.6,5);}}
  const frameG=mergeGeos([[new THREE.BoxGeometry(.12,2.6,.12),M4(1.6,1.3,1.1)],[new THREE.BoxGeometry(.12,2.6,.12),M4(-1.6,1.3,1.1)],[new THREE.BoxGeometry(.12,2.2,.12),M4(1.6,1.1,-1.1)],[new THREE.BoxGeometry(.12,2.2,.12),M4(-1.6,1.1,-1.1)],
    [new THREE.BoxGeometry(3.3,.9,.7),M4(0,.45,.9)],[new THREE.BoxGeometry(3.3,.1,.9),M4(0,.95,.9)]]);
  const awnG=new THREE.PlaneGeometry(3.6,2.7,1,1);awnG.rotateX(-Math.PI/2+.32);awnG.translate(0,2.5,0);
  const awnMat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:texFrom((()=>{const c=mkCanvas(64,64),g=c.getContext('2d');for(let x=0;x<64;x+=16){g.fillStyle='#e8e0d0';g.fillRect(x,0,8,64);g.fillStyle='#b8b0a0';g.fillRect(x+8,0,8,64);}return c;})())});
  const goodsG=mergeGeos([[new THREE.BoxGeometry(.6,.4,.5),M4(-1,1.2,.9)],[new THREE.SphereGeometry(.3,6,5),M4(0,1.2,.9)],[new THREE.CylinderGeometry(.25,.3,.4,8),M4(.9,1.2,.9)],[new THREE.SphereGeometry(.22,6,5),M4(.4,1.15,.8)]]);
  inst(frameG,woodMat,frames,true);inst(awnG,awnMat,awn,true);inst(goodsG,new THREE.MeshLambertMaterial({color:0x9a7a4a}),goods);
  const crossG=mergeGeos([[new THREE.CylinderGeometry(1.6,1.9,1,8),M4(0,.5,0)],[new THREE.CylinderGeometry(.35,.4,5,8),M4(0,3.5,0)],[new THREE.BoxGeometry(1.4,.25,.25),M4(0,5.3,0)]]);inst(crossG,stoneM,crosses,true);
}
// ---------- trees, bushes, the overgrown courtyard, dead trees ----------
const treePts=[];
function buildTrees(){
  const list=[];const r=rnd(11);
  for(const [px,py] of D.trees){const x=toX(px)+(r()-.5)*2,z=toZ(py)+(r()-.5)*2;if(cell(x,z)!==0&&cell(x,z)!==2)continue;if(Math.abs(px-D.dragon.x)<21&&py>D.dragon.y-2&&py<D.dragon.y+14)continue;list.push([x,groundH(x,z),z,r()*6,.7+r()*.8]);treePts.push([x,z]);}
  const trunk=new THREE.CylinderGeometry(.22,.34,3.2,6);trunk.translate(0,1.6,0);
  const crown=mergeGeos([[new THREE.IcosahedronGeometry(2.4,0),M4(0,4.6,0)],[new THREE.IcosahedronGeometry(1.8,0),M4(1.2,5.6,.4,.5,.3)],[new THREE.IcosahedronGeometry(1.7,0),M4(-1,5.2,-.8,.2,1)]]);
  const tm=inst(trunk,new THREE.MeshLambertMaterial({color:0x4a3828}),list);const cm=inst(crown,new THREE.MeshLambertMaterial({color:0xffffff}),list,true);
  const col=new THREE.Color();list.forEach((_,i)=>{col.setHSL(.2+r()*.07,.28+r()*.12,.22+r()*.08);cm.setColorAt(i,col);});cm.instanceColor.needsUpdate=true;
  const bush=new THREE.IcosahedronGeometry(1,1);bush.scale(1.2,.8,1.2);bush.translate(0,.6,0);
  const bm=inst(bush,new THREE.MeshLambertMaterial({color:0x3e4a2a}),extraBushes.map(([x,y,z,s])=>[x,groundH(x,z),z,0,s*1.6]),true);
  // overgrown courtyard ground
  for(const [x,y,z,s] of courtyardGrass){const g=new THREE.PlaneGeometry(s,s);g.rotateX(-Math.PI/2);const t=grassTex.clone();t.needsUpdate=true;t.repeat.set(s/6,s/6);
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,color:0x8a9070,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);}
  const dg=[];for(const [x,y,z] of deadTrees){dg.push([new THREE.CylinderGeometry(.25,.45,7,6),M4(x,y+3.5,z)]);const r2=rnd(x|0);
    for(let i=0;i<6;i++){const a=r2()*6.28,h=3+r2()*4;dg.push([new THREE.CylinderGeometry(.06,.16,3,4),M4(x+Math.cos(a)*.9,y+h+1,z+Math.sin(a)*.9,Math.sin(a)*.9,0,-Math.cos(a)*.9)]);}}
  if(dg.length){const m=new THREE.Mesh(mergeGeos(dg),new THREE.MeshLambertMaterial({color:0x2e2620}));m.castShadow=true;scene.add(m);}
}
// ---------- ships on the Reik ----------
const ships=[];
function buildShips(){
  const hullMat=new THREE.MeshLambertMaterial({color:0x4a3626}),sailMat=new THREE.MeshLambertMaterial({color:0xcfc4a8,side:THREE.DoubleSide});
  const cog=(len,wid)=>{const P=[],I=[];const st=10;for(let i=0;i<=st;i++){const t=i/st,x=(t-.5)*len,w=wid/2*Math.pow(Math.sin(Math.PI*Math.min(.98,Math.max(.02,t))),.55),sh=1.3+Math.pow(Math.abs(t-.5)*2,3)*1.6;
      P.push(x,sh,w, x,-1.2,w*.55, x,-1.2,-w*.55, x,sh,-w);}
    for(let i=0;i<st;i++){const a=i*4,b=a+4;for(const [p,q] of [[0,1],[1,2],[2,3]]){I.push(a+p,b+p,a+q,a+q,b+p,b+q);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;};
  for(const [px,py,ang,kind] of D.ships){const grp=new THREE.Group();const big=kind===0;const len=big?22:9,wid=big?7:3.2;
    const hm=new THREE.Mesh(cog(len,wid),new THREE.MeshLambertMaterial({color:0x4a3626,side:THREE.DoubleSide}));hm.castShadow=true;grp.add(hm);
    const deck=new THREE.Mesh(new THREE.BoxGeometry(len*.92,.2,wid*.82),new THREE.MeshLambertMaterial({color:0x6a5038}));deck.position.y=1.1;grp.add(deck);
    if(big){const cast=new THREE.Mesh(new THREE.BoxGeometry(5,2.4,wid*.85),hullMat);cast.position.set(-len*.36,2.4,0);cast.castShadow=true;grp.add(cast);}
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,big?18:11,6),new THREE.MeshLambertMaterial({color:0x3a2a1c}));mast.position.y=(big?18:11)/2+1;grp.add(mast);
    if(!big&&(px+py)%3){grp.position.set(toX(px),WATER_Y,toZ(py));grp.rotation.y=-ang;grp.scale.setScalar(.8);scene.add(grp);ships.push({g:grp,ph:px*.1,base:-ang});continue;}
    const yard=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,wid*1.6,6),mast.material);yard.rotation.x=Math.PI/2;yard.position.y=big?16:10;grp.add(yard);
    const sail=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,wid*1.5,8),sailMat);sail.rotation.x=Math.PI/2;sail.position.y=(big?16:10)-.5;grp.add(sail);
    grp.position.set(toX(px),WATER_Y,toZ(py));grp.rotation.y=-ang;scene.add(grp);ships.push({g:grp,ph:px*.1,base:-ang});}
}
// ---------- chimney smoke ----------
const SMOKE_N=24,SMOKE_P=10;let smoke;
function buildSmoke(){const n=SMOKE_N*SMOKE_P;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));
  g.setAttribute('a',new THREE.Float32BufferAttribute(new Float32Array(n),1));g.setAttribute('s',new THREE.Float32BufferAttribute(new Float32Array(n),1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:puffTex},scale:{value:innerHeight*.5},fogC:{value:FOG},light:{value:1}},
    vertexShader:'attribute float a;attribute float s;varying float vA;varying float vD;uniform float scale;void main(){vA=a;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_PointSize=s*scale/max(1.,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;uniform vec3 fogC;uniform float light;varying float vA;varying float vD;void main(){vec4 t=texture2D(map,gl_PointCoord);float f=1.-exp(-vD*vD*.0015*.0015);vec3 c=mix(vec3(.42,.4,.38)*mix(.7,1.15,light),fogC,f);gl_FragColor=vec4(c,t.a*vA*(1.-f*.8));}'});
  smoke={pts:new THREE.Points(g,m),src:[],t:new Float32Array(n),life:new Float32Array(n).fill(9),seed:new Float32Array(n)};smoke.pts.frustumCulled=false;scene.add(smoke.pts);
  for(let i=0;i<n;i++){smoke.seed[i]=Math.random();smoke.t[i]=Math.random()*6;}}
let smokeT=0;
function updateSmoke(dt,p){if(!smoke)return;smokeT-=dt;
  if(smokeT<=0){smokeT=1.5;const c=chimneys.map(q=>[q,(q[0]-p.x)**2+(q[2]-p.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,SMOKE_N*3);smoke.src=c.filter((_,i)=>i%3===0).map(q=>q[0]);}
  const pos=smoke.pts.geometry.attributes.position,A=smoke.pts.geometry.attributes.a,Sz=smoke.pts.geometry.attributes.s;
  for(let k=0;k<SMOKE_N;k++){const src=smoke.src[k];for(let j=0;j<SMOKE_P;j++){const i=k*SMOKE_P+j;if(!src){A.array[i]=0;continue;}
    smoke.t[i]+=dt;const life=6+smoke.seed[i]*3;if(smoke.t[i]>life)smoke.t[i]=0;const t=smoke.t[i]/life;
    pos.array[i*3]=src[0]+t*7+Math.sin(t*5+smoke.seed[i]*9)*.6;pos.array[i*3+1]=src[1]+t*9;pos.array[i*3+2]=src[2]+t*4;
    A.array[i]=Math.sin(Math.PI*Math.min(1,t*1.2))*.42;Sz.array[i]=2+t*7;}}
  pos.needsUpdate=A.needsUpdate=Sz.needsUpdate=true;}
// ---------- flags on poles (cloth waves) ----------
const flagMeshes=[];
function flagAt(x,y,z,kind){flags.push([x,y,z,kind]);}
function buildFlags(){
  for(const [x,y,z,kind] of flags){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,6,5),ironM);pole.position.set(x,y-3,z);scene.add(pole);
    const g=new THREE.PlaneGeometry(4,2.6,10,4);g.translate(2,1.3,0);const m=new THREE.Mesh(g,kind==='guard'?guardClothMat:clothMat);m.position.set(x,y-2.6,z);m.rotation.y=-SUNDIR.x*.3+.8;scene.add(m);
    m.material=m.material.clone();m.material.map=kind==='guard'?guardBannerTex:bannerTex;
    flagMeshes.push({m,base:g.attributes.position.array.slice(),ph:x*.3});}}
function updateFlags(t){for(const f of flagMeshes){const a=f.m.geometry.attributes.position;for(let i=0;i<a.count;i++){const u=f.base[i*3];a.array[i*3+2]=Math.sin(u*1.6-t*4+f.ph)*u*.18;a.array[i*3+1]=f.base[i*3+1]-u*u*.02;}a.needsUpdate=true;f.m.geometry.computeVertexNormals();}}
// ---------- crows above the Drakschloss, braziers ----------
const crows=[],flameMeshes=[];
function buildCrows(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.7,.15,-.3,0,0,-.35, 0,0,0,0,0,-.35,.7,.15,-.3],3));g.computeVertexNormals();
  const m=new THREE.MeshBasicMaterial({color:0x111010,side:THREE.DoubleSide});
  for(const [x,y,z] of crowSpots)for(let i=0;i<7;i++){const c=new THREE.Mesh(g,m);c.scale.setScalar(1.4);scene.add(c);crows.push({c,x,y:y+(Math.random()-.5)*10,z,r:8+Math.random()*16,sp:.25+Math.random()*.3,ph:Math.random()*6});}
  for(const [x,y,z] of flames){const f=new THREE.Mesh(new THREE.ConeGeometry(.9,2.6,7),new THREE.MeshBasicMaterial({color:0xd8762a,transparent:true,opacity:.85,fog:true}));f.position.set(x,y+1.2,z);scene.add(f);flameMeshes.push(f);}}
function updateCrows(t){for(const k of crows){const a=t*k.sp+k.ph;k.c.position.set(k.x+Math.cos(a)*k.r,k.y+Math.sin(a*1.7)*2,k.z+Math.sin(a)*k.r);k.c.rotation.y=-a;k.c.scale.y=1.4*(.4+Math.abs(Math.sin(t*6+k.ph)));}
  for(const f of flameMeshes){f.scale.set(1+Math.sin(t*13)*.08,1+Math.sin(t*9.3)*.18,1+Math.cos(t*11)*.08);}}
