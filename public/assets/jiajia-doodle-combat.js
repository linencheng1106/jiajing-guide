export const combat={interval:.20,speed:920,lifetime:1.1,maxBullets:8};
export function enemyX(e,time){return e.x+(e.kind==='ghost'?Math.sin(time*1.5+e.phase)*26:Math.sin(time*.8+e.phase)*5)}
export function enemyBox(e,time){const r=e.r;return {x:enemyX(e,time)-r,y:e.y-r,w:r*2,h:r*2}}
export function aimFromClient(x,y,rect,camera,width=360,height=540){return {x:(x-rect.left)/rect.width*width,y:(y-rect.top)/rect.height*height+camera}}
export function aimForSources(sources,rect,camera){
 const pointer=[...sources.values()].filter(Boolean).at(-1);
 return pointer?aimFromClient(pointer.x,pointer.y,rect,camera):undefined;
}
export function muzzle(run){return {x:run.player.x+(run.player.vx<0?-8:8),y:run.player.y+9}}
export function shoot(run,aim){
 if(run.phase!=='playing'||run.time<(run.nextShot||0)||run.bullets.length>=combat.maxBullets)return false;
 const p=muzzle(run),dx=aim?aim.x-p.x:0,dy=aim?aim.y-p.y:-1;
 const angle=Math.abs(dx)+Math.abs(dy)<.001?0:Math.atan2(dx,-dy);
 run.bullets.push({x:p.x,y:p.y,vx:Math.sin(angle)*combat.speed,vy:-Math.cos(angle)*combat.speed,life:combat.lifetime});
 run.nextShot=run.time+combat.interval;run.shotUntil=run.time+.12;run.aim=angle;
 run.events.push({type:'shoot',text:''});return true;
}
function intersection(a,b,box){
 let near=0,far=1;
 for(const [start,delta,min,max] of [[a.x,b.x-a.x,box.x,box.x+box.w],[a.y,b.y-a.y,box.y,box.y+box.h]]){
  if(Math.abs(delta)<1e-9){if(start<min||start>max)return null;continue}
  const t1=(min-start)/delta,t2=(max-start)/delta;
  near=Math.max(near,Math.min(t1,t2));far=Math.min(far,Math.max(t1,t2));if(near>far)return null;
 }
 return near;
}
export function advanceCombat(run,dt){
 run.impacts=run.impacts.filter(p=>p.until>run.time);
 for(const b of run.bullets){
  const next={x:b.x+b.vx*dt,y:b.y+b.vy*dt};b.life-=dt;
  const hits=run.enemies.filter(e=>e.hp>0).map(e=>({e,t:intersection(b,next,enemyBox(e,run.time))})).filter(h=>h.t!==null).sort((a,b)=>a.t-b.t);
  const hit=hits[0];
  if(hit){
   const e=hit.e;e.hp--;e.hitUntil=run.time+.16;b.life=0;
   run.impacts.push({x:b.x+(next.x-b.x)*hit.t,y:b.y+(next.y-b.y)*hit.t,until:run.time+.2});
   if(e.hp===0)run.kills++;
   run.events.push({type:e.hp?'hit':'defeat',text:e.hp?'':'墨点命中，前面清爽了！'});
  }
  b.x=next.x;b.y=next.y;
 }
 run.bullets=run.bullets.filter(b=>b.life>0&&b.x>=-8&&b.x<=368&&b.y>run.camera-80&&b.y<run.camera+560);
 run.enemies=run.enemies.filter(e=>e.hp>0);
}
export function touchEnemies(run,oldFeet,distance){
 const p=run.player;
 for(const e of run.enemies){
  if(e.hp<=0)continue;
  const b=enemyBox(e,run.time),dx=Math.abs(distance(p.x,b.x+b.w/2));
  if(e.kind==='paper'&&p.vy>0&&oldFeet<=b.y+2&&p.y+p.h>=b.y&&dx<b.w/2+p.w/2-3){
   e.hp=0;run.kills++;p.y=b.y-p.h;p.vy=-850*.9;run.events.push({type:'defeat',text:'从上面踩扁纸团，也能继续跳！'});continue;
  }
  if(dx<p.w/2+b.w/2-4&&p.y+p.h>b.y+3&&p.y<b.y+b.h-3&&!run.invincible&&!run.flight){
   if(run.shield){run.shield=false;run.invincible=1.2;run.events.push({type:'shield',text:'银杏叶替你挡了一下。'})}
   else{run.phase='dead';run.events.push({type:'hurt',text:'被怪物碰到了。点画面射击，或绕开它。'});return}
  }
 }
 run.enemies=run.enemies.filter(e=>e.hp>0);
}
