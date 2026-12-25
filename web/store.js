/* File mode keeps profiles in this browser. The hosted app only stores anonymous plans locally. */
const localFile = !SERVER;
const prefix = 'orbit.v3.' + (localFile ? 'file.' : 'web.');
const ls = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(val));
    } catch {
      throw Error('Storage unavailable. Allow storage or free up space in this browser.');
    }
  },
  del(k) {
    localStorage.removeItem(prefix + k);
  },
};
const b64 = (data) => {
  const b = new Uint8Array(data);
  let str = '';
  for (let i = 0; i < b.length; i += 16000) str += String.fromCharCode(...b.subarray(i, i + 16000));
  return btoa(str);
};
const un64 = (str) => Uint8Array.from(atob(str), (ch) => ch.charCodeAt(0));
let currentKey = null;
async function keyFrom(raw) {
  return crypto.subtle.importKey('raw', un64(raw), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(doc, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return {
    iv: b64(iv),
    box: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes(JSON.stringify(doc)))),
  };
}
async function unlock(profile, key) {
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: un64(profile.iv) },
      key,
      un64(profile.box)
    );
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw Error('The username or password is incorrect.');
  }
}
const guest = () => ls.get('guest') || { name: '', revision: 0, state: newState(), history: [] };
async function saveLocal(doc, key, salt) {
  if (!doc.name) {
    ls.set('guest', doc);
    return;
  }
  const name = doc.name,
    profile = {
      name,
      salt,
      revision: doc.revision,
      ...(await seal(doc, key)),
      scores: doc.history.map((r) => r.spans),
    };
  ls.set('profile.' + canonical(name), profile);
}
async function rpc(path, body = {}) {
  let r;
  try {
    r = await fetch('/api/' + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-orbit': '1' },
      body: JSON.stringify(body),
    });
  } catch {
    throw Error('No connection. Reconnect and try again.');
  }
  if (!r.headers.get('content-type')?.includes('application/json'))
    throw Error('Sign in to the site again and refresh.');
  const result = await r.json();
  if (!r.ok)
    throw Object.assign(Error(result.error || 'Please try again.'), { conflict: result.conflict });
  return result;
}
async function loadUser(previous) {
  if (SERVER) {
    const doc = await rpc(
      'current',
      previous ? { name: previous.name, revision: previous.revision } : {}
    );
    return doc.unchanged ? previous : doc.name ? doc : guest();
  }
  try {
    const auth = JSON.parse(sessionStorage.getItem(prefix + 'auth'));
    if (auth) {
      currentKey = await keyFrom(auth.raw);
      return await unlock(ls.get('profile.' + auth.handle), currentKey);
    }
  } catch {
    currentKey = null;
  }
  return guest();
}
async function enter(register, name, password, plan) {
  checkCredentials(name, password);
  let result;
  if (SERVER) result = await rpc(register ? 'register' : 'login', { name, password, plan });
  else {
    const handle = canonical(name),
      profile = ls.get('profile.' + handle);
    if (register && profile) throw Error('That username is already taken.');
    if (!register && !profile) throw Error('The username or password is incorrect.');
    if (!crypto.subtle) throw Error('Open the saved file in a current browser to create an account.');
    const salt = profile?.salt || randomHex();
    const raw = b64(await passwordBits(password, salt, 600000));
    const key = await keyFrom(raw);
    if (register) {
      const g = guest();
      result = { ...g, name, state: newState(plan), revision: 0 };
      await saveLocal(result, key, salt);
    } else result = await unlock(profile, key);
    currentKey = key;
    sessionStorage.setItem(prefix + 'auth', JSON.stringify({ handle, raw }));
  }
  if (register) {
    if (SERVER) ls.set('guest', { ...guest(), state: newState() });
    else ls.del('guest');
  }
  return result;
}
async function leave() {
  if (SERVER) await rpc('logout');
  else {
    sessionStorage.removeItem(prefix + 'auth');
    currentKey = null;
  }
  return guest();
}
async function updateDoc(doc, action) {
  let outcome;
  if (doc.name && SERVER) {
    outcome = await rpc('act', { name: doc.name, action, revision: doc.revision });
  } else {
    const key = doc.name ? 'profile.' + canonical(doc.name) : 'guest',
      prev = ls.get(key);
    if ((prev?.revision || 0) !== doc.revision)
      throw Object.assign(Error('Updated in another tab. Please try again.'), { conflict: true });
    outcome = { ...transition(doc.state, action), revision: doc.revision + 1 };
  }
  const next = {
    name: doc.name,
    revision: outcome.revision,
    state: outcome.state,
    history: outcome.record ? [outcome.record, ...doc.history] : doc.history,
    now: outcome.now,
  };
  if (!doc.name || localFile)
    await saveLocal(next, currentKey, doc.name && ls.get('profile.' + canonical(doc.name)).salt);
  return { next, event: outcome.event, record: outcome.record };
}
async function scores(from, to, page = 0) {
  if (SERVER) return rpc('scores', { from, to, page });
  let rows = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix + 'profile.')) continue;
    const profile = ls.get(key.slice(prefix.length));
    if (profile) rows.push(...profile.scores.map((spans) => ({ name: profile.name, spans })));
  }
  const all = scoreRows(rows, from, to);
  all.forEach((v, i) => {
    v.position = i > 0 && all[i - 1].dur === v.dur ? all[i - 1].position : i + 1;
  });
  return { rows: all.slice(page * 25, (page + 1) * 25), more: all.length > (page + 1) * 25 };
}
