// Lớp lưu trữ tiến độ học tập.
// Phiên bản 1 dùng LocalStorage của trình duyệt.
// Khi bổ sung Supabase (tài khoản học sinh), chỉ cần viết một adapter mới
// có cùng 3 hàm load / save / clear và đổi `activeAdapter` bên dưới.

const KEY = 'elc_progress_v1';

const localAdapter = {
  load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  save(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* bỏ qua */
    }
  },
  available() {
    try {
      const t = '__elc_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return true;
    } catch {
      return false;
    }
  },
};

// Ví dụ adapter tương lai (chưa dùng):
// const supabaseAdapter = {
//   async load() { const { data } = await supabase.from('progress').select('data').single(); return data?.data },
//   async save(d) { await supabase.from('progress').upsert({ user_id, data: d }) },
//   async clear() { await supabase.from('progress').delete().eq('user_id', user_id) },
// };

export const activeAdapter = localAdapter;
export const STORAGE_KEY = KEY;
