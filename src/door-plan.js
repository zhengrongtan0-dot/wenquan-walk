// Scene x points east and z points south. Choose a wall segment using the
// actual polygon, so an entrance rotates with its own wall and never with the
// building's bounding rectangle. The centre of a segment is a model estimate.
export const mainDoors={
 4:{side:'东',z:60.83,street:'长阶中间平台西端',style:'arch'},
 5:{side:'西',z:58.56,street:'长阶中间平台东端',style:'arch'},
 8:{side:'东',z:12.805,street:'馆前广场西侧',style:'arch'},
 9:{side:'东',z:-146.165,street:'面向活动中心的内院',style:'court',depth:9.39},
 19:{side:'西',z:356.17,street:'胡杨大道南段',style:'columns'},
 39:{side:'西',z:269.865,street:'胡杨大道一侧的凹廊',style:'hall'}
}
export function doorAnchor(id,edges){
 const target=mainDoors[id]
 if(!target)return
 const direction=target.side==='东'?1:-1
 const choices=edges.filter(e=>Math.sin(e.ang)*direction>.97&&
    target.z>=Math.min(e.z,e.v)&&target.z<=Math.max(e.z,e.v))
 if(choices.length!==1)throw new Error('主门所在立面无法唯一确定 '+id)
 const e=choices[0],frac=(target.z-e.z)/(e.v-e.z)
 return {e,frac,width:14,depth:target.depth||14}
}
