// Trình chạy bài tập: hiển thị từng câu, chấm điểm, giải thích, kết quả cuối bài
import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle, Volume2, ArrowRight, Delete } from 'lucide-react';
import { isTypedCorrect, normalizeAnswer, scoreOf10, shuffle } from '../utils/helpers.js';
import { canSpeak, speak } from '../utils/speech.js';
import { useProgress } from '../services/progress.jsx';
import { href } from '../router.js';
import { categoryById } from '../services/content.js';
import { Bar, SpeakButton } from './ui.jsx';

const TYPE_VI = {
  mcq: 'Trắc nghiệm',
  choose: 'Chọn đáp án đúng',
  fill: 'Điền vào chỗ trống',
  translate: 'Dịch sang tiếng Anh',
  order: 'Sắp xếp câu',
  match: 'Nối từ',
  listen: 'Nghe và chọn',
};

/* ---------- Các dạng câu hỏi ---------- */

function Options({ q, picked, setPicked, checked }) {
  return (
    <div className={`options ${q.type === 'choose' ? 'sentences' : ''}`}>
      {q.options.map((o, i) => {
        let cls = '';
        if (checked) {
          if (o === q.answer) cls = 'right';
          else if (o === picked) cls = 'wrong';
        } else if (o === picked) cls = 'picked';
        return (
          <button type="button" key={o} className={`opt ${cls}`} disabled={checked} onClick={() => setPicked(o)}>
            <span className="key">{String.fromCharCode(65 + i)}</span>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function TypeIn({ q, value, setValue, checked, onEnter }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [q.id]);
  return (
    <input
      ref={ref}
      className="typein"
      value={value || ''}
      disabled={checked}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && onEnter()}
      placeholder={q.type === 'translate' ? 'Gõ câu tiếng Anh...' : 'Gõ từ còn thiếu...'}
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      aria-label="Câu trả lời"
    />
  );
}

function OrderBuilder({ q, value, setValue, checked }) {
  const picked = value || [];
  const usedIdx = new Set(picked);
  return (
    <div className="order">
      <div className="order-line" aria-label="Câu của bạn">
        {picked.length === 0 && <span className="placeholder">Bấm vào các từ bên dưới theo đúng thứ tự</span>}
        {picked.map((idx, i) => (
          <button
            type="button"
            key={`${idx}-${i}`}
            className="chip on"
            disabled={checked}
            onClick={() => setValue(picked.filter((_, j) => j !== i))}
          >
            {q.tokens[idx]}
          </button>
        ))}
      </div>
      <div className="order-bank">
        {q.tokens.map((t, idx) => (
          <button
            type="button"
            key={idx}
            className="chip"
            disabled={checked || usedIdx.has(idx)}
            onClick={() => setValue([...picked, idx])}
          >
            {t}
          </button>
        ))}
      </div>
      {!checked && picked.length > 0 && (
        <button type="button" className="ghost small" onClick={() => setValue([])}>
          <Delete size={18} aria-hidden="true" /> Xóa hết
        </button>
      )}
    </div>
  );
}

function Matcher({ q, value, setValue, checked }) {
  const rights = useMemo(() => shuffle(q.pairs.map((p) => p.id)), [q.id]); // eslint-disable-line
  const [sel, setSel] = useState(null);
  const map = value || {}; // leftId -> rightId
  const colorOf = (leftId) => Object.keys(map).indexOf(leftId);
  const rightOwner = (rid) => Object.keys(map).find((l) => map[l] === rid);
  const byId = Object.fromEntries(q.pairs.map((p) => [p.id, p]));

  function pickRight(rid) {
    if (checked || !sel) return;
    const next = { ...map };
    const owner = rightOwner(rid);
    if (owner) delete next[owner];
    next[sel] = rid;
    setValue(next);
    setSel(null);
  }

  return (
    <div className="match">
      <div className="col">
        {q.pairs.map((p) => {
          const c = map[p.id] ? colorOf(p.id) : -1;
          let st = '';
          if (checked && map[p.id]) st = map[p.id] === p.id ? 'right' : 'wrong';
          return (
            <button
              type="button"
              key={p.id}
              disabled={checked}
              className={`mitem ${sel === p.id ? 'sel' : ''} ${c >= 0 ? `c${c}` : ''} ${st}`}
              onClick={() => setSel(sel === p.id ? null : p.id)}
            >
              {p.left}
            </button>
          );
        })}
      </div>
      <div className="col">
        {rights.map((rid) => {
          const owner = rightOwner(rid);
          const c = owner ? colorOf(owner) : -1;
          return (
            <button
              type="button"
              key={rid}
              disabled={checked}
              className={`mitem vi ${c >= 0 ? `c${c}` : ''}`}
              onClick={() => pickRight(rid)}
            >
              {byId[rid].right}
            </button>
          );
        })}
      </div>
      {!checked && <p className="hint-line">Bấm một từ tiếng Anh, rồi bấm nghĩa tiếng Việt tương ứng.</p>}
    </div>
  );
}

/* ---------- Chấm điểm ---------- */

function grade(q, value) {
  switch (q.type) {
    case 'mcq':
    case 'choose':
    case 'listen':
      return value === q.answer;
    case 'fill':
    case 'translate':
      return isTypedCorrect(value, q.answers);
    case 'order':
      return normalizeAnswer((value || []).map((i) => q.tokens[i]).join(' ')) === normalizeAnswer(q.answer);
    case 'match':
      return q.pairs.every((p) => (value || {})[p.id] === p.id);
    default:
      return false;
  }
}

function hasAnswer(q, value) {
  if (q.type === 'order') return (value || []).length === q.tokens.length;
  if (q.type === 'match') return Object.keys(value || {}).length === q.pairs.length;
  if (q.type === 'fill' || q.type === 'translate') return !!String(value || '').trim();
  return !!value;
}

function userAnswerText(q, value) {
  if (q.type === 'order') return (value || []).map((i) => q.tokens[i]).join(' ');
  if (q.type === 'match') {
    const byId = Object.fromEntries(q.pairs.map((p) => [p.id, p]));
    return q.pairs.map((p) => `${p.left} → ${byId[value?.[p.id]]?.right || '?'}`).join(' · ');
  }
  return value || '(bỏ trống)';
}

function correctText(q) {
  if (q.type === 'match') return q.pairs.map((p) => `${p.left} → ${p.right}`).join(' · ');
  return q.answer;
}

/* ---------- Kết quả ---------- */

export function Results({ result, onRetry, onExit, exitLabel = 'Quay lại' }) {
  const { total, correct, items } = result;
  const wrong = items.filter((i) => !i.ok);
  const score = scoreOf10(correct, total);
  const mood = score >= 8 ? 'Xuất sắc! 🎉' : score >= 5 ? 'Làm tốt lắm! 👍' : 'Cố lên, ôn lại nhé! 💪';

  // Gợi ý bài học cần ôn từ các câu sai
  const suggestions = [];
  const seen = new Set();
  for (const w of wrong) {
    const r = w.q.ref;
    const key = r.kind === 'grammar' ? `g-${r.id}` : `v-${r.category}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (r.kind === 'grammar') suggestions.push({ href: href('grammar', r.id), label: `Ngữ pháp: ${r.title || r.id}` });
    else suggestions.push({ href: href('vocab', r.category), label: `Từ vựng: ${categoryById[r.category]?.name || r.category}` });
  }

  return (
    <section className="results">
      <div className="score-card">
        <div className="score-ring" style={{ '--p': `${(correct / total) * 100}%` }}>
          <b>{score}</b>
          <small>/10 điểm</small>
        </div>
        <div>
          <h2>{mood}</h2>
          <ul className="score-facts">
            <li>
              <span>Tổng số câu</span>
              <b>{total}</b>
            </li>
            <li className="ok">
              <span>Trả lời đúng</span>
              <b>{correct}</b>
            </li>
            <li className="bad">
              <span>Trả lời sai</span>
              <b>{total - correct}</b>
            </li>
          </ul>
        </div>
      </div>

      {wrong.length > 0 && (
        <>
          <h3>Các câu trả lời sai</h3>
          <ol className="wrong-list">
            {wrong.map(({ q, value }) => (
              <li key={q.id}>
                <p className="wq">{q.prompt}</p>
                <p>
                  <XCircle size={16} className="i-bad" aria-hidden="true" /> Bạn trả lời: <s>{userAnswerText(q, value)}</s>
                </p>
                <p>
                  <CheckCircle2 size={16} className="i-ok" aria-hidden="true" /> Đáp án đúng: <b>{correctText(q)}</b>
                </p>
                <p className="why">{q.explanation}</p>
              </li>
            ))}
          </ol>
        </>
      )}

      {suggestions.length > 0 && (
        <>
          <h3>Gợi ý bài học cần ôn tập</h3>
          <div className="suggest">
            {suggestions.map((s) => (
              <a key={s.href} href={s.href} className="pill-link">
                {s.label} →
              </a>
            ))}
          </div>
        </>
      )}

      <div className="actions">
        <button type="button" className="btn primary" onClick={onRetry}>
          <RotateCcw size={20} aria-hidden="true" /> Làm lại
        </button>
        <button type="button" className="btn" onClick={onExit}>
          {exitLabel}
        </button>
      </div>
    </section>
  );
}

/* ---------- Trình chạy ---------- */

export default function QuestionRunner({ questions, title, onFinish, onRetry, onExit, exitLabel }) {
  const { recordWordAnswer } = useProgress();
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState(null);
  const [checked, setChecked] = useState(false);
  const [items, setItems] = useState([]);
  const [done, setDone] = useState(null);

  const q = questions[idx];
  const total = questions.length;

  // Tự phát âm câu hỏi nghe
  useEffect(() => {
    if (q && q.type === 'listen') {
      const t = setTimeout(() => speak(q.speakText), 250);
      return () => clearTimeout(t);
    }
  }, [q]);

  if (!total) return <p className="empty">Chưa có câu hỏi phù hợp. Hãy chọn chủ đề hoặc cấp độ khác.</p>;
  if (done) return <Results result={done} onRetry={onRetry} onExit={onExit} exitLabel={exitLabel} />;

  const ok = checked ? grade(q, value) : null;

  function check() {
    if (checked || !hasAnswer(q, value)) return;
    const res = grade(q, value);
    setChecked(true);
    setItems((arr) => [...arr, { q, value, ok: res }]);
    if (q.ref?.kind === 'vocab') {
      if (q.type === 'match') q.pairs.forEach((p) => recordWordAnswer(p.id, value?.[p.id] === p.id));
      else q.ref.wordIds.forEach((id) => recordWordAnswer(id, res));
    }
  }

  function next() {
    if (idx + 1 >= total) {
      const all = items;
      const correct = all.filter((i) => i.ok).length;
      const result = { total, correct, items: all, score: scoreOf10(correct, total) };
      setDone(result);
      onFinish && onFinish(result);
      return;
    }
    setIdx(idx + 1);
    setValue(null);
    setChecked(false);
  }

  return (
    <section className="runner">
      <div className="runner-top">
        <span>{title}</span>
        <span>
          Câu {idx + 1}/{total}
        </span>
      </div>
      <Bar value={idx + (checked ? 1 : 0)} max={total} tone="sun" label="Tiến độ bài làm" />

      <div className="qcard" key={q.id}>
        <span className="qtype">{TYPE_VI[q.type]}</span>
        {q.type === 'listen' ? (
          <div className="listen-box">
            <button
              type="button"
              className="speak huge"
              onClick={() => speak(q.speakText)}
              aria-label="Nghe lại"
              disabled={!canSpeak()}
            >
              <Volume2 size={48} aria-hidden="true" />
            </button>
            <p>{canSpeak() ? 'Bấm loa để nghe lại' : 'Trình duyệt chưa hỗ trợ phát âm – hãy đọc phiên âm gợi ý.'}</p>
            {!canSpeak() && q.ipa && <p className="ipa-fallback">{q.ipa}</p>}
          </div>
        ) : (
          <div className="qhead">
            {q.image && <span className="qimg" aria-hidden="true">{q.image}</span>}
            <div>
              <h2 className="qprompt">{q.prompt}</h2>
              {q.sub && <p className="qsub">{q.sub}</p>}
            </div>
            {q.speakText && <SpeakButton text={q.speakText} />}
          </div>
        )}

        {(q.type === 'mcq' || q.type === 'choose' || q.type === 'listen') && (
          <Options q={q} picked={value} setPicked={setValue} checked={checked} />
        )}
        {(q.type === 'fill' || q.type === 'translate') && (
          <TypeIn q={q} value={value} setValue={setValue} checked={checked} onEnter={() => (checked ? next() : check())} />
        )}
        {q.type === 'order' && <OrderBuilder q={q} value={value} setValue={setValue} checked={checked} />}
        {q.type === 'match' && <Matcher q={q} value={value} setValue={setValue} checked={checked} />}

        {checked && (
          <div className={`feedback ${ok ? 'ok' : 'bad'}`} role="status">
            <p className="verdict">
              {ok ? <CheckCircle2 size={22} aria-hidden="true" /> : <XCircle size={22} aria-hidden="true" />}
              {ok ? 'Chính xác!' : 'Chưa đúng rồi.'}
            </p>
            {!ok && (
              <p>
                Đáp án đúng: <b>{correctText(q)}</b>
              </p>
            )}
            <p className="why">{q.explanation}</p>
          </div>
        )}
      </div>

      <div className="runner-actions">
        {onExit && (
          <button type="button" className="btn ghost" onClick={onExit}>
            Thoát
          </button>
        )}
        {!checked ? (
          <button type="button" className="btn primary" disabled={!hasAnswer(q, value)} onClick={check}>
            Kiểm tra
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={next}>
            {idx + 1 >= total ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight size={20} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
