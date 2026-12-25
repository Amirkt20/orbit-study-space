/* CC0 performances streamed on demand. A chosen local file never leaves the device. */
const tracks = {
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
    pending = false;
  const audio = new Audio();
  audio.loop = true;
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
    b.classList.toggle('playing', !!active);
    b.title = active ? tracks[active].title : 'Sounds';
    b.innerHTML = icon(active ? 'AudioLines' : 'Headphones') + '<span>Sounds</span>';
    b.setAttribute('aria-label', active ? 'Sounds, playing ' + tracks[active].title : 'Sounds');
    if (view === 'sounds')
      document.querySelectorAll('[data-do="playTrack"]').forEach((el) => {
        const playing = el.dataset.val === active;
        el.setAttribute('aria-pressed', String(playing));
        el.querySelector('.trackControl').innerHTML = icon(
          playing ? (pending ? 'Loader' : 'Pause') : 'Play'
        );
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
      stop();
      return;
    }
    stop();
    const n = requestNo;
    const track = tracks[id];
    if (!track) return;
    active = id;
    sync();
    try {
      if (track.icon && id !== 'own') {
        ambient(id);
        return;
      }
      pending = true;
      sync();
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
      openSounds();
      play('own');
    },
  };
})();
