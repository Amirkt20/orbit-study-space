/* Public domain and CC0 performances streamed on demand. A chosen local file never leaves the device. */
const tracks = {
  somebody: {
    title: 'Somebody Loves Me',
    by: 'Paul Whiteman Orchestra · 1924',
    genre: 'jazz',
    duration: '2:34',
    file: '7/77/Somebody_Loves_Me-Victor_19414-Paul_Whiteman_Orchestra.mp3',
  },
  copenhagen: {
    title: 'Copenhagen',
    by: 'Bix Beiderbecke & The Wolverines · 1924',
    genre: 'jazz',
    duration: '2:31',
    file: 'd/d1/BixBeiderbecke-Copenhagen.ogg',
  },
  krooked: {
    title: 'Krooked Blues',
    by: 'King Oliver’s Creole Jazz Band · 1923',
    genre: 'jazz',
    duration: '2:55',
    file: 'c/c6/King_Oliver%27s_Creole_Jazz_Band--_%22Krooked_Blues%22_%281923%29.ogg',
  },
  rhapsody: {
    title: 'Rhapsody in Blue',
    by: 'Gershwin & Paul Whiteman Orchestra · 1924',
    genre: 'jazz',
    duration: '9:06',
    file: '1/16/1st_recording_of_Rhapsody_In_Blue_-_Paul_Whiteman_Orch._and_George_Gershwin_piano_%281924_version%29.ogg',
  },
  jazzme: {
    title: 'Jazz Me Blues',
    by: 'Original Dixieland Jazz Band · 1921',
    genre: 'jazz',
    duration: '2:59',
    file: '6/62/OriginalDixielandJassBand-JazzMeBlues.ogg',
  },
  charleston: {
    title: 'The Charleston',
    by: 'Golden Gate Orchestra · 1925',
    genre: 'jazz',
    duration: '4:08',
    file: '7/76/Charleston_%281925%29_-_Edison_51542-R.ogg',
  },
  hotlips: {
    title: 'Hot Lips',
    by: 'Paul Whiteman Orchestra · 1922',
    genre: 'jazz',
    duration: '3:13',
    file: '0/0f/Hot_Lips.ogg',
  },
  stable: {
    title: 'Livery Stable Blues',
    by: 'Original Dixieland Jazz Band · 1917',
    genre: 'jazz',
    duration: '3:10',
    file: '4/42/ODJB_Livery_Stable_Blues_1917.ogg',
  },
  onestep: {
    title: 'Dixie Jass Band One-Step',
    by: 'Original Dixieland Jazz Band · 1917',
    genre: 'jazz',
    duration: '2:35',
    file: '0/00/OriginalDixielandJassBand_DixieJassBandOneStep1917.ogg',
  },
  tiger: {
    title: 'Tiger Rag',
    by: 'Original Dixieland Jazz Band · 1918',
    genre: 'jazz',
    duration: '3:05',
    file: 'e/ea/Tiger_Rag_ODJB.ogg',
  },
  elise: {
    title: 'Für Elise',
    by: 'Beethoven · Gaodifan',
    genre: 'classical',
    duration: '2:57',
    file: '7/7b/FurElise.ogg',
  },
  mandolin: {
    title: 'Mandolin Concerto in C major',
    by: 'Vivaldi · The Milan Baroque Soloists',
    genre: 'classical',
    duration: '8:20',
    file: '6/60/Antonio_Vivaldi%2C_Mandolin_Concerto_in_C_major%2C_RV_425.ogg',
  },
  gymno: {
    title: 'Gymnopédie No. 3',
    by: 'Satie · Teknopazzo',
    genre: 'classical',
    duration: '2:36',
    file: 'c/ce/Gymnop%C3%A9die_no.3.ogg',
  },
  waltz: {
    title: 'Waltz in A minor, Op. 34 No. 2',
    by: 'Chopin · Luke Faulkner',
    genre: 'classical',
    duration: '5:03',
    file: '6/62/Chopin_-_Waltz_op._34_no_2.ogg',
  },
  siloti: {
    title: 'Prelude in B minor',
    by: 'Bach / Siloti · Felipe Sarro',
    genre: 'classical',
    duration: '4:26',
    file: 'e/e0/Bach-Siloti%2C_Prelude_in_B_minor_%28J._S._Bach%2C_arranged_Siloti%29%2C_arrangement_of_Prelude_in_E_minor_BWV_855a.ogg',
  },
  steppes: {
    title: 'In the Steppes of Central Asia',
    by: 'Borodin · Musopen Symphony Orchestra',
    genre: 'classical',
    duration: '7:38',
    file: 'b/be/Alexander_Borodin_-_In_The_Steppes_Of_Central_Asia.ogg',
  },
  posthumous: {
    title: 'Nocturne in C minor, Op. posth.',
    by: 'Chopin · Diana Hughes',
    genre: 'classical',
    duration: '3:13',
    file: 'a/a0/Chopin_Nocturne_21_in_C_minor_Posthumous_Diana_Hughes.ogg',
  },
  minstrel: {
    title: 'Chant du ménestrel',
    by: 'Glazunov · Musopen',
    genre: 'classical',
    duration: '3:52',
    file: '5/54/Alexander_Glazunov_-_chant_du_menestrel%2C_op._71.ogg',
  },
  rondo: {
    title: 'Introduction and Rondo Capriccioso',
    by: 'Saint-Saëns · Skidmore College Orchestra',
    genre: 'classical',
    duration: '9:21',
    file: 'f/ff/Camille_Saint-Saens_-_introduction_et_rondo_capriccioso%2C_op._28.ogg',
  },
  carnival: {
    title: 'Carnival Overture',
    by: 'Dvořák · US Air Force Band',
    genre: 'classical',
    duration: '10:56',
    file: 'b/b8/Antonin_Dvorak_-_carnival_overture%2C_op._92.ogg',
  },
  nocturne: {
    title: 'Nocturne in E-flat',
    by: 'Chopin · Peter Johnston (Musopen)',
    duration: '4:19',
    file: '0/04/Chopin_Nocturne_No._2_in_E_Flat_Major%2C_Op._9.ogg',
  },
  romance: {
    title: 'Spanish Romance',
    by: 'Anonymous · Jim Greeninger (Musopen)',
    duration: '2:47',
    file: '3/33/Romance_An%C3%B3nimo_%28Jeux_interdits%29.ogg',
  },
  morning: {
    title: 'Morning Mood',
    by: 'Grieg · Musopen Symphony Orchestra',
    duration: '3:49',
    file: '1/1a/Musopen_-_Morning.ogg',
  },
  aria: {
    title: 'Goldberg Variations · Aria',
    by: 'Bach · Kimiko Ishizaka',
    duration: '5:00',
    file: '4/42/Goldberg_Variations_01_Aria.ogg',
  },
  moonlight: {
    title: 'Moonlight Sonata · Adagio',
    by: 'Beethoven · Paul Pitman (Musopen)',
    duration: '5:36',
    file: '4/48/Ludwig_van_Beethoven_-_sonata_no._14_in_c_sharp_minor_%27moonlight%27%2C_op._27_no._2_-_i._adagio_sostenuto.ogg',
  },
  granvals: {
    title: 'Gran Vals',
    by: 'Tárrega · Joni Ikäläinen',
    duration: '3:02',
    file: '9/95/Francisco_T%C3%A1rrega_-_Gran_Vals.ogg',
  },
  dreaming: {
    title: 'Träumerei',
    by: 'Schumann · Musopen',
    duration: '3:23',
    file: '0/06/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_vii._dreaming.ogg',
  },
  raindrop: {
    title: 'Raindrop Prelude',
    by: 'Chopin · Giorgi Latsabidze',
    duration: '5:14',
    file: 'd/d8/Chopin_Prelude_Op_28_N_15_Giorgi_Latsabidze_performs.ogg',
  },
  intermezzo: {
    title: 'Intermezzo in A major',
    by: 'Brahms · Musopen',
    duration: '5:28',
    file: '7/7e/Johannes_Brahms_-_klavierstucke%2C_op._118_-_ii._intermezzo.ogg',
  },
  peer: {
    title: 'Peer Gynt · Åse’s Death',
    by: 'Grieg · Musopen Symphony Orchestra',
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
const collections = [
  { title: 'All · ' + playlist.length, ids: playlist },
  { title: 'Jazz', label: 'Classic jazz', ids: playlist.filter((id) => tracks[id].genre === 'jazz') },
  {
    title: 'Classical',
    label: 'Classical',
    ids: playlist.filter((id) => tracks[id].genre === 'classical'),
  },
  { title: 'Originals', label: 'Original collection', ids: playlist.filter((id) => !tracks[id].genre) },
];
let browsing = 0;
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
    queue = 0,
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
  function skip(step, automatic = false) {
    // When browsing another genre, Next starts that collection. A natural
    // ending continues the queue that the user actually started.
    const group = automatic || view !== 'sounds' || browsing < 0 ? queue : browsing;
    const ids = collections[group].ids;
    const n = ids.indexOf(active);
    const start = step < 0 ? ids.length - 1 : 0;
    return play(ids[n < 0 ? start : mod(n + step, ids.length)], group);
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
    const chosen = collections[browsing] || collections[0];
    const title = active ? tracks[active].title : chosen.label || 'Study playlist';
    const status = pending ? 'Loading' : paused ? 'Paused' : 'Playing';
    const control = pending ? 'Loader' : active && !paused ? 'Pause' : 'Play';
    b.classList.toggle('playing', !!active && !paused);
    b.title = active ? title : 'Sounds';
    b.innerHTML = icon(active && !paused ? 'AudioLines' : 'Headphones') + '<span>Sounds</span>';
    b.setAttribute('aria-label', active ? 'Sounds, ' + status.toLowerCase() + ' ' + title : 'Sounds');
    if (view !== 'sounds') return;
    $('#trackName').textContent = title;
    $('#trackState').textContent = active ? status : chosen.ids.length + ' instrumentals';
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
  async function play(id, group = 0) {
    if (!Object.hasOwn(tracks, id)) return;
    if (tracks[id].file) queue = collections[group]?.ids.includes(id) ? group : 0;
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
      const paths =
        id === 'own'
          ? [localUrl]
          : src.endsWith('.mp3')
          ? [base + src]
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
              if (n === requestNo && !audio.loop && audio.ended) return skip(1, true);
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
    get group() {
      return queue;
    },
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
      openSounds(-1);
      play('own');
    },
  };
})();
