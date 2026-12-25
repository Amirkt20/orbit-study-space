/* Run the actual command handlers against a minimal, offline UI adapter.
   This exercises state and rendered content. It does not simulate browser layout. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync('dist/Orbit.html', 'utf8');
const env = html.split('<script>')[1].split('</script>')[0];
const elements = new Map();
const no = () => {};
const gradient = { addColorStop: no };
const context = new Proxy(
  { createLinearGradient: () => gradient, createRadialGradient: () => gradient },
  { get: (ob, k) => ob[k] ?? no }
);
const canvas = () => ({
  width: 0,
  height: 0,
  getContext: () => context,
  toDataURL: () => 'data:image/jpeg;base64,abc',
});
function field(id) {
  if (!elements.has(id)) {
    const attributes = {};
    const set = new Set();
    elements.set(id, {
      dataset: {},
      open: false,
      style: { setProperty: no },
      setAttribute: (a, v) => (attributes[a] = v),
      focus: no,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
      classList: {
        add: (k) => set.add(k),
        remove: (k) => set.delete(k),
        contains: (k) => set.has(k),
        toggle(k, v) {
          if (v) set.add(k);
          else set.delete(k);
        },
      },
      replaceChildren() {
        this.innerHTML = '';
      },
      textContent: '',
      innerHTML: '',
      addEventListener: no,
      ...canvas(),
      getAttribute: (a) => attributes[a],
    });
  }
  return elements.get(id);
}
const document = {
  querySelector: (s) => (s === '#latest' ? null : field(s)),
  querySelectorAll: (s) => (s === '.modes button' ? [0, 1, 2].map(field) : []),
  hidden: false,
  createElement: () => canvas(),
  documentElement: field('html'),
  body: field('body'),
  addEventListener: no,
};
const mem = () => {
  const m = new Map();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i],
    setItem: (k, v) => m.set(k, v),
    getItem: (k) => m.get(k) ?? null,
    removeItem: (k) => m.delete(k),
  };
};
const mocks = {
  document,
  window: {},
  navigator: {},
  crypto,
  Audio: class {
    play() {
      return Promise.resolve();
    }
    pause() {}
    load() {}
    removeAttribute() {}
  },
  innerWidth: 1350,
  innerHeight: 810,
  devicePixelRatio: 1,
  getComputedStyle: () => ({ backgroundPosition: '60% 50%' }),
  matchMedia: () => ({ matches: false }),
  addEventListener: no,
  setInterval: no,
  clearTimeout: no,
  setTimeout: no,
  requestAnimationFrame: no,
  cancelAnimationFrame: no,
  localStorage: mem(),
  sessionStorage: mem(),
};
const code = env
  .replace(
    'boot().catch(report);',
    'return boot().then(()=>({actions,forms,scene,plan,clock,doc:()=>doc,refreshQuote,quote:()=>quoteIndex,SCENES}));'
  )
  .replace('(()=>{', 'return (()=>{');
const app = await new Function(...Object.keys(mocks), code)(...Object.values(mocks));
const { actions: a, forms: f, clock, plan } = app;
const inside = () => field('#inside').innerHTML;
assert.equal(field('#mm').textContent, '25');
assert.ok(field('#start').innerHTML.includes('Start focus'));
assert.equal(Object.keys(app.SCENES).length, 10);
for (const [id, scene] of Object.entries(app.SCENES)) {
  a.scenes();
  assert.ok(inside().includes(scene.title));
  a.scene(id);
  assert.equal(app.scene.current, id);
}
a.scene('lake');
a.sounds();
assert.match(inside(), /Gymnopédie/);
a.dismiss();
for (const name of ['courses', 'planner', 'settings', 'account', 'register', 'tasks', 'insights']) {
  a[name]();
  assert.ok(inside().length > 90);
  assert.doesNotMatch(inside(), /undefined/);
  a.dismiss();
}
a.courses();
a.newCourse();
await f.courseForm({
  title: 'Computer vision',
  id: '',
  color: '#91bbff',
  desc: 'lecture <script>1</script>',
});
assert.ok(inside().includes('&lt;script&gt;1'));
assert.ok(!inside().includes('<script>'));
assert.ok(inside().includes('youtube.com/watch'));
const c = plan().courses[0].id;
a.newTask();
await f.taskForm({ title: 'Optical flow', course: c, id: '', date: '2027-01-03', time: '13:10' });
assert.equal(plan().tasks.length, 1);
const id = plan().tasks[0].id;
a.planner();
a.chooseDay('2027-01-03');
assert.match(inside(), /Optical flow/);
a.tasks();
await a.done(id, { closest: () => field('taskrow') });
assert.equal(plan().tasks.length, 0);
await a.undo();
assert.equal(plan().tasks.length, 1);
a.settings();
await f.settingsForm({ m0: 45, m1: 8, m2: 21, goal: 150, after: 3, quotes: 'on', chime: 'on' });
assert.equal(clock().limit, 2700000);
const before = Date.now;
let time = Date.now();
Date.now = () => time;
await a.focusTask(id);
assert.equal(clock().taskName, 'Optical flow');
time += 900100;
app.refreshQuote();
assert.equal(app.quote(), 1);
await a.toggle();
assert.equal(clock().since, null);
time += 300000;
await a.toggle();
time += 2000;
await a.saveFocus();
assert.equal(app.doc().history[0].dur, 902100);
await a.period('3');
assert.match(field('#ranking').innerHTML, /fresh start/);
Date.now = before;
console.log(
  'PASS  Ten scene initializers, panels, task creation and undo, course video UI, focus controls, timer settings and quote interval'
);
