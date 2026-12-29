import * as T from 'three'
import {makeActor,names} from '../src/cast.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend()})}}
fs.mkdirSync('三维模型',{recursive:true})
const exporter=new GLTFExporter();
for(let id=0;id<3;id++){
 const a=makeActor(id),root=a.root;
 const groups=[];root.traverse(g=>{if(g.isGroup&&g!==root)groups.push(g)});
 // Sample only animated joints. Animation clip names are kept ASCII for GLB interchange.
 const clips=[];
 for(let [name,duration,kind] of [['Idle',4.7,0],['Walk',.8,1],['Run',.51,2],['Wave',2.08,3],['Dance',3.05,4],['Jump',.76,5],['Kick',.56,6]]){
    const samples=Math.round(duration*30),tracks=[],nodes=groups.map(node=>({node,position:[],quaternion:[],scale:[]}));
    let times=[];
    for(let j=0;j<=samples;j++){
       let v=j/samples,travel=v*Math.PI*2,air=kind===5?Math.sin(v*Math.PI):0;
       let t=name==='Idle'?duration*v:duration*Math.sin(travel)*.135;
       a.animate(t,travel,kind===1||kind===2?1:0,air,kind===3?1:kind===4?2:kind===6?3:0,v);
       if(air>0)groups[0].position.y+=1.08*4*v*(1-v);
       times.push(v*duration);
       for(let n of nodes)for(let key of ['position','scale','quaternion'])n[key].push(...n.node[key].toArray())
    }
    for(let n of nodes)for(let key of ['position','scale','quaternion']){
       let vals=n[key],size=key==='quaternion'?4:3;
       if(!vals.some((v,i)=>Math.abs(v-vals[i%size])>.00001))continue;
       let track=key==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
       tracks.push(new track(n.node.name+'.'+key,times,vals))
    }
    clips.push(new T.AnimationClip(name,duration,tracks))
 }
 a.animate(0,0,0);root.updateMatrixWorld(true);
 const out=await exporter.parseAsync(root,{binary:true,animations:clips,trs:true});
 const filename='三维模型/'+names[id]+'.glb';
 fs.writeFileSync(filename,Buffer.from(out));console.log(filename,out.byteLength,clips.map(c=>c.tracks.length))
}
