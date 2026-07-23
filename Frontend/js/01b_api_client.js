// API client dung chung - khong thao tac DOM
function la_loi_token(res, data) {
  const msg = String(data?.loi || data?.message || '').toLowerCase();
  return res.status === 401 || msg.includes('token') || msg.includes('jwt') || msg.includes('unauthorized');
}

async function api(method, path, body, opts = {}) {
  const { timeoutMs = 20000, ...fetchOpts } = opts || {};
  const headers = { 'Content-Type': 'application/json', ...(fetchOpts.headers || {}) };
  const token = lay_token();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const batDau = Date.now();
  const controller = fetchOpts.signal ? null : new AbortController();
  const timeout = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      ...fetchOpts,
      headers,
      signal: fetchOpts.signal || controller?.signal,
      body: body != null ? JSON.stringify(body) : undefined,
    });

    const ms = Date.now() - batDau;
    if (ms > 5000) console.warn(`[API chậm] ${method} ${path}: ${ms}ms`);

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (la_loi_token(res, data)) {
        xu_ly_token_khong_hop_le(data.loi || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        const err = new Error(data.loi || 'TOKEN_INVALID');
        err.code = 'TOKEN_INVALID';
        throw err;
      }
      throw new Error(data.loi || `HTTP ${res.status}`);
    }
    return data;
  } catch (e) {
    if (e?.name === 'AbortError') {
      const err = new Error('Kết nối máy chủ quá lâu, vui lòng thử lại.');
      err.code = 'TIMEOUT';
      throw err;
    }
    throw e;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

const apiGet    = (path, opts)       => api('GET',    path, null, opts);
const apiPost   = (path, body, opts) => api('POST',   path, body, opts);
const apiPatch  = (path, body, opts) => api('PATCH',  path, body, opts);
const apiDelete = (path, opts)       => api('DELETE', path, null, opts);
