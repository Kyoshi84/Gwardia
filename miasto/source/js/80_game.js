// ===================== build sequence, controls, HUD, maps, ferries, main loop =====================
const LANDMARKS=()=>D.landmarks.concat(landmarkExtra);
function nearestFree(px,py,maxR){const gx=Math.floor(px*G),gy=Math.floor(py*G);
  for(let r=0;r<maxR*G;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    const x=gx+dx,y=gy+dy;if(x<2||y<2||x>=GW-2||y>=GH-2)continue;
    let ok=true;for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++)if(grid[(y+a)*GW+x+b]!==0){ok=false;break;}
    if(ok)return[(x+.5)/G,(y+.5)/G];}return null;}
const setLoading=t=>new Promise(r=>{$('loadingT').textContent=t;requestAnimationFrame(()=>setTimeout(r,0));});
const player=makeGuard('player');scene.add(player.root);const P=player.root;
let ferries=[];
async function build(){
  await setLoading('Mierzenie terenu…');
  const [himg,mimg,timg,zimg]=await Promise.all([loadImg(IMG.height),loadImg(IMG.mask),loadImg(IMG.tint),loadImg(IMG.zone)]);
  {const zd=imgData(zimg);for(let i=0;i<W*H;i++){ZDIS[i]=Math.round(zd[i*4]/30);ZCLS[i]=Math.round(zd[i*4+1]/30);}}
  try{await document.fonts.load('22px "IM Fell English SC"');}catch(e){}
  const hd=imgData(himg);for(let i=0;i<W*H;i++){HT[i]=(hd[i*4]*256+hd[i*4+1])/900-10;STEEP[i]=hd[i*4+2]>127?1:0;}
  for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const px=Math.min(W-1,gx/G|0),py=Math.min(H-1,gy/G|0),i=gy*GW+gx;const h=HT[py*W+px];
    grid[i]=h<-0.5?2:(STEEP[py*W+px]?4:0);}
  maskTex=new THREE.Texture(mimg);maskTex.flipY=false;maskTex.needsUpdate=true;terrU.maskTex.value=maskTex;
  tintTex=new THREE.Texture(timg);tintTex.flipY=false;tintTex.needsUpdate=true;terrU.tintTex.value=tintTex;
  buildTerrain();buildShoreTex();
  await setLoading('Wznoszenie murów…');
  buildEscarpment();buildWall(D.cityWall,12,4);buildWall(D.fortWall,10,3.5);buildTowersAndGates();buildQuay();buildStairs();buildPiers();
  const mg=new THREE.BoxGeometry(1.3,1.4,1);const im=new THREE.InstancedMesh(mg,new THREE.MeshLambertMaterial({map:texFrom(mkCanvas(1,1)),color:0x8a857c}),merlonPos.length*2);const o=new THREE.Object3D();let k=0;
  for(const [x,y,z,r,t] of merlonPos){for(const side of [-1,1]){o.position.set(x+Math.sin(r)*side*(t/2-.5),y+.7,z+Math.cos(r)*side*(t/2-.5));o.rotation.y=r;o.updateMatrix();im.setMatrixAt(k++,o.matrix);}}
  im.castShadow=true;im.receiveShadow=true;scene.add(im);
  await setLoading('Budowanie kamienic…');
  tagLandmarks();buildHouses();
  await setLoading('Świątynie, pałace i Drakschloss…');
  buildLandmarks();buildDragon();
  flushChunks();
  await setLoading('Szyldy, targi i porty…');
  buildSigns();buildProps();buildTrees();await setLoading('Życie ulic: rekwizyty i roślinność…');buildDecor();buildShips();buildSmoke();buildFlags();buildCrows();buildNPCs();buildLadies();
  ferries=D.ferries.map(([a,b])=>{const m=new THREE.Group();const hull=new THREE.Mesh(new THREE.BoxGeometry(5,1,10),new THREE.MeshLambertMaterial({color:0x5b3e26}));hull.castShadow=true;m.add(hull);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(5.2,.5,.2),hull.material);rail.position.set(0,.7,4.9);m.add(rail);const r2=rail.clone();r2.position.z=-4.9;m.add(r2);scene.add(m);
    return {a,b,mesh:m,landA:nearestFree(a[0],a[1],25),landB:nearestFree(b[0],b[1],25)};});
  for(const f of ferries)if(f.landA)f.mesh.position.set(toX(f.landA[0]),WATER_Y+.3,toZ(f.landA[1]));
  const s=nearestFree(470,288,40)||nearestFree(352,190,40);P.position.set(toX(s[0]),0,toZ(s[1]));P.position.y=groundH(P.position.x,P.position.z);
  buildLegend();
  toonify();buildNight();buildMissions();initPost();initStylePanel();DN.mode=CFG.tod||'auto';DN.hour=DN.mode==='auto'?realHour():MODE_HOUR[DN.mode]||12;
  $('loading').hidden=true;setShadows(CFG.shadows>0);loop();
}

// ---------- input ----------
const keys={};let running=false,firstPerson=false;
let yaw=Math.PI*0.85,pitch=0.32,dist=7,camDist=7,camPitch=0.32;
addEventListener('keydown',e=>{keys[e.code]=true;
  if(e.code==='KeyM')toggleMap();if(e.code==='KeyV')toggleView();if(e.code==='KeyE')tryFerry();
  if(e.code==='Escape'){bigmap.hidden=true;}});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let drag=null;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*0.005;pitch=clamp(pitch+(e.clientY-drag.y)*0.004,-0.45,1.2);drag={x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointerup',()=>drag=null);
canvas.addEventListener('wheel',e=>{dist=clamp(dist*(1+Math.sign(e.deltaY)*0.1),2.5,70);e.preventDefault();},{passive:false});
const joyEl=$('joy'),lookEl=$('look'),knob=$('knob'),knobI=$('knobI');
let joy={id:null,ox:0,oy:0,x:0,y:0},look={id:null,x:0,y:0};
if(touch){joyEl.hidden=false;lookEl.hidden=false;}
joyEl.addEventListener('pointerdown',e=>{joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;knob.hidden=false;knob.style.left=e.clientX+'px';knob.style.top=e.clientY+'px';knobI.style.transform='';joyEl.setPointerCapture(e.pointerId);});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l;}
  joy.x=dx/m;joy.y=dy/m;knobI.style.transform=`translate(${dx}px,${dy}px)`;});
const joyEnd=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;knob.hidden=true;};
joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);
lookEl.addEventListener('pointerdown',e=>{look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;lookEl.setPointerCapture(e.pointerId);});
lookEl.addEventListener('pointermove',e=>{if(e.pointerId!==look.id)return;yaw-=(e.clientX-look.x)*0.007;pitch=clamp(pitch+(e.clientY-look.y)*0.005,-0.45,1.2);look.x=e.clientX;look.y=e.clientY;});
const lookEnd=e=>{if(e.pointerId===look.id)look.id=null;};lookEl.addEventListener('pointerup',lookEnd);lookEl.addEventListener('pointercancel',lookEnd);
const runBtn=$('runBtn'),viewBtn=$('viewBtn'),qBtn=$('qBtn'),bigmap=$('bigmap'),ferryBtn=$('ferryBtn');
runBtn.onclick=()=>{running=!running;runBtn.classList.toggle('on',running);};
function toggleView(){firstPerson=!firstPerson;viewBtn.classList.toggle('on',firstPerson);}
viewBtn.onclick=toggleView;
function setShadows(on){setShadowQuality(on?lastShadowQ:0);qBtn.classList.toggle('on',on);syncStylePanel();saveCFG();}
// ---------- style panel: outline, ink, cel shading, shadows, decor density ----------
const STYLE_FIELDS=['outline','ink','style','shadows','decor'];
function syncStylePanel(){for(const k of STYLE_FIELDS){const el=$('st_'+k);if(el){el.value=CFG[k];const o=$('sv_'+k);if(o)o.textContent=k==='shadows'?['wył.','niskie','średnie','wysokie'][CFG[k]|0]:(+CFG[k]).toFixed(k==='outline'?1:2);}}}
function initStylePanel(){const builtDecor=CFG.decor;
  {const tod=$('st_tod');tod.value=CFG.tod;tod.addEventListener('change',()=>setDayMode(tod.value));const snd=$('st_sound');snd.checked=CFG.sound!==0;snd.addEventListener('change',()=>{CFG.sound=snd.checked?1:0;saveCFG();if(snd.checked)ensureAudio();});}
  for(const k of STYLE_FIELDS){const el=$('st_'+k);if(!el)continue;el.addEventListener('input',()=>{const v=parseFloat(el.value);
    if(k==='shadows'){setShadowQuality(v|0);qBtn.classList.toggle('on',v>0);}else CFG[k]=v;
    if(k==='style')updateRamp();if(k==='decor')$('styleReload').hidden=Math.abs(v-builtDecor)<.01;
    syncStylePanel();saveCFG();});}
  $('styleBtn').onclick=()=>{$('stylePanel').hidden=!$('stylePanel').hidden;$('styleBtn').classList.toggle('on',!$('stylePanel').hidden);};
  $('styleReload').onclick=()=>location.reload();
  $('styleReset').onclick=()=>{Object.assign(CFG,{tod:'auto',sound:1,outline:2,ink:.92,style:1,decor:builtDecor});setShadowQuality(touch?0:2);qBtn.classList.toggle('on',CFG.shadows>0);updateRamp();syncStylePanel();saveCFG();};
  syncStylePanel();$('st_tod').value=CFG.tod;}
qBtn.onclick=()=>setShadows(!shadows);
$('helpBtn').onclick=()=>{$('help').hidden=false;};
$('goBtn').onclick=()=>{$('help').hidden=true;missionOnEnter();};   // no login exists yet: entering the city is the moment the notice appears
$('mapBtn').onclick=toggleMap;$('mini').onclick=toggleMap;
ferryBtn.onclick=tryFerry;

// ---------- maps and the legend ----------
const mapImg=new Image();mapImg.src=IMG.mini;
const miniC=$('miniC'),mctx=miniC.getContext('2d');
const bigC=$('bigC'),bctx=bigC.getContext('2d');bigC.width=W;bigC.height=H;
function toggleMap(){bigmap.hidden=!bigmap.hidden;if(!bigmap.hidden)drawBig();}
function drawBig(){bctx.drawImage(mapImg,0,0,W,H);
  for(const L of D.landmarks){bctx.fillStyle='rgba(239,226,196,.92)';bctx.strokeStyle='#2a1d14';bctx.lineWidth=1;bctx.beginPath();bctx.arc(L[3],L[4],5.5,0,7);bctx.fill();bctx.stroke();
    bctx.fillStyle='#2a1d14';bctx.font='bold 7px Georgia';bctx.textAlign='center';bctx.textBaseline='middle';bctx.fillText(L[0],L[3],L[4]+.5);}
  const px=toPx(P.position.x),py=toPy(P.position.z);bctx.fillStyle='#9c2a1e';bctx.strokeStyle='#fff';bctx.lineWidth=2;bctx.beginPath();bctx.arc(px,py,6,0,7);bctx.fill();bctx.stroke();}
function travelTo(px,py){const p=nearestFree(px,py,30);if(p){P.position.set(toX(p[0]),0,toZ(p[1]));P.position.y=groundH(P.position.x,P.position.z);bigmap.hidden=true;}}
bigC.addEventListener('click',e=>{e.stopPropagation();const r=bigC.getBoundingClientRect();travelTo((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);});
bigmap.addEventListener('click',()=>{bigmap.hidden=true;});
function buildLegend(){const ul=$('legend');ul.innerHTML='';for(const L of LANDMARKS()){const li=document.createElement('li');const b=document.createElement('button');b.type='button';
  b.textContent=(L[0]?L[0]+'. ':'')+L[1];b.onclick=e=>{e.stopPropagation();const t=L.signAt?[toPx(L.signAt[0]),toPy(L.signAt[1])]:[L[3],L[4]+(L[5]||0)+3];travelTo(t[0],t[1]);};li.appendChild(b);ul.appendChild(li);}
  ul.addEventListener('click',e=>e.stopPropagation());}
function drawMini(){const px=toPx(P.position.x),py=toPy(P.position.z);const z=60;
  mctx.save();mctx.fillStyle='#efe2c4';mctx.fillRect(0,0,300,300);mctx.translate(150,150);mctx.rotate(-yaw+Math.PI);
  mctx.drawImage(mapImg,px-z,py-z,z*2,z*2,-150,-150,300,300);drawMiniCrooks(mctx,px,py);mctx.restore();
  mctx.fillStyle='#9c2a1e';mctx.strokeStyle='#fff';mctx.lineWidth=3;mctx.beginPath();mctx.moveTo(150,134);mctx.lineTo(161,162);mctx.lineTo(150,156);mctx.lineTo(139,162);mctx.closePath();mctx.fill();mctx.stroke();}

// ---------- ferries ----------
let riding=null;
function tryFerry(){if(riding)return;const f=nearFerry();if(!f)return;const atA=f.near==='a';riding={f:f.f,from:atA?f.f.landA:f.f.landB,to:atA?f.f.landB:f.f.landA,t:0};}
function nearFerry(){const px=toPx(P.position.x),py=toPy(P.position.z);
  for(const f of ferries){if(!f.landA||!f.landB)continue;if(Math.hypot(px-f.landA[0],py-f.landA[1])<8)return{f,near:'a'};if(Math.hypot(px-f.landB[0],py-f.landB[1])<8)return{f,near:'b'};}return null;}

// ---------- place names: district, then the nearest landmark ----------
const placeName=$('placeName'),placeLbl=$('placeLbl');let curPlace='';
function updatePlace(){const px=toPx(P.position.x),py=toPy(P.position.z);let best=null,bd=1e9;
  for(const [n,x,y] of D.districts){const d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=n;}}
  const district=bd<95?'Dzielnica '+best:'Za murami';
  let lm=null,ld=1e9;for(const L of LANDMARKS()){const sx=L.signAt?toPx(L.signAt[0]):L[3],sy=L.signAt?toPy(L.signAt[1]):L[4];const d=Math.hypot(px-sx,py-sy)-(L[5]||0)*.8;const lim=L[2]==='village'?30:L[2]==='market'?14:9;if(d<lim&&d<ld){ld=d;lm=L;}}
  const name=lm?lm[1]:district.replace('Dzielnica ','');const lbl=lm?district:(bd<95?'Dzielnica':'Carroburg');
  if(name!==curPlace){curPlace=name;placeName.style.opacity=0;setTimeout(()=>{placeName.textContent=name;placeLbl.textContent=lbl;placeName.style.opacity=1;},300);}}

// ---------- main loop ----------
let dungCool=0;const DUNG_LINES=['Fuj! Końskie łajno…','Na Sigmara, znowu?!','Świeżutkie. Wspaniale.','Buty prosto od szewca…'];
function toast(txt){const el=$('toast');el.textContent=txt;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600);}
const clock=new THREE.Clock();let fpsT=0,fpsN=0,lightT=0,sunVis=1;
function blocked(x,z,fromY){const r=0.42;for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){const c=cell(x+dx,z+dz);if(c)return true;}
  return groundH(x,z)-groundH(P.position.x,P.position.z)>1.0;} // a ledge too high to step onto
let prevYaw=0;
function loop(){
  if(!window.__still)requestAnimationFrame(loop);
  const rawDt=clock.getDelta();const dt=window.__fixedDt||Math.min(rawDt,0.05);const t=clock.elapsedTime;
  let fx=0,fz=0;
  if(keys.KeyW||keys.ArrowUp)fz+=1;if(keys.KeyS||keys.ArrowDown)fz-=1;if(keys.KeyA||keys.ArrowLeft)fx-=1;if(keys.KeyD||keys.ArrowRight)fx+=1;
  if(joy.id!==null){fx+=joy.x;fz-=joy.y;}
  if(missionModal){fx=fz=0;}   // the notice window is open: stand still
  const mag=Math.min(1,Math.hypot(fx,fz));let speed=0;
  if(riding){
    riding.t+=dt/9;const k=Math.min(1,riding.t),e=k*k*(3-2*k);
    const px=riding.from[0]+(riding.to[0]-riding.from[0])*e,py=riding.from[1]+(riding.to[1]-riding.from[1])*e;
    P.position.set(toX(px),WATER_Y+.85,toZ(py));riding.f.mesh.position.set(toX(px),WATER_Y+.3,toZ(py));
    riding.f.mesh.rotation.y=-Math.atan2(riding.to[1]-riding.from[1],riding.to[0]-riding.from[0])+Math.PI/2;
    if(k>=1){P.position.y=groundH(P.position.x,P.position.z);riding=null;}
  }else if(player.shake>0){ // busy shaking the boot
  }else if(mag>0.05){
    const run=running||keys.ShiftLeft||keys.ShiftRight;
    speed=(run?8.6:3.9)*mag;
    const sx=Math.sin(yaw),cz=Math.cos(yaw),nrm=Math.max(1,Math.hypot(fx,fz));
    const dx=(-sx*fz+cz*fx)/nrm*speed*dt,dz=(-cz*fz-sx*fx)/nrm*speed*dt;
    const y0=P.position.y,nx=P.position.x+dx,nz=P.position.z+dz;
    if(!blocked(nx,nz,y0)){P.position.x=nx;P.position.z=nz;}
    else if(!blocked(nx,P.position.z,y0))P.position.x=nx;
    else if(!blocked(P.position.x,nz,y0))P.position.z=nz;
    else speed*=.2;
    const target=Math.atan2(dx,dz);let d=target-P.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.rotation.y+=d*Math.min(1,dt*10);
  }
  // horse droppings underfoot
  dungCool-=dt;if(!riding&&dungCool<=0&&!(player.shake>0)){const px_=P.position.x,pz_=P.position.z;for(const d of dungSpots){const ax=d[0]-px_,az=d[1]-pz_;if(ax*ax+az*az<.2){player.shake=2.6;dungCool=7;toast(DUNG_LINES[(Math.random()*DUNG_LINES.length)|0]);break;}}}
  // follow the ground: cobbles, slopes, stairs and piers
  if(!riding){const gh=Math.max(groundH(P.position.x,P.position.z),WATER_Y+.1);   // the lowest quay step is awash, not under water
   P.position.y+=(gh-P.position.y)*Math.min(1,dt*(gh>P.position.y?16:10));}
  let turn=P.rotation.y-prevYaw;turn=Math.atan2(Math.sin(turn),Math.cos(turn))/Math.max(dt,1e-3);prevYaw=P.rotation.y;
  animGuard(player,dt,riding?0:speed,turn);
  // camera
  const p=P.position;
  if(firstPerson){P.visible=false;camera.position.set(p.x,p.y+1.72,p.z);camera.lookAt(p.x-Math.sin(yaw),p.y+1.72-Math.tan(pitch)*.8,p.z-Math.cos(yaw));}
  else{ // lift the camera over the roofs when a house is in the way, pull it in when still blocked
    const clearAt=(pt,d)=>{const cy=Math.cos(pt),sy=Math.sin(pt);for(let s=1.0;s<d;s+=(s<20?0.4:1.5)){const x=p.x+Math.sin(yaw)*cy*s,z=p.z+Math.cos(yaw)*cy*s,y=p.y+2.0+sy*s;if(y<topAt(x,z)+0.5)return s;}return -1;};
    let pt=pitch,dd=dist,hit=clearAt(pt,dist);
    while(hit>=0&&hit<5&&pt<1.1){pt+=0.08;hit=clearAt(pt,dist);}
    if(hit>=0)dd=Math.max(1.5,hit-0.8);
    camPitch+=(pt-camPitch)*Math.min(1,dt*(pt>camPitch?10:3));camDist+=(dd-camDist)*Math.min(1,dt*(dd<camDist?20:4));
    const cy=Math.cos(camPitch),sy=Math.sin(camPitch),cd=camDist*cy;
    camera.position.set(p.x+Math.sin(yaw)*cd,p.y+2.0+camDist*sy,p.z+Math.cos(yaw)*cd);camera.lookAt(p.x,p.y+1.55,p.z);
    const cg=groundH(camera.position.x,camera.position.z)+.4;if(camera.position.y<cg)camera.position.y=cg;
    P.visible=camDist>1.6;}
  if(window.__camOv){const o=window.__camOv;camera.position.set(o[0],o[1],o[2]);camera.lookAt(o[3],o[4],o[5]);P.visible=true;}
  sky.position.copy(camera.position);
  // weather: clouds drift, the sun comes and goes
  skyU.time.value=t+40;lightT-=dt;if(lightT<=0){lightT=.25;sunVis=1-cloudAtSun(t+40)*.85;}
  const sv=skyU.light.value+(sunVis-skyU.light.value)*Math.min(1,dt*1.5);skyU.light.value=sv;
  updateDayNight(dt,p,sv,t);updateRats(dt,p,t);updateMissions(dt,p,t);if(DN.glowU){DN.glowU.time.value=t;DN.glowU.scale.value=innerHeight*.5*renderer.getPixelRatio();}
  if(smoke)smoke.pts.material.uniforms.light.value=sv;
  ferryBtn.hidden=!(nearFerry()&&!riding);
  waterU.time.value=t;waterU.light.value=sv;
  for(const s of ships){s.g.rotation.z=Math.sin(t*.7+s.ph)*.025;s.g.rotation.x=Math.sin(t*.5+s.ph)*.015;s.g.position.y=WATER_Y+Math.sin(t*.9+s.ph)*.08;}
  updateSmoke(dt,p);updateFlags(t);updateCrows(t);updateNPCs(dt,p);updateLadies(dt,p,t);updateSecrets(p);
  updatePlace();drawMini();
  cullDecor();
  renderFrame();
  fpsN++;fpsT+=rawDt;if(fpsT>1){$('fps').textContent=`${Math.round(fpsN/fpsT)} fps · ${Math.round(toPx(p.x))}, ${Math.round(toPy(p.z))}`;fpsT=fpsN=0;}
}
window.__cb={moon:()=>MOONDIR.clone(),dn:()=>DN,rats:()=>RATS,dung:()=>dungSpots,ladies:()=>ladies,frame:n=>{for(let i=0;i<(n||1);i++)loop();},player:P,guard:player,nearestFree,keys,blocked,cell,groundH,toPx,toPy,toX,toZ,travelTo,
  setYaw:v=>yaw=v,setPitch:v=>pitch=v,setDist:v=>{dist=v},view:()=>({yaw,pitch,dist}),renderer,scene,camera,houses:()=>houseList.length};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);resizePost();});
build();
