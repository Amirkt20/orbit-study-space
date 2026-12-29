import {readFileSync as file} from 'node:fs';
import {strict as assert} from 'node:assert';
import {database} from '../server/sqlite.mjs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/pages/_worker.js';
const fresh = new DatabaseSync(':memory:');
fresh.exec(file('dist/Orbit-Database.sql','utf8'));
assert.equal(fresh.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table'").get().n,5);
fresh.close();
const env = {DB:database()};
const origin='https://orbit-staging.pages.dev';
const health=()=>new Request(origin+'/api/health');
assert.equal((await worker.fetch(health(),{})).status,503);
assert.deepEqual(await (await worker.fetch(health(),env)).json(),{ready:true});
const now=Date.now;
let date=Date.UTC(2026,11,25,11,30);
Date.now=()=>date;
async function api(path,body,cookie='',status=200) {
  const req = new Request(origin+'/api/'+path,{method:'POST',
    headers:{origin,cookie,'content-type':'application/json','x-orbit':'1'},
    body: JSON.stringify(body)});
  const res = await worker.fetch(req,env);
  assert.equal(res.status,status,path);
  const c=res.headers.get('set-cookie');
  if (c) assert.ok(c.includes('HttpOnly')&&c.includes('Secure'));
  return {...await res.json(),cookie:c?.split(';')[0]||cookie};
}
const users=[];
for (const seconds of [60,80]) {
  const name='Sample'+seconds, password=crypto.randomUUID();
  const user=await api('register',{name,password});
  assert.equal((await api('current',{},user.cookie)).name,name);
  await api('act',{name,revision:0,action:{type:'start'}},user.cookie);
  date+=seconds*1000;
  await api('act',{name,revision:1,action:{type:'finish'}},user.cookie);
  await api('logout',{},user.cookie);
  assert.equal((await api('current',{},user.cookie)).name,'');
  const loggedIn=await api('login',{name,password});
  assert.equal(loggedIn.history.length,1);
  users.push(loggedIn);
}
const period={from:Date.UTC(2026,11,25),to:Date.UTC(2026,11,26)};
await api('scores',period,'',401);
for(const u of users) {
 const result=await api('scores',period,u.cookie);
 assert.deepEqual(result.rows.map(r=>[r.name,r.dur]),[['Sample80',80000],['Sample60',60000]]);
}
const u=users[0];
const deck=u.state.plan;
deck.cards=[{id:'one',front:'Test',back:'Answer',course:'',due:0,step:0}];
deck.exams=[{id:'two',title:'Final',date:'2027-01-02',course:''}];
await api('act',{name:u.name,revision:u.revision,action:{type:'plan',plan:deck}},u.cookie);
const after=(await api('current',{},u.cookie)).state.plan;
assert.deepEqual(after.cards,deck.cards);
assert.deepEqual(after.exams,deck.exams);
assert.equal((await api('current',{},users[1].cookie)).state.plan.cards.length,0);
Date.now=now;
env.DB.close();
const source=file('dist/pages/index.html','utf8');
assert.ok(source.includes('const SERVER=true'));
assert.ok(!source.includes('appgprj_'));
assert.equal([...source.matchAll(/\/media\/[a-z]+-\w{12}\.webp/g)].filter(m=>file('dist/pages'+m[0]).length>5000).length,60);
const demo=file('dist/pages/orbit-demo.mp4');
assert.equal(demo.toString('ascii', 4, 8), 'ftyp');
assert.deepEqual(demo,file('assets/orbit-demo.mp4'));
assert.ok(!source.includes('orbit-demo.mp4'));
console.log('PASS  Direct Pages login and ranking across two users, five tables, backend readiness, assets');
