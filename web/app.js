/* Shell, navigation and shared presentation helpers. Feature files register their own actions. */
const $ = (q) => document.querySelector(q);
const panel = $('#panel'),
  inside = $('#inside');
const actions = Object.create(null),
  forms = Object.create(null);
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])
  );
const icon = (name, color = '') =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"' +
  (color ? ' style="color:' + esc(color) + '"' : '') +
  '>' +
  ICONS[name] +
  '</svg>';
const btn = (action, text, ico = '', style = 'secondary', value = '', title = '') =>
  '<button type="button" class="' +
  style +
  '" data-do="' +
  action +
  '" data-val="' +
  esc(value) +
  '"' +
  (title ? ' title="' + esc(title) + '" aria-label="' + esc(title) + '"' : '') +
  '>' +
  (ico ? icon(ico) : '') +
  esc(text) +
  '</button>';
const bare = (action, ico, title, value = '') => btn(action, '', ico, 'bare', value, title);
const field = (label, content) => '<label class="field">' + esc(label) + content + '</label>';
const sw = (label, name, isOn, extra = '') =>
  '<label class="switch">' +
  esc(label) +
  '<input type="checkbox" name="' +
  name +
  '" ' +
  (isOn ? 'checked ' : '') +
  extra +
  '></label>';
const tickLabel = (tag, label) => '<span class="badge">' + esc(tag) + '</span> ' + esc(label);
const empty = (ico, title, caption, action = '') =>
  '<div class="empty"><div class="emblem">' +
  icon(ico) +
  '</div><h3>' +
  esc(title) +
  '</h3><p>' +
  esc(caption) +
  '</p>' +
  action +
  '</div>';
const tabs = (action, labels, selected) =>
  '<div class="tabs">' +
  labels
    .map(
      (label, i) =>
        '<button type="button" data-do="' +
        action +
        '" data-val="' +
        i +
        '" aria-pressed="' +
        (i === selected) +
        '">' +
        esc(label) +
        '</button>'
    )
    .join('') +
  '</div>';
const format = (date, opts) => new Date(date).toLocaleDateString('en-US', opts);
const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dateKey(new Date());
const asDate = (s) => new Date(s + 'T00:00:00');
function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function range(index, now = new Date()) {
  const y = now.getFullYear(),
    m = now.getMonth(),
    d = now.getDate();
  const from = [
    new Date(y, m, d),
    new Date(y, m, d - ((now.getDay() + 6) % 7)),
    new Date(y, m, 1),
    new Date(y, 0, 1),
  ][index];
  const to = [new Date(y, m, d + 1), addDays(from, 7), new Date(y, m + 1, 1), new Date(y + 1, 0, 1)][
    index
  ];
  return [+from, +to];
}
function duration(ms, detail = false) {
  const sec = Math.floor(ms / 1000),
    m = Math.floor(sec / 60),
    h = Math.floor(m / 60);
  if (!m) return sec ? sec + 's' : '0m';
  return [h ? h + 'h' : '', m % 60 ? (m % 60) + 'm' : '', detail && sec % 60 ? (sec % 60) + 's' : '']
    .filter(Boolean)
    .join(' ');
}
const niceDay = (d) => format(d, { month: 'short', day: 'numeric' });
const shortTime = (d) =>
  new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const plural = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
let doc = guest(),
  view = '',
  backAction = null,
  noticeTimer = null,
  ready = false,
  offset = 0,
  working = false,
  retryAt = 0;
const plan = () => doc.state.plan,
  clock = () => doc.state.timer;
const courseBy = (id) => plan().courses.find((c) => c.id === id);
const taskBy = (id) => plan().tasks.find((t) => t.id === id);
const nowMs = () => Date.now() + offset;
const setDoc = (next) => {
  doc = next;
  offset = doc.now ? doc.now - Date.now() : 0;
  drawHome();
};
function modal(name, title, content, { style = '', back = null, focus = '', scroll = 0 } = {}) {
  view = name;
  backAction = back;
  panel.className = style;
  inside.innerHTML =
    '<header>' +
    (back ? bare('back', 'ChevronLeft', 'Back') : '') +
    '<h2 id="heading">' +
    esc(title) +
    '</h2>' +
    bare('dismiss', 'X', 'Close') +
    '</header><div id="panelNotice" role="status"></div><div class="content">' +
    content +
    '</div>';
  if (!panel.open) panel.showModal();
  $('dialog .content').scrollTop = scroll;
  if (focus && $(focus)) $(focus).focus({ preventScroll: true });
  else {
    $('#heading').setAttribute('tabindex', '-1');
    $('#heading').focus({ preventScroll: true });
  }
}
function dismiss() {
  view = '';
  backAction = null;
  if (panel.open) panel.close();
  inside.replaceChildren();
}
function toast(text, action = '', label = '', err = false) {
  clearTimeout(noticeTimer);
  const el = panel.open ? $('#panelNotice') : $('#notifications');
  $('#notifications').textContent = '';
  if (panel.open) {
    el.style.color = err ? '#ffced8' : '#e0d4ff';
    el.style.background = err ? '#ff8cbb15' : '#cabeff16';
    el.innerHTML = esc(text) + (action ? ' ' + btn(action, label, '', 'link') : '');
  } else
    el.innerHTML =
      '<div class="toast">' +
      icon(err ? 'CircleHelp' : 'Sparkles') +
      esc(text) +
      (action ? btn(action, label, '', 'link') : '') +
      '</div>';
  noticeTimer = setTimeout(
    () => {
      el.textContent = '';
    },
    action ? 6200 : 4000
  );
}
function report(error) {
  toast(error.message || 'Something went wrong. Please try again.', '', '', true);
}
function confirmDialog(title, message, action, label, back = dismiss, destructive = true) {
  actions.confirm = action;
  modal(
    'confirm',
    title,
    '<div class="stack"><p class="dim">' +
      esc(message) +
      '</p><div class="row between">' +
      btn('back', 'Cancel') +
      btn('confirm', label, '', destructive ? 'danger' : 'primary') +
      '</div></div>',
    { back }
  );
}
function total(from, to, list = doc.history) {
  return list.reduce(
    (sum, r) => sum + (r.end > from && r.start < to ? overlap(r.spans, from, to) : 0),
    0
  );
}
function streak() {
  const dates = new Set();
  for (const s of doc.history)
    for (const [a, b] of s.spans) {
      dates.add(dateKey(new Date(a)));
      dates.add(dateKey(new Date(b - 1)));
    }
  let count = 0,
    date = asDate(today());
  if (!dates.has(today())) date = addDays(date, -1);
  while (dates.has(dateKey(date))) {
    count++;
    date = addDays(date, -1);
  }
  return count;
}
async function commit(action) {
  need(!working, 'Saving your previous change. Try again in a moment.');
  working = true;
  try {
    const { next, event, record } = await updateDoc(doc, action);
    setDoc(next);
    if (event === 'focused' || event === 'rested' || event === 'both') {
      if (plan().settings.chime) player.chime();
      toast(
        event === 'focused'
          ? duration(record.dur) + ' saved. Time for a ' + MODES[clock().mode].toLowerCase() + '.'
          : event === 'both'
          ? 'Study saved and break finished. Ready when you are.'
          : 'Break complete. Ready when you are.',
        record && !panel.open ? 'captureCard' : '',
        'Add flashcard'
      );
    }
    return { event, record };
  } catch (e) {
    if (e.conflict) {
      dismiss();
      setDoc(await loadUser());
    }
    throw e;
  } finally {
    working = false;
  }
}
async function change(mutator) {
  const next = structuredClone(plan());
  mutator(next);
  await commit({ type: 'plan', plan: next });
}
async function runAction(action, ...args) {
  try {
    if (action) await action(...args);
  } catch (e) {
    report(e);
  }
}
actions.dismiss = actions.home = dismiss;
actions.back = () => (backAction ? backAction() : dismiss());
