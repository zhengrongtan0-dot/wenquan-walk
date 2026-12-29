// Scene frame, in metres. The level of the two runs beside the stream is an estimate from the panoramas.
// Positive x goes from the rear entrance of the second teaching building toward the square.
export const plazaSteps={start:160.6,flights:4,risers:10,run:4.24,landing:1.88,drop:6.4,z:112.9,channel:2.64,lane:5.36}
const S=plazaSteps;
S.end=S.start+S.flights*(S.run+S.landing);
S.edge=S.channel/2+S.lane;
S.axes=[S.z-(S.channel+S.lane)/2,S.z+(S.channel+S.lane)/2];
export const qixue={door:[125.2758,S.axes[0]],pavilion:[154,93.02],west:[49.39988,110.61664],bridge:187.26};
export const stepsAlong=(x,stairs=false)=>{
 const u=Math.max(0,Math.min(S.flights,(x-S.start)/(S.run+S.landing))),k=Math.floor(u);
 const t=Math.min(1,Math.max(0,((u-k)*(S.run+S.landing)-S.landing/2)/S.run));
 // The next riser begins only when its front edge has passed.
 return -S.drop*(k+(stairs?Math.min(1,Math.floor(t*S.risers+1e-6)/S.risers):t))/S.flights
};
export function onSteps(x,z){
 return x>=S.start-.75&&x<=S.end+.8&&Math.abs(z-S.z)<S.edge+.23;
}
export const rearRoute=[[127.8,S.axes[0]],[144.36,S.axes[0]],[159.27,S.axes[0]],[S.end+.65,S.axes[0]],[196.6,S.axes[0]],[202.48,103.16],[222,73]];
export const secondarySteps={start:134,end:189,z:37.97,width:2.58,flights:8,risers:5,run:3.69,drop:6.4};
const T=secondarySteps;T.landing=(T.end-T.start)/T.flights-T.run;
export function smallSteps(x,stairs=false){
 const u=Math.max(0,Math.min(T.flights,(x-T.start)/(T.run+T.landing))),i=Math.floor(u);
 const f=Math.max(0,Math.min(1,((u-i)*(T.run+T.landing)-T.landing*.5)/T.run));
 return -T.drop*(i+(stairs?Math.min(1,Math.floor(f*T.risers+1e-6)/T.risers):f))/T.flights
}
export const onSmall=(x,z)=>Math.abs(z-T.z)<T.width*.5+.18&&x>=T.start-.4&&x<=T.end+.4;
// Terraces reflect observed level changes. Absolute survey Z is reserved for the separate TIN.
export const deck={lawn:-6.4,track:-12.78997802734375,north:-10.8,dormWest:5.5,clinic:-1.75,homes:-7.4,liberal:-6.4,gate:-1.84};

