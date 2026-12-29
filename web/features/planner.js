let chosenDay = today();
function openPlanner() {
  const d = asDate(chosenDay),
    monday = new Date(range(1, d)[0]);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const items = plan().tasks.filter((t) => t.date === chosenDay);
  const exams = papersFor('*');
  const datedExams = exams.filter((e) => e.date === chosenDay);
  const unscheduled = plan().tasks.filter((t) => !t.date);
  const body =
    '<div class="stack">' +
    plannerExamSummary(exams) +
    '<div class="row between wrap"><div class="row">' +
    bare('weekPrev', 'ChevronLeft', 'Previous week') +
    '<h3>' +
    format(d, { month: 'long', year: 'numeric' }) +
    '</h3>' +
    bare('weekNext', 'ChevronRight', 'Next week') +
    '</div><div class="row">' +
    '<span class="caption row">' +
    icon('Clock3') +
    '<span id="latest">' +
    shortTime(Date.now()) +
    '</span></span>' +
    btn('today', 'Today', '', 'secondary small') +
    '</div></div>' +
    '<div class="week">' +
    week
      .map((day) => {
        const key = dateKey(day),
          n = plan().tasks.filter((t) => t.date === key).length,
          paperCount = exams.filter((e) => e.date === key).length;
        return (
          '<button data-do="chooseDay" class="' +
          (key === today() ? 'today' : '') +
          '" data-val="' +
          key +
          '" aria-pressed="' +
          (key === chosenDay) +
          '" aria-label="' +
          format(day, { dateStyle: 'full' }) +
          ', ' +
          plural(n, 'task') +
          (paperCount ? ', ' + plural(paperCount, 'exam') : '') +
          '"><small>' +
          format(day, { weekday: 'short' }) +
          '</small><b>' +
          day.getDate() +
          '</b><em style="opacity:' +
          (paperCount ? '1;background:#ffbc83' : n ? 1 : 0) +
          '"></em></button>'
        );
      })
      .join('') +
    '</div>' +
    '<div class="row between wrap"><h3>' +
    format(d, { weekday: 'long', month: 'short', day: 'numeric' }) +
    '</h3>' +
    btn('newTask', 'Add task', 'Plus', 'primary small') +
    '</div>' +
    datedExams.map(examRow).join('') +
    (items.length
      ? '<div>' + taskRows(items) + '</div>'
      : empty('CalendarCheck', 'No tasks scheduled', 'Pick a time to study or leave the day open.')) +
    (unscheduled.length
      ? '<div class="sep"></div><div><h3>Unscheduled</h3>' + taskRows(unscheduled) + '</div>'
      : '') +
    '</div>';
  modal('planner', 'Weekly planner', body, { style: 'wide' });
}
actions.planner = openPlanner;
actions.today = () => {
  chosenDay = today();
  openPlanner();
};
actions.chooseDay = (key) => {
  chosenDay = key;
  openPlanner();
};
actions.weekPrev = () => actions.chooseDay(dateKey(addDays(asDate(chosenDay), -7)));
actions.weekNext = () => actions.chooseDay(dateKey(addDays(asDate(chosenDay), 7)));
