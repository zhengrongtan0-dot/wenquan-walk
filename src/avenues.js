import {westClear} from './west-frame.js'
import {branches} from './canopies.js'
import {bareCrown} from './crowns.js'
import {inBounds,pi,randomizer} from './engine.js'
import {gap} from './parks.js'
import {insidePoly} from './buildings.js'
import {groundBase,measured} from './land.js'
import places from './places.json' with {type:'json'}
import stations from './vistas.json' with {type:'json'}

export function avenuePlanting(E,M,G,stops){
 const r=randomizer(3451),green=[0x779448,0x527a46,0x80a64b,0x95ab4c,0x63843a];
 E.groupAs('Roads');
 for(const [text,x,z,angle] of places.streetSigns){
   const a=E.area(x,z,angle);
   a.shape('post',0,1.84,0,.071,3.68,.071,0x444d4f);
   a.shape('post',0,.39,0,.125,.78,.125,0x58544e);
   a.box(0,3.21,0,3.19,.905,.17,0x144d53);
   a.block(0,0,.28,.28,3.72,0,0,'post');
   for(let s of [-1,1])a.sign(text,0,3.21,s*.094,3.18,.896,s<0?pi:0,'#fff8df','#18585b')
 }
 // Add pedestrian verges on long, gently sloping streets without covering the measured patch.
 const restriction=(x,z)=>x>353&&x<395&&z>6&&z<424||westClear(x,z)||Math.abs(x)<35||measured(x,z)||insidePoly(x,z,places.lawn)||insidePoly(x,z,places.farm);
 const free=(x,z,pad=2.1)=>inBounds(x,z)&&!restriction(x,z)&&E.level(x,z)-groundBase(x,z)<.14&&
   !E.contact(x,z,pad,3.23,E.level(x,z))&&
   !E.plans.some(p=>Math.abs(x-p.x)<p.w*.5+pad&&Math.abs(z-p.z)<p.d*.5+pad)&&
   !E.squares.some(([u,v,w,d])=>Math.abs(x-u)<w/2+pad&&Math.abs(z-v)<d/2+pad)&&
   !E.entries.some(b=>Math.hypot(b.x-x,b.z-z)<9);
 E.groupAs('Greens');
 for(const [u,v,a,b,w,tag] of E.roads){
    const len=Math.hypot(a-u,b-v);
    if(len<24||tag!=='lane'||w<5.22)continue;
    const dx=(a-u)/len,dz=(b-v)/len,rotation=Math.atan2(dx,dz),spacing=w>7?10.4:13.6;
    for(let s of [-1,1]){
      for(let dist=6.37;dist<len-7;dist+=spacing){
         const offset=(w*.5+3.23)*s;
         const x=u+dist*dx+dz*offset,z=v+dist*dz-dx*offset;
         if(!free(x,z,1.63)||E.trees.some(([X,Z])=>Math.hypot(x-X,z-Z)<5))continue;
         if(E.roads.some(([X,Z,A,B,W])=>gap(x,z,X,Z,A,B)<W*.5+1.69))continue;
         if(stops.some(q=>gap(x,z,q.x,q.z,q.tx,q.tz)<4.7)||stations.some(q=>Math.hypot(x-q.xyz[0],z-q.xyz[2])<5.53))continue;
         const planetree=w>7.44,clr=green[Math.floor(r()*green.length)],height=planetree?7.84+r()*3.03:5.24+r()*2.55;
         const radius=height*(planetree?.227:.28),trunk=height*.021;
         E.trees.push([x,z,radius,clr]);
         E.shape('post',x,height*.231,z,trunk,height*.46,trunk,0x7b5b40);
         E.shape('post',x,.6,z,trunk+.013,1.181,trunk+.013,0xf1ebe0,0,0,0,1);
         E.block(x,z,trunk*1.94,trunk*1.94,.42*height,0,0,'tree');
         bareCrown(E,x,z,height,radius);
         let twist=r(),stem=E.anchored(x,z)
         E.shape('crown',x,.646*height,z,radius*.81,height*(planetree?.331:.268),radius*.82,clr,twist*3)
         branches(E,x,height*.646,z,radius*1.301,height*(planetree?.369:.336),clr,twist)
         E.shade(x,.072,z,5.4,4.6);
         for(let k=0;k<6;k++){
            let theta=k*2.31;
            stem.shape('twig',Math.sin(theta)*radius*.637,height*(.564+r()*.213),Math.cos(theta)*radius*.616,radius*.511,radius*.639,radius*.538,k%3?clr:0x84a246,theta,0,0,1)
         }
         for(let k=0;k<3;k++){
            let l=dist-1.14+k*1.14;
            const X=u+l*dx+dz*offset,Z=v+l*dz-dx*offset;
            E.shape('bud',X,.372,Z,.816,.552,.69,k%2?0x76a143:0x648e53,rotation,0,0,1)
         }
      }
      for(let dist=5.03;dist<=len-5.03;dist+=5.82){
        const offset=(w*.5+1.018)*s;
        const x=u+dist*dx+dz*offset,z=v+dist*dz-dx*offset;
        if(!free(x,z,1.036)||E.roads.some(([X,Z,A,B,W])=>gap(x,z,X,Z,A,B)<W*.5+.705))continue;
        E.decal(x,.02836,z,1.81,5.84,M.walk,.415,1.36,rotation,0xf2e9de,1);
        E.decal(x-.836*dz*s,.03091,z+.836*dx*s,.1,5.83,M.trim,.023,1,rotation,0xf2e1b7,1)
      }
    }
 }
}

