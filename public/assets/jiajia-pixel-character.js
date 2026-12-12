// Generated original Jiajia artwork, 2026-12-04. Tight alpha bounds per pose.
const frames=[{"x":95,"y":11,"w":260,"h":418},{"x":539,"y":11,"w":260,"h":419},{"x":978,"y":12,"w":264,"h":404},{"x":1422,"y":11,"w":265,"h":405},{"x":93,"y":449,"w":266,"h":389},{"x":526,"y":456,"w":263,"h":401},{"x":976,"y":468,"w":265,"h":405},{"x":1401,"y":461,"w":292,"h":412}];
const sprite=typeof Image==='undefined'?null:new Image();if(sprite)sprite.src='/assets/jiajia-pixel-character-v2.webp';
export const characterReady=sprite?sprite.decode().catch(()=>{}):Promise.resolve();
const stance=.58;
const shortStride=27;
export function runningFoot(phase){
 if(phase<stance)return {x:shortStride*(1-2*phase/stance),y:0};
 const swing=(phase-stance)/(1-stance);
 return {x:shortStride*(2*swing*swing*(3-2*swing)-1),y:-15*Math.sin(Math.PI*swing)};
}

// Each crop follows the edge of its boot in the standing sprite. The skirt covers the cuffs.
const boots=[
 {x:195,w:49,edge:[[208,389],[222,386],[241,388],[243,425],[239,429],[195,429],[195,404]]},
 {x:242,w:50,edge:[[247,388],[265,386],[282,388],[282,404],[291,415],[291,429],[242,429],[242,410]]},
];
function drawBoot(ctx,boot,foot){
 const center=frames[0].x+frames[0].w/2,sole=frames[0].y+frames[0].h;
 ctx.save();
 ctx.translate(Math.round(foot.x),Math.round(foot.y));
 ctx.beginPath();
 for(const [i,[x,y]] of boot.edge.entries()){
  if(i===0)ctx.moveTo(x-center,y-sole);
  else ctx.lineTo(x-center,y-sole);
 }
 ctx.closePath();
 ctx.clip();
 ctx.drawImage(sprite,boot.x,386,boot.w,43,boot.x-center,386-sole,boot.w,43);
 ctx.restore();
}

function drawRunning(ctx,scale,phase){
 const first=runningFoot(phase),second=runningFoot((phase+.5)%1);
 const frame=frames[0],bob=Math.round(-3*Math.sin(2*Math.PI*phase)**2);
 ctx.scale(scale,scale);
 drawBoot(ctx,boots[0],first);
 drawBoot(ctx,boots[1],second);
 ctx.translate(2,bob);
 ctx.beginPath();
 ctx.moveTo(-130,-418);ctx.lineTo(130,-418);ctx.lineTo(130,-47);
 ctx.lineTo(78,-46);ctx.lineTo(45,-43);ctx.lineTo(-26,-43);ctx.lineTo(-77,-52);ctx.lineTo(-130,-61);
 ctx.closePath();ctx.clip();
 ctx.drawImage(sprite,frame.x,frame.y,frame.w,frame.h,-130,-418,260,418);
}

export function drawSprite(ctx,p,pose,time){
 if(!sprite?.complete||!sprite.naturalWidth)return false;
 const scale=(27*(p.h||17)/17)/frames[0].h;
 ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h);if(p.facing<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;
 if(pose==='run')drawRunning(ctx,scale,time%1);
 else{
  const index=pose==='hurt'?6:pose==='win'?7:pose==='jump'?4:pose==='fall'?5:time%4>3.75?1:0;
  const f=frames[index],w=f.w*scale,h=f.h*scale;
  ctx.drawImage(sprite,f.x,f.y,f.w,f.h,-w/2,-h,w,h);
 }
 ctx.restore();return true;
}

export const characterLoaded=()=>!!sprite?.naturalWidth;
