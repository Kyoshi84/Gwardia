// ===================== row houses: joined blocks, heights by district and function =====================
// house: [cx, cy, len, depth, ang, storeys, gableToStreet, style, colour, base, slopeRange]
const ST_TIMBER=0,ST_PLASTER=1,ST_STONE=2,ST_WARE=3,ST_RURAL=4;
const TINT_PLASTER=[[1,.97,.92],[.98,.9,.78],[.95,.84,.8],[.9,.9,.88],[.86,.66,.6],[.96,.93,.84],[.92,.86,.74],[.84,.8,.76]];
const TINT_ROOF=[[1,1,1],[.9,.86,.84],[.78,.72,.7],[1,.92,.86],[.86,.8,.78],[.72,.66,.64],[.95,.95,.95],[.8,.76,.74]];
const chimneys=[], shopSigns=[], houseList=[];
const DROOF={1:[[R_DARK,[.9,.92,.96]],[R_DARK,[.74,.74,.78]],[R_SLATE,[.5,.74,.56]],[R_DARK,[1,.9,.84]]],2:[[R_CLAY,[1,1.14,.9]],[R_DARK,[1.08,1,.88]],[R_CLAY,[.9,1.02,.8]]],
  3:[[R_CLAY,[1,1,1]],[R_CLAY,[1.06,.9,.88]],[R_CLAY,[.92,.94,.96]],[R_DARK,[1.1,.9,.85]]],4:[[R_CLAY,[.78,.58,.7]],[R_CLAY,[.7,.5,.6]],[R_SLATE,[.9,.9,.96]]],
  5:[[R_DARK,[.95,.95,.9]],[R_CLAY,[.78,.86,.82]],[R_DARK,[.8,.8,.76]]],6:[[R_SLATE,[.86,.88,.96]],[R_SLATE,[.48,.72,.54]],[R_CLAY,[.72,.54,.62]]],7:[[R_SLATE,[.8,.8,.86]],[R_DARK,[.8,.78,.8]]]};
function houseCleared(h){if(Math.abs(h[0]-D.dragon.x)<19&&h[1]>D.dragon.y-2&&h[1]<D.dragon.y+13)return true;for(const L of D.landmarks){if(L[5]>0&&Math.hypot(h[0]-L[3],h[1]-L[4])<L[5])return true;}return false;}
function buildHouse(h,idx){
  const [cx,cy,L,Dp,ang,st0,gableF,sty,cv,base,rng]=h;let st=st0;
  const X=toX(cx),Z=toZ(cy),Lm=L*S,Dm=Dp*S,yaw=-ang,ck=chunkFor(cx,cy),r=rnd(idx*7919+13);
  const gTop=base+0.3+rng,gfH=sty===ST_WARE?4.2:sty===ST_RURAL?3.0:3.6,upH=3.1;
  if(h.boost)st+=h.boost;
  const ht=gTop+gfH+(st-1)*upH;
  const jt=(sty===ST_TIMBER&&st>=2)?0.62:0;
  const tint=sty===ST_STONE?[.9+r()*.1,.88+r()*.1,.84+r()*.1]:TINT_PLASTER[cv];
  const dirt=.84+r()*.16,col=[tint[0]*dirt,tint[1]*dirt,tint[2]*dirt];
  K.at(X,0,Z,yaw);
  // plinth on sloping ground
  if(rng>0.2)box(ck.w,0,base,0,Lm,gTop-base+0.05,Dm,T.ST_PLAIN,[.78,.75,.7],{tv:3,noTop:true});
  // ground floor
  const gft=h.gfTile!==undefined?h.gfTile:sty===ST_WARE?T.GF_WARE:sty===ST_RURAL?T.GF_RURAL:sty===ST_STONE?(r()<.5?T.ST_ARCADE:T.GF_SHOP):(r()<.45?T.GF_SHOP:(r()<.3?T.SHOPFRONT:T.GF_DOOR));
  box(ck.w,0,gTop,0,Lm,gfH,Dm,gft,sty===ST_STONE||gft===T.GF_SHOP?[col[0]*.95,col[1]*.95,col[2]*.95]:col,{tv:gfH,noTop:st>1});
  // upper storeys
  const upT=sty===ST_TIMBER?[T.TIM_A,T.TIM_B,T.TIM_C,T.TIM_D][cv%4]:sty===ST_PLASTER?(cv%3===2?T.BRICK:[T.PL_A,T.PL_B][cv%2]):sty===ST_STONE?T.ST_WIN:sty===ST_WARE?T.WARE_UP:T.RURAL_UP;
  const upCol=upT===T.BRICK?[dirt,dirt,dirt]:col;
  if(st>1){box(ck.w,0,gTop+gfH,0,Lm,ht-gTop-gfH,Dm+2*jt,upT,upCol,{tv:upH,noTop:true});
    if(jt>0)for(const s of [-1,1]){box(ck.w,0,gTop+gfH-.04,s*(Dm/2+jt/2),Lm,.04,jt,T.WOOD,[.75,.75,.75],{tv:1,tu:3,noTop:true,bottom:T.WOOD,skip:'lr'});
      box(ck.w,0,gTop+gfH-.25,s*(Dm/2+jt-.12),Lm,.28,.26,T.WOOD,[.7,.7,.7],{tv:1,tu:3});}}
  // roof
  const along=!gableF;              // ridge along the row
  const span=along?Dm+2*jt:Lm,len=along?Lm:Dm+2*jt;
  let rh=Math.min(span*(sty===ST_RURAL?.9:.82),sty===ST_WARE?7.5:13.5);if(sty===ST_STONE&&cv%2)rh*=.8;
  // roofs carry the colour of their quarter: Carroburg red in the trade streets, burgundy for the rich, tired brown for the poor,
  // orange-brown workshops, dark and bottle-green by the water, slate and green on the hill
  const dr=DROOF[zoneAt(X,Z)[0]],pk=dr&&sty!==ST_RURAL?dr[(cv+idx)%dr.length]:null;
  const roofT=sty===ST_RURAL?R_THATCH:pk?pk[0]:R_DARK;const wob=.94+r()*.12;
  const rcol=pk?[pk[1][0]*wob,pk[1][1]*wob,pk[1][2]*wob]:TINT_ROOF[(cv+idx)%8];
  const gtile=sty===ST_TIMBER?T.TIM_GABLE:upT;
  const stepped=gableF&&(sty===ST_PLASTER||sty===ST_STONE)&&cv%2===0;
  K.push(0,0,0,along?0:Math.PI/2);
  gable(ck.w,ck.r,0,ht,0,len,span,rh,{roof:roofT,rcol,gt:gtile,gcol:upCol,tv:upH,v0:(st-1)%1,og:stepped?0:0.3,oe:sty===ST_RURAL?0.9:0.55});
  if(stepped){ // Hanseatic stepped gables on the street ends
    const n=4;for(const sx of [1,-1])for(let i=0;i<n;i++){const z0=-span/2+i*span/(2*n),w=span-2*i*span/(2*n);
      box(ck.w,sx*(len/2),ht+i*rh/n,0,.5,rh/n+.5,w,upT,upCol,{tv:upH,top:T.ST_PLAIN});}}
  K.pop();
  // dormer on bigger roofs
  if(along&&st>=3&&r()<.4&&Lm>7){const dz=span*.22;for(const s of r()<.5?[1]:[1,-1]){K.push(0,ht+rh*.25,s*dz,s>0?0:Math.PI);
    box(ck.w,0,0,0,2.4,2.2,2.2,upT,upCol,{tv:upH,noTop:true});K.push(0,0,0,Math.PI/2);gable(ck.w,ck.r,0,2.2,0,2.4,2.6,1.4,{roof:roofT,rcol,gt:gtile,gcol:upCol,tv:upH,oe:.2,og:.15});K.pop();K.pop();}}
  // chimney
  if(sty!==ST_RURAL||r()<.3){if(r()<.75){const u=(r()-.5)*len*.6,v=(r()-.5)*span*.25;const lx=along?u:v,lz=along?v:u;
    const chH=rh+2.2;box(ck.w,lx,ht+rh*0.2,lz,1.15,chH-rh*.2,1.15,T.ST_PLAIN,[.78,.68,.6],{tv:3});box(ck.w,lx,ht+chH-.1,lz,1.6,.45,1.6,T.ST_PLAIN,[.6,.52,.46],{tv:3});
    const c=K.world(lx,ht+chH+.5,lz);chimneys.push([c.x,c.y,c.z]);}}
  solidRect(X,Z,Lm-0.3,Dm-0.3,yaw,ht+rh*.8);
  houseList.push({x:X,z:Z,yaw,Lm,Dm,jt,gTop,ht,idx,sty,st,tag:h.tagged||null});h.builtIdx=idx;
  // occasional shop sign on trade streets
  if((sty===ST_TIMBER||sty===ST_PLASTER)&&r()<.12)shopSigns.push({h:houseList[houseList.length-1],icon:(r()*8|0)});
}
function buildHouses(){let i=0;for(const h of D.houses){if(houseCleared(h)){h.cleared=true;continue;}buildHouse(h,i++);}}
