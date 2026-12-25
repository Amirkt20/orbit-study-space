/* The timer is a wall-clock state machine. Only running focus segments count. */
const MODES = ['Focus', 'Short break', 'Long break'];
const COLORS = ['#c5adff', '#79d9cc', '#ffb18e', '#91bbff', '#ed9bbf', '#e3ca7c', '#b8d797'];
const defaults = { mins: [25, 5, 15], after: 4, auto: true, chime: true, quotes: true, goal: 120 };
const uid = () => crypto.randomUUID?.() || randomHex();
const emptyPlan = () => ({
  courses: [],
  tasks: [],
  selected: '',
  task: '',
  settings: { ...defaults, mins: [...defaults.mins] },
});
function readyTimer(plan, mode = 0, cycle = 0) {
  return {
    mode,
    cycle,
    limit: plan.settings.mins[mode] * 60000,
    spans: [],
    since: null,
    course: '',
    subject: '',
    taskName: '',
  };
}
function newState(imported) {
  const plan = imported ? cleanPlan(imported) : emptyPlan();
  return { plan, timer: readyTimer(plan) };
}
function need(cond, msg) {
  if (!cond) throw new Error(msg);
}
const okId = (s) => typeof s === 'string' && /^[a-zA-Z0-9_-]{1,60}$/.test(s);
const intIn = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
function cleanPlan(p) {
  const str = (s, max, empty = true) => {
    need(
      typeof s === 'string' && s.trim().length <= max && (empty || s.trim().length),
      'Please check your text.'
    );
    return s.trim();
  };
  need(
    p &&
      Array.isArray(p.courses) &&
      p.courses.length <= 100 &&
      Array.isArray(p.tasks) &&
      p.tasks.length <= 2000,
    'Your plan is full. Remove some items to continue.'
  );
  const ids = new Set();
  const validId = (id) => {
    need(okId(id) && !ids.has(id), 'Invalid item.');
    ids.add(id);
    return id;
  };
  const courses = p.courses.map((c) => ({
    id: validId(c.id),
    title: str(c.title, 70, false),
    desc: str(c.desc, 1800),
    color: COLORS.includes(c.color) ? c.color : COLORS[0],
  }));
  const hasCourse = (id) => courses.some((c) => c.id === id);
  const selected = hasCourse(p.selected) ? p.selected : '';
  const tasks = p.tasks.map((t) => {
    need(!t.date || /^\d{4}-\d{2}-\d{2}$/.test(t.date), 'Choose a valid date.');
    need(!t.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time), 'Choose a valid time.');
    return {
      id: validId(t.id),
      title: str(t.title, 200, false),
      course: hasCourse(t.course) ? t.course : '',
      date: t.date || '',
      time: (t.date && t.time) || '',
    };
  });
  const task = tasks.some((t) => t.id === p.task && t.course === selected) ? p.task : '';
  const s = p.settings;
  need(
    s &&
      Array.isArray(s.mins) &&
      s.mins.length === 3 &&
      s.mins.every((n, i) => intIn(n, 1, i ? 120 : 240)) &&
      intIn(s.goal, 1, 1440) &&
      intIn(s.after, 1, 12),
    'Check the minutes and sessions in your settings.'
  );
  return {
    courses,
    tasks,
    selected,
    task,
    settings: {
      mins: s.mins,
      after: s.after,
      goal: s.goal,
      auto: !!s.auto,
      chime: !!s.chime,
      quotes: !!s.quotes,
    },
  };
}
const spent = (t) => t.spans.reduce((sum, [a, b]) => sum + b - a, 0);
const started = (t) => t.since !== null || t.spans.length > 0;
const elapsed = (t, now) =>
  Math.min(t.limit, spent(t) + (t.since === null ? 0 : Math.max(0, now - t.since)));
const deadline = (t) => (t.since === null ? Infinity : t.since + t.limit - spent(t));
function stopClock(t, at) {
  if (t.since !== null && t.since < at) t.spans.push([t.since, Math.min(at, deadline(t))]);
  t.since = null;
}
function transition(original, a, now = Date.now()) {
  const state = structuredClone(original);
  let t = state.timer,
    p = state.plan,
    record = null,
    event = '';
  function finish(at, completed) {
    stopClock(t, at);
    let next = 0,
      cycle = t.cycle;
    if (t.mode === 0) {
      const dur = spent(t);
      if (dur >= 1000)
        record = {
          id: uid(),
          start: t.spans[0][0],
          end: t.spans.at(-1)[1],
          spans: t.spans,
          dur,
          course: t.course,
          subject: t.subject,
          taskName: t.taskName,
          complete: completed,
        };
      if (completed) {
        cycle++;
        next = cycle >= p.settings.after ? 2 : 1;
        if (next === 2) cycle = 0;
        event = 'focused';
      } else event = record ? 'saved' : 'reset';
    } else event = completed ? 'rested' : 'skipped';
    t = state.timer = readyTimer(p, next, cycle);
    if (next && p.settings.auto) t.since = at;
  }
  if (now >= deadline(t)) {
    finish(deadline(t), true);
    if (now >= deadline(t)) {
      finish(deadline(t), true);
      event = 'both';
    }
    if (a.type !== 'plan') return { state, record, event };
  }
  switch (a.type) {
    case 'plan': {
      const updated = cleanPlan(a.plan);
      if (started(t)) {
        if (t.mode === 0)
          need(
            updated.selected === p.selected,
            'Finish or reset this session before changing courses.'
          );
        need(
          updated.settings.mins[t.mode] === p.settings.mins[t.mode],
          'Pause and finish the current timer before changing its length.'
        );
      } else t.limit = updated.settings.mins[t.mode] * 60000;
      state.plan = updated;
      break;
    }
    case 'start':
      need(t.since === null, 'This timer is already running.');
      if (!started(t) && t.mode === 0) {
        t.course = p.selected;
        t.subject = p.courses.find((c) => c.id === p.selected)?.title || 'General study';
        t.taskName = p.tasks.find((task) => task.id === p.task)?.title || '';
      }
      t.since = now;
      break;
    case 'pause':
      need(t.spans.length < 1000, 'Please finish this session.');
      stopClock(t, now);
      break;
    case 'finish':
      if (started(t)) finish(now, false);
      else if (t.mode) state.timer = readyTimer(p, 0, t.cycle);
      break;
    case 'reset':
      state.timer = readyTimer(p, t.mode, t.cycle);
      event = 'reset';
      break;
    case 'mode':
      need(intIn(a.mode, 0, 2), 'Choose a timer.');
      need(t.mode !== 0 || !started(t), 'Finish or reset this session first.');
      state.timer = readyTimer(p, a.mode, t.cycle);
      break;
    case 'tick':
      break;
    default:
      throw new Error('Invalid action.');
  }
  return { state, record, event };
}
const overlap = (spans, from, to) =>
  spans.reduce((n, [a, b]) => n + Math.max(0, Math.min(b, to) - Math.max(a, from)), 0);
function scoreRows(rows, from, to) {
  const totals = new Map();
  for (let row of rows) {
    const duration = overlap(row.spans, from, to);
    if (duration) totals.set(row.name, (totals.get(row.name) || 0) + duration);
  }
  return Array.from(totals, ([name, dur]) => ({ name, dur })).sort(
    (a, b) => b.dur - a.dur || a.name.localeCompare(b.name)
  );
}
function checkCredentials(name, pass) {
  need(
    typeof name === 'string' && /^[\p{L}\p{N}_.-]{3,24}$/u.test(name),
    'Use 3–24 letters, numbers, dots, dashes or underscores.'
  );
  need(
    typeof pass === 'string' && pass.length >= 8 && pass.length <= 128,
    'Use a password of 8–128 characters.'
  );
}
const canonical = (name) => name.normalize('NFKC').toLowerCase();
const bytes = (s) => new TextEncoder().encode(s);
const hex = (arr) => Array.from(new Uint8Array(arr), (n) => n.toString(16).padStart(2, '0')).join('');
const randomHex = () => hex(crypto.getRandomValues(new Uint8Array(24)));
async function passwordBits(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations },
    key,
    256
  );
}
