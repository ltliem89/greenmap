# PROMPT TỔNG HỢP 33 LỆNH — DÁN MỘT LẦN VÀO GOOGLE AI STUDIO / ĐỘI DEV

Cách dùng: dán nguyên khối dưới đây một lần. Làm theo đúng thứ tự đợt A–D → giáo dục/hình ảnh (P0 LỆNH 22–27 làm cùng Đợt A/C, trước đóng băng) → sau chung kết; **dừng báo cáo sau mỗi đợt**, chờ nghiệm thu mới sang đợt phụ thuộc. Chi tiết đầy đủ từng lệnh: `LENH-01-33-TONG-HOP.md`. Bối cảnh: `NGHIEN-CUU-SAU-LAI.md`, `DANH-GIA-GIAO-DUC-HINH-ANH.md`, `BANG-KHOP-HINH-ANH-TINH-HUONG.md` kèm trong gói.

```text
Bạn cải tiến repo GreenMap theo đúng thứ tự dưới đây. Sản phẩm duy nhất: công cụ
MÔ PHỎNG HỌC TẬP luyện quyết định an toàn địa phương cho học sinh THCS — chọn tỉnh
→ bản đồ OpenStreetMap chi tiết → vùng nguy cơ MÔ PHỎNG → xét khoảng cách tới mép
vùng + hướng di chuyển (góc ≤45° + tốc độ khép ≥0,3 m/s + 3 mẫu liên tiếp,
hysteresis ra 2.200/1.150/650 m hạ từng bậc, leo mức gần ngay, fail-closed xám
khi GPS hỏng) → cảnh báo học sinh theo ngưỡng đề xuất 2 km/1 km/500 m; ở 1–2 km
và đang hướng tới mới sinh thẻ sự kiện gia đình MÔ PHỎNG opt-in hai phía, chỉ dải
khoảng cách, không tọa độ/tuyến/tốc độ/theo dõi liên tục, chưa gửi thật; kèm bài
tập địa phương. Hiệu quả CHƯA ĐO. CHỌN TẠM — CHƯA ĐẠT R4-T.

ĐIỀU CẤM TOÀN CỤC:
- Không tuyên bố cảnh báo sớm/chính thức/thật, an toàn tuyệt đối, bảo vệ đường đi
  học, đầu tiên/duy nhất, AI dự đoán sạt lở, phần trăm hiệu quả/giảm báo oan/tai nạn.
- Không kể game 3D Mùa Nước Mặn (không nối App), mưa live, la bàn, cảm biến trơn,
  34 tỉnh là tính năng/sáng tạo của bản nộp. La bàn forAlert=false, không vào engine.
- Không gửi/lưu tọa độ chính xác; không analytics/beacon; không scrape VNDMS/KTTV;
  không prefetch/bulk/offline tile OpenStreetMap; không bịa nguồn/reviewer/số sự kiện;
  không nâng cấp dữ liệu mô phỏng thành thật bằng sửa chữ.
- Không sửa ngưỡng/luật/test sau khi xem kết quả đo để cho đạt; không giấu test đỏ,
  quỹ đạo trượt, hiểu lầm nguy hiểm. Số mô phỏng ghi nhãn ẢO; chưa đo ghi CHƯA ĐO;
  thời lượng/điểm là ƯỚC LƯỢNG.
- Không push/deploy/gửi phía Tran khi chưa được duyệt riêng. Mỗi đợt xong trả bằng
  chứng rồi DỪNG chờ nghiệm thu; thiếu bằng chứng = chưa xong.

ĐỢT A — P0 TRUNG THỰC + CHẠY ĐƯỢC (gấp nhất: LỆNH 01–05, rồi 06):
01 Xác minh hiện trạng (chỉ khi đã duyệt thực thi): clone sạch ghi SHA/môi trường,
   bun install --frozen-lockfile --ignore-scripts, lint phân loại lỗi tới-được/mã
   chết, chạy 17 test qua tsx, build + kiểm kê dist/gzip, preview console/mạng +
   ảnh desktop/390x844/360x640, quét bí mật lịch sử git không in giá trị.
   Không sửa file nào trong lệnh này.
02 Riêng tư mưa: mặc định tâm mưa = tâm tỉnh snap lưới 0,05°, không dùng GPS;
   opt-in riêng mặc định tắt mới gửi tọa độ snap 0,05° cho Open-Meteo, khóa toggle
   khi GPS thật trong demo học sinh; fetch tối thiểu 10 phút/lần tự động; consent
   nêu tính trên máy + OpenStreetMap biết khu vực xem + mưa tùy chọn mặc định tắt;
   bỏ hứa bảo vệ đường đi học/cảnh báo sớm. Cấm toFixed(4) tọa độ gửi đi.
03 Số không nguồn: 3 tình huống minh họa bỏ số/ngày, sourceNote chưa gắn nguồn
   chính thống; 9 điểm dự phòng nhãn MINH HỌA pin/popup/legend/thẻ, bỏ pin xanh,
   roleNote không khẳng định độ cao/an toàn; số mưa ghi ước tính mô hình + giờ,
   ngưỡng mưa/điểm trơn trượt ghi đề xuất/minh họa CHƯA ĐO; validator gói nguồn
   thiếu trường thì test đỏ.
04 Fail-closed: mưa lỗi/mất mạng/cũ >30 phút → UNKNOWN xám số null, xóa fallback
   bịa mưa 5,6 mm/h, trạng thái đầu không CLEAR xanh, chuông chỉ live tươi leo mức,
   kịch bản mẫu chỉ tự bấm có nhãn; hết gửi giả: markedAtMs, "Đánh dấu giao bài
   (mô phỏng) — chưa gửi tới học sinh", sao chép báo đúng thành công/thất bại.
05 Dọn deploy/một sản phẩm: đưa 23 file public không tham chiếu ra khỏi public/
   (HTML gốc giữ đổi tên + sửa 1 link hoặc xóa cả hai), metadata/package đúng
   GreenMap bỏ Gemini/react-example, .env.example không khóa, README + LICENSE/
   UNLICENSED, script test chính thức, favicon; rà 0 nhắc game như tính năng.
06 Hồi quy: unit cũ+mới; mạng/storage/console N1–N6/S1/C1 với GPS mock chính xác
   chứng minh 0 tọa độ rời máy khi opt-in tắt, chỉ bội 0,05° khi bật, mất mạng
   xám 0 chuông/0 số bịa, storage 0 tọa độ; TC rút gọn leo mức+1 thẻ, ngang/đứng
   yên 0 thẻ, hysteresis, xám, opt-in thiếu một phía 0 thẻ, banner/attribution;
   grep chữ cấm = 0 trừ phủ định allowlist.
BẰNG CHỨNG ĐỢT A: log cài/lint/test/build nguyên văn + exit code, bảng dist
trước–sau, bảng request/HAR rút gọn, ảnh 6 trạng thái mưa/toast/popup, dump
storage, grep chữ cấm, biên bản TC người kiểm định khác người sửa. Ghi CHƯA ĐO
máy thật nếu chưa làm. Cổng: trượt phần nào ẩn phần đó khỏi demo.

ĐỢT B — MOBILE/CẢM BIẾN (sau Đợt A xanh):
07 App-shell màn tỉnh 100dvh không cuộn trang, bản đồ chính, bottom-sheet 3 nấc
   thu gọn = mức + khoảng cách + một hành động + dòng nguồn, che ≤25%/bản đồ
   ≥75% ở 360x640, 390x844, 412x915, 844x390; bỏ modal GPS tự mở khi chọn tỉnh;
   chạm ≥44px FAB 48px, safe-area/viewport-fit=cover, attribution không bị che,
   chữ 130% ≤35%/150% ≤55% hành động thấy đủ. Bản cắt: sticky alert gọn đo % che.
08 GPS chỉ xin quyền trong cú bấm Bật + đồng ý, kiểm HTTPS trước, maximumAge
   3000/timeout 20000, guard double-start, hiện sai số + tuổi fix + TRACKING/
   DEGRADED/LOST/DENIED, ẩn tab/pagehide dừng GPS+cảm biến+rung xóa điểm không tự
   bật lại, quay về chọn tỉnh dừng phiên, throttle render.
09 La bàn Android deviceorientationabsolute chỉ nhận absolute, iOS
   webkitCompassHeading+accuracy+requestPermission trong cú bấm, bù góc màn hình,
   nhãn nguồn GPS/la bàn/chưa rõ, accuracy >50° kim mờ gợi ý số 8, forAlert=false
   engine không nhận; chuyển động tick riêng mặc định tắt phân loại đứng yên/di
   chuyển cửa sổ 2s chỉ chặn xác nhận hướng tới khi đứng yên + GPS <1,0 m/s,
   không chặn DANGER; nghiêng máy không gọi là dốc địa hình.
10 Rung chỉ leo mức WARN/STRONG/DANGER/GRAY-giữ-mức + cooldown nhắc lại, công tắc
   tắt được, iOS ghi rõ không hỗ trợ vô hiệu công tắc; âm mặc định tắt.
11 QA ma trận 4 kích thước x 5 trạng thái x 2 nấc + chữ 130/150%: PNG + JSON
   % che/bản đồ/tràn ngang/nút <44px/attribution/hành động; test engine + unit
   la bàn/chuyển động/rung/ẩn-tab xanh.
BẰNG CHỨNG ĐỢT B: JSON + PNG ma trận, log test, grep vibrate/compass không vào
alertEngine/visibilitychange, ảnh kim + nhãn nguồn + công tắc rung/iOS. Ghi nguyên
danh sách CHƯA ĐO máy thật; headless nhãn ẢO không thay máy thật.

ĐỢT C — SÁNG TẠO/GIÁO DỤC (chọn lọc sau P0; cắt được khi trễ):
12 Dải lý do một dòng từ reason codes engine (góc/khép/3 chấm mẫu/lý do chưa kêu)
   mọi trạng thái; chốt MỘT luật xác nhận 3 mẫu khớp mã/MD/slide/lời demo.
13 Cảnh "Cùng 1,5 km — ba hướng đi, một thẻ": 3 ghost tiến tới/ngang/xa cùng
   engine, vòng vào 2.000m/vòng ra 2.200m, bộ đếm 3→1 ghi kịch bản dựng sẵn, đổi
   góc B sinh thẻ, phong bì gia đình hai cột thấy/không thấy, tắt opt-in 0 thẻ,
   hysteresis + xám; video 2 phút không cắt. Cấm đọc thành giảm 67% báo oan.
14 Slide đối chứng VNDMS/Sạt lở Việt Nam/Life360/FloodGame-Safe Haven có nguồn +
   khóa tuyên bố mức A demo lớp, link cảnh báo chính thức, bảng được nói/không nói.
15 Bài tập 12 câu đánh đổi hai tầng hành động+vì-sao: 4 phương án cân độ dài
   ≤20%, vị trí đúng phân bố đều xáo trộn, mọi phương án có giá, bắt đọc dữ kiện,
   neo SGK Lịch sử và Địa lí 6 Bài 17 / 8 Bài 4-6-8 Kết nối tri thức không ghi trang.
16 Vòng học quan sát → dự đoán KHÓA trước → quyết định đánh đổi → hậu quả →
   giải thích nguồn, mã tóm tắt sao chép nộp giáo viên; không kịp code làm bản
   giấy ghi rõ app chưa có. Kèm phân bổ nguồn lực 10 điểm nếu kịp.
17 Harness A/B + cắt bỏ: 60 quỹ đạo ẢO khóa trước (20 tiến tới/40 âm tính) người
   khác sinh, A khoảng cách thuần vs B luật đầy đủ + tắt từng khóa; ngưỡng B thẻ
   oan ≤2/40 giảm ≥50%, phát hiện ≥18/20, trễ trung vị ≤15s, 0 trì hoãn STRONG/
   DANGER. Trượt ghi tuyên bố bị rút. Rút 30 quỹ đạo khi trễ giữ tỉ lệ ngưỡng.
18 Bộ đo che tên tỉnh A/B/C + hoán đổi, pre/post 1 lớp + phiếu bản đồ + hiểu lầm
   nguy hiểm, rubric giáo viên 100 — ngưỡng khóa trước, chưa chạy người thật ghi
   CHƯA ĐO.
BẰNG CHỨNG ĐỢT C: ảnh dải lý do từng trạng thái + bảng một luật; video/ảnh 3 ghost
+ phong bì + biên bản rà 0 tọa độ; slide đối chứng + bảng rà tuyên bố; script chất
lượng câu + biên bản 3 người làm thử mù; video vòng học hoặc bản giấy ghi rõ;
file quỹ đạo khóa + bảng từng quỹ đạo + biên bản ký; bộ phiếu/rubric/ngưỡng khóa.

ĐỢT D — DEMO/BẰNG CHỨNG (cổng quyết vai 12:30, đóng băng 15:00):
19 Đóng băng 1 bản duy nhất ghi commit/ngày giờ; deploy HTTPS/bản tĩnh mở máy lạ;
   thử máy trình bày + điện thoại thật cấp/từ chối GPS, tắt wifi dự phòng ≤10s,
   bấm tay trọn tuyến WARN đúng 1 thẻ → STRONG → đi xa hạ bậc; bộ bằng chứng
   E-01…E-14 tối thiểu tile thật/mobile/WARN+thẻ/xám/mất mạng/video 2 phút không
   cắt phát offline 2 nơi, mọi ảnh banner + attribution.
20 Trình diễn 1 chạm hoặc dàn cảnh thủ công phân vai nói/bấm/giữ giờ; kịch bản
   120 giây + khung 12 phút/rút 6 phút, ba câu bắt buộc mô phỏng/thẻ chưa gửi/
   CHƯA ĐO; slide 8 trang + poster rà khớp app; diễn tập 2 lần trọn + 1 lần mất
   mạng chuyển dự phòng ≤10s; 10+1 câu giám khảo trả lời trung thực; nhật ký AI +
   hợp tác tên thật có bằng chứng.
BẰNG CHỨNG ĐỢT D: biên bản đóng băng + quyết định chính/phụ theo cổng, log
build/test, ảnh/video E-01…E-14 checklist tick, biên bản tập giờ/lỗi/câu đã sửa,
slide/poster + bản in, nhật ký AI/hợp tác, checklist dự phòng kiểm độc lập.
Trượt cổng → app nội bộ chính/repo phụ hoặc video/ảnh tĩnh; không vá nóng sân khấu.


GIÁO DỤC / HÌNH ẢNH (LỆNH 22–31; P0 22–27 làm cùng Đợt A/C, trước đóng băng Đợt D; P1 28–31 sau P0):
LỆNH 22(P0) — Gỡ khẳng định điểm trú "an toàn" + dọn ảnh mồ côi khỏi public
*Bổ sung LỆNH 05 (dọn public) — đào sâu hình ảnh.*
Việc: (1) Bỏ vòng xanh lá + chữ "an toàn" ở pin/legend điểm trú/dự phòng; đổi icon trung tính + chữ "Điểm tập kết minh họa — chưa kiểm chứng, hỏi người lớn/chính quyền địa phương". (2) 12 PNG `public/assets/aistudio/` không tham chiếu: gỡ khỏi `public/` (giữ ngoài deploy) hoặc lập `IMAGE-SOURCES.md` từng ảnh (nguồn/quyền/thật-minh họa); ảnh cống photoreal giữ lại phải đóng nhãn "Ảnh minh họa AI — không phải công trình/địa điểm thật" trên ảnh; xóa 4 crop game 3D chết. (3) Grep toàn mã chữ "an toàn" khẳng định trạng thái (kể cả mã chết HudBar) — chỉ giữ phủ định "không có nghĩa là an toàn".
Xong khi: grep "an toàn" chỉ còn phủ định/cảnh báo; `public/` không còn ảnh không nguồn; ảnh chụp bản đồ mobile + slide không còn pin xanh "an toàn". Bằng chứng: log grep + danh sách file trước/sau + 2 ảnh chụp.

LỆNH 23(P0) — Viết lại 7 câu hành động một động từ + một giọng khi ≥ WARN
*Bổ sung LỆNH 12/14 — chữ học sinh.*
Việc: viết lại hành động MONITOR/CAUTION/WARN/STRONG/DANGER-trong-vùng/DANGER-ngoài-vùng/UNKNOWN theo mẫu "1 động từ chính + dòng Sau đó: …" (bảng trước→sau trong `lane1-su-pham-lua-tuoi.md`); WARN/STRONG phân biệt hành động; UNKNOWN giữ mức nhắc lại nguyên văn hành động trước; khi mức ≥ WARN ẩn/hoãn nudge bài tập + mệnh lệnh mưa cạnh tranh; thống nhất xưng hô "em" và một tên gọi điểm tập kết; giải thích thuật ngữ taluy/opt-in/cooldown bằng chữ thường hoặc bỏ khỏi màn học sinh.
Xong khi: mỗi mức đúng 1 hành động chính; test chuỗi hiển thị 7 mức; ảnh 360×640 từng mức đọc hết không cuộn. Bằng chứng: bảng chữ trước/sau + ảnh + log test.

LỆNH 24(P0) — Khóa dự đoán trước demo + giấu đáp án tới khi chọn
*Thay thế phần vòng học của LỆNH 16 bằng lát cắt MVP engine-sinh-hậu-quả.*
Việc: trước khi chạy mô phỏng, học sinh chọn dự đoán khóa (có thẻ gia đình / không thẻ / chưa đủ dữ liệu + vì sao ngắn); giấu `nextAction` và chữ lộ kết cục trong SimulationControls tới khi học sinh chọn hành động ở điểm dừng STRONG; hậu quả do alertEngine sinh, đối chiếu dự đoán đúng/sai kèm giải thích luật (góc/khoảng cách/3 mẫu); lượt 2 bắt buộc đổi tỉnh hoặc hướng (chuyển giao). Bản cắt giấy nếu không kịp code.
Xong khi: không đường nào xem hậu quả trước khi khóa dự đoán; 3 kịch bản tới/ngang/xám cho kết quả phân biệt; log test luồng. ƯỚC LƯỢNG 90–150 phút, bản cắt 45–60 phút.

LỆNH 25(P0) — Viết lại trắc nghiệm chống đoán mẹo + test tự động luật viết câu
*Đào sâu LỆNH 15.*
Việc: viết lại 9 câu chính (3 tỉnh × 3) theo 3 câu mẫu hai tầng trong `lane3-bai-tap-trac-nghiem.md`: hành động + vì sao, phương án cân độ dài, nhiễu hợp lý có cái giá (muộn/xa/ướt), từ khóa an toàn xuất hiện cả ở phương án sai, ít nhất 1 câu/tỉnh bắt đọc dữ kiện app (khoảng cách/hướng/xám/mưa); xáo trộn thứ tự câu/phương án mỗi lượt, làm lại dùng đề song song; phản hồi phân biệt phương án đã chọn; gắn trường mục tiêu học + neo SGK vào dữ liệu câu hỏi (chỉ ghi bài đã kiểm chứng, chưa kiểm chứng ghi rõ).
Xong khi test tự động xanh: độ dài max/min ≤1,20; đúng-dài-nhất ≤25% tầng; phân bố vị trí đúng không lệch cực đoan; shuffle giữ đáp án; chấm hai tầng + điểm từng phần. Bằng chứng: log test + bảng 9 câu trước/sau.

LỆNH 26(P0) — Đưa ảnh khớp tình huống vào luồng + bảng nguồn ảnh
*Mới, bổ sung LỆNH 03/14.*
Việc: mỗi thẻ vùng nguy cơ 3 tỉnh hiện 1 ảnh báo khớp tỉnh×hazard (từ HTML gốc) kèm chú thích nguồn + ngày + "ảnh sự kiện quá khứ — không phải hiện tại"; bổ sung quyền đăng lại, không rõ quyền thì thay minh họa vector ghi nhãn minh họa; tạo `IMAGE-SOURCES.md` cho mọi ảnh còn dùng (đường dẫn/nguồn/quyền/thật-minh họa/ngày kiểm). Thêm favicon/og:image ghi "mô phỏng học tập".
Xong khi: 3 thẻ tỉnh có ảnh + chú thích; 0 ảnh dùng mà thiếu dòng trong bảng nguồn; ảnh mobile 390×844 từng thẻ. Bằng chứng: bảng nguồn + ảnh chụp.

LỆNH 27(P0) — Chuẩn thị giác một nguồn: vòng 500 m, legend mobile, bỏ xanh trạng thái
*Bổ sung LỆNH 07/12.*
Việc: tạo `visualTokens.ts` một nguồn màu/icon/glyph từng mức theo bảng `lane5-ngon-ngu-thi-giac.md`; thêm vòng đệm 500 m + nhãn; legend rút gọn hiện trên mobile; chấm học sinh xanh dương cố định + vòng màu mức; hạ bão hòa màu tỉnh; bỏ xanh CLEAR mưa/☀ và emoji pin hệ thứ ba; tách màu thẻ gia đình WARN/STRONG; CAUTION đậm tách MONITOR ở thang xám.
Xong khi: ảnh 360×640/390×844/landscape thấy đủ 3 vòng + legend; thang xám phân biệt 7/7 mức kèm chữ; tương phản chữ ≥4,5:1 tính từ token. Bằng chứng: ảnh + bảng token + log kiểm tương phản.

LỆNH 28(P1) — Tiếp cận: chạm ≥44px, modal focus, chữ dễ đọc, nghe hành động
*Bổ sung LỆNH 07/10/11.*
Việc: mọi nút ≥44px (zoom SVG, đóng modal, fit bản đồ…); modal bẫy focus/Escape/trả focus; 31 tỉnh khóa ra khỏi thứ tự Tab; banner MÔ PHỎNG mobile ≥12px, nhãn vòng ≥11px; nút "Nghe hành động" đọc một hành động tiếp theo (tắt mặc định); rung theo mức tắt được, âm tắt mặc định; cảnh báo/bỏ link HTML gốc 6,29 MB trong luồng học sinh yếu mạng.
Xong khi 8 test T1–T8 trong `lane6-tiep-can-da-dang.md` xanh ở phần tĩnh (tương phản/chạm/thang xám/bàn phím/phóng chữ 200%); máy thật TalkBack/VoiceOver ghi CHƯA ĐO nếu chưa thử.

LỆNH 29(P1) — Bộ đo giáo dục bản giấy dùng ngay
*Cụ thể hóa LỆNH 17–18, không chờ code.*
Việc: in bộ đo `lane7-do-hieu-qua-giao-duc.md`: pre/post 8 câu × 2 form song song A/B, phiếu 7 tình huống cảnh báo /14, quan sát cặp Q1–Q4, rubric giáo viên 100, biên bản khóa ngưỡng trước, mã ẩn danh bốc thăm, đồng thuận trường + assent học sinh, bảng nhập ẩn danh. Cấm tên/SĐT/GPS thật/ảnh mặt; app chỉ mô phỏng tắt GPS.
Xong khi: 2 người kiểm định mù độc lập khớp đáp án; ngưỡng khóa ghi ngày trước khi đo; slide ghi thẳng hiệu quả CHƯA ĐO tới khi có số.

LỆNH 30(P1) — Mục tiêu học + neo SGK hiển thị cho giáo viên
*Mới.*
Việc: khóa dải lớp chính (khuyến nghị 7–8, chờ đội xác nhận chính thức), 3–4 mục tiêu đo được (dấu hiệu-cơ chế, hướng+khoảng cách, đánh đổi, giới hạn dữ liệu), neo SGK KNTT Địa lí 6 Bài 17 / Địa lí 8 Bài 4/6/8 chỉ sau kiểm chứng sách thật; trang giáo viên: mục tiêu, cách dẫn 15 phút, câu hỏi thảo luận, điều không tuyên bố.
Xong khi: mục tiêu/SGK hiện trong app + slide khớp nhau; phần chưa kiểm chứng ghi rõ, không bịa số trang.

LỆNH 31(P1) — Minh họa tình huống nhất quán cho cảnh báo/bài tập
*Mới, theo `BANG-KHOP-HINH-ANH-TINH-HUONG.md`.*
Việc: dựng bộ minh họa vector phẳng nhất quán: WARN/STRONG/DANGER/UNKNOWN, thẻ gia đình, sơ đồ mặt cắt sạt lở/ngập/mặn cho bài tập; mọi ảnh ghi nhãn minh họa; cấm photorealistic sự kiện/công trình.
Xong khi: mỗi mức cảnh báo + mỗi câu bài tập có hình dữ kiện; kiểm thang xám/mù màu còn phân biệt; bảng nguồn cập nhật.
BẰNG CHỨNG GIÁO DỤC/HÌNH ẢNH: theo từng lệnh — log grep/test, bảng chữ/câu trước–sau, ảnh mobile từng mức/thẻ tỉnh, IMAGE-SOURCES.md, bảng token/tương phản; hiệu quả học tập CHƯA ĐO tới khi bộ đo LỆNH 29 có số thật.

SAU CHUNG KẾT (LỆNH 21 + 32–33, không hứa ngày dữ liệu thật):
Tag lưu trữ rồi xóa mã chết game + dependency chết commit riêng; script check +
tsconfig nghiêm theo nấc + CI không secret; bundle đo trước cắt sau; tách dataset
mô phỏng/thật + validator unknown fail-closed + SafeLandmark nguồn/hạn; xin 1 vùng
thật mẫu Sở NN&MT/UBND có reviewer + đồng thuận phụ huynh/trường/kill switch; đo
máy thật từng chiều × từng máy, pilot người lớn cổng B, pre/post 1 lớp, ngân hàng
câu/giáo án; quyết cổng C bằng văn bản. Rò tọa độ/sự kiện giả → dừng pilot ngay.
BẰNG CHỨNG: đồ thị reachability/tag/log trước–sau/CI/chunk/check:data, văn bản
quyền dùng/biên bản duyệt/đồng thuận/diễn tập, bảng số từng tuyến/máy.

LỆNH 32(P2 sau chung kết) — Harness đo trong app sao chép bộ giấy
*Sau LỆNH 29.*
Việc: mã ẩn danh, khóa đáp án, pre/post song song, phiếu cảnh báo, xuất CSV cục bộ không mạng/GPS; phân tích trung vị+IQR theo mục tiêu, chấm đôi 20%.
Xong khi: đối chiếu khớp bộ giấy trên dữ liệu giả lập nhãn ẢO; audit 0 fetch/storage chứa danh tính/vị trí.

LỆNH 33(P2 sau chung kết) — Pilot lớp thật + chuyển giao + giữ lại 7 ngày
*Sau LỆNH 29/32 + đồng thuận trường.*
Việc: pilot ≥24 học sinh ghép cặp (khuyến nghị 50–70/2 lớp, lớp chờ nếu trường đồng ý), delayed test 7 ngày, chữa hiểu lầm cuối buổi; báo gộp nhóm ≥5, không nhân quả nếu 1 nhóm.
Xong khi: báo cáo số thật theo ngưỡng khóa trước; câu tuyên bố đúng tầng bằng chứng (hiểu/hành vi mô phỏng, không tác động thật).

THỨ TỰ CẮT KHI TRỄ: cắt QA mobile đầy đủ, 3 ghost code, vòng học code (thay bản
giấy ghi rõ), harness 60→30, slide trang trí. Không cắt Đợt A, máy thật/video,
banner/attribution/opt-in/fail-closed, ba câu bắt buộc. Mọi thời lượng ƯỚC LƯỢNG:
Đợt A 2,5–3,5 giờ một người (song song 1,5–2 giờ), Đợt B 6–9,5 giờ (cắt 3,5–5),
Đợt C chọn lọc từng lệnh, Đợt D theo cổng giờ. Điểm dự kiến chỉ ƯỚC LƯỢNG
62–68/100 khi P0 + máy thật + video đạt, không hứa điểm.
```
