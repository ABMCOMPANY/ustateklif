import {PGlite} from '@electric-sql/pglite'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setup,customer} from './finance.mjs'

const source=new PGlite()
const inventory=async db=>{
 const tables=['public.payment_transactions','public.payment_events','finance_internal.journal',
   'public.listing_payment_choices','storage.objects','auth.users']
 const snapshot={}
 for(const table of tables){
  const {rows}=await db.query('select to_jsonb(t)::text as value from '+table+' t order by value')
  assert.ok(rows.length,table)
  snapshot[table]=rows
 }
 return snapshot
}
let restored
try{
 const run=path=>source.exec(readFileSync(path,'utf8'))
 await run('qa/bootstrap.sql')
 for(const f of readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort())await run('supabase/migrations/'+f)
 await run('qa/users.sql')
 await source.exec(setup+'commit;')
 await source.query("insert into storage.objects(bucket_id,name,owner) values ('listing-photos','synthetic/photo.png',$1)",[customer])
 const before=await inventory(source)
 const backup=await source.dumpDataDir()
 await source.exec("delete from storage.objects where name='synthetic/photo.png'")
 assert.notDeepEqual((await source.query('select * from storage.objects')).rows.length,before['storage.objects'].length)
 const start=performance.now()
 restored=new PGlite({loadDataDir:backup})
 await restored.waitReady
 assert.deepEqual(await inventory(restored),before)
 const alarms=async()=> (await restored.query('select * from finance_internal.reconciliation_errors')).rows
 assert.deepEqual(await alarms(),[])
 await restored.exec("begin; update public.listing_payment_choices set customer_cash_confirmed_at=now() where method='cash';")
 assert.ok((await alarms()).length>0)
 await restored.exec('rollback')
 assert.deepEqual(await alarms(),[])
 assert.deepEqual(await inventory(restored),before)
 console.log('PASS local snapshot, metadata, reconciliation and rollback (ms)',Math.round(performance.now()-start))
}finally{
 await restored?.close()
 await source.close()
}
