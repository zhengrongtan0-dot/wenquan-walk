import * as T from 'three'
import {pi,TAU,clamp,randomizer} from './engine.js'
import {fieldCenter} from './campus.js'
import {W} from './west-frame.js'
import {canopy,canopyColors} from './umbrellas.js'
import {shadow} from './ambient.js'
// Anonymous, independently animated bystanders. The shared meshes contain only people in the nearby precinct.
export function walkers(scene,E,nav){
 const rand=randomizer(4173),pick=a=>a[Math.floor(rand()*a.length)];
 const bodies=[],parts=[],tmp=new T.Object3D(),tint=new T.Color();
 const material=new T.MeshLambertMaterial();
 for(let geom of [new T.SphereGeometry(1,8,6),new T.BoxGeometry()]){
    const mesh=new T.InstancedMesh(geom,material,1664);mesh.frustumCulled=false;mesh.castShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;parts.push(mesh);scene.add(mesh)
 }
 const umbrellas=canopy();parts.push(umbrellas);scene.add(umbrellas)
 const oval=shadow(.876),feet=new T.InstancedMesh(oval.geometry,oval.material,64)
 feet.name='Footing';feet.frustumCulled=false;feet.count=0;feet.renderOrder=2
 feet.instanceMatrix.setUsage(T.DynamicDrawUsage);parts.push(feet);scene.add(feet)
 const palette=[0x2e4956,0x487288,0x8a4435,0x526552,0xd39c4f,0xb45d47,0xe2cdad,0x858f9f,0x2b3447,0xa6b8b0,0x754852];
 function person(path,offset,pace=1.35,jog=false){
   bodies.push({path,offset,pace,jog,height:.91+rand()*.155,top:pick(palette),bottom:pick([0x39486a,0x595250,0x343643,0x273040,0x68727e]),hair:pick([0x392b26,0x181b20,0x251f1d,0x493029]),skin:pick([0xd79c74,0xf3c4a1,0xe8ad82,0xdba27d]),bag:pick(palette),long:rand()>.54,cap:rand()>.75})
 }
 function path(ax,az,bx,bz,count=1){
    const d=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/d,dz=(bz-az)/d;
    if(!nav.lineClear(ax,az,bx,bz)||d<14)return;
    const arc=phase=>{
       const p=(phase%(d*2+2)),dir=p<d+1?1:-1,s=dir===1?Math.min(d,p):Math.max(0,2*d+1-p);
       const turn=dir===1?clamp(p-d,0,1):clamp(p-(d*2+1),0,1);
       return [ax+s*dx,az+s*dz,Math.atan2(dx*dir,dz*dir)+pi*turn,turn?0:1]
    };
    let pace=1.28+rand()*.31;
    for(let i=0;i<count;i++)person(arc,(i?d*1.18:d*.12)+rand()*d*.66,pace)
 }
 // Long unobstructed lanes checked against the same collision map used by the main character.
 for(let s of [-1,1]){
    path(s*3.27,33,s*3.27,86,2);path(s*4.19,35,s*4.19,87);
    path(s*5.74,128,s*5.74,195,2);path(s*3.3,199,s*3.3,289,2);
    path(s*5.97,285,s*5.97,337);path(s*3.6,391,s*3.6,485,2);path(s*6.43,453,s*6.43,514);
    path(s*3.8,533,s*3.8,501)
 }
 for(let a of [[-87.2,26,-87.2,-13],[-9,33,47,33],[-64,30,-28,30],[-20,-52,20,-52],[146,-234,35,-234],[46,-235,-32,-230],[-31,-226,-67,-229],[168,-98,168,-223],[-373,-303,-279,-239],[367,-256,412,-256],[342,-103,342,-231],[267,195,340,195],[269,31,332,31],[286,209,361,209],[173,209,243,209],[83,210,140,210],[47,416,155,416],[140,295,144,223],[380,299,366,215],[687,-92,701,-96],[717,-131,703,-131],[593,292,649,318],[497,64,480,149]])path(...a,2)
 for(let z of [107.04,108.1,109.63,110.39,115.33,116.58,117.53,118.3])path(130.8,z,156.93,z,2);
 path(126.9,117.21,205,117.21,2);path(129.45,107.62,207.54,107.62);path(52.94,111.92,118.64,111.92);path(224.28,54.8,224.28,106.4,2);
 for(let j=0;j<4;j++){
   const track=t=>{
     const r=37.2+j*1.49,d=31,c=pi*r,a=t%(c*2+d*4);
     if(a<d*2)return [fieldCenter[0]-r,fieldCenter[1]+d-a,pi,1];
     if(a<d*2+c){let b=(a-d*2)/r;return [fieldCenter[0]-r*Math.cos(b),fieldCenter[1]-d-r*Math.sin(b),pi-b,1]}
     if(a<d*4+c)return [fieldCenter[0]+r,fieldCenter[1]-d+a-d*2-c,0,1];
     let b=(a-d*4-c)/r;return [fieldCenter[0]+r*Math.cos(b),fieldCenter[1]+d+r*Math.sin(b),-b,1]
   };
   person(track,rand()*250,2.51+rand()*.72,true)
 }
 // Paved walks outside the new dining halls and along the market stalls.
 for(const a of [
   [694.88,-152.63,722.97,-154.39],[695.7,-147.44,722.34,-149.92],
   [696.59,-151.34,721.09,-153.21],[695.2,-142.53,721.43,-144.52],
   [-148,-224,-101,-226],[-231,-198,-148,-194],[-287,-220,-286,-170]
 ])path(...a,2)
 for(let [u,v,q,w] of [
   [-77,55,-24,55],[-85.1,116.44,-57,116.44],[-18.4,116.5,-38.93,116.5],
   [-14.86,6,-14.86,100],[-67,112.05,42,112.42],[24,135,52,135],[-43,133,6,133],
   [2.1,49,50.1,49],[-91,133,-92,258],[-57,143,-56,188],[-42,199,2,199],
   [63.22,127,63.22,169],[-87,40,-86.83,107]
 ])path(...W(u,v),...W(q,w),2)
 // Extra groups during simulated class breaks. Stagger the arrivals so changing
 // the time doesn't make a whole group step in at the same instant.
 let active=0
 const regular=bodies.length
 function group(x,z,end,n,direction=1){
   const d=end-x
   if(!nav.lineClear(x,z,end,z))return
   const arc=t=>{
      const p=t%(2*d+2),out=p<d+1
      const u=out?Math.min(p,d):Math.max(0,d*2+1-p)
      const turn=out?clamp(p-d,0,1):clamp(p-(d*2+1),0,1)
      return [x+u,z,(out?1:-1)*pi*.5+pi*turn,turn?0:1]
   }
   const pace=1.356+.196*rand()
   const spacing=d/n
   for(let i=0;i<n;i++){
      const offset=spacing*(i+.35+.31*rand())+(direction===1?0:d+1)
      person(arc,offset,pace)
      bodies[bodies.length-1].duration=4+rand()*14
   }
 }
 group(113.19,107.43,167.41,15)
 group(113.19,108.81,167.41,13)
 group(132.83,110.06,166.16,8,-1)
 group(134.89,116.51,164.22,5)
 group(134.89,117.98,163.85,5,-1)
 const decide=(t,p,cam,enabled,indoors,dark,weather=null)=>{
   const {season,condition}=weather?.cfg||{season:1,condition:0}
   const winter=season===3||condition===5,wet=condition===3;
   const open=[]
   for(let m of parts){m.count=0;m.visible=enabled&&!indoors}
   active=0
   if(!enabled||indoors)return;
   let total=0
   const clock=weather?.cfg?.minutes??645
   // These times are a scenic cue, not a class timetable.
   const bell=Math.min(...[775,965,1153].map(at=>Math.abs(clock-at)))
   const busy=bell<18&&Math.abs(cam.position.x-146)<123&&Math.abs(cam.position.z-111)<120
   const density=clock<403||clock>=1400?.112:clock<488||clock>=1280?.352:dark?.744:1
   const nearby=[]
   for(let i=0;i<(busy?bodies.length:regular);i++){
      if(i>=regular&&bell>bodies[i].duration)continue;
      if(!busy&&((i*61+17)%101)/101>=density)continue;
      let b=bodies[i],walk=t*b.pace+b.offset;
      const [x,z,yaw,f]=b.path(walk),distance=Math.hypot(x-cam.position.x,z-cam.position.z);
      if(distance>130||distance<1.7||Math.hypot(x-p.x,z-p.z)<1.48||total>=(busy?56:38))continue;
      if(busy){
        if(i>=regular&&nearby.some(([a,b])=>(x-a)**2+(z-b)**2<.636))continue;
        nearby.push([x,z]);
      }
      total++;
      const floor=E.level(x,z),sc=b.height,s=Math.sin(yaw),c=Math.cos(yaw),phase=walk*(b.jog?3.2:4.28),osc=Math.sin(phase)*f,motion=(b.jog?.057:.033)*Math.abs(osc);
      function put(which,u,v,w,rx,ry,rz,ink,swing=0,pitch=0){
         const m=parts[which],idx=m.count++;
         tmp.position.set(x+sc*(u*c+w*s),floor+sc*v,z+sc*(w*c-u*s));tmp.rotation.set(swing,yaw,pitch,'YXZ');
         tmp.scale.set(rx*sc,ry*sc,rz*sc);tmp.updateMatrix();m.setMatrixAt(idx,tmp.matrix);m.setColorAt(idx,tint.set(ink))
      }
      if(distance<69)put(3,0,.013,0,.963,1+.23*Math.abs(osc),1,0xffffff,-pi*.5)
      const bob=motion;
      const outside=!weather||weather.roofs.height(x,z)<floor+2.2;
      const umbrella=wet&&!b.jog&&outside&&open.length<umbrellas.instanceMatrix.count&&!open.some(([u,v])=>(u-x)**2+(v-z)**2<1.46);
      const winterWrap=winter&&outside&&!b.jog;
      if(umbrella){
         open.push([x,z])
         const color=canopyColors[(i*3+5)%canopyColors.length];
         put(2,.229,1.939+bob,.24,1,1,1,color,.063,-.023);
         put(1,.229,1.592+bob,.224,.018,1.273,.024,0x594f45,.035)
         put(0,.229,2.234+bob,.217,.032,.061,.032,0x3b3e41)
         put(1,.229,1.048+bob,.205,.037,.165,.04,0x624433)
      }
      put(0,0,1.13+bob,0,.247,.388,.159,b.top,b.jog?.154:.045);
      put(0,0,.87+bob,-.01,.205,.16,.15,b.bottom);
      put(0,0,1.54+bob,.023,.159,.179,.144,b.skin);
      put(0,0,1.609+bob,-.009,.17,.131,.151,b.hair);
      put(0,0,1.523+bob,-.066,.163,.156,.096,b.hair);
      if(b.long)put(0,0,1.419+bob,-.145,.091,.185,.105,b.hair,.23);
      if(b.cap){put(0,0,1.678+bob,.01,.182,.101,.173,b.bag);put(1,0,1.655+bob,.151,.266,.036,.194,b.bag)}
      if(winterWrap){
         put(0,0,1.09+bob,.004,.265,.435,.203,b.top,.038)
         const col=[0xd47553,0x7e5b43,0x566a7f,0xdac3a2,0x77394a][i%5];
         put(0,0,1.419+bob,.014,.206,.082,.169,col)
         put(1,-.08,1.287+bob,.163,.112,.308,.044,col,-.191,.086)
         if(!b.cap){
           put(0,0,1.667+bob,.003,.19,.131,.17,b.bag)
           put(0,0,1.608+bob,.029,.197,.062,.162,b.bag)
           if(i%3===2)put(0,0,1.826+bob,-.022,.064,.054,.064,0xede2d4)
         }
      }
      if(!b.jog){
         put(0,0,1.124+bob,-.174,.204,.299,.119,b.bag);
         put(1,0,1.076+bob,-.251,.294,.233,.068,b.bag);
         put(1,0,1.133+bob,-.292,.12,.027,.011,0xead8ae)
      }
      for(let side of [-1,1]){
        let leg=side*osc*(b.jog?.71:.48),shin=leg-Math.max(0,-side*Math.cos(phase))*(b.jog?1.04:.55)*f;
        let top=.874+bob,knee=top-.397*Math.cos(leg),kz=.397*Math.sin(leg);
        const ankle=Math.max(.102,knee-.41*Math.cos(shin)),az=kz+.41*Math.sin(shin);
        put(0,side*.104,(top+knee)*.5,kz*.5,.102,.281,.112,b.bottom,-leg);
        put(0,side*.104,(knee+ankle)*.5,(kz+az)*.5,.08,.259,.083,b.bottom,-shin);
        put(0,side*.104,ankle-.044,az+.052,.085,.064,.153,0xf5e7ce);
        const carrying=umbrella&&side>0;
        let arm=carrying?.133:-leg*(b.jog?1.1:.86)+.04,fore=carrying?2.356:arm+(b.jog?1.12:.35),ey=1.328+bob-.287*Math.cos(arm),ez=.287*Math.sin(arm);
        const wrist=ey-.254*Math.cos(fore),wz=ez+.254*Math.sin(fore);
        put(0,side*.231,(1.33+bob+ey)/2,ez*.5,.086,.195,.083,b.top,-arm);
        put(0,side*.246,(ey+wrist)/2,(ez+wz)/2,.068,.163,.071,b.top,-fore);
        put(0,side*(carrying?.229:.246),wrist-.021,wz,.053,.073,.055,winterWrap?b.bottom:b.skin,-fore);
        if(distance<18)put(0,side*.061,1.55+bob,.156,.014,.018,.011,0x433529);
        if(!b.jog)put(0,side*.146,1.276+bob,.092,.027,.163,.032,b.bag,-.281)
      }
   }
   active=total
   for(let m of parts){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 };
 return {update:decide,count:bodies.length,regular,get active(){return active},get spare(){return Math.min(...parts.map(m=>m.instanceMatrix.count-m.count))},get umbrellas(){return umbrellas.count}}
}
