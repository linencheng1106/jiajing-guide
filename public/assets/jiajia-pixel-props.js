export function questionBlock(rect,b,used,time){
 const {x,y,w,h}=b;rect('#775032',x,y,w,h);rect('#f5c96b',x+.7,y+.7,w-1.4,h-1.4);rect('#ffe6a0',x+1,y+1,w-2,1);rect('#bf833f',x+1,y+h-2,w-2,1);
 for(const dx of [1.5,w-3])for(const dy of [1.5,h-3]){rect('#997245',x+dx,y+dy,1.3,1.3);rect('#fff0bd',x+dx,y+dy,.5,.5)}
 const cx=x+w/2-2.5,cy=y+h/2-3.8;if(used){rect('#ad8c57',cx,cy+3,5,1);return}
 rect('#6c4c37',cx+.7,cy,4,1);rect('#6c4c37',cx,cy+1,1,1.4);rect('#6c4c37',cx+3.8,cy+1,1,2);rect('#6c4c37',cx+2,cy+3,2.5,1);rect('#6c4c37',cx+2,cy+4,1,1);rect('#6c4c37',cx+2,cy+6,1,1);
}
export function animatedDoor(rect,b,amount){
 const {x,y,w,h}=b;const a=Math.max(0,Math.min(1,amount));
 rect('#244148',x,y,w,h);rect('#e5c47d',x+1,y,w-2,2);rect('#e5c47d',x+1,y,2,h);rect('#e5c47d',x+w-3,y,2,h);rect('#315d62',x+3,y+3,w-6,h-3);rect('#a4dcd1',x+4,y+4,w-8,1);
 const leaf=(w-6)*Math.cos(a*Math.PI*.45);rect('#639c8c',x+3,y+3,leaf,h-4);rect('#a0d2b6',x+3,y+3,Math.max(1,leaf),1);if(leaf>3){rect('#47796e',x+4,y+5,leaf-2,7);rect('#77b19e',x+4,y+14,leaf-2,h-19);rect('#ffdf83',x+leaf,y+12,1.2,2)}
 if(a>.1){rect('#b69d6d',x+w,y+h-2,a*6,1);rect('#fff0bd',x+4,y+h-1,w-8,1)}
}
