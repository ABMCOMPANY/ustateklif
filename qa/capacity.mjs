// Synthetic loopback-only PostgreSQL capacity exercise. No URL or hosted credentials accepted.
import postgres from 'postgres'
import {readFileSync,readdirSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'
const password=process.env.NEX_LOCAL_TEST_PASSWORD
assert(password)
const database='nex_capacity_'+randomUUID().replaceAll('-','')
const connect=name=>postgres({host:'127.0.0.1',port:55439,database:name,password,user:'postgres',max:11,ssl:false,onnotice:()=>{},connect_timeout:5})
const control=connect('postgres')
let pool
const samples=[]
let errors=0,bytes=0
try{
 const [server]=await control.unsafe('show server_version')
 assert.match(server.server_version,/^17[.]/)
 await control.unsafe('create database '+database)
 pool=connect(database)
 const boot=await pool.reserve()
 try{
   const read=p=>readFileSync(p,'utf8')
   await boot.unsafe(read('qa/bootstrap.sql').replace(/^create role (\w+).*;$/gm,(line,role)=>
     "do $$begin if not exists(select from pg_roles where rolname='"+role+"') then "+line+" end if;end$$;")).simple()
   for(const file of readdirSync('supabase/migrations').filter(n=>n.endsWith('.sql')).sort()){
     await boot.unsafe(read('supabase/migrations/'+file)).simple()
   }
 }finally{boot.release()}
 const clients=Array.from({length:10},()=>({user:randomUUID(),sid:randomUUID()}))
 for(const {user,sid} of clients){
   await pool`insert into auth.users(id,email,raw_user_meta_data) values(${user},${user+'@example.invalid'},'{"name":"Sample"}')`
   await pool`insert into auth.sessions(id,user_id) values(${sid},${user})`
   await pool`insert into public.listings(owner,category,problems,area,city,district)
     select ${user},'klima',array['Demo'],'Demo','Mersin','Mezitli' from generate_series(1,30)`
   await pool`insert into public.support_requests(user_id,subject,message) select ${user},'Sample','Synthetic record' from generate_series(1,55)`
 }
 const duration=process.argv.includes('--short')?10000:900000
 const start=performance.now()
 do{
  const cycle=performance.now()
  await Promise.all(clients.map(async({user,sid})=>{
    const t=performance.now()
    try{
     await pool.begin(async tx=>{
      await tx.unsafe("set local statement_timeout='4s'; set local role authenticated").simple()
      await tx`select set_config('request.jwt.claim.sub',${user},true), set_config('request.jwt.claims',${JSON.stringify({sub:user,session_id:sid})},true)`
      const jobs=await tx`select id,owner,category,created_at from public.listings where owner=${user} order by created_at desc,id desc limit 30`
      const support=await tx`select id,user_id,subject,status from public.support_requests where user_id=${user} order by created_at desc,id desc limit 51`
      assert(jobs.length===30&&support.length===51&&jobs.every(r=>r.owner===user)&&support.every(r=>r.user_id===user))
      bytes+=Buffer.byteLength(JSON.stringify([jobs,support]))
     })
    }catch(e){if(e.code==='ERR_ASSERTION')throw e;if(!errors)console.error(e.code||e.name);errors++}
    samples.push(performance.now()-t)
  }))
  await pause(Math.max(0,Math.min(5000-(performance.now()-cycle),duration-(performance.now()-start))))
 }while(performance.now()-start<duration)
 const p95=samples.sort((a,b)=>a-b)[Math.ceil(samples.length*0.95)-1]
 console.log(JSON.stringify({engine:server.server_version,users:clients.length,seconds:Math.round((performance.now()-start)/1000),cycles:samples.length,bytes,p95,errors}))
 assert(p95<2000&&errors/samples.length<0.01)
}finally{
 if(pool){await pool.end({timeout:2});await control.unsafe('drop database '+database)}
 await control.end()
}
