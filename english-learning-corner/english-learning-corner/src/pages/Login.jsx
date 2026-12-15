// Đăng nhập tài khoản (chỉ dùng khi bật lưu trữ Supabase) – dành cho phụ huynh / giáo viên
import { useState } from 'react';
import { useProfiles } from '../services/profiles.jsx';
import { Logo } from '../components/Layout.jsx';
import { Segmented } from '../components/ui.jsx';

export default function Login() {
  const { signIn, signUp, error: sessionError } = useProfiles();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(sessionError || '');
  const [info, setInfo] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password);
      } else {
        const loggedIn = await signUp(email.trim(), password);
        if (!loggedIn) {
          setInfo('Đã tạo tài khoản! Hãy mở email để xác nhận, sau đó quay lại đăng nhập.');
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profiles-screen">
      <header className="profiles-top">
        <Logo />
      </header>
      <main className="profiles-main auth">
        <h1>{mode === 'signin' ? 'Đăng nhập' : 'Tạo tài khoản'}</h1>
        <p className="lead">
          Dành cho phụ huynh hoặc giáo viên. Sau khi đăng nhập, bạn tạo hồ sơ cho từng học sinh – tiến độ được lưu và dùng
          được trên nhiều thiết bị.
        </p>
        <section className="block">
          <Segmented
            label="Chọn đăng nhập hoặc tạo tài khoản"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setError('');
            }}
            options={[
              { value: 'signin', label: 'Đăng nhập' },
              { value: 'signup', label: 'Tạo tài khoản' },
            ]}
          />
          <form className="profile-form" onSubmit={submit}>
            <label className="field">
              <span>Email</span>
              <input
                className="typein"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label className="field">
              <span>Mật khẩu</span>
              <input
                className="typein"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
            </label>
            {error && <p className="notice">{error}</p>}
            {info && <p className="notice soft">{info}</p>}
            <div className="actions">
              <button type="submit" className="btn primary big" disabled={busy}>
                {busy ? 'Đang xử lý…' : mode === 'signin' ? 'Đăng nhập' : 'Tạo tài khoản'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
