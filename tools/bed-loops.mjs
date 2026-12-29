// The checked-in MP3 files are the only runtime requirement. This optional preparation step uses our private production take.
import fs from 'node:fs'
import installer from '@ffmpeg-installer/ffmpeg'
import {execFileSync} from 'node:child_process'
const folder='src/sounds',ff=installer.path
fs.mkdirSync(folder,{recursive:true})
const src=process.argv[2]||'.work/ambience-original.wav'
const inputs=[['leaves',.17,11.79,.815],['rain',12.28,23.75,1.781],['stream',24.68,35.62,.583],['cold',36.41,47.87,1.214]]
const args={windowsHide:true,maxBuffer:32e6}
const run=a=>execFileSync(ff,['-v','error','-nostdin',...a],args)
const sr=32000,C=2
for(const [key,from,to,blend] of inputs){
   const pcm=run(['-i',src,'-ss',String(from),'-to',String(to),'-af','highpass=f=55,lowpass=f=13900','-ar',String(sr),'-ac','2','-f','f32le','-'])
   const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.byteLength/4)
   const cross=Math.round(sr*blend),count=samples.length/2-cross
   const out=samples.slice(cross*2)
   for(let i=0;i<cross;i++){
       let a=Math.PI*i/(cross-1)/2
       for(let k=0;k<C;k++){
         let index=(count-cross+i)*C+k
         out[index]=Math.sin(a)*samples[i*C+k]+Math.cos(a)*out[index]
       }
   }
   let power=0,peak=0
   for(let x of out){power+=x*x;peak=Math.max(peak,Math.abs(x))}
   const rms=Math.sqrt(power/out.length),gain=Math.min(.744/peak,.096/rms)
   for(let i=0;i<out.length;i++)out[i]*=gain
   const raw='.work/'+key+'.raw',mp3=folder+'/'+key+'.mp3'
   fs.writeFileSync(raw,Buffer.from(out.buffer))
   run(['-y','-f','f32le','-ar',String(sr),'-ac','2','-i',raw,'-codec:a','libmp3lame','-b:a','96k','-write_xing','1','-map_metadata','-1',mp3])
   console.log(key,{seconds:count/sr,peak:peak*gain,rms:rms*gain,kb:fs.statSync(mp3).size/1024})
}
