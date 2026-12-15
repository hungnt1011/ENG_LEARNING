// Kiểm tra bộ dữ liệu JSON trước khi deploy: chạy `npm run validate-data`
import { readFileSync } from 'node:fs';

const load = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));
const categories = load('categories.json');
const vocab = load('vocabulary.json');
const grammar = load('grammar.json');
const questions = load('questions.json');
const errors = [];
const err = (m) => errors.push(m);

const LEVELS = ['Beginner', 'Elementary', 'Intermediate'];
const catIds = new Set(categories.map((c) => c.id));
const ids = new Set();

for (const w of vocab) {
  for (const k of ['id', 'word', 'ipa', 'meaning', 'image', 'category', 'level', 'example', 'translation'])
    if (!w[k]) err(`Từ ${w.id || '?'} thiếu trường ${k}`);
  if (ids.has(w.id)) err(`Trùng id từ vựng ${w.id}`);
  ids.add(w.id);
  if (!catIds.has(w.category)) err(`Từ ${w.id} có chủ đề không tồn tại: ${w.category}`);
  if (!LEVELS.includes(w.level)) err(`Từ ${w.id} có cấp độ sai: ${w.level}`);
  if (!/^\/.+\/$/.test(w.ipa)) err(`Từ ${w.id} có IPA không đúng dạng /.../`);
}
for (const c of categories) {
  const n = vocab.filter((w) => w.category === c.id).length;
  if (n < 20) err(`Chủ đề ${c.id} chỉ có ${n} từ (cần ≥ 20)`);
}

const gIds = new Set(grammar.map((g) => g.id));
for (const g of grammar) {
  for (const k of ['id', 'title', 'level', 'explanation', 'formula', 'usage', 'examples', 'mistakes'])
    if (!g[k] || (Array.isArray(g[k]) && !g[k].length)) err(`Bài ngữ pháp ${g.id} thiếu ${k}`);
  if (!LEVELS.includes(g.level)) err(`Bài ${g.id} có cấp độ sai`);
  const n = questions.filter((q) => q.grammarId === g.id).length;
  if (n < 3) err(`Bài ${g.id} chỉ có ${n} câu bài tập`);
}

const qIds = new Set();
for (const q of questions) {
  if (qIds.has(q.id)) err(`Trùng id câu hỏi ${q.id}`);
  qIds.add(q.id);
  if (!gIds.has(q.grammarId)) err(`Câu ${q.id} trỏ tới bài không tồn tại ${q.grammarId}`);
  if (!q.explanation) err(`Câu ${q.id} thiếu giải thích`);
  if (['mcq', 'choose'].includes(q.type)) {
    if (!Array.isArray(q.options) || q.options.length < 3) err(`Câu ${q.id} thiếu đáp án`);
    else if (!q.options.includes(q.answer)) err(`Câu ${q.id}: đáp án đúng không nằm trong lựa chọn`);
    if (new Set(q.options).size !== q.options.length) err(`Câu ${q.id} có lựa chọn trùng nhau`);
  } else if (['fill', 'translate'].includes(q.type)) {
    if (!Array.isArray(q.answers) || !q.answers.length) err(`Câu ${q.id} thiếu answers`);
  } else if (q.type === 'order') {
    if (!q.answer || q.answer.split(' ').length < 3) err(`Câu ${q.id} (sắp xếp) quá ngắn`);
  } else err(`Câu ${q.id} có dạng không hỗ trợ: ${q.type}`);
}

console.log(`Chủ đề: ${categories.length} · Từ vựng: ${vocab.length} · Ngữ pháp: ${grammar.length} · Câu hỏi: ${questions.length}`);
if (vocab.length < 100) err('Cần tối thiểu 100 từ vựng');
if (grammar.length < 15) err('Cần tối thiểu 15 bài ngữ pháp');
if (questions.length < 50) err('Cần tối thiểu 50 câu hỏi');
if (errors.length) {
  console.error(`✗ ${errors.length} lỗi:\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log('✓ Dữ liệu hợp lệ');
