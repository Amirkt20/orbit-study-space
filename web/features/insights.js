function openInsights() {
  const [a, b] = range(0),
    [start] = range(1);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)),
    minutes = days.map((d) => total(+d, +addDays(d, 1)));
  const maxMs = Math.max(60000, ...minutes),
    todayMs = total(a, b),
    goal = plan().settings.goal * 60000;
  const metric = (label, value) =>
    '<div class="card"><span class="caption">' +
    label +
    '</span><div class="metric">' +
    value +
    '</div></div>';
  const chart = days
    .map(
      (d, i) =>
        '<div title="' +
        niceDay(d) +
        ' · ' +
        duration(minutes[i], true) +
        '"><small>' +
        duration(minutes[i]) +
        '</small><div class="bar ' +
        (minutes[i] ? '' : 'zero') +
        '" style="height:' +
        Math.max(3, (minutes[i] / maxMs) * 105) +
        'px"></div><small>' +
        format(d, { weekday: 'short' }) +
        '</small></div>'
    )
    .join('');
  const history = doc.history
    .slice(0, 40)
    .map(
      (r) =>
        '<div class="taskrow"><i class="dot" style="--color:' +
        (courseBy(r.course)?.color || COLORS[0]) +
        '"></i><div class="flex breakword"><span>' +
        esc(r.subject) +
        '</span><small class="truncate">' +
        niceDay(r.end) +
        ' · ' +
        shortTime(r.end) +
        (r.taskName ? ' · ' + esc(r.taskName) : '') +
        '</small></div><b>' +
        duration(r.dur, true) +
        '</b></div>'
    )
    .join('');
  const data =
    '<div class="stack"><div class="grid trio">' +
    metric('Today', duration(todayMs)) +
    metric('This week', duration(total(...range(1)))) +
    metric('Day streak', streak()) +
    '</div>' +
    '<div class="stack"><div class="row between"><h3>' +
    icon('Target') +
    'Daily goal</h3>' +
    btn('settings', duration(todayMs) + ' / ' + duration(goal), 'Pencil', 'link') +
    '</div><div class="track"><div style="width:' +
    min(100, (100 * todayMs) / goal) +
    '%"></div></div>' +
    '<div class="caption">' +
    (todayMs >= goal
      ? 'Goal reached. Take a moment to enjoy that.'
      : duration(goal - todayMs) + ' left to reach today’s goal.') +
    '</div></div>' +
    '<div class="card"><div class="row between"><h3>This week</h3><span class="caption">' +
    niceDay(start) +
    ' – ' +
    niceDay(days[6]) +
    '</span></div><div class="plot">' +
    chart +
    '</div></div>' +
    '<div class="row between"><h3>' +
    icon('History') +
    'Recent sessions</h3>' +
    (history ? btn('export', 'Export', 'Download', 'link') : '') +
    '</div>' +
    (history
      ? '<div>' + history + '</div>'
      : '<p class="caption">When you finish a focus session, your study time will appear here.</p>') +
    (!doc.name
      ? '<div class="row between wrap"><small>Guest history stays in this browser.</small>' +
        btn('register', 'Create account', '', 'link') +
        '</div>'
      : '') +
    '</div>';
  modal('insights', 'Study insights', data, { style: 'wide' });
}
actions.insights = openInsights;
actions.export = () => {
  const text = (val) => {
    let s = String(val);
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const rows = doc.history.map((r) =>
    [
      new Date(r.start).toISOString(),
      new Date(r.end).toISOString(),
      r.subject,
      r.taskName,
      Math.floor(r.dur / 1000),
      r.complete ? 'Full' : 'Partial',
    ]
      .map(text)
      .join(',')
  );
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(
    new Blob(['\uFEFFStart UTC,End UTC,Course,Task,Focus seconds,Session\r\n' + rows.join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    })
  );
  anchor.download = 'Orbit-' + today() + '.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 10000);
};
