# 04 — Dữ liệu tỉnh và vùng nguy cơ (GreenMap, phạm vi thu hẹp)

> **Phạm vi:** bản đồ chọn tỉnh (tầng 0, phía Tran) → bấm tỉnh mở bản đồ OpenStreetMap chi tiết tỉnh (tầng 1) → lớp vùng nguy cơ lân cận → GPS xét vị trí/hướng/khoảng cách tới mép vùng → cảnh báo học sinh theo mức; gần 1–2 km và đang hướng tới thì tạo thẻ sự kiện gia đình **mô phỏng** (opt-in hai phía, không theo dõi liên tục).
>
> ⚠️ **MÔ PHỎNG/TỔNG HỢP — KHÔNG PHẢI BẢN ĐỒ NGUY CƠ THẬT.** Toàn bộ vùng nguy cơ, tâm tỉnh và khung bao (`bounds`) trong file này là dữ liệu mẫu để demo logic, lấy từ `prototype-greenmap-openmap-gps-canh-bao.html` (đối chiếu `v13-lane1-ban-do-openmap.md`, `v13-lane5-du-lieu-nguy-co.md`). Chưa cơ quan nào phê duyệt, không dùng để quyết định đi/tránh ngoài đời, không gửi cảnh báo gia đình thật từ dữ liệu này. Hiệu quả cảnh báo **CHƯA ĐO**.
>
> Nguyên tắc cứng: **fail-closed** — thiếu nguồn, hết hạn, hoặc dữ liệu không hợp lệ thì vùng chuyển **xám**, tắt cảnh báo từ vùng đó, ghi "chưa đủ dữ liệu mới". Tuyệt đối không suy ra "an toàn", không hiện trạng thái "an toàn tuyệt đối".

---

## 1. Quy ước chung

| Hạng mục | Quy ước |
|---|---|
| Hệ tọa độ | WGS84. Mọi cặp tọa độ viết dạng `[lat, lng]` (vĩ độ trước) để dùng thẳng với Leaflet. **Không** trộn với thứ tự `[lng, lat]` của GeoJSON; khi nhập dữ liệu GeoJSON phải đảo thứ tự một lần ở tầng nhập và kiểm tra lại. |
| Khoảng cách | Mét (`radiusM`, `uncertaintyM`). Khoảng cách cảnh báo đo tới **mép** vùng, không đo tới tâm. |
| Thời gian | ISO 8601 kèm múi giờ, ví dụ `2026-12-23T00:00:00+07:00`. |
| `bounds` | `[[latMin, lngMin], [latMax, lngMax]]` — khung bao gần đúng để `fitBounds`, **không phải ranh giới hành chính**. Ranh giới tỉnh (nhất là An Giang/Cần Thơ sau sắp xếp 2025) vẫn đang đối chiếu; không gọi khung này là ranh giới chính thức. |
| Tỉnh mở/khóa | Mở 3 tỉnh: Lạng Sơn, An Giang, Cần Thơ. 31 tỉnh/thành còn lại `locked`: bấm vào chỉ hiện "chưa mở trong bản này", không tải bản đồ chi tiết, không có vùng nguy cơ. |
| Riêng tư | Dữ liệu vùng là dữ liệu khu vực rộng. Không chứa tên học sinh, địa chỉ nhà/trường, hộ dân, số điện thoại, CCCD. Vị trí học sinh tính trên máy, không lưu vào dữ liệu vùng. |

---

## 2. Schema TypeScript

```ts
// ===== Kiểu cơ bản =====
export type LatLng = [lat: number, lng: number];          // WGS84, lat trước (Leaflet)
export type Bounds = [southWest: LatLng, northEast: LatLng];

export type ProvinceStatus = "open" | "locked";
export type RiskType = "landslide" | "flood" | "erosion"; // sạt lở | ngập | xói/sạt bờ
export type RiskLevel = 1 | 2 | 3;                        // 1 theo dõi · 2 thận trọng · 3 tránh xa
                                                          // (dữ liệu mô phỏng tối đa mức 2)

// Hình học vùng: hình tròn (tâm + bán kính) HOẶC đa giác (vòng điểm khép kín)
export type RiskGeometry =
  | { kind: "circle";  center: LatLng; radiusM: number }
  | { kind: "polygon"; ring: LatLng[] }; // ring khép kín: điểm đầu = điểm cuối, >= 4 điểm

// ===== Tỉnh =====
export interface Province {
  id: string;                 // slug ổn định: "lang-son" | "an-giang" | "can-tho" | ...
  name: string;               // "Lạng Sơn"
  status: ProvinceStatus;     // "open" mới được mở bản đồ chi tiết + lớp vùng nguy cơ
  center?: LatLng;            // tâm gần đúng để mở bản đồ — bắt buộc khi status="open"
  bounds?: Bounds;            // khung bao gần đúng để fitBounds — bắt buộc khi status="open",
                              // KHÔNG phải ranh giới hành chính chính thức
  // Tỉnh "locked": chỉ cần id + name + status. Không cần center/bounds/vùng nguy cơ.
}

// ===== Vùng nguy cơ =====
export interface RiskZone {
  id: string;                 // "SIM-LS-01" (mô phỏng) | "HZ-<tinh>-<nam>-<so>" (thật, khi có nguồn)
                              // id không đổi khi sửa nội dung; sửa nội dung thì tăng version
  provinceId: string;         // khớp Province.id của tỉnh chứa vùng
  name: string;               // tên hiển thị, dữ liệu mẫu phải kèm chữ "(MÔ PHỎNG)"
  type: RiskType;
  geometry: RiskGeometry;
  level: RiskLevel;           // mức minh họa của vùng; KHÔNG phải mức cảnh báo theo khoảng cách
                              // (mức cảnh báo 1–2 km / 500 m–1 km / <500 m do luật cảnh báo tính)
  source: string;             // nguồn truy vết được. Mô phỏng: ghi rõ "MÔ PHỎNG/TỔNG HỢP — ..."
                              // Thật: tên cơ quan/văn bản + số hiệu. Thiếu/rỗng = không cảnh báo.
  sourceDate: string | null;  // ISO — ngày của nguồn/quan sát gốc. Mô phỏng: ngày tạo mẫu.
  validUntil: string;         // ISO — sau mốc này vùng tự hết hạn → xám, tắt cảnh báo (fail-closed)
  uncertaintyM: number;       // bất định vị trí (m): mép vùng chỉ gần đúng trong khoảng này.
                              // Khi xét khoảng cách, trừ bất định để cảnh báo sớm hơn và ghi "gần đúng".
  isSimulation: boolean;      // true = dữ liệu mẫu; UI bắt buộc hiện nhãn MÔ PHỎNG,
                              // không gửi cảnh báo gia đình thật, không gỡ nhãn bằng CSS
  description: string;        // 1–2 câu, không khẳng định sự kiện chưa kiểm chứng
  action: string;             // một hành động gợi ý an toàn chung cho học sinh

  // --- Trường mở rộng, bắt buộc khi thay bằng dữ liệu thật (xem mục 6) ---
  version?: number;           // tăng mỗi lần sửa; bản cũ giữ trong lịch sử, không ghi đè im lặng
  validFrom?: string;         // ISO — trước mốc này không cảnh báo
  reviewer?: string | null;   // vai trò người duyệt (vd "GV hướng dẫn", "Ban chỉ huy PCTT xã ...")
  reviewedAt?: string | null; // ISO — thời điểm duyệt; dữ liệu thật bắt buộc có
}

// ===== Bộ dữ liệu =====
export interface GreenMapDataset {
  datasetId: string;          // "greenmap-sim-2026-12-23"
  datasetVersion: string;     // "sim-1.0.0" — tăng khi thay dữ liệu (xem mục 6.3)
  isSimulation: boolean;      // true nếu toàn bộ vùng nguy cơ là mô phỏng
  label: string;              // nhãn hiển thị thường trực trên giao diện
  generatedAt: string;        // ISO
  provinces: Province[];      // 34 tỉnh/thành: 3 open + 31 locked
  riskZones: RiskZone[];      // chỉ thuộc các tỉnh open
}
```

Lưu ý khi triển khai:

- `level` của vùng và mức cảnh báo theo khoảng cách/hướng là hai thứ khác nhau. Đừng chôn ngưỡng cảnh báo (1–2 km báo gia đình…) vào dữ liệu vùng — ngưỡng là chính sách của luật cảnh báo, để đổi chính sách không phải sửa dữ liệu đã khóa nguồn.
- Khoảng cách hiệu dụng tới vùng = `max(0, khoảngCáchTớiHìnhHọc − uncertaintyM)`. Bất định càng cao, cảnh báo càng sớm và càng phải ghi rõ "vị trí gần đúng".
- Không "nâng cấp" một vùng mô phỏng thành dữ liệu thật bằng cách sửa chữ/`isSimulation`. Dữ liệu thật là record mới, `id` mới, lịch sử sạch (mục 6).

---

## 3. Dữ liệu mẫu mô phỏng — 3 tỉnh mở, mỗi tỉnh 2 vùng

Tọa độ/bán kính/`bounds` lấy nguyên từ prototype đã dựng (`prototype-greenmap-openmap-gps-canh-bao.html`), chỉ đổi `id` vùng sang tiền tố `SIM-` và bổ sung các trường schema ở mục 2. Đây là vị trí khu vực rộng, làm tròn, cố ý không đủ chính xác để ghim nhà/trường/hộ nào.

| Tỉnh (`id`) | Tâm `[lat, lng]` | `bounds` (khung bao mô phỏng) | Vùng mẫu |
|---|---|---|---|
| Lạng Sơn (`lang-son`) | `[21.85, 106.76]` | `[[21.15, 105.95], [22.50, 107.50]]` | `SIM-LS-01` sạt lở, tròn r=1.200 m tại `[21.95, 106.62]` · `SIM-LS-02` sạt lở, tròn r=900 m tại `[21.62, 107.02]` |
| An Giang (`an-giang`) | `[10.52, 105.12]` | `[[9.95, 104.65], [11.00, 105.70]]` | `SIM-AG-01` ngập, tròn r=1.100 m tại `[10.62, 105.05]` · `SIM-AG-02` xói/sạt bờ, tròn r=800 m tại `[10.38, 105.28]` |
| Cần Thơ (`can-tho`) | `[10.03, 105.78]` | `[[9.80, 105.45], [10.25, 106.10]]` | `SIM-CT-01` ngập, tròn r=900 m tại `[10.045, 105.79]` · `SIM-CT-02` ngập, tròn r=700 m tại `[9.99, 105.72]` |

Ghi chú trung thực về khung bao: `bounds` của prototype rộng hơn khung gợi ý trong `v13-lane1-ban-do-openmap.md` (ví dụ Lạng Sơn lane1: `[[21.35, 106.15], [22.30, 107.20]]`). Cả hai đều là khung bao gần đúng để demo, chưa kiểm chứng phạm vi hành chính sau sáp nhập. Khi ghép bản thật, chọn một bộ duy nhất, ghi rõ nguồn/phiên bản, và vẫn không gọi là ranh giới chính thức cho tới khi khóa được nguồn ranh giới.

Ví dụ hình học `polygon` (minh họa cú pháp, **không** nằm trong bộ dữ liệu mẫu ở mục 7 để giữ đúng 2 vùng/tỉnh của prototype; tọa độ cũng là mô phỏng):

```json
{ "kind": "polygon", "ring": [[21.68, 106.50], [21.70, 106.60], [21.63, 106.63], [21.60, 106.55], [21.68, 106.50]] }
```

---

## 4. 31 tỉnh/thành khóa (`locked`)

Chỉ cần `id` + `name` + `status: "locked"`. **Không cần** `center`/`bounds` chi tiết và không có vùng nguy cơ — vì bản này không mở bản đồ chi tiết cho các tỉnh này, thêm tọa độ chỉ tạo cảm giác chính xác giả. Khi nào mở thêm tỉnh mới bổ sung `center`/`bounds`/vùng nguy cơ theo đúng quy trình duyệt ở mục 6.

Danh sách dưới đây theo 34 tỉnh/thành sau sắp xếp 2025, trừ 3 tỉnh đã mở. **Cần đối chiếu với bản đồ tầng 0 phía Tran trước khi chốt** — nếu bản đồ Tran khác (tên/số tỉnh), lấy bản đồ Tran làm chuẩn và sửa danh sách này theo, không tự ý đổi tầng 0.

Hà Nội · Hải Phòng · Huế · Đà Nẵng · TP. Hồ Chí Minh · Tuyên Quang · Cao Bằng · Lai Châu · Điện Biên · Sơn La · Quảng Ninh · Thanh Hóa · Nghệ An · Hà Tĩnh · Lào Cai · Thái Nguyên · Phú Thọ · Bắc Ninh · Hưng Yên · Ninh Bình · Quảng Trị · Quảng Ngãi · Gia Lai · Khánh Hòa · Lâm Đồng · Đắk Lắk · Đồng Nai · Tây Ninh · Đồng Tháp · Vĩnh Long · Cà Mau

(Đủ 31. `id` dạng slug không dấu tương ứng có trong JSON mẫu mục 7.)

---

## 5. Validation rules (ép ở tầng dữ liệu, không tin UI)

Record vi phạm bất kỳ luật "loại bỏ" nào thì bị loại khỏi lớp cảnh báo và ghi log lỗi; tỉnh đó coi như chưa có dữ liệu vùng hợp lệ. Không tự điền giá trị mặc định cho trường thiếu.

### 5.1. Luật loại bỏ record

1. **Thiếu trường bắt buộc** (`id`, `provinceId`, `name`, `type`, `geometry`, `level`, `source`, `validUntil`, `uncertaintyM`, `isSimulation`, `description`, `action`) → loại bỏ.
2. **Thiếu nguồn → không cảnh báo:** `source` rỗng/chỉ khoảng trắng → loại bỏ. Dữ liệu thật (`isSimulation: false`) còn bắt buộc `sourceDate`, `reviewer`, `reviewedAt` khác `null`; thiếu một trong ba → loại bỏ, không cảnh báo thật, không báo gia đình.
3. **Mô phỏng phải tự khai:** `isSimulation: true` thì `source` phải chứa chữ "MÔ PHỎNG", `name` phải chứa "(MÔ PHỎNG)", `level ≤ 2` (không dọa mức 3 bằng dữ liệu giả). Sai → loại bỏ.
4. **Tọa độ hợp lệ:** mọi điểm phải nằm trong khung thô Việt Nam (`lat` 8–24, `lng` 102–110) — ngoài khung gần như chắc chắn là lỗi đảo `lat`/`lng` → loại bỏ. Tâm/đỉnh vùng phải nằm trong `bounds` của tỉnh (cho phép đệm tối đa 0,35° như khung kéo bản đồ); nằm ngoài xa → loại bỏ để kiểm tra lại.
5. **Hình tròn:** `radiusM` trong [100, 10.000]. Ngoài khoảng → loại bỏ.
6. **Polygon hợp lệ:** `ring` có ≥ 4 điểm; điểm đầu trùng điểm cuối (khép kín); ≥ 3 đỉnh phân biệt; không tự cắt nhau (kiểm tra giao nhau của các cạnh không kề); diện tích > 0. Vi phạm bất kỳ điều nào → loại bỏ, không tự "sửa" polygon.
7. **Thời gian hợp lệ:** `validUntil` parse được dạng ISO; nếu có `validFrom`/`sourceDate` thì `validUntil > validFrom` và `validUntil > sourceDate`. Sai → loại bỏ.
8. **Bất định hợp lệ:** `uncertaintyM` là số ≥ 0 và ≤ `radiusM` (với hình tròn). Thiếu/âm → loại bỏ.
9. **Khớp tỉnh:** `provinceId` phải trỏ tới một tỉnh `status: "open"` trong cùng bộ dữ liệu. Vùng thuộc tỉnh khóa/không tồn tại → loại bỏ.
10. **Trùng `id`** trong cùng bộ dữ liệu → loại bỏ cả hai record trùng, báo lỗi; không lấy record "mới hơn" một cách im lặng.
11. **Khóa riêng tư cấm:** record chứa bất kỳ khóa nào trong `student`, `home`, `schoolAddress`, `phone`, `cccd` → loại bỏ toàn bộ record.

### 5.2. Hết hạn và trạng thái lúc chạy (fail-closed)

- `now > validUntil` (hoặc `now < validFrom` nếu có) → vùng **hết hạn**: vẽ xám, nhãn "Đã hết hạn dữ liệu", **tắt mọi cảnh báo** từ vùng này (cả học sinh lẫn thẻ gia đình), banner tỉnh ghi "Dữ liệu vùng này đã cũ — không kết luận an toàn". Không xóa vùng rồi báo khu vực an toàn; không giữ màu đỏ/vàng như còn hiệu lực.
- Hết hạn là trạng thái **tính lúc chạy** từ `validUntil`, không ai sửa tay để "hồi sinh". Muốn gia hạn phải duyệt lại, tăng `version`, ghi lý do.
- Chỉ vùng còn hạn + hợp lệ + (`isSimulation: true` → cảnh báo **mô phỏng** có nhãn, không gửi gia đình thật; `isSimulation: false` + đủ nguồn/người duyệt → mới được xét cảnh báo thật/báo gia đình theo luật cảnh báo và opt-in hai phía).
- Không tải được bộ dữ liệu (mất mạng/file lỗi) → hiện bản đồ nền + "Chưa tải được dữ liệu nguy cơ — không kết luận an toàn". Cấm hiện bản đồ trống trơn như không có nguy cơ.
- Hai nguồn mâu thuẫn về cùng một khu vực → giữ vùng thận trọng hơn trong hạn ngắn hơn, ghi cả hai nguồn, chờ duyệt; không giấu nguồn còn lại.
- Dữ liệu mẫu trong file này đặt `validUntil` cuối ngày demo (2026-12-31) để sau demo tự hết hạn đúng tinh thần fail-closed. Demo lại ngày khác thì đổi hạn nhưng **giữ nguyên** nhãn mô phỏng.

### 5.3. Validator mẫu (TypeScript, dán dùng ngay)

```ts
const FORBIDDEN_KEYS = ["student", "home", "schoolAddress", "phone", "cccd"];

export function validateRiskZone(z: RiskZone, provinces: Province[]): string[] {
  const errs: string[] = [];
  const prov = provinces.find(p => p.id === z.provinceId);
  if (!prov || prov.status !== "open") errs.push("provinceId không trỏ tới tỉnh open");
  if (!z.source?.trim()) errs.push("thiếu nguồn — không cảnh báo");
  if (z.isSimulation) {
    if (!z.source.includes("MÔ PHỎNG")) errs.push("mô phỏng phải ghi rõ trong source");
    if (!z.name.includes("(MÔ PHỎNG)")) errs.push("tên vùng mô phỏng phải kèm (MÔ PHỎNG)");
    if (z.level > 2) errs.push("mô phỏng tối đa level 2");
  } else if (!z.sourceDate || !z.reviewer || !z.reviewedAt) {
    errs.push("dữ liệu thật thiếu sourceDate/reviewer/reviewedAt — không cảnh báo");
  }
  const until = Date.parse(z.validUntil);
  if (Number.isNaN(until)) errs.push("validUntil không phải ISO hợp lệ");
  if (z.validFrom && !(until > Date.parse(z.validFrom))) errs.push("validUntil <= validFrom");
  if (!(z.uncertaintyM >= 0)) errs.push("uncertaintyM thiếu/âm");

  const pts: LatLng[] = z.geometry.kind === "circle" ? [z.geometry.center] : z.geometry.ring;
  for (const [lat, lng] of pts) {
    if (!(lat >= 8 && lat <= 24 && lng >= 102 && lng <= 110))
      errs.push("tọa độ ngoài khung VN (đảo lat/lng?)");
  }
  if (z.geometry.kind === "circle") {
    const r = z.geometry.radiusM;
    if (!(r >= 100 && r <= 10000)) errs.push("radiusM ngoài [100, 10000]");
    if (z.uncertaintyM > r) errs.push("uncertaintyM lớn hơn radiusM");
  } else {
    const ring = z.geometry.ring, f = ring[0], l = ring[ring.length - 1];
    if (ring.length < 4 || !f || !l || f[0] !== l[0] || f[1] !== l[1])
      errs.push("polygon chưa khép kín hoặc dưới 4 điểm");
    // TODO khi triển khai: kiểm tra >= 3 đỉnh phân biệt, không tự cắt, diện tích > 0
  }
  for (const k of FORBIDDEN_KEYS) if (k in (z as object)) errs.push(`khóa cấm riêng tư: ${k}`);
  return errs; // rỗng = hợp lệ; có lỗi = loại record (fail-closed)
}

// Trạng thái hiệu lực lúc chạy — hết hạn tính tự động, không sửa tay
export function isZoneActive(z: RiskZone, now = Date.now()): boolean {
  if (z.validFrom && now < Date.parse(z.validFrom)) return false;
  return now <= Date.parse(z.validUntil); // false → vẽ xám, tắt cảnh báo, không kết luận an toàn
}

// Cổng cảnh báo: mô phỏng chỉ tập dượt trên màn hình; thật mới xét báo gia đình (kèm opt-in)
export const canDemoAlert = (z: RiskZone, now?: number) =>
  z.isSimulation && isZoneActive(z, now);
export const canAlertReal = (z: RiskZone, now?: number) =>
  !z.isSimulation && isZoneActive(z, now) && !!z.source.trim() && !!z.reviewedAt;
```

---

## 6. Thay dữ liệu mẫu bằng dữ liệu thật có nguồn

### 6.1. Metadata bắt buộc cho mỗi vùng thật

Ngoài các trường ở mục 2, một vùng thật chỉ được đưa vào bộ dữ liệu khi có đủ:

| Metadata | Yêu cầu |
|---|---|
| `source` | Tên cơ quan/tổ chức + số hiệu văn bản hoặc mã phiếu khảo sát + phạm vi áp dụng. Không có "theo internet/tổng hợp". |
| `sourceDate` | Ngày văn bản/quan sát gốc (ISO). |
| Quyền sử dụng | Văn bản/xác nhận được phép hiển thị lại trên app học sinh, kèm điều kiện trích nguồn. Chưa rõ quyền → chưa đưa vào. |
| `reviewer` + `reviewedAt` | Vai trò người duyệt (tránh lộ SĐT/CCCD) + thời điểm duyệt + ghi chú quyết định. |
| `validFrom` / `validUntil` | Hạn hiệu lực theo văn bản; văn bản không ghi hạn thì đặt hạn ngắn (gợi ý: thông báo chính quyền +72 giờ rồi chờ xác nhận; ký ức cộng đồng/bản đồ chính thức +12 tháng, rà soát trước mùa mưa; dữ liệu mưa/mực nước +6 giờ). |
| `uncertaintyM` + căn cứ | Bất định vị trí ghi thật, kèm lý do trong `description` hoặc ghi chú duyệt. |
| `version` | Bắt đầu từ 1, tăng mỗi lần sửa; giữ bản cũ trong lịch sử. |
| `isSimulation` | `false`. Record mới, `id` mới dạng `HZ-<tinh>-<nam>-<so>` — **không** sửa record `SIM-*` thành thật. |

### 6.2. Quy trình duyệt (không nhảy bước)

1. **Soạn (draft):** nhập vùng từ nguồn gốc, điền đủ metadata 6.1. Record draft không hiển thị cho học sinh, không cảnh báo.
2. **Kiểm chứng chéo:** đối chiếu ít nhất một nguồn độc lập thứ hai (văn bản địa phương, báo chí, khảo sát thực địa có GV duyệt, hoặc phiếu ký ức cộng đồng có đồng ý của người kể — vị trí chỉ ở mức khu vực, không ghim nhà). Một nguồn đơn lẻ chưa kiểm chứng thì ở lại draft.
3. **Duyệt (review):** GV hướng dẫn và/hoặc đại diện địa phương duyệt nội dung, hình học, mức, hạn hiệu lực. Ghi `reviewer`, `reviewedAt`, ghi chú quyết định. Chưa duyệt → không cảnh báo.
4. **Khóa và phát hành:** chạy validator mục 5 (0 lỗi), tăng `datasetVersion`, ghi changelog (thêm/sửa/gỡ vùng nào, nguồn nào, ai duyệt). Chỉ lúc này vùng mới được xét cảnh báo thật/báo gia đình (vẫn kèm opt-in hai phía và luật cảnh báo).
5. **Rà soát/hết hạn/thu hồi:** tới `validUntil` vùng tự xám; gia hạn phải quay lại bước 3. Nguồn bị thu hồi/sai → gỡ vùng khỏi cảnh báo ngay, giữ vết trong changelog, không xóa lặng lẽ.
6. **Tách demo khỏi thật:** khi bộ dữ liệu có cả vùng thật lẫn vùng mô phỏng, nhãn MÔ PHỎNG vẫn hiện trên từng vùng mô phỏng và banner phải nói rõ phần nào là mô phỏng. Bản dùng thật ngoài lớp học phải loại hẳn dataset mô phỏng hoặc khóa cứng chế độ demo.

Thứ tự nguồn ưu tiên khi khóa nguồn thật: (A) văn bản/dữ liệu chính quyền–phòng chống thiên tai địa phương + quyền dùng + người duyệt địa phương → (B) ký ức sạt lở/ngập cộng đồng kiểm chứng chéo ≥2 nguồn, GV duyệt → (C) mưa/mực nước từ trạm/API thật có điều khoản rõ, ngưỡng được duyệt tại chỗ, hạn hiệu lực ngắn. Chưa có nguồn nào trong tay thì giữ nguyên dữ liệu mô phỏng có nhãn — không hứa trước.

### 6.3. Version bộ dữ liệu

- `datasetVersion` dạng `sim-<major>.<minor>.<patch>` cho bộ mô phỏng, bỏ tiền tố `sim-` khi toàn bộ vùng là thật. Tăng `major` khi đổi schema hoặc gỡ/thay vùng hàng loạt, `minor` khi thêm vùng, `patch` khi sửa chữ/mô tả không đổi hình học.
- Mỗi lần phát hành ghi changelog kèm: ngày, người duyệt, vùng thêm/sửa/gỡ + nguồn. App hiển thị `datasetVersion` + ngày dữ liệu ở màn hình tỉnh để người dùng biết mình đang xem bản nào.
- App từ chối nạp bộ dữ liệu có `datasetVersion` cũ hơn bản đang chạy (tránh quay lại dữ liệu đã hết hạn/thu hồi), trừ khi có quyết định duyệt ghi rõ lý do.

---

## 7. JSON mẫu copy được (toàn bộ là MÔ PHỎNG)

Copy nguyên khối dưới đây thành file `greenmap-data.simulated.json`. Đã gồm 3 tỉnh mở + 31 tỉnh khóa + 6 vùng mô phỏng (2 vùng/tỉnh mở).

```json
{
  "datasetId": "greenmap-sim-2026-12-23",
  "datasetVersion": "sim-1.0.0",
  "isSimulation": true,
  "label": "MÔ PHỎNG/TỔNG HỢP — KHÔNG PHẢI BẢN ĐỒ NGUY CƠ THẬT",
  "generatedAt": "2026-12-23T00:00:00+07:00",
  "provinces": [
    { "id": "lang-son", "name": "Lạng Sơn", "status": "open",
      "center": [21.85, 106.76], "bounds": [[21.15, 105.95], [22.50, 107.50]] },
    { "id": "an-giang", "name": "An Giang", "status": "open",
      "center": [10.52, 105.12], "bounds": [[9.95, 104.65], [11.00, 105.70]] },
    { "id": "can-tho", "name": "Cần Thơ", "status": "open",
      "center": [10.03, 105.78], "bounds": [[9.80, 105.45], [10.25, 106.10]] },
    { "id": "ha-noi", "name": "Hà Nội", "status": "locked" },
    { "id": "hai-phong", "name": "Hải Phòng", "status": "locked" },
    { "id": "hue", "name": "Huế", "status": "locked" },
    { "id": "da-nang", "name": "Đà Nẵng", "status": "locked" },
    { "id": "tp-ho-chi-minh", "name": "TP. Hồ Chí Minh", "status": "locked" },
    { "id": "tuyen-quang", "name": "Tuyên Quang", "status": "locked" },
    { "id": "cao-bang", "name": "Cao Bằng", "status": "locked" },
    { "id": "lai-chau", "name": "Lai Châu", "status": "locked" },
    { "id": "dien-bien", "name": "Điện Biên", "status": "locked" },
    { "id": "son-la", "name": "Sơn La", "status": "locked" },
    { "id": "quang-ninh", "name": "Quảng Ninh", "status": "locked" },
    { "id": "thanh-hoa", "name": "Thanh Hóa", "status": "locked" },
    { "id": "nghe-an", "name": "Nghệ An", "status": "locked" },
    { "id": "ha-tinh", "name": "Hà Tĩnh", "status": "locked" },
    { "id": "lao-cai", "name": "Lào Cai", "status": "locked" },
    { "id": "thai-nguyen", "name": "Thái Nguyên", "status": "locked" },
    { "id": "phu-tho", "name": "Phú Thọ", "status": "locked" },
    { "id": "bac-ninh", "name": "Bắc Ninh", "status": "locked" },
    { "id": "hung-yen", "name": "Hưng Yên", "status": "locked" },
    { "id": "ninh-binh", "name": "Ninh Bình", "status": "locked" },
    { "id": "quang-tri", "name": "Quảng Trị", "status": "locked" },
    { "id": "quang-ngai", "name": "Quảng Ngãi", "status": "locked" },
    { "id": "gia-lai", "name": "Gia Lai", "status": "locked" },
    { "id": "khanh-hoa", "name": "Khánh Hòa", "status": "locked" },
    { "id": "lam-dong", "name": "Lâm Đồng", "status": "locked" },
    { "id": "dak-lak", "name": "Đắk Lắk", "status": "locked" },
    { "id": "dong-nai", "name": "Đồng Nai", "status": "locked" },
    { "id": "tay-ninh", "name": "Tây Ninh", "status": "locked" },
    { "id": "dong-thap", "name": "Đồng Tháp", "status": "locked" },
    { "id": "vinh-long", "name": "Vĩnh Long", "status": "locked" },
    { "id": "ca-mau", "name": "Cà Mau", "status": "locked" }
  ],
  "riskZones": [
    {
      "id": "SIM-LS-01", "provinceId": "lang-son",
      "name": "Vùng sườn dốc nhạy cảm A (MÔ PHỎNG)",
      "type": "landslide",
      "geometry": { "kind": "circle", "center": [21.95, 106.62], "radiusM": 1200 },
      "level": 2,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 800, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa nguy cơ sạt lở sườn dốc miền núi. Chưa khảo sát, không khẳng định điểm sạt lở.",
      "action": "Mưa lớn: tránh sườn dốc, taluy đường núi; dừng nơi an toàn và báo người lớn/thầy cô.",
      "version": 1, "reviewer": null, "reviewedAt": null
    },
    {
      "id": "SIM-LS-02", "provinceId": "lang-son",
      "name": "Vùng ven suối chân taluy B (MÔ PHỎNG)",
      "type": "landslide",
      "geometry": { "kind": "circle", "center": [21.62, 107.02], "radiusM": 900 },
      "level": 1,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 700, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa nguy cơ sạt lở ven suối/chân taluy. Không phải ranh giới nguy cơ thật.",
      "action": "Không lội qua suối/cầu tràn khi nước dâng; quay lại chỗ cao và báo người lớn.",
      "version": 1, "reviewer": null, "reviewedAt": null
    },
    {
      "id": "SIM-AG-01", "provinceId": "an-giang",
      "name": "Vùng ngập sâu ven kênh A (MÔ PHỎNG)",
      "type": "flood",
      "geometry": { "kind": "circle", "center": [10.62, 105.05], "radiusM": 1100 },
      "level": 2,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 800, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa ngập mùa nước ven kênh. Ranh giới tỉnh trên bản đồ nền đang đối chiếu, không khẳng định.",
      "action": "Tránh đường ngập sâu, không đi qua dòng nước chảy xiết; báo người lớn.",
      "version": 1, "reviewer": null, "reviewedAt": null
    },
    {
      "id": "SIM-AG-02", "provinceId": "an-giang",
      "name": "Vùng bờ kênh sạt lở B (MÔ PHỎNG)",
      "type": "erosion",
      "geometry": { "kind": "circle", "center": [10.38, 105.28], "radiusM": 800 },
      "level": 1,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 600, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa nguy cơ xói/sạt bờ kênh. Không ghim đoạn bờ hay hộ dân cụ thể.",
      "action": "Không đứng sát mép bờ kênh/sông khi nước lớn; giữ khoảng cách an toàn.",
      "version": 1, "reviewer": null, "reviewedAt": null
    },
    {
      "id": "SIM-CT-01", "provinceId": "can-tho",
      "name": "Vùng ngập triều cường A (MÔ PHỎNG)",
      "type": "flood",
      "geometry": { "kind": "circle", "center": [10.045, 105.79], "radiusM": 900 },
      "level": 2,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 700, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa ngập đô thị/triều cường. Không khẳng định tuyến đường ngập cụ thể.",
      "action": "Tránh hầm chui/đường ngập sâu khi mưa lớn; báo người lớn nếu nước dâng nhanh.",
      "version": 1, "reviewer": null, "reviewedAt": null
    },
    {
      "id": "SIM-CT-02", "provinceId": "can-tho",
      "name": "Vùng trũng thoát nước chậm B (MÔ PHỎNG)",
      "type": "flood",
      "geometry": { "kind": "circle", "center": [9.99, 105.72], "radiusM": 700 },
      "level": 1,
      "source": "MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức",
      "sourceDate": "2026-12-23T00:00:00+07:00",
      "validUntil": "2026-12-31T23:59:59+07:00",
      "uncertaintyM": 500, "isSimulation": true,
      "description": "Vòng tròn khu vực rộng minh họa vùng trũng thoát nước chậm mức theo dõi. Không phải phạm vi ngập thật.",
      "action": "Mưa lớn: ưu tiên tuyến đường cao, hỏi người lớn trước khi qua vùng trũng.",
      "version": 1, "reviewer": null, "reviewedAt": null
    }
  ]
}
```

---

## 8. Kiểm chứng nhanh trước khi demo/nộp

- [ ] Parse JSON mục 7 không lỗi; đếm đủ 34 tỉnh (3 `open` + 31 `locked`) và 6 vùng (2/tỉnh mở).
- [ ] Chạy `validateRiskZone` cho 6/6 vùng mẫu → 0 lỗi. Cố tình xóa `source` của một vùng → validator chặn, vùng đó không cảnh báo.
- [ ] Đặt đồng hồ máy sau 2026-12-31 (hoặc sửa `validUntil` trên bản sao) → 6 vùng xám, cảnh báo tắt, không vùng nào thành "an toàn".
- [ ] Bấm tỉnh khóa → chỉ hiện "chưa mở", không tải bản đồ chi tiết, không vùng nguy cơ.
- [ ] Màn hình tỉnh + popup từng vùng + thẻ cảnh báo đều hiện nhãn **MÔ PHỎNG**; attribution "© OpenStreetMap contributors" luôn nhìn thấy.
- [ ] Không record nào chứa nhà/trường/hộ/SĐT/CCCD; tọa độ chỉ mức khu vực.
- [ ] Thuyết trình nói rõ: dữ liệu mô phỏng/tổng hợp, `bounds` không phải ranh giới chính thức, ranh giới An Giang/Cần Thơ đang đối chiếu, hiệu quả CHƯA ĐO, lộ trình khóa nguồn thật ở mục 6.

## 9. Nguồn đối chiếu nội bộ

- `v13-muc-tieu-san-pham-openmap-gps-canh-bao.md` — mục tiêu thu hẹp, luật cảnh báo 1–2 km, cổng nghiệm thu.
- `v13-lane1-ban-do-openmap.md` — kiến trúc bản đồ 2 tầng, khung bao gợi ý (khác nhẹ `bounds` prototype, đã ghi chú ở mục 3).
- `v13-lane5-du-lieu-nguy-co.md` — mô hình dữ liệu nguy cơ đầy đủ (trạng thái draft/in_review/locked/expired/revoked, lộ trình khóa nguồn A/B/C); file này rút gọn theo schema Province/RiskZone cho bộ MD Google AI Studio nhưng giữ nguyên nguyên tắc fail-closed.
- `prototype-greenmap-openmap-gps-canh-bao.html` — tọa độ tâm tỉnh, `bounds`, 6 vùng mẫu dùng trong mục 3 và 7.
