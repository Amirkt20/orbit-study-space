let taskFilter = '*',
  undoTask = null,
  returnFromTask = null;
function clearUndo() {
  taskFilter = '*';
  undoTask = null;
  returnFromTask = null;
  currentCourse = '';
  lessonTopic = '';
  chosenDay = today();
}
function courseOptions(current, all = false) {
  const option = (id, title) =>
    '<option value="' +
    esc(id) +
    '" ' +
    (id === current ? 'selected' : '') +
    '>' +
    esc(title) +
    '</option>';
  return (
    (all ? option('*', 'All courses') : '') +
    option('', 'General study') +
    plan()
      .courses.map((c) => option(c.id, c.title))
      .join('')
  );
}
function taskRows(tasks, showCourse = true) {
  return tasks
    .slice()
    .sort((a, b) =>
      ((a.date || '9999') + (a.time || '24')).localeCompare((b.date || '9999') + (b.time || '24'))
    )
    .map((t) => {
      const c = courseBy(t.course),
        color = c?.color || COLORS[0];
      const meta = [
        showCourse ? c?.title || 'General study' : '',
        t.date ? niceDay(asDate(t.date)) : '',
        t.time || '',
      ]
        .filter(Boolean)
        .join(' · ');
      const attr = ' data-val="' + esc(t.id) + '" ';
      return (
        '<div class="taskrow" style="--color:' +
        color +
        '">' +
        '<button class="check" data-do="done" ' +
        attr +
        'aria-label="Complete ' +
        esc(t.title) +
        '" title="Mark complete">' +
        icon('Check') +
        '</button>' +
        '<button class="task-name" data-do="editTask" ' +
        attr +
        'title="Edit task">' +
        esc(t.title) +
        (meta ? '<small>' + esc(meta) + '</small>' : '') +
        '</button>' +
        bare('focusTask', 'CirclePlay', 'Focus on this task', t.id) +
        bare('editTask', 'Pencil', 'Edit task', t.id) +
        '</div>'
      );
    })
    .join('');
}
function openTasks() {
  if (taskFilter && taskFilter !== '*' && !courseBy(taskFilter)) taskFilter = '*';
  const tasks = plan().tasks.filter((t) => taskFilter === '*' || t.course === taskFilter);
  const sets = [
    ...plan().courses.map((c) => [c.id, c.title, c.color]),
    ['', 'General study', COLORS[0]],
  ];
  const body = sets
    .filter(([id]) => tasks.some((t) => t.course === id))
    .map(
      ([id, title, color]) =>
        '<div><div class="row"><i class="dot" style="--color:' +
        color +
        '"></i><h3 class="breakword">' +
        esc(title) +
        '</h3></div>' +
        taskRows(
          tasks.filter((t) => t.course === id),
          false
        ) +
        '</div>'
    )
    .join('');
  modal(
    'tasks',
    'Tasks',
    '<div class="stack"><div class="row">' +
      '<select aria-label="Filter by course" name="taskFilter">' +
      courseOptions(taskFilter, true) +
      '</select>' +
      btn('newTask', 'Add task', 'Plus', 'primary') +
      '</div>' +
      (body ||
        empty(
          'ListChecks',
          'A clear list',
          'Add a task, then start a focus session from the play button.'
        )) +
      '<div class="sep"></div><div class="row between">' +
      btn('newCourse', 'New course', 'BookOpen', 'link') +
      btn('planner', 'Weekly planner', 'CalendarDays', 'link') +
      '</div></div>',
    { style: 'drawer' }
  );
}
function listReturn() {
  if (view === 'planner') return openPlanner;
  if (view === 'course') {
    const id = currentCourse;
    return () => openCourse(id);
  }
  return openTasks;
}
function taskPanel(id) {
  const old = taskBy(id);
  const parent = view,
    back = listReturn();
  returnFromTask = back;
  const source =
    parent === 'course'
      ? currentCourse
      : parent === 'tasks' && taskFilter !== '*'
      ? taskFilter
      : plan().selected;
  const date = parent === 'planner' ? chosenDay : '';
  modal(
    'taskEdit',
    old ? 'Edit task' : 'New task',
    '<form class="stack" id="taskForm">' +
      '<input type="hidden" name="id" value="' +
      esc(old?.id || '') +
      '">' +
      field(
        'Task',
        '<input name="title" placeholder="Lecture 1 · Introduction" value="' +
          esc(old?.title || '') +
          '" maxlength="200" required>'
      ) +
      field('Course', '<select name="course">' + courseOptions(old?.course ?? source) + '</select>') +
      '<div class="grid">' +
      field(
        'Date (optional)',
        '<input type="date" name="date" min="1900-01-01" max="2200-12-31" value="' +
          esc(old?.date ?? date) +
          '">'
      ) +
      field('Time (optional)', '<input type="time" name="time" value="' + esc(old?.time || '') + '">') +
      '</div>' +
      '<div class="row between">' +
      (old
        ? btn('deleteTask', 'Delete', 'Trash2', 'link destructive', old.id)
        : btn('back', 'Cancel', '', 'link')) +
      '<button class="primary">' +
      (old ? 'Save changes' : 'Add task') +
      '</button></div></form>',
    { back, focus: '[name=title]' }
  );
}
forms.taskForm = async (data) => {
  need(data.title.trim(), 'Give your task a title.');
  need(!data.time || data.date, 'Choose a date for this time.');
  const task = { ...data, id: data.id || uid(), title: data.title.trim() };
  await change((p) => {
    p.tasks = data.id
      ? p.tasks.map((t) => (t.id === data.id ? { ...t, ...task } : t))
      : [...p.tasks, task];
  });
  taskFilter = '*';
  if (task.date) chosenDay = task.date;
  returnFromTask();
  toast(data.id ? 'Task updated.' : 'Task added.');
};
async function removeTask(id, back, done) {
  const task = taskBy(id),
    index = plan().tasks.findIndex((t) => t.id === id);
  if (!task) return;
  await change((p) => {
    p.tasks = p.tasks.filter((t) => t.id !== id);
  });
  undoTask = { task, index, back, name: doc.name, until: Date.now() + 6500 };
  back();
  toast(done ? 'Task complete.' : 'Task deleted.', 'undo', 'Undo');
}
actions.undo = async () => {
  const saved = undoTask;
  if (!saved || saved.name !== doc.name || saved.until < Date.now() || taskBy(saved.task.id)) return;
  await change((p) => p.tasks.splice(saved.index, 0, saved.task));
  undoTask = null;
  saved.back();
};
actions.done = async (id, b) => {
  const back = listReturn();
  b.closest('.taskrow').classList.add('done');
  try {
    await removeTask(id, back, true);
  } catch (e) {
    b.closest('.taskrow')?.classList.remove('done');
    throw e;
  }
};
actions.tasks = () => {
  taskFilter = '*';
  openTasks();
};
actions.newTask = () => taskPanel('');
actions.editTask = taskPanel;
actions.deleteTask = (id) => removeTask(id, returnFromTask, false);
actions.focusTask = async (id) => {
  const task = taskBy(id);
  if (!task) return;
  need(!started(clock()) || clock().mode, 'Finish or reset the current focus session first.');
  if (clock().mode) await commit({ type: 'mode', mode: 0 });
  await change((p) => {
    p.selected = task.course;
    p.task = id;
  });
  dismiss();
  await actions.toggle();
};
