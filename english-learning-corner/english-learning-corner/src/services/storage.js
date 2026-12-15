// Lớp lưu trữ hồ sơ học sinh và tiến độ học tập.
//
// Mọi adapter có cùng giao diện (các hàm có thể trả về giá trị hoặc Promise):
//   available()                    → true nếu lưu được lâu dài
//   requiresAuth                   → true nếu phải đăng nhập trước (Supabase)
//   listProfiles()                 → [{ id, name, avatar, createdAt }]
//   createProfile({ name, avatar }) → hồ sơ mới
//   updateProfile(id, patch)       → hồ sơ đã sửa
//   deleteProfile(id)              → xóa hồ sơ và toàn bộ tiến độ của hồ sơ đó
//   loadProgress(id) / saveProgress(id, data) / clearProgress(id)
//
// Hồ sơ đang chọn luôn được nhớ trên thiết bị (getActiveProfileId / setActiveProfileId).
//
// Mặc định dùng LocalStorage. Khi khai báo VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY
// (xem README), website tự chuyển sang lưu trên Supabase và yêu cầu đăng nhập.
import { supabaseAdapter, supabaseConfigured } from './supabaseAdapter.js';

const LEGACY_KEY = 'elc_progress_v1'; // phiên bản 1 chỉ có một người học
const PROFILES_KEY = 'elc_profiles_v1';
const ACTIVE_KEY = 'elc_active_profile_v1';
const progressKey = (id) => `elc_progress_v1:${id}`;

// Bộ nhớ tạm khi trình duyệt chặn LocalStorage (ẩn danh...): vẫn dùng được trong phiên hiện tại
const memory = new Map();

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.has(key) ? memory.get(key) : null;
  }
}

function writeRaw(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    memory.set(key, value);
    return false;
  }
}

function removeRaw(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* bỏ qua */
  }
  memory.delete(key);
}

function readJSON(key, fallback) {
  try {
    const raw = readRaw(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
}

function readProfiles() {
  const list = readJSON(PROFILES_KEY, []);
  return Array.isArray(list) ? list.filter((p) => p && p.id) : [];
}

function writeProfiles(list) {
  writeRaw(PROFILES_KEY, JSON.stringify(list));
}

// Chuyển dữ liệu của phiên bản cũ (một người học) thành hồ sơ đầu tiên
function migrateLegacy() {
  const legacy = readRaw(LEGACY_KEY);
  if (!legacy || readProfiles().length) return;
  const profile = { id: newId(), name: 'Học sinh 1', avatar: '🦊', createdAt: Date.now() };
  writeRaw(progressKey(profile.id), legacy);
  writeProfiles([profile]);
  writeRaw(ACTIVE_KEY, profile.id);
  removeRaw(LEGACY_KEY);
}

const localAdapter = {
  name: 'local',
  requiresAuth: false,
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
  listProfiles() {
    migrateLegacy();
    return readProfiles();
  },
  createProfile({ name, avatar }) {
    const profile = { id: newId(), name: cleanName(name), avatar: avatar || '🙂', createdAt: Date.now() };
    writeProfiles([...readProfiles(), profile]);
    return profile;
  },
  updateProfile(id, patch) {
    let updated = null;
    const list = readProfiles().map((p) => {
      if (p.id !== id) return p;
      updated = { ...p, ...patch, ...(patch.name != null ? { name: cleanName(patch.name) } : {}) };
      return updated;
    });
    writeProfiles(list);
    return updated;
  },
  deleteProfile(id) {
    writeProfiles(readProfiles().filter((p) => p.id !== id));
    removeRaw(progressKey(id));
  },
  loadProgress(id) {
    return readJSON(progressKey(id), null);
  },
  saveProgress(id, data) {
    return writeRaw(progressKey(id), JSON.stringify(data));
  },
  clearProgress(id) {
    removeRaw(progressKey(id));
  },
};

export const activeAdapter = supabaseConfigured ? supabaseAdapter : localAdapter;

// Hồ sơ đang chọn: nhớ riêng trên từng thiết bị, kể cả khi dùng Supabase
export function getActiveProfileId() {
  return readRaw(ACTIVE_KEY);
}

export function setActiveProfileId(id) {
  if (id) writeRaw(ACTIVE_KEY, id);
  else removeRaw(ACTIVE_KEY);
}

export function deviceStorageOk() {
  return localAdapter.available();
}
