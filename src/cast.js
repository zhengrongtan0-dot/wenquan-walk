import * as T from 'three';
const pi=Math.PI, mix=T.MathUtils.lerp, smooth=T.MathUtils.smoothstep;
export const names=['奶蛙','奶鼠','奶蛋'], heights=[1.50,1.20,.50];
// Profiles measured in the image planes. Each row: image y, half width, front/back extent, lateral center.
// The local mesh faces +Z. Vertices are interpolated around closed elliptical rings.
function sample(profile,i,t){
  const a=profile[Math.max(0,i-1)], b=profile[i], c=profile[i+1], d=profile[Math.min(i+2,profile.length-1)];
  return b.map((x,k)=>{let h=a[k],y=c[k],j=d[k];return x+.5*t*((y-h)+t*((2*h-5*x+4*y-j)+t*(3*(x-y)+j-h)))});
}
const refs=[
{top:44,floor:531,side:578,base:0xffd320,tip:0x946217,iris:0x99c758,eye:[31.4,79,14,15],mouth:[107,23,1.1],
body:[[44,.01,574,574],[45,11,565,585],[50,26,550,599],[61,40,537,613],[78,50,528,626],[101,56,519,634],[117,59,521,638],[144,65,523,644],[165,75,519,651],[190,84,506,660],[222,91,487,674],[268,105,469,688],[309,111,462,693],[347,106,468,688],[379,91,490,673],[400,62,519,650],[410,29,549,620],[412,.01,583,583]],
arm:[[159,1,581,582,58],[174,15,565,603,69],[202,23,570,609,89],[242,23,573,617,113],[274,23,571,616,127],[310,21,563,612,134],[338,15,561,606,134],[355,14,562,605,135],[366,10,571,599,135],[370,.5,586,587,135]],
leg:[[343,2,584,585,50],[365,33,547,622,53],[393,38,541,628,55],[434,32,543,628,56],[475,17,564,615,54],[493,13,568,612,54],[510,15,568,617,54],[518,1,589,590,54]]},
{top:36,floor:455,side:566,base:0xffdd60,iris:0xc2ce82,eye:[44,131,16,18],mouth:[165,28,1.8],
body:[[87,.01,550,550],[89,22,526,579],[97,44,509,600],[113,61,492,618],[137,71,481,626],[163,76,475,633],[182,81,478,637],[205,89,477,644],[252,106,464,661],[297,119,452,671],[337,119,455,671],[373,108,470,662],[405,83,502,636],[420,43,535,601],[424,.01,567,567]],
arm:[[202,.1,569,570,82],[218,14,552,588,91],[250,21,548,593,105],[282,19,547,590,124],[304,15,550,585,134],[315,10,553,582,136],[319,1,568,569,136]],
leg:[[357,1,567,568,57],[383,32,535,600,61],[411,33,536,599,62],[434,32,533,599,62],[451,27,535,594,62],[453,.5,566,567,62]]},
{top:103,floor:463,side:587,base:0xffdb51,iris:0xb9c976,eye:[54,168,22,24],mouth:[196,30,4],
body:[[103,.01,594,594],[105,23,568,617],[115,50,538,644],[131,74,515,660],[155,93,496,674],[184,107,485,685],[205,117,481,692],[240,131,472,705],[279,144,457,718],[324,148,448,718],[361,140,453,708],[398,114,479,686],[421,78,516,655],[431,38,546,615],[433,.1,581,581]],
arm:[[213,.01,579,580,111],[227,14,561,598,121],[246,19,549,599,138],[265,18,533,581,151],[281,13,530,564,153],[286,.1,544,545,152]],
leg:[[374,.1,584,585,78],[395,32,549,630,80],[429,31,557,632,79],[449,30,547,630,80],[460,.1,586,587,80]]}
];
function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
const unit=new T.SphereGeometry(1,28,20), palette=new Map();
function solid(c,r=.74){
  if(c?.isMaterial)return c;
  const id=c+'_'+r;
  if(!palette.has(id))palette.set(id,new T.MeshStandardMaterial({color:c,roughness:r}));
  return palette.get(id)
}
function mesh(g,name,geo,mat,x=0,y=0,z=0){
  let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.name=name;g.add(m);m.castShadow=true;m.receiveShadow=false;return m
}
function oval(g,name,c,x,y,z,w,h,d,r){
  let m=mesh(g,name,unit,solid(c,r),x,y,z);m.scale.set(w,h,d);return m
}
function cord(g,name,color,points,radii){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),
  geo=new T.TubeGeometry(curve,32,1,12,false),attr=geo.attributes.position, v=new T.Vector3();
  for(let k=0;k<=32;k++){
    const t=k/32,c=curve.getPointAt(t),u=t*(radii.length-1),i=Math.floor(u),r=mix(radii[i],radii[Math.min(i+1,radii.length-1)],u-i);
    for(let j=0;j<=12;j++){let n=k*13+j;v.fromBufferAttribute(attr,n).sub(c).multiplyScalar(r).add(c);attr.setXYZ(n,v.x,v.y,v.z)}
  }
  geo.computeVertexNormals();return mesh(g,name,geo,solid(color))
}
export function makeActor(id){
  const ref=refs[id], frog=id===0,mouse=id===1,egg=id===2,F=ref.floor,S=ref.side, base=new T.Color(ref.base),tip=new T.Color(ref.tip||ref.base),root=new T.Group();
  root.name=['MilkFrog','MilkMouse','MilkEgg'][id];
  const scale=heights[id]/(F-ref.top), motion=group(root,'Body_motion'),torso=group(motion,'Torso'),legs=[],arms=[],eyes=[];
  motion.scale.setScalar(scale);
  function profile(g,name,rows,sign=1,origin=[0,0,0],part='body'){
    const shell=part==='body', sides=shell?92:40, samples=shell?8:5;
    const pos=[],color=[],indices=[], cream=new T.Color(0xffef93), col=new T.Color();
    for(let k=0;k<=(rows.length-1)*samples;k++){
      let i=Math.min(rows.length-2,Math.floor(k/samples)), [y,rx,a,b,cx=0]=sample(rows,i,k/samples-i);
      for(let j=0;j<sides;j++){
        let u=j*2*pi/sides, x=Math.sin(u)*rx, f=Math.cos(u), z=S-(b+a)/2+f*(b-a)/2;
        if(shell&&frog){
          const e=(x/100)**2+((y-283)/90)**2;
          col.copy(base).lerp(cream,(1-smooth(e,.60,1.23))*smooth(f,.08,.65)*.74);
        }else col.copy(base);
        if(shell){
          const crease=Math.exp(-(((y-ref.mouth[0]-11)/19)**2))*smooth(f,.6,1)*.065;
          col.multiplyScalar(1-crease-.10*smooth(y,F-163,F-28));
        } else if(frog) col.lerp(tip,part==='arm'?smooth(y,322,360):smooth(y,446,498));
        pos.push(x+cx*sign-origin[0],F-y-origin[1],z-origin[2]);color.push(col.r,col.g,col.b);
        if(k>0){let a=(k-1)*sides+j,b=(k-1)*sides+(j+1)%sides;indices.push(a,a+sides,b,b,a+sides,b+sides)}
      }
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    // At the shoulder and hip, interpolate the surface normal towards the neighboring torso.
    if(!shell){
      const nor=geometry.attributes.normal,v=new T.Vector3(),o=new T.Vector3();
      for(let j=0;j<nor.count;j++){
        let x=pos[3*j]+origin[0],y=F-pos[3*j+1]-origin[1],z=pos[3*j+2]+origin[2];
        let bt=part==='arm'?ref.arm[1][0]:ref.leg[1][0];
        let k=1-smooth(y,bt+10,bt+(part==='arm'?55:62));
        if(k<=0)continue;
        let i=ref.body.findIndex(p=>p[0]>y)-1;
        if(i<0)i=ref.body.length-2;
        const t=T.MathUtils.clamp((y-ref.body[i][0])/(ref.body[i+1][0]-ref.body[i][0]),0,1);
        const [h,r,a,b]=sample(ref.body,i,t), [h1,r1]=sample(ref.body,i,t-.025), [h2,r2]=sample(ref.body,i,t+.025);
        let dx=x/Math.max(r,1),dz=(z-S+(a+b)*.5)/Math.max(1,(b-a)*.5);
        v.set(dx,(r2-r1)/Math.max(.01,h2-h1),dz).normalize();o.fromBufferAttribute(nor,j).lerp(v,k).normalize();
        nor.setXYZ(j,o.x,o.y,o.z)
      }
    }
    return mesh(g,name,geometry,skin)
  }
  profile(torso,'Pear_body',ref.body);
  function front(x,y){
    let i=ref.body.findIndex(r=>r[0]>y)-1,lo=0,hi=1,p;
    for(let k=0;k<12;k++){let v=(lo+hi)/2;p=sample(ref.body,i,v);if(p[0]>y)hi=v;else lo=v}
    const [,r,a,b]=p;return S-(b+a)/2+Math.sqrt(Math.max(0,1-(x/r)**2))*(b-a)/2
  }
  let tail;
  for(let s of [-1,1]){
    const L=s===1?'L':'R',[ex,ey,w,h]=ref.eye;
    const eye=group(torso,'Eye_'+L,s*ex,F-ey,front(ex,ey)-1.9);
    eye.rotation.order='YXZ';eye.rotation.y=s*(frog?.541:mouse?.55:.495);eye.rotation.x=egg?-.33:-.285;
    oval(eye,'Limbus',frog?0x748439:0x9fa958,0,0,0,w*1.03,h*1.03,w*.44);
    oval(eye,'Iris',ref.iris,0,0,1,w,h,w*.49,.45);
    oval(eye,'Pupil',0x0a1010,-s*w*.092,-h*.07,w*.405,w*.57,h*.575,w*.235,.31);
    oval(eye,'Glint',0xfffdef,-w*.23-s*w*.08,h*.206,w*.61,w*.065,w*.066,.43);
    eyes.push(eye);
    if(mouse){
      const ear=group(torso,'Ear_'+L,89*s,F-92,-20);ear.rotation.y=.45*s;ear.rotation.x=-.07;
      oval(ear,'Outer_ear',ref.base,0,0,0,56,56,28);
      const inner=new T.SphereGeometry(1,40,24),p=inner.attributes.position,colors=[];
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),r=Math.sqrt(x*x+y*y);
        let c=new T.Color(0xffbc76).lerp(base,smooth(r,.58,.99));colors.push(c.r,c.g,c.b);
        p.setZ(j,p.getZ(j)*8+21-7*(1-r*r));
      }
      inner.setAttribute('color',new T.Float32BufferAttribute(colors,3));inner.computeVertexNormals();
      const cup=mesh(ear,'Inner_ear',inner,skin,0,0,7);cup.scale.set(49,49,1);
    }
    const ax=ref.arm[1][4]*s,ay=F-ref.arm[1][0],az=S-(ref.arm[1][2]+ref.arm[1][3])/2,
      arm=group(torso,'Arm_'+L,ax,ay,az);
    profile(arm,'Arm_skin_'+L,ref.arm,s,[ax,ay,az],'arm');arms.push(arm);
    if(frog){
      const hand=group(arm,'Hand_'+L,s*135-ax,F-354-ay,-6-az);
      for(let j=-1;j<=1;j++){
        cord(hand,'Finger_'+(j+2),ref.tip,[[0,0,j*12],[0,-14,j*13],[-6*s,-24-3*(1-Math.abs(j)),j*14+2],[-12*s,-28-3*(1-Math.abs(j)),j*14+3]],[7.4,7.8,7.2,5]);
        oval(hand,'Fingertip',ref.tip,-12*s,-28-3*(1-Math.abs(j)),j*14+3,5.6,5.4,5.4)
      }
      oval(hand,'Thumb',ref.tip,-12*s,0,13,7.6,15,8).rotation.z=-s*.51;
    }else if(mouse){
      for(let j=-1;j<=1;j++)oval(arm,'Paw',ref.base,s*(136-91),F-312-ay,j*11-az,7,12,7).rotation.z=s*.47;
    }
    const lx=ref.leg[1][4]*s,ly=F-ref.leg[1][0],leg=group(motion,'Leg_'+L,lx,ly,0);legs.push(leg);
    profile(leg,'Leg_skin_'+L,ref.leg,s,[lx,ly,0],'leg');
    const foot=group(leg,'Foot_'+L,0,-ly,0);
    foot.rotation.y=s*(frog?.53:.17);
    if(frog){
      oval(foot,'Heel',ref.tip,0,15,6,34,15,55);
      for(let j=-1;j<=1;j++){let toe=oval(foot,'Toe_'+(j+2),ref.tip,22*j,12.5,39-(j===0?0:6),13.7,12.5,j===0?36:33);toe.rotation.y=.105*j}
    } else {
      const a=oval(foot,'Sole',ref.base,0,10,mouse?10:6,34,20,mouse?41:51);
      const geo=unit.clone(),p=geo.attributes.position;for(let j=0;j<p.count;j++)p.setY(j,Math.max(-.5,p.getY(j)));geo.computeVertexNormals();a.geometry=geo;
    }
  }
  const [y,w,depth]=ref.mouth;
  const pts=Array.from({length:11},(_,i)=>{let x=(i/5-1)*w,h=y+depth*(.35-(x/w)**2);return [x,F-h,front(x,h)+.44]});
  cord(torso,'Mouth',0x351616,pts,[.22,egg?1.9:.85,egg?2.25:1.08,egg?1.9:.85,.22]);
  if(mouse){
    tail=group(torso,'Tail',0,79,-90);
    cord(tail,'Curve',ref.base,[[0,0,0],[12,-31,-37],[48,-42,-79],[108,-31,-130],[134,-36,-150]],[9,7,5.6,4,1.3])
  }
  if(egg)oval(torso,'Button_tail',ref.base,0,112,-127,21,21,22);
  function animate(t,phase,speed,air=0,gesture=0,progress=0){
    const kick=gesture===3?Math.max(0,Math.sin(pi*progress))**.71:0;
    let walk=Math.min(1,speed)*(1-kick),swing=Math.sin(phase),wave=gesture===1?Math.sin(pi*progress)**.55:0,
      dance=gesture===2?Math.sin(pi*progress)**.6:0, tilt=Math.sin(progress*8*pi)*dance;
    const bounce=(1-Math.cos(phase*2))*.5*walk;
    motion.position.y=heights[id]*(bounce*.038+Math.abs(tilt)*.065+air*.018);
    torso.rotation.z=.032*swing*walk+tilt*.22+wave*.056+kick*.112;
    torso.rotation.x=.056*walk+.021*Math.sin(2.6*t)*(.9-walk*.6)-air*.085-kick*.185;
    torso.scale.y=1+Math.sin(t*3.1)*.006-walk*.008*Math.cos(phase*2);
    for(let i=0;i<2;i++){
      const s=i===0?-1:1;
      legs[i].rotation.x=s*(swing*(frog?.64:.53)*walk+.44*air+.24*tilt)+(i===1?-1.275:.06)*kick;
      legs[i].position.y=(F-ref.leg[1][0])*(1+.19*walk*Math.max(0,s*Math.cos(phase)));
      arms[i].rotation.x=-s*swing*.55*walk-.06+.05*Math.sin(2.6*t)-.26*air-.6*wave+s*kick*.39;
      arms[i].rotation.z=s*(.022*Math.sin(2.9*t)+.08*walk+.91*air+.42*kick+dance*(1.33+.4*s*Math.sin(progress*8*pi))+(i?0:wave*(1.9+.31*Math.sin(progress*8*pi))));
      eyes[i].scale.y=Math.max(.07,1-1.15*Math.max(0,1-Math.abs((t+id*1.114)%4.7-3.9)/.104));
    }
    if(tail)tail.rotation.y=Math.sin(t*3.8)*.214+walk*.24*swing;
  }
  return {root,animate,id,height:heights[id]}
}

