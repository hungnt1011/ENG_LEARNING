// Bộ định tuyến đơn giản dựa trên hash (#vocab, #vocab-family, #grammar-present-simple...)
// Dùng hash dạng tên phẳng để chạy được trên mọi hosting tĩnh mà không cần cấu hình.
import { useEffect, useState } from 'react';

export function parseHash(hash) {
  const h = (hash || '').replace(/^#\/?/, '');
  if (!h) return { page: 'home', param: null };
  const i = h.indexOf('-');
  const page = i === -1 ? h : h.slice(0, i);
  const param = i === -1 ? null : h.slice(i + 1);
  const known = ['home', 'vocab', 'grammar', 'practice', 'quiz', 'progress'];
  if (!known.includes(page)) return { page: 'notfound', param: h };
  return { page, param };
}

export function useRoute() {
  const [route, setRoute] = useState(() => ({ ...parseHash(window.location.hash), nonce: 0 }));
  useEffect(() => {
    const on = () => {
      setRoute((r) => ({ ...parseHash(window.location.hash), nonce: r.nonce + 1 }));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    window.addEventListener('elc:renav', on); // bấm lại menu của trang hiện tại → về đầu trang đó
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('elc:renav', on);
    };
  }, []);
  return route;
}

// Gắn vào onClick của liên kết: nếu đường dẫn không đổi thì vẫn làm mới trang
export function renav(target) {
  if (window.location.hash === target || (!window.location.hash && target === '#home')) {
    window.dispatchEvent(new Event('elc:renav'));
  }
}

export function href(page, param) {
  if (page === 'home') return '#home';
  return param ? `#${page}-${param}` : `#${page}`;
}

export function go(page, param) {
  window.location.hash = href(page, param);
}
