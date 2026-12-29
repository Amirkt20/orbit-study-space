const messages = [
  'Every minute you show up for yourself counts.',
  'As long as you keep trying, you have a chance, right up to the last moment.',
  'One page today makes tomorrow a little lighter.',
  'Start with the part you understand. Build from there.',
  'You can come back to this moment as many times as you need.',
  'Give the next ten minutes to just one thing.',
  'It takes courage to be a beginner. Keep going.',
  'A difficult chapter is still just one chapter.',
  'Little by little, the unfamiliar becomes familiar.',
  'The next sentence is enough for now.',
  'Be patient with the questions that take a little longer.',
  'Each time you return, you get a little better at focusing.',
  'A small step still brings you closer.',
  'Tomorrow, you’ll be glad you made time for this today.',
  'Let yourself learn at your own pace.',
  'It’s okay to go slowly. Stay curious.',
];
let quoteIndex = 0,
  quoteAnchor = Date.now(),
  lastText = '',
  wakeLock = null;
function refreshQuote() {
  $('#quote').hidden = !plan().settings.quotes;
  const index = Math.floor((Date.now() - quoteAnchor) / 900000);
  if (index !== quoteIndex) {
    quoteIndex = index;
    $('#quote').style.opacity = '0';
    setTimeout(() => {
      $('#quote p').textContent = messages[mod(index, messages.length)];
      $('#quote').style.opacity = '1';
    }, 460);
  }
}
async function screenAwake() {
  try {
    if (clock().since !== null && !document.hidden && navigator.wakeLock && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } else if (clock().since === null && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {}
}
function drawHome() {
  const t = clock(),
    p = plan(),
    live = t.since !== null,
    c = courseBy(p.selected),
    task = taskBy(p.task);
  document
    .querySelectorAll('.modes button')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(t.mode === i)));
  $('#start').innerHTML =
    icon(live ? 'Pause' : 'Play') +
    (live ? 'Pause' : started(t) ? 'Resume' : t.mode === 0 ? 'Start focus' : 'Start break');
  const more = $('#more'),
    action = started(t) ? (t.mode ? 'skip' : 'finish') : t.mode ? 'skip' : 'settings';
  more.dataset.do = action;
  more.title = { skip: 'Skip break', finish: 'Finish and save', settings: 'Timer settings' }[action];
  more.setAttribute('aria-label', more.title);
  more.innerHTML = icon(
    { skip: 'SkipForward', finish: 'Check', settings: 'SlidersHorizontal' }[action]
  );
  $('#account').classList.toggle('logged', !!doc.name);
  $('#account').innerHTML = doc.name
    ? esc(Array.from(doc.name).slice(0, 2).join(''))
    : icon('UserRound') + 'Sign in';
  $('#account').title = doc.name || 'Sign in or create an account';
  $('#account').setAttribute('aria-label', doc.name ? 'My account, ' + doc.name : 'Sign in');
  const days = streak();
  $('#streak b').textContent = days;
  $('#streak').title = days + '-day study streak';
  $('#streak').setAttribute('aria-label', $('#streak').title);
  $('#tasks b').textContent = p.tasks.length;
  refreshReviewBadge();
  const subject =
    (task ? task.title + ' · ' : '') + (c?.title || (task ? 'General study' : 'Select course'));
  $('#courseChoice').innerHTML =
    icon('BookOpen', c?.color) + '<span>' + esc(subject) + '</span>' + icon('ChevronDown');
  $('#courseChoice').title = subject;
  $('#courseChoice').dataset.do = started(t) && !t.mode ? 'sessionDetails' : 'selectCourse';
  screenAwake();
  refreshQuote();
  paintTimer();
}
function paintTimer() {
  const t = clock(),
    ms = nowMs(),
    seconds = Math.ceil((t.limit - elapsed(t, ms)) / 1000);
  const a = pad(Math.floor(seconds / 60)),
    b = pad(seconds % 60),
    text = a + ':' + b;
  if (text !== lastText) {
    $('#mm').textContent = a;
    $('#ss').textContent = b;
    $('#digits').setAttribute('aria-label', text);
    $('#digits').classList.toggle('big', a.length > 2);
    lastText = text;
  }
  document.title = started(t) ? text + ' · ' + MODES[t.mode] + ' | Orbit' : 'Orbit · Study space';
  if ($('#latest')) $('#latest').textContent = shortTime(ms);
  if (ready && ms >= deadline(t) && !working && Date.now() > retryAt) {
    retryAt = Date.now() + 2500;
    runAction(async () => {
      await commit({ type: 'tick' });
      if (view === 'sessionDetails' || view === 'finish' || view === 'reset') dismiss();
      if (view === 'insights') openInsights();
    });
  }
}
actions.toggle = async () => {
  player.ready();
  const t = clock();
  const fresh = !started(t) && !t.mode;
  const preset = courseBy(plan().selected);
  const target =
    fresh && preset?.scene && Object.hasOwn(SCENES, preset.scene)
      ? preset.scene
      : fresh && ls.get('rotateScenes', false)
      ? randomScene(true)
      : scene.current;
  if (fresh && !player.current) {
    const track = playlist.includes(preset?.music)
      ? preset.music
      : target === 'solar' && ls.get('solarMusic', true)
      ? 'calm'
      : '';
    if (track)
      player.play(
        track,
        collections.findIndex((g, i) => i > 0 && g.ids.includes(track))
      );
  }
  await commit({ type: t.since === null ? 'start' : 'pause' });
  if (fresh && clock().since !== null && target !== scene.current) scene.choose(target);
};
actions.skip = async () => {
  if (!clock().mode) return;
  await commit({ type: 'mode', mode: 0 });
  dismiss();
};
actions.finish = () => {
  const t = clock();
  if (t.mode || !started(t)) return;
  const html =
    '<div class="stack"><p class="dim">Save your time on ' +
    esc(t.subject) +
    ' up to the moment you finish. Pauses are excluded.</p><div class="row between">' +
    btn('dismiss', 'Keep studying') +
    btn('saveFocus', 'Finish & save', 'Check', 'primary') +
    '</div></div>';
  modal('finish', 'Finish this session?', html);
};
actions.saveFocus = async () => {
  need(elapsed(clock(), nowMs()) >= 1000, 'Study for at least one second before saving.');
  const result = await commit({ type: 'finish' });
  dismiss();
  if (result.record)
    toast(duration(result.record.dur, true) + ' of focus saved.', 'captureCard', 'Add flashcard');
};
actions.reset = () => {
  if (!started(clock())) {
    toast('Timer ready for ' + clock().limit / 60000 + ' minutes.');
    return;
  }
  modal(
    'reset',
    'Reset timer?',
    '<div class="stack"><p class="dim">' +
      (clock().mode
        ? 'Restart your break from the beginning.'
        : 'Resetting discards this session. Finish and save to keep your study time.') +
      '</p><div class="row between">' +
      btn('resetNow', 'Reset', 'RotateCcw', 'danger') +
      (clock().mode
        ? btn('dismiss', 'Cancel')
        : btn('saveFocus', 'Finish & save', 'Check', 'primary')) +
      '</div></div>'
  );
};
actions.resetNow = async () => {
  await commit({ type: 'reset' });
  dismiss();
};
actions.mode = async (value) => {
  const mode = Number(value);
  if (clock().mode === mode) return;
  if (started(clock()) && !clock().mode) {
    confirmDialog(
      'Switch timers?',
      'Finish and save this focus session before switching to a break.',
      async () => {
        await commit({ type: 'finish' });
        await commit({ type: 'mode', mode });
        dismiss();
      },
      'Save & switch',
      dismiss,
      false
    );
    return;
  }
  await commit({ type: 'mode', mode });
};
actions.sessionDetails = () =>
  modal(
    'sessionDetails',
    'Current session',
    '<div class="stack"><h3>' +
      icon('BookOpen') +
      esc(clock().subject) +
      '</h3>' +
      (clock().taskName ? '<p>' + esc(clock().taskName) + '</p>' : '') +
      '<p class="dim">Your time is linked to this course. Finish the session to switch courses.</p>' +
      btn('finish', 'Finish & save', 'Check', 'primary') +
      '</div>'
  );
function immersive(on) {
  document.body.classList.toggle('immersive', on);
  const b = $('#expand');
  b.innerHTML = icon(on ? 'Minimize' : 'Maximize');
  b.title = on ? 'Exit focus view (F)' : 'Enter focus view (F)';
  b.setAttribute('aria-label', b.title);
}
actions.expand = async () => {
  const on = !document.body.classList.contains('immersive');
  immersive(on);
  try {
    if (on && document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen();
    if (!on && document.fullscreenElement) await document.exitFullscreen();
  } catch {}
};
document.addEventListener('fullscreenchange', () => immersive(!!document.fullscreenElement));
