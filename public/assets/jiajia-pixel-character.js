// Generated original Jiajia artwork, 2026-12-04. Tight alpha bounds per pose.
const frames=[{"x":95,"y":11,"w":260,"h":418},{"x":539,"y":11,"w":260,"h":419},{"x":978,"y":12,"w":264,"h":404},{"x":1422,"y":11,"w":265,"h":405},{"x":93,"y":449,"w":266,"h":389},{"x":526,"y":456,"w":263,"h":401},{"x":976,"y":468,"w":265,"h":405},{"x":1401,"y":461,"w":292,"h":412}];
const sprite=typeof Image==='undefined'?null:new Image();if(sprite)sprite.src='/assets/jiajia-pixel-character-v2.webp';
export const characterReady=sprite?sprite.decode().catch(()=>{}):Promise.resolve();
const stance=.58;
export function runningFoot(phase){
 if(phase<stance)return {x:55-110*phase/stance,y:0};
 const swing=(phase-stance)/(1-stance);
 return {x:-55+110*swing*swing*(3-2*swing),y:-30*Math.sin(Math.PI*swing)};
}

function drawLeg(ctx,hip,foot,far){
 const x=Math.round(foot.x+18),y=Math.round(foot.y);
 const leg=(color,width,points)=>{
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
 };
 ctx.lineCap='round';
 ctx.lineJoin='round';
 const knee=[Math.round((hip+x)/2)+5,y/2-39],ankle=[x,y-18];
 const thigh=[[hip,-63],knee,ankle];
 leg('#332a2c',25,thigh);
 leg(far?'#c99582':'#f0bea2',19,thigh);
 leg(far?'#9eab91':'#dbe0bd',17,[[x-1,y-28],ankle]);
 ctx.fillStyle='#2b2525';
 ctx.fillRect(x-13,y-18,31,18);
 ctx.fillRect(x+17,y-12,8,12);
 ctx.fillStyle=far?'#465448':'#5f7159';
 ctx.fillRect(x-10,y-15,27,10);
 ctx.fillRect(x+15,y-9,7,4);
 ctx.fillStyle=far?'#b79b74':'#e6c993';
 ctx.fillRect(x-10,y-5,31,3);
 ctx.fillRect(x+3,y-12,5,4);
}

function drawRunning(ctx,scale,phase){
 const first=runningFoot(phase),second=runningFoot((phase+.5)%1);
 const frame=frames[0],bob=Math.round(-4*Math.sin(2*Math.PI*phase)**2);
 ctx.scale(scale,scale);
 drawLeg(ctx,-10,first,true);
 drawLeg(ctx,27,second,false);
 ctx.translate(4,bob);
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
