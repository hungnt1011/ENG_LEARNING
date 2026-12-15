# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc với dự án **English Learning Corner** – website tự học tiếng Anh cho học sinh tiểu học/THCS Việt Nam. Ứng dụng là static SPA chạy hoàn toàn phía trình duyệt, hỗ trợ **nhiều người học** (mỗi hồ sơ có tiến độ và điểm kiểm tra riêng). Mặc định không có backend, không cần tài khoản (LocalStorage); có thể bật Supabase để đăng nhập và đồng bộ nhiều thiết bị.

## Lệnh thường dùng

```bash
npm install             # cài thư viện (Node.js >= 20)
npm run dev             # dev server tại http://localhost:5173
npm run build           # build production vào dist/
npm run preview         # xem bản build tại http://localhost:4173
npm run validate-data   # kiểm tra tính hợp lệ của dữ liệu JSON trong src/data/
```

- Không có test runner, linter hay TypeScript. Cách kiểm tra chính: `npm run validate-data` + `npm run build` + mở trình duyệt.
- `TEST_RESULTS.json` là kết quả một lần kiểm thử trình duyệt trước đó (script test không nằm trong repo) – không phải file cấu hình, đừng sửa tay.
- Sau mỗi lần sửa dữ liệu JSON **bắt buộc** chạy `npm run validate-data` (exit code 1 nếu lỗi).

## Công nghệ

React 19 + Vite 6, JavaScript thuần (ESM, `.jsx`), CSS thuần một file, `lucide-react` cho icon, Web Speech API để phát âm, LocalStorage (mặc định) hoặc Supabase REST qua `fetch` (tùy chọn, không dùng `@supabase/supabase-js`) để lưu hồ sơ và tiến độ. Deploy lên Cloudflare Pages (`public/_headers` chứa header bảo mật/cache). Không thêm thư viện mới (router, state manager, UI kit, CSS framework) nếu không thật cần thiết.

## Kiến trúc

```
src/
├── main.jsx            # mount <App/> trong StrictMode, import styles.css
├── App.jsx             # ProfileProvider → Gate: Login / Profiles / ProgressProvider(key=profileId) + Layout + Page
├── router.js           # router tự viết dựa trên hash
├── styles.css          # toàn bộ CSS (mobile-first, dark mode)
├── data/*.json         # nội dung bài học (nguồn duy nhất)
├── services/
│   ├── content.js         # import JSON + các map tra cứu (wordsById, categoryById, grammarById)
│   ├── storage.js         # localAdapter + chọn activeAdapter; hồ sơ đang chọn (theo thiết bị)
│   ├── supabaseAdapter.js # adapter Supabase: auth + PostgREST bằng fetch, ghi có debounce
│   ├── profiles.jsx       # React Context: danh sách hồ sơ, hồ sơ đang chọn, đăng nhập/đăng xuất
│   └── progress.jsx       # React Context: tiến độ của MỘT hồ sơ
├── utils/
│   ├── helpers.js      # shuffle, sample, ngày tháng, chuẩn hóa/chấm câu gõ tay, scoreOf10
│   ├── questionGen.js  # sinh câu hỏi + bộ luyện tập/kiểm tra
│   └── speech.js       # speak(), canSpeak()
├── components/
│   ├── Layout.jsx          # sidebar (desktop ≥900px) + bottom nav (mobile)
│   ├── QuestionRunner.jsx  # chạy bài: hiển thị, chấm điểm, giải thích, kết quả
│   └── ui.jsx              # SpeakButton, Bar, LevelTag, PageHead, Segmented, Splash
└── pages/              # Home, Vocabulary, VocabTopic, Grammar, GrammarLesson,
                        # Practice, Quiz, Progress, NotFound,
                        # Profiles (chọn/quản lý người học), Login (chỉ dùng khi bật Supabase)
supabase/schema.sql     # bảng profiles/progress + RLS cho chế độ Supabase
.env.example            # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
```

### Hồ sơ người học (`src/services/profiles.jsx`)
- Hook `useProfiles()` → `{ status, profiles, activeId, activeProfile, storageOk, mode, account, error, reload, handleError, selectProfile, leaveProfile, createProfile, updateProfile, deleteProfile, signIn, signUp, signOut }`.
- `status`: `loading | auth | error | ready`. `Gate` trong `App.jsx` hiển thị màn hình tương ứng; chưa chọn hồ sơ (`activeId` null) → trang `Profiles`. Màn chọn hồ sơ là **state**, không phải route.
- `leaveProfile()` quay về màn chọn người học; `selectProfile(id)` vào học và về `#home`.
- Hồ sơ: `{ id, name (≤20 ký tự, chỉ tên gọi), avatar (emoji trong AVATARS), createdAt }`, tối đa `MAX_PROFILES`.
- Lỗi `AuthError` (hết phiên Supabase) → `handleError` đưa về màn đăng nhập; lỗi khác → `status: 'error'` có nút thử lại.

### Định tuyến (`src/router.js`)
- Hash phẳng dạng `#<page>-<param>`: `#vocab`, `#vocab-family`, `#grammar-present-simple`, `#practice`, `#quiz`, `#progress`. Phần trước dấu `-` **đầu tiên** là page, phần còn lại là param (nên param được phép chứa `-`).
- Danh sách page hợp lệ nằm trong mảng `known` của `parseHash`. Thêm trang mới phải sửa **cả** `known` trong `router.js` **và** `switch` trong `App.jsx` (và menu trong `Layout.jsx` nếu cần).
- Dùng `href(page, param)` để tạo link, `go(page, param)` để điều hướng bằng code, `renav(target)` trong `onClick` để bấm lại trang hiện tại vẫn reset (qua sự kiện `elc:renav`).
- Mỗi lần điều hướng, `nonce` tăng → component trang được remount (key trong `App.jsx`), tức state cục bộ của trang bị reset.

### Tiến độ (`src/services/progress.jsx`)
- Lấy qua hook `useProgress()` → `{ progress, stats, storageOk, setWordStatus, touchWord, recordWordAnswer, toggleFavorite, completeGrammar, recordAttempt, setGoals, resetAll }`.
- `ProgressProvider` nhận `profileId` và được đặt `key={profileId}` → đổi hồ sơ là tạo lại provider. Tải bằng `activeAdapter.loadProgress` (có thể async; hiện `Splash` khi đang tải), nên các trang con luôn có `progress` khác null.
- State bất biến (immutable), mọi cập nhật qua `setProgress((p) => ...)`. Tự động lưu bằng `activeAdapter.saveProgress(profileId, data)` mỗi khi state đổi (bỏ qua bản vừa tải về).
- `resetAll()` chỉ xóa tiến độ của hồ sơ đang học.
- Cấu trúc dữ liệu: `words` (status `learning`/`mastered`, đếm correct/wrong), `favorites`, `grammar`, `attempts` (giới hạn 300), `activity` theo ngày `YYYY-MM-DD`, `log` (giới hạn 150), `goals`.
- Trả lời đúng ≥3 lần (và đúng > sai) → từ tự chuyển sang `mastered`.
- Khi thêm trường mới vào progress: bổ sung trong `emptyProgress()` **và** `migrate()` để dữ liệu cũ của người dùng vẫn chạy.
- `stats` được tính bằng `computeStats` (streak, số từ đã học/thuộc, điểm trung bình...).

### Lưu trữ (`src/services/storage.js`)
- Mọi đọc/ghi hồ sơ và tiến độ phải đi qua `activeAdapter` (không gọi `localStorage` trực tiếp ở chỗ khác). Giao diện adapter: `available()`, `requiresAuth`, `listProfiles`, `createProfile`, `updateProfile`, `deleteProfile`, `loadProgress(id)`, `saveProgress(id, data)`, `clearProgress(id)` – mỗi hàm có thể trả về giá trị hoặc Promise, nên nơi gọi luôn bọc `Promise.resolve()` / `await`. Thêm hàm mới phải cài cho **cả hai** adapter.
- `activeAdapter` = `supabaseAdapter` khi có đủ `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`, ngược lại `localAdapter`.
- Khóa LocalStorage: `elc_profiles_v1` (danh sách hồ sơ), `elc_active_profile_v1` (hồ sơ đang chọn – luôn lưu cục bộ, kể cả chế độ Supabase), `elc_progress_v1:<profileId>`, `elc_sb_session_v1` (phiên Supabase). **Không đổi tên khóa** – người dùng sẽ mất dữ liệu.
- Khóa cũ `elc_progress_v1` (phiên bản một người học) được `migrateLegacy()` tự chuyển thành hồ sơ "Học sinh 1".
- localAdapter bọc try/catch và có bộ nhớ tạm trong RAM để vẫn dùng được khi LocalStorage bị chặn (ẩn danh).
- Supabase: bảo mật nhờ RLS trong `supabase/schema.sql` (mỗi tài khoản chỉ thấy dữ liệu của mình); chỉ dùng khóa `anon`, không bao giờ dùng `service_role` ở client. `saveProgress` gom ghi sau 1,2 s và flush khi `pagehide`. Đổi schema thì cập nhật cả `schema.sql` lẫn `supabaseAdapter.js`.

### Câu hỏi (`src/utils/questionGen.js`)
- Mọi câu hỏi được chuẩn hóa về một dạng chung trước khi đưa vào `QuestionRunner`: `{ id, type, prompt, sub?, image?, speakText?, options?, answer, answers?, tokens?, pairs?, explanation, level, ref }`.
  - `type`: `mcq | choose | fill | translate | order | match | listen`.
  - `ref`: `{ kind: 'vocab', category, wordIds }` hoặc `{ kind: 'grammar', id, title }` – dùng để ghi tiến độ và gợi ý ôn tập.
- Câu hỏi từ vựng **sinh tự động** từ `vocabulary.json` (`qMeaning`, `qReverse`, `qFill`, `qListen`, `qMatch`, `qOrderFromWord`); các hàm có thể trả về `null` khi không tạo được → luôn `.filter(Boolean)`.
- Câu hỏi ngữ pháp lấy từ `questions.json` qua `fromBank()`.
- `buildPractice(type, level, n)`, `buildQuiz(topic, level, n)` (topic: `all | grammar | vocab-<categoryId>`), `buildWordSet(words, mode, n)`. `pickByLevel` ưu tiên đúng cấp độ, thiếu thì lấy cấp khác (trả về `filled`).
- Chấm câu gõ tay dùng `isTypedCorrect` / `normalizeAnswer` trong `helpers.js` (bỏ hoa/thường, dấu câu, khoảng trắng thừa, mở rộng viết tắt `I'm`, `don't`...).

## Dữ liệu (`src/data/`)

Nội dung bài học chỉ sửa trong JSON, không hard-code trong component. Ràng buộc do `scripts/validate-data.mjs` kiểm tra:

- **categories.json**: `{ id, name, nameVi, emoji }`; mỗi chủ đề cần **≥ 20 từ**.
- **vocabulary.json**: bắt buộc đủ `id, word, ipa, meaning, image, category, level, example, translation`. `id` dạng `<category>-<số>` (vd `food-21`), không trùng. `ipa` dạng `/.../`. `image` là emoji Unicode.
- **grammar.json**: bắt buộc `id, title, level, explanation, formula[], usage[], examples[], mistakes[]` (mảng không rỗng); có thêm `order`, `titleVi`. Mỗi bài cần **≥ 3 câu hỏi** trong `questions.json`.
- **questions.json**: `id` không trùng, `grammarId` phải tồn tại, luôn có `explanation`.
  - `mcq`/`choose`: `options` ≥ 3, không trùng, `answer` nằm trong `options`.
  - `fill`/`translate`: `answers: [...]` (các đáp án chấp nhận), `hint` tùy chọn cho `fill`.
  - `order`: `answer` là câu đầy đủ ≥ 3 từ.
- `level` luôn là một trong `Beginner | Elementary | Intermediate` (hiển thị tiếng Việt qua `levelVi`).
- Mẹo: câu ví dụ của từ vựng nên chứa đúng từ đó (để `qFill` tạo được), dài 4–8 từ và không có dấu phẩy nếu muốn dùng cho dạng sắp xếp câu.

## Quy ước code

- Giao diện, nhãn, thông báo, log và **comment code đều viết bằng tiếng Việt**; nội dung học (từ, ví dụ) bằng tiếng Anh. Giữ nguyên phong cách này.
- Function component + hooks, không dùng class. Import có đuôi file rõ ràng (`./router.js`, `./ui.jsx`).
- Style: 2 dấu cách, dấu nháy đơn, có chấm phẩy, trailing comma.
- CSS: viết vào `src/styles.css`, dùng biến CSS có sẵn (`--sky`, `--mint`, `--coral`, `--sun`, `--grape`, `--surface`, `--ink`...) với `light-dark()` để hỗ trợ dark mode; mobile-first, breakpoint bằng `@media (min-width: ...)`; tôn trọng `prefers-reduced-motion`. Không dùng CSS-in-JS hay inline style trừ trường hợp động.
- Đối tượng là trẻ em: giữ giao diện thân thiện, chữ to rõ, có `aria-label`, nút đủ lớn, không tràn ngang trên điện thoại.
- Quyền riêng tư: hồ sơ chỉ lấy tên gọi/biệt danh + emoji, không hỏi thêm thông tin cá nhân của trẻ; không thêm analytics/quảng cáo/tracking. Chế độ mặc định không gửi dữ liệu ra ngoài; chỉ chế độ Supabase (khi được cấu hình) mới gửi tiến độ lên máy chủ. Tài nguyên ngoài khác chỉ có Google Fonts (có fallback phông hệ thống).
- `vite.config.js` dùng `base: './'` để chạy ở mọi đường dẫn – không đổi thành đường dẫn tuyệt đối; tài nguyên tĩnh trong `public/` tham chiếu bằng `./`.
