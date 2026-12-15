// Các hàm tiện ích dùng chung

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample(arr, n) {
  return shuffle(arr).slice(0, n);
}

// Ngày theo giờ địa phương dạng YYYY-MM-DD (không dùng toISOString vì lệch múi giờ)
export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + n);
  return todayKey(date);
}

export function formatDateVi(key) {
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

export function formatTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} ${formatDateVi(todayKey(d))}`;
}

// Chuẩn hóa câu trả lời gõ tay: bỏ dấu câu, chữ thường, mở rộng dạng viết tắt
export function normalizeAnswer(s) {
  let t = String(s || '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  t = t
    .replace(/\bcan't\b/g, 'can not')
    .replace(/\bcannot\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bshan't\b/g, 'shall not')
    .replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am')
    .replace(/'re\b/g, ' are')
    .replace(/'ll\b/g, ' will')
    .replace(/'ve\b/g, ' have')
    .replace(/'d\b/g, ' would');
  t = t.replace(/[.,!?;:"()]/g, ' ').replace(/\s+/g, ' ').trim();
  return t;
}

export function isTypedCorrect(input, accepted) {
  const n = normalizeAnswer(input);
  if (!n) return false;
  return accepted.some((a) => normalizeAnswer(a) === n);
}

export function scoreOf10(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 100) / 10;
}

export function levelVi(level) {
  return { Beginner: 'Cơ bản', Elementary: 'Sơ cấp', Intermediate: 'Trung cấp' }[level] || level;
}

export const LEVELS = ['Beginner', 'Elementary', 'Intermediate'];
