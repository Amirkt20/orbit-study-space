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
let audio;
const mocks = {
  document,
  window: {},
  navigator: {},
  crypto,
  Audio: class {
    constructor() {
      audio = this;
      this.supportsVorbis = true;
      this.ended = false;
    }
    canPlayType() {
      return this.supportsVorbis ? 'probably' : '';
    }
    play() {
      this.ended = false;
      if (this.holdNext) {
        this.holdNext = false;
        return new Promise((resolve) => {
          this.release = resolve;
        });
      }
      if (this.failNext) {
        this.failNext = false;
        return Promise.reject(Error('Unsupported format'));
      }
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
    'return boot().then(()=>({actions,forms,scene,plan,clock,doc:()=>doc,refreshQuote,quote:()=>quoteIndex,SCENES,IMAGES,tracks,playlist,player,collections}));'
  )
  .replace('(()=>{', 'return (()=>{');
const app = await new Function(...Object.keys(mocks), code)(...Object.values(mocks));
const { actions: a, forms: f, clock, plan } = app;
const inside = () => field('#inside').innerHTML;
assert.equal(field('#mm').textContent, '25');
assert.ok(field('#start').innerHTML.includes('Start focus'));
assert.equal(Object.keys(app.SCENES).length, 60);
assert.equal(Object.values(app.SCENES).filter((s) => s.fresh).length, 20);
a.sceneGroup('1');
assert.equal((inside().match(/data-do="scene"/g) || []).length, 20);
assert.match(inside(), /Tehran by Night/);
assert.doesNotMatch(inside(), /Twilight Lake/);
a.sceneGroup('2');
assert.equal((inside().match(/data-do="scene"/g) || []).length, 40);
assert.match(inside(), /Solar System/);
assert.match(inside(), /Jellyfish Reef/);
assert.match(inside(), /Blue Note Loft/);
assert.doesNotMatch(inside(), /Tehran by Night/);
a.saveScene('tehran', field('fav'));
a.sceneGroup('3');
assert.match(inside(), /Tehran by Night/);
assert.equal((inside().match(/data-do="scene"/g) || []).length, 1);
a.saveScene('tehran', field('fav'));
a.sceneGroup('3');
assert.equal((inside().match(/data-do="scene"/g) || []).length, 0);
assert.equal(new Set(Object.keys(app.SCENES).map((id) => app.IMAGES[id])).size, 60);
assert.ok(app.IMAGES.gallery.startsWith('data:image/webp'));
a.scenes();
assert.equal((inside().match(/class="tilePhoto"/g) || []).length, 59);
const gallery = inside();
for (const [id, scene] of Object.entries(app.SCENES)) {
  assert.ok(gallery.includes(scene.title));
  assert.ok(app.IMAGES[id].startsWith('data:image/'));
  a.scene(id);
  assert.equal(app.scene.current, id);
}
a.scene('lake');
a.sounds();
assert.match(inside(), /Gymnopédie/);
const { player, playlist, tracks } = app;
assert.equal(playlist.length, 33);
assert.equal(playlist.filter((id) => tracks[id].genre === 'jazz').length, 10);
assert.equal(new Set(playlist.map((id) => tracks[id].file)).size, 33);
assert.equal(playlist.filter((id) => tracks[id].genre === 'classical').length, 10);
assert.deepEqual(
  app.collections.map((c) => c.ids.length),
  [33, 10, 10, 13]
);
assert.equal(player.current, '');
for (const id of playlist) {
  assert.ok(inside().includes(tracks[id].title));
  await a.playTrack(id);
  assert.equal(player.current, id);
  assert.ok(audio.src.startsWith('https://upload.wikimedia.org/wikipedia/commons/'));
  assert.ok(audio.src.includes(tracks[id].file));
  assert.equal(field('#trackState').textContent, 'Playing');
}
audio.ended = true;
await audio.onended();
assert.equal(player.current, playlist[0]);
await a.skipTrack('-1');
assert.equal(player.current, playlist.at(-1));
await a.skipTrack('1');
assert.equal(player.current, playlist[0]);
audio.currentTime = 41;
await a.toggleMusic();
assert.equal(field('#trackState').textContent, 'Paused');
await a.toggleMusic();
assert.equal(field('#trackState').textContent, 'Playing');
assert.equal(audio.currentTime, 41);
a.repeatOne();
assert.equal(audio.loop, true);
audio.ended = true;
await audio.onended();
assert.equal(player.current, playlist[0]);
a.repeatOne();
assert.equal(audio.loop, false);
player.setVolume(0.23);
assert.equal(audio.volume, 0.23);
audio.failNext = true;
await a.playTrack('romance');
assert.match(audio.src, /\.mp3$/);
audio.supportsVorbis = false;
await a.playTrack('moonlight');
assert.match(audio.src, /\.mp3$/);
audio.supportsVorbis = true;
audio.holdNext = true;
const waiting = a.playTrack('aria');
assert.equal(field('#trackState').textContent, 'Loading');
await a.playTrack('dreaming');
audio.release();
await waiting;
assert.equal(player.current, 'dreaming');
assert.match(audio.src, /\.ogg$/);
a.soundGroup('1');
assert.match(inside(), /Choose your own audio/);
assert.match(inside(), /Ocean waves/);
a.dismiss();
audio.ended = true;
await audio.onended();
assert.equal(player.current, 'raindrop');
a.sounds();
for (const group of [1, 2]) {
  const ids = app.collections[group].ids;
  a.collection(String(group));
  assert.ok(inside().includes(tracks[ids[0]].title));
  assert.ok(!inside().includes('Gymnopédie No. 1'));
  await a.playTrack(ids.at(-1));
  a.collection(String(3 - group));
  audio.ended = true;
  await audio.onended();
  assert.equal(player.current, ids[0]);
  assert.equal(player.group, group);
  if (group === 1) assert.match(audio.src, /\.mp3$/);
  a.collection(String(group));
  await a.skipTrack('-1');
  assert.equal(player.current, ids.at(-1));
}
player.stop();
assert.equal(audio.onended, null);
assert.equal(player.current, '');
console.log(
  'PASS  60 live scenes, gallery filters, 33 unique instrumentals, genre queues, playlist, looping, pause, fallback and switching'
);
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
  scene: 'tehran',
  music: 'copenhagen',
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
assert.equal(app.scene.current, 'tehran');
assert.equal(player.current, 'copenhagen');
assert.equal(player.group, 1);
player.stop();
a.scene('kyoto');
time += 900100;
app.refreshQuote();
assert.equal(app.quote(), 1);
await a.toggle();
assert.equal(clock().since, null);
time += 300000;
await a.toggle();
assert.equal(app.scene.current, 'kyoto');
assert.equal(player.current, '');
time += 2000;
await a.saveFocus();
assert.equal(app.doc().history[0].dur, 902100);
await a.period('3');
assert.match(field('#ranking').innerHTML, /fresh start/);
a.review();
assert.match(inside(), /LAST 7 DAYS/);
a.captureCard();
assert.match(inside(), /Optical flow/);
await f.cardForm({ id: '', front: 'What is optical flow?', back: 'Image motion', course: c });
await f.importForm({ pairs: 'One | First\nTwo\tSecond', course: c });
assert.equal(plan().cards.length, 3);
await assert.rejects(f.importForm({ pairs: 'incomplete', course: c }));
assert.equal(plan().cards.length, 3);
a.studyDue();
assert.match(inside(), /Reveal answer/);
assert.doesNotMatch(inside(), /First/);
a.revealCard();
assert.match(inside(), /First/);
await a.gradeCard('1');
a.revealCard();
await a.gradeCard('2');
a.revealCard();
await a.gradeCard('3');
assert.match(inside(), /Round complete/);
assert.deepEqual(
  plan().cards.map((c) => c.step),
  [0, 1, 2]
);
const due = plan().cards[0].due;
assert.equal(due, time + 600000);
a.review();
assert.match(inside(), /All caught up/);
time += 600001;
a.review();
assert.match(inside(), /1 card due/);
a.practiceCards();
a.revealCard();
a.nextPractice();
assert.equal(plan().cards[0].due, due);
const localDate = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};
a.allExams();
a.newExam();
await f.examForm({
  title: 'Computer vision final',
  course: c,
  id: '',
  topics: 'Optics\nFlow\nPractice paper',
  date: localDate(5),
});
const exam = plan().exams[0];
assert.deepEqual(
  plan()
    .tasks.filter((t) => t.exam === exam.id)
    .map((t) => t.date),
  [localDate(0), localDate(2), localDate(4)]
);
a.chooseDay(exam.date);
assert.match(inside(), /Computer vision final/);
await f.examForm({ ...exam, reflow: 'on', topics: '', date: localDate(2) });
assert.equal(plan().tasks.at(-1).date, localDate(1));
assert.equal(plan().tasks.filter((t) => t.exam === exam.id).length, 3);
console.log('PASS  Review scheduling, practice, paste validation, exam planning and rescheduling');
Date.now = before;
console.log(
  'PASS  Panels, task creation and undo, course video UI, focus controls, timer settings and quote interval'
);
