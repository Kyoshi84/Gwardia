// ===================== cartoon fantasy style: settings, toon ramp, ink outlines =====================
// Settings (panel "Styl", localStorage, or URL: ?outline=1.5&ink=1&style=1&shadows=2&decor=1)
//   outline  thickness of the ink line (0 = off .. 4)
//   ink      darkness of the line (0..1)
//   style    0 = soft shading .. 1 = hard cel bands + stronger colour
//   shadows  0 off, 1 low (1024), 2 medium (2048), 3 high (4096)
//   decor    density of street decor (applies when the town is built: reload)
const CFG=(()=>{const d={outline:2,ink:.92,style:1,shadows:touch?0:2,decor:1,tod:'auto',sound:1};
  try{Object.assign(d,JSON.parse(localStorage.getItem('carroburg.style')||'{}'));}catch(e){}
  try{const q=new URLSearchParams(location.search);for(const k in d)if(q.has(k)){if(k==='tod')d[k]=q.get(k);else if(isFinite(parseFloat(q.get(k))))d[k]=parseFloat(q.get(k));}}catch(e){}
  return d;})();
function saveCFG(){try{localStorage.setItem('carroburg.style',JSON.stringify(CFG));}catch(e){}}
const INK='#1c1512';

// ---------- toon ramp: shadow / dim / mid / light. style blends it with a smooth Lambert ramp ----------
const RAMP_N=64,rampData=new Uint8Array(RAMP_N*4);
const toonRamp=new THREE.DataTexture(rampData,RAMP_N,1,THREE.RGBAFormat);toonRamp.minFilter=toonRamp.magFilter=THREE.LinearFilter;toonRamp.generateMipmaps=false;
function updateRamp(){const s=clamp(CFG.style,0,1);for(let i=0;i<RAMP_N;i++){const u=(i+.5)/RAMP_N,soft=Math.max(0,u*2-1);   // u = N.L * .5 + .5
    const hard=u<.5?.34:u<.63?.6:u<.8?.82:1;const v=Math.round(lerp(soft,hard,s)*255);rampData[i*4]=rampData[i*4+1]=rampData[i*4+2]=v;rampData[i*4+3]=255;}
  toonRamp.needsUpdate=true;}
updateRamp();

// ---------- every lit material becomes a toon material (shader patches for atlases, terrain, culling are kept) ----------
const _toon=new Map();
function toonOf(m){if(_toon.has(m))return _toon.get(m);
  const t=new THREE.MeshToonMaterial({color:m.color,map:m.map||null,gradientMap:toonRamp,vertexColors:m.vertexColors,side:m.side,alphaTest:m.alphaTest,transparent:m.transparent,opacity:m.opacity,
    depthWrite:m.depthWrite,fog:m.fog,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});
  if(m.emissive)t.emissive.copy(m.emissive);if(m.normalMap){t.normalMap=m.normalMap;t.normalScale.copy(m.normalScale);}
  // polished metal keeps a little lift so armour does not go flat
  if(m.isMeshPhongMaterial&&m.shininess>=40)t.color.multiplyScalar(1.15);
  t.onBeforeCompile=m.onBeforeCompile;t.customProgramCacheKey=m.customProgramCacheKey;t.userData=m.userData;_toon.set(m,t);return t;}
function toonify(){scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m))return;
  if(m.isMeshLambertMaterial||m.isMeshPhongMaterial)o.material=toonOf(m);
  // soft, see-through things are drawn after the ink pass, so they get no outline
  if(o.material.userData&&o.material.userData.noInk||o.isPoints||(o.material.transparent&&o!==sky))o.layers.set(1);});}

// ---------- ink outlines: one full-screen pass over colour + depth ----------
// Silhouettes: a neighbouring pixel that is off the plane of this surface. Creases: the surface normal
// (rebuilt from depth) turns sharply. No extra geometry and no extra draw calls; instanced props and characters included.
const POST={on:false,rt:null,scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),u:null};
function initPost(){
  if(!GL2&&!renderer.extensions.get('WEBGL_depth_texture'))return;
  const s=renderer.getDrawingBufferSize(new THREE.Vector2());
  POST.rt=new THREE.WebGLRenderTarget(s.x,s.y,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
  POST.rt.depthTexture=new THREE.DepthTexture(s.x,s.y);POST.rt.depthTexture.type=THREE.UnsignedIntType;
  POST.u={tC:{value:POST.rt.texture},tD:{value:POST.rt.depthTexture},px:{value:new THREE.Vector2(1/s.x,1/s.y)},near:{value:camera.near},far:{value:camera.far},
    fogD:{value:.0015},thick:{value:1},ink:{value:1},tanF:{value:1},aspect:{value:1},sat:{value:1},inkCol:{value:new THREE.Color(0x15100d)}};
  const m=new THREE.ShaderMaterial({uniforms:POST.u,depthTest:true,depthFunc:THREE.AlwaysDepth,depthWrite:true,extensions:{fragDepth:true},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tC,tD;uniform vec2 px;uniform float near,far,thick,ink,tanF,aspect,sat,fogD;uniform vec3 inkCol;varying vec2 vUv;
    float lz(vec2 uv){float d=texture2D(tD,uv).x;return near*far/(far-d*(far-near));}
    vec3 vp(vec2 uv,float z){vec2 n=uv*2.-1.;return vec3(n.x*tanF*aspect*z,n.y*tanF*z,-z);}
    void main(){vec3 c=texture2D(tC,vUv).rgb;float d0=texture2D(tD,vUv).x;float e=0.;
      if(thick>0.01&&ink>0.01){float z=lz(vUv);
        vec2 o=px*thick*clamp(1.5-z/300.,.6,1.);            // a touch thinner in the distance
        vec2 ul=vUv-vec2(o.x,0.),ur=vUv+vec2(o.x,0.),uu=vUv+vec2(0.,o.y),ud=vUv-vec2(0.,o.y);
        float zl=lz(ul),zr=lz(ur),zu=lz(uu),zd=lz(ud),zm=min(min(zl,zr),min(zu,zd)),zn=min(z,zm);
        vec3 p=vp(vUv,z),pl=vp(ul,zl)-p,pr=vp(ur,zr)-p,pu=vp(uu,zu)-p,pd=vp(ud,zd)-p;
        vec3 n1=normalize(cross(pr,pu)),n2=normalize(cross(pu,pl)),n3=normalize(cross(pl,pd)),n4=normalize(cross(pd,pr));
        // silhouette: opposite neighbours leave the plane fitted through the other two
        float off=max(max(abs(dot(n1,pl)),abs(dot(n1,pd))),max(abs(dot(n3,pr)),abs(dot(n3,pu))))/zn;
        float eD=smoothstep(.012,.03,off)*(1.-smoothstep(450.,1500.,zn));
        // crease: the surface turns by more than a roof ridge or a house corner needs
        float eN=smoothstep(.45,.85,1.-min(dot(n1,n3),dot(n2,n4)))*(1.-smoothstep(110.,300.,z));
        e=max(eD,eN*.85)*ink*exp(-fogD*fogD*zn*zn*2.2);}   // lines sink into the haze with the houses
      c=mix(c,inkCol,e);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.5)*(1.+(sat-1.)*.4)+.5;
      gl_FragColor=vec4(c,1.);gl_FragDepthEXT=d0;}`});
  POST.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));POST.scene.children[0].frustumCulled=false;POST.on=true;
  renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;scene.background=null;renderer.setClearColor(FOG,1);
  hemi.layers.enable(1);sun.layers.enable(1);}
function resizePost(){if(!POST.on)return;const s=renderer.getDrawingBufferSize(new THREE.Vector2());POST.rt.setSize(s.x,s.y);POST.u.px.value.set(1/s.x,1/s.y);}
function renderFrame(){
  if(window.__noRender)return;   // tests step the simulation without drawing
  if(!POST.on){renderer.render(scene,camera);return;}
  const u=POST.u,pr=renderer.getPixelRatio();u.thick.value=CFG.outline*pr;u.ink.value=CFG.ink;u.tanF.value=Math.tan(camera.fov*Math.PI/360);u.aspect.value=camera.aspect;
  u.near.value=camera.near;u.far.value=camera.far;u.sat.value=1+.12*CFG.style;u.fogD.value=scene.fog.density;
  renderer.shadowMap.needsUpdate=true;
  camera.layers.set(0);renderer.setRenderTarget(POST.rt);renderer.clear();renderer.render(scene,camera);
  renderer.setRenderTarget(null);renderer.clear();renderer.render(POST.scene,POST.cam);
  camera.layers.set(1);renderer.render(scene,camera);camera.layers.set(0);}
let lastShadowQ=CFG.shadows||2;
function setShadowQuality(q){CFG.shadows=q;if(q>0)lastShadowQ=q;const sz=[0,1024,2048,4096][q]||0;sun.castShadow=q>0;shadows=q>0;
  if(sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}
