// Quản lý tiến độ học tập của từng hồ sơ (React Context) + tự động lưu qua lớp lưu trữ (storage.js)
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { activeAdapter } from './storage.js';
import { useProfiles } from './profiles.jsx';
import { addDays, todayKey } from '../utils/helpers.js';
import { Splash } from '../components/ui.jsx';

export const DEFAULT_GOALS = { words: 10, grammar: 1, quiz: 1 };

function emptyProgress() {
  return {
    version: 1,
    createdAt: Date.now(),
    words: {}, // { [wordId]: { status: 'learning' | 'mastered', correct, wrong, at } }
    favorites: [],
    grammar: {}, // { [grammarId]: { done: true, best, last, at } }
    attempts: [], // [{ kind, label, total, correct, score, at, date }]
    activity: {}, // { 'YYYY-MM-DD': { words, grammar, quizzes, exercises } }
    log: [], // [{ at, text }]
    goals: { ...DEFAULT_GOALS },
  };
}

function migrate(data) {
  const base = emptyProgress();
  if (!data || typeof data !== 'object') return base;
  return {
    ...base,
    ...data,
    words: data.words || {},
    favorites: Array.isArray(data.favorites) ? data.favorites : [],
    grammar: data.grammar || {},
    attempts: Array.isArray(data.attempts) ? data.attempts : [],
    activity: data.activity || {},
    log: Array.isArray(data.log) ? data.log : [],
    goals: { ...DEFAULT_GOALS, ...(data.goals || {}) },
  };
}

function bump(p, field, n = 1) {
  const k = todayKey();
  const day = { words: 0, grammar: 0, quizzes: 0, exercises: 0, ...(p.activity[k] || {}) };
  day[field] += n;
  return { ...p.activity, [k]: day };
}

function addLog(p, text) {
  return [{ at: Date.now(), text }, ...p.log].slice(0, 150);
}

const ProgressContext = createContext(null);

// Tiến độ của MỘT hồ sơ. App.jsx đặt key={profileId} nên đổi hồ sơ là tạo lại provider từ đầu.
export function ProgressProvider({ profileId, children }) {
  const { storageOk, handleError } = useProfiles();
  const [progress, setProgress] = useState(null); // null = đang tải
  const loaded = useRef(null); // bản vừa tải về – không cần ghi lại

  useEffect(() => {
    let alive = true;
    Promise.resolve()
      .then(() => activeAdapter.loadProgress(profileId))
      .then((data) => {
        if (!alive) return;
        const p = migrate(data);
        loaded.current = p;
        setProgress(p);
      })
      .catch((e) => alive && handleError(e));
    return () => {
      alive = false;
    };
  }, [profileId, handleError]);

  useEffect(() => {
    if (!progress || progress === loaded.current) return;
    Promise.resolve()
      .then(() => activeAdapter.saveProgress(profileId, progress))
      .catch(handleError);
  }, [progress, profileId, handleError]);

  // Đặt trạng thái của một từ: 'new' | 'learning' | 'mastered'
  const setWordStatus = useCallback((wordId, status, label) => {
    setProgress((p) => {
      const prev = p.words[wordId];
      const words = { ...p.words };
      let activity = p.activity;
      let log = p.log;
      if (status === 'new') {
        delete words[wordId];
      } else {
        words[wordId] = { correct: 0, wrong: 0, ...(prev || {}), status, at: Date.now() };
        if (!prev) activity = bump(p, 'words');
        if (status === 'mastered' && prev?.status !== 'mastered' && label) {
          log = addLog(p, `Đã thuộc từ “${label}”`);
        }
      }
      return { ...p, words, activity, log };
    });
  }, []);

  // Đánh dấu "đang học" nếu từ còn mới (khi lật thẻ, nghe phát âm...)
  const touchWord = useCallback((wordId) => {
    setProgress((p) => {
      if (p.words[wordId]) return p;
      return {
        ...p,
        words: { ...p.words, [wordId]: { status: 'learning', correct: 0, wrong: 0, at: Date.now() } },
        activity: bump(p, 'words'),
      };
    });
  }, []);

  // Ghi nhận kết quả trả lời một câu hỏi về từ vựng
  const recordWordAnswer = useCallback((wordId, isCorrect) => {
    setProgress((p) => {
      const prev = p.words[wordId];
      const cur = { status: 'learning', correct: 0, wrong: 0, ...(prev || {}) };
      if (isCorrect) cur.correct += 1;
      else cur.wrong += 1;
      // Trả lời đúng 3 lần → tự động chuyển sang "Đã thuộc"
      if (cur.status === 'learning' && cur.correct >= 3 && cur.correct > cur.wrong) cur.status = 'mastered';
      cur.at = Date.now();
      return {
        ...p,
        words: { ...p.words, [wordId]: cur },
        activity: prev ? p.activity : bump(p, 'words'),
      };
    });
  }, []);

  const toggleFavorite = useCallback((wordId) => {
    setProgress((p) => {
      const has = p.favorites.includes(wordId);
      return { ...p, favorites: has ? p.favorites.filter((x) => x !== wordId) : [...p.favorites, wordId] };
    });
  }, []);

  const completeGrammar = useCallback((grammarId, title, score) => {
    setProgress((p) => {
      const prev = p.grammar[grammarId];
      const today = todayKey();
      const doneToday = prev && prev.date === today;
      return {
        ...p,
        grammar: {
          ...p.grammar,
          [grammarId]: {
            done: true,
            best: Math.max(prev?.best ?? 0, score ?? 0),
            last: score ?? prev?.last ?? null,
            date: today,
            at: Date.now(),
          },
        },
        activity: doneToday ? p.activity : bump(p, 'grammar'),
        log: addLog(p, `Hoàn thành bài ngữ pháp “${title}”${score != null ? ` – ${score}/10 điểm` : ''}`),
      };
    });
  }, []);

  // Lưu kết quả một lượt luyện tập / kiểm tra
  const recordAttempt = useCallback((attempt) => {
    setProgress((p) => {
      const a = { ...attempt, at: Date.now(), date: todayKey() };
      const field = a.kind === 'quiz' ? 'quizzes' : 'exercises';
      const kindVi = a.kind === 'quiz' ? 'Bài kiểm tra' : a.kind === 'grammar' ? 'Bài tập ngữ pháp' : 'Luyện tập';
      return {
        ...p,
        attempts: [a, ...p.attempts].slice(0, 300),
        activity: bump(p, field),
        log: addLog(p, `${kindVi}: ${a.label} – đúng ${a.correct}/${a.total} (${a.score}/10)`),
      };
    });
  }, []);

  const setGoals = useCallback((goals) => {
    setProgress((p) => ({ ...p, goals: { ...p.goals, ...goals } }));
  }, []);

  // Chỉ xóa tiến độ của hồ sơ đang học, không ảnh hưởng hồ sơ khác
  const resetAll = useCallback(() => {
    Promise.resolve()
      .then(() => activeAdapter.clearProgress(profileId))
      .catch(handleError);
    setProgress(emptyProgress());
  }, [profileId, handleError]);

  const stats = useMemo(() => (progress ? computeStats(progress) : null), [progress]);

  if (!progress) return <Splash>Đang tải tiến độ học tập…</Splash>;

  const value = {
    progress,
    stats,
    storageOk,
    setWordStatus,
    touchWord,
    recordWordAnswer,
    toggleFavorite,
    completeGrammar,
    recordAttempt,
    setGoals,
    resetAll,
  };
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress phải nằm trong ProgressProvider');
  return ctx;
}

function dayTotal(d) {
  if (!d) return 0;
  return (d.words || 0) + (d.grammar || 0) + (d.quizzes || 0) + (d.exercises || 0);
}

export function computeStats(p) {
  const wordEntries = Object.values(p.words);
  const learned = wordEntries.length;
  const mastered = wordEntries.filter((w) => w.status === 'mastered').length;
  const grammarDone = Object.values(p.grammar).filter((g) => g.done).length;
  const attempts = p.attempts.length;
  const avgScore = attempts
    ? Math.round((p.attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts) * 10) / 10
    : 0;
  const quizzes = p.attempts.filter((a) => a.kind === 'quiz');

  // Chuỗi ngày học liên tiếp (tính đến hôm nay, hoặc hôm qua nếu hôm nay chưa học)
  const today = todayKey();
  let streak = 0;
  let cursor = dayTotal(p.activity[today]) > 0 ? today : addDays(today, -1);
  while (dayTotal(p.activity[cursor]) > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  const t = p.activity[today] || { words: 0, grammar: 0, quizzes: 0, exercises: 0 };
  return {
    learned,
    mastered,
    learning: learned - mastered,
    grammarDone,
    attempts,
    avgScore,
    quizzes: quizzes.length,
    streak,
    today: { words: t.words || 0, grammar: t.grammar || 0, quiz: t.quizzes || 0, exercises: t.exercises || 0 },
    dayTotal,
  };
}
