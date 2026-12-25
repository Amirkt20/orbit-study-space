const json = (value, status = 200, extra = {}) =>
  Response.json(value, { status, headers: { 'cache-control': 'private, no-store', ...extra } });
const digest = async (s) => hex(await crypto.subtle.digest('SHA-256', bytes(s)));
function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function accountApi(request, env, local, direct = false) {
  const url = new URL(request.url),
    header = (n) => request.headers.get(n) || '';
  // Direct Pages deployments authenticate Orbit profiles without trusting client identity headers.
  const owner = direct ? 'orbit-pages' : local ? 'local' : header('oai-authenticated-user-id');
  if (header('origin') && header('origin') !== url.origin)
    return json({ error: 'Open Orbit in its own tab.' }, 403);
  if (
    request.method !== 'POST' ||
    !header('content-type').includes('application/json') ||
    header('x-orbit') !== '1'
  )
    return json({ error: 'Unsupported request.' }, 405);
  if (!owner) return json({ error: 'Sign in to the site to use a shared account.' }, 401);
  const raw = await request.text();
  if (raw.length > 780000) return json({ error: 'Your study plan is too large.' }, 413);
  let body;
  try {
    body = JSON.parse(raw);
    need(body && typeof body === 'object', 'invalid');
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  const db = env.DB;
  if (!db) return json({error: 'Account storage is not connected yet.'}, 503);
  const query = (sql, ...params) => db.prepare(sql).bind(...params);
  const now = Date.now();
  const ticket = await digest(
    (header('cookie').match(/(?:^|;\s*)orbit_session=([\da-f]+)/) || [])[1] || ''
  );
  const cookie = (v, age) => ({
    'set-cookie':
      'orbit_session=' +
      v +
      '; Path=/; Max-Age=' +
      age +
      '; SameSite=Strict; HttpOnly' +
      (url.protocol === 'https:' ? '; Secure' : ''),
  });
  const route = url.pathname.split('/')[2];
  async function profileResult(profile, headers = {}) {
    const history = await query(
      'SELECT detail FROM sessions WHERE actor=? ORDER BY ended DESC LIMIT 10000',
      profile.id
    ).all();
    return json(
      {
        name: profile.username,
        revision: profile.revision,
        state: JSON.parse(profile.state),
        history: history.results.map((r) => JSON.parse(r.detail)),
        now,
      },
      200,
      headers
    );
  }
  if (route === 'logout') {
    await query('DELETE FROM logins WHERE ticket=?', ticket).run();
    return json({ ok: true }, 200, cookie('', 0));
  }
  if (route === 'login' || route === 'register') {
    const name = body.name,
      password = body.password;
    try {
      checkCredentials(name, password);
    } catch (e) {
      return json({ error: e.message }, 400);
    }
    const handle = canonical(name);
    const bucket = await digest(
      (header('cf-connecting-ip') || '') + owner + ':' + Math.floor(now / 600000)
    );
    const rate = await query(
      'INSERT INTO checks(bucket,until_ms,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts',
      bucket,
      now + 600000
    ).first();
    if (rate.attempts > 30) return json({ error: 'Too many attempts. Try again in 10 minutes.' }, 429);
    let account = await query('SELECT * FROM profiles WHERE handle=?', handle).first();
    if (route === 'register' && account) return json({ error: 'That username is already taken.' }, 409);
    const salt = account?.salt || randomHex();
    const verifier = hex(await passwordBits(password, salt, local ? 600000 : 100000));
    if (route === 'register') {
      let state;
      try {
        state = JSON.stringify(newState(body.plan));
      } catch (e) {
        return json({ error: e.message }, 400);
      }
      account = { id: uid(), username: name, state, revision: 0 };
      const created = await query(
        'INSERT INTO profiles(id,username,handle,owner,salt,verifier,state,stamp) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(handle) DO NOTHING',
        account.id,
        name,
        handle,
        owner,
        salt,
        verifier,
        state,
        uid()
      ).run();
      if (!created.meta.changes) return json({ error: 'That username is taken.' }, 409);
    } else if (!account || !same(verifier, account.verifier) || account.owner !== owner) {
      return json({ error: 'The username or password is incorrect.' }, 401);
    }
    const token = randomHex(),
      seconds = 30 * 24 * 3600;
    await db.batch([
      query('DELETE FROM logins WHERE ticket=? OR expires<?', ticket, now),
      query('DELETE FROM checks WHERE until_ms<?', now),
      query(
        'INSERT INTO logins(ticket,actor,expires) VALUES(?,?,?)',
        await digest(token),
        account.id,
        now + seconds * 1000
      ),
    ]);
    return profileResult(account, cookie(token, seconds));
  }
  const who = await query(
    'SELECT p.* FROM profiles p JOIN logins l ON l.actor=p.id WHERE ticket=? AND expires>? AND p.owner=?',
    ticket,
    now,
    owner
  ).first();
  if (route === 'current' && who && body.name === who.username && body.revision === who.revision)
    return json({ unchanged: true, now });
  if (route === 'current') return who ? profileResult(who) : json({ name: '', now });
  if (route === 'scores') {
    if (direct && !who) return json({error:'Sign in to see shared rankings.'},401);
    const { from, to } = body;
    if (
      !Number.isSafeInteger(from) ||
      !Number.isSafeInteger(to) ||
      (direct && (to - from < 22 * 3600000 || from % 900000 || to % 900000)) ||
      to <= from ||
      to - from > 367 * 86400000
    )
      return json({ error: 'Choose a ranking period.' }, 400);
    return json(await ranking(query, from, to, intIn(body.page, 0, 1000000) ? body.page : 0));
  }
  if (!who) return json({ error: 'Sign in again to continue.' }, 401);
  if (route !== 'act') return json({ error: 'Not found.' }, 404);
  if (who.revision !== body.revision || who.username !== body.name)
    return json(
      { error: 'Your plan changed on another device. Refreshed it here.', conflict: true },
      409
    );
  let outcome;
  try {
    outcome = transition(JSON.parse(who.state), body.action, now);
  } catch (e) {
    return json({ error: e.message }, 400);
  }
  const stamp = uid(),
    rec = outcome.record;
  const ops = [
    query(
      'UPDATE profiles SET state=?,revision=revision+1,stamp=? WHERE id=? AND revision=?',
      JSON.stringify(outcome.state),
      stamp,
      who.id,
      who.revision
    ),
  ];
  if (rec)
    ops.push(
      query(
        'INSERT INTO sessions(id,actor,started,ended,detail) SELECT ?,id,?,?,? FROM profiles WHERE id=? AND stamp=?',
        rec.id,
        rec.start,
        rec.end,
        JSON.stringify(rec),
        who.id,
        stamp
      )
    );
  if (rec) ops.push(recordTotals(query, rec, who.id, stamp));
  const result = await db.batch(ops);
  if (!result[0].meta.changes)
    return json({ error: 'Another tab updated your plan. Please try again.', conflict: true }, 409);
  return json({ ...outcome, revision: who.revision + 1, now });
}
async function serve(request, env, local = false) {
  try {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return await accountApi(request, env, local);
    if (Object.hasOwn(MEDIA, url.pathname)) {
      const buffer = Uint8Array.from(atob(MEDIA[url.pathname]), (s) => s.charCodeAt(0));
      return new Response(buffer, {
        headers: {
          'content-type': 'image/webp',
          'cache-control': 'public, max-age=31536000, immutable',
          'x-content-type-options': 'nosniff',
        },
      });
    }
    if (!['/', '/index.html'].includes(url.pathname)) return new Response('Not found', { status: 404 });
    return new Response(PAGE, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'referrer-policy': 'no-referrer',
        'x-content-type-options': 'nosniff',
        'cache-control': 'no-cache',
        'permissions-policy': 'camera=(), microphone=(), geolocation=()',
      },
    });
  } catch (e) {
    if (local) console.error(e.message);
    return json({ error: 'Unable to reach the study database. Please try again.' }, 500);
  }
}
export { serve };
export default {
  fetch(request, env) {
    return serve(request, env, false);
  },
};
