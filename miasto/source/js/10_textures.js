// ===================== procedural textures: facade atlas, roof atlas, ground, details =====================
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function texFrom(c,repeat){const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}return t;}
// --- hand-inked look: flat colour fields, a few broad brush dabs, dark outlines, little noise ---
const INKC='rgb(30,22,18)';
function rrect(g,x,y,w,h,r){w=Math.max(w,.5);h=Math.max(h,.5);r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function speckle(g,x,y,w,h,n,r,col,a0,a1,sz=3){n=Math.ceil(n*.22);for(let i=0;i<n;i++){g.fillStyle=`rgba(${col},${(a0+r()*(a1-a0))*1.2})`;const s=3+r()*sz*2.2;g.beginPath();g.ellipse(x+r()*w,y+r()*h,s,s*(.4+r()*.5),r()*3,0,7);g.fill();}}
function grime(g,x,y,w,h,strength=.35){ // a painted shadow band at the foot of the wall
  const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(50,32,24,0)');gr.addColorStop(.72,'rgba(50,32,24,0)');gr.addColorStop(.74,'rgba(50,32,24,'+strength*.3+')');gr.addColorStop(1,'rgba(40,26,18,'+strength*.75+')');
  g.fillStyle=gr;g.fillRect(x,y,w,h);}
function streaks(g,x,y,w,h,r,n=14,a=.08){n=Math.ceil(n*.4);for(let i=0;i<n;i++){const sx=x+r()*w,sw=5+r()*9,sh=h*(.25+r()*.5),sy=y+r()*h*.3;g.fillStyle=`rgba(40,30,24,${a*1.3})`;rrect(g,sx,sy,sw,sh,sw/2);g.fill();}}
function stoneBlocks(g,x,y,w,h,r,bw,bh,base,var_=.12,mortar=INKC){
  g.fillStyle=mortar;g.fillRect(x,y,w,h);var_=Math.max(var_,.14);
  for(let row=0;row*bh<h;row++){const off=(row%2)*bw/2+((row*37)%7-3)*2;let cx=-bw;
    while(cx<w+bw){const ww=bw*(.7+r()*.6),k=1-var_+r()*var_*2,bx=x+cx+off,by=y+row*bh;
      const X0=Math.max(x,bx+2),W0=Math.min(ww-4,x+w-bx-2);
      if(W0>4){g.fillStyle=`rgb(${base[0]*k|0},${base[1]*k|0},${base[2]*k|0})`;rrect(g,X0,by+2,W0,bh-4,5);g.fill();
        g.fillStyle='rgba(255,250,235,.16)';rrect(g,X0+2,by+3,W0-6,3,2);g.fill();g.fillStyle='rgba(30,20,14,.16)';rrect(g,X0+3,by+bh-8,W0-5,4,2);g.fill();}
      cx+=ww;}}}
function windowLeaded(g,x,y,w,h,r,{shutter=null,arch=false,frame='#3a2a1c',stone=null}={}){
  const path=(m)=>{g.beginPath();if(arch){g.moveTo(x-m,y+h+m);g.lineTo(x-m,y+w/2);g.arc(x+w/2,y+w/2,w/2+m,Math.PI,0);g.lineTo(x+w+m,y+h+m);g.closePath();}else g.rect(x-m,y-m,w+2*m,h+2*m);};
  if(stone){g.fillStyle=INKC;g.fillRect(x-11,y-11,w+22,h+20);g.fillStyle=stone;g.fillRect(x-8,y-8,w+16,h+14);}
  g.fillStyle=INKC;path(7);g.fill();g.fillStyle=frame==='#3a2a1c'?'#5a3d27':frame;path(4);g.fill();
  const lit=r()<.28;const gl=g.createLinearGradient(x,y,x,y+h);if(lit){gl.addColorStop(0,'#e0a54a');gl.addColorStop(1,'#a8612a');}else{gl.addColorStop(0,'#3f5868');gl.addColorStop(1,'#22303c');}
  g.fillStyle=gl;path(0);g.fill();
  g.strokeStyle=lit?'rgba(255,235,170,.5)':'rgba(190,215,225,.35)';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x+w*.18,y+h*.42);g.lineTo(x+w*.42,y+h*.14);g.moveTo(x+w*.3,y+h*.56);g.lineTo(x+w*.5,y+h*.34);g.stroke();
  g.fillStyle=INKC;g.fillRect(x+w/2-2.5,y,5,h);g.fillRect(x,y+h*.45,w,5);
  if(shutter){for(const sx of [x-w*.5-7,x+w+7]){g.fillStyle=INKC;g.fillRect(sx-3,y-5,w*.5+6,h+10);g.fillStyle=shutter;g.fillRect(sx,y-2,w*.5,h+4);
      g.fillStyle='rgba(0,0,0,.3)';for(let k=1;k<4;k++)g.fillRect(sx,y+k*h/4,w*.5,3);g.fillStyle='rgba(255,240,210,.14)';g.fillRect(sx+2,y,3,h);}}
  g.fillStyle=INKC;g.fillRect(x-9,y+h+3,w+18,7);g.fillStyle='#8a7a66';g.fillRect(x-7,y+h+4,w+14,3);}
function plaster(g,x,y,w,h,r,col){g.fillStyle=col;g.fillRect(x,y,w,h);
  for(let i=0;i<9;i++){g.fillStyle=i%2?'rgba(255,248,230,.10)':'rgba(96,66,44,.09)';g.beginPath();g.ellipse(x+r()*w,y+r()*h,30+r()*70,8+r()*18,(r()-.5)*.5,0,7);g.fill();}
  g.strokeStyle='rgba(60,40,28,.28)';g.lineWidth=2;g.lineCap='round';for(let i=0;i<7;i++){const px=x+r()*w,py=y+r()*h;g.beginPath();g.moveTo(px,py);g.lineTo(px+8+r()*14,py+(r()-.5)*5);g.stroke();}}
function beams(g,lines,col='#3b2618',wd=9){g.lineCap='square';
  g.strokeStyle=INKC;g.lineWidth=wd+6;for(const [a,b,c,d] of lines){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}
  g.strokeStyle='#5c3d27';g.lineWidth=wd;for(const [a,b,c,d] of lines){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}
  g.strokeStyle='rgba(255,220,170,.22)';g.lineWidth=2.5;for(const [a,b,c,d] of lines){g.beginPath();g.moveTo(a-wd*.25,b-wd*.25);g.lineTo(c-wd*.25,d-wd*.25);g.stroke();}}
function door(g,x,y,w,h,r,{arch=true,col='#4a3020'}={}){
  const path=(m)=>{g.beginPath();g.moveTo(x-m,y+h);g.lineTo(x-m,arch?y+w/2:y-m);if(arch)g.arc(x+w/2,y+w/2,w/2+m,Math.PI,0);else g.lineTo(x+w+m,y-m);g.lineTo(x+w+m,y+h);g.closePath();};
  g.fillStyle=INKC;path(13);g.fill();g.fillStyle='#8f8676';path(10);g.fill();g.fillStyle=INKC;path(3);g.fill();g.fillStyle='#6a4428';path(0);g.fill();
  g.fillStyle='rgba(20,12,8,.55)';for(let i=1;i<4;i++)g.fillRect(x+i*w/4-1.5,y+(arch?w/3:4),3,h-(arch?w/3:4));
  g.fillStyle=INKC;g.fillRect(x+3,y+h*.42,w-6,7);g.fillRect(x+3,y+h*.76,w-6,7);g.fillStyle='#c9a24a';g.beginPath();g.arc(x+w*.78,y+h*.6,4.5,0,7);g.fill();}

// ---------- facade atlas: 4 x 8 cells of 512 x 256 (one cell = 6 m x one storey) ----------
const AT_W=2048,AT_H=2048,CW=512,CHh=256;
const T={GF_SHOP:0,GF_DOOR:1,GF_WARE:2,GF_RURAL:3,TIM_A:4,TIM_B:5,TIM_C:6,TIM_D:7,PL_A:8,PL_B:9,BRICK:10,WARE_UP:11,
  ST_WIN:12,ST_GOTH:13,ST_PLAIN:14,ST_SLIT:15,ST_ARCADE:16,RURAL_UP:17,ROCK:18,WOOD:19,ST_BARRED:20,ROSE:21,CLOCK:22,GATE:23,
  ST_RUSTIC:24,MARBLE:25,TIM_GABLE:26,ST_DARK:27,SHOPFRONT:28,BLACK:29,PLANK_DECK:30,CLOTH:31};
function tileOf(i){const col=i%4,row=i/4|0;return [col/4,1-(row+1)/8,1/4,1/8];}
const wallAtlasC=mkCanvas(AT_W,AT_H);
(function paintAtlas(){
  const g=wallAtlasC.getContext('2d');
  const cell=(i,fn)=>{const x=(i%4)*CW,y=(i/4|0)*CHh;g.save();g.beginPath();g.rect(x,y,CW,CHh);g.clip();g.translate(x,y);fn(g,CW,CHh,rnd(100+i*31));g.restore();};
  // ground floors
  cell(T.GF_SHOP,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,[150,140,124]);
    [[40,70,150,186],[300,70,170,186]].forEach(([x,y,ww,hh],k)=>{g.fillStyle='#2a221a';g.beginPath();g.moveTo(x,y+hh);g.lineTo(x,y+ww/2);g.arc(x+ww/2,y+ww/2,ww/2,Math.PI,0);g.lineTo(x+ww,y+hh);g.fill();
      if(k===0){g.fillStyle='#5a3a22';g.fillRect(x+8,y+ww/2,ww-16,40);g.fillStyle='#4a2e1a';g.fillRect(x+8,y+hh-60,ww-16,60);windowLeaded(g,x+20,y+ww/2+48,ww-40,50,r);}
      else{door(g,x+50,y+60,70,hh-60,r,{arch:false});g.fillStyle='#4a2e1a';g.fillRect(x+6,y+ww/2-4,40,hh-ww/2+4);g.fillRect(x+ww-46,y+ww/2-4,40,hh-ww/2+4);}});
    grime(g,0,0,w,h,.45);streaks(g,0,0,w,h,r,10);});
  cell(T.GF_DOOR,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#d9ccb4');g.fillStyle='#8a8070';g.fillRect(0,h-40,w,40);stoneBlocks(g,0,h-40,w,40,r,48,20,[140,132,118]);
    door(g,70,80,80,h-80,r);windowLeaded(g,300,70,70,90,r,{shutter:'#5b2a20'});windowLeaded(g,420,90,50,60,r);
    beams(g,[[0,6,w,6]],'#3b2618',12);grime(g,0,0,w,h,.5);});
  cell(T.GF_WARE,(g,w,h,r)=>{g.fillStyle='#5d4632';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=22){g.fillStyle=`rgba(${r()*40|0},${r()*25|0},0,.25)`;g.fillRect(x,0,20,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+20,0,2,h);}
    g.fillStyle='#2b1e14';g.fillRect(140,40,230,h-40);for(let x=146;x<366;x+=18){g.fillStyle=`rgb(${80+r()*30|0},${58+r()*20|0},${40+r()*10|0})`;g.fillRect(x,46,16,h-46);}
    beams(g,[[146,60,366,h-10],[366,60,146,h-10]],'#2b1e14',10);g.fillStyle='#222';g.fillRect(250,40,8,h-40);beams(g,[[0,8,w,8],[0,h-6,w,h-6]],'#2b1e14',12);grime(g,0,0,w,h,.55);});
  cell(T.GF_RURAL,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#c9b896');beams(g,[[0,8,w,8],[0,h-5,w,h-5],[6,0,6,h],[256,0,256,h],[506,0,506,h],[6,h,256,10],[506,h,256,10]],'#4a3424',11);
    door(g,90,100,80,h-100,r,{arch:false,col:'#5a4030'});windowLeaded(g,350,90,50,50,r,{shutter:'#4a3a28'});grime(g,0,0,w,h,.6);});
  // timber framing (Fachwerk)
  const timber=(i,base,pattern,shut)=>cell(i,(g,w,h,r)=>{plaster(g,0,0,w,h,r,base);
    const L=[[0,7,w,7],[0,h-6,w,h-6],[6,0,6,h],[128,0,128,h],[256,0,256,h],[384,0,384,h],[506,0,506,h]];
    if(pattern===0)L.push([6,h,128,7],[128,h,6,7],[384,h,506,7],[506,h,384,7]);
    if(pattern===1)L.push([6,h*.55,64,7],[128,h*.55,70,7],[384,h*.55,442,7],[506,h*.55,448,7],[0,h*.55,w,h*.55]);
    if(pattern===2){L.push([64,0,64,h],[192,0,192,h],[320,0,320,h],[448,0,448,h],[0,h*.5,128,h*.5]);}
    if(pattern===3)L.push([6,h-6,67,7],[128,h-6,67,7],[384,h-6,445,7],[506,h-6,445,7],[256,h*.5,128,7],[256,h*.5,384,7]);
    beams(g,L,'#38231a',pattern===2?8:11);
    const wins=pattern===2?[[150,60],[278,60]]:[[160,58],[290,58]];
    wins.forEach(([x,y])=>windowLeaded(g,x,y,pattern===2?40:62,pattern===2?110:116,r,{shutter:shut}));
    grime(g,0,0,w,h,.22);streaks(g,0,0,w,h,r,8,.05);});
  timber(T.TIM_A,'#e3d6bc',0,'#5e2a1e');timber(T.TIM_B,'#d4b98c',1,'#2f3a2a');timber(T.TIM_C,'#e8e2d2',2,null);timber(T.TIM_D,'#c9a08a',3,'#3a2a1c');
  cell(T.TIM_GABLE,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#e0d2b6');beams(g,[[0,7,w,7],[0,h-6,w,h-6],[6,0,6,h],[256,0,256,h],[506,0,506,h],[6,h,256,7],[506,h,256,7],[128,0,128,h],[384,0,384,h]],'#38231a',11);
    windowLeaded(g,232,90,48,70,r);grime(g,0,0,w,h,.18);});
  // plastered stone town houses (kamienice)
  cell(T.PL_A,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#d8cdb8');g.fillStyle='rgba(120,100,80,.25)';g.fillRect(0,0,w,10);
    [[70,50],[226,50],[382,50]].forEach(([x,y])=>windowLeaded(g,x,y,60,128,r,{stone:'#a69c88',shutter:null}));grime(g,0,0,w,h,.2);streaks(g,0,0,w,h,r,12,.07);});
  cell(T.PL_B,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#d6c3a4');[[90,46],[310,46]].forEach(([x,y])=>windowLeaded(g,x,y,90,140,r,{arch:true,stone:'#9d917b'}));
    g.fillStyle='rgba(90,70,50,.35)';g.fillRect(0,h-14,w,6);grime(g,0,0,w,h,.22);streaks(g,0,0,w,h,r,12,.07);});
  cell(T.BRICK,(g,w,h,r)=>{g.fillStyle='#4a3028';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=12)for(let x=-((y/12)%2)*14;x<w;x+=28){const k=.75+r()*.4;g.fillStyle=`rgb(${128*k|0},${66*k|0},${50*k|0})`;g.fillRect(x+1,y+1,26,10);}
    [[80,50],[230,50],[380,50]].forEach(([x,y])=>windowLeaded(g,x,y,56,124,r,{arch:true,frame:'#2a1a12'}));grime(g,0,0,w,h,.25);});
  cell(T.WARE_UP,(g,w,h,r)=>{g.fillStyle='#584330';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=20){g.fillStyle=`rgba(${r()*50|0},${r()*30|0},0,.2)`;g.fillRect(x,0,18,h);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x+18,0,2,h);}
    g.fillStyle='#2b1e14';g.fillRect(200,40,110,h-40);for(let x=204;x<306;x+=17){g.fillStyle=`rgb(${76+r()*20|0},${56+r()*14|0},40)`;g.fillRect(x,44,15,h-44);}
    beams(g,[[0,6,w,6],[0,h-5,w,h-5],[60,0,60,h],[450,0,450,h]],'#2b1e14',11);g.fillStyle='#1a1410';g.fillRect(90,70,40,34);g.fillRect(390,70,40,34);grime(g,0,0,w,h,.4);});
  // stone
  const ash=[150,144,130];
  cell(T.ST_WIN,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,ash);[[100,52],[350,52]].forEach(([x,y])=>windowLeaded(g,x,y,62,140,r,{stone:'#b8ae98'}));g.fillStyle='rgba(60,50,40,.25)';g.fillRect(0,0,w,8);grime(g,0,0,w,h,.25);streaks(g,0,0,w,h,r,16,.08);});
  cell(T.ST_GOTH,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,56,28,[140,134,122]);[[90,16],[346,16]].forEach(([x,y])=>{windowLeaded(g,x,y,76,226,r,{arch:true,stone:'#9e9684',frame:'#2b2520'});
    g.fillStyle='rgba(120,30,30,.25)';g.fillRect(x+6,y+60,20,30);g.fillStyle='rgba(40,60,120,.25)';g.fillRect(x+44,y+90,20,40);});grime(g,0,0,w,h,.2);streaks(g,0,0,w,h,r,20,.1);});
  cell(T.ST_PLAIN,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,ash);grime(g,0,0,w,h,.18);streaks(g,0,0,w,h,r,18,.08);});
  cell(T.ST_DARK,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,72,36,[96,92,88],.18);speckle(g,0,0,w,h,300,r,'40,60,30',.05,.2,6);streaks(g,0,0,w,h,r,26,.16);});
  cell(T.ST_SLIT,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,72,36,[92,88,84],.18);
    [[120,40],[380,40]].forEach(([x,y])=>{g.fillStyle='#4e4a46';g.fillRect(x-14,y-10,40,190);g.fillStyle='#0b0a09';g.fillRect(x,y,12,170);
      g.strokeStyle='#5a3a24';g.lineWidth=5;for(let k=0;k<2;k++){g.beginPath();g.moveTo(x-14,y+20+k*90);g.lineTo(x+26,y+90+k*80);g.moveTo(x+26,y+20+k*90);g.lineTo(x-14,y+90+k*80);g.stroke();}
      g.fillStyle='rgba(120,60,30,.35)';g.fillRect(x-12,y+170,36,60);});
    g.strokeStyle='rgba(10,8,6,.8)';g.lineWidth=2;g.beginPath();g.moveTo(250,0);g.lineTo(240,60);g.lineTo(262,110);g.lineTo(248,190);g.lineTo(270,256);g.moveTo(262,110);g.lineTo(300,130);g.stroke();
    speckle(g,0,0,w,h,400,r,'30,50,26',.05,.25,7);streaks(g,0,0,w,h,r,30,.2);});
  cell(T.ST_BARRED,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,[118,112,104]);[[110,70],[360,70]].forEach(([x,y])=>{g.fillStyle='#0c0b0a';g.fillRect(x,y,44,60);g.fillStyle='#4a4440';for(let k=0;k<5;k++)g.fillRect(x+2+k*10,y,4,60);g.fillRect(x,y+28,44,4);
      g.fillStyle='rgba(90,40,20,.3)';g.fillRect(x,y+60,44,50);});grime(g,0,0,w,h,.35);streaks(g,0,0,w,h,r,24,.12);});
  cell(T.ST_ARCADE,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,[156,148,132]);[[20,40],[276,40]].forEach(([x,y])=>{g.fillStyle='#1d1914';g.beginPath();g.moveTo(x,h);g.lineTo(x,y+108);g.arc(x+108,y+108,108,Math.PI,0);g.lineTo(x+216,h);g.fill();
      g.strokeStyle='#bdb39d';g.lineWidth=10;g.beginPath();g.arc(x+108,y+108,113,Math.PI,0);g.stroke();});grime(g,0,0,w,h,.4);});
  cell(T.ST_RUSTIC,(g,w,h,r)=>{g.fillStyle='#3a3836';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const x=r()*w,y=r()*h,s=20+r()*40,k=.7+r()*.5;g.fillStyle=`rgb(${100*k|0},${98*k|0},${94*k|0})`;g.beginPath();g.ellipse(x,y,s*.8,s*.5,r(),0,7);g.fill();
      g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.ellipse(x-3,y-3,s*.6,s*.3,0,0,7);g.fill();}
    [[240,50]].forEach(([x,y])=>{g.fillStyle='#0d0c0b';g.fillRect(x,y,30,120);});streaks(g,0,0,w,h,r,24,.15);});
  cell(T.MARBLE,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,128,64,[196,190,176],.06,'rgba(120,110,95,.4)');for(let x=8;x<w;x+=32){g.fillStyle='rgba(90,80,70,.12)';g.fillRect(x,0,6,h);}grime(g,0,0,w,h,.2);streaks(g,0,0,w,h,r,14,.08);});
  cell(T.RURAL_UP,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#bfae8c');beams(g,[[0,7,w,7],[0,h-6,w,h-6],[6,0,6,h],[256,0,256,h],[506,0,506,h],[6,h,256,7],[506,h,256,7]],'#4a3424',12);
    windowLeaded(g,120,80,50,60,r,{shutter:'#4a3a28'});grime(g,0,0,w,h,.4);});
  cell(T.ROCK,(g,w,h,r)=>{g.fillStyle='#6f6a60';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const k=.7+r()*.5;g.fillStyle=`rgba(${110*k|0},${104*k|0},${92*k|0},.6)`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*40,4+r()*14,(r()-.5)*.6,0,7);g.fill();}
    g.strokeStyle='rgba(30,26,22,.5)';g.lineWidth=2;for(let i=0;i<30;i++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*40;y+=r()*30;g.lineTo(x,y);}g.stroke();}
    speckle(g,0,0,w,h,500,r,'50,70,36',.05,.25,8);streaks(g,0,0,w,h,r,40,.18);});
  cell(T.WOOD,(g,w,h,r)=>{g.fillStyle='#3d2a1c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=`rgba(${70+r()*30|0},${48+r()*20|0},${30},.8)`;g.fillRect(0,y,w,14);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,y+14,w,2);}
    speckle(g,0,0,w,h,300,r,'20,12,6',.1,.3,10);});
  cell(T.PLANK_DECK,(g,w,h,r)=>{g.fillStyle='#4a3626';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle=`rgb(${92+r()*30|0},${70+r()*20|0},${48+r()*12|0})`;g.fillRect(x,0,30,h);g.fillStyle='#1a120c';g.fillRect(x+12,20,3,3);g.fillRect(x+12,h-24,3,3);}speckle(g,0,0,w,h,600,r,'20,14,8',.1,.3,8);});
  cell(T.ROSE,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,32,16,[146,140,126]);const cx=w/2,cy=h/2,R=h*.46;g.fillStyle='#9e9684';g.beginPath();g.arc(cx,cy,R+6,0,7);g.fill();
    g.fillStyle='#1c2430';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();const cols=['#6a1f1c','#1f3a6a','#7a6a2a','#2a4a2a'];
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.fillStyle=cols[i%4];g.beginPath();g.ellipse(cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62,R*.22,R*.1,a,0,7);g.fill();}
    g.strokeStyle='#9e9684';g.lineWidth=4;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.stroke();}
    g.beginPath();g.arc(cx,cy,R*.3,0,7);g.stroke();g.fillStyle='#8a6a2a';g.beginPath();g.arc(cx,cy,R*.12,0,7);g.fill();});
  cell(T.CLOCK,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,32,16,ash);const cx=w/2,cy=h/2,R=h*.42;g.fillStyle='#1c2230';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();g.strokeStyle='#b8953c';g.lineWidth=8;g.stroke();
    g.fillStyle='#b8953c';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.fillRect(cx+Math.cos(a)*R*.82-5,cy+Math.sin(a)*R*.82-5,10,10);}
    g.lineWidth=7;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+R*.5,cy-R*.3);g.moveTo(cx,cy);g.lineTo(cx-R*.1,cy-R*.75);g.stroke();});
  cell(T.GATE,(g,w,h,r)=>{stoneBlocks(g,0,0,w,h,r,64,32,ash);g.fillStyle='#120f0c';g.beginPath();g.moveTo(96,h);g.lineTo(96,128);g.arc(256,128,160,Math.PI,0);g.lineTo(416,h);g.fill();
    g.fillStyle='#2a221c';for(let x=110;x<410;x+=26)g.fillRect(x,0,8,h);for(let y=40;y<h;y+=30)g.fillRect(96,y,320,6);});
  cell(T.SHOPFRONT,(g,w,h,r)=>{plaster(g,0,0,w,h,r,'#cbb99a');g.fillStyle='#4b2f1d';g.fillRect(30,60,450,h-60);g.fillStyle='#2b1d12';g.fillRect(40,70,200,110);g.fillRect(300,70,90,h-70);
    for(let i=0;i<8;i++){g.fillStyle=['#7a4a2a','#8a7a4a','#5a2a1a','#a08a5a'][i%4];g.fillRect(50+i*23,120+(i%2)*10,18,60);}g.fillStyle='#5b3a24';g.fillRect(30,180,220,30);door(g,305,90,80,h-90,r,{arch:false});grime(g,0,0,w,h,.45);});
  cell(T.BLACK,(g,w,h)=>{g.fillStyle='#0a0908';g.fillRect(0,0,w,h);});
  cell(T.CLOTH,(g,w,h,r)=>{g.fillStyle='#8a2a22';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){g.fillStyle=`rgba(0,0,0,${r()*.12})`;g.fillRect(x,0,2,h);}});
})();
const wallAtlas=texFrom(wallAtlasC,false);

// ---------- roof atlas: 2 x 2 cells (clay tiles, dark tiles, slate, thatch), one cell = 4 m ----------
const roofAtlasC=mkCanvas(1024,1024);
(function(){
  const g=roofAtlasC.getContext('2d');
  const tiles=(ox,oy,base,var_,rowH,tw,r)=>{g.save();g.beginPath();g.rect(ox,oy,512,512);g.clip();g.fillStyle=INKC;g.fillRect(ox,oy,512,512);
    for(let row=Math.ceil(512/rowH);row>=-1;row--)for(let col=-1;col*tw<512+tw;col++){const x=ox+col*tw+((row%2+2)%2)*tw/2,y=oy+row*rowH,k=1-var_+r()*var_*2;
      const shape=(m)=>{g.beginPath();g.moveTo(x+m,y-2);g.lineTo(x+tw-m,y-2);g.lineTo(x+tw-m,y+rowH*.72);g.quadraticCurveTo(x+tw/2,y+rowH*1.5-m*2,x+m,y+rowH*.72);g.closePath();};
      g.fillStyle=INKC;shape(0);g.fill();g.fillStyle=`rgb(${base[0]*k|0},${base[1]*k|0},${base[2]*k|0})`;shape(2.6);g.fill();
      g.fillStyle='rgba(255,236,210,.16)';g.fillRect(x+6,y+rowH*.22,tw*.22,rowH*.5);}
    g.restore();};
  const r=rnd(77);
  // flipY: canvas top row = v high; cell index i -> col i%2, row (i/2|0) from the top
  tiles(0,0,[160,66,50],.17,44,64,r);      // 0 clay
  tiles(512,0,[118,82,62],.17,44,64,r);    // 1 dark tiles
  tiles(0,512,[90,92,100],.14,40,64,r);    // 2 slate
  g.fillStyle='#8a7446';g.fillRect(512,512,512,512);   // 3 thatch: layered bundles
  for(let y=512;y<1024;y+=64){for(let i=0;i<70;i++){const x=512+r()*512,k=.75+r()*.45;g.strokeStyle=`rgb(${150*k|0},${124*k|0},${72*k|0})`;g.lineWidth=4+r()*4;g.lineCap='round';g.beginPath();g.moveTo(x,y+4);g.lineTo(x+(r()-.5)*10,y+50+r()*10);g.stroke();}
    g.fillStyle=INKC;for(let x=512;x<1024;x+=16){g.beginPath();g.moveTo(x,y+60);g.lineTo(x+8,y+66+r()*5);g.lineTo(x+16,y+60);g.lineTo(x+16,y+56);g.lineTo(x,y+56);g.fill();}}
})();
const roofAtlas=texFrom(roofAtlasC,false);
function roofTile(i){return [(i%2)/2,1-((i/2|0)+1)/2,.5,.5];}
const R_CLAY=0,R_DARK=1,R_SLATE=2,R_THATCH=3;

// ---------- ground textures ----------
const cobC=mkCanvas(512,512),cobN=mkCanvas(512,512);
(function(){ // big irregular setts with dark joints; one tile = 2.4 m. The normal map only rounds the stone edges a little.
  const g=cobC.getContext('2d'),n=cobN.getContext('2d'),r=rnd(4242);
  g.fillStyle='rgb(44,34,28)';g.fillRect(0,0,512,512);n.fillStyle='rgb(128,128,255)';n.fillRect(0,0,512,512);
  const rowH=64;
  for(let row=0;row<8;row++){let x=-(r()*30|0);const y=row*rowH;
    while(x<512){let w=58+r()*52|0;if(512-(x+w)<34)w=512-x;
      const k=.8+r()*.34,warm=r()*22,dy=(r()-.5)*5;
      for(const ox of [0,512,-512]){const bx=x+ox+4,by=y+4+dy,bw=w-8,bh=rowH-8;
        g.fillStyle=`rgb(${(128+warm*.7)*k|0},${(120+warm*.4)*k|0},${108*k|0})`;rrect(g,bx,by,bw,bh,15);g.fill();
        g.fillStyle='rgba(255,246,225,.2)';rrect(g,bx+6,by+5,bw*.55,7,4);g.fill();
        g.fillStyle='rgba(40,28,20,.2)';rrect(g,bx+bw*.25,by+bh-12,bw*.7,7,4);g.fill();
        n.fillStyle='rgb(152,152,236)';n.fillRect(bx,by,bw*.5,bh*.5);n.fillStyle='rgb(104,152,236)';n.fillRect(bx+bw*.5,by,bw*.5,bh*.5);
        n.fillStyle='rgb(152,104,236)';n.fillRect(bx,by+bh*.5,bw*.5,bh*.5);n.fillStyle='rgb(104,104,236)';n.fillRect(bx+bw*.5,by+bh*.5,bw*.5,bh*.5);
        n.fillStyle='rgb(128,128,255)';n.fillRect(bx+10,by+10,bw-20,bh-20);}
      x+=w;}}
})();
const cobTex=texFrom(cobC,true),cobNTex=texFrom(cobN,true);
function noiseTex(base,vari,seed,draw){const c=mkCanvas(256,256),g=c.getContext('2d'),r=rnd(seed);g.fillStyle=base;g.fillRect(0,0,256,256);
  for(let i=0;i<220;i++){const k=1-vari+r()*vari*2;const [a,b,cc]=draw(r);g.fillStyle=`rgba(${a*k|0},${b*k|0},${cc*k|0},.45)`;const x=r()*256,y=r()*256,s=6+r()*16,an=r()*3;
    for(const ox of [0,-256,256])for(const oy of [0,-256,256]){g.beginPath();g.ellipse(x+ox,y+oy,s,s*.45,an,0,7);g.fill();}}return texFrom(c,true);}
const grassTex=noiseTex('#66783c',.22,5,r=>r()<.5?[92,116,54]:[124,132,66]);
const dirtTex=noiseTex('#8a7352',.2,6,r=>r()<.5?[122,100,70]:[100,82,58]);
const rockTex=texFrom(mkCanvas(1,1),true);
// water normals
const waterN=mkCanvas(256,256);(function(){const g=waterN.getContext('2d');const im=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const f=(a,b)=>Math.sin((x*a+y*b)/256*Math.PI*2);
    const dx=f(3,1)*.5+f(7,-4)*.3+f(-11,6)*.2,dy=f(1,4)*.5+f(-5,8)*.3+f(9,13)*.2;const i=(y*256+x)*4;im.data[i]=128+dx*40;im.data[i+1]=128+dy*40;im.data[i+2]=255;im.data[i+3]=255;}
  g.putImageData(im,0,0);})();
const waterNTex=texFrom(waterN,true);
// soft puff for smoke
const puffC=mkCanvas(64,64);(function(){const g=puffC.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);})();
const puffTex=texFrom(puffC,false);
// ivy with alpha
const ivyC=mkCanvas(256,256);(function(){const g=ivyC.getContext('2d'),r=rnd(31);for(let i=0;i<900;i++){const y=r()*256,x=128+(r()-.5)*256*(1-y/256*.6);const k=.6+r()*.5;
  g.fillStyle=`rgba(${48*k|0},${70*k|0},${34*k|0},.95)`;g.beginPath();g.ellipse(x,y,3+r()*6,2+r()*4,r()*3,0,7);g.fill();}
  g.strokeStyle='rgba(50,40,26,.8)';g.lineWidth=2;for(let i=0;i<10;i++){g.beginPath();let x=40+r()*176,y=256;g.moveTo(x,y);for(let k=0;k<8;k++){x+=(r()-.5)*30;y-=28;g.lineTo(x,y);}g.stroke();}})();
const ivyTex=texFrom(ivyC,false);
// Heraldry of Carroburg: the winged skeleton (the arms from the Guard's own site) on red; on black for the Greatswords
const herbImg=new Image();let herbReady=false;
const HERALD={city:{bg:'#8c1d18',trim:'#161212'},guard:{bg:'#8c1d18',trim:'#161212',stripes:true},black:{bg:'#0d0b0b',trim:'#8c1d18'}};
const heraldTex={};
function paintHerald(kind,flag){const c=flag?heraldTex[kind+'F'].image:heraldTex[kind].image,g=c.getContext('2d'),w=c.width,h=c.height,H_=HERALD[kind];g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
  g.fillStyle=H_.bg;g.fillRect(0,0,w,h);
  if(H_.stripes){const n=flag?10:6,sw=(flag?h:w)/n;for(let i=0;i<n;i++){g.fillStyle=i%2?'#171313':'#8c1d18';if(flag){g.fillRect(0,i*sw,w*.1,sw);g.fillRect(w*.9,i*sw,w*.1,sw);}else{g.fillRect(i*sw,0,sw,h*.06);g.fillRect(i*sw,h*.94,sw,h*.06);}}}
  g.strokeStyle=H_.trim;g.lineWidth=flag?10:12;g.strokeRect(0,0,w,h);
  g.strokeStyle='rgba(215,200,150,.7)';g.lineWidth=3;g.strokeRect(flag?14:16,flag?14:16,w-(flag?28:32),h-(flag?28:32));
  const side=Math.min(w*.78,h*(flag?.78:.62));
  if(herbReady){g.shadowColor=kind==='black'?'rgba(232,224,200,.9)':'rgba(20,12,10,.55)';g.shadowBlur=kind==='black'?10:6;g.drawImage(herbImg,(w-side)/2,flag?(h-side)/2:h*.17,side,side);g.shadowBlur=0;}
  else{g.fillStyle='#e6dcc6';g.beginPath();g.arc(w/2,h*.4,side*.12,0,7);g.fill();}
  if(!flag){g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,h+1);g.lineTo(w*.25,h*.9);g.lineTo(w*.5,h+1);g.lineTo(w*.75,h*.9);g.lineTo(w,h+1);g.fill();}
  (flag?heraldTex[kind+'F']:heraldTex[kind]).needsUpdate=true;}
for(const k in HERALD){heraldTex[k]=texFrom(mkCanvas(256,512),false);heraldTex[k+'F']=texFrom(mkCanvas(384,256),false);paintHerald(k,false);paintHerald(k,true);}
herbImg.onload=()=>{herbReady=true;for(const k in HERALD){paintHerald(k,false);paintHerald(k,true);}};
herbImg.src=IMG.herb;
const bannerTex=heraldTex.city, guardBannerTex=heraldTex.guard, blackBannerTex=heraldTex.black;
