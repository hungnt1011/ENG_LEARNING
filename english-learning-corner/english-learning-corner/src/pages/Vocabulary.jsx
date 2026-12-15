import { Heart, RotateCcw } from 'lucide-react';
import { categories, wordsOf } from '../services/content.js';
import { useProgress } from '../services/progress.jsx';
import { href } from '../router.js';
import { Bar, PageHead } from '../components/ui.jsx';

export default function Vocabulary() {
  const { progress } = useProgress();
  const reviewCount = Object.keys(progress.words).length;
  return (
    <div>
      <PageHead title="Học từ vựng" sub="Chọn một chủ đề. Mỗi chủ đề có 20 từ, kèm phiên âm, hình minh họa, câu ví dụ và phát âm." />
      <div className="quick-row">
        <a className="pill-link" href={href('vocab', 'review')}>
          <RotateCcw size={18} aria-hidden="true" /> Ôn tập từ đã học ({reviewCount})
        </a>
        <a className="pill-link" href={href('vocab', 'favorites')}>
          <Heart size={18} aria-hidden="true" /> Từ yêu thích ({progress.favorites.length})
        </a>
      </div>
      <div className="topic-grid">
        {categories.map((c) => {
          const ws = wordsOf(c.id);
          const learned = ws.filter((w) => progress.words[w.id]).length;
          const mastered = ws.filter((w) => progress.words[w.id]?.status === 'mastered').length;
          return (
            <a key={c.id} className="topic" href={href('vocab', c.id)}>
              <span className="temoji" aria-hidden="true">{c.emoji}</span>
              <b>{c.name}</b>
              <span className="tvi">{c.nameVi}</span>
              <Bar value={learned} max={ws.length} tone={mastered === ws.length ? 'mint' : 'sky'} label={`Tiến độ ${c.name}`} />
              <small>
                {learned}/{ws.length} đã học · {mastered} đã thuộc
              </small>
            </a>
          );
        })}
      </div>
    </div>
  );
}
