import {PGlite} from '@electric-sql/pglite'
import {checks} from './finance.mjs'
import {readFileSync,readdirSync} from 'node:fs'
const db=new PGlite()
let file,sql
async function run(path){
 file=path;sql=readFileSync(path,'utf8');await db.exec(sql)
}
try{
 console.log((await db.query('show server_version')).rows)
 await run('qa/bootstrap.sql')
 const files=readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort()
 for(const name of files)await run('supabase/migrations/'+name)
 console.log('PASS migrations',files.length)
 await run('qa/users.sql')
 for(const test of readdirSync('tests').filter(x=>x.endsWith('.sql'))){
 try{await run('tests/'+test);console.log('PASS',test)}
 catch(e){console.error('FAIL',test,e.message,e.where?.slice(-300));process.exitCode=1;await db.exec('rollback')}
 }
 file='finance';sql=checks;await db.exec(sql);console.log('PASS finance')
}catch(e){console.error(file,e.message,e.where,sql?.slice(Math.max(0,e.position-60),Number(e.position)+100));process.exitCode=1}
finally{await db.close()}
