// The north end of the activity centre has a rounded wall, visible from the
// western canteens. Use the two spring points and depth of the traced polygon.
// Retain both long sides at their digitised coordinates, including the east door.
export function activityOutline(){
 const p=[[25.42,-187.03],[28.08,-99.73],[-13.8,-100.17],[-12.5,-130.71],[-11.46,-184.07]]
 const cmp=x=>+x.toFixed(3)
 for(let i=1;i<13;i++){
    const t=i*Math.PI/13
    p.push([cmp(6.98-18.44*Math.cos(t)+1.31*Math.sin(t)),cmp(-185.55+1.48*Math.cos(t)-14.74*Math.sin(t))])
 }
 return p
}
export const galleryLink=[[6.94,-81.62],[6.94,-100.24]],galleryWidth=5.267
export const upperSky={x:6.991,z:-147.92,angle:-.011,span:11.71,length:79.63,rise:4.41,y:13.7}
export const hallSky={x:4.331,z:-55.31,angle:0,span:19.71,length:36.37,rise:2.186,y:14.33}

// Pavement extensions visible in photos, connected to the two existing
// alignments. Geometry belongs to the model rather than either source map.
export const highConnections=[
 ['生科楼东侧车道',6.13,[[-29.63,-196.1],[-27.18,-186.1],[-27.18,-125.27],[-26.32,-104.45],[-29.7,-98.34]]],
 ['生科楼东门步道',4.34,[[-80.055,-146.165],[-67.18,-145.77],[-49.47,-145.63],[-27.18,-145.63]]],
 ['扇形裙楼旁车道',5.54,[[35.91,-80.41],[41.46,-79.26],[49.25,-75.16],[52.41,-75.61],[53.19,-78.46],[52.72,-88.2]]],
 ['活动中心西侧步道',3.02,[[-15.13,-101.83],[-15.455,-128.2],[-14.93,-177.65],[-13.93,-186.65],[-10.53,-194.33],[-4.72,-200.36],[4.65,-203.81],[8.9,-204.21],[16.86,-202.1],[23.04,-198.36],[28.13,-191.11],[30.12,-180.36],[31.27,-145.55],[31.74,-106.74],[26.7,-101.75]]]
]

// The photographed hall occupies the interior of the existing barrel.
// Floor heights, flight dimensions and the distribution of side bays are estimates.
const c=Math.cos(upperSky.angle),s=Math.sin(upperSky.angle)
export const hallPoint=(u,v)=>[upperSky.x+c*u+s*v,upperSky.z+c*v-s*u]
export const hallLocal=(x,z)=>{
  const u=x-upperSky.x,v=z-upperSky.z
  return [c*u-s*v,s*u+c*v]
}
export function inGlassHall(x,z){
 if(x<-.8||x>14.72||z< -188.5||z> -106.74)return false
 const [u,v]=hallLocal(x,z)
 return Math.abs(u)<6.742&&Math.abs(v)<upperSky.length*.5
}
export const hallSteps={start:-27.324,count:27,run:.305,rise:.166,width:2.098,base:.081}
export const hallEnd=hallSteps.start-hallSteps.count*hallSteps.run
export const stairAxis=t=>4.279-1.01*t*t*(3-2*t)
export function hallSurface(x,z){
 const [u,v]=hallLocal(x,z),{count,start,rise,run,width,base}=hallSteps
 if(Math.abs(u)>6.74||Math.abs(v)>upperSky.length/2)return null
 if(v>start)return base
 if(v<=hallEnd)return base+rise*count
 const t=(start-v)/(count*run)
 return base+(Math.abs(Math.abs(u)-stairAxis(t))<=width*.5+.061?rise*(1+Math.floor(t*count)):0)
}

// The 1.5 m campus grid cannot represent the curve between two handrails.
// Start from the actual tread and follow its centre line to the main floor.
export function hallDescent(x,z,prefer=1){
 if(!inGlassHall(x,z)||hallSurface(x,z)<=hallSteps.base+.001)return null
 const [u,v]=hallLocal(x,z),steps=[[x,z]],start=hallSteps.start
 const landing=v<=hallEnd
 const side=landing&&Math.abs(u)<.075?Math.sign(prefer||1):Math.sign(u||1)
 const put=(U,V)=>{
   const p=hallPoint(U,V),q=steps.at(-1)
   if(Math.hypot(q[0]-p[0],q[1]-p[1])>.001)steps.push(p)
 }
 if(landing){
   put(u,hallEnd-1.351)
   put(side*stairAxis(1),hallEnd-1.351)
 }
 const t=Math.min(1,(start-v)/(start-hallEnd))
 put(side*stairAxis(t),start+(hallEnd-start)*t)
 for(let i=Math.ceil(t*7)-1;i>=0;i--)put(side*stairAxis(i/7),start+(hallEnd-start)*i/7)
 put(side*stairAxis(0),start+1.202)
 return steps
}
