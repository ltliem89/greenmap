# Changelog — GreenMap

Mọi thay đổi đáng chú ý của dự án được ghi tại đây. Định dạng dựa trên
[Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), số phiên bản theo
[Semantic Versioning](https://semver.org/lang/vi/).

> GreenMap là **mô phỏng học tập**, không phải hệ thống cảnh báo thật.
> Hiệu quả học tập và vận hành thực tế: **CHƯA ĐO**.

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
