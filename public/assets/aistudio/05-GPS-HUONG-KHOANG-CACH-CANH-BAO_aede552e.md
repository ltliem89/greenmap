# GreenMap — 05. GPS / Hướng di chuyển / Khoảng cách / Cảnh báo

> **Dành cho Google AI Studio:** triển khai đúng đặc tả này cho phần GPS + luật cảnh báo của GreenMap (bản đồ tỉnh chọn ở tầng 0 → OpenStreetMap chi tiết tỉnh ở tầng 1 → lớp vùng nguy cơ → GPS học sinh xét hướng/khoảng cách → cảnh báo theo mức). Không tự thêm tính năng ngoài phạm vi, không đổi ngưỡng mà không ghi vào `ALERT_CONFIG`.
>
> **Banner bắt buộc, thường trực trên mọi màn hình có mức cảnh báo, không tắt được:**
> ## MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT
>
> Hiệu quả cảnh báo **CHƯA ĐO** trên học sinh thật. Mọi ngưỡng trong file này là **đề xuất thử nghiệm/mô phỏng**, không phải chuẩn an toàn, không phải ngưỡng chính thức. Vùng nguy cơ hiện tại là dữ liệu **MÔ PHỎNG**. Cảnh báo/hướng dẫn của chính quyền và nhà trường luôn thắng GreenMap.

---

## 1. Nguyên tắc bất biến (không gỡ khi ghép code)

1. **GPS mặc định tắt.** Chỉ gọi `navigator.geolocation.watchPosition(...)` trong handler của nút **“Bật bảo vệ chuyến đi”** do học sinh tự nguyện bấm. Không gọi khi mở trang, chọn tỉnh, xem bản đồ, hay khi bấm mô phỏng.
2. **Tắt là dừng thật:** bấm “Tắt” → `clearWatch(watchId)`, dừng timer mô phỏng/watchdog, xóa toàn bộ trạng thái trong RAM (mẫu trước, điểm neo heading, khoảng cách trước, streak, mức hiện tại), trạng thái về `OFF`. Không giữ lịch sử quỹ đạo.
3. **Tính trên máy, không lưu, không gửi vị trí:** tọa độ/heading/tốc độ chỉ nằm trong biến RAM của trang. Cấm `localStorage`/`sessionStorage`/IndexedDB cho vị trí, cấm gửi tọa độ/tuyến/giờ đi–về lên server, cấm gắn tọa độ vào thẻ gia đình, cấm analytics chứa vị trí.
4. **Gia đình chỉ nhận sự kiện opt-in hai phía:** chỉ khi học sinh đã bật bảo vệ **và** gia đình đã đồng ý trước. Nội dung chỉ gồm mức + dải khoảng cách + tên vùng (mô phỏng) + thời gian sự kiện. Không tọa độ, không vị trí trực tiếp, không lịch sử di chuyển, không theo dõi liên tục. Trong bản demo/thi, thẻ gia đình là **mô phỏng, không gửi đi đâu** và phải ghi rõ như vậy — không nói dối là đã gửi.
5. **Fail-closed khi dữ liệu kém:** sai số GPS lớn / fix cũ / mất tín hiệu / thiếu dữ liệu vùng → xám **CHƯA ĐỦ DỮ LIỆU**, giữ mức gần nhất nếu đang cao, **không bao giờ** rơi về xanh “an toàn”. Không có trạng thái “an toàn tuyệt đối” trong toàn bộ sản phẩm; mức thấp nhất tên là **Theo dõi**.
6. **Không chỉ đường xuyên vùng nguy cơ** ở bất kỳ mức nào; không tự chọn tuyến sơ tán. Dưới 500 m / trong vùng: dừng nơi an toàn, liên hệ người thân/giáo viên.
7. **Một hành động tiếp theo duy nhất mỗi mức** (mục 7). Màu không đứng một mình: mọi mức kèm icon + chữ + viền khác nhau (đọc được khi mù màu/in đen trắng).
8. **Mô phỏng dùng chung một alert engine với GPS thật** (mục 9): điểm mô phỏng phát mẫu cùng định dạng, đi qua đúng `processSample()`, để demo kiểm chứng được chính logic sẽ chạy với GPS thật. Mọi cảnh báo sinh từ mô phỏng gắn nhãn **MÔ PHỎNG**.
9. **Web đóng trang/khóa màn hình là không bảo vệ** (trình duyệt có thể dừng `watchPosition`): giao diện phải nói rõ, không hiện “đang bảo vệ” khi GPS đã dừng.

---

## 2. Kiến trúc đường ống

```text
[Nút "Bật bảo vệ chuyến đi"] ──► watchPosition ──► mẫu GPS thật ──┐
                                                                    ├─► processSample(sample)
[Nút "Mô phỏng di chuyển"] ────► SimMover tick ──► mẫu mô phỏng ──┘        │
                                                                           ▼
   lọc mẫu (hợp lệ / nhảy vị trí / sai số / tuổi fix)
        → tốc độ + heading (thiết bị hoặc suy từ dịch chuyển qua điểm neo)
        → khoảng cách tới MÉP từng vùng (circle/polygon) → vùng gần nhất chi phối
        → bearing tới mép + góc lệch heading–bearing + vClose (khoảng cách giảm)
        → xác nhận "đang hướng tới" (≥ 3 mẫu liên tiếp)
        → máy trạng thái AlertLevel (leo nhanh, hạ chậm, hysteresis)
        → { mức, lý do, một hành động tiếp theo, thẻ gia đình mô phỏng | null }
```

Mỗi mẫu đầu vào thống nhất một định dạng, bất kể nguồn:

```ts
interface PositionSample {
  lat: number; lng: number;
  accuracyM: number | null;      // sai số ngang GPS báo (m); mô phỏng đặt giá trị giả lập
  speedMps: number | null;       // tốc độ thiết bị báo, nếu có
  headingDeg: number | null;     // hướng di chuyển thiết bị báo (course), nếu có; 0 = Bắc, 90 = Đông
  timestampMs: number;           // giờ của fix
  source: 'gps' | 'simulation';
}
```

Vùng nguy cơ hai dạng hình học (dữ liệu mô phỏng hiện tại; schema nguồn/hạn hiệu lực thuộc file dữ liệu riêng — engine chỉ nhận vùng đã được cấp):

```ts
type HazardZone =
  | { id: string; name: string; kind: 'circle';  center: LatLng; radiusM: number }
  | { id: string; name: string; kind: 'polygon'; ring: LatLng[] }; // không cần lặp điểm đầu ở cuối
```

**Khoảng cách luôn đo tới mép vùng gần nhất**, không đo tới tâm: câu hỏi thực tế là “còn bao xa nữa thì chạm vùng”. Trong vùng → khoảng cách = 0, `inside = true`. Nhiều vùng: đánh giá tất cả, vùng gần nhất chi phối mức; hòa thì vùng cho mức cao nhất thắng.

---

## 3. Cấu hình ngưỡng — `ALERT_CONFIG` (đề xuất thử nghiệm, CHƯA ĐO)

Toàn bộ ngưỡng nằm trong một object duy nhất để khóa/đổi trước pilot mà không sửa logic:

| Nhóm | Tham số | Giá trị đề xuất | Ghi chú |
|---|---|---|---|
| Khoảng cách | `warnMaxM / strongMaxM / dangerMaxM` | 2000 / 1000 / 500 m | Biên: đúng 2000 m + hướng tới → `WARN`; đúng 1000 m + hướng tới → `STRONG`; đúng 500 m + hướng tới → `STRONG`; < 500 m → `DANGER_STOP` bất kể hướng |
| Hysteresis ra | `warnExitM / strongExitM / dangerExitM` | 2200 / 1150 / 650 m | Đệm hạ mức +200 / +150 / +150 m so với ngưỡng vào (dải 150–200 m) |
| Hướng tới (vào) | `towardAngleDeg`, `towardClosingMps` | ≤ 45°, `vClose ≥ 0,3 m/s` | Phải đủ cả hai bằng chứng + tốc độ ≥ 0,5 m/s (mục 5.4) |
| Hướng tới (giữ) | `towardHoldAngleDeg`, `towardHoldClosingMps` | ≤ 60°, `vClose ≥ 0,1 m/s` | Ngưỡng giữ lỏng hơn ngưỡng vào — một lớp hysteresis |
| Đi xa | `awayAngleDeg`, `awayClosingMps` | góc lệch ≥ 120° và `vClose ≤ 0,1`, hoặc `vClose ≤ −0,5 m/s` | Đủ để bắt đầu hạ mức (sau xác nhận) |
| Heading | `minSpeedForHeadingMps` | 0,5 m/s | Dưới ngưỡng này heading GPS là nhiễu, không tin |
| Heading suy từ dịch chuyển | `headingAnchorMinM`, `headingAnchorAccuracyFactor` | dịch chuyển ≥ `max(25 m, 2 × accuracyM)` | Chống rung GPS tại chỗ tạo hướng giả |
| Xác nhận hướng tới | `towardConfirmSamples` | ≥ 3 mẫu liên tiếp | Chống một điểm nhiễu kích hoạt cảnh báo/gia đình |
| Xác nhận hạ mức | `downgradeConfirmSamples` | ≥ 3 mẫu liên tiếp | Hạ từng bậc một, không nhảy thẳng từ đỏ xuống Theo dõi |
| Chất lượng GPS tốt | `gpsGoodAccuracyM`, `gpsFreshMs` | sai số ≤ 100 m, tuổi fix ≤ 15 s | Điều kiện sinh thẻ gia đình ở mức `WARN` |
| Xám fail-closed | `gpsMaxAccuracyM`, `gpsStaleMs` | sai số **> 200 m** hoặc fix cũ **> 60 s** | → `UNKNOWN_GRAY`; mất tín hiệu/watchdog quá 60 s cũng xám |
| Thẻ gia đình | `familyCooldownMs` | `WARN` 15 phút, `STRONG` 10 phút, `DANGER_STOP` 5 phút | Leo mức bỏ qua cooldown của mức thấp hơn |
| Nhảy vị trí | `teleportSpeedMps` | > 35 m/s (≈126 km/h) và bước nhảy > `accuracy + 50 m` | Mẫu `suspect`, không đổi mức; 2 mẫu liên tiếp cùng chỗ mới mới chấp nhận |

> Lưu ý đối chiếu nội bộ: một làn thiết kế đề xuất xám chặt hơn (sai số > 100 m hoặc fix cũ > 30 s). File này dùng mốc **> 200 m / > 60 s** theo chỉ đạo hiện hành, với dải trung gian “suy giảm” (sai số 100–200 m hoặc tuổi fix 15–60 s: vẫn cảnh báo học sinh kèm nhãn chưa chắc chắn, **không** sinh thẻ gia đình ở mức `WARN`). Trước pilot phải khóa một bộ số duy nhất trong `ALERT_CONFIG` và ghi lý do; không để hai bộ ngưỡng cùng sống trong code.

Ngưỡng 1–2 km là **đề xuất để thử**, không phải chuẩn an toàn: đi bộ có thể báo sớm/báo giả, phương tiện nhanh có thể báo trễ. Ngoài 2 km **không** có nghĩa là an toàn.

---

## 4. Công thức

Quy ước: `φ` = vĩ độ, `λ` = kinh độ (radian khi tính), `R = 6.371.008,8 m` (bán kính Trái Đất trung bình), bearing/heading đo theo chiều kim đồng hồ từ hướng Bắc, chuẩn hóa về `[0, 360)`.

### 4.1. Haversine — khoảng cách điểm–điểm

```text
Δφ = φ2 − φ1;  Δλ = λ2 − λ1
a  = sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2)
d  = 2R · asin(min(1, √a))
```

Kiểm tra nhanh: hai điểm lệch nhau 1° vĩ độ → `d ≈ 111.195 m`.

### 4.2. Bearing — phương vị từ A tới B

```text
θ = atan2( sin Δλ · cos φ2,
           cos φ1 · sin φ2 − sin φ1 · cos φ2 · cos Δλ )
bearingDeg = (θ · 180/π + 360) mod 360
```

### 4.3. Điểm đích (dùng cho mép vùng tròn + điểm mô phỏng)

Đi quãng `s` mét theo phương vị `θ` từ `(φ1, λ1)`, đặt `δ = s/R`:

```text
φ2 = asin( sin φ1 · cos δ + cos φ1 · sin δ · cos θ )
λ2 = λ1 + atan2( sin θ · sin δ · cos φ1,  cos δ − sin φ1 · sin φ2 )
```

### 4.4. Khoảng cách tới mép vùng

**Vùng tròn (circle):**

```text
centerDist = haversine(điểm, tâm)
inside     = centerDist ≤ radiusM
distanceM  = inside ? 0 : centerDist − radiusM
điểm mép gần nhất = destinationPoint(tâm, bearing(tâm → điểm), radiusM)
bearingToEdge = bearing(điểm → điểm mép gần nhất)   // xấp xỉ bearing(điểm → tâm) khi ở ngoài
```

**Vùng đa giác (polygon):**

```text
1. pointInPolygon(điểm, ring) bằng ray-casting → trong vùng: distanceM = 0, inside = true.
2. Ngoài vùng: chiếu các đỉnh sang mặt phẳng ENU cục bộ quanh điểm học sinh
   (điểm học sinh thành gốc 0,0):
       x = Δλ · cos φ · R        y = Δφ · R
   Với mỗi cạnh (A→B), điểm gần nhất trên đoạn:
       t = clamp( −(Ax·dx + Ay·dy) / (dx² + dy²), 0, 1 ),  dx = Bx−Ax, dy = By−Ay
       Q = A + t·(dx, dy);   dCạnh = √(Qx² + Qy²)
   distanceM = min dCạnh trên mọi cạnh.
3. Điểm mép gần nhất chiếu ngược: lat = φ + (Qy/R)·180/π;  lng = λ + (Qx/(cos φ · R))·180/π
   bearingToEdge = bearing(điểm → điểm mép gần nhất).
```

Ở quy mô vài km, sai số chiếu ENU dưới 0,1% — đủ cho cảnh báo mô phỏng và nhanh hơn geodesic từng cạnh. Không dùng phép chiếu này cho vùng trải dài hàng chục km mà không kiểm chứng lại.

### 4.5. Heading từ dịch chuyển (điểm neo)

```text
anchor = điểm neo (khởi tạo = mẫu đầu tiên được chấp nhận)
moved  = haversine(anchor, mẫu hiện tại)
nếu moved ≥ max(25 m, 2 × accuracyM)  VÀ  speed ≥ 0,5 m/s:
    headingDeg = bearing(anchor → mẫu hiện tại)
    anchor = mẫu hiện tại
ngược lại: chưa cập nhật heading suy ra (giữ heading cũ cho hiển thị mờ,
           nhưng không dùng để kết luận hướng tới nếu tốc độ < 0,5 m/s)
```

Lý do ngưỡng `max(25 m, 2 × sai số)`: khi đứng yên, GPS rung quanh một điểm với biên độ cỡ sai số; neo quá gần sẽ biến rung thành hướng di chuyển giả. Heading thiết bị (`coords.heading`) chỉ được dùng khi là số hữu hạn **và** tốc độ ≥ 0,5 m/s; đứng yên thì heading thiết bị thường `null`/nhiễu, bắt buộc loại.

Tốc độ: ưu tiên `coords.speed` nếu hữu hạn và ≥ 0; không có thì `speed = haversine(mẫu trước, mẫu nay) / Δt` (chỉ khi `Δt > 0,2 s`).

### 4.6. Góc lệch heading–bearing và tốc độ khép khoảng cách `vClose`

```text
angleDiffDeg = chênh lệch nhỏ nhất giữa headingDeg và bearingToEdgeDeg, trong [0, 180]
               (0° = đi thẳng tới mép vùng, 90° = đi ngang, 180° = đi thẳng ra xa)

vCloseRaw = (distancePrev − distanceNow) / Δt        // dương = khoảng cách đang giảm
vClose    = làm mượt EMA: 0,4 · vCloseRaw + 0,6 · vCloseTrước
            (chỉ tính khi cùng một vùng gần nhất và 0,5 s ≤ Δt ≤ 60 s;
             đổi vùng hoặc Δt ngoài khoảng → vClose = null, tính lại từ đầu)
etaSec    = distanceM / vClose   khi vClose > 0,3 và chưa trong vùng
            (chỉ hiển thị dạng "khoảng X phút nữa chạm mép vùng nếu giữ hướng/tốc độ — ước tính")
```

### 4.7. Kết luận “đang hướng tới” — hai bằng chứng + xác nhận 3 mẫu

```text
rawToward = angleDiffDeg ≤ 45°  VÀ  vClose ≥ 0,3 m/s  VÀ  speed ≥ 0,5 m/s
towardStreak = rawToward ? towardStreak + 1 : 0
towardConfirmed = towardStreak ≥ 3
```

Vì sao hai bằng chứng: chỉ góc lệch thì đi trên đường vòng quanh vùng cũng bị báo; chỉ khoảng cách giảm thì trôi GPS lúc đứng yên cũng bị báo. Chuỗi streak được tính cả khi còn ngoài 2 km, nên tiến thẳng từ xa vào sẽ đủ xác nhận ngay khi qua mốc 2 km; ngược lại mẫu đầu tiên (chưa có `vClose`) chưa kết luận được hướng tới. **Đi xa / đi ngang / đứng yên / chưa rõ hướng → không `towardConfirmed` → không leo `WARN`/`STRONG`, không thẻ gia đình** (nhưng nếu đã trong 2 km thì hiện `CAUTION_CLOSE` — Chú ý gần — chứ không hiện Theo dõi, và < 500 m/trong vùng vẫn `DANGER_STOP` bất kể hướng).

---

## 5. Máy trạng thái `AlertLevel`

```ts
type AlertLevel =
  | 'OFF'            // chưa bật / đã tắt — vị trí không được đọc
  | 'MONITOR'        // 🔵 Theo dõi — > 2 km (KHÔNG gọi là an toàn)
  | 'CAUTION_CLOSE'  // 🟡 Chú ý gần — 500 m–2 km, chưa đủ bằng chứng hướng tới
  | 'WARN'           // 🟠 Cảnh báo — 1–2 km + hướng tới đã xác nhận → thẻ gia đình mô phỏng
  | 'STRONG'         // 🔴 Cảnh báo mạnh — 500 m–1 km + hướng tới đã xác nhận
  | 'DANGER_STOP'    // ⛔ Dừng lại — < 500 m hoặc trong vùng, bất kể hướng
  | 'UNKNOWN_GRAY';  // ⬜ Chưa đủ dữ liệu — fail-closed, giữ mức gần nhất
```

```text
                         sai số > 200 m / fix cũ > 60 s / mất tín hiệu / thiếu dữ liệu
              ┌──────────────────────────────────────────────────────────────────┐
              ▼                                                                  │ dữ liệu tốt lại:
        UNKNOWN_GRAY ── giữ mức gần nhất (retainedLevel) ────────────────────────┘ tiếp tục từ mức
              (không tự hạ mức vì mất dữ liệu)                                    giữ lại, xét lên/xuống
                                                                                   bình thường
  OFF ── bấm bật GPS / chạy mô phỏng ──► MONITOR
  MONITOR ── vào 500 m–2 km, chưa rõ hướng ──► CAUTION_CLOSE
     ▲                                              │ 1–2 km + towardConfirmed
     │ hạ từng bậc (hysteresis + xác nhận 3 mẫu)    ▼
     └──────────────────────────────────────────  WARN ── 500 m–1 km + towardConfirmed ──► STRONG
                                                    ▲                                        │ < 500 m / trong vùng
                                                    └──────── hạ từng bậc ───────────────────▼
                                                                                        DANGER_STOP
  Bất kỳ mức nào ── < 500 m hoặc trong vùng ─────────────────────────────────────────► DANGER_STOP (ngay, 1 mẫu)
  Bấm Tắt (bất kỳ trạng thái nào) ──► OFF (clearWatch + xóa trạng thái RAM)
```

Quy tắc chuyển mức khóa:

- **Leo mức nhanh, hạ mức chậm.** Vào `DANGER_STOP` ngay trong 1 mẫu đủ điều kiện — hysteresis không bao giờ trì hoãn cảnh báo gần nhất. Vào `WARN`/`STRONG` cần `towardConfirmed` (≥ 3 mẫu hướng tới liên tiếp, khoảng cách đang giảm) vì đây là các mức chạm tới gia đình, phải tránh báo oan; streak tích lũy từ ngoài 2 km nên người tiến thẳng vào không bị trễ thêm.
- **Hạ từng bậc một** (`DANGER_STOP → STRONG → WARN/CAUTION_CLOSE → MONITOR`), mỗi lần hạ tối đa 1 bậc sau khi điều kiện ra giữ đủ ≥ 3 mẫu liên tiếp. Không nhảy thẳng từ đỏ xuống Theo dõi.
- **Điều kiện ra (hysteresis +150–200 m):** `WARN` ra khi `distanceM > 2200` hoặc đi xa rõ ràng; `STRONG` ra khi `distanceM > 1150` hoặc đi xa rõ ràng; `DANGER_STOP` ra khi đã ra khỏi vùng **và** `distanceM > 650` **và** không còn hướng tới (giữ). Trong dải đệm (ví dụ 2000–2200 m) mà vẫn hướng tới (giữ: góc lệch ≤ 60°, `vClose ≥ 0,1`) thì **giữ nguyên mức** — đi dọc ranh 2 km (1990 ↔ 2010 m) không làm màn hình nhấp nháy, không sinh thẻ gia đình lặp.
- **Đứng yên gần vùng không tự hạ mức:** đang `WARN` mà dừng lại ở 1,5 km thì giữ `WARN` (chưa đi xa, chưa ra khỏi đệm) — đứng yên không phải bằng chứng đã an toàn hơn. Đang hạ mức mà học sinh quay đầu đi xa đúng hướng: câu hành động đổi ngay thành “tiếp tục đi ra xa…”, không ra lệnh ngược với việc đúng đang làm.
- **Xám không phải một bậc:** `UNKNOWN_GRAY` ghi đè hiển thị; mức thật gần nhất giữ trong `retainedLevel`. Dữ liệu tốt lại thì tiếp tục từ mức giữ lại, không bắt đầu lại từ Theo dõi. Đang `DANGER_STOP` mà mất GPS: xám giữ `DANGER_STOP`, hành động giữ nguyên việc của mức nguy hiểm.

### Bảng luật tóm tắt

| Mức | Điều kiện vào | Học sinh | Thẻ gia đình mô phỏng |
|---|---|---|---|
| 🔵 `MONITOR` Theo dõi | > 2 km | Quan sát tiếp; **không gọi là an toàn** | Không |
| 🟡 `CAUTION_CLOSE` Chú ý gần | 500 m–2 km nhưng chưa đủ bằng chứng hướng tới (ngang/đứng yên/chưa rõ/chờ xác nhận) | Không tiến gần hơn; kiểm tra hướng + bản tin chính thức | Không |
| 🟠 `WARN` Cảnh báo | **1–2 km và đang hướng tới** (đã xác nhận ≥ 3 mẫu) | Dừng tiến về phía vùng, đổi hướng ra xa, báo giáo viên/người thân | **Có** — sự kiện opt-in khi vào mức |
| 🔴 `STRONG` Cảnh báo mạnh | **500 m–1 km và đang hướng tới** (đã xác nhận) | Dừng lại nơi an toàn, quay ra xa, liên hệ người thân/giáo viên | Có — sự kiện leo mức, bỏ qua cooldown mức thấp |
| ⛔ `DANGER_STOP` Dừng lại | **< 500 m hoặc trong vùng** (bất kể hướng) | Dừng nơi an toàn gần nhất, liên hệ người thân/giáo viên; không chỉ đường xuyên vùng | Có — ngay, bỏ qua mọi cooldown |
| ⬜ `UNKNOWN_GRAY` Chưa đủ dữ liệu | Sai số > 200 m / fix cũ > 60 s / mất tín hiệu / thiếu dữ liệu | Chưa đủ dữ liệu mới — không tiến gần hơn, kiểm tra GPS + bản tin chính thức | Không sinh thẻ mới khi dữ liệu không đủ tin (ngoại lệ mục 6.3) |
| ⚪ `OFF` | Chưa bấm bật / đã tắt | “Bảo vệ chuyến đi đang tắt. Vị trí không được đọc.” | Không |

---

## 6. Thẻ sự kiện gia đình mô phỏng (opt-in hai phía)

### 6.1. Khi nào sinh thẻ

Chỉ sinh **sự kiện**, không phát vị trí liên tục, không thẻ “đang ở mức X” lặp theo nhịp GPS:

| Sự kiện (`eventKind`) | Sinh khi |
|---|---|
| `ENTER_WARN` | Vào `WARN` lần đầu của một đợt tiến gần (1–2 km + hướng tới đã xác nhận) |
| `ESCALATE_STRONG` | Leo lên `STRONG` từ mức thấp hơn |
| `ENTER_DANGER` | Vào `DANGER_STOP` |
| `REMINDER_STRONG` / `REMINDER_DANGER` | Vẫn ở `STRONG`/`DANGER_STOP`, hết cooldown, gia đình **chưa xác nhận** thẻ trước |
| `GPS_LOST_AFTER_DANGER` | Xám liên tục ≥ 60 s ngay sau `DANGER_STOP`, một lần duy nhất cho đợt mất GPS đó |

Không sinh thẻ khi: hạ mức, về `MONITOR`/`CAUTION_CLOSE`, đi xa/đi ngang/đứng yên, xám thông thường, một phía chưa opt-in, chất lượng GPS suy giảm ở mức `WARN` (thẻ **chờ** — mục 6.3), hoặc đang trong cooldown cùng mức.

### 6.2. Cooldown chống báo lặp

| Mức thẻ gần nhất | Cooldown nhắc lại cùng mức (đề xuất) | Leo mức cao hơn |
|---|---|---|
| `WARN` | 15 phút — hết cooldown mà vẫn `WARN` cũng **không** nhắc định kỳ; chỉ gửi khi leo mức hoặc vào lại sau khi đã hạ xuống dưới `WARN` | Bỏ qua cooldown |
| `STRONG` | 10 phút, chỉ nhắc nếu chưa xác nhận | Bỏ qua cooldown |
| `DANGER_STOP` | 5 phút, chỉ nhắc nếu chưa xác nhận | — (mức cao nhất) |

Vào lại cùng mức sau khi đã hạ xuống (ví dụ `WARN → CAUTION_CLOSE → WARN`) trong lúc còn cooldown: không gửi lại, trừ khi khoảng cách đã gần hơn thẻ trước ít nhất 300 m (tình hình thật sự xấu đi) hoặc mức cao hơn thẻ trước. Gia đình đã xác nhận (`familyAcknowledged: true`) thì không nhắc cùng mức nữa; leo mức vẫn gửi.

### 6.3. Thẻ chờ (pending) và ngoại lệ mất GPS

Vào `WARN` lúc GPS suy giảm (sai số 100–200 m / tuổi fix 15–60 s) hoặc chưa đủ opt-in: thẻ ghi **chờ** trong RAM, không mất. Khi GPS tốt lại / opt-in đủ mà vẫn ở mức đó trở lên, thẻ chờ được phát một lần với `delayed: true`. Hạ xuống dưới `WARN` trước khi phát được thì hủy thẻ chờ. `STRONG`/`DANGER_STOP` không chờ GPS tốt — phát ngay nếu đủ opt-in. Ngoại lệ duy nhất sinh thẻ trong lúc xám: `GPS_LOST_AFTER_DANGER` (mục 6.1).

### 6.4. Nội dung thẻ — tối thiểu, không vị trí

```json
{
  "type": "SIMULATED_FAMILY_EVENT",
  "simulation": true,
  "containsLiveLocation": false,
  "eventKind": "ENTER_WARN",
  "level": "WARN",
  "zoneId": "LS-1",
  "zoneName": "Vùng sườn dốc nhạy cảm A (MÔ PHỎNG)",
  "distanceBand": "1–2 km",
  "occurredAt": "2026-12-23T00:00:00.000Z",
  "delayed": false,
  "message": "MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT. Học sinh đang tiến về phía vùng nguy cơ mô phỏng (cách khoảng 1–2 km).",
  "nextActionForFamily": "Liên hệ học sinh, nhắc dừng tiến về phía vùng và báo giáo viên. Đây là thẻ mô phỏng, không kèm vị trí trực tiếp."
}
```

Cấm trong thẻ: tọa độ, địa chỉ, tuyến đường, tốc độ, lịch sử di chuyển, tên bạn học. Khoảng cách chỉ hiện **dải** (`dưới 500 m` / `500 m–1 km` / `1–2 km`), không hiện số mét chính xác — vừa chống suy ra vị trí, vừa không giả vờ chính xác hơn GPS.

---

## 7. Câu chữ an toàn từng mức (dùng nguyên văn)

| Mức | Tiêu đề | Một hành động tiếp theo |
|---|---|---|
| `OFF` | Chưa bật bảo vệ chuyến đi | “Bấm ‘Bật bảo vệ chuyến đi’ (GPS thật, tự nguyện) hoặc ‘Mô phỏng di chuyển’ để demo. Vị trí không được đọc khi đang tắt.” |
| `MONITOR` | Theo dõi | “Tiếp tục theo dõi bản tin chính thức; kiểm tra lại khi đổi hướng hoặc tới gần hơn. Đây không phải kết luận an toàn tuyệt đối.” |
| `CAUTION_CLOSE` | Chú ý gần | “Không tiến gần vùng mô phỏng hơn; kiểm tra hướng đi và bản tin chính thức.” |
| `WARN` | Cảnh báo — đang tiến về phía vùng mô phỏng | “Dừng tiến về phía vùng mô phỏng, đổi hướng ra xa và báo người thân/giáo viên.” |
| `STRONG` | Cảnh báo mạnh — rất gần vùng mô phỏng | “Dừng lại, quay ra xa vùng mô phỏng ngay và liên hệ người thân/giáo viên.” |
| `DANGER_STOP` | Dừng — quá gần vùng mô phỏng | “Dừng ở nơi an toàn gần nhất ngoài vùng, không đi tiếp vào vùng; liên hệ ngay người thân/giáo viên.” (Đang đi xa rõ ràng: “Tiếp tục đi ra xa vùng theo đường an toàn đã biết, rồi liên hệ người thân/giáo viên.”) |
| `UNKNOWN_GRAY` | Chưa đủ dữ liệu | “Không tiến gần vùng mô phỏng hơn; kiểm tra GPS và hỏi giáo viên/bản tin chính thức. Chưa đủ dữ liệu không có nghĩa là an toàn.” (Giữ mức cao: “Giữ nguyên việc cần làm của mức gần nhất và liên hệ người thân/giáo viên.”) |

Câu chữ **cấm** trên giao diện và thẻ gia đình: “an toàn” đứng một mình như kết luận, “an toàn tuyệt đối”, “không sao đâu”, “chắc chắn sạt”, “sắp sạt”, “AI dự đoán”, “cảnh báo sớm chính thức”, phần trăm khả năng sạt, mọi câu chỉ đường xuyên vùng. Khoảng cách hiển thị làm tròn (10 m khi < 1 km, 0,1 km khi ≥ 1 km) kèm sai số “±X m” và giờ dữ liệu; ETA luôn kèm chữ **ước tính**.

---

## 8. Pseudocode đường ống `processSample`

```text
processSample(sample, { familyOptInStudent, familyOptInFamily, familyAcknowledged }):
  # 0. Lọc mẫu
  if lat/lng không hợp lệ (không hữu hạn, |lat|>90, |lng|>180): bỏ mẫu
  ageMs = now − sample.timestampMs
  if sample.timestampMs ở tương lai lệch > 5 s: xám (đồng hồ/GPS không tin được)
  if nhảy vị trí (tốc độ suy ra > 35 m/s và bước nhảy > accuracy + 50 m)
     và chưa có mẫu thứ hai xác nhận cùng chỗ mới:
        đánh dấu suspect → trả UNKNOWN_GRAY giữ mức gần nhất, không đổi mức, không thẻ
  if accuracyM == null hoặc accuracyM > 200 m hoặc ageMs > 60 s hoặc không có vùng dữ liệu:
        → UNKNOWN_GRAY (retainedLevel giữ nguyên), không thẻ mới
          (trừ GPS_LOST_AFTER_DANGER nếu xám ≥ 60 s sau DANGER_STOP, một lần)
  quality = (accuracyM ≤ 100 m và ageMs ≤ 15 s) ? 'good' : 'degraded'

  # 1. Tốc độ + heading
  speed = sample.speedMps hợp lệ ? sample.speedMps
        : haversine(mẫuTrước, sample) / Δt        (Δt > 0,2 s, ngược lại null)
  if sample.headingDeg hữu hạn và speed ≥ 0,5: heading = sample.headingDeg   # thiết bị/mô phỏng
  elif dịch chuyển từ anchor ≥ max(25 m, 2×accuracyM) và speed ≥ 0,5:
        heading = bearing(anchor → sample); anchor = sample                  # suy từ dịch chuyển
  if speed == null hoặc speed < 0,5: headingDùngĐểKếtLuận = null             # đứng yên: không tin heading

  # 2. Khoảng cách tới mép mọi vùng → vùng gần nhất
  for zone in zones: { distanceM, inside, nearestEdgePoint, bearingToEdgeDeg }
                     = distanceToZoneEdge(sample, zone)     # circle: centerDist − radius
  near = vùng có distanceM nhỏ nhất                          # polygon: min tới cạnh / point-in-polygon

  # 3. vClose + góc lệch + xác nhận hướng tới
  vClose = EMA((distancePrev − distanceNow)/Δt) nếu cùng vùng và 0,5 s ≤ Δt ≤ 60 s, ngược lại null
  angleDiff = góc lệch nhỏ nhất(heading, bearingToEdge)      # null nếu thiếu heading/bearing
  rawToward = angleDiff ≤ 45° và vClose ≥ 0,3 và speed ≥ 0,5
  towardStreak = rawToward ? towardStreak + 1 : 0
  towardConfirmed = towardStreak ≥ 3
  away = (angleDiff ≥ 120° và vClose ≤ 0,1) hoặc vClose ≤ −0,5     (và speed ≥ 0,5)

  # 4. Mức đích thô + hysteresis giữ mức
  if near.inside hoặc distanceM < 500:            desired = DANGER_STOP
  elif distanceM ≤ 1000 và towardConfirmed:       desired = STRONG
  elif distanceM ≤ 2000 và towardConfirmed:       desired = WARN
  elif away:                                      desired = MONITOR         # đi xa rõ ràng, hạ từng bậc
  elif distanceM ≤ 2000:                          desired = CAUTION_CLOSE   # ngang/đứng yên/chờ xác nhận
  else:                                           desired = MONITOR
  if đang DANGER_STOP và chưa ra vùng và distanceM ≤ 650:        desired = DANGER_STOP
  if đang STRONG và distanceM ≤ 1150 và hướng tới (giữ):         desired = max(desired, STRONG)
  if đang WARN   và distanceM ≤ 2200 và hướng tới (giữ):         desired = max(desired, WARN)

  # 5. Chuyển mức: leo ngay (WARN/STRONG đã qua xác nhận 3 mẫu ở bước 3),
  #    hạ từng bậc sau ≥ 3 mẫu điều kiện ra liên tiếp
  if rank(desired) > rank(current): current = desired; exitStreak = 0
  elif rank(desired) < rank(current):
        exitReady = theo mức hiện tại: distanceM > ngưỡng ra (+150–200 m) hoặc away
                    (DANGER_STOP: thêm điều kiện đã ra khỏi vùng và không hướng tới giữ)
        exitStreak = exitReady ? exitStreak + 1 : 0
        if exitStreak ≥ 3: current = hạ đúng 1 bậc về phía desired; exitStreak = 0
        else: giữ current (pendingDowngrade = true; câu hành động đổi theo away nếu có)
  else: exitStreak = 0

  # 6. Thẻ gia đình: chỉ sự kiện vào/leo mức + cooldown + opt-in hai phía (mục 6)
  familyEvent = xét pending/cooldown/reminder → thẻ mô phỏng hoặc null

  # 7. Trả kết quả kèm reasonCodes; lưu mẫu trước/khoảng cách trước trong RAM
  return { level: current, retainedLevel, distanceM, inside, zone, headingDeg,
           bearingToEdgeDeg, angleDiffDeg, vCloseMps, etaSec, towardConfirmed,
           quality, title, nextAction, familyEvent, reasonCodes }
```

Watchdog dữ liệu cũ chạy song song (kiểm tra mỗi 5 s khi đang bật): quá 15 s không mẫu dùng được → nhãn “GPS chưa cập nhật (X s) — thông tin có thể đã cũ” (suy giảm); quá **60 s** → `UNKNOWN_GRAY` giữ mức gần nhất, không phát thẻ mới. Có mẫu tốt mới → tự trở lại đánh giá bình thường từ mức giữ lại. Lỗi `PERMISSION_DENIED` → trạng thái `denied`, hướng dẫn bật quyền vị trí + gợi ý mô phỏng, không hỏi lại liên tục. Không có `navigator.geolocation` → `unsupported`, chỉ còn mô phỏng. Lỗi `TIMEOUT`/`POSITION_UNAVAILABLE` → giữ watch để tự hồi khi có tín hiệu, hiển thị “GPS đang yếu”, không tự tắt.

---

## 9. Code TypeScript mẫu — `alertEngine.ts` (dùng được ngay, không thư viện)

Một file duy nhất, không phụ thuộc Leaflet/bản đồ. Lớp giao diện chỉ gọi `startGps()` từ nút bấm, `stop()` từ nút tắt, và vẽ theo kết quả `onUpdate`. Mọi ngưỡng nằm trong `ALERT_CONFIG`.

```ts
// GreenMap — GPS / heading / khoảng cách tới mép vùng / luật cảnh báo (MÔ PHỎNG HỌC TẬP)
// Hiệu quả CHƯA ĐO; ngưỡng là đề xuất thử nghiệm. Không lưu/gửi vị trí học sinh.

export interface LatLng { lat: number; lng: number }

export type HazardZone =
  | { id: string; name: string; kind: 'circle'; center: LatLng; radiusM: number }
  | { id: string; name: string; kind: 'polygon'; ring: LatLng[] };

export interface PositionSample {
  lat: number; lng: number;
  accuracyM: number | null;
  speedMps: number | null;
  headingDeg: number | null;
  timestampMs: number;
  source: 'gps' | 'simulation';
}

export type AlertLevel =
  | 'OFF' | 'MONITOR' | 'CAUTION_CLOSE' | 'WARN' | 'STRONG' | 'DANGER_STOP' | 'UNKNOWN_GRAY';

export const ALERT_BANNER = 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT';

export const ALERT_CONFIG = {
  warnMaxM: 2000, strongMaxM: 1000, dangerMaxM: 500,
  warnExitM: 2200, strongExitM: 1150, dangerExitM: 650, // hysteresis hạ mức +200/+150/+150 m
  towardAngleDeg: 45, towardHoldAngleDeg: 60, awayAngleDeg: 120,
  towardClosingMps: 0.3, towardHoldClosingMps: 0.1, awayClosingMps: -0.5,
  minSpeedForHeadingMps: 0.5,
  headingAnchorMinM: 25, headingAnchorAccuracyFactor: 2, // dịch chuyển ≥ max(25 m, 2×sai số)
  towardConfirmSamples: 3, downgradeConfirmSamples: 3,
  gpsGoodAccuracyM: 100, gpsFreshMs: 15_000,
  gpsMaxAccuracyM: 200, gpsStaleMs: 60_000, gpsFutureSkewMs: 5_000, // quá → xám fail-closed
  teleportSpeedMps: 35,
  familyCooldownMs: { WARN: 15 * 60_000, STRONG: 10 * 60_000, DANGER_STOP: 5 * 60_000 },
  familyReenterCloserM: 300, gpsLostAfterDangerMs: 60_000,
} as const;

const RANK: Record<AlertLevel, number> = {
  OFF: 0, UNKNOWN_GRAY: 0, MONITOR: 1, CAUTION_CLOSE: 2, WARN: 3, STRONG: 4, DANGER_STOP: 5,
};
const BY_RANK: AlertLevel[] = ['OFF', 'MONITOR', 'CAUTION_CLOSE', 'WARN', 'STRONG', 'DANGER_STOP'];

/* ---------- Hình học cầu ---------- */
const R_EARTH_M = 6_371_008.8;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const norm360 = (d: number) => ((d % 360) + 360) % 360;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function haversineM(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_EARTH_M * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function bearingDeg(a: LatLng, b: LatLng): number { // 0 = Bắc, 90 = Đông
  const dLng = rad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLng);
  return norm360(deg(Math.atan2(y, x)));
}

export function destinationPoint(a: LatLng, bearing: number, distM: number): LatLng {
  const d = distM / R_EARTH_M, t = rad(bearing), p1 = rad(a.lat), l1 = rad(a.lng);
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(t));
  const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(p1),
    Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: deg(p2), lng: ((deg(l2) + 540) % 360) - 180 };
}

export function angleDiffDeg(a: number, b: number): number { // chênh lệch nhỏ nhất, [0,180]
  const d = Math.abs(norm360(a) - norm360(b));
  return d > 180 ? 360 - d : d;
}

export function pointInPolygon(pt: LatLng, ring: LatLng[]): boolean { // ray-casting
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].lng, yi = ring[i].lat, xj = ring[j].lng, yj = ring[j].lat;
    if ((yi > pt.lat) !== (yj > pt.lat) &&
        pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export interface ZoneDistance {
  zone: HazardZone; distanceM: number; inside: boolean;
  nearestEdgePoint: LatLng | null; bearingToEdgeDeg: number | null;
}

/** Khoảng cách tới MÉP vùng. Trong vùng → distanceM = 0, inside = true. */
export function distanceToZoneEdge(pt: LatLng, zone: HazardZone): ZoneDistance {
  if (zone.kind === 'circle') {
    const centerDist = haversineM(pt, zone.center);
    if (centerDist <= zone.radiusM)
      return { zone, distanceM: 0, inside: true, nearestEdgePoint: null, bearingToEdgeDeg: null };
    const edge = destinationPoint(zone.center, bearingDeg(zone.center, pt), zone.radiusM);
    return { zone, distanceM: centerDist - zone.radiusM, inside: false,
             nearestEdgePoint: edge, bearingToEdgeDeg: bearingDeg(pt, edge) };
  }
  // polygon: point-in-polygon, rồi min khoảng cách tới từng cạnh (chiếu ENU cục bộ)
  if (pointInPolygon(pt, zone.ring))
    return { zone, distanceM: 0, inside: true, nearestEdgePoint: null, bearingToEdgeDeg: null };
  const cosLat = Math.cos(rad(pt.lat));
  const xy = zone.ring.map(p => ({
    x: rad(p.lng - pt.lng) * cosLat * R_EARTH_M,
    y: rad(p.lat - pt.lat) * R_EARTH_M,
  }));
  let best = { d: Infinity, qx: 0, qy: 0 };
  for (let i = 0; i < xy.length; i++) {
    const a = xy[i], b = xy[(i + 1) % xy.length];
    const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : clamp(-(a.x * dx + a.y * dy) / len2, 0, 1);
    const qx = a.x + t * dx, qy = a.y + t * dy, d = Math.hypot(qx, qy);
    if (d < best.d) best = { d, qx, qy };
  }
  const nearest: LatLng = {
    lat: pt.lat + deg(best.qy / R_EARTH_M),
    lng: pt.lng + deg(best.qx / (cosLat * R_EARTH_M)),
  };
  return { zone, distanceM: best.d, inside: false,
           nearestEdgePoint: nearest, bearingToEdgeDeg: bearingDeg(pt, nearest) };
}

/* ---------- Thẻ gia đình mô phỏng: không tọa độ, không vị trí trực tiếp ---------- */
export interface FamilyEvent {
  type: 'SIMULATED_FAMILY_EVENT'; simulation: true; containsLiveLocation: false;
  eventKind: 'ENTER_WARN' | 'ESCALATE_STRONG' | 'ENTER_DANGER'
           | 'REMINDER_STRONG' | 'REMINDER_DANGER' | 'GPS_LOST_AFTER_DANGER';
  level: AlertLevel; zoneId: string; zoneName: string;
  distanceBand: 'dưới 500 m' | '500 m–1 km' | '1–2 km';
  occurredAt: string; delayed: boolean;
  message: string; nextActionForFamily: string;
}

export interface AlertResult {
  banner: string; level: AlertLevel; retainedLevel: AlertLevel;
  title: string; nextAction: string;
  distanceM: number | null; inside: boolean; zone: HazardZone | null;
  headingDeg: number | null; bearingToEdgeDeg: number | null; angleDiffDeg: number | null;
  speedMps: number | null; vCloseMps: number | null; etaSec: number | null;
  towardConfirmed: boolean; quality: 'good' | 'degraded' | 'gray';
  accuracyM: number | null; fixAgeMs: number | null;
  pendingDowngrade: boolean; familyEvent: FamilyEvent | null; reasonCodes: string[];
}

export interface FamilyOptIn {
  familyOptInStudent: boolean;   // học sinh đã bật bảo vệ chuyến đi
  familyOptInFamily: boolean;    // gia đình đã đồng ý nhận sự kiện trước
  familyAcknowledged?: boolean;  // gia đình đã xác nhận thẻ gần nhất (mô phỏng)
}

const TEXT: Record<string, [string, string]> = {
  OFF: ['Chưa bật bảo vệ chuyến đi',
    'Bấm “Bật bảo vệ chuyến đi” (GPS thật, tự nguyện) hoặc “Mô phỏng di chuyển” để demo. Vị trí không được đọc khi đang tắt.'],
  MONITOR: ['Theo dõi',
    'Tiếp tục theo dõi bản tin chính thức; kiểm tra lại khi đổi hướng hoặc tới gần hơn. Đây không phải kết luận an toàn tuyệt đối.'],
  CAUTION_CLOSE: ['Chú ý gần',
    'Không tiến gần vùng mô phỏng hơn; kiểm tra hướng đi và bản tin chính thức.'],
  WARN: ['Cảnh báo — đang tiến về phía vùng mô phỏng',
    'Dừng tiến về phía vùng mô phỏng, đổi hướng ra xa và báo người thân/giáo viên.'],
  STRONG: ['Cảnh báo mạnh — rất gần vùng mô phỏng',
    'Dừng lại, quay ra xa vùng mô phỏng ngay và liên hệ người thân/giáo viên.'],
  DANGER_STOP: ['Dừng — quá gần vùng mô phỏng',
    'Dừng ở nơi an toàn gần nhất ngoài vùng, không đi tiếp vào vùng; liên hệ ngay người thân/giáo viên.'],
  UNKNOWN_GRAY: ['Chưa đủ dữ liệu',
    'Không tiến gần vùng mô phỏng hơn; kiểm tra GPS và hỏi giáo viên/bản tin chính thức. Chưa đủ dữ liệu không có nghĩa là an toàn.'],
};

/* ---------- Alert engine: một đường ống cho GPS thật + mô phỏng ---------- */
export class AlertEngine {
  private zones: HazardZone[];
  private current: AlertLevel = 'OFF';        // mức thật gần nhất (xám không ghi đè biến này)
  private prev: PositionSample | null = null;
  private anchor: LatLng | null = null;       // điểm neo suy heading từ dịch chuyển
  private headingDeg: number | null = null;
  private prevDist: { zoneId: string; distanceM: number; atMs: number } | null = null;
  private vCloseSmooth: number | null = null;
  private towardStreak = 0;
  private exitStreak = 0;
  private suspect: PositionSample | null = null;
  private lastUsableFixAtMs: number | null = null;
  private graySinceMs: number | null = null;
  private grayFamilySent = false;
  private pendingFamilyRank = 0;
  private lastFamilyAtMs: number | null = null;
  private lastFamilyRank = 0;
  private lastFamilyDistanceM: number | null = null;

  constructor(zones: HazardZone[]) { this.zones = zones; }
  setZones(zones: HazardZone[]): void { this.zones = zones; this.prevDist = null; this.vCloseSmooth = null; }

  reset(): void { // nút Tắt: xóa mọi dấu vết vị trí trong RAM
    this.current = 'OFF'; this.prev = null; this.anchor = null; this.headingDeg = null;
    this.prevDist = null; this.vCloseSmooth = null; this.towardStreak = 0; this.exitStreak = 0;
    this.suspect = null; this.lastUsableFixAtMs = null; this.graySinceMs = null;
    this.grayFamilySent = false; this.pendingFamilyRank = 0;
    this.lastFamilyAtMs = null; this.lastFamilyRank = 0; this.lastFamilyDistanceM = null;
  }

  private band(level: AlertLevel): FamilyEvent['distanceBand'] {
    return level === 'DANGER_STOP' ? 'dưới 500 m' : level === 'STRONG' ? '500 m–1 km' : '1–2 km';
  }

  private familyCard(kind: FamilyEvent['eventKind'], level: AlertLevel,
                     zone: HazardZone, nowMs: number, delayed: boolean): FamilyEvent {
    return {
      type: 'SIMULATED_FAMILY_EVENT', simulation: true, containsLiveLocation: false,
      eventKind: kind, level, zoneId: zone.id, zoneName: zone.name,
      distanceBand: this.band(level), occurredAt: new Date(nowMs).toISOString(), delayed,
      message: `${ALERT_BANNER}. Học sinh đang tiến về phía ${zone.name} (cách khoảng ${this.band(level)}).`,
      nextActionForFamily: 'Liên hệ học sinh, nhắc dừng tiến về phía vùng và báo giáo viên. ' +
        'Đây là thẻ mô phỏng, không kèm vị trí trực tiếp.',
      // KHÔNG tọa độ, KHÔNG quỹ đạo, KHÔNG tốc độ.
    };
  }

  private grayResult(nowMs: number, optIn: FamilyOptIn, reason: string,
                     accuracyM: number | null, fixAgeMs: number | null): AlertResult {
    if (this.graySinceMs === null) { this.graySinceMs = nowMs; this.grayFamilySent = false; }
    const retained = this.current === 'OFF' ? 'MONITOR' : this.current;
    let familyEvent: FamilyEvent | null = null;
    // Ngoại lệ duy nhất sinh thẻ khi xám: mất GPS ≥ 60 s ngay sau DANGER_STOP, một lần.
    if (!this.grayFamilySent && retained === 'DANGER_STOP' &&
        optIn.familyOptInStudent && optIn.familyOptInFamily &&
        nowMs - this.graySinceMs >= ALERT_CONFIG.gpsLostAfterDangerMs && this.zones[0]) {
      familyEvent = this.familyCard('GPS_LOST_AFTER_DANGER', 'DANGER_STOP', this.zones[0], nowMs, false);
      this.grayFamilySent = true;
    }
    const held = RANK[retained] >= RANK.WARN && this.current !== 'OFF';
    return {
      banner: ALERT_BANNER, level: 'UNKNOWN_GRAY', retainedLevel: retained,
      title: held ? 'Chưa đủ dữ liệu mới — giữ mức gần nhất' : TEXT.UNKNOWN_GRAY[0],
      nextAction: held
        ? 'Giữ nguyên việc cần làm của mức gần nhất và liên hệ người thân/giáo viên.'
        : TEXT.UNKNOWN_GRAY[1],
      distanceM: null, inside: false, zone: null, headingDeg: null, bearingToEdgeDeg: null,
      angleDiffDeg: null, speedMps: null, vCloseMps: null, etaSec: null,
      towardConfirmed: false, quality: 'gray', accuracyM, fixAgeMs,
      pendingDowngrade: false, familyEvent, reasonCodes: [reason],
    };
  }

  /** Watchdog gọi mỗi 5 s khi đang bật: fix dùng được cũ > 60 s → xám fail-closed. */
  checkStale(nowMs: number, optIn: FamilyOptIn): AlertResult | null {
    if (this.current === 'OFF' || this.lastUsableFixAtMs === null) return null;
    if (nowMs - this.lastUsableFixAtMs <= ALERT_CONFIG.gpsStaleMs) return null;
    return this.grayResult(nowMs, optIn, 'GPS_STALE_WATCHDOG', null, nowMs - this.lastUsableFixAtMs);
  }

  processSample(s: PositionSample, optIn: FamilyOptIn, nowMs: number = Date.now()): AlertResult {
    const cfg = ALERT_CONFIG;
    const reasonCodes: string[] = [];
    if (!isNum(s.lat) || !isNum(s.lng) || Math.abs(s.lat) > 90 || Math.abs(s.lng) > 180)
      return this.grayResult(nowMs, optIn, 'INVALID_COORDS', s.accuracyM, null);
    const fixAgeMs = nowMs - s.timestampMs;
    if (fixAgeMs < -cfg.gpsFutureSkewMs)
      return this.grayResult(nowMs, optIn, 'GPS_TIMESTAMP_FUTURE', s.accuracyM, fixAgeMs);
    if (this.zones.length === 0)
      return this.grayResult(nowMs, optIn, 'NO_ZONE_DATA', s.accuracyM, fixAgeMs);
    // Fail-closed: sai số > 200 m hoặc fix cũ > 60 s → xám, không xanh an toàn.
    if (!isNum(s.accuracyM) || s.accuracyM > cfg.gpsMaxAccuracyM || fixAgeMs > cfg.gpsStaleMs)
      return this.grayResult(nowMs, optIn, 'GPS_STALE_OR_INACCURATE', s.accuracyM, fixAgeMs);
    const accuracyM = s.accuracyM;
    const quality: 'good' | 'degraded' =
      accuracyM <= cfg.gpsGoodAccuracyM && fixAgeMs <= cfg.gpsFreshMs ? 'good' : 'degraded';
    if (quality === 'degraded') reasonCodes.push('GPS_DEGRADED');

    // Cổng nhảy vị trí (teleport): cần 2 mẫu liên tiếp cùng chỗ mới mới chấp nhận.
    if (this.prev) {
      const jumpM = haversineM(this.prev, s);
      const dtJump = Math.max(0.001, (s.timestampMs - this.prev.timestampMs) / 1000);
      if (jumpM / dtJump > cfg.teleportSpeedMps && jumpM > accuracyM + 50) {
        if (this.suspect && haversineM(this.suspect, s) <= accuracyM + 50) {
          this.suspect = null; this.anchor = null; this.prevDist = null; this.vCloseSmooth = null;
          reasonCodes.push('GPS_JUMP_CONFIRMED_NEW_POSITION');
        } else {
          this.suspect = s;
          return this.grayResult(nowMs, optIn, 'GPS_JUMP_SUSPECT', accuracyM, fixAgeMs);
        }
      } else this.suspect = null;
    }

    // Tốc độ: thiết bị báo trước, suy từ 2 mẫu sau.
    let speedMps: number | null = isNum(s.speedMps) && s.speedMps >= 0 ? s.speedMps : null;
    if (speedMps === null && this.prev) {
      const dtS = (s.timestampMs - this.prev.timestampMs) / 1000;
      if (dtS > 0.2) speedMps = haversineM(this.prev, s) / dtS;
    }

    // Heading: thiết bị (chỉ khi tốc độ ≥ 0,5 m/s) → suy từ dịch chuyển qua điểm neo.
    if (isNum(s.headingDeg) && speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps) {
      this.headingDeg = norm360(s.headingDeg);
    } else if (this.anchor && speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps) {
      const movedM = haversineM(this.anchor, s);
      if (movedM >= Math.max(cfg.headingAnchorMinM, cfg.headingAnchorAccuracyFactor * accuracyM)) {
        this.headingDeg = bearingDeg(this.anchor, s);
        this.anchor = { lat: s.lat, lng: s.lng };
      }
    }
    if (!this.anchor) this.anchor = { lat: s.lat, lng: s.lng };
    // Đứng yên / chưa rõ tốc độ: heading không dùng để kết luận hướng tới.
    const headingForDecision =
      speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps ? this.headingDeg : null;
    if (headingForDecision === null) reasonCodes.push('HEADING_UNKNOWN_OR_LOW_SPEED');

    // Khoảng cách tới mép mọi vùng; vùng gần nhất chi phối.
    const assessed = this.zones.map(z => distanceToZoneEdge(s, z))
      .sort((a, b) => a.distanceM - b.distanceM);
    const near = assessed[0];
    const distanceM = near.distanceM;

    // vClose: tốc độ khoảng cách giảm (dương = đang gần lại), làm mượt EMA.
    if (this.prevDist && this.prevDist.zoneId === near.zone.id) {
      const dtC = (s.timestampMs - this.prevDist.atMs) / 1000;
      if (dtC >= 0.5 && dtC <= 60) {
        const raw = clamp((this.prevDist.distanceM - distanceM) / dtC, -15, 15);
        this.vCloseSmooth = this.vCloseSmooth === null ? raw : 0.4 * raw + 0.6 * this.vCloseSmooth;
      }
    } else this.vCloseSmooth = null;
    this.prevDist = { zoneId: near.zone.id, distanceM, atMs: s.timestampMs };
    const vCloseMps = this.vCloseSmooth;

    // Góc lệch heading–bearing + xác nhận hướng tới ≥ 3 mẫu, khoảng cách đang giảm.
    const angleDiff = headingForDecision !== null && near.bearingToEdgeDeg !== null
      ? angleDiffDeg(headingForDecision, near.bearingToEdgeDeg) : null;
    const rawToward = angleDiff !== null && vCloseMps !== null && speedMps !== null &&
      angleDiff <= cfg.towardAngleDeg && vCloseMps >= cfg.towardClosingMps &&
      speedMps >= cfg.minSpeedForHeadingMps;
    this.towardStreak = rawToward ? this.towardStreak + 1 : 0;
    const towardConfirmed = this.towardStreak >= cfg.towardConfirmSamples;
    const towardHold = angleDiff !== null && vCloseMps !== null &&
      angleDiff <= cfg.towardHoldAngleDeg && vCloseMps >= cfg.towardHoldClosingMps;
    const away = speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps && vCloseMps !== null &&
      ((angleDiff !== null && angleDiff >= cfg.awayAngleDeg && vCloseMps <= cfg.towardHoldClosingMps) ||
       vCloseMps <= cfg.awayClosingMps);
    if (towardConfirmed) reasonCodes.push('TOWARD_CONFIRMED');
    if (away) reasonCodes.push('MOVING_AWAY');
    if (near.inside) reasonCodes.push('INSIDE_ZONE');

    // Mức đích thô. Đi xa/ngang/đứng yên trong 2 km → CAUTION_CLOSE, không thẻ gia đình.
    let desired: AlertLevel;
    if (near.inside || distanceM < cfg.dangerMaxM) desired = 'DANGER_STOP';
    else if (distanceM <= cfg.strongMaxM && towardConfirmed) desired = 'STRONG';
    else if (distanceM <= cfg.warnMaxM && towardConfirmed) desired = 'WARN';
    else if (away) desired = 'MONITOR'; // đi xa rõ ràng: hạ từng bậc về Theo dõi, không báo gia đình
    else if (distanceM <= cfg.warnMaxM) desired = 'CAUTION_CLOSE';
    else desired = 'MONITOR';
    // Hysteresis giữ mức trong dải đệm +150–200 m khi vẫn hướng tới (giữ).
    const prevLevel: AlertLevel = this.current === 'OFF' ? 'MONITOR' : this.current;
    if (prevLevel === 'DANGER_STOP' && !near.inside && distanceM <= cfg.dangerExitM)
      desired = 'DANGER_STOP';
    else if (prevLevel === 'STRONG' && distanceM <= cfg.strongExitM && towardHold &&
             RANK[desired] < RANK.STRONG) desired = 'STRONG';
    else if (prevLevel === 'WARN' && distanceM <= cfg.warnExitM && towardHold &&
             RANK[desired] < RANK.WARN) desired = 'WARN';

    // Chuyển mức: leo ngay; hạ từng bậc sau xác nhận điều kiện ra.
    let pendingDowngrade = false;
    if (RANK[desired] > RANK[prevLevel]) {
      this.current = desired; this.exitStreak = 0;
      reasonCodes.push(`LEVEL_${prevLevel}_TO_${desired}`);
    } else if (RANK[desired] < RANK[prevLevel]) {
      const exitReady =
        prevLevel === 'DANGER_STOP' ? !near.inside && distanceM > cfg.dangerExitM && !towardHold
        : prevLevel === 'STRONG' ? distanceM > cfg.strongExitM || away
        : distanceM > cfg.warnExitM || away; // WARN / CAUTION_CLOSE
      this.exitStreak = exitReady ? this.exitStreak + 1 : 0;
      if (this.exitStreak >= cfg.downgradeConfirmSamples) {
        this.current = BY_RANK[Math.max(RANK[desired], RANK[prevLevel] - 1)]; // hạ tối đa 1 bậc
        this.exitStreak = 0;
        reasonCodes.push(`LEVEL_${prevLevel}_TO_${this.current}`);
      } else {
        this.current = prevLevel; pendingDowngrade = true;
        reasonCodes.push('HYSTERESIS_HOLD');
      }
    } else { this.current = desired; this.exitStreak = 0; }
    const level = this.current;

    // Thẻ gia đình mô phỏng: chỉ sự kiện vào/leo mức, opt-in hai phía, cooldown.
    let familyEvent: FamilyEvent | null = null;
    const bothOptIn = optIn.familyOptInStudent && optIn.familyOptInFamily;
    if (RANK[level] < RANK.WARN) this.pendingFamilyRank = 0;
    const enteredOrEscalated = RANK[level] >= RANK.WARN && RANK[level] > RANK[prevLevel];
    if (enteredOrEscalated) this.pendingFamilyRank = Math.max(this.pendingFamilyRank, RANK[level]);

    if (RANK[level] >= RANK.WARN && this.pendingFamilyRank >= RANK.WARN) {
      const sendLevel = BY_RANK[Math.min(this.pendingFamilyRank, RANK[level])];
      const cooldownMs = cfg.familyCooldownMs[sendLevel as keyof typeof cfg.familyCooldownMs] ?? 0;
      const inCooldown = this.lastFamilyAtMs !== null && nowMs - this.lastFamilyAtMs < cooldownMs;
      const suppressed = inCooldown && RANK[sendLevel] <= this.lastFamilyRank &&
        !(this.lastFamilyDistanceM !== null &&
          distanceM <= this.lastFamilyDistanceM - cfg.familyReenterCloserM);
      if (!bothOptIn) reasonCodes.push('FAMILY_BLOCKED_OPT_IN'); // thẻ chờ, không mất
      else if (quality === 'degraded' && sendLevel === 'WARN')
        reasonCodes.push('FAMILY_PENDING_GPS_QUALITY');          // thẻ chờ GPS tốt lại
      else if (suppressed) {
        this.pendingFamilyRank = 0;
        reasonCodes.push('FAMILY_SUPPRESSED_COOLDOWN');
      } else {
        const kind = sendLevel === 'DANGER_STOP' ? 'ENTER_DANGER'
          : sendLevel === 'STRONG' ? 'ESCALATE_STRONG' : 'ENTER_WARN';
        familyEvent = this.familyCard(kind, sendLevel, near.zone, nowMs, !enteredOrEscalated);
        this.lastFamilyAtMs = nowMs; this.lastFamilyRank = RANK[sendLevel];
        this.lastFamilyDistanceM = distanceM; this.pendingFamilyRank = 0;
        reasonCodes.push(`FAMILY_EVENT_${kind}`);
      }
    } else if (RANK[level] >= RANK.STRONG && bothOptIn && optIn.familyAcknowledged !== true &&
               this.lastFamilyAtMs !== null && this.lastFamilyRank >= RANK[level] &&
               nowMs - this.lastFamilyAtMs >=
                 (cfg.familyCooldownMs[level as keyof typeof cfg.familyCooldownMs] ?? Infinity)) {
      familyEvent = this.familyCard(
        level === 'DANGER_STOP' ? 'REMINDER_DANGER' : 'REMINDER_STRONG', level, near.zone, nowMs, false);
      this.lastFamilyAtMs = nowMs; this.lastFamilyDistanceM = distanceM;
      reasonCodes.push('FAMILY_EVENT_REMINDER');
    }

    this.prev = s;
    this.lastUsableFixAtMs = s.timestampMs;
    this.graySinceMs = null; this.grayFamilySent = false;

    const [title, baseAction] = TEXT[level];
    const nextAction = away && RANK[level] >= RANK.WARN
      ? 'Tiếp tục đi ra xa vùng mô phỏng theo đường an toàn đã biết, rồi liên hệ người thân/giáo viên.'
      : baseAction;
    return {
      banner: ALERT_BANNER, level, retainedLevel: level, title, nextAction,
      distanceM, inside: near.inside, zone: near.zone,
      headingDeg: headingForDecision, bearingToEdgeDeg: near.bearingToEdgeDeg,
      angleDiffDeg: angleDiff, speedMps, vCloseMps,
      etaSec: vCloseMps !== null && vCloseMps > cfg.towardClosingMps && !near.inside
        ? distanceM / vCloseMps : null,
      towardConfirmed, quality, accuracyM, fixAgeMs,
      pendingDowngrade, familyEvent, reasonCodes,
    };
  }
}

/* ---------- Bật/tắt GPS thật: CHỈ gọi startGps() từ nút bấm của học sinh ---------- */
export type GpsState = 'off' | 'requesting' | 'active' | 'denied' | 'unsupported' | 'sim';

export class TripGuard {
  private engine: AlertEngine;
  private onUpdate: (r: AlertResult) => void;
  private getOptIn: () => FamilyOptIn;
  private watchId: number | null = null;
  private watchdog: ReturnType<typeof setInterval> | null = null;
  private sim: SimMover | null = null;
  state: GpsState = 'off';

  constructor(zones: HazardZone[], onUpdate: (r: AlertResult) => void,
              getOptIn: () => FamilyOptIn) {
    this.engine = new AlertEngine(zones);
    this.onUpdate = onUpdate;
    this.getOptIn = getOptIn;
  }

  /** CHỈ gọi trong handler nút "Bật bảo vệ chuyến đi". Không gọi khi mở trang/chọn tỉnh. */
  startGps(): void {
    this.stop();
    if (!('geolocation' in navigator)) { this.state = 'unsupported'; return; }
    this.state = 'requesting';
    this.watchId = navigator.geolocation.watchPosition(
      pos => {
        this.state = 'active';
        this.onUpdate(this.engine.processSample({
          lat: pos.coords.latitude, lng: pos.coords.longitude,
          accuracyM: isNum(pos.coords.accuracy) ? pos.coords.accuracy : null,
          speedMps: isNum(pos.coords.speed) ? pos.coords.speed : null,
          headingDeg: isNum(pos.coords.heading) ? pos.coords.heading : null,
          timestampMs: pos.timestamp || Date.now(), source: 'gps',
        }, this.getOptIn()));
      },
      err => {
        if (err.code === err.PERMISSION_DENIED) { this.state = 'denied'; this.stopWatchOnly(); }
        // TIMEOUT / POSITION_UNAVAILABLE: giữ watch để tự hồi, watchdog sẽ đưa về xám nếu quá 60 s.
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
      // maximumAge: 0 — không nhận vị trí cũ từ bộ đệm trình duyệt (tốn pin hơn, ghi rõ cho học sinh).
    );
    this.watchdog = setInterval(() => {
      const stale = this.engine.checkStale(Date.now(), this.getOptIn());
      if (stale) this.onUpdate(stale);
    }, 5_000);
  }

  startSimulation(opts: SimOptions): SimMover {
    this.stop();
    this.state = 'sim';
    this.sim = new SimMover(opts, s => this.onUpdate(this.engine.processSample(s, this.getOptIn())));
    this.sim.start();
    return this.sim; // giao diện giữ tham chiếu để đổi hướng/tốc độ/sai số giả lập
  }

  private stopWatchOnly(): void {
    if (this.watchId !== null) navigator.geolocation.clearWatch(this.watchId);
    this.watchId = null;
    if (this.watchdog) clearInterval(this.watchdog);
    this.watchdog = null;
  }

  /** Nút Tắt: clearWatch + dừng mô phỏng + xóa trạng thái RAM. */
  stop(): void {
    this.stopWatchOnly();
    if (this.sim) { this.sim.stop(); this.sim = null; }
    this.engine.reset();
    this.state = 'off';
  }
}

/* ---------- Điểm mô phỏng di chuyển: cùng định dạng mẫu, cùng alert engine ---------- */
export interface SimOptions {
  start: LatLng; headingDeg?: number; speedMps?: number;
  accuracyM?: number; tickMs?: number;
}

export class SimMover {
  private pos: LatLng;
  headingDeg: number;
  speedMps: number;
  accuracyM: number;
  private tickMs: number;
  private emit: (s: PositionSample) => void;
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastAtMs = 0;

  constructor(opts: SimOptions, emit: (s: PositionSample) => void) {
    this.pos = { ...opts.start };
    this.headingDeg = norm360(opts.headingDeg ?? 0);
    this.speedMps = opts.speedMps ?? 1.4;   // đi bộ; xe đạp 4; xe máy 8,3 (demo có thể nhanh hơn, ghi rõ)
    this.accuracyM = opts.accuracyM ?? 5;   // cho chỉnh 5/30/100/250 để demo GPS yếu → xám
    this.tickMs = opts.tickMs ?? 500;
    this.emit = emit;
  }

  start(): void {
    this.lastAtMs = Date.now();
    this.push();
    this.timer = setInterval(() => this.step(), this.tickMs);
  }
  stop(): void { if (this.timer) clearInterval(this.timer); this.timer = null; }
  pause(): void { this.stop(); this.speedMps = 0; this.push(); } // đứng yên: heading phải thành chưa rõ

  private step(): void {
    const now = Date.now(), dtS = (now - this.lastAtMs) / 1000;
    this.lastAtMs = now;
    if (this.speedMps > 0)
      this.pos = destinationPoint(this.pos, this.headingDeg, this.speedMps * dtS);
    this.push();
  }
  private push(): void {
    this.emit({
      lat: this.pos.lat, lng: this.pos.lng, accuracyM: this.accuracyM,
      speedMps: this.speedMps,
      headingDeg: this.speedMps >= ALERT_CONFIG.minSpeedForHeadingMps ? this.headingDeg : null,
      timestampMs: Date.now(), source: 'simulation',
    });
  }
  setHeading(d: number): void { this.headingDeg = norm360(d); }
  turn(deltaDeg: number): void { this.setHeading(this.headingDeg + deltaDeg); }
  setSpeed(mps: number): void { this.speedMps = Math.max(0, mps); }
  setAccuracy(m: number): void { this.accuracyM = m; }
  headToward(target: LatLng): void { this.setHeading(bearingDeg(this.pos, target)); }
  headAwayFrom(target: LatLng): void { this.setHeading(bearingDeg(target, this.pos)); }
  headTangential(target: LatLng): void { this.setHeading(bearingDeg(this.pos, target) + 90); }
  get position(): LatLng { return { ...this.pos }; }
}
```

### Cách gắn vào trang (tối thiểu)

```ts
const guard = new TripGuard(
  [
    { id: 'LS-1', name: 'Vùng sườn dốc nhạy cảm A (MÔ PHỎNG)', kind: 'circle',
      center: { lat: 21.95, lng: 106.62 }, radiusM: 1200 },
    { id: 'LS-2', name: 'Vùng ven suối chân taluy B (MÔ PHỎNG)', kind: 'polygon',
      ring: [ { lat: 21.63, lng: 107.01 }, { lat: 21.64, lng: 107.03 },
              { lat: 21.61, lng: 107.04 }, { lat: 21.60, lng: 107.02 } ] },
  ],
  result => renderAlert(result), // vẽ mức + khoảng cách + hướng + sai số ±m + thẻ gia đình mô phỏng
  () => ({ familyOptInStudent: tripProtectionOn, familyOptInFamily: familyAgreed }),
);
btnBatBaoVe.onclick = () => guard.startGps();   // GPS thật chỉ từ nút này
btnTat.onclick = () => guard.stop();            // clearWatch + xóa trạng thái

// Mô phỏng: xuất phát cách mép vùng ~2,5 km, chạy về phía vùng qua đúng alert engine
const sim = guard.startSimulation({ start: { lat: 21.95, lng: 106.585 }, speedMps: 4, accuracyM: 5 });
sim.headToward({ lat: 21.95, lng: 106.62 });
// sim.headAwayFrom(...) / sim.headTangential(...) / sim.turn(±15) / sim.setSpeed(1.4)
// sim.setAccuracy(250)  → demo sai số > 200 m: xám CHƯA ĐỦ DỮ LIỆU, không thẻ gia đình
```

### Kiểm tra nhanh (unit)

```ts
haversineM({ lat: 10, lng: 105 }, { lat: 11, lng: 105 });        // ≈ 111195 (1° vĩ độ)
bearingDeg({ lat: 10, lng: 105 }, { lat: 11, lng: 105 });        // 0 (hướng Bắc)
angleDiffDeg(350, 10);                                            // 20
pointInPolygon({ lat: 9.955, lng: 105.555 },
  [{ lat: 9.96, lng: 105.54 }, { lat: 9.97, lng: 105.56 },
   { lat: 9.95, lng: 105.57 }, { lat: 9.94, lng: 105.55 }]);     // true
distanceToZoneEdge({ lat: 9.95, lng: 105.55 },
  { id: 'x', name: 'x', kind: 'circle', center: { lat: 9.95, lng: 105.55 }, radiusM: 600 });
// → inside: true, distanceM: 0
```

---

## 10. Chế độ mô phỏng di chuyển (không cần GPS thật)

Mục đích: demo trước lớp/giám khảo và tự kiểm chứng logic khi không ra hiện trường. Điểm mô phỏng **phải** đi qua cùng `AlertEngine.processSample()` như GPS thật — cấm viết luật cảnh báo riêng cho mô phỏng.

- **Điều khiển bắt buộc:** Chạy/Dừng (đứng yên), **Đi về phía vùng / Đi xa vùng / Đi ngang (tiếp tuyến)**, quay trái/phải 15°, thanh trượt tốc độ (đi bộ 1,4 m/s · xe đạp 4 m/s · xe máy 8,3 m/s; tốc độ demo nhanh hơn phải ghi rõ “demo nhanh”), đặt lại điểm xuất phát (bấm trên bản đồ), chỉnh sai số giả lập 5/30/100/250 m để demo GPS suy giảm/xám.
- **Nhịp phát mẫu:** 500 ms/lần bằng `setInterval`; mỗi tick dời điểm theo `destinationPoint(pos, headingDeg, speedMps × Δt)` (mục 4.3). Mẫu ghi `source: 'simulation'`, `timestampMs: Date.now()`.
- **Nhãn:** điểm, mọi cảnh báo và thẻ gia đình sinh từ mô phỏng đều gắn **MÔ PHỎNG**; thẻ ghi `simulation: true` và **không gửi thật** đi đâu.
- **Kịch bản demo chuẩn ~60 giây:** xuất phát cách mép vùng ~2,5 km → đi tới (xe đạp) → streak hướng tới tích lũy từ ngoài 2 km → qua mốc 2 km vào `WARN` + thẻ gia đình mô phỏng → 1 km `STRONG` → 500 m `DANGER_STOP` → bấm “Đi xa vùng” thấy khoảng cách tăng, mức hạ từng bậc sau hysteresis + xác nhận → đặt sai số giả lập 250 m thấy xám **CHƯA ĐỦ DỮ LIỆU** và gia đình không bị kích hoạt → bấm Tắt về `OFF`.

## 11. Trạng thái GPS để giao diện hiển thị đúng

| Trạng thái | Nghĩa | Giao diện phải nói |
|---|---|---|
| `off` | Chưa bấm bật / đã tắt | “Bảo vệ chuyến đi đang tắt. Vị trí không được đọc.” |
| `requesting` | Đã bấm, chờ fix đầu / GPS yếu | “Đang chờ tín hiệu GPS…” |
| `active` | Có mẫu dùng được, tươi | Mức cảnh báo + khoảng cách tới mép + hướng + sai số ±m + giờ dữ liệu |
| suy giảm (`quality: 'degraded'`) | Sai số 100–200 m hoặc tuổi fix 15–60 s | Vẫn cảnh báo học sinh + “GPS chưa thật chính xác (±X m)”; chưa sinh thẻ gia đình ở `WARN` |
| `UNKNOWN_GRAY` | Sai số > 200 m / fix cũ > 60 s / mất tín hiệu / mẫu nhảy nghi ngờ | “Chưa đủ dữ liệu mới — không coi là an toàn”, giữ mức gần nhất nếu đang cao |
| `denied` | Bị từ chối quyền vị trí | Hướng dẫn bật quyền vị trí trong trình duyệt + nút dùng mô phỏng; không hỏi lại liên tục |
| `unsupported` | Trình duyệt không có GPS | Chỉ dùng mô phỏng di chuyển |
| `sim` | Đang mô phỏng | Nhãn **MÔ PHỎNG** rõ trên điểm và mọi cảnh báo |

Kèm mọi mức: tên vùng + chữ “(mô phỏng)”, vòng sai số quanh điểm học sinh trên bản đồ, đoạn thẳng tới `nearestEdgePoint` (chỉ để minh họa khoảng cách — **không** phải tuyến đường, không vẽ xuyên vùng), mũi tên heading chỉ khi tốc độ ≥ 0,5 m/s.

## 12. Kịch bản kiểm thử bắt buộc (chạy trước khi ghép/demo)

| # | Chuỗi đầu vào | Kết quả bắt buộc |
|---|---|---|
| 1 | Mở trang, chọn tỉnh, xem bản đồ — không bấm bật | Không gọi `watchPosition`; trạng thái `OFF`; không tọa độ nào được đọc/lưu/gửi |
| 2 | 2,6 km, hướng tới vùng, GPS tốt, nhiều mẫu | `MONITOR`, không thẻ gia đình; câu chữ không kết luận “an toàn”; streak hướng tới đang tích lũy |
| 3 | Tiến vào 1,8 km, góc lệch ≤ 45°, khoảng cách giảm | Mẫu 1–2 chưa đủ xác nhận: `CAUTION_CLOSE`; mẫu thứ 3 liên tiếp: `WARN` + đúng 1 thẻ `ENTER_WARN`; các mẫu sau cùng điều kiện: không thẻ lặp |
| 4 | Đang `WARN`, xuống 900 m vẫn hướng tới | `STRONG` + thẻ `ESCALATE_STRONG` dù còn cooldown của `WARN` |
| 5 | 420 m bất kể hướng, hoặc `inside = true` | `DANGER_STOP` ngay trong 1 mẫu + thẻ `ENTER_DANGER`; hành động dừng/liên hệ; không tuyến xuyên vùng ở bất kỳ đâu |
| 6 | 1,5 km đi ngang (góc lệch ~90°, khoảng cách không giảm) / đứng yên / đi xa | `CAUTION_CLOSE` (hoặc giữ mức cũ theo hysteresis), **không** thẻ gia đình |
| 7 | Đang `DANGER_STOP`, GPS mất tín hiệu > 60 s | `UNKNOWN_GRAY` giữ `DANGER_STOP`; sau 60 s xám đúng 1 thẻ `GPS_LOST_AFTER_DANGER`; không về `MONITOR` |
| 8 | Sai số GPS 250 m ở 3 km; hoặc fix cũ 61 s | `UNKNOWN_GRAY` (không phải Theo dõi/xanh), câu “chưa đủ dữ liệu không có nghĩa là an toàn”, không thẻ |
| 9 | 1,5 km hướng tới nhưng một phía chưa opt-in | Học sinh vẫn `WARN`; `familyEvent: null`, lý do `FAMILY_BLOCKED_OPT_IN`; opt-in đủ sau đó khi vẫn `WARN` thì thẻ chờ phát bù `delayed: true` |
| 10 | Dao động 1990 m ↔ 2010 m hướng tới nhiều mẫu sau khi đã `WARN` | Giữ `WARN` ổn định (đệm ra 2200 m), không nhấp nháy, không thẻ lặp |
| 11 | Đang `WARN`, quay đầu đi xa rõ ràng, giữ đủ mẫu xác nhận | Hạ từng bậc, không thẻ khi hạ; trong lúc chờ hạ, hành động là “tiếp tục đi ra xa…” |
| 12 | Vào lại `WARN` trong 15 phút sau thẻ trước, khoảng cách tương đương | Không thẻ lặp (`FAMILY_SUPPRESSED_COOLDOWN`); gần hơn thẻ trước ≥ 300 m hoặc leo `STRONG` thì phát |
| 13 | Đang `STRONG` quá 10 phút, gia đình chưa xác nhận / đã xác nhận | Chưa xác nhận: đúng 1 thẻ `REMINDER_STRONG`; đã xác nhận: không nhắc |
| 14 | Điểm GPS nhảy > 35 m/s xa bất thường 1 mẫu rồi quay lại | Mẫu nhảy bị `suspect`, mức không đổi theo điểm nhảy, không thẻ; 2 mẫu liên tiếp cùng chỗ mới mới chấp nhận vị trí mới |
| 15 | Heading suy từ dịch chuyển: rung tại chỗ < `max(25 m, 2×sai số)`, tốc độ < 0,5 m/s | Không kết luận hướng tới; không `WARN`/`STRONG`, không thẻ gia đình |
| 16 | Bấm Tắt giữa lúc đang `WARN` | `clearWatch` được gọi, timer dừng, trạng thái RAM xóa, về `OFF`; mở lại phải bấm bật mới đọc GPS |
| 17 | Mô phỏng: đi tới → đi xa → đi ngang → sai số giả lập 250 m | Cùng một engine cho kết quả như GPS thật tương đương; mọi cảnh báo/thẻ gắn nhãn MÔ PHỎNG, không gửi thật |
| 18 | Vùng polygon: điểm trong đa giác; điểm ngoài gần một cạnh | Trong: `inside`, khoảng cách 0; ngoài: khoảng cách = min tới cạnh, bearing tới điểm mép gần nhất đúng phía |

Cổng nghiệm thu phần này (đề xuất): 18/18 kịch bản đúng trên bản ghép; 0 rò vị trí (kiểm tra network/storage: không tọa độ rời khỏi máy); banner nguyên văn mọi màn hình; không câu chữ cấm mục 7; thẻ gia đình không chứa tọa độ/vị trí trực tiếp; một hành động tiếp theo duy nhất mỗi mức. Hiệu quả thật của ngưỡng (báo oan/bỏ sót với học sinh đi bộ/đi xe đạp thật, GPS thật trong sân trường) vẫn **CHƯA ĐO** — chỉ đo bằng kịch bản mô phỏng có nhãn và thử GPS thật trong khu vực an toàn do giáo viên tổ chức, không bao giờ thử bằng cách cho học sinh tiến vào vùng nguy hiểm thật.

## 13. Giới hạn phải nói thẳng khi thuyết trình

1. Vùng nguy cơ là **mô phỏng**; chưa có dữ liệu sạt lở/ngập chính thức theo thời gian thực đã khóa nguồn, chưa đo hiệu quả cảnh báo trên học sinh thật (**CHƯA ĐO**). Không dùng để quyết định thật.
2. GPS điện thoại sai số thường 5–30 m ngoài trời, tệ hơn nhiều trong nhà/dưới tán cây/hẻm núi; heading khi đi chậm/đứng yên không tin cậy — logic xử lý bằng cổng tốc độ 0,5 m/s + điểm neo dịch chuyển `max(25 m, 2×sai số)` + xác nhận 3 mẫu, nhưng không xóa hết nhiễu.
3. Cảnh báo dựa trên đường thẳng tới mép vùng, **không biết đường đi thực tế** (sông, cầu, đường vòng): “đang hướng tới” là hướng địa lý + khoảng cách đang giảm, không phải dự đoán lộ trình.
4. Trang web chỉ chạy khi mở; khóa màn hình/đóng tab có thể dừng `watchPosition` tùy trình duyệt — đây là công cụ hỗ trợ học tập/cảnh giác, không phải thiết bị cứu hộ, không thay thế cảnh báo chính thức.
5. Thẻ gia đình trong bản này là **mô phỏng**: engine sinh sự kiện đúng điều kiện, chưa có kênh gửi thật; muốn vận hành thật cần opt-in thật hai phía, kênh gửi, người lớn chịu trách nhiệm và dữ liệu vùng đã khóa nguồn — ngoài phạm vi file này.
6. Ngưỡng 1–2 km / 500 m–1 km / < 500 m và mọi tham số `ALERT_CONFIG` là đề xuất thử nghiệm; trước pilot phải khóa một bộ số, ghi lý do, và đo báo oan/báo trễ theo phương tiện (đi bộ/xe đạp/xe máy) trong khu vực an toàn.

**Tuyên bố được phép:** “Đội thiết kế logic GPS minh bạch cho mô phỏng học tập: học sinh tự nguyện bật, vị trí tính trên máy không lưu/gửi, khoảng cách tới mép vùng + góc lệch hướng + tốc độ khoảng cách giảm quyết định mức cảnh báo, xác nhận 3 mẫu và hysteresis 150–200 m chống báo oan/nhấp nháy, GPS kém thì xám chứ không báo an toàn, gia đình chỉ nhận thẻ sự kiện mô phỏng khi hai phía đồng ý và không kèm vị trí trực tiếp.”

**Không được phép:** “hệ thống cảnh báo sạt lở”, “cảnh báo sớm cho gia đình” như tính năng thật đang vận hành, “đã kiểm chứng ngưỡng an toàn”, “theo dõi học sinh theo thời gian thực”.
