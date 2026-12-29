// Axial walk and northern terraces. Distances are scene metres.
// The order of the landings, the parking and the direction of each grade are
// from a campus resident. Riser counts and absolute platform levels are model choices.
// Survey Y stays anchored to the original field network in survey-frame.js.
const clamp=t=>Math.max(0,Math.min(1,t))
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const H={concourse:0,rest:3.84,library:7.68,science:10.32,canteen:5.5,works:1.04,services:-4.18}
function steps(x,z,w,n,run,y,rise,landing=0){
 return {x,z,w,n,run,y,rise,landing,end:z-n*run-landing,len:n*run+landing}
}
export const flights=[
   steps(0,88.7,36.4,24,.414,H.concourse,H.rest-H.concourse,1.824),
   steps(0,45.65,36.4,24,.414,H.rest,H.library-H.rest,1.824),
   // Subsidiary stairways in the side aisles below the two flanking halls.
   steps(-73.46,84.62,8.62,24,.216,H.concourse,H.rest-H.concourse),
   steps(91.19,81.15,9.14,24,.24,H.concourse,H.rest-H.concourse)
]
export function terracesAt(x,z){
 if(z<33.66||z>89||x< -78||x>96)return null
 for(let f of flights)if(z<=f.z+.14&&z>=f.end-.14&&Math.abs(x-f.x)<=f.w/2+.076)return f
 return null
}
export function tread(f,i){
 return f.z-f.run*i-(i>=f.n/2?f.landing:0)
}
export function stairLevel(f,z,discrete=true){
 if(z>=f.z)return f.y
 if(z<=f.end)return f.y+f.rise
 let v=f.z-z,mid=f.n*.5*f.run
 if(v>=mid)v-=Math.min(v-mid,f.landing)
 const i=discrete?Math.ceil((v-1e-7)/f.run):v/f.run
 return f.y+f.rise*clamp(i/f.n)
}
// The roadway passing the front of No. 5 continues downhill alongside the pitches.
// Keep a constant central grade and ease in/out at both road junctions.
export const descent=[[-145,-231],[-128,-231.15],[-97,-232.8],[-69,-235],[-33,-230],[12,-232.9],[51,-235],[93,-233],[138,-232],[151,-237],[164,-242]]
export function roadZ(x){
 for(let i=1;i<descent.length;i++){
    let [a,b]=descent[i-1],[u,v]=descent[i]
    if(x<=u)return mix(b,v,clamp((x-a)/(u-a)))
 }
 return -242
}
export function downhill(x,low){
 let t=clamp((x+132)/288),s=.075
 let k=t<s?t*t/(2*s):t>1-s?1-s-(1-t)**2/(2*s):t-s*.5
 return mix(H.canteen,low,k/(1-s))
}
// Ridge lane above the basketball courts, visible in the user's bend photos.
// Intermediate points follow the visible grass bank and are approximate.
export const ridgeLane=[[-107,-186],[-90,-189],[-60,-190],[-35,-196],[-16,-205],[-4,-209],[8,-210],[18,-208],[28,-202],[35,-195],[40,-186],[43,-174],[44.4,-153],[44.6,-124],[42,-111],[37,-104],[27,-97.51],[13,-96],[-2.25,-96.45]]
export const westAscent=[[-83.57,-34.56],[-90.95,-51.1],[-100.52,-73.4],[-108.7,-91.6],[-111.98,-99.45],[-111.04,-125],[-108.43,-164],[-107,-186],[-118,-193],[-133,-221],[-145,-231]]
export const parking={x:-75,z:-97.4,width:54,depth:24}
export const plazaRoute=[[0,103],[0,89.5],[0,76.2],[0,60.4],[0,46.3],[0,33.2],[0,21],[0,5.6]]
export const ridgeRoute=[[-34,16],[-68.5,16],[-87,16],[-87,0],[-85,-23],[-83.57,-34.56],[-91,-51],[-100.52,-73.4],[-108.7,-91.6],[-108.6,-98.5],[-95,-98.5],[-77.2,-98.5]]
export const toDining=[[-77.2,-98.5],[-108.6,-98.5],[-111.04,-125],[-108.43,-164],[-107,-186],[-118,-193],[-133,-221],[-145,-231],[-126,-231.25],[-123,-241.5]]
