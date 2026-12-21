import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
const run = sql => db.exec(sql)
const id = n => '00000000-0000-4000-8000-00000000000'+n
await run(`create role authenticated; create role anon; create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;
grant usage on schema auth to authenticated;
insert into auth.users(id) values ('${id(1)}'),('${id(2)}'),('${id(3)}');`)
await run(readFileSync(new URL('../sql/01-registro.sql',import.meta.url),'utf8'))
const admin = readFileSync(new URL('../sql/amministratore.sql.example',import.meta.url),'utf8')
await assert.rejects(run(admin),/no rows/)
await db.query('update auth.users set email=$1,email_confirmed_at=now() where id=$2',[admin.match(/'([^']+@[^']+)'/)[1],id(1)])
await run(admin)
await run('set role anon')
await assert.rejects(run('select * from goats_rlcd'),/permission denied/)
const login = n => run(`reset role; set role authenticated; set app.uid='${id(n)}'`)
await login(1)
const issue = "select goats_issue('AA:BB:CC:DD:EE:FF') as result"
const {serial,code} = (await db.query(issue)).rows[0].result
assert.equal(serial,'GOATS-R42-000001')
await assert.rejects(run(issue),/duplicate key/)
await login(2)
await assert.rejects(run(issue),/riservato/)
await assert.rejects(run('select * from goats_private.codes'),/permission denied/)
const claim = (mac,key) => db.query('select goats_claim($1,$2,$3)',[serial,mac,key])
await assert.rejects(claim('AABBCCDDEEFF','wrong'),/non valida/)
await assert.rejects(claim('AABBCCDDEE00',code),/non valida/)
await claim('AABBCCDDEEFF',code)
const count = async () => (await db.query('select * from goats_events')).rows.length
assert.equal(await count(),2)
await login(3)
await assert.rejects(claim('AABBCCDDEEFF',code),/non valida/)
assert.equal(await count(),0)
await login(1)
assert.equal(await count(),2)
await run(`reset role;create schema vault;
create table vault.secrets(id uuid default gen_random_uuid(), decrypted_secret text);
create view vault.decrypted_secrets as select * from vault.secrets;
create function vault.create_secret(text) returns uuid language sql as $$insert into vault.secrets(decrypted_secret) values($1) returning id$$;
create function vault.update_secret(uuid,text) returns void language sql as $$update vault.secrets set decrypted_secret=$2 where id=$1$$;`)
await login(1)
const old=(await db.query(issue.replace('FF','EE'))).rows[0].result
await run('reset role')
const sql=readFileSync(new URL('../sql/02-vault.sql',import.meta.url),'utf8').replace(/create extension.*;/,'')
await run(sql);await run(sql)
await login(1)
const get=async(s,r=false)=>(await db.query('select goats_code($1,$2) c',[s,r])).rows[0].c
assert.equal(await get(old.serial),null)
await db.query("select goats_claim($1,'AABBCCDDEEEE',$2)",[old.serial,old.code])
const d=(await db.query(issue.replace('FF','DD'))).rows[0].result
assert.equal(await get(d.serial),d.code)
const fresh=await get(d.serial,true)
assert.notEqual(fresh,d.code)
await run("select goats_category('"+d.serial+"','BETA')")
await login(2)
await assert.rejects(get(d.serial),/riservato/)
await assert.rejects(get(d.serial,true),/riservato/)
const activate=x=>db.query("select goats_claim($1,'AABBCCDDEEDD',$2)",[d.serial,x])
await assert.rejects(activate(d.code),/non valida/)
await activate(fresh)
await assert.rejects(activate(fresh),/non valida/)
await assert.rejects(get(d.serial),/riservato/)
await login(1)
assert.equal(await get(d.serial),fresh)
await assert.rejects(get(d.serial,true),/registrato/)
await run('reset role')
const migration=readFileSync(new URL('../sql/03-modelli.sql',import.meta.url),'utf8')
await run(migration);await run(migration)
await login(1)
const query=async (expr,params=[])=>(await db.query('select '+expr+' as v',params)).rows[0].v
for(const [i,model] of ['G43','T42','R42'].entries()){
 const mac='AABBCCDDEF0'+i
 const email='admin@example.com'
 const item=await query('goats_issue_config($1,false,$2,$3)',[mac,email,model])
 assert(item.serial.startsWith('GOATS-'+model+'-'))
 const args=[item.serial,email]
 assert.equal((await query('goats_prepare_mail($1,$2,false)',args)).code,item.code)
 await assert.rejects(query('goats_prepare_mail($1,$2,false)',args),/60 secondi/)
 await run("reset role;set role anon")
 assert.equal(await query('goats_fw_allowed($1)',[mac]),false)
 await login(2)
 await assert.rejects(query('goats_contacts()'),/riservato/)
 await assert.rejects(query('goats_settings($1,true,$2)',args),/riservato/)
 await query('goats_claim($1,$2,$3)',[item.serial,mac,item.code])
 await login(1)
 await assert.rejects(query('goats_prepare_mail($1,$2,false)',args),/usato/)
 await query('goats_settings($1,true,$2)',args)
 assert.equal(await query('goats_fw_allowed($1)',[mac]),true)
}
await query("goats_settings($1,true,'test@example.org')",[d.serial])
assert.equal((await query("goats_prepare_mail($1,'test@example.org',true)",[d.serial])).code,null)
await run("reset role;update auth.users set email='owner@example.org' where id='"+id(2)+"'")
const v17=readFileSync(new URL('../sql/04-attivazioni.sql',import.meta.url),'utf8')
await run(v17);await run(v17)
await login(1)
assert.equal((await query('goats_activation_accounts()'))['GOATS-G43-000001'].email,'owner@example.org')
const mail=(s,used)=>query("goats_activation_mail($1,'delivery@example.org',$2)",[s,used])
for(const used of [true,false]){
 const item=await query("goats_issue_config($1,true,'delivery@example.org','T42')",[used?'AAABCDEFAB11':'AAABCDEFAB22'])
 await login(2)
 await assert.rejects(query('goats_activation_accounts()'),/riservato/)
 await assert.rejects(mail(item.serial,false),/riservato/)
 if(used)await query("goats_claim($1,'AAABCDEFAB11',$2)",[item.serial,item.code])
 await login(1)
 if(used)assert.equal((await query('goats_activation_accounts()'))[item.serial].historical,true)
 await assert.rejects(mail(item.serial,!used),/Stato/)
 const res=await mail(item.serial,used)
 assert.equal(res.code,item.code);assert.equal(res.used,used)
 await assert.rejects(mail(item.serial,used),/60 secondi/)
}
await run('reset role')
const v18=readFileSync(new URL('../sql/05-scollega.sql',import.meta.url),'utf8')
await run(v18);await run(v18)
await login(1)
const mac18='AABBCC112233'
const unit=await query("goats_issue_config($1,false,'delivery@example.org','G43')",[mac18])
const activate18=c=>query("goats_claim($1,$2,$3)",[unit.serial,mac18,c])
const unlink=(owner,event)=>query('goats_unlink($1,$2,$3)',[unit.serial,id(owner),event])
await login(2)
await activate18(unit.code)
const event=(await db.query("select id from goats_events where serial=$1 and event='Registrazione'",[unit.serial])).rows[0].id
await assert.rejects(unlink(2,event),/riservato/)
await login(1)
await assert.rejects(unlink(3,event),/cambiata/)
await assert.rejects(unlink(2,null),/cambiata/)
assert.equal(await unlink(2,event),true)
await assert.rejects(unlink(2,event),/cambiata/)
assert.ok(!(await query('goats_activation_accounts()'))[unit.serial])
assert.ok(!(await query('goats_contacts()'))?.[unit.serial])
const fresh18=await query('goats_code($1,false)',[unit.serial])
assert.notEqual(fresh18,unit.code)
await login(3)
await assert.rejects(activate18(unit.code),/non valida/)
await activate18(fresh18)
await login(1)
assert.ok((await query('goats_activation_accounts()'))[unit.serial])
assert.equal((await db.query('select firmware_enabled from goats_rlcd where serial=$1',[unit.serial])).rows[0].firmware_enabled,false)
console.log('SQL OK');await db.close()
