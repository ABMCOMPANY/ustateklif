import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const server=createServer((req,res)=>{
 const path=req.url.split('?')[0]
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'none'; form-action 'none'")
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 if(path==='/app.js'){
 res.setHeader('Content-Type','application/javascript')
 return res.end(readFileSync('app.js','utf8').replace("if('serviceWorker' in navigator","if(false"))
 }
 if(path==='/'||path==='/index.html'){
 res.setHeader('Content-Type','text/html;charset=UTF-8')
 return res.end(readFileSync('index.html','utf8').replace(/<script src="vendor[/]supabase.js"[^>]*><[/]script>/,'').replace('<body>','<body><div style="background:#ffe2b2;text-align:center;padding:6px;color:#152535;font:14px system-ui">Yerel önizleme · Misafir modu · Gerçek bilgi girmeyin</div>'))
 }
 if(path==='/config.js'){
 res.setHeader('Content-Type','application/javascript')
 return res.end(`window.USTATEKLIF_CONFIG={SUPABASE_URL:'http://127.0.0.1',SUPABASE_KEY:'preview'};
 const unavailable=async()=>({error:{message:'Yerel önizlemede oturum açılamaz.'}});
 window.supabase={createClient:()=>({auth:{onAuthStateChange:fn=>setTimeout(()=>fn('INITIAL_SESSION',null),0),signInWithPassword:unavailable,signUp:unavailable,resetPasswordForEmail:unavailable,signInWithOtp:unavailable},rpc:async()=>({data:[]})})}`)
 }
 if(['/locale.js','/turkiye-locations.js','/manifest.webmanifest','/icon-180.png','/icon-192.png','/icon-512.png','/hero-person.png','/hero-person-480.webp','/hero-person-840.webp','/hero-person.webp'].includes(path)){
 res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':path.endsWith('.webp')?'image/webp':path.endsWith('.png')?'image/png':'application/manifest+json')
 return res.end(readFileSync('.'+path))
 }
 res.writeHead(404);res.end()
})
if(import.meta.url===pathToFileURL(process.argv[1]).href)server.listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178/'))
