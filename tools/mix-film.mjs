import {start} from './browser.mjs'
import installer from '@ffmpeg-installer/ffmpeg'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {foley} from '../src/foley.js'
const report=JSON.parse(fs.readFileSync('.work/film.json'))
const {fps,frames,shots}=report
const sr=48000,length=Math.round(frames*sr/fps),ff=installer.path
const run=a=>execFileSync(ff,['-hide_banner','-loglevel','error','-y',...a],{maxBuffer:128e6,windowsHide:true})
const fx={}
const {page,browser}=await start(224,224)
try{
 await page.addScriptTag({content:foley.toString()})
 // Render the game's own clips, each with its own seed.
 for(let name of ['step','snow','hall','kick'])for(let j=0;j<(name==='kick'?1:6);j++){
    let data=await page.evaluate(async ([name,j,sr])=>{
       let ctx=new OfflineAudioContext(1,Math.round(sr*.33),sr),seed=93+j*7057
       function noise(){
         seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296
       }
       foley(ctx,ctx.destination,noise).play(name==='kick'?'kick':'walk',name==='snow',name==='hall')
       const s=(await ctx.startRendering()).getChannelData(0)
       let b=''
       for(let v of new Uint8Array(s.buffer))b+=String.fromCharCode(v)
       return btoa(b)
    },[name,j,sr])
    let b=Buffer.from(data,'base64')
    fx[name+j]=new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)
 }
}finally{await browser.close()}
const samples=['leaves','rain','stream','cold'].map(n=>{
 const b=run(['-i','src/sounds/'+n+'.mp3','-af','lowpass=f=5920','-ar','48000','-ac','2','-f','f32le','-'])
 return new Float32Array(b.buffer,b.byteOffset,b.length/4)
})
const target=new Float32Array(length*2)
const segments=[],smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
let time=0
const levels={
 double:[.342,0,0,.173],four:[.58,0,0,.16],ridge:[.514,0,0,.165],longroad:[.591,0,0,.14],
 bank:[.658,0,0,.14],asphalt:[.534,0,0,.163],corridor:[.614,0,0,.151],clinic:[.527,0,0,.13],
 open:[.24,0,0,.21],gate:[.6,0,0,.123],walk:[.841,0,0,.119],steps:[.67,0,0,.14],
 library:[.085,0,0,.055],arches:[.564,0,0,.15],class:[.077,0,0,.051],
 pavilion:[.946,0,.325,.068],late:[0,0,.172,.244],stairs:[.418,0,1.26,.123],
 stream:[.547,0,.93,.129],square:[.527,0,.142,.131],clock:[.14,0,0,.255],bird:[.203,0,0,.25],
 down:[.72,0,0,.142],survey:[.445,0,0,.151],stand:[.547,0,0,.155],track:[.449,0,0,.131],northbench:[.32,0,0,.225],
 lawn:[.877,0,0,.113],seasons:[.703,0,0,.149],rain:[.031,.557,0,.109],five:[.648,0,0,.192],
 west:[.39,0,0,.217],climb:[.744,0,0,.115],dining:[.06,0,0,.073],up:[.083,0,0,.065],
 seven:[.111,0,0,.067],snowbank:[0,0,0,.342],farm:[.731,0,0,.192],lookout:[.271,0,0,.244],
 lapse:[.282,0,0,.217],plaza:[0,0,0,.254],tracks:[0,0,0,.288],end:[.831,0,0,.123]
}
for(const [name,d,label] of shots){
   let begin=time,end=begin+Math.round(d*fps)*sr/fps
   assert.ok(levels[name],name)
   segments.push({name,start:begin,end,levels:levels[name],label});time=end
}
assert.equal(time,length)
const waits={walk:3.58,steps:3.77,library:1.98,stairs:3.65,down:3.68,track:1.95,seasons:2.694,dining:1.37,up:3.47,plaza:3.56,tracks:3.262}
function place(buffer,sample,vol,pan,n=1){
 let left=vol*Math.sqrt(1-pan),right=vol*Math.sqrt(1+pan)
 for(let i=0;i<buffer.length/n&&i+sample<length;i++){
   let v=buffer[Math.floor(i*n)]
   target[2*(i+sample)]+=left*v;target[2*(i+sample)+1]+=right*v
 }
}
const cueList=[]
for(let [j,scene] of segments.entries()){
   const {start,end,name}=scene,seconds=(end-start)/sr
   let a=levels[name],b=segments[j+1]?.levels||a,prior=segments[j-1]?.levels||a
   if(['lapse','seasons'].includes(segments[j-1]?.name))prior=[0,...prior.slice(1)]
   cueList.push([name,start/sr,end/sr])
   for(let id=0;id<4;id++){
      let data=samples[id],p=j===0?0:(id*161454)%data.length
      if(!a[id]&&!b[id]&&!prior[id])continue
      for(let n=start;n<end;n++){
        let t=(n-start)/sr,h=(end-n)/sr
        let v=a[id]
        if(t<.43)v=prior[id]+(a[id]-prior[id])*smooth(.5+t/.86)
        if(id===0&&name==='seasons')v*=1-smooth((t-5.75)/1.02)
        if(id===0&&name==='lapse')v*=1-smooth(t/seconds)
        if(h<.43)v=v+(b[id]-v)*smooth(.5-h/.86)
        v*=[.444,.502,.741,.47][id]
        const k=(2*n+p)%data.length
        target[2*n]+=data[k]*v
        target[2*n+1]+=data[k+1]*v
      }
   }
   if(name==='track')place(fx.kick0,start+Math.round(1.036*sr),1.51,.06)
   if(waits[name]){
      for(let character=0;character<3;character++){
         let walk=name==='track'?.99:seconds-.101,rate=1.25664/waits[name]/(character===2?1.32:1)
         for(let tick=1;tick*rate<walk;tick++){
            let when=start+Math.round((tick*rate-.055*character)*sr)
            let type=name==='tracks'||name==='plaza'||name==='seasons'&&(when-start)/sr>6.17?'snow':['library','dining','up'].includes(name)?'hall':'step'
            let sample=fx[type+((tick+character*2)%6)]
            const volume=[1.088,.451,.381][character]*(type==='snow'?.432:1)
            place(sample,when,volume,[tick%2?.061:-.061,-.339,.302][character],.95+.115*character)
         }
      }
   }
}
let peak=0,ss=0
for(let i=0;i<target.length;i++){
   const v=target[i]*smooth(i/(2.12*sr))*smooth((target.length-i)/(2.53*sr))
   target[i]=Math.tanh(2.753*v)*.917
   peak=Math.max(peak,Math.abs(target[i]));ss+=target[i]**2
}
assert.ok(peak<.95&&peak>.16&&ss/target.length>.00014)
const raw='.work/film-mix.f32'
fs.writeFileSync(raw,Buffer.from(target.buffer))
fs.writeFileSync('.work/film-cues.json',JSON.stringify(cueList,null,1))
run(['-f','f32le','-ar','48000','-ac','2','-i',raw,'-codec:a','pcm_s16le','.work/film-mix.wav'])
run(['-i','.work/wenquan-new.mp4','-i','.work/film-mix.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','174k','-metadata','title=新疆师范大学云游览|奶蛙漫游','-movflags','+faststart','.work/film-audio.mp4'])
run(['-xerror','-i','.work/film-audio.mp4','-f','null','-'])
const out=run(['-i','.work/film-audio.mp4','-map','0:a:0','-ac','1','-ar','48000','-f','s16le','-'])
assert.ok(Math.abs(out.length/2/sr-frames/fps)<.045)
console.log({peak,db:10*Math.log10(ss/target.length),audioSeconds:out.length/2/sr,frames,seconds:frames/fps})

