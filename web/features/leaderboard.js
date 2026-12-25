let boardPeriod = 0,
  boardRequest = 0;
async function showRanks(period = 0, page = 0) {
  boardPeriod = Number(period);
  const requestId = ++boardRequest,
    [from, to] = range(boardPeriod);
  const when =
    niceDay(from) + (period ? ' – ' + niceDay(to - 1) : '') + ' · ' + new Date(from).getFullYear();
  modal(
    'ranks',
    'Leaderboard',
    '<div class="stack">' +
      tabs('period', ['Daily', 'Weekly', 'Monthly', 'Yearly'], boardPeriod) +
      '<div class="row between"><span class="caption">' +
      when +
      '</span>' +
      bare('refreshRanks', 'RotateCcw', 'Refresh rankings') +
      '</div>' +
      '<div id="ranking" aria-live="polite"><span class="caption">Loading study time…</span></div>' +
      '<div class="sep"></div><p class="foot">' +
      (localFile
        ? 'Offline rankings include accounts in this browser only.'
        : 'Shared rankings include signed-in students on this server.') +
      ' Only saved focus time counts. Periods follow your local time. Weeks start on Monday.</p>' +
      (!doc.name ? btn('register', 'Create an account to join', 'UserRoundPlus', 'primary') : '') +
      '</div>'
  );
  if (SERVER && !doc.name) {
    $('#ranking').innerHTML = empty(
      'Trophy',
      'Study together',
      'Sign in to see the rankings and compare your saved study time.',
      btn('account','Sign in','UserRound','secondary')
    );
    return;
  }
  let entries;
  try {
    entries = await scores(from, to, page);
  } catch (e) {
    if (view === 'ranks' && requestId === boardRequest) {
      $('#ranking').innerHTML = empty(
        'CloudOff',
        'Rankings unavailable',
        'Check your connection and try again.',
        btn('refreshRanks', 'Try again', 'RotateCcw')
      );
    }
    return;
  }
  if (view !== 'ranks' || requestId !== boardRequest) return;
  const rows = entries.rows;
  if (!rows.length) {
    $('#ranking').innerHTML = empty(
      'Trophy',
      'A fresh start',
      'No ranked sessions yet. Finish a focus session while signed in to take the first spot.',
      doc.name ? btn('home', 'Back to focus', 'Timer', 'secondary small') : ''
    );
    return;
  }
  const formatRow = (r, i) =>
    '<div class="rank ' +
    (doc.name === r.name ? 'self' : '') +
    '"><span class="position">' +
    (r.position || page * 25 + i + 1) +
    '</span><span class="ava">' +
    esc(Array.from(r.name).slice(0, 2).join('')) +
    '</span><span class="flex truncate">' +
    esc(r.name) +
    (doc.name === r.name ? ' · You' : '') +
    '</span><strong>' +
    duration(r.dur, true) +
    '</strong></div>';
  $('#ranking').innerHTML =
    rows.map(formatRow).join('') +
    (page || entries.more
      ? '<div class="row between">' +
        (page ? btn('boardPage', 'Previous', '', 'secondary small', page - 1) : '<span></span>') +
        (entries.more ? btn('boardPage', 'Next', '', 'secondary small', page + 1) : '') +
        '</div>'
      : '');
}
actions.ranks = () => showRanks();
actions.period = (value) => showRanks(Number(value));
actions.refreshRanks = () => showRanks(boardPeriod);
actions.boardPage = (value) => showRanks(boardPeriod, Number(value));
