// The game and the offline campus film share these short movement and camera effects.
export function foley(ctx,bus,random=Math.random){
 function hiss(dur,amount,freq=1800){
    let n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*dur),ctx.sampleRate),data=n.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=random()*2-1;
    let b=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    f.type='lowpass';f.frequency.value=freq;b.buffer=n;b.connect(f);f.connect(g);g.connect(bus);
    const t=ctx.currentTime;
    if(dur>2){g.gain.value=amount;b.loop=true}
    else{g.gain.setValueAtTime(amount,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
    b.start();return g
 }
 function sweep(a,b,d=.14,vol=.055,delay=0){
   let osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   osc.connect(g);g.connect(bus);osc.start(t);osc.stop(t+d)
 }
 function play(k,snow=false,sheltered=false){
   if(k==='walk')hiss(snow?.192:.126,snow?.045:sheltered?.076:.077,snow?3540:sheltered?1490:1012);
   if(k==='stamp')sweep(620,1470,.32,.073);
   if(k==='jump')sweep(218,538,.24,.066);
   if(k==='land')hiss(.17,.19,660);
   if(k==='shutter'){hiss(.14,.21,3900);sweep(430,128,.08,.055)}
   if(k==='kick'){hiss(.22,.18,800);sweep(151,48,.21,.11)}

 }

 return {sweep,play}
}
