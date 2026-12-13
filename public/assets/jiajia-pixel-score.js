export function note(context,output,{at,hz,endHz=hz,length,volume,wave='sine',attack=.012,decay=.55}){
 const oscillator=context.createOscillator(),envelope=context.createGain();
 oscillator.type=wave;
 oscillator.frequency.setValueAtTime(hz,at);
 if(endHz!==hz)oscillator.frequency.exponentialRampToValueAtTime(endHz,at+length);
 envelope.gain.setValueAtTime(.0001,at);
 envelope.gain.exponentialRampToValueAtTime(volume,at+attack);
 envelope.gain.exponentialRampToValueAtTime(volume*decay,at+Math.max(attack+.001,length*.48));
 envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
 oscillator.connect(envelope).connect(output);
 oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect()};
 oscillator.start(at);
 oscillator.stop(at+length);
 return oscillator;
}

const soundtrack='/assets/jiajia-pixel-soundtrack/';
let soundtrackPlaylist;

function getSoundtrackPlaylist(){
 soundtrackPlaylist??=fetch(soundtrack+'playlist.json?v=hell-score-1',{signal:AbortSignal.timeout(12000)})
  .then(response=>response.ok?response.json():{}).catch(()=>({}));
 return soundtrackPlaylist;
}

async function decodeTrack(context,url){
 const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('Music unavailable');
 return context.decodeAudioData(await response.arrayBuffer());
}

export async function loadPixelTrack(context,key,position){
 const playlist=await getSoundtrackPlaylist();
 const choices=Array.isArray(playlist[key])?playlist[key]:[];
 if(choices.length){
  const choice=choices[position%choices.length];
  const id=typeof choice==='string'?choice:choice.id;
  try{
   const buffer=await decodeTrack(context,soundtrack+encodeURIComponent(id)+'.mp3');
   return {buffer,count:choices.length};
  }catch{}
 }
 const fallback=key==='hell-route'?'explore':key.startsWith('hell-')?'finale':key;
 return {buffer:await decodeTrack(context,'/assets/jiajia-pixel-music/'+fallback+'.mp3'),count:choices.length||1};
}
