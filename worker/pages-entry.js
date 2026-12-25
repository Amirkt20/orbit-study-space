/* Cloudflare Pages direct upload adapter. Assets stay outside the API Worker. */
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (pathname === '/api/health') {
      try {
        const ready = await env.DB.prepare(
          "SELECT COUNT(*) AS n FROM sqlite_master WHERE type=? AND name IN ('profiles','logins','checks','sessions','focus_days')"
        ).bind('table').first();
        if (ready?.n === 5) return json({ ready: true });
      } catch {}
      return json({ ready: false }, 503);
    }
    try {
      return await accountApi(request, env, false, true);
    } catch {
      return json({ error: 'Unable to reach the study database. Please try again.' }, 503);
    }
  }
};
