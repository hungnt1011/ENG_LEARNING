# English Learning Corner

Website tự học tiếng Anh miễn phí cho học sinh tiểu học và THCS: học từ vựng, ngữ pháp, luyện tập, kiểm tra và theo dõi tiến độ. Chạy hoàn toàn trên trình duyệt, không cần server, không cần đăng ký, không quảng cáo.

- **240 từ vựng** – 12 chủ đề × 20 từ, mỗi từ có IPA, nghĩa, hình minh họa (emoji), câu ví dụ + dịch, phát âm.
- **16 bài ngữ pháp** – giải thích tiếng Việt, công thức, cách dùng, ví dụ, lỗi sai thường gặp, bài tập.
- **100 câu hỏi ngữ pháp** soạn sẵn + câu hỏi từ vựng tạo tự động từ dữ liệu (hàng trăm câu).
- **7 dạng bài tập** – trắc nghiệm 4 đáp án, điền từ, nối từ, sắp xếp câu, chọn câu đúng, dịch Việt → Anh, nghe và chọn.
- **Nhiều người học** – mỗi học sinh có hồ sơ riêng (tên gọi + hình đại diện), với tiến độ, từ yêu thích, mục tiêu, điểm kiểm tra và lịch sử riêng. Đổi người học bất cứ lúc nào.
- **Tiến độ** lưu bằng LocalStorage (mặc định) hoặc Supabase (tùy chọn, đồng bộ nhiều thiết bị) – biểu đồ, mục tiêu mỗi ngày, chuỗi ngày học, lịch sử, xóa dữ liệu.

## Công nghệ
 

 
React 19 + Vite 6 · JavaScript · CSS thuần · Lucide Icons · Web Speech API (phát âm) · LocalStorage · dữ liệu JSON · Cloudflare Pages (miễn phí).

## Cấu trúc thư mục

```
english-learning-corner/
├── index.html                 # Trang HTML gốc
├── vite.config.js             # Cấu hình build (base './')
├── package.json
├── public/
│   ├── favicon.svg
│   └── _headers               # Header bảo mật & cache cho Cloudflare Pages
├── .env.example               # Mẫu biến môi trường để bật Supabase (tùy chọn)
├── scripts/
│   └── validate-data.mjs      # Kiểm tra dữ liệu JSON (npm run validate-data)
├── supabase/
│   └── schema.sql             # Bảng + bảo mật RLS cho chế độ Supabase (tùy chọn)
└── src/
    ├── main.jsx               # Điểm khởi động React
    ├── App.jsx                # Đăng nhập (nếu có) → chọn hồ sơ → chọn trang theo đường dẫn
    ├── router.js              # Định tuyến bằng hash (#vocab-family, #grammar-past-simple...)
    ├── styles.css             # Toàn bộ giao diện (mobile first, có dark mode)
    ├── data/
    │   ├── categories.json    # 12 chủ đề từ vựng
    │   ├── vocabulary.json    # 240 từ vựng
    │   ├── grammar.json       # 16 bài ngữ pháp
    │   └── questions.json     # 100 câu hỏi luyện tập ngữ pháp
    ├── services/
    │   ├── content.js         # Nạp dữ liệu bài học
    │   ├── storage.js         # Lớp lưu trữ: chọn adapter LocalStorage hoặc Supabase
    │   ├── supabaseAdapter.js # Adapter Supabase (đăng nhập + REST API, không cần thư viện)
    │   ├── profiles.jsx       # Quản lý hồ sơ người học, đăng nhập/đăng xuất
    │   └── progress.jsx       # Tiến độ, mục tiêu, chuỗi ngày học của hồ sơ đang chọn
    ├── utils/
    │   ├── helpers.js         # Trộn, chấm điểm câu gõ tay, ngày tháng
    │   ├── speech.js          # Phát âm Text-to-Speech
    │   └── questionGen.js     # Tạo câu hỏi, bộ luyện tập, bài kiểm tra
    ├── components/
    │   ├── Layout.jsx         # Sidebar (máy tính) + thanh điều hướng dưới (điện thoại)
    │   ├── QuestionRunner.jsx # Làm bài, chấm điểm, giải thích, kết quả
    │   └── ui.jsx             # Nút phát âm, thanh %, nhãn cấp độ...
    └── pages/
        ├── Home.jsx  Vocabulary.jsx  VocabTopic.jsx
        ├── Grammar.jsx  GrammarLesson.jsx
        ├── Practice.jsx  Quiz.jsx  Progress.jsx  NotFound.jsx
        └── Profiles.jsx  Login.jsx   # Chọn/quản lý người học · Đăng nhập (Supabase)
```

## Chạy trên máy tính (localhost)

Cần cài **Node.js 20 trở lên** (tải miễn phí tại https://nodejs.org).

```bash
cd english-learning-corner
npm install          # cài thư viện (chỉ cần làm 1 lần)
npm run dev          # mở http://localhost:5173
```

Các lệnh khác:

```bash
npm run validate-data   # kiểm tra dữ liệu JSON hợp lệ
npm run build           # tạo bản production trong thư mục dist/
npm run preview         # xem thử bản production tại http://localhost:4173
```

## Đưa lên GitHub

1. Tạo tài khoản tại https://github.com (miễn phí).
2. Bấm **New repository** → đặt tên `english-learning-corner` → chọn **Public** hoặc **Private** → **Create repository** (không tick thêm README).
3. Trong thư mục dự án, chạy:

```bash
git init
git add .
git commit -m "English Learning Corner v1"
git branch -M main
git remote add origin https://github.com/<ten-tai-khoan>/english-learning-corner.git
git push -u origin main
```

> Thư mục `node_modules` và `dist` đã được bỏ qua trong `.gitignore`, không cần đẩy lên.

## Deploy miễn phí lên Cloudflare Pages

1. Đăng ký tài khoản miễn phí tại https://dash.cloudflare.com/sign-up.
2. Vào **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
3. Kết nối tài khoản GitHub, chọn repository `english-learning-corner` → **Begin setup**.
4. Cấu hình build:

| Mục | Giá trị |
|---|---|
| Framework preset | `Vite` (hoặc `None`) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable (tùy chọn) | `NODE_VERSION` = `20` |

5. Bấm **Save and Deploy**. Sau khoảng 1–2 phút website chạy tại `https://english-learning-corner.pages.dev` (hoặc tên tương tự Cloudflare cấp). **HTTPS được bật tự động.**

### Tự động deploy khi cập nhật code

Đã có sẵn khi kết nối Git: mỗi lần `git push` lên nhánh `main`, Cloudflare Pages tự build và cập nhật website. Các nhánh khác được tạo bản xem trước (preview) riêng.

```bash
git add .
git commit -m "Thêm từ vựng mới"
git push
```

### Tên miền riêng (tùy chọn)

Trong project Pages → **Custom domains** → **Set up a custom domain**.

## Kiểm tra sau khi deploy

- Mở URL trên máy tính và điện thoại (iPhone Safari, Android Chrome).
- Học vài từ, làm một bài kiểm tra, tải lại trang → tiến độ vẫn còn.
- Tạo hai hồ sơ, học với hồ sơ thứ nhất, bấm **Đổi** để chuyển sang hồ sơ thứ hai → tiến độ và điểm kiểm tra tách riêng.
- Bấm nút loa để nghe phát âm (cần trình duyệt có giọng đọc tiếng Anh; trên Android có thể cần cài "Google Text-to-Speech").
- Mở chế độ ẩn danh: tiến độ sẽ không được giữ sau khi đóng tab – đây là giới hạn của trình duyệt, website sẽ hiện thông báo nếu bộ nhớ bị chặn.

## Thêm nội dung bài học

Chỉ cần sửa file JSON trong `src/data/`, sau đó chạy `npm run validate-data` rồi `git push`.

**Từ vựng** (`vocabulary.json`):

```json
{ "id": "food-21", "word": "lemon", "ipa": "/ˈlem.ən/", "meaning": "quả chanh",
  "image": "🍋", "category": "food", "level": "Beginner",
  "example": "This lemon is sour.", "translation": "Quả chanh này chua." }
```

`level`: `Beginner` | `Elementary` | `Intermediate`. Câu hỏi đoán nghĩa, nghe, điền từ, nối từ, sắp xếp câu được tạo tự động từ từ mới.

**Câu hỏi ngữ pháp** (`questions.json`) – các dạng `mcq`, `choose`, `fill`, `translate`, `order`:

```json
{ "id": "q-ps-6", "grammarId": "present-simple", "level": "Beginner", "type": "mcq",
  "question": "He ___ football on Sundays.", "options": ["play","plays","playing","played"],
  "answer": "plays", "explanation": "He → động từ thêm s." }
```

Với `fill`/`translate`, ghi các đáp án chấp nhận trong `"answers": [...]`. Khi chấm, website tự bỏ qua chữ hoa, dấu câu, khoảng trắng thừa và hiểu các dạng viết tắt (I'm = I am, don't = do not...).

## Nhiều người học

Lần đầu mở website sẽ hiện màn hình **"Ai đang học hôm nay?"** để tạo hồ sơ (chỉ cần tên gọi/biệt danh và chọn một hình đại diện). Mỗi hồ sơ có tiến độ, từ yêu thích, mục tiêu, điểm kiểm tra và lịch sử riêng.

- Đổi người học: nút **Đổi** ở thanh bên (máy tính), nút hình đại diện ở góc trên (điện thoại), hoặc trong trang **Tiến độ học tập**.
- Sửa tên/hình hoặc xóa hồ sơ: màn hình chọn người học → **Quản lý hồ sơ**. Xóa hồ sơ sẽ xóa toàn bộ tiến độ của hồ sơ đó.
- **Đặt lại tiến độ** trong trang Tiến độ chỉ xóa dữ liệu của hồ sơ đang học.
- Người đã dùng phiên bản cũ (một người học): tiến độ cũ được tự động chuyển thành hồ sơ **"Học sinh 1"**, có thể đổi tên.

## Quyền riêng tư

- Không hỏi họ tên đầy đủ, số điện thoại, địa chỉ – hồ sơ chỉ cần tên gọi hoặc biệt danh.
- Không quảng cáo, không trò chuyện công khai.
- **Chế độ mặc định (LocalStorage):** không gửi dữ liệu ra ngoài. Hồ sơ và tiến độ chỉ nằm trên trình duyệt đang dùng (khóa `elc_profiles_v1`, `elc_active_profile_v1`, `elc_progress_v1:<id hồ sơ>`); không đồng bộ giữa các thiết bị.
- **Chế độ Supabase (tùy chọn):** email của phụ huynh/giáo viên và tiến độ các hồ sơ được lưu trên Supabase; bảo mật bằng Row Level Security – mỗi tài khoản chỉ đọc được dữ liệu của mình.
- Phông chữ tải từ Google Fonts; nếu bị chặn, website dùng phông hệ thống.

## Bật tài khoản online & đồng bộ nhiều thiết bị (Supabase Free – tùy chọn)

Khi bật, phụ huynh/giáo viên đăng nhập bằng email, rồi tạo hồ sơ cho từng học sinh; tiến độ được lưu trên máy chủ và dùng được trên mọi thiết bị.

1. Tạo project miễn phí tại https://supabase.com.
2. Vào **SQL Editor**, dán toàn bộ nội dung `supabase/schema.sql` và bấm **Run** (tạo bảng `profiles`, `progress` và chính sách bảo mật).
3. Vào **Project Settings → API**, sao chép **Project URL** và khóa **anon public**.
4. Chạy trên máy: sao chép `.env.example` thành `.env.local`, điền hai giá trị, rồi `npm run dev`.
5. Trên Cloudflare Pages: **Settings → Environment variables**, thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`, rồi deploy lại.
6. (Tùy chọn) **Authentication → Providers → Email**: tắt *Confirm email* nếu không muốn bắt xác nhận email khi tạo tài khoản; thêm địa chỉ website vào **Authentication → URL Configuration**.

> Khóa *anon* được phép công khai trong mã nguồn (bảo mật dựa vào RLS). **Không bao giờ** dùng khóa `service_role` trên website.

Không khai báo hai biến trên → website tự quay về chế độ LocalStorage. Lưu ý: hồ sơ cục bộ và hồ sơ Supabase là hai nơi lưu riêng, không tự chuyển dữ liệu qua lại.

Dữ liệu bài học cũng có thể chuyển sang Supabase bằng cách sửa `src/services/content.js`.

## Giấy phép nội dung

Toàn bộ từ vựng, câu ví dụ, bài ngữ pháp và câu hỏi được soạn mới cho dự án, không sao chép từ giáo trình thương mại. Hình minh họa dùng emoji Unicode của hệ điều hành.
