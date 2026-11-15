// ===================== core: renderer, scene, sky, light, heightmap, collision =====================
const D=window.CB, IMG=window.CB_IMG;
const S=3;                       // metres per map pixel
const W=D.W, H=D.H, G=D.G;       // map size, collision grid oversampling
const toX=px=>(px-W/2)*S, toZ=py=>(py-H/2)*S;
const toPx=x=>x/S+W/2, toPy=z=>z/S+H/2;
const touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const $=id=>document.getElementById(id);
function rnd(a){let s=a%2147483647||1;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;}}
const rand=rnd(20261104);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);

const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!touch,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,touch?1.25:1.75));
renderer.setSize(innerWidth,innerHeight);
const GL2=renderer.capabilities.isWebGL2;
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy());
let shadows=!touch;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const FOG=new THREE.Color(0xb9b3a2);
scene.fog=new THREE.FogExp2(FOG,0.0015);
scene.background=FOG;
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.35,3200);

// ---------- sky: gradient, drifting clouds, a sun that breaks through ----------
const SUNDIR=new THREE.Vector3(-0.5,0.62,0.6).normalize();
const NOISE_GLSL=`
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vnoise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}`;
function fr(x){return x-Math.floor(x);}
function hash12(x,y){let a=fr(x*.1031),b=fr(y*.1031),c=fr(x*.1031);const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fr((a+b)*c);}
function vnoise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  return lerp(lerp(hash12(ix,iy),hash12(ix+1,iy),fx),lerp(hash12(ix,iy+1),hash12(ix+1,iy+1),fx),fy);}
function fbm(x,y){let v=0,a=.5;for(let i=0;i<5;i++){v+=a*vnoise(x,y);x=x*2.03+17.1;y=y*2.03+9.2;a*=.5;}return v;}
const skyU={moonDir:{value:new THREE.Vector3(0,1,0)},night:{value:0},sunDir:{value:SUNDIR.clone()},time:{value:0},cover:{value:0.52},zen:{value:new THREE.Color(0x4f76a0)},hor:{value:new THREE.Color(0xc4bda8)},light:{value:1}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:skyU,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sunDir,moonDir,zen,hor;uniform float time,cover,light,night;varying vec3 vP;${NOISE_GLSL}
  void main(){vec3 d=normalize(vP);float h=max(d.y,0.);
    vec3 col=mix(hor,zen,pow(h,.55));
    float sd=max(dot(d,sunDir),0.);
    col+=vec3(1.,.86,.62)*pow(sd,6.)*.22*light;
    vec2 uv=d.xz/(d.y+.09)*1.1+vec2(time*.012,time*.004);
    float n=fbm(uv*.9), n2=fbm(uv*.9+sunDir.xz*.18);
    float dens=smoothstep(cover-.2,cover+.22,n)*smoothstep(0.,.18,d.y);
    float lit=clamp(.55+(n-n2)*3.2,0.,1.);
    vec3 cl=mix(vec3(.36,.37,.40),vec3(.86,.84,.80),lit)*mix(.7,1.,light);
    cl=mix(cl,mix(vec3(.05,.065,.11),vec3(.2,.24,.36),lit),night);
    cl+=vec3(1.,.9,.7)*pow(sd,10.)*.5*(1.-dens*.6);
    col=mix(col,cl,dens*.94);
    float disc=smoothstep(.9994,.9998,sd);
    col+=vec3(1.,.95,.85)*disc*(1.-dens)*1.6;
    // night: stars, a cratered moon with a soft glow, clouds lit from behind
    if(night>.01){vec3 sp=floor(d*260.);float hh=fract(sin(dot(sp,vec3(12.9898,78.233,37.719)))*43758.5453);
      float st=step(.9972,hh)*smoothstep(.02,.3,d.y)*(.55+.45*sin(time*2.6+hh*90.));float st2=step(.9992,hh)*smoothstep(.02,.3,d.y);
      col+=vec3(.85,.9,1.)*(st*.8+st2)*night*(1.-dens);
      float md=max(dot(d,moonDir),0.);vec3 off=d-moonDir;float crat=fbm(off.xy*520.+off.zz*430.);
      float mdisc=smoothstep(.99935,.99965,md);vec3 mc=mix(vec3(.62,.66,.74),vec3(.92,.93,.88),smoothstep(.25,.75,crat));
      col+=mc*mdisc*night*(1.-dens*.9)*.78;col+=vec3(.45,.55,.85)*(pow(md,90.)*.55+pow(md,14.)*.1)*night*(1.-dens*.5);
      col+=vec3(.5,.58,.8)*pow(md,40.)*dens*night*.25;}
    col=mix(col,hor,smoothstep(.12,0.,d.y)*.85);
    gl_FragColor=vec4(col,1.);}`}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
function cloudAtSun(t){const d=SUNDIR;const u=d.x/(d.y+.09)*1.1+t*.012,v=d.z/(d.y+.09)*1.1+t*.004;const n=fbm(u*.9,v*.9);
  const c=skyU.cover.value;return smooth(clamp((n-(c-.2))/.42,0,1));}

const hemi=new THREE.HemisphereLight(0xbcc6de,0x80695a,0.64);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2b4,1.0);
sun.castShadow=shadows; sun.shadow.mapSize.set(2048,2048);
const sc=sun.shadow.camera; sc.left=-95;sc.right=95;sc.top=95;sc.bottom=-95;sc.near=10;sc.far=600;
sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.5;
scene.add(sun); scene.add(sun.target);

// ---------- heightmap (decoded from data) ----------
const HT=new Float32Array(W*H), STEEP=new Uint8Array(W*H);
function terrainH(px,py){ // bilinear, map px
  px=clamp(px,0,W-1.001);py=clamp(py,0,H-1.001);const x=Math.floor(px),y=Math.floor(py),fx=px-x,fy=py-y,i=y*W+x;
  return lerp(lerp(HT[i],HT[i+1],fx),lerp(HT[i+W],HT[i+W+1],fx),fy);}
const groundAtW=(x,z)=>terrainH(toPx(x),toPy(z));

// ---------- collision grid (G cells per px): 0 free 1 building 2 water 3 wall 4 steep 5 prop ----------
const GW=W*G, GH=H*G;
const grid=new Uint8Array(GW*GH), deck=new Float32Array(GW*GH).fill(-99), hgt=new Float32Array(GW*GH);
function gIdx(x,z){const gx=Math.floor(toPx(x)*G),gy=Math.floor(toPy(z)*G);if(gx<0||gy<0||gx>=GW||gy>=GH)return -1;return gy*GW+gx;}
function cell(x,z){const i=gIdx(x,z);return i<0?9:grid[i];}
function groundH(x,z){const t=groundAtW(x,z);const fx=toPx(x)*G-.5,fy=toPy(z)*G-.5,gx=Math.floor(fx),gy=Math.floor(fy);
  if(gx<0||gy<0||gx>=GW-1||gy>=GH-1)return t;const i=gy*GW+gx,a=deck[i],b=deck[i+1],c=deck[i+GW],d=deck[i+GW+1];
  if(a<-90&&b<-90&&c<-90&&d<-90)return t; // no deck here: plain ground
  const u=fx-gx,v=fy-gy,f=q=>q<-90?t:q;return Math.max(t,lerp(lerp(f(a),f(b),u),lerp(f(c),f(d),u),v));}
function topAt(x,z){const i=gIdx(x,z);const t=groundH(x,z);return i<0?t:Math.max(t,hgt[i]);}
// world-space rotated rectangle -> grid (value v), camera-occlusion top height
function solidRect(cx,cz,w,d,yaw,top,v=1){
  const c=Math.cos(yaw),s=Math.sin(yaw),hw=w/2,hd=d/2,R=Math.hypot(hw,hd);
  const gx0=Math.floor(toPx(cx-R)*G),gx1=Math.ceil(toPx(cx+R)*G),gy0=Math.floor(toPy(cz-R)*G),gy1=Math.ceil(toPy(cz+R)*G);
  for(let gy=Math.max(0,gy0);gy<Math.min(GH,gy1);gy++)for(let gx=Math.max(0,gx0);gx<Math.min(GW,gx1);gx++){
    const x=((gx+.5)/G-W/2)*S-cx,z=((gy+.5)/G-H/2)*S-cz;
    // local coords: rotationY(yaw) maps local x to (c,0,-s)
    const lx=x*c-z*s,lz=x*s+z*c;
    if(Math.abs(lx)<=hw&&Math.abs(lz)<=hd){const i=gy*GW+gx;if(v!==0)grid[i]=v;if(top!==undefined&&top>hgt[i])hgt[i]=top;}}}
function solidCircle(cx,cz,r,top,v=1){
  const gx0=Math.floor(toPx(cx-r)*G),gx1=Math.ceil(toPx(cx+r)*G),gy0=Math.floor(toPy(cz-r)*G),gy1=Math.ceil(toPy(cz+r)*G);
  for(let gy=Math.max(0,gy0);gy<Math.min(GH,gy1);gy++)for(let gx=Math.max(0,gx0);gx<Math.min(GW,gx1);gx++){
    const x=((gx+.5)/G-W/2)*S-cx,z=((gy+.5)/G-H/2)*S-cz;if(x*x+z*z>r*r)continue;const i=gy*GW+gx;if(v!==0)grid[i]=v;if(top!==undefined&&top>hgt[i])hgt[i]=top;}}
function freeLine(x0,z0,x1,z1,wid,deckFn){ // clear a walkway and give it a deck height
  const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/(S/G/2));const nx=-(z1-z0)/L,nz=(x1-x0)/L;
  for(let i=0;i<=n;i++){const t=i/n;for(let k=-wid/2;k<=wid/2;k+=S/G/2){const x=x0+(x1-x0)*t+nx*k,z=z0+(z1-z0)*t+nz*k;const j=gIdx(x,z);if(j<0)continue;
    grid[j]=0;if(deckFn){const h=deckFn(t);deck[j]=h;}}}}
function loadImg(src){return new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.src=src;});}
function imgData(im){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,im.width,im.height).data;}
