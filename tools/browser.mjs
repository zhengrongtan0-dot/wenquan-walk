import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export async function start(width=1440,height=900,opts={}){
 const path=process.env.BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>existsSync(p))
 const browser=await chromium.launch({executablePath:path,headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--allow-file-access-from-files','--disable-background-timer-throttling','--no-first-run']})
 const page=await browser.newPage({viewport:{width,height},...opts})
 const issues=[];
 page.on('console',m=>{if(m.type()==='error')issues.push(m.text());console.log(m.type(),m.text().slice(0,260))})
 page.on('pageerror',e=>{issues.push(e.message);console.log(e.stack)})
 return {page,browser,issues,load:async file=>page.goto(pathToFileURL(file).href)}
}
