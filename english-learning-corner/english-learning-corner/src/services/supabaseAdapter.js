// Adapter lưu trữ trên Supabase (tùy chọn) – gọi thẳng REST API bằng fetch, không cần thư viện.
//
// Bật bằng cách tạo file .env.local (hoặc biến môi trường trên Cloudflare Pages):
//   VITE_SUPABASE_URL=https://<project>.supabase.co
//   VITE_SUPABASE_ANON_KEY=<anon public key>
// và chạy supabase/schema.sql trong SQL Editor của Supabase.
//
// Mô hình: một tài khoản (phụ huynh / giáo viên) đăng nhập bằng email, tạo nhiều hồ sơ học sinh.
// Bảo mật dựa vào Row Level Security: mỗi tài khoản chỉ đọc/ghi được dữ liệu của mình.

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const SESSION_KEY = 'elc_sb_session_v1';
const SAVE_DELAY = 1200; // gom nhiều thay đổi liên tiếp thành một lần ghi

export const supabaseConfigured = Boolean(URL_BASE && ANON_KEY);

/* ---------- Phiên đăng nhập ---------- */

let session = readSession();

function readSession() {
  try {
    const s = JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null');
    return s && s.access_token ? s : null;
  } catch {
    return null;
  }
}

function storeSession(s) {
  session = s
    ? {
        access_token: s.access_token,
        refresh_token: s.refresh_token,
        expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
        email: s.user?.email || s.email || '',
      }
    : null;
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* bỏ qua */
  }
}

async function authRequest(path, body) {
  const res = await fetch(`${URL_BASE}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(authMessage(json));
  return json;
}

function authMessage(json) {
  const raw = json.error_description || json.msg || json.message || json.error || '';
  if (/invalid login credentials/i.test(raw)) return 'Email hoặc mật khẩu không đúng.';
  if (/email not confirmed/i.test(raw)) return 'Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư.';
  if (/already registered/i.test(raw)) return 'Email này đã có tài khoản. Hãy đăng nhập.';
  if (/password/i.test(raw)) return 'Mật khẩu chưa hợp lệ (cần ít nhất 6 ký tự).';
  return raw || 'Có lỗi khi kết nối máy chủ. Thử lại sau nhé.';
}

async function validToken() {
  if (!session) throw new AuthError();
  if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
  try {
    const s = await authRequest('token?grant_type=refresh_token', { refresh_token: session.refresh_token });
    storeSession(s);
    return session.access_token;
  } catch {
    storeSession(null);
    throw new AuthError();
  }
}

export class AuthError extends Error {
  constructor() {
    super('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    this.name = 'AuthError';
  }
}

/* ---------- REST (PostgREST) ---------- */

async function rest(path, { method = 'GET', body, prefer, keepalive } = {}) {
  const token = await validToken();
  const headers = { apikey: ANON_KEY, Authorization: `Bearer ${token}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    keepalive,
  });
  if (res.status === 401) {
    storeSession(null);
    throw new AuthError();
  }
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || `Lỗi máy chủ (${res.status})`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const toProfile = (r) => ({ id: r.id, name: r.name, avatar: r.avatar, createdAt: Date.parse(r.created_at) || Date.now() });
const enc = encodeURIComponent;

/* ---------- Ghi tiến độ có trì hoãn ---------- */

const pending = new Map(); // profileId → { data, timer }

function flush(id, keepalive = false) {
  const p = pending.get(id);
  if (!p) return Promise.resolve();
  clearTimeout(p.timer);
  pending.delete(id);
  return rest('progress?on_conflict=profile_id', {
    method: 'POST',
    body: { profile_id: id, data: p.data, updated_at: new Date().toISOString() },
    prefer: 'resolution=merge-duplicates,return=minimal',
    keepalive,
  }).catch((e) => console.warn('Không lưu được tiến độ lên Supabase:', e.message));
}

function flushAll() {
  for (const id of [...pending.keys()]) flush(id, true);
}

if (supabaseConfigured && typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushAll);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flushAll());
}

/* ---------- Adapter ---------- */

export const supabaseAdapter = {
  name: 'supabase',
  requiresAuth: true,
  available: () => true,

  getSession: () => session,
  async signIn(email, password) {
    storeSession(await authRequest('token?grant_type=password', { email, password }));
    return session;
  },
  // Trả về true nếu đăng nhập luôn được; false nếu cần xác nhận email trước
  async signUp(email, password) {
    const r = await authRequest('signup', { email, password });
    if (r.access_token) {
      storeSession(r);
      return true;
    }
    return false;
  },
  async signOut() {
    flushAll();
    const token = session?.access_token;
    storeSession(null);
    if (token) {
      fetch(`${URL_BASE}/auth/v1/logout`, {
        method: 'POST',
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  },

  async listProfiles() {
    const rows = await rest('profiles?select=id,name,avatar,created_at&order=created_at.asc');
    return (rows || []).map(toProfile);
  },
  async createProfile({ name, avatar }) {
    const rows = await rest('profiles', { method: 'POST', body: { name, avatar }, prefer: 'return=representation' });
    return toProfile(rows[0]);
  },
  async updateProfile(id, patch) {
    const body = {};
    if (patch.name != null) body.name = patch.name;
    if (patch.avatar != null) body.avatar = patch.avatar;
    const rows = await rest(`profiles?id=eq.${enc(id)}`, { method: 'PATCH', body, prefer: 'return=representation' });
    return toProfile(rows[0]);
  },
  async deleteProfile(id) {
    pending.delete(id);
    await rest(`profiles?id=eq.${enc(id)}`, { method: 'DELETE' }); // progress bị xóa theo (on delete cascade)
  },

  async loadProgress(id) {
    const rows = await rest(`progress?select=data&profile_id=eq.${enc(id)}`);
    return rows?.[0]?.data ?? null;
  },
  saveProgress(id, data) {
    const prev = pending.get(id);
    if (prev) clearTimeout(prev.timer);
    pending.set(id, { data, timer: setTimeout(() => flush(id), SAVE_DELAY) });
    return true;
  },
  async clearProgress(id) {
    pending.delete(id);
    await rest(`progress?profile_id=eq.${enc(id)}`, { method: 'DELETE' });
  },
};
