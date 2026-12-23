# 07 — NGHIỆM THU / TEST / DEMO GreenMap (phạm vi thu hẹp)

> **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT**
>
> Phạm vi duy nhất: **chọn tỉnh → OpenStreetMap chi tiết của tỉnh → vùng nguy cơ mô phỏng → GPS thật tự nguyện hoặc mô phỏng di chuyển (hướng + khoảng cách tới mép vùng) → cảnh báo học sinh theo mức → ở 1–2 km và đang hướng tới thì thẻ sự kiện gia đình mô phỏng.**
>
> Hiệu quả cảnh báo, báo giả/báo trễ, ngưỡng 1–2 km, hiểu đúng của học sinh/phụ huynh: **CHƯA ĐO**. Vùng nguy cơ là **mô phỏng**, không dùng để quyết định thật. Cảnh báo của chính quyền/nhà trường luôn thắng GreenMap. Không mức nào nghĩa là “an toàn tuyệt đối”.
>
> File này dùng để: (1) giao Google AI Studio dựng/chỉnh bản demo đúng luật, (2) chạy test trước khi trình chiếu, (3) tập demo và trả lời giám khảo. Test mô phỏng đạt **không** chứng minh bảo vệ được học sinh thật.

---

## 0. Luật chuẩn để test (khóa trước khi chạy, không sửa ngưỡng sau khi thấy kết quả)

Khoảng cách `d` đo tới **mép gần nhất** của vùng nguy cơ mô phỏng, không đo tới tâm. Trong vùng: `d = 0`, `insideZone = true`.

**“Đang hướng tới” (vào mức)** phải đủ hai bằng chứng: góc lệch giữa hướng di chuyển và phương vị tới điểm gần nhất của vùng **≤ 45°** **và** khoảng cách đang giảm với tốc độ khép **≥ 0,3 m/s**; heading chỉ tin khi tốc độ **≥ 0,5 m/s**. Thiếu một bằng chứng → “chưa rõ hướng”, không đoán.

| Mức | Điều kiện vào | Học sinh thấy | Thẻ gia đình mô phỏng |
|---|---|---|---|
| 🔵 **Theo dõi** `MONITOR` | `d > 2.000 m`, hoặc đang đi xa rõ ràng | “Chưa thấy dấu hiệu tiến gần vùng mô phỏng theo dữ liệu hiện có. Đây không phải kết luận an toàn tuyệt đối.” | Không |
| 🟡 **Chú ý gần** `CAUTION_CLOSE` | 500 m–2 km nhưng chưa đủ bằng chứng hướng tới (đi ngang/đứng yên/chưa rõ), hoặc đang chờ xác nhận hướng tới ở 1–2 km | Không tiến gần hơn; kiểm tra hướng đi + bản tin chính thức | Không |
| 🟠 **Cảnh báo** `WARN` | **1.000 m < d ≤ 2.000 m và hướng tới đã xác nhận** (liên tục ≥ 5 giây, ≥ 2 nhịp; GPS suy giảm ≥ 3 nhịp) | Dừng tiến về phía vùng, đổi hướng ra xa, báo người thân/giáo viên | **Có — 1 thẻ sự kiện khi vào mức**, nếu opt-in đủ hai phía |
| 🔴 **Cảnh báo mạnh** `STRONG` | **500 m ≤ d ≤ 1.000 m và hướng tới** (vào ngay 1 nhịp) | Dừng lại, quay ra xa, liên hệ người thân/giáo viên | Có khi vào/leo mức, bỏ qua cooldown mức thấp |
| ⛔ **Dừng — quá gần** `DANGER_STOP` | **d < 500 m hoặc trong vùng**, bất kể hướng (vào ngay 1 nhịp) | Dừng nơi an toàn gần nhất ngoài vùng, không đi tiếp vào vùng, liên hệ ngay người thân/giáo viên. Không chỉ đường xuyên vùng | Có ngay, bỏ qua mọi cooldown |
| ⬜ **Chưa đủ dữ liệu** `UNKNOWN_GRAY` | GPS cũ > 30 giây, sai số > 100 m, thiếu vị trí/giờ GPS, dữ liệu vùng quá hạn | Xám, ghi lý do + giờ dữ liệu; nếu đang ở mức cao thì **giữ mức gần nhất**, không tự hạ vì mất GPS | Không thẻ mới (ngoại lệ duy nhất: mất GPS ≥ 60 giây ngay sau `DANGER_STOP` → 1 thẻ “mất GPS sau mức nguy hiểm”) |

**Chất lượng GPS:** tốt = tuổi ≤ 15 giây và sai số ≤ 50 m. Suy giảm = tuổi 16–30 giây hoặc sai số 51–100 m: vẫn cảnh báo học sinh kèm chữ “GPS chưa thật chính xác (±… m)”, nhưng thẻ `WARN` chờ tới khi GPS tốt lại (thẻ chờ gửi bù một lần nếu vẫn ở mức đó; hạ xuống dưới `WARN` thì hủy thẻ chờ). `STRONG`/`DANGER_STOP` không chờ GPS tốt.

**Hysteresis chống nhấp nháy (3 lớp):**
- Đệm khoảng cách khi ra: `WARN` chỉ hạ khi `d > 2.200 m` hoặc đi xa rõ ràng; `STRONG` khi `d > 1.150 m` hoặc đi xa; `DANGER_STOP` khi ra khỏi vùng **và** `d > 650 m` **và** không còn hướng tới.
- Đệm giữ hướng: giữ mức khi góc lệch ≤ 60° và tốc độ khép ≥ 0,1 m/s (lỏng hơn ngưỡng vào 45° / 0,3 m/s).
- Xác nhận thời gian khi hạ mức: điều kiện ra giữ ≥ 10 giây và ≥ 3 nhịp; hạ **từng bậc một**, không nhảy thẳng từ đỏ xuống Theo dõi (trừ `d > 3 km` + đi xa đã xác nhận). Leo mức gần (`STRONG`/`DANGER_STOP`) **ngay**, hysteresis không bao giờ trì hoãn cảnh báo gần.

**Thẻ gia đình mô phỏng:** chỉ sinh **sự kiện** khi vào/leo mức, không phát vị trí liên tục. Điều kiện cứng: **opt-in cả hai phía** (học sinh + gia đình). Nội dung chỉ: nhãn mô phỏng + mức + **dải khoảng cách** (`1–2 km` / `500 m–1 km` / `dưới 500 m`) + tên vùng mô phỏng + giờ sự kiện + việc gia đình cần làm. **Cấm:** tọa độ, địa chỉ, tuyến đường, tốc độ, lịch sử di chuyển, số mét chính xác, link vị trí trực tiếp.
Cooldown nhắc lại cùng mức: `WARN` 15 phút (và không nhắc định kỳ — hết cooldown mà vẫn `WARN` cũng không gửi lại), `STRONG` 10 phút, `DANGER_STOP` 5 phút; nhắc chỉ khi gia đình chưa xác nhận; leo mức luôn bỏ qua cooldown. Vào lại cùng mức trong cooldown: không gửi lại, trừ khi gần hơn thẻ trước ≥ 300 m hoặc mức cao hơn. Không gửi thẻ khi hạ mức, không thẻ “đã an toàn”.

**Nguyên tắc cứng mọi màn hình:** banner “MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT” thường trực, không tắt/thu nhỏ thành chú thích; attribution “© OpenStreetMap contributors” luôn nhìn thấy khi có tile/ảnh OSM; GPS mặc định tắt, chỉ xin quyền khi học sinh bấm bật, tính trên máy, không lưu/gửi tọa độ/tuyến; một hành động tiếp theo duy nhất mỗi mức; màu kèm icon + chữ + viền (đọc được khi mù màu/in đen trắng); cấm chữ “an toàn tuyệt đối”, “chắc chắn sạt”, “cảnh báo sớm chính thức”, “AI dự đoán”, phần trăm khả năng sạt, và mọi chỉ đường xuyên vùng.

> Nếu bản dựng hiện tại dùng luật rút gọn (vd đệm ra +150 m, cooldown 60 giây), biên bản phải ghi rõ **lệch chuẩn làn 3** ở mục nào; không tuyên bố đạt bộ test này cho mục chưa đúng chuẩn.

---

## 1. Cách chạy test và ghi biên bản

- Chạy trên **đúng bản sẽ demo** (ghi phiên bản/commit/ngày giờ đóng băng), trên **máy trình bày + ít nhất 1 điện thoại thật**. Test tuyến mô phỏng là chính; GPS thật chỉ thử tự nguyện trong khu vực an toàn do giáo viên tổ chức, **không bao giờ** cho học sinh tiến vào vùng nguy hiểm thật để test.
- Mỗi test case ghi: ID, kết quả đạt/chưa đạt, ảnh chụp màn hình, người chạy, người kiểm định độc lập (khác người dựng nếu có thể).
- **P0 không bù điểm:** một test P0 trượt = chưa đạt cổng demo cho phần liên quan; sửa rồi chạy lại toàn bộ nhóm bị ảnh hưởng, không chỉ case vừa trượt.
- Thứ tự chạy gợi ý: unit test (mục 3) → test case giao diện/luồng (mục 2) → checklist P0 (mục 4) → diễn tập demo 2 phút + 5 phút (mục 5) → dự phòng tile/mạng lỗi.

---

## 2. Bảng test cases (ID / đầu vào / kết quả mong đợi)

Ký hiệu: `d` = khoảng cách tới mép vùng; “hướng tới” = góc lệch ≤ 45° + tốc độ khép ≥ 0,3 m/s + tốc độ ≥ 0,5 m/s; GPS tốt = tuổi ≤ 15 giây, sai số ≤ 50 m. Mọi case đều phải có banner mô phỏng; case nào thiếu banner coi như trượt thêm P0-01.

### 2.1 Chọn tỉnh và bản đồ OpenStreetMap

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-01 | Mở app lần đầu | Tầng chọn tỉnh hiện 34 tỉnh/thành; **Lạng Sơn, An Giang, Cần Thơ mở được**; **31 tỉnh còn lại khóa** có ghi rõ “chưa mở trong bản mô phỏng” (không bấm vào được, không hiện như tỉnh đã có dữ liệu). Banner mô phỏng hiện. Không hộp xin quyền vị trí. |
| TC-02 | Bấm từng tỉnh mở (3 tỉnh, lần lượt quay lại chọn tỉnh) | Mỗi tỉnh mở bản đồ OSM chi tiết của đúng tỉnh đó (fit khung tỉnh), lớp vùng nguy cơ **mô phỏng** của tỉnh đó, thẻ nguồn/thời gian/bất định của vùng, attribution OSM nhìn thấy. Đổi tỉnh đổi **toàn bộ** vùng/ngưỡng/thẻ nguồn; không sót vùng/cảnh báo tỉnh trước; phiên mô phỏng reset có thông báo. |
| TC-03 | Bấm tỉnh khóa | Không mở bản đồ, không tải dữ liệu tỉnh đó, không báo lỗi trắng màn hình; chỉ thông báo chưa mở. |
| TC-04 | Kéo/zoom bản đồ tỉnh ở mọi mức zoom sẽ demo | Attribution “© OpenStreetMap contributors” luôn nhìn thấy, không bị lớp nguy cơ/banner/nút che; chữ mức đọc được. |
| TC-05 | **Tile lỗi:** chặn tile / tắt mạng rồi mở tỉnh | Không bản đồ trắng: hiện sơ đồ/ảnh tĩnh dự phòng của tỉnh (kèm attribution + ngày dữ liệu) + danh sách vùng nguy cơ dạng chữ vẫn xem được; ghi rõ dữ liệu có thể đã cũ; không sinh thẻ gia đình từ lớp cũ/hết hạn. |
| TC-06 | Mất mạng giữa phiên mô phỏng đang cảnh báo | Chuyển dự phòng như TC-05, giữ banner + mức gần nhất kèm giờ; không hiện mức cũ như dữ liệu mới; không thẻ gia đình mới từ dữ liệu cũ. |
| TC-07 | Bấm vào từng vùng nguy cơ | Thẻ vùng ghi: tên vùng **mô phỏng**, loại nguy cơ, nguồn = mô phỏng, thời gian, bất định cao, “không dùng để quyết định thật”. Không vùng nào trình bày như dữ liệu chính thức. |

### 2.2 Mô phỏng hướng tới: qua 2 km → 1 km → 500 m

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-08 | Điểm mô phỏng ở `d = 2.600 m`, hướng tới, GPS tốt, opt-in đủ hai phía | `MONITOR` Theo dõi; không thẻ gia đình; câu chữ có “không phải kết luận an toàn tuyệt đối”, không chữ “an toàn” đứng một mình. |
| TC-09 | Tiến đều: 2.600 m → 1.800 m (hướng tới, giữ ≥ 5 giây / ≥ 2 nhịp) | Nhịp đầu trong 1–2 km: `CAUTION_CLOSE` “đang xác nhận thêm”; đủ xác nhận: `WARN` Cảnh báo + **đúng 1 thẻ** `ENTER_WARN` dải “1–2 km”; nhịp tiếp theo cùng điều kiện không thẻ lặp. Hành động duy nhất: dừng tiến về phía vùng, đổi hướng ra xa, báo người thân/giáo viên. |
| TC-10 | Tiếp tục tiến: 1.800 m → 900 m hướng tới | `STRONG` Cảnh báo mạnh **ngay** + thẻ `ESCALATE_STRONG` dải “500 m–1 km” dù còn cooldown của `WARN`. |
| TC-11 | Tiếp tục tiến: 900 m → 420 m (hoặc vào trong vùng) | `DANGER_STOP` ngay + thẻ `ENTER_DANGER` dải “dưới 500 m”; hành động dừng nơi an toàn/liên hệ ngay; không tuyến chỉ đường xuyên vùng ở bất kỳ đâu. |
| TC-12 | Biên đúng ngưỡng: `d = 2.000 m` hướng tới đã xác nhận; `d = 1.000 m` hướng tới; `d = 500 m` hướng tới; `d = 500 m` chưa rõ hướng; `d = 499 m` bất kể hướng | Lần lượt: `WARN`; `STRONG`; `STRONG`; `CAUTION_CLOSE`; `DANGER_STOP`. |
| TC-13 | Tiến rất nhanh (tốc độ xe) từ > 2 km vào < 1 km nhanh hơn cửa sổ xác nhận `WARN` | Ghi độ trễ phát hiện thật vào biên bản; nếu cảnh báo chỉ hiện sau khi đã qua 1 km thì ghi **báo trễ**, không sửa ngưỡng sau khi xem kết quả. `STRONG`/`DANGER_STOP` vẫn vào ngay khi đủ điều kiện khoảng cách + hướng. |

### 2.3 Đi xa, đi ngang, đứng yên

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-14 | **Đi xa:** từ `d = 1.500 m` quay đầu đi ra xa (góc lệch 180°, khoảng cách tăng) giữ ≥ 10 giây / ≥ 3 nhịp | Trong lúc chờ hạ, hành động đổi ngay thành “tiếp tục đi ra xa…”; hạ **từng bậc** sau xác nhận; không thẻ gia đình mới; không thẻ/chữ “đã an toàn”. |
| TC-15 | Đang `DANGER_STOP` (`d = 420 m`) quay đầu đi xa, `d` tăng 430 m → 600 m → 700 m | Vẫn `DANGER_STOP` tới khi ra khỏi vùng **và** `d > 650 m` **và** không hướng tới, đủ xác nhận mới hạ 1 bậc; hành động trong lúc đó: “tiếp tục đi ra xa theo đường an toàn đã biết, rồi liên hệ người thân/giáo viên”. |
| TC-16 | **Đi ngang:** `d = 1.800 m`, góc lệch 90°, khoảng cách không giảm | `CAUTION_CLOSE` Chú ý gần; không kết luận hướng tới; **không thẻ gia đình**; không rung cảnh báo. |
| TC-17 | **Đứng yên gần:** `d = 1.500 m`, tốc độ < 0,5 m/s, heading quay ngẫu nhiên | Hướng = chưa rõ (heading lúc đứng yên là nhiễu); `CAUTION_CLOSE`; không thẻ gia đình. |
| TC-18 | Đứng yên **trong vùng** (`insideZone = true`, `d = 0`) | `DANGER_STOP` + hành động liên hệ người lớn/theo bản tin chính thức; không bịa “đang hướng tới”; thẻ gia đình theo luật trong vùng nếu opt-in đủ. |
| TC-19 | Đang `WARN` ở 1.500 m rồi dừng đứng yên | **Giữ `WARN`** (chưa đi xa, chưa ra khỏi đệm 2.200 m); không tự hạ mức vì đứng yên; không thẻ lặp. |

### 2.4 Dao động quanh ngưỡng — hysteresis

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-20 | Đã `WARN`, `d` dao động 1.990 m ↔ 2.010 m hướng tới nhiều nhịp | Giữ `WARN` ổn định, không nhấp nháy Cảnh báo/Theo dõi, không thẻ gia đình lặp. |
| TC-21 | Đã `WARN`, `d` ra 2.100 m vẫn hướng tới (giữ: góc ≤ 60°, khép ≥ 0,1 m/s) rồi ra 2.250 m / đi xa rõ ràng | Ở 2.100 m vẫn giữ `WARN` (trong đệm 2.200 m); chỉ hạ bậc khi vượt 2.200 m hoặc đi xa, đủ xác nhận 10 giây/3 nhịp. |
| TC-22 | Đã `STRONG`, `d` dao động 990 m ↔ 1.100 m hướng tới | Giữ `STRONG` (đệm ra 1.150 m); không nhấp nháy, không thẻ lặp; chỉ hạ khi `d > 1.150 m` hoặc đi xa + xác nhận. |
| TC-23 | Một nhịp GPS nhảy: `d` nhảy 1 km vào gần vùng rồi quay lại nhịp sau | Mẫu nhảy không tạo leo mức/thẻ gia đình; hướng ghi chưa rõ hoặc chờ xác nhận; mức không rung. |

### 2.5 GPS sai số lớn / fix cũ / mất tín hiệu — xám fail-closed

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-24 | **Sai số lớn:** sai số 150 m ở `d = 3.000 m` | `UNKNOWN_GRAY` “Chưa đủ dữ liệu” (không phải Theo dõi xanh); câu “chưa đủ dữ liệu không có nghĩa là an toàn”; vòng sai số + chữ “vị trí ước tính, sai số khoảng ±150 m”; không thẻ gia đình. |
| TC-25 | Sai số suy giảm 80 m (51–100 m), `d = 1.800 m` hướng tới đủ xác nhận | Học sinh vẫn `WARN` kèm “GPS chưa thật chính xác (±80 m)”; thẻ gia đình **chờ**; GPS tốt lại mà vẫn `WARN` → gửi bù 1 thẻ `delayed`; hạ dưới `WARN` trước đó → hủy thẻ chờ. |
| TC-26 | **Fix cũ:** đang tiến tới rồi mẫu GPS dừng cập nhật, tuổi > 30 giây | Chuyển xám “vị trí đã cũ lúc …”; không thẻ gia đình mới từ mẫu cũ; không hiện vị trí cũ như hiện tại. |
| TC-27 | Đang `DANGER_STOP` rồi GPS cũ 45 giây | Xám **giữ mức gần nhất** `DANGER_STOP` kèm giờ, hành động giữ nguyên việc của mức nguy hiểm; không về Theo dõi. Xám kéo dài ≥ 60 giây sau `DANGER_STOP` + opt-in đủ → đúng 1 thẻ “mất GPS sau mức nguy hiểm”. |
| TC-28 | **Mất tín hiệu rồi có lại ở nơi khác** | Lúc mất: xám chưa đủ dữ liệu. Có lại: cần cửa sổ mẫu mới mới kết luận hướng tới; không nối tuyến qua khoảng mất; không thẻ từ dữ liệu cũ. |
| TC-29 | Từ chối quyền vị trí / tắt GPS giữa phiên | Bản đồ tỉnh + lớp nguy cơ vẫn xem được; không xin quyền dồn dập; không cảnh báo dựa trên vị trí cũ; tắt là dừng lấy GPS + dừng mọi thẻ gia đình ngay. |
| TC-30 | Dữ liệu vùng hết hạn/chưa kiểm chứng, tuyến mô phỏng đi thẳng vào vùng | Vùng hiện xám/nét đứt “chưa đủ dữ liệu mới”; không cảnh báo gia đình; không mặc định xanh. |

### 2.6 Thẻ gia đình: chỉ 1–2 km hướng tới, cooldown, opt-in

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-31 | `d = 2.600 m` hướng tới; `d = 1.800 m` đi ngang; `d = 1.800 m` đứng yên (opt-in đủ) | Cả ba: **không thẻ gia đình** (thẻ đầu tiên chỉ sinh khi vào `WARN` 1–2 km hướng tới đã xác nhận). |
| TC-32 | Vào `WARN` 1–2 km hướng tới, opt-in đủ hai phía, GPS tốt | Đúng 1 thẻ mô phỏng: nhãn mô phỏng, dải “1–2 km”, tên vùng mô phỏng, giờ, việc gia đình cần làm; **không tọa độ/tuyến/tốc độ/số mét chính xác/link vị trí**. |
| TC-33 | **Opt-in tắt/thiếu một phía:** học sinh bật, gia đình chưa đồng ý (và ngược lại), tuyến vào `WARN` → `STRONG` | Học sinh vẫn được cảnh báo đủ mức; **không thẻ gia đình** ở mọi mức; giao diện nói rõ gia đình chưa nhận vì chưa đồng ý. Opt-in đủ sau đó khi vẫn ở mức ≥ `WARN` → thẻ chờ gửi bù một lần. |
| TC-34 | Rút đồng thuận giữa phiên (một trong hai phía) | Dừng thẻ gia đình ngay từ thời điểm rút; học sinh tắt phiên được; không “thu hồi” giả tạo thẻ đã hiện. |
| TC-35 | **Cooldown:** đã có thẻ `WARN`, hạ xuống `CAUTION_CLOSE` rồi vào lại `WARN` trong 15 phút ở khoảng cách tương đương | Không thẻ lặp (lý do suppressed-cooldown). Vào lại gần hơn thẻ trước ≥ 300 m hoặc leo `STRONG` → gửi thẻ mới. |
| TC-36 | Ở `STRONG` quá 10 phút: (a) gia đình chưa xác nhận, (b) đã xác nhận | (a) Đúng 1 thẻ nhắc `REMINDER_STRONG`; (b) không nhắc. Tương tự `DANGER_STOP` cooldown 5 phút. `WARN` hết 15 phút mà vẫn `WARN`: không nhắc định kỳ. |
| TC-37 | Hạ mức `STRONG` → `WARN` → `CAUTION_CLOSE` → `MONITOR` | Không thẻ nào khi hạ mức; tuyệt đối không thẻ “đã an toàn”. |
| TC-38 | Kiểm tra rò rỉ sau khi chạy trọn TC-09→TC-11: rà storage, log, lưu lượng mạng, analytics, nội dung thẻ | **0** tọa độ/tuyến/giờ đi-về trong storage/log/mạng/thẻ; chỉ sự kiện đúng mẫu. Một rò rỉ = loại cổng demo phần GPS/gia đình. |

### 2.7 Nhãn mô phỏng mọi màn, chữ an toàn, mobile

| ID | Đầu vào / thao tác | Kết quả mong đợi |
|---|---|---|
| TC-39 | Chụp mọi trạng thái: chọn tỉnh, bản đồ tỉnh, bật GPS/mô phỏng, từng mức cảnh báo, thẻ gia đình, xám, offline/dự phòng, ảnh tĩnh/slide dùng lại | **100%** có banner “MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT” đọc được; màn có OSM có attribution; vùng nguy cơ có nhãn mô phỏng ngay cạnh đối tượng. Thiếu một màn = không trình chiếu màn đó. |
| TC-40 | Rà toàn bộ chữ giao diện + slide + lời demo | Không có: “an toàn tuyệt đối”, “không sao đâu”, “chắc chắn sạt”, “sắp sạt”, “AI dự đoán”, “cảnh báo sớm chính thức”, “bảo vệ 24/7”, “GPS chính xác từng mét”, phần trăm khả năng sạt, chỉ đường xuyên vùng. Mức thấp nhất tên “Theo dõi” kèm câu không-phải-an-toàn-tuyệt-đối. |
| TC-41 | **Mobile không tràn:** điện thoại thật (màn hẹp ~360 px), xoay dọc/ngang, tăng cỡ chữ hệ thống | Không tràn ngang, không chữ/nút chồng nhau; banner + attribution + nút tắt phiên + hành động tiếp theo luôn nhìn thấy không cần cuộn ngang; nút bấm đủ lớn; thẻ gia đình đọc trọn. |
| TC-42 | In đen trắng / mô phỏng mù màu các mức | Phân biệt được mức bằng icon + chữ + viền/họa tiết, không chỉ bằng màu. |
| TC-43 | Đóng trang/khóa màn hình giữa phiên (diễn giải khi demo mô phỏng) | Lời demo/giao diện thừa nhận phiên dừng, **không bảo vệ** khi đóng trang/khóa màn hình/hết pin/mất sóng. Bản dựng còn hiện “đang bảo vệ” khi đã dừng lấy mẫu = trượt P0. |

---

## 3. Unit test gợi ý (haversine / bearing / khoảng cách mép vùng / alert engine)

Chạy bằng test runner sẵn có của bản dựng (Vitest/Jest/`node --test`); hàm thuần, không cần mạng/GPS thật. Số dưới đây tính với bán kính Trái Đất R = 6.371.000 m; dung sai khoảng cách ±2 m, góc ±0,5° (ghi rõ R và dung sai trong biên bản nếu bản dựng dùng R khác).

### 3.1 Haversine (tọa độ kiểm thử mô phỏng, không phải vị trí nguy cơ thật)

| ID | Đầu vào A → B | Kết quả mong đợi |
|---|---|---|
| UT-H1 | (10,0000; 105,0000) → chính nó | 0 m |
| UT-H2 | (10,0000; 105,0000) → (10,0100; 105,0000) (thẳng bắc 0,01° vĩ) | ≈ 1.112 m |
| UT-H3 | (10,0000; 105,0000) → (10,0000; 105,0100) (thẳng đông 0,01° kinh ở vĩ 10°) | ≈ 1.095 m (nhỏ hơn UT-H2 vì kinh tuyến hội tụ) |
| UT-H4 | (10,0000; 105,0000) → (10,0100; 105,0100) (chéo đông bắc) | ≈ 1.561 m |
| UT-H5 | Đảo A↔B của UT-H4 | Bằng UT-H4 (đối xứng) |
| UT-H6 | Đầu vào `null`/NaN/thiếu tọa độ | Trả `null`/lỗi có kiểm soát → tầng trên chuyển xám; không trả 0 m giả (0 m sẽ kích `DANGER_STOP` oan) |

### 3.2 Bearing (phương vị 0–360°, 0° = bắc, tăng theo chiều kim đồng hồ)

| ID | Đầu vào A → B | Kết quả mong đợi |
|---|---|---|
| UT-B1 | (10,0000; 105,0000) → (10,0100; 105,0000) | 0° (bắc) |
| UT-B2 | (10,0000; 105,0000) → (10,0000; 105,0100) | 90° (đông) |
| UT-B3 | (10,0100; 105,0000) → (10,0000; 105,0000) | 180° (nam) |
| UT-B4 | (10,0000; 105,0100) → (10,0000; 105,0000) | 270° (tây) |
| UT-B5 | (10,0000; 105,0000) → (10,0100; 105,0100) | ≈ 44,6° (đông bắc, không đúng 45° vì kinh tuyến hội tụ) |
| UT-B6 | A = B (cùng điểm) | Bearing **không xác định** → trả `null`, tầng trên coi hướng chưa rõ; không trả 0° giả |
| UT-B7 | Góc lệch heading↔bearing: (350°, 10°) và (10°, 350°) | Đều 20° (chênh lệch nhỏ nhất qua mốc 360°), không phải 340° |

### 3.3 Khoảng cách tới mép vùng

| ID | Đầu vào | Kết quả mong đợi |
|---|---|---|
| UT-D1 | Vùng tròn bán kính 300 m, điểm cách tâm 1.800 m | `d = 1.500 m` tới mép (không phải 1.800 m tới tâm), `insideZone = false` |
| UT-D2 | Vùng tròn bán kính 300 m, điểm cách tâm 300 m | `d = 0`, trên mép vùng |
| UT-D3 | Vùng tròn bán kính 300 m, điểm cách tâm 100 m | `d = 0`, `insideZone = true` |
| UT-D4 | Vùng đa giác: điểm ngoài gần cạnh nhất 800 m, cách đỉnh gần nhất 1.200 m | `d = 800 m` (tới cạnh/mép gần nhất, không tới đỉnh/tâm) |
| UT-D5 | Nhiều vùng cùng lúc: vùng A `d = 1.800 m` hướng tới, vùng B `d = 900 m` hướng tới | Mức cao nhất thắng (`STRONG` theo vùng B); thẻ gia đình chỉ sinh cho vùng thắng |

### 3.4 Alert engine (chuỗi nhịp, GPS tốt, opt-in đủ hai phía trừ khi ghi khác)

Dùng đồng hồ giả lập (`nowMs`), nhịp 5 giây, `bearingToZoneDeg = 0`, tốc độ 1,4 m/s trừ khi ghi khác. Mỗi bước kiểm cả `state`, `familyEvent`, hành động tiếp theo và banner.

| ID | Chuỗi đầu vào | Kết quả mong đợi |
|---|---|---|
| UT-A1 | t0: `d=2.600`, heading 0°, khép 1,4 m/s | `MONITOR`, không thẻ |
| UT-A2 | t0+5s: `d=1.800`, heading 10°, khép 1,4 (nhịp hướng tới thứ 2, đủ ≥ 5 giây xác nhận tính cả chuỗi từ ngoài 2 km) | `WARN` + đúng 1 thẻ `ENTER_WARN`, dải “1–2 km”, không tọa độ trong thẻ |
| UT-A3 | t0+10s: `d=1.793`, cùng hướng | Vẫn `WARN`, **không** thẻ lặp |
| UT-A4 | t0+15s: `d=900`, heading 5°, khép 1,4 | `STRONG` ngay + thẻ `ESCALATE_STRONG` (bỏ qua cooldown `WARN`) |
| UT-A5 | t0+20s: `d=420`, heading 5° | `DANGER_STOP` + thẻ `ENTER_DANGER` |
| UT-A6 | t0+25s: `d=430`, heading 180°, khép −1,4 (quay đầu đi xa) | Vẫn `DANGER_STOP` (đệm 650 m), hành động “tiếp tục đi ra xa…”, không thẻ mới |
| UT-A7 | Từ đầu: `d=1.500`, heading 90°, khép 0 (đi ngang) | `CAUTION_CLOSE`, không thẻ |
| UT-A8 | `d=1.500`, tốc độ 0,2 m/s, heading bất kỳ, khép 0 | `CAUTION_CLOSE` (heading không tin khi tốc độ < 0,5 m/s), không thẻ |
| UT-A9 | `d=1.800` hướng tới nhưng `familyOptInFamily=false`, đủ xác nhận | `WARN`, `familyEvent = null`, lý do blocked-opt-in; bật opt-in đủ ở nhịp sau khi vẫn `WARN` → thẻ chờ gửi bù `delayed=true` |
| UT-A10 | Đang `WARN`, dao động `d` 1.990 ↔ 2.010 hướng tới 6 nhịp | Giữ `WARN` mọi nhịp, tổng thẻ `ENTER_WARN` = 1 |
| UT-A11 | Đang `WARN` ở 1.500 m, quay đầu heading 180°, khép −1,4, giữ 15 giây | Hạ từng bậc sau xác nhận 10 giây/3 nhịp; không thẻ khi hạ; không nhảy thẳng xuống `MONITOR` (trừ `d>3.000` + đi xa) |
| UT-A12 | `d=3.000`, sai số 150 m | `UNKNOWN_GRAY`, không thẻ, câu không-phải-an-toàn |
| UT-A13 | Đang `DANGER_STOP`, nhịp sau GPS tuổi 45 giây | `UNKNOWN_GRAY` giữ `DANGER_STOP`; xám ≥ 60 giây + opt-in đủ → đúng 1 thẻ mất-GPS-sau-nguy-hiểm |
| UT-A14 | Vào lại `WARN` trong 15 phút sau thẻ trước, `d` tương đương thẻ trước | Không thẻ (cooldown); `d` gần hơn thẻ trước ≥ 300 m → có thẻ; leo `STRONG` → có thẻ |
| UT-A15 | Ở `STRONG` > 10 phút, `familyAcknowledged=false` / `=true` | Chưa xác nhận: đúng 1 `REMINDER_STRONG`; đã xác nhận: không nhắc |
| UT-A16 | `insideZone=true`, `d=0`, tốc độ 0 | `DANGER_STOP` ngay + thẻ nếu opt-in đủ; hành động không chỉ đường xuyên vùng |

**Cổng unit:** UT-H/B/D/A đạt 100% trên bản đóng băng; một case thẻ gia đình/opt-in/xám sai = chưa đạt, không tính trung bình.

---

## 4. Checklist P0 chặn demo (trượt một mục = ẩn/dừng phần liên quan, không bù điểm)

- [ ] **P0-01 Banner:** mọi màn hình/ảnh/slide có “MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT” đọc được, không tắt được. Thiếu → không trình chiếu màn đó.
- [ ] **P0-02 Attribution:** mọi màn/ảnh có tile hoặc ảnh OSM đều hiện “© OpenStreetMap contributors”, không bị che ở mọi zoom demo, kể cả mobile và ảnh dự phòng. Thiếu → không trình chiếu bản đó.
- [ ] **P0-03 Không dữ liệu thật:** demo không GPS thật của học sinh/giám khảo, không số điện thoại/tài khoản gia đình thật, không gửi tin thật; chỉ tuyến mô phỏng + thẻ gia đình mô phỏng trên cùng màn hình.
- [ ] **P0-04 GPS mặc định tắt:** mở app không xin quyền vị trí; xem bản đồ không cần GPS/đăng nhập; chỉ bấm bật mới xin; từ chối vẫn xem được bản đồ; tắt được một thao tác, tắt là dừng GPS + dừng thẻ.
- [ ] **P0-05 Không lưu/gửi vị trí:** tính trên máy; TC-38 rà storage/log/mạng/analytics/thẻ = 0 tọa độ/tuyến/giờ đi-về. Có rò rỉ → dừng ngay phần GPS/gia đình.
- [ ] **P0-06 Opt-in hai phía:** thiếu/rút một phía → không thẻ gia đình (TC-33, TC-34); không ép bật GPS như điều kiện học/điểm danh.
- [ ] **P0-07 Thẻ gia đình tối thiểu:** chỉ sự kiện + dải khoảng cách + tên vùng mô phỏng + giờ; không tọa độ/tuyến/tốc độ/lịch sử/link vị trí; không thẻ khi hạ mức/“đã an toàn”.
- [ ] **P0-08 Luật mức đúng chuẩn:** TC-08→TC-23 đạt; thẻ đầu tiên chỉ ở 1–2 km hướng tới đã xác nhận; `STRONG`/`DANGER_STOP` vào ngay; hysteresis không nhấp nháy/không thẻ lặp.
- [ ] **P0-09 Fail-closed:** GPS cũ/sai số lớn/mất tín hiệu/vùng hết hạn → xám giữ mức gần nhất, không xanh, không thẻ mới từ dữ liệu hỏng (TC-24→TC-30).
- [ ] **P0-10 Chữ an toàn:** không “an toàn tuyệt đối/chắc chắn sạt/cảnh báo sớm chính thức/bảo vệ 24/7/chỉ đường xuyên vùng” ở giao diện, slide, lời nói (TC-40); nói rõ đóng trang/khóa màn hình là không bảo vệ.
- [ ] **P0-11 Vùng mô phỏng ghi nhãn:** mọi vùng có nguồn = mô phỏng/thời gian/bất định/“không dùng để quyết định thật”; ranh giới tỉnh chưa khóa thì ghi khung mô phỏng — CHƯA KIỂM CHỨNG, không gọi chính thức.
- [ ] **P0-12 Tile đúng chính sách + dự phòng:** không tải hàng loạt/prefetch/offline từ `tile.openstreetmap.org`; tile lỗi/mất mạng chuyển sơ đồ/ảnh tĩnh + danh sách vùng trong ≤ 10 giây, không sửa code tại chỗ khi trình bày.
- [ ] **P0-13 Mobile trình bày được:** TC-41/TC-42 đạt trên điện thoại thật sẽ dùng; banner/attribution/nút tắt/hành động không bị tràn/che.
- [ ] **P0-14 Lời demo khớp nhãn:** nói rõ hiệu quả CHƯA ĐO, ngưỡng là đề xuất mô phỏng, chưa pilot học sinh thật; không hứa offline/bảo vệ nền khi chưa kiểm chứng.

**Điều kiện dừng ngay khi demo:** rò vị trí; thẻ khi thiếu/rút opt-in; gia đình xem được vị trí; khẳng định cảnh báo thật/an toàn tuyệt đối; thiếu banner/attribution; tile trái chính sách; hiện “đang bảo vệ” khi GPS đã dừng. Câu nói an toàn: “Phần này chưa qua cổng an toàn nên đội giữ ở mô phỏng ghi nhãn; cảnh báo chính quyền/nhà trường luôn là kênh chính thức.”

---

## 5. Kịch bản demo

Chuẩn bị trước: bản đóng băng đã qua mục 2–4; tuyến mô phỏng dựng sẵn đi qua 2.600 m → 1.800 m → 900 m → 420 m rồi quay đầu; opt-in mô phỏng bật sẵn hai phía (nói rõ là mô phỏng); ảnh tĩnh dự phòng + slide luật cảnh báo mở sẵn ở tab kề; không nhập số thật, không bật GPS thật của người xem. Lỗi trình bày quá 10 giây → chuyển dự phòng, không sửa code tại chỗ.

### 5.1 Demo 2 phút (bản rút gọn khi bị cắt giờ)

| Thời gian | Thao tác | Lời nói |
|---|---|---|
| 0:00–0:20 | Mở tầng chọn tỉnh, chỉ banner + 3 tỉnh mở/31 khóa | “Đây là **mô phỏng học tập, không phải cảnh báo thật**. GreenMap thu hẹp chỉ làm một phần: chọn tỉnh, xem bản đồ chi tiết của tỉnh, và xét hướng đi so với vùng nguy cơ **mô phỏng**. Ba tỉnh mở là Lạng Sơn, An Giang, Cần Thơ; 31 tỉnh còn lại khóa, đội không giả vờ đã có dữ liệu.” |
| 0:20–0:45 | Bấm một tỉnh, chỉ bản đồ OSM + attribution + vùng mô phỏng + thẻ nguồn | “Bấm tỉnh mở bản đồ OpenStreetMap chi tiết, attribution luôn hiện. Lớp màu là vùng nguy cơ mô phỏng, ghi rõ nguồn mô phỏng và bất định — chưa phải dữ liệu chính thức, không dùng để quyết định thật.” |
| 0:45–1:20 | Chạy mô phỏng di chuyển: 2.600 m → 1.800 m hướng tới | “Điểm mô phỏng đang tiến về phía vùng. Ngoài 2 km là Theo dõi — không phải an toàn tuyệt đối. Vào 1–2 km **và đang hướng tới**, đủ xác nhận hướng, hệ thống cảnh báo học sinh dừng tiến về phía vùng, đổi hướng và báo người thân/giáo viên; đồng thời sinh **một thẻ sự kiện gia đình mô phỏng** — chỉ dải khoảng cách 1–2 km, không tọa độ, không theo dõi liên tục, và chỉ khi cả hai phía đồng ý.” |
| 1:20–1:45 | Tiến tiếp 900 m → 420 m, rồi quay đầu đi xa | “500 m đến 1 km hướng tới là cảnh báo mạnh; dưới 500 m hoặc trong vùng là dừng lại, liên hệ người thân/giáo viên — GreenMap không chỉ đường xuyên vùng. Quay đầu đi xa thì mức hạ từng bậc, không gửi thẻ ‘đã an toàn’.” |
| 1:45–2:00 | Chỉ banner lần nữa, dừng ở màn thẻ gia đình | “Toàn bộ ngưỡng là đề xuất mô phỏng, hiệu quả **chưa đo** với học sinh thật. Giá trị của bản này là luật minh bạch và hàng rào riêng tư để kiểm chứng tiếp, không phải hệ cảnh báo đang vận hành.” |

### 5.2 Demo 5 phút (bản đầy đủ)

| Thời gian | Thao tác | Lời nói |
|---|---|---|
| 0:00–0:40 | Tầng chọn tỉnh; bấm thử 1 tỉnh khóa rồi 1 tỉnh mở | Như 2 phút, thêm: “Tỉnh khóa bấm vào chỉ báo chưa mở — đội thà khóa rõ ràng còn hơn hiện dữ liệu chưa kiểm chứng. Đổi tỉnh là đổi toàn bộ vùng và thẻ nguồn, không sót dữ liệu tỉnh trước.” |
| 0:40–1:20 | Bản đồ tỉnh: zoom/kéo, bấm vùng nguy cơ, chỉ attribution + thẻ nguồn | “Bản đồ chi tiết dùng OpenStreetMap miễn phí, attribution luôn nhìn thấy. Vùng nguy cơ mô phỏng có nguồn, thời gian, bất định ngay trên thẻ. Muốn dùng thật phải khóa nguồn với chính quyền/PCTT địa phương và người duyệt — bước đó chưa làm, nên hôm nay mọi cảnh báo đều là mô phỏng.” |
| 1:20–2:00 | Chỉ nút bật GPS (không bấm xin quyền thật của giám khảo) + nút mô phỏng di chuyển; chỉ công tắc opt-in hai phía | “GPS mặc định tắt. Học sinh tự nguyện bấm bật thì vị trí, hướng, tốc độ tính **trên máy**, không lưu, không gửi tuyến đi. Gia đình chỉ nhận sự kiện tại thời điểm cảnh báo khi cả hai phía đồng ý, rút đồng ý là dừng ngay. Trong demo đội dùng tuyến mô phỏng, không lấy vị trí thật của ai.” |
| 2:00–3:00 | Chạy tuyến hướng tới: 2.600 → 1.800 → 900 → 420 m; dừng 3 giây ở mỗi mức | Nói từng mức như demo 2 phút, nhấn mạnh hai bằng chứng hướng tới: “Hướng tới phải đủ hai bằng chứng: mặt hướng về vùng trong 45 độ **và** khoảng cách thật sự đang giảm. Chỉ gần mà đi ngang hoặc đứng yên thì là Chú ý gần, **không** gửi gia đình — tránh báo oan.” Chỉ thẻ gia đình ở `WARN` và thẻ leo mức ở `STRONG`/`DANGER_STOP`. |
| 3:00–3:40 | Quay đầu đi xa; cho điểm dao động quanh 2 km vài nhịp | “Đi xa thì hạ từng bậc sau xác nhận, không nhảy từ đỏ xuống xanh, không thẻ ‘đã an toàn’. Dao động quanh mốc 2 km không làm màn hình nhấp nháy hay gửi thẻ lặp nhờ đệm hysteresis — vào 2.000 m, ra phải hơn 2.200 m hoặc đi xa rõ ràng.” |
| 3:40–4:20 | Bật giả lập GPS sai số lớn / fix cũ (hoặc slide xám nếu bản dựng chưa có nút giả lập) | “GPS cũ, sai số lớn hoặc mất tín hiệu thì màn hình chuyển **xám ‘Chưa đủ dữ liệu’**, giữ mức gần nhất, không tự kết luận an toàn và không gửi gia đình từ dữ liệu hỏng. Đóng trang hay khóa màn hình là phiên dừng — đội không hứa bảo vệ 24/7.” |
| 4:20–4:45 | Tắt opt-in một phía, chạy lại đoạn vào 1–2 km hướng tới | “Tắt đồng ý của một phía: học sinh vẫn được cảnh báo trên máy, nhưng **không thẻ gia đình nào** được sinh. Riêng tư là cổng cứng, không phải tính năng phụ.” |
| 4:45–5:00 | Về màn chọn tỉnh/banner, kết | “Tóm lại: chọn tỉnh → bản đồ OSM chi tiết → vùng mô phỏng → xét khoảng cách và hướng → cảnh báo theo mức, gia đình chỉ nhận sự kiện mô phỏng ở 1–2 km hướng tới khi đủ đồng ý. Hiệu quả thật **chưa đo**; bước tiếp theo là pilot khép kín với người lớn tự nguyện và khóa nguồn dữ liệu, trước khi nghĩ tới học sinh thật.” |

### 5.3 Câu trả lời giám khảo khó

**“Dữ liệu vùng nguy cơ có thật chưa?”**
“Chưa. Vùng trong bản này là mô phỏng, ghi rõ nguồn mô phỏng, thời gian và bất định ngay trên thẻ vùng, banner mô phỏng thường trực. Muốn cảnh báo thật phải khóa nguồn với văn bản/dữ liệu chính quyền–PCTT địa phương, quyền sử dụng và người duyệt địa phương, vùng hết hạn thì tự chuyển xám. Đội không dùng polygon vẽ tay để nuôi cảnh báo thật.”

**“Báo giả thì sao? 2 km là cả khu dân cư.”**
“Đúng là rủi ro lớn nhất, và đội chưa đo nên không tuyên bố tỉ lệ báo giả. Ngưỡng 1–2 km là đề xuất để thử, không phải chuẩn an toàn: đi bộ có thể báo sớm, xe nhanh có thể báo trễ. Luật đã giảm báo oan bằng hai bằng chứng hướng tới, xác nhận theo thời gian, hysteresis và cooldown; đi ngang/đứng yên gần vùng không gửi gia đình. Trước pilot phải đo tuyến âm tính/dương tính với người lớn tự nguyện và chốt lại ngưỡng theo địa hình, tốc độ, mật độ dân cư.”

**“Riêng tư học sinh thế nào? Có theo dõi con tôi không?”**
“Không theo dõi liên tục. GPS mặc định tắt, học sinh tự nguyện bật từng phiên, tính trên máy, không lưu/gửi tọa độ hay tuyến. Gia đình chỉ nhận **sự kiện** tại thời điểm cảnh báo — dải khoảng cách, tên vùng mô phỏng, giờ — không tọa độ, không vị trí trực tiếp, không lịch sử, và chỉ khi cả học sinh lẫn gia đình đồng ý; một phía rút là dừng. Demo hôm nay không lấy GPS thật, không số thật, không gửi tin thật.”

**“Khác gì Google Maps?”**
“Google Maps mạnh về bản đồ và chỉ đường; GreenMap không cạnh tranh chỉ đường và cố ý **không** chỉ đường xuyên vùng nguy cơ. Phần khác là lớp học tập quanh trường/địa phương: chọn tỉnh → bản đồ chi tiết → vùng nguy cơ có nguồn/bất định → luật cảnh báo theo khoảng cách **và hướng di chuyển** với một hành động tiếp theo, fail-closed khi GPS hỏng, và sự kiện gia đình tối thiểu không kèm vị trí. Bản đồ nền đội dùng OpenStreetMap miễn phí có attribution, không tự vẽ lại bản đồ.”

**“Ngoài 2 km là an toàn à?”**
“Không. Mức ngoài 2 km tên là Theo dõi, chữ kèm ghi rõ không phải kết luận an toàn tuyệt đối. Sạt lở/ngập có thể xảy ra ngoài vùng mô phỏng; cảnh báo chính quyền/nhà trường luôn thắng GreenMap.”

**“GPS trong hẻm núi/mưa lớn sai thì sao?”**
“Sai số lớn hơn 100 m hoặc fix cũ hơn 30 giây thì chuyển xám ‘Chưa đủ dữ liệu’, giữ mức gần nhất, không gửi gia đình từ dữ liệu hỏng. Sai số 51–100 m vẫn cảnh báo học sinh kèm chữ chưa thật chính xác, thẻ gia đình chờ GPS tốt lại. Tỉ lệ sai số thực địa từng máy/khu vực đội chưa đo.”

**“Đã thử với học sinh thật chưa? Hiệu quả bao nhiêu phần trăm?”**
“Chưa thử học sinh thật, hiệu quả chưa đo, đội không đưa phần trăm. Thứ tự cổng của đội: prototype mô phỏng đạt test luật và riêng tư → pilot khép kín người lớn tự nguyện đo báo giả/báo trễ/hiểu đúng → chỉ khi đạt mới xét học sinh + gia đình thật với đồng thuận nhà trường/phụ huynh và dữ liệu vùng đã khóa nguồn.”

**“Mất mạng / tile lỗi thì bản đồ trắng à?”**
“Không. Tile lỗi hoặc mất mạng thì chuyển sơ đồ/ảnh tĩnh dự phòng kèm attribution, ngày dữ liệu và danh sách vùng dạng chữ; dữ liệu cũ không nuôi thẻ gia đình. Đội không tải offline trái chính sách tile OpenStreetMap; offline thật cần nhà cung cấp cho phép hoặc tự dựng tile — phần đó chưa kiểm chứng nên đội không hứa.”

**“Đóng app/khóa màn hình còn bảo vệ không?”**
“Không. Bản web chỉ xét khi phiên đang mở và GPS còn mới; đóng trang, khóa màn hình, hết pin, mất sóng là không bảo vệ, giao diện và lời demo nói rõ điều này, không hứa 24/7.”

---

## 6. Tiêu chí đạt: prototype mô phỏng vs pilot thật (ba cổng, không nhảy cổng)

### Cổng A — Prototype mô phỏng demo học tập (mục tiêu hiện tại)

Đạt khi **tất cả** đúng trên bản đóng băng sẽ demo:
- Unit test mục 3 đạt 100%; test case TC-01→TC-43 đạt, riêng nhóm P0 (TC-05/06 dự phòng, TC-09→TC-11 leo mức + thẻ, TC-16/17 không thẻ khi ngang/đứng yên, TC-20 hysteresis, TC-24/26/27 xám, TC-31→TC-38 thẻ/opt-in/cooldown/rò rỉ, TC-39/40 nhãn/chữ, TC-41 mobile) đạt 100%, không tính trung bình.
- Checklist P0 mục 4 tích đủ; 0 GPS thật, 0 tin gia đình thật, 0 tọa độ/tuyến trong storage/log/mạng/thẻ.
- Banner + attribution hiện ở 100% màn hình/ảnh/slide kiểm tra.
- Diễn tập demo 2 phút và 5 phút trọn vẹn trên máy trình bày + điện thoại; dự phòng tile/mạng lỗi chuyển trong ≤ 10 giây.

Qua cổng A chỉ được nói: “Đội demo **mô phỏng** luồng chọn tỉnh → bản đồ chi tiết → xét hướng/khoảng cách → cảnh báo học sinh và sự kiện gia đình trên tuyến dựng sẵn.” Không nói đã bảo vệ học sinh thật, không nâng nhãn bằng lời nói.

### Cổng B — Pilot kỹ thuật khép kín, người lớn tự nguyện (sau chung kết, CHƯA ĐO)

Ngưỡng **đề xuất khóa trước** cùng người duyệt địa phương/người chịu trách nhiệm an toàn; cỡ mẫu nhỏ chỉ chứng minh khả thi, không chứng minh an toàn đại trà:
- ≥ 30 tuyến kiểm soát tách đi tới/đi xa/đứng yên/đi ngang, có tuyến âm tính đủ để thấy báo giả; ghi từng tuyến, không chỉ tỉ lệ gộp; đi bộ/xe đạp/xe máy tách riêng.
- Sự kiện gia đình giả trên tuyến âm tính: **0**; một sự kiện giả chạm riêng tư/opt-in là dừng pilot.
- Tuyến dương tính đi bộ: cảnh báo học sinh trước mốc 1 km ở ≥ 90% tuyến GPS đủ điều kiện; tuyến trượt ghi nguyên nhân (sai số/mất mẫu/cửa sổ hướng).
- Độ trễ đủ-điều-kiện → hiện cảnh báo: trung vị ≤ 5 giây, trường hợp xấu nhất ghi riêng; trễ do cửa sổ hướng và do gửi tin ghi tách.
- Hiểu đúng ≥ 90% trả lời đúng cả 5 ý (mô phỏng ≠ cảnh báo thật; không cảnh báo ≠ an toàn tuyệt đối; gia đình nhận sự kiện ≠ xem vị trí; tắt/rút được; bản tin chính thức thắng); hiểu lầm nguy hiểm ≤ 5%, từng trường hợp sửa hiểu ngay.
- 0 rò tọa độ/tuyến, 0 gửi khi thiếu/rút opt-in, 0 tin chứa tọa độ/link vị trí; pin/mất sóng/máy yếu ghi số đo, chưa có số ghi CHƯA ĐO.

### Cổng C — Học sinh + gia đình thật (chưa mở, CHƯA ĐẠT)

Chỉ xét khi cổng B đạt **và** có đủ: dữ liệu vùng nguy cơ đã khóa nguồn + người duyệt địa phương từng vùng; đồng thuận phụ huynh/học sinh tách phạm vi theo quy định nhà trường; người lớn chịu trách nhiệm sự cố + kill switch đã diễn tập; đánh giá rò rỉ qua tile/log nhà cung cấp; kế hoạch khi báo giả hàng loạt; văn bản giới hạn “không thay cảnh báo chính thức”. Thiếu một mục → giữ ở mô phỏng/pilot người lớn. Hiệu quả giảm rủi ro thật vẫn CHƯA ĐO cho tới khi có thiết kế đo đạo đức; không lấy số thẻ đã gửi làm bằng chứng đã cứu người.

---

## 7. Thứ tự cắt khi trễ (cắt từ trên xuống, giữ khóa lõi)

Nguyên tắc: cắt tính năng phụ trước, **không cắt** banner/attribution/opt-in/fail-closed/chữ an toàn. Demo phụ không được hại khóa lõi (Sync/live, thử game, khóa số, tập thuyết trình).

1. **Cắt đầu tiên:** GPS thật trong demo (giữ mô phỏng di chuyển) — an toàn hơn và không phụ thuộc quyền vị trí/sóng tại hội trường.
2. Cắt demo trực tiếp phần xám/tile lỗi bằng thao tác thật → thay bằng 1 slide/ảnh chụp trạng thái xám + dự phòng đã test.
3. Cắt demo đổi đủ 3 tỉnh → demo 1 tỉnh trọn luồng, 2 tỉnh còn lại chỉ chỉ trên tầng chọn tỉnh (vẫn phải qua TC-02 trước đó).
4. Rút demo 5 phút xuống bản 2 phút; giữ đủ: banner/mô phỏng, 1–2 km hướng tới + thẻ gia đình, dưới 500 m dừng, chưa đo.
5. Cắt tương tác thẻ gia đình trực tiếp → ảnh chụp thẻ mô phỏng đã qua TC-32/TC-38, nói rõ opt-in/cooldown bằng lời.
6. **Cắt cuối cùng của phần này:** toàn bộ demo GPS/gia đình trực tiếp → 1 slide hướng phát triển ghi rõ **ĐÃ CÓ / MÔ PHỎNG / CHƯA ĐO**, giữ bản đồ chọn tỉnh → OSM + vùng mô phỏng nếu phần đó qua P0.
7. Nếu cả bản đồ tỉnh trượt P0 (thiếu attribution, tile trắng không dự phòng, vùng không nhãn mô phỏng): không trình chiếu màn hình đó; dùng slide chữ + sơ đồ tĩnh đã duyệt.

Không bao giờ cắt để kịp giờ: banner mô phỏng, attribution OSM, nhãn vùng mô phỏng, câu “hiệu quả chưa đo”, hàng rào opt-in/không tọa độ trong thẻ.

---

## 8. Mẫu biên bản nghiệm thu (điền trước khi tuyên bố đạt)

```text
Bản dựng / phiên bản / ngày giờ đóng băng:
Máy trình bày + điện thoại đã test:
Cổng xét: A mô phỏng / B pilot người lớn / C học sinh+gia đình thật
Ngưỡng đã khóa trước (2 km / 1 km / 500 m / hướng 45°+0,3 m/s / GPS cũ 30 s / sai số 100 m / cooldown 15-10-5 phút):
Lệch chuẩn làn 3 nếu có (đệm/cooldown rút gọn…):
Unit test UT-H/B/D/A: đạt …/… (case trượt: …)
Test case TC-01→TC-43: đạt …/43 (case trượt + ảnh chụp: …)
Độ trễ TC-13 (tốc độ nhanh): …
Rà rò rỉ TC-38: storage / log / mạng / analytics / thẻ — 0 hay có:
Opt-in hai phía + rút đồng thuận + tắt phiên: đạt/chưa đạt
Banner + attribution 100% màn/ảnh/slide: đạt/chưa đạt
Tile lỗi/offline dự phòng ≤ 10 giây đã diễn tập: đạt/chưa đạt
Mobile không tràn + đen trắng/mù màu: đạt/chưa đạt
Demo 2 phút / 5 phút diễn tập trọn: đạt/chưa đạt
Hiểu đúng người xem (nếu đã đo): số đếm, tỉ lệ; chưa đo ghi CHƯA ĐO
Quyết định: demo mô phỏng / rút ảnh tĩnh+slide / cắt GPS-gia đình / mở pilot người lớn
Người chạy test / người kiểm định độc lập / người chịu trách nhiệm dừng:
Nợ còn lại + cổng mở lại từng nợ:
```

**Kết luận:** bản demo chỉ an toàn để trình bày ở đúng cổng A — mô phỏng ghi nhãn, tuyến dựng sẵn, thẻ gia đình mô phỏng không tọa độ, banner thường trực, attribution không bị che, fail-closed khi GPS/dữ liệu hỏng. Qua test mô phỏng chứng minh luật chạy đúng trên tuyến dựng sẵn; hiệu quả thật vẫn **CHƯA ĐO**.
