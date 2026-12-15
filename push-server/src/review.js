/* /review - the exercise review pages and Asaf's decisions on them (15 Dec).
 *
 * Until now a review page went to the public repo and waited for Pages (5+ minutes, and a push cancelled the build in
 * progress), and a decision came back as a line he copied into the chat. Here both live behind one secret, in their own R2
 * bucket - never in KV, whose 1,000 writes a day are the reminder's and the sign-in's (a test battery spent them on 11 Dec).
 *
 * The key (secret REVIEW_KEY) reaches the server three ways: `Authorization: Bearer` (the tools), `?k=` on the first link he
 * opens (answered with a redirect that drops it from the address bar and sets a cookie scoped to /review), or that cookie
 * (the page's own media and its decision buttons, same origin). The cookie is SameSite=Lax, not Strict: a link tapped
 * in the chat is a cross-site navigation, and with Strict every later link would have to carry the key again. Anything without it is a plain 404: the route does not
 * admit it exists.
 *
 *   PUT    /review/p/<path>          a page or a file of it (Bearer only)              -> {ok, size}
 *   GET    /review/p/<path>          the page / file, with Range for the videos (Safari will not play an mp4 without it)
 *   DELETE /review/p/<path>          (Bearer only)
 *   POST   /review/d/<video>/<page>  his decisions, JSON, from the page's buttons         -> {ok, at}
 *   GET    /review/d/<video>/<page>  the latest decisions                                -> {at, decisions} | 404
 *   GET    /review/list?prefix=d/    what is stored under a prefix                       -> {items:[{key, size, at}]}
 *
 * Nothing here touches env.SUBS or the scheduled reminder. */
const SEG = '[A-Za-z0-9_][A-Za-z0-9_.-]{0,79}';
const PAGE_PATH = new RegExp(`^${SEG}(/${SEG}){0,3}$`);
const DEC_PATH = new RegExp(`^${SEG}/${SEG}$`);
const MAX_FILE = 95 * 1024 * 1024, MAX_DEC = 64 * 1024, COOKIE = 'rk';
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json; charset=utf-8', mp4: 'video/mp4', jpg: 'image/jpeg',
  jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8' };
const PRIVATE = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

const js = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...PRIVATE, 'Content-Type': TYPES.json } });
const notFound = () => new Response('not found', { status: 404, headers: PRIVATE });
function same(a, b) {            /* constant time over the longer string */
  if (!a || !b) return false;
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
function cookieKey(req) {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}
function typeOf(path) { const e = (path.match(/\.([a-z0-9]+)$/i) || [])[1]; return TYPES[(e || '').toLowerCase()] || 'application/octet-stream'; }

export async function reviewRoute(req, env, url) {
  const p = url.pathname;
  if (p !== '/review' && !p.startsWith('/review/')) return null;
  const want = env.REVIEW_KEY || '';
  if (!want || !env.REVIEW) return notFound();
  const bearer = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const q = url.searchParams.get('k') || '';
  const tool = same(bearer, want);
  if (!tool && !same(q, want) && !same(cookieKey(req), want)) return notFound();

  /* the key in a link: set the cookie and send him to the same address without it */
  if (q && req.method === 'GET') {
    url.searchParams.delete('k');
    return new Response(null, { status: 303, headers: { ...PRIVATE, Location: url.pathname + (url.search || ''),
      'Set-Cookie': `${COOKIE}=${encodeURIComponent(want)}; Path=/review; Max-Age=${60 * 86400}; HttpOnly; Secure; SameSite=Lax` } });
  }

  if (p.startsWith('/review/p/')) {
    const path = decodeURIComponent(p.slice('/review/p/'.length));
    if (!PAGE_PATH.test(path) || path.includes('..')) return notFound();
    const key = 'p/' + path;
    if (req.method === 'PUT') {
      if (!tool) return notFound();
      const len = +req.headers.get('Content-Length') || 0;
      if (len > MAX_FILE) return js({ error: 'too large' }, 413);
      const body = await req.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAX_FILE) return js({ error: 'bad size' }, 400);
      await env.REVIEW.put(key, body, { httpMetadata: { contentType: typeOf(path) } });
      return js({ ok: true, size: body.byteLength });
    }
    if (req.method === 'DELETE') { if (!tool) return notFound(); await env.REVIEW.delete(key); return js({ ok: true }); }
    if (req.method === 'GET' || req.method === 'HEAD') {
      const head = await env.REVIEW.head(key);
      if (!head) return notFound();
      const size = head.size, type = (head.httpMetadata && head.httpMetadata.contentType) || typeOf(path);
      const m = (req.headers.get('Range') || '').match(/^bytes=(\d*)-(\d*)$/);
      let start = 0, end = size - 1, partial = false;
      if (m && (m[1] || m[2])) {
        if (m[1]) { start = +m[1]; end = m[2] ? Math.min(+m[2], size - 1) : size - 1; } else { start = Math.max(0, size - +m[2]); }
        if (start > end || start >= size) return new Response(null, { status: 416, headers: { ...PRIVATE, 'Content-Range': `bytes */${size}` } });
        partial = true;
      }
      const h = { ...PRIVATE, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(end - start + 1) };
      if (partial) h['Content-Range'] = `bytes ${start}-${end}/${size}`;
      if (req.method === 'HEAD') return new Response(null, { status: partial ? 206 : 200, headers: h });
      const o = await env.REVIEW.get(key, partial ? { range: { offset: start, length: end - start + 1 } } : undefined);
      if (!o) return notFound();
      return new Response(o.body, { status: partial ? 206 : 200, headers: h });
    }
    return notFound();
  }

  if (p.startsWith('/review/d/')) {
    const path = decodeURIComponent(p.slice('/review/d/'.length));
    if (!DEC_PATH.test(path)) return notFound();
    if (req.method === 'POST') {
      const len = +req.headers.get('Content-Length') || 0;
      if (len > MAX_DEC) return js({ error: 'too large' }, 413);
      let b; try { b = await req.json(); } catch { return js({ error: 'bad json' }, 400); }
      if (!b || typeof b !== 'object' || typeof b.decisions !== 'object' || b.decisions === null) return js({ error: 'no decisions' }, 400);
      const at = new Date().toISOString();
      const rec = JSON.stringify({ at, page: path, line: String(b.line || '').slice(0, 2000), decisions: b.decisions });
      if (rec.length > MAX_DEC) return js({ error: 'too large' }, 413);
      /* the latest, and every version beside it: a later tap never erases what he said before */
      await env.REVIEW.put('d/' + path + '.json', rec, { httpMetadata: { contentType: TYPES.json } });
      await env.REVIEW.put('h/' + path + '/' + at.replace(/[:.]/g, '-') + '.json', rec, { httpMetadata: { contentType: TYPES.json } });
      return js({ ok: true, at });
    }
    if (req.method === 'GET') {
      const o = await env.REVIEW.get('d/' + path + '.json');
      if (!o) return js({ error: 'none' }, 404);
      return new Response(o.body, { headers: { ...PRIVATE, 'Content-Type': TYPES.json } });
    }
    return notFound();
  }

  if (p === '/review/list' && req.method === 'GET' && tool) {
    const prefix = (url.searchParams.get('prefix') || '').slice(0, 200), items = []; let cursor;
    do {
      const r = await env.REVIEW.list({ prefix, cursor, limit: 1000 });
      for (const o of r.objects) items.push({ key: o.key, size: o.size, at: o.uploaded.toISOString() });
      cursor = r.truncated ? r.cursor : null;
    } while (cursor && items.length < 5000);
    return js({ items });
  }
  return notFound();
}
