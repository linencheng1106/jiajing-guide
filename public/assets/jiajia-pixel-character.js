// Generated original Jiajia artwork, 2026-12-04. Tight alpha bounds per pose.
const frames=[{"x":95,"y":11,"w":260,"h":418},{"x":539,"y":11,"w":260,"h":419},{"x":978,"y":12,"w":264,"h":404},{"x":1422,"y":11,"w":265,"h":405},{"x":93,"y":449,"w":266,"h":389},{"x":526,"y":456,"w":263,"h":401},{"x":976,"y":468,"w":265,"h":405},{"x":1401,"y":461,"w":292,"h":412}];
const sprite=typeof Image==='undefined'?null:new Image();if(sprite)sprite.src='/assets/jiajia-pixel-character-v2.webp';
export const characterReady=sprite?sprite.decode().catch(()=>{}):Promise.resolve();
export function drawSprite(ctx,p,pose,time){
 if(!sprite?.complete||!sprite.naturalWidth)return false;
 const index=pose==='hurt'?6:pose==='win'?7:pose==='jump'?4:pose==='fall'?5:pose==='run'?2+Math.floor(time*10)%2:time%4>3.75?1:0;
 const f=frames[index],scale=(27*(p.h||17)/17)/frames[0].h,w=f.w*scale,h=f.h*scale;
 ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h);if(p.facing<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,f.x,f.y,f.w,f.h,-w/2,-h,w,h);ctx.restore();return true;
}

export const characterLoaded=()=>!!sprite?.naturalWidth;
