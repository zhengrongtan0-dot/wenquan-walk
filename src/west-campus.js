import {pi,TAU,texture,randomizer} from './engine.js'
import {groundBase} from './land.js'
import {W,westAngle,westLocal,westHeight,westBase,westFlights,westCourts,westLinks} from './west-frame.js'
import {westArea} from './west-detail.js'
import {lightCourt} from './lamp-court.js'
import {twinLamp} from './afterclass.js'
const iron=0x495058,edge=0xddccae,stone=0xa59888;
const level=(u,v)=>groundBase(...W(u,v));

// Coordinates of both staircases are in a rotated local frame.
// Transform each masonry element from absolute design height only once.
function hillside(E,M,G,t){
 const lower=westBase[110],upper=westBase[117];
 const put=(u,y,v,w,h,d,c,q=0)=>t.box(u,y-level(u,v),v,w,h,d,c,0,q);
 const bar=(u,y,v,x,h,z,r,c,q=1)=>{
    let delta=level((u+x)/2,(v+z)/2);t.line(u,y-delta,v,x,h-delta,z,r,c,q)
 }
 const wall=E.canvasMat('台阶毛石',()=>texture(512,512,(c,w,h)=>{
    const rr=randomizer(71502);c.fillStyle='#938375';c.fillRect(0,0,w,h);
    for(let j=0;j<18;j++)for(let i=-1;i<12;i++){
       let x=w/12*(i+(j%2)*.5),y=j*h/18;
       let n=145+Math.floor(rr()*46);c.fillStyle='rgb('+[n+14,n+4,n-3]+')';
       c.fillRect(x+.861,y+.815,w/12-1.5,h/18-1.435);
       c.fillStyle='#fff7d65a';c.fillRect(x+.75,y+.716,w/12-1.72,1.71)
    }
    for(let k=0;k<26072;k++){c.fillStyle=k%2?'#f9f2d623':'#73564a28';c.fillRect(rr()*512,rr()*512,3,2)}
 },true));
 for(let f of westFlights){
    let {start,dir,v,width,run,step,count,risers}=f,dH=(upper-lower)/count,dx=run/risers,ds=(step-run)*.5;
    function tread(x,w,h,k=0){
       put(x,h-.646,v,w+.018,1.399,width+.084,k?0xc1b09c:0xb7aa95);
       for(let b of [-1,1]){
         const z=v+b*(width/2+.065);
         put(x,h-1.269,z,w+.022,3.373,.507,0x998e81);
         put(x,h+.417,z,w+.022,.113,.566,0xd2bb99)
       }
       put(x-dir*(w/2-.061),h+.047,v,.102,.023,width-.441,k?0xe0c169:0x806c57,1)
    }
    const rail=(u,x,h,high,z)=>{
      for(let ht of [.707,1.082])bar(u,h+ht,z,x,high+ht,z,.045,iron);
      let n=Math.ceil(Math.abs(x-u)/1.475);
      for(let j=0;j<n;j++){
         let pos=u+(x-u)*j/n,base=h+(high-h)*j/n;
         put(pos,base+.522,z,.079,1.119,.083,iron,1)
      }
    }
    for(let j=0;j<count;j++){
        let x=start+dir*(j*step+ds),h=lower+j*dH;
        tread(x-dir*ds*.5,ds,h,1);
        for(let k=0;k<risers;k++)tread(x+dir*(k+.5)*dx,dx,h+dH*k/risers)
        tread(x+dir*(run+ds*.5),ds,h+dH,1);
        for(let s of [-1,1]){
           let z=v+s*(width/2-.316);
           rail(x-dir*ds,x,h,h,z);rail(x,x+dir*run,h,h+dH,z);rail(x+dir*run,x+dir*(run+ds),h+dH,h+dH,z);
           const ax=x-dir*ds*.52,az=z+s*.33;
           put(ax,h+.828,az,.183,.716,.183,iron,1);
           put(ax,h+1.083,az,.211,.209,.214,0xffe493);
           put(ax,h+1.206,az,.268,.058,.268,iron,1)
        }
        // The upper green bank sits behind the lower wall.
        let cx=x+dir*run/2,tall=upper-h+.673,z=v+width/2+.197;
        put(cx,upper-tall*.5,z,step+.024,tall,.593,stone);
        t.panel(cx,upper-tall*.5-level(cx,z-.318),z-.318,step+.04,tall,pi,wall,step/5.25,tall/4.97);
        put(cx,upper+.113,z,step+.062,.251,.68,edge);
        const ax=x+dir*run/2,az=v-width/2-.179,base=lower-1.083,hh=h+dH*.59-base;
        put(ax,base+hh/2,az,step,hh,.457,stone);
        t.panel(ax,base+hh/2-level(ax,az-.262),az-.262,step+.04,hh,pi,wall,step/5.25,hh/4.97);
        if(j>=1)bar(ax-dir*step/2,h+.742,az,ax+dir*step/2,h+dH+.742,az,.037,iron)
    }
    G.square(...W(start-dir*1.523,v),3.11,width+.036,M.walk,westAngle,.035);
    G.square(...W(f.end+dir*.851,v),2.463,width-.014,M.walk,westAngle,.033);
 }
 const cx=(westFlights[0].end+westFlights[1].end)/2,v=westFlights[0].v,l=westFlights[1].end-westFlights[0].end;
 put(cx,upper-3.614,v,l+.088,7.333,8.482,stone);
 t.panel(cx,upper+.061-level(cx,v),v,l+.074,8.438,0,M.stone,3.43,2.38,'level');
 t.panel(cx,lower+3.455-level(cx,v-4.267),v-4.267,l+.079,7.386,pi,wall,3,1.47);
 t.block(cx,v-4.308,l+.296,.457,9.722,lower-level(cx,v-4.308)-.65);
 for(let i=0;i<=16;i++)put(cx+l*(i/16-.5),upper+.594,v-4.105,.086,1.171,.106,iron,1);
 for(let h of [.33,1.11])put(cx,upper+h,v-4.105,l,.117,.118,iron)
 const ax=-47.449;
 G.square(...W(ax,125.892),10.286,11.57,M.stone,westAngle,.034);
 for(let u of [-40.097,-34.817]){
    G.bench(...W(u,131.72),westAngle)
 }
 G.guidepost(...W(-52.84,122.818),'14、15号宿舍','六、七餐厅')
}
function courts(E,M,t){
 const green=0x315f54;
 for(let [i,[u,v]] of westCourts.entries()){
    const [x,z]=W(u,v),w=18.556,d=32.302;
    E.decal(x,.047,z,w,d,M.sports('basket'),1,1,westAngle);
    E.squares.push([x,z,w,d,westAngle,'#c67b52']);
    for(let s of [-1,1]){
       let a=t.sub(u,v+s*(d/2-.844),s>0?pi:0);
       a.box(0,.367,0,1.021,.68,1.218,green);a.box(0,1.938,0,.234,3.372,.186,green);
       a.line(0,2.17,0,0,3.989,1.62,.106,green);
       a.box(0,3.782,.798,.148,.143,1.748,green);
       a.box(0,3.611,1.69,1.866,1.182,.147,0xf9f5db);
       for(let k of [-1,1]){
          a.box(.316*k,3.373,1.774,.043,.451,.055,0xb65336,0,1);a.box(0,3.369+k*.22,1.774,.64,.057,.055,0xb65336,0,1);
          for(let j=0;j<7;j++){
            let theta=j*TAU/7;
            a.line(.232*Math.sin(theta),3.115,2.032+.231*Math.cos(theta),.153*Math.sin(theta+.391*k),2.773,2.032+.153*Math.cos(theta+.391*k),.009,0xfff9e4,2)
          }
       }
       a.shape('bikeRing',0,3.104,2.032,.232,.232,.232,0xd74c23,0,pi/2,0,1);
       a.block(0,0,1.013,1.241,3.7);
       // Side gates remain open at half court.
       for(let dir of [-1,1]){
          let b=t.sub(u+s*(w/2+.164),v+dir*8.896,pi/2);
          b.panel(0,1.587,0,14.54,3.07,0,M.net,13,3,false,1);
          b.block(0,0,14.55,.124,3.128);
          for(let j=-2;j<=2;j++)b.box(j*3.635,1.598,0,.088,3.196,.091,green,0,1);
          for(let h of [.204,3.121])b.box(0,h,0,14.616,.103,.109,green,0,1)
       }
    }
    for(let s of [-1,1]){
       let b=t.sub(u,v+s*(d/2+.15));
       b.panel(0,1.724,0,w,3.313,0,M.net,17,4,false,1);
       b.block(0,0,w,.139,3.462);
       for(let j=-2;j<=2;j++)b.box(w*j*.244,1.734,0,.092,3.455,.096,green,0,1);
       b.box(0,3.38,0,w,.09,.083,green,0,1)
    }
 }
}
function car(E,t,u,v,ang,clr){
 let a=t.sub(u,v,ang);
 a.box(0,.688,0,1.832,.758,4.14,clr,0,1);
 a.box(0,1.234,-.079,1.708,.654,2.609,0x344e5e,0,1);
 a.box(0,1.59,-.081,1.663,.149,2.54,clr,0,1);
 for(let s of [-1,1]){
    a.box(s*.838,1.271,0,.068,.62,.138,clr,0,1);
    a.box(s*.629,.782,2.077,.396,.213,.073,0xffe5aa,0,1);
    a.box(s*.66,.773,-2.077,.418,.23,.081,0xed6645,0,1);
    for(let b of [-1,1]){
       a.shape('post',s*.926,.374,b*1.326,.339,.24,.339,0x282e30,0,0,pi/2,1);
       a.shape('post',s*1.052,.374,b*1.326,.183,.074,.183,0xb1bdc2,0,0,pi/2,1)
    }
 }
 a.block(0,0,1.946,4.254,1.597);a.shade(0,.06,0,3.914,6.239)
}


export function westCampus(E,M,G){
   E.groupAs('NewCourts');
   const t=westArea(E),r=randomizer(108);
   for(let [w,...q] of westLinks())for(let i=1;i<q.length;i++)G.road(...q[i-1],...q[i],w,w<5?'path':'lane');
   hillside(E,M,G,t);courts(E,M,t);
   function walk(u,v,w,d,mat=M.walk){G.square(...W(u,v),w,d,mat,westAngle,.031)}
   walk(-45.69,106.645,62.89,4.7);walk(-87.51,111.799,5.264,16.883);
   walk(-16.74,110.563,5.733,15.492);
   walk(-24.43,129.378,65.528,4.631);
   walk(-50.795,131.56,15.813,6.78);
   walk(13.18,129.371,58.109,5.007);
   walk(38.031,125.687,6.419,17.72);
   walk(-18.404,131.858,10.889,10.412,M.stone);
   walk(.682,133.15,21.11,4.166,M.walk);
   lightCourt(E,M,G,t,r);
   // The neighbouring 14/15 pair keeps its garden and twin lamps.
   {
      const cx=-41.84,shift=2.14;
      walk(cx,49.26+shift,4.899,60.284);
      walk(cx+8.33,35.24,26.451,3.519);
      walk(cx+8.33,66.8+shift,26.877,3.519);
      walk(cx-14,50.046+shift,11.737,60.425);
      for(let delta of [-15,15]){
         for(let s of [-1,1]){
            const u=cx+s*8.963,v=50.25+shift+delta;
            for(let j of [-1,1]){
                let z=v+j*5.22;
                const [x1,z1]=W(u,z);
                if(!E.contact(x1,z1,.934,3,E.level(x1,z1))){
                    G.tree(x1,z1,4.55+r()*2.365,j*s===1?'broad':'spire','green');
                    G.bed(x1,z1,2.941,2.296,[],0,true,westAngle)
                }
            }
            if(s>0)G.bench(...W(u-3.87,v-1.91),westAngle-pi/2)
         }
      }
      for(let s of [-1,1]){
        twinLamp(E,M,...W(cx+3.97*s,50.032+shift),westAngle);
        G.bench(...W(cx+4.204*s,55.37+shift),westAngle-pi/2*s)
      }
   }
   // Handrail along the transition between the two raised pads.
   for(let [from,to] of [[-4.37,24.52],[32.01,72.14],[79.96,102.03]]){
      const w=to-from,v=(from+to)*.5;
      for(let i=0;i<w;i+=1.232){
         const z=from+i,h=level(-5.341,z);
         t.box(-5.341,.552,z,.084,1.223,.09,iron,0,1);
         t.box(-5.341,1.089,z,.115,.092,1.274,iron,0,1);
         t.box(-5.341,.375,z,.071,.069,1.274,iron,0,1)
      }
      t.block(-5.341,v,.13,w,1.346)
   }
   for(let [u,v] of [[-89.031,11.817],[-89.023,47.43],[-89.16,92.147],[-19.197,7.239],[-19.061,76.475],[-20.319,105.71],[-53.541,119.58],[-43.674,119.58],[-64.29,138.109],[-62.048,171.379],[-54.881,198.2],[-14.2,137.77],[23.87,125.447],[57.731,111.058]]){
       twinLamp(E,M,...W(u,v),westAngle)
   }
   for(let v of [139.8,159.44,179.084,197.604,217.08,237.47,257.122]){
       G.tree(...W(-64.084,v),4.634+1.824*r(),'broad','green');
       G.bench(...W(-66.84,v+2.739),westAngle-pi/2)
   }
   for(let i=0;i<8;i++){
      const u=5.341+i*7.293;
      G.tree(...W(u,104.437),3.978+r()*1.47,i%3?'spire':'broad');
      if(i<=5)G.bike(...W(41.43+i*1.027,127.074),westAngle+.13)
   }
   for(let [u,v,w,d] of [[-34.947,135.69,8,3.05],[-1.281,136.936,6.48,3.08],[-34.101,193.4,13.652,2.68],[6.23,124.636,12.3,1.972],[23.6,124.93,10.394,1.977],[-36.712,123.642,6.104,1.724]]){
      G.bed(...W(u,v),w,d,[0xed923e,0xfcdb68,0xdc7b4d],0,true,westAngle)
   }
   // Covered bicycles, a path past the annex and the parking apron glimpsed above its parapet.
   const b=t.sub(41.557,127.052);
   for(let s of [-1,1])b.box(2.58+3.364*s,1.19,-.694,.107,2.38,.101,iron,0,1);
   b.shape('box',2.58,2.38,.01,7.662,.109,2.438,0x648993,0,.102,0,1);
   b.block(2.58,.022,7.26,1.909,2.517);
   G.guidepost(...W(27.43,118.86),'12、13号宿舍','六、七餐厅');
   walk(40.665,175.806,36.01,11.68,M.asphalt);
   walk(17.86,189.36,10.38,25.266,M.asphalt);
   for(let i=0;i<9;i++){
      E.decal(...arrange(W(29.8+i*2.944,177.68),.043),.108,5.26,M.trim,.16,1,westAngle,0xfff5e0)
   }
   function arrange([x,z],y){return [x,y,z]}
   car(E,t,41.486,177.684,pi,0xf4efe7);
   car(E,t,30.943,177.614,pi,0x485059);
   car(E,t,-53.381,175.897,.021,0x768692);
   // Dark material and low fragmented benches of soil soften the edge of the excavated slope.
   for(let j=0;j<266;j++){
       const u=36+r()*117,v=194-.425*(u-48)+r()*111;
       if(u<86&&v<193||u>86&&v<155)continue;
       let k=.34+r()*.64;
       t.shape('stone',u,-.177,v,k,.222+r()*.082,k*.612,j%3===0?0x726252:0x887363,j,.08,.19,1)
   }
}

