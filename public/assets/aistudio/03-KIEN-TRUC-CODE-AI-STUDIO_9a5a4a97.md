# 03 — Kiến trúc code Google AI Studio: GreenMap OpenMap + GPS cảnh báo

> **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT.** Vùng nguy cơ là dữ liệu mô phỏng, chưa phải dữ liệu chính thức. Hiệu quả **CHƯA ĐO**. Nhãn bằng chứng giữ nguyên: **CHỌN TẠM — CHƯA ĐẠT R4-T**.
>
> File này là bản kiến trúc thực hành để đưa vào Google AI Studio dựng app **React + Vite + TypeScript + Leaflet** đúng phạm vi thu hẹp đã chốt 2026-12-23 07:33. Nó không chứa nguồn/số liệu chính thức nào ngoài những gì đã có trong `v13-muc-tieu-san-pham-openmap-gps-canh-bao.md` và `v13-lane1-ban-do-openmap.md`; mọi tọa độ/khung bao/vùng nguy cơ dưới đây đều **gần đúng, MÔ PHỎNG**.

## 0. Phạm vi — làm đúng một phần, không mở rộng

Luồng duy nhất của app:

```text
Bản đồ chọn tỉnh (tầng 0, phía Tran)
  → bấm tỉnh mở → bản đồ OpenStreetMap chi tiết của tỉnh (Leaflet + tile OSM)
    → lớp vùng nguy cơ lân cận MÔ PHỎNG (circle/polygon, nét đứt, nhãn rõ)
      → học sinh tự nguyện bấm bật GPS (tính trên máy) HOẶC mô phỏng di chuyển
        → xét khoảng cách tới MÉP vùng gần nhất + hướng di chuyển
          → cảnh báo học sinh theo mức (xanh/xám/vàng/cam/đỏ)
            → 1–2 km và đang hướng tới trở lên: thẻ sự kiện gia đình MÔ PHỎNG, opt-in hai phía
```

Nguyên tắc cứng, vi phạm một điều là dừng sửa ngay:

1. **Banner thường trực** trên mọi màn hình: `MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT · Vùng nguy cơ là dữ liệu MÔ PHỎNG, chưa phải dữ liệu chính thức · Hiệu quả CHƯA ĐO`.
2. GPS **mặc định tắt**, chỉ chạy sau khi người dùng bấm nút. Không lưu, không gửi tọa độ/tuyến/giờ đi-về đi bất cứ đâu (không backend, không `localStorage`, không analytics, không `console.log` tọa độ).
3. Gia đình chỉ là **thẻ sự kiện mô phỏng trong app** (dải khoảng cách + tên vùng + thời gian), không vị trí trực tiếp, không lịch sử, không gửi thật.
4. Không trạng thái "an toàn tuyệt đối". Mức thấp nhất ghi "Theo dõi — chưa thấy nguy cơ trong dữ liệu mô phỏng", không ghi "an toàn".
5. Không chỉ đường xuyên vùng nguy cơ; không tự chuyển sang nhà cung cấp tile khác khi tile lỗi.
6. 3 tỉnh mở: Lạng Sơn, An Giang, Cần Thơ. 31 tỉnh/thành còn lại **khóa** — bấm chỉ hiện "chưa mở trong bản này", không tải bản đồ.
7. Attribution `© OpenStreetMap contributors` luôn nhìn thấy trên bản đồ, kể cả khi mất mạng và trên điện thoại.

Không làm trong đợt này: thêm tỉnh/game, hệ cảnh báo chính thức, tài khoản/đăng nhập, backend, lưu vị trí, thông báo đẩy thật, offline tile.

## 1. Quyết định thư viện: Leaflet thuần, KHÔNG react-leaflet

| Tiêu chí | `leaflet` thuần qua `useRef`/`useEffect` (khuyến nghị) | `react-leaflet` |
|---|---|---|
| Tương thích phiên bản | Chỉ phụ thuộc Leaflet 1.9.x; React 18 hay 19 đều chạy | Mỗi major react-leaflet khóa theo major React (v4 ↔ React 18, v5 ↔ React 19); AI Studio đổi template React là vỡ peer dependency |
| Lỗi thường gặp khi AI sinh code | Ít: một component sở hữu map, còn lại là hàm vẽ layer | Nhiều: trộn cú pháp v3/v4/v5, `MapContainer` khởi tạo lại, layer không cập nhật khi props đổi |
| Kiểm soát fallback tile | Trực tiếp nghe `tileerror`/`tileload` trên `L.TileLayer` | Vẫn phải lấy instance qua ref — thêm một lớp trừu tượng không cần thiết |
| Đổi tỉnh / xóa layer cũ | `layerGroup.clearLayers()` một chỗ | Phải quản lý key/remount từng component con |

**Chốt: chỉ cài `leaflet` + `@types/leaflet`. Không cài `react-leaflet`, không cài `@react-leaflet/core`.** Nếu AI Studio tự thêm react-leaflet, yêu cầu gỡ và viết lại theo mục 7.

Cài đặt (giữ nguyên phiên bản React/Vite của template AI Studio, không tự nâng/hạ):

```bash
npm install leaflet@1.9.4
npm install -D @types/leaflet
```

Nếu môi trường AI Studio không có terminal: yêu cầu AI sửa `package.json` thêm đúng hai dòng trên vào `dependencies`/`devDependencies` rồi cài lại dependencies của project. Ghim `leaflet` ở `1.9.4` (bản đã dùng trong prototype/lane1) để tránh AI tự nhảy major.

Không cần thêm thư viện nào khác: khoảng cách/hướng tự viết trong `src/lib/geo.ts` (mục 6), không cài turf; state dùng `useState`/`useReducer` + Context, không cài Redux/Zustand; CSS viết tay, không bắt buộc Tailwind (nếu template có sẵn Tailwind thì dùng được cho panel, nhưng CSS bản đồ vẫn viết tay như mục 8).

## 2. Biến môi trường: không cần API key

- Tile OpenStreetMap và GPS trình duyệt đều **không cần API key**. App không có backend, không có secret.
- Không tạo `.env` chứa key nào. Nếu template AI Studio sinh sẵn `.env.example`, để trống kèm chú thích:

```bash
# GreenMap mô phỏng: không cần API key, không cần biến môi trường.
# Mọi biến VITE_* đều lộ ra trình duyệt — tuyệt đối không đặt secret ở đây.
```

- Nếu AI đề xuất thêm key bản đồ (Mapbox/Google/…) → từ chối, quay về tile OSM mục 8. Thêm key là mở rộng ngoài phạm vi và kéo theo điều khoản/chính sách chưa kiểm chứng.

## 3. Cây file `src/` đầy đủ

```text
src/
  main.tsx                      # import leaflet.css TRƯỚC index.css; render <App/>
  App.tsx                       # điều phối 2 màn hình + nối hooks (không chứa logic bản đồ)
  index.css                     # layout, banner, panel, màu mức cảnh báo, nền sơ đồ dự phòng
  vite-env.d.ts                 # (template có sẵn, giữ nguyên)
  types.ts                      # toàn bộ type dùng chung (mục 5)
  data/
    provinces.ts                # gói 3 tỉnh mở + hằng số tỉnh khóa (mục 5.2)
  lib/
    geo.ts                      # haversine, bearing, khoảng cách tới mép vùng (mục 6)
    alertEngine.ts              # hàm thuần: vị trí + vùng → mức cảnh báo (mục 6.2)
  hooks/
    useGeolocation.ts           # watchPosition chỉ khi bấm bật (mục 7.3)
    useSimulation.ts            # điểm mô phỏng chạy tới/xa/rẽ/dừng (mục 7.4)
    useAlertEngine.ts           # hysteresis + sự kiện gia đình + cooldown (mục 7.5)
  context/
    GreenMapContext.tsx         # state dùng chung: tỉnh đang mở, nguồn vị trí, opt-in
  components/
    SafetyBanner.tsx            # banner MÔ PHỎNG thường trực
    ProvincePicker.tsx          # tầng 0: 3 tỉnh mở + 31 khóa (adapter cho bản đồ Tran)
    ProvinceMap.tsx             # sở hữu L.Map + tile + fallback (mục 7.1)
    RiskLayer.tsx               # vẽ circle/polygon vùng nguy cơ lên map (mục 7.2)
    StudentMarker.tsx           # marker học sinh + vòng sai số (mục 7.2)
    AlertPanel.tsx              # mức cảnh báo + MỘT hành động tiếp theo + số đo
    FamilyCard.tsx              # thẻ sự kiện gia đình mô phỏng, opt-in hai phía
    SimulationControls.tsx      # nút GPS/mô phỏng, hướng tới/xa/rẽ/dừng, tốc độ
    RiskZoneList.tsx            # danh sách chữ các vùng (fallback + xem không cần bản đồ)
```

Quy ước trách nhiệm — mỗi file một việc, AI không được dồn hết vào `App.tsx`:

| File | Sở hữu | Không được làm |
|---|---|---|
| `App.tsx` | Màn hình hiện tại, nối hooks ↔ component | Gọi Leaflet, tính khoảng cách |
| `ProvinceMap.tsx` | Tạo/hủy `L.Map`, tile layer, trạng thái tile lỗi | Đọc GPS, quyết mức cảnh báo |
| `RiskLayer`/`StudentMarker` | Vẽ/xóa layer của mình trên map được truyền vào | Tạo map riêng, giữ state cảnh báo |
| `alertEngine.ts` | Luật cảnh báo thuần (test được không cần UI) | Đọc DOM/GPS, `setState` |
| `useGeolocation`/`useSimulation` | Nguồn vị trí (thật/mô phỏng), cùng một kiểu `StudentFix` | Vẽ bản đồ, gửi dữ liệu ra ngoài |
| `data/provinces.ts` | Dữ liệu tỉnh/vùng mô phỏng duy nhất | Chứa logic |

## 4. State, context, luồng dữ liệu

Chỉ một Context mỏng cho state dùng chung; dữ liệu vị trí chạy theo props từ hooks ở `App` xuống (tránh re-render toàn cây mỗi giây GPS). Không dùng thư viện state ngoài.

```tsx
// src/context/GreenMapContext.tsx
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ProvinceId, PositionSource } from '../types';

interface GreenMapState {
  provinceId: ProvinceId | null;          // null = đang ở tầng 0 chọn tỉnh
  openProvince: (id: ProvinceId) => void;
  closeProvince: () => void;               // về tầng 0, App tự dừng GPS/mô phỏng
  source: PositionSource;                  // 'none' | 'gps' | 'simulation'
  setSource: (s: PositionSource) => void;
  studentOptIn: boolean;                   // opt-in phía học sinh (mô phỏng)
  familyOptIn: boolean;                    // opt-in phía gia đình (mô phỏng)
  setStudentOptIn: (v: boolean) => void;
  setFamilyOptIn: (v: boolean) => void;
}

const Ctx = createContext<GreenMapState | null>(null);

export function GreenMapProvider({ children }: { children: ReactNode }) {
  const [provinceId, setProvinceId] = useState<ProvinceId | null>(null);
  const [source, setSource] = useState<PositionSource>('none');
  const [studentOptIn, setStudentOptIn] = useState(false);
  const [familyOptIn, setFamilyOptIn] = useState(false);
  const value: GreenMapState = {
    provinceId,
    openProvince: setProvinceId,
    closeProvince: () => { setProvinceId(null); setSource('none'); },
    source, setSource,
    studentOptIn, familyOptIn, setStudentOptIn, setFamilyOptIn,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGreenMap(): GreenMapState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useGreenMap phải nằm trong GreenMapProvider');
  return ctx;
}
```

Luồng dữ liệu một chiều, không vòng lặp:

```text
ProvincePicker ──openProvince(id)──▶ Context.provinceId
                                        │
App: province = PROVINCES[provinceId] ──┼─▶ ProvinceMap (fitBounds, tile, fallback)
                                        ├─▶ RiskLayer (vùng của tỉnh)
                                        └─▶ RiskZoneList
SimulationControls ──bật GPS──▶ useGeolocation ─┐
                   ──mô phỏng─▶ useSimulation ──┴─▶ fix: StudentFix | null
fix + province.riskZones ──▶ useAlertEngine ──▶ alert: AlertState
alert ──▶ AlertPanel (học sinh) · FamilyCard (sự kiện mô phỏng) · StudentMarker (vị trí)
```

Quy tắc nối nguồn vị trí: tại một thời điểm chỉ **một** nguồn chạy. Bật GPS thì dừng mô phỏng và ngược lại; về tầng 0 (`closeProvince`) hoặc đổi tỉnh thì dừng cả hai, xóa sự kiện gia đình, mức cảnh báo về xám "chưa bật". Vị trí không bao giờ đi vào Context/localStorage — chỉ sống trong state của hook và mất khi tắt/đóng trang (đóng trang = không còn bảo vệ, giao diện phải nói rõ điều này ở `SimulationControls`).

## 5. Types và dữ liệu tỉnh

### 5.1 `src/types.ts`

```ts
export type ProvinceId = 'lang-son' | 'an-giang' | 'can-tho';
export type LatLng = [number, number];               // [lat, lng] — thứ tự của Leaflet
export type PositionSource = 'none' | 'gps' | 'simulation';

export interface RiskZone {
  id: string;                                        // 'LS-1', 'AG-2', ...
  label: string;                                     // luôn kèm "(mẫu)" trong dữ liệu
  kind: 'sat-lo' | 'ngap' | 'xoi-bo' | 'xam-nhap-man';
  level: 'cao' | 'trung-binh';                       // mức MINH HỌA, không phải mức chính thức
  center?: LatLng;                                   // circle: center + radiusM
  radiusM?: number;
  polygon?: LatLng[];                                // polygon: danh sách điểm
  sourceLabel: string;                               // 'Dữ liệu MÔ PHỎNG — chưa khóa nguồn chính thức'
  uncertainty: string;                               // 'Cao — vị trí/bán kính minh họa'
}

export interface Province {
  id: ProvinceId;
  name: string;
  center: LatLng;
  bounds: [LatLng, LatLng];                          // khung bao MÔ PHỎNG để fitBounds
  riskZones: RiskZone[];
  simStart: LatLng;                                  // điểm bắt đầu mô phỏng (ngoài vùng)
  simHeadingDeg: number;                             // hướng ban đầu hướng về vùng gần nhất
}

export interface StudentFix {
  lat: number;
  lng: number;
  accuracyM: number | null;                          // sai số GPS; mô phỏng = 10
  headingDeg: number | null;                         // null khi đứng yên/chưa rõ hướng
  speedMps: number | null;
  timestamp: number;                                 // ms epoch của fix
  source: Exclude<PositionSource, 'none'>;
}

export type AlertLevel = 'watch' | 'warn' | 'strong' | 'stop' | 'unknown';
// watch 🔵 theo dõi · warn 🟡 1–2 km hướng tới · strong 🟠 500 m–1 km hướng tới
// stop 🔴 <500 m hoặc trong vùng · unknown ⬜ xám: thiếu/cũ/sai số lớn

export interface AlertState {
  level: AlertLevel;
  nearestZone: RiskZone | null;
  edgeDistanceM: number | null;                      // tới MÉP vùng, âm = đang trong vùng
  headingToward: boolean | null;                     // null = chưa kết luận được hướng
  closingSpeedMps: number | null;
  reason: string;                                    // lý do mức hiện tại, hiện cho người dùng
  nextAction: string;                                // MỘT hành động tiếp theo
}

export interface FamilyEvent {
  id: number;
  at: number;                                        // thời điểm sự kiện (ms)
  level: Exclude<AlertLevel, 'watch' | 'unknown'>;
  zoneLabel: string;
  distanceBand: string;                              // '1–2 km' | '500 m–1 km' | 'dưới 500 m'
  // TUYỆT ĐỐI không có lat/lng ở đây
}
```

### 5.2 `src/data/provinces.ts` — một nguồn dữ liệu duy nhất

Dùng gói tỉnh của lane1 (khung bao + circle/polygon). Lưu ý: prototype HTML dùng tọa độ/bán kính vùng hơi khác — **chỉ chọn một bộ** (bộ lane1 dưới đây) cho bản AI Studio, không trộn hai bộ, tránh demo hai nơi hai số.

```ts
import type { Province, ProvinceId } from '../types';

const SIM_SOURCE = 'Dữ liệu MÔ PHỎNG học tập — chưa khóa nguồn chính thức';
const SIM_UNCERTAINTY = 'Cao — vị trí/kích thước minh họa';

export const LOCKED_PROVINCE_COUNT = 31;             // 34 tỉnh/thành − 3 mở

export const PROVINCES: Record<ProvinceId, Province> = {
  'lang-son': {
    id: 'lang-son', name: 'Lạng Sơn',
    center: [21.85, 106.76],
    bounds: [[21.35, 106.15], [22.30, 107.20]],
    simStart: [21.95, 106.817], simHeadingDeg: 45,  // cách mép LS-1 ~2,3 km
    riskZones: [
      { id: 'LS-1', label: 'Sườn dốc/taluy — sạt lở (mẫu)', kind: 'sat-lo', level: 'cao',
        center: [21.98, 106.85], radiusM: 2500, sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
      { id: 'LS-2', label: 'Đoạn đường đèo chia cắt (mẫu)', kind: 'sat-lo', level: 'trung-binh',
        polygon: [[21.68, 106.50], [21.70, 106.60], [21.63, 106.63], [21.60, 106.55], [21.63, 106.48]],
        sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
    ],
  },
  'an-giang': {
    id: 'an-giang', name: 'An Giang',
    center: [10.52, 105.13],
    bounds: [[9.85, 104.65], [10.95, 105.65]],
    simStart: [10.673, 105.092], simHeadingDeg: 45, // cách mép AG-1 ~2,3 km
    riskZones: [
      { id: 'AG-1', label: 'Xói bờ sông gần Châu Đốc (mẫu)', kind: 'xoi-bo', level: 'cao',
        center: [10.70, 105.12], radiusM: 2000, sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
      { id: 'AG-2', label: 'Ngập mùa nước gần Long Xuyên (mẫu)', kind: 'ngap', level: 'trung-binh',
        polygon: [[10.42, 105.38], [10.43, 105.48], [10.35, 105.50], [10.33, 105.42], [10.37, 105.36]],
        sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
    ],
  },
  'can-tho': {
    id: 'can-tho', name: 'Cần Thơ',
    center: [10.03, 105.78],
    bounds: [[9.20, 105.30], [10.28, 106.40]],
    simStart: [9.996, 105.746], simHeadingDeg: 45,  // cách mép CT-1 ~2,3 km
    riskZones: [
      { id: 'CT-1', label: 'Ngập đô thị nội ô (mẫu)', kind: 'ngap', level: 'trung-binh',
        center: [10.03, 105.78], radiusM: 3000, sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
      { id: 'CT-2', label: 'Xâm nhập mặn hướng biển (mẫu)', kind: 'xam-nhap-man', level: 'cao',
        polygon: [[9.66, 105.98], [9.68, 106.12], [9.55, 106.15], [9.52, 106.02], [9.58, 105.95]],
        sourceLabel: SIM_SOURCE, uncertainty: SIM_UNCERTAINTY },
    ],
  },
};
```

Khung bao là hình chữ nhật mô phỏng để `fitBounds`, **không gọi là ranh giới hành chính** (ranh giới sau sắp xếp 2025 đang đối chiếu, chưa khóa nguồn). Thêm tỉnh sau này = thêm một object đã duyệt vào file này, không sửa code vẽ.


## 6. Logic thuần: `geo.ts` và `alertEngine.ts`

Hai file này không import React/Leaflet — test được độc lập, AI sửa UI không làm hỏng luật cảnh báo.

### 6.1 `src/lib/geo.ts`

```ts
import type { LatLng, RiskZone } from '../types';

const R = 6_371_000;                                 // bán kính Trái Đất, mét
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function haversineM(a: LatLng, b: LatLng): number {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Hướng từ a tới b, độ 0–360 (0 = bắc, 90 = đông). */
export function bearingDeg(a: LatLng, b: LatLng): number {
  const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
  const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0]))
    - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

/** Lệch góc nhỏ nhất giữa hai hướng, 0–180. */
export function angleDiffDeg(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** Điểm đích khi đi từ a theo hướng headingDeg quãng distanceM. */
export function destinationPoint(a: LatLng, headingDeg: number, distanceM: number): LatLng {
  const d = distanceM / R;
  const br = rad(headingDeg);
  const lat1 = rad(a[0]);
  const lng1 = rad(a[1]);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(br));
  const lng2 = lng1 + Math.atan2(
    Math.sin(br) * Math.sin(d) * Math.cos(lat1),
    Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
  );
  return [deg(lat2), deg(lng2)];
}

function pointInPolygon(p: LatLng, poly: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i];
    const [yj, xj] = poly[j];
    if ((yi > p[0]) !== (yj > p[0])
      && p[1] < ((xj - xi) * (p[0] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Khoảng cách từ p tới đoạn thẳng a–b, chiếu phẳng cục bộ quanh p (đủ cho quy mô km). */
function distanceToSegmentM(p: LatLng, a: LatLng, b: LatLng): number {
  const kx = rad(1) * R * Math.cos(rad(p[0]));       // mét trên 1 độ kinh tại vĩ độ p
  const ky = rad(1) * R;                             // mét trên 1 độ vĩ
  const ax = (a[1] - p[1]) * kx, ay = (a[0] - p[0]) * ky;
  const bx = (b[1] - p[1]) * kx, by = (b[0] - p[0]) * ky;
  const dx = bx - ax, dy = by - ay;
  const t = dx === 0 && dy === 0 ? 0
    : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

/**
 * Khoảng cách tới MÉP vùng (không phải tâm). Âm = đang trong vùng.
 * Circle: khoảng cách tới tâm − bán kính. Polygon: tới cạnh gần nhất, trong vùng thì âm.
 */
export function edgeDistanceM(p: LatLng, zone: RiskZone): number {
  if (zone.polygon) {
    let min = Infinity;
    for (let i = 0, j = zone.polygon.length - 1; i < zone.polygon.length; j = i++) {
      min = Math.min(min, distanceToSegmentM(p, zone.polygon[j], zone.polygon[i]));
    }
    return pointInPolygon(p, zone.polygon) ? -min : min;
  }
  return haversineM(p, zone.center!) - (zone.radiusM ?? 0);
}

/** Điểm tham chiếu của vùng để tính hướng tới vùng (tâm circle / trọng tâm polygon). */
export function zoneReferencePoint(zone: RiskZone): LatLng {
  if (zone.center) return zone.center;
  const poly = zone.polygon!;
  const lat = poly.reduce((s, q) => s + q[0], 0) / poly.length;
  const lng = poly.reduce((s, q) => s + q[1], 0) / poly.length;
  return [lat, lng];
}

export function nearestZone(p: LatLng, zones: RiskZone[]):
  { zone: RiskZone; edgeM: number } | null {
  let best: { zone: RiskZone; edgeM: number } | null = null;
  for (const zone of zones) {
    const edgeM = edgeDistanceM(p, zone);
    if (!best || edgeM < best.edgeM) best = { zone, edgeM };
  }
  return best;
}

export function formatDistance(m: number | null): string {
  if (m === null) return '—';
  const abs = Math.abs(m);
  return abs >= 1000 ? `${(abs / 1000).toFixed(2)} km` : `${Math.round(abs)} m`;
}
```

### 6.2 `src/lib/alertEngine.ts` — luật cảnh báo (ĐỀ XUẤT mô phỏng, CHƯA ĐO)

Ngưỡng lấy nguyên từ v13 mục 4. Đây là đề xuất để thử, **không phải chuẩn an toàn**: ngoài 2 km không có nghĩa là an toàn; đi bộ có thể báo sớm/báo giả, xe nhanh có thể trễ.

| Mức | Điều kiện | Học sinh | Gia đình (mô phỏng) |
|---|---|---|---|
| 🔵 `watch` Theo dõi | >2 km, hoặc đang đi xa vùng | Quan sát tiếp; không gọi là an toàn | Không |
| 🟡 `warn` Cảnh báo | 1–2 km **và** đang hướng tới | Dừng, đổi hướng tránh vùng, báo giáo viên/người thân | Thẻ sự kiện opt-in |
| 🟠 `strong` Cảnh báo mạnh | 500 m–1 km **và** đang hướng tới | Dừng ngay nơi an toàn, gọi người thân/giáo viên | Sự kiện leo mức |
| 🔴 `stop` Dừng lại | <500 m hoặc trong vùng (bất kể hướng) | Dừng nơi an toàn gần nhất, liên hệ người thân/giáo viên | Sự kiện leo mức |
| ⬜ `unknown` Xám | Chưa bật / GPS cũ >30 s / sai số >200 m / lỗi GPS | Chưa đủ dữ liệu mới — dừng nơi an toàn, kiểm tra bản tin chính thức | Không tạo sự kiện |

"Đang hướng tới" = lệch góc heading ↔ hướng tới vùng ≤45° **và** khoảng cách đang giảm (tốc độ khép ≥0,3 m/s). Heading chỉ tin khi tốc độ ≥0,5 m/s; đứng yên/chưa rõ hướng thì `headingToward = null`, không kết luận hướng tới (trừ mức `stop` <500 m xét bất kể hướng).

```ts
import type { AlertLevel, AlertState, RiskZone, StudentFix } from '../types';
import { angleDiffDeg, bearingDeg, nearestZone, zoneReferencePoint } from './geo';

export const THRESHOLDS = {
  warnEnterM: 2000, strongEnterM: 1000, stopEnterM: 500,
  hysteresisM: 150,                    // hạ mức phải ra xa thêm 150 m (chống nhấp nháy)
  towardAngleDeg: 45, minClosingMps: 0.3, minHeadingSpeedMps: 0.5,
  staleFixMs: 30_000, maxAccuracyM: 200,
};

const NEXT_ACTION: Record<AlertLevel, string> = {
  watch: 'Tiếp tục quan sát. Ngoài vùng mô phỏng không có nghĩa là an toàn — theo dõi bản tin chính thức của địa phương.',
  warn: 'Dừng lại, đổi hướng tránh vùng nguy cơ, báo giáo viên hoặc người thân.',
  strong: 'Dừng ngay ở nơi an toàn, gọi người thân hoặc giáo viên.',
  stop: 'Dừng ở nơi an toàn gần nhất, liên hệ người thân hoặc giáo viên. Không đi xuyên qua vùng nguy cơ.',
  unknown: 'Chưa đủ dữ liệu mới — dừng ở nơi an toàn, kiểm tra bản tin chính thức của địa phương.',
};

export interface EngineInput {
  fix: StudentFix | null;
  zones: RiskZone[];
  prevFix: StudentFix | null;          // fix trước, để tính tốc độ khép khoảng cách
  prevEdgeM: number | null;
  now: number;
}

/** Hàm thuần: cùng đầu vào → cùng đầu ra. Hysteresis/cooldown nằm ở useAlertEngine. */
export function evaluateAlert(input: EngineInput): AlertState {
  const { fix, zones, prevFix, prevEdgeM, now } = input;
  const base = { nearestZone: null, edgeDistanceM: null, headingToward: null, closingSpeedMps: null };

  if (!fix) return { ...base, level: 'unknown', reason: 'Chưa bật bảo vệ chuyến đi.',
    nextAction: 'Bấm “Bật bảo vệ chuyến đi” (GPS) hoặc “Mô phỏng di chuyển” để demo.' };
  if (now - fix.timestamp > THRESHOLDS.staleFixMs)
    return { ...base, level: 'unknown', reason: 'Vị trí đã cũ hơn 30 giây.', nextAction: NEXT_ACTION.unknown };
  if (fix.accuracyM !== null && fix.accuracyM > THRESHOLDS.maxAccuracyM)
    return { ...base, level: 'unknown', reason: `Sai số GPS quá lớn (${Math.round(fix.accuracyM)} m).`,
      nextAction: NEXT_ACTION.unknown };

  const near = nearestZone([fix.lat, fix.lng], zones);
  if (!near) return { ...base, level: 'unknown', reason: 'Tỉnh này chưa có dữ liệu vùng mô phỏng.',
    nextAction: NEXT_ACTION.unknown };

  const { zone, edgeM } = near;
  let closing: number | null = null;
  if (prevFix && prevEdgeM !== null && fix.timestamp > prevFix.timestamp) {
    closing = (prevEdgeM - edgeM) / ((fix.timestamp - prevFix.timestamp) / 1000);
  }
  let toward: boolean | null = null;
  if (fix.headingDeg !== null && (fix.speedMps ?? 0) >= THRESHOLDS.minHeadingSpeedMps) {
    const toZone = bearingDeg([fix.lat, fix.lng], zoneReferencePoint(zone));
    toward = angleDiffDeg(fix.headingDeg, toZone) <= THRESHOLDS.towardAngleDeg
      && (closing === null || closing >= THRESHOLDS.minClosingMps);
  }

  let level: AlertLevel;
  let reason: string;
  if (edgeM < THRESHOLDS.stopEnterM) {
    level = 'stop';
    reason = edgeM < 0 ? `Đang trong vùng mô phỏng ${zone.id}.`
      : `Cách mép vùng ${zone.id} dưới 500 m.`;
  } else if (toward && edgeM <= THRESHOLDS.strongEnterM) {
    level = 'strong'; reason = `Đang hướng về vùng ${zone.id}, còn 500 m–1 km.`;
  } else if (toward && edgeM <= THRESHOLDS.warnEnterM) {
    level = 'warn'; reason = `Đang hướng về vùng ${zone.id}, còn 1–2 km.`;
  } else {
    level = 'watch';
    reason = toward === false ? `Đang đi xa vùng ${zone.id}.`
      : toward === null ? 'Chưa rõ hướng di chuyển — chưa kết luận đang hướng về vùng.'
      : `Cách mép vùng ${zone.id} trên 2 km.`;
  }
  return { level, nearestZone: zone, edgeDistanceM: edgeM, headingToward: toward,
    closingSpeedMps: closing, reason, nextAction: NEXT_ACTION[level] };
}

export const LEVEL_RANK: Record<AlertLevel, number> =
  { unknown: -1, watch: 0, warn: 1, strong: 2, stop: 3 };

export function distanceBand(level: AlertLevel): string {
  return level === 'warn' ? '1–2 km' : level === 'strong' ? '500 m–1 km' : 'dưới 500 m';
}
```


## 7. Component và hook — khung code

### 7.1 `ProvinceMap.tsx` — Leaflet thuần qua `useRef`

Điểm sống còn: map tạo **một lần** trong `useEffect` rỗng, hủy bằng `map.remove()` khi unmount (React StrictMode chạy effect hai lần ở dev — không hủy là lỗi "Map container is already initialized"). Đổi tỉnh chỉ `fitBounds` + thay layer, không tạo lại map.

```tsx
import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import type { Province } from '../types';

export type TileStatus = 'loading' | 'ok' | 'degraded';

interface Props {
  province: Province;
  onTileStatus?: (s: TileStatus) => void;
  children?: (map: L.Map | null) => ReactNode;   // RiskLayer, StudentMarker nhận map qua đây
}

export function ProvinceMap({ province, onTileStatus, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading');
  const errorsRef = useRef<number[]>([]);
  const onTileStatusRef = useRef(onTileStatus); onTileStatusRef.current = onTileStatus;
  const loadedRef = useRef(false);

  // Tạo map một lần duy nhất
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const m = L.map(containerRef.current, {
      minZoom: 8, maxZoom: 16, attributionControl: true,
    });
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });
    tiles.on('tileload', () => { loadedRef.current = true; setTileStatus('ok'); });
    tiles.on('tileerror', () => {
      const now = Date.now();
      errorsRef.current = [...errorsRef.current.filter(t => now - t < 10_000), now];
      if (errorsRef.current.length >= 6) setTileStatus('degraded');   // ≥6 lỗi/10 s
    });
    tiles.addTo(m);
    mapRef.current = m;
    tileRef.current = tiles;
    setMap(m);
    const onOffline = () => setTileStatus('degraded');
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('offline', onOffline);
      m.remove();                                    // bắt buộc: StrictMode + unmount
      mapRef.current = null; tileRef.current = null; setMap(null);
    };
  }, []);

  // Đổi tỉnh: fitBounds + giới hạn kéo; tile lỗi 8 s không tải được → degraded
  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    m.invalidateSize();
    const pad = 0.35;
    m.setMaxBounds([
      [province.bounds[0][0] - pad, province.bounds[0][1] - pad],
      [province.bounds[1][0] + pad, province.bounds[1][1] + pad],
    ]);
    m.options.maxBoundsViscosity = 0.8;
    m.fitBounds(province.bounds, { padding: [24, 24] });
    loadedRef.current = false;
    const timer = setTimeout(() => { if (!loadedRef.current) setTileStatus('degraded'); }, 8000);
    return () => clearTimeout(timer);
  }, [province]);

  // Degraded: gỡ tile, giữ vector; attribution vẫn phải nhìn thấy
  useEffect(() => {
    const m = mapRef.current, tiles = tileRef.current;
    if (!m || !tiles) return;
    if (tileStatus === 'degraded') {
      if (m.hasLayer(tiles)) m.removeLayer(tiles);
      m.attributionControl.setPrefix('Bản đồ nền: © OpenStreetMap contributors (đang mất kết nối)');
    } else if (!m.hasLayer(tiles)) {
      m.attributionControl.setPrefix(false);
      tiles.addTo(m);
    }
    onTileStatusRef.current?.(tileStatus);
  }, [tileStatus]);

  const retryTiles = () => {
    errorsRef.current = []; loadedRef.current = false; setTileStatus('loading');
  };

  return (
    <div className="map-shell">
      <div ref={containerRef} className="map-container" />
      {tileStatus === 'degraded' && (
        <div className="map-degraded" role="alert">
          Mất kết nối bản đồ nền — đang xem sơ đồ vùng nguy cơ MÔ PHỎNG.
          <button type="button" onClick={retryTiles}>Thử lại</button>
        </div>
      )}
      {children?.(map)}
    </div>
  );
}
```

Cách dùng trong `App.tsx` (render-prop truyền map xuống layer con, không cần context cho map):

```tsx
<ProvinceMap province={province}>
  {(map) => (<>
    <RiskLayer map={map} province={province} />
    <StudentMarker map={map} fix={fix} />
  </>)}
</ProvinceMap>
```

### 7.2 `RiskLayer.tsx` và `StudentMarker.tsx` — component vẽ layer, trả `null`

Hai component này không render DOM; chúng sở hữu một `L.LayerGroup`/marker và dọn sạch trong cleanup. Đổi tỉnh: effect chạy lại, layer tỉnh cũ bị gỡ trước khi vẽ tỉnh mới — còn sót polygon tỉnh trước là lỗi loại trực tiếp.

```tsx
// src/components/RiskLayer.tsx
import { useEffect } from 'react';
import L from 'leaflet';
import type { Province } from '../types';

const LEVEL_STYLE = {                                // màu + nét đứt + chữ mức, không màu đơn độc
  cao: { color: '#b00020', fillColor: '#e53935', fillOpacity: 0.35, dashArray: '6 4', weight: 2 },
  'trung-binh': { color: '#8a6d00', fillColor: '#ffb300', fillOpacity: 0.35, dashArray: '6 4', weight: 2 },
} as const;

export function RiskLayer({ map, province }: { map: L.Map | null; province: Province }) {
  useEffect(() => {
    if (!map) return;
    const group = L.layerGroup();
    L.rectangle(province.bounds, { color: '#555', weight: 1, dashArray: '2 6', fill: false })
      .bindPopup(`<b>${province.name}</b><br>Khung bao mô phỏng gần đúng để xem bản đồ — ` +
        'không phải ranh giới hành chính chính thức.')
      .addTo(group);
    for (const z of province.riskZones) {
      const style = LEVEL_STYLE[z.level];
      const shape = z.polygon
        ? L.polygon(z.polygon, style)
        : L.circle(z.center!, { ...style, radius: z.radiusM ?? 0 });
      shape.bindPopup(
        `<b>${z.id} · ${z.label}</b><br>` +
        `Mức minh họa: <b>${z.level === 'cao' ? 'CAO' : 'TRUNG BÌNH'}</b><br>` +
        `Nguồn: ${z.sourceLabel}<br>Bất định: ${z.uncertainty}<br>` +
        '<b>Dữ liệu MÔ PHỎNG cho học tập — chưa phải cảnh báo chính thức.</b><br>' +
        'Hãy theo dõi thông tin chính thức của địa phương.',
      ).addTo(group);
    }
    group.addTo(map);
    return () => { map.removeLayer(group); };        // đổi tỉnh/unmount: xóa sạch
  }, [map, province]);
  return null;
}
```

```tsx
// src/components/StudentMarker.tsx
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { StudentFix } from '../types';

const studentIcon = L.divIcon({                      // divIcon: tránh lỗi 404 ảnh marker mặc định
  className: 'student-marker',
  html: '<span aria-hidden="true">🧒</span>',
  iconSize: [32, 32], iconAnchor: [16, 16],
});

export function StudentMarker({ map, fix }: { map: L.Map | null; fix: StudentFix | null }) {
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (!map) return;
    if (!fix) {                                      // tắt GPS/mô phỏng: gỡ marker ngay
      markerRef.current?.remove(); circleRef.current?.remove();
      markerRef.current = null; circleRef.current = null;
      return;
    }
    const latlng: L.LatLngExpression = [fix.lat, fix.lng];
    if (!markerRef.current) {
      markerRef.current = L.marker(latlng, { icon: studentIcon })
        .bindPopup('Vị trí học sinh (chỉ trên máy này, không lưu/gửi)').addTo(map);
      circleRef.current = L.circle(latlng, { radius: fix.accuracyM ?? 0,
        color: '#0369a1', weight: 1, fillOpacity: 0.12 }).addTo(map);
    } else {
      markerRef.current.setLatLng(latlng);
      circleRef.current?.setLatLng(latlng).setRadius(fix.accuracyM ?? 0);
    }
  }, [map, fix]);

  useEffect(() => () => {                            // unmount: dọn
    markerRef.current?.remove(); circleRef.current?.remove();
  }, []);
  return null;
}
```

### 7.3 `useGeolocation.ts` — GPS chỉ khi bấm bật

```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { StudentFix } from '../types';
import { bearingDeg, haversineM } from '../lib/geo';

export type GpsStatus = 'off' | 'waiting' | 'on' | 'denied' | 'error' | 'unsupported';

export function useGeolocation() {
  const [fix, setFix] = useState<StudentFix | null>(null);
  const [status, setStatus] = useState<GpsStatus>('off');
  const watchRef = useRef<number | null>(null);
  const prevRef = useRef<StudentFix | null>(null);

  const stop = useCallback(() => {
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    watchRef.current = null;
    prevRef.current = null;
    setFix(null);
    setStatus('off');
  }, []);

  const start = useCallback(() => {
    if (!('geolocation' in navigator)) { setStatus('unsupported'); return; }
    if (watchRef.current !== null) return;           // đã chạy thì không đăng ký hai lần
    setStatus('waiting');
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const prev = prevRef.current;
        let heading = pos.coords.heading;            // thường null khi đứng yên
        let speed = pos.coords.speed;
        if ((heading === null || speed === null) && prev) {
          const dt = (pos.timestamp - prev.timestamp) / 1000;
          const dist = haversineM([prev.lat, prev.lng], [pos.coords.latitude, pos.coords.longitude]);
          if (dt > 0) {
            speed = speed ?? dist / dt;
            if (heading === null && dist >= 5)        // đủ xa mới suy hướng, tránh nhiễu
              heading = bearingDeg([prev.lat, prev.lng], [pos.coords.latitude, pos.coords.longitude]);
          }
        }
        const next: StudentFix = {
          lat: pos.coords.latitude, lng: pos.coords.longitude,
          accuracyM: pos.coords.accuracy, headingDeg: heading, speedMps: speed,
          timestamp: pos.timestamp, source: 'gps',
        };
        prevRef.current = next;
        setFix(next);
        setStatus('on');
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  }, []);

  useEffect(() => stop, [stop]);                     // unmount: tắt watch, không chạy nền
  return { fix, status, start, stop };
}
```

Lưu ý bắt buộc: GPS trình duyệt chỉ chạy trên **HTTPS hoặc localhost**; bị từ chối quyền (`denied`) thì hiện hướng dẫn bật lại quyền vị trí + gợi ý dùng mô phỏng, mức cảnh báo giữ xám — không tự thử lại vòng lặp. Đóng trang/khóa màn hình là không còn bảo vệ; giao diện ghi rõ, không hiện "đang bảo vệ" khi watch đã dừng.

### 7.4 `useSimulation.ts` — điểm mô phỏng tới/xa/rẽ/dừng

```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Province, StudentFix } from '../types';
import { bearingDeg, destinationPoint, nearestZone, zoneReferencePoint } from '../lib/geo';

export type SimMode = 'toward' | 'away' | 'turn' | 'stop';

export function useSimulation(province: Province | null) {
  const [fix, setFix] = useState<StudentFix | null>(null);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<SimMode>('toward');
  const [speedMps, setSpeedMps] = useState(8);       // m/s, demo nhanh; ghi rõ là tốc độ mô phỏng
  const stateRef = useRef({ lat: 0, lng: 0, heading: 0 });
  const modeRef = useRef(mode); modeRef.current = mode;
  const speedRef = useRef(speedMps); speedRef.current = speedMps;

  const reset = useCallback(() => {
    if (!province) return;
    stateRef.current = { lat: province.simStart[0], lng: province.simStart[1],
      heading: province.simHeadingDeg };
    setFix({ lat: province.simStart[0], lng: province.simStart[1], accuracyM: 10,
      headingDeg: province.simHeadingDeg, speedMps: 0, timestamp: Date.now(), source: 'simulation' });
  }, [province]);

  const start = useCallback(() => { reset(); setRunning(true); }, [reset]);
  const stop = useCallback(() => { setRunning(false); setFix(null); }, []);

  useEffect(() => { stop(); }, [province, stop]);    // đổi tỉnh: dừng + xóa điểm mô phỏng

  useEffect(() => {
    if (!running || !province) return;
    const timer = setInterval(() => {
      const s = stateRef.current;
      const near = nearestZone([s.lat, s.lng], province.riskZones);
      if (near && modeRef.current !== 'stop') {
        const toZone = bearingDeg([s.lat, s.lng], zoneReferencePoint(near.zone));
        if (modeRef.current === 'toward') s.heading = toZone;
        else if (modeRef.current === 'away') s.heading = (toZone + 180) % 360;
        else if (modeRef.current === 'turn') s.heading = (s.heading + 15) % 360;
      }
      const speed = modeRef.current === 'stop' ? 0 : speedRef.current;
      const [lat, lng] = destinationPoint([s.lat, s.lng], s.heading, speed * 0.5);
      s.lat = lat; s.lng = lng;
      setFix({ lat, lng, accuracyM: 10, headingDeg: speed > 0 ? s.heading : null,
        speedMps: speed, timestamp: Date.now(), source: 'simulation' });
    }, 500);
    return () => clearInterval(timer);
  }, [running, province]);

  return { fix, running, mode, setMode, speedMps, setSpeedMps, start, stop, reset };
}
```

### 7.5 `useAlertEngine.ts` — hysteresis + sự kiện gia đình

Bọc hàm thuần `evaluateAlert` bằng hai lớp chống nhiễu: hạ mức phải ra xa thêm `hysteresisM` (leo mức thì ngay, không trì hoãn cảnh báo), và sự kiện gia đình chỉ tạo khi vào/leo mức + cooldown 60 s trong prototype (bản đầy đủ 15/10/5 phút theo mức — chưa khóa, giữ 60 s cho demo và ghi rõ).

```ts
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AlertLevel, FamilyEvent, Province, StudentFix } from '../types';
import { distanceBand, evaluateAlert, LEVEL_RANK, THRESHOLDS } from '../lib/alertEngine';
import { nearestZone } from '../lib/geo';

const FAMILY_COOLDOWN_MS = 60_000;                   // prototype; chưa phải chuẩn đã khóa

export function useAlertEngine(
  fix: StudentFix | null, province: Province | null,
  optIn: { student: boolean; family: boolean },
) {
  const prevRef = useRef<{ fix: StudentFix | null; edgeM: number | null }>({ fix: null, edgeM: null });
  const levelRef = useRef<AlertLevel>('unknown');
  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>([]);
  const lastEventRef = useRef<{ at: number; rank: number }>({ at: 0, rank: -1 });
  const prevRankRef = useRef(-1);

  const alert = useMemo(() => {
    if (!province) return evaluateAlert({ fix: null, zones: [], prevFix: null, prevEdgeM: null, now: Date.now() });
    const result = evaluateAlert({
      fix, zones: province.riskZones,
      prevFix: prevRef.current.fix, prevEdgeM: prevRef.current.edgeM, now: Date.now(),
    });
    // Hysteresis: đang ở mức cao, chỉ hạ khi đã ra xa ngưỡng vào + 150 m
    const prevLevel = levelRef.current;
    if (fix && result.edgeDistanceM !== null
      && LEVEL_RANK[result.level] < LEVEL_RANK[prevLevel]
      && prevLevel !== 'unknown') {
      const exitAt = prevLevel === 'stop' ? THRESHOLDS.stopEnterM + THRESHOLDS.hysteresisM
        : prevLevel === 'strong' ? THRESHOLDS.strongEnterM + THRESHOLDS.hysteresisM
        : THRESHOLDS.warnEnterM + THRESHOLDS.hysteresisM;
      if (result.edgeDistanceM < exitAt && result.level !== 'unknown') {
        return { ...result, level: prevLevel,
          reason: `${result.reason} (giữ mức trước tới khi ra xa thêm ${THRESHOLDS.hysteresisM} m)` };
      }
    }
    return result;
  }, [fix, province]);

  useEffect(() => {                                  // cập nhật mốc so sánh sau mỗi fix
    if (fix && province) {
      const near = nearestZone([fix.lat, fix.lng], province.riskZones);
      prevRef.current = { fix, edgeM: near?.edgeM ?? null };
    } else prevRef.current = { fix: null, edgeM: null };
    levelRef.current = alert.level;
  }, [fix, province, alert.level]);

  useEffect(() => { setFamilyEvents([]); lastEventRef.current = { at: 0, rank: -1 }; prevRankRef.current = -1; },
    [province]);                                     // đổi tỉnh: xóa sự kiện cũ

  useEffect(() => {
    const rank = LEVEL_RANK[alert.level];
    const prevRank = prevRankRef.current;
    prevRankRef.current = rank;                      // luôn cập nhật, kể cả khi hạ mức/thiếu opt-in
    if (!optIn.student || !optIn.family) return;     // opt-in hai phía, thiếu một là không tạo
    if (rank < LEVEL_RANK.warn || !alert.nearestZone) return;
    if (rank <= prevRank) return;                    // chỉ khi vào/leo mức, ở yên một mức không lặp
    const now = Date.now();
    const last = lastEventRef.current;
    if (now - last.at < FAMILY_COOLDOWN_MS && rank <= last.rank) return;
    lastEventRef.current = { at: now, rank };
    setFamilyEvents(prev => [...prev, {
      id: now, at: now, level: alert.level as FamilyEvent['level'],
      zoneLabel: alert.nearestZone!.label, distanceBand: distanceBand(alert.level),
    }]);
  }, [alert, optIn.student, optIn.family]);

  return { alert, familyEvents };
}
```

### 7.6 Các component còn lại — props và nội dung bắt buộc

```tsx
// SafetyBanner.tsx — hiện ở CẢ hai màn hình, sticky trên cùng, không có nút đóng
export function SafetyBanner() {
  return (
    <div className="safety-banner" role="note">
      ⚠️ MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT · Vùng nguy cơ là dữ liệu
      MÔ PHỎNG, chưa phải dữ liệu chính thức · Hiệu quả CHƯA ĐO
    </div>
  );
}

// ProvincePicker.tsx — tầng 0. Bản AI Studio độc lập dùng nút/chip;
// khi ghép vào bản đồ 34 tỉnh phía Tran, giữ nguyên onOpen(id) làm adapter,
// KHÔNG sửa tầng 0 của Tran. Tỉnh khóa: disabled + ghi "chưa mở", không gọi onOpen.
interface PickerProps { onOpen: (id: ProvinceId) => void }
// Render: 3 nút tỉnh mở (tên + "bản đồ chi tiết + vùng nguy cơ MÔ PHỎNG")
//         + LOCKED_PROVINCE_COUNT chip khóa "Chưa mở trong bản này".

// AlertPanel.tsx — props: { alert: AlertState, fix: StudentFix | null }
// Hiện: icon + tên mức (không chỉ màu) · lý do · MỘT hành động tiếp theo (nổi bật nhất)
//       · khoảng cách tới mép vùng (formatDistance) · vùng gần nhất · hướng tới/xa/chưa rõ
//       · tốc độ · sai số GPS · nguồn vị trí (GPS thật trên máy / mô phỏng)
// Mức watch ghi "Theo dõi", tuyệt đối không ghi "An toàn".

// FamilyCard.tsx — props: { events, studentOptIn, familyOptIn, onToggleStudent, onToggleFamily }
// Hiện: 2 công tắc opt-in (mặc định TẮT) + danh sách sự kiện mô phỏng
//       (giờ · mức · dải khoảng cách · tên vùng) + dòng cố định:
//       "Thẻ MÔ PHỎNG trong app — không gửi đi đâu, không chứa vị trí học sinh."
// Thiếu một opt-in: ghi rõ "Chưa đủ opt-in hai phía — không tạo sự kiện gia đình."

// SimulationControls.tsx — props gồm trạng thái GPS/mô phỏng + handler từ App
// Nút: "Bật bảo vệ chuyến đi (GPS)" / "Tắt GPS" · "Mô phỏng di chuyển" / "Dừng mô phỏng"
//      · hướng: Tới vùng / Xa vùng / Rẽ dần / Đứng yên · slider tốc độ mô phỏng (m/s)
//      · "Về điểm bắt đầu"
// Dòng cố định: "GPS chỉ chạy khi bấm bật, tính trên máy, không lưu/gửi.
//                 Đóng trang hoặc khóa màn hình là không còn bảo vệ."

// RiskZoneList.tsx — props: { province: Province }
// Danh sách chữ: id · tên · loại · mức minh họa · nguồn mô phỏng · bất định
// + dòng "Bản đồ nền: © OpenStreetMap contributors."
// Luôn hiện dưới bản đồ (không chỉ khi lỗi) để người dùng không phụ thuộc tile.
```

`App.tsx` nối tất cả: `GreenMapProvider` bọc ngoài; màn hình tỉnh gồm breadcrumb `Việt Nam › {tên tỉnh} › Bản đồ chi tiết (mô phỏng)` + nút `← Việt Nam` luôn nhìn thấy + `ProvinceMap` + `AlertPanel` + `SimulationControls` + `FamilyCard` + `RiskZoneList`. Bật nguồn này thì tắt nguồn kia trong handler ở `App`, không để hai hook tự tranh nhau.


## 8. CSS Leaflet, tile OpenStreetMap và chính sách dùng

### 8.1 Import CSS — sai thứ tự là bản đồ vỡ hình

```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';        // TRƯỚC index.css
import './index.css';
import App from './App';
import { GreenMapProvider } from './context/GreenMapContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GreenMapProvider><App /></GreenMapProvider>
  </StrictMode>,
);
```

```css
/* src/index.css — phần bản đồ bắt buộc */
.map-shell { position: relative; }
.map-container {
  height: 60vh; min-height: 360px; width: 100%;
  /* Nền sơ đồ dự phòng: hiện khi tile bị gỡ (degraded), vector vẫn vẽ trên nền này */
  background: repeating-linear-gradient(45deg, #eee 0 12px, #e2e2e2 12px 24px);
  z-index: 0;                              /* thấp hơn banner/panel của app */
}
.leaflet-container { font: inherit; }
.student-marker { background: none; border: none; font-size: 24px; text-align: center; }
.safety-banner {
  position: sticky; top: 0; z-index: 1000; /* trên pane Leaflet (tối đa ~700) */
  background: #fff3cd; border-bottom: 2px solid #e0c36a;
  padding: 8px 12px; font-weight: 600;
}
.map-degraded {
  position: absolute; top: 8px; left: 8px; z-index: 800;
  background: #fde2e2; border: 1px solid #e09a9a; border-radius: 6px; padding: 6px 10px;
}
/* KHÔNG BAO GIỜ ẩn attribution: cấm .leaflet-control-attribution { display:none } */
```

Ba lỗi CSS kinh điển: thiếu `leaflet.css` (tile xếp chồng lệch), container cao 0 (bản đồ trắng — luôn đặt `height` rõ ràng), panel app đè lên attribution (kiểm tra trên điện thoại, attribution ở góc dưới phải bản đồ phải đọc được).

### 8.2 Tile + attribution + chính sách

- URL tile duy nhất: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, `maxZoom: 19` ở lớp tile, bản đồ giới hạn `maxZoom: 16` (đủ chi tiết học tập, tránh phóng tới mức nhà ở gây hiểu lầm chính xác từng nhà), `minZoom: 8`.
- Attribution luôn nhìn thấy, không giấu sau nút/menu: `© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`. Dữ liệu OSM theo giấy phép ODbL.
- Máy chủ tile của OpenStreetMap Foundation **không phải CDN miễn phí vô hạn**: chỉ tải tile theo khung nhìn người dùng đang xem. **Cấm** tải hàng loạt/prefetch cả tỉnh, **cấm** cào tile làm offline, cấm vòng lặp tự phóng/thu để "làm ấm" cache. Offline cho pilot phải qua nhà cung cấp tile cho phép offline hoặc tự dựng tile từ dữ liệu OSM — nhà cung cấp/điều khoản **CHƯA KIỂM CHỨNG**, chốt trước pilot, không tự ý thêm vào bản này.
- Lớp GreenMap (vùng nguy cơ, khung tỉnh) là dữ liệu riêng phủ lên, tách trong `data/provinces.ts`, không sửa dữ liệu OSM gốc.
- Không thêm subdomain tile kiểu `{s}.tile...` (mẫu cũ) — dùng đúng host ở trên.

## 9. Fallback tile lỗi / mất mạng — fail-closed

| Mức | Kích hoạt | Hiển thị | Không được làm |
|---|---|---|---|
| 0 Bình thường | Tile tải được | Bản đồ OSM + lớp vùng mô phỏng + banner | — |
| 1 Tile lỗi/mất mạng | ≥6 `tileerror`/10 s, **hoặc** 8 s không có `tileload` sau khi mở tỉnh, **hoặc** sự kiện `offline` | Gỡ lớp tile, nền xám họa tiết + **vẫn vẽ** khung tỉnh + vùng nguy cơ + marker (vector không cần mạng) + banner "Mất kết nối bản đồ nền — đang xem sơ đồ vùng nguy cơ MÔ PHỎNG" + nút Thử lại + `RiskZoneList` vẫn ở dưới | Không bản đồ trắng; không giữ màu như dữ liệu mới; không tự đổi nhà cung cấp tile |
| 2 Có mạng lại | Bấm Thử lại (hoặc sự kiện `online` → gợi ý bấm Thử lại) | Gắn lại tile, reset đếm lỗi, tile tải được → mức 0 | Không tự bật GPS/chia sẻ vị trí khi có mạng lại |
| 3 Leaflet không tải được | Chunk JS lỗi (bản Vite đóng gói sẵn nên hiếm; khác prototype CDN) | ErrorBoundary quanh `ProvinceMap` → hiện `RiskZoneList` + attribution + "Bản đồ tương tác chưa tải được" | Không trang trắng/lỗi JS trần |

`navigator.onLine` không đáng tin tuyệt đối — chỉ là tín hiệu phụ; quyết định mức 1 dựa trên `tileerror`/`tileload` thật như code mục 7.1. Khi degraded, cảnh báo GPS/mô phỏng vẫn tính bình thường (logic không phụ thuộc tile) nhưng phải ghi rõ đang xem sơ đồ, không phải bản đồ nền thật.

## 10. Lệnh chạy và build

```bash
npm install                 # cài dependencies theo package.json (gồm leaflet@1.9.4)
npm run dev                 # chạy thử local (GPS chạy được trên localhost)
npm run build               # build production → dist/ (kiểm tra không lỗi TypeScript)
npm run preview             # xem thử bản build trước khi chia sẻ link
```

Trong Google AI Studio: dùng nút Run/Preview của môi trường để chạy dev; trước khi xuất/chia sẻ, yêu cầu AI chạy build và báo kết quả — build lỗi TypeScript là chưa xong, không chia sẻ bản chưa build được. Kiểm tra nhanh sau build: mở `dist` qua `npm run preview`, bấm đủ 3 tỉnh, chạy mô phỏng tới vùng, tắt mạng thử fallback (mục 12).

## 11. Lỗi thường gặp và cách sửa

| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `Map container is already initialized` | StrictMode chạy effect 2 lần, hoặc tạo map trong render | Tạo map trong `useEffect` rỗng + guard `mapRef.current` + cleanup `map.remove()` (mục 7.1) |
| Bản đồ trắng/xám nửa màn hình | Container cao 0, hoặc map tạo khi container đang ẩn | Đặt `height: 60vh` cho `.map-container`; gọi `map.invalidateSize()` sau khi hiện/đổi tỉnh |
| Tile vỡ, xếp lệch nhau | Thiếu/sai thứ tự `leaflet.css` | `import 'leaflet/dist/leaflet.css'` trước `index.css` trong `main.tsx` |
| Marker mặc định 404 (icon vỡ) | Vite không đóng gói ảnh marker của Leaflet theo đường dẫn mặc định | Dùng `L.divIcon` như `StudentMarker` — không dùng marker mặc định |
| `Cannot find module 'leaflet'` / lỗi type | Chưa cài, hoặc cài react-leaflet thay leaflet | `npm install leaflet@1.9.4` + `npm install -D @types/leaflet`; gỡ react-leaflet nếu AI tự thêm |
| Peer dependency React khi cài | AI thêm react-leaflet không khớp major React của template | Gỡ react-leaflet, dùng Leaflet thuần (mục 1) — không hạ/nâng React để chiều thư viện |
| Đổi tỉnh còn sót vùng tỉnh cũ | Không gỡ layer cũ | `RiskLayer` cleanup `map.removeLayer(group)`; kiểm tra bấm lần lượt 3 tỉnh |
| GPS không chạy, không báo lỗi | Trang không phải HTTPS/localhost, hoặc quyền vị trí bị chặn | Chạy HTTPS/localhost; xử lý `denied` hiện hướng dẫn + gợi ý mô phỏng; mức giữ xám |
| `heading` luôn `null` | Đứng yên/di chuyển chậm — hành vi đúng của GPS | Chỉ kết luận hướng khi tốc độ ≥0,5 m/s; suy heading từ hai fix cách nhau ≥5 m (mục 7.3) |
| Cảnh báo nhấp nháy ở biên 2 km/1 km/500 m | Không hysteresis | Hạ mức phải ra xa thêm 150 m (mục 7.5); leo mức vẫn ngay |
| Sự kiện gia đình tạo liên tục | Không cooldown/chỉ xét mức hiện tại | Chỉ tạo khi vào/leo mức + cooldown 60 s + đủ opt-in hai phía |
| Attribution bị panel che mất | `z-index`/layout đè góc dưới phải bản đồ | Panel đặt ngoài `.map-shell`; kiểm tra trên khổ điện thoại; cấm ẩn attribution bằng CSS |
| Tile trả 403/chậm bất thường | Tải quá nhiều (prefetch, vòng lặp zoom, nhiều máy cùng lúc) | Chỉ tải theo khung nhìn; bỏ mọi prefetch; chờ và thử lại — không đổi sang host tile khác chưa kiểm chứng |
| Vị trí "đứng hình" mà vẫn hiện đang bảo vệ | Không kiểm tra tuổi fix | Fix cũ >30 s → mức xám `unknown`; tắt GPS/đóng trang phải gỡ marker + ghi rõ không còn bảo vệ |
| AI tự thêm backend/API key/analytics | AI Studio "làm cho đầy đủ" ngoài phạm vi | Từ chối theo mục 0/2: không key, không gửi/lưu vị trí, gia đình chỉ là thẻ mô phỏng |

## 12. Cách đưa vào Google AI Studio theo đợt

Đưa từng đợt nhỏ, kiểm chứng xong mới đi tiếp — không dán toàn bộ file này rồi bảo "làm hết" một lần:

1. **Đợt 1 — khung + dữ liệu:** yêu cầu tạo cây file mục 3, `types.ts`, `data/provinces.ts`, `SafetyBanner`, `ProvincePicker` (3 mở/31 khóa). Cấm react-leaflet, cấm API key. Kiểm: banner hiện, tỉnh khóa không mở được.
2. **Đợt 2 — bản đồ:** `ProvinceMap` + `RiskLayer` + `RiskZoneList` + CSS mục 8. Kiểm: 3 tỉnh đúng khung/vùng, attribution nhìn thấy, đổi tỉnh không sót layer, tắt mạng ra fallback mức 1.
3. **Đợt 3 — logic:** `geo.ts` + `alertEngine.ts` nguyên văn mục 6. Kiểm bằng mô phỏng tay vài điểm: trong vùng → đỏ; 1,5 km hướng tới → vàng; đi xa → xanh theo dõi.
4. **Đợt 4 — vị trí + cảnh báo:** `useGeolocation`, `useSimulation`, `useAlertEngine`, `StudentMarker`, `AlertPanel`, `SimulationControls`, `FamilyCard`. Kiểm: GPS chỉ chạy khi bấm; mô phỏng tới/xa/rẽ/dừng đúng mức; thiếu opt-in thì không có sự kiện gia đình.
5. **Đợt 5 — build + rà soát:** `npm run build` xanh; rà lại mục 0 từng điều; tìm trong code các chuỗi cấm: `localStorage` chứa tọa độ, `fetch(` ngoài tile, `react-leaflet`, chữ "an toàn" đứng một mình như kết luận, ẩn attribution.

Prompt mở đầu gợi ý cho AI Studio (giữ nguyên các cấm):

```text
Dựng app React + Vite + TypeScript + Leaflet thuần (KHÔNG react-leaflet) theo
kiến trúc đính kèm. Phạm vi duy nhất: chọn tỉnh (3 mở: Lạng Sơn, An Giang,
Cần Thơ; 31 khóa) → bản đồ OpenStreetMap chi tiết tỉnh → vùng nguy cơ MÔ PHỎNG
→ GPS tự nguyện tính trên máy hoặc mô phỏng di chuyển → cảnh báo theo mức →
thẻ sự kiện gia đình MÔ PHỎNG opt-in hai phía. Banner "MÔ PHỎNG HỌC TẬP —
KHÔNG PHẢI CẢNH BÁO THẬT" thường trực. Không backend, không API key, không
lưu/gửi vị trí, không prefetch tile. Attribution © OpenStreetMap contributors
luôn nhìn thấy. Làm từng đợt theo mục 12, mỗi đợt báo file đã tạo/sửa.
```

## 13. Nghiệm thu kiến trúc này (chưa phải đo hiệu quả)

- [ ] Bấm lần lượt 3 tỉnh mở: đúng tên, đúng khung, vùng đúng tỉnh, không sót layer tỉnh trước; tỉnh khóa chỉ hiện "chưa mở", không tải tile chi tiết.
- [ ] Banner mô phỏng + attribution nhìn thấy ở cả hai màn hình, mọi zoom, khổ điện thoại, và khi mất mạng.
- [ ] Popup từng vùng + khung tỉnh đều ghi MÔ PHỎNG/chưa chính thức; không nơi nào kết luận "an toàn".
- [ ] GPS mặc định tắt; chỉ chạy sau khi bấm; tắt/đổi tỉnh/về tầng 0 là dừng watch và gỡ marker.
- [ ] Mô phỏng: tới vùng leo mức xanh→vàng (1–2 km)→cam→đỏ; xa vùng hạ mức có hysteresis; đứng yên không kết luận hướng tới; trong vùng là đỏ bất kể hướng.
- [ ] Gia đình: thiếu một opt-in → 0 sự kiện; đủ hai phía + vào mức vàng → 1 thẻ (dải khoảng cách + tên vùng + giờ, không tọa độ); không tạo lặp trong cooldown.
- [ ] Tắt mạng khi đang xem tỉnh: ≤8 s chuyển sơ đồ dự phòng + danh sách vùng, không bản đồ trắng; Thử lại khôi phục tile.
- [ ] `npm run build` xanh; code không có `react-leaflet`, API key, `fetch` gửi vị trí, lưu tọa độ vào storage.
- [ ] Mọi số/ngưỡng trên giao diện ghi rõ mô phỏng/đề xuất; hiệu quả ghi CHƯA ĐO.

Chưa đo/không tuyên bố: hiệu quả cảnh báo, báo giả/báo trễ thực địa, ngưỡng 1–2 km theo phương tiện, sai số GPS từng máy, chạy nền/pin, nguồn polygon nguy cơ thật, nhà cung cấp tile offline — tất cả **CHƯA ĐO/CHƯA KIỂM CHỨNG**. Kiến trúc này phục vụ demo học tập (cổng A); pilot người lớn/học sinh thật phải qua các cổng nghiệm thu riêng, dữ liệu nguy cơ khóa nguồn và đồng thuận tách phạm vi trước khi bất cứ thứ gì được gọi là cảnh báo thật.
