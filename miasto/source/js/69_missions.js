// ===================== missions: a notice board that depends on the time of day =====================
//   day   -> "Poszukiwani": three masked outlaws roam the streets near the hero; chase them down (Shift) and catch them
//   night -> "Plaga szczurów": squash a configurable number of rats with the existing rat game (68_night.js)
// There is no login in this build. The notice is shown when the player presses "Wejdź do miasta" (see missionOnEnter);
// a real login can call window.CityMissions.onLogin() instead. The "Ogłoszenia" button in the bar reopens the board.
const MCFG={crookCount:3,        // how many outlaws the day mission has (the poster shows three)
  ratGoal:10,                    // rats to squash for the night mission
  spawnMin:26,spawnMax:70,       // outlaws appear this far (m) from the hero, out of sight when possible
  despawn:140,                   // outlaws farther than this (m) are removed from the scene and come back later
  catchDist:1.5,                 // catch distance (m)
  fleeDist:16,                   // outlaws run away from the hero when closer than this (m)
  respawnDelay:2.5,              // seconds before a removed outlaw may reappear
  crookSpeed:5.4,                // m/s: faster than a walk (3.9), slower than a run (8.6)
  stamina:7};                    // seconds of full-speed flight before they tire and slow down
try{const q=new URLSearchParams(location.search);for(const k in MCFG)if(q.has(k)&&isFinite(parseFloat(q.get(k))))MCFG[k]=parseFloat(q.get(k));}catch(e){}

const MIS={entered:false,
  day:{accepted:false,done:false,caught:0},
  night:{accepted:false,done:false,count:0},
  kindSeen:null,hint:0};
let missionModal=false,noticeKind=null,noticeMode='offer';
const kindNow=()=>DN.night>=.5?'night':'day';
const isDaytime=()=>DN.night<.25;     // outlaws exist only in clear daylight

const plRat=n=>n===1?'szczura':(n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14))?'szczury':'szczurów';
const NOTICE={
  day:{title:'Poszukiwani! Gang Szkarłatni Chłopcy',img:'poster',
    text:()=>'Trzech zamaskowanych bandytów grasuje po ulicach Carroburga: okradają kupców i znikają w zaułkach. Straż prosi o pomoc. Wyjdź na ulice, dogoń ich biegiem (Shift) i schwytaj, zbliżając się na odległość ręki. Uważaj – uciekają, gdy tylko Cię zobaczą!',ok:'Przyjmij misję'},
  night:{title:'Plaga szczurów!',img:null,
    text:()=>'Po zmroku z kanałów wylewają się szczury i zagrażają zapasom miasta. Szkarłatna Gwardia potrzebuje każdej pary rąk: wejdź w szczura albo użyj Spacji, by go rozgnieść. Rozgnieć co najmniej '+MCFG.ratGoal+' '+plRat(MCFG.ratGoal)+', a miasto odetchnie.',ok:'Przyjmij misję'}};
const DONE_TEXT={day:'Gratulacje! Wszyscy poszukiwani przestępcy zostali schwytani. Miasto jest bezpieczniejsze!',
  night:'Gratulacje! Plaga szczurów została powstrzymana. Miasto jest bezpieczniejsze!'};

// ---------- the notice window ----------
function openNotice(kind,mode){noticeKind=kind;noticeMode=mode||'offer';const n=NOTICE[kind];missionModal=true;
  const el=$('notice');el.dataset.kind=kind;el.hidden=false;
  const art=$('noticeArt');art.innerHTML='';
  if(mode==='result'){$('noticeTitle').textContent=kind==='day'?'Misja ukończona!':'Misja ukończona!';$('noticeText').textContent=DONE_TEXT[kind];$('noticeImg').hidden=true;
    art.innerHTML='<div class="seal">'+(kind==='day'?'⚔':'🐀')+'</div>';$('noticeOk').textContent='Świetnie!';$('noticeLater').hidden=true;}
  else{$('noticeTitle').textContent=n.title;$('noticeText').textContent=n.text();
    const st=MIS[kind];const img=$('noticeImg');
    if(n.img&&IMG[n.img]){img.src=IMG[n.img];img.alt='List gończy: Gang Szkarłatni Chłopcy – trzech zamaskowanych bandytów';img.hidden=false;}
    else{img.hidden=true;art.innerHTML='<div class="plague"><span>🐀</span><span>🐀</span><span>🐀</span><b>UWAGA!</b></div>';}
    if(st.done){$('noticeText').textContent='Ta misja została już wykonana. Miasto jest bezpieczniejsze – dziękujemy!';$('noticeOk').textContent='Zamknij';$('noticeLater').hidden=true;}
    else if(st.accepted){$('noticeOk').textContent='Wróć do misji';$('noticeLater').hidden=true;}
    else{$('noticeOk').textContent=n.ok;$('noticeLater').hidden=false;$('noticeLater').textContent='Później';}}
  setTimeout(()=>$('noticeOk').focus(),30);}
function closeNotice(){$('notice').hidden=true;missionModal=false;}
function onNoticeOk(){const kind=noticeKind;if(noticeMode==='offer'&&!MIS[kind].done&&!MIS[kind].accepted){MIS[kind].accepted=true;missionStarted(kind);}closeNotice();hudRefresh(true);}

// the hook for entering the game: today the "Wejdź do miasta" button, later a real login
function missionOnEnter(){if(MIS.entered)return;MIS.entered=true;openNotice(kindNow(),'offer');}
window.CityMissions={onLogin:missionOnEnter,config:MCFG,state:MIS};

// ---------- progress panel ----------
let hudKey='';
function hudRefresh(force){const box=$('missionBox');if(!box)return;const k=kindNow();let html='',cls='';
  const d=MIS.day,n=MIS.night;
  if(d.accepted&&(k==='day'||!n.accepted)){
    html=d.done?'<b>✔ Misja ukończona:</b> miasto jest bezpieczniejsze':'<span class="ico">⚔</span> Schwytani przestępcy: <b>'+d.caught+'/'+MCFG.crookCount+'</b>'+(isDaytime()?'':'<small>ukryli się do świtu</small>');cls=d.done?'done':'';}
  else if(n.accepted&&(k==='night'||!d.accepted)){
    html=n.done?'<b>✔ Misja ukończona:</b> plaga powstrzymana':'<span class="ico">🐀</span> Plaga szczurów: <b>'+Math.min(n.count,MCFG.ratGoal)+'/'+MCFG.ratGoal+'</b>'+(DN.night>=.55?'':'<small>czeka do zmroku</small>');cls=n.done?'done':'';}
  const key=html+cls;if(!force&&key===hudKey)return;hudKey=key;box.hidden=!html;box.innerHTML=html;box.className='hud '+cls;}

// ---------- the three outlaws ----------
// Reference: the cosplay photo of the gang: hooded, red face masks, cream gambeson, red-and-black striped breeches.
const CROOK_DEF=[
  {name:'Czerwony Kaptur',hood:0xb3261e,body:0xd9cfb2,cloak:0x2b2224,pants:'stripe',vest:null,weapon:'sword',shield:true,tall:1.04},
  {name:'Biały Kaptur',hood:0xdad2bc,body:0xd9cfb2,cloak:null,pants:'stripe',vest:0x1c1a1a,weapon:'dagger',shield:false,tall:1.0},
  {name:'Zielony Płaszcz',hood:0xb3261e,body:0x6f8f86,cloak:null,pants:0x4a3a30,vest:0x1c1a1a,weapon:'knife',shield:false,tall:.98}];
const crookCache={geo:{},mat:{}};
const cMat=(k,o)=>crookCache.mat[k]||(crookCache.mat[k]=new THREE.MeshToonMaterial(Object.assign({gradientMap:toonRamp},o)));
const cGeo=(k,f)=>crookCache.geo[k]||(crookCache.geo[k]=f());
function cPart(parent,key,geo,mat,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(cGeo(key,geo),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;parent.add(m);return m;}
function makeCrook(i){const def=CROOK_DEF[i],root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.98;root.add(hips);
  const red=cMat('red',{color:0xb3261e}),skin=cMat('skin'+i,{color:i===1?0xe2b996:0xd0a07a}),black=cMat('black',{color:0x1c1a1a}),leather=cMat('leather',{color:0x4a3020}),boot=cMat('boot',{color:0x2e2420}),
    steel=cMat('steel',{color:0x9aa0a4}),body=cMat('body'+i,{color:def.body,side:THREE.DoubleSide}),hood=cMat('hood'+i,{color:def.hood,side:THREE.DoubleSide}),
    pants=def.pants==='stripe'?cMat('stripe',{map:stripeTex}):cMat('pants'+i,{color:def.pants});
  const legs=[];for(const sx of [-1,1]){const th=new THREE.Group();th.position.set(sx*.1,-.04,0);hips.add(th);
    cPart(th,'thigh',()=>new THREE.CylinderGeometry(.115,.09,.5,8),pants,0,-.22,0);const kn=new THREE.Group();kn.position.y=-.46;th.add(kn);
    cPart(kn,'shin',()=>new THREE.CylinderGeometry(.08,.065,.5,8),pants,0,-.24,0);cPart(kn,'boot',()=>new THREE.BoxGeometry(.13,.12,.28),boot,0,-.49,.05);legs.push({th,kn});}
  cPart(hips,'pelvis',()=>new THREE.CylinderGeometry(.2,.21,.2,10),pants,0,0,0);
  const torso=new THREE.Group();torso.position.y=.06;hips.add(torso);
  cPart(torso,'chest'+i,()=>new THREE.CylinderGeometry(.22,.2,.62,12),body,0,.3,0);
  cPart(torso,'quilt',()=>new THREE.TorusGeometry(.215,.012,4,14),cMat('quilt',{color:0xa89f86}),0,.42,0,Math.PI/2);cPart(torso,'quilt',()=>new THREE.TorusGeometry(.215,.012,4,14),cMat('quilt',{color:0xa89f86}),0,.24,0,Math.PI/2);
  if(def.vest)cPart(torso,'vest',()=>new THREE.CylinderGeometry(.232,.215,.5,12,1,true,.5,Math.PI*1.4),cMat('vest'+i,{color:def.vest,side:THREE.DoubleSide}),0,.32,0,0,Math.PI*.15,0);
  cPart(torso,'belt',()=>new THREE.TorusGeometry(.205,.03,5,14),black,0,.02,0,Math.PI/2);cPart(torso,'buckle',()=>new THREE.BoxGeometry(.06,.06,.03),cMat('brass',{color:0xb8953c}),0,.02,.21);
  cPart(torso,'pouch',()=>new THREE.BoxGeometry(.1,.12,.06),leather,.18,-.06,.1);
  if(def.cloak)cPart(torso,'cloak',()=>new THREE.CylinderGeometry(.18,.34,1.05,10,1,true,Math.PI*.68,Math.PI*1.1),cMat('cloak',{color:def.cloak,side:THREE.DoubleSide}),0,-.1,-.07,.08,0,0);
  // the cowl draped over the shoulders (hood colour) and the head: face visible only as a band of skin between hood and mask
  cPart(torso,'cowl',()=>new THREE.CylinderGeometry(.13,.29,.3,12,1,true,Math.PI/2+1.0,Math.PI*2-2.0),hood,0,.62,-.02);   // the collar around the neck: open at the front
  const head=new THREE.Group();head.position.y=.7;torso.add(head);head.scale.setScalar(1.18);
  cPart(head,'skull',()=>{const g=new THREE.SphereGeometry(.105,14,12);g.scale(.95,1.1,1.02);return g;},skin,0,.09,0);
  cPart(head,'mask',()=>new THREE.CylinderGeometry(.112,.1,.13,12,1,true,-Math.PI*.62,Math.PI*1.24),red,0,.02,0.0).material.side=THREE.DoubleSide;
  cPart(head,'maskN',()=>new THREE.ConeGeometry(.045,.07,4),red,0,.07,.1,Math.PI/2);
  // the hood cap is open at the front (phi range) so the face shows between hood and mask
  cPart(head,'hoodCap',()=>{const g=new THREE.SphereGeometry(.135,16,10,Math.PI/2+.75,Math.PI*2-1.5,0,Math.PI*.7);g.scale(1,1.12,1.1);return g;},hood,0,.115,-.015);
  
  if(i!==1)cPart(head,'tip',()=>new THREE.ConeGeometry(.07,.28,6),hood,0,.26,-.07,-.55);else cPart(head,'drape',()=>new THREE.BoxGeometry(.3,.34,.05),hood,0,.0,-.12,.08);
  for(const sx of [-1,1])cPart(head,'eye',()=>new THREE.SphereGeometry(.016,6,5),black,sx*.04,.115,.092);
  cPart(head,'brows',()=>new THREE.BoxGeometry(.11,.012,.02),black,0,.138,.098);
  // arms: sleeves (body colour), skin hands; weapons are rigid children of the hands
  const arms=[];for(const sx of [-1,1]){const sh=new THREE.Group();sh.position.set(sx*.25,.54,0);torso.add(sh);
    cPart(sh,'shoulder',()=>new THREE.SphereGeometry(.08,8,6),body,0,0,0);cPart(sh,'upper'+i,()=>new THREE.CylinderGeometry(.075,.065,.32,8),body,0,-.16,0);
    const el=new THREE.Group();el.position.y=-.31;sh.add(el);cPart(el,'fore'+i,()=>new THREE.CylinderGeometry(.062,.052,.3,8),body,0,-.15,0);cPart(el,'hand',()=>new THREE.SphereGeometry(.052,8,6),skin,0,-.33,0);arms.push({sh,el,sx});}
  const hand=arms[1].el;const blade=(L,w)=>{cPart(hand,'blade'+L,()=>new THREE.BoxGeometry(w,L,.012),steel,0,-.33-L/2-.02,.05);cPart(hand,'guard'+L,()=>new THREE.BoxGeometry(.12,.025,.03),leather,0,-.35,.05);};
  if(def.weapon==='sword')blade(.55,.055);else if(def.weapon==='dagger')blade(.28,.04);else blade(.24,.035);
  if(def.shield){cPart(arms[0].el,'shield',()=>new THREE.CylinderGeometry(.25,.25,.04,16),cMat('shield',{color:0x8a8e90}),-.12,-.18,.12,Math.PI/2,0,.1);cPart(arms[0].el,'umbo',()=>new THREE.SphereGeometry(.06,8,6),steel,-.12,-.18,.15);}
  // gang marker: a small bobbing red diamond so the outlaws are easy to pick out from the townsfolk
  const mk=new THREE.Mesh(cGeo('marker',()=>new THREE.OctahedronGeometry(.13,0)),cMat('marker',{color:0xe03a2a}));mk.position.set(0,2.55,0);mk.scale.y=1.5;root.add(mk);
  root.scale.setScalar(def.tall);hips.rotation.order='YXZ';
  return {root,hips,torso,head,legs,arms,mk,spd:0,phase:Math.random()*6};}
function animCrook(c,dt,speed,t){c.spd+=(speed-c.spd)*Math.min(1,dt*9);const v=c.spd,w=clamp(v/5,0,1),run=clamp((v-2.5)/3,0,1);c.phase+=dt*v*Math.PI/1.7;const ph=c.phase,s=Math.sin(ph),co=Math.cos(ph);
  c.legs[0].th.rotation.x=-s*(.35+.4*run)*w;c.legs[1].th.rotation.x=s*(.35+.4*run)*w;c.legs[0].kn.rotation.x=(.05+.2*run)*w+Math.max(0,co)*(.6+.8*run)*w;c.legs[1].kn.rotation.x=(.05+.2*run)*w+Math.max(0,-co)*(.6+.8*run)*w;
  c.hips.position.y=.98-Math.abs(s)*(.03+.04*run)*w;c.torso.rotation.x=(.06+.28*run)*w+Math.sin(t*1.7+c.phase)*.01*(1-w);c.torso.rotation.y=s*.12*w;c.head.rotation.x=-c.torso.rotation.x*.8+(1-w)*.12;
  c.arms[0].sh.rotation.x=s*(.5+.4*run)*w-.15*(1-w);c.arms[1].sh.rotation.x=-s*(.5+.4*run)*w-.3+ (1-w)*.1;c.arms[0].el.rotation.x=-.3-run*.5;c.arms[1].el.rotation.x=-.55-run*.6;
  c.arms[0].sh.rotation.z=-.08;c.arms[1].sh.rotation.z=.12;c.mk.position.y=2.55+Math.sin(t*3+c.phase)*.08;c.mk.rotation.y=t*1.8;}
function disposeCrookAssets(){for(const k in crookCache.geo)crookCache.geo[k].dispose();for(const k in crookCache.mat)crookCache.mat[k].dispose();crookCache.geo={};crookCache.mat={};}

// ---------- the day mission: outlaws near the hero ----------
const SLOTS=[];                 // exactly one slot per outlaw: no duplicates are possible
const MISD={rand:rnd(90210),districts:{}};
function districtName(x,z){const px=toPx(x),py=toPy(z);let best=null,bd=1e9;for(const [n,dx,dy] of D.districts){const d=Math.hypot(px-dx,py-dy);if(d<bd){bd=d;best=n;}}return best;}
function missionStarted(kind){if(kind==='day'){if(!SLOTS.length)for(let i=0;i<MCFG.crookCount;i++)SLOTS.push({id:i,name:CROOK_DEF[i%CROOK_DEF.length].name,def:i%CROOK_DEF.length,caught:false,c:null,x:0,z:0,h:0,v:0,t:0,pause:0,tired:0,wait:0,fleeT:0});}
  else{MIS.night.count=0;}}
function pickCrookSpawn(p){const R=MISD.rand,cp=camera.position,fw=new THREE.Vector3();camera.getWorldDirection(fw);
  for(let tries=0;tries<45;tries++){const a=R()*6.283,d=MCFG.spawnMin+R()*(MCFG.spawnMax-MCFG.spawnMin),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(cell(x,z)!==0||!standOk(x,z,.55))continue;const [dz,pl]=zoneAt(x,z);if(dz===DZ.RURAL||pl===PL.PARK||pl===PL.QUAY&&R()<.5)continue;if(exAt(x,z)===1&&R()<.6)continue;
    if(SLOTS.some(s=>s.c&&Math.hypot(s.x-x,s.z-z)<6))continue;
    // prefer places out of the hero's view; after many tries accept a visible one that is far enough
    const vx=x-cp.x,vz=z-cp.z,vl=Math.hypot(vx,vz)||1,vis=(vx*fw.x+vz*fw.z)/vl>.5;if(vis&&tries<30&&d<MCFG.spawnMax*.8)continue;
    return [x,z];}return null;}
function spawnCrook(s,p){const at=pickCrookSpawn(p);if(!at)return false;const c=makeCrook(s.def);s.c=c;s.x=at[0];s.z=at[1];s.h=MISD.rand()*6.283;s.v=0;s.t=0;s.pause=0;s.tired=0;s.fleeT=0;
  c.root.position.set(s.x,groundH(s.x,s.z),s.z);c.root.rotation.y=s.h;scene.add(c.root);const dn=districtName(s.x,s.z);MISD.districts[dn]=(MISD.districts[dn]||0)+1;DSTATS.crookSpawns=(DSTATS.crookSpawns||0)+1;return true;}
function removeCrook(s){if(!s.c)return;scene.remove(s.c.root);s.c=null;s.wait=MCFG.respawnDelay;}   // geometry and materials are shared (crookCache) so nothing is left to leak
function catchSound(){if(!audioOn())return;ensureAudio();const c=audioCtx;if(!c)return;if(c.state==='suspended')c.resume();const t=c.currentTime,g=c.createGain();g.gain.value=.35;g.connect(c.destination);
  for(const [f,d] of [[392,0],[523,.09],[659,.18]]){const o=c.createOscillator();o.type='square';o.frequency.value=f;const og=c.createGain();og.gain.setValueAtTime(.0001,t+d);og.gain.exponentialRampToValueAtTime(.5,t+d+.02);og.gain.exponentialRampToValueAtTime(.0001,t+d+.14);o.connect(og).connect(g);o.start(t+d);o.stop(t+d+.16);}}
function crookWander(s,dt,p,t){ // the same idea as the rats' scurry: bursts along the street, swerving around walls, fleeing from the hero
  const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz);s.t-=dt;if(s.tired>0)s.tired-=dt*.5;
  let speed=1.9,fleeing=d<MCFG.fleeDist;
  if(fleeing){s.fleeT+=dt;if(s.fleeT<MCFG.stamina){speed=MCFG.crookSpeed;}else{speed=MCFG.crookSpeed*.62;}   // tired after a long chase: catchable on foot
    const away=Math.atan2(-dx,-dz);let dh=away-s.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));s.h+=clamp(dh,-4*dt,4*dt);}
  else{s.fleeT=Math.max(0,s.fleeT-dt*2);if(s.pause>0){s.pause-=dt;speed=0;}else if(s.t<=0){s.t=1.5+MISD.rand()*3;if(MISD.rand()<.25)s.pause=.8+MISD.rand()*1.8;s.turn=(MISD.rand()-.5)*1.6;}s.h+=(s.turn||0)*dt*.5;}
  let ax=Math.sin(s.h),az=Math.cos(s.h);
  if(!ratFreeAhead(s.x,s.z,ax,az,1.1)){let ok=false;for(const da of [.6,-.6,1.2,-1.2,1.9,-1.9,2.6]){const nh=s.h+da;if(ratFreeAhead(s.x,s.z,Math.sin(nh),Math.cos(nh),1.1)){s.h=nh;ok=true;break;}}if(!ok)speed=0;ax=Math.sin(s.h);az=Math.cos(s.h);}
  s.v+=(speed-s.v)*Math.min(1,dt*8);const nx=s.x+ax*s.v*dt,nz=s.z+az*s.v*dt;if(cell(nx,nz)===0){s.x=nx;s.z=nz;}else s.v*=.3;
  const c=s.c;c.root.position.set(s.x,groundH(s.x,s.z),s.z);let dy=s.h-c.root.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));c.root.rotation.y+=dy*Math.min(1,dt*9);animCrook(c,dt,s.v,t);return d;}
function crookCaught(s){s.caught=true;removeCrook(s);MIS.day.caught++;catchSound();hudRefresh(true);
  if(MIS.day.caught>=MCFG.crookCount){MIS.day.done=true;for(const q of SLOTS)removeCrook(q);disposeCrookAssets();hudRefresh(true);setTimeout(()=>openNotice('day','result'),650);}
  else toast('Schwytany: '+s.name+' ('+MIS.day.caught+'/'+MCFG.crookCount+')');}
function updateCrooks(dt,p,t){const m=MIS.day,active=m.accepted&&!m.done&&isDaytime()&&!missionModal;
  if(!(m.accepted&&!m.done&&isDaytime())){for(const s of SLOTS)if(s.c)removeCrook(s);return;}    // night, or the mission is over: nothing stays in the scene
  for(const s of SLOTS){if(s.caught)continue;
    if(!s.c){s.wait-=dt;if(s.wait<=0&&!riding){if(!spawnCrook(s,p))s.wait=.7;}continue;}
    const d=crookWander(s,dt,p,t);
    if(d>MCFG.despawn){removeCrook(s);continue;}
    if(d<MCFG.catchDist&&Math.abs(groundH(s.x,s.z)-p.y)<1.2&&!riding)crookCaught(s);}}

// ---------- the night mission: hooks into the rat game ----------
function missionRatSquashed(){const n=MIS.night;if(!n.accepted||n.done)return;n.count++;hudRefresh(true);
  if(n.count>=MCFG.ratGoal){n.done=true;hudRefresh(true);setTimeout(()=>openNotice('night','result'),700);}}

// ---------- glue ----------
function updateMissions(dt,p,t){updateCrooks(dt,p,t);
  const k=kindNow();if(MIS.kindSeen&&k!==MIS.kindSeen&&MIS.entered){const st=MIS[k];if(!st.accepted&&!st.done){toast('Nowe ogłoszenie na tablicy! Przycisk „Ogłoszenia”');const b=$('noticeBtn');if(b)b.classList.add('pulse');}}
  MIS.kindSeen=k;MIS.hint-=dt;if(MIS.hint<=0){MIS.hint=.4;hudRefresh(false);}}
function drawMiniCrooks(ctx,px,py){ctx.fillStyle='#e03a2a';ctx.strokeStyle='#fff';ctx.lineWidth=1.5;
  for(const s of SLOTS){if(!s.c)continue;const dx=(toPx(s.x)-px)*2.5,dy=(toPy(s.z)-py)*2.5;if(Math.hypot(dx,dy)>140)continue;ctx.beginPath();ctx.arc(dx,dy,4.5,0,7);ctx.fill();ctx.stroke();}}
function buildMissions(){$('noticeOk').onclick=onNoticeOk;$('noticeLater').onclick=closeNotice;
  $('noticeBtn').onclick=()=>{$('noticeBtn').classList.remove('pulse');openNotice(kindNow(),'offer');};
  addEventListener('keydown',e=>{if(missionModal&&(e.code==='Escape'||e.code==='Enter')){e.preventDefault();e.stopPropagation();if(e.code==='Enter')onNoticeOk();else closeNotice();}},true);
  window.__mis={make:makeCrook,anim:animCrook,slots:SLOTS,state:MIS,cfg:MCFG,districts:MISD.districts};}
