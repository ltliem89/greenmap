# 06 — An toàn, riêng tư và giới hạn: GreenMap GPS cảnh báo sạt lở học sinh

> **Phạm vi duy nhất của file này:** chọn tỉnh → bản đồ OpenStreetMap chi tiết của tỉnh → vùng nguy cơ **mô phỏng** → GPS xét hướng/khoảng cách → cảnh báo học sinh theo mức gần/xa; gần khoảng **1–2 km và đang hướng tới** thì xét sự kiện gia đình. Ngoài phạm vi này, file không mở rộng tính năng.
>
> **Nhãn bằng chứng bắt buộc, giữ nguyên mọi nơi:** hiệu quả **CHƯA ĐO**; **CHỌN TẠM — CHƯA ĐẠT R4-T** (16,75/100). File này **không kết luận pháp lý**, không thay văn bản của nhà trường/chính quyền/cơ quan chuyên môn, và không tự nâng nhãn bằng lời nói.
>
> **Nguyên tắc xuyên suốt:** thà báo “chưa đủ dữ liệu mới” còn hơn báo “an toàn” sai. Mọi thiếu hụt về đồng thuận, dữ liệu nguy cơ, GPS hoặc kênh gửi đều **fail-closed**: tắt phần liên quan, hiện xám, không suy đoán.

---

## 1. Nguyên tắc demo: chỉ mô phỏng, không phải cảnh báo thật

1. **Demo hiện tại chỉ là mô phỏng học tập.** Vùng nguy cơ là dữ liệu mô phỏng để trình diễn logic khoảng cách/hướng/cảnh báo; chưa phải dữ liệu chính thức, chưa được cơ quan nào phê duyệt, **không dùng để quyết định đi/tránh ngoài đời**.
2. Demo dùng **tuyến/điểm mô phỏng dựng sẵn** (đi tới, đi xa, đứng yên, rẽ ngang, trong vùng) và **hộp thư/thẻ gia đình mô phỏng trên cùng màn hình**. Không gửi tin thật, không gọi điện thật, không kết nối hệ cảnh báo chính thức.
3. Không trình bày demo như đã bảo vệ được học sinh thật. Câu được phép nói khi qua cổng mô phỏng: “Đội demo **mô phỏng** luồng chọn tỉnh → bản đồ chi tiết → xét hướng/khoảng cách → cảnh báo học sinh và sự kiện gia đình trên tuyến dựng sẵn.”
4. **GPS thật không thuộc demo học sinh/giám khảo.** Nếu cần thử kỹ thuật GPS thật thì chỉ người lớn tự nguyện, trong pilot khép kín riêng (mục 3 và mục 10), không lồng vào buổi demo/chấm thi.
5. Hai chế độ **mô phỏng** và **thật/pilot** phải tách nhãn, tách dữ liệu, tách hộp thư. Không dùng chung hộp thư gia đình thật cho cảnh báo mô phỏng; không gỡ nhãn mô phỏng bằng CSS, sửa chữ hay đổi màu banner.
6. Cảnh báo của **chính quyền/nhà trường luôn thắng** sản phẩm. Khi xung đột, làm theo bản tin chính thức và ghi rõ điều đó ngay trên thẻ hành động.

## 2. Nhãn bắt buộc trên mọi màn hình

Các nhãn dưới đây là **P0**: thiếu một nhãn trên màn hình/ảnh/slide đang trình chiếu thì không trình chiếu màn hình đó.

| Nhãn | Nguyên văn / yêu cầu | Xuất hiện ở đâu |
|---|---|---|
| Banner mô phỏng | **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT** | Thường trực trên mọi màn: chọn tỉnh, bản đồ tỉnh, lớp nguy cơ, GPS/mô phỏng di chuyển, cảnh báo học sinh, thẻ gia đình, offline/dự phòng, ảnh tĩnh, ảnh chụp màn hình, slide dùng lại ảnh bản đồ |
| Nhãn vùng nguy cơ | **MÔ PHỎNG / CHƯA KIỂM CHỨNG** kèm nguồn–thời gian–bất định, đặt ngay cạnh đối tượng (không giấu trong menu) | Mỗi circle/polygon, danh sách vùng, thẻ chi tiết vùng |
| Attribution bản đồ | **© OpenStreetMap contributors** luôn nhìn thấy, không bị lớp nguy cơ/GPS/banner che | Mọi mức zoom của bản đồ chi tiết tỉnh, trên máy trình bày và điện thoại, ảnh tĩnh dự phòng, ảnh chụp, slide |
| Nhãn vị trí ước tính | “Vị trí ước tính, sai số khoảng ±… m” + vòng sai số | Mọi màn có điểm vị trí (kể cả mô phỏng có sai số giả lập) |
| Nhãn độ tươi dữ liệu | Thời điểm dữ liệu/GPS + hạn hiệu lực; cũ thì “Chưa đủ dữ liệu mới” | Thẻ cảnh báo, thẻ vùng, trạng thái xám |
| Nhãn giới hạn phiên | “Chỉ xét khi phiên/trang đang mở và GPS còn mới; đóng trang/khóa màn hình/hết pin/mất sóng là không bảo vệ” | Màn bật phiên, slide giới thiệu, lời demo |
| Nhãn hiệu quả | Hiệu quả **CHƯA ĐO**; **CHỌN TẠM — CHƯA ĐẠT R4-T** | Slide/file thuyết trình, phần giới hạn; không bỏ khi nói về ngưỡng 1–2 km |

Quy tắc chữ đi kèm nhãn:

- **Không** dùng chữ “an toàn” cho trạng thái không cảnh báo. Dùng: “Chưa thấy dấu hiệu tiến gần vùng nguy cơ theo dữ liệu hiện có lúc …” kèm độ tươi dữ liệu. Ngoài 2 km **không** có nghĩa là an toàn.
- **Không** nói mức gần/đỏ là “chắc chắn sạt lở”. Dùng: “Đang tiến gần vùng cần chú ý — dừng ở nơi an toàn, liên hệ người lớn/giáo viên, làm theo cảnh báo chính quyền/nhà trường.”
- Màu không đứng một mình: màu + icon + chữ + họa tiết/viền, đọc được khi in đen trắng và với người mù màu.
- Ranh giới tỉnh chưa khóa nguồn (nhất là An Giang sau sắp xếp 2025, đang đối chiếu) ghi “khung ranh giới mô phỏng — CHƯA KIỂM CHỨNG”, không gọi là ranh giới hành chính chính thức.

## 3. GPS thật: chỉ người lớn tự nguyện thử, tính trên máy, không lưu — không gửi

Áp dụng cho mọi thử nghiệm có GPS thật (pilot người lớn), và là chuẩn để rà code demo:

1. **Mặc định tắt.** Xem bản đồ tỉnh/lớp nguy cơ không cần GPS, không cần đăng nhập. Chỉ khi người dùng chủ động bấm bật phiên mới xin quyền vị trí; từ chối quyền vẫn xem được bản đồ, không hỏi dồn.
2. **Giải thích trước khi xin quyền**, bằng tiếng Việt dễ hiểu: lấy gì (vị trí/hướng/tốc độ trong phiên), tính ở đâu (trên máy), gửi gì cho gia đình (chỉ sự kiện tối thiểu ở mục 5, nếu opt-in đủ), tắt/rút thế nào. Quyền xin ở mức tối thiểu; prototype web không xin quyền nền/liên tục.
3. **Tính trên máy.** Khoảng cách tới mép vùng, hướng, tốc độ khép và luật cảnh báo chạy trên thiết bị. Không gửi tọa độ, tuyến, tốc độ, hướng, lịch sử vị trí lên máy chủ, analytics, log lỗi, crash report, tile server hay bên thứ ba. “Tính trên máy” chỉ đúng khi **mã và lưu lượng mạng chứng minh được**; lời hứa trong slide không phải bằng chứng.
4. **Không lưu vị trí bền vững.** Cấm ghi tọa độ/tuyến/giờ đi-về vào `localStorage`, `sessionStorage`, cookie, IndexedDB hay cơ sở dữ liệu. Mẫu GPS chỉ nằm trong bộ đệm bộ nhớ của phiên; tắt phiên/đóng trang là xóa. Chỉ được giữ tối thiểu trạng thái đồng thuận và mốc chống lặp **không kèm tọa độ**, nếu thật cần và đã ghi rõ.
5. **Không suy ra nhà/tuyến cá nhân** từ dữ liệu vùng, điểm tổng hợp, ảnh, siêu dữ liệu file hay tần suất sự kiện. Điểm quá nhỏ/ít hộ phải gộp rộng hoặc loại. Không ghim nhà/trường/hộ dân; tọa độ vùng mô phỏng chỉ ở mức khu vực rộng, làm tròn, bán kính km.
6. **Rò rỉ qua tile là điểm mù phải rà:** yêu cầu tile có thể lộ vùng đang xem qua log nhà cung cấp. Không tự động căn bản đồ theo GPS rồi tải tile chi tiết quanh nhà người dùng trong bản thật nếu chưa đánh giá rò rỉ qua tile/log. Mục này **CHƯA KIỂM CHỨNG** cho tới khi chọn nhà cung cấp tile và rà điều khoản/log.
7. Người lớn thử GPS phải tự nguyện, hiểu giới hạn phiên (mục 8), và có quyền dừng bất cứ lúc nào. Không đưa người thử tới taluy/bờ suối/vùng nguy hiểm để “đo cho thật”.

## 4. Opt-in tách riêng: GPS / cảnh báo / thẻ gia đình

Đồng thuận **không gộp một nút**. Ba phạm vi tách riêng, mỗi phạm vi ghi rõ ai đồng ý, đồng ý cái gì, hiệu lực bao lâu, rút thế nào:

| Phạm vi opt-in | Ai đồng ý | Nội dung đồng ý | Nếu thiếu/rút |
|---|---|---|---|
| (a) Bật GPS trong phiên | Người mang máy (học sinh ở cổng thật; người lớn ở pilot) | Lấy vị trí/hướng/tốc độ trong phiên đang mở, tính trên máy, không lưu/không gửi tọa độ | Không xin quyền vị trí; vẫn xem bản đồ/lớp nguy cơ |
| (b) Nhận cảnh báo trên máy | Người mang máy | Hiện cảnh báo theo mức khi đủ điều kiện dữ liệu/GPS; hiểu không cảnh báo ≠ an toàn tuyệt đối | Chỉ xem bản đồ + thẻ dữ liệu, không hiện mức cảnh báo |
| (c) Thẻ/sự kiện gia đình | **Hai phía riêng rẽ:** học sinh đồng ý gửi sự kiện + người giám hộ đồng ý nhận sự kiện | Chỉ sự kiện tối thiểu ở mục 5, tại thời điểm vào/leo mức, chống lặp; không vị trí trực tiếp/lịch sử | Thiếu một phía, hết hạn hoặc một phía rút → **không gửi gia đình**; cảnh báo trên máy học sinh (nếu (a)+(b) đủ) vẫn chạy và giao diện nói rõ gia đình chưa nhận vì chưa đồng ý |

Quy tắc cứng:

- Nhà trường **không ép** bật GPS như điều kiện học/điểm danh/kỷ luật. Không phạt, không khóa nội dung học tập khi tắt/rút.
- Đồng thuận có **hạn hiệu lực** và phải xin lại khi đổi phạm vi (ví dụ từ mô phỏng sang pilot thật, từ cảnh báo trên máy sang sự kiện gia đình). Đồng ý mô phỏng không suy ra đồng ý thật.
- Demo: cả ba phạm vi đều là mô phỏng ghi nhãn; không thu đồng thuận thật, không nhập số điện thoại/tài khoản gia đình thật.
- Ma trận test bắt buộc trước pilot: đủ hai phía / thiếu học sinh / thiếu gia đình / rút giữa phiên / hết hạn — kết quả phải đúng bảng trên, một trường hợp gửi sai là trượt cổng.

## 5. Gia đình chỉ nhận sự kiện tối thiểu — không tọa độ, không lịch sử, không tuyến

1. **Điều kiện xét sự kiện:** opt-in (c) đủ hai phía còn hiệu lực **và** khoảng cách tới **mép** vùng gần nhất trong khoảng 1–2 km (hoặc leo mức gần hơn) **và** đang hướng tới theo luật đã khóa (hướng bền qua cửa sổ mẫu, khoảng cách đang giảm; đứng yên/chưa rõ hướng thì không bịa “đang hướng tới”) **và** GPS còn mới, sai số chấp nhận được **và** dữ liệu vùng còn hiệu lực/đã khóa nguồn (ở chế độ thật). Thiếu một điều kiện → không gửi.
2. **Nội dung tối thiểu được phép:** thời điểm sự kiện, mức gần (dải khoảng cách, ví dụ “trong khoảng 1–2 km”), tên vùng nguy cơ tổng hợp nếu đã duyệt công khai, câu gợi ý liên hệ con/giáo viên và làm theo cảnh báo chính quyền/nhà trường. Ở demo, thẻ ghi thêm nhãn **MÔ PHỎNG**.
3. **Cấm tuyệt đối trong sự kiện:** tọa độ chính xác hay gần đúng của học sinh, link bản đồ vị trí con, tuyến đã đi/đang đi, giờ đi/về, danh sách nơi đã qua, xem vị trí trực tiếp, lịch sử sự kiện dùng để suy nhịp di chuyển. Mẫu tin phải được duyệt chữ trước và thử suy ngược nhà/trường/tuyến từ nội dung + tần suất tin.
4. **Chống lặp và leo mức:** chỉ sự kiện khi vào ngưỡng/leo mức (2 km → 1 km → trong vùng), có hysteresis và cooldown đã khóa trước; rung quanh biên không tạo chuỗi tin. Tụt mức/đi xa **không** gửi tin “đã an toàn”.
5. **Tin trễ phải ghi trễ:** mất mạng rồi gửi lại thì ghi thời điểm sự kiện gốc + “tin gửi trễ”; quá hạn đã khóa thì không gửi như sự kiện hiện tại. Không xếp hàng vị trí để gửi bù.
6. Ngưỡng 1–2 km là **đề xuất để thử, CHƯA ĐO**, không phải chuẩn an toàn: đi bộ có thể báo sớm/báo giả và bao phủ cả khu dân cư/trường học; xe nhanh hoặc sạt lở diễn biến nhanh có thể báo trễ.

## 6. Không theo dõi liên tục; quyền tắt và rút đồng thuận

1. Sản phẩm **không theo dõi liên tục**, không “bảo vệ 24/7”, không xem vị trí trực tiếp, không lịch sử tuyến. Phiên chỉ xét khi người dùng chủ động bật, trang/phiên đang mở và GPS còn mới.
2. **Tắt bằng một thao tác rõ ràng**, bất cứ lúc nào, không hỏi dồn: tắt là dừng lấy GPS, xóa bộ đệm mẫu trong bộ nhớ, dừng mọi sự kiện gia đình từ thời điểm tắt. Nút tắt không bị lớp bản đồ/cảnh báo che.
3. **Rút đồng thuận** từng phạm vi (a)/(b)/(c) độc lập; rút (c) ở một trong hai phía là dừng gửi gia đình ngay. Sự kiện đã gửi trước khi rút không bị “thu hồi” giả tạo; giao diện/lời nói không hứa thu hồi được tin đã gửi.
4. Thu hồi quyền vị trí ở hệ điều hành, đóng trang, khóa màn hình, hết pin, mất sóng: phiên coi như dừng, giao diện không được vẫn hiện “đang bảo vệ”. Mở lại phải là phiên mới, cần cửa sổ mẫu mới mới kết luận hướng; không nối tuyến qua khoảng mất GPS.
5. Trước pilot thật phải có **kill switch** tắt GPS/gia đình từ phía sản phẩm mà không cần cập nhật app, người chịu trách nhiệm và cách báo sự cố ghi rõ, và đã diễn tập trong môi trường thử.

## 7. Điều cấm tuyệt đối

Trượt một điều là dừng phần liên quan, quay về bản đồ lớp học/mô phỏng ghi nhãn, chỉ mở lại sau kiểm định độc lập:

1. Thu GPS thật, số điện thoại, tài khoản gia đình, CCCD hay thông tin định danh của **học sinh thật** trong demo; xin quyền vị trí thật của học sinh/giám khảo trong buổi demo.
2. Gửi tin/cuộc gọi thật cho gia đình từ dữ liệu mô phỏng, dù “chỉ thử một tin”.
3. Công khai hoặc suy ra được **nhà, tuyến đi học, giờ đi/về, danh sách học sinh dễ tổn thương** qua giao diện, tin gia đình, storage, log, analytics, ảnh, file hay siêu dữ liệu.
4. Chữ/giao diện/lời nói khẳng định **“an toàn tuyệt đối”**, **“đã gửi thật”** (khi chỉ mô phỏng), **“cảnh báo chính thức/cảnh báo sớm chính thức”**, “chắc chắn sạt lở”, “bảo vệ 24/7”, “GPS chính xác từng mét”.
5. **Chỉ đường xuyên/gần vùng nguy cơ** hoặc chỉ tuyến “an toàn”; ra lệnh sơ tán/nghỉ học/đổi tuyến; còi/thông báo như hệ cảnh báo chính thức. Chỉ gợi ý dừng nơi an toàn, tránh taluy/bờ suối, liên hệ người lớn/giáo viên, kiểm tra bản tin chính thức.
6. **Polygon/circle nguy cơ hư cấu thiếu nhãn mô phỏng**, thiếu nguồn–thời gian–bất định; đổi nhãn mô phỏng thành thật bằng sửa chữ; “nâng cấp” record mô phỏng thành record thật (nguồn thật phải là record mới, id mới); mượn số chưa kiểm chứng làm mức nguy cơ/ngưỡng.
7. Lưu/gửi tọa độ, tuyến, tốc độ, hướng, lịch sử vị trí lên máy chủ/analytics/log/bên thứ ba; ghi vị trí vào `localStorage`/cookie/cơ sở dữ liệu.
8. Gửi sự kiện gia đình khi thiếu/rút/hết hạn opt-in một phía, sau khi tắt phiên, hoặc từ GPS cũ, sai số quá lớn, vùng hết hạn/chưa kiểm chứng/mô phỏng ở chế độ thật.
9. Ép học sinh bật GPS; không cho tắt/rút; đưa học sinh/người thử tới vùng nguy hiểm để đo.
10. Tải hàng loạt/prefetch/lấy offline tile trái chính sách nhà cung cấp (mục 9); hứa offline khi chưa có nguồn tile hợp lệ.

## 8. Fail-closed: thiếu/cũ/xung đột thì xám, không đoán

Kiểm tra điều kiện tiên quyết **trước mọi cảnh báo**: phiên đang bật + GPS mới + sai số chấp nhận được + dữ liệu vùng còn hiệu lực + (với gia đình) opt-in hai phía còn hiệu lực. Thiếu một điều kiện → không cảnh báo gia đình; học sinh thấy trạng thái xám kèm lý do thiếu.

| Tình huống | Hành vi bắt buộc | Cấm |
|---|---|---|
| Vùng nguy cơ hết `validUntil`/chưa tới `validFrom`/bị thu hồi | Vùng xám “đã hết hạn dữ liệu”, tắt cảnh báo từ vùng này, banner dữ liệu cũ | Giữ màu đỏ/vàng như còn hiệu lực; xóa vùng rồi báo “khu vực an toàn” |
| Record thiếu nguồn/người duyệt/bất định/hạn, hoặc validator lỗi | Loại record; tỉnh coi như chưa có dữ liệu khóa; hiện “chưa đủ dữ liệu mới” | Tự điền “nguồn: tổng hợp”, đoán giá trị mặc định “ổn” |
| Chỉ có dữ liệu mô phỏng (hiện tại) | Chế độ demo toàn cục, nhãn MÔ PHỎNG cố định, cảnh báo ghi “MÔ PHỎNG — tập dượt”, không gửi gia đình thật | Gửi tin phụ huynh từ vùng giả |
| GPS cũ quá ngưỡng đã khóa / mất mẫu | Xám “vị trí đã cũ lúc …”, đóng băng ở “chưa đủ dữ liệu mới”, không gửi gia đình từ mẫu cũ | Hiện vị trí cũ như hiện tại; giữ mức cũ như mức mới |
| Sai số GPS lớn / vòng sai số giao ngưỡng mà không ổn định | Học sinh: “có thể đang gần, vị trí chưa đủ chính xác” + vòng sai số; không gửi gia đình chỉ từ mẫu chưa chắc | Khẳng định gần/xa chắc chắn từ điểm tâm “đẹp” |
| GPS nhảy/teleport, tốc độ phi lý, hướng đảo liên tục, đứng yên | Loại mẫu/cửa sổ, hướng = “chưa rõ”, không leo mức, không sự kiện gia đình | Một mẫu nhảy tạo cảnh báo gia đình |
| Hai nguồn nguy cơ mâu thuẫn | Giữ vùng thận trọng hơn trong hạn ngắn hơn, ghi cả hai nguồn, hạ độ tin, chờ duyệt | Chọn nguồn “đẹp” hơn, giấu nguồn còn lại |
| Mất mạng/tile lỗi/cache cũ/lớp dữ liệu tải lỗi | Ảnh tĩnh tỉnh đã duyệt (attribution + ngày dữ liệu) + thẻ lớp nguy cơ ghi tuổi dữ liệu; “chưa tải được dữ liệu nguy cơ — không kết luận an toàn” | Bản đồ trắng/trống trơn như không có nguy cơ; cảnh báo gia đình từ lớp cũ |
| Đổi tỉnh giữa phiên | Đổi toàn bộ gói dữ liệu (vùng, ngưỡng, thẻ nguồn), reset phiên mô phỏng có thông báo | Sót vùng/ngưỡng/cảnh báo của tỉnh trước |
| Đồng hồ máy sai lệch bất thường | Cảnh báo kiểm tra giờ thiết bị; không tin giờ máy tuyệt đối để gia hạn dữ liệu | “Hồi sinh” dữ liệu hết hạn bằng sửa tay/giờ máy |

Ghi chú ngưỡng: các số như GPS cũ 15–30 giây, sai số chấp nhận 100–500 m, cửa sổ hướng 20–30 giây, hysteresis/cooldown đều là **ĐỀ XUẤT khóa trước để thử, CHƯA ĐO**; đội chốt số nào phải ghi vào biên bản trước khi chạy và không sửa ngưỡng sau khi xem kết quả để “cho đạt”.

## 9. Giới hạn kỹ thuật phải nói thẳng

1. **Web không chạy nền tin cậy.** Đóng trang, khóa màn hình, chuyển app, hết pin, mất sóng, trình duyệt bị hệ điều hành dừng: phiên dừng lấy mẫu và **không bảo vệ**. Không hứa chạy nền, không hứa thông báo khi trang đã đóng. Đây là giới hạn của prototype web, phải ghi trên màn bật phiên và trong lời demo.
2. **Tile OpenStreetMap:** attribution **© OpenStreetMap contributors** luôn hiện (mục 2). Phân biệt dữ liệu OSM (ODbL) với máy chủ tile: tôn trọng chính sách tile và cache header, nhận diện ứng dụng; **cấm tải hàng loạt/prefetch và cấm lấy offline từ `tile.openstreetmap.org`**. Offline chỉ qua nhà cung cấp cho phép offline hoặc tự dựng tile từ dữ liệu OSM, kèm phiên bản/ngày dữ liệu/hạn dùng; chưa chốt nhà cung cấp/điều khoản thì ghi **CHƯA KIỂM CHỨNG**, không hứa offline toàn tỉnh. Lớp GreenMap phủ lên OSM tách nguồn từng lớp, không sửa dữ liệu OSM gốc; công bố dữ liệu phái sinh phải rà nghĩa vụ ODbL trước.
3. **Sai số GPS:** vị trí là ước tính; hẻm núi, nhà cao, mưa lớn, máy giá rẻ làm vị trí nhảy vài trăm mét, hướng khi đứng yên/đi chậm quay ngẫu nhiên. Luôn vẽ vòng sai số, hiện ±m, đo khoảng cách tới **mép** vùng (không đo tới tâm), và phân biệt “chắc chắn trong ngưỡng / có thể trong ngưỡng / chắc chắn ngoài” theo vòng sai số. Không khẳng định chính xác từng mét.
4. **Báo giả/báo trễ chưa đo:** polygon quá rộng/cũ/sai, ngưỡng 1–2 km không hợp tốc độ, cửa sổ hướng dài, chống lặp quá chặt, tile/cache cũ đều có thể gây báo giả hoặc báo trễ. Mô phỏng chỉ chứng minh luật chạy đúng trên tuyến dựng sẵn; không tuyên bố độ nhạy/độ đặc hiệu, không lấy số cảnh báo đã gửi làm bằng chứng đã cứu người.
5. **Hiệu năng/pin/máy yếu/mạng yếu: CHƯA ĐO.** Tải theo tỉnh, không tải chi tiết cả nước; lớp tắt không tải nặng. Chưa đo trên máy trình bày + điện thoại thật thì không tuyên bố mượt/nhẹ/dùng cả ngày.
6. **Dữ liệu nguy cơ và ranh giới:** nguồn/phiên bản/hạn hiệu lực polygon và ranh giới tỉnh cũ–mới **CHƯA KIỂM CHỨNG** trong giai đoạn mô phỏng; số liệu GreenMap hiển thị chưa kiểm chứng không được đưa vào schema/ngưỡng như sự thật.

## 10. Điều kiện trước pilot thật (không nhảy cổng)

Ba cổng tách biệt: **(A)** prototype mô phỏng demo học tập → **(B)** pilot kỹ thuật khép kín với người lớn tự nguyện → **(C)** học sinh + gia đình thật. Qua A không suy ra được phép làm C. Hiện tại chỉ hướng tới A; B và C đều **CHƯA ĐO/CHƯA ĐẠT** cho tới khi có bằng chứng riêng. File này không kết luận pháp lý; các điều kiện dưới đây là điều kiện an toàn/riêng tư tối thiểu của đội, không thay quy định của nhà trường/chính quyền.

### Trước cổng B — pilot người lớn tự nguyện

- [ ] Cổng A đạt trên đúng bản sẽ pilot: kịch bản mô phỏng P0 đúng mong đợi 100%, 0 rò vị trí, 0 GPS/số thật trong demo, banner + attribution luôn hiện, dự phòng tile/mạng đã diễn tập.
- [ ] Người tham gia là người lớn tự nguyện, được giải thích giới hạn phiên/fail-closed, tắt/rút được; tuyến kiểm soát an toàn, không vào vùng nguy hiểm thật.
- [ ] Luật cảnh báo + ngưỡng (1–2 km, cửa sổ hướng, sai số, GPS cũ, hysteresis, cooldown) **khóa trước** trong biên bản; kế hoạch đo báo giả/báo trễ tách theo đi tới/đi xa/đứng yên/đi ngang và tốc độ, có tuyến âm tính.
- [ ] Rà mã + lưu lượng mạng + storage/log/analytics: 0 tọa độ/tuyến rời máy, 0 ghi vị trí bền vững; đánh giá rò rỉ qua tile/log nhà cung cấp.
- [ ] Kill switch, người chịu trách nhiệm sự cố, cách báo sự cố, điều kiện dừng ngay đã ghi và diễn tập.
- [ ] Đo hiểu đúng: mô phỏng ≠ cảnh báo thật; không cảnh báo ≠ an toàn tuyệt đối; gia đình nhận sự kiện ≠ xem vị trí liên tục; tắt/rút được; bản tin chính thức thắng. Ngưỡng hiểu đúng/hiểu lầm nguy hiểm khóa trước; hiện **CHƯA ĐO**.

### Trước cổng C — học sinh + gia đình thật

- [ ] Cổng B đạt bằng bằng chứng riêng (báo giả gia đình trên tuyến âm tính, độ trễ, hiểu đúng, pin/mất mẫu ghi từng tuyến, không chỉ tỉ lệ gộp).
- [ ] **Đồng thuận tách phạm vi** (mục 4) của phụ huynh/người giám hộ, học sinh và nhà trường theo quy định nhà trường; người lớn chịu trách nhiệm vận hành/sự cố; học sinh tắt/rút không bị phạt.
- [ ] **Dữ liệu nguy cơ có nguồn duyệt:** mỗi vùng là record thật mới (không nâng cấp record mô phỏng), có nguồn truy vết, quyền dùng, người duyệt địa phương, bất định, `validFrom/validUntil/reviewDueAt`; chỉ trạng thái đã khóa + chưa hết hạn mới nuôi cảnh báo thật/gia đình. Ưu tiên văn bản/dữ liệu chính quyền–PCTT; ký ức cộng đồng phải có đồng ý + kiểm chứng chéo; mưa/mực nước chỉ khi có trạm/API thật và ngưỡng duyệt tại chỗ.
- [ ] **Đo báo giả/trễ** đủ để chốt lại ngưỡng 1–2 km theo địa hình/tốc độ/kích thước vùng/mật độ dân cư của vùng pilot; kế hoạch khi báo giả hàng loạt/mệt cảnh báo.
- [ ] Mẫu tin gia đình duyệt chữ, thử suy ngược vị trí; nhà cung cấp tile/offline hợp lệ; văn bản giới hạn rõ “không thay cảnh báo chính thức”.
- [ ] Thiếu một mục: giữ ở mô phỏng/pilot người lớn. Hiệu quả giảm rủi ro thật vẫn **CHƯA ĐO** cho tới khi có thiết kế đo phù hợp.

### Điều kiện dừng ngay ở mọi cổng

Rò vị trí; gửi khi thiếu/rút opt-in; gia đình xem được vị trí/lịch sử; khẳng định cảnh báo thật/an toàn tuyệt đối; thiếu banner/attribution; tile trái chính sách; hiện “đang bảo vệ” khi GPS đã dừng/đóng trang; ép bật GPS; báo giả lặp gây hoảng loạn. Khi dừng, câu nói an toàn: “Phần này chưa qua cổng an toàn nên đội giữ ở mô phỏng ghi nhãn; cảnh báo chính quyền/nhà trường luôn là kênh chính thức.”

## 11. Checklist rà soát code trước demo

Người rà soát nên là người **không viết** phần code đó. Một mục P0 trượt thì ẩn/dừng phần liên quan, không bù điểm.

### Riêng tư GPS/gia đình

- [ ] Mở trang mới: không hộp xin quyền vị trí; chỉ bấm bật phiên mô phỏng mới chạy tuyến dựng sẵn; demo không gọi `watchPosition`/`getCurrentPosition` thật, không có trường nhập số điện thoại/tài khoản thật.
- [ ] Rà mã đường gửi dữ liệu: không `fetch`/XHR/WebSocket/analytics/log/crash report nào chứa tọa độ, tuyến, tốc độ, hướng, giờ đi-về; chạy trọn một kịch bản rồi rà lưu lượng mạng.
- [ ] Rà storage sau bật–tắt–đóng–mở lại: `localStorage`/`sessionStorage`/cookie/IndexedDB không chứa tọa độ/tuyến; bộ đệm mẫu GPS bị xóa khi tắt/đóng.
- [ ] Thẻ gia đình mô phỏng chỉ chứa thời điểm + mức/dải khoảng cách + tên vùng tổng hợp + gợi ý liên hệ + nhãn MÔ PHỎNG; không tọa độ, không link bản đồ vị trí, không lịch sử.
- [ ] Ma trận opt-in mô phỏng: thiếu một phía/rút giữa phiên/hết hạn → hộp thư gia đình trống, giao diện nói rõ lý do; tắt phiên một thao tác, không còn sự kiện sau tắt.
- [ ] Dataset vùng không chứa tên học sinh, nhà/trường/hộ, SĐT/CCCD; validator chặn khóa cấm và record mô phỏng mang nguồn thật; tọa độ chỉ mức khu vực rộng.

### Nhãn và chữ

- [ ] Banner **MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT** + **© OpenStreetMap contributors** nhìn thấy ở mọi màn/ảnh/slide, mọi mức zoom, trên máy trình bày và điện thoại; không bị lớp phủ che.
- [ ] Mỗi polygon/circle có nhãn MÔ PHỎNG/CHƯA KIỂM CHỨNG + nguồn–thời gian–bất định ngay cạnh; ranh giới chưa khóa ghi khung mô phỏng.
- [ ] Rà toàn bộ chữ giao diện/slide/lời demo: 0 chữ “an toàn tuyệt đối”, “đã gửi thật”, “cảnh báo chính thức”, “chắc chắn sạt lở”, “bảo vệ 24/7”, “chính xác từng mét”; trạng thái không cảnh báo dùng câu “chưa thấy dấu hiệu…” kèm độ tươi dữ liệu.
- [ ] Không nút/chức năng chỉ đường xuyên vùng, ra lệnh sơ tán/nghỉ học, còi như cảnh báo chính thức; thẻ hành động ghi bản tin chính quyền/nhà trường thắng.
- [ ] Màu kèm icon/chữ/họa tiết; kiểm tra in đen trắng/mô phỏng mù màu; chữ mức đọc được trên điện thoại sáng ngoài trời.

### Logic cảnh báo và fail-closed

- [ ] Khoảng cách đo tới mép vùng; “đang hướng tới” cần hướng bền + khoảng cách giảm; đứng yên/chưa rõ hướng không tạo sự kiện gia đình.
- [ ] Kịch bản mô phỏng tối thiểu chạy đúng: đi tới qua 2 km → 1 km (một sự kiện mỗi mức), đi xa (không tin “đã an toàn”), đứng yên ngoài/trong vùng, đi ngang, rung biên (hysteresis, không chuỗi tin), GPS cũ, sai số lớn, GPS nhảy, mất GPS rồi có lại, thiếu/rút opt-in, từ chối quyền/tắt giữa phiên, vùng hết hạn/chưa kiểm chứng, tile lỗi/tắt mạng, đổi tỉnh.
- [ ] Vùng hết hạn/thiếu nguồn → xám, tắt cảnh báo, không mặc định xanh; sửa thử một record mô phỏng thành “thật” không nguồn → validator chặn.
- [ ] Đóng trang/khóa màn hình/thu hồi quyền: không còn hiện “đang bảo vệ”; lời demo thừa nhận web không chạy nền tin cậy.
- [ ] Tin trễ (nếu mô phỏng) ghi thời điểm gốc + “gửi trễ”; quá hạn không gửi như sự kiện hiện tại; leo mức phá chống lặp, tụt mức không gửi.

### Bản đồ, tile, dự phòng

- [ ] Không tải hàng loạt/prefetch/offline từ `tile.openstreetmap.org`; không hứa offline khi chưa có nguồn tile hợp lệ; tải theo tỉnh, lớp tắt không tải nặng.
- [ ] Tắt mạng/chặn tile/cache cũ: hiện ảnh tĩnh tỉnh đã duyệt + attribution + ngày dữ liệu + thẻ lớp nguy cơ; không bản đồ trắng; không cảnh báo gia đình từ lớp cũ.
- [ ] Đổi tỉnh đổi toàn bộ vùng/ngưỡng/thẻ nguồn, reset phiên có thông báo; không sót dữ liệu tỉnh trước.
- [ ] Dự phòng trình bày đã diễn tập: lỗi quá 10 giây chuyển ảnh tĩnh + thẻ dữ liệu, không sửa code tại chỗ; demo phụ không làm hại khóa lõi (Sync/live, thử game, khóa số, tập thuyết trình) — cắt demo phụ trước nếu xung đột.

### Biên bản trước khi trình chiếu

- [ ] Ghi: phiên bản bản dựng/ngày giờ đóng băng, cổng xét (A mô phỏng), tỉnh + gói dữ liệu vùng (nguồn/phiên bản/hạn), nhà cung cấp tile, ngưỡng đã khóa, kết quả từng kịch bản + ảnh chụp, rà rò rỉ storage/log/mạng/tin mô phỏng, người chạy test, người kiểm định độc lập, người chịu trách nhiệm dừng.
- [ ] Lời demo khớp nhãn: hiệu quả **CHƯA ĐO**, **CHỌN TẠM — CHƯA ĐẠT R4-T**, không cảnh báo thật, không an toàn tuyệt đối, ngưỡng 1–2 km là đề xuất để thử.

---

**Kết luận file 06:** phần GPS/gia đình chỉ an toàn để trình bày khi ở đúng cổng mô phỏng — tuyến dựng sẵn tính trên máy, gia đình là thẻ mô phỏng nhận sự kiện tối thiểu không tọa độ, opt-in tách riêng và rút được, banner + attribution thường trực, fail-closed khi thiếu/cũ/xung đột, và giới hạn web/GPS/tile nói thẳng. Qua mô phỏng không chứng minh bảo vệ được học sinh thật; hiệu quả vẫn **CHƯA ĐO**, **CHỌN TẠM — CHƯA ĐẠT R4-T**.
