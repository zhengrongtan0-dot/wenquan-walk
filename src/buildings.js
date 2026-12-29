import {mainDoors,doorAnchor} from './door-plan.js'
import {platformDoor,academicApproach} from './academic-doors.js'
import {activityInterior} from './activity-centre.js'
import {upperSky,hallPoint} from './hall-plan.js'
import {hallIds,hallTop,northOpening} from './dining-plan.js'
import {hallWall,finishHalls} from './dining-halls.js'
import {activityWall,labWall,labRoof} from './north-halls.js'
import {isArts,clinicYaw,artsNumber} from './arts-plan.js'
import {artsFacade,artsWall} from './arts-facades.js'
import {clinicCourt,clinicWall} from './clinic.js'
import {windowTrim} from './facade-trim.js'
import {diningHall} from './west-dining.js'
import {dormSide,dormRoof} from './west-detail.js'
import {westAngle,westNums,westRoof,westParapet} from './west-frame.js'
import * as T from 'three'
import {academicWings,academyClock,eastPortals} from './teaching.js'
import {secondFloorHall} from './qixue.js'
import {qixue} from './levels.js'
import {frontage} from './porches.js'
import layout from './layout.json' with {type:'json'}
import places from './places.json' with {type:'json'}
import {groundBase} from './land.js'
export const sites={...layout.P,...places.recut,...places.extra};
import {pi,clamp,rand,inBounds} from './engine.js'
import {roomFixtures} from './interiors.js'
export const insidePoly=(x,z,P)=>{
  let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){
    let [a,b]=P[i],[u,v]=P[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c
  }
  return c
}
const types={
  2:['dorm',6,westAngle],3:['dorm',6,westAngle+pi],110:['dorm',6,westAngle+pi],116:['dorm',6,westAngle],117:['cafe',2,westAngle+pi],
  4:['lab',5,pi/2],5:['lab',5,-pi/2],6:['lecture',4],8:['classroom',5,pi/2,true],9:['lab',5,pi/2],
  13:['cafe',3],14:['market',3],15:['hall',3],
  19:['hall',6,-pi/2,true],20:['hall',4,pi],21:['classroom',4],
  37:['classroom',5,pi/2,true],38:['classroom',5,-pi/2,true],39:['classroom',5,-pi/2,true],
  40:['classroom',4,pi/2],41:['classroom',4],42:['cafe',3],49:['market',5],
  79:['clinic',2,-pi/2],101:['classroom',4],102:['lab',4,pi/2],103:['hall',4,pi/2],
  104:['lecture',4,-pi/2],105:['hall',4,0,true],106:['cafe',3],107:['gym',3,-pi/2],
  108:['gallery',3,pi/2],109:['market',4,0],114:['housing',18],115:['classroom',4,0]
}
export const axisNames=Object.fromEntries(Object.entries(places.uses).map(([i,n])=>[i,[n,...(types[i]||['dorm',6])]]))
const colorByKind={clinic:"#e2bc78",gallery:"#ab8ec2",gym:"#7aaac1",classroom:'#cf9668',dorm:'#c99f83',cafe:'#e2895c',hall:'#bd8b5a',lecture:'#b7734f',lab:'#daa962',market:'#eb8e59',housing:'#c4b6a3'};
export function vectorBlocks(E,M,A,G){
 const decorate=roomFixtures(E,M);
 for(let [k,points] of Object.entries(sites)){
   const id=Number(k);
   if([1,7,22,36,43,78].includes(id))continue;
   E.groupAs((id>=100?'S':'B')+String(id).padStart(3,'0'));
   if(id===117){diningHall(E,M,G,A,points);continue}
   let [name,kind,nFloors,want=0,arches=false]=axisNames[id]||['家属区','housing',17+id%4];
   const liberal=isArts(id),dining=hallIds.includes(id);
   if(liberal)want=pi/2;
   if(id===79)want=clinicYaw-pi/2;
   const dorm=kind==='dorm',house=kind==='housing',fw=kind==='market'?'atrium':dorm?'dorm':house?'wing':liberal||[4,5,8,39].includes(id)?'faculty':'normal';
   const special=id===37||id===38;
   let h=westParapet[id]??(4.6+(nFloors-1)*(house?3.09:dorm?3.39:3.98)+.69);
   const area=points.reduce((a,[x,z],i)=>{let [x1,z1]=points[(i+1)%points.length];return a+x*z1-x1*z},0);
   let poly=area>0?points.slice().reverse():points;
   const X=points.map(p=>p[0]),Z=points.map(p=>p[1]),left=Math.min(...X),top=Math.min(...Z),w=Math.max(...X)-left,d=Math.max(...Z)-top;
   const centerX=left+w/2,centerZ=top+d/2,datum=groundBase(centerX,centerZ);
   E.plans.push({id,name,points,x:centerX,z:centerZ,w,d,kind,nFloors,modelHeight:westRoof[id]??(dining?hallTop:special?23.46:id===21?31.84:id===108?18.33:h),derived:id>=100,color:colorByKind[kind],yaw:0});
   const edges=poly.map(([x,z],i)=>{
     let [u,v]=poly[(i+1)%poly.length],ang=Math.atan2(z-v,u-x),length=Math.hypot(u-x,v-z);
     let a=E.anchored((x+u)*.5,(z+v)*.5,ang,datum);return {x,z,u,v,ang,length,a,i}
   });
   let preference=edges.slice().sort((l,r)=>Math.cos(r.ang-want)+.007*r.length-Math.cos(l.ang-want)-.007*l.length);
   const entry=doorAnchor(id,edges),model=mainDoors[id]
   let door=null,rear=null;
   {
     search:for(let e of entry?[entry.e]:preference){
       let roomW=liberal&&id!==21?11.82:house?11.42:kind==='cafe'||kind==='market'?18:14,roomD=id===79?9.92:house?9.35:kind==='cafe'||kind==='market'?16:14;
       if(entry){roomW=entry.width;roomD=entry.depth}
       if(e.length<roomW+.45)continue;
       for(let f of entry?[entry.frac]:[...(id===38?[.762]:id===37?[.555]:id===41?[.722]:id===106?[northOpening]:[]),.5,.36,.64,.27,.73]){
          if(Math.min(f,1-f)*e.length<roomW/2+.22)continue;
          let a=e.a.sub((f-.5)*e.length,0);
          // Reject a door opening outside the campus, into a neighboring polygon or into the adjacent wing.
          const clear=[1,3.1,5.5].every(d=>{
            const [u,v]=a.at(0,d);
            return inBounds(u,v)&&!Object.entries(sites).some(([i,p])=>![1,22,36,43,78].includes(+i)&&insidePoly(u,v,p));
          });
          if(!clear)continue;
          for(let depth of [roomD,roomD-1,roomD-2,...(dorm?[11.1]:[])]){
            let okay=true;
            for(let y of [-.47,-depth*.42,-depth-.19])for(let x of [-roomW/2-.045,0,roomW/2+.045])if(!insidePoly(...a.at(x,y),points))okay=false;
            if(!okay)continue;
            door={edge:e,a,offset:(f-.5)*e.length,rw:roomW,rd:depth};break search
          }
       }
     }
   }
   function cap(height,color){
      const ring=poly.map(([x,z])=>new T.Vector2(x,-z));
      const shape=new T.Shape(ring)
      if(id===108){
        const w=upperSky.span*.5,d=upperSky.length*.5
        const opening=[[-w,-d],[w,-d],[w,d],[-w,d],[-w,-d]].map(p=>{const [x,z]=hallPoint(...p);return new T.Vector2(x,-z)})
        shape.holes.push(new T.Path(opening))
      }
      const geo=new T.ShapeGeometry(shape);geo.rotateX(-pi/2);geo.translate(0,height+datum,0);
      const part=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}));part.name='GIS_'+k+'_roof';part.userData.owner=(id>=100?'S':'B')+String(id).padStart(3,'0');part.castShadow=part.receiveShadow=true;E.world.add(part)
   }
   cap(westNums[id]?h-.62:special?4.554:h-.13,house?0x928a83:id===108?0x514c4a:dining?0x928f8c:liberal?(artsNumber(id)>4?0xc6c6be:0x74b4a8):0x8a8380);
   if((liberal||dorm||house)&&!westNums[id]){
      // Raised parapets, vents and strips of metal roofing inset from each traced edge.
      for(const {length:L,a} of edges){
        if(L>1.26){
           a.box(0,h+.262,-.14,L+.1,.53,.38,0xd7b68d);
           a.box(0,h+.542,-.14,L+.23,.092,.59,0xf7e6cc);
           if(liberal&&L>6)a.box(0,h+.013,-.61,L-.9,.044,.625,0xe8cbab)
        }
      }
      for(let u=left+3;u<left+w-2;u+=liberal?6.64:10.3){
         let inside=null;
         for(let v=top+2;v<top+d;v+=1){
            const clear=v<top+d-2&&insidePoly(u,v,poly)&&insidePoly(u-1,v,poly)&&insidePoly(u+1,v,poly);
            if(clear&&inside===null)inside=v;
            if(!clear&&inside!==null){
              const len=v-inside-1;
              if(len>5&&liberal)E.box(u,h+.002,inside+len/2,.105,.148,len,artsNumber(id)>4?0xb6b7b1:0x61988c);
              if(len>10&&((id+Math.round(u))%4===1||!liberal)){
                E.box(u,h+.342,v-3.21,1.675,.86,1.847,0xcbab89);
                E.box(u,h+.796,v-3.21,1.92,.169,2.19,0x9b8774);
                E.box(u,h+.916,v-3.21,1.41,.138,1.74,0x6e6456,0,1)
              }
              inside=null
            }
         }
      }
   }
   for(let e of edges){
      if(dining){hallWall(E,M,e,door,id,h);continue}
      if(liberal){artsWall(E,M,e,door,id,h);continue}
      if(id===9){labWall(E,M,e,door,h);continue}
      if(id===108){activityWall(E,M,e,door,h);continue}
      if(id===79){clinicWall(E,M,e,door,h);continue}
      if(westNums[id]){dormSide(E,M,e,door,id,h);continue}
      const {length:L,a,ang}=e,short=dorm&&L<33,main=e===door?.edge;
      const cornice=[4,5,8,39].includes(id)?0x875347:house?0x654f46:dorm?0x8d5239:0x985c43;
      let color=short?0xa45840:house?0xeac290:0xefd1a1;
      function lower(x,len){
        if(len<=.04)return;
        a.box(x,2.26,-.176,len,4.53,.35,short||dorm?0x984a36:0xe1c9a2);
        a.box(x,.496,.044,len,1.01,.169,house?0xa59787:0xb89779);
        a.block(x,-.054,len,.48,4.58);
        if(len>3.08&&!short&&!house&&!special)windowTrim(a.sub(x,.021),len,1.01,3.28,Math.max(1,Math.round(len/3.45)),1,fw,main||liberal);
        if(len>2.35&&!short)a.panel(x,2.65,.021,len,3.28,0,M.facade(fw),Math.max(1,Math.round(len/3.45))*.25,.25,false,0,dorm?0xd6856d:0xffffff)
      }
      const secondDoor=id===38&&Math.min(e.x,e.u)>124&&Math.min(e.z,e.v)<108.9&&Math.max(e.z,e.v)>108.9;
      if(main||secondDoor){
        let ofs=door.offset;
        if(secondDoor){
           rear=e;
           ofs=((qixue.door[1]-e.z)/(e.v-e.z)-.5)*L
        }
        let p1=L*.5+ofs-4.35,p2=L*.5-ofs-4.35;
        lower((p1-L)*.5,p1);lower((L-p2)*.5,p2)
      }else lower(0,L);
      if(special){a.box(0,4.48,0,L+.13,.244,.476,0xf4d9b2);continue}
      a.box(0,(h+4.17)*.5,-.131,L,h-4.39,.262,color);
      a.block(0,-.09,L,.43,h-4.43,4.42);
      a.box(0,h-.53,0,L+.34,.76,.55,cornice);
      a.box(0,h-.076,0,L+.61,.168,.82,0xffe3ba);
      a.box(0,4.55,0,L+.11,.222,.52,0xffe1ac,0,1);
      if(short&&!main){
        a.panel(0,h*.52,.023,Math.min(3.3,L*.35),h-2.9,0,M.facade('atrium'),.25,(nFloors-.7)/4);
      }else if(L>2.1){
        let n=Math.max(1,Math.round(L/(dorm?3.45:3.76)));
        a.panel(0,(h+3.64)*.5,.019,L,h-5.57,0,M.facade(fw),n/4,(nFloors-1)/4,false,0,house?0xf5d39a:0xffffff);
        if(!house)windowTrim(a.sub(0,.02),L,4.605,h-5.57,n,nFloors-1,fw,main||liberal||[4,5,6,8,9,19,39].includes(id))
        if(house&&L>7){
          a.box(0,h-1.64,.14,L,1.73,.346,0x605148);
          a.box(0,h-2.54,.31,L+.26,.136,.49,0xdca16a);
          if(L>23){
            const n=Math.floor(L/7.41);
            for(let i=0;i<n;i++){
              const t=L*(i+.5)/n-L*.5;
              a.box(t,h-.834,.121,4.97,2.96,.66,0xefc886);
              a.box(t,h-.19,.436,5.13,.34,.43,0xbf8458);
              a.panel(t,h-1.15,.46,3.6,1.65,0,M.facade('atrium'),.5,.25)
            }
          }
        }
        if(house&&L>30){
          for(let j=1;j<4;j++){
            let x=(j-2)*L/4;
            if(main&&Math.abs(x-door.offset)<3.36)continue;
            a.box(x,(h+3.42)*.5,.281,2.42,h-5.47,.59,0xc9975d);
            a.panel(x,(h+3.59)*.5,.593,2.07,h-5.72,0,M.facade('atrium'),.25,(nFloors-1)/4)
          }
        }
      }
      a.box(-L*.5,h*.5,0,.57,h,.54,short?0x964533:dorm?0xb76a49:0xf9dbad);
      if(arches&&L>=35&&!house){
        let xx=[];
        if(main&&L>41)xx=[-L*.5+7.91,L*.5-7.91].filter(x=>Math.abs(x-door.offset)>13.32);
        else if(!main&&L>46)xx=[0];
        for(let x of xx)A.arch(a.sub(x,2.44),14,Math.min(20.52,h*.887))
      }
   }
   if(door){
     let {a,rw,rd,edge:{ang}}=door;
     for(let s of [-1,1]){
       if(id!==38&&id!==108){
          a.box(s*rw*.5,2.26,-rd*.5,.25,4.55,rd,0xf5dcb1);
          a.block(s*rw*.5,-rd*.5,.25,rd,4.6)
       }
       a.box(3.336*s,1.86,-.02,1.881,3.64,.171,0x45616c);
       a.block(3.31*s,0,2.1,.46,3.7);
       if(id===79||liberal||dining||model?.style==='arch'||id===9)continue
       a.box(5.34*s,2.19,1.67,.48,4.41,.48,0xfce4b7);a.block(5.34*s,1.67,.55,.55,4.5);
       a.box(5.34*s,.352,1.67,.72,.69,.67,0xb1987f)
     }
     A.portal(a,8.7,4.55);
     if(id===38){
        if(!rear)throw Error('齐学楼后门未定位');
        secondFloorHall(E,M,G,A,rear,decorate)
     }else if(id===108){
        activityInterior(E,M,door)
     }else{
     a.box(0,2.28,-rd,rw,4.56,.22,0xe9d8af);a.block(0,-rd,rw,.22,4.59);
     a.box(0,4.55,-rd*.5,rw,.174,rd,0xffeac6);a.block(0,-rd*.5,rw,rd,.22,4.41);
     const [u,v]=a.at(0,-rd*.5);
     E.decal(u,.057,v,rw,rd,M.indoor,rw/5,rd/5,ang);
     decorate(a,kind,rw,rd,4.52,name);
     }
     if(id!==79&&!liberal&&!dining&&model?.style!=='arch'){
     a.box(0,4.43,.96,11.79,.28,2.66,0xf4dcb0);a.box(0,4.62,.98,11.99,.16,2.71,0x905c43);
     a.block(0,1,12,2.72,.47,4.22);
     if(!liberal&&!house&&!special&&!westNums[id]&&id!==9)a.sign(name,0,4.83,2.383,Math.max(7.3,name.length*1.22),1.47,0,'#ffefb8',kind==='cafe'?'#1e5d51':kind==='lab'?'#244763':'#823e2a');
     else if(house)a.sign('家 属 区',0,4.28,2.385,4.09,.83,0,'#fffbe4','#455968');
     }
     if(id===79)clinicCourt(E,M,G,door,h);
     else if(dining)finishHalls(E,M,G,id,door,h);
     else if(special)academicWings(E,M,A,id,door,h);
     else if(westNums[id])dormRoof(E,M,id,door);
     else if(liberal)artsFacade(E,M,G,id,door,h,nFloors,edges);
     else if(model?.style==='arch')platformDoor(E,M,door,id,h,name);
     else frontage(E,M,G,door,id,kind,h,nFloors);
     if(model)academicApproach(E,M,G,door,id,h)
     if(id===9)labRoof(E,M,G,h);
     if(id===21)academyClock(E,M);
     if(id===38||id===5)eastPortals(E,M,A,id);
     if(id===39){
       for(let [x,z] of [[63.54,248.26],[65.1,290.51]]){
          A.arch(E.area(x,z,-pi/2),14.77,18.61)
       }
     }
     if(places.aliases[id]&&id!==38&&id!==108)a.sign(places.aliases[id],0,3.95,-rd+.196,5.29,.71,0,'#fbebc8','#95523c');
     let [ex,ez]=a.at(0,0);
     E.entries.push({id,name,x:ex,z:ez,y:datum,yaw:ang,width:rw,depth:rd,type:kind,...(model?{side:model.side,street:model.street}:{}),...(id===38?{through:true,rear:[...qixue.door]}:{})});
     const [fx,fz]=a.at(0,4.76);G.square(fx,fz,12.26,9.59,M.walk,ang,.033+(id%17)*.00009)
   }else if(!house&&preference[0].length>6){
     const e=preference[0].a;
     e.box(0,1.92,.157,5.42,3.82,.41,0x415b69);e.box(0,4,.59,6.42,.25,1.49,0xf2d7ab);
     e.sign(name,0,4.37,1.37,7.47,1.07,0,'#fff5ce','#82432b')
   }
   if(!door)throw Error('建筑入口未匹配 '+id);
   if(!westNums[id]&&!special&&!liberal&&id!==79&&id!==108&&d>23&&w>21&&insidePoly(centerX,centerZ,poly)){
      E.box(centerX,h+.49,centerZ,9,1.27,5.2,0xcbb494);E.box(centerX,h+1.16,centerZ,9.25,.189,5.48,0x866e60)
   }
 }
}
