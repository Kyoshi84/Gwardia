// ===================== day and night: sky, light, glowing windows and lanterns, the hero's lantern, rats =====================
// No real lights besides the sun/moon and the hero's lantern. Everything else glows: lit window panes are emissive in the facade
// shader, lamp glass is emissive, and one additive point sprite per lamp gives the halo ("poświata").
const DN={mode:'auto',hour:12,elev:1,night:0,dusk:0};     // mode: auto (the visitor's clock) | day | dusk | night | dawn
const MODE_HOUR={day:12,dusk:18.6,night:23.5,dawn:5.4};
const NIGHT_U={value:0};window.__NIGHT=NIGHT_U;
const skyZenDay=new THREE.Color(0x4f76a0),skyHorDay=new THREE.Color(0xc4bda8),skyZenNight=new THREE.Color(0x070d1f),skyHorNight=new THREE.Color(0x1b2744),
  skyZenDusk=new THREE.Color(0x3a4a78),skyHorDusk=new THREE.Color(0xe09a62),fogDay=new THREE.Color(0xb9b3a2),fogNight=new THREE.Color(0x141c30),fogDusk=new THREE.Color(0xb48a70);
const sunDay=new THREE.Color(0xffe2b4),sunLow=new THREE.Color(0xff9a50),moonCol=new THREE.Color(0x8ea6dc),hemiSkyDay=new THREE.Color(0xbcc6de),hemiSkyNight=new THREE.Color(0x4a5a90),
  hemiGrDay=new THREE.Color(0x80695a),hemiGrNight=new THREE.Color(0x2c2838);
const MOONDIR=new THREE.Vector3(.45,.62,-.5).normalize();
const tmpC=new THREE.Color();
function realHour(){const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;}
function setDayMode(m){DN.mode=m;CFG.tod=m;saveCFG();try{const el=$('st_tod');if(el)el.value=m;}catch(e){}}
function updateDayNight(dt,p,sv,t){
  const hr=DN.mode==='auto'?realHour():MODE_HOUR[DN.mode];DN.hour+=((((hr-DN.hour+36)%24)-12))*Math.min(1,dt*(DN.mode==='auto'?20:2.2));DN.hour=(DN.hour+24)%24;   // slides to a chosen time
  const h=DN.hour,ang=(h-6)/12*Math.PI,elev=Math.sin(ang);DN.elev=elev;
  const night=clamp(.5-elev*4.5,0,1),dusk=clamp(1-Math.abs(elev-.05)*5,0,1)*(1-night*.4);DN.night=night;DN.dusk=dusk;
  // sun: east in the morning, over the southern roofs at noon, west in the evening; the moon sits opposite
  SUNDIR.set(-Math.cos(ang)*.9,Math.max(-.4,elev*.95+.03),.45+.1*Math.cos(ang)).normalize();
  MOONDIR.set(Math.cos(ang)*.85,Math.max(.12,-elev*.9+.15),-.45).normalize();
  skyU.sunDir.value.copy(SUNDIR);skyU.moonDir.value.copy(MOONDIR);skyU.night.value=night;NIGHT_U.value=night;
  // colours
  skyU.zen.value.copy(skyZenDay).lerp(skyZenDusk,dusk*.7).lerp(skyZenNight,night);skyU.hor.value.copy(skyHorDay).lerp(skyHorDusk,dusk).lerp(skyHorNight,night);
  FOG.copy(fogDay).lerp(fogDusk,dusk*.8).lerp(fogNight,night);renderer.setClearColor(FOG,1);scene.fog.color.copy(FOG);
  scene.fog.density=lerp(.0015,.0021,night);
  skyU.light.value=sv*(1-night)+.0;
  // sun / moon light and the sky
  const sunPart=clamp(elev*3.5,0,1)*(.3+.52*sv),moonPart=night*.42;
  const useSun=sunPart>=moonPart;sun.color.copy(useSun?sunDay.clone().lerp(sunLow,clamp(1-elev*3,0,1)):moonCol);sun.intensity=Math.max(sunPart,moonPart);
  sun.position.copy(p).addScaledVector(useSun?SUNDIR:MOONDIR,300);sun.target.position.copy(p);
  hemi.color.copy(hemiSkyDay).lerp(hemiSkyNight,night);hemi.groundColor.copy(hemiGrDay).lerp(hemiGrNight,night);hemi.intensity=lerp(.64+.2*(1-sv),.62,night);
  if(DN.glowU){DN.glowU.night.value=Math.max(night,dusk*.55);}
  // hero's lantern
  const lit=Math.max(night,dusk*.6);heroLight.intensity=lit*1.9;heroLampBody.visible=lit>.12;heroGlow.visible=heroLampBody.visible;
  glassMats(lit,t);
  if($('hud-time'))$('hud-time').textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0');}
// glass of lamps: emissive follows darkness, with a slow flicker
function glassMats(lit,t){const fl=1+Math.sin(t*9.3)*.04+Math.sin(t*23.7)*.03;
  for(const k in _pm){if(!k.startsWith('glass')&&!k.startsWith('redGlass'))continue;const m=_toon.get(_pm[k])||_pm[k];if(!m.emissive)continue;
    if(k.startsWith('redGlass'))m.emissive.setRGB(.55+lit*.9,.07+lit*.06,.06+lit*.05);else m.emissive.setRGB((.11+lit*1.55)*fl,(.08+lit*.95)*fl,(.03+lit*.3)*fl);}}

// ---------- window glow: lit panes of the facade atlas become emissive at night ----------
function nightWindowPatch(){ // called once the toon materials exist (toonify): extend the wall material's shader patch
  const wm=_toon.get(wallMat);if(!wm)return;const prev=wm.onBeforeCompile;
  wm.onBeforeCompile=function(sh){prev(sh);sh.uniforms.uNight=window.__NIGHT;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;')
      .replace('vec4 texelColor=','float wl=0.;vec4 texelColor=')
      .replace('diffuseColor*=texelColor;','wl=smoothstep(.5,.62,texelColor.r)*smoothstep(.32,.42,texelColor.r-texelColor.b)*smoothstep(.2,.3,texelColor.g)*(1.-smoothstep(.7,.8,texelColor.g));diffuseColor*=texelColor;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=texelColor.rgb*wl*uNight*1.9;');
  };
  wm.customProgramCacheKey=()=>'atlasToonNight';wm.needsUpdate=true;}

// ---------- halo sprites: one additive point per lamp, brazier or window of the taverns ----------
function buildGlows(){
  const P=[],S=[],K_=[];const add=(x,y,z,s,k)=>{P.push(x,y,z);S.push(s);K_.push(k);};
  for(const it of PT.wallLamp.list){const yaw=it[3];add(it[0]+Math.sin(yaw)*.86,it[1]+.42,it[2]+Math.cos(yaw)*.86,8.5,0);}
  for(const it of PT.lampPost.list){const yaw=it[3];add(it[0]+Math.sin(yaw)*.55,it[1]+2.85,it[2]+Math.cos(yaw)*.55,10.5,0);}
  for(const it of PT.redLamp.list){const yaw=it[3];add(it[0]+Math.sin(yaw)*.86,it[1]+.42,it[2]+Math.cos(yaw)*.86,9,1);}
  for(const [x,y,z] of flames)add(x,y+1.4,z,20,2);
  for(const f of towerSpots.slice(0,0))add(f[0],f[1],f[2],6,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('size',new THREE.Float32BufferAttribute(S,1));g.setAttribute('kind',new THREE.Float32BufferAttribute(K_,1));
  const u={night:{value:0},time:{value:0},scale:{value:innerHeight*.5}};DN.glowU=u;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:u,
    vertexShader:`attribute float size;attribute float kind;uniform float time,night,scale;varying float vK;varying float vA;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=-mv.z;vK=kind;
        float fl=1.+sin(time*7.+position.x*.7+position.z*.9)*.05+sin(time*17.+position.z)*.03;
        vA=night*fl*(1.-smoothstep(170.,300.,d))*smoothstep(.8,2.5,d);
        gl_PointSize=min(190.,size*scale/max(.5,d)*fl);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying float vK;varying float vA;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;
      float core=1.-smoothstep(0.,.22,r),halo=pow(1.-r,1.55);vec3 c=vK<.5?vec3(1.,.62,.28):vK<1.5?vec3(1.,.2,.14):vec3(1.,.48,.16);
      gl_FragColor=vec4(c,clamp(halo*.78+core*.4,0.,1.)*vA);}`});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.layers.set(1);pts.renderOrder=5;scene.add(pts);DSTATS.glows=P.length/3;}

// ---------- the hero's lantern ----------
const heroLight=new THREE.PointLight(0xffb468,0,17,1.7),heroLamp=new THREE.Group(),heroLampBody=new THREE.Group();let heroGlow;   // the light stays in the scene (intensity 0 by day): adding or removing lights would recompile every material
function buildHeroLantern(){
  const iron=new THREE.MeshLambertMaterial({color:0x2a2724}),glass=new THREE.MeshBasicMaterial({color:0xffcf86}),wood=new THREE.MeshLambertMaterial({color:0x4a3322});
  const body=new THREE.Mesh(new THREE.BoxGeometry(.17,.24,.17),glass);body.position.y=-.2;heroLampBody.add(body);heroLamp.add(heroLampBody);
  for(const sx of [-1,1])for(const sz of [-1,1]){const rod=new THREE.Mesh(new THREE.BoxGeometry(.02,.26,.02),iron);rod.position.set(sx*.088,-.2,sz*.088);heroLampBody.add(rod);}
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.14,.1,4),iron);cap.position.y=-.03;cap.rotation.y=Math.PI/4;heroLampBody.add(cap);
  const base=new THREE.Mesh(new THREE.BoxGeometry(.19,.03,.19),iron);base.position.y=-.33;heroLampBody.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,4,8),iron);ring.position.y=.04;heroLampBody.add(ring);
  const rope=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.14,4),wood);rope.position.y=.1;heroLampBody.add(rope);
  heroLampBody.visible=false;player.arms[0].el.add(heroLamp);heroLamp.position.set(0,-.3,.02);
  heroLight.position.set(0,-.25,.1);heroLamp.add(heroLight);
  // soft halo around the flame (its own point, so it follows the hand)
  heroGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:texFrom((()=>{const c=mkCanvas(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,220,150,1)');gr.addColorStop(.35,'rgba(255,170,80,.45)');gr.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c;})(),false),
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));heroGlow.scale.setScalar(2.8);heroGlow.position.set(0,-.2,.0);heroGlow.layers.set(1);heroLamp.add(heroGlow);heroGlow.visible=false;}

// ---------- rats: only around the hero, only after dark; stepping on one squashes it ----------
const RATS=[],RAT_MAX=9;let ratScore=0,ratBest=0;try{ratScore=parseInt(localStorage.getItem('carroburg.rats')||'0')||0;}catch(e){}
let ratGeo=null,ratMat=null,ratTail=null;
function ratMesh(){if(!ratGeo){const P=[];const add=(g,x,y,z)=>{g.translate(x,y,z);P.push(g);};
    const body=new THREE.IcosahedronGeometry(1,1);body.scale(.1,.075,.19);add(body,0,.075,0);const head=new THREE.IcosahedronGeometry(1,1);head.scale(.065,.06,.09);add(head,0,.085,.2);
    const nose=new THREE.ConeGeometry(.025,.07,5);nose.rotateX(Math.PI/2);add(nose,0,.08,.3);const e1=new THREE.CircleGeometry(.04,6),e2=e1.clone();e1.translate(-.05,.15,.18);e2.translate(.05,.15,.18);
    P.push(e1,e2);const geos=P;
    const merged=mergeGeos(geos.map(g=>[g,new THREE.Matrix4()]));ratGeo=merged;ratMat=new THREE.MeshLambertMaterial({color:0x5a4a40,side:THREE.DoubleSide});
    ratTail=new THREE.CylinderGeometry(.008,.014,.3,4);ratTail.rotateX(Math.PI/2);ratTail.translate(0,.05,-.33);}
  const g=new THREE.Group(),b=new THREE.Mesh(ratGeo,ratMat),t=new THREE.Mesh(ratTail,new THREE.MeshLambertMaterial({color:0xb89a90}));g.add(b,t);
  for(const sx of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.012,4,3),new THREE.MeshBasicMaterial({color:0x101010}));e.position.set(sx*.04,.1,.27);g.add(e);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.scale.setScalar(1.35);return g;}
function ratFreeAhead(x,z,dx,dz,d){return cell(x+dx*d,z+dz*d)===0&&cell(x+dx*d*.5,z+dz*d*.5)===0;}
function spawnRat(R,p,yawCam){for(let tries=0;tries<30;tries++){const a=R()*6.283,d=9+R()*18,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(cell(x,z)!==0||exAt(x,z)===1&&R()<.7)continue;const [dz,pl]=zoneAt(x,z);if(pl===PL.PARK)continue;
    const g=ratMesh();g.position.set(x,groundH(x,z),z);scene.add(g);const h=R()*6.283;
    RATS.push({g,x,z,h,v:0,state:'run',t:0,turn:0,ph:R()*6,pause:R()*2,squash:0});return true;}return false;}
let ratSpawnT=0,audioCtx=null,ratRand=rnd(1234);
function audioOn(){return CFG.sound!==0;}
function ensureAudio(){if(audioCtx)return;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){audioCtx=null;}}
addEventListener('pointerdown',ensureAudio,{once:false});addEventListener('keydown',ensureAudio);
function squishSound(){if(!audioOn())return;ensureAudio();const c=audioCtx;if(!c)return;if(c.state==='suspended')c.resume();const t=c.currentTime;
  // wet pop: a low thump, a burst of filtered noise and a short squeak sliding upwards
  const g=c.createGain();g.gain.value=.55;g.connect(c.destination);
  const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);const og=c.createGain();og.gain.setValueAtTime(.9,t);og.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(og).connect(g);o.start(t);o.stop(t+.22);
  const len=Math.floor(c.sampleRate*.22),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++){const k=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-k,2.2)*(.6+.4*Math.sin(i*.02));}
  const n=c.createBufferSource();n.buffer=buf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(900,t);bp.frequency.exponentialRampToValueAtTime(260,t+.2);bp.Q.value=.9;const ng=c.createGain();ng.gain.value=.85;n.connect(bp).connect(ng).connect(g);n.start(t);
  const sq=c.createOscillator();sq.type='triangle';sq.frequency.setValueAtTime(1500,t+.02);sq.frequency.exponentialRampToValueAtTime(3100,t+.09);const sg=c.createGain();sg.gain.setValueAtTime(.0001,t);sg.gain.exponentialRampToValueAtTime(.16,t+.03);sg.gain.exponentialRampToValueAtTime(.0001,t+.12);sq.connect(sg).connect(g);sq.start(t+.02);sq.stop(t+.14);}
function updateRats(dt,p,t){
  const active=DN.night>.55&&!riding;const R=ratRand;
  if(active){ratSpawnT-=dt;if(ratSpawnT<=0&&RATS.filter(r=>r.state!=='dead').length<RAT_MAX){ratSpawnT=.5+R()*1.2;spawnRat(R,p);}}
  for(let i=RATS.length-1;i>=0;i--){const r=RATS[i],g=r.g;const dx=p.x-r.x,dz=p.z-r.z,d=Math.hypot(dx,dz);
    if(r.state==='dead'){r.squash+=dt;g.scale.y=Math.max(.06,1.35*(1-r.squash*5));g.scale.x=g.scale.z=1.35+Math.min(1.6,r.squash*8)*.5;if(r.squash>5){scene.remove(g);RATS.splice(i,1);}else if(r.squash>3.5)g.scale.multiplyScalar(1-(r.squash-3.5)/1.5*.02);continue;}
    if(!active||d>46){r.state='leaving';}
    if(r.state==='leaving'){g.scale.multiplyScalar(Math.max(0,1-dt*2.5));if(g.scale.x<.1||d>46){scene.remove(g);RATS.splice(i,1);continue;}}
    // scurry: bursts along the street, short pauses, swerve away from walls, shy of the hero
    r.pause-=dt;let sp=0;
    if(r.pause>0){r.v*=.8;}else{r.t-=dt;if(r.t<=0){r.t=.5+R()*1.4;if(R()<.3)r.pause=.2+R()*.7;r.turn=(R()-.5)*1.8;if(d<4&&R()<.7)r.h=Math.atan2(-dx,-dz)+(R()-.5)*1.4;}
      r.h+=r.turn*dt;const ax=Math.sin(r.h),az=Math.cos(r.h);
      if(!ratFreeAhead(r.x,r.z,ax,az,.7)){let ok=false;for(const da of [.9,-.9,1.8,-1.8,2.6]){const nh=r.h+da;if(ratFreeAhead(r.x,r.z,Math.sin(nh),Math.cos(nh),.7)){r.h=nh;ok=true;break;}}if(!ok){r.pause=.3;}}
      sp=3.1+Math.sin(r.ph+t*2)*.5;r.v+=(sp-r.v)*Math.min(1,dt*10);const nx=r.x+Math.sin(r.h)*r.v*dt,nz=r.z+Math.cos(r.h)*r.v*dt;if(cell(nx,nz)===0){r.x=nx;r.z=nz;}else r.h+=1.2;}
    r.ph+=dt*r.v*6;g.position.set(r.x,groundH(r.x,r.z),r.z);g.rotation.y=r.h;g.rotation.z=Math.sin(r.ph)*.07;g.position.y+=Math.abs(Math.sin(r.ph))*.012;
    // caught: stepped on (or stomped with Space within reach)
    const reach=keys.Space?1.25:.62;if(r.state==='run'&&d<reach&&Math.abs(groundH(r.x,r.z)-p.y)<.8){r.state='dead';r.squash=0;ratScore++;try{localStorage.setItem('carroburg.rats',String(ratScore));}catch(e){}
      squishSound();$('ratScore').textContent=ratScore;ratPop(r);}}
  const rs=$('ratBox');if(rs)rs.hidden=!(DN.night>.35||ratScore>0&&DN.night>.05);}
function ratPop(r){toast('Plask! +1 pkt ('+ratScore+')');if(typeof missionRatSquashed==='function')missionRatSquashed();}
function buildNight(){buildGlows();buildHeroLantern();nightWindowPatch();$('ratScore').textContent=ratScore;}
