// Lightweight fetch wrapper with base URL and auth header
const BASE = import.meta.env.VITE_API_BASE_URL || ''; // set via .env.local

function getToken() {
  try {
    // prefer explicit token key, fall back to stored user token
    const t = localStorage.getItem('esfppAuthToken');
    if (t) return t;
    const stored = localStorage.getItem('esfppAuthUser');
    if (!stored) return null;
    const u = JSON.parse(stored);
    return u?.token || null;
  } catch (e) {
    return null;
  }
}

async function request(path, { method = 'GET', body, headers = {}, params } = {}) {
  const normalizedBase = BASE ? BASE.replace(/\/$/, '') : '';
  const urlStr = normalizedBase ? `${normalizedBase}${path}` : path;
  let url;
  try {
    if (/^https?:\/\//i.test(urlStr)) url = new URL(urlStr);
    else url = new URL(urlStr, window.location.origin);
    if (params) {
      Object.keys(params).forEach((k) => url.searchParams.append(k, params[k]));
    }
  } catch (e) {
    throw new Error('Invalid request URL');
  }

  const token = getToken();
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };
  if (token) defaultHeaders['Authorization'] = `Bearer ${token}`;

  const DEBUG = import.meta.env.VITE_API_DEBUG === 'true';
  if (DEBUG) {
    try {
      console.groupCollapsed(`[API] ${method} ${url.toString()}`);
      console.log('Request headers:', { ...defaultHeaders, ...headers });
      if (body) console.log('Request body:', body);
      console.groupEnd();
    } catch (e) {}
  }

  const res = await fetch(url.toString(), {
    method,
    headers: { ...defaultHeaders, ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (err) {
    // non-json response
    data = text;
  }

  if (!res.ok) {
    if (import.meta.env.VITE_API_DEBUG === 'true') {
      try {
        console.error('[API] Response error', { status: res.status, body: data });
      } catch (e) {}
    }
    const err = new Error(data?.message || `Request failed: ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  if (import.meta.env.VITE_API_DEBUG === 'true') {
    try { console.log('[API] Response OK', { status: res.status, data }); } catch (e) {}
  }

  return data;
}

export default { request };
