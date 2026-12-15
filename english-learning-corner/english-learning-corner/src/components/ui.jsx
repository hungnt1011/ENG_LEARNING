import { Volume2 } from 'lucide-react';
import { canSpeak, speak } from '../utils/speech.js';
import { levelVi } from '../utils/helpers.js';

export function SpeakButton({ text, label = 'Nghe phát âm', big = false, onSpeak }) {
  const ok = canSpeak();
  return (
    <button
      type="button"
      className={`speak ${big ? 'big' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
        onSpeak && onSpeak();
      }}
      disabled={!ok}
      title={ok ? label : 'Trình duyệt này chưa hỗ trợ phát âm'}
      aria-label={`${label}: ${text}`}
    >
      <Volume2 size={big ? 34 : 20} aria-hidden="true" />
    </button>
  );
}

export function Bar({ value, max, tone = 'sky', label }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i className={tone} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function LevelTag({ level }) {
  return <span className={`level lv-${level}`}>{levelVi(level)}</span>;
}

export function PageHead({ title, sub, back }) {
  return (
    <div className="pagehead">
      {back && (
        <a className="back" href={back.href}>
          ← {back.label}
        </a>
      )}
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Màn hình chờ / thông báo toàn trang (đang tải, lỗi kết nối...)
export function Splash({ children, action }) {
  return (
    <div className="splash" role="status">
      <p>{children || 'Đang tải English Learning Corner…'}</p>
      {action}
    </div>
  );
}
