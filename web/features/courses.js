let currentCourse = '',
  lessonTopic = '',
  courseBack = null;
function openCourses() {
  const courses = plan().courses;
  const add = btn('newCourse', 'New course', 'Plus', 'primary');
  modal(
    'courses',
    'Courses',
    courses.length
      ? '<div class="stack"><div class="row between"><span class="caption">' +
          plural(courses.length, 'course') +
          '</span>' +
          add +
          '</div><div class="grid mobile-one">' +
          courses
            .map((c) => {
              const n = plan().tasks.filter((t) => t.course === c.id).length;
              const ms = doc.history.filter((r) => r.course === c.id).reduce((s, r) => s + r.dur, 0);
              return (
                '<button class="card" data-do="course" data-val="' +
                esc(c.id) +
                '">' +
                '<h3>' +
                icon('BookOpen', c.color) +
                '<span class="truncate">' +
                esc(c.title) +
                '</span></h3>' +
                (c.desc ? '<p class="caption clamp">' + esc(c.desc) + '</p>' : '') +
                '<div class="row between last"><small>' +
                plural(n, 'task') +
                '</small><small>' +
                duration(ms) +
                ' studied</small></div></button>'
              );
            })
            .join('') +
          '</div></div>'
      : empty(
          'LibraryBig',
          'What are you studying?',
          'Create a course to keep its lectures, tasks and videos together.',
          add
        ),
    { style: courses.length ? 'wide' : '' }
  );
}
function openCourse(id) {
  const c = courseBy(id);
  if (!c) return openCourses();
  if (id !== currentCourse) lessonTopic = '';
  currentCourse = id;
  const tasks = plan().tasks.filter((t) => t.course === id);
  if (!tasks.find((t) => t.id === lessonTopic)) lessonTopic = '';
  const t = taskBy(lessonTopic);
  modal(
    'course',
    c.title,
    '<div class="stack">' +
      '<div class="row between wrap"><div class="row">' +
      btn('select', 'Study this course', 'Timer', 'primary', id) +
      '</div>' +
      btn('editCourse', 'Edit course', 'Pencil', 'secondary small', id) +
      '</div>' +
      (c.desc ? '<p class="desc dim">' + esc(c.desc) + '</p>' : '') +
      '<div class="row wrap">' +
      btn('courseCards', 'Flashcards · ' + deckFor(id).length, 'BookMarked', 'secondary small', id) +
      btn('courseExams', 'Exams · ' + papersFor(id).length, 'GraduationCap', 'secondary small', id) +
      '</div>' +
      '<div class="sep"></div><div class="row between"><h3>' +
      icon('ListChecks', c.color) +
      'Tasks <span class="badge">' +
      tasks.length +
      '</span></h3>' +
      btn('newTask', 'Add task', 'Plus', 'secondary small') +
      '</div>' +
      (tasks.length
        ? '<div>' + taskRows(tasks, false) + '</div>'
        : '<p class="caption">Add your next lecture or assignment to get started.</p>') +
      '<div class="sep"></div><h3>' +
      icon('CirclePlay') +
      'YouTube recommendations</h3>' +
      (tasks.length
        ? field(
            'Lecture or topic',
            '<select name="lessonTopic"><option value="">Entire course</option>' +
              tasks
                .map(
                  (x) =>
                    '<option value="' +
                    esc(x.id) +
                    '" ' +
                    (x.id === lessonTopic ? 'selected' : '') +
                    '>' +
                    esc(x.title) +
                    '</option>'
                )
                .join('') +
              '</select>'
          )
        : '') +
      '<div id="videos" class="stack">' +
      videoHTML(c, t) +
      '</div></div>',
    { style: 'wide', back: openCourses }
  );
}
function chooseCourse() {
  const p = plan(),
    list = [{ id: '', color: COLORS[0], title: 'General study' }, ...p.courses];
  modal(
    'picker',
    'Select course',
    '<div class="stack"><div>' +
      list
        .map(
          (c) =>
            '<button data-do="select" data-val="' +
            esc(c.id) +
            '" class="listrow ' +
            (c.id === p.selected ? 'active' : '') +
            '">' +
            icon('BookOpen', c.color) +
            '<span class="flex breakword">' +
            esc(c.title) +
            '</span>' +
            (c.id === p.selected ? icon('Check') : '') +
            '</button>'
        )
        .join('') +
      '</div>' +
      btn('newCourse', 'New course', 'Plus') +
      '</div>'
  );
}
function courseSpaceFields(c) {
  const menu = (key, label, initial, choices) =>
    field(
      label,
      '<select name="' +
        key +
        '"><option value="">' +
        initial +
        '</option>' +
        choices
          .map(
            ([id, text]) =>
              '<option value="' +
              esc(id) +
              '" ' +
              (id === c?.[key] ? 'selected' : '') +
              '>' +
              esc(text) +
              '</option>'
          )
          .join('') +
        '</select>'
    );
  const scenes = Object.entries(SCENES)
    .map(([id, s]) => [id, s.title])
    .sort((a, b) => a[1].localeCompare(b[1]));
  const music = playlist.map((id) => [id, tracks[id].title]);
  return (
    '<div class="grid mobile-one">' +
    menu('scene', 'Focus scene', 'Use my scene settings', scenes) +
    menu('music', 'Focus music', 'Use my sound settings', music) +
    '</div><p class="foot">This setup starts with a new focus session for this course. Current audio keeps playing.</p>'
  );
}
function coursePanel(id) {
  const c = courseBy(id);
  const back = c
    ? () => openCourse(c.id)
    : view === 'picker'
    ? chooseCourse
    : view === 'tasks'
    ? openTasks
    : openCourses;
  courseBack = back;
  const color = c?.color || COLORS[plan().courses.length % COLORS.length];
  const colors = COLORS.map(
    (value, i) =>
      '<input aria-label="' +
      ['Lilac', 'Mint', 'Apricot', 'Sky', 'Rose', 'Gold', 'Sage'][i] +
      '" type="radio" name="color" value="' +
      value +
      '" style="--color:' +
      value +
      '" ' +
      (color === value ? 'checked' : '') +
      '>'
  ).join('');
  modal(
    'courseEdit',
    c ? 'Edit course' : 'New course',
    '<form class="stack" id="courseForm">' +
      '<input type="hidden" name="id" value="' +
      esc(c?.id || '') +
      '">' +
      field(
        'Course name',
        '<input name="title" value="' +
          esc(c?.title || '') +
          '" placeholder="e.g. Linear algebra" maxlength="70" required>'
      ) +
      field(
        'Description (optional)',
        '<textarea rows="4" name="desc" placeholder="Topics, exam details or goals…" maxlength="1800">' +
          esc(c?.desc || '') +
          '</textarea>'
      ) +
      courseSpaceFields(c) +
      '<div class="stack"><span class="caption">Course color</span><div class="row wrap" style="gap:15px;padding:0 4px 8px">' +
      colors +
      '</div></div>' +
      '<div class="row between">' +
      (c
        ? btn('deleteCourse', 'Delete', 'Trash2', 'link destructive', c.id)
        : btn('back', 'Cancel', '', 'link')) +
      '<button class="primary">' +
      (c ? 'Save changes' : 'Create course') +
      '</button></div></form>',
    { back, focus: '[name=title]' }
  );
}
forms.courseForm = async (data) => {
  need(data.title.trim(), 'Give this course a name.');
  const c = {
    id: data.id || uid(),
    title: data.title.trim(),
    desc: data.desc.trim(),
    color: data.color,
    scene: data.scene || '',
    music: data.music || '',
  };
  await change((p) => {
    if (data.id) p.courses = p.courses.map((x) => (x.id === data.id ? c : x));
    else {
      p.courses.push(c);
      if (!started(clock()) || clock().mode) {
        p.selected = c.id;
        p.task = '';
      }
    }
  });
  if (courseBack === chooseCourse) {
    dismiss();
    toast(c.title + ' selected.');
  } else if (courseBack === openTasks) {
    taskFilter = c.id;
    openTasks();
  } else openCourse(c.id);
};
actions.courses = openCourses;
actions.course = openCourse;
actions.newCourse = () => coursePanel('');
actions.editCourse = coursePanel;
actions.selectCourse = chooseCourse;
actions.select = async (id) => {
  await change((p) => {
    p.selected = id;
    p.task = '';
  });
  dismiss();
};
actions.deleteCourse = (id) => {
  need(
    !started(clock()) || clock().mode || clock().course !== id,
    'Finish or reset this course’s timer first.'
  );
  confirmDialog(
    'Delete course?',
    'This will remove the course and its remaining tasks. Flashcards and exams will move to General study. Your recorded time will stay in Insights.',
    async () => {
      await change((p) => {
        p.courses = p.courses.filter((c) => c.id !== id);
        p.tasks = p.tasks.filter((t) => t.course !== id);
        if (p.selected === id) {
          p.selected = '';
          p.task = '';
        }
      });
      openCourses();
    },
    'Delete course',
    () => coursePanel(id)
  );
};
