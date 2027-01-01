import {chromium,firefox} from 'playwright-core'
import {server} from './preview.mjs'
import assert from 'node:assert/strict'
const browser=process.env.NEX_BROWSER==='firefox'?await firefox.launch({headless:true}):await chromium.launch({channel:process.env.NEX_BROWSER==='chrome'?'chrome':'msedge',headless:true})
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port
 for(const width of [360,390,1280]){
 const page=await browser.newPage({viewport:{width,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async r=>{
   if(r.request().url()===base+'/app.js'){
     const res=await r.fetch()
     return r.fulfill({response:res,body:(await res.text()).replace('/* QA_AUTH_HOOK */','window.authEvent=applyAuthEvent;').replace('/* QA_APP_HOOK */','window.testDraft={S,A,D,mountChat,appointmentCard,interfaceLanguage,render,refresh,signListingPhotos,uploadExtension,paymentPlan,promoDiscount,blankDraft,persistListingDraft,readListingDraft,sb};')})
   }
   return r.request().url().startsWith(base+'/')?r.continue():r.abort()
 })
 await page.goto(base)
 await page.locator('.guest-hero-person').evaluate(async img=>{await img.decode();if(!img.currentSrc.endsWith('/hero-person-480.webp'))throw Error('Unexpected hero source')})
 console.log(width,errors,(await page.locator('body').innerText()).slice(0,115))
 assert.deepEqual(errors,[])
 assert.ok(await page.locator('button').count()>2)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await page.locator('[data-language="ar"]').click()
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl')
 assert.ok((await page.locator('body').innerText()).includes('إنشاء طلب'))
 await page.reload()
 await page.locator('.guest-home').waitFor({timeout:5000})
 assert.equal(await page.locator('html').getAttribute('lang'),'ar')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await page.evaluate(()=>{
   const {S,D,appointmentCard,interfaceLanguage}=window.testDraft
   const owner=crypto.randomUUID()
   S.user={id:owner}
   D.quotes[777]={pro:crypto.randomUUID()}
   const listing={id:777,chosen_quote:777,status:'chosen',owner,problems:['Randevu'],city:'Ankara'}
   const host=document.body.appendChild(document.createElement('div'))
   host.innerHTML=appointmentCard(listing,true)
   interfaceLanguage.apply()
   if(!host.textContent.includes('بتوقيت تركيا')||host.querySelector('h3').textContent!=='Randevu'||host.querySelector('h1').textContent!=='تفاصيل الموعد')throw Error('Arabic appointment labels')
   D.appointments[777]={status:'confirmed',revision:1,proposed_at:'2030-02-02T11:00:00Z'}
   host.innerHTML=appointmentCard(listing,true)
   interfaceLanguage.apply()
   if(!host.textContent.includes('عدم الحضور'))throw Error('Arabic appointment support')
   host.remove()
   delete D.appointments[777]
   delete D.quotes[777]
   S.user=null
 })
 await page.locator('[data-language="tr"]').click()
 assert.equal(await page.locator('html').getAttribute('dir'),'ltr')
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
 assert.ok(await page.evaluate(async()=>{
   const {uploadExtension}=window.testDraft
   const png=await new Promise(resolve=>document.createElement('canvas').toBlob(resolve))
   const file=new File([png],'test.txt',{type:'image/png'})
   return await uploadExtension(file)==='png'&&
     !await uploadExtension(new File(['invalid'],'x.jpg',{type:'image/jpeg'}))
 }))
 const finance=await page.evaluate(async()=>{
   const {D,A,paymentPlan,promoDiscount,sb}=window.testDraft
   let attempted=false
   sb.functions={invoke:async()=>{attempted=true;return {}}}
   await A.startCardPayment(7)
   if(attempted)return false
   const job={id:7,status:'chosen'},q={price:1750}
   const discount=promoDiscount(q,{discount_type:'percent',discount_value:'12.35'})
   const plan={method:'cash',discount_amount:discount}
   D.paymentRecords[7]={cash_amount:'1533.87',status:'cash_pending',needs_review:false}
   const view=()=>paymentPlan(job,q,plan,'customer')
   if(discount!==216.13||view().includes('data-a="confirmCash"'))return false
   job.status='done';D.workflows[7]={state:'completed'}
   const tx=D.paymentRecords[7]
   for(const state of [undefined,true]){
     tx.needs_review=state
     plan.pro_cash_confirmed_at='legacy'
     if(view().includes('confirmCash'))return false
     plan.cash_confirmed_at='legacy'
     tx.status='paid'
     if(view().includes('cash-state good'))return false
   }
   tx.needs_review=false
   tx.status='cash_pending'
   plan.cash_confirmed_at=null
   const root=document.createElement('div');root.innerHTML=view()
   const value=root.querySelector('[data-a="confirmCash"]').dataset.v
   let ok=false
   window.confirm=()=>true
   sb.rpc=async(name,params)=>{
     ok=name==='confirm_cash_payment'&&params.p_expected_kurus===153387&&params.p_listing_id===7
     return {error:{message:'Test'}}
   }
   await A.confirmCash(value)
   D.paymentRecords[7].cash_amount='1533.88'
   return ok&&!view().includes('data-a="confirmCash"')
 })
 assert.ok(finance)
 const quoteResult=await page.evaluate(async()=>{
   const {S,A,sb}=window.testDraft
   const calls=[]
   sb.rpc=async()=>({data:null})
   let code='PGRST204'
   sb.from=()=>({insert:async data=>{calls.push(data);return {error:{code,message:'payment_methods'}}}})
   A.quote('45')
   S.q.fiyat='1700'
   S.q.payments=['cash']
   await A.sendQuote()
   const first=S.q.error
   code='23505'
   await A.sendQuote()
   const second=S.q.error
   A.cancelQuote()
   return [calls.length,calls.every(x=>x.payment_methods?.[0]==='cash'),first,second]
 })
 assert.deepEqual(quoteResult.slice(0,2),[2,true])
 assert.match(quoteResult[2],/gönderilmedi/)
 assert.match(quoteResult[3],/zaten teklif/)
 console.log('PASS finance UI',width)
 await page.evaluate(()=>{
   const {S,render}=window.testDraft
   S.menuOpen=true
   S.page='main'
   S.view='list'
   render()
 })
 assert.ok(await page.locator('#quick-menu').isVisible())
 await page.locator('#quick-menu button').last().focus()
 await page.keyboard.press('Tab')
 assert.ok(await page.evaluate(()=>document.activeElement===document.querySelector('#quick-menu button')))
 await page.keyboard.press('Escape')
 await page.locator('#quick-menu').waitFor({state:'hidden',timeout:2000})
 assert.ok(await page.evaluate(()=>document.activeElement.id==='menubtn'))
 assert.deepEqual(errors,[])
 const result=await page.evaluate(async()=>{
   const {sb,signListingPhotos}=window.testDraft
   const calls=[]
   const rows=Array.from({length:52},(_,i)=>({path:'p'+i}))
   sb.storage={from:()=>({createSignedUrls:async paths=>{
     calls.push(paths.length)
     return {data:paths.reverse().map(path=>({path,signedUrl:'url/'+path,error:path==='p4'}))}
   }})}
   const signed=await signListingPhotos([...rows,rows[0]],()=>true)
   const cached=await signListingPhotos(rows,()=>true)
   await signListingPhotos([],()=>true)
   const stale=await signListingPhotos(rows,()=>calls.length<4)
   return [calls,cached.length,signed.length,signed.every(x=>x.url==='url/'+x.path&&x.path!=='p4'),stale.length]
 })
 assert.deepEqual(result,[[50,2,1,50],51,52,true,0])
 for(const viewport of [320,360,390,430,768,1280]){
   if(width!==360)break
   await page.setViewportSize({width:viewport,height:844})
   for(const screen of ['main','account','notifications','support']){
     const overflow=await page.evaluate(screen=>{
       const {S,render}=window.testDraft
       S.page=screen
       render()
       return document.documentElement.scrollWidth-innerWidth
     },screen)
     assert.ok(overflow<=1,screen+' overflow at '+viewport+': '+overflow)
   }
 }
 assert.deepEqual(errors,[])
 if(width===360)await page.evaluate(async()=>{
   const {S,A,sb}=window.testDraft
   const empty=new Proxy({},{get:(_,key)=>key==='then'?(ok,fail)=>Promise.resolve({data:[],error:null}).then(ok,fail):()=>empty})
   sb.rpc=async()=>({data:[]})
   sb.channel=()=>empty
   const config=window.USTATEKLIF_CONFIG
   config.PHONE_VERIFICATION_ENABLED=true
   S.page='account'
   window.testDraft.render()
   sb.auth.getUser=async()=>({data:{user:S.user}})
   sb.auth.updateUser=async()=>({data:{user:S.user}})
   sb.auth.verifyOtp=async()=>({error:{message:'expired'}})
   document.querySelector('#phone-number').value='+12025550100'
   await A.requestPhone()
   window.testDraft.render()
   document.querySelector('#phone-code').value='123456'
   await A.verifyPhone()
   if(!S.phonePending||S.profile?.phone_verified)throw Error('Phone verification bypass')
   A.cancelPhone()
   config.PHONE_VERIFICATION_ENABLED=false
   const fixture=document.createElement('div')
   fixture.innerHTML='<div id="msgs" data-role="Uzman" data-job="88"></div>'
   document.body.append(fixture)
   let reads=0
   sb.from=table=>{
     if(table!=='messages')throw Error('Unexpected table')
     const query={select:()=>query,eq:(col,id)=>{if(col!=='listing_id'||id!==88)throw Error('scope');return query},
       order:()=>query,limit:n=>{if(n!==51)throw Error('budget');return query},
       lt:(key,id)=>{if(key!=='id'||id!==11)throw Error('cursor');query.end=id-1;return query},
       then:resolve=>{reads++;const end=query.end||60;resolve({data:Array.from({length:Math.min(end,51)},(_,i)=>({id:end-i,body:'line '+(end-i),sender:'other'}))})}}
     return query
   }
   window.testDraft.mountChat()
   await new Promise(resolve=>setTimeout(resolve,0))
   if(fixture.querySelectorAll('.conversation-row').length!==50)throw Error('message page')
   await A.chatHistory()
   if(reads!==2||fixture.querySelectorAll('.conversation-row').length!==60||fixture.querySelector('p').textContent!=='line 1')throw Error('older messages')
   fixture.remove()
   window.testDraft.mountChat()
   let pools=0
   sb.rpc=async name=>{if(name==='expert_job_pool')pools++;return {data:[]}}
   sb.from=()=>empty
   await Promise.all(Array.from({length:25},()=>window.testDraft.refresh()))
   if(pools!==2)throw Error('Unbounded refresh activity')
   for(const logout of [true,false]){
     let resolve
     const pending=new Promise(r=>resolve=r)
     sb.from=()=>({select:()=>({eq:()=>({order:()=>({order:()=>({limit:()=>pending})})})})})
     S.supportDraft.message='synthetic previous user'
     S.expertDraft={title:'previous user'}
     const stale=A.supportRefresh()
     if(logout)window.authEvent('SIGNED_OUT',null)
     sb.from=()=>empty
     window.authEvent('SIGNED_IN',{user:{id:crypto.randomUUID()}})
     resolve({data:[{subject:'previous user'}]})
     await stale
     if(S.supportDraft.message||S.supportRequests.length||S.expertDraft)throw Error('account isolation')
   }
 })
 await page.close()
 }
}finally{server.close();await browser.close()}
