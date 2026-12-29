import {boundary,clamp} from './engine.js'
import {groundBase} from './land.js'
import {nodes,data} from './survey-frame.js'
import terrace from './terrace.json' with {type:'json'}

// Diagnostic relief uses the walking surface. No imagery or external requests are needed.
// Height zero is the ground on the library plaza, not the survey's vertical datum.
export function shadedRelief(left,top,w,h){
 const k=2,n=Math.round(w/k),m=Math.round(h/k),height=new Float32Array(n*m);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const small=document.createElement('canvas');small.width=n;small.height=m;
 const c=small.getContext('2d'),rgba=c.createImageData(n,m),buf=rgba.data;
 const shades=[[-20,80,158,166],[-11,122,186,170],[-6,158,201,163],[0,211,223,169],[10,236,213,143],[22,218,171,102],[42,184,121,79],[68,139,91,69]];
 for(let j=0;j<m;j++)for(let i=0;i<n;i++)height[j*n+i]=groundBase(left+k*(i+.5),top+k*(j+.5))
 for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){
   const idx=i+j*n,alt=height[idx],gx=(height[idx+1]-height[idx-1])/(2*k),gy=(height[idx+n]-height[idx-n])/(2*k)
   const light=clamp(.678+(gx+gy)*.421,.18,1.18),gain=.636+light*.531;
   let l=0;while(l<shades.length-2&&alt>shades[l+1][0])l++;
   let a=shades[l],b=shades[l+1],t=clamp((alt-a[0])/(b[0]-a[0]),0,1)
   for(let j=0;j<3;j++)buf[idx*4+j]=(a[j+1]+(b[j+1]-a[j+1])*t)*gain;
   buf[idx*4+3]=255
 }
 c.putImageData(rgba,0,0);
 const g=canvas.getContext('2d');
 g.translate(-left,-top);g.beginPath();
 for(let [x,z] of boundary)g.lineTo(x,z);
 g.closePath();g.clip();g.drawImage(small,left,top,w,h);
 const drawContours=(pts,faces)=>{
   const segments=[new Path2D(),new Path2D()]
   for(let [ia,ib,ic] of faces){
     const a=pts[ia],b=pts[ib],c=pts[ic],hi=Math.max(a[1],b[1],c[1]),lo=Math.min(a[1],b[1],c[1])
     if(lo===hi)continue;
     // Threshold is offset by 1 mm to avoid duplicating whole triangles on a terrace.
     for(let z=Math.ceil((lo-.001)/5)*5+.001;z<hi;z+=5){
       let path=segments[Math.round(z)%20===0?1:0],first=true;
       function cut(u,v){
          if((u[1]>z)===(v[1]>z))return;
          let alpha=(z-u[1])/(v[1]-u[1]),x=u[0]+(v[0]-u[0])*alpha,y=u[2]+(v[2]-u[2])*alpha;
          if(first)path.moveTo(x,y);else path.lineTo(x,y);first=false
       }
       cut(a,b);cut(b,c);cut(c,a)
     }
   }
   g.lineCap='round';
   for(let i of [0,1]){g.lineWidth=i?.91:.69;g.strokeStyle=i?'#593d29ac':'#4e4b3290';g.stroke(segments[i])}
 }
 drawContours(terrace.pos,terrace.cells);drawContours(nodes,data.tri)
 return canvas
}

export function walkProfile(E,nav,origin,target){
 const {px,pz,py}=origin,{tx,tz,yHint}=target;
 const path=nav.plan(px,pz,tx,tz,py,yHint)
 if(!path?.length)return [];
 let y=E.level(px,pz,py),length=0,summary=[{x:px,z:pz,y,d:0}];
 for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i],L=Math.hypot(u-a,v-b),count=Math.ceil(L/.34);
   for(let j=1;j<=count;j++){
      const x=a+(u-a)*j/count,z=b+(v-b)*j/count;
      length+=L/count;y=E.level(x,z,y)
      summary.push({x,y,z,d:length})
   }
 }
 return summary
}
export function graphProfile(samples,hover){
 const plot=document.getElementById('profile'),g=plot.getContext('2d')
 const caption=document.getElementById('profileSummary')
 g.clearRect(0,0,plot.width,plot.height)
 if(samples.length<2){caption.textContent=samples.length?'已在目的地':'这里暂时没有连续步道';plot.hidden=true;return}
 plot.hidden=false;
 const y0=samples[0].y,y1=samples.at(-1).y,delta=y1-y0,L=samples.at(-1).d;
 let low=y0,high=y0;
 for(let p of samples){low=Math.min(low,p.y);high=Math.max(high,p.y)}
 const min=Math.floor(low)-.5,max=Math.max(min+4,Math.ceil(high)+.5);
 const px=d=>76+547*d/L,pz=y=>117-99*(y-min)/(max-min);
 const value=v=>(Math.abs(v)<.05?'0':v.toFixed(1))+' m';
 const label=Math.abs(delta)<.1?'基本同高':('终点'+(delta>0?'高 ':'低 ')+value(Math.abs(delta)))
 caption.textContent=hover?('从起点走 '+Math.round(hover.d)+' m　相对高程 '+value(hover.y)):'约 '+Math.round(L)+' m　'+label
 plot.setAttribute('aria-label',caption.textContent)
 g.font='21px "Segoe UI",sans-serif';g.textAlign='right';g.textBaseline='middle';
 for(let y of [min,max]){
    g.fillStyle='#53645c';g.fillText(y.toFixed(1),65,pz(y))
    g.fillStyle='#395e4024';g.fillRect(76,pz(y),547,2)
 }
 const path=new Path2D();for(let p of samples)path.lineTo(px(p.d),pz(p.y))
 g.lineWidth=5.3;g.lineJoin='round';g.strokeStyle='#146a58';g.stroke(path);
 let grad=g.createLinearGradient(0,10,0,119);grad.addColorStop(0,'#71a874b4');grad.addColorStop(1,'#8bbf8b19')
 path.lineTo(623,118);path.lineTo(76,118);g.fillStyle=grad;g.fill(path)
 if(hover){g.fillStyle='#925935';g.fillRect(px(hover.d)-1.25,14,2.5,109)}
 for(let p of [samples[0],samples.at(-1),hover]){
    if(!p)continue;
    g.beginPath();g.arc(px(p.d),pz(p.y),7.1,0,Math.PI*2);g.fillStyle=p===hover?'#d06623':p.d>0?'#e59827':'#125950';g.fill();
    g.strokeStyle='#fff';g.lineWidth=2.06;g.stroke()
 }
}

