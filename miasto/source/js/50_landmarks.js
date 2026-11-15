// ===================== landmarks of Carroburg =====================
const SC=[.88,.85,.8], DK=[.5,.48,.47], PALE=[1,.98,.93], REDR=[1,.78,.72];
const npcSpots=[], flags=[], crowSpots=[], courtyardGrass=[];
function LM(L,yaw=0){const [n,name,kind,px,py,r,g]=L;const ck=chunkFor(px,py);K.at(toX(px),g,toZ(py),yaw);return ck;}
function goldBall(x,y,z,r=.6){cyl(XB.gold,x,y,z,r*.3,r*.3,r*1.5,6,0);cyl(XB.gold,x,y+r*1.5,z,r,r*.2,r*1.4,8,0);cyl(XB.gold,x,y+r*2.9,z,.08,.02,r*2.5,4,0);}
function sigmarComet(x,y,z){box(XB.gold,x,y,z,.3,4,.3,0,WHITE,{noTop:false});box(XB.gold,x,y+2.6,z,2.2,.3,.3,0);cyl(XB.gold,x,y+4,z,.5,0,1.2,6,0);}
function hangBanner(bucket,x,y,z,w,h,yawFace=0){K.push(x,y,z,yawFace);const t=[0,0,1,1];quad(bucket,[-w/2,-h,0],[w/2,-h,0],[w/2,0,0],[-w/2,0,0],[0,0],[1,0],[1,1],[0,1],t,WHITE);
  box(XB.iron,0,-.05,0,w+.4,.12,.12,0);K.pop();}
function columns(b,x0,x1,z,n,y,h,r=.75,tile=T.MARBLE,col=PALE){for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/(n-1);cyl(b,x,y,z,r,r*.88,h,10,tile,col,{tu:3,tv:h});box(b,x,y,z,r*2.4,.6,r*2.4,tile,col,{tv:3});box(b,x,y+h-.5,z,r*2.4,.5,r*2.4,tile,col,{tv:3});}}

const BUILD={
  cathedral(L){const ck=LM(L,0),w=ck.w,rf=ck.r;
    box(w,0,-4,0,56,28,20,T.ST_GOTH,SC,{tu:7,tv:9,solid:true});
    for(const s of [-1,1]){box(w,-2,-4,s*14,50,18,8,T.ST_GOTH,SC,{tu:7,tv:7,solid:true});K.push(-2,14,s*14,0);gable(w,rf,0,0,0,50,8,3.2,{roof:R_SLATE,noGables:true});K.pop();
      for(let x=-24;x<=22;x+=8){box(w,x,-4,s*18.8,1.8,21,2.6,T.ST_PLAIN,SC,{tv:3});cyl(w,x,17,s*18.8,1.1,0,4.5,4,T.ST_PLAIN,SC,{rot:Math.PI/4});
        box(w,x,20,s*14.5,1.2,1.4,8.5,T.ST_PLAIN,SC,{tv:3});cyl(w,x,24,s*10.6,.7,0,3,4,T.ST_PLAIN,SC,{rot:Math.PI/4});}}
    gable(w,rf,0,24,0,56,20,15,{roof:R_SLATE,gt:T.ST_PLAIN,gcol:SC,tv:3});box(XB.gold,0,39,0,54,.25,.4,0);
    K.push(10,0,0,Math.PI/2);box(w,0,-4,0,46,30,15,T.ST_GOTH,SC,{tu:7,tv:9,solid:true});gable(w,rf,0,26,0,46,15,12,{roof:R_SLATE,gt:T.ST_PLAIN,gcol:SC});
    for(const s of [-1,1]){K.push(s*23.1,13,0,s*Math.PI/2);decal(w,0,0,0,9,9,T.ROSE);K.pop();}K.pop();
    cyl(w,28,-4,0,10.5,10.5,28,8,T.ST_GOTH,SC,{tu:7,tv:9,solid:true,rot:Math.PI/8});cyl(rf,28,24,0,12,0,13,8,R_SLATE,WHITE,{roof:true,rot:Math.PI/8});
    // crossing tower with a needle spire
    box(w,10,24,0,9,16,9,T.ST_GOTH,SC,{tu:7,tv:8});cyl(rf,10,40,0,6.6,0,26,8,R_SLATE,WHITE,{roof:true,rot:Math.PI/8});sigmarComet(10,66,0);
    // west towers + facade with the rose window
    for(const s of [-1,1]){box(w,-33,-4,s*8.5,11,46,11,T.ST_GOTH,SC,{tu:7,tv:9,solid:true});box(w,-33,42,s*8.5,9,12,9,T.ST_WIN,SC,{tv:4});crenel(w,-33,54,s*8.5,10,10);
      cyl(rf,-33,54,s*8.5,6.2,0,30,8,R_SLATE,WHITE,{roof:true,rot:Math.PI/8});sigmarComet(-33,84,s*8.5);
      for(const q of [-1,1])cyl(w,-33+q*4.6,54,s*8.5+q*4.6,.7,0,4,4,T.ST_PLAIN,SC);}
    box(w,-31,-4,0,6,38,7,T.ST_PLAIN,SC,{tv:3});K.push(-34.05,0,0,-Math.PI/2);decal(w,0,17,0,9,9,T.ROSE);decal(w,0,0,0,6,8,T.GATE);K.pop();
    box(w,-40,-4,0,8,4.4,22,T.ST_PLAIN,SC,{tv:3});box(w,-42.5,-4,0,6,4.0,24,T.ST_PLAIN,SC,{tv:3});
    hangBanner(XB.cloth,-38.6,30,-8.5,3,8,-Math.PI/2);hangBanner(XB.cloth,-38.6,30,8.5,3,8,-Math.PI/2);},

  ulric(L){const ck=LM(L,.3),w=ck.w,rf=ck.r,C=[.62,.6,.6];
    cyl(w,0,-4,0,12.5,11.5,22,12,T.ST_RUSTIC,C,{tu:8,tv:8,solid:true});cyl(w,0,18,0,12.2,12.2,1.2,12,T.ST_PLAIN,C,{cap:true});
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26;box(w,Math.cos(a)*12.6,-4,Math.sin(a)*12.6,2,18,2,T.ST_RUSTIC,C,{tv:6});}
    cyl(rf,0,19,0,13.5,0,12,12,R_SLATE,[.7,.7,.72],{roof:true});
    box(w,15,-4,0,9,40,9,T.ST_RUSTIC,C,{tu:8,tv:8,solid:true});crenel(w,15,36,0,9.4,9.4,T.ST_RUSTIC,C,1.2,1.6,.9);
    cyl(XB.iron,15,37,0,1.4,.6,1.2,8,0);{const fp=K.world(15,38.2,0);flames.push([fp.x,fp.y,fp.z]);}
    K.push(0,0,12.4,0);decal(w,0,0,0,5,7,T.GATE);K.pop();
    hangBanner(XB.cloth,0,15,13.2,3,7);},

  verena(L){const ck=LM(L,0),w=ck.w,rf=ck.r;
    box(w,-2,-4,0,22,17,15,T.MARBLE,PALE,{tu:8,tv:4,solid:true});box(w,-2,-4,0,30,5.2,22,T.MARBLE,PALE,{tv:3});
    columns(w,-12,9.5,7,6,1.2,11.4,.7);columns(w,-12,9.5,-7,6,1.2,11.4,.7);
    box(w,-1,12.6,0,25,1.6,17,T.MARBLE,PALE,{tv:3});gable(w,rf,-1,14.2,0,25,17,4.2,{roof:R_SLATE,gt:T.MARBLE,gcol:PALE,tv:4,og:.4,oe:.6});
    cyl(XB.gold,11.8,18.6,0,.3,.3,1.2,6,0);box(XB.gold,11.8,19.8,0,.2,.2,3,0);},

  drakschloss(L){const ck=LM(L,0),w=ck.w,rf=ck.r,C=[.62,.6,.6],Cd=[.5,.49,.5],r=rnd(88);
    const hw=34;
    // curtain wall with a broken parapet, gate to the north
    for(const [x,z,ww,dd] of [[0,hw,2*hw,3],[hw,0,3,2*hw],[-hw,0,3,2*hw],[-hw/2-5,-hw,hw-10,3],[hw/2+5,-hw,hw-10,3]]){box(w,x,-5,z,ww,18,dd,T.ST_DARK,C,{tv:5,solid:true,solidV:3});
      const n=Math.floor(Math.max(ww,dd)/2.2);for(let i=0;i<n;i++){if(r()<.3)continue;const t=(i+.5)/n-.5;box(w,x+(ww>dd?t*ww:0),13,z+(ww>dd?0:t*dd),ww>dd?1.1:dd,1+r()*.9,ww>dd?dd:1.1,T.ST_DARK,C,{tv:3});}
      if(r()<.8)ivyPatch(toX(L[3])+x,L[6],toZ(L[4])+z,ww>dd?0:Math.PI/2,(ww>dd?dd:ww)/2+.08,Math.max(ww,dd)*.35,6+r()*6),K.at(toX(L[3]),L[6],toZ(L[4]),0);}
    for(const [x,z,broken] of [[-hw,-hw,0],[hw,-hw,1],[-hw,hw,1],[hw,hw,0]]){cyl(w,x,-5,z,6,5.4,broken?19:25,12,T.ST_DARK,Cd,{tu:7,tv:5,solid:true,solidV:3});
      if(broken){for(let i=0;i<7;i++){const a=i/7*Math.PI*2;if(r()<.35)continue;box(w,x+Math.cos(a)*4.6,14,z+Math.sin(a)*4.6,2,1+r()*3,2,T.ST_DARK,Cd,{tv:3});}}
      else cyl(rf,x,20,z,6.8,0,11,12,R_SLATE,[.55,.55,.6],{roof:true});}
    // gatehouse: dark empty arch, one gate leaf fallen
    for(const s of [-1,1])box(w,s*6.5,-5,-hw,5,24,7,T.ST_DARK,C,{tv:5,solid:true,solidV:3});
    box(w,0,8,-hw,8.2,11,7,T.ST_SLIT,C,{tv:5,bottom:T.ST_DARK});crenel(w,0,19,-hw,18,7,T.ST_DARK,C);
    K.push(1.5,.15,-hw+6,0.15);box(w,0,0,0,4,.35,6,T.WOOD,[.5,.45,.4],{tv:1,tu:2});K.pop();
    // the keep
    box(w,4,-6,8,30,42,22,T.ST_SLIT,C,{tu:6,tv:4.2,solid:true});
    K.push(4,36,8,0);gable(w,rf,-8.5,0,0,13,22.6,12,{roof:R_SLATE,rcol:[.55,.55,.6],gt:T.ST_DARK,gcol:C,og:0,skipGable:1});
    gable(w,rf,11,0,0,8,22.6,12,{roof:R_SLATE,rcol:[.55,.55,.6],gt:T.ST_DARK,gcol:C,og:0,skipGable:-1});
    for(let x=-1.5;x<=6;x+=1.1){K.push(x,0,0,0);for(const s of [-1,1]){K.push(0,0,s*5.6,0);box(w,0,0,0,.35,.35,11.6,T.WOOD,[.45,.4,.36],{tv:1,tu:3});K.pop();}K.pop();}
    box(w,2.2,11.6,0,8.5,.4,.4,T.WOOD,[.45,.4,.36],{tv:1,tu:3});
    for(const [x,z,cone] of [[-15,-11,1],[15,-11,0],[-15,11,1],[15,11,1]]){cyl(w,x,0,z,2.4,2.4,7,10,T.ST_DARK,Cd,{tv:4});if(cone)cyl(rf,x,7,z,3,0,6,10,R_SLATE,[.5,.5,.55],{roof:true});}
    K.pop();
    // great tower
    box(w,-12,-6,-6,12,70,12,T.ST_SLIT,Cd,{tu:6,tv:4.4,solid:true});box(w,-12,64,-6,14,2,14,T.ST_DARK,Cd,{tv:3});crenel(w,-12,66,-6,14,14,T.ST_DARK,Cd);
    pyramid(rf,-12,66.5,-6,12,12,18,R_SLATE,[.5,.5,.55]);cyl(XB.iron,-12,84.5,-6,.12,.05,5,4,0);crowSpots.push([toX(L[3])-12,L[6]+80,toZ(L[4])-6]);
    // chains: across the door and draped from the great tower to the keep
    K.push(4,0,-3.05,0);decal(w,0,0,0,5,7.5,T.GATE);K.pop();
    chainLine([toX(L[3])+1.5,L[6]+7,toZ(L[4])-3.4],[toX(L[3])+6.5,L[6]+.5,toZ(L[4])-3.4],9);chainLine([toX(L[3])+6.5,L[6]+7,toZ(L[4])-3.4],[toX(L[3])+1.5,L[6]+.5,toZ(L[4])-3.4],9);
    chainLine([toX(L[3])-6,L[6]+44,toZ(L[4])-6],[toX(L[3])-11,L[6]+36,toZ(L[4])-3],40,3);chainLine([toX(L[3])-6,L[6]+30,toZ(L[4])-.5],[toX(L[3])+19,L[6]+30,toZ(L[4])-3.2],60,4);
    for(let i=0;i<8;i++)ivyPatch(toX(L[3])+4+(r()-.5)*24,L[6],toZ(L[4])+8,0,11.1,4+r()*6,8+r()*16),K.at(toX(L[3]),L[6],toZ(L[4]),0);
    ivyPatch(toX(L[3])-12,L[6],toZ(L[4])-6,Math.PI/2,6.1,7,28);K.at(toX(L[3]),L[6],toZ(L[4]),0);
    for(let i=0;i<22;i++){const x=(r()-.5)*60,z=(r()-.5)*60;if(Math.abs(x-4)<17&&Math.abs(z-8)<13||Math.abs(x+12)<8&&Math.abs(z+6)<8)continue;K.push(x,-.3,z,r()*3);box(w,0,0,0,.8+r()*1.8,.5+r()*1.2,.8+r()*1.4,T.ST_DARK,C,{tv:2});K.pop();}
    courtyardGrass.push([toX(L[3]),L[6]+.12,toZ(L[4]),hw*2-4]);
    for(let i=0;i<26;i++){const x=(r()-.5)*62,z=(r()-.5)*62;if(Math.abs(x-4)<17&&Math.abs(z-8)<13||Math.abs(x+12)<8&&Math.abs(z+6)<8)continue;extraBushes.push([toX(L[3])+x,L[6],toZ(L[4])+z,.5+r()*.9]);}
    deadTrees.push([toX(L[3])+22,L[6],toZ(L[4])-20],[toX(L[3])-24,L[6],toZ(L[4])+22]);},

  elector(L){const ck=LM(L,0),w=ck.w,rf=ck.r,C=[.86,.82,.76];
    box(w,0,-4,0,56,6,38,T.ST_PLAIN,[.8,.77,.72],{tv:3});
    box(w,0,2,0,54,8,36,T.ST_PLAIN,C,{tv:4,solid:true});box(w,0,10,0,54,14,36,T.ST_WIN,C,{tv:4.6});
    gable(w,rf,0,24,0,54,36,13,{roof:R_SLATE,gt:T.ST_PLAIN,gcol:C,tv:3});box(XB.gold,0,37,0,52,.3,.5,0);
    for(const [x,z] of [[-27,-18],[27,-18],[-27,18],[27,18]]){box(w,x,-4,z,11,38,11,T.ST_WIN,C,{tv:4.4,solid:true});box(w,x,34,z,12.4,1.4,12.4,T.ST_PLAIN,C,{tv:3});pyramid(rf,x,35.4,z,12.4,12.4,12,R_SLATE);goldBall(x,47.4,z,.7);}
    K.push(0,0,18.02,0);decal(w,0,2,0,7,9,T.GATE);K.pop();K.push(0,0,-18.02,Math.PI);decal(w,0,2,0,7,9,T.GATE);K.pop();
    for(const x of [-14,14]){hangBanner(XB.cloth,x,22,18.2,3.2,9);hangBanner(XB.cloth,-x,22,-18.2,3.2,9,Math.PI);}
    flags.push([toX(L[3]),L[6]+46,toZ(L[4]),'city']);},

  governor(L){const ck=LM(L,-.2),w=ck.w,rf=ck.r,C=[.98,.92,.82];
    box(w,0,-4,0,48,9.5,20,T.ST_ARCADE,[.9,.86,.8],{tu:8,tv:5,solid:true});box(w,0,5.5,0,48,9.6,20,T.PL_A,C,{tv:3.2});
    gable(w,rf,0,15.1,0,48,20,9,{roof:R_CLAY,rcol:REDR,gt:T.PL_A,gcol:C,tv:3.2});
    for(let x=-18;x<=18;x+=9)for(const s of [-1,1]){K.push(x,17,s*5,s>0?0:Math.PI);box(w,0,0,0,2.4,2.2,2,T.PL_A,C,{tv:3.2,noTop:true});K.push(0,0,0,Math.PI/2);gable(w,rf,0,2.2,0,2,2.8,1.4,{roof:R_CLAY,rcol:REDR,gt:T.PL_A,gcol:C,oe:.2,og:.1});K.pop();K.pop();}
    box(w,0,-4,10.5,9,34,9,T.ST_WIN,C,{tv:4,solid:true});for(const [x,z,a] of [[0,15.03,0],[4.53,10.5,Math.PI/2],[-4.53,10.5,-Math.PI/2]]){K.push(x,0,z,a);decal(w,0,23,0,4.5,4.5,T.CLOCK);K.pop();}
    cyl(w,0,30,10.5,3.4,3.4,4,8,T.MARBLE,PALE,{cap:true});columns(w,-2.6,2.6,13.1,3,30,3.6,.3);cyl(XB.gold,0,34,10.5,3.9,0,5,10,0);goldBall(0,39,10.5,.5);
    flags.push([toX(L[3])+Math.sin(.2)*10.5,L[6]+45,toZ(L[4])+Math.cos(.2)*10.5,'city']);
    hangBanner(XB.cloth,-12,13,10.2,2.6,7);hangBanner(XB.cloth,12,13,10.2,2.6,7);},

  barracks(L){const ck=LM(L,.4),w=ck.w,rf=ck.r;box(w,0,-4,0,30,18,14,T.ST_WIN,SC,{tv:4,solid:true,top:T.ST_PLAIN});crenel(w,0,14,0,30,14);
    box(w,-15,-4,0,8,24,8,T.ST_PLAIN,SC,{tv:3,solid:true});crenel(w,-15,20,0,8.6,8.6);flags.push([toX(L[3])-15*Math.cos(.4),L[6]+30,toZ(L[4])+15*Math.sin(.4),'guard']);
    hangBanner(XB.guardCloth,-4,12,7.1,2.4,6);hangBanner(XB.guardCloth,4,12,7.1,2.4,6);K.push(0,0,7.02,0);decal(w,0,0,0,4,5,T.GATE);K.pop();
    npcSpots.push(['guard',...lw(L,-3,9)],['guard',...lw(L,3,9)]);},

  prison(L){const ck=LM(L,.1),w=ck.w,rf=ck.r,C=[.7,.68,.66];
    box(w,0,-4,0,26,18,16,T.ST_BARRED,C,{tv:4,solid:true});crenel(w,0,14,0,26,16,T.ST_DARK,C);
    box(w,-15,-4,-6,8,30,8,T.ST_BARRED,C,{tv:4,solid:true});crenel(w,-15,26,-6,8.6,8.6,T.ST_DARK,C);pyramid(rf,-15,28,-6,7,7,5,R_SLATE,[.6,.6,.65]);
    for(const [x,z,ww,dd] of [[0,15,40,1.2],[20,4,1.2,22],[-20,8,1.2,14]])box(w,x,-3,z,ww,9,dd,T.ST_DARK,C,{tv:3,solid:true,solidV:3});
    K.push(0,0,8.02,0);decal(w,0,0,0,3.5,4.6,T.GATE);K.pop();},

  // Quarters of the Scarlet Guard: a square castle set diagonally to the streets, as on the plan —
  // curtain wall with four round corner towers, a twin-towered gatehouse, keep, barracks, stables and a drill yard
  guardfort(L){const YAW=-Math.PI/4,ck=LM(L,YAW),w=ck.w,rf=ck.r,HW=30,RED=[1,.62,.55],WH=12,WC=[.9,.87,.82];
    const X0=toX(L[3]),Z0=toZ(L[4]),g=L[6];
    const wall=(x,z,ww,dd)=>{box(w,x,-5,z,ww,WH+5,dd,T.ST_PLAIN,WC,{tv:3.2,solid:true,solidV:3,top:T.ST_PLAIN});crenel(w,x,WH,z,ww,dd,T.ST_PLAIN,WC,1.3,1.5,.8);};
    wall(0,-HW,2*HW,3.4);wall(HW,0,3.4,2*HW);wall(-HW,0,3.4,2*HW);wall(-HW/2-4.5,HW,HW-9,3.4);wall(HW/2+4.5,HW,HW-9,3.4);
    // batter at the foot of the walls
    for(const [x,z,ww,dd] of [[0,-HW-2,2*HW,1.6],[HW+2,0,1.6,2*HW],[-HW-2,0,1.6,2*HW]])box(w,x,-5,z,ww,7.5,dd,T.ST_RUSTIC,[.7,.68,.64],{tv:4,top:T.ST_PLAIN});
    // corner towers with tall red hats and banners; a half-round turret in the middle of each blind wall
    for(const [x,z] of [[-HW,-HW],[HW,-HW],[-HW,HW],[HW,HW]]){cyl(w,x,-5,z,7.4,6.6,30,14,T.ST_WIN,WC,{tv:4,tu:7,solid:true,solidV:3,extraTop:14});
      cyl(w,x,25,z,7.6,7.6,1.4,14,T.ST_PLAIN,[.8,.77,.72],{cap:true});for(let i=0;i<10;i++){const a=i/10*Math.PI*2;box(w,x+Math.cos(a)*7.1,26.4,z+Math.sin(a)*7.1,1.5,1.5,1.5,T.ST_PLAIN,WC,{tv:3});}
      cyl(rf,x,26.4,z,6.4,0,12,14,R_CLAY,RED,{roof:true});flags.push([X0+x*Math.cos(YAW)+z*Math.sin(YAW),g+47,Z0-x*Math.sin(YAW)+z*Math.cos(YAW),'guard']);}
    for(const [x,z] of [[0,-HW-1.2],[HW+1.2,0],[-HW-1.2,0]]){cyl(w,x,-5,z,4.6,4.2,WH+9,10,T.ST_PLAIN,WC,{tv:3.2,solid:true,solidV:3,extraTop:8});cyl(rf,x,WH+4,z,5.2,0,7,10,R_CLAY,RED,{roof:true});}
    // gatehouse
    for(const s of [-1,1]){box(w,s*7,-5,HW+.6,8,27,9,T.ST_WIN,WC,{tv:4,solid:true,solidV:3});crenel(w,s*7,22,HW+.6,8.6,9.6,T.ST_PLAIN,WC);pyramid(rf,s*7,23,HW+.6,7.4,8.4,7,R_CLAY,RED);
      hangBanner(XB.guardCloth,s*7,18,HW+5.2,2.6,8);}
    box(w,0,7.2,HW+.6,6.2,9.5,8,T.ST_PLAIN,WC,{tv:3,bottom:T.ST_PLAIN});crenel(w,0,16.7,HW+.6,6.2,8,T.ST_PLAIN,WC);
    for(let q=-2.7;q<=2.7;q+=.6)box(XB.iron,q,5.4,HW+4.2,.14,1.9,.14,T.BLACK);box(XB.iron,0,7.0,HW+4.2,6,.2,.2,T.BLACK);
    K.push(0,9.2,HW+4.7,0);decal(w,0,0,0,3.4,3.4,T.CLOCK,[1,.9,.8]);K.pop();
    // keep: tall donjon at the back of the yard
    box(w,0,-5,-13,17,41,17,T.ST_WIN,WC,{tv:4.2,solid:true});box(w,0,36,-13,19,1.6,19,T.ST_PLAIN,[.8,.77,.72],{tv:3});crenel(w,0,37.6,-13,19,19,T.ST_PLAIN,WC,1.3,1.6,.8);
    pyramid(rf,0,38,-13,15.5,15.5,13,R_CLAY,RED);goldBall(0,55,-13,.7);
    for(const [x,z] of [[-8.5,-21.5],[8.5,-21.5],[-8.5,-4.5],[8.5,-4.5]]){cyl(w,x,14,z,2.7,2.7,25,10,T.ST_PLAIN,WC,{tv:4});cyl(w,x,12,z,1.2,2.7,2,10,T.ST_PLAIN,WC,{tv:3});cyl(rf,x,39,z,3.2,0,7,10,R_CLAY,RED,{roof:true});}
    K.push(0,0,-4.45,0);decal(w,0,0,0,4.6,6.2,T.GATE);K.pop();hangBanner(XB.guardCloth,0,30,-4.3,3.6,11);hangBanner(XB.guardCloth,-5,22,-4.3,2.2,7);hangBanner(XB.guardCloth,5,22,-4.3,2.2,7);
    flags.push([X0+(-13)*Math.sin(YAW),g+68,Z0+(-13)*Math.cos(YAW),'guard']);
    // barracks along the left wall, stables and smithy along the right
    K.push(-HW+7.5,0,2,Math.PI/2);box(w,0,-4,0,36,7.8,10,T.ST_ARCADE,WC,{tu:8,tv:3.9,solid:true});box(w,0,3.8,0,36,3.4,11.2,T.TIM_A,[1,.96,.9],{tv:3.1,noTop:true});
    gable(w,rf,0,7.2,0,36,11.2,7.5,{roof:R_CLAY,rcol:RED,gt:T.TIM_GABLE,gcol:[1,.96,.9]});
    for(const x of [-11,0,11]){K.push(x,8.6,-3,Math.PI);box(w,0,0,0,2.4,2.2,2.2,T.TIM_C,[1,.96,.9],{tv:3.1,noTop:true});K.push(0,0,0,Math.PI/2);gable(w,rf,0,2.2,0,2.4,2.6,1.5,{roof:R_CLAY,rcol:RED,gt:T.TIM_GABLE,oe:.2,og:.15,kick:false});K.pop();K.pop();}
    box(w,-14,-3,-3.6,1.4,13,1.4,T.ST_PLAIN,[.75,.66,.6],{tv:3});box(w,12,-3,-3.6,1.4,13,1.4,T.ST_PLAIN,[.75,.66,.6],{tv:3});K.pop();
    K.push(HW-6.5,0,6,Math.PI/2);box(w,0,-4,0,26,7.4,8,T.GF_WARE,[.95,.9,.84],{tv:3.7,solid:true,noTop:true});gable(w,rf,0,3.4,0,26,8,5.5,{roof:R_DARK,rcol:[1,.86,.8],gt:T.WARE_UP,tv:3.7});K.pop();
    K.push(HW-6,0,-17,Math.PI/2);box(w,0,-4,0,9,7.6,7,T.ST_RUSTIC,[.8,.78,.74],{tv:4,solid:true,noTop:true});gable(w,rf,0,3.6,0,9,7,4.5,{roof:R_SLATE,gt:T.ST_PLAIN,tv:3});box(w,2.6,3,0,1.6,9,1.6,T.ST_PLAIN,[.7,.62,.56],{tv:3});K.pop();
    {const c=K.world(HW-6-0,14,-17+2.6);chimneys.push([c.x,c.y,c.z]);}
    for(const x of [-13,-6.5,6.5,13])hangBanner(XB.guardCloth,x,WH-1,HW+1.9,2.2,6.5);
    npcSpots.push(['guard',...lw(L,-3.6,HW+7.5)],['guard',...lw(L,3.6,HW+7.5)],['guard',...lw(L,-3.2,-1.5)],['guard',...lw(L,3.2,-1.5)],['guard',...lw(L,-9,14,Math.PI/2)],['guard',...lw(L,6,12,-Math.PI*.6)],['guard',...lw(L,0,20,Math.PI)]);
    // the drill yard: dummies, racks, stores, horses by the stables
    const cy=Math.cos(YAW),sy=Math.sin(YAW),P=(x,z)=>[X0+x*cy+z*sy,Z0-x*sy+z*cy,YAW];
    lateDecor.push(()=>{const r=rnd(1010),at=(n,x,z,ya=0,o={})=>{const [wx,wz,wy]=P(x,z);if(cell(wx,wz)!==0)return;put(n,wx,groundH(wx,wz)+(o.y||0),wz,wy+ya,o);
        const T_=PT[n];if(T_.solid&&!o.y)solidRect(wx,wz,Math.max(.3,T_.fp[0]-.2),Math.max(.3,T_.fp[1]-.2),wy+ya,groundH(wx,wz)+(T_.tall?2.5:1.2),5);};
      for(let i=0;i<5;i++)at('armorStand',-8+i*4,8.5+(i%2)*1.2,Math.PI+J(r,.5));
      at('barrier',-8,5,0);at('barrier',2,5,0);at('rack',-13,22,0,{c:C(.55,.14,.12)});
      at('hitchRail',HW-13.5,4,Math.PI/2);at('horse',HW-15,2.5,J(r,.2),{c:pick(r,HORSE)});at('horse',HW-15,6,Math.PI+J(r,.2),{c:pick(r,HORSE)});at('dung',HW-16.5,4.4,r()*6);at('dung',HW-17.5,8,r()*6);
      at('troughStone',HW-13,12,Math.PI/2);at('haystack',HW-12,17,0,{s:.8});at('wagon',HW-14,-6,.2,{c:pick(r,WOOD)});
      at('anvil',HW-11.5,-13,0);at('barrel',HW-11,-10.5,0,{c:pick(r,WOOD)});at('coalBin',HW-11.5,-21,Math.PI/2);
      for(let i=0;i<4;i++)at('barrel',-HW+15+(i%2)*.95,-14-i*.9,0,{c:pick(r,WOOD)});at('crate',-HW+15,-19,.3,{c:pick(r,WOOD)});at('crate',-HW+15.2,-19,.8,{y:1,s:.75,c:pick(r,WOOD)});at('sackPile',-HW+15.5,-22,1);
      at('lampPost',-6,HW+6,0);at('lampPost',6,HW+6,0);at('lampPost',-4.5,HW-4,Math.PI);at('lampPost',4.5,HW-4,Math.PI);at('notice',-12,HW+3.2,Math.PI);
      // the green outside the walls
      for(const [x,z] of [[0,-43],[-22,-41],[22,-41],[43,0],[41,-22],[41,22],[-43,0],[-41,-22],[-41,22],[-22,42],[22,42],[-36,36],[36,36]]){const [wx,wz]=P(x+J(r,3),z+J(r,3));lawnPatch(r,wx,wz,2.6+r()*1.8,r()<.8,true);}
      at('woodpileBig',-HW+15,24,Math.PI/2);at('bench',-HW+14,12,Math.PI/2,{c:pick(r,WOOD)});at('bench',-HW+14,-4,Math.PI/2,{c:pick(r,WOOD)});});},

  admiralty(L){const ck=LM(L,.15),w=ck.w,rf=ck.r,C=[.95,.9,.82];box(w,0,-4,0,24,16,14,T.PL_B,C,{tv:3.2,solid:true});gable(w,rf,0,12,0,24,14,7,{roof:R_DARK,gt:T.PL_B,gcol:C,tv:3.2});
    box(w,14,-4,0,7,30,7,T.ST_WIN,SC,{tv:4,solid:true});crenel(w,14,26,0,7.4,7.4);flags.push([toX(L[3])+14,L[6]+36,toZ(L[4])-2,'city']);},

  townhall(L){const ck=LM(L,.05),w=ck.w,rf=ck.r,C=[.92,.88,.8];
    box(w,0,-4,0,30,9.5,16,T.ST_ARCADE,C,{tu:8,tv:5,solid:true});box(w,0,5.5,0,30,8,16,T.ST_WIN,C,{tv:4});
    gable(w,rf,0,13.5,0,30,16,10,{roof:R_SLATE,gt:T.ST_WIN,gcol:C,tv:4,og:0});
    for(const sx of [1,-1])for(let i=0;i<5;i++){const ww=16-i*3.2;box(w,sx*15,13.5+i*2,0,.6,2.6,ww,T.ST_PLAIN,C,{tv:3});}
    box(w,-19,-4,0,9,46,9,T.ST_WIN,C,{tv:4.2,solid:true});
    for(const [x,z,a] of [[-19,4.53,0],[-23.53,0,-Math.PI/2],[-19,-4.53,Math.PI],[-14.47,0,Math.PI/2]]){K.push(x,0,z,a);decal(w,0,35,0,5,5,T.CLOCK);K.pop();}
    crenel(w,-19,42,0,9.6,9.6);cyl(rf,-19,42.5,0,4.8,0,19,8,R_SLATE,WHITE,{roof:true,rot:Math.PI/8});goldBall(-19,61.5,0,.7);
    hangBanner(XB.cloth,-6,13,8.2,2.4,6);hangBanner(XB.cloth,6,13,8.2,2.4,6);},

  theatre(L){const ck=LM(L,0),w=ck.w,rf=ck.r;cyl(w,0,-4,0,14,14,12,16,T.ST_PLAIN,SC,{tv:3,solid:true});cyl(w,0,8,0,14.4,14.4,6.4,16,T.TIM_C,[1,.94,.86],{tv:3.2});
    cyl(rf,0,14.4,0,15.6,0,10,16,R_CLAY,REDR,{roof:true});cyl(XB.iron,0,24.2,0,.1,.1,4,4,0);flags.push([toX(L[3]),L[6]+28,toZ(L[4]),'city']);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;K.push(Math.cos(a)*14.5,0,Math.sin(a)*14.5,-a+Math.PI/2);hangBanner(XB.cloth,0,13,0,2,5);K.pop();}},

  hospital(L){const ck=LM(L,.1),w=ck.w,rf=ck.r,C=[1,.97,.9];const s=17;
    for(const [x,z,a] of [[0,-s,0],[0,s,0],[-s,0,Math.PI/2],[s,0,Math.PI/2]]){K.push(x,0,z,a);box(w,0,-3,0,34+8,10,8,T.PL_A,C,{tv:3.3,solid:true});gable(w,rf,0,7,0,34+8,8,5,{roof:R_CLAY,gt:T.PL_A,gcol:C,tv:3.3,og:0});K.pop();}
    box(w,-s-2,-3,-s-2,10,15,10,T.ST_GOTH,SC,{tv:5,solid:true});gable(w,rf,-s-2,12,-s-2,10,10,6,{roof:R_SLATE,gt:T.ST_PLAIN,gcol:SC});box(w,-s-2,17,-s+.5,2,4,2,T.ST_PLAIN,SC,{tv:3});pyramid(rf,-s-2,21,-s+.5,2.6,2.6,3,R_SLATE);},

  customs(L){const ck=LM(L,0),w=ck.w,rf=ck.r;box(w,0,-4,0,18,15,12,T.ST_WIN,SC,{tv:4,solid:true});gable(w,rf,0,11,0,18,12,7,{roof:R_SLATE,gt:T.ST_WIN,gcol:SC,tv:4});
    // treadwheel crane on the quay
    let qx=L[3],qy=L[4];for(let k=0;k<30;k++){if(HT[Math.round(qy+1)*W+Math.round(qx)]<0)break;qy+=1;}
    const cx=toX(qx)-toX(L[3]),cz=toZ(qy-2)-toZ(L[4]),hh=terrainH(qx,qy-2)-L[6];
    box(w,cx,hh-2,cz,4.4,9,4.4,T.WOOD,[.8,.75,.7],{tv:2,tu:2,solid:true});gable(w,rf,cx,hh+7,cz,4.4,4.4,2.4,{roof:R_DARK,gt:T.WOOD,tv:2,tu:2});
    K.push(cx,hh+6.6,cz+5,0);box(w,0,0,0,.5,.5,10,T.WOOD,[.7,.65,.6],{tv:1,tu:2});K.pop();box(XB.iron,cx,hh+2,cz+9.6,.05,4.6,.05,0);box(w,cx,hh+1.4,cz+9.6,1.2,.8,1.2,T.WOOD,[.8,.75,.7],{tv:1,tu:1});},

  bank(L){const ck=LM(L,0),w=ck.w,rf=ck.r;box(w,0,-4,0,18,17,14,T.MARBLE,PALE,{tv:4,solid:true});columns(w,-6,6,8.2,4,.6,11.2,.55);
    box(w,0,11.8,4,19,1.2,9,T.MARBLE,PALE,{tv:3});gable(w,rf,0,13,0,19,15,4,{roof:R_SLATE,gt:T.MARBLE,gcol:PALE,tv:4});},
  court(L){const ck=LM(L,0),w=ck.w,rf=ck.r;box(w,0,-4,0,22,19,14,T.ST_WIN,SC,{tv:4,solid:true});gable(w,rf,0,15,0,22,14,6,{roof:R_SLATE,gt:T.ST_WIN,gcol:SC,tv:4});
    box(w,0,-4,-9,6,28,6,T.ST_PLAIN,SC,{tv:3,solid:true});pyramid(rf,0,24,-9,6.6,6.6,6,R_SLATE);goldBall(0,30,-9,.4);K.push(0,0,7.02,0);decal(w,0,0,0,3.6,4.8,T.GATE);K.pop();},
  manor(L){const ck=LM(L,.2),w=ck.w,rf=ck.r,C=[.95,.9,.8];box(w,0,-3,0,24,10,12,T.PL_A,C,{tv:3.2,solid:true});gable(w,rf,0,7,0,24,12,7,{roof:R_DARK,gt:T.PL_A,gcol:C,tv:3.2});
    for(const [x,z,ww,dd] of [[0,14,40,.8],[20,0,.8,28],[-20,0,.8,28]])box(w,x,-1,z,ww,3.4,dd,T.ST_PLAIN,SC,{tv:3,solid:true,solidV:3});},
};
// local (x,z) of the landmark frame -> world [x, z, yaw]
function lw(L,x,z,yaw=0){const c=Math.cos(K.yaw),s=Math.sin(K.yaw);const X=toX(L[3])+x*c+z*s,Z=toZ(L[4])-x*s+z*c;return [X,Z,K.yaw+yaw];}
const flames=[], extraBushes=[], deadTrees=[], lateDecor=[];
// chain of links (rusted iron), sagging between two points
function chainLine(a,b,n,sag=0){for(let i=0;i<n;i++){const t=(i+.5)/n;const x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,z=lerp(a[2],b[2],t);
  K.at(x,y,z,-Math.atan2(b[2]-a[2],b[0]-a[0]));const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/n;
  if(i%2)box(XB.rust,0,-.06,0,l*1.1,.12,.32,0,WHITE);else box(XB.rust,0,-.16,0,l*1.1,.32,.12,0,WHITE);}}

// ---------- tagged landmarks: guild halls, taverns, shops get a sign on the nearest house ----------
const tagged=[];
function tagLandmarks(){
  for(const L of D.landmarks){const [n,name,kind,px,py,r]=L;if(r>0||['gate','village','market'].includes(kind))continue;
    let best=null,bd=1e9;for(const h of D.houses){if(h.cleared||h.tagged)continue;const d=Math.hypot(h[0]-px,h[1]-py);if(d<bd){bd=d;best=h;}}
    if(!best||bd>14)continue;best.tagged=L;
    if(kind==='guild'||kind==='hall'){best.boost=1;best[7]=best[7]===3?1:best[7];if(kind==='hall')best.gfTile=T.ST_ARCADE;}
    if(kind==='tavern'){best.gfTile=T.GF_DOOR;}
    if(kind==='shop'||kind==='works')best.gfTile=T.SHOPFRONT;
    tagged.push([L,best]);}
}
function buildLandmarks(){for(const L of D.landmarks){const f=BUILD[L[2]];if(f)f(L);}
  for(const L of D.landmarks)if(L[2]==='gate'){const g=L[6];npcSpots.push(['guard',toX(L[3])+4,toZ(L[4])+3,rand()*6],['guard',toX(L[3])-4,toZ(L[4])-3,rand()*6]);}}
