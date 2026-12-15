import { PageHead } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <div>
      <PageHead title="Ôi, không tìm thấy trang này" sub="Đường dẫn có thể đã bị gõ sai." />
      <a className="btn primary" href="#home">
        Về trang chủ
      </a>
    </div>
  );
}
