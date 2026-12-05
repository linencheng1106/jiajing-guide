const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch('/api/games/'+path,{signal:controller.signal,method:body?'POST':'GET',headers:body?{'Content-Type':'application/json','X-Jiajing-Request':'1'}:{},body:body?JSON.stringify(body):undefined});
  const data=await response.json();if(!response.ok)throw Error(data.error||'排行榜暂不可用');return data;
 }catch(e){if(controller.signal.aborted)throw Error('连接超时，可稍后重试');throw e}finally{clearTimeout(timer)}
}
export function createChallenge(game){
 let ticket=null,log=[],overflow=false,bytes=0,frames=0,lastResult=null;
 const status=document.createElement('p');status.className='ranking-status';status.setAttribute('role','status');
 const pendingKey='jiajia.pending-'+game;
 return {
  status,
  async begin(official){
   ticket=null;log=[];overflow=false;bytes=0;frames=0;lastResult=null;
   if(!official){status.textContent='练习局 · 成绩保留在本机';return null}
   try{ticket=await api('start',{game});status.textContent='正式挑战 · 首次有效结算进入首次榜，之后只更新最佳';return ticket}
   catch(e){status.innerHTML=escape(e.message)+' · <a href="/login?next='+encodeURIComponent(location.pathname)+'">登录后再开正式挑战</a>';return null}
  },
  record(direction,action=0,aim){
   if(!ticket||overflow)return;
   const row=[1,Math.round(direction*100)/100,action];
   if(aim)row.push(Math.round(aim.x*100)/100,Math.round(aim.y*100)/100);
   const prev=log.at(-1);
   if(action<8&&prev&&prev[0]<1200&&prev.slice(1).join(',')===row.slice(1).join(','))prev[0]++;
   else{log.push(row);bytes+=JSON.stringify(row).length+1}frames++;
   if(log.length>18000||bytes>480000||frames>432000){overflow=true;status.textContent='操作记录已达上限，本局继续作为本机练习成绩。'}
  },
  async finish(target){
   const box=document.createElement('section');box.className='ranking-result';box.setAttribute('aria-live','polite');target.append(box);
   if(!ticket||overflow){if(lastResult){box.innerHTML=lastResult;return}box.textContent='本机成绩 · 正式入榜需登录并从开局选择正式挑战。';return}
   const payload={id:ticket.id,log};ticket=null;
   try{localStorage.setItem(pendingKey,JSON.stringify(payload))}catch{}
   const submit=async()=>{
    box.textContent='核对中：服务端正在重放本局操作…';
    try{
     const r=await api('settle',payload);try{localStorage.removeItem(pendingKey)}catch{}
     box.innerHTML='<h3>已入榜</h3><p>首次游玩第 '+escape(r.first.rank)+' 名 · 历史最佳第 '+escape(r.best.rank)+' 名</p><p>本局超过 '+r.exceeded+' 个历史最佳成绩 · '+(r.fresh?'刷新最佳':'本局未刷新最佳')+(r.revived?' · 已复活一次':'')+'</p><small>名次为本次查询结果，并列同名次。</small>';lastResult=box.innerHTML;
    }catch(e){box.textContent='本机成绩已保留，暂未入榜：'+e.message+' ';const b=document.createElement('button');b.textContent='重试提交';b.onclick=submit;box.append(b)}
   };await submit();
  },
  async retryPending(){
   let payload;try{payload=JSON.parse(localStorage.getItem(pendingKey)||'null')}catch{}if(!payload)return;
   const b=document.createElement('button');b.textContent='重试上局入榜';status.append(' ',b);
   b.onclick=async()=>{b.disabled=true;try{await api('settle',payload);localStorage.removeItem(pendingKey);status.textContent='上局已入榜，可在排行榜查看。'}catch(e){status.textContent=e.message;b.disabled=false;status.append(b)}};
  }
 };
}
export function mountRankings(host,initialGame='doodle',inline=false){
 const launch=document.createElement('button');launch.textContent='双游排行榜';launch.type='button';if(!inline)host.append(launch);
 launch.onclick=()=>{host.dispatchEvent(new Event('jiajia:game-pause',{bubbles:true}));
  const dialog=document.createElement(inline?'section':'dialog');dialog.className='game-rankings';(inline?host:document.body).append(dialog);
  dialog.innerHTML=(inline?'':'<form method="dialog"><button aria-label="关闭排行榜">关闭 ×</button></form>')+'<h2>珈珈的挑战榜</h2><label>游戏 <select data-game><option value="doodle">云端涂鸦</option><option value="pixel">像素异世界 · 50 关</option></select></label> <label>榜单 <select data-kind><option value="best">历史最佳</option><option value="first">首次游玩</option></select></label><label data-version-label hidden>版本 <select data-version><option value="pixel-50-refined-v10">五十关 · 机关精修版</option><option value="pixel-50-gauntlet-v9">机关重修版 · 历史成绩</option><option value="pixel-50-encounters-v8">意外遭遇版 · 历史成绩</option><option value="pixel-50-playtest-v7">试玩修订版 · 历史成绩</option><option value="pixel-50-surprise-v6">惯性陷阱版 · 历史成绩</option><option value="pixel-50-audit-v5">完整巡检版 · 历史成绩</option><option value="pixel-50-combo-v4">连环机关首版 · 历史成绩</option><option value="pixel-50-troll-v3">五十关首版 · 历史成绩</option><option value="pixel-40-remaster-v2">四十关 · 历史成绩</option><option value="pixel-40-v1">旧版 · 历史成绩</option></select></label><p class="ranking-explain"></p><div class="ranking-table" role="status"></div>';
  const game=dialog.querySelector('[data-game]'),kind=dialog.querySelector('[data-kind]'),content=dialog.querySelector('.ranking-table');game.value=initialGame;
  const version=dialog.querySelector('[data-version]'),versionLabel=dialog.querySelector('[data-version-label]');
  let sequence=0;
  const refresh=async()=>{
   versionLabel.hidden=game.value!=='pixel';const seq=++sequence;content.textContent='正在查榜…';
   dialog.querySelector('.ranking-explain').textContent=game.value==='doodle'?'按最高高度排名，同高度并列。复活局会标记。首次指首个有效结束的正式挑战。':'按全程死亡次数从少到多，再按有效用时从短到长。必须完整通关 40 关。';
   try{
    const r=await api('rankings?game='+game.value+'&kind='+kind.value+(game.value==='pixel'?'&version='+version.value:''));if(seq!==sequence)return;
    content.innerHTML=!r.available?'排行榜服务暂不可用。':`<p>规则 ${escape(r.version)} · ${r.mine?'我的名次：'+escape(r.mine.rank):'暂无本人的入榜记录'}</p><table><thead><tr><th>名次</th><th>昵称</th><th>成绩</th></tr></thead><tbody>${r.rows.map(row=>`<tr${row.mine?' class="ranking-mine"':''}><td>${escape(row.rank)}</td><td>${escape(row.nickname)}</td><td>${game.value==='doodle'?escape(row.score)+' 米':escape(row.deaths)+' 次 / '+(row.duration/1000).toFixed(2)+' 秒'}${row.revived?' · 复活×1':''}</td></tr>`).join('')}</tbody></table>${r.rows.length?'':'<p>还没有成绩，第一张榜等你来写。</p>'}<small>显示前 50 位和本人的完整榜单名次。昵称相同的账号仍分别计分。</small>`;
   }catch(e){if(seq===sequence)content.textContent=e.message}
  };
  game.onchange=()=>{version.value='pixel-50-refined-v10';refresh()};kind.onchange=version.onchange=refresh;if(!inline){dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal()}refresh();
 };
 if(inline)launch.onclick();
}
