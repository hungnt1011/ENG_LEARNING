import { BarChart3, BookOpen, ClipboardCheck, Languages, PencilLine, Flame, Target, Trophy, Star } from 'lucide-react';
import { useProgress } from '../services/progress.jsx';
import { useProfiles } from '../services/profiles.jsx';
import { categories, grammar, vocabulary, wordsOf } from '../services/content.js';
import { href } from '../router.js';
import { Bar, LevelTag } from '../components/ui.jsx';

function greeting(name) {
  const h = new Date().getHours();
  const part = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  return name ? `${part}, ${name}!` : `${part}!`;
}

const ACTIONS = [
  { page: 'vocab', label: 'Học từ vựng', sub: `${vocabulary.length} từ · 12 chủ đề`, icon: BookOpen, tone: 'sky' },
  { page: 'grammar', label: 'Học ngữ pháp', sub: `${grammar.length} bài học`, icon: Languages, tone: 'grape' },
  { page: 'practice', label: 'Luyện tập', sub: '7 dạng bài tập', icon: PencilLine, tone: 'mint' },
  { page: 'quiz', label: 'Kiểm tra kiến thức', sub: '10 · 20 · 30 câu', icon: ClipboardCheck, tone: 'coral' },
  { page: 'progress', label: 'Tiến độ học tập', sub: 'Biểu đồ & mục tiêu', icon: BarChart3, tone: 'sun' },
];

export default function Home() {
  const { progress, stats } = useProgress();
  const { activeProfile } = useProfiles();
  const g = progress.goals;

  // Bài học đề xuất
  const nextGrammar = grammar.find((x) => !progress.grammar[x.id]?.done);
  const topicScores = categories
    .map((c) => {
      const ws = wordsOf(c.id);
      const learned = ws.filter((w) => progress.words[w.id]).length;
      return { c, learned, total: ws.length };
    })
    .sort((a, b) => (a.learned > 0 ? 0 : 1) - (b.learned > 0 ? 0 : 1) || a.learned / a.total - b.learned / b.total);
  const continueTopic = topicScores.find((t) => t.learned > 0 && t.learned < t.total) || topicScores.find((t) => t.learned < t.total);
  const reviewCount = Object.values(progress.words).filter((w) => w.status === 'learning').length;

  const goals = [
    { label: 'Từ vựng mới', now: stats.today.words, max: g.words, unit: 'từ' },
    { label: 'Bài ngữ pháp', now: stats.today.grammar, max: g.grammar, unit: 'bài' },
    { label: 'Bài kiểm tra', now: stats.today.quiz, max: g.quiz, unit: 'bài' },
  ];
  const allDone = goals.every((x) => x.now >= x.max);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <p className="hello">{greeting(activeProfile?.name)} 👋</p>
          <h1>Hôm nay mình học tiếng Anh nhé!</h1>
          <p>Mỗi ngày một chút: học từ mới, ôn ngữ pháp và làm một bài kiểm tra nhỏ.</p>
          <div className="hero-cta">
            <a className="btn primary" href={continueTopic ? href('vocab', continueTopic.c.id) : href('vocab')}>
              <BookOpen size={20} aria-hidden="true" /> Học từ vựng ngay
            </a>
            <a className="btn" href={href('quiz')}>
              Làm bài kiểm tra
            </a>
          </div>
        </div>
        <div className="goal-card" aria-label="Mục tiêu hôm nay">
          <h2>
            <Target size={22} aria-hidden="true" /> Mục tiêu hôm nay
          </h2>
          {goals.map((x) => (
            <div className="goal" key={x.label}>
              <div className="goal-row">
                <span>{x.label}</span>
                <b className={x.now >= x.max ? 'done' : ''}>
                  {Math.min(x.now, x.max)}/{x.max} {x.unit}
                </b>
              </div>
              <Bar value={x.now} max={x.max} tone={x.now >= x.max ? 'mint' : 'sun'} label={x.label} />
            </div>
          ))}
          <p className="goal-note">{allDone ? 'Tuyệt vời! Bạn đã hoàn thành mục tiêu hôm nay 🎉' : 'Hoàn thành cả 3 để giữ chuỗi ngày học!'}</p>
        </div>
      </section>

      <section className="stats" aria-label="Thống kê">
        <div className="stat">
          <BookOpen aria-hidden="true" />
          <b>{stats.learned}</b>
          <span>từ vựng đã học</span>
        </div>
        <div className="stat">
          <PencilLine aria-hidden="true" />
          <b>{stats.attempts}</b>
          <span>bài tập đã làm</span>
        </div>
        <div className="stat">
          <Trophy aria-hidden="true" />
          <b>{stats.avgScore}</b>
          <span>điểm trung bình</span>
        </div>
        <div className="stat">
          <Flame aria-hidden="true" />
          <b>{stats.streak}</b>
          <span>ngày liên tiếp</span>
        </div>
      </section>

      <section>
        <h2 className="sec-title">Bạn muốn học gì?</h2>
        <div className="action-grid">
          {ACTIONS.map((a) => (
            <a key={a.page} className={`action ${a.tone}`} href={href(a.page)}>
              <a.icon size={30} aria-hidden="true" />
              <b>{a.label}</b>
              <small>{a.sub}</small>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="sec-title">Bài học đề xuất cho bạn</h2>
        <div className="suggest-grid">
          {continueTopic && (
            <a className="lcard" href={href('vocab', continueTopic.c.id)}>
              <span className="lemoji" aria-hidden="true">{continueTopic.c.emoji}</span>
              <div>
                <small>Từ vựng</small>
                <b>
                  {continueTopic.c.name} – {continueTopic.c.nameVi}
                </b>
                <Bar value={continueTopic.learned} max={continueTopic.total} label="Tiến độ chủ đề" />
                <small>
                  Đã học {continueTopic.learned}/{continueTopic.total} từ
                </small>
              </div>
            </a>
          )}
          {nextGrammar && (
            <a className="lcard" href={href('grammar', nextGrammar.id)}>
              <span className="lemoji gram" aria-hidden="true">Aa</span>
              <div>
                <small>Ngữ pháp · bài {nextGrammar.order}</small>
                <b>{nextGrammar.title}</b>
                <span>{nextGrammar.titleVi}</span> <LevelTag level={nextGrammar.level} />
              </div>
            </a>
          )}
          <a className="lcard" href={reviewCount ? href('vocab', 'review') : href('practice')}>
            <span className="lemoji" aria-hidden="true">
              <Star size={30} />
            </span>
            <div>
              <small>{reviewCount ? 'Ôn tập' : 'Luyện tập'}</small>
              <b>{reviewCount ? `Ôn lại ${reviewCount} từ đang học` : 'Làm 10 câu luyện tập tổng hợp'}</b>
              <span>{reviewCount ? 'Trả lời đúng 3 lần để thuộc từ' : 'Trắc nghiệm, điền từ, nối từ...'}</span>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
