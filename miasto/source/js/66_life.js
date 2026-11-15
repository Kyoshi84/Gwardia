// ===================== street life: wall lanterns, coal yards, dung, litter, lawns with flowers, more trees =====================
const dungSpots=[];
const flowerT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);}),false);
(function defineLifeProps(){
  const coal=PM('coal',{color:0x26242a},CU.mid),coalS=PM('coal',{color:0x26242a},CU.small),dungM=PM('dung',{color:0x4a3a22},CU.small),lawnM=PM('lawn',{color:0xffffff},CU.mid),
    stem=PM('stem',{color:0x4c6a30},CU.small),rag=PM('rag',{color:0xffffff},CU.small),bone=PM('bone',{color:0xd8d0b8},CU.small),redGlass=PM('redGlass',{color:0xb8302a,emissive:0x501010},CU.mid);
  const lumps=(n,R,h)=>{const l=[];for(let i=0;i<n;i++){const a=i*2.4,d=R*Math.sqrt((i+.5)/n),y=h*(1-d/R)*.8;l.push([new THREE.DodecahedronGeometry(.22+((i*7)%5)*.05,0),M4(Math.cos(a)*d,y+.15,Math.sin(a)*d,i,i*2,0)]);}return l;};
  // wall lantern: origin on the wall, bracket reaching out along +z
  defP('wallLamp',[[MG_([BX(.07,.07,.95,0,.95,.47),BX(.06,.7,.06,0,.62,.04),BX(.05,.05,.75,0,.62,.36,-.75),BX(.04,.3,.04,0,.8,.86)]),MM.iron],
    [MG_([BX(.36,.46,.36,0,.42,.86),[new THREE.ConeGeometry(.33,.26,4),M4(0,.78,.86,0,Math.PI/4)],BX(.12,.08,.12,0,.16,.86)]),MM.glass]],{solid:false,tall:true});
  defP('redLamp',[[MG_([BX(.07,.07,.95,0,.95,.47),BX(.06,.7,.06,0,.62,.04),BX(.04,.3,.04,0,.8,.86)]),MM.iron],[MG_([SPH(.26,1,1.25,1,0,.42,.86,1)]),redGlass]],{solid:false,tall:true});
  // coal
  defP('coalHeap',[[MG_([[new THREE.ConeGeometry(1.5,1.1,7),M4(0,.55,0)],...lumps(14,1.5,1.1)]),coal]],{cast:true,fp:[2.8,2.8]});
  defP('coalBin',[[MG_([BX(2.6,1.2,.1,0,.6,-1),BX(.1,1.2,2,-1.3,.6,0),BX(.1,1.2,2,1.3,.6,0),BX(.14,1.5,.14,-1.3,.75,1),BX(.14,1.5,.14,1.3,.75,1),BX(.14,1.5,.14,-1.3,.75,-1),BX(.14,1.5,.14,1.3,.75,-1),BX(2.6,.4,.08,0,.2,1)]),MM.wood,1],
    [MG_([BX(2.5,.8,1.9,0,.4,0),...lumps(12,1.1,.5).map(([g,m])=>[g,m.clone().premultiply(M4(0,.75,0))])]),coal]],{cast:true,fp:[2.8,2.2]});
  defP('coalSack',[[MG_([SPH(.36,1,.85,.75,0,.3,0,1)]),coal],[MG_([CY(.12,.2,.14,6,0,.6,0)]),MS.burlap,1]],{fp:[.7,.6]});
  defP('coalCart',[[MG_([BX(1,.08,1.4,0,.58,0),BX(.05,.4,1.4,.5,.8,0),BX(.05,.4,1.4,-.5,.8,0),BX(1,.4,.05,0,.8,.7),BX(1,.4,.05,0,.8,-.7),BX(.06,.06,1.3,.3,.62,-1.25),BX(.06,.06,1.3,-.3,.62,-1.25),BX(.06,.55,.06,0,.28,.62)]),MM.wood,1],
    [MG_([TO(.42,.045,.6,.42,-.15,0,Math.PI/2),TO(.42,.045,-.6,.42,-.15,0,Math.PI/2),BX(.04,.8,.05,.6,.42,-.15),BX(.04,.8,.05,-.6,.42,-.15),BX(.04,.8,.05,.6,.42,-.15,Math.PI/2),BX(.04,.8,.05,-.6,.42,-.15,Math.PI/2)]),MM.dark],
    [MG_([BX(.9,.3,1.3,0,.85,0),...lumps(7,.5,.3).map(([g,m])=>[g,m.clone().premultiply(M4(0,.95,0))])]),coal]],{cast:true,fp:[1.3,2.2]});
  defP('shovel',[[MG_([CY(.02,.02,1.3,4,0,.75,0)]),MS.wood,1],[MG_([BX(.24,.3,.03,0,.15,0)]),MS.iron]],{solid:false});
  // horse droppings, litter
  defP('dung',[[MG_([SPH(.13,1,.55,1,0,.05,0,1),SPH(.11,1,.6,1,.17,.045,.06,1),SPH(.1,1,.6,1,-.1,.04,.14,1),SPH(.09,1,.7,1,.05,.11,.05,1),SPH(.08,1,.6,1,-.2,.035,-.1,1)]),dungM]],{solid:false});
  defP('litter',[[MG_([BX(.6,.03,.12,0,.02,0,0,.4),BX(.45,.03,.1,.2,.03,.25,0,-.6),BX(.3,.03,.3,-.3,.02,-.2,0,.2)]),MS.wood,1],
    [MG_([PLN(.5,.4,.25,.025,-.3,-Math.PI/2,0,.5),PLN(.3,.3,-.35,.03,.3,-Math.PI/2,0,1.2)]),rag,1],
    [MG_([CY(.025,.025,.3,4,-.1,.03,.1,Math.PI/2,0,.7),SPH(.04,1,1,1,-.22,.03,.02),SPH(.04,1,1,1,.02,.03,.19)]),bone]],{solid:false});
  defP('scraps',[[MG_([SPH(.12,1,.5,1,0,.05,0),SPH(.1,1.4,.4,1,.2,.04,.1),SPH(.09,1,.5,1.3,-.15,.04,-.12),PLN(.3,.26,.1,.02,-.25,-Math.PI/2,0,.3)]),MS.tint,1]],{solid:false});
  defP('brokenCrate',[[MG_([BX(.9,.5,.06,0,.25,-.4,.15),BX(.06,.5,.8,-.42,.25,0,0,0,-.2),BX(.9,.06,.8,0,.03,0),BX(.7,.05,.12,.3,.06,.6,0,.5),BX(.5,.05,.1,-.2,.04,.8,0,-.3)]),MS.crate,1]],{fp:[.9,.8]});
  defP('puddleMuck',[[MG_([CY(.7,.7,.02,9,0,.012,0)]),PM('muck',{color:0x3c3226},CU.small)]],{solid:false});
  // lawns, flowers, trees
  defP('lawn',[[MG_([CY(1,1.03,.1,12,0,.05,0)]),lawnM,1]],{solid:false});
  const tuftF=(n,R)=>{const st=[],fl=[];for(let i=0;i<n;i++){const a=i*2.4,d=R*Math.sqrt((i+.5)/n),h=.22+((i*5)%4)*.05,x=Math.cos(a)*d,z=Math.sin(a)*d;st.push(CY(.012,.012,h,3,x,h/2,z));fl.push([new THREE.OctahedronGeometry(.075,0),M4(x,h+.04,z,0,i,0)]);}return [MG_(st),MG_(fl)];};
  {const [st,fl]=tuftF(9,.55);defP('flowers',[[st,stem],[fl,rag,1]],{solid:false});}
  {const [st,fl]=tuftF(16,.9);defP('flowerBed',[[MG_([TO(1.05,.09,0,.06,0,Math.PI/2)]),MS.stone],[MG_([CY(1,1,.08,10,0,.05,0)]),PM('soil',{color:0x4a3828},CU.small)],[st,stem],[fl,rag,1]],{solid:false});}
  defP('flowerBox',[[MG_([BX(1.1,.22,.3,0,.11,0)]),MS.wood,1],[tuftF(6,.001)[0],stem],[MG_([0,1,2,3,4,5].map(i=>[new THREE.OctahedronGeometry(.08,0),M4(-.42+i*.17,.34+(i%2)*.05,0,0,i,0)])),rag,1]],{solid:false});
  defP('tree',[[MG_([CY(.2,.36,3.6,7,0,1.8,0),CY(.09,.16,1.6,5,.5,3.4,.1,0,0,-.7),CY(.08,.14,1.5,5,-.45,3.5,-.2,.3,0,.7)]),MB.dark,1],
    [MG_([SPH(2.2,1,.85,1,0,5.2,0,1),SPH(1.6,1,.9,1,1.5,4.5,.5,1),SPH(1.5,1,.9,1,-1.4,4.6,-.6,1),SPH(1.3,1,.9,1,.2,6.4,-.3,1)]),MB.foliage,1]],{cast:true,fp:[.8,.8],tall:true});
  defP('poplar',[[MG_([CY(.16,.26,2.6,6,0,1.3,0)]),MB.dark,1],[MG_([SPH(1,1,3.2,1,0,5.2,0,1)]),MB.foliage,1]],{cast:true,fp:[.6,.6],tall:true});
})();
const FLOWERC=[C(.95,.3,.25),C(1,.82,.3),C(1,.97,.9),C(.72,.45,.8),C(1,.58,.28),C(.85,.35,.5)];
const LEAF2=[C(.3,.4,.18),C(.26,.36,.2),C(.36,.42,.18),C(.24,.32,.16),C(.4,.4,.2)];

// ---------- new micro-scenes ----------
SCN.coal=(r)=>{const L=[['coalBin',0,1.2,0,{c:pick(r,WOOD)}],['coalHeap',3,1.6,r()*6,{s:.8+r()*.3}],['coalSack',-1.9,.6,J(r,1)],['coalSack',-2.5,.7,J(r,1)],['coalSack',-2.2,.65,J(r,1),{y:.5,s:.9}],['shovel',1.6,.35,0,{rx:-.3}]];
  if(r()<.7)L.push(['coalCart',-4,1.3,Math.PI/2+J(r,.4),{c:pick(r,WOOD)}]);return {w:8.5,d:3.2,items:L};};
SCN.coalSmall=(r)=>({w:3.4,d:1.4,items:[['coalSack',0,.6,J(r,1)],['coalSack',.7,.65,J(r,1)],['coalSack',.35,.6,J(r,1),{y:.5,s:.9}],['coalCart',-1.5,1.0,Math.PI/2+J(r,.4),{c:pick(r,WOOD)}]]});
SCN.trash=(r)=>{const L=[['brokenCrate',0,.6,J(r,1),{c:pick(r,WOOD)}],['litter',.9,.9,r()*6,{c:pick(r,CLOTH)}],['scraps',-.8,.8,r()*6,{c:pick(r,VEG)}]];if(r()<.5)L.push(['barrelLying',1.8,.7,J(r,2),{c:pick(r,WOOD)}]);if(r()<.5)L.push(['puddleMuck',-.2,1.3,0]);return {w:3.6,d:1.6,items:L};};
SCN.fishDry=(r)=>({w:5,d:1.9,items:[['netRack',0,.45,J(r,.05)],['fishBasket',-1.6,1.1,0],['fishBasket',-.9,1.4,0],['barrel',1.9,.55,0,{c:pick(r,WOOD)}],['goodsFish',.9,1.2,J(r,.4),{y:.0}],['ropeCoil',2.2,1.4,0]]});
SCN.flowerFront=(r)=>({w:3,d:.9,items:[['flowerBox',-.8,.3,0,{c:pick(r,FLOWERC)}],['flowerBox',.6,.3,0,{c:pick(r,FLOWERC)}],['shrub',1.9,.6,r()*6,{c:pick(r,LEAF2),s:.7}]]});
SCN.stallWall=(r)=>{const g=pick(r,['goodsVeg','goodsBread','goodsPots','goodsCloth','goodsTools','goodsMeat']);return {w:5.6,d:2.8,items:[[r()<.5?'stall':'stallStripe',0,1.35,0,{c:pick(r,CANV)}],[g,g==='goodsMeat'?0:J(r,.6),g==='goodsMeat'?.6:2.1,0,{y:g==='goodsMeat'?0:.95,c:pick(r,g==='goodsCloth'?CLOTH:VEG)}],
  ['crateGoods',2.3,2.0,J(r,.5),{c:pick(r,VEG)}],['basket',-2.2,2.1,0],['barrel',-2.4,.6,0,{c:pick(r,WOOD)}],['scraps',1.2,3.0,r()*6,{c:pick(r,VEG)}]]};};
SCN.wagonLoad=(r)=>({w:9.5,d:2.6,items:[['wagon',0,1.3,Math.PI/2+J(r,.06),{c:pick(r,WOOD)}],['horseHarness',3.95,1.3,Math.PI/2+J(r,.1),{c:pick(r,HORSE)}],['sack',-.4,1.3,J(r,1),{y:1.01,s:.85}],['barrel',.6,1.3,0,{y:1.01,s:.7,c:pick(r,WOOD)}],
  ['crate',-3.1,.6,J(r,.3),{c:pick(r,WOOD)}],['dung',3.2,2.7,r()*6],['dung',5.2,2.4,r()*6]]});

// ---------- lanterns on the real walls ----------
function buildWallLamps(){const R=rnd(77);let n=0;
  for(const hh of houseList){const c=Math.cos(hh.yaw),s=Math.sin(hh.yaw);
    for(const [nv,tv,off,len] of [[[s,c],[c,-s],hh.Dm/2,hh.Lm],[[-s,-c],[-c,s],hh.Dm/2,hh.Lm]]){
      const O=[hh.x+nv[0]*off,hh.z+nv[1]*off];const fi=faceInfo(O,nv);if(!fi||fi.width<3.5)continue;
      const [dz]=zoneAt(O[0]+nv[0]*2.5,O[1]+nv[1]*2.5);const ch=dz===DZ.RURAL?.04:fi.width<7?.16:.3;if(R()>ch)continue;
      const lx=(R()<.5?-1:1)*Math.min(len*.34,len/2-.5);if(Math.abs(lx)<1.2)continue;
      const x=O[0]+tv[0]*lx,z=O[1]+tv[1]*lx;if(exAt(x+nv[0]*1.4,z+nv[1]*1.4)===1)continue;
      put('wallLamp',x,hh.gTop+2.2,z,Math.atan2(nv[0],nv[1]));n++;}}
  DSTATS.wallLamps=n;}
// ---------- coal yards by the gates ----------
function buildCoalYards(){const R=rnd(404);let n=0;
  for(const [px,py] of D.gates){const gx=toX(px),gz=toZ(py);let made=0;
    for(let tries=0;tries<70&&made<2;tries++){const a=R()*6.283,d=22+R()*24;const x=gx+Math.cos(a)*d,z=gz+Math.sin(a)*d;
      if(cell(x,z)!==0||zoneAt(x,z)[0]===DZ.RURAL&&R()<.5)continue;
      // back the yard against the nearest wall or house
      let best=null;for(let k=0;k<12;k++){const dx=Math.sin(k/12*6.283),dzz=Math.cos(k/12*6.283);for(let q=.6;q<9;q+=.4){const cc=cell(x+dx*q,z+dzz*q);if(cc===1||cc===3){if(!best||q<best[0])best=[q,dx,dzz];break;}if(cc!==0)break;}}
      if(!best)continue;const nv=[-best[1],-best[2]],tv=[nv[1],-nv[0]],O=[x+best[1]*(best[0]-.3),z+best[2]*(best[0]-.3)];
      const sc=SCN.coal(R);if(!boxClear(O[0]+nv[0]*1.6,O[1]+nv[1]*1.6,4.5,1.5))continue;
      if(commitScene('coalYard',O,tv,nv,sc.items,{wall:true})){made++;n++;}}}
  DSTATS.coalYards=n;}
// ---------- greens: lawns with flowers, trees on squares and wide streets ----------
function flatAt(x,z,r){const h=groundH(x,z);for(let k=0;k<6;k++){const xx=x+Math.cos(k*1.047)*r,zz=z+Math.sin(k*1.047)*r;if(cell(xx,zz)!==0||Math.abs(groundH(xx,zz)-h)>.22)return false;}return cell(x,z)===0;}
function lawnPatch(R,x,z,rad,trees,force){ // an irregular lawn made of a few overlapping discs, with flowers, bushes and trees
  if(!flatAt(x,z,rad+1.2)||(!force&&exAt(x,z)===1)||!boxClear(x,z,rad,2.2))return false;const y=groundH(x,z);const items=[];
  const col=pick(R,LEAF2).clone().multiplyScalar(1.02);
  put('lawn',x,y,z,R()*6,{sx:rad,sz:rad*(.7+R()*.3),sy:1,c:col});
  for(let i=0;i<3;i++){const a=R()*6.283,d=rad*.55;put('lawn',x+Math.cos(a)*d,y+.01*(i+1),z+Math.sin(a)*d,R()*6,{sx:rad*(.45+R()*.25),sz:rad*(.4+R()*.25),sy:1,c:col});}
  const fc=pick(R,FLOWERC);for(let i=0;i<5+rad*1.5;i++){const a=R()*6.283,d=R()*rad*.85;put(R()<.25?'flowerBed':'flowers',x+Math.cos(a)*d,y+.08,z+Math.sin(a)*d,R()*6,{s:.8+R()*.6,c:R()<.7?fc:pick(R,FLOWERC)});}
  for(let i=0;i<4+rad;i++){const a=R()*6.283,d=R()*rad*.9;put(R()<.3?'weeds':'grass',x+Math.cos(a)*d,y+.08,z+Math.sin(a)*d,R()*6,{s:.9+R()*.6,c:pick(R,LEAF2).clone().multiplyScalar(1.7)});}
  if(trees){const tn=R()<.35?'poplar':'tree';items.push([tn,J(R,rad*.5),J(R,rad*.5),R()*6,{s:.8+R()*.45,c:pick(R,LEAF2)}]);if(rad>3.4&&R()<.6)items.push([R()<.5?'tree':'youngTree',rad*.55,-rad*.4,R()*6,{s:.75+R()*.4,c:pick(R,LEAF2)}]);}
  const nb=1+(R()*3|0);for(let i=0;i<nb;i++){const a=R()*6.283;items.push([R()<.5?'bush':'shrub',Math.cos(a)*rad*.7,Math.sin(a)*rad*.7,R()*6,{s:.6+R()*.5,c:pick(R,LEAF2)}]);}
  if(R()<.4)items.push(['bench',0,rad+.9,0,{c:pick(R,WOOD)}]);
  if(!commitScene('lawn',[x,z],[1,0],[0,1],items)){sceneBoxes.push([x,z,rad]);}
  DSTATS.lawns=(DSTATS.lawns||0)+1;return true;}
function buildGreens(){const R=rnd(808);
  // gardens on the plan, squares, and the wide streets of the better quarters
  for(const [px,py] of D.anchors.park){const x=toX(px+.5)+J(R,5),z=toZ(py+.5)+J(R,5);lawnPatch(R,x,z,2.6+R()*2.2,R()<.75);}
  for(const [px,py] of D.anchors.square){const x=toX(px+.5)+J(R,8),z=toZ(py+.5)+J(R,8);const [dz]=zoneAt(x,z);
    const p=dz===DZ.RICH||dz===DZ.PALACE?.7:dz===DZ.TRADE?.35:dz===DZ.PORT?.1:.3;if(R()<p)lawnPatch(R,x,z,2.4+R()*2.4,R()<.8);}
  // single street trees in a ring of grass, standing off the walls of wide streets
  let n=0;for(let i=0;i<30000&&n<320;i++){const px=40+R()*(W-80),py=40+R()*(H-80),x=toX(px),z=toZ(py);const [dz,pl]=zoneAt(x,z);
    if(pl!==PL.MAIN&&pl!==PL.SQUARE||dz===DZ.PORT&&R()<.8||dz===DZ.FORT)continue;if(cell(x,z)!==0||exAt(x,z)!==0)continue;
    // 3.5 - 6 m from a wall, never in the middle of the way
    let near=99;for(let k=0;k<8;k++){const dx=Math.cos(k*.785),dzz=Math.sin(k*.785);for(let q=1;q<7;q+=.7){const cc=cell(x+dx*q,z+dzz*q);if(cc===1||cc===3){near=Math.min(near,q);break;}}}
    if(near<3.2||near>6)continue;if(!boxClear(x,z,1.2,5))continue;
    const tn=R()<.25?'poplar':R()<.3?'youngTree':'tree';if(!commitScene('streetTree',[x,z],[1,0],[0,1],[[tn,0,0,R()*6,{s:.75+R()*.5,c:pick(R,LEAF2)}]]))continue;n++;
    const y=groundH(x,z);if(flatAt(x,z,1.6)){put('lawn',x,y,z,R()*6,{sx:1.5,sz:1.4,sy:1,c:pick(R,LEAF2).clone().multiplyScalar(1.02)});if(R()<.5)for(let k=0;k<3;k++){const a=R()*6.283;put('flowers',x+Math.cos(a)*.9,y+.08,z+Math.sin(a)*.9,R()*6,{s:.8,c:pick(R,FLOWERC)});}}}
  DSTATS.streetTrees=n;}
// ---------- litter and droppings ----------
function buildLitter(){const R=rnd(1313);let nl=0,nd=0;
  for(let i=0;i<90000;i++){const px=30+R()*(W-60),py=30+R()*(H-60),x=toX(px),z=toZ(py);if(cell(x,z)!==0||exAt(x,z)===1)continue;const [dz,pl]=zoneAt(x,z);if(pl===0||pl===PL.PARK)continue;
    let near=99;for(let k=0;k<4;k++){const dx=Math.cos(k*1.571+.4),dzz=Math.sin(k*1.571+.4);for(let q=.8;q<3;q+=.7){const cc=cell(x+dx*q,z+dzz*q);if(cc===1||cc===3||cc===5){near=Math.min(near,q);break;}}}
    // litter gathers along walls and around stalls; most in the port, poor streets and alleys
    const lp=(dz===DZ.PORT?.5:dz===DZ.POOR?.45:dz===DZ.CRAFT?.3:dz===DZ.TRADE?.25:dz===DZ.RURAL?.06:.05)*(pl===PL.ALLEY?1.6:1)*CFG.decor;
    if(near<2.4&&R()<lp){const k=R();put(k<.45?'litter':k<.8?'scraps':'puddleMuck',x,groundH(x,z)+.01,z,R()*6,{s:.7+R()*.6,c:k<.45?pick(R,CLOTH):pick(R,VEG)});nl++;continue;}
    // droppings lie where carts and riders pass: out in the roadway of streets and main streets
    if(near>2.6&&(pl===PL.MAIN||pl===PL.STREET||pl===PL.SQUARE)&&dz!==DZ.PALACE&&R()<.011*CFG.decor){put('dung',x,groundH(x,z)+.01,z,R()*6,{s:.9+R()*.5});dungSpots.push([x,z]);nd++;}}
  DSTATS.litter=nl;DSTATS.dung=nd;}
