// Dedicated local PG17 only. A single reserved backend preserves temporary tables.
import postgres from 'postgres'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'

export async function nativeUpgrade(){
 const password=process.env.NEX_LOCAL_TEST_PASSWORD
 assert(password)
 const database='nex_upgrade_'+randomUUID().replaceAll('-','')
 const connect=name=>postgres({host:'127.0.0.1',port:55439,database:name,user:'postgres',
   password,ssl:false,connect_timeout:4,max:1,onnotice:()=>{}})
 const control=connect('postgres')
 let pool,sql,created=false
 async function close(){
  try{
   if(sql)sql.release()
   if(pool)await pool.end({timeout:2})
   if(created)await control.unsafe('drop database '+database)
  }finally{await control.end()}
 }
 try{
  const [info]=await control.unsafe('show server_version')
  assert.match(info.server_version,/^17[.]/)
  await control.unsafe('create database '+database)
  created=true
  pool=connect(database)
  sql=await pool.reserve()
  const conn={
   exec:statement=>sql.unsafe(statement.replace(/^create role (\w+).*;$/gm,(line,role)=>
     "do $$begin if not exists(select from pg_roles where rolname='"+role+"') then "+line+" end if;end$$;")).simple(),
   query:async(statement,params=[])=>({rows:[...await sql.unsafe(statement,params)]}),
   transaction:async fn=>{
    await sql.unsafe('begin')
    try{
     const result=await fn(conn)
     await sql.unsafe('commit')
     return result
    }catch(e){await sql.unsafe('rollback');throw e}
   },close
  }
  return conn
 }catch(e){await close();throw e}
}
