// Dedicated local test cluster only. No application or Supabase configuration is read.
import postgres from 'postgres'
import {execFileSync} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {readFileSync,readdirSync,writeFileSync,mkdtempSync,rmSync,copyFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setup,financeFixture,checks,customer,expert,due} from './finance.mjs'
const password=process.env.NEX_LOCAL_TEST_PASSWORD
assert(password,'NEX_LOCAL_TEST_PASSWORD is required')
const dbName='nex_test_'+randomUUID().replaceAll('-','')
const connect=database=>postgres({host:'127.0.0.1',port:55439,user:'postgres',database,password,ssl:false,max:12,onnotice:()=>{},connect_timeout:4})
const control=connect('postgres')
let archive,db,restored,restoreCreated=false
const recovery=dbName+'_restore'
try{
 const [info]=await control`select current_setting('server_version') as version`
 console.log('PostgreSQL',info.version)
 assert.match(info.version,/^17\./)
 await control.unsafe('create database '+dbName)
 db=connect(dbName)
 const boot=await db.reserve()
 const run=s=>boot.unsafe(s).simple()
 const file=path=>readFileSync(path,'utf8')
 await run(file('qa/bootstrap.sql').replace(/^create role (\w+).*;$/gm,(s,role)=>"do $$begin if not exists(select from pg_roles where rolname='"+role+"') then "+s+" end if;end$$;"))
 for(const name of readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await run(file('supabase/migrations/'+name))
 const definition=async()=> (await boot.unsafe("select pg_get_functiondef('public.can_message_listing(bigint)'::regprocedure) as body"))[0].body
 const current=await definition()
 assert.match(current,/expert_security[.]can_read_quote/)
 await run(file('supabase/migrations/20260926234731_restore_message_policy_helper.sql'))
 assert.equal(await definition(),current)
 await run(file('qa/users.sql'))
 for(const name of readdirSync('tests').filter(x=>x.endsWith('.sql')))await run(file('tests/'+name))
 await run(checks)
 console.log('PASS SQL suites and finance rollback')
 await run(setup+'commit;')
 await run(financeFixture(2)+'commit;')
 boot.release()
 const jobs=await db`select id,listing_id from payment_transactions where status='cash_pending' and payable_amount=1533.87 order by listing_id`
 assert.equal(jobs.length,2)
 const workers=await Promise.all(Array.from({length:10},()=>db.reserve()))
 try{
 const ids=await Promise.all(workers.map(async (w,i)=>{
  await w`begin`
  await w`set local role authenticated`
  await w`select set_config('request.jwt.claim.sub',${i%2?customer:expert},true)`
  return (await w`select pg_backend_pid() as pid`)[0].pid
 }))
 assert.equal(new Set(ids).size,10)
 await Promise.all(workers.map(async (w,i)=>{
  await w`select public.confirm_cash_payment(${jobs[i<8?0:1].listing_id},${due})`
  await w`commit`
 }))
 }finally{await Promise.all(workers.map(async w=>{await w`rollback`;w.release()}))}
 for(const p of jobs){
 // Retry as the customer after an ambiguous response to an already committed operation.
 await db.begin(async tx=>{
  await tx`set local role authenticated`
  await tx`select set_config('request.jwt.claim.sub',${customer},true)`
  await tx`select public.confirm_cash_payment(${p.listing_id},${due})`
 })
 const [summary]=await db`select status,(select count(*)::int from finance_internal.journal where payment_id=p.id and kind in ('customer_cash','expert_cash','cash_complete')) as facts,
 (select count(*)::int from payment_events where payment_id=p.id and new_status='paid') as paid from payment_transactions p where id=${p.id}`
 assert.deepEqual({...summary},{status:'paid',facts:3,paid:1})
 assert.equal((await db`select * from finance_internal.reconciliation_errors`).length,0)
 console.log('PASS concurrent cash and replay',summary)
 }
 // Rehearse logical backup against the ephemeral CI database, never an app URL.
 if(process.env.GITHUB_ACTIONS==='true'){
  const container=process.env.NEX_PG_CONTAINER
  assert.match(container,/^[a-f0-9]{12,64}$/)
  const backupStart=performance.now()
  archive=mkdtempSync(join(tmpdir(),'nex-recovery-'))
  const asset=join(archive,'asset.png'),target=join(archive,'restored.png')
  const sha=data=>createHash('sha256').update(data).digest('hex')
  const object=readFileSync('icon-192.png')
  await db`insert into storage.objects(bucket_id,name,owner_id,metadata)
    values('listing-photos','synthetic/icon.png',${customer},${db.json({sha256:sha(object)})})`
  writeFileSync(asset,object,{mode:0o600})
  const dump=execFileSync('docker',['exec',container,'pg_dump','-U','postgres','-Fc',dbName],{timeout:45000,maxBuffer:64*1024*1024})
  const started=performance.now()
  await control.unsafe('create database '+recovery)
  restoreCreated=true
  execFileSync('docker',['exec','-i',container,'pg_restore','-U','postgres','--exit-on-error','-d',recovery],{timeout:45000,input:dump})
  restored=connect(recovery)
  for(const relation of ['public.payment_transactions','finance_internal.journal','public.job_agreement_snapshots','public.listing_appointments','pg_policies','storage.buckets','storage.objects',
    "(select grantor,grantee,table_schema,table_name,privilege_type,is_grantable from information_schema.role_table_grants where table_schema in ('public','expert_security','storage','finance_internal'))",
    "(select grantor,grantee,routine_schema,routine_name,pg_get_function_identity_arguments(p.oid) as args,privilege_type,is_grantable from information_schema.role_routine_grants g join pg_proc p on g.specific_name=p.proname||'_'||p.oid::text where routine_schema in ('public','expert_security','storage','finance_internal'))"]){
   const query='select to_jsonb(t)::text payload from '+relation+' t order by 1'
   const original=await db.unsafe(query)
   assert(original.length)
   assert.equal(sha(JSON.stringify(await restored.unsafe(query))),sha(JSON.stringify(original)),relation)
  }
  assert.equal((await restored.unsafe('select * from finance_internal.reconciliation_errors')).length,0)
  const [{expected}]=await restored.unsafe("select metadata->>'sha256' as expected from storage.objects where name='synthetic/icon.png'")
  copyFileSync(asset,target)
  const verify=bytes=>{if(sha(bytes)!==expected)throw Error('Object integrity alert')}
  verify(readFileSync(target))
  assert.throws(()=>verify(object.subarray(1)),/Object integrity alert/)
  const elapsed=Math.ceil(performance.now()-started)
  console.log(JSON.stringify({scope:'local PostgreSQL and file replica',backupMs:Math.ceil(started-backupStart),restoreMs:elapsed,objects:1}))
  assert(elapsed<4*60*60*1000)
  console.log('PASS PostgreSQL restore, policies, grants, object and reconciliation')
 }
} catch(e){console.error(e.message,e.where);process.exitCode=1}
finally{
 if(archive)rmSync(archive,{recursive:true,force:true})
 if(restored)await restored.end({timeout:2})
 if(restoreCreated)await control.unsafe('drop database '+recovery)
 if(db){await db.end({timeout:2});await control.unsafe('drop database '+dbName)}
 await control.end()
}
