// Device angles stay on the device; only normalized movement reaches physics.
export function tiltAxis(beta,gamma,angle=0){
 if(!Number.isFinite(beta)||!Number.isFinite(gamma))return null;
 const radians=angle*Math.PI/180;
 return gamma*Math.cos(radians)+beta*Math.sin(radians);
}
export function tiltMovement(value,neutral){
 const delta=value-neutral;
 return Math.sign(delta)*Math.min(1,Math.max(0,(Math.abs(delta)-3)/17));
}
export function createTilt(){
 let neutral=null,filtered=null,input=0,last=0;
 return {
  sample(beta,gamma,angle,now){
   const value=tiltAxis(beta,gamma,angle);if(value===null)return false;
   if(neutral===null)neutral=value;
   const dt=last?Math.min(.1,Math.max(0,(now-last)/1000)):.1;
   filtered=filtered===null?value:filtered+(value-filtered)*(1-Math.exp(-dt/.045));
   input=tiltMovement(filtered,neutral);last=now;return true;
  },
  value(now){return last&&now-last<500?input:0},
  fresh(now){return !!last&&now-last<500},
  reset(){neutral=null;filtered=null;input=0;last=0}
 };
}
