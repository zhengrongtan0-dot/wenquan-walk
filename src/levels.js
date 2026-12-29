import data from './survey.json' with {type:'json'}
// Preserve both survey datums. Only the *modelled* lower campus is graded
// against the low point. The relative falls outside the hull are estimates.
const toe=data.low-data.zero
// The pitch is a shallow cut. Across the lane, two benches of residences
// rise above the dining court. These offsets are visual estimates only.
export const deck={track:toe-1.6,lawn:toe,liberal:toe,plaza:toe-.32,clinic:toe+5.76,
 dining:-10.8,shops:toe+4.2,frontDorm:toe+5.4,north:toe+8.4,
 eastDorm:toe+4.6,outerDorm:toe+3.8,dormWest:5.5,homes:-7.4,gate:-1.84}
// Positive x goes from the rear entrance of the second teaching building toward the square.
export const plazaSteps={start:160.6,flights:4,risers:18,run:4.68,landing:1.44,drop:-deck.plaza,z:112.9,channel:2.64,lane:5.36}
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
export const secondarySteps={start:134,end:189,z:37.97,width:2.58,flights:8,risers:10,run:3.69,drop:-deck.plaza};
const T=secondarySteps;T.landing=(T.end-T.start)/T.flights-T.run;
export function smallSteps(x,stairs=false){
 const u=Math.max(0,Math.min(T.flights,(x-T.start)/(T.run+T.landing))),i=Math.floor(u);
 const f=Math.max(0,Math.min(1,((u-i)*(T.run+T.landing)-T.landing*.5)/T.run));
 return -T.drop*(i+(stairs?Math.min(1,Math.floor(f*T.risers+1e-6)/T.risers):f))/T.flights
}
export const onSmall=(x,z)=>Math.abs(z-T.z)<T.width*.5+.18&&x>=T.start-.4&&x<=T.end+.4;

