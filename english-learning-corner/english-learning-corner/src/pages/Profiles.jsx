// Màn hình chọn người học: mỗi hồ sơ có tiến độ, điểm kiểm tra và lịch sử riêng
import { useState } from 'react';
import { LogOut, Pencil, Plus, Settings2, Trash2 } from 'lucide-react';
import { AVATARS, MAX_PROFILES, useProfiles } from '../services/profiles.jsx';
import { Logo } from '../components/Layout.jsx';

function ProfileForm({ initial, used = [], submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [avatar, setAvatar] = useState(initial?.avatar || AVATARS.find((a) => !used.includes(a)) || AVATARS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit({ name, avatar });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="profile-form" onSubmit={submit}>
      <label className="field">
        <span>Tên gọi hoặc biệt danh</span>
        <input
          className="typein"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="Ví dụ: Bin, Na, Minh Anh…"
          autoComplete="off"
          autoFocus
          required
        />
      </label>
      <fieldset className="avatar-pick">
        <legend>Chọn hình đại diện</legend>
        {AVATARS.map((a) => (
          <button
            type="button"
            key={a}
            className={a === avatar ? 'on' : ''}
            aria-pressed={a === avatar}
            aria-label={`Hình ${a}`}
            onClick={() => setAvatar(a)}
          >
            {a}
          </button>
        ))}
      </fieldset>
      {error && <p className="notice">{error}</p>}
      <div className="actions">
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Đang lưu…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel} disabled={busy}>
            Hủy
          </button>
        )}
      </div>
    </form>
  );
}

export default function Profiles() {
  const { profiles, mode, account, storageOk, selectProfile, createProfile, updateProfile, deleteProfile, signOut } =
    useProfiles();
  const [adding, setAdding] = useState(profiles.length === 0);
  const [manage, setManage] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const used = profiles.map((p) => p.avatar);
  const first = profiles.length === 0;

  async function remove(id) {
    setError('');
    try {
      await deleteProfile(id);
      setDeleting(null);
      if (profiles.length === 1) {
        setManage(false);
        setAdding(true);
      }
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="profiles-screen">
      <header className="profiles-top">
        <Logo />
        {account != null && (
          <div className="account">
            <span title={account}>{account}</span>
            <button type="button" className="ghost small" onClick={signOut}>
              <LogOut size={18} aria-hidden="true" /> Đăng xuất
            </button>
          </div>
        )}
      </header>

      <main className="profiles-main">
        <h1>{first ? 'Chào mừng bạn! 👋' : 'Ai đang học hôm nay?'}</h1>
        <p className="lead">
          {first
            ? 'Tạo hồ sơ cho người học đầu tiên. Mỗi người học có tiến độ, điểm kiểm tra và lịch sử riêng.'
            : 'Chọn hồ sơ của em để tiếp tục học. Mỗi người có tiến độ và bài kiểm tra riêng.'}
        </p>

        {!storageOk && (
          <p className="notice">
            Trình duyệt đang chặn bộ nhớ (LocalStorage), nên hồ sơ và tiến độ sẽ mất khi tải lại trang. Hãy tắt chế độ
            ẩn danh hoặc cho phép lưu dữ liệu trang web.
          </p>
        )}
        {error && <p className="notice">{error}</p>}

        {!first && (
          <div className="profile-grid">
            {profiles.map((p) =>
              editing === p.id ? (
                <div className="profile-card editing" key={p.id}>
                  <ProfileForm
                    initial={p}
                    submitLabel="Lưu"
                    onSubmit={async (v) => {
                      await updateProfile(p.id, v);
                      setEditing(null);
                    }}
                    onCancel={() => setEditing(null)}
                  />
                </div>
              ) : (
                <div className="profile-card" key={p.id}>
                  <button
                    type="button"
                    className="profile-pick"
                    onClick={() => selectProfile(p.id)}
                    disabled={manage}
                    aria-label={`Học với hồ sơ ${p.name}`}
                  >
                    <span className="profile-avatar" aria-hidden="true">
                      {p.avatar}
                    </span>
                    <b>{p.name}</b>
                  </button>
                  {manage && deleting !== p.id && (
                    <div className="profile-tools">
                      <button type="button" className="ghost small" onClick={() => setEditing(p.id)}>
                        <Pencil size={16} aria-hidden="true" /> Sửa
                      </button>
                      <button type="button" className="ghost small del" onClick={() => setDeleting(p.id)}>
                        <Trash2 size={16} aria-hidden="true" /> Xóa
                      </button>
                    </div>
                  )}
                  {deleting === p.id && (
                    <div className="confirm" role="alertdialog" aria-label={`Xác nhận xóa hồ sơ ${p.name}`}>
                      <p>
                        Xóa <b>{p.name}</b> và toàn bộ tiến độ? Không thể hoàn tác.
                      </p>
                      <div className="actions">
                        <button type="button" className="btn danger" onClick={() => remove(p.id)}>
                          Xóa
                        </button>
                        <button type="button" className="btn" onClick={() => setDeleting(null)}>
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
            {!adding && !manage && profiles.length < MAX_PROFILES && (
              <button type="button" className="profile-card add" onClick={() => setAdding(true)}>
                <span className="profile-avatar" aria-hidden="true">
                  <Plus size={40} />
                </span>
                <b>Thêm người học</b>
              </button>
            )}
          </div>
        )}

        {adding && (
          <section className="block profile-new">
            <h2>{first ? 'Hồ sơ đầu tiên' : 'Thêm người học'}</h2>
            <ProfileForm
              used={used}
              submitLabel={first ? 'Bắt đầu học' : 'Tạo hồ sơ'}
              onSubmit={async (v) => {
                const p = await createProfile(v);
                setAdding(false);
                if (first) selectProfile(p.id);
              }}
              onCancel={first ? null : () => setAdding(false)}
            />
          </section>
        )}

        {!first && (
          <button
            type="button"
            className="ghost small manage-toggle"
            onClick={() => {
              setManage((m) => !m);
              setEditing(null);
              setDeleting(null);
              setAdding(false);
            }}
          >
            <Settings2 size={18} aria-hidden="true" /> {manage ? 'Xong' : 'Quản lý hồ sơ'}
          </button>
        )}

        <p className="profiles-note">
          {mode === 'local'
            ? 'Hồ sơ và tiến độ chỉ lưu trên trình duyệt này, không gửi đi đâu cả. Chỉ cần tên gọi, không cần thông tin cá nhân.'
            : 'Hồ sơ và tiến độ được lưu trong tài khoản của bạn, dùng được trên nhiều thiết bị. Chỉ cần tên gọi, không cần thông tin cá nhân.'}
        </p>
      </main>
    </div>
  );
}
