/* UI event wiring. Commands in the feature modules receive a value and their triggering element. */
document.querySelectorAll('[data-i]').forEach((i) => (i.outerHTML = icon(i.dataset.i)));
const scene = sceneEngine();
document.addEventListener('click', (e) => {
  if (e.target === panel) {
    const box = panel.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dismiss();
    return;
  }
  const b = e.target.closest('button[data-do]');
  if (!b || b.disabled || !ready) return;
  runAction(actions[b.dataset.do], b.dataset.val, b);
});
panel.addEventListener('cancel', (e) => {
  e.preventDefault();
  dismiss();
});
panel.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.busy) return;
  form.dataset.busy = '1';
  const submit = form.querySelector('button:not([type]),button[type=submit]');
  if (submit) submit.disabled = true;
  const content = new FormData(form);
  await runAction(forms[form.id], Object.fromEntries(content), form);
  if (submit) submit.disabled = false;
  delete form.dataset.busy;
});
panel.addEventListener('change', (e) => {
  const el = e.target;
  if (el.name === 'rotateScenes') ls.set('rotateScenes', el.checked);
  if (el.name === 'reviewCourse') {
    reviewCourse = el.value;
    showReview();
  }
  if (el.name === 'motion') scene.setMotion(el.checked);
  if (el.name === 'solarMusic') ls.set('solarMusic', el.checked);
  if (el.name === 'taskFilter') {
    taskFilter = el.value;
    openTasks();
  }
  if (el.name === 'lessonTopic') {
    lessonTopic = el.value;
    $('#videos').innerHTML = videoHTML(courseBy(currentCourse), taskBy(lessonTopic));
  }
  if (el.id === 'soundFile') player.useFile(el.files[0]);
});
panel.addEventListener('input', (e) => {
  const el = e.target;
  if (el.name === 'sceneSearch') filterSceneTiles(el.value);
  if (el.name === 'cardSearch') filterReviewCards(el.value);
  if (el.name === 'dim') scene.setDim(+el.value);
  if (el.name === 'volume') {
    player.setVolume(el.value / 100);
    $('#percent').textContent = el.value + '%';
  }
});
document.addEventListener('keydown', (e) => {
  if (!ready || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (panel.open) {
    if (view === 'reviewStudy' && !working && !e.target.closest('input, textarea, select')) {
      const match =
        e.code === 'Space' && !reviewRound.shown
          ? '[data-do="revealCard"]'
          : reviewRound.shown && ['1', '2', '3'].includes(e.key)
          ? '[data-do="gradeCard"][data-val="' + e.key + '"]'
          : '';
      if (match) {
        e.preventDefault();
        $(match)?.click();
      }
    }
    return;
  }
  if (e.key.toLowerCase() === 'r') {
    e.preventDefault();
    actions.review();
    return;
  }
  if (e.code === 'Space') {
    if (e.target.closest('button') && e.target.matches(':focus-visible') && e.target.id !== 'start')
      return;
    e.preventDefault();
    runAction(actions.toggle);
  }
  if (e.key.toLowerCase() === 'f') {
    e.preventDefault();
    runAction(actions.expand);
  }
  if (e.key === 'Escape' && document.body.classList.contains('immersive')) runAction(actions.expand);
});
let refreshing = false,
  lastDate = today(),
  lastSync = 0,
  lastReviewCheck = 0;
async function sync() {
  if (!ready || working || refreshing || document.hidden) return;
  refreshing = true;
  const old = doc;
  try {
    const next = await loadUser(old);
    if (working || old !== doc) return;
    if (next.name !== doc.name) {
      dismiss();
      clearUndo();
    }
    if (next.name !== doc.name || next.revision !== doc.revision) setDoc(next);
  } catch (e) {
    if (doc.name) report(e);
  } finally {
    refreshing = false;
    lastSync = Date.now();
  }
}
addEventListener('storage', (e) => {
  if (e.key?.startsWith(prefix + 'profile.') || e.key === prefix + 'guest') sync();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    paintTimer();
    refreshQuote();
    screenAwake();
    sync();
  }
});
async function boot() {
  drawHome();
  try {
    setDoc(await loadUser());
  } catch (e) {
    report(e);
  }
  ready = true;
  lastSync = Date.now();
  paintTimer();
  setInterval(() => {
    if (!document.hidden || clock().since !== null) paintTimer();
    if (!document.hidden && Date.now() - lastReviewCheck > 15000) {
      refreshReviewBadge();
      lastReviewCheck = Date.now();
    }
    if (Date.now() - quoteAnchor >= (quoteIndex + 1) * 900000) refreshQuote();
    if (lastDate !== today()) {
      lastDate = today();
      drawHome();
    }
    if (SERVER && doc.name && Date.now() - lastSync > 90000) sync();
  }, 400);
}
boot().catch(report);
