# 02 — Đặc tả sản phẩm & UX/UI GreenMap (phạm vi thu hẹp)

> **Nhãn thường trực trên mọi màn hình, mọi trạng thái, kể cả khi chụp màn hình:**
>
> # ⚠️ MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT
>
> Dòng phụ bắt buộc ngay dưới nhãn: *“Vùng nguy cơ là dữ liệu mô phỏng, chưa phải dữ liệu chính thức. Hướng dẫn của chính quyền/nhà trường luôn thắng GreenMap. Hiệu quả CHƯA ĐO.”*
>
> Nhãn này **không đóng được, không ẩn khi cuộn, không bị che** bởi bản đồ, panel, bottom sheet hay hộp thoại. Mọi vùng nguy cơ, vị trí mô phỏng và thẻ gia đình trong bản này đều là mô phỏng học tập.

Tài liệu này là đặc tả để dựng lại/giữ đúng UX/UI của phần duy nhất đang làm. Nguồn đối chiếu: `v13-muc-tieu-san-pham-openmap-gps-canh-bao.md`, `v13-lane4-ux-ui.md`, `prototype-greenmap-openmap-gps-canh-bao.html`. Khi màu/mức trong prototype khác tài liệu này, **theo tài liệu này** (đặc biệt: không dùng xanh cho trạng thái thấp nhất).

---

## 1. Mục tiêu sản phẩm (1 câu)

**GreenMap giúp học sinh chọn một tỉnh đang mở, xem bản đồ OpenStreetMap chi tiết của tỉnh với lớp vùng nguy cơ mô phỏng, rồi — khi tự nguyện bật GPS trên máy hoặc chạy mô phỏng di chuyển — nhận cảnh báo theo khoảng cách tới mép vùng nguy cơ và hướng di chuyển, kèm một hành động tiếp theo rõ ràng và thẻ sự kiện gia đình mô phỏng dạng opt-in khi ở khoảng 1–2 km và đang hướng tới vùng.**

Ngoài câu trên là ngoài phạm vi đợt này: không thêm tỉnh/game, không hệ cảnh báo chính thức, không thu/lưu/gửi vị trí học sinh, không theo dõi liên tục, không chỉ đường.

## 2. Người dùng và nguyên tắc UX không được phá

### 2.1 Người dùng

| Người dùng | Việc họ làm trong bản này | Điều UX phải bảo đảm |
|---|---|---|
| **Học sinh** (người dùng chính) | Chọn tỉnh, xem bản đồ, tự nguyện bật bảo vệ chuyến đi hoặc lái mô phỏng, đọc mức cảnh báo và làm một hành động tiếp theo | Chữ lớn, ít chữ, một hành động duy nhất nổi bật; hiểu được ngay cả khi không phân biệt được màu |
| **Giáo viên / người trình bày** | Demo trên máy chiếu/điện thoại: lái mô phỏng tới/xa/rẽ, giả lập tile lỗi, mở thẻ gia đình | Điều khiển mô phỏng dễ thấy, trạng thái đổi rõ theo khoảng cách **và** hướng; nhãn mô phỏng luôn trong khung hình |
| **Gia đình** (chỉ mô phỏng trong bản này) | Xem trước thẻ sự kiện sẽ nhận nếu opt-in hai phía | Thẻ ghi rõ **CHƯA GỬI THẬT**; không có bản đồ theo dõi, không vị trí trực tiếp/lịch sử |

### 2.2 Nguyên tắc cứng (P0)

1. **Một hành động tiếp theo duy nhất** ở mọi trạng thái: panel cảnh báo chỉ có 1 hành động chính nổi bật; nút phụ (mô phỏng, danh sách vùng, quay lại) nhỏ hơn, không tranh nhau.
2. **Màu không bao giờ đứng một mình:** mọi mức luôn có **màu + icon + chữ + họa tiết viền** (liền/đứt/chấm/gạch chéo). Tắt màu (grayscale) vẫn phân biệt được các mức.
3. **Không có xanh “an toàn tuyệt đối”** ở bất kỳ đâu: trạng thái thấp nhất vẫn phải kèm câu “không có nghĩa là an toàn” (mục 6). Không dùng xanh lá/xanh dương cho mức thấp nhất, tỉnh khóa hay nút trạng thái theo kiểu “ổn rồi”.
4. **Fail-closed:** thiếu GPS, GPS cũ, sai số lớn, tile lỗi, dữ liệu cũ/thiếu → xám **CHƯA ĐỦ DỮ LIỆU**, không tự hạ xuống mức thấp, không kết luận an toàn.
5. **GPS mặc định tắt.** Chỉ xin quyền vị trí sau khi người dùng bấm **“Bật bảo vệ chuyến đi”** và đồng ý ở hộp thoại giải thích. Tính trên máy; tắt được ngay; không lưu/gửi tọa độ, tuyến, giờ đi–về. Web chỉ nhắc khi trang đang mở — phải ghi rõ, không hứa chạy nền/khóa màn hình.
6. **Mô phỏng và GPS thật không trộn:** badge nguồn vị trí luôn hiện `◆ VỊ TRÍ MÔ PHỎNG` hoặc `◎ GPS TRÊN MÁY NÀY`; bật cái này thì tắt cái kia (có xác nhận 1 dòng khi đang bật cái còn lại).
7. **Gia đình = sự kiện opt-in, không theo dõi:** chỉ xét thẻ khi đủ điều kiện (1–2 km và đang hướng tới trở lên) **và** opt-in hai phía; trong bản này thẻ chỉ là mô phỏng, ghi **CHƯA GỬI THẬT**.
8. **Tile lỗi không để bản đồ trắng:** chuyển sang sơ đồ lớp nguy cơ + danh sách vùng dạng chữ; panel cảnh báo và một hành động giữ nguyên; attribution `© OpenStreetMap contributors` luôn nhìn thấy.
9. **Khoảng cách đo tới mép vùng nguy cơ gần nhất** (không đo tới tâm). “Đang hướng tới” chỉ kết luận khi có hướng tin được và khoảng cách đang giảm; đứng yên/chưa rõ hướng thì ghi “chưa rõ hướng”, không suy diễn.

## 3. Luồng 5 bước

```
BƯỚC 1  CHỌN TỈNH
        Màn chọn tỉnh: 3 tỉnh ĐANG MỞ (Lạng Sơn, An Giang, Cần Thơ)
        + 31 tỉnh/thành KHÓA. Bấm tỉnh khóa → giải thích, không mở màn trống.
            │ bấm 1 tỉnh đang mở
            ▼
BƯỚC 2  BẢN ĐỒ TỈNH CHI TIẾT
        OpenStreetMap (Leaflet + tile OSM, attribution luôn hiện),
        fit theo khung tỉnh; chồng lớp vùng nguy cơ MÔ PHỎNG
        (viền đứt + gạch chéo + nhãn chữ + vòng 1 km / 2 km).
        Panel cảnh báo ở trạng thái xám: chưa bật bảo vệ / chưa chạy mô phỏng.
            │ chọn 1 trong 2 cách có vị trí
            ▼
BƯỚC 3  BẬT VỊ TRÍ (tự nguyện, tính trên máy)
        (a) “Bật bảo vệ chuyến đi” → hộp thoại đồng ý → GPS thật của máy; hoặc
        (b) “Mô phỏng di chuyển” → điểm mô phỏng + điều khiển hướng/tốc độ.
        Badge nguồn vị trí luôn hiện. Tắt được ngay bất cứ lúc nào.
            │ hệ thống xét liên tục: khoảng cách tới MÉP vùng gần nhất × hướng
            ▼
BƯỚC 4  CẢNH BÁO HỌC SINH THEO MỨC
        Panel đổi mức (màu + icon + chữ + họa tiết) + số liệu
        (khoảng cách / hướng / tốc độ / sai số) + MỘT hành động tiếp theo.
        Leo mức gần thì hiện ngay; hạ mức có đệm chống nhấp nháy.
            │ chỉ khi 1–2 km và đang hướng tới trở lên VÀ opt-in hai phía đã bật
            ▼
BƯỚC 5  THẺ SỰ KIỆN GIA ĐÌNH (MÔ PHỎNG)
        Thẻ sự kiện hiện trong app, ghi CHƯA GỬI THẬT, chỉ gồm dải khoảng cách
        + tên vùng + thời gian. Chưa opt-in → chỉ xem trước mờ, chưa gửi gì.
        Không vị trí trực tiếp, không lịch sử, không theo dõi liên tục.
```

Quay lại từ bước 2–5 về bước 1 bằng nút **“← Việt Nam”**: giữ trạng thái phiên (tỉnh đã chọn, mức, chế độ mô phỏng/GPS), không reset im lặng; nếu bảo vệ chuyến đi đang bật thì hiện nhắc “Phiên bảo vệ vẫn đang bật” kèm nút tắt.

## 4. Wireframe text từng màn

Ký hiệu: `◆` mô phỏng · `◎` GPS trên máy · `▦` khóa · `?` chưa đủ dữ liệu. Mọi wireframe đều có banner mô phỏng ở trên cùng.

### 4.1 Màn chọn tỉnh — 3 mở / 31 khóa

```
┌──────────────────────────────────────────────────────────────────┐
│ ⚠️ MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT                  │ ← cố định, không đóng
│ Vùng nguy cơ là dữ liệu mô phỏng… Hiệu quả CHƯA ĐO.              │
├──────────────────────────────────────────────────────────────────┤
│ GreenMap — Chọn tỉnh để xem bản đồ chi tiết                       │
│ 3 tỉnh đang mở trong bản học tập này. Tỉnh khóa = chưa có gói    │
│ dữ liệu đã duyệt, KHÔNG có nghĩa là tỉnh đó không có nguy cơ.    │
├──────────────────────────────────┬───────────────────────────────┤
│  BẢN ĐỒ VIỆT NAM (kiểu Tran)     │ [▲ Lạng Sơn — ĐANG MỞ     ›]  │
│  • 3 tỉnh mở: viền đậm + tên     │   Sạt lở đất miền núi (mô phỏng)│
│    + icon + chữ “ĐANG MỞ”        │ [◆ An Giang — ĐANG MỞ     ›]  │
│  • 31 tỉnh khóa: xám gạch chéo   │   Ngập mùa nước / sạt bờ kênh  │
│    + “▦ KHÓA” + tên mờ           │   (mô phỏng)                   │
│  (bấm tỉnh khóa → hộp giải       │ [◆ Cần Thơ — ĐANG MỞ      ›]  │
│   thích 1 câu + [Đã hiểu],       │   Ngập đô thị / triều cường    │
│   không điều hướng)              │   (mô phỏng)                   │
│                                  │ [▦ 31 tỉnh/thành còn lại: KHÓA]│
│                                  │   Chưa mở trong bản này        │
├──────────────────────────────────┴───────────────────────────────┤
│ Chú giải: ▲/◆ Đang mở · ▦ Khóa · ? Chưa đủ dữ liệu.              │
│ Lớp nguy cơ: MÔ PHỎNG · ranh giới tỉnh CHƯA KIỂM CHỨNG            │
│ (không gọi khung bản đồ là ranh giới hành chính chính thức).     │
└──────────────────────────────────────────────────────────────────┘
```

Quy tắc màn chọn tỉnh:

- Ba tỉnh mở: **Lạng Sơn** (sạt lở đất miền núi — mô phỏng), **An Giang** (ngập mùa nước / sạt lở bờ kênh — mô phỏng), **Cần Thơ** (ngập đô thị / triều cường — mô phỏng). Mỗi tỉnh 1 dòng vấn đề mô phỏng + nhãn `Lớp nguy cơ: MÔ PHỎNG`.
- Tỉnh khóa dùng **xám gạch chéo + `▦ KHÓA — chưa có gói dữ liệu đã duyệt`**, tuyệt đối không dùng màu kiểu “yên ổn/an toàn”. Bấm vào → thông báo: *“Tỉnh này chưa mở trong bản học tập: chưa có gói dữ liệu đã duyệt. Không có nghĩa là tỉnh đó không có nguy cơ.”* + nút **[Đã hiểu]**.
- Thẻ tỉnh dạng chữ và vùng bấm trên bản đồ Việt Nam dẫn tới **cùng một đích**; bản đồ Việt Nam lỗi tải → ẩn khung bản đồ, giữ nguyên 3 thẻ tỉnh (không mất đường vào).
- Không hiện số liệu/thống kê tỉnh chưa kiểm chứng trên màn này.

### 4.2 Màn bản đồ tỉnh (OpenStreetMap chi tiết)

```
┌──────────────────────────────────────────────────────────────────┐
│ ⚠️ MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT · CHƯA ĐO         │
├──────────────────────────────────────────────────────────────────┤
│ [← Việt Nam]  Lạng Sơn — bản đồ chi tiết      ◆ VỊ TRÍ MÔ PHỎNG  │
├──────────────────────────────────┬───────────────────────────────┤
│  BẢN ĐỒ OSM TỈNH                 │  PANEL CẢNH BÁO (mục 4.3)     │
│  • vùng nguy cơ MÔ PHỎNG:        │  ┌─────────────────────────┐  │
│    viền đứt + gạch chéo +        │  │ ◆ CẢNH BÁO — 1–2 km,    │  │
│    nhãn chữ trên vùng            │  │   đang hướng tới        │  │
│    (vd “⚠️ LS-1 · MÔ PHỎNG”)     │  │ Khoảng cách 1,4 km ·    │  │
│  • vòng 1 km / 2 km quanh vùng:  │  │ đang hướng tới · …      │  │
│    viền chấm + nhãn “1 km”/“2 km”│  │ ▶ MỘT HÀNH ĐỘNG: …      │  │
│  • chấm vị trí + mũi tên hướng   │  └─────────────────────────┘  │
│  • vòng sai số GPS (nét mờ)      │  [📍 Bật bảo vệ chuyến đi]    │
│  [＋] [－]  [◎ Về vị trí]         │  [◆ Mô phỏng di chuyển]      │
│  © OpenStreetMap contributors    │  Điều khiển mô phỏng (4.4)    │
│                                  │  Thẻ gia đình (4.5, khi đủ đk)│
│                                  │  Danh sách vùng nguy cơ (chữ) │
└──────────────────────────────────┴───────────────────────────────┘
```

Quy tắc màn bản đồ tỉnh:

- Nền là tile OpenStreetMap qua Leaflet; **attribution `© OpenStreetMap contributors` luôn nhìn thấy**, không bị panel/sheet che. Không tải hàng loạt/prefetch tile.
- Mỗi vùng nguy cơ: hình circle/polygon **viền đứt + gạch chéo + nhãn chữ** (mã vùng + chữ MÔ PHỎNG) ngay trên bản đồ; bấm vào vùng mở popup: tên vùng, loại nguy cơ, nguồn = mô phỏng, thời gian, bất định, dòng **“MÔ PHỎNG — không phải cảnh báo thật”**.
- Vòng **1 km** và **2 km** quanh mép vùng (viền chấm + nhãn chữ) để học sinh thấy mốc xét cảnh báo/gia đình; vòng không phải “ranh giới an toàn” và không được ghi chữ như vậy.
- Chấm vị trí kèm mũi tên hướng và vòng sai số; nếu là mô phỏng, nhãn `◆ MÔ PHỎNG` dính ngay cạnh chấm để ảnh chụp cũng thấy.
- Danh sách vùng dạng chữ luôn có (dưới panel hoặc mở bằng nút `☰ Danh sách vùng`): mỗi vùng ghi mã/tên, nguồn, thời gian, bất định. Đây cũng là nội dung thay thế khi tile lỗi (mục 9).

### 4.3 Panel cảnh báo

```
┌──────────────────────────────────────────────────────────────┐
│ ◆ CẢNH BÁO — 1–2 km và đang hướng tới vùng nguy cơ (mô phỏng)│ ← icon + chữ mức, chữ lớn
│ ┌──────────────────┬──────────────────┐                      │
│ │ Khoảng cách      │ Hướng            │                      │
│ │ 1,4 km tới mép   │ ↑ đang hướng tới │                      │
│ │ vùng LS-1        │                  │                      │
│ ├──────────────────┼──────────────────┤                      │
│ │ Tốc độ           │ Sai số vị trí    │                      │
│ │ 18 km/h ◆ mô phỏng│ ±35 m ◆ mô phỏng│                      │
│ └──────────────────┴──────────────────┘                      │
│ ▶ MỘT HÀNH ĐỘNG TIẾP THEO:                                   │
│   Dừng lại, đổi hướng tránh vùng nguy cơ,                    │
│   báo giáo viên/người thân.                                  │
│ Nguồn vị trí: ◆ mô phỏng · Lớp nguy cơ: MÔ PHỎNG ·          │
│ Tính trên máy, không gửi vị trí liên tục.                    │
└──────────────────────────────────────────────────────────────┘
```

Sáu trường bắt buộc, không thiếu trường nào (thiếu dữ kiện thì ghi rõ chưa có, không để trống):

| Trường | Hiển thị | Khi chưa có dữ kiện |
|---|---|---|
| Mức cảnh báo | Icon + chữ lớn + họa tiết viền (mục 5) | `? CHƯA ĐỦ DỮ LIỆU` xám |
| Khoảng cách tới mép vùng gần nhất | `1,4 km` (làm tròn 0,1 km; dưới 1 km hiện mét, vd `650 m`) + mã/tên vùng; trong vùng ghi `ĐANG TRONG VÙNG MÔ PHỎNG` | `— chưa đo được` |
| Hướng so với vùng | Mũi tên + chữ: `đang hướng tới / đang đi xa / đi ngang / đứng yên` | `chưa rõ hướng (đứng yên hoặc sai số lớn)` |
| Tốc độ | `18 km/h` (mô phỏng ghi thêm `◆ mô phỏng`) | `—` |
| Sai số vị trí | `±35 m` + vòng sai số trên bản đồ; sai số lớn thêm `⚠ sai số lớn` | `chưa bật GPS / chưa chạy mô phỏng` |
| **Một hành động tiếp theo** | 1 câu bắt đầu bằng động từ, chữ lớn đậm | Mặc định: “Hỏi người lớn / xem hướng dẫn nhà trường.” |

Dòng phụ bắt buộc dưới panel: `Nguồn vị trí: ◆ mô phỏng | ◎ GPS trên máy này · Lớp nguy cơ: MÔ PHỎNG · Tính trên máy, không gửi vị trí liên tục.`

### 4.4 Điều khiển mô phỏng

```
┌──────────────────────────────────────────────────────────────┐
│ ◆ Mô phỏng di chuyển (không cần GPS thật)                    │
│ [▶ Chạy mô phỏng] [⏸ Dừng] [↺ Về điểm bắt đầu]              │
│ [➡ Đi về phía vùng nguy cơ] [⬅ Đi xa vùng nguy cơ]           │
│ [↖ Rẽ trái]                 [↗ Rẽ phải]                      │
│ Tốc độ mô phỏng: ──●────── 8 m/s ◆ mô phỏng (demo nhanh)     │
│ ◆ Vị trí, tốc độ, sai số ở trên đều là MÔ PHỎNG.             │
└──────────────────────────────────────────────────────────────┘
```

Quy tắc điều khiển mô phỏng:

- Bốn nút hướng phải đủ để demo cả ba tình huống: **hướng tới / đi xa / rẽ ngang** vùng. Bài học cốt lõi phải thấy được: *ở 1,4 km mà đi xa thì không lên mức cảnh báo và không có thẻ gia đình; ở 1,4 km mà hướng tới thì lên mức cảnh báo và xét thẻ gia đình.*
- Mỗi bước mô phỏng cập nhật đồng bộ: chấm vị trí + mũi tên trên bản đồ, đủ 6 trường của panel, mức cảnh báo, thẻ gia đình (nếu đủ điều kiện).
- Thanh tốc độ ghi rõ `◆ tốc độ mô phỏng`; không trình bày tốc độ mô phỏng như tốc độ thật.
- Bật mô phỏng khi GPS thật đang bật (hoặc ngược lại) → xác nhận 1 dòng rồi tắt cái còn lại; badge nguồn vị trí đổi theo.
- Bàn phím: các nút bấm được bằng Tab/Enter; nếu có pad 4 hướng thì phím mũi tên dùng được khi pad đang focus.

### 4.5 Thẻ gia đình (sự kiện mô phỏng, opt-in)

```
┌──────────────────────────────────────────────────────────────┐
│ 👨‍👩‍👧 THẺ SỰ KIỆN GIA ĐÌNH — MÔ PHỎNG · CHƯA GỬI THẬT          │
│ Opt-in hai phía: ĐÃ BẬT (mô phỏng)                           │
│ “Học sinh đang cách mép vùng nguy cơ mô phỏng LS-1 khoảng   │
│  1,4 km và đang hướng tới. Gia đình liên hệ học sinh/        │
│  giáo viên để kiểm tra.”                                     │
│ Thời gian sự kiện: 09:41 · Mức: ◆ CẢNH BÁO                  │
│ Chỉ là SỰ KIỆN tại thời điểm cảnh báo. KHÔNG gửi vị trí       │
│ liên tục, KHÔNG có bản đồ theo dõi, KHÔNG lưu lịch sử tuyến. │
│ [Đã hiểu]              [Tắt chia sẻ sự kiện]                  │
└──────────────────────────────────────────────────────────────┘
```

Quy tắc thẻ gia đình: xem mục 7 (toggle opt-in, điều kiện hiện thẻ, chống lặp). Thẻ luôn mang chữ **MÔ PHỎNG · CHƯA GỬI THẬT** ở tiêu đề — không bao giờ ghi “đã gửi”, “đã báo gia đình”.

## 5. Màu và trạng thái mức cảnh báo

Ngưỡng dưới đây là **đề xuất cho mô phỏng học tập, CHƯA ĐO, không phải ngưỡng cảnh báo chính thức**; mốc 1–2 km + đang hướng tới là mốc xét thẻ gia đình. Ngoài 2 km **không** có nghĩa là an toàn.

| Mức | Icon + chữ (hiển thị nguyên văn) | Màu + họa tiết | Điều kiện |
|---|---|---|---|
| Theo dõi | `◐ THEO DÕI — chưa thấy hướng về vùng nguy cơ` | **Vàng nhạt** nền, viền vàng đậm nét đứt | Trên 2 km, hoặc đang đi xa vùng |
| Cảnh báo | `◆ CẢNH BÁO — 1–2 km và đang hướng tới vùng nguy cơ (mô phỏng)` | **Cam** (nền cam nhạt, viền cam đậm nét đứt + gạch chéo nhẹ) | 1–2 km **và** đang hướng tới → xét thẻ gia đình |
| Cảnh báo mạnh | `▲ CẢNH BÁO MẠNH — 500 m–1 km và đang hướng tới (mô phỏng)` | **Đỏ** (nền đỏ nhạt, viền đỏ đậm, gạch chéo) | 500 m–1 km **và** đang hướng tới |
| Dừng lại | `■ DỪNG LẠI — dưới 500 m hoặc đang trong vùng nguy cơ (mô phỏng)` | **Đỏ đậm** (nền đỏ rõ hơn, viền đỏ rất đậm, gạch chéo đậm) | Dưới 500 m hoặc trong vùng, bất kể hướng |
| Chưa đủ dữ liệu | `? CHƯA ĐỦ DỮ LIỆU` (kèm lý do, mục 9) | **Xám** (nền xám nhạt, viền xám nét chấm) | Chưa bật vị trí / GPS cũ / sai số lớn / thiếu hoặc hết hạn dữ liệu vùng |

Quy tắc màu/trạng thái:

- **Cấm xanh an toàn tuyệt đối:** không mức nào dùng xanh lá (và không dùng xanh dương) để ám chỉ “an toàn/ổn”. Mức thấp nhất là **vàng nhạt THEO DÕI**, luôn kèm câu không bảo đảm an toàn. Tỉnh khóa và trạng thái rỗng dùng xám, không xanh.
- **Màu luôn kèm chữ + icon + họa tiết:** đổi mức là đổi cả bốn; không bao giờ chỉ đổi màu nền. Icon khác nhau từng mức (`◐ ◆ ▲ ■ ?`) để phân biệt cả khi in đen trắng/mù màu.
- Chữ trên nền màu phải đạt tương phản ≥ 4.5:1 (mục 8): dùng chữ đậm sẫm trên nền nhạt (vàng/cam/đỏ/xám nhạt), không chữ trắng trên vàng nhạt/cam nhạt.
- **Chống nhấp nháy:** leo mức (gần nguy hiểm hơn) hiện ngay, không trì hoãn; hạ mức phải ra xa hơn ngưỡng vào một đệm (prototype +150 m) và/hoặc xác nhận theo thời gian, để mức không nhảy qua lại ở biên.
- Sai số vị trí lớn hơn khoảng cách tới vùng → giữ mức cao hơn trong hai khả năng + ghi `⚠ vị trí chưa chắc chắn`, không hạ mức.
- Đứng yên hoặc tốc độ quá thấp → hướng ghi `đứng yên / chưa rõ hướng`; không kết luận “đang hướng tới” từ một điểm GPS đơn lẻ.

## 6. Nội dung chữ từng mức + một hành động tiếp theo

Chữ trong bảng là **nguyên văn hiển thị** (chỉ thay số khoảng cách/tên vùng). Mỗi mức đúng **một** hành động tiếp theo.

| Mức | Chữ hiển thị trong panel | ▶ Một hành động tiếp theo |
|---|---|---|
| `? CHƯA ĐỦ DỮ LIỆU` (chưa bật) | “Chưa bật bảo vệ chuyến đi.” | “Bấm **Bật bảo vệ chuyến đi** (GPS thật) hoặc **Mô phỏng di chuyển** để demo; hỏi người lớn nếu đang ở ngoài thật.” |
| `◐ THEO DÕI` | “Đang theo dõi — chưa thấy hướng về vùng nguy cơ. Đây **không phải bảo đảm an toàn tuyệt đối**; ngoài 2 km không có nghĩa là an toàn.” | “Tiếp tục quan sát, chú ý biển báo và hướng dẫn thật của nhà trường/chính quyền.” |
| `◆ CẢNH BÁO` | “CẢNH BÁO HỌC SINH — cách mép vùng nguy cơ mô phỏng khoảng **1,4 km** và đang hướng tới.” | “**Dừng lại, đổi hướng tránh vùng nguy cơ, báo giáo viên/người thân.**” (thẻ gia đình mô phỏng được xét ở mức này) |
| `▲ CẢNH BÁO MẠNH` | “CẢNH BÁO MẠNH — cách mép vùng nguy cơ mô phỏng khoảng **750 m** và đang hướng tới.” | “**Dừng ngay nơi an toàn, không đi tiếp về phía vùng nguy cơ, gọi người thân/giáo viên.**” |
| `■ DỪNG LẠI` | “DỪNG LẠI — dưới 500 m hoặc đang trong vùng nguy cơ mô phỏng.” | “**Dừng nơi an toàn gần nhất, liên hệ người thân/giáo viên.** Không đi xuyên qua vùng nguy cơ.” |
| `? CHƯA ĐỦ DỮ LIỆU` (GPS cũ/sai số lớn/thiếu dữ liệu) | “Chưa đủ dữ liệu mới — **không coi là an toàn**.” + lý do cụ thể (mục 9) | “Dừng nơi an toàn, chờ GPS ổn định, kiểm tra bản tin chính thức/hỏi người lớn.” |

Giọng chữ: câu ngắn, động từ đầu câu, không dọa nạt, không hứa hẹn. Không dùng các cụm cấm ở mục 10 trong bất kỳ mức nào.

## 7. Nút Bật/Tắt bảo vệ và opt-in gia đình mô phỏng

### 7.1 Nút “Bật bảo vệ chuyến đi” / “Tắt”

- **Trạng thái tắt (mặc định):** nút chính `📍 Bật bảo vệ chuyến đi` + dòng nhỏ: *“Chỉ xin vị trí khi bạn bấm. Tính trên máy này, không gửi vị trí liên tục. Chỉ nhắc khi trang đang mở. Tắt bất cứ lúc nào.”* Panel ở xám `? CHƯA ĐỦ DỮ LIỆU — Chưa bật bảo vệ chuyến đi`.
- **Bấm bật → hộp thoại đồng ý trước, xin quyền trình duyệt sau.** Hộp thoại 3 ý: (1) mục đích — xét khoảng cách/hướng tới vùng nguy cơ mô phỏng; (2) tính trên máy, không lưu/gửi vị trí, gia đình chỉ nhận sự kiện opt-in; (3) chỉ nhắc khi trang đang mở, đóng trang/khóa màn hình là không còn nhắc. Nút: **[Đồng ý, bật]** / **[Không bật]**.
- **Trạng thái đang bật:** nút đổi thành `■ Tắt bảo vệ` (bấm là tắt ngay, không hỏi lại), badge `◎ GPS TRÊN MÁY NÀY`, hiện thời gian phiên nếu có giới hạn phiên; tự tắt khi hết phiên và thông báo đã tắt. Không bao giờ hiện “đang bảo vệ” khi GPS đã dừng/đóng trang.
- **GPS bị từ chối/hết giờ/không có GPS:** panel xám `? CHƯA ĐỦ DỮ LIỆU` + lý do (“GPS bị từ chối / hết giờ chờ”), một hành động: “Bật lại quyền vị trí hoặc dùng ◆ Mô phỏng di chuyển.” Không tự lặp xin quyền.
- Nút **Tắt** luôn nhìn thấy khi đang bật (cả GPS thật lẫn mô phỏng); tắt xong panel về xám chưa bật, thẻ gia đình ẩn, badge nguồn vị trí về “chưa bật”.

### 7.2 Opt-in gia đình mô phỏng (toggle + thẻ sự kiện)

```
┌──────────────────────────────────────────────────────────────┐
│ Chia sẻ sự kiện với gia đình (opt-in hai phía)   [ BẬT ○── ] │
│ Chỉ khi BẬT và học sinh ở 1–2 km đang hướng tới vùng nguy    │
│ cơ mô phỏng trở lên mới tạo thẻ sự kiện. Không gửi vị trí    │
│ liên tục, không có bản đồ theo dõi. Tắt bất cứ lúc nào.      │
│ Bản học tập này: thẻ chỉ là MÔ PHỎNG — CHƯA GỬI THẬT.        │
└──────────────────────────────────────────────────────────────┘
```

- **Toggle opt-in** mặc định **TẮT**. Bật toggle → hộp thoại giải thích 4 dòng (ai nhận / gửi gì: dải khoảng cách + tên vùng + thời gian / **không** gửi gì: vị trí trực tiếp, lịch sử, tuyến / cách tắt) + xác nhận riêng phía học sinh; phía người thân xác nhận ở kênh riêng — app không tự coi là đã đồng ý hai phía. Trong bản demo, trạng thái ghi rõ `Opt-in hai phía: ĐÃ BẬT (mô phỏng)`.
- **Điều kiện hiện thẻ (đủ cả ba):** ① opt-in hai phía đang bật; ② mức từ `◆ CẢNH BÁO` trở lên (1–2 km và đang hướng tới, hoặc gần hơn); ③ chưa tạo sự kiện cho mức này trong phiên/cooldown (chống lặp: chỉ tạo khi vào mức hoặc leo mức, không tạo lại liên tục mỗi giây).
- **Chưa opt-in mà tới mức cảnh báo:** hiện thẻ **xem trước mờ**: *“Đây là thẻ gia đình sẽ nhận nếu bật opt-in — hiện CHƯA gửi gì.”* + nút **[Tìm hiểu opt-in]**. Không gửi ngầm, không tự bật toggle.
- **Nội dung thẻ:** tiêu đề `👨‍👩‍👧 THẺ SỰ KIỆN GIA ĐÌNH — MÔ PHỎNG · CHƯA GỬI THẬT`; câu sự kiện chỉ gồm dải khoảng cách + mã/tên vùng + hướng + thời gian + mức; dòng “Chỉ là sự kiện tại thời điểm cảnh báo. Không gửi vị trí liên tục, không có bản đồ theo dõi, không lưu lịch sử tuyến.”; nút **[Đã hiểu]** và **[Tắt chia sẻ sự kiện]** (tắt là toggle về TẮT ngay).
- **Không thu số điện thoại/tài khoản thật** của học sinh hay giám khảo trong bản học tập; không có ô nhập số người thân.
- Leo mức (cảnh báo → mạnh → dừng lại) được tạo thẻ sự kiện leo mức mới; hạ mức/đi xa không tạo thẻ “đã an toàn”.

## 8. Layout mobile-first + desktop, accessibility

### 8.1 Mobile-first (≤640 px, thiết kế trước cho 360×740)

```
┌────────────────────────────┐
│ ⚠️ MÔ PHỎNG HỌC TẬP —      │ banner cố định trên cùng, tối đa 2 dòng,
│ KHÔNG PHẢI CẢNH BÁO THẬT   │ không che nội dung
│ [←] Lạng Sơn  ◆ MÔ PHỎNG   │
│ ┌────────────────────────┐ │
│ │ BẢN ĐỒ OSM (~44dvh)    │ │ vùng nguy cơ + nhãn chữ + vòng 1/2 km
│ │ © OpenStreetMap contrib.│ │ attribution không bị sheet che
│ └────────────────────────┘ │
│ ═══ kéo sheet ═══          │ nấc 1 (mặc định): mức + một hành động
│ ◆ CẢNH BÁO · 1,4 km        │ nấc 2: + khoảng cách/hướng/tốc độ/
│ ▶ Dừng lại, đổi hướng…     │        sai số + nút bảo vệ/mô phỏng
│ [📍 Bật bảo vệ chuyến đi]  │ nấc 3: + thẻ gia đình + danh sách vùng
├────────────────────────────┤
│ [▶ Một hành động] [◆ Mô phỏng]│ thanh hành động dính đáy (safe-area)
└────────────────────────────┘
```

- **Mức cảnh báo + một hành động không bao giờ bị cuộn khuất** (nấc 1 của bottom sheet + thanh hành động dính đáy luôn nhìn thấy).
- Màn chọn tỉnh trên mobile: bản đồ Việt Nam thu gọn (~38dvh, vẫn bấm được 3 tỉnh) + 3 thẻ tỉnh nút lớn xếp dọc + thẻ 31 tỉnh khóa + chú giải.
- Không cuộn ngang ở mọi bề rộng; nút chạm ≥ 48×48 px (thẻ tỉnh và pad hướng 56 px); khoảng cách giữa các nút đủ để không bấm nhầm khi đang di chuyển.

### 8.2 Desktop (≥1024 px; mốc kiểm thêm 768×1024, 1366×768)

- Màn chọn tỉnh: bản đồ Việt Nam bên trái, cột thẻ tỉnh bên phải (wireframe 4.1).
- Màn bản đồ tỉnh: bản đồ ~62% / panel ~38% (panel tối thiểu 340 px, `position: sticky`); trang cuộn, panel dính — mức + một hành động luôn trong tầm mắt. Panel không cuộn độc lập.
- Nội dung tối đa ~1180–1240 px, căn giữa; banner mô phỏng kéo hết bề rộng và dính trên cùng.

### 8.3 Accessibility (bắt buộc)

- **Tương phản ≥ 4.5:1** cho mọi chữ (kể cả chữ trên nền vàng nhạt/cam/đỏ/xám nhạt và chữ nhỏ dòng phụ); chữ lớn/mức cảnh báo ≥ 3:1 và vẫn ưu tiên ≥ 4.5:1.
- **Chữ lớn:** thân chữ ≥ 16 px trên mobile; tiêu đề mức ≥ 20–22 px; một hành động ≥ 18 px đậm. Tôn trọng phóng chữ của hệ điều hành, không khóa zoom.
- **Không chỉ dựa màu:** icon + chữ + họa tiết viền khác nhau từng mức (mục 5); hướng có mũi tên **và** chữ; tỉnh khóa có `▦` + chữ KHÓA.
- Bàn phím đi hết luồng (chọn tỉnh → bật/tắt → mô phỏng → thẻ gia đình); focus nhìn rõ (viền focus ≥ 3 px, không xóa outline).
- `aria-live="polite"` cho panel cảnh báo, **chỉ đọc khi đổi mức**, không đọc mỗi giây cập nhật số liệu. Bản đồ có `aria-label` mô tả; danh sách vùng dạng chữ là bản thay thế đầy đủ cho người không xem được bản đồ.
- `prefers-reduced-motion`: tắt animation/chuyển động không cần thiết; chấm vị trí không nhấp nháy gây chú ý quá mức. Không dùng âm thanh/rung làm kênh cảnh báo duy nhất; nếu có, luôn kèm chữ trên màn hình.

## 9. Trạng thái rỗng / lỗi tile / mất GPS

Mọi trạng thái dưới đây đều giữ banner mô phỏng, attribution (khi có bản đồ nền) và đúng một hành động tiếp theo. Không trạng thái nào được hiện như “an toàn”.

| Trạng thái | Hiển thị | Một hành động |
|---|---|---|
| **Rỗng — chưa chọn tỉnh** | Màn chọn tỉnh (4.1) | “Chọn 1 trong 3 tỉnh đang mở.” |
| **Rỗng — đã vào tỉnh, chưa bật vị trí** | Panel xám `? CHƯA ĐỦ DỮ LIỆU — Chưa bật bảo vệ chuyến đi`; số liệu `— chưa đo được` | “Bấm Bật bảo vệ chuyến đi hoặc Mô phỏng di chuyển.” |
| **Bấm tỉnh khóa** | Hộp giải thích 1 câu, ở nguyên màn chọn tỉnh | “[Đã hiểu] — chọn tỉnh đang mở.” |
| **Lỗi tile / mất mạng / Leaflet không tải** | Thay khung bản đồ bằng **sơ đồ lớp nguy cơ + danh sách vùng dạng chữ** (sắp theo khoảng cách tăng dần; vùng chưa đo được xếp cuối ghi `? chưa đo được`), tiêu đề: “⚠ Bản đồ nền chưa tải được (tile lỗi / mất mạng). Danh sách dưới đây là lớp nguy cơ MÔ PHỎNG dạng chữ — vẫn dùng được. © OpenStreetMap contributors.” Panel cảnh báo giữ nguyên. Nút **[↻ Thử tải lại bản đồ]** (tự thử lại tối đa 1 lần khi mạng trở lại, không vòng lặp tải tile) | “Tiếp tục bằng danh sách vùng; thử tải lại bản đồ khi có mạng.” |
| **Mất GPS / GPS cũ** (không có điểm mới quá ~15–30 s) | Panel xám `? CHƯA ĐỦ DỮ LIỆU — GPS chưa cập nhật`; giữ số liệu cuối kèm thời gian “cập nhật …s trước”, không hiện như số mới | “Dừng nơi an toàn, chờ GPS ổn định / kiểm tra bản tin chính thức.” |
| **Sai số GPS lớn** (>100–200 m) | Panel xám hoặc giữ mức cao hơn + `⚠ sai số lớn (±… m), vị trí chưa chắc chắn`; vòng sai số vẽ đúng kích thước | “Dừng nơi an toàn, hỏi người lớn; không dựa vào khoảng cách này để đi tiếp.” |
| **GPS bị từ chối / hết giờ / máy không có GPS** | Panel xám + lý do cụ thể; không lặp xin quyền tự động | “Bật lại quyền vị trí hoặc dùng ◆ Mô phỏng di chuyển.” |
| **Đứng yên / chưa rõ hướng** | Trường hướng: `đứng yên — chưa rõ hướng`; không lên mức theo hướng | Theo mức khoảng cách hiện tại; nếu trong/dưới 500 m vẫn `■ DỪNG LẠI`. |
| **Dữ liệu vùng thiếu/hết hạn/chưa khóa nguồn** | Xám `? CHƯA ĐỦ DỮ LIỆU — dữ liệu vùng chưa đủ tin`; tắt cảnh báo theo mức và thẻ gia đình | “Xem hướng dẫn chính thức của nhà trường/chính quyền.” |
| **Đóng trang / khóa màn hình** | (Khi mở lại) thông báo phiên bảo vệ đã dừng; không hiện “đang bảo vệ” | “Bấm Bật bảo vệ chuyến đi nếu muốn nhắc lại.” |

Ảnh tĩnh tỉnh (nếu có bản đã duyệt) được hiện kèm ngày ảnh + attribution khi tile lỗi; không có thì bỏ qua — **không dùng ảnh AI thay bản đồ thật**.

## 10. Điều cấm UX (không được xuất hiện ở bất kỳ màn/trạng thái/ảnh chụp nào)

1. **Không chỉ đường xuyên vùng nguy hiểm** — và không chỉ đường nói chung trong bản này: không vẽ tuyến, không mũi tên “đi lối này”, không gợi ý đường vòng qua vùng nguy cơ. Hành động chỉ là dừng / đổi hướng tránh vùng / hỏi người lớn.
2. **Không chữ “an toàn” như kết luận:** cấm “an toàn”, “an toàn tuyệt đối”, “không sao đâu”, “đường an toàn”, “vùng an toàn”, “đã an toàn”, “yên tâm đi tiếp”. Chỉ được dùng trong câu phủ định (“không có nghĩa là an toàn”, “không phải bảo đảm an toàn tuyệt đối”) và cụm “dừng nơi an toàn” trong hành động.
3. **Không chữ “đã báo gia đình thật”:** cấm “đã gửi”, “đã báo gia đình”, “gia đình đã nhận”, “đang theo dõi học sinh”, bản đồ vị trí trực tiếp cho gia đình, lịch sử tuyến. Thẻ luôn ghi **MÔ PHỎNG · CHƯA GỬI THẬT**.
4. **Không xanh an toàn tuyệt đối** (mục 5) và không để màu đứng một mình không kèm icon/chữ.
5. **Không khẳng định cảnh báo thật/chắc chắn:** cấm “cảnh báo thật”, “chắc chắn sạt/ngập”, “GPS chính xác từng mét”, số liệu hiệu quả chưa đo. Luôn có banner mô phỏng + “Hiệu quả CHƯA ĐO”.
6. **Không hứa bảo vệ liên tục:** cấm “đang bảo vệ” khi GPS đã dừng/đóng trang/khóa màn hình; cấm hứa chạy nền.
7. **Không xin vị trí lén:** không xin quyền GPS khi mở trang/chọn tỉnh; không thu số điện thoại thật; không gửi/lưu tọa độ.
8. **Không che/gỡ nhãn bắt buộc:** banner mô phỏng, badge nguồn vị trí (`◆`/`◎`), nhãn MÔ PHỎNG trên vùng và attribution OpenStreetMap không bị che, thu nhỏ tới mức không đọc được, hay tắt trong cài đặt.
9. **Không màn trống/nút chết:** tỉnh khóa, tile lỗi, mất GPS đều có giải thích + một hành động; không để bản đồ trắng, panel trống hay nút bấm không phản hồi.

## 11. Checklist nghiệm thu UX (chưa chạy đủ = CHƯA ĐO)

- [ ] 360×740, 768×1024, 1366×768: banner mô phỏng + mức + một hành động luôn nhìn thấy; không cuộn ngang; attribution OSM không bị che.
- [ ] Chọn tỉnh: 3 tỉnh mở vào được bản đồ OSM chi tiết; 31 tỉnh khóa bấm ra giải thích; bản đồ Việt Nam lỗi vẫn vào được bằng thẻ chữ.
- [ ] Mô phỏng: hướng tới từ xa → `◐ THEO DÕI` (vàng nhạt) → `◆ CẢNH BÁO` (cam) ở 1–2 km + xét thẻ gia đình → `▲ CẢNH BÁO MẠNH` (đỏ) 500 m–1 km → `■ DỪNG LẠI` (đỏ đậm) dưới 500 m/trong vùng; đi xa ở 1,4 km không lên cảnh báo, không thẻ gia đình; đứng yên ghi “chưa rõ hướng”.
- [ ] Bật/Tắt bảo vệ: chưa bấm thì không xin GPS; hộp đồng ý hiện trước quyền trình duyệt; tắt là tắt ngay; từ chối GPS → xám + một hành động, không xin lại tự động.
- [ ] Opt-in: mặc định tắt; chưa opt-in chỉ xem trước mờ ghi CHƯA gửi gì; đã opt-in (mô phỏng) thẻ ghi CHƯA GỬI THẬT; tắt chia sẻ hoạt động ngay; không ô nhập số thật.
- [ ] Tile lỗi giả lập → sơ đồ + danh sách vùng chữ, panel giữ nguyên, tải lại được; mất GPS/sai số lớn → xám, không hạ mức, không chữ an toàn.
- [ ] Grayscale vẫn phân biệt 5 mức bằng icon + chữ + họa tiết; tương phản chữ ≥ 4.5:1; bàn phím đi hết luồng; `aria-live` chỉ đọc khi đổi mức; `prefers-reduced-motion` tắt animation.
- [ ] Rà chữ cấm (mục 10) trên mọi màn và ảnh chụp demo: không “an toàn” kết luận, không “đã báo gia đình”, không chỉ đường xuyên vùng, không xanh an toàn.

---

*Phạm vi chốt 2026-12-23: chỉ phần bản đồ chọn tỉnh → OpenStreetMap chi tiết tỉnh → vùng nguy cơ mô phỏng → GPS hướng/khoảng cách → cảnh báo học sinh theo mức → thẻ gia đình mô phỏng opt-in ở 1–2 km hướng tới. Hiệu quả CHƯA ĐO; ngưỡng và dữ liệu vùng là mô phỏng/đề xuất, chưa phải chuẩn cảnh báo chính thức.*
