/* Public domain and CC0 performances streamed on demand. A chosen local file never leaves the device. */
const tracks = {
  nocturne: {
    title: 'Nocturne in E-flat',
    by: 'Chopin · Peter Johnston (Musopen)',
    fresh: true,
    duration: '4:19',
    file: '0/04/Chopin_Nocturne_No._2_in_E_Flat_Major%2C_Op._9.ogg',
  },
  romance: {
    title: 'Spanish Romance',
    by: 'Anonymous · Jim Greeninger (Musopen)',
    fresh: true,
    duration: '2:47',
    file: '3/33/Romance_An%C3%B3nimo_%28Jeux_interdits%29.ogg',
  },
  morning: {
    title: 'Morning Mood',
    by: 'Grieg · Musopen Symphony Orchestra',
    fresh: true,
    duration: '3:49',
    file: '1/1a/Musopen_-_Morning.ogg',
  },
  aria: {
    title: 'Goldberg Variations · Aria',
    by: 'Bach · Kimiko Ishizaka',
    fresh: true,
    duration: '5:00',
    file: '4/42/Goldberg_Variations_01_Aria.ogg',
  },
  moonlight: {
    title: 'Moonlight Sonata · Adagio',
    by: 'Beethoven · Paul Pitman (Musopen)',
    fresh: true,
    duration: '5:36',
    file: '4/48/Ludwig_van_Beethoven_-_sonata_no._14_in_c_sharp_minor_%27moonlight%27%2C_op._27_no._2_-_i._adagio_sostenuto.ogg',
  },
  granvals: {
    title: 'Gran Vals',
    by: 'Tárrega · Joni Ikäläinen',
    fresh: true,
    duration: '3:02',
    file: '9/95/Francisco_T%C3%A1rrega_-_Gran_Vals.ogg',
  },
  dreaming: {
    title: 'Träumerei',
    by: 'Schumann · Musopen',
    fresh: true,
    duration: '3:23',
    file: '0/06/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_vii._dreaming.ogg',
  },
  raindrop: {
    title: 'Raindrop Prelude',
    by: 'Chopin · Giorgi Latsabidze',
    fresh: true,
    duration: '5:14',
    file: 'd/d8/Chopin_Prelude_Op_28_N_15_Giorgi_Latsabidze_performs.ogg',
  },
  intermezzo: {
    title: 'Intermezzo in A major',
    by: 'Brahms · Musopen',
    fresh: true,
    duration: '5:28',
    file: '7/7e/Johannes_Brahms_-_klavierstucke%2C_op._118_-_ii._intermezzo.ogg',
  },
  peer: {
    title: 'Peer Gynt · Åse’s Death',
    by: 'Grieg · Musopen Symphony Orchestra',
    fresh: true,
    duration: '4:34',
    file: '2/26/Peer_Gynt_Suite_No._1%2C_Op._46_-_II._Aase%27s_Death.ogg',
  },
  calm: {
    title: 'Gymnopédie No. 1',
    by: 'Erik Satie · Teknopazzo',
    file: 'b/b7/Gymnopedie_No._1..ogg',
  },
  prelude: {
    title: 'Prelude in C major',
    by: 'J. S. Bach · Kimiko Ishizaka',
    file: 'b/b6/Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier%2C_Book_1_-_01_Prelude_No._1_in_C_major%2C_BWV_846.ogg',
  },
  evening: {
    title: 'Gnossienne No. 1',
    by: 'Erik Satie · Jaan Patterson',
    file: 'c/c2/Jaan_Patterson_-_05_-_Gnossiennes_No1_ric_Alfred_Leslie_Satie.ogg',
  },
  rain: { title: 'Soft rain', by: 'Offline ambience', icon: 'CloudRain' },
  ocean: { title: 'Ocean waves', by: 'Offline ambience', icon: 'Waves' },
  air: { title: 'Deep brown noise', by: 'Offline ambience', icon: 'Wind' },
};
const playlist = Object.keys(tracks).filter((id) => tracks[id].file);
const player = (() => {
  let ctx,
    source,
    gain,
    shaper,
    lfo,
    lfoGain,
    localUrl,
    requestNo = 0;
  let active = '',
    volume = ls.get('volume', 0.36),
    repeat = ls.get('repeatOne', false),
    paused = false,
    pending = false;
  const audio = new Audio();
  function setRepeat(one) {
    repeat = one;
    audio.loop = active === 'own' || repeat;
    ls.set('repeatOne', repeat);
    sync();
  }
  function skip(step) {
    const n = playlist.indexOf(active);
    return play(playlist[mod(n < 0 ? (step < 0 ? -1 : 0) : n + step, playlist.length)]);
  }
  audio.preload = 'none';
  function ready() {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }
  function chime() {
    if (!ctx || ctx.state !== 'running') return;
    const oscillator = ctx.createOscillator(),
      level = ctx.createGain(),
      now = ctx.currentTime;
    oscillator.frequency.value = 690;
    level.gain.setValueAtTime(0.0001, now);
    level.gain.exponentialRampToValueAtTime(0.068, now + 0.03);
    level.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    oscillator.connect(level).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + 1.7);
  }
  function sync() {
    const b = $('#sounds');
    const title = active ? tracks[active].title : 'Study playlist';
    const status = pending ? 'Loading' : paused ? 'Paused' : 'Playing';
    const control = pending ? 'Loader' : active && !paused ? 'Pause' : 'Play';
    b.classList.toggle('playing', !!active && !paused);
    b.title = active ? title : 'Sounds';
    b.innerHTML = icon(active && !paused ? 'AudioLines' : 'Headphones') + '<span>Sounds</span>';
    b.setAttribute('aria-label', active ? 'Sounds, ' + status.toLowerCase() + ' ' + title : 'Sounds');
    if (view !== 'sounds') return;
    $('#trackName').textContent = title;
    $('#trackState').textContent = active ? status : playlist.length + ' instrumentals';
    const toggle = $('#toggleMusic');
    toggle.innerHTML = icon(control);
    const verb = pending
      ? 'Cancel'
      : paused
      ? 'Resume'
      : !active
      ? 'Play'
      : active && tracks[active].icon && active !== 'own'
      ? 'Stop'
      : 'Pause';
    toggle.setAttribute('aria-label', verb + ' ' + title);
    toggle.title = verb + ' ' + title;
    $('#repeatOne')?.setAttribute('aria-pressed', String(repeat));
    document.querySelectorAll('[data-do="playTrack"]').forEach((el) => {
      const selected = el.dataset.val === active;
      el.setAttribute('aria-pressed', String(selected && !paused));
      el.querySelector('.trackControl').innerHTML = icon(selected ? control : 'Play');
    });
  }
  function setVolume(value, persist = true) {
    volume = Number(value);
    audio.volume = volume;
    if (gain)
      gain.gain.setTargetAtTime(volume * (active === 'rain' ? 0.36 : 0.7), ctx.currentTime, 0.12);
    if (persist) ls.set('volume', volume);
  }
  function ambient(kind) {
    if (!ready()) throw Error('This browser does not support ambience.');
    source = ctx.createBufferSource();
    shaper = ctx.createBiquadFilter();
    gain = ctx.createGain();
    const length = ctx.sampleRate * 12,
      buf = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let n = 0; n < 2; n++) {
      const channel = buf.getChannelData(n);
      let value = 0;
      for (let j = 0; j < length; j++) {
        const white = Math.random() * 2 - 1;
        value = 0.983 * value + white * 0.029;
        channel[j] = kind === 'rain' ? 0.32 * white + 0.68 * value : value * 1.35;
      }
    }
    source.buffer = buf;
    source.loop = true;
    shaper.type = 'lowpass';
    shaper.frequency.value = kind === 'rain' ? 4500 : kind === 'air' ? 440 : 1800;
    source.connect(shaper).connect(gain).connect(ctx.destination);
    gain.gain.value = 0.0001;
    if (kind === 'ocean') {
      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      lfo.frequency.value = 0.111;
      lfoGain.gain.value = 1190;
      lfo.connect(lfoGain).connect(shaper.frequency);
      lfo.start();
      const swell = ctx.createGain();
      swell.gain.value = 0.46;
      source.disconnect();
      source.connect(swell).connect(shaper);
      const control = ctx.createGain();
      control.gain.value = 0.34;
      lfo.connect(control).connect(swell.gain);
    }
    source.start();
    setVolume(volume, false);
  }
  function stop() {
    ++requestNo;
    audio.onended = audio.onerror = null;
    paused = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (source) {
      source.stop();
      source.disconnect();
      source = null;
    }
    if (lfo) {
      lfo.stop();
      lfo.disconnect();
      lfo = null;
    }
    if (gain) {
      gain.disconnect();
      gain = null;
    }
    pending = false;
    active = '';
    sync();
  }
  async function play(id) {
    if (active === id) {
      if (pending || source) return stop();
      if (!paused) {
        audio.pause();
        paused = true;
        sync();
        return;
      }
      const previous = requestNo;
      pending = true;
      sync();
      try {
        await audio.play();
        if (previous === requestNo) {
          pending = paused = false;
          sync();
        }
      } catch {
        if (previous === requestNo) {
          stop();
          report(Error('Cannot resume this recording. Try playing it again.'));
        }
      }
      return;
    }
    stop();
    const n = requestNo;
    const track = tracks[id];
    if (!track) return;
    active = id;
    pending = !!track.file || id === 'own';
    audio.loop = id === 'own' || repeat;
    sync();
    try {
      if (track.icon && id !== 'own') {
        ambient(id);
        return;
      }
      audio.volume = volume;
      const base = 'https://upload.wikimedia.org/wikipedia/commons/';
      const src = track.file;
      let paths =
        id === 'own'
          ? [localUrl]
          : [base + 'transcoded/' + src + '/' + src.split('/').pop() + '.mp3', base + src];
      if (id !== 'own' && id !== 'calm' && audio.canPlayType('audio/ogg; codecs="vorbis"'))
        paths.reverse();
      for (const path of paths) {
        if (n !== requestNo) return;
        audio.src = path;
        try {
          await audio.play();
          if (n === requestNo) {
            audio.onended = () => {
              if (n === requestNo && !audio.loop && audio.ended) return skip(1);
            };
            audio.onerror = () => {
              if (n !== requestNo || !audio.error) return;
              stop();
              report(Error('Playback was interrupted. Try again or choose an offline sound.'));
            };
            pending = false;
            sync();
          }
          return;
        } catch {
          if (n !== requestNo) return;
        }
      }
      throw Error(
        id === 'own'
          ? 'Try a different audio file.'
          : 'Music could not load. Check your connection or choose an offline sound.'
      );
    } catch (err) {
      if (n === requestNo) {
        stop();
        report(err);
      }
    }
  }
  return {
    ready,
    chime,
    stop,
    play,
    skip,
    setRepeat,
    get repeat() {
      return repeat;
    },
    setVolume,
    get current() {
      return active;
    },
    get volume() {
      return volume;
    },
    sync,
    useFile(file) {
      if (!file) return;
      if (localUrl) URL.revokeObjectURL(localUrl);
      localUrl = URL.createObjectURL(file);
      if (active === 'own') stop();
      tracks.own = { title: file.name, by: 'Your device', icon: 'FileAudio' };
      openSounds(true);
      play('own');
    },
  };
})();
