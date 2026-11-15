// ===================== Scarlet Guard landsknecht: model, procedural animation, two-bone arm IK =====================
const stripeTex=texFrom((()=>{const c=mkCanvas(128,64),g=c.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?'#151212':'#8e1d18';g.fillRect(i*16,0,16,64);}
  for(let i=0;i<8;i+=2){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(i*16+3,0,3,64);}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,128,4);g.fillRect(0,60,128,4);return c;})(),true);
const doubletTex=texFrom((()=>{const c=mkCanvas(128,128),g=c.getContext('2d');g.fillStyle='#8a1c17';g.fillRect(0,0,128,128);
  for(let x=4;x<128;x+=16)for(let y=10;y<128;y+=30){g.fillStyle='#1a1414';g.fillRect(x,y,4,18);}g.fillStyle='rgba(0,0,0,.2)';for(let x=0;x<128;x+=4)g.fillRect(x,0,1,128);return c;})(),true);
const gmat={
  stripe:new THREE.MeshLambertMaterial({map:stripeTex}),doublet:new THREE.MeshLambertMaterial({map:doubletTex}),red:new THREE.MeshLambertMaterial({color:0x8c1d18}),
  black:new THREE.MeshLambertMaterial({color:0x1a1716}),leather:new THREE.MeshLambertMaterial({color:0x4a3020}),boot:new THREE.MeshPhongMaterial({color:0x181514,shininess:20,specular:0x222222}),
  steel:new THREE.MeshPhongMaterial({color:0x83888e,specular:0x9a9a9a,shininess:60}),dsteel:new THREE.MeshPhongMaterial({color:0x5d6166,specular:0x777777,shininess:40}),
  gold:new THREE.MeshPhongMaterial({color:0xa8843a,specular:0xffe0a0,shininess:60}),skin:new THREE.MeshLambertMaterial({color:0xc99a7a}),
  beard:new THREE.MeshLambertMaterial({color:0x3e2a1c}),hose:new THREE.MeshLambertMaterial({color:0x7a1a16}),grip:new THREE.MeshLambertMaterial({color:0x8a1a14})};
function lathe(pts,mat,seg=12,phiS=0,phiL=Math.PI*2){const v=pts.map(([r,y])=>new THREE.Vector2(r,y));const g=new THREE.LatheGeometry(v,seg,phiS,phiL);const m=new THREE.Mesh(g,mat);m.castShadow=true;return m;}
function gm(geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;return m;}
function makeSword(){const s=new THREE.Group();
  s.add(gm(new THREE.CylinderGeometry(.021,.024,.34,8),gmat.grip,0,0,0));
  for(const y of [-.15,.0,.15])s.add(gm(new THREE.CylinderGeometry(.026,.026,.02,8),gmat.gold,0,y,0));
  s.add(gm(new THREE.SphereGeometry(.042,10,8),gmat.gold,0,-.2,0));
  const guard=gm(new THREE.BoxGeometry(.46,.03,.035),gmat.dsteel,0,.185,0);s.add(guard);
  for(const sx of [-1,1]){const e=gm(new THREE.SphereGeometry(.022,6,5),gmat.gold,sx*.235,.17,0);s.add(e);}
  s.add(gm(new THREE.CylinderGeometry(.02,.02,.13,8),gmat.leather,0,.265,0));
  s.add(gm(new THREE.BoxGeometry(.13,.02,.02),gmat.dsteel,0,.345,0));
  const bl=new THREE.BoxGeometry(.052,1.02,.008,1,4,1);const p=bl.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1-(y+.51)*.35));}bl.computeVertexNormals();
  s.add(gm(bl,gmat.steel,0,.87,0));const tip=new THREE.ConeGeometry(.024,.1,4);tip.scale(1,1,.25);s.add(gm(tip,gmat.steel,0,1.43,0));
  s.add(gm(new THREE.BoxGeometry(.012,.9,.009),gmat.dsteel,0,.85,.002));
  return s;}
function makeGuard(variant='player'){
  const root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.98;root.add(hips);
  hips.add(lathe([[.15,-.1],[.19,-.02],[.2,.06],[.17,.12]],gmat.stripe,14));
  const legs=[];
  for(const sx of [-1,1]){const th=new THREE.Group();th.position.set(sx*.1,-.04,0);hips.add(th);
    th.add(lathe([[.062,-.47],[.085,-.42],[.122,-.32],[.134,-.2],[.128,-.08],[.105,.02]],gmat.stripe,12));
    const kn=new THREE.Group();kn.position.y=-.46;th.add(kn);
    kn.add(gm(new THREE.CylinderGeometry(.058,.05,.22,8),gmat.hose,0,-.08,0));
    const bootM=variant==='player'||sx>0?gmat.boot:gmat.leather;
    kn.add(gm(new THREE.CylinderGeometry(.072,.064,.3,10),bootM,0,-.31,0));kn.add(gm(new THREE.CylinderGeometry(.082,.074,.05,10),bootM,0,-.16,0));
    const ft=gm(new THREE.BoxGeometry(.1,.07,.25),bootM,0,-.47,.05);kn.add(ft);legs.push({th,kn});}
  const torso=new THREE.Group();torso.position.y=.06;hips.add(torso);
  torso.add(lathe([[.165,0],[.17,.12],[.198,.32],[.205,.44],[.15,.55],[.07,.6]],gmat.doublet,14));
  torso.add(lathe([[.176,.1],[.205,.22],[.228,.34],[.22,.46],[.165,.545]],gmat.steel,16,-Math.PI/2,Math.PI));
  torso.add(lathe([[.2,-.06],[.205,.02],[.19,.1]],gmat.dsteel,14,-Math.PI/2,Math.PI));
  if(variant!=='player'||true){const ridge=gm(new THREE.BoxGeometry(.012,.4,.03),gmat.dsteel,0,.33,.215);ridge.rotation.x=-.12;torso.add(ridge);}
  for(const sx of [-1,1]){const strap=gm(new THREE.BoxGeometry(.04,.3,.012),gmat.leather,sx*.1,.46,-.05);strap.rotation.x=.25;torso.add(strap);}
  const belt=gm(new THREE.TorusGeometry(.19,.018,6,20),gmat.leather,0,.02,0);belt.rotation.x=Math.PI/2;torso.add(belt);
  torso.add(gm(new THREE.BoxGeometry(.09,.11,.05),gmat.leather,.17,-.03,.06),gm(new THREE.BoxGeometry(.08,.1,.05),gmat.leather,-.16,-.03,.08));
  const dag=gm(new THREE.CylinderGeometry(.012,.012,.3,6),gmat.dsteel,-.19,-.1,-.08);dag.rotation.z=.25;torso.add(dag);
  torso.add(gm(new THREE.CylinderGeometry(.075,.088,.09,12),gmat.steel,0,.6,0));
  // head
  const head=new THREE.Group();head.position.y=.66;torso.add(head);
  const skull=gm(new THREE.SphereGeometry(.105,14,12),gmat.skin,0,.09,0);skull.scale.set(.95,1.12,1.02);head.add(skull);
  const beard=gm(new THREE.SphereGeometry(.098,12,8,0,Math.PI*2,Math.PI*.52,Math.PI*.4),gmat.beard,0,.075,.01);beard.scale.set(1,1.15,1.08);head.add(beard);
  head.add(gm(new THREE.BoxGeometry(.025,.045,.03),gmat.skin,0,.09,.105));
  for(const sx of [-1,1])head.add(gm(new THREE.SphereGeometry(.012,6,5),gmat.black,sx*.036,.115,.092));
  head.add(gm(new THREE.BoxGeometry(.06,.012,.012),gmat.beard,0,.064,.1));
  if(variant==='player'||variant==='bonnet'){ // floppy red bonnet over a coif
    const cap=gm(new THREE.SphereGeometry(.16,14,10),gmat.red,.02,.2,-.01);cap.scale.set(1.18,.52,1.12);cap.rotation.z=.18;head.add(cap);
    const roll=gm(new THREE.TorusGeometry(.12,.052,8,16),new THREE.MeshLambertMaterial({color:0x6e1612}),.0,.17,0);roll.rotation.x=Math.PI/2;roll.rotation.y=.2;head.add(roll);
    for(let i=0;i<5;i++){const f=gm(new THREE.SphereGeometry(.055,8,6),gmat.red,Math.cos(i*1.3)*.12,.22+Math.sin(i)*.02,Math.sin(i*1.3)*.11);f.scale.set(1,.6,1);head.add(f);}
    const pl=gm(new THREE.ConeGeometry(.02,.32,5),new THREE.MeshLambertMaterial({color:0xe2d8c4}),.16,.3,-.08);pl.rotation.z=-.9;pl.rotation.x=-.3;head.add(pl);}
  else{ // sallet
    const hel=gm(new THREE.SphereGeometry(.13,14,10,0,Math.PI*2,0,Math.PI*.55),gmat.steel,0,.12,-.01);hel.scale.set(1,1.05,1.12);head.add(hel);
    const brim=lathe([[.13,0],[.165,-.06]],gmat.steel,16);brim.position.set(0,.13,-.01);head.add(brim);
    const tail=gm(new THREE.BoxGeometry(.18,.02,.14),gmat.steel,0,.08,-.13);tail.rotation.x=-.4;head.add(tail);}
  // arms
  const arms=[];
  for(const sx of [-1,1]){const sh=new THREE.Group();sh.position.set(sx*.225,.5,0);torso.add(sh);
    sh.add(gm(new THREE.SphereGeometry(.075,10,8),gmat.steel,0,0,0));
    const up=new THREE.Group();sh.add(up);up.add(lathe([[.05,-.3],[.072,-.24],[.088,-.14],[.08,-.04],[.065,.02]],gmat.stripe,10));
    const el=new THREE.Group();el.position.y=-.29;up.add(el);
    el.add(gm(new THREE.SphereGeometry(.05,8,6),gmat.dsteel,0,0,0));
    el.add(gm(new THREE.CylinderGeometry(.05,.044,.25,10),gmat.steel,0,-.13,0));
    const hand=gm(new THREE.BoxGeometry(.075,.09,.085),gmat.dsteel,0,-.29,0);el.add(hand);
    arms.push({sh,up,el,side:sx});}
  const sword=makeSword();torso.add(sword);
  head.scale.setScalar(1.24);sword.scale.set(1.25,1.08,1.25);for(const a of arms)a.sh.children[0].scale.setScalar(1.25);for(const l of legs)l.kn.scale.set(1.15,1,1.15);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
  return {root,hips,torso,head,legs,arms,sword,phase:Math.random()*6,spd:0,idleT:0,idleW:variant==='player'?0:1,lean:0,t:Math.random()*10};
}
// analytic two-bone IK in torso space
const _q=new THREE.Quaternion(),_qi=new THREE.Quaternion(),DOWN=new THREE.Vector3(0,-1,0);
function armIK(arm,target,pole,a=.29,b=.30){
  const S0=arm.sh.position,d=new THREE.Vector3().subVectors(target,S0);let L=d.length();L=clamp(L,Math.abs(a-b)+.01,a+b-.005);d.normalize();
  const ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);
  const pp=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  const E=d.clone().multiplyScalar(a*ca).add(pp.multiplyScalar(a*sa));
  _q.setFromUnitVectors(DOWN,E.clone().normalize());arm.up.quaternion.copy(_q);
  const T=new THREE.Vector3().subVectors(target,S0).sub(E).normalize();_qi.copy(_q).invert();T.applyQuaternion(_qi);
  arm.el.quaternion.setFromUnitVectors(DOWN,T);}
const SW_CARRY_POS=new THREE.Vector3(.16,.38,.17),SW_CARRY_Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.82,0.12,-0.18,'YXZ'));
const SW_PLANT_POS=new THREE.Vector3(.0,.52,.36),SW_PLANT_Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI-.06,0,0));
const _p=new THREE.Vector3(),_sq=new THREE.Quaternion();
function animGuard(G,dt,speed,turn){
  G.t+=dt;const t=G.t;G.spd+=(speed-G.spd)*Math.min(1,dt*8);const v=G.spd;
  const walkW=clamp(v/4.2,0,1),runW=clamp((v-4.4)/4.4,0,1);
  if(v<.25)G.idleT+=dt;else G.idleT=0;
  const idleTarget=G.idleT>.7?1:0;G.idleW+=(idleTarget-G.idleW)*Math.min(1,dt*(idleTarget?2.2:7));const iw=smooth(clamp(G.idleW,0,1));
  const stride=lerp(1.35,2.3,runW);G.phase+=dt*v*Math.PI/stride;const ph=G.phase;
  const A=lerp(.42,.75,runW)*walkW,Kb=lerp(.05,.25,runW)*walkW,Kn=lerp(.65,1.35,runW)*walkW;
  const sL=Math.sin(ph),cL=Math.cos(ph);
  G.legs[0].th.rotation.x=-sL*A-runW*.1;G.legs[1].th.rotation.x=sL*A-runW*.1;
  G.legs[0].kn.rotation.x=Kb+Kn*Math.max(0,cL);G.legs[1].kn.rotation.x=Kb+Kn*Math.max(0,-cL);
  const breathe=Math.sin(t*1.7)*(1-walkW);
  G.hips.position.y=.98-Math.abs(sL)*lerp(.035,.07,runW)*walkW+Math.abs(cL)*runW*.04-iw*.01;
  G.hips.position.x=Math.sin(t*.55)*.015*(1-walkW);
  G.lean+=(clamp(-turn*.06*walkW,-.22,.22)-G.lean)*Math.min(1,dt*6);G.hips.rotation.z=G.lean;
  G.torso.rotation.x=lerp(.03,.22,runW)*walkW+breathe*.012;G.torso.rotation.y=Math.sin(ph)*.1*walkW+G.lean*.4;
  G.head.rotation.x=-G.torso.rotation.x*.8;G.head.rotation.y=-G.torso.rotation.y*.7+Math.sin(t*.4)*.25*(1-walkW)*(G.look||0);
  // weapon: shoulder carry <-> planted point-down; bob with the steps
  _p.copy(SW_CARRY_POS);_p.y+=Math.abs(cL)*.02*walkW+runW*.03;_p.z+=runW*.04;_sq.copy(SW_CARRY_Q);
  if(runW>0)_sq.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25*runW+Math.sin(ph*2)*.04*runW,0,0)));
  G.sword.position.lerpVectors(_p,SW_PLANT_POS,iw);G.sword.quaternion.copy(_sq).slerp(SW_PLANT_Q,iw);
  const sw=G.sword;const grip=new THREE.Vector3(0,.07,0).applyQuaternion(sw.quaternion).add(sw.position);
  const pommel=new THREE.Vector3(0,-.12,0).applyQuaternion(sw.quaternion).add(sw.position);
  const R=G.arms[1],Lf=G.arms[0];
  const swing=-sL*.24*walkW*(1-iw);
  const leftFree=new THREE.Vector3(-.27,.03+Math.abs(swing)*.15,.06+swing+runW*.08);
  const leftT=leftFree.lerp(pommel,iw);
  // stepped in it: balance on the left leg and shake the right boot clean
  if(G.shake>0){G.shake-=dt;const k=smooth(clamp(Math.min(G.shake,2.6-G.shake)*3.5,0,1)),w=Math.sin(t*34);
    G.legs[1].th.rotation.x=lerp(G.legs[1].th.rotation.x,-.95+w*.22,k);G.legs[1].kn.rotation.x=lerp(G.legs[1].kn.rotation.x,1.25+Math.sin(t*34+1.2)*.55,k);G.legs[1].th.rotation.z=-.22*k;
    G.legs[0].th.rotation.x=lerp(G.legs[0].th.rotation.x,.05,k);G.legs[0].kn.rotation.x=lerp(G.legs[0].kn.rotation.x,.12,k);
    G.hips.rotation.z=.1*k+w*.015*k;G.hips.position.y-=.02*k;G.torso.rotation.x=lerp(G.torso.rotation.x,.3,k);G.torso.rotation.z=-.08*k;G.head.rotation.x=.5*k;G.head.rotation.y=-.35*k;
    leftT.lerp(new THREE.Vector3(-.5,.42+w*.03,.12),k);}
  else{G.legs[1].th.rotation.z=0;G.torso.rotation.z=0;}
  armIK(R,grip,new THREE.Vector3(1,-.7,-.4));
  armIK(Lf,leftT,new THREE.Vector3(lerp(-.25,-1,iw),-.1,lerp(-1,-.3,iw)));}

// ---------- NPC guards at the gates and the Scarlet Guard quarters ----------
const npcs=[];
function buildNPCs(){for(const [kind,x,z,yaw] of npcSpots){const free=nearestFree(toPx(x),toPy(z),4);if(!free)continue;const G=makeGuard(npcs.length%3===0?'bonnet':'sallet');
  G.root.position.set(toX(free[0]),0,toZ(free[1]));G.root.position.y=groundH(G.root.position.x,G.root.position.z);G.root.rotation.y=yaw;G.look=1;scene.add(G.root);npcs.push(G);
  solidCircle(G.root.position.x,G.root.position.z,.45,G.root.position.y+1.8,5);}}
function updateNPCs(dt,p){for(const G of npcs){const d=Math.hypot(G.root.position.x-p.x,G.root.position.z-p.z);G.root.visible=d<140;if(d<90)animGuard(G,dt,0,0);}}

// ---------- ladies of the house by "Dom Uciech Zwinnej Elizy" ----------
const ladies=[];
function makeLady(i){const r=rnd(500+i*17);const DRESS=[0x8a1f2a,0x2f5a44,0xa8782a,0x5a3a6a,0x7a2a4a,0x2a4a6a],HAIR=[0x2a1a12,0x8a4a1e,0xc9a24a,0x4a2a1a,0xa03a1a];
  const dress=new THREE.MeshLambertMaterial({color:DRESS[i%DRESS.length]}),trim=new THREE.MeshLambertMaterial({color:0xe6dcc6}),hair=new THREE.MeshLambertMaterial({color:HAIR[(i*3)%HAIR.length]}),
    lace=new THREE.MeshLambertMaterial({color:0x1c1616});
  const root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.98;root.add(hips);
  hips.add(lathe([[.5,-.96],[.52,-.9],[.4,-.5],[.25,-.1],[.19,.06]],dress,14));const hem=lathe([[.53,-.97],[.55,-.9],[.52,-.86]],trim,14);hips.add(hem);
  const over=lathe([[.42,-.55],[.3,-.2],[.22,.02]],new THREE.MeshLambertMaterial({color:new THREE.Color(DRESS[i%DRESS.length]).multiplyScalar(.7)}),14,-.9,1.8);over.rotation.y=Math.PI/2+.45;hips.add(over);
  const torso=new THREE.Group();torso.position.y=.04;hips.add(torso);
  torso.add(lathe([[.17,0],[.15,.14],[.19,.34],[.2,.42],[.1,.5]],dress,14));torso.add(lathe([[.175,.02],[.158,.14],[.185,.3]],lace,14,-.7,1.4));
  const bust=gm(new THREE.SphereGeometry(.2,12,8,0,Math.PI*2,0,Math.PI*.42),trim,0,.3,0);bust.scale.set(1,.6,.9);torso.add(bust);
  torso.add(gm(new THREE.CylinderGeometry(.05,.07,.12,8),gmat.skin,0,.54,0));const chest=gm(new THREE.SphereGeometry(.15,10,6,0,Math.PI*2,0,Math.PI*.5),gmat.skin,0,.42,.01);chest.scale.set(1.1,.4,.8);torso.add(chest);
  const head=new THREE.Group();head.position.y=.6;torso.add(head);
  const sk=gm(new THREE.SphereGeometry(.105,14,12),gmat.skin,0,.1,0);sk.scale.set(.95,1.12,1);head.add(sk);
  const h1=gm(new THREE.SphereGeometry(.125,12,10,0,Math.PI*2,0,Math.PI*.62),hair,0,.12,-.02);h1.scale.set(1,1.1,1.1);head.add(h1);
  if(i%3===0){head.add(gm(new THREE.SphereGeometry(.09,10,8),hair,0,.26,-.06));}else if(i%3===1){const b=gm(new THREE.CylinderGeometry(.07,.03,.5,8),hair,.0,-.12,-.13);b.rotation.x=.2;head.add(b);}
  else{for(const sx of [-1,1])head.add(gm(new THREE.SphereGeometry(.07,8,6),hair,sx*.12,.02,-.02));}
  for(const sx of [-1,1])head.add(gm(new THREE.SphereGeometry(.012,6,5),gmat.black,sx*.036,.115,.094));
  head.add(gm(new THREE.BoxGeometry(.05,.014,.012),new THREE.MeshLambertMaterial({color:0x9a2a2a}),0,.06,.1));
  if(i%2===0){const fl=gm(new THREE.OctahedronGeometry(.045,0),new THREE.MeshLambertMaterial({color:0xb8302a}),.1,.2,.04);head.add(fl);}
  const arms=[];for(const sx of [-1,1]){const sh=new THREE.Group();sh.position.set(sx*.2,.44,0);torso.add(sh);
    sh.add(gm(new THREE.SphereGeometry(.085,10,8),trim,0,-.02,0));const up=gm(new THREE.CylinderGeometry(.04,.036,.28,8),gmat.skin,0,-.16,0);sh.add(up);
    const el=new THREE.Group();el.position.y=-.3;sh.add(el);el.add(gm(new THREE.CylinderGeometry(.034,.03,.26,8),gmat.skin,0,-.13,0));el.add(gm(new THREE.SphereGeometry(.04,8,6),gmat.skin,0,-.28,0));arms.push({sh,el,sx});}
  if(i%2){const fan=gm(new THREE.CircleGeometry(.16,8,0,Math.PI),new THREE.MeshLambertMaterial({color:0xd8c9a0,side:THREE.DoubleSide}),0,-.34,.02);arms[1].el.add(fan);}
  head.scale.setScalar(1.2);root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return {root,hips,torso,head,arms,ph:r()*6,pose:i%3,baseYaw:0};}
function buildLadies(){const L=D.landmarks.find(q=>q[0]===59);if(!L)return;const c=L.signAt||[toX(L[3]),toZ(L[4])];const R=rnd(59);let n=0;
  for(let tries=0;tries<200&&n<6;tries++){const a=R()*6.283,d=1.8+R()*7.5,x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;
    if(cell(x,z)!==0||ladies.some(q=>Math.hypot(q.root.position.x-x,q.root.position.z-z)<1.7))continue;
    let ok=true;for(const [dx,dz] of [[.6,0],[-.6,0],[0,.6],[0,-.6]])if(cell(x+dx,z+dz)!==0)ok=false;if(!ok)continue;
    const G=makeLady(n);G.root.position.set(x,groundH(x,z),z);G.baseYaw=Math.atan2(c[0]-x,c[1]-z)+Math.PI+J(R,1.2);G.root.rotation.y=G.baseYaw;scene.add(G.root);ladies.push(G);solidCircle(x,z,.45,G.root.position.y+1.8,5);n++;}}
function updateLadies(dt,p,t){for(const G of ladies){const dx=p.x-G.root.position.x,dz=p.z-G.root.position.z,d=Math.hypot(dx,dz);G.root.visible=d<140;if(d>70)continue;
    // turn to a passer-by, sway, wave or fan
    let want=d<9?Math.atan2(dx,dz):G.baseYaw,dy=want-G.root.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));G.root.rotation.y+=dy*Math.min(1,dt*2.5);
    const s=Math.sin(t*1.3+G.ph);G.hips.rotation.y=s*.12;G.hips.rotation.z=s*.035;G.hips.position.x=s*.02;G.torso.rotation.y=-s*.1;G.torso.rotation.z=-s*.04;G.head.rotation.z=s*.07;G.head.rotation.y=Math.sin(t*.5+G.ph)*.25;
    const [l,r]=G.arms;const near=d<9?1:0;
    if(G.pose===0){l.sh.rotation.set(0,0,-.75);l.el.rotation.set(0,0,1.9);r.sh.rotation.set(-.2+near*-2.2,0,.25+near*.5);r.el.rotation.set(-.4-near*.3,0,Math.sin(t*7)*.45*near);}
    else if(G.pose===1){l.sh.rotation.set(0,0,-.7);l.el.rotation.set(0,0,1.8);r.sh.rotation.set(-1.0,0,.2);r.el.rotation.set(-1.5+Math.sin(t*9+G.ph)*.25,0,-.3);}
    else{l.sh.rotation.set(-.5,0,-.2);l.el.rotation.set(-1.7,0,.9);r.sh.rotation.set(-.5,0,.2);r.el.rotation.set(-1.7,0,-.9);}}}
