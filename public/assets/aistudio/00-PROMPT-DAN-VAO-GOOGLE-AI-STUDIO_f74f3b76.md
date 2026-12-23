# 00 — Prompt dán vào Google AI Studio (copy toàn bộ khối dưới)

> Cách dùng nhanh nhất: upload file `GREENMAP-AI-STUDIO-ALL-IN-ONE.md` vào Google AI Studio (Build app), rồi dán prompt này. Nếu AI Studio không nhận file, dán trực tiếp toàn bộ nội dung ALL-IN-ONE kèm prompt này.

```text
Bạn là lập trình viên senior. Hãy dựng HOÀN CHỈNH một web app tên "GreenMap — Cảnh báo hướng đi an toàn" bằng React + Vite + TypeScript + Leaflet, theo đúng đặc tả trong file GREENMAP-AI-STUDIO-ALL-IN-ONE.md tôi đã cung cấp. Tự viết toàn bộ code, tự kiểm tra build, tự sửa lỗi build/type cho tới khi chạy được. Không hỏi lại tôi trừ khi thiếu dữ liệu thật — mọi dữ liệu thiếu thì dùng dữ liệu MÔ PHỎNG ghi rõ như đặc tả.

Sản phẩm chỉ gồm MỘT luồng duy nhất:
1. Màn hình chọn tỉnh kiểu bản đồ Việt Nam: mở 3 tỉnh Lạng Sơn, An Giang, Cần Thơ; 31 tỉnh/thành còn lại hiện trạng thái khóa "đang khóa" không bấm được.
2. Bấm tỉnh → mở bản đồ chi tiết tỉnh bằng Leaflet + tile OpenStreetMap (attribution "© OpenStreetMap contributors" luôn hiện), fitBounds theo tỉnh, chồng lớp vùng nguy cơ lân cận (circle/polygon MÔ PHỎNG, ghi rõ chưa phải dữ liệu chính thức, có nguồn mô phỏng/thời gian/bất định).
3. Hai chế độ vị trí: (a) Mô phỏng di chuyển — điểm học sinh chạy trên bản đồ, nút đổi hướng tới/xa/rẽ trái/rẽ phải, chỉnh tốc độ, bắt đầu cách mép vùng nguy cơ gần nhất khoảng 2,4 km; (b) GPS thật — chỉ xin quyền khi người dùng bấm "Bật bảo vệ chuyến đi" (navigator.geolocation.watchPosition), tính trên máy, KHÔNG lưu/gửi vị trí đi đâu, có nút Tắt (clearWatch).
4. Engine cảnh báo tính: khoảng cách tới MÉP vùng nguy cơ gần nhất, heading di chuyển, góc lệch heading–bearing tới vùng, khoảng cách có đang giảm không. Mức cảnh báo:
   - >2 km hoặc đang đi xa: "Theo dõi" — KHÔNG gọi là an toàn.
   - 1–2 km VÀ đang hướng tới (lệch ≤45° + khoảng cách giảm, xác nhận ≥3 mẫu): cảnh báo học sinh + thẻ sự kiện gia đình MÔ PHỎNG (opt-in, ghi "CHƯA GỬI THẬT").
   - 500 m–1 km và đang hướng tới: cảnh báo mạnh học sinh + thẻ gia đình leo mức.
   - <500 m hoặc trong vùng: "Dừng lại nơi an toàn, liên hệ người thân/giáo viên" — không chỉ đường xuyên vùng nguy hiểm.
   - Đi ngang/đứng yên: không báo gia đình. Hysteresis hạ mức +150 m chống nhấp nháy, cooldown thẻ gia đình 60 giây.
   - GPS cũ >60 giây / sai số >200 m / mất tín hiệu / dữ liệu hết hạn: trạng thái XÁM "Chưa đủ dữ liệu — không kết luận an toàn" (fail-closed), tuyệt đối không hiện xanh an toàn.
5. Banner thường trực mọi màn hình: "MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT". Mỗi mức cảnh báo chỉ một hành động tiếp theo rõ ràng. Panel hiển thị: khoảng cách tới mép vùng (kèm sai số), hướng đi, trạng thái hướng tới/xa/ngang/đứng yên, mức cảnh báo bằng màu + chữ + icon (không chỉ dựa màu).
6. Fallback: tile OpenStreetMap lỗi/mất mạng → vẫn hiện sơ đồ lớp nguy cơ + danh sách vùng dạng chữ, app không trắng trang. Mobile-first, không tràn ngang, chữ dễ đọc, tương phản ≥4.5:1.

Điều cấm: không thu/lưu/gửi GPS hay số điện thoại học sinh thật; không localStorage vị trí; không chữ "an toàn tuyệt đối / tuyến an toàn / đã báo gia đình / cảnh báo chính thức"; không bịa dữ liệu nguy cơ chính thức; không thêm game/tỉnh/chức năng ngoài luồng trên.

Đầu ra yêu cầu:
- Toàn bộ code chạy được ngay trong AI Studio (preview), cấu trúc file rõ ràng như đặc tả.
- Sau khi dựng xong, tự chạy kiểm tra: build không lỗi, mở được màn chọn tỉnh, bấm được 3 tỉnh, mô phỏng chạy qua đủ các mức >2 km → 1–2 km → 500 m–1 km → <500 m, đổi hướng đi xa thì hạ mức, tắt opt-in gia đình thì không hiện thẻ.
- Báo cáo ngắn cuối: đã dựng gì, cách chạy demo 2 phút, giới hạn còn lại (dữ liệu mô phỏng, hiệu quả CHƯA ĐO).
```

## Nếu AI Studio dựng thiếu/sai

Dán tiếp prompt trong `08-PROMPT-SUA-LOI-TUNG-VONG.md` theo đúng lỗi gặp (build / mobile / GPS / cảnh báo / tile). Không dán lại từ đầu.
