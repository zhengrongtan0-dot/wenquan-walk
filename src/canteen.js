import {W,westLocal,westAngle,westBase} from './west-frame.js'

// User-confirmed restaurants 6 and 7 share one building. The central stair is a design for walking between them.
export const canteen={bottom:westBase[117],rise:5.76,axis:-18,half:3.24,start:153,flights:2,risers:18,run:8.1,landing:2.42};
const d=canteen;
d.end=d.start+d.flights*(d.run+d.landing)
d.up=W(d.axis,d.end+2.5);d.down=W(d.axis,d.start-2.5);
d.entry=W(d.axis,141.36);d.innerDoor=W(d.axis,150.08);
export const diningRise=v=>{
  const n=Math.min(d.flights,Math.max(0,(v-d.start)/(d.run+d.landing))),k=Math.floor(n);
  const t=Math.min(1,Math.max(0,((n-k)*(d.run+d.landing)-d.landing*.5)/d.run));
  return d.rise*(k+Math.min(d.risers,Math.floor(t*d.risers+1e-6))/d.risers)/d.flights;
}
export function restaurant(x,z){
 if(x< -540||x> -454||z< -269||z> -191)return null;
 const [u,v]=westLocal(x,z);
 if(u< -39.28||u>3.26||v<141.34||v>189.98)return null;
 return {u,v,stair:Math.abs(u-d.axis)<d.half+.04&&v>=d.start&&v<=d.end}
}
export function restaurantLevel(x,z,hint){
 const c=restaurant(x,z);if(!c)return null;
 return d.bottom+(c.stair?diningRise(c.v):hint>d.bottom+3.77?d.rise:0)+.055
}
export function upstairs(x,z,hint){
 return hint>d.bottom+3.78&&!!restaurant(x,z)
}
export const six={spawn:W(-18,144.84),goal:W(-18,150.21),hint:d.bottom}
export const seven={spawn:W(-18,178.07),goal:W(-7.9,178.07),hint:d.bottom+d.rise}
export const egress=[...d.up]
export function westStairs(x,z){
 const r=restaurant(x,z);
 return !!r&&r.stair
}
