// Public roads and outlines (OSM). Supplied orthophoto and Sentinel-2 for context.
// Exterior massing and height, lane widths, traffic and bridge structure are interpretive.
import * as T from 'three'
import {randomizer,texture,pi,clamp} from './engine.js'
import {groundBase as H} from './land.js'
import outline from './context.json' with {type:'json'}
import trace from './silhouettes.json' with {type:'json'}

function surroundingBuildings(E,M){
 const r=randomizer(4117);
 for(let [id,type,x,z,w,d,ang,stories] of [...outline.blocks,...trace]){
   const l=stories||((type==='residential')?13+(id%4)*2:w<75?5:4);
   const h=l*3.02+.9,base=H(x,z),a=E.area(x,z,ang);
   const palette=[0xada7a2,0xb8a799,0xaca3a4,0xc0b1ae,0xc5b19c,0xcec0b8,0xa5978a,0xd4c3ad]
   const hue=palette[Math.floor(r()*palette.length)],trim=r()<.38?0xe1d8c9:0xb9a08e
   let pad=7
   const bias=(u,v)=>base-H(...a.at(u,v));
   for(let t of [-1,1])for(let s of [-1,1])pad=Math.max(pad,bias(t*w*.5,s*d*.5)+1.4);
   a.box(0,(h-pad)*.5,0,w,h+pad,d,hue)
   a.box(0,h+.12,0,w+.32,.85,d+.47,trim);
   const count=Math.max(1,Math.ceil(w/29));
   for(let j=0;j<count;j++){
      let u=(j-(count-1)*.5)*w/count,ph=2.48+r()*.75;
      a.box(u,bias(u,0)+h+ph*.5,0,w/count*.39,ph,d*.605,trim);
      if(l>=10){
        a.box(u,bias(u,0)+h+ph+.1,0,w/count*.39+.42,.287,d*.605+.42,0x908679);
        let v=d/2+1.01;
        a.box(u,bias(u,v)+(h-4)*.5,v,3.47,h+4,2.23,trim);
        a.panel(u,bias(u,v+1.145)+(h-.85)*.5,v+1.145,3.13,h,0,M.facade('wing'),.25,l*.25,false,0,hue)
      }
   }
   let facade=M.facade(l>9?'dorm':'wing');
   for(let s of [-1,1]){
      const v=s*(d/2+.042),u=s*(w/2+.042);
      a.panel(0,bias(0,v)+(h-1)*.5,v,w-.299,h-.29,s<0?pi:0,facade,Math.round(w/3.38)/4,l*.25,false,0,hue)
      a.panel(u,bias(u,0)+(h-1)*.5,0,d*.738,h-.29,s*pi*.5,facade,Math.round(d*.738/3.6)/4,l*.25,false,0,hue)
      if(w>30&&l>6)for(let j=1;j<count;j++){
        let u=w*(j/count-.5),b=s*(d/2+.37);
        a.box(u,bias(u,b)+(h-7)/2,b,1.82,h+8,.96,trim)
      }
   }
 }
}
function along(a,b){
 const [x,z]=a,[u,v]=b,ang=Math.atan2(u-x,v-z),L=Math.hypot(u-x,v-z);
 if(L<.04)return;
 return {L,ang,at:(s,d=0)=>[x+(u-x)*s+d*(v-z)/L,z+(v-z)*s-d*(u-x)/L]}
}
const cars=[]
function highway(E,id,line,width){
 const ramp=id===779083365||id===779083366,spine=[]
 for(let j=1;j<line.length;j++){
   let s=along(line[j-1],line[j]);if(!s)continue;
   const n=Math.ceil(s.L/26);
   for(let k=0;k<n;k++)spine.push(s.at(k/n))
 }
 spine.push(line.at(-1))
 const total=spine.length-1;
 const y=spine.map(([x,z],i)=>{
   let h=H(x,z);
   for(let s of [-1,1])h+=.19*(H(x+13*s,z)-h)+.13*(H(x,z+s*14)-h);
   const f=ramp?(line.at(-1)[1]<-420?i/total:1-i/total):clamp((746-z)/173,0,1)
   return h+.15+8.81*f
 });
 const track={id,len:0,spans:[]};
 for(let j=0;j<total;j++){
   const s=along(spine[j],spine[j+1]);if(!s)continue;
   const {L,at,ang}=s,dh=y[j+1]-y[j],tilt=-Math.atan2(dh,L),len=Math.hypot(dh,L);
   const slab=(u,h,w,b,d,color,k=.5)=>{
     const [x,z]=at(k,u);
     E.shape('box',x,y[j]+k*dh+h-H(x,z),z,w,b,d,color,ang,tilt,0)
   };
   slab(0,-.865,width,1.67,len+.4,0xacaba6);
   slab(0,.007,width-.77,.129,len+.49,0x68696b);
   for(let sign of [-1,1]){
      slab(sign*(width*.5-.173),.268,.36,.966,len+.46,0xc7c4b8);
      slab(sign*(width*.5-.651),.098,.104,.022,len+.4,sign<0?0xf2ce86:0xfff6d6);
   }
   for(let k=0;k<Math.floor(len/7.2);k++)for(let q of (ramp?[0]:[-1.63,1.63]))slab(q,.10,.143,.039,3.65,0xfff8ec,(k+.5)/Math.floor(len/7.2));
   const [x,z]=at(0),h=y[j]-H(x,z);
   if(h>2&&L>7){
     E.box(x,(h-2.07)*.5-1.2,z,2.84,h+.29,2.36,0xb6b2a7,ang);
     E.box(x,h-2.102,z,width*.809,.862,2.727,0xcac7bd,ang);
   }
   if(j%2===1&&!ramp&&L>6){
     const [u,v]=at(.11,width/2-.11),b=y[j]+.11*dh-H(u,v);
     E.shape('post',u,b+4.782,v,.117,9.52,.117,0x888985);
     slab(width/2-1.114,9.48,2.417,.142,.163,0x888985,.11);
     slab(width/2-2.003,9.452,1.14,.214,.644,0xf9e7be,.11)
   }
   if(!ramp){
     track.spans.push({at,ang,y:y[j],dh,dist:track.len,L,tilt});track.len+=L
   }
 }
 if(track.len>0)cars.push(track)
}
export function outskirts(E,M){
 cars.length=0;
 const r=randomizer(3272);
 const road=E.canvasMat('outsideAvenue',()=>texture(384,384,(c,w,h)=>{
   c.fillStyle='#686f76';c.fillRect(0,0,w,h)
   for(let i=0;i<5200;i++){c.fillStyle=i%2?'#ffffff10':'#332d2310';c.fillRect(r()*w,r()*h,r()*4+1,r()*4+1)}
   c.fillStyle='#efe4cb';c.fillRect(9,0,5,h);c.fillRect(w-14,0,5,h)
   c.fillStyle='#fff7dc';c.fillRect(w/2-3,0,6,h*.44)
 },true));
 let ix=0;
 for(let [id,type,label,elevated,w,line] of outline.roads){
   if(elevated){highway(E,id,line,w);continue}
   const divided=w>=7.8;
   for(let j=1;j<line.length;j++){
     const s=along(line[j-1],line[j]);if(!s)continue;
     const {L,at,ang}=s,[cx,cz]=at(.5),h=.062+.00061*(ix++%29)
     E.decal(cx,h,cz,w,L+.226*w,divided?road:M.asphalt,1,(L+.226*w)/9.5,ang,0xffffff)
     if(!divided||L<22||!label)continue
     const avenue=label==='观景路',sign=avenue?(Math.sin(ang)>0?-1:1):1;
     const [u,v]=at(.5,sign*(w/2+1.652));
     E.decal(u,.047,v,3.3,L+.51,M.walk,1,L/5.5,ang,0xb8afa5)
     for(let k=5;k<L;k+=13.5+r()*5){
       const [x,z]=at(k/L,sign*(w/2+3.991+r()*.843));
       if(avenue&&Math.abs(x)<25||Math.abs(z+145)<13&&x>701)continue;
       const height=4.44+3.45*r();
       E.shape('post',x,height*.284,z,.168,height*.677,.168,0x756348);
       E.shape('crown',x,height*.693,z,2.282,height*.41,2.55,0x719040,k)
     }
     if(avenue)for(let k=13;k<L-8;k+=44){
       const [x,z]=at(k/L,sign*(w*.5+.414)),a=E.area(x,z,ang);
       a.shape('post',0,4.638,0,.104,9.344,.104,0x6b6861);
       a.box(-sign,9.24,0,2.11,.17,.15,0x898477);
       a.box(-sign*1.88,9.144,0,.973,.225,.471,0xfff3d4,0,0,'glow')
     }
   }
 }
 surroundingBuildings(E,M)
}
// The two directions occupy separate carriageways. Far from the viaduct only a small fixed GPU buffer is used.
export function motorway(scene){
 const r=randomizer(13),agents=[];
 for(let track of cars)for(let i=0;i<17;i++){
   agents.push({track,lane:[-3.174,0,3.174][i%3],offset:track.len*(i+.46*r())/17,pace:[12.9,15.72,18.12][i%3],type:i%7===1})
 }
 const count=agents.length;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count*3)
 const paint=[0xddddde,0x807870,0xefefdb,0x944430,0x3f4546,0x587684,0xddc4a5]
 for(let i=0;i<count;i++)for(let j=0;j<3;j++)mesh.setColorAt(i*3+j,new T.Color(j===1?0x374a56:j===2?0xffe59c:paint[(i*3+1)%paint.length]))
 mesh.name='Traffic';mesh.frustumCulled=false;scene.add(mesh)
 const tmp=new T.Object3D();
 return (t,cam)=>{
    mesh.visible=cam.position.x>138||cam.position.y>45;
    if(!mesh.visible)return;
    let index=0;
    for(let a of agents){
       const d=(a.offset+a.pace*t)%a.track.len,s=a.track.spans.find(k=>d<k.dist+k.L)||a.track.spans.at(-1);
       const k=(d-s.dist)/s.L,h=s.y+k*s.dh,L=a.type?10.36:4.81;
       const part=(top,w,b,l,shift=0)=>{
          const [x,z]=s.at(k+shift/s.L,a.lane);
          tmp.position.set(x,h+top+s.dh*shift/s.L,z);
          tmp.scale.set(w,b,l);tmp.rotation.set(s.tilt,s.ang,0,'YXZ');tmp.updateMatrix();mesh.setMatrixAt(index++,tmp.matrix)
       };
       part(a.type?1.001:.64,a.type?2.31:1.886,a.type?1.747:1.033,L)
       part(a.type?2.35:1.405,a.type?2.321:1.693,a.type?1.12:.61,a.type?9.99:2.38,-.08)
       part(.72,1.535,.212,.15,L*.5)
    }
    mesh.instanceMatrix.needsUpdate=true
 }
}

