// Deterministic, local Playwright scenarios. No network sign-in or test server.
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const cases=[
 "profile-east",
 "profile-north",
 "profile-field",
 "roads-check",
 "profile-survey",
 "trace-trails",
 "trail-test",
 "gallery-test",
 "landings-test",
 "courtyard-test",
 "terrain-test",
 "geometry-check",
 "atrium-test",
 "doors-test",
 "routes-test",
 "auto-walk",
 "directory-test",
 "vista-test",
 "sky-test",
 "day-test",
 "test",
 "inspect",
 "slope-views",
 "survey",
 "overlooks",
 "precipitation",
 "roof-test",
 "walkers-test",
 "postcard-test",
 "audio-test",
 "sky-detail-test",
 "blend-test",
 "lawn-test"
]
const checks=[]
fs.mkdirSync('.work',{recursive:true})
const task=(...args)=>spawnSync(process.execPath,args,{encoding:'utf8',windowsHide:true,maxBuffer:8*1024*1024,timeout:240000})
const start=task('tools/build.mjs','--qa')
if(start.status!==0)throw Error(start.stderr||String(start.error))
function snapshot(){
 const html=fs.readFileSync('.work/qa.html')
 const summary={loaded:checks.length,expected:cases.length,passed:checks.filter(r=>r.ok).length,sha256:createHash('sha256').update(html).digest('hex'),checks}
 fs.writeFileSync('.work/checks.json',JSON.stringify(summary,null,2))
 return summary
}
for(const name of cases){
 const before=Date.now()
 const a=task('tools/'+name+'.mjs',...name==='geometry-check'?['--all']:[])
 const text=(a.stdout||'')+(a.stderr||'')+(a.error?.message||'')
 fs.writeFileSync('.work/qa-'+name+'.log',text)
 const elapsed=(Date.now()-before)/1000
 const ok=a.status===0
 checks.push({name,ok,elapsed})
 console.log(ok?'PASS':'FAIL',name,elapsed+'s')
 if(!ok)console.error(text.slice(-1300))
 snapshot()
}
const {passed,expected}=snapshot()
console.log(passed+'/'+expected)
if(passed!==expected)process.exitCode=1
