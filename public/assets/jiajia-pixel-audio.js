import {note,loadPixelTrack} from './jiajia-pixel-score.js?v=hell-score-1';
import {combatLayout} from './jiajia-pixel-combat.js?v=foreman-gravity-16';

// [frequency, end frequency, seconds, relative level, waveform]
const effects={
 'seal-drop':[[145,44,.17,.092,'triangle'],[370,94,.055,.04,'sine']],
 'wing-dive':[[620,115,.26,.056,'triangle']],
 'page-turn':[[230,525,.07,.045,'triangle'],[295,160,.12,.038,'sine']],
 'audit-final':[[164,328,.25,.075,'triangle'],[247,494,.25,.062,'sine']],
 jump:[[360,690,.104,.155,'triangle'],[720,910,.072,.034,'sine']],
 death:[[295,92,.205,.175,'triangle'],[142,68,.21,.052,'sine']],
 respawn:[[490,540,.09,.10],[660,695,.16,.13]],
 slash:[[760,235,.054,.048,'triangle'],[425,170,.074,.033,'sine']],
 'gold-charge':[[523,587,.11,.042,'sine'],[784,811,.14,.033,'triangle']],
 'gold-release':[[410,260,.058,.065,'triangle'],[900,655,.04,.028,'sine']],
 dash:[[250,468,.075,.073,'triangle'],[510,715,.066,.028,'sine']],
 'boss-phase':[[147,211,.18,.10,'triangle'],[294,383,.21,.053,'sine']],
 'boss-heal':[[523,784,.13,.078,'triangle'],[784,1047,.19,.052,'sine']],
 strike:[[247,109,.082,.11,'triangle'],[560,330,.045,.042,'sine']],
 'enemy-down':[[380,124,.111,.101,'triangle'],[570,178,.078,.047,'sine']],
 'guard-block':[[445,303,.082,.093,'square'],[715,624,.052,.045,'triangle']],
 'armour-hit':[[632,515,.072,.09,'triangle'],[1090,777,.054,.038,'sine']],
 'armour-break':[[539,146,.088,.077,'square'],[874,414,.12,.057,'triangle']],
 'boss-hit':[[184,91,.1,.11,'triangle'],[440,137,.075,.065,'sine']],
 'boss-break':[[279,136,.14,.11,'triangle'],[588,875,.16,.073,'sine']],
 'heart-start':[[226,374,.18,.085,'triangle'],[559,737,.22,.057,'sine']],
 'heart-round':[[392,539,.11,.07,'triangle'],[642,750,.12,.043,'sine']],
 'heart-warning':[[660,542,.07,.052,'sine']],
 'heart-beam-warn':[[301,336,.12,.045,'sine'],[510,562,.09,.033,'triangle']],
 'heart-beam-fire':[[372,103,.114,.083,'triangle'],[993,442,.066,.031,'sine']],
 'heart-hit':[[255,113,.09,.104,'square'],[480,216,.15,.038,'triangle']],
 'boss-down':[[219,81,.22,.103,'triangle'],[441,207,.27,.068,'sine']],
 pogo:[[331,683,.118,.115,'triangle'],[599,872,.071,.043,'sine']],
 parry:[[980,662,.065,.102,'triangle'],[1400,1580,.14,.064,'sine']],
 stomp:[[175,66,.115,.16,'triangle']],
 bump:[[232,136,.082,.13,'triangle'],[410,365,.06,.037]],
 break:[[164,79,.085,.123,'square'],[134,60,.115,.085,'triangle']],
 lever:[[205,177,.055,.095,'square'],[340,286,.075,.095,'triangle']],
 checkpoint:[[523,523,.12,.104],[659,659,.12,.102],[784,805,.21,.12]],
 power:[[330,375,.08,.12,'triangle'],[495,550,.1,.106,'triangle'],[659,820,.16,.106]],
 shrink:[[648,609,.08,.12,'triangle'],[485,431,.10,.105,'triangle'],[340,245,.16,.104]],
 door:[[158,121,.12,.08,'triangle'],[224,147,.16,.096,'triangle']],
 rush:[[190,360,.12,.085,'triangle'],[109,72,.16,.061,'sine']],
 stage:[[523,523,.12,.105],[698,698,.14,.105],[880,910,.2,.12]],
 win:[[392,392,.14,.11],[523,523,.15,.115],[659,659,.16,.116],[784,784,.37,.135]],
 discovery:[[587,587,.125,.11],[740,740,.14,.10],[880,880,.17,.11],[1175,1175,.31,.10]],
};
const musicLevel=.24,fade=.36;
const cueSpacing={jump:.016,slash:.018,strike:.018,'guard-block':.022,'armour-hit':.023,'armour-break':.032,parry:.031,'gold-release':.016};

export function pixelTrack(mode,index=0,run){
 if(mode==='intro')return 'menu';
 if(mode==='won')return 'ending';
 if(mode!=='play'&&mode!=='fake-pause')return null;
 if(run?.hell){
  if(run.hellTraining)return 'quiet';
  const combat=run.troll.combat;
  if(combat.finished)return 'ending';
  if(combat.heart)return 'hell-heart';
  if(run.player.x>=combatLayout.boss.approach||combat.boss)return 'hell-boss';
  return run.player.x>=3944?'hell-relay':'hell-route';
 }
 if(index>=39)return 'finale';
 if(index>=24)return 'quiet';
 return 'explore';
}

function brokenBoards(run,scene){
 const staticCount=run.traps.filter(b=>(b.type==='collapse'||b.type==='vanish')&&b.remaining!==null&&b.remaining<=0).length;
 const comboCount=(scene.combo||[]).filter((b,i)=>b.kind==='collapse'&&run.sceneTime-(run.troll?.at['c'+i]??Infinity)>=b.delay).length;
 const broken=run.troll?.broken;
 return staticCount+comboCount+Number(!!broken?.includes('head'));
}

export function pixelAudioFrame(run,scene){
 const troll=run.troll;
 return {
  phase:run.phase,index:run.index,time:run.sceneTime,checkpoint:run.checkpoint?.id,
  size:troll?.size,mushrooms:troll?.hellMushrooms??troll?.finalTaken?.length??0,ate:troll?.mushroomTaken,
  dash:troll?.combat?.dash?.startedAt,opened:troll?.openAt,discovery:run.finaleDiscovery,doorDanger:!!troll?.doorShow?.actor?.danger,
  levers:(scene.levers||[]).filter(lever=>troll?.at[lever.id]!==undefined).length,
  flag:(scene.troll===31||scene.troll===32)&&troll?.flag,
  broken:brokenBoards(run,scene),
 };
}

export function pixelAudioCues(before,run,scene){
 if(before.phase!=='dead'&&run.phase==='dead')return ['death'];
 if(run.phase==='won')return before.phase==='won'?[]:['win'];
 if(before.index!==run.index)return ['stage'];
 if(before.phase==='dead'&&run.phase==='playing'||run.sceneTime<before.time)return ['respawn'];
 const after=pixelAudioFrame(run,scene),cues=[];
 if(run.hell){
  if(after.time>before.time)cues.push(...run.troll.combat.sounds);
 }else if(['jump','bump','stomp'].includes(run.event))cues.push(run.event);
 if(Number.isFinite(after.dash)&&after.dash!==before.dash)cues.push('dash');
 if(after.broken>before.broken)cues.push('break');
 if(after.checkpoint&&after.checkpoint!==before.checkpoint)cues.push('checkpoint');
 if(after.levers>before.levers||after.flag&&!before.flag)cues.push('lever');
 if(after.opened!==undefined&&before.opened===undefined)cues.push('door');
 if(after.doorDanger&&!before.doorDanger)cues.push('rush');
 if(after.mushrooms>before.mushrooms||after.ate&&!before.ate){
  cues.push(after.size==='small'||before.size==='big'&&after.size==='normal'?'shrink':'power');
 }
 if(after.discovery&&!before.discovery)cues.push('discovery');
 return cues;
}

export function createPixelAudio(openContext){
 let context,music,fx,current,track=null,foreground=true,suspending=false,resumeAfterPause=false,pendingRespawn=false;
 const tracks=new Map(),positions=new Map(),tones=new Set();
 const audible=()=>foreground&&track!==null;
 function clearEffects(){
  for(const tone of tones)tone.stop();
  tones.clear();
 }
 function loadTrack(key,position){
  const id=key+':'+position;
  if(!tracks.has(id)){
   if(tracks.size>=3)tracks.delete(tracks.keys().next().value);
   tracks.set(id,loadPixelTrack(context,key,position).catch(()=>{
    tracks.delete(id);
    return null;
   }));
  }
  return tracks.get(id);
 }
 function crossfade({buffer,count},key,position){
  const now=context.currentTime;
  if(current){
   current.gain.gain.cancelScheduledValues(now);
   current.gain.gain.setTargetAtTime(0,now,.062);
   current.source.stop(now+fade);
  }
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buffer;
  source.loop=count===1;
  gain.gain.value=0;
  gain.gain.linearRampToValueAtTime(1,now+fade);
  source.connect(gain).connect(music);
  source.onended=()=>{
   source.disconnect();
   gain.disconnect();
   if(current?.source!==source)return;
   current=null;
   positions.set(key,(position+1)%count);
   sync();
  };
  current={key,source,gain};
  source.start();
  if(count>1)loadTrack(key,(position+1)%count);
 }
 function sync(){
  if(!context||context.state==='closed')return;
  if(!audible()){
   pendingRespawn=false;
   if(context.state==='running'&&!suspending){
    clearEffects();
    suspending=true;
    resumeAfterPause=true;
    context.suspend().catch(()=>{resumeAfterPause=false}).finally(()=>{
     suspending=false;
     if(audible())sync();
    });
   }
   return;
  }
  if(suspending)return;
  if(context.state!=='running'){
   if(resumeAfterPause){
    resumeAfterPause=false;
    context.resume().catch(()=>{});
   }
   return;
  }
  resumeAfterPause=false;
  if(pendingRespawn){pendingRespawn=false;play('respawn')}
  if(current?.key===track)return;
  const desired=track,position=positions.get(desired)??0;
  loadTrack(desired,position).then(entry=>{
   if(entry&&audible()&&track===desired&&current?.key!==desired&&(positions.get(desired)??0)===position&&context.state==='running'){
    crossfade(entry,desired,position);
   }
  });
 }
 function unlock(){
  if(!audible()||!openContext)return;
  try{
   if(!context){
    context=openContext();
    const master=context.createDynamicsCompressor();
    master.threshold.value=-5;
    master.ratio.value=5;
    master.connect(context.destination);
    music=context.createGain();
    fx=context.createGain();
    music.gain.value=musicLevel;
    music.connect(master);
    fx.connect(master);
    context.onstatechange=sync;
   }
   if(context.state!=='running'&&!suspending)context.resume().catch(()=>{});
   sync();
  }catch{}
 }
 function play(key){
  if(!audible()||!context)return;
  if(context.state!=='running'||suspending){
   if(key==='respawn')pendingRespawn=true;
   return;
  }
  const tonesForEvent=effects[key],now=context.currentTime;
  if(!tonesForEvent)return;
  if(['death','win','discovery'].includes(key)){
   music.gain.cancelScheduledValues(now);
   music.gain.setTargetAtTime(musicLevel*.44,now,.025);
   music.gain.setTargetAtTime(musicLevel,now+.4,.19);
  }
  const offset=cueSpacing[key]??.074;
  for(const [i,[hz,endHz,length,volume,wave]] of tonesForEvent.entries()){
   const tone=note(context,fx,{at:now+i*offset,hz,endHz,length,volume,wave});
   tone.addEventListener('ended',()=>tones.delete(tone),{once:true});
   tones.add(tone);
  }
 }
 return {
  unlock,
  clearEffects,
  play,
  setTrack(next){
   if(track===next)return;
   track=next;
   sync();
  },
  setForeground(active){
   if(foreground===active)return;
   foreground=active;
   sync();
  },
 };
}
