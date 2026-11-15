// ===================== contextual decor: district x place x building -> density -> micro-scene =====================
// Pipeline for every candidate spot:
//   district character -> kind of place (alley/street/main/square/park/quay) -> function of the nearest building
//   -> free space and clearance left for walking -> exclusions (doors, signs, landmarks, gates, stairs)
//   -> density level 0..4 -> micro-scene -> variant -> position -> rotation -> local connectivity check -> commit
const ARM_DEST=[['Port',370,462],['Rynek',418,192],['Katedra',306,322],['Ratusz',344,141],['Górne Miasto',470,292],['Brama Chwały',390,90]];
const ZDIS=new Uint8Array(W*H), ZCLS=new Uint8Array(W*H);
const DZ={RURAL:0,PORT:1,CRAFT:2,TRADE:3,RICH:4,POOR:5,PALACE:6,FORT:7},PL={BUILT:0,ALLEY:1,STREET:2,MAIN:3,SQUARE:4,PARK:5,QUAY:6};
function zoneAt(x,z){const px=clamp(Math.floor(toPx(x)),0,W-1),py=clamp(Math.floor(toPy(z)),0,H-1);return [ZDIS[py*W+px],ZCLS[py*W+px]];}
// base density [district][place]: alley street main square park quay
const DENS={0:[1,1,1,1,1,1],1:[3,3,3,3,1,4],2:[2,2,2,2,1,2],3:[2,2,2,3,1,2],4:[1,1,1,1,1,1],5:[2,1,1,1,1,1],6:[0,1,1,1,1,1],7:[1,1,1,1,0,2]};
const WHY=k=>{DSTATS.why[k]=(DSTATS.why[k]||0)+1;};
const PCHANCE=[0,.3,.6,.85,1];
// walking room that must stay free in front of a scene
const CLEAR={1:2.2,2:3.0,3:5.5,4:4.0,5:2.5,6:3.5,0:3.0};
const DSTATS={why:{},scenes:0,rejected:0,items:0,byLevel:[0,0,0,0,0],byScene:{}};

// ---------- procedural textures ----------
function cvs(w,h,f){const c=mkCanvas(w,h),g=c.getContext('2d');f(g,w,h,rnd(w*7+h));return c;}
const woodT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#6b4d34';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle=`rgba(${60+r()*40|0},${40+r()*25|0},20,.55)`;g.fillRect(x,0,7,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+7,0,1,h);}
  speckle(g,0,0,w,h,160,r,'20,12,6',.1,.35,4);}),true);
const crateT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#7a5a3a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=`rgba(${90+r()*30|0},${64+r()*20|0},40,.6)`;g.fillRect(0,y,w,15);}
  g.strokeStyle='#3a2818';g.lineWidth=5;g.strokeRect(3,3,58,58);g.beginPath();g.moveTo(3,3);g.lineTo(61,61);g.stroke();speckle(g,0,0,w,h,120,r,'20,12,6',.1,.3,3);}),false);
const burlapT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#9a8a66';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){g.fillStyle='rgba(60,50,30,.18)';g.fillRect(i,0,1,h);g.fillRect(0,i,w,1);}speckle(g,0,0,w,h,200,r,'50,40,25',.1,.3,4);}),true);
const wickerT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#6e5634';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6)for(let x=(y/6%2)*6;x<w;x+=12){g.fillStyle=`rgb(${140+r()*30|0},${110+r()*20|0},${66+r()*14|0})`;g.fillRect(x,y,10,5);}}),true);
const canvasT=texFrom(cvs(128,128,(g,w,h,r)=>{g.fillStyle='#d8cfbc';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=`rgba(${80+r()*40|0},${60+r()*30|0},40,${.05+r()*.12})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*30,5+r()*16,r()*3,0,7);g.fill();}
  for(let x=0;x<w;x+=2){g.fillStyle='rgba(0,0,0,.04)';g.fillRect(x,0,1,h);}const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(40,30,20,0)');gr.addColorStop(1,'rgba(40,30,20,.25)');g.fillStyle=gr;g.fillRect(0,0,w,h);}),true);
const stripeCanvasT=texFrom(cvs(128,128,(g,w,h,r)=>{for(let x=0;x<w;x+=32){g.fillStyle='#d4cab4';g.fillRect(x,0,16,h);g.fillStyle='#a49a86';g.fillRect(x+16,0,16,h);}
  for(let i=0;i<12;i++){g.fillStyle=`rgba(70,50,30,${.06+r()*.12})`;g.beginPath();g.ellipse(r()*w,r()*h,10+r()*26,6+r()*14,0,0,7);g.fill();}}),true);
const netT=texFrom(cvs(64,64,(g,w,h)=>{g.strokeStyle='rgba(70,58,40,1)';g.lineWidth=1.6;for(let i=-64;i<128;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();g.beginPath();g.moveTo(i+64,0);g.lineTo(i,64);g.stroke();}}),true);
const grassT=texFrom(cvs(64,64,(g,w,h,r)=>{for(let i=0;i<34;i++){const x=6+r()*52,hh=24+r()*38,k=.7+r()*.5;g.strokeStyle=`rgba(${70*k|0},${86*k|0},${44*k|0},1)`;g.lineWidth=1.5+r()*2;
  g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+(r()-.5)*10,64-hh*.6,x+(r()-.5)*18,64-hh);g.stroke();}}),false);
const weedT=texFrom(cvs(64,128,(g,w,h,r)=>{for(let i=0;i<16;i++){const x=10+r()*44,hh=60+r()*66;g.strokeStyle=`rgba(${84+r()*20|0},${92+r()*20|0},${50},1)`;g.lineWidth=1.5;
  g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+(r()-.5)*14,128-hh*.5,x+(r()-.5)*24,128-hh);g.stroke();
  if(r()<.4){g.fillStyle=r()<.5?'rgba(190,180,140,1)':'rgba(150,120,150,1)';g.beginPath();g.arc(x+(r()-.5)*20,128-hh,2.5,0,7);g.fill();}}}),false);
const hideT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#7a5236';g.fillRect(0,0,w,h);speckle(g,0,0,w,h,300,r,'40,24,12',.1,.3,6);}),false);
const brickT=texFrom(cvs(64,64,(g,w,h,r)=>{g.fillStyle='#4a3028';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=-(y/8%2)*8;x<w;x+=16){const k=.75+r()*.35;g.fillStyle=`rgb(${130*k|0},${66*k|0},${48*k|0})`;g.fillRect(x+1,y+1,14,6);}}),true);
const noticeT=texFrom(cvs(128,80,(g,w,h,r)=>{g.fillStyle='#4a3424';g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.fillStyle=['#e6dcc2','#d8cba8','#efe6d0'][i%3];const x=4+r()*90,y=4+r()*45;g.fillRect(x,y,26+r()*14,24+r()*10);
  g.fillStyle='#3a3026';for(let k=0;k<4;k++)g.fillRect(x+3,y+5+k*5,18,1.5);}}),false);

// ---------- materials, with GPU distance culling for instances (cheap LOD) ----------
const _pm={};
function PM(key,opts,cull){const k=key+'|'+cull;if(_pm[k])return _pm[k];const oo=Object.assign({},opts);delete oo.phong;const m=opts.phong?new THREE.MeshPhongMaterial(oo):new THREE.MeshLambertMaterial(oo);
  // r128 caches programs by the text of onBeforeCompile, so the distance must be written into that text
  const inj=`#include <project_vertex>\n#ifdef USE_INSTANCING\n{vec4 ipv=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);if(length(ipv.xyz)>${cull.toFixed(1)})gl_Position=vec4(0.,0.,-2.,1.);}\n#endif`;
  m.onBeforeCompile=new Function('sh',`sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',${JSON.stringify(inj)});`);
  if(key==='grass'||key==='weed'||key==='net')m.userData.noInk=true;
  m.userData.cullDist=cull;
  m.customProgramCacheKey=()=>'cull'+k;return _pm[k]=m;}
const CU={big:420,mid:210,small:95,grass:70};
const MT=c=>({wood:PM('wood',{map:woodT},c),crate:PM('crate',{map:crateT},c),iron:PM('iron',{color:0x2f2d2b},c),burlap:PM('burlap',{map:burlapT},c),wicker:PM('wicker',{map:wickerT,side:THREE.DoubleSide},c),
  canvas:PM('canvas',{map:canvasT,side:THREE.DoubleSide},c),stripe:PM('stripe',{map:stripeCanvasT,side:THREE.DoubleSide},c),stone:PM('stone',{color:0x8a857a},c),water:PM('water',{color:0x1c2523},c),
  horse:PM('horse',{color:0xffffff},c),hair:PM('hair',{color:0x1e1813},c),leather:PM('leather',{color:0x4a3020},c),fish:PM('fish',{color:0x9ea6a6,phong:true,shininess:60,specular:0x777777},c),
  tint:PM('tint',{color:0xffffff},c),clothT:PM('clothT',{map:canvasT,color:0xffffff,side:THREE.DoubleSide},c),hide:PM('hide',{map:hideT,side:THREE.DoubleSide},c),
  net:PM('net',{map:netT,alphaTest:.35,side:THREE.DoubleSide,color:0x8a7a60},c),grass:PM('grass',{map:grassT,alphaTest:.5,side:THREE.DoubleSide},c),weed:PM('weed',{map:weedT,alphaTest:.5,side:THREE.DoubleSide},c),
  pottery:PM('pottery',{color:0x8a5a3c},c),glass:PM('glass',{color:0x9a8048,emissive:0x1c1206},c),brick:PM('brick',{map:brickT},c),straw:PM('straw',{color:0xa8905a},c),
  dark:PM('dark',{color:0x3a2a1e},c),meat:PM('meat',{color:0x6a2a24},c),notice:PM('notice',{map:noticeT},c),rope:PM('rope',{color:0x9a8862},c),foliage:PM('foliage',{color:0xffffff},c)});
const MB=MT(CU.big),MM=MT(CU.mid),MS=MT(CU.small),MG=MT(CU.grass);

// ---------- prop library: reusable instanced types ----------
const PT={};
function defP(name,parts,o={}){PT[name]={parts,list:[],cast:!!o.cast,fp:o.fp||[.6,.6],solid:o.solid!==false,tall:!!o.tall};}
function put(name,x,y,z,yaw=0,o={}){const t=PT[name];if(!t)throw new Error('prop '+name);t.list.push([x,y,z,yaw,o.rx||0,o.rz||0,o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1,o.c||null]);DSTATS.items++;}
const BX=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>[new THREE.BoxGeometry(w,h,d),M4(x,y,z,rx,ry,rz)];
const CY=(r0,r1,h,seg,x=0,y=0,z=0,rx=0,ry=0,rz=0,open=false)=>[new THREE.CylinderGeometry(r0,r1,h,seg,1,open),M4(x,y,z,rx,ry,rz)];
const SPH=(r,sx,sy,sz,x=0,y=0,z=0,d=0)=>{const g=new THREE.IcosahedronGeometry(r,d);g.scale(sx,sy,sz);return [g,M4(x,y,z)];};
const LA=(pts,seg,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>[new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),M4(x,y,z,rx,ry,rz)];
const TO=(r,t,x=0,y=0,z=0,rx=0,ry=0,rz=0,arc=Math.PI*2)=>[new THREE.TorusGeometry(r,t,3,10,arc),M4(x,y,z,rx,ry,rz)];
const PLN=(w,h,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>[new THREE.PlaneGeometry(w,h),M4(x,y,z,rx,ry,rz)];
const MG_=l=>mergeGeos(l);
(function defineProps(){
  const barrelBody=[[.33,0],[.4,.2],[.43,.5],[.4,.8],[.33,1]];
  defP('barrel',[[MG_([LA(barrelBody,7),CY(.33,.33,.02,7,0,.99,0)]),MM.wood,1],[MG_([CY(.425,.425,.05,7,0,.22,0,0,0,0,true),CY(.425,.425,.05,7,0,.78,0,0,0,0,true)]),MM.iron]],{fp:[.85,.85]});
  defP('barrelLying',[[MG_([LA(barrelBody,9,0,.42,-.5,Math.PI/2)]),MM.wood,1],[MG_([CY(.425,.425,.05,9,0,.42,-.28,Math.PI/2,0,0,true),CY(.425,.425,.05,9,0,.42,.28,Math.PI/2,0,0,true)]),MM.iron]],{fp:[.9,1.05]});
  defP('rainBarrel',[[MG_([LA(barrelBody,9)]),MM.wood,1],[MG_([CY(.425,.425,.05,9,0,.3,0,0,0,0,true),CY(.425,.425,.05,9,0,.8,0,0,0,0,true)]),MM.iron],[MG_([CY(.36,.36,.02,9,0,.9,0)]),MM.water]],{fp:[.85,.85]});
  defP('keg',[[MG_([LA(barrelBody.map(([a,b])=>[a*.62,b*.6]),8)]),MS.wood,1],[MG_([CY(.27,.27,.04,8,0,.15,0,0,0,0,true),CY(.27,.27,.04,8,0,.45,0,0,0,0,true)]),MS.iron]],{fp:[.55,.55]});
  defP('kegStand',[[MG_([BX(.08,.6,.08,-.4,.3,-.3),BX(.08,.6,.08,.4,.3,-.3),BX(.08,.6,.08,-.4,.3,.3),BX(.08,.6,.08,.4,.3,.3),BX(.9,.06,.7,0,.6,0)]),MM.wood,1],[MG_([LA(barrelBody.map(([a,b])=>[a*.7,b*.85]),8,-.42,.92,0,0,0,-Math.PI/2)]),MM.wood,1]],{fp:[1,.8]});
  defP('crate',[[MG_([BX(1,1,1,0,.5,0)]),MM.crate,1]],{fp:[1,1]});
  defP('crateGoods',[[MG_([BX(.9,.5,.7,0,.25,0)]),MS.crate,1],[MG_([SPH(.13,1,.8,1,-.25,.52,-.1),SPH(.12,1,.8,1,.05,.55,.12),SPH(.14,1,.8,1,.28,.52,-.05),SPH(.12,1,.8,1,-.05,.52,-.18),SPH(.12,1,.8,1,.22,.5,.2),SPH(.11,1,.8,1,-.28,.5,.18)]),MS.tint,1]],{fp:[.9,.7]});
  defP('sack',[[MG_([SPH(.36,1,.8,.75,0,.3,0,1)]),MM.burlap,1]],{fp:[.7,.6]});
  defP('sackPile',[[MG_([SPH(.36,1,.75,.75,-.38,.28,0,1),SPH(.36,1,.75,.75,.38,.28,.05,1),SPH(.35,1,.75,.75,0,.28,.55,1),SPH(.34,1,.75,.75,0,.75,.2,1)]),MM.burlap,1]],{fp:[1.5,1.3]});
  defP('bundle',[[MG_([BX(.8,.5,.55,0,.25,0)]),MS.canvas,1],[MG_([BX(.82,.52,.05,0,.25,.12),BX(.05,.52,.57,.2,.25,0)]),MS.rope]],{fp:[.8,.6]});
  const wheel=(x,y,z,r)=>[TO(r,.045,x,y,z,0,Math.PI/2),CY(.09,.09,.18,6,x,y,z,0,0,Math.PI/2),BX(.04,r*2-.05,.05,x,y,z),BX(.04,r*2-.05,.05,x,y,z,Math.PI/2),BX(.04,r*2-.05,.05,x,y,z,Math.PI/4),BX(.04,r*2-.05,.05,x,y,z,-Math.PI/4)];
  defP('wagon',[[MG_([BX(1.5,.12,3,0,.95,0),BX(.06,.45,3,.75,1.2,0),BX(.06,.45,3,-.75,1.2,0),BX(1.5,.45,.06,0,1.2,1.5),BX(1.5,.45,.06,0,1.2,-1.5),BX(.07,.07,2.3,.42,.78,2.6,.12),BX(.07,.07,2.3,-.42,.78,2.6,.12),BX(1.6,.1,.1,0,.6,1.05),BX(1.6,.1,.1,0,.6,-1.05)]),MB.wood,1],
    [MG_([...wheel(.82,.52,1.05,.5),...wheel(-.82,.52,1.05,.5),...wheel(.82,.52,-1.05,.5),...wheel(-.82,.52,-1.05,.5)]),MB.dark]],{cast:true,fp:[1.9,3.2],tall:true});
  defP('handcart',[[MG_([BX(1,.08,1.4,0,.58,0),BX(.05,.3,1.4,.5,.75,0),BX(.05,.3,1.4,-.5,.75,0),BX(1,.3,.05,0,.75,.7),BX(.06,.06,1.3,.3,.62,-1.25),BX(.06,.06,1.3,-.3,.62,-1.25),BX(.06,.55,.06,0,.28,.62)]),MM.wood,1],
    [MG_([...wheel(.6,.42,-.15,.42),...wheel(-.6,.42,-.15,.42)]),MM.dark]],{cast:true,fp:[1.3,2.2]});
  const horse=(graze,harness)=>{const neck=graze?[CY(.15,.22,.9,7,0,1.12,1.0,1.75),CY(.07,.13,.55,7,0,.6,1.38,.15),[new THREE.ConeGeometry(.04,.12,4),M4(.06,.95,1.32)],[new THREE.ConeGeometry(.04,.12,4),M4(-.06,.95,1.32)]]:[CY(.15,.23,.9,7,0,1.6,.88,.6),CY(.07,.13,.58,7,0,1.82,1.32,2.05),[new THREE.ConeGeometry(.04,.12,4),M4(.06,2.12,1.18)],[new THREE.ConeGeometry(.04,.12,4),M4(-.06,2.12,1.18)]];
    const body=[SPH(1,.36,.4,.86,0,1.18,0,1),SPH(1,.33,.37,.3,0,1.2,.62,1),SPH(1,.36,.38,.33,0,1.24,-.62,1),...neck];
    for(const [x,z] of [[.17,.55],[-.17,.55],[.18,-.58],[-.18,-.58]])body.push(CY(.065,.05,.95,6,x,.5,z));
    const hair=[CY(.06,.07,.08,6,.17,.04,.55),CY(.06,.07,.08,6,-.17,.04,.55),CY(.06,.07,.08,6,.18,.04,-.58),CY(.06,.07,.08,6,-.18,.04,-.58),CY(.02,.1,.85,5,0,.92,-1.02,-.25),
      graze?BX(.06,.7,.12,0,1.12,1.02,1.6):BX(.06,.7,.12,0,1.62,.8,.55)];
    const parts=[[MG_(body),MB.horse,1],[MG_(hair),MB.hair]];if(harness)parts.push([MG_([TO(.3,.06,0,1.5,.72,.5),BX(.05,.05,1.4,.36,1.2,.1),BX(.05,.05,1.4,-.36,1.2,.1)]),MB.leather]);return parts;};
  defP('horse',horse(false,false),{cast:true,fp:[.9,2.3],tall:true});defP('horseGraze',horse(true,false),{cast:true,fp:[.9,2.4],tall:true});defP('horseHarness',horse(false,true),{cast:true,fp:[.9,2.3],tall:true});
  defP('hitchRail',[[MG_([BX(.12,1.15,.12,-1.2,.57,0),BX(.12,1.15,.12,1.2,.57,0),BX(2.7,.1,.1,0,1.05,0,0,0,.02)]),MM.wood,1],[MG_([TO(.06,.012,-.5,1.0,0,0,Math.PI/2),TO(.06,.012,.6,1.0,0,0,Math.PI/2)]),MM.iron]],{fp:[2.7,.3]});
  defP('trough',[[MG_([BX(2,.5,.6,0,.25,0),BX(.08,.22,.6,-.9,.55,0),BX(.08,.22,.6,.9,.55,0)]),MM.wood,1],[MG_([BX(1.8,.02,.46,0,.45,0)]),MM.water]],{fp:[2,.6]});
  defP('troughStone',[[MG_([BX(2.2,.6,.8,0,.3,0)]),MM.stone,1],[MG_([BX(2,.02,.6,0,.55,0)]),MM.water]],{fp:[2.2,.8]});
  const logs=(n,rows,L,r0)=>{const l=[];let k=0;for(let row=0;row<rows;row++){const cnt=n-row;for(let i=0;i<cnt;i++){const rr=r0*(.85+((k*37)%10)/40);l.push(CY(rr,rr,L*(.92+((k*13)%10)/60),6,(i-(cnt-1)/2)*r0*2.05,r0+row*r0*1.75,((k*7)%5-2)*.03,Math.PI/2));k++;}}return MG_(l);};
  defP('woodpile',[[logs(4,3,1.1,.11),MM.wood,1]],{fp:[1,1.2]});defP('woodpileBig',[[logs(7,4,1.2,.12),MB.wood,1]],{cast:true,fp:[1.8,1.3]});
  defP('logPile',[[logs(4,3,4.2,.3),MB.dark,1]],{cast:true,fp:[2.6,4.3],tall:true});
  defP('chopBlock',[[MG_([CY(.3,.33,.5,8,0,.25,0)]),MS.dark,1],[MG_([BX(.04,.7,.04,.05,.75,0,0,0,.3),BX(.18,.1,.03,.15,1.05,0,0,0,.3)]),MS.iron]],{fp:[.6,.6]});
  defP('basket',[[MG_([CY(.24,.18,.32,9,0,.16,0,0,0,0,true),CY(.18,.18,.02,9,0,.01,0)]),MS.wicker,1]],{solid:false,fp:[.5,.5]});
  defP('fishBasket',[[MG_([CY(.32,.26,.3,9,0,.15,0,0,0,0,true),CY(.26,.26,.02,9,0,.01,0)]),MS.wicker,1],[MG_([SPH(.07,3,.7,1,-.08,.28,0),SPH(.07,3,.7,1,.06,.3,.08,1),SPH(.07,3,.7,1,0,.29,-.1),SPH(.07,3,.7,1,.1,.32,-.02)]),MS.fish]],{solid:false,fp:[.65,.65]});
  defP('bucket',[[MG_([CY(.16,.13,.28,8,0,.14,0,0,0,0,true),CY(.13,.13,.02,8,0,.01,0)]),MS.wood,1],[MG_([TO(.16,.012,0,.28,0,0,Math.PI/2,0,Math.PI)]),MS.iron]],{solid:false,fp:[.35,.35]});
  defP('jug',[[MG_([LA([[.0,0],[.11,.02],[.15,.14],[.12,.28],[.05,.34],[.07,.4]],7)]),MS.pottery,1]],{solid:false,fp:[.3,.3]});
  defP('stool',[[MG_([CY(.2,.2,.05,8,0,.48,0),CY(.025,.03,.48,4,.12,.24,0),CY(.025,.03,.48,4,-.06,.24,.1),CY(.025,.03,.48,4,-.06,.24,-.1)]),MS.wood,1]],{solid:false,fp:[.4,.4]});
  defP('broom',[[MG_([CY(.018,.018,1.35,4,0,.72,0)]),MS.wood,1],[MG_([CY(.03,.12,.32,6,0,.12,0)]),MS.straw]],{solid:false,fp:[.3,.3]});
  defP('ropeCoil',[[MG_([TO(.28,.035,0,.04,0,Math.PI/2),TO(.27,.035,0,.11,0,Math.PI/2),TO(.25,.035,0,.18,0,Math.PI/2)]),MS.rope]],{solid:false,fp:[.6,.6]});
  defP('netHeap',[[MG_([SPH(.6,1.2,.35,1,0,.12,0)]),MS.dark,1],[MG_([CY(.05,.95,.45,9,0,.22,0,0,0,0,true)]),MS.net]],{solid:false,fp:[1.5,1.5]});
  defP('netRack',[[MG_([BX(.1,2.1,.1,-1.3,1.05,0),BX(.1,2.1,.1,1.3,1.05,0),BX(2.8,.08,.08,0,2.05,0)]),MM.wood,1],[MG_([PLN(2.5,1.7,0,1.2,0,0,0,.02)]),MM.net]],{fp:[2.8,.4],tall:true});
  defP('pallet',[[MG_([BX(1.2,.08,.1,0,.04,-.5),BX(1.2,.08,.1,0,.04,0),BX(1.2,.08,.1,0,.04,.5),...[-.5,-.25,0,.25,.5].map(z=>BX(.2,.04,1.2,z,.1,0))]),MM.wood,1]],{solid:false,fp:[1.2,1.2]});
  defP('bollard',[[MG_([CY(.18,.2,.85,7,0,.42,0)]),MM.dark,1],[MG_([CY(.2,.2,.08,7,0,.86,0)]),MM.iron]],{fp:[.4,.4]});
  defP('planks',[[MG_([0,1,2,3,4,5].map(i=>BX(3,.045,.26,(i%2)*.08,.03+i*.05,((i*3)%4-1.5)*.04)).concat([BX(.1,.06,.3,-1,.0,0),BX(.1,.06,.3,1,.0,0)])),MM.wood,1]],{fp:[3,.4]});
  defP('sawhorse',[[MG_([BX(1.3,.1,.1,0,.72,0),BX(.06,.8,.06,-.55,.36,.18,-.25),BX(.06,.8,.06,-.55,.36,-.18,.25),BX(.06,.8,.06,.55,.36,.18,-.25),BX(.06,.8,.06,.55,.36,-.18,.25),BX(2.4,.04,.24,.2,.8,0,0,0,.03)]),MM.wood,1]],{fp:[1.6,.6]});
  defP('workbench',[[MG_([BX(2,.1,.72,0,.86,0),BX(.08,.82,.08,-.9,.41,-.3),BX(.08,.82,.08,.9,.41,-.3),BX(.08,.82,.08,-.9,.41,.3),BX(.08,.82,.08,.9,.41,.3),BX(1.8,.04,.6,0,.25,0),BX(.25,.2,.25,-.8,1,.25)]),MM.wood,1],
    [MG_([BX(.3,.05,.06,.2,.94,.1),BX(.05,.05,.25,.5,.94,-.1),BX(.4,.02,.12,-.2,.92,-.15)]),MS.iron]],{fp:[2,.75]});
  defP('table',[[MG_([BX(1.6,.07,.7,0,.8,0),BX(.07,.78,.07,-.7,.39,-.28),BX(.07,.78,.07,.7,.39,-.28),BX(.07,.78,.07,-.7,.39,.28),BX(.07,.78,.07,.7,.39,.28)]),MM.wood,1]],{fp:[1.6,.7]});
  defP('tavernTable',[[MG_([BX(1.8,.07,.8,0,.78,0),BX(.1,.75,.6,-.75,.38,0),BX(.1,.75,.6,.75,.38,0),BX(1.8,.06,.3,0,.45,.75),BX(1.8,.06,.3,0,.45,-.75),BX(.08,.45,.25,-.7,.22,.75),BX(.08,.45,.25,.7,.22,.75),BX(.08,.45,.25,-.7,.22,-.75),BX(.08,.45,.25,.7,.22,-.75)]),MM.wood,1]],{fp:[1.9,2]});
  defP('bench',[[MG_([BX(2,.12,.45,0,.48,0),BX(.12,.45,.4,-.8,.22,0),BX(.12,.45,.4,.8,.22,0)]),MM.wood,1]],{fp:[2,.5]});
  defP('rack',[[MG_([BX(.06,1.9,.06,-1.3,.95,.25,-.25),BX(.06,1.9,.06,-1.3,.95,-.25,.25),BX(.06,1.9,.06,1.3,.95,.25,-.25),BX(.06,1.9,.06,1.3,.95,-.25,.25),BX(2.7,.06,.06,0,1.82,0)]),MM.wood,1],
    [MG_([PLN(.7,1.1,-.85,1.25,0),PLN(.6,1.0,0,1.3,.02),PLN(.7,1.2,.85,1.2,0)]),MM.clothT,1]],{fp:[2.7,.7],tall:true});
  defP('hideRack',[[MG_([BX(.08,2.1,.08,-1.1,1.05,0),BX(.08,2.1,.08,1.1,1.05,0),BX(2.3,.07,.07,0,2.05,0),BX(2.3,.07,.07,0,.3,0)]),MM.wood,1],[MG_([PLN(.9,1.5,-.5,1.15,0,0,0,.05),PLN(.85,1.45,.5,1.15,.01,0,0,-.04)]),MM.hide]],{fp:[2.3,.3],tall:true});
  defP('dyeVat',[[MG_([CY(.75,.7,.8,10,0,.4,0,0,0,0,true),CY(.7,.7,.02,10,0,.01,0)]),MM.wood,1],[MG_([CY(.72,.72,.02,10,0,.72,0)]),MM.tint,1]],{fp:[1.5,1.5]});
  defP('armorStand',[[MG_([BX(.08,1.6,.08,0,.8,0),BX(.6,.06,.06,0,1.45,0),BX(.4,.05,.4,0,.03,0)]),MM.wood,1],[MG_([LA([[.18,0],[.22,.15],[.2,.32],[.12,.4]],8,0,1.05,0),SPH(.13,1,1.05,1.1,0,1.68,0)]),MM.iron]],{fp:[.5,.5],tall:true});
  defP('anvil',[[MG_([CY(.3,.34,.55,8,0,.27,0)]),MM.dark,1],[MG_([BX(.5,.14,.18,0,.62,0),BX(.25,.1,.12,0,.5,0),CY(.0,.07,.2,4,.33,.64,0,0,0,Math.PI/2)]),MM.iron]],{fp:[.7,.7]});
  defP('bricks',[[MG_([BX(1,.7,.6,0,.35,0)]),MM.brick,1],[MG_([BX(.9,.06,.06,0,.06,.2),BX(.9,.06,.06,0,.06,-.2)]),MM.wood]],{fp:[1,.6]});
  defP('haystack',[[MG_([SPH(1,1.25,.95,1.15,0,.6,0,1)]),MB.straw,1]],{cast:true,fp:[2.3,2.1]});
  defP('rock',[[MG_([[new THREE.DodecahedronGeometry(.5,0),M4(0,.25,0)]]),MM.stone,1]],{fp:[.9,.9]});
  defP('bush',[[MG_([SPH(.8,1.2,.75,1.1,0,.55,0,1),SPH(.55,1,.8,1,.55,.55,.3,1)]),MM.foliage,1]],{fp:[1.6,1.4]});
  defP('shrub',[[MG_([SPH(.5,1,1.2,1,0,.6,0,1),SPH(.4,1,1,1,-.3,.45,.2,1),SPH(.38,1,1,1,.3,.4,-.2,1)]),MM.foliage,1]],{fp:[1.1,1.1]});
  defP('youngTree',[[MG_([CY(.09,.14,2.4,6,0,1.2,0),CY(.04,.07,1,5,.2,2.2,0,0,0,-.6)]),MB.dark,1],[MG_([SPH(1.1,1,.85,1,0,3.0,0,1),SPH(.8,1,.9,1,.6,2.6,.3,1),SPH(.75,1,.9,1,-.5,2.7,-.3,1)]),MB.foliage,1]],{cast:true,fp:[.5,.5],tall:true});
  defP('fence',[[MG_([BX(.1,1.1,.1,-1.2,.55,0,0,0,.04),BX(.1,1.05,.1,1.2,.52,0,0,0,-.03),BX(2.5,.07,.05,0,.85,0,0,0,.02),BX(2.5,.07,.05,0,.45,0,0,0,-.02)]),MM.wood,1]],{fp:[2.5,.2]});
  defP('fenceWattle',[[MG_([BX(.09,1.05,.09,-1.2,.52,0),BX(.09,1.05,.09,1.2,.52,0)]),MM.wood,1],[MG_([BX(2.35,.85,.07,0,.48,0)]),MM.wicker,1]],{fp:[2.5,.2]});
  defP('barrier',[[MG_([BX(.07,1,.07,-1,.45,.2,-.3),BX(.07,1,.07,-1,.45,-.2,.3),BX(.07,1,.07,1,.45,.2,-.3),BX(.07,1,.07,1,.45,-.2,.3),BX(2.4,.12,.06,0,.85,0)]),MM.wood,1]],{fp:[2.4,.6]});
  defP('lampPost',[[MG_([CY(.09,.12,3.3,6,0,1.65,0),BX(.06,.06,.6,0,3.2,.28),BX(.25,.1,.25,0,.05,0)]),MM.iron],[MG_([BX(.3,.4,.3,0,2.85,.55),[new THREE.ConeGeometry(.26,.22,4),M4(0,3.15,.55,0,Math.PI/4)]]),MM.glass]],{fp:[.4,.4],tall:true});
  defP('notice',[[MG_([BX(.12,2.2,.12,-.6,1.1,0),BX(.12,2.2,.12,.6,1.1,0),BX(1.5,1,.08,0,1.6,0),BX(1.7,.1,.3,0,2.18,0)]),MM.dark,1],[MG_([PLN(1.3,.8,0,1.6,.05)]),MM.notice]],{fp:[1.5,.3],tall:true});
  defP('signpost',[[MG_([CY(.09,.11,3.1,6,0,1.55,0),[new THREE.ConeGeometry(.13,.2,6),M4(0,3.2,0)]]),MM.dark,1]],{fp:[.35,.35],tall:true});
  defP('clothesline',[[MG_([BX(.09,2.3,.09,-1.8,1.15,0),BX(.09,2.3,.09,1.8,1.15,0),BX(3.6,.02,.02,0,2.15,0)]),MM.wood,1],[MG_([PLN(.6,.8,-1.1,1.75,0),PLN(.5,.6,-.3,1.85,0,.05),PLN(.7,.9,.6,1.7,0,-.04),PLN(.4,.5,1.3,1.9,0)]),MM.clothT,1]],{fp:[3.6,.3],tall:true});
  // market
  const stallFrame=[BX(.1,2.5,.1,-1.6,1.25,1.0),BX(.1,2.5,.1,1.6,1.25,1.0),BX(.1,2.3,.1,-1.6,1.15,-1.0),BX(.1,2.3,.1,1.6,1.15,-1.0),BX(3.3,.85,.6,0,.43,.75),BX(3.4,.08,.75,0,.9,.75),BX(3.2,.06,.4,0,1.4,-.85)];
  defP('stall',[[MG_(stallFrame),MB.wood,1],[MG_([BX(3.7,.03,2.6,0,2.42,0,-.1),BX(3.7,.3,.02,0,2.38,1.3)]),MB.canvas,1]],{cast:true,fp:[3.4,2.2],tall:true});
  defP('stallStripe',[[MG_(stallFrame),MB.wood,1],[MG_([BX(3.7,.03,2.6,0,2.42,0,-.1),BX(3.7,.3,.02,0,2.38,1.3)]),MB.stripe,1]],{cast:true,fp:[3.4,2.2],tall:true});
  defP('tent',[[MG_([CY(.06,.06,2.3,5,-1.7,1.15,-1.7),CY(.06,.06,2.3,5,1.7,1.15,-1.7),CY(.06,.06,2.3,5,-1.7,1.15,1.7),CY(.06,.06,2.3,5,1.7,1.15,1.7),CY(.07,.07,3.6,5,0,1.8,0)]),MB.wood],
    [MG_([[new THREE.ConeGeometry(2.6,1.4,4,1,true),M4(0,2.95,0,0,Math.PI/4)],BX(3.5,.35,.02,0,2.12,1.75),BX(3.5,.35,.02,0,2.12,-1.75),BX(.02,.35,3.5,1.75,2.12,0),BX(.02,.35,3.5,-1.75,2.12,0)]),MB.canvas,1]],{cast:true,fp:[3.6,3.6],tall:true});
  defP('awning',[[MG_([BX(3.2,.03,1.8,0,2.72,.9,-.28),BX(3.2,.25,.02,0,2.36,1.78)]),MB.canvas,1],[MG_([BX(.07,2.5,.07,-1.5,1.25,1.72),BX(.07,2.5,.07,1.5,1.25,1.72)]),MB.wood]],{fp:[.3,.3],solid:false,tall:true});
  defP('cross',[[MG_([CY(1.6,1.9,1,8,0,.5,0),CY(.35,.4,5,8,0,3.5,0),BX(1.4,.25,.25,0,5.3,0)]),MB.stone,1]],{cast:true,fp:[3.6,3.6],tall:true});
  defP('goodsVeg',[[MG_([BX(.8,.12,.45,0,.06,0)]),MS.wood,1],[MG_([0,1,2,3,4,5,6].map(i=>SPH(.1+(i%3)*.02,1,.85,1,-.3+(i%4)*.2,.17+(i>3?.09:0),-.1+((i*5)%3)*.1))),MS.tint,1]],{solid:false});
  defP('goodsBread',[[MG_([BX(.8,.08,.45,0,.04,0)]),MS.wicker,1],[MG_([0,1,2,3,4].map(i=>SPH(.1,1.6,.7,1,-.28+i*.14,.13+(i%2)*.04,((i*3)%3-1)*.1))),MS.straw,1],[MG_([SPH(.1,1.6,.7,1,-.1,.22,0)]),MS.dark]],{solid:false});
  defP('goodsFish',[[MG_([BX(.85,.1,.5,0,.05,0)]),MS.wood,1],[MG_([0,1,2,3,4,5].map(i=>SPH(.06,3.2,.65,1,-.2+(i%2)*.28,.13+(i>3?.05:0),-.15+(i%3)*.15))),MS.fish]],{solid:false});
  defP('goodsMeat',[[MG_([BX(.06,1.1,.06,-.6,.55,0),BX(.06,1.1,.06,.6,.55,0),BX(1.3,.05,.05,0,1.08,0)]),MS.wood,1],[MG_([SPH(.14,1,1.6,.8,-.35,.75,0),SPH(.12,1,1.8,.7,0,.72,0),SPH(.15,1.2,1.4,.8,.35,.78,0)]),MS.meat]],{solid:false});
  defP('goodsCloth',[[MG_([0,1,2,3].map(i=>CY(.11,.11,.85,8,i>2?0:0,.11+(i>2?.2:0),-.27+i*.18-(i>2?.45:0),0,0,Math.PI/2))),MS.clothT,1]],{solid:false});
  defP('goodsPots',[[MG_([LA([[.0,0],[.12,.02],[.16,.14],[.12,.28],[.06,.34]],7,-.3,0,0),LA([[.0,0],[.1,.02],[.13,.12],[.08,.24],[.09,.3]],7,0,0,.08),LA([[.0,0],[.14,.02],[.17,.1],[.15,.18]],7,.3,0,-.05)]),MS.pottery,1]],{solid:false});
  defP('goodsTools',[[MG_([BX(.04,.04,.45,-.3,.03,0),BX(.04,.04,.45,0,.03,.05,0,.2),BX(.04,.04,.5,.3,.03,-.03,0,-.15)]),MS.wood,1],[MG_([BX(.14,.07,.06,-.3,.05,.22),BX(.2,.03,.12,0,.04,.28),BX(.08,.08,.08,.3,.05,.26)]),MS.iron]],{solid:false});
  defP('goodsBoots',[[MG_([0,1,2,3].map(i=>BX(.09,.22,.24,-.3+i*.2,.11,0)).concat([0,1,2,3].map(i=>BX(.09,.06,.12,-.3+i*.2,.03,.16)))),MS.leather]],{solid:false});
  // signpost arms toward the main destinations
  ARM_DEST.forEach((d,i)=>{const c=cvs(256,48,(g,w,h)=>{g.fillStyle='#5a4028';g.beginPath();g.moveTo(0,4);g.lineTo(w-30,4);g.lineTo(w-2,h/2);g.lineTo(w-30,h-4);g.lineTo(0,h-4);g.fill();
      g.strokeStyle='#2a1a10';g.lineWidth=3;g.stroke();g.fillStyle='#e8dcc0';g.font='26px "IM Fell English SC", Georgia, serif';g.textBaseline='middle';g.fillText(d[0],10,h/2+1);});
    const t=texFrom(c,false);const geo=MG_([BX(1.25,.24,.04,.62,0,0)]);
    // put the painted face on +z and -z only (box uv covers each face)
    defP('arm'+i,[[geo,PM('arm'+i,{map:t},CU.mid)]],{solid:false});});
  // grass
  const tuft=(w,h)=>MG_([PLN(w,h,0,h/2,0),PLN(w,h,0,h/2,0,0,Math.PI/3),PLN(w,h,0,h/2,0,0,-Math.PI/3)]);
  defP('grass',[[tuft(.55,.42),MG.grass,1]],{solid:false});defP('weeds',[[tuft(.6,.95),MS.weed,1]],{solid:false});
})();

// ---------- exclusions (1 = nothing, 2 = nothing tall) ----------
const EX=new Uint8Array(GW*GH);
function exMark(i,v){if(i>=0&&(EX[i]===0||v<EX[i]))EX[i]=v;}
function exCircle(x,z,r,v=1){const g0=Math.floor(toPx(x-r)*G),g1=Math.ceil(toPx(x+r)*G),h0=Math.floor(toPy(z-r)*G),h1=Math.ceil(toPy(z+r)*G);
  for(let gy=Math.max(0,h0);gy<Math.min(GH,h1);gy++)for(let gx=Math.max(0,g0);gx<Math.min(GW,g1);gx++){const wx=((gx+.5)/G-W/2)*S-x,wz=((gy+.5)/G-H/2)*S-z;if(wx*wx+wz*wz<=r*r)exMark(gy*GW+gx,v);}}
function exLine(x0,z0,x1,z1,wd,v=1){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/1.2);for(let i=0;i<=n;i++){const t=i/n;exCircle(lerp(x0,x1,t),lerp(z0,z1,t),wd/2,v);}}
const exAt=(x,z)=>{const i=gIdx(x,z);return i<0?1:EX[i];};

// ---------- placement helpers ----------
const sceneBoxes=[];
function boxClear(x,z,r,gap){for(const b of sceneBoxes){if(Math.hypot(b[0]-x,b[1]-z)<b[2]+r+gap)return false;}return true;}
// number of walkable components (bigger than a pocket) in a window: decor must never split the street
function components(gx0,gy0,gx1,gy1){const w=gx1-gx0+1,h=gy1-gy0+1,seen=new Uint8Array(w*h);let n=0;const st=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(gy0+y)*GW+gx0+x;if(seen[y*w+x]||grid[i]!==0)continue;let size=0;st.push([x,y]);seen[y*w+x]=1;
    while(st.length){const [cx,cy]=st.pop();size++;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const k=ny*w+nx;if(seen[k])continue;
      if(grid[(gy0+ny)*GW+gx0+nx]!==0)continue;seen[k]=1;st.push([nx,ny]);}}
    if(size>2)n++;}return n;}
// try to commit a scene: items in a local frame (x along the wall, z away from it)
function commitScene(name,O,t,n,items,o={}){
  const yaw0=Math.atan2(n[0],n[1]);const W0=[];let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;
  for(const it of items){const [tp,lx,lz]=it;const x=O[0]+t[0]*lx+n[0]*lz,z=O[1]+t[1]*lx+n[1]*lz;W0.push([it,x,z]);minx=Math.min(minx,x);maxx=Math.max(maxx,x);minz=Math.min(minz,z);maxz=Math.max(maxz,z);}
  // 1) footprints: on free ground (near the own wall the coarse grid may report the house), outside exclusions
  for(const [it,x,z] of W0){const T_=PT[it[0]];const ex=exAt(x,z);if(ex===1||(ex===2&&T_.tall))return false;
    const c=cell(x,z);if(c!==0&&!(c===1&&it[2]<1.3&&o.wall))return false;
    if(T_.solid){for(const tp of treePts)if(Math.abs(tp[0]-x)<1.2&&Math.abs(tp[1]-z)<1.2)return false;}}
  // 2) stamp solids, then check that the walkable space around was not split
  const pad=5,gx0=Math.max(1,Math.floor((toPx(minx)-pad/S)*G)),gx1=Math.min(GW-2,Math.ceil((toPx(maxx)+pad/S)*G)),gy0=Math.max(1,Math.floor((toPy(minz)-pad/S)*G)),gy1=Math.min(GH-2,Math.ceil((toPy(maxz)+pad/S)*G));
  const before=components(gx0,gy0,gx1,gy1);const save=[];
  for(let y=gy0;y<=gy1;y++)for(let x=gx0;x<=gx1;x++)save.push(grid[y*GW+x]);
  for(const [it,x,z] of W0){const T_=PT[it[0]];if(!T_.solid||it[4]&&it[4].y)continue;const s=(it[4]&&it[4].s)||1;
    solidRect(x,z,Math.max(.3,T_.fp[0]*s-.25),Math.max(.3,T_.fp[1]*s-.25),yaw0+(it[3]||0),groundH(x,z)+(T_.tall?2.5:1.2),5);}
  if(components(gx0,gy0,gx1,gy1)>before){let k=0;for(let y=gy0;y<=gy1;y++)for(let x=gx0;x<=gx1;x++)grid[y*GW+x]=save[k++];DSTATS.rejected++;return false;}
  for(const [it,x,z] of W0){const [tp,lx,lz,ya,op]=it;const oo=op||{};put(tp,x,groundH(x,z)+(oo.y||0),z,yaw0+(ya||0),oo);if(tp==='dung')dungSpots.push([x,z]);}
  const cx=(minx+maxx)/2,cz=(minz+maxz)/2;sceneBoxes.push([cx,cz,Math.max(maxx-minx,maxz-minz)/2+.6]);
  {const [dz]=zoneAt(O[0],O[1]);DSTATS.byDistrict=DSTATS.byDistrict||{};DSTATS.byDistrict[dz]=(DSTATS.byDistrict[dz]||0)+1;}
  DSTATS.scenes++;DSTATS.byScene[name]=(DSTATS.byScene[name]||0)+1;return true;}

// ---------- palettes ----------
const C=(r,g,b)=>new THREE.Color(r,g,b);
const WOOD=[C(.72,.68,.64),C(.85,.8,.74),C(1,.95,.88),C(.62,.58,.55),C(.92,.84,.74)];
const VEG=[C(.42,.55,.26),C(.75,.45,.2),C(.55,.38,.24),C(.62,.24,.2),C(.7,.62,.3),C(.36,.42,.22),C(.5,.3,.42)];
const CLOTH=[C(.55,.22,.18),C(.36,.38,.46),C(.6,.55,.42),C(.3,.36,.26),C(.48,.36,.28),C(.7,.66,.58),C(.42,.28,.34)];
const CANV=[C(1,1,1),C(.92,.85,.72),C(.85,.66,.55),C(.7,.72,.62),C(.78,.7,.6)];
const HORSE=[C(.3,.2,.13),C(.22,.15,.1),C(.12,.1,.09),C(.42,.39,.36),C(.38,.26,.16)];
const DYE=[C(.2,.26,.48),C(.5,.14,.12),C(.62,.5,.16),C(.22,.3,.2)];
const LEAF=[C(.22,.28,.14),C(.19,.24,.13),C(.26,.29,.15),C(.21,.23,.14)];
const pick=(r,a)=>a[(r()*a.length)|0];
const J=(r,a)=>(r()-.5)*a;

// ---------- micro-scenes: [type, x along wall, z out from wall, yaw, {s,c,y,rx,rz}] ----------
const SCN={
  // port & waterfront
  cargo:(r)=>{const L=[];const n=2+(r()*3|0);for(let i=0;i<n;i++){const s=.75+r()*.35;L.push(['crate',i*1.05-n*.5,.6+J(r,.15),J(r,.3),{s,c:pick(r,WOOD)}]);if(r()<.45)L.push(['crate',i*1.05-n*.5+J(r,.1),.6,J(r,.6),{s:s*.8,y:s,c:pick(r,WOOD)}]);}
    L.push(['barrel',n*.55,.55,0,{c:pick(r,WOOD)}]);if(r()<.6)L.push(['barrel',n*.55+.9,.6,0,{c:pick(r,WOOD)}]);if(r()<.6)L.push(['sackPile',-n*.5-1.2,.8,J(r,1),{c:pick(r,WOOD)}]);if(r()<.5)L.push(['ropeCoil',n*.55+.5,1.5,0]);return {w:n+3.6,d:1.8,items:L};},
  barrels:(r)=>{const L=[];const n=3+(r()*3|0);for(let i=0;i<n;i++)L.push(['barrel',i*.88-n*.44,.5+(i%2)*.1,J(r,1),{c:pick(r,WOOD)}]);if(r()<.6)L.push(['barrelLying',n*.44+.7,.7,Math.PI/2+J(r,.3),{c:pick(r,WOOD)}]);if(r()<.4)L.push(['barrel',-.2,.55,0,{y:1.0,c:pick(r,WOOD)}]);return {w:n+1.6,d:1.3,items:L};},
  portCart:(r)=>({w:9.5,d:2.6,items:[['wagon',0,1.35,Math.PI/2+J(r,.06),{c:pick(r,WOOD)}],['horseHarness',3.95,1.35,Math.PI/2+J(r,.1),{c:pick(r,HORSE)}],['crate',-.5,1.35,J(r,.4),{y:1.01,s:.7,c:pick(r,WOOD)}],
    ['barrel',.5,1.35,0,{y:1.01,s:.75,c:pick(r,WOOD)}],['crate',-3.2,.6,J(r,.3),{c:pick(r,WOOD)}],['crate',-3.2,.6,J(r,.6),{y:1,s:.8,c:pick(r,WOOD)}],['barrel',-2.3,.5,0,{c:pick(r,WOOD)}],['barrel',-4.2,.55,0,{c:pick(r,WOOD)}],['dung',3.3,2.8,r()*6],['dung',5.1,2.5,r()*6]]}),
  handcartSacks:(r)=>({w:3.6,d:2.4,items:[['handcart',0,1.25,Math.PI/2+J(r,.3),{c:pick(r,WOOD)}],['sack',-.2,1.25,J(r,1),{y:.62,s:.85}],['sack',.3,1.3,J(r,1),{y:.62,s:.8}],['sackPile',1.9,.75,J(r,.6)],['basket',-1.6,.5,0]]}),
  palletStack:(r)=>{const L=[['pallet',0,.75,J(r,.2)],['crate',-.2,.75,J(r,.2),{y:.12,s:.85,c:pick(r,WOOD)}],['crate',.25,.8,J(r,.2),{y:.97,s:.7,c:pick(r,WOOD)}],['pallet',1.4,.75,J(r,.3)],['bundle',1.4,.7,J(r,.4),{y:.12}],['bundle',1.45,.75,J(r,.4),{y:.62,s:.9}]];
    if(r()<.5)L.push(['barrel',2.6,.5,0,{c:pick(r,WOOD)}]);return {w:4,d:1.5,items:L};},
  nets:(r)=>({w:4.2,d:1.8,items:[['netRack',0,.45,J(r,.05)],['netHeap',-1.4,1.3,r()*6],['ropeCoil',.9,1.3,0],['basket',1.7,1.1,0],['fishBasket',1.9,.5,0]]}),
  fishStall:(r)=>({w:5,d:2.6,items:[['stall',0,1.3,0,{c:pick(r,CANV)}],['goodsFish',-.9,2.05,0,{y:.95}],['goodsFish',.8,2.0,J(r,.2),{y:.95}],['fishBasket',-2.1,1.9,0],['fishBasket',2.1,2.2,0],['barrel',2.2,.6,0,{c:pick(r,WOOD)}],['crate',-2.1,.6,J(r,.3),{s:.8,c:pick(r,WOOD)}]]}),
  bollard:(r)=>({w:1.6,d:1,items:[['bollard',0,.4,0],...(r()<.6?[['ropeCoil',.7,.6,0]]:[])]}),
  // craft
  workshop:(r)=>{const L=[['workbench',0,.6,J(r,.08),{c:pick(r,WOOD)}],['crate',1.6,.55,J(r,.3),{s:.75,c:pick(r,WOOD)}],['stool',-.4,1.3,r()*6]];if(r()<.6)L.push(['handcart',-2.3,1.1,Math.PI/2+J(r,.3),{c:pick(r,WOOD)}]);if(r()<.5)L.push(['bucket',1.2,1.2,0]);return {w:5.4,d:2.2,items:L};},
  carpentry:(r)=>({w:5,d:1.9,items:[['sawhorse',0,1.1,J(r,.1)],['planks',.2,.35,J(r,.04)],['woodpile',-2.2,.6,J(r,.2),{c:pick(r,WOOD)}],['chopBlock',1.9,1.1,r()*6]]}),
  goodsTable:(r,g)=>({w:3.6,d:1.9,items:[['awning',0,0,0,{c:pick(r,CANV)}],['table',0,1.0,0,{c:pick(r,WOOD)}],[g||pick(r,['goodsPots','goodsTools','goodsVeg','goodsCloth','goodsBoots']),0,1.0,J(r,.2),{y:.84,c:pick(r,g==='goodsCloth'?CLOTH:VEG)}],['basket',1.2,1.4,0],['crate',-1.25,.55,J(r,.3),{s:.7,c:pick(r,WOOD)}]]}),
  dyers:(r)=>({w:6,d:2.2,items:[['dyeVat',-1.5,1.0,0,{c:pick(r,DYE)}],['dyeVat',.3,1.05,0,{c:pick(r,DYE)}],['rack',.0,.4,J(r,.05),{c:pick(r,CLOTH)}],['bucket',1.6,1.3,0],['barrel',2.4,.5,0,{c:pick(r,WOOD)}]]}),
  cooper:(r)=>{const L=[];for(let i=0;i<5;i++)L.push(['barrel',i*.9-2,.55+(i%2)*.2,J(r,1),{c:pick(r,WOOD)}]);L.push(['barrel',-1.55,.6,0,{y:1,c:pick(r,WOOD)}],['barrelLying',2.6,1.0,J(r,.5)],['planks',0,1.6,J(r,.1),{s:.6}],['chopBlock',-2.8,1.2,0]);return {w:6.6,d:2.1,items:L};},
  armourer:(r)=>({w:4,d:1.8,items:[['armorStand',-1.2,.5,J(r,.4)],['anvil',.4,1.1,J(r,.6)],['crate',1.5,.55,J(r,.3),{s:.8,c:pick(r,WOOD)}],['bucket',1.0,1.5,0]]}),
  tannery:(r)=>({w:6,d:1.9,items:[['hideRack',-1,.35,J(r,.05)],['barrel',1.4,.55,0,{c:pick(r,WOOD)}],['rainBarrel',2.3,.5,0],['trough',.0,1.4,J(r,.08)]]}),
  lumber:(r)=>({w:7,d:4.4,items:[['logPile',0,2.2,Math.PI/2+J(r,.05)],['woodpileBig',-3.0,.75,J(r,.1),{c:pick(r,WOOD)}],['chopBlock',3.1,.9,0]]}),
  grain:(r)=>({w:4,d:1.7,items:[['sackPile',-1,.8,J(r,.5)],['sackPile',.6,.8,J(r,.5)],['sack',1.7,.6,J(r,1)],['handcart',2.9,1.1,Math.PI/2+J(r,.3)]]}),
  masons:(r)=>({w:4.6,d:1.7,items:[['bricks',-1.2,.5,J(r,.1)],['bricks',-.1,.5,J(r,.1)],['bricks',-.65,.5,J(r,.1),{y:.7}],['planks',1.0,1.3,J(r,.1),{s:.5}],['handcart',1.9,1.0,Math.PI/2+J(r,.3)]]}),
  clothRack:(r)=>({w:3.6,d:1.4,items:[['rack',0,.5,J(r,.05),{c:pick(r,CLOTH)}],['crate',1.7,.5,J(r,.3),{s:.7,c:pick(r,WOOD)}]]}),
  // trade
  barrelPair:(r)=>({w:2,d:1,items:[['barrel',0,.5,0,{c:pick(r,WOOD)}],['barrel',.9,.55,0,{c:pick(r,WOOD)}]]}),
  crateSingle:(r)=>({w:1.3,d:1,items:[['crate',0,.55,J(r,.4),{s:.75+r()*.25,c:pick(r,WOOD)}]]}),
  smallStall:(r)=>({w:4.6,d:2.6,items:[[r()<.5?'stall':'stallStripe',0,1.3,0,{c:pick(r,CANV)}],[pick(r,['goodsVeg','goodsBread','goodsPots','goodsCloth']),0,2.05,0,{y:.95,c:pick(r,VEG)}],['basket',2.1,1.9,0],['crate',-2.1,.7,J(r,.3),{s:.7,c:pick(r,WOOD)}]]}),
  tavern:(r)=>({w:5.6,d:2.4,items:[['tavernTable',0,1.2,Math.PI/2*0,{c:pick(r,WOOD)}],['kegStand',-2.3,.55,0],['barrel',2.3,.5,0,{c:pick(r,WOOD)}],['barrel',2.4,1.4,0,{c:pick(r,WOOD)}],['jug',.3,1.15,0,{y:.82}]]}),
  // residential
  home:(r)=>{const L=[['bench',0,.45,0,{c:pick(r,WOOD)}]];if(r()<.7)L.push(['woodpile',1.7,.55,J(r,.2),{c:pick(r,WOOD)}]);if(r()<.7)L.push(['rainBarrel',-1.5,.5,0]);if(r()<.3)L.push(['bucket',-1.0,1.0,0]);return {w:4.4,d:1.1,items:L};},
  homePoor:(r)=>{const L=[['woodpile',0,.55,J(r,.2),{c:pick(r,WOOD)}],['rainBarrel',1.4,.5,0]];if(r()<.6)L.push(['basket',-1.0,.6,0]);if(r()<.4)L.push(['broom',-1.4,.25,0,{rx:-.22}]);if(r()<.4)L.push(['chopBlock',.4,1.3,0]);return {w:3.4,d:1.6,items:L};},
  homeRich:(r)=>({w:3.4,d:.9,items:[['bench',0,.45,0,{c:pick(r,WOOD)}],['shrub',1.7,.6,r()*6,{c:pick(r,LEAF),s:.8}]]}),
  laundry:(r)=>({w:4,d:1.2,items:[['clothesline',0,.7,0,{c:pick(r,CLOTH)}],['basket',-.8,1.0,0],['bucket',.9,1.0,0]]}),
  // main streets
  lampPost:(r)=>({w:1,d:.8,items:[['lampPost',0,.45,0]]}),
  hitch:(r)=>{const L=[['hitchRail',0,1.6,0],['horse',-.4,.75+J(r,.1),Math.PI/2*(r()<.5?1:-1)+J(r,.15),{c:pick(r,HORSE)}]];if(r()<.4)L.push(['horse',.9,.8,Math.PI/2*(r()<.5?1:-1)+J(r,.15),{c:pick(r,HORSE)}]);if(r()<.6)L.push(['trough',0,2.3,J(r,.04)]);L.push(['dung',-1.6,1.4,r()*6]);if(r()<.6)L.push(['dung',1.9,3.0,r()*6]);return {w:3.4,d:2.7,items:L};},
  parkedWagon:(r)=>({w:5,d:2.0,items:[['wagon',0,1.0,Math.PI/2+J(r,.05),{c:pick(r,WOOD)}],['sack',-.3,1.0,J(r,1),{y:1.01,s:.85}],['crate',.6,1.0,J(r,.4),{y:1.01,s:.7,c:pick(r,WOOD)}]]}),
  benchStreet:(r)=>({w:2.3,d:.7,items:[['bench',0,.45,0,{c:pick(r,WOOD)}]]}),
  notice:(r)=>({w:1.8,d:.6,items:[['notice',0,.35,0]]}),
  // alleys
  junk:(r)=>{const L=[['handcart',0,.85,Math.PI/2+J(r,.4),{rx:.18,c:pick(r,WOOD)}],['crate',1.4,.5,J(r,.6),{s:.7,c:pick(r,WOOD)}],['barrel',-1.3,.45,0,{c:pick(r,WOOD)}]];if(r()<.6)L.push(['woodpile',2.4,.5,J(r,.3)]);if(r()<.5)L.push(['bucket',-.6,1.1,0,{rz:1.4}]);return {w:4.6,d:1.3,items:L};},
  rain:(r)=>({w:1.8,d:.8,items:[['rainBarrel',0,.45,0],...(r()<.5?[['crate',.85,.45,J(r,.4),{s:.6,c:pick(r,WOOD)}]]:[])]}),
  // rural yards
  yard:(r)=>{const L=[['fence',-2.2,2.4,0],['fenceWattle',2.2,2.4,0],['woodpileBig',-2.6,.7,J(r,.1)]];if(r()<.5)L.push(['haystack',2.4,1.1,r()*6]);else L.push(['handcart',2.4,1.0,Math.PI/2+J(r,.4)]);if(r()<.4)L.push(['chopBlock',-.9,1.0,0]);return {w:7,d:2.6,items:L};},
  paddock:(r)=>({w:5,d:3.2,items:[['trough',0,1.2,J(r,.05)],['horseGraze',.4,2.6,Math.PI/2*(r()<.5?1:-1)+J(r,.3),{c:pick(r,HORSE)}],['fence',-2.4,.3,Math.PI/2],['haystack',2.2,1.2,0,{s:.7}],['dung',-.9,3.2,r()*6],['dung',1.6,3.4,r()*6]]}),
};
// what may happen in front of a wall, by district, place and building
function sceneFor(r,dz,pl,sty,lv,tag){
  const name=tag&&tag[1]?tag[1].toLowerCase():'';
  if(tag){ // the building's trade spills onto the street
    if(tag[2]==='tavern')return 'tavern';
    if(name.includes('farb'))return 'dyers';if(name.includes('bednar'))return 'cooper';if(name.includes('płatner'))return 'armourer';if(name.includes('garbar'))return 'tannery';
    if(name.includes('drwal'))return 'lumber';if(name.includes('zboż'))return 'grain';if(name.includes('stolar'))return 'carpentry';if(name.includes('murarz')||name.includes('cegieł'))return 'masons';
    if(name.includes('włókn'))return 'clothRack';if(name.includes('piekar'))return ['goodsTable','goodsBread'];if(name.includes('szewc'))return ['goodsTable','goodsBoots'];if(name.includes('rzeźnik'))return 'smallStall';
    if(name.includes('łaźn'))return 'homePoor';if(name.includes('hotel'))return 'hitch';if(name.includes('kurier'))return 'notice';if(name.includes('szklar'))return ['goodsTable','goodsPots'];
    if(tag[2]==='shop'||tag[2]==='works'||tag[2]==='guild')return pick(r,['goodsTable','workshop']);if(tag[2]==='hall')return 'notice';}
  if(dz===DZ.RURAL)return sty===4?(r()<.7?'yard':'paddock'):null;
  if(dz===DZ.PORT){if(pl===PL.MAIN||pl===PL.SQUARE)return lv>=3&&r()<.4?'portCart':pick(r,['cargo','barrels','palletStack','handcartSacks','fishStall','nets','coal','fishDry','stallWall']);
    if(pl===PL.ALLEY)return pick(r,['barrels','junk','cargo','trash','nets','coalSmall']);if(pl===PL.QUAY)return pick(r,['cargo','nets','barrels','fishStall','fishDry']);
    if(sty===3)return lv>=3&&r()<.3?'portCart':pick(r,['cargo','barrels','palletStack','handcartSacks','nets','coal','fishDry']);return pick(r,['barrels','cargo','handcartSacks','nets','rain','fishStall','fishDry','trash','coalSmall']);}
  if(pl===PL.ALLEY)return dz===DZ.RICH||dz===DZ.PALACE?'rain':pick(r,['junk','rain','homePoor','barrelPair','laundry','trash','trash']);
  if(pl===PL.MAIN){const o=lv<=1?['lampPost','benchStreet','crateSingle','barrelPair','hitch']:['hitch','parkedWagon','wagonLoad','lampPost','barrelPair','notice','cargo'];if(dz===DZ.TRADE||dz===DZ.CRAFT)o.push('goodsTable','smallStall','stallWall','stallWall');if(dz===DZ.RICH||dz===DZ.PALACE)o.push('flowerFront','flowerFront');return pick(r,o);}
  if(dz===DZ.CRAFT)return lv>=2?pick(r,['workshop','carpentry','goodsTable','clothRack','masons','barrels','stallWall','coalSmall','cargo']):pick(r,['crateSingle','barrelPair','woodpile_','rain','trash']);
  if(dz===DZ.TRADE)return lv>=2?pick(r,['goodsTable','smallStall','stallWall','stallWall','barrelPair','cargo','hitch']):pick(r,['crateSingle','barrelPair','benchStreet','goodsTable']);
  if(dz===DZ.POOR)return pick(r,lv>=2?['homePoor','laundry','junk','homePoor','trash']:['homePoor','rain','trash']);
  if(dz===DZ.RICH)return pick(r,['home','homeRich','benchStreet','flowerFront','flowerFront']);
  if(dz===DZ.PALACE)return pick(r,['homeRich','benchStreet','lampPost','flowerFront']);
  if(dz===DZ.FORT)return pick(r,['barrels','cargo','crateSingle']);
  return null;}
SCN.woodpile_=(r)=>({w:1.6,d:1,items:[['woodpile',0,.55,J(r,.2),{c:pick(r,WOOD)}]]});

// ---------- the walk along every façade ----------
function faceInfo(O,n){ // distance to the first free cell and the clear width in front of it
  let s=.4,first=-1;for(;s<3;s+=.3){if(cell(O[0]+n[0]*s,O[1]+n[1]*s)===0){first=s;break;}}if(first<0)return null;
  for(s=first;s<40;s+=.35){if(cell(O[0]+n[0]*s,O[1]+n[1]*s)!==0)break;}return {first,width:s};}
function buildFacadeDecor(){
  const R=rnd(4711);
  for(const hh of houseList){const c=Math.cos(hh.yaw),s=Math.sin(hh.yaw);
    const faces=[[[s,c],[c,-s],hh.Dm/2,hh.Lm,true],[[-s,-c],[-c,s],hh.Dm/2,hh.Lm,true],[[c,-s],[-s,-c],hh.Lm/2,hh.Dm,false],[[-c,s],[s,c],hh.Lm/2,hh.Dm,false]];
    for(const [n,t,off,len,front] of faces){
      const O=[hh.x+n[0]*off,hh.z+n[1]*off];const fi=faceInfo(O,n);if(!fi){WHY('closed');continue;}
      const probe=Math.min(fi.width*.5,3.5);let [dz,pl]=zoneAt(O[0]+n[0]*probe,O[1]+n[1]*probe);if(pl===0)pl=PL.STREET;
      // street class from the measured width wins for narrow ones
      if(fi.width<7&&pl!==PL.QUAY)pl=PL.ALLEY;
      const isTagged=!!hh.tag&&front;
      // door: every front keeps its middle free; signed buildings keep a wider threshold
      if(front)exLine(O[0]+t[0]*-1.3+n[0]*.8,O[1]+t[1]*-1.3+n[1]*.8,O[0]+t[0]*1.3+n[0]*.8,O[1]+t[1]*1.3+n[1]*.8,isTagged?2.6:1.8,1);
      // weeds at the foot of walls (poor streets, alleys, port: more; rich and palace: hardly any)
      const wf=dz===DZ.RICH||dz===DZ.PALACE?.08:dz===DZ.POOR||dz===DZ.RURAL||pl===PL.ALLEY?.9:dz===DZ.PORT?.5:.3;
      for(let k=0;k<len/3;k++)if(R()<wf*Math.min(1.3,CFG.decor)){const lx=J(R,len*.9),x=O[0]+t[0]*lx+n[0]*(fi.first*.5+.15),z=O[1]+t[1]*lx+n[1]*(fi.first*.5+.15);
        if(exAt(x,z)!==1)put(R()<.3?'weeds':'grass',x,groundH(x,z),z,R()*6,{s:.7+R()*.6,c:pick(R,LEAF).clone().multiplyScalar(1.6)});}
      // density level
      let lv=(DENS[dz]||DENS[0])[Math.max(0,pl-1)]??1;
      if(dz===DZ.PORT&&hh.sty===3)lv++;if(hh.sty===4&&front)lv=2;if(isTagged)lv=Math.max(lv,2)+1;
      const q=vnoise(toPx(O[0])*.07,toPy(O[1])*.07);if(q<.3)lv--;else if(q>.72)lv++;
      lv=clamp(lv,0,isTagged||(dz===DZ.PORT&&q>.6)?4:3);
      const slots=front&&len>=10?2:1;
      for(let slot=0;slot<slots;slot++){
      if(R()>PCHANCE[lv]*(.4+1.2*q)*CFG.decor&&!(isTagged&&slot===0)){WHY('chance'+lv);continue;}
      let key=sceneFor(R,dz,pl,hh.sty,lv,isTagged?hh.tag:null);if(!key)continue;
      let arg=null;if(Array.isArray(key)){arg=key[1];key=key[0];}
      if(lv<=1&&['cargo','portCart','cooper','lumber','dyers','workshop'].includes(key))key=dz===DZ.PORT?'barrelPair':'crateSingle';
      const sc=SCN[key](R,arg);
      const need=(CLEAR[pl]||3)+(pl===PL.MAIN?Math.max(0,fi.width*.5-5.5):0);
      if(sc.d+need>fi.width-fi.first){WHY('clearance');continue;}
      // along the wall: away from the door in the middle; scenes may run a little past a short façade
      // along the wall: away from the door in the middle; a trade spilling out of a signed shop may use the neighbour's frontage
      const gap=dz===DZ.PORT?1.0:pl===PL.ALLEY?1.6:3.2;let done=false;
      for(let attempt=0;attempt<(isTagged?6:2)&&!done;attempt++){let lx;
        if(front){const lo=1.3+sc.w/2,hi=isTagged?len/2+sc.w/2+1.5:len/2+.6-sc.w/2;if(hi<lo)break;lx=(slots===2?(slot?1:-1):(R()<.5?-1:1))*(lo+R()*(hi-lo));}
        else{const hi=len/2+.5-sc.w/2;if(hi<-.5)break;lx=J(R,Math.max(0,hi)*2);}
        const OO=[O[0]+t[0]*lx+n[0]*(fi.first-.25),O[1]+t[1]*lx+n[1]*(fi.first-.25)];
        const cx=OO[0]+n[0]*sc.d/2,cz=OO[1]+n[1]*sc.d/2;
        if(!boxClear(cx,cz,Math.max(sc.w,sc.d)/2,gap)){WHY('spacing');continue;}
        if(commitScene(key,OO,t,n,sc.items,{wall:true})){DSTATS.byLevel[lv]++;done=true;}else WHY('footprint');}}}}}


// ---------- quays, junctions, parks, squares, markets ----------
function buildQuayDecor(){const R=rnd(99);
  for(const [px,py,f] of D.anchors.quay){const x=toX(px+.5),z=toZ(py+.5);const n=[-Math.sin(f),-Math.cos(f)],t=[n[1],-n[0]];
    const [dz]=zoneAt(x,z);const fi=faceInfo([x-n[0]*.6,z-n[1]*.6],n);if(!fi)continue;
    const q=vnoise(px*.08,py*.08);let key=q>.55?pick(R,['fishStall','fishStall','portCart','cargo','coal','fishDry']):q>.3?pick(R,['cargo','nets','nets','barrels','palletStack','fishDry']):'bollard';
    if(dz!==DZ.PORT&&key!=='bollard')key=R()<.5?'bollard':'nets';
    const sc=SCN[key](R);if(sc.d+CLEAR[PL.QUAY]>fi.width)continue;const O=[x-n[0]*.6+n[0]*fi.first,z-n[1]*.6+n[1]*fi.first];
    if(!boxClear(O[0]+n[0]*sc.d/2,O[1]+n[1]*sc.d/2,Math.max(sc.w,sc.d)/2,.8))continue;commitScene('quay:'+key,O,t,n,sc.items);}}
function buildSignposts(){const R=rnd(5);
  for(const [px,py] of D.anchors.junction){let x=toX(px+.5),z=toZ(py+.5);
    // stand at the edge of the crossing, not in its middle
    let best=null;for(let a=0;a<12;a++){const dx=Math.sin(a/12*6.283),dz=Math.cos(a/12*6.283);for(let s=1;s<12;s+=.5){if(cell(x+dx*s,z+dz*s)!==0){if(!best||s<best[0])best=[s,dx,dz];break;}}}
    if(best&&best[0]>2.2){x+=best[1]*(best[0]-1.4);z+=best[2]*(best[0]-1.4);}
    if(cell(x,z)!==0||exAt(x,z)===1)continue;const y=groundH(x,z);
    const ds=ARM_DEST.map((d,i)=>[i,Math.hypot(toPx(x)-d[1],toPy(z)-d[2]),d]).filter(q=>q[1]>45).sort((a,b)=>a[1]-b[1]).slice(0,3);if(ds.length<2)continue;
    put('signpost',x,y,z,R()*6);solidCircle(x,z,.3,y+3,5);ds.forEach(([i,,d],k)=>{const dx=toX(d[1])-x,dz=toZ(d[2])-z;put('arm'+i,x,y+2.65-k*.32,z,Math.atan2(-dz,dx));});
    if(R()<.5){const a=R()*6.28;const lx=x+Math.cos(a)*1.4,lz=z+Math.sin(a)*1.4;if(cell(lx,lz)===0){put('lampPost',lx,groundH(lx,lz),lz,R()*6);solidCircle(lx,lz,.25,y+3,5);}}
    sceneBoxes.push([x,z,1.5]);DSTATS.byScene.signpost=(DSTATS.byScene.signpost||0)+1;}}
function buildParkDecor(){const R=rnd(321);
  for(const [px,py] of D.anchors.park){const x=toX(px+.5),z=toZ(py+.5);if(exAt(x,z)===1)continue;
    // wild, not trimmed: a few bushes around a tree or a young tree, a stone, maybe a bench, lots of grass
    const items=[];const nb=2+(R()*3|0);for(let i=0;i<nb;i++){const a=R()*6.28,d=1.6+R()*2.4;items.push([R()<.5?'bush':'shrub',Math.cos(a)*d,Math.sin(a)*d,R()*6,{s:.7+R()*.5,c:pick(R,LEAF)}]);}
    if(R()<.5)items.push(['youngTree',J(R,1.5),J(R,1.5),R()*6,{s:.8+R()*.4,c:pick(R,LEAF)}]);
    if(R()<.6)items.push(['rock',J(R,5),J(R,5),R()*6,{s:.6+R()*.8}]);
    if(R()<.35)items.push(['bench',3.6,0,Math.PI/2+J(R,.3),{c:pick(R,WOOD)}]);
    if(R()<.25)items.push(['fence',-3.8,J(R,2),Math.PI/2+J(R,.2)],['fence',-3.6,J(R,2)+2.5,Math.PI/2+J(R,.3)]);
    if(!commitScene('park',[x,z],[1,0],[0,1],items))continue;
    for(let i=0;i<14;i++){const a=R()*6.28,d=R()*6;const gx=x+Math.cos(a)*d,gz=z+Math.sin(a)*d;if(cell(gx,gz)===0||cell(gx,gz)===5)put(R()<.35?'weeds':'grass',gx,groundH(gx,gz),gz,R()*6,{s:.8+R()*.7,c:pick(R,LEAF).clone().multiplyScalar(1.7)});}}
  // grass rings around the town's trees and at the foot of the city walls
  for(const [tx,tz] of treePts){if(R()>.55)continue;const [dz]=zoneAt(tx,tz);for(let i=0;i<5;i++){const a=R()*6.28,d=.8+R()*2.5;const x=tx+Math.cos(a)*d,z=tz+Math.sin(a)*d;put(dz===DZ.RURAL&&R()<.4?'weeds':'grass',x,groundH(x,z),z,R()*6,{s:.8+R()*.6,c:pick(R,LEAF).clone().multiplyScalar(1.6)});}}
  for(const pts of [D.cityWall,D.fortWall])for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1];const L=Math.hypot(bx-ax,by-ay);for(let k=0;k<L/1.6;k++){if(R()<.45)continue;const t=R(),sd=R()<.5?-1:1;
    const nx=-(by-ay)/L,ny=(bx-ax)/L;const px=ax+(bx-ax)*t+nx*sd*1.1,py=ay+(by-ay)*t+ny*sd*1.1;const x=toX(px),z=toZ(py);if(cell(x,z)!==0)continue;put(R()<.4?'weeds':'grass',x,groundH(x,z),z,R()*6,{s:.8+R()*.7,c:pick(R,LEAF).clone().multiplyScalar(1.6)});}}}
const MARKET_GOODS={13:['goodsPots','goodsCloth','goodsTools','goodsBoots'],14:['goodsTools','goodsPots','goodsCloth','goodsBoots','goodsVeg'],15:['goodsVeg','goodsBread','goodsMeat','goodsCloth','goodsVeg','goodsFish','goodsPots'],37:['goodsVeg','goodsBread','goodsVeg']};
function stallCluster(R,cx,cz,count,goods,tag){ // a short row or an L of stalls facing one aisle
  const ang=R()*6.28,t=[Math.cos(ang),Math.sin(ang)],n=[-t[1],t[0]];const items=[];
  for(let i=0;i<count;i++){const lx=(i-(count-1)/2)*3.75+J(R,.3);const kind=R()<.4?'stallStripe':'stall';const g=pick(R,goods);
    items.push([kind,lx,0,J(R,.06),{c:pick(R,CANV)}]);
    items.push([g,lx+J(R,.4),.72,J(R,.2),{y:.95,c:pick(R,g==='goodsCloth'?CLOTH:VEG)}]);
    if(g==='goodsMeat')items.pop(),items.push(['goodsMeat',lx,-.7,0]);
    // stock behind the stall
    if(R()<.7)items.push([pick(R,['crate','sackPile','barrel','crateGoods']),lx+J(R,1.6),-1.9,J(R,.8),{s:.8,c:pick(R,R()<.5?WOOD:VEG)}]);
    if(R()<.6)items.push([pick(R,['basket','crateGoods','basket']),lx+1.45,1.6,J(R,1),{c:pick(R,VEG)}]);}
  return commitScene(tag,[cx-t[0]*0,cz],t,n,items);}
function buildMarketDecor(){const R=rnd(2026);
  for(const L of D.landmarks){if(L[2]!=='market')continue;const cx=toX(L[3]),cz=toZ(L[4]);const y=groundH(cx,cz);
    if(cell(cx,cz)===0){put('cross',cx,y,cz,R()*6);solidCircle(cx,cz,1.8,y+6,5);}exCircle(cx,cz,6,1);
    const goods=MARKET_GOODS[L[0]]||['goodsVeg','goodsPots'];let made=0;
    for(let tries=0;tries<60&&made<6;tries++){const a=R()*6.28,d=11+R()*26;const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
      if(!boxClear(x,z,5,5))continue;if(stallCluster(R,x,z,2+(R()*3|0),goods,'market:'+L[0]))made++;}
    // a covered pavilion and a produce wagon at the edge
    for(let tries=0;tries<20;tries++){const a=R()*6.28,d=14+R()*22;const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(!boxClear(x,z,3,4))continue;
      if(commitScene('pavilion',[x,z],[1,0],[0,1],[['tent',0,0,J(R,.3),{c:pick(R,CANV)}],['table',0,0,J(R,.3)],[pick(R,goods),0,0,0,{y:.84,c:pick(R,VEG)}],['basket',2.5,.4,0],['crateGoods',-2.4,-.3,R(),{c:pick(R,VEG)}]]))break;}
    for(let tries=0;tries<20;tries++){const a=R()*6.28,d=20+R()*20;const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(!boxClear(x,z,3,3))continue;
      const sc=SCN.parkedWagon(R);if(commitScene('marketWagon',[x,z],[Math.cos(a),Math.sin(a)],[-Math.sin(a),Math.cos(a)],sc.items.concat([['horseHarness',3.95,1.0,Math.PI/2,{c:pick(R,HORSE)}],['dung',3.4,2.4,R()*6],['dung',5.3,-.6,R()*6]])))break;}}
  // ordinary squares: a little trade in the town, quiet in the rich and palace quarters
  for(const [px,py] of D.anchors.square){const x=toX(px+.5),z=toZ(py+.5);const [dz]=zoneAt(x,z);if(exAt(x,z)===1||!boxClear(x,z,4,6))continue;
    if(dz===DZ.TRADE||dz===DZ.CRAFT||dz===DZ.PORT){if(R()<.8)stallCluster(R,x,z,1+(R()*3|0),dz===DZ.PORT?['goodsFish','goodsVeg']:['goodsVeg','goodsPots','goodsBread','goodsCloth'],'squareStalls');}
    else if(dz===DZ.RICH||dz===DZ.PALACE){if(R()<.5)commitScene('squareQuiet',[x,z],[1,0],[0,1],[['lampPost',0,0,R()*6],['bench',2.2,0,Math.PI/2,{c:pick(R,WOOD)}],['bench',-2.2,0,-Math.PI/2,{c:pick(R,WOOD)}]]);}
    else if(dz===DZ.POOR){if(R()<.4)commitScene('squarePoor',[x,z],[1,0],[0,1],[['troughStone',0,0,R()*6],['bucket',1.6,.6,0],['bench',0,2.4,0]]);}}}

// ---------- the whole layer ----------
function reachMask(){const seed=nearestFree(470,288,40);const m=new Uint8Array(GW*GH);if(!seed)return m;const st=[Math.floor(seed[1]*G)*GW+Math.floor(seed[0]*G)];m[st[0]]=1;
  while(st.length){const i=st.pop();const x=i%GW;for(const j of [i-1,i+1,i-GW,i+GW]){if(j<0||j>=GW*GH||m[j]||grid[j]!==0)continue;if((j===i-1&&x===0)||(j===i+1&&x===GW-1))continue;m[j]=1;st.push(j);}}return m;}
function buildDecor(){
  // town trees are obstacles now (trunks), so nothing is placed into them
  for(const [x,z] of treePts){if(cell(x,z)===0)solidCircle(x,z,.45,groundH(x,z)+5,5);}
  // exclusions: signs, landmarks, gates, stairs, the dragon square, ferry landings, guards, wells, statues
  for(const sp of signSpots){exCircle(sp.x,sp.z,2.4,1);exCircle(sp.x,sp.z,6.5,2);}
  for(const L of D.landmarks){if(L[5]>0)exCircle(toX(L[3]),toZ(L[4]),L[5]*S+5,1);}
  for(const [px,py] of D.gates)exCircle(toX(px),toZ(py),20,1);
  for(const [x0,y0,x1,y1,wid] of D.stairs)exLine(toX(x0),toZ(y0),toX(x1),toZ(y1),wid+5,1);
  exLine(toX(D.dragon.x-19),toZ(D.dragon.y+6),toX(D.dragon.x+19),toZ(D.dragon.y+6),36,1);
  for(const [a,b] of D.ferries){exCircle(toX(a[0]),toZ(a[1]),12,1);exCircle(toX(b[0]),toZ(b[1]),12,1);}
  for(const [,x,z] of npcSpots)exCircle(x,z,3.5,1);
  for(const p of D.props.well)exCircle(toX(p[0]+.5),toZ(p[1]+.5),3,1);for(const p of (D.props.statue||[]))exCircle(toX(p[0]+.5),toZ(p[1]+.5),4,1);
  for(const [x0,y0,x1,y1] of D.piers)exCircle(toX(x0),toZ(y0),4,1);
  const reach0=reachMask();
  // markets and squares first (they own their space), then quays, crossings, walls, parks
  for(const f of lateDecor)f();
  buildMarketDecor();buildQuayDecor();buildCoalYards();buildSignposts();buildGreens();buildFacadeDecor();buildParkDecor();buildWallLamps();buildLitter();buildPeople();buildSecrets();
  // global check: no street, yard or square may have been cut off from the rest of the town
  {const reach1=reachMask();let lost=0,area=0;for(let i=0;i<GW*GH;i++){if(reach0[i])area++;if(reach0[i]&&!reach1[i]&&grid[i]===0)lost++;}DSTATS.reachable=area;DSTATS.cutOff=lost;
   // pockets bigger than a nook: list them so they can be inspected
   const seen=new Uint8Array(GW*GH);DSTATS.pockets=[];for(let i=0;i<GW*GH;i++){if(seen[i]||!(reach0[i]&&!reach1[i]&&grid[i]===0))continue;let n=0;const st=[i];seen[i]=1;
     while(st.length){const k=st.pop();n++;for(const j of [k-1,k+1,k-GW,k+GW]){if(j>=0&&j<GW*GH&&!seen[j]&&reach0[j]&&!reach1[j]&&grid[j]===0){seen[j]=1;st.push(j);}}}
     if(n>3)DSTATS.pockets.push([(i%GW)/G|0,(i/GW|0)/G|0,n]);}}
  // instanced meshes: one per part, type and map chunk, so the camera can skip whole chunks (r128 culls instances only as one block)
  const o=new THREE.Object3D(),col=new THREE.Color(),CHD=80;
  for(const name in PT){const T_=PT[name];if(!T_.list.length)continue;
    const groups={};for(const p of T_.list){const k=((toPx(p[0])/CHD)|0)+','+((toPy(p[2])/CHD)|0);(groups[k]=groups[k]||[]).push(p);}
    for(const k in groups){const L=groups[k];let cx=0,cz=0;for(const p of L){cx+=p[0];cz+=p[2];}cx/=L.length;cz/=L.length;let rr=0,ymax=0;for(const p of L){rr=Math.max(rr,Math.hypot(p[0]-cx,p[2]-cz));ymax=Math.max(ymax,p[1]);}
      for(const [geo,mat,tint] of T_.parts){const im=new THREE.InstancedMesh(geo,mat,L.length);
        L.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(p[4],p[3],p[5],'YXZ');o.scale.set(p[6],p[7],p[8]);o.updateMatrix();im.setMatrixAt(i,o.matrix);
          if(tint)col.copy(p[9]||WOOD[2]);else col.setRGB(1,1,1);im.setColorAt(i,col);});
        im.instanceColor.needsUpdate=true;im.castShadow=T_.cast;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
        if(!geo.boundingSphere)geo.computeBoundingSphere();const gr=geo.boundingSphere.radius*Math.max(1,...L.map(p=>p[6]||1));
        decorChunks.push({im,x:cx,y:ymax+2,z:cz,r:rr+gr+1,cull:mat.userData.cullDist||420});}}}
  DSTATS.decorMeshes=decorChunks.length;
  window.__decor=DSTATS;window.__PT=PT;flushPeople();
}

const decorChunks=[],_fr=new THREE.Frustum(),_fm=new THREE.Matrix4(),_sp=new THREE.Sphere();let _decorStamp='';
function cullDecor(){camera.updateMatrixWorld();const e=camera.matrixWorld.elements,st=e[12].toFixed(0)+e[13].toFixed(0)+e[14].toFixed(0)+e[0].toFixed(2)+e[2].toFixed(2)+e[9].toFixed(2);if(st===_decorStamp)return;_decorStamp=st;
  _fm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_fm);const cp=camera.position;let vis=0;
  for(const c of decorChunks){const dx=c.x-cp.x,dz=c.z-cp.z,d=Math.hypot(dx,dz)-c.r;let v=d<c.cull;if(v){_sp.center.set(c.x,c.y,c.z);_sp.radius=c.r+4;v=_fr.intersectsSphere(_sp);}c.im.visible=v;if(v)vis++;}
  DSTATS.decorVisible=vis;}
