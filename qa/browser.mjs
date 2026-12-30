import {chromium} from 'playwright-core'
import {server} from './preview.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port
 for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async r=>{
   if(r.request().url()===base+'/'){
     const res=await r.fetch()
     return r.fulfill({response:res,body:(await res.text()).replace('if(false&&location.protocol','window.testDraft={S,A,blankDraft,persistListingDraft,readListingDraft,sb};if(false&&location.protocol')})
   }
   return r.request().url().startsWith(base+'/')?r.continue():r.abort()
 })
 await page.goto(base)
 await page.waitForTimeout(350)
 console.log(width,errors,(await page.locator('body').innerText()).slice(0,115))
 assert.deepEqual(errors,[])
 assert.ok(await page.locator('button').count()>2)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await page.locator('[data-a="requireAuth"][data-v="newIlan"]:visible').first().click({timeout:3000})
 await page.locator('.create-flow').first().waitFor({timeout:3000})
 const check=await page.evaluate(async()=>{
   const {S,A,blankDraft,persistListingDraft,readListingDraft,sb}=window.testDraft
   S.user={id:crypto.randomUUID()}
   S.draft=Object.assign(blankDraft('klima'),{sorunlar:['Bakım'],city:'Mersin',district:'Mezitli',not:'Test cihaz bakımı'})
   S.createStep=6
   if(!persistListingDraft())throw Error('draft')
   const id=S.draft.publishRequest
   if(!id||readListingDraft(S.user.id).draft.publishRequest!==id)throw Error('draft reload')
   const requests=[]
   sb.rpc=async(name,data)=>{requests.push([name,data.p_client_request_id]);return {error:{code:'PT409'}}}
   await A.publish()
   await A.publish()
   return requests.length===2&&requests.every(([name,key])=>name==='publish_listing'&&key===id)
 })
 assert.ok(check)
 assert.deepEqual(errors,[])
 console.log('PASS guest, draft restore and publish retry',width)
 await page.close()
 }
}finally{server.close();await browser.close()}
