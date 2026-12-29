import {CylinderGeometry} from 'three'
import {pi} from './engine.js'
import {W,westAngle,lampCourt} from './west-frame.js'

const iron=0x394142,opal=0xfffef6
function column(a,M){
  // Square plinth, split white panels, flared lantern under a shallow dark cap.
  a.box(0,.08,0,.51,.12,.51,iron)
  a.box(0,.42,0,.43,.72,.43,0x383b3e)
  a.box(0,.804,0,.48,.065,.48,iron)
  a.box(0,2.108,0,.344,2.55,.344,opal,0,0,'glow')
  a.box(0,2.106,0,.39,.05,.39,iron,0,1)
  a.box(0,3.414,0,.402,.084,.402,iron)
  a.box(0,3.519,0,.275,.127,.275,iron,0,1)
  a.shape('courtLantern',0,3.761,0,1,1,1,opal,pi/4,0,0,0,'glow')
  a.box(0,3.964,0,.828,.068,.828,iron)
  for(let i of [-1,1])for(let j of [-1,1]){
    a.box(i*.165,2.105,j*.165,.041,2.58,.041,iron,0,1)
    a.line(i*.178,3.57,j*.178,i*.38,3.941,j*.38,.022,iron,1)
  }
  for(let yaw of [0,pi/2])a.panel(0,2.34,0,2.88,6.2,yaw,M.lamp,1,1,false,1)
  a.block(0,0,.48,.48,4,0,0,'post')
  a.shade(0,.064,0,1.12,1.12)
}
function planter(a){
  a.box(0,.406,0,1.88,.727,.813,0x805438)
  for(let i=-5;i<=5;i++){
    a.box(.169*i,.428,0,.155,.731,.854,[0x96603c,0x9f6846,0xaa7451][(i+6)%3],0,2)
    a.shape('bud',.166*i,.813,.106*Math.cos(i*3),.246,.232+.048*Math.sin(i),.276,i%2?0x54784a:0x729351,2*i,0,0,1)
  }
  a.box(0,.418,0,1.922,.061,.88,0xbfc7c4,0,1,'metal')
  a.box(0,.756,0,1.935,.074,.888,0x6e4a36,0,1)
  a.shade(0,.06,0,2.8,1.5)
  a.block(0,0,1.93,.89,1.02,0,0,'hedge')
}

export function lightCourt(E,M,G,t,r){
  const {u,v,w,d,rows,stations}=lampCourt
  E.addGeo('courtLantern',new CylinderGeometry(.535,.251,.374,4))
  // Overlap the two existing entrance aprons slightly. Keep both crossing axes open.
  G.square(...W(u,v),w,d,M.stone,westAngle,.038)
  for(let side of [-1,1]){
    const x=u+side*(w/2-.68)
    for(let offset of [-1,1]){
      const z=v+offset*(d/4+1.16)
      E.decal(...place(x,z),.31,d/2-3.08,M.trim,1,8,westAngle,0xa69e91,1)
      E.decal(...place(u+offset*(w/4+2.67),v+side*(d/2-.68)),w/2-6.36,.31,M.trim,5,1,westAngle,0xa69e91,1)
      G.bench(...W(x-side*.78,v+offset*12),westAngle-side*pi/2)
      for(let j of [-1,1]){
        const pos=W(u+side*11.26+j*2.47,v+offset*25.32)
        G.tree(...pos,4.55+r()*2.365,j*side===1?'broad':'spire','green')
        G.bed(...pos,2.941,2.296,[],0,true,westAngle)
      }
    }
  }
  function place(x,z){const [a,b]=W(x,z);return [a,.046,b]}
  for(let x of rows){
    for(let z of stations)column(t.sub(x,z),M)
    for(let i=1;i<stations.length;i++){
      const z=(stations[i]+stations[i-1])/2
      if(Math.abs(z-v)>3)planter(t.sub(x,z,pi/2))
    }
  }
}
