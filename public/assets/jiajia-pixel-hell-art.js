const warm={rim:'#5a3d2a',metal:'#e3ab5e',light:'#fff2b1',shadow:'#a5693e'};
const violet={rim:'#3d2b4c',metal:'#a45584',light:'#ffd4e6',shadow:'#683761'};
const mint={rim:'#24494d',metal:'#63bcad',light:'#e1fff0',shadow:'#337872'};

// Two discrete 24-frame sequences: unwind the paper wings, then assemble the seal.
function transformation(rect,b,frame){
 const t=frame/23,second=b.phase===2;
 const cx=b.x+b.w/2,cy=b.y+15;
 for(const side of [-1,1]){
  for(let i=0;i<8;i++){
   const f=Math.max(0,Math.min(1,(frame-i)/16));
   const a=i*Math.PI/8+side*(1-f)*1.8;
   const dx=second?side*(6+f*(20+i*2)):side*Math.sin(a)*(56-26*f);
   const dy=second?12-i*2-Math.sin(f*Math.PI)*15-i*f:Math.cos(a)*(56-26*f);
   const x=cx+Math.round(dx),y=cy+Math.round(dy);
   rect('#51334d',x-3,y-3,7,8);
   rect(second?'#ffe5b8':'#ed8279',x-2,y-2,5,6);
   rect('#a65366',x-1,y,3,1);
   rect('#fff9db',x-2,y-2,4,1);
  }
  const height=Math.round(25*Math.sin(t*Math.PI));
  if(height)rect('#ffe09b',cx+side*9,cy-height,1,height*2);
 }
}
export function drawScrollBoss(rect,b,reduced=false){
 const frame=b.mode==='transition'&&!reduced?Math.min(23,Math.floor(b.age*24/.95)):24;
 if(frame<24)transformation(rect,b,frame);
 const facing=b.facing??-1,forward=facing>0;
 const charging=b.mode==='windup';
 const resting=b.mode==='recover';
 const body=(ink,x,y,w,h)=>rect(ink,b.x+(forward?b.w-x-w:x),b.y+y,w,h);
 const head=(ink,x,y,w,h)=>body(ink,x,y+(charging?3:resting?1:0),w,h);
 const outline='#30283f',shadow='#52405d',fabric=b.phase===3?'#a45780':'#806397';
 const gold=b.stun?'#ffe5a0':'#d6a166',paper='#f8e0b1';
 if(b.form&&b.phase>=2&&frame>=5){
  const wide=b.phase===3?26:17;

  if(b.phase===3&&frame>=16){
   for(let i=0;i<80;i++){
    const a=i*Math.PI/40+(b.age||0)*.24;
    const x=Math.round(17+Math.cos(a)*30),y=Math.round(14+Math.sin(a)*30);
    body(outline,x-1,y-1,4,4);
    body(i%5?gold:paper,x,y,2,2);
    if(i%10===0){body(outline,x-2,y-2,6,6);body('#f27981',x-1,y-1,4,4);body(paper,x,y,2,2)}
   }
  }
  const lift=Math.round(Math.sin((b.age||0)*7)*2)+(b.mode==='attack'?-5:b.mode==='recover'?4:0);
  for(const side of [-1,1]){
   const inset=b.phase===2?Math.round(10*(1-frame/24)):0;
   const edge=side<0?4+inset:b.w-4-inset;
   const wing=(ink,x,y,w,h)=>body(ink,side<0?edge-x-w:edge+x,y+lift,w,h);
   for(let feather=0;feather<4;feather++){
    const end=wide+7-feather*2;
    const top=feather*7-2;
    for(let j=4;j<end;j++){
     const offset=top-Math.round((j-4)*(charging?.7:.42));
     wing(outline,j,offset,1,7);
     if(j<end-1){
      wing(b.phase===3?'#d0687a':'#ebbb89',j,offset+1,1,4);
      wing(paper,j,offset+1,1,1);
     }
    }
   }
   wing(outline,0,1,wide-5,25);
   wing(outline,4,-3,wide-4,18);
   wing(outline,wide-4,1,5,12);
   wing('#a87371',2,2,wide-3,21);
   wing('#ecd2a0',5,-1,wide-5,17);
   wing('#fff0c4',7,0,wide-8,3);
   wing('#cc966f',4,16,wide-6,4);
   wing('#734f67',5,22,wide-9,3);
   for(let x=8;x<wide-1;x+=4){
    wing('#936271',x,5,2,1);
    wing('#b78074',x,9,3,1);
    wing('#b78074',x,13,2,1);
   }
   wing(gold,wide-7,-1,3,17);
   wing('#7d5368',wide-7,10,4,3);
  }
 }

 // Coat silhouette, alternating folds, and a split hem.
 body(outline,6,13,24,22);
 body(outline,2,20,32,13);
 body(shadow,3,22,30,10);
 body(fabric,6,17,24,13);
 body('#b080aa',8,17,7,12);
 body(shadow,19,20,2,12);
 body(shadow,28,23,2,8);
 body(gold,7,29,20,2);
 body(outline,15,31,3,4);
 body(outline,5,32,9,3);
 body(outline,23,32,9,3);
 body(gold,15,23,8,3);
 body(outline,18,24,2,1);
 body('#cda388',10,19,1,7);
 body('#cda388',25,21,1,7);
 body('#ddac8a',7,28,20,1);
 for(const x of [8,12,23,27])body('#7b5273',x,27,1,2);

 // The folded paper face sits beneath the cap brim.
 head(outline,8,5,21,14);
 head('#a87371',9,8,18,10);
 head(paper,9,8,16,8);
 head('#fff0ce',10,8,10,2);
 head(outline,11,11,3,resting?1:3);
 head(outline,19,11,3,resting?1:3);
 if(!resting){head('#f7af78',11,11,1,1);head('#f7af78',19,11,1,1);}
 head('#905b65',15,15,4,1);
 head(outline,7,-2,23,9);
 head(outline,10,-5,16,3);
 head(shadow,9,-2,19,6);
 head(fabric,11,-4,14,5);
 head('#b080aa',11,-3,11,2);
 head(gold,9,2,19,2);
 head(outline,4,4,28,4);
 head(fabric,5,4,25,2);
 head('#fce4a4',16,0,4,3);
 head('#b05e80',17,1,2,1);
 head(gold,27,6,3,2);
 head('#b05e80',29,7,2,5);
 head('#dba17e',9,17,3,1);
 head('#dba17e',23,17,3,1);
 head('#686078',12,-2,11,1);


 for(const x of [10,20]){
  head('#704051',x,charging?10:9,5,1);
  head('#fffbe4',x,11,1,3);
  head('#bc7471',x+1,15,2,1);
 }
 for(const x of [6,25]){
  body(outline,x,19,6,5);body(gold,x,19,5,3);body(paper,x+1,19,3,1);
  for(let j=0;j<3;j++)body(gold,x+j*2,22,1,2+j%2);
 }
 for(let j=0;j<5;j++){
  head(gold,8+j*4,5,2,1);
  body('#efc888',12+j*3,30,1,2);
 }
 const liftArm=charging?5:resting?-2:0;
 body(outline,28,19-liftArm,6,10);
 body(fabric,29,20-liftArm,4,7);
 body('#976048',32,15-liftArm,2,11);
 body(outline,30,12-liftArm,6,5);
 body(gold,31,13-liftArm,4,3);
 body(outline,29,24-liftArm,8,5);
 body('#ed8c72',30,26-liftArm,6,2);
 body(paper,29,21-liftArm,5,3);
 // The rolled dispatch, held on the side from which gold shots emerge.
 body(outline,0,20,11,10);
 body('#ad744f',0,21,10,8);
 body(paper,2,21,7,7);
 body('#fff0ca',3,22,6,2);
 body('#a65469',6,24,3,3);
 body(gold,0,22,2,6);
 if(b.form&&b.phase===3){
  const lit=b.mode==='recover'||b.stun;
  for(let i=0;i<3;i++){
   head(outline,9+i*7,-7-i%2*3,4,6);
   head('#ffbb87',10+i*7,-6-i%2*3,2,4);
  }
  head('#ff616d',11,11,3,2);head('#ff616d',19,11,3,2);
  body(outline,13,18,10,7);
  body(lit?'#ffe8ab':'#a9657a',14,19,8,5);
  body(lit?'#fff8d8':'#573750',17,20,2,3);
 }
 if(b.broken){
  for(const side of [-1,1]){
   body(outline,17+side*7,17,3,11);
   body('#ffcb7a',18+side*7,18,1,9);
  }
  body('#ffe09b',14,19,9,7);body('#ff7985',16,20,5,5);body('#fff9db',17,21,2,2);
 }
 if(b.stun){
  head('#fae6b2',2,-2,5,1);head('#fae6b2',4,-4,1,5);
  head('#fae6b2',29,-5,5,1);head('#fae6b2',31,-7,1,5);
 }
}

function facetedOrb(rect,b,palette){
 const {x,y,w,h}=b,edge=Math.max(1,Math.round(w*.22));
 rect(palette.rim,x+edge,y,w-edge*2,h);
 rect(palette.rim,x,y+edge,w,h-edge*2);
 rect(palette.shadow,x+1,y+edge,w-2,h-edge*2);
 rect(palette.metal,x+edge,y+1,w-edge*2,h-2);
 rect(palette.light,x+edge,y+2,Math.max(1,w*.31),Math.max(1,h*.21));
 rect(palette.light,x+w*.45,y+h*.45,Math.max(1,w*.18),Math.max(1,h*.25));
}

function warnLane(rect,b,ink){
 const vx=b.vx??0,vy=b.vy??0,length=Math.hypot(vx,vy)||1;
 if(!vx&&!vy)return;
 const cx=b.x+b.w/2,cy=b.y+b.h/2;
 for(let d=10;d<=36;d+=7){
  rect(ink,cx+vx/length*d-1,cy+vy/length*d-1,2,2);
 }
}

function drawEmitter(rect,b){
 const {x,y,w,h}=b;
 rect('#424456',x-2,y-2,w+4,h+4);
 rect('#857386',x-1,y-1,w+2,h+2);
 rect('#49334d',x,y,w,h);
 rect('#c9a68e',x-1,y-1,1,1);
 rect('#c9a68e',x+w,y+h,1,1);
}
function drawBolt(rect,b){
 const gold=b.type==='parry-bolt',friendly=b.type==='reflected';
 const palette=gold?warm:friendly?mint:violet;
 if(b.warning){
  if(b.emitter)drawEmitter(rect,b);
  warnLane(rect,b,gold?'#d59945':'#bd869f');
  if(Number.isFinite(b.aimAt)){
   rect('#6a4355',b.x-3,b.aimAt+2,b.w+6,3);
   rect('#f8c478',b.x-3,b.aimAt,b.w+6,2);
   rect('#fbdfaa',b.x+b.w/2-1,b.aimAt-3,2,3);
  }
  rect(palette.rim,b.x+b.w*.25,b.y+b.h*.25,b.w*.5,b.h*.5);
  rect(palette.light,b.x+b.w*.36,b.y+b.h*.36,b.w*.28,b.h*.28);
  const progress=b.progress??(1-b.warning/(b.windup||1));
  rect(palette.metal,b.x,b.y+b.h+2,Math.max(1,b.w*progress),1);
  return;
 }
 if(gold&&b.ink==='angled-gold'){
  rect(warm.rim,b.x+2,b.y,b.w-4,b.h);
  rect(warm.rim,b.x,b.y+2,b.w,b.h-4);
  rect(warm.metal,b.x+2,b.y+1,b.w-4,b.h-2);
  for(let i=1;i<8;i++)rect(warm.light,b.x+i,b.y+8-i,2,1);
  rect(warm.shadow,b.x+5,b.y+6,3,2);
  return;
 }
 if(gold&&b.ink==='reverse-gold'){
  rect(warm.rim,b.x+1,b.y+1,b.w-2,b.h-2);
  rect(warm.metal,b.x+2,b.y+2,b.w-4,b.h-4);
  rect(warm.light,b.x+3,b.y+3,b.w-6,b.h-6);
  rect(warm.shadow,b.x+4,b.y+4,2,2);
  return;
 }
 if(gold||friendly){
  facetedOrb(rect,b,palette);
  return;
 }
 // Folded paper has a distinct stepped point and central fold.
 const left=(b.vx??0)<0;
 rect(violet.rim,b.x,b.y+2,b.w,b.h-4);
 rect(violet.rim,b.x+(left?2:0),b.y,b.w-2,b.h);
 rect(violet.metal,b.x+1,b.y+2,b.w-2,b.h-4);
 rect(violet.light,b.x+(left?2:1),b.y+2,b.w-3,1);
 rect(violet.shadow,b.x+(left?b.w-3:1),b.y+b.h*.55,2,2);
}

function drawSpike(rect,b){
 const {x,y,w,h}=b;
 const base=b.down?y:y+h-2;
 if(b.warning){
  rect('#71495b',x,base,w,2);
  if(b.cloudDrop)rect('#ad7566',x+w/2-2,base-3,4,2);
  if(b.mechanical){
   rect('#b29a84',x+1,base+1,1,1);
   rect('#b29a84',x+w-2,base+1,1,1);
  }
  const markerWidth=Math.min(w,Math.max(1,w*(b.progress??.45)));
  rect('#f8c678',x,base,markerWidth,1);
  for(let i=1;i<w-1;i+=6)rect('#ac6754',x+i,base+(b.down?2:-2),2,2);
  return;
 }
 if(b.falling){
  rect('#493a56',x+1,y,w-2,Math.max(2,h*.53));
  rect('#ab758e',x+2,y+1,w-4,2);
 }
 rect('#5e354a',x,base,w,2);
 const count=Math.max(1,Math.round(w/5));
 for(let i=0;i<count;i++){
  const left=x+i*w/count,width=w/count,center=left+width/2;
  for(let j=0;j<3;j++){
   const toothWidth=1+(width-1)*(j/3),row=y+j*h/3;
   const yy=b.down?y+h-(j+1)*h/3:row;
   rect(j===2?'#ad5372':'#d88088',center-toothWidth/2,yy,toothWidth,h/3);
   rect('#fff0c2',center-.65,yy,1,h/3);
  }
 }
}

function drawDroppingMuck(rect,b){
 const {x,y,w,h}=b;
 rect('#513546',x+1,y+h*.53,w-2,h*.47);
 rect('#925855',x,y+h*.52,w,h*.30);
 rect('#b57960',x+w*.17,y+h*.29,w*.69,h*.42);
 rect('#d29b79',x+w*.31,y+h*.12,w*.37,h*.35);
 rect('#754550',x+w*.40,y,w*.24,h*.18);
 rect('#f2c09a',x+w*.29,y+h*.47,w*.22,1.3);
 rect('#c68d76',x+w*.63,y+h*.69,w*.16,1);
}

export function drawHellHazard(rect,b){
 if(b.type==='emitter')drawEmitter(rect,b);
 else if(b.type==='bolt'||b.type==='parry-bolt'||b.type==='reflected')drawBolt(rect,b);
 else if(b.type==='spike')drawSpike(rect,b);
 else if(b.type==='poop')drawDroppingMuck(rect,b);
 else return false;
 return true;
}

export function drawHellMushroom(rect,b,large){
 const {x,y,w,h}=b;
 const color=large?'#d96484':'#8a80c7';
 const shine=large?'#ffb3aa':'#cbb9f2';
 rect('#574052',x+w*.3,y+h*.45,w*.43,h*.55);
 rect('#ffdfb7',x+w*.39,y+h*.52,w*.24,h*.4);
 rect('#663a56',x,y+h*.26,w,h*.39);
 rect(color,x+1,y+h*.25,w-2,h*.31);
 rect(color,x+w*.20,y+h*.1,w*.58,h*.3);
 rect(shine,x+w*.28,y+h*.17,w*.17,h*.17);
 rect('#fff3da',x+w*.61,y+h*.32,w*.19,h*.16);
 rect('#8d5470',x+w*.14,y+h*.54,w*.75,h*.10);
}

export function drawHellFlag(rect,x,y,active){
 const pole=active?'#e6ba71':'#6b9a9c';
 rect('#484757',x-3,y-2,10,2);
 rect('#76898a',x-2,y-3,8,1);
 rect('#38434a',x,y-17,3,15);
 rect(pole,x+1,y-17,1,15);
 rect('#514458',x-1,y-19,5,3);
 rect(active?'#fff0a5':'#c4e0bb',x,y-20,3,2);
 rect('#365962',x+3,y-17,9,6);
 rect(active?'#f1d08b':'#7db4a6',x+3,y-16,8,4);
 rect(active?'#ffefba':'#d1ecd3',x+4,y-16,5,1);
 rect(active?'#fff6d0':'#adcfc8',x+6,y-15,1,3);
}

export function drawHellLever(rect,b,on){
 const {x,y,w,h}=b,center=x+w/2,base=y+h,lean=on?3:-3;
 rect('#46394a',x-1,base-4,w+2,4);
 rect('#8c6470',x,base-4,w,2);
 rect('#e6ad7e',x+1,base-4,1,1);
 if(w>4)rect('#e6ad7e',x+w-2,base-4,1,1);
 for(let i=0;i<h-8;i+=1){
  const px=center+Math.round(lean*i/Math.max(1,h-8))-1;
  rect('#554658',px,base-5-i,3,1);
  rect('#deb790',px+1,base-5-i,1,1);
 }
 const knob={x:center+lean-3,y,w:6,h:5};
 facetedOrb(rect,knob,on?mint:b.ready===false?violet:warm);
}

export function drawHellHardware(rect,b){
 const {x,y,w,h,kind}=b;
 if(w<8||h<5)return;
 if(kind==='foreman-board'){
  rect('#44334f',x,y,w,h);
  rect(b.rewriting?'#f0a18e':'#edc88e',x+2,y,w-4,2);
  rect('#84657d',x+2,y+2,w-4,h-3);
  for(let i=6;i<w-6;i+=12){
   rect('#e3b77f',x+i,y+3,5,1);
   rect('#58435c',x+i+2,y+4,2,2);
  }
 }else if(kind==='iron'){
  for(let left=x+2;left+3<x+w;left+=7){
   rect('#819294',left,y+2,2,1);
   rect('#3a525e',left+1,y+h-3,2,1);
  }
 }else if(b.moving){
  const ink={ferry:'#8bc8b9',drop:'#e6af83',crumble:'#e6a081',retract:'#b7a2d0',sink:'#beaf94',spike:'#dc9a99'}[kind]??'#9ac3a5';
  rect('#30464b',x+1,y+h-3,w-2,2);
  for(let left=x+3;left+4<x+w;left+=8)rect(ink,left,y+h-3,3,1);
 }
}

export function drawHellDoor(rect,b,progress=0,ambush=false){
 const {x,y,w,h}=b;
 const gap=Math.round(w*.56*progress);
 rect('#2e3548',x,y+4,w,h-4);
 rect(ambush?'#c87b7a':'#ba8964',x+2,y+2,w-4,h-2);
 rect('#f0cc91',x+4,y,w-8,4);
 rect('#46384d',x+4,y+6,w-8,h-8);
 rect(ambush?'#943f60':'#417d7c',x+5+gap,y+7,Math.max(0,w-10-gap),h-9);
 if(gap<w-12)rect('#94d5c4',x+6+gap,y+8,1,h-13);
 rect('#f6dca2',x+w-5,y+2,2,3);
 rect('#f6dca2',x+3,y+2,2,3);
 if(progress<.54)rect('#fff1b0',x+w-6,y+h*.63,2,2);
 if(ambush)rect('#ffdbaa',x+w/2-3,y+h*.73,6,1);
}
