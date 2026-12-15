import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, PencilLine } from 'lucide-react';
import { grammar, grammarById, questionsOfGrammar } from '../services/content.js';
import { useProgress } from '../services/progress.jsx';
import { href } from '../router.js';
import { LevelTag, PageHead, SpeakButton } from '../components/ui.jsx';
import QuestionRunner from '../components/QuestionRunner.jsx';
import { fromBank } from '../utils/questionGen.js';
import { shuffle } from '../utils/helpers.js';

export default function GrammarLesson({ id }) {
  const g = grammarById[id];
  const { progress, completeGrammar, recordAttempt } = useProgress();
  const [practicing, setPracticing] = useState(false);
  const [seed, setSeed] = useState(0);
  const qs = useMemo(() => shuffle(questionsOfGrammar(id)).map(fromBank).filter(Boolean), [id, seed]);

  if (!g) {
    return <PageHead title="Không tìm thấy bài học" back={{ href: href('grammar'), label: 'Ngữ pháp' }} />;
  }
  const st = progress.grammar[id];
  const idx = grammar.findIndex((x) => x.id === id);
  const prev = grammar[idx - 1];
  const next = grammar[idx + 1];

  return (
    <div className="lesson">
      <PageHead
        title={g.title}
        sub={
          <>
            Bài {g.order} · {g.titleVi} · <LevelTag level={g.level} />
            {st?.done && (
              <span className="done-tag">
                <CheckCircle2 size={16} aria-hidden="true" /> Đã hoàn thành · cao nhất {st.best}/10
              </span>
            )}
          </>
        }
        back={{ href: href('grammar'), label: 'Danh sách bài ngữ pháp' }}
      />

      {practicing ? (
        <QuestionRunner
          key={seed}
          questions={qs}
          title={`Bài tập: ${g.title}`}
          onFinish={(r) => {
            completeGrammar(g.id, g.title, r.score);
            recordAttempt({ kind: 'grammar', label: g.title, total: r.total, correct: r.correct, score: r.score });
          }}
          onRetry={() => setSeed((s) => s + 1)}
          onExit={() => setPracticing(false)}
          exitLabel="Xem lại bài học"
        />
      ) : (
        <>
          <section className="block explain">
            <h2>Giải thích</h2>
            <p>{g.explanation}</p>
          </section>

          <section className="block formula">
            <h2>Công thức</h2>
            <ul>
              {g.formula.map((f) => (
                <li key={f}>
                  <code>{f}</code>
                </li>
              ))}
            </ul>
          </section>

          <section className="block">
            <h2>Cách sử dụng</h2>
            <ul className="usage">
              {g.usage.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>

          <section className="block">
            <h2>Ví dụ</h2>
            <ul className="examples">
              {g.examples.map((e) => (
                <li key={e.english}>
                  <SpeakButton text={e.english} label="Nghe câu ví dụ" />
                  <div>
                    <p className="en">{e.english}</p>
                    <p className="vi">{e.vietnamese}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="block mistakes">
            <h2>
              <AlertTriangle size={22} aria-hidden="true" /> Lỗi sai thường gặp
            </h2>
            <ul>
              {g.mistakes.map((m) => (
                <li key={m.wrong}>
                  <p>
                    <s className="wrong">✗ {m.wrong}</s>
                  </p>
                  <p>
                    <b className="right">✓ {m.right}</b>
                  </p>
                  <p className="note">{m.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="block practice-cta">
            <div>
              <h2>Bài tập thực hành</h2>
              <p>{qs.length} câu hỏi: trắc nghiệm, điền từ, chọn câu đúng, sắp xếp hoặc dịch câu. Có chấm điểm và giải thích.</p>
            </div>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setSeed((s) => s + 1);
                setPracticing(true);
                window.scrollTo({ top: 0 });
              }}
            >
              <PencilLine size={20} aria-hidden="true" /> Làm bài tập
            </button>
          </section>

          <nav className="lesson-nav" aria-label="Bài trước / bài sau">
            {prev ? (
              <a className="btn" href={href('grammar', prev.id)}>
                ← {prev.title}
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a className="btn" href={href('grammar', next.id)}>
                {next.title} →
              </a>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
