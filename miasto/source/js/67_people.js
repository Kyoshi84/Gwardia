// ===================== static townsfolk and the secrets of the forest =====================
// Every figure is assembled from a few dozen primitives and merged, per map chunk, into one coloured mesh:
// ~100 villagers cost a handful of draw calls and are culled with their chunk.
const UPV=new THREE.Vector3(0,1,0),_ppq=new THREE.Quaternion(),_ppm=new THREE.Matrix4(),_ppv=new THREE.Vector3(),_pps=new THREE.Vector3();
const FOLK={chunks:{},count:0,glows:[]};
class PB{ // person builder: parts in local space (+z forward, y up, metres)
  constructor(){this.items=[];}
  _add(geo,m,col){this.items.push({geo,m,col});}
  box(w,h,d,x,y,z,col,rx=0,ry=0,rz=0){this._add(new THREE.BoxGeometry(w,h,d),new THREE.Matrix4().compose(_ppv.set(x,y,z).clone(),_ppq.setFromEuler(new THREE.Euler(rx,ry,rz)).clone(),_pps.set(1,1,1).clone()),col);}
  sph(rx,ry,rz,x,y,z,col,detail=1){this._add(new THREE.IcosahedronGeometry(1,detail),new THREE.Matrix4().compose(_ppv.set(x,y,z).clone(),new THREE.Quaternion(),_pps.set(rx,ry,rz).clone()),col);}
  cone(r,h,x,y,z,col,rx=0,ry=0,rz=0,seg=6){this._add(new THREE.ConeGeometry(r,h,seg),new THREE.Matrix4().compose(_ppv.set(x,y,z).clone(),_ppq.setFromEuler(new THREE.Euler(rx,ry,rz)).clone(),_pps.set(1,1,1).clone()),col);}
  cyl(a,b,r0,r1,col,seg=6){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length()||1e-3;
    this._add(new THREE.CylinderGeometry(r1,r0,1,seg),new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),new THREE.Quaternion().setFromUnitVectors(UPV,d.normalize()),new THREE.Vector3(1,L,1)),col);}
  disc(r,h,x,y,z,col,seg=8,rx=0,ry=0,rz=0){this._add(new THREE.CylinderGeometry(r,r,h,seg),new THREE.Matrix4().compose(_ppv.set(x,y,z).clone(),_ppq.setFromEuler(new THREE.Euler(rx,ry,rz)).clone(),_pps.set(1,1,1).clone()),col);}
  emit(x,y,z,yaw,sc=1){const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UPV,yaw),new THREE.Vector3(sc,sc,sc));
    const ck=FOLK.chunks[((toPx(x)/96)|0)+','+((toPy(z)/96)|0)]||(FOLK.chunks[((toPx(x)/96)|0)+','+((toPy(z)/96)|0)]={P:[],N:[],C:[]});
    for(const it of this.items){const g=it.geo.index?it.geo.toNonIndexed():it.geo.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M,it.m));
      const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){ck.P.push(p[i]);ck.N.push(n[i]);}
      for(let i=0;i<p.length/3;i++)ck.C.push(it.col.r,it.col.g,it.col.b);it.geo.dispose();g.dispose();}FOLK.count++;}}
const HEX=h=>new THREE.Color(h);
const SKIN=[0xe0b08c,0xd0a07a,0xc08a68,0xeac6a0,0xb27a58].map(HEX),HAIR=[0x2a1a12,0x5a3a22,0xc9a24a,0x8a8a86,0x9a4a22,0x1a1412].map(HEX);
const SHIRT=[0xd8cdb0,0x8a5a38,0x58704a,0xa4502e,0x5a6c80,0xb89a48,0x8a3a34,0x6a5a72].map(HEX),PANTS=[0x5a4632,0x3e3a36,0x5a5a3a,0x4a3a34,0x6a5e4a].map(HEX),
  DRESS=[0x7a3a3a,0x3e5a4a,0x8a6a3a,0x4a4a6a,0x6a4a5a,0x7a7060].map(HEX),APRON=HEX(0xe2dac4),BOOT=HEX(0x2e2420),PEWTER=HEX(0xa8a8a2),FOAM=HEX(0xf0ead8),PAPER=HEX(0xe8e0cb),INKC_=HEX(0x3a3128),WICK=HEX(0x9a7a46);
function armTo(b,side,hand,sleeve,skin){const S=[side*.22,1.36,0],d=[hand[0]-S[0],hand[1]-S[1],hand[2]-S[2]];let L=Math.hypot(...d);const max=.58;if(L>max){const k=max/L;hand=[S[0]+d[0]*k,S[1]+d[1]*k,S[2]+d[2]*k];L=max;}
  const dn=d.map(v=>v/Math.hypot(...d)),pole=[side*.5,-.85,-.45],dp=pole[0]*dn[0]+pole[1]*dn[1]+pole[2]*dn[2],pp=pole.map((v,i)=>v-dn[i]*dp),pl=Math.hypot(...pp)||1;
  const h=Math.sqrt(Math.max(0,.3*.3-(L/2)*(L/2))),E=[(S[0]+hand[0])/2+pp[0]/pl*h,(S[1]+hand[1])/2+pp[1]/pl*h,(S[2]+hand[2])/2+pp[2]/pl*h];
  b.cyl(S,E,.062,.05,sleeve);b.cyl(E,hand,.048,.042,skin);b.sph(.055,.055,.055,hand[0],hand[1],hand[2],skin,0);}
const POSES={idle:()=>({R:[.28,.84,.04],L:[-.28,.84,.04]}),hips:()=>({R:[.3,1.0,.04],L:[-.3,1.0,.04]}),
  mug:()=>({R:[.2,1.3,.36],L:[-.29,.98,.05],prop:'mugR'}),cheers:()=>({R:[.24,1.5,.3],L:[-.3,1.0,.05],prop:'mugR'}),mugBoth:()=>({R:[.18,1.2,.34],L:[-.18,1.12,.3],prop:'mugR'}),
  paper:()=>({R:[.19,1.36,.34],L:[-.19,1.36,.34],prop:'paper'}),basket:()=>({R:[.3,.76,.16],L:[-.27,.84,.05],prop:'basket'}),point:()=>({R:[.2,1.32,.5],L:[-.28,.9,.05]}),
  counter:()=>({R:[.2,1.05,.44],L:[-.2,1.05,.44]}),sack:()=>({R:[.3,.82,.05],L:[-.1,1.5,-.08],prop:'sack'}),coin:()=>({R:[.18,1.22,.42],L:[-.28,.95,.05],prop:'coin'})};
function personParts(o){const b=new PB(),sk=o.skin,fem=!!o.female;
  for(const s of [-1,1]){b.cyl([s*.1,.92,0],[s*.1,.1,.01],.08,.062,o.pants);b.box(.13,.1,.27,s*.1,.05,.05,BOOT);}
  if(fem){b.cone(.46,.95,0,.48,0,o.dress,0,0,0,9);b.cyl([0,.9,0],[0,1.4,0],.2,.16,o.dress);}
  else b.cyl([0,.88,0],[0,1.4,0],.2,.17,o.shirt);
  if(o.apron){b.box(.3,.62,.03,0,fem?.74:.98,.19,APRON);b.box(.3,.04,.2,0,1.28,.12,APRON);}
  b.box(.34,.06,.22,0,.92,0,INKC_);   // belt
  const P=POSES[o.pose]||POSES.idle,pz=P();armTo(b,1,pz.R,fem?o.dress:o.shirt,sk);armTo(b,-1,pz.L,fem?o.dress:o.shirt,sk);
  // head: large and a little comic
  b.cyl([0,1.4,0],[0,1.5,0],.06,.06,sk);b.sph(.15,.17,.15,0,1.64,0,sk);b.sph(.03,.03,.05,0,1.62,.15,sk.clone().multiplyScalar(.85),0);
  b.sph(.02,.02,.02,-.055,1.675,.135,HEX(0x1a1410),0);b.sph(.02,.02,.02,.055,1.675,.135,HEX(0x1a1410),0);
  b.sph(.158,.15,.16,0,1.71,-.03,o.hair);
  if(o.beard)b.sph(.11,.13,.09,0,1.55,.09,o.hair);
  if(fem&&o.hat!=='kerchief')b.sph(.1,.1,.08,0,1.55,-.12,o.hair);
  switch(o.hat){case'cap':b.disc(.2,.04,0,1.8,.02,o.hatCol,9);b.sph(.17,.1,.17,0,1.78,0,o.hatCol,1);break;
    case'straw':b.disc(.36,.025,0,1.77,0,HEX(0xc9aa5e),10);b.disc(.15,.14,0,1.84,0,HEX(0xc9aa5e),8);b.disc(.152,.03,0,1.79,0,o.hatCol,8);break;
    case'kerchief':b.sph(.17,.15,.17,0,1.72,-.01,o.hatCol,1);b.sph(.07,.07,.07,0,1.62,-.2,o.hatCol,0);break;
    case'beret':b.disc(.22,.05,.02,1.84,0,o.hatCol,9,.1,0,.12);break;case'hood':b.cone(.2,.34,0,1.86,-.06,o.hatCol,-.3,0,0,8);break;}
  switch(pz.prop){case'mugR':{const h=pz.R;b.disc(.058,.13,h[0],h[1]+.04,h[2]+.03,PEWTER,8);b.sph(.06,.025,.06,h[0],h[1]+.115,h[2]+.03,FOAM,0);b.box(.015,.09,.04,h[0]+.075,h[1]+.04,h[2]+.03,PEWTER);break;}
    case'paper':{b.box(.46,.36,.012,0,1.36,.4,PAPER,-.25,0,0);for(let i=0;i<3;i++)b.box(.38,.02,.004,0,1.28+i*.09,.405-i*.01,INKC_,-.25,0,0);b.box(.4,.05,.006,0,1.47,.388,INKC_,-.25,0,0);break;}
    case'basket':{const h=pz.R;b.disc(.2,.2,h[0],h[1]-.1,h[2]+.05,WICK,9);b.sph(.13,.08,.13,h[0],h[1],h[2]+.05,HEX(0xc89a58),1);break;}
    case'sack':{b.sph(.22,.3,.2,-.12,1.62,-.12,HEX(0xa08f6a),1);break;}
    case'coin':{b.disc(.03,.008,pz.R[0],pz.R[1]+.04,pz.R[2],HEX(0xd8b44a),6);break;}}
  return b;}
const PEOPLE_RND=rnd(31337);
function randomLook(R,o={}){const fem=o.female!==undefined?o.female:R()<.42;return Object.assign({female:fem,skin:pick(R,SKIN),hair:pick(R,HAIR),shirt:pick(R,SHIRT),pants:pick(R,PANTS),dress:pick(R,DRESS),apron:R()<.5,
  hat:fem?(R()<.6?'kerchief':'none'):pick(R,['cap','cap','straw','beret','none','hood']),hatCol:pick(R,[...SHIRT,...DRESS]),beard:!fem&&R()<.3,pose:'idle'},o);}
// A figure may stand here when it and the ring around it are free ground; it then becomes a small solid obstacle itself
function standOk(x,z,r=.5){if(cell(x,z)!==0)return false;for(let k=0;k<6;k++)if(cell(x+Math.cos(k*1.047)*r,z+Math.sin(k*1.047)*r)!==0)return false;return true;}
function placePerson(o,x,z,yaw){const y=groundH(x,z);(FOLK.list=FOLK.list||[]).push([x,z,o.pose,yaw]);window.__folk=FOLK.list;personParts(o).emit(x,y,z,yaw,o.scale||1);solidCircle(x,z,.4,y+1.9,5);DSTATS.people=(DSTATS.people||0)+1;}

// ---------- townsfolk ----------
function buildPeople(){const R=rnd(2718),dens=Math.min(1,CFG.decor);const placed=[];const free=(x,z)=>standOk(x,z)&&placed.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.1);
  const go=(o,x,z,yaw)=>{if(!free(x,z))return false;placePerson(o,x,z,yaw);placed.push([x,z]);return true;};
  // 1. stalls: a seller behind the counter, customers in front. Stalls open towards local +z.
  let n=0;for(const name of ['stall','stallStripe']){const L=PT[name].list;for(const it of L){if(n>=90)break;const [x,,z,yaw]=it,s=Math.sin(yaw),c=Math.cos(yaw);const [dz]=zoneAt(x,z);if(dz===DZ.RURAL||R()>.55*dens+.1)continue;
      const front=[s,c],side=[c,-s];
      if(R()<.7){const vx=x-front[0]*.35,vz=z-front[1]*.35,vy=groundH(vx,vz);   // behind the counter: inside the stall, which is itself the obstacle
        (FOLK.list=FOLK.list||[]).push([vx,vz,'counter',yaw]);personParts(randomLook(R,{apron:true,pose:'counter',female:R()<.5})).emit(vx,vy,vz,yaw,1);n++;DSTATS.people=(DSTATS.people||0)+1;}
      if(R()<.75){const lat=(R()<.5?-1:1)*(.5+R()*1.1),d=2.55+R()*.5,px=x+front[0]*d+side[0]*lat,pz=z+front[1]*d+side[1]*lat;
        if(go(randomLook(R,{pose:pick(R,['basket','point','coin','idle','basket','hips'])}),px,pz,yaw+Math.PI+J(R,.5)))n++;}}}
  // 2. open-fronted tables of the shops
  let t=0;for(const it of PT.table.list){if(t>=24||R()>.6*dens)continue;const [x,,z,yaw]=it,s=Math.sin(yaw),c=Math.cos(yaw);if(zoneAt(x,z)[0]===DZ.RURAL)continue;
    if(go(randomLook(R,{pose:pick(R,['point','basket','coin'])}),x+s*1.3,z+c*1.3,yaw+Math.PI+J(R,.4)))t++;}
  // 3. at the signed buildings: newspaper readers at the Courier, tankards at the taverns, shoppers at the rest
  for(const [L,h] of tagged){const hh=houseList.find(q=>q.idx===h.builtIdx);if(!hh)continue;const sp=signSpots.find(q=>q.idx===hh.idx);if(!sp)continue;
    const name=L[1].toLowerCase(),kind=L[2];if(L[0]===59||kind==='gate')continue;
    const s=Math.sin(hh.yaw),c=Math.cos(hh.yaw),nv=[sp.side*s,sp.side*c],tv=[c,-s],face=Math.atan2(-nv[0],-nv[1]);
    const spots=[];for(let lat of [-2.4,2.4,-3.6,3.6,-4.8,4.8,-2.9,2.9])for(const out of [1.3,2.0,2.8])spots.push([hh.x+nv[0]*(hh.Dm/2+out)+tv[0]*lat,hh.z+nv[1]*(hh.Dm/2+out)+tv[1]*lat,lat,out]);
    let want=0,mk=null;
    if(name.includes('kurier')){want=3;mk=()=>randomLook(R,{pose:'paper',hat:pick(R,['cap','beret','none','straw'])});}
    else if(kind==='tavern'){want=2+(R()<.5?1:0);mk=()=>randomLook(R,{pose:pick(R,['mug','cheers','mugBoth','mug']),beard:R()<.5});}
    else if(kind==='shop'||kind==='works'||kind==='guild'||kind==='hall'){want=R()<.75*dens+.15?1:0;mk=()=>randomLook(R,{pose:pick(R,['basket','point','idle','hips','coin'])});}
    for(const sp2 of spots){if(want<=0)break;const [x,z,lat]=sp2;
      // readers turn half towards each other, tavern guests face the street or each other
      const yaw=name.includes('kurier')?face+Math.PI*(R()<.5?.35:-.35)*0+J(R,1.1):kind==='tavern'?face+(lat<0?.5:-.5)+J(R,.5):face+J(R,.6);
      if(go(mk(),x,z,yaw))want--;}}
  DSTATS.townsfolk=placed.length;}

// ---------- secrets: creatures and sorcerers hidden among the trees of the forest ----------
const SECRETS=[];let secretsFound=0;const SECRET_SAVE='carroburg.secrets';
function creatureBeastman(){const b=new PB(),fur=HEX(0x5a3a26),fur2=HEX(0x3e281a),skin=HEX(0x8a6246),horn=HEX(0xd8cfb4);
  for(const s of [-1,1]){b.cyl([s*.16,.95,.0],[s*.2,.55,.14],.12,.09,fur);b.cyl([s*.2,.55,.14],[s*.17,.12,-.06],.09,.06,fur2);b.box(.13,.16,.3,s*.17,.08,.04,HEX(0x2a1c14));}
  b.cyl([0,.95,.05],[0,1.5,.22],.3,.27,skin);b.sph(.29,.3,.22,0,1.28,.2,skin);b.cyl([0,.92,0],[0,1.0,0],.3,.3,HEX(0x4a3a2a));b.box(.4,.5,.04,0,.55,.3,HEX(0x6a4a34));
  for(let i=0;i<8;i++)b.box(.06,.04,.3,-.2+(i%4)*.13,1.66-(i>>2)*.1,-.05,fur2,0,0,0);   // mane down the back
  b.sph(.34,.28,.32,0,1.58,-.02,fur);
  // head with a goat's long face and two curled horns
  b.sph(.17,.2,.2,0,1.86,.28,fur);b.cyl([0,1.82,.36],[0,1.74,.58],.09,.06,fur2);b.sph(.05,.03,.05,0,1.74,.6,HEX(0x1a1210),0);
  b.sph(.025,.025,.03,-.08,1.9,.4,HEX(0xe0c040),0);b.sph(.025,.025,.03,.08,1.9,.4,HEX(0xe0c040),0);
  for(const s of [-1,1]){b.cone(.06,.5,s*.22,2.08,.14,horn,.3,0,-s*.9,6);b.cone(.04,.28,s*.42,2.34,.04,horn,-.5,0,-s*.2,5);b.cone(.07,.22,s*.2,1.9,.16,fur,0,0,s*1.4,5);}
  b.cone(.04,.22,0,1.62,.52,HEX(0xd8cfb4),Math.PI,0,0,5);
  // bared arms; the right one raises a crude axe
  armTo(b,-1,[-.3,.9,.2],skin,skin);const S=[.3,1.5,.1];b.cyl(S,[.58,1.7,.3],.09,.07,skin);b.cyl([.58,1.7,.3],[.52,2.05,.34],.07,.06,skin);b.sph(.08,.08,.08,.52,2.05,.34,skin,0);
  b.cyl([.5,1.75,.34],[.58,2.6,.34],.035,.03,HEX(0x6a4a2a));b.box(.05,.3,.28,.62,2.5,.34,HEX(0x8a8a86));return b;}
function creatureBoar(sc){const b=new PB(),f=HEX(0x4a3426),f2=HEX(0x2e2018),t=HEX(0xe6dcc0);
  b.sph(.34,.34,.62,0,.62,0,f);b.sph(.3,.3,.3,0,.64,.5,f);b.sph(.22,.2,.34,0,.58,.82,f2);b.cyl([0,.55,.9],[0,.55,1.12],.12,.1,HEX(0x9a7a6a));
  for(const s of [-1,1]){b.cone(.035,.26,s*.13,.5,1.02,t,-.9,0,s*.4,5);b.cone(.08,.16,s*.17,.95,.36,f2,0,0,s*.2,4);b.sph(.025,.025,.025,s*.1,.72,1.02,HEX(0x140e0a),0);
    for(const z of [-.42,.4]){b.cyl([s*.2,.45,z],[s*.2,.04,z+.02],.075,.05,f2);b.box(.1,.06,.12,s*.2,.03,z+.05,HEX(0x1a1410));}}
  for(let i=0;i<6;i++)b.box(.05,.1,.16,0,1.0-Math.abs(i-2.5)*.02,-.35+i*.17,f2,-.2);b.cyl([0,.7,-.58],[0,.8,-.72],.03,.015,f2);
  const x=b;x.items.forEach(it=>{});return b;}
function creatureWitch(){const b=new PB(),skin=HEX(0x9db07a),robe=HEX(0x2c2438),dark=HEX(0x161218);
  b.cone(.5,1.5,0,.75,0,robe,0,0,0,9);b.cyl([0,1.0,0],[0,1.4,.1],.24,.18,robe);b.box(.42,.08,.26,0,1.0,.04,HEX(0x6a4a2a));
  b.cyl([0,1.4,.1],[0,1.5,.16],.06,.06,skin);b.sph(.15,.17,.15,0,1.64,.2,skin);b.cone(.04,.2,0,1.6,.38,skin,1.5,0,0,5);b.sph(.025,.025,.025,.06,1.6,.4,HEX(0x4a6a30),0);
  b.sph(.02,.02,.02,-.055,1.68,.34,HEX(0x1a1410),0);b.sph(.02,.02,.02,.055,1.68,.34,HEX(0x1a1410),0);b.sph(.16,.16,.15,0,1.72,.14,HEX(0xa8a8a2),1);
  for(const s of [-1,1])b.cyl([s*.08,1.6,.0],[s*.12,1.2,-.1],.02,.01,HEX(0xa8a8a2));
  b.disc(.42,.03,0,1.78,.2,dark,10,-.18);b.cone(.17,.62,0,2.12,.17,dark,-.18,0,0,9);b.disc(.175,.06,0,1.86,.2,HEX(0x6a3a6a),9,-.18);b.box(.07,.07,.02,.02,1.86,.35,HEX(0xb8953c),-.18);
  armTo(b,1,[.3,1.1,.45],robe,skin);armTo(b,-1,[-.3,1.1,.1],robe,skin);
  // broom in the left hand, a bubbling cauldron at her feet
  b.cyl([-.32,.0,.1],[-.28,1.9,.12],.025,.02,HEX(0x6a4a2a));b.cone(.14,.5,-.33,.2,.1,HEX(0xb89a52),Math.PI,0,0,8);
  b.sph(.3,.26,.3,.8,.32,.7,dark,1);b.disc(.31,.04,.8,.52,.7,dark,10);for(let i=0;i<3;i++)b.cyl([.8+(i-1)*.25,.0,.7],[.8+(i-1)*.18,.18,.7],.03,.03,dark);
  return b;}
function creatureMage(){const b=new PB(),robe=HEX(0x34507a),robe2=HEX(0x24385a),skin=HEX(0xe0b08c),white=HEX(0xe6e2d6);
  b.cone(.46,1.55,0,.78,0,robe,0,0,0,9);b.cyl([0,1.0,0],[0,1.45,.04],.24,.19,robe);b.box(.12,1.0,.03,0,.9,.28,HEX(0xc9a24a));b.box(.42,.07,.26,0,1.03,.02,HEX(0x8a6a3a));
  b.cyl([-.18,1.46,-.02],[-.3,.1,-.2],.2,.3,robe2);   // cloak down the back
  b.cyl([0,1.42,.04],[0,1.5,.08],.06,.06,skin);b.sph(.14,.16,.14,0,1.62,.1,skin);b.sph(.02,.02,.02,-.05,1.66,.23,HEX(0x1a1410),0);b.sph(.02,.02,.02,.05,1.66,.23,HEX(0x1a1410),0);
  b.cone(.13,.6,0,1.28,.2,white,Math.PI+.2,0,0,7);b.sph(.1,.04,.05,0,1.58,.22,white,0);
  b.disc(.36,.03,0,1.77,.1,robe2,10,-.1);b.cone(.18,.7,0,2.1,.08,robe2,-.1,0,0,9);b.box(.3,.04,.02,0,1.83,.28,HEX(0xb8953c),-.1);
  armTo(b,1,[.34,1.18,.34],robe,skin);armTo(b,-1,[-.3,1.1,.12],robe,skin);
  b.cyl([.34,.0,.36],[.34,2.1,.36],.03,.025,HEX(0x5a3a22));b.sph(.09,.09,.09,.34,2.18,.36,HEX(0x3a2a1a),1);
  return b;}
const SECRET_INFO={beastman:['Zwierzoczłek!','Ktoś o kozich rogach czai się w paprociach…'],boars:['Dziki!','Stado dzików ryje w ściółce.'],witch:['Czarownica!','W leśnej gęstwinie bulgocze kocioł…'],mage:['Mag!','Samotny mag z gwiezdnym kijem pod starym drzewem.']};
function buildSecrets(){const R=rnd(66),reach=reachMask();
  let found=[];try{found=JSON.parse(localStorage.getItem(SECRET_SAVE)||'[]');}catch(e){}
  // forest = tree clusters outside the town, reachable on foot; the densest first, kept apart from each other
  const cells={};for(const [x,z] of treePts){const k=((x/30)|0)+','+((z/30)|0);(cells[k]=cells[k]||[]).push([x,z]);}
  const near=(x,z,r)=>{let n=0;const kx=(x/30)|0,kz=(z/30)|0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells[(kx+a)+','+(kz+b)]||[])if(Math.hypot(q[0]-x,q[1]-z)<r)n++;return n;};
  const cand=[];for(const [x,z] of treePts){const [dz,pl]=zoneAt(x,z);if(pl!==0||dz!==DZ.RURAL)continue;
    // the town lies behind the walls: stay well outside them
    if(D.gates.some(g=>Math.hypot(toX(g[0])-x,toZ(g[1])-z)<110))continue;
    const n=near(x,z,34);if(n<6)continue;cand.push([n,x,z]);}
  cand.sort((a,b)=>b[0]-a[0]);const spots=[];
  for(const [n,x,z] of cand){if(spots.length>=4)break;if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<110))continue;
    // a standing place two metres from the trunk, reachable and on level ground
    for(let k=0;k<16;k++){const a=k/16*6.283,px=x+Math.cos(a)*2.6,pz=z+Math.sin(a)*2.6,i=gIdx(px,pz);if(i<0||!reach[i]||!standOk(px,pz,.9))continue;
      if(Math.abs(groundH(px,pz)-groundH(x,z))>.5)continue;spots.push([x,z,px,pz,a]);break;}}
  const kinds=['beastman','boars','witch','mage'];
  spots.forEach(([tx,tz,px,pz,a],i)=>{const kind=kinds[i%4],yaw=a+Math.PI+J(R,.8);   // looks back at the trunk
    const y=groundH(px,pz);let rad=.7;
    if(kind==='beastman')creatureBeastman().emit(px,y,pz,yaw,1.2);
    else if(kind==='witch'){creatureWitch().emit(px,y,pz,yaw,1);const cx=px+Math.cos(yaw)*.8+Math.sin(yaw)*.7,cz=pz-Math.sin(yaw)*.8+Math.cos(yaw)*.7;FOLK.glows.push([cx,groundH(cx,cz)+.55,cz,.26,0x7fae4a]);}
    else if(kind==='mage'){creatureMage().emit(px,y,pz,yaw,1);      FOLK.glows.push([px+Math.cos(yaw)*.34+Math.sin(yaw)*.36,y+2.18,pz-Math.sin(yaw)*.34+Math.cos(yaw)*.36,.12,0x6fa4e8]);}
    else{for(const [ox,oz,s,ya] of [[0,0,1,0],[1.7,.9,.9,.7],[-1.1,1.6,.55,-.5]]){const bx=px+Math.cos(yaw)*ox+Math.sin(yaw)*oz,bz=pz-Math.sin(yaw)*ox+Math.cos(yaw)*oz;
        if(!standOk(bx,bz,.6)&&(ox||oz))continue;creatureBoar().emit(bx,groundH(bx,bz),bz,yaw+ya,s);solidCircle(bx,bz,.5*s+.1,groundH(bx,bz)+1,5);}rad=1.2;}
    if(kind!=='boars')solidCircle(px,pz,.5,y+2,5);
    // hide them: bushes in a half ring on the side the path comes from, and young trees behind
    const ring=[-1.2,-.5,.2,.9,1.6];ring.forEach((aa,j)=>{const ang=a+aa+(i%2?.3:0),d=rad+1.5+R()*.8,bx=px+Math.cos(ang)*d,bz=pz+Math.sin(ang)*d;if(cell(bx,bz)!==0)return;
      put(j%2?'bush':'shrub',bx,groundH(bx,bz),bz,R()*6,{s:1.1+R()*.5,c:pick(R,LEAF2)});solidCircle(bx,bz,.55,groundH(bx,bz)+1.2,5);});
    SECRETS.push({kind,x:px,z:pz,found:found.includes(kind)});});
  window.__secrets=SECRETS.map(s=>({kind:s.kind,px:Math.round(toPx(s.x)),py:Math.round(toPy(s.z))}));
  DSTATS.secrets=SECRETS.length;}
function flushPeople(){const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  for(const k in FOLK.chunks){const c=FOLK.chunks[k];if(!c.P.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(c.N,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c.C,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  for(const [x,y,z,r,col] of FOLK.glows){const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);scene.add(m);}}
function updateSecrets(p){for(const s of SECRETS){if(s.found)continue;const dx=s.x-p.x,dz=s.z-p.z;if(dx*dx+dz*dz<36){s.found=true;secretsFound++;
    const all=SECRETS.filter(q=>q.found).map(q=>q.kind);try{localStorage.setItem(SECRET_SAVE,JSON.stringify(all));}catch(e){}
    const [t,d]=SECRET_INFO[s.kind];toast(t+' ('+all.length+'/'+SECRETS.length+')');}}}
