# GreenMap — Mô phỏng học tập phòng tránh sạt lở & ngập

Công cụ **MÔ PHỎNG HỌC TẬP** dành cho học sinh THCS luyện tập quyết định an toàn khi gặp tình huống sạt lở đất, bờ sông và ngập triều cục bộ tại 3 tỉnh/thành mẫu (**Lạng Sơn**, **An Giang**, **Cần Thơ**).

> **Lưu ý trung thực:**
> - **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.**
> - Hiệu quả học tập và vận hành thực tế: **CHƯA ĐO**.
> - Ngưỡng mưa 0,2 / 7,5 mm/giờ là đề xuất thử nghiệm, chưa kiểm chứng thực địa.
> - Bản tin chính thức từ **VNDMS**, **Trung tâm Dự báo KTTV Quốc gia**, chính quyền và nhà trường luôn có hiệu lực cao hơn.

## Tính năng chính của bản mô phỏng

1. **Bản đồ chọn tỉnh (34 tỉnh/thành):** Mở 3 tỉnh mẫu (Lạng Sơn, An Giang, Cần Thơ); 31 tỉnh còn lại đang khóa (không có nghĩa là không có nguy cơ thiên tai).
2. **Game hóa 10 bài học:** Bấm tỉnh vào hub bài học (Lạng Sơn 3, Cần Thơ 3, An Giang 4); mỗi bài 3–5 phút, 6 chặng quan sát cảnh động → tìm dấu hiệu → dự đoán khóa → quyết định/thao tác riêng → hậu quả chạy hình → giải thích/hành động, sao/huy hiệu lưu trên máy; trong hub có nút sang bản đồ mô phỏng. Liên kết sâu: `?hub=lang-son`, `?game=ls-mua-lu`, `?map=lang-son`.
3. **Bản đồ OpenStreetMap & vùng nguy cơ mô phỏng:** 6 vùng mẫu tự dựng (chưa có nguồn chính thức), ghi rõ độ lệch vị trí và hạn hiển thị mẫu, kèm điểm tập kết minh họa và danh sách vùng. Vùng là minh họa học tập, không dùng để quyết định đi/tránh thật.
4. **Ước tính mưa theo tâm tỉnh:** Open-Meteo theo lưới ~5 km quanh tâm tỉnh, kèm kịch bản mẫu ghi rõ nhãn; thiếu dữ liệu thì hiện xám, không bịa số mưa.
5. **Bài tập chọn hình hai tầng (12 tình huống):** Mỗi tỉnh gồm 4 màn hành động + “Vì sao?” có cân độ dài, xáo đáp án mỗi lượt, điểm/sao/huy hiệu và neo SGK (ghi rõ cần đối chiếu sách in, không bịa số trang).
6. **Góc giáo viên:** Hướng dẫn dạy học 15 phút kèm khung đánh giá bản giấy.

## Quyền riêng tư

- **Ứng dụng không thu vị trí của học sinh** (từ 0.3.3 đã gỡ toàn bộ định vị, mô phỏng vị trí, cảnh báo theo khoảng cách/hướng di chuyển, thẻ gia đình theo vị trí và cảm biến la bàn/chuyển động).
- Ước tính mưa (Open-Meteo) chỉ hỏi theo **tâm tỉnh đã làm tròn lưới 0,05° (~5 km)**.
- Mọi trạng thái mưa lỗi, mất mạng hoặc cũ > 30 phút đều chuyển sang `UNKNOWN` màu xám, không tự bịa số mưa.
- Tiến độ bài tập chỉ lưu cục bộ trong `localStorage` của trình duyệt; màn chọn tỉnh có nút xóa tiến độ trên máy này.

## Chạy thử & kiểm thử

Phiên bản hiện tại: **0.3.12** (xem [CHANGELOG.md](CHANGELOG.md)). Dự án dùng **Bun** (`packageManager: bun@1.4.4`, khóa phụ thuộc ở `bun.lock`); Node `^20.19.0 || >=22.12.0` theo yêu cầu của Vite. Ứng dụng chạy hoàn toàn phía trình duyệt, không cần biến môi trường hay khóa API, không dùng Gemini API. Font chữ dùng font hệ thống, không tải font từ CDN.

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
- Vận hành thực tế trên điện thoại thật và tile bản đồ thật: **CHƯA ĐO**.
- Kết quả `bun run test` / `lint` / `build` chỉ chứng minh mã nguồn nhất quán, không chứng minh hiệu quả ngoài thực tế.

Mọi số liệu trong ứng dụng chưa kiểm chứng thực địa đều được ghi nhãn `MÔ PHỎNG`, `MINH HỌA` hoặc `CHƯA ĐO`.
