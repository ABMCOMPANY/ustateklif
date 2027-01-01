// Produces a separate allowlisted staging folder. Never copy the repository config.
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const host='slwsddzbbluxflwtowth.supabase.co'
const key=process.env.TAMISIM_STAGING_PUBLIC_KEY
if(!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key||''))throw Error('Expected staging publishable key')
const dir=process.argv[2]
if(!dir)throw Error('Choose a new output directory')
mkdirSync(dir)
mkdirSync(join(dir,'vendor'))
const files=['app.js','locale.js','turkiye-locations.js','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','hero-person-480.webp','hero-person-840.webp','hero-person.webp','hero-person.png','vendor/supabase.js','vendor/supabase.LICENSE']
const sri='sha384-'+createHash('sha384').update(readFileSync('vendor/supabase.js')).digest('base64')
if(sri!==JSON.parse(readFileSync('vendor/supabase.json')).integrity)throw Error('SDK integrity')
for(const file of files)copyFileSync(file,join(dir,file))
const write=(file,s)=>writeFileSync(join(dir,file),s)
const html=readFileSync('index.html','utf8').replaceAll('*.supabase.co',host)
 .replace(/<link href="https:\/\/fonts.googleapis.com[^>]*>/,'')
 .replaceAll(' https://fonts.googleapis.com','').replaceAll(' https://fonts.gstatic.com','')
 .replace('<title>Tamİşim</title>','<title>Tamİşim · Deneme</title>')
 .replace('<body>','<body><div role="note" style="padding:8px;text-align:center;background:#ffe2b2;color:#152535">Deneme ortamı · Gerçek bilgi girmeyin · <span lang="ar">بيئة تجريبية، لا تدخل معلومات حقيقية</span></div>')
write('index.html',html)
write('config.js','window.USTATEKLIF_CONFIG='+JSON.stringify({SUPABASE_URL:'https://'+host,SUPABASE_KEY:key,PHONE_VERIFICATION_ENABLED:false})+';')
const csp=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]
const headers={'Content-Security-Policy':csp+"; frame-ancestors 'none'; worker-src 'self'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'no-cache','X-Robots-Tag':'noindex, nofollow'}
write('_headers','/*\n'+Object.entries(headers).map(([k,v])=>'  '+k+': '+v).join('\n')+'\n')
write('vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:Object.entries(headers).map(([key,value])=>({key,value}))}]},null,2))
