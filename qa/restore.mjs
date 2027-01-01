import {PGlite} from '@electric-sql/pglite'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdtempSync,writeFileSync,copyFileSync,unlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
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
// Exercise object bytes separately from SQL metadata. No remote bucket credentials.
const dir=mkdtempSync(join(tmpdir(),'tamisim-restore-'))
const object=join(dir,'photo.png'),archive=join(dir,'backup.png')
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const received=[]
const listener=createServer(async(req,res)=>{
 let body=''
 for await(const chunk of req)body+=chunk
 received.push(JSON.parse(body))
 res.writeHead(204).end()
})
let restored
try{
 const run=path=>source.exec(readFileSync(path,'utf8'))
 await run('qa/bootstrap.sql')
 for(const f of readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort())await run('supabase/migrations/'+f)
 await run('qa/users.sql')
 await source.exec(setup+'commit;')
 await source.query("insert into storage.objects(bucket_id,name,owner) values ('listing-photos','synthetic/photo.png',$1)",[customer])
 writeFileSync(object,readFileSync('icon-192.png'))
 const original=digest(object)
 copyFileSync(object,archive)
 await source.query("update storage.objects set metadata=jsonb_build_object('sha256',$1::text) where name='synthetic/photo.png'",[original])
 const before=await inventory(source)
 const backup=await source.dumpDataDir()
 unlinkSync(object)
 const started=performance.now()
 await source.exec("delete from storage.objects where name='synthetic/photo.png'")
 assert.notDeepEqual((await source.query('select * from storage.objects')).rows.length,before['storage.objects'].length)
 restored=new PGlite({loadDataDir:backup})
 await restored.waitReady
 assert.deepEqual(await inventory(restored),before)
 copyFileSync(archive,object)
 const {rows:[record]}=await restored.query("select metadata->>'sha256' as expected from storage.objects where name='synthetic/photo.png'")
 assert.equal(record.expected,original)
 assert.equal(digest(object),record.expected)
 console.log('Local recovery elapsed ms',Math.ceil(performance.now()-started))
 listener.listen(0,'127.0.0.1')
 await once(listener,'listening')
 const alarms=async()=> (await restored.query('select * from finance_internal.reconciliation_errors')).rows
 assert.deepEqual(await alarms(),[])
 await restored.exec("begin; update public.listing_payment_choices set customer_cash_confirmed_at=now() where method='cash';")
 const count=(await alarms()).length
 assert.ok(count>0)
 const result=await fetch('http://127.0.0.1:'+listener.address().port,{method:'POST',body:JSON.stringify({event:'reconciliation',count})})
 assert.equal(result.status,204)
 assert.deepEqual(received,[{event:'reconciliation',count}])
 await restored.exec('rollback')
 assert.deepEqual(await alarms(),[])
 assert.deepEqual(await inventory(restored),before)
 console.log('PASS local snapshot, metadata, reconciliation and rollback')
}finally{
 listener.close()
 rmSync(dir,{recursive:true,force:true})
 await restored?.close()
 await source.close()
}
