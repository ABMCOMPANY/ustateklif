import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const files=readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort()
const versions=files.map(f=>f.split('_')[0])
const item=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
const data=Array.isArray(item)?item[0]?.inventory:item
assert.ok(Array.isArray(data?.versions)&&data.versions.length,'Missing migration history')
const applied=new Set(data.versions)
assert.ok(applied.size===data.versions.length&&data.versions.every(v=>versions.includes(v)),'Unexpected migration history')
const pending=versions.filter(v=>!applied.has(v))
const gaps=pending.filter(v=>v<[...applied].sort().at(-1))
assert.ok(!gaps.length,'Out-of-order migrations require isolated review: '+gaps.join(','))
assert.equal(data.rls_disabled,0)
assert.equal(data.private_buckets,2)
if(applied.has('20261212000100'))assert.equal(data.message_scope,'scoped')
if(applied.has('20260926234732'))assert.ok(['legacy','scoped'].includes(data.message_scope))
console.log('Pending migrations',pending)
if(process.argv.includes('--final'))assert.equal(pending.length,0)
