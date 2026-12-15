import { useState } from 'react';
import { Play } from 'lucide-react';
import { categories } from '../services/content.js';
import { useProgress } from '../services/progress.jsx';
import { PageHead, Segmented } from '../components/ui.jsx';
import QuestionRunner from '../components/QuestionRunner.jsx';
import { buildQuiz, topicLabel } from '../utils/questionGen.js';
import { LEVELS, levelVi } from '../utils/helpers.js';

const TOPICS = [
  { value: 'all', label: 'Tổng hợp (từ vựng + ngữ pháp)' },
  { value: 'grammar', label: 'Ngữ pháp tổng hợp' },
  ...categories.map((c) => ({ value: `vocab-${c.id}`, label: `Từ vựng: ${c.name} – ${c.nameVi}` })),
];

export default function Quiz() {
  const { recordAttempt } = useProgress();
  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState('all');
  const [count, setCount] = useState(10);
  const [run, setRun] = useState(null);

  const start = () => setRun({ ...buildQuiz(topic, level, count), key: Date.now() });
  const levelText = level === 'all' ? 'Mọi cấp độ' : `${level} (${levelVi(level)})`;

  if (run) {
    return (
      <div>
        <PageHead title="Kiểm tra kiến thức" sub={`${topicLabel(topic)} · ${levelText} · ${run.list.length} câu`} />
        {run.filled > 0 && (
          <p className="notice soft">Chủ đề này chưa đủ câu ở cấp độ đã chọn, đã bổ sung {run.filled} câu ở cấp độ khác.</p>
        )}
        <QuestionRunner
          key={run.key}
          questions={run.list}
          title={topicLabel(topic)}
          onFinish={(r) =>
            recordAttempt({ kind: 'quiz', label: `${topicLabel(topic)} · ${levelText}`, total: r.total, correct: r.correct, score: r.score })
          }
          onRetry={start}
          onExit={() => setRun(null)}
          exitLabel="Làm bài kiểm tra khác"
        />
      </div>
    );
  }

  return (
    <div>
      <PageHead title="Kiểm tra kiến thức" sub="Chọn chủ đề, cấp độ và số câu. Kết quả, đáp án và gợi ý ôn tập hiện ngay khi làm xong." />
      <section className="setup">
        <h2>
          <label htmlFor="topic">1. Chọn chủ đề</label>
        </h2>
        <select id="topic" className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <h2>2. Chọn cấp độ</h2>
        <Segmented
          label="Cấp độ"
          value={level}
          onChange={setLevel}
          options={[{ value: 'all', label: 'Tất cả' }, ...LEVELS.map((l) => ({ value: l, label: l }))]}
        />

        <h2>3. Số câu hỏi</h2>
        <Segmented
          label="Số câu hỏi"
          value={count}
          onChange={setCount}
          options={[10, 20, 30].map((n) => ({ value: n, label: `${n} câu` }))}
        />

        <div className="actions">
          <button type="button" className="btn primary big" onClick={start}>
            <Play size={22} aria-hidden="true" /> Bắt đầu kiểm tra
          </button>
        </div>
      </section>
    </div>
  );
}
