import {foley} from './foley.js'
import leaves from './sounds/leaves.mp3'
import rainBed from './sounds/rain.mp3'
import brook from './sounds/stream.mp3'
import winter from './sounds/cold.mp3'
import {plazaSteps as S} from './levels.js'
// The bed loops are original generated sound effects. Nothing plays or connects to the network on startup.
export function effects(){
 let ctx,bus,cues,enabled=false,snow=false,sheltered=false,muted=false;
 const channels=[],volumes=[0,0,0,0]
 function prepare(){
   ctx=new AudioContext()
   bus=ctx.createGain();bus.gain.value=0;cues=foley(ctx,bus)
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-13;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.25
   bus.connect(limiter).connect(ctx.destination)
   for(let [i,bytes] of [leaves,rainBed,brook,winter].entries()){
      const node=ctx.createGain();node.gain.value=0;node.connect(bus)
      const c={node,ready:false,length:0};channels.push(c)
      ctx.decodeAudioData(bytes.slice().buffer).then(buffer=>{
         const src=ctx.createBufferSource()
         src.buffer=buffer;src.loop=true
         src.connect(node);src.start(0)
         c.ready=true;c.length=buffer.duration
         node.gain.setTargetAtTime(volumes[i],ctx.currentTime,.387)
      }).catch(()=>{c.failed=true})
   }
 }
 function level(i,v){
   if(Math.abs(volumes[i]-v)<.004&&v!==0||volumes[i]===v)return
   volumes[i]=v
   const c=channels[i]
   if(c?.ready)c.node.gain.setTargetAtTime(v,ctx.currentTime,i===1?.235:.392)
 }
 function toggle(){
   if(!ctx)prepare()
   enabled=!enabled;bus.gain.setTargetAtTime(enabled?.67:0,ctx.currentTime,.05);
   if(enabled&&!muted){ctx.resume();cues.sweep(260,690)}
   return enabled
 }
 function play(k){
   if(enabled)cues.play(k,snow,sheltered)
 }
 function climate(rain,eye,weather,inside){
    if(!enabled||!eye||!weather)return
    const {x,y,z}=eye,dark=weather.dark,ice=weather.effects?.snow||0
    const bare=weather.leafMix.w,depth=weather.winter.value;
    snow=depth>.27&&!inside;sheltered=!!inside
    const height=Math.max(0,y-18)
    const air=(inside?.086:1)/(1+(height/41)**2)
    // Closest point on the stepped stream or the separate fountain at the entrance.
    const d=Math.hypot(x-Math.max(S.start,Math.min(x,S.end)),z-S.z)
    const water=Math.max(1/(1+(d/6.3)**2),.75/(1+((x*x+(z-334)**2)/61)))
    level(0,air*(1-bare)*(dark?.052:.352)*(1-.95*rain)*(1-ice))
    level(1,air*.448*rain)
    level(2,air*.843*water*(1-.95*bare)*(1-.85*ice))
    level(3,(inside?.107:1)*(.048+.112*bare+.041*ice+.046*(dark?1:0)+Math.min(.134,height*.0012)))
 }
 function pause(on){
    muted=on
    if(ctx&&enabled){if(on)ctx.suspend();else ctx.resume()}
 }
 return {toggle,play,climate,pause,inspect(){
    return {enabled,state:ctx?.state,volumes:[...volumes],channels:channels.map(({length,failed})=>failed?-1:length)}
 }}
}
