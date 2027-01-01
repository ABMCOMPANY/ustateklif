import {chromium,firefox} from 'playwright-core'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const sdk=JSON.parse(readFileSync('vendor/supabase.json'))
assert.equal('sha384-'+createHash('sha384').update(readFileSync('vendor/supabase.js')).digest('base64'),sdk.integrity)
for(const file of ['index.html','sw.js'])assert.ok(readFileSync(file,'utf8').includes(sdk.integrity))
const allowed=new Set(['index.html','app.js','vendor/supabase.js','config.js','locale.js','turkiye-locations.js','sw.js',
 'manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','hero-person.png','hero-person-480.webp','hero-person-840.webp','hero-person.webp'])
let unavailable=false,down=false,upgrade=false,denied=0
const server=createServer((req,res)=>{
 if(down)return req.socket.destroy()
 const file=req.url.slice('/demo/'.length)||'index.html'
 if(denied&&file==='app.js')return res.writeHead(denied).end()
 if(unavailable&&(file==='app.js'||file==='index.html'))return res.writeHead(503).end()
 if(!req.url.startsWith('/demo/')||!allowed.has(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.webp')?'image/webp':file.endsWith('.png')?'image/png':
   file.endsWith('.html')?'text/html;charset=utf-8':'application/manifest+json')
 if(upgrade&&file==='sw.js')return res.end(readFileSync(file,'utf8').replace(/tamisim-static-v\d+/,'tamisim-static-v99999'))
 res.end(file==='config.js'?"window.USTATEKLIF_CONFIG={SUPABASE_URL:'https://offline.invalid',SUPABASE_KEY:'synthetic'}":readFileSync(file))
})
const browser=process.env.NEX_BROWSER==='firefox'?await firefox.launch({headless:true}):await chromium.launch({channel:process.env.NEX_BROWSER==='chrome'?'chrome':'msedge',headless:true})
try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+server.address().port+'/demo/'
 const context=await browser.newContext()
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base)
 await page.evaluate(()=>new Promise((resolve,reject)=>{
   if(navigator.serviceWorker.controller)return resolve()
   navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true})
   setTimeout(()=>reject(Error('Worker activation timeout')),8000)
 }))
 await page.evaluate(()=>fetch('./private?secret=synthetic',{headers:{Authorization:'Bearer synthetic'}}))
 const urls=await page.evaluate(async()=> (await (await caches.open((await caches.keys())[0])).keys()).map(r=>r.url))
 assert.ok(urls.includes(base+'vendor/supabase.js'))
 assert.ok(urls.every(url=>url.startsWith(base)&&allowed.has(url.slice(base.length))))
 for(denied of [401,403])assert.equal(await page.evaluate(async()=> (await fetch('./app.js')).status),denied)
 denied=0
 await page.reload({waitUntil:'load'})
 const draft=page.locator('#guest-search')
 await draft.evaluate(el=>el.focus())
 await draft.fill('sample',{timeout:4000})
 upgrade=true
 await page.evaluate(async()=> (await navigator.serviceWorker.ready).update())
 await page.locator('#update-ready').waitFor({timeout:10000})
 assert.equal(await draft.inputValue(),'sample')
 await page.evaluate(()=>new Promise((resolve,reject)=>{
   const worker=navigator.serviceWorker.controller
   const check=()=>{if(worker.state==='activated')resolve()}
   worker.addEventListener('statechange',check)
   check()
   setTimeout(()=>reject(Error('Activation timeout')),5000)
 }))
 assert.deepEqual(await page.evaluate(()=>caches.keys()),['tamisim-static-v99999'])
 await Promise.all([page.waitForEvent('load',{timeout:10000}),page.locator('#load-update').click()])
 await page.locator('#update-ready').waitFor({state:'hidden',timeout:3000})
 unavailable=true
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('.guest-home').waitFor({timeout:5000})
 unavailable=false
 const firefoxMode=process.env.NEX_BROWSER==='firefox'
 if(firefoxMode)down=true
 else await context.setOffline(true)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('[data-a="requireAuth"]:visible').first().waitFor({timeout:5000})
 assert.ok(await page.evaluate(()=>typeof window.supabase?.createClient==='function'))
 if(!firefoxMode)assert.ok(await page.locator('#offline-banner').isVisible())
 down=false
 await context.setOffline(false)
 await page.locator('#offline-banner').waitFor({state:'hidden',timeout:3000})
 assert.deepEqual(errors,[])
 console.log('PASS offline shell and SDK')
}finally{server.close();await browser.close()}
