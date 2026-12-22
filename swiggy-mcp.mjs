// Swiggy Study Tables prototype: Netlify Function (serverless equivalent of server.js).
// Zero npm dependencies. Uses encrypted HttpOnly cookies so each visitor has an isolated,
// stateless Swiggy Dineout MCP session (read-only: search, details, available slots).

import crypto from 'node:crypto';

const MCP = 'https://mcp.swiggy.com';
const ALLOWED_TOOLS = new Set([
  'search_restaurants_dineout',
  'get_restaurant_details',
  'get_available_slots',
  'get_booking_status',
]);

const COOKIE_PENDING = 'st_pending';
const COOKIE_AUTH = 'st_auth';

// Set COOKIE_SECRET in Netlify Environment Variables for a unique per-site encryption key.
const SECRET_KEY = crypto
  .createHash('sha256')
  .update(
    process.env.COOKIE_SECRET ||
      process.env.SITE_ID ||
      process.env.URL ||
      'study-tables-netlify-default-key'
  )
  .digest();

// Cache dynamic client registration per redirect URI within warm function instances.
const clientCache = new Map();

const b64 = (buf) =>
  buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function seal(obj) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', SECRET_KEY, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(obj), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${b64(iv)}.${b64(tag)}.${b64(data)}`;
}

function unseal(val) {
  if (!val) return null;
  try {
    const parts = val.split('.');
    if (parts.length !== 3) return null;
    const [iv, tag, data] = parts.map((p) => Buffer.from(p, 'base64url'));
    const decipher = crypto.createDecipheriv('aes-256-gcm', SECRET_KEY, iv);
    decipher.setAuthTag(tag);
    const out = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    return JSON.parse(out);
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const raw = req.headers.get('cookie') || '';
  const map = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = decodeURIComponent(v);
  }
  return map;
}

function makeCookie(name, value, maxAgeSec, isHttps) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

function isConnected(auth) {
  return Boolean(auth && auth.t && Date.now() < auth.e - 60000);
}

async function registerClient(redirectUri) {
  if (clientCache.has(redirectUri)) return clientCache.get(redirectUri);
  const r = await fetch(`${MCP}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: 'Study Tables student prototype',
      redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: 'mcp:tools',
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || !body.client_id) {
    throw new Error(
      `Swiggy did not accept this app (${r.status}). ${body.error_description || body.error || ''}`.trim()
    );
  }
  clientCache.set(redirectUri, body.client_id);
  return body.client_id;
}

async function rpc(auth, method, params, notify = false) {
  const id = notify ? undefined : Math.floor(Math.random() * 1e9) + 1;
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    Authorization: `Bearer ${auth.t}`,
    'MCP-Protocol-Version': '2025-06-18',
  };
  if (auth.s) headers['Mcp-Session-Id'] = auth.s;

  const r = await fetch(`${MCP}/dineout`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    signal: AbortSignal.timeout(20000),
  });

  const sid = r.headers.get('mcp-session-id');
  if (sid) auth.s = sid;

  if (r.status === 401 || r.status === 419) {
    auth.t = null;
    auth.s = null;
    throw new Error('Your Swiggy login has ended. Please connect again.');
  }
  if (r.status === 429) {
    throw new Error('Swiggy asked us to slow down. Please wait a minute.');
  }
  if (notify) return null;

  const text = await r.text();
  if (!r.ok) {
    const err = new Error(`Swiggy returned an error (${r.status}).`);
    err.httpStatus = r.status;
    throw err;
  }

  let msg = null;
  if ((r.headers.get('content-type') || '').includes('text/event-stream')) {
    for (const line of text.split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue;
      try {
        const m = JSON.parse(line.slice(5));
        if (m.id === id) msg = m;
      } catch {
        // keep reading
      }
    }
  } else {
    msg = JSON.parse(text);
  }

  if (!msg) throw new Error('Swiggy sent an empty reply.');
  if (msg.error) throw new Error(msg.error.message || 'Swiggy returned an error.');
  return msg.result;
}

async function ensureSession(auth, force = false) {
  if (!isConnected(auth)) throw new Error('Connect Swiggy first.');
  if (!force && auth.s && Array.isArray(auth.k)) return false;

  auth.s = null;
  await rpc(auth, 'initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'study-tables-prototype', version: '0.1.0' },
  });
  await rpc(auth, 'notifications/initialized', {}, true);
  const list = await rpc(auth, 'tools/list', {});
  const slotTool = (list.tools || []).find((t) => t.name === 'get_available_slots');
  auth.k = Object.keys((slotTool && slotTool.inputSchema && slotTool.inputSchema.properties) || {});
  return true;
}

function slotArgs(auth, { restaurantId, latitude, longitude, date, guests }) {
  const keys =
    Array.isArray(auth.k) && auth.k.length
      ? auth.k
      : ['restaurantId', 'latitude', 'longitude', 'date', 'guests'];
  const out = {};
  for (const key of keys) {
    const k = key.toLowerCase();
    if (k.includes('restaurant')) out[key] = String(restaurantId);
    else if (k.startsWith('lat')) out[key] = latitude;
    else if (k.startsWith('lon') || k.startsWith('lng')) out[key] = longitude;
    else if (k.includes('date')) out[key] = date;
    else if (k.includes('guest') || k.includes('people')) out[key] = guests;
  }
  return out;
}

async function callTool(auth, name, args) {
  if (!ALLOWED_TOOLS.has(name)) throw new Error('This prototype is read-only.');
  let dirty = await ensureSession(auth);
  const started = Date.now();
  let res;
  try {
    res = await rpc(auth, 'tools/call', { name, arguments: args });
  } catch (e) {
    // If the MCP session expired server-side, re-initialize once and retry.
    if (auth.t && (e.httpStatus === 400 || e.httpStatus === 404)) {
      await ensureSession(auth, true);
      dirty = true;
      res = await rpc(auth, 'tools/call', { name, arguments: args });
    } else {
      throw e;
    }
  }

  let data = res.structuredContent;
  if (!data) {
    const t = (res.content || []).find((c) => c.type === 'text');
    try {
      data = JSON.parse(t.text);
    } catch {
      data = { message: t ? t.text : '' };
    }
  }
  if (res.isError || data.success === false) {
    throw new Error(
      (data.error && data.error.message) || data.message || 'Swiggy could not answer that.'
    );
  }
  return { payload: { data: data.data || data, ms: Date.now() - started }, dirty };
}

function jsonResponse(status, body, cookies = []) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(JSON.stringify(body), { status, headers });
}

function redirectResponse(location, cookies = []) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers });
}

export default async (req) => {
  const url = new URL(req.url);
  const origin = (process.env.PUBLIC_URL || url.origin).replace(/\/$/, '');
  const redirectUri = `${origin}/callback`;
  const isHttps = origin.startsWith('https://');

  const cookies = parseCookies(req);
  const auth = unseal(cookies[COOKIE_AUTH]);
  const workAuth = auth ? { ...auth } : null;

  try {
    // 1. Connection status
    if (url.pathname === '/api/status') {
      return jsonResponse(200, { connected: isConnected(workAuth) });
    }

    // 2. Start Swiggy OAuth login
    if (url.pathname === '/connect') {
      const clientId = await registerClient(redirectUri);
      const verifier = b64(crypto.randomBytes(48));
      const state = b64(crypto.randomBytes(16));
      const pendingCookie = makeCookie(
        COOKIE_PENDING,
        seal({ clientId, verifier, state }),
        600,
        isHttps
      );
      const q = new URLSearchParams({
        response_type: 'code',
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: 'mcp:tools',
        state,
        code_challenge: b64(crypto.createHash('sha256').update(verifier).digest()),
        code_challenge_method: 'S256',
      });
      return redirectResponse(`${MCP}/auth/authorize?${q}`, [pendingCookie]);
    }

    // 3. Finish Swiggy OAuth login
    if (url.pathname === '/callback') {
      const clearPending = makeCookie(COOKIE_PENDING, '', 0, isHttps);
      if (url.searchParams.get('error')) {
        throw new Error(
          `Swiggy login was not completed: ${url.searchParams.get('error_description') || url.searchParams.get('error')}`
        );
      }
      const pending = unseal(cookies[COOKIE_PENDING]);
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      if (!pending || !state || state !== pending.state) {
        throw new Error('This login link has expired. Please try again.');
      }

      const r = await fetch(`${MCP}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          code,
          code_verifier: pending.verifier,
          redirect_uri: redirectUri,
          client_id: pending.clientId,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok || !body.access_token) {
        throw new Error(
          `Login did not finish (${r.status}). ${body.error_description || body.error || ''}`.trim()
        );
      }

      const ttl = Math.max(300, Number(body.expires_in) || 3600);
      const newAuth = {
        t: body.access_token,
        e: Date.now() + ttl * 1000,
        s: null,
        k: null,
      };
      const authCookie = makeCookie(COOKIE_AUTH, seal(newAuth), ttl, isHttps);
      return redirectResponse('/?connected=1', [clearPending, authCookie]);
    }

    // 4. POST API routes
    if (url.pathname.startsWith('/api/') && req.method === 'POST') {
      const reqOrigin = req.headers.get('origin');
      if (reqOrigin && reqOrigin !== origin) {
        return jsonResponse(403, { error: 'Not allowed.' });
      }

      if (url.pathname === '/api/logout') {
        const clearAuth = makeCookie(COOKIE_AUTH, '', 0, isHttps);
        let ended = true;
        if (workAuth && workAuth.t) {
          try {
            const r = await fetch(`${MCP}/auth/logout`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${workAuth.t}`,
                'Content-Type': 'application/json',
              },
              body: '{}',
              signal: AbortSignal.timeout(8000),
            });
            ended = r.ok;
          } catch {
            ended = false;
          }
        }
        return jsonResponse(200, { ended, connected: false }, [clearAuth]);
      }

      const text = await req.text();
      if (text.length > 20000) return jsonResponse(413, { error: 'Request too large.' });
      const b = text ? JSON.parse(text) : {};
      const latitude = Number(b.latitude);
      const longitude = Number(b.longitude);

      if (!isConnected(workAuth)) {
        return jsonResponse(502, { error: 'Connect Swiggy first.' });
      }

      let sessionDirty = false;
      let result;
      if (url.pathname === '/api/search') {
        result = await callTool(workAuth, 'search_restaurants_dineout', {
          query: String(b.query || 'cafe').slice(0, 60),
          latitude,
          longitude,
          limit: 12,
        });
      } else if (url.pathname === '/api/details') {
        result = await callTool(workAuth, 'get_restaurant_details', {
          restaurantId: String(b.restaurantId),
          latitude,
          longitude,
        });
      } else if (url.pathname === '/api/slots') {
        if (await ensureSession(workAuth)) sessionDirty = true;
        result = await callTool(
          workAuth,
          'get_available_slots',
          slotArgs(workAuth, { ...b, latitude, longitude })
        );
      } else {
        return jsonResponse(404, { error: 'Not found.' });
      }

      const outCookies = [];
      if (sessionDirty || result.dirty || workAuth.s !== auth.s) {
        const remaining = Math.max(60, Math.floor((workAuth.e - Date.now()) / 1000));
        outCookies.push(makeCookie(COOKIE_AUTH, seal(workAuth), remaining, isHttps));
      }
      return jsonResponse(200, result.payload, outCookies);
    }

    return jsonResponse(404, { error: 'Not found.' });
  } catch (e) {
    const message = e.name === 'TimeoutError' ? 'Swiggy took too long to answer.' : e.message;
    const clearCookies = [];
    if (url.pathname === '/callback') {
      clearCookies.push(makeCookie(COOKIE_PENDING, '', 0, isHttps));
    }
    if (auth && (!workAuth || !workAuth.t)) {
      clearCookies.push(makeCookie(COOKIE_AUTH, '', 0, isHttps));
    }
    if (url.pathname === '/connect' || url.pathname === '/callback') {
      return redirectResponse(`/?problem=${encodeURIComponent(message)}`, clearCookies);
    }
    return jsonResponse(502, { error: message }, clearCookies);
  }
};

export const config = {
  path: ['/connect', '/callback', '/api/*'],
};
