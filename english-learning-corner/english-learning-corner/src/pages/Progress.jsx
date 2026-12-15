import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useProgress } from '../services/progress.jsx';
import { useProfiles } from '../services/profiles.jsx';
import { grammar, vocabulary } from '../services/content.js';
import { Bar, PageHead } from '../components/ui.jsx';
import { addDays, formatDateVi, formatTime, todayKey } from '../utils/helpers.js';

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function GoalInput({ label, value, options, onChange, unit, id }) {
  return (
    <label className="goal-set" htmlFor={id}>
      <span>{label}</span>
      <select id={id} className="select" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o} {unit}/ngày
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Progress() {
  const { progress, stats, setGoals, resetAll } = useProgress();
  const { activeProfile, leaveProfile, mode } = useProfiles();
  const who = activeProfile ? `${activeProfile.avatar} ${activeProfile.name}` : '';
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  // Hoạt động 7 ngày gần nhất
  const today = todayKey();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((k) => {
    const d = progress.activity[k] || {};
    const [y, m, dd] = k.split('-').map(Number);
    return {
      k,
      label: k === today ? 'Hôm nay' : WEEKDAY[new Date(y, m - 1, dd).getDay()],
      words: d.words || 0,
      tasks: (d.grammar || 0) + (d.quizzes || 0) + (d.exercises || 0),
    };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.words + d.tasks * 5));

  const recent = progress.attempts.slice(0, 10).reverse();
  const quizzes = progress.attempts.filter((a) => a.kind === 'quiz');

  const totalWords = vocabulary.length;
  const g = progress.goals;

  return (
    <div className="progress-page">
      <PageHead
        title="Tiến độ học tập"
        sub={
          <>
            Tiến độ riêng của <b>{who}</b>.{' '}
            {mode === 'local'
              ? 'Dữ liệu được lưu trên trình duyệt này (LocalStorage), không gửi đi đâu cả.'
              : 'Dữ liệu được lưu trong tài khoản của bạn.'}{' '}
            <button type="button" className="ghost small inline" onClick={leaveProfile}>
              Đổi người học
            </button>
          </>
        }
      />

      <section className="stats">
        <div className="stat">
          <b>{stats.learned}</b>
          <span>từ đã học</span>
        </div>
        <div className="stat">
          <b>{stats.mastered}</b>
          <span>từ đã thuộc</span>
        </div>
        <div className="stat">
          <b>
            {stats.grammarDone}/{grammar.length}
          </b>
          <span>bài ngữ pháp</span>
        </div>
        <div className="stat">
          <b>{stats.attempts}</b>
          <span>bài tập đã làm</span>
        </div>
        <div className="stat">
          <b>{stats.avgScore}</b>
          <span>điểm trung bình</span>
        </div>
        <div className="stat">
          <b>🔥 {stats.streak}</b>
          <span>ngày liên tiếp</span>
        </div>
      </section>

      <section className="block">
        <h2>Mức độ hoàn thành</h2>
        <div className="pct-list">
          {[
            { label: 'Từ vựng đã học', v: stats.learned, max: totalWords, tone: 'sky' },
            { label: 'Từ vựng đã thuộc', v: stats.mastered, max: totalWords, tone: 'mint' },
            { label: 'Bài ngữ pháp đã hoàn thành', v: stats.grammarDone, max: grammar.length, tone: 'grape' },
          ].map((r) => (
            <div key={r.label}>
              <div className="goal-row">
                <span>{r.label}</span>
                <b>
                  {r.v}/{r.max} · {Math.round((r.v / r.max) * 100)}%
                </b>
              </div>
              <Bar value={r.v} max={r.max} tone={r.tone} label={r.label} />
            </div>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="block">
          <h2>Hoạt động 7 ngày qua</h2>
          <div className="chart" role="img" aria-label="Biểu đồ số từ mới và số bài đã làm trong 7 ngày">
            {days.map((d) => (
              <div className="ccol" key={d.k} title={`${formatDateVi(d.k)}: ${d.words} từ, ${d.tasks} bài`}>
                <div className="cstack">
                  <i className="sky" style={{ height: `${(d.words / maxDay) * 100}%` }} />
                  <i className="coral" style={{ height: `${((d.tasks * 5) / maxDay) * 100}%` }} />
                </div>
                <small>{d.label}</small>
              </div>
            ))}
          </div>
          <p className="legend">
            <span className="dot sky" /> Từ mới <span className="dot coral" /> Bài học & bài tập
          </p>
        </section>

        <section className="block">
          <h2>Điểm 10 lần làm bài gần nhất</h2>
          {recent.length === 0 ? (
            <p className="empty">Chưa có bài làm nào. Hãy thử Luyện tập hoặc Kiểm tra nhé!</p>
          ) : (
            <div className="chart" role="img" aria-label="Biểu đồ điểm các lần làm bài gần nhất">
              {recent.map((a, i) => (
                <div className="ccol" key={a.at + '-' + i} title={`${a.label}: ${a.score}/10`}>
                  <b className="cval">{a.score}</b>
                  <div className="cstack">
                    <i className={a.score >= 8 ? 'mint' : a.score >= 5 ? 'sun' : 'coral'} style={{ height: `${a.score * 10}%` }} />
                  </div>
                  <small>{a.kind === 'quiz' ? 'KT' : a.kind === 'grammar' ? 'NP' : 'LT'}</small>
                </div>
              ))}
            </div>
          )}
          <p className="legend">KT = kiểm tra · NP = bài tập ngữ pháp · LT = luyện tập</p>
        </section>
      </div>

      <section className="block">
        <h2>Mục tiêu mỗi ngày</h2>
        <div className="goal-sets">
          <GoalInput id="g-words" label="Từ vựng mới" unit="từ" value={g.words} options={[5, 10, 15, 20]} onChange={(v) => setGoals({ words: v })} />
          <GoalInput id="g-grammar" label="Bài ngữ pháp" unit="bài" value={g.grammar} options={[1, 2, 3]} onChange={(v) => setGoals({ grammar: v })} />
          <GoalInput id="g-quiz" label="Bài kiểm tra" unit="bài" value={g.quiz} options={[1, 2, 3]} onChange={(v) => setGoals({ quiz: v })} />
        </div>
        <div className="pct-list">
          {[
            { label: 'Hôm nay – từ vựng', v: stats.today.words, max: g.words },
            { label: 'Hôm nay – ngữ pháp', v: stats.today.grammar, max: g.grammar },
            { label: 'Hôm nay – kiểm tra', v: stats.today.quiz, max: g.quiz },
          ].map((r) => (
            <div key={r.label}>
              <div className="goal-row">
                <span>{r.label}</span>
                <b className={r.v >= r.max ? 'done' : ''}>
                  {Math.min(r.v, r.max)}/{r.max}
                </b>
              </div>
              <Bar value={r.v} max={r.max} tone={r.v >= r.max ? 'mint' : 'sun'} label={r.label} />
            </div>
          ))}
        </div>
      </section>

      <section className="block">
        <h2>Điểm các lần kiểm tra</h2>
        {quizzes.length === 0 ? (
          <p className="empty">Chưa có bài kiểm tra nào.</p>
        ) : (
          <div className="scroll">
            <table className="score-table">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Bài kiểm tra</th>
                  <th>Đúng</th>
                  <th>Điểm</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.slice(0, 30).map((a, i) => (
                  <tr key={a.at + '-' + i}>
                    <td>{formatTime(a.at)}</td>
                    <td>{a.label}</td>
                    <td>
                      {a.correct}/{a.total}
                    </td>
                    <td>
                      <b>{a.score}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="block">
        <h2>Lịch sử học tập</h2>
        {progress.log.length === 0 ? (
          <p className="empty">Chưa có hoạt động nào.</p>
        ) : (
          <ul className="history">
            {progress.log.slice(0, 40).map((l, i) => (
              <li key={l.at + '-' + i}>
                <time>{formatTime(l.at)}</time>
                <span>{l.text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="block danger">
        <h2>Xóa dữ liệu học tập</h2>
        <p>
          Xóa toàn bộ tiến độ, điểm số, từ yêu thích và lịch sử của <b>{who}</b>. Hồ sơ của người học khác không bị ảnh
          hưởng. Không thể hoàn tác.
        </p>
        {resetDone && <p className="notice soft">Đã xóa dữ liệu. Bắt đầu lại từ đầu nhé!</p>}
        {!confirming ? (
          <button type="button" className="btn danger" onClick={() => { setConfirming(true); setResetDone(false); }}>
            <Trash2 size={20} aria-hidden="true" /> Đặt lại tiến độ
          </button>
        ) : (
          <div className="confirm" role="alertdialog" aria-label="Xác nhận xóa dữ liệu">
            <p>
              <b>Bạn chắc chắn muốn xóa hết?</b>
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  resetAll();
                  setConfirming(false);
                  setResetDone(true);
                }}
              >
                Xóa hết dữ liệu
              </button>
              <button type="button" className="btn" onClick={() => setConfirming(false)}>
                Hủy
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
