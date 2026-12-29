/* Every account stores its own cards and exams in the existing versioned plan. */
let reviewCourse = '*',
  reviewTab = 0,
  reviewRound = null;
const cardIntervals = [0, 1, 3, 7, 14, 30, 60];
const deckFor = (id) => (plan().cards || []).filter((c) => id === '*' || c.course === id);
const papersFor = (id) =>
  (plan().exams || [])
    .filter((e) => id === '*' || e.course === id)
    .sort((a, b) => a.date.localeCompare(b.date));
const dueCards = (id) =>
  deckFor(id)
    .filter((c) => c.due <= nowMs())
    .sort((a, b) => a.due - b.due);
const cardBy = (id) => (plan().cards || []).find((c) => c.id === id);
const examBy = (id) => (plan().exams || []).find((e) => e.id === id);
const courseName = (id) => courseBy(id)?.title || 'General study';
const daysAway = (date) => Math.round((Date.parse(date) - Date.parse(today())) / 86400000);
const examTime = (date) => {
  const d = daysAway(date);
  return d < 0 ? 'Past' : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d + ' days left';
};
function refreshReviewBadge() {
  const n = dueCards('*').length,
    el = $('#review b');
  el.hidden = !n;
  el.textContent = n > 99 ? '99+' : n;
  $('#review').setAttribute('aria-label', n ? 'Review, ' + n + ' due' : 'Review');
  $('#review').title = 'Flashcards and exams (R)';
}
function openReview(tab = 0, course = '*') {
  reviewCourse = course;
  reviewTab = tab;
  reviewRound = null;
  showReview();
}
actions.review = () => openReview();
actions.reviewTab = (v) => {
  reviewTab = +v;
  showReview();
};
actions.courseCards = (id) => openReview(1, id);
actions.courseExams = (id) => openReview(2, id);
actions.allExams = () => openReview(2);
const reviewSelect = () =>
  '<select name="reviewCourse" aria-label="Review course">' +
  courseOptions(reviewCourse, true) +
  '</select>';
function showReview() {
  if (reviewCourse !== '*' && reviewCourse && !courseBy(reviewCourse)) reviewCourse = '*';
  const cards = deckFor(reviewCourse),
    exams = papersFor(reviewCourse),
    due = dueCards(reviewCourse);
  const heading = tabs('reviewTab', ['Today', 'Flashcards', 'Exams'], reviewTab);
  const body =
    reviewTab === 0
      ? reviewToday(due, cards, exams)
      : reviewTab === 1
      ? cardLibrary(cards, due)
      : examList(exams);
  modal(
    'review',
    'Review',
    '<div class="stack reviewShell">' + heading + reviewSelect() + body + '</div>',
    { style: 'wide' }
  );
}
// Each star represents one day. Its position and size come from actual focus minutes.
function reviewSky() {
  const history =
    reviewCourse === '*' ? doc.history : doc.history.filter((r) => r.course === reviewCourse);
  const days = Array.from({ length: 7 }, (_, i) => addDays(asDate(today()), i - 6));
  const minutes = days.map((d) => Math.floor(total(+d, +addDays(d, 1), history) / 60000));
  const peak = Math.max(30, ...minutes);
  const points = minutes.map((m, i) => [26 + i * 63, 80 - (51 * m) / peak]);
  const stars = points
    .map(([x, y], i) => {
      const m = minutes[i],
        r = m ? 3 + (2 * m) / peak : 2.6;
      return (
        '<g><title>' +
        niceDay(days[i]) +
        ' · ' +
        m +
        ' min</title>' +
        (m ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 5) + '" fill="#b9a2ff40"/>' : '') +
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        r +
        '" fill="' +
        (m ? '#f4eaff' : '#827997') +
        '"/><text x="' +
        x +
        '" y="105" text-anchor="middle" fill="#ddd7f3" font-size="12">' +
        (i === 6 ? 'Today' : format(days[i], { weekday: 'short' })) +
        '</text>' +
        (m
          ? '<text x="' +
            x +
            '" y="' +
            (y - 12) +
            '" text-anchor="middle" fill="#fff" font-size="12">' +
            m +
            'm</text>'
          : '') +
        '</g>'
      );
    })
    .join('');
  const sum = minutes.reduce((s, n) => s + n, 0);
  return (
    '<div class="reviewSky"><div><small>LAST 7 DAYS</small><strong>' +
    duration(sum * 60000) +
    '</strong><p>' +
    (sum ? 'of focused study' : 'Your first minute lights a star.') +
    '</p></div><svg viewBox="0 0 430 115" role="img" aria-label="Focus minutes over seven days, ' +
    minutes.join(', ') +
    '"><polyline fill="none" stroke="#c3b4ff99" stroke-width="1.5" points="' +
    points.map((p) => p.join(',')).join(' ') +
    '"/>' +
    stars +
    '</svg></div>'
  );
}
const dueButton = (n) => btn('studyDue', 'Review ' + n + ' due', 'Play', 'primary');
const addCardButton = () => btn('newCard', 'New card', 'Plus', 'secondary');
function reviewToday(due, cards, exams) {
  const next = exams.find((e) => e.date >= today());
  const tasks = plan()
    .tasks.filter(
      (t) => (reviewCourse === '*' || t.course === reviewCourse) && (!t.date || t.date <= today())
    )
    .sort((a, b) =>
      ((a.date || '9999') + (a.time || '24')).localeCompare((b.date || '9999') + (b.time || '24'))
    );
  const t = tasks[0];
  const nextCard = cards.slice().sort((a, b) => a.due - b.due)[0];
  const hint = due.length
    ? 'Try each question before revealing the answer.'
    : nextCard
    ? 'Next review ' +
      new Date(nextCard.due).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }) +
      '.'
    : 'Write one question from your last lecture or paste a set of cards.';
  const cta = due.length ? dueButton(due.length) : addCardButton();
  const task = t
    ? '<div class="reviewItem"><div class="flex breakword"><small>' +
      esc(courseName(t.course)) +
      ' · ' +
      (t.date ? (t.date < today() ? 'Overdue' : 'Today') : 'Unscheduled') +
      '</small><h3 dir="auto">' +
      esc(t.title) +
      '</h3></div>' +
      btn('focusTask', 'Focus now', 'Play', 'secondary small', t.id) +
      '</div>'
    : '';
  return (
    reviewSky() +
    '<section class="reviewItem"><div class="flex"><h3>' +
    icon('BookMarked') +
    (due.length
      ? plural(due.length, 'card') + ' due'
      : cards.length
      ? 'All caught up'
      : 'Start a deck') +
    '</h3><p class="caption">' +
    esc(hint) +
    '</p></div>' +
    cta +
    '</section>' +
    '<div class="row between wrap"><h3>Up next</h3>' +
    btn('planner', 'Planner', 'CalendarDays', 'link') +
    '</div>' +
    task +
    (next
      ? examRow(next)
      : '<div class="reviewItem"><div class="flex"><h3>Plan an exam</h3><p class="caption">Spread topics over the days you have left.</p></div>' +
        btn('newExam', 'Add exam', 'CalendarPlus', 'secondary small') +
        '</div>') +
    '<div class="row wrap between">' +
    btn('importCards', 'Paste cards', 'NotebookPen', 'link') +
    (due.length || cards.length ? btn('newCard', 'New card', 'Plus', 'link') : '') +
    '</div>'
  );
}
function cardLibrary(cards, due) {
  return (
    '<div class="row wrap between"><h3>' +
    plural(cards.length, 'card') +
    '</h3><div class="row wrap">' +
    btn('importCards', 'Paste cards', 'NotebookPen', 'link') +
    addCardButton() +
    '</div></div>' +
    (cards.length
      ? '<div class="row wrap">' +
        (due.length ? dueButton(due.length) : '') +
        btn('practiceCards', 'Practice all', 'BookOpen', 'secondary') +
        '</div><input type="search" name="cardSearch" placeholder="Search questions and answers" aria-label="Find a flashcard">' +
        '<div id="reviewDeck">' +
        cards
          .map(
            (c) =>
              '<button class="listrow" data-do="editCard" data-val="' +
              esc(c.id) +
              '">' +
              icon('BookMarked', courseBy(c.course)?.color || COLORS[0]) +
              '<span class="flex truncate" dir="auto">' +
              esc(c.front) +
              '<small>' +
              esc(courseName(c.course)) +
              ' · ' +
              (c.due <= nowMs()
                ? 'Due now'
                : esc(
                    new Date(c.due).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  )) +
              '</small></span>' +
              icon('Pencil') +
              '</button>'
          )
          .join('') +
        '</div><p id="noCards" class="caption" hidden>No matching cards.</p>'
      : empty(
          'BookMarked',
          'A place for your questions',
          'Create a card or paste several question and answer pairs.'
        ))
  );
}
function filterReviewCards(q) {
  const byId = new Map(deckFor(reviewCourse).map((c) => [c.id, c]));
  let count = 0;
  document.querySelectorAll('#reviewDeck button').forEach((b) => {
    const c = byId.get(b.dataset.val);
    b.hidden = !c || !(c.front + ' ' + c.back).toLowerCase().includes(q.trim().toLowerCase());
    if (!b.hidden) count++;
  });
  $('#noCards').hidden = count > 0;
}
const studySource = () => (reviewCourse === '*' ? plan().selected : reviewCourse);
const reviewCourseField = (id) =>
  field('Course', '<select name="course">' + courseOptions(id) + '</select>');
function editFlashcard(id = '', seed = '') {
  const old = cardBy(id);
  modal(
    'editCard',
    old ? 'Edit flashcard' : 'New flashcard',
    '<form class="stack" id="cardForm"><input type="hidden" name="id" value="' +
      esc(id) +
      '">' +
      reviewCourseField(old?.course ?? studySource()) +
      field(
        'Question',
        '<textarea dir="auto" name="front" rows="3" maxlength="320" placeholder="What does this concept mean?" required>' +
          esc(old?.front || seed) +
          '</textarea>'
      ) +
      field(
        'Answer',
        '<textarea dir="auto" name="back" rows="5" maxlength="1200" placeholder="Explain it in your own words…" required>' +
          esc(old?.back) +
          '</textarea>'
      ) +
      '<div class="row between">' +
      (old
        ? btn('removeCard', 'Delete', 'Trash2', 'link destructive', id)
        : btn('back', 'Cancel', '', 'link')) +
      '<button class="primary">Save card</button></div></form>',
    { back: showReview, focus: '[name=front]' }
  );
}
actions.newCard = () => editFlashcard();
actions.editCard = (id) => editFlashcard(id);
actions.captureCard = () => {
  const prev = doc.history[0];
  reviewTab = 1;
  reviewCourse = courseBy(prev?.course) ? prev.course : '';
  editFlashcard('', prev?.taskName ? 'What do I remember about ' + prev.taskName + '?' : '');
};
actions.removeCard = (id) =>
  confirmDialog(
    'Delete flashcard?',
    'This also removes its review schedule.',
    async () => {
      await change((p) => {
        p.cards = (p.cards || []).filter((c) => c.id !== id);
      });
      showReview();
    },
    'Delete card',
    () => editFlashcard(id)
  );
forms.cardForm = async (data) => {
  need(data.front.trim() && data.back.trim(), 'Enter both a question and an answer.');
  const old = cardBy(data.id);
  need(!data.id || old, 'This card has changed. Open the deck again.');
  const card = {
    id: data.id || uid(),
    course: data.course,
    front: data.front.trim(),
    back: data.back.trim(),
    due: old?.due || 0,
    step: old?.step || 0,
  };
  await change((p) => {
    p.cards ??= [];
    if (old) p.cards = p.cards.map((c) => (c.id === old.id ? card : c));
    else p.cards.unshift(card);
  });
  openReview(1, reviewCourse === '*' ? '*' : card.course);
};
actions.importCards = () =>
  modal(
    'importCards',
    'Paste flashcards',
    '<form class="stack" id="importForm">' +
      reviewCourseField(studySource()) +
      field(
        'One card per line',
        '<textarea name="pairs" rows="9" maxlength="50000" required placeholder="What is a vector? | A quantity with magnitude and direction"></textarea>'
      ) +
      '<p class="caption">Separate each question and answer with a vertical bar ( | ) or a tab. Paste up to 100 lines from your notes or a spreadsheet.</p><button class="primary">Add cards</button></form>',
    { back: showReview, focus: '[name=pairs]' }
  );
forms.importForm = async (data) => {
  const lines = data.pairs.split(/\r?\n/).filter((x) => x.trim());
  need(lines.length && lines.length <= 100, 'Paste 1 to 100 cards.');
  const cards = lines.map((l, i) => {
    const j = l.search(/[|\t]/);
    need(
      j > 0 && l.slice(0, j).trim() && l.slice(j + 1).trim(),
      'Check the question and answer on line ' + (i + 1) + '.'
    );
    return {
      id: uid(),
      course: data.course,
      front: l.slice(0, j).trim(),
      back: l.slice(j + 1).trim(),
      due: 0,
      step: 0,
    };
  });
  await change((p) => {
    p.cards = [...cards, ...(p.cards || [])];
  });
  openReview(1, data.course);
  toast(plural(cards.length, 'card') + ' added.');
};
function beginReview(practice = false) {
  const cards = practice ? deckFor(reviewCourse) : dueCards(reviewCourse);
  if (!cards.length) return showReview();
  reviewRound = { ids: cards.map((c) => c.id), index: 0, practice, shown: false, again: 0 };
  renderRound();
}
actions.studyDue = () => beginReview();
actions.practiceCards = () => beginReview(true);
const nextStep = (c, grade) => (grade === 1 ? 0 : Math.min(6, c.step + grade - 1));
const intervalLabel = (c, grade) =>
  grade === 1 ? '10 min' : plural(cardIntervals[nextStep(c, grade)], 'day');
function renderRound() {
  const r = reviewRound;
  let card = cardBy(r.ids[r.index]);
  while (!card && r.index < r.ids.length) card = cardBy(r.ids[++r.index]);
  if (!card) {
    modal(
      'reviewDone',
      'Round complete',
      empty(
        'CheckCheck',
        plural(r.ids.length, 'card') + ' reviewed',
        r.practice
          ? 'Your schedule is unchanged.'
          : r.again
          ? plural(r.again, 'card') + ' will return in about ten minutes.'
          : 'You’re done for now. Come back when the next cards are due.',
        btn('reviewReturn', 'Back to review', 'ChevronLeft', 'primary')
      )
    );
    return;
  }
  const status = r.index + 1 + ' of ' + r.ids.length;
  const labels = ['Again', 'Good', 'Easy'];
  const buttons = labels
    .map(
      (label, i) =>
        '<button class="secondary" data-do="gradeCard" data-val="' +
        (i + 1) +
        '">' +
        label +
        '<small>' +
        intervalLabel(card, i + 1) +
        '</small></button>'
    )
    .join('');
  modal(
    'reviewStudy',
    r.practice ? 'Practice' : 'Active recall',
    '<div class="stack"><div class="row between"><small class="truncate">' +
      esc(courseName(card.course)) +
      '</small><span class="badge">' +
      status +
      '</span></div>' +
      '<progress class="reviewProgress" max="' +
      r.ids.length +
      '" value="' +
      (r.index + 1) +
      '"></progress>' +
      '<div class="paper"><small>QUESTION</small><p dir="auto">' +
      esc(card.front) +
      '</p>' +
      (r.shown ? '<hr><small>ANSWER</small><p dir="auto">' + esc(card.back) + '</p>' : '') +
      '</div>' +
      (r.shown
        ? r.practice
          ? btn('nextPractice', 'Next card', 'ChevronRight', 'primary')
          : '<div class="recallGrades">' +
            buttons +
            '</div><small>Rate your recall with keys 1, 2 or 3.</small>'
        : btn('revealCard', 'Reveal answer', 'Eye', 'primary') +
          '<small>Try answering from memory first. Press Space to reveal.</small>') +
      '</div>',
    { back: showReview }
  );
}
actions.reviewReturn = showReview;
actions.revealCard = () => {
  reviewRound.shown = true;
  renderRound();
};
actions.nextPractice = () => {
  if (reviewRound?.practice) {
    reviewRound.index++;
    reviewRound.shown = false;
    renderRound();
  }
};
actions.gradeCard = async (value) => {
  const r = reviewRound,
    grade = +value;
  if (!r?.shown || r.practice || working || ![1, 2, 3].includes(grade)) return;
  const id = r.ids[r.index];
  await change((p) => {
    const c = p.cards.find((card) => card.id === id);
    need(c, 'Card no longer available.');
    c.step = nextStep(c, grade);
    c.due = c.step ? +addDays(asDate(today()), cardIntervals[c.step]) : nowMs() + 600000;
  });
  if (grade === 1) r.again++;
  r.index++;
  r.shown = false;
  if (view === 'reviewStudy' && reviewRound === r) renderRound();
};
function examRow(e) {
  const left = plan().tasks.filter((t) => t.exam === e.id).length;
  return (
    '<button class="reviewItem examRow" data-do="editExam" data-val="' +
    esc(e.id) +
    '">' +
    icon('GraduationCap', courseBy(e.course)?.color || '#ffc790') +
    '<span class="flex breakword"><strong dir="auto">' +
    esc(e.title) +
    '</strong><small>' +
    esc(courseName(e.course)) +
    ' · ' +
    niceDay(asDate(e.date)) +
    (left ? ' · ' + plural(left, 'topic') + ' left' : '') +
    '</small></span><span class="badge">' +
    examTime(e.date) +
    '</span>' +
    icon('ChevronRight') +
    '</button>'
  );
}
function plannerExamSummary(exams) {
  const next = exams.find((e) => e.date >= today());
  return (
    '<div class="row between"><span class="caption truncate">' +
    (next ? esc(next.title) + ' · ' + examTime(next.date) : 'Plan your revision') +
    '</span>' +
    btn('allExams', 'Exams', 'GraduationCap', 'secondary small') +
    '</div>'
  );
}
function examList(exams) {
  const future = exams.filter((e) => e.date >= today()),
    past = exams.filter((e) => e.date < today());
  return (
    '<div class="row between wrap"><h3>Exam countdown</h3>' +
    btn('newExam', 'Add exam', 'Plus', 'primary small') +
    '</div>' +
    (future.length
      ? future.map(examRow).join('')
      : empty(
          'GraduationCap',
          'Plan your revision',
          'Enter an exam date and a list of topics to schedule study sessions in your planner.'
        )) +
    (past.length ? '<h3>Past exams</h3>' + past.map(examRow).join('') : '') +
    btn('planner', 'Weekly planner', 'CalendarDays', 'link')
  );
}
const examBack = () => openReview(2, reviewCourse);
function editExam(id = '') {
  const e = examBy(id);
  if (view === 'planner') {
    reviewCourse = '*';
    reviewTab = 2;
  }
  const remaining = e ? plan().tasks.filter((t) => t.exam === id).length : 0;
  modal(
    'examEdit',
    e ? 'Edit exam' : 'New exam',
    '<form class="stack" id="examForm"><input type="hidden" name="id" value="' +
      esc(id) +
      '">' +
      field(
        'Exam name',
        '<input name="title" maxlength="100" required placeholder="e.g. Machine learning final" value="' +
          esc(e?.title) +
          '">'
      ) +
      reviewCourseField(e?.course ?? studySource()) +
      field(
        'Exam date',
        '<input type="date" name="date" required min="' +
          (e && e.date < today() ? e.date : today()) +
          '" max="2200-12-31" value="' +
          (e?.date || dateKey(addDays(asDate(today()), 7))) +
          '">'
      ) +
      (remaining ? sw('Reschedule ' + plural(remaining, 'remaining topic'), 'reflow', false) : '') +
      field(
        e ? 'Additional topics (optional)' : 'Revision topics (optional)',
        '<textarea rows="4" name="topics" maxlength="15000" placeholder="Lecture 1 · Decision trees&#10;Lecture 2 · Neural networks&#10;Practice exam"></textarea>'
      ) +
      '<p class="caption">One topic per line. Orbit creates one task per topic and spaces them from today until the day before your exam. Same-day exams use today.</p>' +
      '<div class="row between">' +
      (e
        ? btn('deleteExam', 'Remove exam', 'Trash2', 'link destructive', id)
        : btn('back', 'Cancel', '', 'link')) +
      '<button class="primary">' +
      (e ? 'Save changes' : 'Save exam') +
      '</button></div></form>',
    { back: examBack, focus: '[name=title]' }
  );
}
actions.newExam = () => editExam();
actions.editExam = editExam;
forms.examForm = async (data) => {
  const e = { id: data.id || uid(), course: data.course, title: data.title.trim(), date: data.date };
  const lines = (data.topics || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  need(e.title && e.date, 'Enter the exam name and date.');
  need(data.id ? examBy(data.id) : true, 'This exam has been removed.');
  need(
    (data.id && examBy(data.id).date === e.date && !lines.length && !data.reflow) ||
      daysAway(e.date) >= 0,
    'Pick today or a later date.'
  );
  need(
    lines.length <= 100 && lines.every((t) => t.length <= 200),
    'Add up to 100 topics with at most 200 characters each.'
  );
  await change((p) => {
    p.exams ??= [];
    if (data.id) p.exams = p.exams.map((x) => (x.id === e.id ? e : x));
    else p.exams.push(e);
    const added = lines.map((title) => ({
      title,
      course: e.course,
      exam: e.id,
      id: uid(),
      time: '',
      date: '',
    }));
    const linked = p.tasks.filter((t) => t.exam === e.id);
    if (data.id && examBy(data.id).course !== e.course) linked.forEach((t) => (t.course = e.course));
    const schedule = data.reflow ? [...linked, ...added] : added;
    const span = Math.max(0, daysAway(e.date) - 1);
    schedule.forEach((t, i) => {
      t.date = dateKey(
        addDays(asDate(today()), Math.round((span * i) / Math.max(1, schedule.length - 1)))
      );
    });
    p.tasks.push(...added);
  });
  chosenDay = today();
  openReview(2, reviewCourse === '*' ? '*' : e.course);
  toast(
    lines.length ? plural(lines.length, 'topic') + ' scheduled.' : 'Exam saved.',
    'planner',
    'View planner'
  );
};
actions.deleteExam = (id) =>
  confirmDialog(
    'Remove exam?',
    'Your scheduled tasks will stay in the planner.',
    async () => {
      await change((p) => {
        p.exams = p.exams.filter((e) => e.id !== id);
      });
      examBack();
    },
    'Remove exam',
    () => editExam(id)
  );
