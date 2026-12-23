# Nguồn hình ảnh & minh họa (GreenMap)

Toàn bộ minh họa hiển thị trong bản build này là **SVG vector phẳng nội bộ** được đăng ký đầy đủ trong `/src/data/imageManifest.ts` (19 mục):

- **3 tranh bối cảnh tỉnh × loại rủi ro** (`scene-prov-ls`, `scene-prov-ag`, `scene-prov-ct`): khớp 1:1 với Lạng Sơn (sạt lở sườn núi), An Giang (sạt lở bờ sông phù sa), Cần Thơ (ngập triều cường đô thị).
- **9 tranh riêng cho các câu hỏi tình huống** (`scene-ls-bypass`, `scene-ls-point`, `scene-ls-gray`, `scene-ag-inland`, `scene-ag-trees`, `scene-ag-verify`, `scene-ct-roadcrack`, `scene-ct-wait`, `scene-ct-cloud`): mỗi tranh dùng cho tối đa **2 câu hỏi** (thực tế: đa số 1 câu/tranh).
- **7 thẻ tình huống cốt lõi** (`sit-toward`, `sit-away`, `sit-lateral`, `sit-stationary`, `sit-stop`, `sit-family`, `sit-gray`) trong `SituationStrip.tsx`.
- **14 biểu tượng thẻ chọn hành động** trong `ScenarioChoiceArt.tsx`: phong cách vector trung tính đồng nhất (xám đá/slate), **không** dùng mã màu xanh/đỏ làm lộ đáp án.

## Đã loại bỏ khỏi bản deploy (clean build)

- Đã xóa thư mục `public/assets/aistudio/` (6,4 MB file HTML/Markdown đính kèm khi làm việc, không còn nằm trong `dist`).
- Đã xóa 6 ảnh JPG minh họa cũ trong `src/assets/images/` (6,5 MB) do chưa kiểm chứng, dễ gây hiểu nhầm hành vi đứng sát mép nguy hiểm hoặc lệch bối cảnh tỉnh.

## Lưu ý trung thực

- Mọi minh họa đều ghi nhãn **“Minh họa”** và **không phải** ảnh hiện trường thật, địa điểm hay sự kiện đã kiểm chứng.
- Dữ liệu nền bản đồ: `© OpenStreetMap contributors`.
