# GreenMap — Mô phỏng học tập phòng tránh sạt lở & trơn trượt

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
6. **Game hóa 10 bài học (0.3.0):** Bấm tỉnh vào hub bài học (Lạng Sơn 3, Cần Thơ 3, An Giang 4); mỗi bài 3–5 phút, 6 chặng quan sát cảnh động → tìm dấu hiệu → dự đoán khóa → quyết định/thao tác riêng → hậu quả chạy hình → giải thích/hành động, sao/huy hiệu lưu trên máy; trong hub có nút sang bản đồ mô phỏng. Liên kết sâu: `?hub=lang-son`, `?game=ls-mua-lu`.
7. **Góc giáo viên & Khóa dự đoán:** Cho phép học sinh khóa dự đoán trước khi chạy demo và cung cấp hướng dẫn dạy học 15 phút kèm khung đánh giá bản giấy.

## Quyền riêng tư

- Không lưu trữ và không gửi tọa độ GPS chính xác lên máy chủ.
- Ước tính mưa (Open-Meteo) mặc định hỏi theo **tâm tỉnh đã làm tròn lưới 0,05° (~5 km)**; tùy chọn gần khu vực mặc định **tắt** và bị khóa khi bật GPS thật.
- Mọi trạng thái mưa lỗi, mất mạng hoặc cũ > 30 phút đều chuyển sang `UNKNOWN` màu xám (`null`), không tự bịa số mưa.
- Tiến độ bài tập chỉ lưu cục bộ trong `localStorage` của trình duyệt; màn chọn tỉnh có nút xóa tiến độ trên máy này.

## Chạy thử & kiểm thử

Phiên bản hiện tại: **0.3.0** (xem [CHANGELOG.md](CHANGELOG.md)). Dự án dùng **Bun** (`packageManager: bun@1.4.4`, khóa phụ thuộc ở `bun.lock`); Node `^20.19.0 || >=22.12.0` theo yêu cầu của Vite. Ứng dụng chạy hoàn toàn phía trình duyệt, không cần biến môi trường hay khóa API, không dùng Gemini API; demo 3D minh họa được tải lười (lazy) khi mở và tắt được ở chế độ Tiết kiệm. Font chữ dùng font hệ thống, không tải font từ CDN.

```bash
bun install
bun run dev      # máy chủ phát triển, cổng 3000
bun run test     # bộ kiểm thử (tsx --test); đừng dùng `bun test`
bun run lint     # tsc --noEmit
bun run build    # đóng gói production vào dist/
bun run preview  # xem thử bản build
```

## Trạng thái đo lường — CHƯA ĐO

- Hiệu quả học tập (học sinh có quyết định an toàn hơn sau khi dùng hay không): **CHƯA ĐO** — chưa có dữ liệu người dùng thật.
- Vận hành thực tế (GPS/la bàn/cảm biến trên máy thật, tile bản đồ, cảnh báo tới gia đình): **CHƯA ĐO** — thẻ gia đình hiện chỉ là mô phỏng trong ứng dụng, chưa gửi thật.
- Các ngưỡng khoảng cách/mưa nêu trên là đề xuất thử nghiệm của bản mô phỏng, chưa được kiểm chứng thực địa.
- Kết quả `bun run test` / `lint` / `build` chỉ chứng minh mã nguồn nhất quán, không chứng minh hiệu quả ngoài thực tế.

Mọi số liệu trong ứng dụng chưa kiểm chứng thực địa đều được ghi nhãn `MÔ PHỎNG`, `MINH HỌA` hoặc `CHƯA ĐO`.
