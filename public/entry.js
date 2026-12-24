// Games have their own small entry: no guide catalogue, assistant or account UI on the critical path.
const route=location.pathname.replace(/\/$/,'');
const pixel=route==='/games/jiajia-pixel',doodle=route==='/games/jiajia-doodle',rankings=route==='/games/leaderboards';
if(pixel||doodle||rankings){
 const main=document.querySelector('#main');
 function style(href){const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link)}
 try{
  if(rankings){
   document.title='珈珈的挑战榜 · 珈境指南';
   main.innerHTML='<div class="wrap"><div class="pageHead"><h1>珈珈的挑战榜</h1><p>两个游戏，首次游玩与历史最佳分别记录。</p></div><div id="game-rankings-entry"></div><p><a href="/games/jiajia-doodle">去云端涂鸦</a> · <a href="/games/jiajia-pixel">去像素异世界</a> · <a href="/assistant?scroll=games">回珈珈的卷轴</a></p></div>';
   const mod=await import('/assets/jiajia-challenge-board.js');mod.mountRankings(main.querySelector('#game-rankings-entry'),'doodle',true);
  }else{
   const game=pixel?'pixel':'doodle';document.body.classList.add(game+'-game-page');
   style('/assets/jiajia-'+game+'.css'+(pixel?'?v=foreman-melee-17':''));
   if(pixel){const img=document.createElement('link');img.rel='preload';img.as='image';img.href='/assets/jiajia-pixel-character-v2.webp';document.head.append(img)}
   document.title=(pixel?'关于珈珈转生到像素异世界的这档事':'珈珈的云端涂鸦')+' · 珈境指南';
   main.innerHTML=pixel?'<section class="pixel-page" id="pixel-game" aria-labelledby="pixel-title"><div class="pixel-page-heading"><a href="/assistant?scroll=games">‹ 珈珈的卷轴</a><h1 id="pixel-title">关于珈珈转生到像素异世界的这档事</h1></div><p id="pixel-loading" role="status">正在打开像素异世界…</p></section>':'<section class="doodle-page" id="doodle-game" aria-label="珈珈的云端涂鸦"><p id="doodle-loading" role="status">正在展开云端涂鸦…</p></section>';
   await import('/assets/jiajia-'+game+'.js?board='+(pixel?'foreman-melee-17':'rework-1'));
  }
 }catch{
  const loading=main.querySelector('[role="status"]');if(loading)loading.textContent='暂时未能加载，请刷新重试。';
 }
}else{
 const note=document.querySelector('#author-note'),noteKey='jiajing.author-note.2026-12-v1';
 if(note){
  let seen=false;try{seen=sessionStorage.getItem(noteKey)==='1'}catch{}
  const remember=()=>{try{sessionStorage.setItem(noteKey,'1')}catch{}};
  note.addEventListener('close',remember);
  note.addEventListener('click',event=>{if(event.target instanceof Element&&event.target.closest('[data-author-close],a[href]')){remember();note.close()}});
  if(!seen)note.showModal();
 }
 globalThis.__jiajingSeed=fetch('/assets/seed-catalog.json?v=manuals-20261223').then(r=>r.ok?r.json():null).catch(()=>null);
 await import('/app.js?v=manuals-20261223');
}
