import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('tmp',{recursive:true})
const url=process.argv[2] || 'http://127.0.0.1:4175/'
async function check(engine){
  const name=engine.name()
  const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}})
    p.setDefaultTimeout(7000)
    p.on('pageerror',e=>console.log(name,e))
    await p.goto(url,{waitUntil:'networkidle',timeout:30000})
    const results=[]
    for (const [width,height] of [[320,568],[360,640],[390,844],[430,932],[568,320],[844,390],[768,1024],[820,1180],[1024,768],[1280,720],[1440,900],[1920,1080]]){
      await p.setViewportSize({width,height})
      await p.waitForTimeout(125)
      const state=await p.evaluate(()=>{
        const rect=selector=>document.querySelector(selector).getBoundingClientRect()
        const logo=rect('.brand'),tabs=rect('.tabs'),actions=rect('.top-actions'),poster=rect('article .art'),tools=rect('article .actions')
        const controls=[logo,tabs,actions,poster,tools]
        const errors=[]
        if (poster.width<145 || poster.top<tabs.bottom) errors.push('poster size')
        if (logo.right>tabs.left || actions.left<tabs.right) errors.push('header overlap')
        if (controls.some(r=>r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)) errors.push('outside viewport')
        return {errors,width:Math.round(poster.width),height:Math.round(poster.height)}
      })
      console.log(name,width,height,JSON.stringify(state))
      if (state.errors.length) results.push([width,height,state])
      if([320,390,568,768,1440].includes(width)) await p.screenshot({path:'tmp/'+name+width+'.png'})
    }
    await p.getByRole('button',{name:'Surprise me',exact:true}).first().click()
    await p.getByRole('button',{name:'Another surprise'}).click()
    await p.getByRole('button',{name:'Close', exact:true}).click()
    assert.deepEqual(results,[])
  } finally{await browser.close()}
}
const results=await Promise.allSettled([chromium,webkit,firefox].map(check))
for(const check of results) if(check.status==='rejected') {console.error(check.reason);process.exitCode=1}
