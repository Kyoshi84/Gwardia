// ===================== geometry kit: buckets merged per chunk and material, atlas shader =====================
class Bucket{constructor(){this.P=[];this.N=[];this.U=[];this.T=[];this.C=[];}}
const K={m:new THREE.Matrix4(),nm:new THREE.Matrix3(),yaw:0,stack:[]};
const _v=new THREE.Vector3(),_n=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3();
K.at=(x,y,z,yaw=0)=>{K.m.makeRotationY(yaw).setPosition(x,y,z);K.yaw=yaw;K.nm.getNormalMatrix(K.m);K.stack.length=0;};
K.push=(x,y,z,yaw=0)=>{K.stack.push([K.m.clone(),K.yaw]);K.m.multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));K.yaw+=yaw;K.nm.getNormalMatrix(K.m);};
K.pop=()=>{const [m,y]=K.stack.pop();K.m.copy(m);K.yaw=y;K.nm.getNormalMatrix(K.m);};
K.world=(x,y,z)=>_v.set(x,y,z).applyMatrix4(K.m).clone();
function pushV(b,p,n,uv,tile,col){_v.set(p[0],p[1],p[2]).applyMatrix4(K.m);_n.set(n[0],n[1],n[2]).applyMatrix3(K.nm).normalize();
  b.P.push(_v.x,_v.y,_v.z);b.N.push(_n.x,_n.y,_n.z);b.U.push(uv[0],uv[1]);b.T.push(tile[0],tile[1],tile[2],tile[3]);b.C.push(col[0],col[1],col[2]);}
function faceN(a,b,c){_a.fromArray(a);_b.fromArray(b).sub(_a);_c.fromArray(c).sub(_a);_b.cross(_c).normalize();return [_b.x,_b.y,_b.z];}
function quad(b,a,bb,c,d,ua,ub,uc,ud,tile,col){const n=faceN(a,bb,d);pushV(b,a,n,ua,tile,col);pushV(b,bb,n,ub,tile,col);pushV(b,c,n,uc,tile,col);pushV(b,a,n,ua,tile,col);pushV(b,c,n,uc,tile,col);pushV(b,d,n,ud,tile,col);}
function tri(b,a,bb,c,ua,ub,uc,tile,col){const n=faceN(a,bb,c);pushV(b,a,n,ua,tile,col);pushV(b,bb,n,ub,tile,col);pushV(b,c,n,uc,tile,col);}
const WHITE=[1,1,1];
// box with its base at y; side uv in metres (tu wide, tv tall per tile)
function box(b,x,y,z,w,h,d,tile,col=WHITE,o={}){
  const tu=o.tu||6,tv=o.tv||3.1,v0=o.v0||0,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h,tl=tileOf(tile),V1=v0+h/tv;
  const side=(a,bb,len)=>quad(b,[a[0],y,a[1]],[bb[0],y,bb[1]],[bb[0],y1,bb[1]],[a[0],y1,a[1]],[0,v0],[len/tu,v0],[len/tu,V1],[0,V1],tl,col);
  if(!o.skip||!o.skip.includes('f'))side([x0,z1],[x1,z1],w);
  if(!o.skip||!o.skip.includes('b'))side([x1,z0],[x0,z0],w);
  if(!o.skip||!o.skip.includes('r'))side([x1,z1],[x1,z0],d);
  if(!o.skip||!o.skip.includes('l'))side([x0,z0],[x0,z1],d);
  if(!o.noTop){const tt=tileOf(o.top!==undefined?o.top:T.ST_PLAIN);quad(b,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,0],[w/4,0],[w/4,d/4],[0,d/4],tt,o.topCol||col);}
  if(o.bottom){const tt=tileOf(o.bottom);quad(b,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[0,0],[w/4,0],[w/4,d/4],[0,d/4],tt,col);}
  if(o.solid)solidBox(x,y,z,w,h,d,o.solidV);
}
function solidBox(x,y,z,w,h,d,v=1){const c=K.world(x,y+h,z);solidRect(c.x,c.z,w-0.2,d-0.2,K.yaw,c.y,v);}
// cylinder / cone (r1=0) with smooth normals
function cyl(b,x,y,z,r0,r1,h,seg,tile,col=WHITE,o={}){
  // conical roofs become witch-hat spires: a flared skirt under a taller, slimmer cone
  if(o.roof&&r1===0&&!o.plain&&r0>1.6){const hb=h*.2,oo=Object.assign({},o,{plain:true});cyl(b,x,y,z,r0*1.14,r0*.64,hb,seg,tile,col,oo);cyl(b,x,y+hb,z,r0*.64,0,h*1.38-hb,seg,tile,col,oo);return;}
  const tl=o.roof?roofTile(tile):tileOf(tile),tu=o.tu||(o.roof?4:6),tv=o.tv||(o.roof?4:3.1),rot=o.rot||0;
  const slant=Math.hypot(h,r0-r1),ny=(r0-r1)/slant,nr=h/slant,circ=2*Math.PI*r0;
  for(let i=0;i<seg;i++){const a0=rot+i/seg*Math.PI*2,a1=rot+(i+1)/seg*Math.PI*2;
    const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const A=[x+c0*r0,y,z+s0*r0],B=[x+c1*r0,y,z+s1*r0],C=[x+c1*r1,y+h,z+s1*r1],Dd=[x+c0*r1,y+h,z+s0*r1];
    const nA=[c0*nr,ny,s0*nr],nB=[c1*nr,ny,s1*nr],u0=i/seg*circ/tu,u1=(i+1)/seg*circ/tu,vv=(o.roof?slant:h)/tv;
    // winding: outward faces seen from outside => (B,A,D,C)
    pushV(b,B,nB,[u0,0],tl,col);pushV(b,A,nA,[u1,0],tl,col);pushV(b,Dd,nA,[u1,vv],tl,col);
    pushV(b,B,nB,[u0,0],tl,col);pushV(b,Dd,nA,[u1,vv],tl,col);if(r1>0)pushV(b,C,nB,[u0,vv],tl,col);else pushV(b,[x+(c0+c1)/2*0.001,y+h,z],nB,[u0,vv],tl,col);
    if(o.cap&&r1>0){const tc=tileOf(o.capTile!==undefined?o.capTile:T.ST_PLAIN);pushV(b,[x,y+h,z],[0,1,0],[0,0],tc,col);pushV(b,C,[0,1,0],[s1*r1/4,c1*r1/4],tc,col);pushV(b,Dd,[0,1,0],[s0*r1/4,c0*r1/4],tc,col);}}
  if(o.solid){const c=K.world(x,y+h,z);solidCircle(c.x,c.z,Math.max(r0,r1)-0.1,c.y+(o.extraTop||0),o.solidV||1);}
}
// gabled roof, ridge along local x, eaves at height y. Cartoon profile: a steep upper slope that kicks out
// into a flatter, wider eave (bell-cast), so roofs read as big hats from above and from the street.
function gable(bw,br,x,y,z,len,span,rh,o={}){
  const kick=o.kick!==false&&span>3.2;
  const oe=(o.oe!==undefined?o.oe:0.5)+(kick?.35:0),og=o.og!==undefined?o.og:0.3,rt=roofTile(o.roof!==undefined?o.roof:R_CLAY),rc=o.rcol||WHITE;
  const half=span/2,X0=x-len/2-og,X1=x+len/2+og,L=(len+2*og)/4;
  const hb=kick?half*.68:0,ml=kick?.55*rh/half:rh/half,yb=kick?y+ml*(half-hb):y+rh,Ye=y-ml*oe;
  const slLow=Math.hypot(half+oe-hb,yb-Ye)/4,slUp=Math.hypot(hb,y+rh-yb)/4;
  for(const s of [1,-1]){const Ze=z+s*(half+oe),Zb=z+s*hb;
    const A=[s>0?X0:X1,Ye,Ze],B=[s>0?X1:X0,Ye,Ze],C=[s>0?X1:X0,yb,Zb],Dd=[s>0?X0:X1,yb,Zb];
    if(kick){quad(br,A,B,C,Dd,[0,0],[L,0],[L,slLow],[0,slLow],rt,rc);
      quad(br,Dd,C,[C[0],y+rh,z],[Dd[0],y+rh,z],[0,slLow],[L,slLow],[L,slLow+slUp],[0,slLow+slUp],rt,rc);}
    else quad(br,A,B,[B[0],y+rh,z],[A[0],y+rh,z],[0,0],[L,0],[L,slLow],[0,slLow],rt,rc);}
  if(o.noGables)return;
  const gt=tileOf(o.gt!==undefined?o.gt:T.TIM_GABLE),gc=o.gcol||WHITE,tu=o.tu||6,tv=o.tv||3.1,v0=o.v0||0;
  const uv=(zz,yy,sx)=>[(half+sx*(zz-z)>=0?half-sx*(zz-z):0)/tu,v0+(yy-y)/tv];
  for(const sx of [1,-1]){if(o.skipGable===sx)continue;const X=x+sx*len/2;
    const a=[X,y,z+sx*half],b2=[X,y,z-sx*half],c=[X,y+rh,z];
    if(!kick){tri(bw,a,b2,c,uv(a[2],y,sx),uv(b2[2],y,sx),uv(z,y+rh,sx),gt,gc);continue;}
    const ka=[X,yb,z+sx*hb],kb=[X,yb,z-sx*hb];
    tri(bw,a,b2,kb,uv(a[2],y,sx),uv(b2[2],y,sx),uv(kb[2],yb,sx),gt,gc);tri(bw,a,kb,ka,uv(a[2],y,sx),uv(kb[2],yb,sx),uv(ka[2],yb,sx),gt,gc);
    tri(bw,ka,kb,c,uv(ka[2],yb,sx),uv(kb[2],yb,sx),uv(z,y+rh,sx),gt,gc);}
}
function pyramid(br,x,y,z,w,d,h,tile,col=WHITE,o={}){h*=1.3;w*=1.08;d*=1.08;const rt=roofTile(tile),x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,t=[x,y+h,z],sl=Math.hypot(h,Math.max(w,d)/2)/4;
  tri(br,[x0,y,z1],[x1,y,z1],t,[0,0],[w/4,0],[w/8,sl],rt,col);tri(br,[x1,y,z1],[x1,y,z0],t,[0,0],[d/4,0],[d/8,sl],rt,col);
  tri(br,[x1,y,z0],[x0,y,z0],t,[0,0],[w/4,0],[w/8,sl],rt,col);tri(br,[x0,y,z0],[x0,y,z1],t,[0,0],[d/4,0],[d/8,sl],rt,col);}
function crenel(b,x,y,z,w,d,tile=T.ST_PLAIN,col=WHITE,mw=1.0,mh=1.2,th=0.6){
  box(b,x,y,z+d/2-th/2,w,0.9,th,tile,col,{tv:3});box(b,x,y,z-d/2+th/2,w,0.9,th,tile,col,{tv:3});box(b,x+w/2-th/2,y,z,th,0.9,d,tile,col,{tv:3});box(b,x-w/2+th/2,y,z,th,0.9,d,tile,col,{tv:3});
  const nx=Math.max(1,Math.floor(w/(mw*2))),nz=Math.max(1,Math.floor(d/(mw*2)));
  for(let i=0;i<=nx;i++){const xx=x-w/2+th/2+(w-th)*i/nx;box(b,xx,y+.9,z+d/2-th/2,mw,mh,th,tile,col,{tv:3});box(b,xx,y+.9,z-d/2+th/2,mw,mh,th,tile,col,{tv:3});}
  for(let i=1;i<nz;i++){const zz=z-d/2+th/2+(d-th)*i/nz;box(b,x+w/2-th/2,y+.9,zz,th,mh,mw,tile,col,{tv:3});box(b,x-w/2+th/2,y+.9,zz,th,mh,mw,tile,col,{tv:3});}}
// a single-tile decal quad facing +z (local)
function decal(b,x,y,z,w,h,tile,col=WHITE){quad(b,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],[.002,.002],[.998,.002],[.998,.998],[.002,.998],tileOf(tile),col);}

// ---------- chunks ----------
const CHK=96, chunks={};
function chunkFor(px,py){const k=(px/CHK|0)+','+(py/CHK|0);return chunks[k]||(chunks[k]={w:new Bucket(),r:new Bucket()});}
const XB={gold:new Bucket(),iron:new Bucket(),cloth:new Bucket(),ivy:new Bucket(),dark:new Bucket(),rust:new Bucket(),guardCloth:new Bucket(),blackCloth:new Bucket()};

// ---------- materials ----------
function atlasPatch(mat,pad){
  mat.onBeforeCompile=new Function('sh','const GL2='+GL2+',pad='+JSON.stringify(pad)+';('+(sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 tile;varying vec4 vTile;').replace('#include <uv_vertex>','#include <uv_vertex>\nvTile=tile;');
    const look=GL2?'textureGrad(map,tuv,dFdx(vUv)*vTile.zw,dFdy(vUv)*vTile.zw)':'texture2D(map,tuv)';
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vTile;').replace('#include <map_fragment>',
      `vec2 tuv=vTile.xy+(vec2(${pad[0]},${pad[1]})+fract(vUv)*(1.-2.*vec2(${pad[0]},${pad[1]})))*vTile.zw;vec4 texelColor=${look};texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;`);}).toString()+')(sh);');
  mat.customProgramCacheKey=()=>'atlas'+pad.join();return mat;}
const wallMat=atlasPatch(new THREE.MeshLambertMaterial({map:wallAtlas,vertexColors:true}),[2/512,2/256]);
const roofMat=atlasPatch(new THREE.MeshLambertMaterial({map:roofAtlas,vertexColors:true,side:THREE.DoubleSide}),[2/512,2/512]);
const goldMat=new THREE.MeshPhongMaterial({color:0x9a7a32,specular:0x8a7040,shininess:40,vertexColors:true});
const ironMat=new THREE.MeshPhongMaterial({color:0x3a3a3c,specular:0x555555,shininess:30,vertexColors:true});
const rustMat=new THREE.MeshLambertMaterial({color:0x5a3826,vertexColors:true});
const clothMat=new THREE.MeshLambertMaterial({map:bannerTex,side:THREE.DoubleSide,alphaTest:.5,vertexColors:true});
const guardClothMat=new THREE.MeshLambertMaterial({map:guardBannerTex,side:THREE.DoubleSide,alphaTest:.5,vertexColors:true});
const blackClothMat=new THREE.MeshLambertMaterial({map:blackBannerTex,side:THREE.DoubleSide,alphaTest:.5,vertexColors:true});
const ivyMat=new THREE.MeshLambertMaterial({map:ivyTex,side:THREE.DoubleSide,alphaTest:.45,vertexColors:true});ivyMat.userData.noInk=true;
const darkMat=new THREE.MeshBasicMaterial({color:0x0a0908});
function meshFrom(b,mat,cast=true){if(!b.P.length)return null;const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.C,3));
  if(b.T.length)g.setAttribute('tile',new THREE.Float32BufferAttribute(b.T,4));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
function flushChunks(){for(const k in chunks){const c=chunks[k];meshFrom(c.w,wallMat);meshFrom(c.r,roofMat);}
  meshFrom(XB.gold,goldMat);meshFrom(XB.iron,ironMat);meshFrom(XB.rust,rustMat);meshFrom(XB.cloth,clothMat,false);meshFrom(XB.guardCloth,guardClothMat,false);meshFrom(XB.blackCloth,blackClothMat,false);
  meshFrom(XB.ivy,ivyMat,false);meshFrom(XB.dark,darkMat,false);}
