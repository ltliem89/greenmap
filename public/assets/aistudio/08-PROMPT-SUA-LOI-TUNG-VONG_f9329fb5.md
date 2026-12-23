# 08 — Prompt sửa lỗi từng vòng trong Google AI Studio

> Nguyên tắc: mỗi vòng dán **một** prompt đúng lỗi đang gặp, kèm nguyên văn thông báo lỗi/ảnh chụp nếu có. Không dán lại prompt 00. Sau mỗi vòng yêu cầu AI Studio tự build lại và báo đã sửa gì. Nhãn giữ nguyên: **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT**, hiệu quả **CHƯA ĐO**.

## Vòng 2A — Lỗi build/type/import

```text
App đang lỗi build như sau: [DÁN NGUYÊN VĂN LỖI]. Hãy sửa tối thiểu đúng nguyên nhân (import, type, version thư viện), không viết lại toàn bộ app, không đổi tính năng/luật cảnh báo. Kiểm tra đặc biệt: import CSS của Leaflet, type của leaflet (@types/leaflet nếu cần), react-leaflet tương thích version React — nếu xung đột, chuyển sang dùng leaflet thuần qua useRef/useEffect. Build lại tới khi hết lỗi rồi báo file đã sửa và nguyên nhân.
```

## Vòng 2B — Bản đồ trắng / tile không hiện / mất attribution

```text
Bản đồ tỉnh đang trắng hoặc tile OpenStreetMap không hiện. Kiểm tra và sửa: container bản đồ có chiều cao cố định (height 100%/min-height), gọi invalidateSize sau khi mount/đổi tỉnh, URL tile đúng https://tile.openstreetmap.org/{z}/{x}/{y}.png, attribution "© OpenStreetMap contributors" luôn hiện, fitBounds đúng bounds tỉnh đang chọn, đổi tỉnh thì setView/fitBounds lại và vẽ lại lớp vùng nguy cơ. Nếu tile lỗi/mất mạng phải hiện fallback sơ đồ + danh sách vùng, không trắng trang. Không tải/prefetch tile hàng loạt. Build lại và mô tả cách kiểm chứng.
```

## Vòng 2C — Mobile tràn ngang / panel che bản đồ / chữ nhỏ

```text
Giao diện mobile đang lỗi: [MÔ TẢ: tràn ngang/panel che bản đồ/nút quá nhỏ/chữ khó đọc]. Sửa mobile-first: bản đồ chiếm phần chính, panel cảnh báo cố định dưới cùng co giãn được, nút bấm tối thiểu 44px, không cuộn ngang, banner mô phỏng luôn thấy, mức cảnh báo đọc được bằng chữ + icon không chỉ màu, tương phản ≥4.5:1. Kiểm tra ở bề rộng 360px và desktop. Không đổi luật cảnh báo/dữ liệu.
```

## Vòng 3A — GPS không xin quyền / không cập nhật / không tắt được

```text
Chế độ GPS thật đang lỗi: [MÔ TẢ]. Yêu cầu đúng: chỉ gọi navigator.geolocation.watchPosition khi người dùng bấm "Bật bảo vệ chuyến đi", xử lý đủ 3 trường hợp được cấp quyền/bị từ chối/lỗi timeout với thông báo tiếng Việt rõ ràng, nút Tắt gọi clearWatch và xóa điểm vị trí khỏi màn hình, không lưu vị trí vào localStorage/state bền, không gửi vị trí qua mạng. Sai số >200 m hoặc fix cũ >60 giây → trạng thái xám "Chưa đủ dữ liệu — không kết luận an toàn". Lưu ý preview trong iframe có thể chặn geolocation: nếu bị chặn phải báo rõ và gợi ý dùng chế độ mô phỏng, không treo app.
```

## Vòng 3B — Cảnh báo sai mức / nhấp nháy / báo gia đình thừa

```text
Luật cảnh báo đang sai ở tình huống: [MÔ TẢ: khoảng cách, hướng đi, mức hiện ra, mức đúng mong đợi]. Đối chiếu đặc tả: khoảng cách đo tới MÉP vùng gần nhất; hướng tới = lệch heading–bearing ≤45° + khoảng cách giảm + xác nhận ≥3 mẫu; >2 km theo dõi; 1–2 km hướng tới cảnh báo + thẻ gia đình mô phỏng; 500 m–1 km hướng tới cảnh báo mạnh; <500 m/trong vùng dừng lại; đi xa/ngang/đứng yên không báo gia đình; hysteresis hạ mức +150 m; cooldown thẻ gia đình 60 giây; opt-in gia đình tắt thì không thẻ. Sửa engine cảnh báo, thêm test cho đúng tình huống trên, chạy test và báo kết quả.
```

## Vòng 3C — Mô phỏng di chuyển không chạy / không đổi hướng được

```text
Chế độ mô phỏng di chuyển đang lỗi: [MÔ TẢ]. Yêu cầu: điểm học sinh bắt đầu cách mép vùng nguy cơ gần nhất khoảng 2,4 km, nút Chạy/Dừng, đổi hướng Tới vùng/Xa vùng/Rẽ trái/Rẽ phải có hiệu lực ngay, chỉnh tốc độ được, khoảng cách/hướng/mức cảnh báo cập nhật liên tục dùng CHUNG engine cảnh báo với GPS thật, chạy trọn qua các mốc 2 km → 1 km → 500 m trong demo dưới 2 phút ở tốc độ mặc định. Đổi tỉnh thì reset mô phỏng theo tỉnh mới.
```

## Vòng 4 — Rà soát an toàn/nhãn trước demo

```text
Rà soát toàn bộ app theo checklist an toàn và sửa mọi vi phạm: banner "MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT" mọi màn; vùng nguy cơ ghi rõ mô phỏng chưa phải dữ liệu chính thức; thẻ gia đình ghi "MÔ PHỎNG — CHƯA GỬI THẬT"; không chữ "an toàn tuyệt đối/tuyến an toàn/đã báo gia đình/cảnh báo chính thức"; không xanh an toàn; GPS mặc định tắt, không lưu/gửi vị trí; attribution OpenStreetMap luôn hiện; mất GPS/dữ liệu cũ hiện xám fail-closed. Liệt kê từng mục đạt/chưa đạt kèm file liên quan.
```

## Vòng 5 — Đóng gói demo

```text
Chuẩn bị bản demo cuối: thêm nút "Chạy demo 2 phút" tự chạy kịch bản mô phỏng qua đủ các mức cảnh báo rồi dừng ở mức mạnh; màn hình mở đầu ghi rõ đây là mô phỏng học tập, dữ liệu vùng nguy cơ mẫu, hiệu quả chưa đo; kiểm tra build production không lỗi, mở nhanh trên điện thoại yếu, tile lỗi vẫn demo được bằng fallback. Báo cáo: cách chạy demo từng bước, giới hạn còn lại, phần chưa đo.
```
