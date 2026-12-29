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
 ['生科楼侧通道',3.74,[[-74.17,-147.41],[-58.2,-144.44],[-49.47,-144.44],[-27.18,-145.63]]],
 ['扇形裙楼旁车道',5.54,[[35.91,-80.41],[41.46,-79.26],[49.25,-75.16],[52.41,-75.61],[53.19,-78.46],[52.72,-88.2]]],
 ['活动中心西侧步道',3.02,[[-15.13,-101.83],[-15.455,-128.2],[-14.93,-177.65],[-13.93,-186.65],[-10.53,-194.33],[-4.72,-200.36],[4.65,-203.81],[8.9,-204.21],[16.86,-202.1],[23.04,-198.36],[28.13,-191.11],[30.12,-180.36],[31.27,-145.55],[31.74,-106.74],[26.7,-101.75]]]
]
