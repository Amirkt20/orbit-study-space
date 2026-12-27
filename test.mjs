import assert from 'node:assert/strict';
import { readFileSync as file } from 'node:fs';
import { serve } from './dist/server/index.js';
import { database } from './server/sqlite.mjs';
function log(msg) {
  console.log('PASS  ' + msg);
}
const read = (f) => file(f, 'utf8');
const lib = new Function(
  read('web/core.js') +
    '\n' +
    read('web/features/videos.js') +
    '\nreturn {newState,transition,elapsed,overlap,scoreRows,findVideos,lessons};'
)();
const { newState, transition, elapsed, scoreRows, findVideos } = lib;
let s = newState();
s.plan.settings = { ...s.plan.settings, mins: [1, 1, 2], after: 2 };
s.timer.limit = 60000;
const step = (type, time, more = {}) => {
  const result = transition(s, { type, ...more }, time);
  s = result.state;
  return result;
};
step('start', 1000);
step('pause', 21000);
assert.equal(elapsed(s.timer, 48000), 20000);
step('start', 65000);
assert.equal(step('tick', 104999).record, null);
const completed = step('tick', 105100);
assert.equal(completed.record.dur, 60000);
assert.equal(s.timer.since, 105000);
assert.equal(s.timer.mode, 1);
assert.equal(step('tick', 165000).event, 'rested');
assert.equal(s.timer.mode, 0);
step('start', 170000);
assert.equal(step('tick', 230000).event, 'focused');
assert.equal(s.timer.mode, 2);
assert.equal(s.timer.limit, 120000);
assert.equal(step('tick', 455000).record, null);
assert.equal(s.timer.mode, 0);
step('start', 460000);
assert.equal(step('tick', 800000).event, 'both');
assert.equal(s.timer.mode, 0);
step('start', 1000001);
assert.equal(step('finish', 1002801).record.dur, 2800);
step('start', 1010000);
assert.equal(step('reset', 1015000).record, null);
log('Start, pause, resume, short/long breaks, sleeping tab, early finish and reset');
assert.equal(lib.lessons.length, 85);
for (const [id, title, keywords] of lib.lessons)
  assert.ok(/^[A-Za-z0-9_-]{11}$/.test(id) && title && keywords);
assert.equal(findVideos('Linear algebra', '', 'Matrix multiplication')[0].id, 'XkY2DOUCWMU');
assert.equal(findVideos('Machine learning', '', 'K-means')[0].id, '4b5d3muPQmA');
assert.equal(findVideos('Event based vision', '', 'Optical flow')[0].id, '5AUypv5BNbI');
assert.equal(findVideos('Unknown course', '', 'Unrelated assignment').length, 0);
log('85 video IDs, course matching, lecture priority and search fallback');

const storage = () => {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key: (n) => [...map.keys()][n],
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
};
const disk = storage(),
  tmp = storage();
const offline = new Function(
  'SERVER',
  'localStorage',
  'sessionStorage',
  read('web/core.js') +
    '\n' +
    read('web/store.js') +
    '\nreturn {guest,loadUser,enter,leave,updateDoc,scores};'
)(false, disk, tmp);
const password = crypto.randomUUID();
const originalNow = Date.now;
let time = Date.UTC(2026, 1, 28, 23, 59, 45);
Date.now = () => time;
let profile = await offline.enter(true, 'first', password, offline.guest().state.plan);
profile = (await offline.updateDoc(profile, { type: 'start' })).next;
time += 15000;
profile = (await offline.updateDoc(profile, { type: 'finish' })).next;
assert.equal(profile.history.length, 1);
assert.equal((await offline.loadUser()).history[0].dur, 15000);
await offline.leave();
assert.equal((await offline.loadUser()).history.length, 0);
await assert.rejects(offline.enter(false, 'first', 'wrongPassword'));
const second = await offline.enter(true, 'second', password, offline.guest().state.plan);
assert.equal(second.history.length, 0);
await offline.leave();
assert.equal((await offline.enter(false, 'FIRST', password)).history.length, 1);
assert.equal((await offline.scores(time - 30000, time)).rows[0].dur, 15000);
assert.ok(!disk.getItem('orbit.v3.file.profile.first').includes('General study'));
log('Standalone account creation, private plans, isolation, local leaderboard and re-login');

const env = { DB: database() };
const origin = 'https://orbit.test';
async function req(path, body = {}, cookie = '', clientId = 'studio', local = false, expected = 200) {
  const res = await serve(
    new Request(origin + '/api/' + path, {
      method: 'POST',
      headers: {
        'oai-authenticated-user-id': clientId,
        'x-orbit': '1',
        origin,
        cookie,
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    }),
    env,
    local
  );
  const json = await res.json();
  assert.equal(res.status, expected, path + ' ' + JSON.stringify(json).slice(0, 200));
  return { ...json, cookie: res.headers.get('set-cookie')?.split(';')[0] || cookie };
}
const page = await serve(new Request(origin + '/'), env, true);
assert.equal(page.status, 200);
const content = await page.text();
assert.ok(content.includes('const SERVER=true') && content.length < 200000);
const lake = content.match(/\/media\/lake-[0-9a-f]{12}\.webp/)[0];
const response = await serve(new Request(origin + lake), env, true);
assert.equal(response.headers.get('content-type'), 'image/webp');
assert.deepEqual(Buffer.from(await response.arrayBuffer()), file('assets/lake.webp'));
log('Server HTML is separate from fingerprinted scene images and loads them on demand');
const fileHTML = read('dist/Orbit.html');
assert.ok(fileHTML.includes('const SERVER=false'));
for (const k of [
  'abyss',
  'dunes',
  'hearth',
  'meadow',
  'lanterns',
  'courtyard',
  'orbit',
  'rail',
  'summit',
  'cascade',
  'lake',
  'snow',
  'forest',
  'sakura',
  'library',
  'balloons',
  'northern',
  'coast',
  'rain',
])
  assert.ok(fileHTML.includes('"' + k + '":"data:image/webp;base64,'));
log('Both standalone and server editions packaged with embedded landscapes');
const userA = { name: 'orbitA', password },
  userB = { name: 'orbitB', password };
const alpha = await req('register', userA);
const beta = await req('register', userB);
await req('register', userA, '', 'studio', false, 409);
await req('login', { ...userA, password: 'wrongPassword' }, '', 'studio', false, 401);
await req('login', userA, '', 'stranger', false, 401);
assert.equal((await req('current', {}, alpha.cookie, 'stranger')).name, '');
await req('current', {}, alpha.cookie, '', false, 401);
await req(
  'act',
  { action: { type: 'start' }, revision: 0, name: 'other' },
  alpha.cookie,
  'studio',
  false,
  409
);
log('Server registration, duplicate names, invalid login, host identity and session checks');
const act = (user, type, value = {}) =>
  req(
    'act',
    { name: user.name, revision: user.revision, action: { type, ...value } },
    user.cookie
  ).then((result) => Object.assign(user, result));
const p = alpha.state.plan;
p.courses.push({ id: 'c1', title: 'Math', desc: 'Exam review', color: '#91bbff' });
p.tasks.push({ id: 't1', title: 'Lecture 1', course: 'c1', date: '2026-03-01', time: '14:30' });
p.selected = 'c1';
p.task = 't1';
await act(alpha, 'plan', { plan: p });
assert.equal((await req('current', {}, alpha.cookie)).state.plan.tasks[0].time, '14:30');
assert.equal((await req('current', {}, beta.cookie)).state.plan.tasks.length, 0);
const stale = alpha.revision;
time = Date.UTC(2026, 2, 1, 22, 59, 50);
const originTime = time;
await act(alpha, 'start');
await req(
  'act',
  { name: 'orbitA', revision: stale, action: { type: 'finish' } },
  alpha.cookie,
  'studio',
  false,
  409
);
time += 30000;
await act(alpha, 'pause');
time += 100000;
await act(alpha, 'start');
time += 36000;
await act(alpha, 'finish');
assert.equal(alpha.record.dur, 66000);
assert.equal(alpha.record.taskName, 'Lecture 1');
assert.equal(alpha.record.subject, 'Math');
p.tasks = [];
p.task = '';
await act(alpha, 'plan', { plan: p });
assert.equal((await req('current', {}, alpha.cookie)).state.plan.tasks.length, 0);
await act(beta, 'start');
time += 15000;
await act(beta, 'finish');
log('Course and task persistence, scheduling, account boundaries and revision conflicts');
const rows = [];
for (const u of [alpha, beta]) {
  const account = await req('current', {}, u.cookie);
  rows.push(...account.history.map((r) => ({ name: u.name, spans: r.spans })));
}
for (const [from, to] of [
  [originTime, originTime + 10000],
  [originTime + 10000, originTime + 86410000],
  [originTime + 31223, originTime + 160400],
  [Date.UTC(2026, 2, 1), Date.UTC(2026, 2, 2)],
  [Date.UTC(2026, 1, 1), Date.UTC(2026, 3, 1)],
  [Date.UTC(2026, 0, 1), Date.UTC(2027, 0, 1)],
]) {
  const reply = await req('scores', { from, to }, beta.cookie);
  assert.deepEqual(
    reply.rows.map(({ name, dur }) => ({ name, dur })),
    scoreRows(rows, from, to)
  );
}
for (let j = 0; j < 25; j++) {
  const id = 'extra' + j;
  env.DB.prepare(
    'INSERT INTO profiles(id,username,handle,owner,salt,verifier,state,stamp) VALUES(?,?,?,?,?,?,?,?)'
  )
    .bind(id, id, id, 'owner', 'salt', 'none', '{}', id)
    .run();
  env.DB.prepare('INSERT INTO focus_days(day_ms,actor,ms) VALUES(?,?,?)')
    .bind(Date.UTC(2026, 2, 1), id, 1000 + j)
    .run();
}
let data = await req('scores', { from: Date.UTC(2026, 2, 1), to: Date.UTC(2026, 2, 2) }, beta.cookie);
assert.equal(data.more, true);
assert.equal(data.rows.length, 25);
data = await req(
  'scores',
  { from: Date.UTC(2026, 2, 1), to: Date.UTC(2026, 2, 2), page: 1 },
  beta.cookie
);
assert.equal(data.rows.length, 2);
assert.equal(data.rows[0].position, 26);
log(
  'Verified SQL totals against exact segment overlaps across local midnight and all date ranges, plus pagination'
);
await req('logout', {}, alpha.cookie);
assert.equal((await req('current', {}, alpha.cookie)).name, '');
assert.equal((await req('login', userA)).history[0].dur, 66000);
const local = await req('register', { name: 'localA', password }, '', '', true);
assert.equal((await req('current', {}, local.cookie, '', true)).name, 'localA');
log('Server logout, persistent history and local Node adapter');
env.DB.close();
Date.now = originalNow;
await import('./tests/interaction.mjs');
