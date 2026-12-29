import * as T from 'three'
import {pi,TAU,texture} from './engine.js'
import {clockFoot} from './arts-plan.js'
import {dressed} from './stonework.js'

// The numerals on the winter close-up reach the two iron rings. Use linework so
// that the design survives export, independent of the player's installed fonts.
function dial(){
 return texture(1024,1024,(c,w,h)=>{
    c.translate(w/2,h/2)
    const iron='#25232a',brass='#b09b76'
    function circle(r,width,col=iron,fill=false){
       c.beginPath();c.arc(0,0,r,0,TAU)
       if(fill){c.fillStyle=col;c.fill()}
       else{c.lineWidth=width;c.strokeStyle=col;c.stroke()}
    }
    c.fillStyle='#25222a';c.fillRect(-w/2,-h/2,w,h)
    c.lineWidth=2.6;c.strokeStyle=brass;c.strokeRect(-477,-477,954,954)
    const g=c.createRadialGradient(-33,-63,61,0,0,484)
    g.addColorStop(0,'#fffaed');g.addColorStop(.88,'#eceae3');g.addColorStop(1,'#c2bbac')
    circle(463,0,g,true)
    for(let [r,width,col] of [[499,3,brass],[465,11],[301,12],[267,14]])circle(r,width,col)
    for(let j=0;j<4;j++){
       c.rotate(pi/2);c.save();c.translate(419,419)
       circle(54,2.6,brass);circle(11,1.7,brass)
       for(let k=0;k<4;k++){
          c.rotate(pi/2);c.beginPath();c.moveTo(-6,-6);c.bezierCurveTo(-58,-55,58,-55,6,-6)
          c.lineWidth=2.1;c.strokeStyle=brass;c.stroke()
       }
       c.restore()
    }
    c.save()
    for(let j=0;j<8;j++){
       c.beginPath();c.moveTo(-10,-41)
       c.bezierCurveTo(-37,-96,-87,-156,-76,-192)
       c.bezierCurveTo(-60,-275,60,-275,76,-192)
       c.bezierCurveTo(87,-156,37,-96,10,-41)
       c.strokeStyle='#413735';c.lineWidth=4.2;c.stroke();c.rotate(pi/4)
    }
    c.restore()
    const n=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    for(const digits of n){
       c.fillStyle=iron;c.fillRect(-8,-303,16,44)
       let width=0,weight=d=>d==='I'?30:64
       for(let d of digits)width+=weight(d)
       let a=-width/2
       for(let d of digits){
          const v=weight(d)
          c.save();c.rotate((a+v/2)/376)
          const stroke=(x,y,line=16)=>{
            c.beginPath();c.moveTo(x,-463);c.lineTo(y,-302)
            c.strokeStyle=iron;c.lineWidth=line;c.stroke()
          }
          if(d==='I')stroke(0,0,18)
          else if(d==='X'){stroke(-28,22,14);stroke(28,-22,17)}
          else{stroke(-28,0,17);stroke(28,0,13)}
          c.restore();a+=v
       }
       c.rotate(pi/6)
    }
    circle(44,0,iron,true)
 })
}
function hand(long){
 const pts=long?[[0,2.58],[-.052,1.94],[-.069,.64],[-.104,.42],[-.067,.3],[-.061,-.31],[-.131,-.37],[-.124,-.58],[-.073,-.63],[0,-.65]]:
 [[0,1.844],[-.087,1.543],[-.092,.81],[-.168,.69],[-.135,.53],[-.086,.43],[-.086,-.17],[-.209,-.31],[-.171,-.52],[-.113,-.597],[0,-.601]]
 const path=new T.Shape([...pts,...pts.slice(1,-1).reverse().map(([x,y])=>[-x,y])].map(t=>new T.Vector2(...t)))
 return new T.ExtrudeGeometry(path,{depth:.054,bevelEnabled:false}).translate(0,0,-.027)
}
export function academyClock(E,M){
 const clock=E.canvasMat('clockFace',dial)
 clock.emissiveMap=clock.map;E.twilight.push(clock)
 E.addGeo('dialRim',new T.TorusGeometry(1,.019,7,96))
 E.addGeo('campusMinute',hand(true));E.addGeo('campusHour',hand(false))
 const hands=[],turn=new T.Matrix4(),rotated=new T.Matrix4()
 let timeTick=-1
 E.timeDial=minutes=>{
    const tick=Math.floor(minutes*6)
    if(tick===timeTick)return
    if(!hands.length)for(let mesh of E.world.children){
       let hour=mesh.name.startsWith('campusHour_')
       if(!hour&&!mesh.name.startsWith('campusMinute_'))continue
       for(let j=0;j<mesh.count;j++){
          const base=new T.Matrix4();mesh.getMatrixAt(j,base)
          hands.push({mesh,hour,j,base})
       }
    }
    if(!hands.length)return
    timeTick=tick
    for(let {mesh,hour,j,base} of hands){
       turn.makeRotationZ(-TAU*(tick/6)/(hour?720:60))
       mesh.setMatrixAt(j,rotated.multiplyMatrices(base,turn));mesh.instanceMatrix.needsUpdate=true
    }
 }
 const a=E.anchored(...clockFoot),stone=0xe8c590,iron=0x221d21,red=0x854637
 a.box(0,11.48,0,8.27,22.96,8.27,stone)
 a.box(0,2.07,0,8.75,4.14,8.75,0xb78b68)
 a.block(0,0,8.82,8.82,22.98)
 // One course below the skirt, then a full-width square head and a flat coping.
 for(const [y,w,h,c] of [[22.4,8.72,.287,red],[22.59,8.6,.102,0xc09779],
      [23.164,8.35,.994,stone],[23.66,8.94,.241,red],[23.818,8.928,.078,0xdfc59f],
      [27.526,8.3,7.344,stone],[31.22,8.127,.185,0x4c322f],[31.51,8.661,.431,red],[31.78,8.683,.12,0xddb796]]){
    a.box(0,y,0,w,h,w,c)
 }
 a.block(0,0,8.3,8.3,8.85,22.98)
 for(const ang of [0,pi/2,pi,pi*1.5]){
    const b=a.sub(0,0,ang)
    dressed(E,b,0,13.268,4.148,8.26,17.921,0xffe1ac,'brick',0)
    b.box(0,4.29,4.24,8.87,.46,.487,0xf4dcb3)
    b.box(0,21.837,4.169,5.403,.754,.082,iron)
    for(let j=-2;j<=2;j++)b.panel(j*1.052,21.833,4.219,.992,.629,0,M.facade('atrium'),.18,.175,false,0,0xb2cef0)
    for(let s of [-1,1]){
       b.box(2.406*s,19.125,4.159,.594,4.812,.081,iron)
       b.panel(2.406*s,19.128,4.204,.484,4.739,0,M.facade('atrium'),.132,.4)
    }
    for(let j=-3;j<=3;j++){
       const x=j*.65
       b.box(x,10.528,4.219,.344,11.931,.222,0x974b3a)
       b.box(x-.13,10.54,4.342,.102,11.9,.064,0x793a31,0,1)
    }
    dressed(E,b,0,23.131,4.182,8.351,.922,0xffdfab,'brick',0)
    // Four surrounding jambs stand proud of the dial and meet in mitred shadow lines.
    const cy=27.398,edge=2.922
    for(const s of [-1,1]){
       b.box(s*3.547,27.526,4.242,1.237,7.333,.219,stone)
       dressed(E,b,s*3.547,27.526,4.361,1.237,7.332,0xffe2ad,'brick',0)
       const cap=s>0?31.198:23.861,v=cy+s*edge,p=Math.abs(cap-v)
       b.box(0,(cap+v)/2,4.241,5.864,p,.214,stone)
       dressed(E,b,0,(cap+v)/2,4.362,5.864,p,0xffe2ad,'brick',0)
       b.box(s*2.929,cy,4.235,.064,5.878,.169,0x443831)
       b.box(0,v,4.237,5.832,.066,.17,0x443831)
    }
    b.panel(0,cy,4.187,5.843,5.843,0,clock)
    b.shape('dialRim',0,cy,4.204,2.778,2.778,1.987,iron)
    b.shape('dialRim',0,cy,4.216,1.731,1.731,1.765,iron,0,0,0,1)
    b.shape('campusMinute',0,cy,4.391,1,1,1,iron)
    b.shape('campusHour',0,cy,4.312,1,1,1,iron)
    b.shape('disk',0,cy,4.328,.187,.286,.187,iron,0,pi/2)
    b.shape('disk',0,cy,4.477,.101,.052,.101,0x47362e,0,pi/2)
 }
 E.plans.push({x:clockFoot[0],z:clockFoot[1],w:8.8,d:8.8,yaw:0,modelHeight:31.84,color:'#cf995c',name:'文科楼钟楼'})
}
