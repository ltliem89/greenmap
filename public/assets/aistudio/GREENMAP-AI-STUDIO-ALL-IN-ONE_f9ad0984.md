# GreenMap — Đặc tả ALL-IN-ONE dựng app trên Google AI Studio

> **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.** Vùng nguy cơ mẫu chưa phải dữ liệu chính thức. GPS tự nguyện, tính trên máy, không lưu/gửi vị trí. Gia đình opt-in sự kiện, không theo dõi liên tục. Hiệu quả **CHƯA ĐO**. **CHỌN TẠM — CHƯA ĐẠT R4-T**.
> File này tự chứa đủ để dựng app. Chi tiết sâu từng mảng nằm ở các file 01–08 cùng bộ; khi mâu thuẫn số liệu giữa các file, lấy file này + file 04 (dữ liệu) + file 05 (luật cảnh báo) làm chuẩn.

## 0. Yêu cầu cho AI dựng app

Dựng hoàn chỉnh web app **React + Vite + TypeScript + Leaflet** (leaflet thuần qua useRef/useEffect, KHÔNG react-leaflet để tránh xung đột version; chỉ cài `leaflet` + `@types/leaflet`). Tự viết toàn bộ code, tự kiểm tra build, tự sửa lỗi tới khi chạy được. Không hỏi lại trừ khi thiếu dữ liệu thật — thiếu thì dùng dữ liệu mô phỏng trong mục 4. Không API key, không biến môi trường chứa secret.

## 1. Sản phẩm — một luồng duy nhất

**Bản đồ chọn tỉnh → bấm tỉnh mở OpenStreetMap chi tiết tỉnh → lớp vùng nguy cơ lân cận → vị trí học sinh (mô phỏng hoặc GPS tự nguyện) xét hướng/khoảng cách tới vùng sạt lở → cảnh báo học sinh theo mức; gần 1–2 km và đang hướng tới thì thẻ báo gia đình mô phỏng opt-in.**

Không làm thêm: game, thêm tỉnh mở, hệ cảnh báo chính thức, dự đoán AI, IoT, gửi thông báo thật, theo dõi liên tục, chỉ đường xuyên vùng nguy hiểm.

Người dùng: học sinh (xem cảnh báo + một hành động tiếp theo), giáo viên/người trình bày (chạy demo mô phỏng), gia đình (chỉ xem thẻ sự kiện mô phỏng).

## 2. Màn hình và UX

Banner thường trực mọi màn, không đóng được: **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT**.

**Màn 1 — Chọn tỉnh:** lưới/bản đồ Việt Nam 34 tỉnh/thành; mở 3 tỉnh Lạng Sơn, An Giang, Cần Thơ (bấm được, màu nổi); 31 tỉnh/thành còn lại mờ + ổ khóa + chữ "đang khóa", không bấm được. Tiêu đề GreenMap, dòng phụ ghi mô phỏng học tập.

**Màn 2 — Bản đồ tỉnh:** Leaflet + tile `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, attribution **© OpenStreetMap contributors** luôn hiện, `fitBounds` theo bounds tỉnh. Vẽ vùng nguy cơ (circle đỏ/cam bán trong suốt + nhãn tên + "MÔ PHỎNG"), vòng đệm 500 m/1 km/2 km quanh vùng gần nhất nếu vẽ được gọn, điểm học sinh + mũi tên hướng đi. Nút quay lại chọn tỉnh. Tile lỗi/mất mạng: hiện sơ đồ lớp nguy cơ + danh sách vùng dạng chữ + nút Thử lại, không trắng trang. Không prefetch/tải tile hàng loạt/offline từ tile.openstreetmap.org.

**Panel cảnh báo** (mobile: bottom sheet; desktop: cột phải): mức cảnh báo (màu + icon + chữ), khoảng cách tới mép vùng gần nhất (m/km, kèm ± sai số), trạng thái hướng: Đang hướng tới / Đang đi xa / Đi ngang / Đứng yên / Chưa rõ, tên vùng gần nhất, **một hành động tiếp theo**, độ tươi dữ liệu. Màu: Theo dõi vàng nhạt, Cảnh báo cam, Cảnh báo mạnh đỏ, Dừng lại đỏ đậm, Chưa đủ dữ liệu xám. **Cấm xanh "an toàn"**. Tương phản ≥4.5:1, chữ thân ≥16 px, nút chạm ≥48 px, không tràn ngang ở 360 px.

**Điều khiển vị trí:** hai tab: (a) **Mô phỏng di chuyển** — Chạy/Dừng, hướng Tới vùng/Xa vùng/Rẽ trái/Rẽ phải, thanh tốc độ; điểm bắt đầu cách mép vùng gần nhất ~2,3–2,4 km, tốc độ mặc định chạy qua đủ mốc 2 km→500 m trong <2 phút. (b) **GPS thật** — nút "Bật bảo vệ chuyến đi" mới gọi `watchPosition`; hộp đồng ý ngắn trước khi xin quyền; nút Tắt gọi `clearWatch`, xóa điểm khỏi màn hình; bị từ chối/timeout/iframe chặn → thông báo tiếng Việt rõ + gợi ý mô phỏng. Ghi rõ: đóng trang/khóa màn hình là không bảo vệ.

**Gia đình:** toggle opt-in mặc định TẮT ("Gia đình nhận sự kiện cảnh báo — mô phỏng"). Khi bật và cảnh báo vào mức 1–2 km hướng tới (hoặc leo mức mạnh/dừng) thì hiện thẻ: thời điểm, dải khoảng cách, tên vùng, gợi ý liên hệ, chữ **MÔ PHỎNG — CHƯA GỬI THẬT**. Không tọa độ chính xác/lịch sử/tuyến. Cooldown 60 giây, chỉ sự kiện khi vào/leo mức.

Chữ từng mức (dùng nguyên văn hoặc tương đương):
- Theo dõi: "Đang theo dõi khoảng cách tới vùng nguy cơ mô phỏng. Chưa ghi nhận tiến gần — không bảo đảm an toàn." Hành động: "Tiếp tục quan sát, nghe hướng dẫn giáo viên/người lớn."
- Cảnh báo 1–2 km hướng tới: "Bạn đang hướng về vùng nguy cơ mô phỏng, còn khoảng 1–2 km." Hành động: "Dừng lại, đổi hướng tránh vùng, báo giáo viên/người thân."
- Cảnh báo mạnh 500 m–1 km: "Rất gần vùng nguy cơ mô phỏng và đang tiến tới." Hành động: "Dừng ngay nơi an toàn, gọi người thân/giáo viên."
- Dừng lại <500 m/trong vùng: "Đã vào gần/trong vùng nguy cơ mô phỏng." Hành động: "Dừng nơi an toàn gần nhất, liên hệ người thân/giáo viên. Không đi xuyên vùng."
- Xám: "Chưa đủ dữ liệu mới — không kết luận an toàn." Hành động: "Dừng nơi an toàn, kiểm tra bản tin chính thức/hỏi người lớn."

## 3. Kiến trúc code

```
src/
  main.tsx            (import leaflet/dist/leaflet.css TRƯỚC index.css)
  App.tsx             (màn chọn tỉnh / bản đồ tỉnh, banner)
  types.ts            (Province, RiskZone, StudentFix, AlertState, FamilyEvent)
  data/greenmapData.ts (34 tỉnh, 6 vùng mô phỏng mục 4)
  lib/geo.ts          (haversine, bearing, destinationPoint, distanceToZoneEdgeM, pointInPolygon)
  lib/alertEngine.ts  (hàm thuần/máy trạng thái cảnh báo mục 5, ALERT_CONFIG duy nhất)
  hooks/useGeolocation.ts (watchPosition khi bật, clearWatch khi tắt, không lưu/gửi)
  hooks/useSimulation.ts  (điểm chạy, đổi hướng, tốc độ; cùng alert engine)
  hooks/useAlertEngine.ts (nối vị trí → mức cảnh báo + thẻ gia đình)
  components/ProvincePicker.tsx, ProvinceMap.tsx (Leaflet useRef, invalidateSize, tileerror fallback),
             AlertPanel.tsx, SimulationControls.tsx, FamilyCard.tsx, SafetyBanner.tsx, RiskZoneList.tsx
```

Container bản đồ có chiều cao cố định (100%/min-height), marker học sinh dùng divIcon tránh 404 ảnh marker mặc định, hủy map khi unmount/đổi tỉnh chống lỗi StrictMode, đổi tỉnh reset mô phỏng + vẽ lại lớp nguy cơ. Vị trí chỉ ở RAM, không Context bền/localStorage/cookie/gửi mạng.

## 4. Dữ liệu (mẫu mô phỏng — nguồn chuẩn duy nhất)

```ts
type LatLng = [number, number]; // [lat, lng] WGS84
interface Province { id: string; name: string; status: "open" | "locked";
  center?: LatLng; bounds?: [LatLng, LatLng]; } // bounds chỉ khung fitBounds, KHÔNG phải ranh giới hành chính
interface RiskZone { id: string; provinceId: string; name: string;
  type: "landslide" | "flood" | "erosion"; level: 1 | 2 | 3;
  geometry: { kind: "circle"; center: LatLng; radiusM: number }
          | { kind: "polygon"; ring: LatLng[] };
  source: string; sourceDate: string; validUntil: string; uncertaintyM: number;
  isSimulation: true; description: string; action: string; }
```

3 tỉnh mở (tâm/bounds khung bao mô phỏng): Lạng Sơn center [21.85, 106.76] bounds [[21.15,105.95],[22.50,107.50]]; An Giang [10.52,105.12] [[9.95,104.65],[11.00,105.70]]; Cần Thơ [10.03,105.78] [[9.80,105.45],[10.25,106.10]]. 31 tỉnh/thành còn lại: chỉ id+name+status "locked" (danh sách 34 đơn vị hành chính hiện hành, đối chiếu bản đồ tầng 0 phía Tran khi chốt; không thêm tọa độ cho tỉnh khóa).

6 vùng mô phỏng (mỗi tỉnh 2, tên kèm "mô phỏng", source="Dữ liệu mô phỏng học tập — chưa phải dữ liệu chính thức", uncertaintyM 200–400, validUntil ghi ngày demo + ghi chú hết hạn → xám):
- Lạng Sơn: circle [21.95,106.62] r=1200 m landslide; [21.62,107.02] r=900 m landslide.
- An Giang: [10.62,105.05] r=1100 m flood; [10.38,105.28] r=800 m erosion.
- Cần Thơ: [10.045,105.79] r=900 m flood; [9.99,105.72] r=700 m flood.

Validation: tọa độ trong khung VN lat 8–24/lng 102–110; radiusM 100–10.000; thiếu nguồn/hết hạn → loại khỏi cảnh báo, hiện xám "chưa đủ dữ liệu", không kết luận an toàn. Thay dữ liệu thật sau này: record mới có nguồn + số hiệu + quyền dùng + người duyệt + hạn hiệu lực + bất định, qua kiểm chứng ≥2 nguồn rồi khóa; không nâng cấp record mô phỏng thành thật.

## 5. GPS / hướng / khoảng cách / cảnh báo

Hằng số trong một `ALERT_CONFIG`: ngưỡng 2000/1000/500 m; lệch hướng tối đa 45°; tốc độ tối thiểu tin heading 0,5 m/s; vClose tối thiểu 0,3 m/s; xác nhận hướng tới ≥3 mẫu liên tiếp; hysteresis hạ mức +150 m (ra 2150/1150/650 m); cooldown thẻ gia đình 60 s; sai số GPS >200 m hoặc fix cũ >60 s → xám; dải suy giảm sai số 100–200 m/fix 15–60 s vẫn cảnh báo học sinh nhưng chưa sinh thẻ gia đình mức 1–2 km. Ngưỡng là **đề xuất thử nghiệm, CHƯA ĐO**, khóa một bộ số trước pilot.

Công thức:
- Haversine khoảng cách 2 điểm, R=6.371.000 m. Bearing chuẩn 0–360°.
- Khoảng cách tới **mép** vùng: circle = max(0, dist(tâm) − radiusM), trong vùng = 0; polygon = 0 nếu point-in-polygon, ngược lại min khoảng cách tới các cạnh. Lấy vùng gần nhất.
- Heading: từ điểm neo tới điểm hiện tại, chỉ khi dịch chuyển ≥ max(25 m, 2×sai số) và tốc độ ≥0,5 m/s; chưa đủ → "Chưa rõ/Đứng yên".
- Góc lệch = chênh lệch tuyệt đối heading − bearing(tới điểm gần nhất của vùng), chuẩn hóa 0–180°.
- vClose = tốc độ giảm khoảng cách (làm mượt EMA). **Đang hướng tới** = lệch ≤45° + vClose ≥0,3 m/s + tốc độ ≥0,5 m/s, xác nhận ≥3 mẫu. Đi xa (vClose âm rõ), đi ngang (lệch ~90°), đứng yên: không leo mức, không thẻ gia đình.
- Mô phỏng dùng cùng engine: điểm chạy theo heading/tốc độ bằng destinationPoint, sai số giả lập nhỏ cố định, mẫu mỗi 1 giây.

Máy trạng thái `OFF | MONITOR | WARN | STRONG | DANGER_STOP | UNKNOWN_GRAY`:
| Mức | Điều kiện | Gia đình |
|---|---|---|
| MONITOR Theo dõi | >2 km, hoặc ≤2 km nhưng không hướng tới | Không |
| WARN Cảnh báo | 1–2 km + đang hướng tới | Thẻ mô phỏng nếu opt-in |
| STRONG Cảnh báo mạnh | 500 m–1 km + đang hướng tới | Thẻ leo mức |
| DANGER_STOP Dừng lại | <500 m hoặc trong vùng, bất kể hướng | Thẻ leo mức |
| UNKNOWN_GRAY Xám | Sai số >200 m / fix cũ >60 s / mất tín hiệu / dữ liệu hết hạn | Không sinh thẻ mới |

Leo mức: ngay khi đủ điều kiện. Hạ mức: từng bậc, phải ra xa hơn ngưỡng vào +150 m và không còn hướng tới bền vững, chống nhấp nháy quanh biên. Xám giữ hiển thị mức gần nhất kèm chữ chưa đủ dữ liệu, không tự hạ về theo dõi/an toàn.

## 6. An toàn / riêng tư / điều cấm

Demo chỉ mô phỏng; GPS thật chỉ người lớn tự nguyện thử. Opt-in tách riêng: bật GPS / cảnh báo trên máy / thẻ gia đình. Học sinh luôn thấy ai nhận thẻ và tắt/rút được. Cấm tuyệt đối: thu GPS/số điện thoại học sinh thật trong demo; lưu/gửi vị trí, tuyến, giờ đi-về, nhà/trường; chữ "an toàn tuyệt đối/tuyến an toàn/đã báo gia đình/cảnh báo chính thức/đã gửi thật"; polygon hư cấu thiếu nhãn mô phỏng; chỉ đường xuyên vùng; tile trái chính sách. Cảnh báo chính quyền/nhà trường luôn thắng app. Không kết luận pháp lý. Pilot học sinh+gia đình thật chỉ sau pilot người lớn đạt + đồng thuận trường/phụ huynh/học sinh + dữ liệu nguy cơ khóa nguồn.

## 7. Nghiệm thu tối thiểu trước demo

Chạy đủ: chọn được 3 tỉnh mở, 31 khóa không bấm được; bản đồ tỉnh + attribution hiện; tile lỗi có fallback; mô phỏng hướng tới qua 2,4 km → 1–2 km (cảnh báo + thẻ nếu opt-in) → 500 m–1 km (mạnh) → <500 m (dừng); đổi hướng đi xa hạ mức từng bậc không nhấp nháy; đi ngang/đứng yên gần không thẻ gia đình; opt-in tắt không thẻ; GPS sai số lớn/cũ/mất → xám; banner mô phỏng mọi màn; mobile 360 px không tràn. Unit test gợi ý: haversine 0,01° vĩ ≈1.112 m; bearing Bắc/Đông/Nam/Tây = 0/90/180/270°; khoảng cách mép circle trong/ngoài vùng; chuỗi engine hướng tới/đi xa.

Demo 2 phút: (0:00) chọn Lạng Sơn, nói rõ mô phỏng; (0:20) chạy mô phỏng hướng tới vùng sạt lở mẫu; (0:50) vào 1–2 km, cảnh báo + thẻ gia đình mô phỏng, đọc hành động tiếp theo; (1:20) tiếp tục tới mức mạnh/dừng; (1:40) đổi hướng đi xa, mức hạ, kết luận: dữ liệu mẫu, ngưỡng đề xuất, hiệu quả CHƯA ĐO, bước tiếp pilot người lớn + khóa nguồn dữ liệu.

## 8. Đầu ra yêu cầu từ AI Studio

Code chạy được ngay ở preview, build không lỗi, demo trọn luồng trên, báo cáo ngắn: đã dựng gì, cách chạy demo 2 phút, giới hạn còn lại. Gặp lỗi sửa tối thiểu đúng nguyên nhân, không viết lại toàn bộ, không đổi luật cảnh báo/dữ liệu mô phỏng thành dữ liệu thật.
