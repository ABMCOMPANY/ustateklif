import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
import {financeFixture,customer,expert,due} from './finance.mjs'

const target='20261230001900_finance_integrity.sql'
const dir='supabase/migrations/'
const files=readdirSync(dir).filter(name=>name.endsWith('.sql')).sort()
const boundary=files.indexOf(target)
assert(boundary>0,'Missing finance upgrade boundary')
const db=process.argv.includes('--native')?await (await import('./native-upgrade.mjs')).nativeUpgrade():new PGlite()
const run=path=>db.exec(readFileSync(path,'utf8'))
const rows=async sql=>(await db.query(sql)).rows

// Compare complete rows as text to preserve decimal and timestamp precision.
async function history(){
 const result={}
 for(const table of ['payment_transactions','listing_payment_choices','payment_events','payment_attempts']){
  result[table]=await rows(`select to_jsonb(t)::text as record from public.${table} t order by record`)
  assert(result[table].length>0,table+' fixture missing')
 }
 return result
}

async function seed(index,actors){
 // Each lifecycle has its own promotion and idempotency keys.
 await db.exec(financeFixture(index,index===1))
 const [{listing_id:id}]=await rows('select listing_id from _s6_ids')
 for(const actor of actors){
  await db.exec(`select set_config('request.jwt.claim.sub','${actor}',true);
   select public.confirm_cash_payment(${id});`)
 }
 await db.exec('commit')
 return id
}

try{
 await run('qa/bootstrap.sql')
 for(const name of files.slice(0,boundary))await run(dir+name)
 await run('qa/users.sql')
 await db.exec("insert into public.partners(name,slug,commission_percent) values ('Synthetic','nex019b',12.50)")
 const pending=await seed(1,[])
 assert.deepEqual(await rows(`select (gross_amount*100)::int gross,(discount_amount*100)::int discount,
    (payable_amount*100)::int due,(platform_commission_amount*100)::int commission
    from public.payment_transactions where listing_id=${pending} and commission_percent=12.50`),
   [{gross:175000,discount:21613,due:153387,commission:19173}])
 const partial=await seed(2,[customer])
 const paid=await seed(3,[customer,expert])
 const expertOnly=await seed(4,[expert])
 await db.exec(`insert into public.payment_attempts(payment_id,customer_id,amount,status)
  select id,customer_id,provider_amount,'failed' from public.payment_transactions
  where method='card' and provider_amount>0 and status='pending_provider'`)
 const states=await rows(`select p.status,c.customer_cash_confirmed_at is not null as customer,
  c.pro_cash_confirmed_at is not null as expert,c.cash_confirmed_at is not null as closed
  from public.payment_transactions p join public.listing_payment_choices c using(listing_id)
  where p.listing_id in (${pending},${partial},${paid},${expertOnly}) and p.cash_amount*100=${due}
  order by p.listing_id`)
 assert.deepEqual(states,[
  {status:'cash_pending',customer:false,expert:false,closed:false},
  {status:'cash_pending',customer:true,expert:false,closed:false},
  {status:'paid',customer:true,expert:true,closed:true},
  {status:'cash_pending',customer:false,expert:true,closed:false}
 ])
 const badDiscount=await seed(5,[])
 const badGross=await seed(6,[])
 await db.exec(`update public.partners set commission_percent=30 where slug='nex019b';
   update public.payment_transactions set discount_amount=100,payable_amount=1650,cash_amount=1650
    where listing_id=${badDiscount};
   update public.payment_transactions set gross_amount=1800,payable_amount=1583.87,cash_amount=1583.87
    where listing_id=${badGross};`)
 const inconsistent=[badDiscount,badGross].map(listing_id=>({listing_id}))
 const before=await history()
 await run(dir+target)
 assert.deepEqual(await history(),before,'Historical rows changed during upgrade')
 const openings=await rows(`select p.id from public.payment_transactions p
  left join finance_internal.journal j on j.payment_id=p.id
  where (j.kind,j.actor,j.gross_kurus,j.discount_kurus,j.due_kurus,j.cash_kurus,
         j.provider_kurus,j.commission_kurus,j.rate,j.payment_status)
  is distinct from ('opening'::text,null::uuid,p.gross_amount*100,p.discount_amount*100,
         p.payable_amount*100,p.cash_amount*100,p.provider_amount*100,
         p.platform_commission_amount*100,p.commission_percent,p.status)`)
 assert.deepEqual(openings,[],'Missing or incorrect opening')
 const journal=()=>rows('select * from finance_internal.journal order by seq')
 const initial=await journal()
 assert.equal(initial.length,before.payment_transactions.length,'Extra journal entries')
 const errors=()=>rows('select listing_id from finance_internal.reconciliation_errors order by listing_id')
 assert.deepEqual(await errors(),[{listing_id:paid},...inconsistent])
 assert.deepEqual(await rows(`select rate::text,commission_kurus::int as amount
  from finance_internal.journal j join public.payment_transactions t on j.payment_id=t.id
  where t.listing_id=${pending}`),[{rate:'12.50',amount:19173}])

 await run(dir+'20261231001900_reconcile_partial_cash.sql')
 const review=[partial,paid,expertOnly,badDiscount,badGross].map(listing_id=>({listing_id}))
 assert.deepEqual(await errors(),review)

 for(const name of files.filter(n=>n>'20261231001900_reconcile_partial_cash.sql'))await run(dir+name)
 const flags=actor=>db.transaction(async tx=>{
   await tx.exec(`set local role authenticated;select set_config('request.jwt.claim.sub','${actor}',true)`)
   return (await tx.query(`select * from public.cash_review_state(array[${pending},${partial},${paid},${expertOnly}]::bigint[]) order by listing_id`)).rows
 })
 const expected=[pending,partial,paid,expertOnly].map(listing_id=>({listing_id,needs_review:listing_id!==pending}))
 for(const actor of [customer,expert])assert.deepEqual(await flags(actor),expected)
 assert.deepEqual(await flags('2d79e6e0-0ce6-4fed-abf1-e156d2bd2a5b'),[])

 async function confirm(id,actor){
  return db.transaction(async tx=>{
   await tx.exec(`set local role authenticated;
    select set_config('request.jwt.claim.sub','${actor}',true);`)
   await tx.query('select public.confirm_cash_payment($1,$2)',[id,due])
  })
 }
 for(const id of [partial,paid,expertOnly]){
  for(const actor of [customer,expert]){
   await assert.rejects(confirm(id,actor),{code:'PT409',message:/inceleme/})
  }
 }
 assert.deepEqual(await history(),before)
 assert.deepEqual(await journal(),initial)
 await confirm(pending,customer)
 assert.deepEqual(await flags(expert),expected)
 assert.deepEqual(await errors(),review)
 await confirm(pending,expert)
 await confirm(pending,expert)
 assert.deepEqual(await rows(`select p.status,j.kind from finance_internal.journal j
  join public.payment_transactions p on p.id=j.payment_id
  where p.listing_id=${pending} order by j.seq`),
  ['opening','customer_cash','expert_cash','cash_complete'].map(kind=>({status:'paid',kind})))
 assert.deepEqual(await errors(),review)
 assert.deepEqual(await flags(customer),expected)
 console.log('PASS NEX-019B/C finance upgrade',boundary,'prior migrations,',initial.length,'openings')
}catch(error){
 console.error('FAIL NEX-019B/C',error.message,error.where,error.detail)
 process.exitCode=1
}finally{
 await db.close()
}
