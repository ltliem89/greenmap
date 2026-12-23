# Changelog — GreenMap

Mọi thay đổi đáng chú ý của dự án được ghi tại đây. Định dạng dựa trên
[Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), số phiên bản theo
[Semantic Versioning](https://semver.org/lang/vi/).

> GreenMap là **mô phỏng học tập**, không phải hệ thống cảnh báo thật.
> Hiệu quả học tập và vận hành thực tế: **CHƯA ĐO**.

## [0.2.1] — 2026-12-23

### Đã sửa

- Tải lười (lazy + Suspense) game tình huống, Góc giáo viên và demo 3D minh họa; giao diện hiện phiên bản 0.2.1.
- Nút "Đặt lại" của mô phỏng đồng thời reset engine cảnh báo và xóa thẻ gia đình của lượt chạy cũ (giữ dự đoán đã khóa để chạy lại đối chiếu).
- Quay về màn chọn tỉnh rồi chọn lại cùng tỉnh giữ nguyên dự đoán đã khóa; chọn tỉnh khác mới xóa dự đoán.
- GPS thật đang chạy thì không khóa dự đoán (mức cảnh báo đang hiện, tránh khóa theo kết quả đã thấy).
- Mất mạng/tile bản đồ lỗi trên mobile chỉ hiện một panel dự phòng (trước đây lặp ở thanh trên và trong sheet).
- Nhãn mưa ghi rõ Mẫu (kịch bản minh họa) / Mô hình Open-Meteo (ước tính) / Thiếu dữ liệu, kể cả dòng thu gọn khi cảnh báo gấp; công tắc mưa ghi rõ ước tính quanh điểm mô phỏng.
- Hộp thoại tỉnh đang khóa ghi rõ đây là bản đồ MÔ PHỎNG học tập, không phải cảnh báo thật.
- Thêm nút xóa tiến độ bài tập lưu trên máy (có bước xác nhận) ở màn chọn tỉnh.
- `README.md`: bỏ tiêu đề khẳng định "an toàn địa phương", sửa ghi chú demo 3D tải lười.

### Chưa đo

- Hiệu quả học tập với học sinh thật: **CHƯA ĐO**.
- GPS/la bàn/cảm biến trên thiết bị thật, tile bản đồ và việc gửi cảnh báo tới gia đình: **CHƯA ĐO** (thẻ gia đình vẫn là mô phỏng, chưa gửi thật).
- Lợi ích tải lười trên máy yếu/mạng yếu ngoài thực tế: **CHƯA ĐO** (chỉ kiểm chứng được kích thước gói build).

## [0.2.0] — 2026-12-23

### Thêm mới

- `CHANGELOG.md` (file này) và `.gitattributes` (chuẩn hóa LF, đánh dấu file nhị phân).
- Khai báo `packageManager: bun@1.4.4` và `engines` (Bun `>=1.4.0`, Node `^20.19.0 || >=22.12.0`) trong `package.json`.
- Bổ sung `src/data/imageManifest.test.ts` vào script `test` (cùng `src/lib/quizGate.test.ts` đã có), tổng cộng 9 file kiểm thử.
- Mục “Trạng thái đo lường — CHƯA ĐO” trong `README.md`.

### Thay đổi

- Nâng phiên bản `0.1.0` → `0.2.0`.
- `metadata.json`: đổi tên/mô tả từ bản “Mùa Nước Mặn 3D” cũ sang GreenMap mô phỏng học tập phòng tránh sạt lở & trơn trượt (Lạng Sơn, An Giang, Cần Thơ), ghi rõ **CHƯA ĐO**, chạy hoàn toàn phía trình duyệt.
- `README.md`: hướng dẫn chạy bằng Bun (`bun install`, `bun run dev/test/lint/build/preview`) thay cho npm; lưu ý dùng `bun run test`, không dùng `bun test`.
- Chuyển `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss` và `@types/leaflet` từ `dependencies` sang `devDependencies`; `dependencies` chỉ còn `leaflet`, `lucide-react`, `react`, `react-dom`.
- Script `clean` chỉ còn xóa `dist/` (bỏ `server.js` vì không còn máy chủ Express).
- `.gitignore`: bổ sung `dist-ssr/`, `.vite/`, `*.tsbuildinfo`, `*.local`, log của npm/yarn/pnpm, `Thumbs.db`, `.idea/`, `.vscode/`, file tạm của trình soạn thảo (vẫn giữ ngoại lệ `!.env.example`).

### Đã gỡ bỏ

- Phụ thuộc chết không còn được import: `three`, `@types/three`, `@google/genai`, `express`, `@types/express`, `dotenv`, `autoprefixer`, `esbuild`.
- Năng lực `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` khỏi `metadata.json` — ứng dụng không dùng Gemini API và không có thành phần 3D.
- Font tải từ CDN Google Fonts trong `index.html` — chuyển sang font hệ thống, giảm phụ thuộc mạng ngoài.
- Plugin Vite `copy-unbundled-src-assets` sao chép `src/assets` vào `dist/` trong `vite.config.ts` (không còn thư mục `src/assets`).

### Chưa đo

- Hiệu quả học tập với học sinh thật: **CHƯA ĐO**.
- GPS/la bàn/cảm biến trên thiết bị thật, tile bản đồ và việc gửi cảnh báo tới gia đình: **CHƯA ĐO** (thẻ gia đình vẫn là mô phỏng, chưa gửi thật).
- Ngưỡng khoảng cách 2 km / 1 km / 500 m và ngưỡng mưa 0,2 / 7,5 mm/giờ là đề xuất thử nghiệm, chưa kiểm chứng thực địa.
