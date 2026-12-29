function openSettings() {
  const cfg = plan().settings,
    t = clock();
  const number = (name, value, cap, locked = false) =>
    '<input type="number" step="1" min="1" max="' +
    cap +
    '" name="' +
    name +
    '" value="' +
    value +
    '" ' +
    (locked ? 'readonly title="Finish the current session to edit"' : '') +
    ' required>';
  modal(
    'settings',
    'Focus settings',
    '<form class="stack" id="settingsForm"><div class="row between"><h3>' +
      icon('Timer') +
      'Timer lengths</h3><span class="caption">Minutes</span></div>' +
      '<div class="grid trio">' +
      MODES.map((m, i) =>
        field(m, number('m' + i, cfg.mins[i], i ? 120 : 240, started(t) && t.mode === i))
      ).join('') +
      '</div>' +
      (started(t) ? '<p class="foot">Finish or reset this timer to edit its duration.</p>' : '') +
      '<div class="grid">' +
      field('Long break after', number('after', cfg.after, 12)) +
      field('Daily goal in minutes', number('goal', cfg.goal, 1440)) +
      '</div>' +
      '<p class="caption">Set how many full focus sessions to complete before a long break. Short breaks come between them.</p><div class="sep"></div>' +
      sw('Start breaks automatically', 'auto', cfg.auto) +
      sw('Chime when a timer ends', 'chime', cfg.chime) +
      sw('New quote every 15 minutes', 'quotes', cfg.quotes) +
      '<div class="sep"></div><div class="row between">' +
      btn('defaults', 'Restore defaults', '', 'link') +
      '<button class="primary">Save changes</button></div>' +
      '<p class="foot"><kbd>Space</kbd> Start or pause &nbsp; <kbd>F</kbd> Focus view &nbsp; <kbd>Esc</kbd> Close</p></form>'
  );
}
actions.settings = openSettings;
actions.defaults = () => {
  const f = $('#settingsForm');
  defaults.mins.forEach((v, i) => {
    if (!f.elements['m' + i].readOnly) f.elements['m' + i].value = v;
  });
  for (const key of ['goal', 'after']) f.elements[key].value = defaults[key];
  for (const key of ['auto', 'chime', 'quotes']) f.elements[key].checked = defaults[key];
};
forms.settingsForm = async (data) => {
  const settings = {
    mins: [+data.m0, +data.m1, +data.m2],
    goal: +data.goal,
    after: +data.after,
    auto: !!data.auto,
    chime: !!data.chime,
    quotes: !!data.quotes,
  };
  await change((p) => {
    p.settings = settings;
  });
  dismiss();
  toast('Focus settings saved.');
};
function openScenes(group = 0) {
  solarThumb();
  const scenes = Object.entries(SCENES);
  const recent = scenes.filter(([, s]) => s.fresh).length;
  const visible = scenes.filter(([, s]) => !group || Boolean(s.fresh) === (group === 1));
  modal(
    'scenes',
    'Live scenes',
    '<div class="stack">' +
      '<div class="row between wrap">' +
      sw('Motion', 'motion', scene.motion) +
      '<label class="row">Dim <input type="range" min="0" max="60" value="' +
      scene.dim +
      '" name="dim" aria-label="Dim background"></label></div>' +
      tabs('sceneGroup', ['All · ' + scenes.length, 'New · ' + recent, 'Originals'], group) +
      '<div class="grid sceneGrid" style="--gallery:url(' +
      IMAGES.gallery +
      ')">' +
      visible
        .map(
          ([id, s]) =>
            '<button class="scene" data-do="scene" data-val="' +
            id +
            '" aria-pressed="' +
            (scene.current === id) +
            '">' +
            sceneThumb(id) +
            (scene.current === id ? '<span class="checked">' + icon('Check') + '</span>' : '') +
            esc(s.title) +
            '</button>'
        )
        .join('') +
      '</div></div>',
    { style: 'wide' }
  );
}
actions.scenes = () => openScenes();
actions.sceneGroup = (id) => openScenes(Number(id));
actions.scene = (id) => {
  scene.choose(id);
  dismiss();
};
function openSounds(group = tracks[player.current]?.icon ? -1 : player.current ? player.group : 0) {
  browsing = group;
  const ambience = group < 0;
  const row = ([id, track]) =>
    '<button type="button" class="listrow" data-do="playTrack" data-val="' +
    id +
    '">' +
    icon(track.icon || 'Music2') +
    '<span class="flex truncate">' +
    esc(track.title) +
    '<small class="truncate">' +
    esc(track.by) +
    '</small></span>' +
    (track.duration ? '<small class="duration">' + track.duration + '</small>' : '') +
    '<span class="trackControl"></span></button>';
  const items = Object.entries(tracks);
  const sections = group ? [collections[group]] : collections.slice(1);
  const section = ({ label, ids }) =>
    '<section class="recordShelf"><h3>' +
    esc(label) +
    ' <span class="badge">' +
    ids.length +
    '</span></h3>' +
    ids.map((id) => row([id, tracks[id]])).join('') +
    '</section>';
  const volume = Math.round(player.volume * 100);
  modal(
    'sounds',
    'Sounds',
    '<div class="stack soundShelf">' +
      '<label class="row between">' +
      icon('Volume2') +
      '<span class="flex">Volume</span><input type="range" name="volume" min="0" max="100" value="' +
      volume +
      '"><span id="percent">' +
      volume +
      '%</span></label>' +
      '<div class="transport row"><span class="flex truncate" aria-live="polite"><small id="trackState"></small><span class="truncate" id="trackName"></span></span>' +
      bare('skipTrack', 'ChevronLeft', 'Previous instrumental', '-1') +
      '<button class="bare" id="toggleMusic" data-do="toggleMusic" aria-label="Play playlist"></button>' +
      bare('skipTrack', 'ChevronRight', 'Next instrumental', '1') +
      '</div>' +
      tabs('soundGroup', ['Music · ' + playlist.length, 'Ambience & files'], Number(ambience)) +
      (ambience
        ? '<div>' +
          items
            .filter(([, track]) => track.icon)
            .map(row)
            .join('') +
          '</div>' +
          '<input type="file" id="soundFile" accept="audio/*" hidden>' +
          btn('pickAudio', 'Choose your own audio', 'FileAudio') +
          '<p class="foot">Ambience works offline. Your own audio stays on this device.</p>'
        : '<div class="stack">' +
          tabs(
            'collection',
            collections.map((c) => c.title),
            group
          ) +
          '<div class="row between"><small>Play in order</small><button class="repeat row" id="repeatOne" data-do="repeatOne" aria-pressed="false">' +
          icon('RotateCcw') +
          'Repeat one</button></div>' +
          sections.map(section).join('') +
          '</div>' +
          sw('Start solar focus sessions with piano', 'solarMusic', ls.get('solarMusic', true)) +
          '<p class="foot">Music streams from Wikimedia Commons. Jazz recordings retain their original 78 rpm sound. Choose a collection to play only those tracks.</p>') +
      '</div>'
  );
  player.sync();
}
actions.sounds = () => openSounds();
actions.soundGroup = (id) => openSounds(id === '1' ? -1 : player.group);
actions.collection = (id) => openSounds(Number(id));
actions.playTrack = (id) => player.play(id, browsing);
actions.toggleMusic = () =>
  player.current ? player.play(player.current, player.group) : player.skip(1);
actions.skipTrack = (step) => player.skip(Number(step));
actions.repeatOne = () => player.setRepeat(!player.repeat);
actions.pickAudio = () => $('#soundFile').click();
function loginPanel(register) {
  if (doc.name) return openAccount();
  modal(
    'account',
    register ? 'Create account' : 'Welcome back',
    '<form id="authForm" class="stack">' +
      tabs('authMode', ['Sign in', 'Create account'], Number(register)) +
      '<input name="operation" type="hidden" value="' +
      (register ? 'register' : 'login') +
      '">' +
      field(
        'Username',
        '<input name="username" autocomplete="username" placeholder="Your username" autocapitalize="off" minlength="3" maxlength="24" required>'
      ) +
      field(
        'Password',
        '<span class="iconfield"><input name="password" type="password" autocomplete="' +
          (register ? 'new' : 'current') +
          '-password" placeholder="At least 8 characters" minlength="8" maxlength="128" required>' +
          bare('reveal', 'Eye', 'Show password') +
          '</span>'
      ) +
      '<button class="primary">' +
      (register ? 'Create account' : 'Sign in') +
      '</button>' +
      '<p class="caption">' +
      (localFile
        ? 'Offline edition. Accounts and rankings stay in this browser on this device.'
        : 'Accounts sync on this server. Your username and recorded focus time appear on the leaderboard.') +
      '</p>' +
      (register
        ? '<p class="caption">' +
          (localFile
            ? 'This guest plan and study history will move to your profile. Your username and study totals appear in local rankings.'
            : 'Your guest courses and tasks will move to your profile. Guest sessions stay on this device and do not count for rankings.') +
          '</p>'
        : '') +
      btn('dismiss', 'Continue as guest', '', 'link') +
      '</form>',
    { focus: '[name="username"]' }
  );
}
function openAccount() {
  if (!doc.name) return loginPanel(false);
  modal(
    'account',
    'My account',
    '<div class="stack"><div class="card row"><span class="ava">' +
      esc(Array.from(doc.name).slice(0, 2).join('')) +
      '</span><div class="flex"><h3 class="breakword">' +
      esc(doc.name) +
      '</h3><p class="caption">' +
      (localFile ? 'On this device' : 'Synced account') +
      '</p></div></div>' +
      '<div class="row between"><span>Study streak</span><span class="light">' +
      plural(streak(), 'day') +
      '</span></div>' +
      '<div class="row between"><span>Total focus</span><span class="light">' +
      duration(total(0, Date.now() + 86400000), true) +
      '</span></div>' +
      btn('insights', 'Study insights', 'ChartColumn') +
      btn('export', 'Export study history', 'Download') +
      btn('logout', 'Sign out', 'LogOut', 'link') +
      '</div>'
  );
}
actions.account = openAccount;
actions.register = () => loginPanel(true);
actions.authMode = (value) => loginPanel(value === '1');
actions.reveal = () => {
  const p = $('[name=password]'),
    b = $('[data-do=reveal]');
  p.type = p.type === 'password' ? 'text' : 'password';
  b.innerHTML = icon(p.type === 'password' ? 'Eye' : 'EyeOff');
  b.title = p.type === 'password' ? 'Show password' : 'Hide password';
  b.setAttribute('aria-label', b.title);
};
forms.authForm = async (data) => {
  need(!started(clock()), 'Finish or reset the guest timer before switching accounts.');
  const register = data.operation === 'register';
  const user = await enter(
    register,
    data.username.trim(),
    data.password,
    register ? plan() : undefined
  );
  clearUndo();
  dismiss();
  setDoc(user);
  toast('Welcome' + (register ? ' ' : ' back, ') + user.name + '!');
};
actions.logout = async () => {
  need(!started(clock()), 'Finish or reset the timer before signing out.');
  const next = await leave();
  clearUndo();
  player.stop();
  dismiss();
  setDoc(next);
  toast('Signed out.');
};
