# Bộ MD GreenMap cho Google AI Studio — hướng dẫn dùng

> **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.** Vùng nguy cơ mẫu chưa phải dữ liệu chính thức. GPS tự nguyện tính trên máy, gia đình opt-in sự kiện không theo dõi liên tục, hiệu quả **CHƯA ĐO**, **CHỌN TẠM — CHƯA ĐẠT R4-T**.

## Dùng nhanh nhất (khuyến nghị)

1. Mở Google AI Studio → **Build app** (dựng app từ prompt).
2. Upload **một file duy nhất**: `GREENMAP-AI-STUDIO-ALL-IN-ONE.md` (file này tự chứa toàn bộ đặc tả).
3. Dán prompt trong `00-PROMPT-DAN-VAO-GOOGLE-AI-STUDIO.md` (copy toàn bộ khối trong dấu ```).
4. Chờ AI Studio dựng + tự sửa build. Mở preview: chọn Lạng Sơn/An Giang/Cần Thơ → bản đồ tỉnh → chạy mô phỏng di chuyển qua các mức cảnh báo.
5. Gặp lỗi nào, dán prompt vòng tương ứng trong `08-PROMPT-SUA-LOI-TUNG-VONG.md` kèm nguyên văn lỗi. Không dán lại từ đầu.

Nếu AI Studio không cho upload file: mở `GREENMAP-AI-STUDIO-ALL-IN-ONE.md`, copy toàn bộ nội dung dán vào ô prompt, rồi dán tiếp prompt 00 ở cuối.

## Thứ tự file khi cần đọc/sửa sâu

| File | Nội dung | Khi nào dùng |
|---|---|---|
| `00-PROMPT-DAN-VAO-GOOGLE-AI-STUDIO.md` | Prompt dựng app một lần | Dán đầu tiên |
| `01-TONG-HOP-NGHIEN-CUU-VA-MUC-TIEU.md` | Nghiên cứu, mục tiêu, phạm vi cắt | Thuyết trình/giải thích vì sao |
| `02-DAC-TA-SAN-PHAM-UX-UI.md` | Màn hình, luồng, chữ cảnh báo, mobile | Sửa giao diện |
| `03-KIEN-TRUC-CODE-AI-STUDIO.md` | Cây file, component, Leaflet/OSM, fallback | Sửa cấu trúc code |
| `04-DU-LIEU-TINH-VA-VUNG-NGUY-CO.md` | Schema + dữ liệu mẫu 3 tỉnh, cách thay dữ liệu thật | Đổi/thêm vùng nguy cơ |
| `05-GPS-HUONG-KHOANG-CACH-CANH-BAO.md` | Công thức GPS/hướng/khoảng cách/luật cảnh báo | Sửa engine cảnh báo |
| `06-AN-TOAN-RIENG-TU-VA-GIOI-HAN.md` | Riêng tư học sinh, điều cấm, giới hạn | Rà soát trước demo/pilot |
| `07-NGHIEM-THU-TEST-DEMO.md` | Test cases, checklist P0, kịch bản demo 2/5 phút | Nghiệm thu + tập demo |
| `08-PROMPT-SUA-LOI-TUNG-VONG.md` | Prompt sửa build/mobile/GPS/cảnh báo/tile | Khi AI Studio dựng lỗi |
| `GREENMAP-AI-STUDIO-ALL-IN-ONE.md` | Gộp toàn bộ cốt lõi 1 file | **Upload file này trước** |

## Câu lệnh đầu tiên (nếu chỉ dán text, không upload)

Dán toàn bộ `GREENMAP-AI-STUDIO-ALL-IN-ONE.md`, cuối cùng thêm câu:

> Hãy dựng hoàn chỉnh web app theo đặc tả trên, tự kiểm tra build và sửa lỗi tới khi chạy được, không hỏi lại trừ khi thiếu dữ liệu thật.

## Giới hạn phải nói rõ khi demo

Dữ liệu vùng nguy cơ là mô phỏng; ngưỡng 1–2 km báo gia đình là đề xuất chưa đo báo giả/trễ; GPS thật chỉ người lớn tự nguyện thử, tính trên máy; thẻ gia đình chưa gửi thật; web đóng trang/khóa màn hình là không bảo vệ; cảnh báo chính quyền/nhà trường luôn thắng.
