import { BarChart3, BookOpen, ClipboardCheck, Home, Languages, PencilLine, Users } from 'lucide-react';
import { href, renav } from '../router.js';
import { useProgress } from '../services/progress.jsx';
import { useProfiles } from '../services/profiles.jsx';

export const NAV = [
  { page: 'home', label: 'Trang chủ', short: 'Trang chủ', icon: Home },
  { page: 'vocab', label: 'Học từ vựng', short: 'Từ vựng', icon: BookOpen },
  { page: 'grammar', label: 'Học ngữ pháp', short: 'Ngữ pháp', icon: Languages },
  { page: 'practice', label: 'Luyện tập', short: 'Luyện tập', icon: PencilLine },
  { page: 'quiz', label: 'Kiểm tra kiến thức', short: 'Kiểm tra', icon: ClipboardCheck },
  { page: 'progress', label: 'Tiến độ học tập', short: 'Tiến độ', icon: BarChart3 },
];

export function Logo() {
  return (
    <a className="logo" href="#home" aria-label="English Learning Corner – Trang chủ">
      <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
        <rect x="2" y="6" width="36" height="28" rx="8" fill="var(--sun)" />
        <path d="M8 13h10v3h-6.5v2.5H17v3h-5.5V24H18v3H8z" fill="var(--ink-strong)" />
        <path d="M22 13h3.5v11H33v3H22z" fill="var(--ink-strong)" />
        <circle cx="33" cy="8" r="5" fill="var(--coral)" />
      </svg>
      <span>
        <b>English</b> Learning Corner
      </span>
    </a>
  );
}

export default function Layout({ page, children }) {
  const { stats, storageOk } = useProgress();
  const { activeProfile, leaveProfile, mode } = useProfiles();
  const who = activeProfile || { name: '', avatar: '🙂' };
  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <div className="side-profile">
          <span className="profile-avatar" aria-hidden="true">
            {who.avatar}
          </span>
          <div>
            <small>Đang học</small>
            <b title={who.name}>{who.name}</b>
          </div>
          <button type="button" className="ghost small" onClick={leaveProfile} title="Đổi người học">
            <Users size={18} aria-hidden="true" /> Đổi
          </button>
        </div>
        <nav aria-label="Điều hướng chính">
          {NAV.map((n) => (
            <a key={n.page} href={href(n.page)} onClick={() => renav(href(n.page))} className={page === n.page ? 'active' : ''}>
              <n.icon size={22} aria-hidden="true" />
              {n.label}
            </a>
          ))}
        </nav>
        <div className="side-streak">
          <span className="flame" aria-hidden="true">🔥</span>
          <div>
            <b>{stats.streak} ngày</b>
            <small>học liên tiếp</small>
          </div>
        </div>
      </aside>

      <header className="topbar">
        <Logo />
        <div className="top-right">
          <a href="#progress" className={`top-progress ${page === 'progress' ? 'active' : ''}`} aria-label="Tiến độ học tập">
            <span aria-hidden="true">🔥</span> {stats.streak}
            <BarChart3 size={20} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="top-avatar"
            onClick={leaveProfile}
            aria-label={`Đổi người học (đang học: ${who.name})`}
            title="Đổi người học"
          >
            {who.avatar}
          </button>
        </div>
      </header>

      <main className="content">
        {!storageOk && (
          <p className="notice">
            Trình duyệt đang chặn bộ nhớ (LocalStorage), nên hồ sơ và tiến độ sẽ mất khi tải lại trang. Hãy tắt chế độ ẩn danh
            hoặc cho phép lưu dữ liệu trang web.
          </p>
        )}
        {children}
        <footer className="foot">
          English Learning Corner · Học miễn phí, không quảng cáo, không thu thập thông tin cá nhân.{' '}
          {mode === 'local'
            ? 'Tiến độ của từng người học chỉ lưu trên trình duyệt này.'
            : 'Tiến độ của từng người học được lưu trong tài khoản của bạn.'}
        </footer>
      </main>

      <nav className="bottomnav" aria-label="Điều hướng nhanh">
        {NAV.filter((n) => n.page !== 'progress').map((n) => (
          <a key={n.page} href={href(n.page)} onClick={() => renav(href(n.page))} className={page === n.page ? 'active' : ''}>
            <n.icon size={22} aria-hidden="true" />
            <span>{n.short}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
