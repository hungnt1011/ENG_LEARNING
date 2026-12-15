import { useState } from 'react';
import { Play } from 'lucide-react';
import { useProgress } from '../services/progress.jsx';
import { PageHead, Segmented } from '../components/ui.jsx';
import QuestionRunner from '../components/QuestionRunner.jsx';
import { QUESTION_TYPES, buildPractice } from '../utils/questionGen.js';
import { LEVELS, levelVi } from '../utils/helpers.js';

export default function Practice() {
  const { recordAttempt } = useProgress();
  const [type, setType] = useState('mixed');
  const [level, setLevel] = useState('Beginner');
  const [run, setRun] = useState(null); // { list, filled, key }

  const typeLabel = QUESTION_TYPES.find((t) => t.id === type).label;
  const start = () => setRun({ ...buildPractice(type, level, 10), key: Date.now() });

  if (run) {
    return (
      <div>
        <PageHead title="Luyện tập" sub={`${typeLabel} · ${level} (${levelVi(level)}) · 10 câu`} />
        {run.filled > 0 && (
          <p className="notice soft">Cấp độ này chưa đủ câu cho dạng bài đã chọn, đã bổ sung {run.filled} câu ở cấp độ khác.</p>
        )}
        <QuestionRunner
          key={run.key}
          questions={run.list}
          title={typeLabel}
          onFinish={(r) =>
            recordAttempt({ kind: 'practice', label: `${typeLabel} (${level})`, total: r.total, correct: r.correct, score: r.score })
          }
          onRetry={start}
          onExit={() => setRun(null)}
          exitLabel="Chọn bài khác"
        />
      </div>
    );
  }

  return (
    <div>
      <PageHead title="Luyện tập" sub="Chọn dạng bài và độ khó. Mỗi lượt có 10 câu, được chấm điểm và giải thích ngay sau mỗi câu." />
      <section className="setup">
        <h2>1. Chọn dạng bài</h2>
        <div className="type-grid" role="radiogroup" aria-label="Dạng bài">
          {QUESTION_TYPES.map((t) => (
            <button
              type="button"
              key={t.id}
              role="radio"
              aria-checked={type === t.id}
              className={`type-card ${type === t.id ? 'on' : ''}`}
              onClick={() => setType(t.id)}
            >
              <b>{t.label}</b>
              <small>{t.desc}</small>
            </button>
          ))}
        </div>
        <h2>2. Chọn độ khó</h2>
        <Segmented
          label="Độ khó"
          value={level}
          onChange={setLevel}
          options={LEVELS.map((l) => ({ value: l, label: `${l} · ${levelVi(l)}` }))}
        />
        <div className="actions">
          <button type="button" className="btn primary big" onClick={start}>
            <Play size={22} aria-hidden="true" /> Bắt đầu 10 câu
          </button>
        </div>
      </section>
    </div>
  );
}
