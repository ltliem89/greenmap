# Nguồn hình ảnh & minh họa (GreenMap)

Tài liệu này chỉ khẳng định đúng phạm vi kiểm chứng được trong repo. Nó **không** khẳng định mọi hình hiển thị trong app đều đã đăng ký hay đã rõ quyền.

## Phạm vi manifest: đúng 26 mục

`src/data/imageManifest.ts` đăng ký đúng **26 mục** minh họa, mỗi mục có trường `path` trỏ tới file thật vẽ hình đó, `usedIn` khớp nơi dùng, `caption` ≤ 18 từ và `alt` ≤ 20 từ:

| Nhóm | Số mục | `path` (file vẽ) | `usedIn` |
| --- | --- | --- | --- |
| Tranh bối cảnh `scene-*` (3 tỉnh + 9 câu hỏi tình huống) | 12 | `src/components/SituationArt.tsx` | `RiskZoneList:<tỉnh>`, `Assignment:<câu>` |
| Thẻ chọn hành động trắc nghiệm `choice-*` | 14 | `src/components/ScenarioChoiceArt.tsx` | `ScenarioChoiceArt:<artKind>` khớp 14 `ChoiceArtKind` |

Cả 26 mục dùng chung hai trường ghi đúng sự thật trong repo:

- `source`: **"Minh họa vector vẽ trong mã GreenMap"** — hình là vector vẽ bằng mã trong chính các file trên, không phải ảnh hiện trường, không phải địa điểm hay sự kiện đã kiểm chứng.
- `license`: **"Chưa ghi quyền trong repo"** — repo chưa ghi quyền riêng cho từng minh họa; không suy diễn thêm quyền sử dụng từ trường này.

Quy ước hiển thị đi kèm:

- Thẻ trắc nghiệm `choice-*`: `ScenarioChoiceArt` render caption/alt từ manifest (caption chỉ dành cho trình đọc màn hình); caption/alt chỉ mô tả trung tính hình vẽ, không dùng màu hay chữ để lộ đáp án. Hai hình `wait_under_eave` và `check_crack` vẽ người đứng cách xa sau vạch đứt ngăn cách (đá rơi ở chân dốc / vết nứt ở phía xa), không vẽ cảnh nép sát mái taluy hay tiến sát chụp vết nứt.
- Tranh bối cảnh tỉnh trong `RiskZoneList`: figcaption gồm caption của manifest kèm dòng nguồn (`source` + `license`).
- Hazard An Giang giữ đúng dữ liệu app: **bờ sông phù sa mùa nước** (sạt lở bờ sông/kênh, vết nứt mép bờ), ghi rõ trong manifest là **không phải xâm nhập mặn**.

## Nhóm hình ngoài manifest (không nằm trong 26 mục)

Các nhóm sau hiển thị trong app nhưng **không** thuộc manifest 26 mục trên:

- **Logo GreenMap** (`src/components/GreenMapLogo.tsx`): mã trong repo ghi hình được chép từ file HTML "Bản đồ Việt Nam GreenMap" đính kèm trước đây; **chưa rõ quyền** trong repo.
- **Atlas bản đồ Việt Nam** (`src/components/VietnamAtlasSvg.tsx` + dữ liệu đường biên `src/data/vietnamMapSvg.ts`): mã trong repo ghi dữ liệu được trích từ cùng file HTML đính kèm; **chưa rõ quyền** trong repo, và không khẳng định là ranh giới hành chính chính thức.
- **10 cảnh game** (`src/game/components/SceneStage.tsx` + lớp chi tiết `src/game/components/scenes/anGiangDetails.tsx`, `src/game/components/scenes/canThoDetails.tsx`, `src/game/components/scenes/langSonDetails.tsx`): cảnh SVG mô phỏng học tập vẽ trong mã, badge "MÔ PHỎNG HỌC TẬP" luôn hiện; **chưa đăng ký manifest riêng** (nằm ngoài 26 mục trên), quyền như minh họa vector trong mã (chưa ghi quyền riêng); không trình bày như ảnh thật hay địa điểm đã kiểm chứng.
- **Tile bản đồ nền OpenStreetMap** (nạp trong `src/components/ProvinceMap.tsx`): dữ liệu bản đồ © OpenStreetMap contributors; attribution "© OpenStreetMap contributors" phải luôn hiển thị trên bản đồ, kèm liên kết https://www.openstreetmap.org/copyright như đang render trong app.

Ngoài các nhóm trên, manifest cũng không bao phủ các ký hiệu giao diện vẽ inline khác trong app; tài liệu này không tuyên bố chúng đã đăng ký hay đã rõ quyền.

## Lưu ý trung thực

- Mọi minh họa trong manifest đều ghi nhãn "Minh họa" và không phải ảnh thật.
- Khi thêm minh họa mới thuộc hai nhóm `scene-*`/`choice-*`, phải thêm mục manifest tương ứng (đủ `path`, `usedIn`, caption/alt trong ngân sách từ) và cập nhật số mục ở đây; kiểm chứng tự động nằm ở `src/data/imageManifest.test.ts`.
