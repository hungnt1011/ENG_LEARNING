# English Learning Corner

Website tự học tiếng Anh miễn phí cho học sinh tiểu học và THCS: học từ vựng, ngữ pháp, luyện tập, kiểm tra và theo dõi tiến độ. Chạy hoàn toàn trên trình duyệt, không cần server, không cần đăng ký, không quảng cáo.

- **240 từ vựng** – 12 chủ đề × 20 từ, mỗi từ có IPA, nghĩa, hình minh họa (emoji), câu ví dụ + dịch, phát âm.
- **16 bài ngữ pháp** – giải thích tiếng Việt, công thức, cách dùng, ví dụ, lỗi sai thường gặp, bài tập.
- **100 câu hỏi ngữ pháp** soạn sẵn + câu hỏi từ vựng tạo tự động từ dữ liệu (hàng trăm câu).
- **7 dạng bài tập** – trắc nghiệm 4 đáp án, điền từ, nối từ, sắp xếp câu, chọn câu đúng, dịch Việt → Anh, nghe và chọn.
- **Tiến độ** lưu bằng LocalStorage – biểu đồ, mục tiêu mỗi ngày, chuỗi ngày học, lịch sử, xóa dữ liệu.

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
├── scripts/
│   └── validate-data.mjs      # Kiểm tra dữ liệu JSON (npm run validate-data)
└── src/
    ├── main.jsx               # Điểm khởi động React
    ├── App.jsx                # Chọn trang theo đường dẫn
    ├── router.js              # Định tuyến bằng hash (#vocab-family, #grammar-past-simple...)
    ├── styles.css             # Toàn bộ giao diện (mobile first, có dark mode)
    ├── data/
    │   ├── categories.json    # 12 chủ đề từ vựng
    │   ├── vocabulary.json    # 240 từ vựng
    │   ├── grammar.json       # 16 bài ngữ pháp
    │   └── questions.json     # 100 câu hỏi luyện tập ngữ pháp
    ├── services/
    │   ├── content.js         # Nạp dữ liệu bài học
    │   ├── storage.js         # Lớp lưu trữ (LocalStorage, sẵn chỗ cho Supabase)
    │   └── progress.jsx       # Quản lý tiến độ, mục tiêu, chuỗi ngày học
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

## Quyền riêng tư

- Không đăng ký tài khoản, không hỏi họ tên, số điện thoại, địa chỉ.
- Không quảng cáo, không trò chuyện công khai, không gửi dữ liệu ra ngoài.
- Tiến độ chỉ nằm trong LocalStorage của trình duyệt đang dùng (khóa `elc_progress_v1`); không đồng bộ giữa các thiết bị.
- Phông chữ tải từ Google Fonts; nếu bị chặn, website dùng phông hệ thống.

## Mở rộng trong tương lai (Supabase Free)

Mọi thao tác đọc/ghi tiến độ đi qua `src/services/storage.js` (3 hàm `load`, `save`, `clear`). Để thêm tài khoản học sinh: tạo project Supabase miễn phí, bảng `progress(user_id uuid, data jsonb)`, viết `supabaseAdapter` theo ví dụ trong file và đổi `activeAdapter`. Dữ liệu bài học cũng có thể chuyển sang Supabase bằng cách sửa `src/services/content.js`.

## Giấy phép nội dung

Toàn bộ từ vựng, câu ví dụ, bài ngữ pháp và câu hỏi được soạn mới cho dự án, không sao chép từ giáo trình thương mại. Hình minh họa dùng emoji Unicode của hệ điều hành.
