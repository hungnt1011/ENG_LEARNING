import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { grammar } from '../services/content.js';
import { useProgress } from '../services/progress.jsx';
import { href } from '../router.js';
import { LevelTag, PageHead, Segmented } from '../components/ui.jsx';
import { LEVELS, levelVi } from '../utils/helpers.js';

export default function Grammar() {
  const { progress } = useProgress();
  const [level, setLevel] = useState('all');
  const list = grammar.filter((g) => level === 'all' || g.level === level);
  return (
    <div>
      <PageHead title="Học ngữ pháp" sub="16 chủ điểm từ cơ bản đến nâng cao. Mỗi bài có giải thích, công thức, ví dụ, lỗi sai thường gặp và bài tập." />
      <div className="filter-row">
        <Segmented
          label="Lọc theo độ khó"
          value={level}
          onChange={setLevel}
          options={[{ value: 'all', label: 'Tất cả' }, ...LEVELS.map((l) => ({ value: l, label: `${l} · ${levelVi(l)}` }))]}
        />
      </div>
      <ol className="gram-list">
        {list.map((g) => {
          const st = progress.grammar[g.id];
          return (
            <li key={g.id}>
              <a href={href('grammar', g.id)} className={`gitem ${st?.done ? 'done' : ''}`}>
                <span className="gnum">{st?.done ? <CheckCircle2 size={26} aria-label="Đã hoàn thành" /> : g.order}</span>
                <span className="gtext">
                  <b>{g.title}</b>
                  <span>{g.titleVi}</span>
                </span>
                <span className="gside">
                  <LevelTag level={g.level} />
                  {st?.best != null && st.done && <small>Cao nhất {st.best}/10</small>}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
