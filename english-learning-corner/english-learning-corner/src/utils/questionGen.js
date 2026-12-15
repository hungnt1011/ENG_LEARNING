// Tạo câu hỏi tự động từ dữ liệu từ vựng và lấy câu hỏi ngữ pháp từ ngân hàng câu hỏi.
// Mọi câu hỏi được chuẩn hóa về cùng một dạng để QuestionRunner hiển thị và chấm điểm.
import { vocabulary, questions as bank, categoryById, grammarById } from '../services/content.js';
import { shuffle, sample } from './helpers.js';

export const QUESTION_TYPES = [
  { id: 'mixed', label: 'Tổng hợp', desc: 'Trộn nhiều dạng bài' },
  { id: 'mcq', label: 'Trắc nghiệm 4 đáp án', desc: 'Chọn 1 trong 4 đáp án' },
  { id: 'fill', label: 'Điền từ vào chỗ trống', desc: 'Gõ từ còn thiếu' },
  { id: 'match', label: 'Nối từ với nghĩa', desc: 'Nối tiếng Anh với tiếng Việt' },
  { id: 'order', label: 'Sắp xếp câu', desc: 'Sắp xếp từ thành câu đúng' },
  { id: 'choose', label: 'Chọn đáp án đúng', desc: 'Chọn câu viết đúng' },
  { id: 'translate', label: 'Dịch Việt → Anh', desc: 'Dịch câu sang tiếng Anh' },
  { id: 'listen', label: 'Nghe và chọn từ', desc: 'Nghe phát âm, chọn từ đúng' },
];

function distractors(word, field, n = 3) {
  const same = vocabulary.filter((w) => w.category === word.category && w.id !== word.id);
  const seen = new Set([word[field].toLowerCase()]);
  const out = [];
  for (const w of shuffle(same).concat(shuffle(vocabulary))) {
    const v = w[field];
    if (!seen.has(v.toLowerCase())) {
      seen.add(v.toLowerCase());
      out.push(v);
    }
    if (out.length >= n) break;
  }
  return out;
}

const vref = (w) => ({ kind: 'vocab', category: w.category, wordIds: [w.id] });

// Nghĩa tiếng Việt (đoán nghĩa)
export function qMeaning(w) {
  return {
    id: `meaning-${w.id}`,
    type: 'mcq',
    prompt: `“${w.word}” nghĩa là gì?`,
    image: w.image,
    speakText: w.word,
    options: shuffle([w.meaning, ...distractors(w, 'meaning')]),
    answer: w.meaning,
    explanation: `${w.word} ${w.ipa} = ${w.meaning}. Ví dụ: ${w.example} (${w.translation})`,
    level: w.level,
    ref: vref(w),
  };
}

// Chọn từ tiếng Anh theo nghĩa
export function qReverse(w) {
  return {
    id: `reverse-${w.id}`,
    type: 'mcq',
    prompt: `Từ nào có nghĩa là “${w.meaning}”?`,
    image: w.image,
    options: shuffle([w.word, ...distractors(w, 'word')]),
    answer: w.word,
    explanation: `“${w.meaning}” trong tiếng Anh là ${w.word} ${w.ipa}.`,
    level: w.level,
    ref: vref(w),
  };
}

// Điền từ còn thiếu vào câu ví dụ
export function qFill(w) {
  const esc = w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b(${esc})(s|es)?\\b`, 'i');
  const m = w.example.match(re);
  if (!m) return null;
  const blanked = w.example.replace(re, '_____');
  return {
    id: `fill-${w.id}`,
    type: 'fill',
    prompt: blanked,
    sub: `Gợi ý: ${w.meaning} – bắt đầu bằng chữ “${w.word[0]}”`,
    image: w.image,
    answers: [m[0]],
    answer: m[0],
    explanation: `Câu đúng: ${w.example} (${w.translation})`,
    level: w.level,
    ref: vref(w),
  };
}

// Nghe và chọn từ đúng
export function qListen(w) {
  return {
    id: `listen-${w.id}`,
    type: 'listen',
    prompt: 'Nghe và chọn từ bạn nghe được',
    speakText: w.word,
    ipa: w.ipa,
    options: shuffle([w.word, ...distractors(w, 'word')]),
    answer: w.word,
    explanation: `Từ bạn nghe là ${w.word} ${w.ipa} – ${w.meaning}.`,
    level: w.level,
    ref: vref(w),
  };
}

// Nối 4 từ với nghĩa
export function qMatch(words) {
  const ws = words.slice(0, 4);
  return {
    id: `match-${ws.map((w) => w.id).join('_')}`,
    type: 'match',
    prompt: 'Nối mỗi từ tiếng Anh với nghĩa tiếng Việt đúng',
    pairs: ws.map((w) => ({ id: w.id, left: w.word, right: w.meaning })),
    explanation: ws.map((w) => `${w.word} = ${w.meaning}`).join(' · '),
    level: ws[0].level,
    ref: { kind: 'vocab', category: ws[0].category, wordIds: ws.map((w) => w.id) },
  };
}

// Sắp xếp câu ví dụ
export function qOrderFromWord(w) {
  const clean = w.example.replace(/[.!?]$/, '');
  const tokens = clean.split(' ');
  if (tokens.length < 4 || tokens.length > 8 || /,/.test(clean)) return null;
  return {
    id: `order-${w.id}`,
    type: 'order',
    prompt: 'Sắp xếp các từ thành câu đúng',
    sub: `Nghĩa: ${w.translation}`,
    tokens: shuffleNotSame(tokens),
    answer: w.example,
    explanation: `Câu đúng: ${w.example}`,
    level: w.level,
    ref: vref(w),
  };
}

function shuffleNotSame(tokens) {
  if (tokens.length < 2) return tokens;
  for (let i = 0; i < 10; i++) {
    const s = shuffle(tokens);
    if (s.join(' ') !== tokens.join(' ')) return s;
  }
  return [...tokens].reverse();
}

// Chuyển câu hỏi ngân hàng (ngữ pháp) sang dạng chuẩn
export function fromBank(q) {
  const g = grammarById[q.grammarId];
  const base = {
    id: q.id,
    explanation: q.explanation,
    level: q.level,
    ref: { kind: 'grammar', id: q.grammarId, title: g?.title },
  };
  switch (q.type) {
    case 'mcq':
      return { ...base, type: 'mcq', prompt: q.question, options: shuffle(q.options), answer: q.answer };
    case 'choose':
      return { ...base, type: 'choose', prompt: q.question, options: shuffle(q.options), answer: q.answer };
    case 'fill':
      return { ...base, type: 'fill', prompt: q.question, sub: q.hint ? `Gợi ý: ${q.hint}` : '', answers: q.answers, answer: q.answers[0] };
    case 'translate':
      return { ...base, type: 'translate', prompt: q.question, answers: q.answers, answer: q.answers[0] };
    case 'order': {
      const tokens = q.answer.replace(/[.!?]$/, '').split(' ');
      return { ...base, type: 'order', prompt: q.question || 'Sắp xếp thành câu đúng', tokens: shuffleNotSame(tokens), answer: q.answer };
    }
    default:
      return null;
  }
}

// Tạo các câu hỏi từ vựng theo dạng
function vocabQuestionsOfType(type, words) {
  const out = [];
  if (type === 'mcq') words.forEach((w) => out.push(Math.random() < 0.5 ? qMeaning(w) : qReverse(w)));
  if (type === 'fill') words.forEach((w) => out.push(qFill(w)));
  if (type === 'listen') words.forEach((w) => out.push(qListen(w)));
  if (type === 'order') words.forEach((w) => out.push(qOrderFromWord(w)));
  if (type === 'match') {
    const byCat = {};
    shuffle(words).forEach((w) => (byCat[w.category] = byCat[w.category] || []).push(w));
    Object.values(byCat).forEach((list) => {
      for (let i = 0; i + 4 <= list.length; i += 4) out.push(qMatch(list.slice(i, i + 4)));
    });
  }
  return out.filter(Boolean);
}

// Lấy n câu hỏi, ưu tiên đúng cấp độ, thiếu thì bổ sung cấp độ khác
function pickByLevel(pool, level, n) {
  const uniq = [];
  const seen = new Set();
  for (const q of pool) {
    if (q && !seen.has(q.id)) {
      seen.add(q.id);
      uniq.push(q);
    }
  }
  const match = shuffle(uniq.filter((q) => !level || level === 'all' || q.level === level));
  const rest = shuffle(uniq.filter((q) => !(!level || level === 'all' || q.level === level)));
  const chosen = match.slice(0, n);
  let filled = 0;
  if (chosen.length < n) {
    const extra = rest.slice(0, n - chosen.length);
    filled = extra.length;
    chosen.push(...extra);
  }
  return { list: chosen, filled }; // câu đúng cấp độ đứng trước
}

// Bộ 10 câu luyện tập theo dạng bài + độ khó
export function buildPractice(type, level, n = 10) {
  const grammarQs = bank.map(fromBank).filter(Boolean);
  let pool = [];
  if (type === 'mixed') {
    const types = ['mcq', 'fill', 'match', 'order', 'listen'];
    const vocabQs = types.flatMap((t) => vocabQuestionsOfType(t, sample(vocabulary, 40)));
    pool = [...grammarQs, ...vocabQs];
    // Trộn đều: tối đa 3 câu mỗi dạng
    const { list } = pickByLevel(pool, level, 200);
    const counts = {};
    const out = [];
    for (const q of list) {
      counts[q.type] = (counts[q.type] || 0) + 1;
      if (counts[q.type] <= 3) out.push(q);
      if (out.length >= n) break;
    }
    if (out.length < n) out.push(...list.filter((q) => !out.includes(q)).slice(0, n - out.length));
    return { list: shuffle(out), filled: 0 };
  }
  if (['mcq', 'fill', 'choose', 'translate', 'order'].includes(type)) {
    pool.push(...grammarQs.filter((q) => q.type === type));
  }
  if (['mcq', 'fill', 'listen', 'match', 'order'].includes(type)) {
    pool.push(...vocabQuestionsOfType(type, vocabulary));
  }
  const { list, filled } = pickByLevel(pool, level, n);
  return { list: shuffle(list), filled };
}

// Bài kiểm tra theo chủ đề: 'all' | 'grammar' | 'vocab-<categoryId>'
export function buildQuiz(topic, level, n) {
  const grammarQs = bank.map(fromBank).filter(Boolean);
  let pool = [];
  const vocabTypes = ['mcq', 'fill', 'listen', 'match', 'order'];
  if (topic === 'grammar') {
    pool = grammarQs;
  } else if (topic.startsWith('vocab-')) {
    const cat = topic.slice(6);
    const words = vocabulary.filter((w) => w.category === cat);
    pool = [
      ...words.map(qMeaning),
      ...words.map(qReverse),
      ...vocabTypes.slice(1).flatMap((t) => vocabQuestionsOfType(t, words)),
    ];
  } else {
    pool = [...grammarQs, ...vocabTypes.flatMap((t) => vocabQuestionsOfType(t, sample(vocabulary, 60)))];
  }
  // Tránh hai câu hỏi về cùng một từ theo hai cách giống nhau (meaning/reverse)
  const { list } = pickByLevel(pool, level, n * 3);
  const out = [];
  const usedWordType = new Set();
  for (const q of list) {
    const key = q.ref.kind === 'vocab' && q.type === 'mcq' ? `mcq-${q.ref.wordIds[0]}` : q.id;
    if (usedWordType.has(key)) continue;
    usedWordType.add(key);
    out.push(q);
    if (out.length >= n) break;
  }
  // pickByLevel đã đặt câu đúng cấp độ lên trước khi trộn; sắp lại để ưu tiên cấp độ đã chọn
  const filled = level && level !== 'all' ? out.filter((q) => q.level !== level).length : 0;
  return { list: shuffle(out), filled };
}

// Bài ôn tập cho một nhóm từ
export function buildWordSet(words, mode, n = 10) {
  const ws = sample(words, Math.min(n, words.length));
  if (mode === 'guess') return ws.map(qMeaning);
  if (mode === 'fill') {
    const out = sample(words, words.length).map(qFill).filter(Boolean);
    return out.slice(0, n);
  }
  if (mode === 'listen') return ws.map(qListen);
  // review: trộn nhiều dạng
  const makers = [qMeaning, qReverse, qListen, qFill];
  return ws.map((w, i) => makers[i % makers.length](w) || qMeaning(w));
}

export function topicLabel(topic) {
  if (topic === 'all') return 'Tổng hợp';
  if (topic === 'grammar') return 'Ngữ pháp tổng hợp';
  if (topic.startsWith('vocab-')) {
    const c = categoryById[topic.slice(6)];
    return c ? `Từ vựng: ${c.name}` : topic;
  }
  return topic;
}
