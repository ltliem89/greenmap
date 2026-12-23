# 01 — Tổng hợp nghiên cứu và mục tiêu sản phẩm GreenMap (phần thu hẹp)

> **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.** Vùng nguy cơ mẫu chưa phải dữ liệu chính thức. GPS tự nguyện, tính trên máy. Gia đình opt-in sự kiện, không theo dõi liên tục. Hiệu quả **CHƯA ĐO**. Nhãn bằng chứng: **CHỌN TẠM — CHƯA ĐẠT R4-T**.

## 1. Bối cảnh

GreenMap là sản phẩm dự thi STEAM for Girls 2026 (chủ đề biến đổi khí hậu) của đội Tran: bản đồ Việt Nam không chữ, mở 3 tỉnh **Lạng Sơn, Cần Thơ, An Giang** (31 tỉnh/thành khóa), 10 trang vấn đề, 3/10 game 3D, chưa có dữ liệu người dùng thật, link live cần Sync bản mới. Phần trong bộ MD này là **một phần duy nhất** được user chốt thu hẹp ngày 23/12/2026 07:33, không thay toàn bộ GreenMap, không thêm tỉnh/game/sản phẩm bàn tay.

## 2. Mục tiêu sản phẩm (một luồng duy nhất)

**Bản đồ chọn tỉnh → bấm tỉnh mở OpenStreetMap chi tiết tỉnh → lớp vùng nguy cơ lân cận → GPS học sinh xét hướng/khoảng cách tới vùng sạt lở → cảnh báo học sinh theo mức; gần 1–2 km và đang hướng tới thì báo gia đình.**

| Tầng | Nội dung | Trạng thái bằng chứng |
|---|---|---|
| 0. Chọn tỉnh | 34 tỉnh/thành, mở Lạng Sơn/An Giang/Cần Thơ, 31 khóa | ĐÃ CÓ phía Tran (Space quyền use); prototype mô phỏng lại |
| 1. Bản đồ tỉnh | Leaflet + tile OpenStreetMap, fitBounds tỉnh, attribution © OpenStreetMap contributors | Prototype HTML đã dựng, chưa thử máy thật |
| 2. Vùng nguy cơ | Circle/polygon lân cận, nguồn/thời gian/bất định/hạn hiệu lực | MÔ PHỎNG — chưa khóa nguồn chính quyền/địa phương |
| 3. Vị trí | Mô phỏng di chuyển (demo) hoặc GPS thật khi bấm bật, tính trên máy | Chưa đo GPS từng máy/pin/chạy nền |
| 4. Cảnh báo | Khoảng cách tới mép vùng × hướng đi, 4 mức + xám fail-closed | Luật đề xuất, test logic mô phỏng, CHƯA ĐO thực địa |
| 5. Gia đình | Thẻ sự kiện opt-in khi 1–2 km hướng tới trở lên | Mô phỏng — chưa gửi thật, chưa kênh thông báo thật |

## 3. Vì sao hướng này (tổng hợp nghiên cứu)

- **Ứng dụng cao nằm ở chu trình dùng thật khép kín**, không ở thêm tỉnh/game: học sinh thấy vị trí của mình so với vùng nguy cơ, hiểu hướng đi có đang tiến về nguy hiểm không, nhận một hành động tiếp theo, gia đình nhận sự kiện đúng lúc. Đây là phần biến bản đồ kiến thức thành công cụ quyết định.
- **Từng lớp riêng lẻ đều đã có đối chứng** (bản đồ mở, GPS, geofence, cảnh báo gia đình, ký ức sạt lở): không tuyên bố đầu tiên/duy nhất. Điểm mới lạ chỉ đứng ở **tổ hợp cơ chế** + phép thử cắt bỏ/che tên/A-B/pilot, chưa qua các phép thử đó.
- **Bản đồ chi tiết tỉnh** giải quyết điểm yếu hiện tại: bản đồ Tran mới ở tầng chọn tỉnh, chưa có đường phố/địa hình/vị trí người dùng. OpenStreetMap là dữ liệu mở; Leaflet là thư viện hiển thị; tile phải giữ attribution, tuân thủ ODbL và chính sách tile (không tải hàng loạt/prefetch/offline từ tile.openstreetmap.org).
- **Hướng đi quan trọng ngang khoảng cách**: gần nhưng đang đi xa khác hẳn gần và đang tiến tới. Luật cảnh báo xét cả hai để giảm báo giả; ngưỡng 1–2 km báo gia đình là **đề xuất để thử** (đi bộ có thể báo sớm, xe nhanh có thể trễ), ngoài 2 km không có nghĩa an toàn.
- **An toàn dữ liệu là điều kiện tiên quyết**: GPS mặc định tắt, tính trên máy, không lưu/gửi tuyến/giờ đi-về, gia đình chỉ nhận sự kiện tối thiểu khi opt-in hai phía, học sinh thấy ai nhận và tắt/rút được. Demo hôm nay chỉ mô phỏng, không GPS/số điện thoại học sinh thật.

## 4. Tiêu chí thi liên quan (hồ sơ đội Tran)

Sáng tạo/đổi mới 30 · Khả thi/ứng dụng 25 · Thuyết trình/giải thích 20 · Hợp tác 15 · Ý thức môi trường/xã hội 10. Phần này phục vụ chủ yếu khả thi/ứng dụng (chu trình dùng thật, demo 2 phút) và sáng tạo tổ hợp; không tự tăng điểm bằng chứng khi chưa demo/pilot. Điểm bằng chứng hiện tại 16,75/100, **CHỌN TẠM — CHƯA ĐẠT R4-T**.

## 5. Phạm vi cắt bỏ (không làm trong đợt này)

Thêm tỉnh/game, hệ cảnh báo chính thức, dự đoán sạt lở bằng AI, IoT/ESP32, gửi thông báo gia đình thật, theo dõi vị trí liên tục, chỉ đường tránh nguy hiểm, dữ liệu nguy cơ tự phong chính thức. Mùa Nước Mặn 3D, khung nguyên nhân 3 lớp, sản phẩm bàn tay: ngoài phạm vi bộ MD này.

## 6. Cổng nghiệm thu tóm tắt (chi tiết file 07)

- **A. Prototype mô phỏng** (hiện tại): demo trọn luồng, test ngưỡng/hướng/mất tín hiệu đạt, 0 rò vị trí, banner + attribution luôn hiện. Chưa tuyên bố đạt khi chưa thử máy trình bày/điện thoại thật.
- **B. Pilot người lớn tự nguyện**: tuyến kiểm soát, đo báo đúng/thừa/trễ, hiểu đúng cảnh báo. CHƯA ĐO.
- **C. Học sinh + gia đình thật**: chỉ sau B đạt + đồng thuận trường/phụ huynh/học sinh + dữ liệu nguy cơ khóa nguồn. CHƯA ĐẠT.

## 7. Cách dùng bộ MD này

Upload `GREENMAP-AI-STUDIO-ALL-IN-ONE.md` + dán prompt `00-...` vào Google AI Studio để dựng nhanh. Các file 02–07 là đặc tả chi tiết từng mảng khi cần sửa sâu; file 08 là prompt sửa lỗi từng vòng. README hướng dẫn thứ tự.
