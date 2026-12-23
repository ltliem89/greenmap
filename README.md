# GreenMap — Mô phỏng học tập an toàn địa phương

Công cụ **MÔ PHỎNG HỌC TẬP** dành cho học sinh THCS luyện tập quyết định an toàn khi gặp tình huống sạt lở đất, bờ sông và ngập triều cục bộ tại 3 tỉnh/thành mẫu (**Lạng Sơn**, **An Giang**, **Cần Thơ**).

> **Lưu ý trung thực:**
> - **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.**
> - Hiệu quả học tập và vận hành thực tế: **CHƯA ĐO**.
> - Ngưỡng 2 km / 1 km / 500 m (đệm hạ bậc 2.200 / 1.150 / 650 m) và ngưỡng mưa 0,2 / 7,5 mm/giờ là đề xuất thử nghiệm.
> - Bản tin chính thức từ **VNDMS**, **Trung tâm Dự báo KTTV Quốc gia**, chính quyền và nhà trường luôn có hiệu lực cao hơn.

## Tính năng chính của bản mô phỏng

1. **Bản đồ chọn tỉnh (34 tỉnh/thành):** Mở 3 tỉnh mẫu (Lạng Sơn, An Giang, Cần Thơ); 31 tỉnh còn lại đang khóa (không có nghĩa là không có nguy cơ thiên tai).
2. **Bản đồ OpenStreetMap & vùng nguy cơ mô phỏng:** 6 vùng mẫu có nguồn, bất định và hạn hiệu lực. Vòng tham chiếu 500 m / 1 km / 2 km và chấm vị trí học sinh xanh dương cố định kèm vòng màu mức.
3. **Bộ luật lọc theo hướng di chuyển:** Xét khoảng cách tới mép vùng + góc tiếp cận ≤ 45° + tốc độ khép ≥ 0,3 m/s + 3 mẫu liên tiếp; hạ bậc từ tốn qua vùng đệm; giữ màu xám fail-closed khi GPS hỏng.
4. **Thẻ gia đình mô phỏng opt-in hai phía:** Chỉ xuất hiện khi bật cả hai phía và học sinh vào 1–2 km đang hướng tới; chỉ hiển thị dải khoảng cách, không tọa độ, chưa gửi thật.
5. **Bài tập chọn hình hai tầng (12 tình huống):** Mỗi tỉnh gồm 4 màn hành động + “Vì sao?” có cân độ dài, xáo đáp án mỗi lượt, điểm/sao/huy hiệu và neo SGK (ghi rõ cần đối chiếu sách in, không bịa số trang).
6. **Góc giáo viên & Khóa dự đoán:** Cho phép học sinh khóa dự đoán trước khi chạy demo và cung cấp hướng dẫn dạy học 15 phút kèm khung đánh giá bản giấy.

## Quyền riêng tư

- Không lưu trữ và không gửi tọa độ GPS chính xác lên máy chủ.
- Ước tính mưa (Open-Meteo) mặc định hỏi theo **tâm tỉnh đã làm tròn lưới 0,05° (~5 km)**; tùy chọn gần khu vực mặc định **tắt** và bị khóa khi bật GPS thật.
- Mọi trạng thái mưa lỗi, mất mạng hoặc cũ > 30 phút đều chuyển sang `UNKNOWN` màu xám (`null`), không tự bịa số mưa.
- Tiến độ bài tập chỉ lưu cục bộ trong `localStorage` của trình duyệt.

## Chạy thử & kiểm thử

```bash
npm install
npm test
npm run lint
npm run build
```

Mọi số liệu trong ứng dụng chưa kiểm chứng thực địa đều được ghi nhãn `MÔ PHỎNG`, `MINH HỌA` hoặc `CHƯA ĐO`.
