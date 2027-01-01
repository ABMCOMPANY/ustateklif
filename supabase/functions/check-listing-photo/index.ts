import { createClient } from 'npm:@supabase/supabase-js@2.121.0'
import jpeg from 'npm:jpeg-js@0.4.4'

const headers = {
 'Access-Control-Allow-Origin':'*',
 'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type',
 'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Cache-Control':'no-store'
}
const reply=(status:number)=>Response.json({verified:status===200},{status,headers})
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return reply(405)
 const token=req.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 if(!token)return reply(401)
 if(Number(req.headers.get('content-length'))>512)return reply(413)
 try{
  const url=Deno.env.get('SUPABASE_URL')!
  const scoped=createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,{...options,
    global:{headers:{Authorization:'Bearer '+token}}})
  const {data:{user},error}=await scoped.auth.getUser(token)
  if(error||!user)return reply(401)
  const {path}=await req.json()
  if(typeof path!=='string'||path.length>160||!path.startsWith(user.id+'/')||
     !/^[a-f0-9-]+\/[1-9][0-9]*\/beta-[a-f0-9]{64}\.jpg$/.test(path))return reply(400)
  const [owner,listing,file]=path.split('/')
  const bucket=scoped.storage.from('listing-photos')
  const object=(await bucket.list(owner+'/'+listing,{search:file,limit:5})).data?.find(x=>x.name===file)
  if(!object?.id||object.metadata?.mimetype!=='image/jpeg'||object.metadata.size>8388608)return reply(422)
  const {data}=await bucket.download(path)
  if(!data||!data.size||data.size>8388608)return reply(422)
  const bytes=new Uint8Array(await data.arrayBuffer())
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  const hex=Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')
  if(file!=='beta-'+hex+'.jpg'||bytes.at(-2)!==255||bytes.at(-1)!==217)return reply(422)
  try{
   const decoded=jpeg.decode(bytes,{useTArray:true,tolerantDecoding:false,maxResolutionInMP:2,maxMemoryUsageInMB:64})
   if(!decoded.width||!decoded.height||Math.max(decoded.width,decoded.height)>1280)return reply(422)
  }catch{return reply(422)}
  // Only the fixed check RPC needs the service credential. No arbitrary path or URL fetch.
  const service=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,options)
  const result=await service.rpc('record_photo_check',{p_owner:user.id,p_path:path,p_object:object.id})
  return reply(!result.error&&result.data===true?200:409)
 }catch{return reply(400)}
})
