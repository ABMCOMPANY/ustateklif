import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {join,extname} from 'node:path'
const dir=process.argv[2]
if(!dir)throw Error('Provide the generated staging directory')
const host='127.0.0.1:4184'
const files=new Set(['index.html','config.js','app.js','locale.js','turkiye-locations.js','vendor/supabase.js','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','hero-person.png','hero-person.webp','hero-person-480.webp','hero-person-840.webp'])
const config=JSON.parse(readFileSync(join(dir,'config.js'),'utf8').split('window.USTATEKLIF_CONFIG=')[1].replace(/;$/,''))
if(config.SUPABASE_URL!=='https://slwsddzbbluxflwtowth.supabase.co')throw Error('Wrong staging project')
const headers=Object.fromEntries(JSON.parse(readFileSync(join(dir,'vercel.json'),'utf8')).headers[0].headers.map(({key,value})=>[key,value]))
const types={'.html':'text/html;charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'}
createServer((req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html'
 if(req.headers.host!==host||!['HEAD','GET'].includes(req.method)||!files.has(file))return res.writeHead(404).end()
 try{
  const body=readFileSync(join(dir,file))
  res.writeHead(200,{...headers,'Content-Type':types[extname(file)]})
  res.end(req.method==='HEAD'?undefined:body)
 }catch{res.writeHead(503).end()}
}).listen(4184,'127.0.0.1',()=>console.log('http://'+host))
