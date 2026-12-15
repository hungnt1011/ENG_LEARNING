import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Shuffle, RotateCw } from 'lucide-react';
import { categoryById, vocabulary, wordsOf } from '../services/content.js';
import { useProgress } from '../services/progress.jsx';
import { href } from '../router.js';
import { LevelTag, PageHead, Segmented, SpeakButton } from '../components/ui.jsx';
import QuestionRunner from '../components/QuestionRunner.jsx';
import { buildWordSet } from '../utils/questionGen.js';
import { shuffle } from '../utils/helpers.js';

const MODES = [
  { value: 'list', label: 'Danh sách' },
  { value: 'flash', label: 'Flashcard' },
  { value: 'guess', label: 'Đoán nghĩa' },
  { value: 'fill', label: 'Điền từ' },
  { value: 'listen', label: 'Nghe & chọn' },
  { value: 'review', label: 'Ôn tập' },
];

const STATUS = [
  { value: 'new', label: 'Chưa học' },
  { value: 'learning', label: 'Đang học' },
  { value: 'mastered', label: 'Đã thuộc' },
];

function statusOf(progress, id) {
  return progress.words[id]?.status || 'new';
}

function WordCard({ w }) {
  const { progress, setWordStatus, toggleFavorite, touchWord } = useProgress();
  const st = statusOf(progress, w.id);
  const fav = progress.favorites.includes(w.id);
  return (
    <article className={`wcard st-${st}`}>
      <div className="wtop">
        <span className="wimg" aria-hidden="true">{w.image}</span>
        <div className="wmain">
          <h3>{w.word}</h3>
          <p className="ipa">{w.ipa}</p>
          <p className="mean">{w.meaning}</p>
        </div>
        <div className="wbtns">
          <SpeakButton text={w.word} onSpeak={() => touchWord(w.id)} />
          <button
            type="button"
            className={`fav ${fav ? 'on' : ''}`}
            onClick={() => toggleFavorite(w.id)}
            aria-pressed={fav}
            aria-label={fav ? `Bỏ yêu thích ${w.word}` : `Yêu thích ${w.word}`}
          >
            <Heart size={20} aria-hidden="true" fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
      <div className="wex">
        <p>
          {w.example} <SpeakButton text={w.example} label="Nghe câu ví dụ" />
        </p>
        <p className="tr">{w.translation}</p>
      </div>
      <div className="wfoot">
        <LevelTag level={w.level} />
        <div className="status-pick" role="radiogroup" aria-label={`Trạng thái của từ ${w.word}`}>
          {STATUS.map((s) => (
            <button
              type="button"
              key={s.value}
              role="radio"
              aria-checked={st === s.value}
              className={st === s.value ? `on ${s.value}` : ''}
              onClick={() => setWordStatus(w.id, s.value, w.word)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

function Flashcards({ words }) {
  const { progress, setWordStatus, touchWord } = useProgress();
  const [order, setOrder] = useState(() => words.map((w) => w.id));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const byId = useMemo(() => Object.fromEntries(words.map((w) => [w.id, w])), [words]);
  const w = byId[order[i]];
  if (!w) return null;
  const st = statusOf(progress, w.id);

  const move = (d) => {
    setFlipped(false);
    setI((x) => (x + d + order.length) % order.length);
  };
  const flip = () => {
    setFlipped((f) => !f);
    touchWord(w.id);
  };
  const mark = (status) => {
    setWordStatus(w.id, status, w.word);
    move(1);
  };

  return (
    <div className="flash-wrap">
      <div className="flash-meta">
        <span>
          Thẻ {i + 1}/{order.length}
        </span>
        <button
          type="button"
          className="ghost small"
          onClick={() => {
            setOrder(shuffle(order));
            setI(0);
            setFlipped(false);
          }}
        >
          <Shuffle size={18} aria-hidden="true" /> Trộn thẻ
        </button>
      </div>
      <div
        className={`flashcard ${flipped ? 'flipped' : ''}`}
        onClick={flip}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip())}
        role="button"
        tabIndex={0}
        aria-label={flipped ? `Mặt sau: ${w.meaning}. Bấm để lật lại` : `Mặt trước: ${w.word}. Bấm để lật thẻ`}
      >
        <div className="face front">
          <span className="fimg" aria-hidden="true">{w.image}</span>
          <h2>{w.word}</h2>
          <p className="ipa">{w.ipa}</p>
          <SpeakButton text={w.word} big onSpeak={() => touchWord(w.id)} />
          <small>
            <RotateCw size={16} aria-hidden="true" /> Bấm vào thẻ để xem nghĩa
          </small>
        </div>
        <div className="face back">
          <h2>{w.meaning}</h2>
          <p className="ex">{w.example}</p>
          <p className="tr">{w.translation}</p>
          <SpeakButton text={w.example} label="Nghe câu ví dụ" />
        </div>
      </div>
      <p className="flash-status">
        Trạng thái: <b className={`st ${st}`}>{STATUS.find((s) => s.value === st).label}</b>
      </p>
      <div className="flash-actions">
        <button type="button" className="btn icon" onClick={() => move(-1)} aria-label="Thẻ trước">
          <ChevronLeft size={24} aria-hidden="true" />
        </button>
        <button type="button" className="btn" onClick={() => mark('learning')}>
          Chưa thuộc
        </button>
        <button type="button" className="btn primary" onClick={() => mark('mastered')}>
          Đã thuộc ✓
        </button>
        <button type="button" className="btn icon" onClick={() => move(1)} aria-label="Thẻ tiếp theo">
          <ChevronRight size={24} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Drill({ words, mode, title, onExit }) {
  const [seed, setSeed] = useState(0);
  // Chỉ tạo lại câu hỏi khi bấm "Làm lại" (không tạo lại giữa chừng khi tiến độ thay đổi)
  const qs = useMemo(() => buildWordSet(words, mode, 10), [seed]); // eslint-disable-line
  return (
    <QuestionRunner
      key={seed}
      questions={qs}
      title={title}
      onRetry={() => setSeed((s) => s + 1)}
      onExit={onExit}
      exitLabel="Về danh sách từ"
    />
  );
}

export default function VocabTopic({ topicId }) {
  const { progress } = useProgress();
  const isReview = topicId === 'review';
  const isFav = topicId === 'favorites';
  const cat = categoryById[topicId];
  const [mode, setMode] = useState(isReview ? 'review' : 'list');
  const [filter, setFilter] = useState('all');

  // Chụp danh sách từ khi mở trang để tránh danh sách thay đổi giữa chừng
  const words = useMemo(() => {
    if (isReview) return vocabulary.filter((w) => progress.words[w.id]);
    if (isFav) return vocabulary.filter((w) => progress.favorites.includes(w.id));
    return cat ? wordsOf(cat.id) : [];
  }, [topicId]); // eslint-disable-line

  if (!cat && !isReview && !isFav) {
    return (
      <div>
        <PageHead title="Không tìm thấy chủ đề" back={{ href: href('vocab'), label: 'Từ vựng' }} />
      </div>
    );
  }

  const title = isReview ? 'Ôn tập từ đã học' : isFav ? 'Từ yêu thích' : `${cat.name} – ${cat.nameVi}`;
  const counts = { all: words.length, new: 0, learning: 0, mastered: 0 };
  words.forEach((w) => (counts[statusOf(progress, w.id)] += 1));
  const shown = filter === 'all' ? words : words.filter((w) => statusOf(progress, w.id) === filter);

  // Bài ôn tập ưu tiên từ đang học/đã học trong chủ đề
  const reviewWords = isReview || isFav ? words : words.filter((w) => progress.words[w.id]);
  const drillWords = mode === 'review' ? reviewWords : words;

  return (
    <div>
      <PageHead
        title={
          <>
            {cat && <span aria-hidden="true">{cat.emoji} </span>}
            {title}
          </>
        }
        sub={`${words.length} từ · ${counts.learning} đang học · ${counts.mastered} đã thuộc`}
        back={{ href: href('vocab'), label: 'Tất cả chủ đề' }}
      />

      {words.length === 0 ? (
        <div className="empty">
          {isFav ? (
            <p>Bạn chưa có từ yêu thích. Bấm biểu tượng ♥ ở mỗi từ để lưu lại.</p>
          ) : (
            <p>Bạn chưa học từ nào. Hãy mở một chủ đề, lật flashcard hoặc làm bài tập để bắt đầu.</p>
          )}
          <a className="btn primary" href={href('vocab')}>
            Chọn chủ đề
          </a>
        </div>
      ) : (
        <>
          <div className="mode-scroll">
            <Segmented options={MODES} value={mode} onChange={setMode} label="Chế độ học" />
          </div>

          {mode === 'list' && (
            <>
              <div className="filter-row">
                <Segmented
                  label="Lọc theo trạng thái"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'all', label: `Tất cả (${counts.all})` },
                    { value: 'new', label: `Chưa học (${counts.new})` },
                    { value: 'learning', label: `Đang học (${counts.learning})` },
                    { value: 'mastered', label: `Đã thuộc (${counts.mastered})` },
                  ]}
                />
              </div>
              {shown.length === 0 && <p className="empty">Không có từ nào ở mục này.</p>}
              <div className="word-grid">
                {shown.map((w) => (
                  <WordCard key={w.id} w={w} />
                ))}
              </div>
            </>
          )}

          {mode === 'flash' && <Flashcards words={words} />}

          {['guess', 'fill', 'listen', 'review'].includes(mode) &&
            (drillWords.length === 0 ? (
              <div className="empty">
                <p>Chủ đề này chưa có từ nào để ôn. Hãy học thử ở chế độ Danh sách hoặc Flashcard trước nhé!</p>
                <button type="button" className="btn primary" onClick={() => setMode('flash')}>
                  Học bằng Flashcard
                </button>
              </div>
            ) : (
              <Drill
                key={mode}
                words={drillWords}
                mode={mode}
                title={`${MODES.find((m) => m.value === mode).label} · ${isReview ? 'Ôn tập' : isFav ? 'Yêu thích' : cat.name}`}
                onExit={() => setMode('list')}
              />
            ))}
        </>
      )}
    </div>
  );
}
