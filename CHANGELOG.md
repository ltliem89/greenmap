# Changelog — GreenMap

Mọi thay đổi đáng chú ý của dự án được ghi tại đây. Định dạng dựa trên
[Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), số phiên bản theo
[Semantic Versioning](https://semver.org/lang/vi/).

> GreenMap là **mô phỏng học tập**, không phải hệ thống cảnh báo thật.
> Hiệu quả học tập và vận hành thực tế: **CHƯA ĐO**. Nguồn của 10 bài:
> **CHƯA KIỂM CHỨNG**. Từ 0.3.3 ứng dụng **không GPS, không thu vị trí
> học sinh** (các mục cũ nhắc GPS chỉ là lịch sử trước khi gỡ).
>
> Các mục dưới đây ghi thay đổi mã/nội dung trong repo và kiểm thử tự
> động đi kèm; chúng **không phải bằng chứng** hiệu quả học tập, vận
> hành trên điện thoại thật hay nguồn đã kiểm chứng. Chữ "đã sửa" nghĩa
> là đã sửa trong mã và qua kiểm thử tự động, chưa đo với học sinh thật.

## [0.3.12] — 2026-12-24

### Đã sửa (cổng đội Mỹ 0.3.10; chưa đo thật)

- `ag-ngap-trieu-mua`: cấm tuyệt đối qua đoạn ngập khi nước đang chảy
  hoặc đang dâng, kể cả khi tưởng đã biết độ sâu; bỏ câu "tránh nước
  sâu" đọc ngược thành nước nông qua được; test khóa cùng chuẩn
  `ls-mua-lu`/`ct-ngap-do-thi`.
- Chặng Dấu hiệu: engine công bố `requiredTapCount = min(3, số signal
  thật)` qua StageView, nút Tiếp tục của GameShell khóa theo ngưỡng này
  (bài 2 signal như `ct-xam-nhap-man` không còn ép chạm điểm nhiễu).
- `ag-sat-bo-bien`: bỏ chữ cũ "cạnh nhau"/"nửa ven sông/ven biển", thống
  nhất "cảnh chính ven biển" + "khung nhỏ ven sông/kênh để so sánh".
- Giữ nguyên: **MÔ PHỎNG HỌC TẬP**, hiệu quả **CHƯA ĐO**, nguồn 10 bài
  **CHƯA KIỂM CHỨNG**, **không GPS**.

## [0.3.11] — 2026-12-24

### Đã sửa (P0/P1 An Giang, Cần Thơ, nhãn điểm tự kiểm tra; chưa đo thật)

- `ag-sat-bo-bien`: neo placement sau đê ra khỏi inset/nhãn ven sông, đặt trên đất trong đê biển; khoảng trống rừng và điểm trồng khớp trục.
- `ag-sut-lun`: nhân vật và bệ lún đồng bộ với nền/sân; chỉ cột mốc cố định để so sánh.
- `ag-han-man`: bỏ lấp lánh mặn, xe chở nước dời lên bờ khô ngoài ao.
- Cần Thơ: cầu có mố/nền neo bờ, nhà mặn trên bờ cọc, dừa về bờ kênh, một tủ điện đúng tâm hotspot, lớp nước phủ chân vật đúng thứ tự, icon khớp thân vật.
- Hub/kết quả: điểm, sao, huy hiệu ghi rõ chỉ tự kiểm tra/tự luyện, không xếp hạng, không phải điểm chính thức.

## [0.3.10] — 2026-12-24

### Đã sửa (rà soát khẩn 10 bài + mobile, chưa đo thật)

- Copy an toàn: cấm tuyệt đối qua đoạn ngập khi nước đang chảy/đang dâng,
  kể cả khi tưởng đã biết độ sâu; bỏ các câu đọc ngược thành "đi chậm qua
  được"; trục cao chỉ dùng khi người lớn xác nhận còn khô. Rà kèm cơ chế
  rãnh thoát/than độc/áo ướt/tôm lợ, điều kiện dọn cống, quiz và khẳng
  định tuyệt đối; trộn tiểu vùng trong 4 vùng mô phỏng và context đã tách.
- `ct-xam-nhap-man`: ngưỡng dấu hiệu đổi thành `min(3, số signal)` vì bài
  chỉ còn 2 dấu hiệu mặn thật — không ép chạm nhiễu để qua chặng.
- Dự đoán sai chặn huy hiệu; hậu quả sliders sinh theo thanh lệch thật;
  tuyến trục khô `ct-ngap-do-thi`, tỉ lệ từ khóa, "cùng người lớn" trong
  hành động sai, nhãn placement, gợi ý đánh đổi, chú thích thuật ngữ, đĩa
  hotspot và nhãn sao tự ghi đã sửa theo nhóm P1 rẻ.
- Mobile landscape: cảnh game thấy trọn hotspot, nhãn chặng chữ 150% hết
  cắt; tràn ngang 0/5 cấu hình kiểm tra tự động/headless.
- Giữ nguyên: **MÔ PHỎNG HỌC TẬP**, hiệu quả **CHƯA ĐO**, nguồn 10 bài
  **CHƯA KIỂM CHỨNG**, **không GPS**.

## [0.3.9] — 2026-12-24

### Đã sửa (3 mục một phần còn lại theo kiểm định, chưa đo thật)

- `ag-sat-bo-bien`: tâm sóng và điểm đặt sóng mạnh dời khỏi thân/chân đê
  ra bãi bồi phía biển; neo vẽ placement khớp tọa độ gameData; test khóa
  khoảng cách tới biên đê phía biển.
- `ls-bang-gia`: bỏ hotspot nắng trên sườn núi, thay điểm nhiễu mây mù
  thung lũng đúng vật vẽ; test khóa cảnh băng giá không còn phần tử nắng.
- `ct-xam-nhap-man`: đóng cống 0% bị trần chất lượng 0,44 (dưới ngưỡng
  sao/huy hiệu) và hậu quả sinh theo lựa chọn đóng kín thật; banner mặn
  thu gọn, khóa chữ trong khung, hết tràn/che đáy cảnh.

## [0.3.8] — 2026-12-24

### Đã sửa (cơ chế/cảnh/nhãn theo kiểm định đội Mỹ, chưa đo thật)

- `ag-han-man`: hậu quả phân bổ sinh theo phân bổ thật từng nhóm
  (thiếu/dư/bỏ trắng), không còn câu tĩnh báo thiếu nước uống cho phân
  bổ uống dư, tôm bỏ trắng; thêm test khóa các trường hợp biên.
- `ct-xam-nhap-man`: đóng cống 0% không còn chất lượng tối đa (khoảng
  lý tưởng mô phỏng của độ mở cống là khép gần kín, không đóng kín hoàn
  toàn); dòng nước chảy ngược qua cống không còn chấm là dấu hiệu mặn
  đúng vì triều nước ngọt cũng chảy ngược — bài còn 2 dấu hiệu mặn thật,
  điểm dấu hiệu chuẩn hóa theo tổng dấu hiệu của bài.
- `ag-sat-bo-bien`: bỏ tiền tố [Ven sông]/[Ven biển] khỏi nhãn hotspot
  (nhãn trung tính, không cho sẵn bối cảnh đáp án); thông tin bối cảnh
  giữ ở phần giải thích hiện sau khi chạm.
- Cảnh/nhãn: `ag-sat-bo-bien` bỏ vạch chia hai nửa, cảnh chính ven biển + inset ven sông/kênh, sóng phía biển của đê, placement vẽ cây non tại vị trí chọn; `ls-bang-gia` bỏ nắng giữa sườn/trâu trùng/bông tuyết; `ag-sut-lun` cổng thật, bơm trên bệ mặt đất, hotspot hạ theo mức lún, cột mốc có chú thích; `ct-xam-nhap-man` nhãn "mặn không màu, phải đo mới biết" hiện lớp trên cùng.
- Manifest hình ảnh/IMAGE-SOURCES ghi rõ lớp chi tiết cảnh game trong
  `src/game/components/scenes/` nằm ngoài phạm vi manifest 26 mục, chưa
  đăng ký manifest riêng.

### Chưa đo

- Hiệu quả học tập của các sửa trên: **CHƯA ĐO**; nguồn 10 bài:
  **CHƯA KIỂM CHỨNG**; không GPS. Mới kiểm chứng bằng kiểm thử tự động
  trong repo, chưa thử học sinh/điện thoại thật.

## [0.3.7] — 2026-12-24

### Đã sửa trong mã (4 P0 đội Mỹ + 6 P0 đồ họa/tiểu vùng đội ltliem; theo kiểm thử mã/nội dung, chưa đo học sinh/điện thoại thật)

- An toàn nước: bỏ cấm có điều kiện "chưa rõ độ sâu" (hở suy luận biết độ
  sâu thì được qua) ở bài mưa lũ Lạng Sơn và ngập Cần Thơ; cấm tuyệt đối
  qua đoạn tràn/đường ngập khi nước chảy/dâng kể cả tưởng đã biết độ sâu,
  cấm ra bờ suối đo độ sâu và chạm/kiểm tra tủ điện khi mưa/ngập kể cả
  cùng người lớn; explain tủ điện đúng điều kiện nước chạm phần mang điện.
- An Giang bờ tách rõ hai nửa ven sông/kênh và ven biển Kiên Giang cũ
  (chữ + cảnh + nhãn hotspot); sụt lún chi tiết lún cùng nền; hạn chọn
  một tiểu vùng nhất quán, bỏ trộn thốt nốt Bảy Núi với cửa sông.
- Cần Thơ sạt sửa thành đường ven sông/kênh đô thị trong đê (bỏ khuôn
  làng nhà sàn/cầu khỉ); mặn hạ lưu Sóc Trăng cũ, nhà trên bờ có cọc, dừa
  về bờ kênh, lúa cháy mép, bỏ màu tím (nước mặn không màu); ngập rõ
  sông Hậu/kênh/hẻm trũng/trục cao, ghe trong kênh.
- Lạng Sơn băng giá bỏ chỏm/dải trắng đọc thành tuyết, sương muối/băng
  đúng vật; neo SGK Bài 17 và các neo khác gắn nhãn CHƯA KIỂM CHỨNG
  bản in ngay tại điểm dùng.
- Vùng chạm hotspot thu 48→44px giảm chồng tâm chạm khung nhỏ, thêm test
  khoảng cách hotspot và test khóa copy an toàn/neo SGK/tách sông-biển.
- Nhãn MÔ PHỎNG HỌC TẬP giữ nguyên, không GPS; hiệu quả học tập/điện
  thoại thật CHƯA ĐO, nguồn 10 bài CHƯA KIỂM CHỨNG.

## [0.3.6] — 2026-12-24

### Đã thêm (đồ họa đa dạng, chân thật theo tỉnh/tiểu vùng)

- Thêm lớp chi tiết đời thật vẽ vector cho cả 10 cảnh game, mỗi tỉnh một
  phong cảnh riêng thay khuôn nhà/cây dùng chung: Lạng Sơn núi đá vôi tai
  mèo, ruộng bậc thang, nhà trình tường mái ngói âm dương, cây hồi/quế,
  vườn đào Mẫu Sơn, luống rau phủ nilon; Cần Thơ nhà ống mái tôn, dây điện,
  bao cát chắn cửa, nhà sàn ven sông, cầu khỉ, dừa nước/bần, ghe tam bản,
  lưới cá phơi; An Giang đước/mắm nhiều lớp, chòi canh vuông tôm, cọc tre
  chắn sóng, cây thốt nốt, xe chở nước mùa khô, ghe sông Hậu, lục bình,
  núi Sam mờ xa.
- Giữ nguyên cơ chế game, đáp án và tọa độ hotspot (chi tiết mới tránh tâm
  hotspot và nhóm nhân vật); nhãn MÔ PHỎNG HỌC TẬP giữ nguyên, hình minh họa
  không trình bày như ảnh thật. Hiệu quả học tập/điện thoại thật: CHƯA ĐO.

## [0.3.5] — 2026-12-24

### Đã sửa (kiểm định ngữ cảnh–câu từ–hình ảnh 10 bài)

- Dời 60 hotspot về đúng vật/địa hình trong cảnh (kênh/cống/tủ điện Cần Thơ, chuồng/bể băng Mẫu Sơn, hàm ếch/ghe bờ sông, chum/lúa/đất nứt hạn mặn…), giãn tâm chạm tối thiểu 30px ở khung 332px, thêm test tọa độ hotspot–cảnh và test chống lộ đáp án qua từ khóa "người lớn/thầy cô"; watchFor trung tính không liệt kê dấu hiệu.
- Bỏ tuyết rơi/chỏm tuyết ở bài băng giá Mẫu Sơn (tránh lẫn sương muối), bỏ số 13°C chưa kiểm chứng khỏi lời giải thích, chữ nguồn học sinh đọc được, bỏ "an toàn" khẳng định trong GameShell, câu 0 sao chỉ đúng điểm yếu nhất.
- Ngữ cảnh: khung bản đồ Cần Thơ/An Giang theo địa giới hợp nhất (đang đối chiếu, không phải ranh giới chính thức), tóm tắt nguy cơ theo tiểu vùng, thống nhất hành động đường vòng/bỏ câu màn hình xám thời GPS, trồng cây ngoài thân đê, tuyến vòng Lạng Sơn là tuyến cao phẳng người lớn xác nhận, bài bờ An Giang ghi rõ hai bối cảnh ven sông/kênh và ven biển Kiên Giang cũ.
- Câu từ UI: mưa mô hình viết "ước tính quanh tâm tỉnh" không còn "ghi nhận/tại chỗ", thẻ tỉnh "Vào bài học", bỏ "cảnh báo 3 mức/trọng điểm", README vùng mẫu tự dựng chưa nguồn chính thức, IMAGE-SOURCES đúng 26 mục, bỏ mã hình ngữ nghĩa khỏi DOM.
- Mobile: panel dự phòng bản đồ không còn nằm trong header sticky và chữ không bị bóp cột khi tile lỗi.
- Hiệu quả học tập/điện thoại thật/tile thật vẫn CHƯA ĐO, nguồn 10 bài CHƯA KIỂM CHỨNG.

## [0.3.4] — 2026-12-24

### Đã gỡ (dọn cây mã nguồn)

- Xóa thật 15 file module GPS/cảm biến/cảnh báo cũ còn sót trên cây GitHub sau 0.3.3 (hooks định vị/cảm biến/mô phỏng/cảnh báo, components hộp đồng ý GPS/marker học sinh/thẻ gia đình/điều khiển mô phỏng và engine cảnh báo theo vị trí). Cây mã nguồn giờ khớp trải nghiệm không GPS; kiểm thử chặn GPS và kiểm tra kiểu không còn bị file sót làm đỏ.
- Không thay đổi tính năng học sinh. Hiệu quả học tập/điện thoại thật vẫn CHƯA ĐO, nguồn CHƯA KIỂM CHỨNG.

## [0.3.3] — 2026-12-23

### Đã gỡ (loại bỏ GPS)

- Gỡ toàn bộ định vị thật và mô phỏng vị trí khỏi trải nghiệm học sinh: nút bật GPS, hộp đồng ý GPS/cảm biến, marker vị trí học sinh, điều khiển mô phỏng di chuyển, cảnh báo theo khoảng cách/hướng di chuyển tới vùng nguy cơ, thẻ gia đình theo vị trí, cổng dự đoán thẻ gia đình, demo 3 bạn lọc theo hướng, thẻ cảm biến la bàn/chuyển động và rung/âm cảnh báo theo mức.
- Giữ: bản đồ chọn tỉnh, hub 10 bài học game hóa, bản đồ tỉnh với vùng nguy cơ mô phỏng + điểm tập kết minh họa + danh sách vùng, ước tính mưa theo tâm tỉnh, game tình huống địa phương, Góc giáo viên. Luồng học 5 bước đổi thành Chọn tỉnh → Xem vùng → Bài học → Tình huống → Hành động.
- Ứng dụng không thu vị trí của học sinh; thêm kiểm thử chặn API định vị/cảm biến vị trí và module cũ trong `src`.
- Hiệu quả học tập/điện thoại thật vẫn CHƯA ĐO, nguồn CHƯA KIỂM CHỨNG.

## [0.3.2] — 2026-12-23

### Đã sửa (Đợt 1 cải tiến giáo dục)
- Hành động chấm lần chọn đầu và khóa ngay, không đổi đáp án sau phản hồi lấy điểm.
- Cổng sao/huy hiệu theo hành vi: quyết định chất lượng <0,45 hoặc nguy hiểm nhất = 0 sao/không huy hiệu; huy hiệu cần quality ≥0,75 + hành động đúng lần đầu + dấu hiệu đạt; chạm hết hotspot/kéo giữa/chia đều không huy hiệu.
- Hotspot vẽ đủ vật dấu hiệu+nhiễu tại đúng vòng chạm 10/10 bài; cân vị trí y dấu hiệu/nhiễu chống mẹo vị trí.
- Nhóm học sinh vị trí an toàn trong hậu quả; hậu quả tốt không xóa hiện tượng/hồi phục sai.
- "Điều em đã học" chỉ khi đạt chuẩn; chưa đạt hiện điểm cần sửa/cần chơi lại.
- Nội dung: tiểu vùng triều Tứ giác Long Xuyên, bỏ mốc 4g/l, logic trồng ngập mặn bãi bồi ổn định, tách trữ mưa/bổ cập ngầm, định nghĩa rét hại, cây ngoài thân đê.
- Hiệu quả học tập/điện thoại thật vẫn CHƯA ĐO, nguồn CHƯA KIỂM CHỨNG.

## [0.3.1] — 2026-12-23

### Đã sửa

- Rà soát khoa học 10 bài game theo kiểm định độc lập: ghi rõ tiểu vùng/bối cảnh địa giới hợp nhất cho Cần Thơ (trung tâm cũ ven sông Hậu/kênh đô thị, hạ lưu–ven biển phía Sóc Trăng cũ) và An Giang (ven biển phía Kiên Giang cũ, Tứ giác Long Xuyên, vùng núi/vùng cao phía An Giang cũ), không suy cơ chế một khu vực cho toàn tỉnh/thành phố.
- Phân biệt lũ sông/suối–ngập úng–lũ quét; rét hại theo nhiệt độ trung bình ngày dưới 13°C, sương muối không phải muối; tách mặn kênh–đất–nước ngầm và hạn khí tượng–nông nghiệp–thủy văn; mốc 4g/l không phải ngưỡng an toàn chung; ngập triều+mưa không cộng tuyến tính độ sâu, phân loại mưa lớn không phải ngưỡng ngập.
- Nhấn mạnh hành vi an toàn: dấu hiệu sạt lở chỉ để báo người lớn, không lại gần đo/dọn/băng vệt sạt; không đốt than phòng kín/uống rượu/lên xem băng; ủng không chống điện; ngừng bơm không làm mặt đất nâng lại; giải pháp cống/kè/cây đều có đánh đổi.
- Thêm kiểm thử chặn cụm khẳng định an toàn tuyệt đối và kiểm tra dấu mốc tiểu vùng/khoa học từng bài.

### Chưa đo

- Hiệu quả học tập với học sinh thật, điện thoại thật và nguồn gốc từng bài: **CHƯA ĐO / CHƯA KIỂM CHỨNG**.

## [0.3.0] — 2026-12-23

### Thêm mới

- Game hóa 10 bài học (Lạng Sơn 3, Cần Thơ 3, An Giang 4): bấm tỉnh vào hub bài học trước, trong hub có nút sang bản đồ mô phỏng hiện tại và quay lại chọn tỉnh.
- Mỗi bài chơi trọn 6 chặng quan sát cảnh động → chạm tìm dấu hiệu → dự đoán khóa → quyết định/thao tác riêng (chọn tuyến, kéo thanh, phân bổ nguồn lực, đặt cây) → hậu quả chạy hình → giải thích nguyên nhân khách quan/chủ quan + nhiệm vụ hành động; sao/huy hiệu/chơi lại, tiến độ lưu cục bộ trên máy.
- Cảnh động SVG riêng từng nguy cơ với nhân vật học sinh, hạt mưa/tuyết/nước/muối, hậu quả đổi theo lựa chọn; tôn trọng `prefers-reduced-motion`, phần game không phụ thuộc tile/mạng.
- Chống lộ đáp án bằng view-model đã lọc: điểm/sao chỉ hiện ở màn kết quả; nhãn MÔ PHỎNG HỌC TẬP và hiệu quả CHƯA ĐO luôn hiển thị; tham số bài học là mức mô phỏng, không phải ngưỡng thật.
- Liên kết sâu cho giáo viên: `?hub=lang-son` mở hub tỉnh, `?game=ls-mua-lu` mở thẳng một bài.
- Thêm 19 kiểm thử game (engine/mechanics/dữ liệu 10 bài/chống lộ đáp án); module game tải lười khi bấm tỉnh.

### Chưa đo

- Hiệu quả học tập với học sinh thật và trải nghiệm trên điện thoại thật: **CHƯA ĐO**.
- Nguồn từng bài chưa đối chiếu link gốc trong hồ sơ (ghi CHƯA KIỂM CHỨNG trong bài); số mô phỏng không dùng làm ngưỡng an toàn thật.

## [0.2.1] — 2026-12-23

### Đã sửa

- Tải lười (lazy + Suspense) game tình huống, Góc giáo viên và demo 3D minh họa; giao diện hiện phiên bản 0.2.1.
- Nút "Đặt lại" của mô phỏng đồng thời reset engine cảnh báo và xóa thẻ gia đình của lượt chạy cũ (giữ dự đoán đã khóa để chạy lại đối chiếu).
- Quay về màn chọn tỉnh rồi chọn lại cùng tỉnh giữ nguyên dự đoán đã khóa; chọn tỉnh khác mới xóa dự đoán.
- GPS thật đang chạy thì không khóa dự đoán (mức cảnh báo đang hiện, tránh khóa theo kết quả đã thấy).
- Mất mạng/tile bản đồ lỗi trên mobile chỉ hiện một panel dự phòng (trước đây lặp ở thanh trên và trong sheet).
- Nhãn mưa ghi rõ Mẫu (kịch bản minh họa) / Mô hình Open-Meteo (ước tính) / Thiếu dữ liệu, kể cả dòng thu gọn khi cảnh báo gấp; công tắc mưa ghi rõ ước tính quanh điểm mô phỏng.
- Hộp thoại tỉnh đang khóa ghi rõ đây là bản đồ MÔ PHỎNG học tập, không phải cảnh báo thật.
- Thêm nút xóa tiến độ bài tập lưu trên máy (có bước xác nhận) ở màn chọn tỉnh.
- `README.md`: bỏ tiêu đề khẳng định "an toàn địa phương", sửa ghi chú demo 3D tải lười.

### Chưa đo

- Hiệu quả học tập với học sinh thật: **CHƯA ĐO**.
- GPS/la bàn/cảm biến trên thiết bị thật, tile bản đồ và việc gửi cảnh báo tới gia đình: **CHƯA ĐO** (thẻ gia đình vẫn là mô phỏng, chưa gửi thật).
- Lợi ích tải lười trên máy yếu/mạng yếu ngoài thực tế: **CHƯA ĐO** (chỉ kiểm chứng được kích thước gói build).

## [0.2.0] — 2026-12-23

### Thêm mới

- `CHANGELOG.md` (file này) và `.gitattributes` (chuẩn hóa LF, đánh dấu file nhị phân).
- Khai báo `packageManager: bun@1.4.4` và `engines` (Bun `>=1.4.0`, Node `^20.19.0 || >=22.12.0`) trong `package.json`.
- Bổ sung `src/data/imageManifest.test.ts` vào script `test` (cùng `src/lib/quizGate.test.ts` đã có), tổng cộng 9 file kiểm thử.
- Mục “Trạng thái đo lường — CHƯA ĐO” trong `README.md`.

### Thay đổi

- Nâng phiên bản `0.1.0` → `0.2.0`.
- `metadata.json`: đổi tên/mô tả từ bản “Mùa Nước Mặn 3D” cũ sang GreenMap mô phỏng học tập phòng tránh sạt lở & trơn trượt (Lạng Sơn, An Giang, Cần Thơ), ghi rõ **CHƯA ĐO**, chạy hoàn toàn phía trình duyệt.
- `README.md`: hướng dẫn chạy bằng Bun (`bun install`, `bun run dev/test/lint/build/preview`) thay cho npm; lưu ý dùng `bun run test`, không dùng `bun test`.
- Chuyển `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss` và `@types/leaflet` từ `dependencies` sang `devDependencies`; `dependencies` chỉ còn `leaflet`, `lucide-react`, `react`, `react-dom`.
- Script `clean` chỉ còn xóa `dist/` (bỏ `server.js` vì không còn máy chủ Express).
- `.gitignore`: bổ sung `dist-ssr/`, `.vite/`, `*.tsbuildinfo`, `*.local`, log của npm/yarn/pnpm, `Thumbs.db`, `.idea/`, `.vscode/`, file tạm của trình soạn thảo (vẫn giữ ngoại lệ `!.env.example`).

### Đã gỡ bỏ

- Phụ thuộc chết không còn được import: `three`, `@types/three`, `@google/genai`, `express`, `@types/express`, `dotenv`, `autoprefixer`, `esbuild`.
- Năng lực `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` khỏi `metadata.json` — ứng dụng không dùng Gemini API và không có thành phần 3D.
- Font tải từ CDN Google Fonts trong `index.html` — chuyển sang font hệ thống, giảm phụ thuộc mạng ngoài.
- Plugin Vite `copy-unbundled-src-assets` sao chép `src/assets` vào `dist/` trong `vite.config.ts` (không còn thư mục `src/assets`).

### Chưa đo

- Hiệu quả học tập với học sinh thật: **CHƯA ĐO**.
- GPS/la bàn/cảm biến trên thiết bị thật, tile bản đồ và việc gửi cảnh báo tới gia đình: **CHƯA ĐO** (thẻ gia đình vẫn là mô phỏng, chưa gửi thật).
- Ngưỡng khoảng cách 2 km / 1 km / 500 m và ngưỡng mưa 0,2 / 7,5 mm/giờ là đề xuất thử nghiệm, chưa kiểm chứng thực địa.
