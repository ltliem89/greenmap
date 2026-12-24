import type { OpenProvinceId } from '../types';
import type { GameLesson, SourceRef } from './gameTypes';

/**
 * Dữ liệu 10 bài game GreenMap (Lạng Sơn 3, Cần Thơ 3, An Giang 4).
 * Mỗi bài ghi rõ bối cảnh tiểu vùng; không suy cơ chế của một khu vực
 * cho toàn tỉnh/thành phố sau hợp nhất địa giới.
 * Mọi con số trong cơ chế đều là mức mô phỏng học tập dựng sẵn,
 * không phải số đo hay ngưỡng dùng ngoài đời.
 */
function chuaKiemChung(claim: string): SourceRef {
  return {
    claim,
    sourceOrg: 'Chưa có nguồn chính thức — nội dung mô phỏng học tập',
    publishedAt: 'CHƯA KIỂM CHỨNG',
    verified: false,
    note: 'Số liệu trong bài là mô phỏng học tập, chưa kiểm chứng — không dùng ngoài đời.',
  };
}

export const GAME_LESSONS: GameLesson[] = [
  {
    id: 'ls-mua-lu',
    provinceId: 'lang-son',
    provinceName: 'Lạng Sơn',
    hazard: 'mountain-flood',
    title: 'Đường về trước nước dâng',
    lessonTitle: 'Mưa lũ và ngập lụt',
    difficulty: 1,
    durationMin: 4,
    learningObjectives: [
      'Chỉ đúng 3 dấu hiệu nước suối sắp dâng trong cảnh.',
      'Giải thích vì sao trời tại chỗ đã tạnh mà nước vẫn có thể dâng tiếp.',
      'Chọn cách dừng ở nền cao, báo người lớn thay vì cố qua đoạn nước chảy.',
    ],
    intro:
      'Chiều tan học, mưa vừa ngớt trên con đường ven suối. Nhóm của em đang đứng ở ngã ba, phía trước là đoạn tràn thấp, phía sau là sân trường trên nền cao. Thượng nguồn là vùng núi phía trên, nơi nước mưa chảy dồn xuống suối.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'mua-keo-dai', x: 18, y: 16, label: 'Sườn núi còn ướt đẫm sau mưa kéo dài', isSignal: true, explain: 'Mưa lớn kéo dài làm đất no nước, nước mưa sau đó chảy tràn nhanh xuống suối.' },
      { id: 'nuoc-duc-xiet', x: 38, y: 73, label: 'Nước suối đục, chảy xiết, cuốn cành rác', isSignal: true, explain: 'Nước đổi đục và mang theo cành rác cho thấy dòng chảy đang mạnh lên, sức cuốn lớn.' },
      { id: 'nuoc-cham-mep-duong', x: 55, y: 86, label: 'Mực nước đã chạm mép mặt đường', isSignal: true, explain: 'Nước chạm mép đường nghĩa là đoạn thấp sắp ngập; độ sâu và sức chảy không đo được bằng mắt hay thước tại chỗ — tuyệt đối không ra bờ đo thử.' },
      { id: 'bang-hieu-truong', x: 70, y: 68, label: 'Bảng hiệu trường còn sáng đèn', isSignal: false, explain: 'Đèn trường sáng không cho biết mực nước suối đang lên hay xuống.' },
      { id: 'cay-xanh-ben-duong', x: 22, y: 52, label: 'Hàng cây bên đường lá còn xanh', isSignal: false, explain: 'Lá cây xanh là cảnh thường ngày, không phải dấu hiệu của nước dâng.' },
      { id: 'xe-dap-dung-yen', x: 20, y: 84, label: 'Chiếc xe đạp dựng yên cạnh quán', isSignal: false, explain: 'Xe dựng yên không liên quan tới tốc độ dâng của nước suối.' },
    ],
    predict: {
      prompt: 'Trời tại chỗ vừa tạnh. Theo em, nước suối trong ít phút tới sẽ thế nào?',
      options: [
        { id: 'rut-ngay', label: 'Có thể rút xuống ngay vì trời đã tạnh và mây đã tan hết', icon: '☀️' },
        { id: 'dang-tiep', label: 'Vẫn có thể dâng tiếp do mưa ở thượng nguồn dồn về', icon: '🌊' },
        { id: 'dung-nguyen', label: 'Đứng nguyên một mức suốt buổi chiều, không lên không xuống', icon: '➖' },
      ],
      correctOptionId: 'dang-tiep',
      why: 'Mưa ở vùng núi phía trên cần thời gian chảy xuống. Nơi em đứng đã tạnh nhưng nước từ thượng nguồn vẫn đang dồn về suối.',
    },
    mechanic: {
      kind: 'route-timeline',
      mode: 'choice',
      prompt: 'Thanh thời gian mưa đang chạy và nước bắt đầu dâng. Nhóm của em sẽ làm gì?',
      hint: 'Nghĩ về độ cao của đường, sức chảy của nước và việc báo cho người lớn.',
      choices: [
        { id: 'loi-tat-ven-suoi', label: 'Đi lối tắt ven suối cho kịp giờ về nhà', icon: '🏃', detail: 'Đường ngắn nhất, men theo bờ suối, qua đoạn tràn thấp rồi lên đường làng.', quality: 0.15, consequence: 'Nước dâng nhanh tràn qua đoạn thấp, nhóm phải quay lại trong lúc dòng chảy đã mạnh hơn.', sceneLevel: 0.9 },
        { id: 'dung-nen-cao', label: 'Dừng ở sân trường nền cao, báo thầy cô và gia đình', icon: '🏫', detail: 'Ở lại nền cao, phẳng, xa bờ suối và chờ người lớn hướng dẫn.', quality: 0.92, consequence: 'Nhóm ở trên nền cao trong lúc nước dâng qua đoạn tràn; người lớn biết vị trí của nhóm và tới đón khi nước rút.', sceneLevel: 0.12 },
        { id: 'duong-vong-cao', label: 'Đi tuyến cao phẳng xa khe, người lớn xác nhận', icon: '🛣️', detail: 'Đường dài hơn, mặt phẳng, xa khe suối và chân dốc; người lớn xác nhận tuyến và đi cùng, trời sắp tối.', quality: 0.58, consequence: 'Nhóm tránh được đoạn tràn nhưng đường dài và trời sắp tối, vẫn cần người lớn đi cùng.', sceneLevel: 0.45 },
        { id: 'tru-duoi-cau', label: 'Đứng sát mép đoạn tràn chờ nước rút rồi đi tiếp', icon: '🌉', detail: 'Đứng sát mép nước ở đoạn tràn thấp, chờ nước rút rồi đi tiếp.', quality: 0.3, consequence: 'Nước dâng tràn qua đoạn thấp rất nhanh, nhóm phải leo lên bờ dốc trơn trong lúc nước đã xiết.', sceneLevel: 0.75 },
      ],
      consequenceGood: 'Nhóm ở trên nền cao, xa dòng chảy, và người lớn biết rõ vị trí của nhóm.',
      consequenceMid: 'Nhóm tránh được đoạn nước xiết nhưng vẫn còn rủi ro trên đường đi.',
      consequenceBad: 'Nước dâng nhanh hơn dự tính, đoạn đường thấp bị ngập và sức chảy tăng mạnh.',
    },
    explain: {
      objectiveCauses: [
        'Bài này xét lũ sông/suối và ngập đoạn đường thấp ven suối, khác ngập úng do thoát nước chậm trong phố và khác lũ quét; địa hình dốc, thung lũng hẹp làm nước tập trung nhanh xuống suối.',
        'Mưa lớn kéo dài làm đất no nước, phần mưa sau chảy tràn nhiều hơn; mưa cực đoan có thể nặng hơn khi khí hậu biến đổi.',
        'Nước từ thượng nguồn cần thời gian mới dồn về, nên suối có thể dâng sau khi trời tại chỗ đã tạnh.',
      ],
      subjectiveCauses: [
        'Nhà và đường xây sát bờ suối, chân dốc làm tăng mức phơi nhiễm khi nước dâng.',
        'Chặt cây, san gạt sườn đồi có thể làm giảm khả năng giữ nước của đất.',
        'Rác và vật liệu lấp rãnh thoát nước khiến nước tràn lên đường nhanh hơn.',
      ],
      safetyActions: [
        'Không qua đoạn tràn/đường ngập khi nước đang chảy hoặc đang dâng, kể cả khi tưởng đã biết độ sâu — biết độ sâu không phải điều kiện an toàn, vì sức chảy và nền đường bị khoét mới là nguy hiểm. Tuyệt đối không ra bờ suối đo độ sâu hay lội thử, kể cả cùng người lớn. Dừng ở nền cao, báo người lớn; chỉ đi lại khi nước đã rút và người lớn/chính quyền xác nhận tuyến.',
        'Dừng ở nền cao, phẳng, xa bờ suối và chân dốc; báo thầy cô hoặc người lớn.',
        'Theo dõi thông báo của nhà trường và chính quyền địa phương.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: tốc độ dâng và các mức nước đều dựng sẵn để luyện quan sát. Ngoài đời hãy nghe thông báo của nhà trường, chính quyền và cơ quan khí tượng thủy văn.',
    },
    actionMission: {
      prompt: 'Cuối tuần này, việc nào em làm được cùng người lớn để chuẩn bị cho mùa mưa?',
      options: [
        { id: 'tu-do-suoi', label: 'Cùng người lớn ra bờ suối, dùng thước đo thử độ sâu nước ở đoạn tràn thấp khi nước đang chảy', icon: '📏' },
        { id: 've-duong-di-hoc', label: 'Cùng người lớn vẽ đường đi học, đánh dấu đoạn thấp, điểm dừng cao', icon: '🗺️' },
        { id: 'qua-tran-thu', label: 'Đi qua đoạn tràn một lần cho quen đường khi nước còn chảy để nhớ lối', icon: '👣' },
      ],
      correctOptionId: 've-duong-di-hoc',
      why: 'Vẽ trước đường đi và điểm dừng trên nền cao cùng người lớn giúp em biết phải dừng ở đâu khi nước dâng, mà không cần tới gần dòng chảy. TUYỆT ĐỐI không ra bờ suối đo độ sâu kể cả cùng người lớn khi nước đang dâng hoặc đang chảy: độ sâu và sức chảy không đo được bằng mắt hay thước tại chỗ, bờ trơn và nước dâng nhanh có thể cuốn ngã cả người lớn. Cũng không lội thử qua đoạn tràn để nhớ lối.',
    },
    badgeTitle: 'Người canh nước thượng nguồn',
    sources: [chuaKiemChung('Mưa ở thượng nguồn và đất đã ẩm có thể làm suối vùng núi Lạng Sơn dâng sau khi tại chỗ đã tạnh; không suy ra ngưỡng mưa hay mực nước an toàn.')],
  },
  {
    id: 'ls-sat-lo',
    provinceId: 'lang-son',
    provinceName: 'Lạng Sơn',
    hazard: 'landslide',
    title: 'Thám tử sườn dốc',
    lessonTitle: 'Sạt lở đất',
    difficulty: 2,
    durationMin: 4,
    learningObjectives: [
      'Tìm đúng 3 dấu hiệu sớm của sườn dốc kém ổn định trong cảnh.',
      'Dự đoán chiều thay đổi khi nước dồn vào sườn tăng và thảm cây giảm.',
      'Chọn cách lùi xa chân dốc và báo người lớn thay vì lại gần xem.',
    ],
    intro:
      'Sau mấy ngày mưa, con đường qua chân đồi xuất hiện vài thay đổi nhỏ. Em đứng ở vị trí quan sát từ xa cùng thầy cô, không ai xuống chân dốc.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'vet-nut-suon', x: 38, y: 31, label: 'Vết nứt mới vòng cung ngang phần trên sườn', isSignal: true, explain: 'Vết nứt mới có thể là dấu hiệu khối đất phía trên đang tách dần và có thể trượt xuống; cần người lớn và cơ quan chuyên môn kiểm tra, không tự kết luận.' },
      { id: 'cay-nghieng', x: 50, y: 53, label: 'Mấy cây trên sườn nghiêng cùng một hướng', isSignal: true, explain: 'Cây nghiêng đồng loạt sau mưa có thể do đất dưới gốc đang dịch chuyển.' },
      { id: 'nuoc-khe-duc', x: 72, y: 87, label: 'Nước khe ở chân dốc bỗng đục', isSignal: true, explain: 'Nước đục chảy ra từ chân dốc có thể là dấu hiệu đất bên trong đang bị cuốn và no nước.' },
      { id: 'hoa-dai-ven-duong', x: 58, y: 92, label: 'Hoa dại nở ven đường', isSignal: false, explain: 'Hoa nở ven đường là cảnh theo mùa, không nói lên độ ổn định của sườn.' },
      { id: 'chim-dau-cot', x: 88, y: 18, label: 'Chim đậu trên cột điện', isSignal: false, explain: 'Chim đậu cột điện không liên quan tới chuyển động của đất trên sườn.' },
      { id: 'bang-chi-duong', x: 92, y: 78, label: 'Bảng chỉ đường còn rõ chữ', isSignal: false, explain: 'Bảng chỉ đường rõ chữ không cho biết sườn phía sau có đang nứt hay không.' },
    ],
    predict: {
      prompt: 'Mưa đã tạnh từ sáng. Sườn dốc có vết nứt mới sẽ thế nào trong ngày hôm nay?',
      options: [
        { id: 'on-dinh-ngay', label: 'Có thể ổn định ngay vì không còn mưa, đất sẽ khô dần trong ngày', icon: '☀️' },
        { id: 'van-co-the-truot', label: 'Vẫn có thể trượt vì đất đã no nước và nặng hơn', icon: '⛰️' },
        { id: 'tu-lien-lai', label: 'Vết nứt tự liền lại trong vài giờ khi nắng lên làm khô đất', icon: '🧩' },
      ],
      correctOptionId: 'van-co-the-truot',
      why: 'Đất no nước nặng hơn; nước trong lỗ rỗng tăng áp lực, giảm sức giữ khối đất. Sạt lở có thể xảy ra cả khi mưa đã tạnh.',
    },
    mechanic: {
      kind: 'slope-detective',
      mode: 'sliders',
      prompt: 'Kéo hai thanh để thử phương án chăm sóc sườn dốc trước mùa mưa tới.',
      hint: 'Hãy xét cả hai thanh cùng lúc: nước dồn vào sườn và thảm cây giữ đất tác động qua lại thế nào?',
      sliders: [
        { id: 'nuoc-don-vao-suon', label: 'Nước mưa dồn vào sườn sau khi làm rãnh thoát', icon: '💧', min: 0, max: 100, step: 5, unit: '% mô phỏng', initial: 75, lowLabel: 'Ít nước dồn vào', highLabel: 'Nhiều nước dồn vào' },
        { id: 'tham-cay', label: 'Thảm cây giữ đất trên sườn', icon: '🌳', min: 0, max: 100, step: 5, unit: '% mô phỏng', initial: 20, lowLabel: 'Thưa, nhiều chỗ trống', highLabel: 'Dày, phủ kín sườn' },
      ],
      idealRanges: { 'nuoc-don-vao-suon': [0, 30], 'tham-cay': [60, 100] },
      consequenceGood: 'Trong mô phỏng, rãnh thoát đúng kỹ thuật đưa bớt nước ra khỏi sườn và rễ cây có thể giúp sườn đỡ yếu hơn; rãnh xả sai chỗ có thể khoét thêm sườn. Ngoài đời vết nứt đã xuất hiện vẫn cần cơ quan chuyên môn kiểm tra, không tự kết luận đã ổn định.',
      consequenceMid: 'Sườn đỡ hơn trước nhưng một phía còn yếu, vết nứt vẫn mở chậm khi mưa lớn.',
      consequenceBad: 'Đất no nước, ít rễ giữ, khối đất trên sườn trượt xuống che kín đoạn đường dưới chân dốc.',
    },
    explain: {
      objectiveCauses: [
        'Sườn dốc và đất đá phong hóa vốn kém ổn định hơn nền phẳng.',
        'Mưa lớn hoặc kéo dài làm đất no nước, nặng hơn; nước trong lỗ rỗng tăng áp lực, giảm sức giữ khối đất.',
        'Các đợt mưa cực đoan có thể nặng hơn trong bối cảnh khí hậu đang biến đổi.',
      ],
      subjectiveCauses: [
        'Cắt chân dốc làm đường hoặc nhà khiến mái dốc quá dựng.',
        'Chặt thảm cây giữ đất và chất tải trên đỉnh dốc làm sườn yếu thêm.',
        'Thoát nước mặt kém khiến nước mưa dồn thẳng vào sườn.',
      ],
      safetyActions: [
        'Lùi xa cả chân dốc lẫn đỉnh dốc đang nứt; dấu hiệu chỉ để báo người lớn, không lại gần đo, dọn đất, chặn đường hay băng qua vệt sạt.',
        'Báo ngay thầy cô, người lớn hoặc chính quyền khi thấy vết nứt mới.',
        'Đi đường vòng theo hướng dẫn của người lớn, trồng và giữ cây trên dốc theo hướng dẫn kỹ thuật.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: quan hệ mưa, thảm cây và độ ổn định chỉ minh họa định tính. Ngoài đời, việc đánh giá một sườn dốc cụ thể cần cơ quan chuyên môn kiểm tra tại chỗ.',
    },
    actionMission: {
      prompt: 'Trên đường đi học, em thấy một vết nứt mới trên sườn cạnh đường. Việc đầu tiên em làm là gì?',
      options: [
        { id: 'lai-gan-chup', label: 'Cùng thầy cô lại gần chụp ảnh cho rõ vết nứt rồi mới báo tin', icon: '📷' },
        { id: 'lui-xa-bao', label: 'Lùi ra xa, ghi nhớ vị trí và báo thầy cô hoặc người lớn', icon: '📣' },
        { id: 'dap-dat-lap', label: 'Cùng người lớn lấy đất lấp vết nứt lại cho đỡ lo rồi đi tiếp qua chân dốc', icon: '🪣' },
      ],
      correctOptionId: 'lui-xa-bao',
      why: 'Lùi xa và báo người lớn giúp cơ quan chức năng kiểm tra kịp thời, còn em không phải đứng trong vùng đất có thể trượt.',
    },
    badgeTitle: 'Thám tử sườn dốc',
    sources: [chuaKiemChung('Sạt lở sườn dốc ở Lạng Sơn là đa yếu tố: địa hình, đất đá phong hóa, cắt taluy và mưa kích hoạt; không có ngưỡng mưa chắc chắn cho một sườn cụ thể.')],
  },
  {
    id: 'ls-bang-gia',
    provinceId: 'lang-son',
    provinceName: 'Lạng Sơn',
    hazard: 'frost',
    title: 'Giữ ấm Mẫu Sơn',
    lessonTitle: 'Băng giá và rét hại cực đoan',
    difficulty: 2,
    durationMin: 4,
    learningObjectives: [
      'Phân biệt rét hại, sương muối và băng giá qua dấu hiệu trong cảnh.',
      'Phân bổ nguồn lực giới hạn cho người, cây trồng và vật nuôi khi trời lạnh dần.',
      'Nêu được việc không nên làm khi sưởi ấm trong nhà.',
    ],
    intro:
      'Đêm nay vùng núi cao Mẫu Sơn lạnh sâu. Một hộ gia đình có ít áo ấm, tấm che và thức ăn dự trữ, trong khi ngoài sân cây non và chuồng vật nuôi đều cần được chăm sóc.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'suong-muoi', x: 24, y: 77, label: 'Lớp trắng mỏng phủ trên cỏ buổi sáng', isSignal: true, explain: 'Đó là sương muối: tinh thể băng trắng đóng trên mặt cỏ và lá, có thể làm cháy lá cây; sương muối không phải muối và không làm đất mặn.' },
      { id: 'bang-vung-nuoc', x: 49, y: 92, label: 'Mặt vũng nước đóng lớp băng mỏng', isSignal: true, explain: 'Mặt vũng nước đóng băng chỉ cho thấy trời rất lạnh; băng giá là lớp băng bám trên cành, mái nhà và mặt đường, khác sương muối là tinh thể băng trắng trên cỏ, lá. Mặt đường đóng băng có thể trơn trượt.' },
      { id: 'vat-nuoi-run', x: 12, y: 87, label: 'Vật nuôi run, bỏ ăn trong chuồng hở gió', isSignal: true, explain: 'Vật nuôi run và bỏ ăn là dấu hiệu đang rét; chuồng hở gió làm mất nhiệt nhanh.' },
      { id: 'may-mu-thung-lung', x: 38, y: 55, label: 'Mây mù mỏng quấn thung lũng buổi sáng', isSignal: false, explain: 'Mây mù lơ lửng trong thung lũng khác sương muối đóng trên cỏ, lá; chỉ nhìn mây mù không biết đêm tới có đóng băng hay không.' },
      { id: 'cho-choi-san', x: 68, y: 90, label: 'Chú chó chạy chơi ngoài sân', isSignal: false, explain: 'Chó chạy chơi là sinh hoạt thường ngày, không phải dấu hiệu của đợt rét.' },
      { id: 'khoi-bep', x: 82, y: 48, label: 'Khói bếp bay lên từ mái nhà', isSignal: false, explain: 'Khói bếp cho biết đang nấu ăn, không đo được mức rét ngoài trời.' },
    ],
    predict: {
      prompt: 'Đêm nay lạnh hơn đêm qua. Nhóm nào trong hộ gia đình có thể bị hại nếu không được chăm sóc thêm?',
      options: [
        { id: 'chi-nguoi', label: 'Chỉ con người có thể bị ảnh hưởng, cây và vật nuôi tự chịu được rét núi', icon: '🧥' },
        { id: 'ca-ba-nhom', label: 'Cả người già, trẻ nhỏ, cây non và vật nuôi đều có thể bị hại', icon: '🏠' },
        { id: 'khong-ai', label: 'Không nhóm nào bị hại vì rét là chuyện thường, năm nào cũng có ở núi', icon: '⛰️' },
      ],
      correctOptionId: 'ca-ba-nhom',
      why: 'Rét hại là đợt lạnh sâu kéo dài. Khi rét hại xảy ra, người già, trẻ nhỏ, cây non và vật nuôi đều có thể bị hại, không nhất thiết hại cả ba nhóm cùng lúc. Ưu tiên chăm sóc người trước, rồi chia phần còn lại cho cây và vật nuôi. Sương muối là tinh thể băng trắng trên cỏ, lá, không phải muối; băng giá là lớp băng bám trên cành, mái, mặt đường.',
    },
    mechanic: {
      kind: 'allocation',
      mode: 'allocation',
      prompt: 'Em có 12 phần nguồn lực mô phỏng. Hãy chia cho áo ấm, tấm che cây và thức ăn, chuồng trại cho vật nuôi.',
      hint: 'Hãy cân nhắc nhu cầu của cả ba nhóm trong giới hạn nguồn lực của đêm lạnh này.',
      budget: 12,
      allocations: [
        { id: 'ao-am', label: 'Áo ấm, chăn cho người già và trẻ nhỏ', icon: '🧥', min: 0, max: 6, initial: 2 },
        { id: 'che-cay', label: 'Tấm che phủ cho cây non', icon: '🌱', min: 0, max: 5, initial: 1 },
        { id: 'thuc-an-vat-nuoi', label: 'Thức ăn và che chắn chuồng vật nuôi', icon: '🐄', min: 0, max: 5, initial: 1 },
      ],
      idealAllocations: { 'ao-am': 5, 'che-cay': 4, 'thuc-an-vat-nuoi': 3 },
      consequenceGood: 'Người đủ ấm, cây non được che phủ, vật nuôi có thức ăn và chuồng kín gió qua đêm lạnh mô phỏng.',
      consequenceMid: 'Phần lớn được chăm sóc nhưng một nhóm còn thiếu, cây cháy lá hoặc vật nuôi bỏ ăn sau đêm lạnh.',
      consequenceBad: 'Một nhóm bị bỏ quên gần như hoàn toàn: người rét run, cây chết rét hoặc vật nuôi kiệt sức.',
    },
    explain: {
      objectiveCauses: [
        'Vùng núi cao phía Bắc chịu các đợt không khí lạnh mạnh theo mùa.',
        'Địa hình cao lạnh hơn vùng thấp, dễ xuất hiện sương muối và băng giá.',
        'Khí hậu biến đổi không xóa các đợt lạnh cực đoan; thời tiết có thể thất thường hơn.',
      ],
      subjectiveCauses: [
        'Nhà và chuồng trại hở gió, thiếu áo ấm và thức ăn dự trữ làm rét hại nặng thêm.',
        'Không che phủ cây non trước đêm lạnh khiến lá cháy vì sương muối.',
        'Chủ quan đi trên mặt đường đóng băng dễ trượt ngã.',
      ],
      safetyActions: [
        'Mặc đủ ấm nhiều lớp, giữ khô, che đầu, tay và chân; ở nơi kín gió.',
        'Che phủ cây, đưa vật nuôi vào chuồng kín gió, bổ sung thức ăn và nước không đóng băng.',
        'Nghe thông báo của nhà trường về việc đi học; đi chậm, tránh mặt đường đóng băng; không đốt than trong phòng kín, không uống rượu để ấm và không lên núi xem, chạm hay ăn băng.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: mức lạnh và số phần nguồn lực đều dựng sẵn. Ngoài đời hãy nghe thông báo của nhà trường và cơ quan khí tượng thủy văn, không tự suy ra nhiệt độ thật từ trò chơi.',
    },
    actionMission: {
      prompt: 'Tối nay trời lạnh sâu. Việc nào em làm được cùng người lớn ở nhà?',
      options: [
        { id: 'dot-lua-phong-kin', label: 'Cùng người lớn đốt than sưởi trong phòng đóng kín cửa cho ấm nhanh suốt đêm', icon: '🔥' },
        { id: 'chuan-bi-ao-am', label: 'Chuẩn bị áo ấm khô, chăn và kiểm tra chỗ ngủ kín gió', icon: '🧣' },
        { id: 'mac-ao-uot', label: 'Mặc một áo thật dày dù áo đang ướt, vì áo dày vẫn giữ nhiệt cơ thể', icon: '👕' },
      ],
      correctOptionId: 'chuan-bi-ao-am',
      why: 'Áo ấm khô nhiều lớp và chỗ ngủ kín gió giữ nhiệt tốt; áo ướt làm cơ thể mất nhiệt nhanh, phải thay áo khô. Đốt than trong phòng kín sinh khí độc không màu, không mùi, có thể gây ngạt chết người mà không nhận ra.',
    },
    badgeTitle: 'Người giữ ấm vùng cao',
    sources: [chuaKiemChung('Vùng núi cao Lạng Sơn, gồm Mẫu Sơn, có thể xuất hiện băng giá và sương muối trong đợt lạnh mạnh.')],
  },
  {
    id: 'ct-ngap-do-thi',
    provinceId: 'can-tho',
    provinceName: 'Cần Thơ',
    hazard: 'urban-flood',
    title: 'Canh triều qua phố',
    lessonTitle: 'Ngập lụt đô thị',
    difficulty: 1,
    durationMin: 4,
    learningObjectives: [
      'Giải thích ngập phố thường do triều, mưa và thoát nước chậm cùng lúc.',
      'Chọn tuyến đi học tránh đoạn ngập sâu, cột điện và miệng cống.',
      'Nhận diện nguy cơ trong vùng ngập: nước tràn bờ, cống trào ngược, điện trong nước.',
    ],
    intro:
      'Bối cảnh bài là khu trung tâm cũ ven sông Hậu và kênh đô thị của Cần Thơ, không đại diện toàn thành phố hợp nhất từ 01/7/2025. Sáng nay nước sông đang lên theo triều, mưa lại đổ xuống khu phố ven kênh; con hẻm quen thuộc bắt đầu ngập, trong khi trục đường lớn phía ngoài cao hơn.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'nuoc-tran-bo-kenh', x: 92, y: 84, label: 'Nước kênh dâng sát mép bờ, bắt đầu tràn', isSignal: true, explain: 'Triều làm nước sông, kênh dâng cao; khi tràn bờ, phố trũng ngập dù mưa không lớn.' },
      { id: 'cong-trao-nguoc', x: 30, y: 87, label: 'Miệng cống trào nước ngược lên mặt đường', isSignal: true, explain: 'Cống trào ngược cho thấy hệ thống thoát nước không kịp tiêu, nước sẽ còn dâng thêm.' },
      { id: 'cot-dien-trong-nuoc', x: 57, y: 76, label: 'Cột điện và tủ điện đứng trong vùng ngập', isSignal: true, explain: 'Khi nước ngập chạm tới thiết bị điện hoặc phần mang điện, điện có thể rò lan trong nước quanh đó. Không phải mọi tủ điện trong vùng ngập đều đang rò, nhưng học sinh không tự nhận biết được tủ nào an toàn — tránh xa tuyệt đối, không chạm vào, báo người lớn hoặc đơn vị điện.' },
      { id: 'den-duong-sang', x: 78, y: 70, label: 'Đèn đường còn sáng', isSignal: false, explain: 'Đèn sáng không cho biết mực nước trên phố đang lên hay xuống.' },
      { id: 'quan-ca-phe', x: 14, y: 72, label: 'Quán cà phê mở cửa đón khách', isSignal: false, explain: 'Quán mở cửa là sinh hoạt thường ngày, không phải dấu hiệu của mực triều.' },
      { id: 'cay-bang', x: 44, y: 70, label: 'Cây bàng lá xanh trước trường', isSignal: false, explain: 'Lá cây xanh không liên quan tới tốc độ ngập của con hẻm.' },
    ],
    predict: {
      prompt: 'Trời chưa mưa thêm nhưng triều vẫn đang lên. Con hẻm trũng sẽ thế nào?',
      options: [
        { id: 'khong-ngap', label: 'Có thể không ngập vì không có mưa, nước chỉ dâng khi mưa lớn kéo dài', icon: '☀️' },
        { id: 'ngap-them', label: 'Vẫn ngập thêm do nước triều đẩy vào và cống thoát chậm', icon: '🌊' },
        { id: 'kho-ngay', label: 'Khô ngay khi mưa ngớt, triều không đẩy nước vào hẻm được', icon: '🏜️' },
      ],
      correctOptionId: 'ngap-them',
      why: 'Ngập đô thị ven sông không chỉ do mưa. Triều lên đẩy nước vào kênh, cống thoát chậm khiến phố trũng ngập thêm.',
    },
    mechanic: {
      kind: 'schedule-route',
      mode: 'choice',
      prompt: 'Đồng hồ triều và mưa mô phỏng đang chạy. Em chọn cách tới trường nào?',
      hint: 'Nghĩ về độ cao của tuyến đường, thời điểm triều lên và những vật đứng trong nước.',
      choices: [
        { id: 'hem-quen', label: 'Đi con hẻm quen thuộc như mọi ngày', icon: '🚶', detail: 'Đường ngắn nhất, qua đoạn trũng gần miệng cống, vẫn đi như mọi buổi sáng.', quality: 0.15, consequence: 'Nước ngập che mất miệng cống và ổ gà, em phải quay lại khi nước đã sâu hơn.', sceneLevel: 0.9 },
        { id: 'cho-cot-dien', label: 'Đứng cạnh cột điện chờ nước rút rồi đi tiếp', icon: '⚡', detail: 'Chờ ngay bên cột điện và tủ điện trong vùng ngập, gần con hẻm quen thuộc.', quality: 0.08, consequence: 'Nước quanh tủ điện dâng thêm, người lớn phải gọi em rời khỏi khu vực đó ngay.', sceneLevel: 0.78 },
        { id: 'cho-noi-kho', label: 'Chờ ở nơi cao, khô ráo trong khu phố, gọi người lớn đón', icon: '🏫', detail: 'Ở lại nơi cao, khô, cùng nhóm bạn và báo cho gia đình.', quality: 0.92, consequence: 'Nhóm chờ trên nền khô trong lúc triều lên; người lớn đón khi nước bắt đầu rút.', sceneLevel: 0.12 },
        { id: 'truc-duong-cao', label: 'Đi sớm theo trục đường lớn cao, khô, người lớn xác nhận', icon: '🛣️', detail: 'Đường dài hơn, mặt đường cao, xa bờ kênh; đi sớm trước khi triều dâng và người lớn xác nhận tuyến còn khô.', quality: 0.58, consequence: 'Tuyến cao đỡ ngập hơn, nhưng gặp đoạn ngập hoặc nước đang chảy thì phải dừng ở nơi khô, không lội qua, và tránh xa miệng cống, cột điện.', sceneLevel: 0.45 },
      ],
      consequenceGood: 'Em ở nơi khô ráo, xa điện và miệng cống, người lớn biết vị trí để đón.',
      consequenceMid: 'Em tránh được đoạn ngập sâu nhưng tuyến dài hơn và cần người lớn xác nhận còn khô trước khi đi.',
      consequenceBad: 'Nước ngập che mất hố ga, ổ gà và thiết bị điện; việc đi lại trở nên rủi ro.',
    },
    explain: {
      objectiveCauses: [
        'Địa hình đồng bằng thấp ven sông khiến nước triều dễ tràn vào khu trũng.',
        'Triều cường theo chu kỳ và mưa lớn mùa mưa thường gặp nhau.',
        'Nước biển dâng theo thời gian có thể làm ngập triều nặng và dài hơn.',
      ],
      subjectiveCauses: [
        'Bê tông hóa làm nước mưa ít thấm xuống đất, chảy dồn nhanh về chỗ trũng.',
        'Rác thải và lấn chiếm làm tắc cống, rãnh thoát nước.',
        'San lấp kênh rạch thoát nước làm giảm chỗ chứa và đường thoát của nước.',
      ],
      safetyActions: [
        'Chỉ đi trục đường cao khi người lớn xác nhận tuyến còn khô, không có nước chảy; luôn tránh xa cột điện, tủ điện trong vùng ngập; ủng đi mưa không chống được điện.',
        'Không lội hoặc chạy xe qua đoạn ngập khi nước đang chảy hoặc đang dâng, kể cả khi tưởng đã biết độ sâu — biết độ sâu không phải điều kiện an toàn, vì sức chảy, miệng cống/hố ga bị nước che và điện rò mới là nguy hiểm. Chờ nơi khô ráo, gọi người lớn; chỉ đi lại khi nước đã rút và người lớn/chính quyền xác nhận tuyến.',
        'Rửa sạch chân tay sau khi tiếp xúc nước ngập; không xả rác xuống cống.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: đồng hồ triều, mức mưa và độ ngập đều dựng sẵn. Ngoài đời hãy nghe thông báo của nhà trường và chính quyền địa phương.',
    },
    actionMission: {
      prompt: 'Trước mùa mưa, việc nào em làm được cùng người lớn ở nhà hoặc ở trường?',
      options: [
        { id: 'don-rac-cong', label: 'Cùng người lớn dọn rác quanh miệng cống, rãnh thoát trước nhà', icon: '🧹' },
        { id: 'thu-loi-nuoc', label: 'Lội thử qua đoạn ngập để biết độ sâu rồi chỉ đường cho bạn bè', icon: '🦶' },
        { id: 'cham-tu-dien', label: 'Cùng người lớn chạm tay kiểm tra tủ điện khi trời mưa xem có rò điện không', icon: '🔌' },
      ],
      correctOptionId: 'don-rac-cong',
      why: 'Cống và rãnh thông thoáng giúp nước thoát nhanh hơn. Chỉ dọn khi trời khô, cùng người lớn, không mở nắp cống, không thò tay vào cống, tránh xa thiết bị điện và rửa tay sạch sau khi làm. TUYỆT ĐỐI không chạm vào hay kiểm tra tủ điện khi trời mưa hoặc đang ngập, kể cả cùng người lớn, vì điện rò trong nước không nhìn thấy được; thấy cột điện, tủ điện trong vùng ngập thì tránh xa và báo người lớn hoặc đơn vị điện xử lý. Ủng đi mưa không chống được điện.',
    },
    badgeTitle: 'Người canh triều qua phố',
    sources: [chuaKiemChung('Ngập ở khu trung tâm cũ ven sông Hậu/kênh đô thị Cần Thơ gắn với tổ hợp mưa, triều và thoát nước chậm; không suy cho toàn thành phố hợp nhất.')],
  },
  {
    id: 'ct-sat-bo-song',
    provinceId: 'can-tho',
    provinceName: 'Cần Thơ',
    hazard: 'riverbank-erosion',
    title: 'Kỹ sư bờ sông',
    lessonTitle: 'Sạt lở bờ sông và hư hại hạ tầng',
    difficulty: 3,
    durationMin: 5,
    learningObjectives: [
      'Nhận diện 3 dấu hiệu bờ sông và mặt đường ven sông đang yếu.',
      'Phân bổ ngân sách mô phỏng giữa kè, cây giữ bờ ngoài thân đê/kè và biển nhắc, chỗ chờ tạm.',
      'Phân biệt việc học sinh làm được với việc của cơ quan chuyên môn.',
    ],
    intro:
      'Bối cảnh bài là một đoạn đường ven sông/kênh ở khu trung tâm cũ của Cần Thơ, không đại diện toàn thành phố hợp nhất từ 01/7/2025. Đoạn đường vừa xuất hiện vài thay đổi sau mùa nước lên; em quan sát từ phía trong đê cùng thầy cô, không ai đứng sát mép bờ.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'nut-song-song', x: 50, y: 58, label: 'Vết nứt chạy song song mép nước', isSignal: true, explain: 'Vết nứt song song mép bờ có thể là dấu hiệu khối đất ngoài cùng đang tách dần khỏi bờ; cần báo người lớn kiểm tra.' },
      { id: 'ham-ech', x: 61, y: 73, label: 'Chân bờ bị khoét thành hàm ếch', isSignal: true, explain: 'Dòng chảy khoét chân bờ tạo hàm ếch; phần đất phía trên mất chỗ đỡ và dễ sụp.' },
      { id: 'cay-nghieng-song', x: 36, y: 48, label: 'Cây và cột ven bờ nghiêng về phía sông', isSignal: true, explain: 'Cây, cột nghiêng về phía sông có thể là dấu hiệu nền đất dưới gốc đang dịch chuyển.' },
      { id: 'ghe-dau-ben', x: 82, y: 88, label: 'Ghe đậu yên ở bến nhỏ', isSignal: false, explain: 'Ghe đậu yên không cho biết chân bờ có đang bị khoét hay không.' },
      { id: 'hoa-phuong', x: 18, y: 42, label: 'Hoa phượng nở đỏ trên cây', isSignal: false, explain: 'Hoa nở theo mùa, không phải dấu hiệu của bờ sông yếu.' },
      { id: 'xe-dap-qua', x: 8, y: 54, label: 'Xe đạp đi qua đoạn đường phía trong', isSignal: false, explain: 'Xe đạp đi qua bình thường không chứng tỏ nền dưới mặt đường còn chắc.' },
    ],
    predict: {
      prompt: 'Mặt đường ven sông còn mới nhưng xuất hiện vết nứt song song mép nước. Điều gì có thể đang xảy ra bên dưới?',
      options: [
        { id: 'nen-chac', label: 'Nền có thể chắc chắn còn tốt vì mặt đường mới làm, chưa hư hỏng được', icon: '🛣️' },
        { id: 'nen-rong', label: 'Nền dưới có thể đang rỗng, bị khoét; mặt đường chỉ là lớp vỏ trên', icon: '🕳️' },
        { id: 'nut-do-nang', label: 'Vết nứt chỉ do nắng nóng làm khô và co mặt đường, không đáng lo', icon: '☀️' },
      ],
      correctOptionId: 'nen-rong',
      why: 'Dòng chảy có thể khoét rỗng chân bờ và nền đường trong khi mặt bê tông phía trên trông còn mới. Vết nứt song song mép nước là dấu hiệu cần báo người lớn kiểm tra.',
    },
    mechanic: {
      kind: 'budget-inspect',
      mode: 'allocation',
      prompt: 'Em có 100 điểm ngân sách mô phỏng cho đoạn bờ này. Hãy chia cho ba biện pháp.',
      hint: 'Hãy cân nhắc cả ba hạng mục cùng lúc trong ngân sách mô phỏng; đây không phải tỉ lệ ngân sách thật.',
      budget: 100,
      allocations: [
        { id: 'ke-giu-chan-bo', label: 'Kè giữ chân bờ đoạn bị khoét', icon: '🧱', min: 0, max: 60, initial: 10 },
        { id: 'cay-giu-bo', label: 'Trồng cây giữ bờ ngoài thân đê/kè, vị trí được chỉ định', icon: '🌳', min: 0, max: 40, initial: 5 },
        { id: 'bien-nhac-cho-cho', label: 'Biển nhắc và chỗ chờ tạm phía trong đê', icon: '🚧', min: 0, max: 30, initial: 0 },
      ],
      idealAllocations: { 'ke-giu-chan-bo': 45, 'cay-giu-bo': 30, 'bien-nhac-cho-cho': 25 },
      consequenceGood: 'Trong mô phỏng, chân bờ có thể được giữ tốt hơn, cây ngoài thân đê/kè phủ mặt bờ và người đi đường được nhắc tránh xa đoạn yếu; ngoài đời vẫn cần kiểm tra, bảo trì và không có biện pháp nào bảo đảm hết sạt lở.',
      consequenceMid: 'Bờ đỡ hơn nhưng một mặt còn yếu: hoặc chân bờ còn bị khoét, hoặc người vẫn đi sát mép nứt.',
      consequenceBad: 'Ngân sách dồn lệch khiến chân bờ tiếp tục bị khoét; một mảng đất sụp xuống sông, đường ven bờ bị cắt.',
    },
    explain: {
      objectiveCauses: [
        'Đất phù sa bở rời, dòng chảy đổi hướng xói vào bờ theo thời gian.',
        'Triều lên xuống làm bờ ướt rồi khô lặp lại, đất yếu dần.',
        'Mưa làm đất bờ nặng và yếu thêm; nước biển dâng có thể tăng áp lực lên bờ bao.',
      ],
      subjectiveCauses: [
        'Xây dựng và chất tải sát mép bờ làm tăng sức ép lên khối đất ven sông.',
        'Chặt cây giữ bờ và để nước mặt đổ thẳng xuống chân bờ làm xói nhanh hơn.',
        'Kè và đê thiếu bảo trì khiến chỗ yếu nhỏ thành hư hại lớn; thiếu bùn cát bồi, khai thác cát quá mức, sóng tàu và tải, thoát nước sát mép bờ cũng có thể góp phần, không gán một nguyên nhân duy nhất.',
      ],
      safetyActions: [
        'Rời xa mép bờ đang nứt, không tụ tập hay chụp ảnh sát mép nước.',
        'Báo người lớn hoặc chính quyền khi thấy vết nứt mới; đi lối phía trong đê.',
        'Tham gia trồng cây giữ bờ ở vị trí ngoài thân đê/kè do cơ quan quản lý đê hoặc chính quyền chỉ định, khi có thầy cô hướng dẫn; không tự đào hố hay trồng cây trên thân đê.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: điểm ngân sách và hiệu quả từng biện pháp đều dựng sẵn, không phải chi phí hay thiết kế thật. Việc xử lý bờ sông ngoài đời do cơ quan chuyên môn quyết định.',
    },
    actionMission: {
      prompt: 'Em thấy vết nứt mới trên đường ven sông gần nhà. Việc nào em làm được?',
      options: [
        { id: 'dung-tren-vet-nut', label: 'Đứng lên vết nứt xem đất có lún không rồi mới quyết định báo tin', icon: '👣' },
        { id: 'bao-nguoi-lon', label: 'Tránh xa mép bờ, ghi nhớ vị trí và báo người lớn hoặc chính quyền', icon: '📣' },
        { id: 'xep-bao-cat', label: 'Tự xếp bao cát chặn mép bờ đang nứt để giữ đất khỏi sụp xuống', icon: '🛍️' },
      ],
      correctOptionId: 'bao-nguoi-lon',
      why: 'Báo tin sớm giúp cơ quan chức năng rào chắn và kiểm tra nền bờ. Học sinh không đứng trên vết nứt và không tự xử lý bờ bao.',
    },
    badgeTitle: 'Kỹ sư bờ sông nhí',
    sources: [chuaKiemChung('Sạt lở bờ sông/kênh ở khu trung tâm cũ Cần Thơ là đa yếu tố; không gán số liệu toàn đồng bằng hay một nguyên nhân duy nhất cho một đoạn bờ.')],
  },
  {
    id: 'ct-xam-nhap-man',
    provinceId: 'can-tho',
    provinceName: 'Cần Thơ',
    hazard: 'salinity',
    title: 'Cổng nước ngọt',
    lessonTitle: 'Xâm nhập mặn',
    difficulty: 2,
    durationMin: 4,
    learningObjectives: [
      'Giải thích nước mặn lấn vào kênh khi nước ngọt từ thượng nguồn yếu.',
      'Điều tiết cửa cống mô phỏng theo thời điểm để giữ nước ngọt cho lúa và sinh hoạt.',
      'Nêu đánh đổi khi đóng cống quá lâu.',
    ],
    intro:
      'Bối cảnh bài là vùng hạ lưu, ven biển phía Sóc Trăng cũ trong thành phố Cần Thơ hợp nhất, nơi rủi ro mặn khác khu thượng nguồn sông Hậu (hạ lưu là đoạn sông phía dưới, gần biển; thượng nguồn là đoạn phía trên). Mùa khô, nước kênh ngoài cống bắt đầu mặn dần theo triều; bên trong cống là ruộng lúa và bể trữ nước sinh hoạt của xóm.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'la-lua-chay-mep', x: 52, y: 68, label: 'Lá lúa cháy mép dù ruộng đủ nước', isSignal: true, explain: 'Lúa cháy mép lá có thể do nước tưới bị mặn: ruộng đủ nước nhưng nước không còn ngọt.' },
      { id: 'be-tru-can', x: 80, y: 87, label: 'Bể trữ nước ngọt cạn dần', isSignal: true, explain: 'Bể trữ cạn cho thấy lượng nước ngọt dự phòng cho sinh hoạt đang ít đi.' },
      { id: 'dong-qua-cong', x: 29, y: 67, label: 'Dòng nước qua cống chảy ngược vào đồng', isSignal: false, explain: 'Triều đẩy nước từ ngoài kênh chảy ngược qua cống vào phía đồng ruộng; nhưng dòng chảy ngược không phải dấu hiệu chắc chắn của nước mặn và không chứng minh nước đã mặn, vì triều nước ngọt cũng chảy ngược — mặn hay ngọt phải đo.' },
      { id: 'ca-nhay', x: 16, y: 90, label: 'Cá nhảy trên mặt kênh', isSignal: false, explain: 'Cá nhảy không cho biết nước kênh đang ngọt hay mặn.' },
      { id: 'may-trang', x: 80, y: 36, label: 'Mây trắng trôi trên trời', isSignal: false, explain: 'Mây trắng không đo được độ mặn của nước trong kênh.' },
      { id: 'ghe-cho-lua', x: 8, y: 72, label: 'Ghe chở lúa đậu ven kênh', isSignal: false, explain: 'Ghe chở lúa là cảnh sản xuất thường ngày, không phải dấu hiệu của nước mặn.' },
    ],
    predict: {
      prompt: 'Mùa khô kéo dài, nước từ thượng nguồn về ít, triều vẫn đẩy vào kênh. Nước trong kênh sẽ thế nào?',
      options: [
        { id: 'ngot-hon', label: 'Có thể ngọt hơn vì trời nắng làm nước trong lại và bốc hơi bớt phần mặn', icon: '☀️' },
        { id: 'man-hon', label: 'Mặn hơn vì nước biển theo triều lấn sâu vào nội đồng', icon: '🧂' },
        { id: 'khong-doi', label: 'Không đổi vì kênh luôn có nước, độ mặn giữ nguyên quanh năm', icon: '➖' },
      ],
      correctOptionId: 'man-hon',
      why: 'Khi nước ngọt từ thượng nguồn yếu, triều đẩy nước mặn từ biển vào sâu hơn theo sông và kênh, nhất là mùa khô.',
    },
    mechanic: {
      kind: 'gate-control',
      mode: 'sliders',
      prompt: 'Kéo hai thanh để vận hành cửa cống mô phỏng trong đợt mặn này.',
      hint: 'Hãy xét cả hai thanh cùng lúc: độ mở cống và thời điểm lấy nước tác động qua lại thế nào?',
      sliders: [
        { id: 'do-mo-cong', label: 'Độ mở cửa cống khi nước ngoài kênh đang mặn', icon: '🚪', min: 0, max: 100, step: 5, unit: '% mô phỏng', initial: 80, lowLabel: 'Khép gần kín', highLabel: 'Mở rộng' },
        { id: 'thoi-diem-lay-nuoc', label: 'Mức ưu tiên mở lấy nước lúc nước ngoài kênh còn ngọt', icon: '🕐', min: 0, max: 100, step: 5, unit: 'mức mô phỏng', initial: 25, lowLabel: 'Lấy nước bất cứ lúc nào', highLabel: 'Canh lúc nước ngọt mới mở' },
      ],
      idealRanges: { 'do-mo-cong': [5, 25], 'thoi-diem-lay-nuoc': [65, 100] },
      consequenceGood: 'Trong mô phỏng, cống khép gần kín (không đóng kín hoàn toàn) khi nước ngoài mặn và mở lấy nước lúc còn ngọt có thể giúp lúa đỡ bị hại, bể trữ đủ dùng hơn; đóng kín hoàn toàn hoặc quá lâu cản tiêu nước, trao đổi và thủy sản, còn mặn đã ngấm trong đất, rễ và nước ngầm giảm chậm hơn mặn trong kênh nên cây vẫn có thể vàng lá một thời gian.',
      consequenceMid: 'Một phần nước mặn lọt vào hoặc bể trữ hụt dần; lúa vàng mép lá, sinh hoạt phải tiết kiệm hơn.',
      consequenceBad: 'Nước mặn tràn vào đồng làm lúa cháy lá, hoặc đóng kín quá lâu khiến bể trữ cạn, thiếu nước sinh hoạt.',
    },
    explain: {
      objectiveCauses: [
        'Mùa khô ít mưa, nước ngọt từ thượng nguồn về ít, triều đẩy mặn vào sâu hơn.',
        'Địa hình thấp và mạng sông kênh nối ra biển tạo đường cho nước mặn đi vào.',
        'Nước biển dâng theo thời gian có thể làm mặn lấn sâu và dài hơn.',
        'Cần tách mặn trong kênh, mặn giữ trong đất/rễ và mặn nước ngầm vì chúng thay đổi với tốc độ khác nhau.',
      ],
      subjectiveCauses: [
        'Lấy nước ngọt quá mức và trữ nước mưa chưa đủ làm mùa khô thiếu nước hơn.',
        'Vận hành cống không kịp nhịp triều và mặn khiến nước mặn lọt vào đồng.',
        'Sản xuất cần nhiều nước ngọt đúng đỉnh mặn làm nhu cầu vượt lượng trữ.',
      ],
      safetyActions: [
        'Tiết kiệm nước và trữ nước mưa, nước ngọt đúng cách cùng gia đình.',
        'Nghe thông báo lịch lấy nước và vận hành cống của địa phương; không tự vận hành cống thật.',
        'Báo người lớn khi nước sinh hoạt có dấu hiệu mặn; không nếm nước kênh để thử.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: các mức mở cống và thời điểm lấy nước đều dựng sẵn, không phải lịch vận hành thật. Độ mặn dùng để quyết định lấy nước phải theo thông báo của cơ quan chuyên môn địa phương; không có một ngưỡng chung, không phải ngưỡng an toàn chung cho uống hay tưới, nên trò chơi không đưa mốc độ mặn để học sinh tự kết luận. Đóng cống giữ ngọt nhưng cũng cản tiêu nước, trao đổi và thủy sản. Ngoài đời hãy theo thông báo của cơ quan chuyên môn địa phương.',
    },
    actionMission: {
      prompt: 'Ở nhà, việc nào em làm được cùng người lớn trong mùa khô?',
      options: [
        { id: 'nem-nuoc-kenh', label: 'Cùng người lớn nếm nước kênh để biết đã mặn chưa rồi mới quyết định lấy nước', icon: '👅' },
        { id: 'tiet-kiem-tru-nuoc', label: 'Đậy kín bể trữ, sửa vòi rò, dùng nước tiết kiệm', icon: '🪣' },
        { id: 'tu-mo-cong', label: 'Tự ra mở cửa cống gần nhà cho nước vào ruộng khi thấy kênh cạn', icon: '🚪' },
      ],
      correctOptionId: 'tiet-kiem-tru-nuoc',
      why: 'Trữ nước có nắp đậy và sửa rò rỉ giúp gia đình có thêm nước ngọt dự phòng. Kiểm tra độ mặn và vận hành cống là việc của người lớn và cơ quan chuyên môn.',
    },
    badgeTitle: 'Người giữ cổng nước ngọt',
    sources: [chuaKiemChung('Xâm nhập mặn ở hạ lưu/ven biển phía Sóc Trăng cũ tăng trong mùa khô khi nước ngọt yếu và triều đẩy vào; không tô mặn cho toàn thành phố Cần Thơ hợp nhất.')],
  },
  {
    id: 'ag-sat-bo-bien',
    provinceId: 'an-giang',
    provinceName: 'An Giang',
    hazard: 'coastal-erosion',
    title: 'Lá chắn rừng ngập mặn',
    lessonTitle: 'Sạt lở bờ sông và xói lở bờ biển',
    difficulty: 2,
    durationMin: 5,
    learningObjectives: [
      'Phân biệt hai bối cảnh để so sánh: khung nhỏ ven sông/kênh (hàm ếch do dòng chảy khoét chân bờ) và cảnh chính ven biển phía Kiên Giang cũ (sóng, triều bào chân đê, rừng ngập mặn giảm sóng).',
      'Đặt cây ngập mặn ở cảnh ven biển vào bãi bồi ổn định, đúng cao độ triều, thay vì nơi sóng đánh mạnh nhất.',
      'Giải thích cây là lá chắn giảm sóng ở ven biển và giữ đất mặt bờ ở ven sông, không phải tường chắn xóa hết rủi ro.',
    ],
    intro:
      'Cảnh này gồm hai bối cảnh để so sánh: cảnh chính là ven biển phía Kiên Giang cũ của An Giang hợp nhất, nơi sóng và triều bào chân đê, hàng cây ngập mặn giúp giảm sóng; khung nhỏ góc cảnh là ven sông/kênh để so sánh, nơi dòng chảy khoét chân bờ thành hàm ếch. Đây không phải một bờ vừa sông vừa biển, không phải toàn tỉnh đều có bờ biển hay cùng một cơ chế; đê phía trong bảo vệ ruộng và nhà dân. Cao độ triều là độ cao của bãi so với mực nước triều lên xuống.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định, tách hai bối cảnh để so sánh: cảnh chính ven biển phía Kiên Giang cũ (sóng/triều, rừng ngập mặn), khung nhỏ ven sông/kênh (hàm ếch do dòng chảy) để so sánh — không phải một bờ vừa sông vừa biển.',
    hotspots: [
      { id: 'ham-ech-bo-song', x: 42, y: 82, label: 'Chân bờ bị khoét thành hàm ếch', isSignal: true, explain: '[Ven sông] Dòng chảy sông/kênh khoét chân bờ thành hàm ếch; phần đất phía trên mất chỗ đỡ và dễ sụp từng mảng. Đây là cơ chế ven sông, khác sóng/triều ở cảnh ven biển.' },
      { id: 'song-danh-chan-de', x: 65, y: 88, label: 'Sóng đánh lộ đất ở chân đê', isSignal: true, explain: '[Ven biển] Sóng và triều bào mòn chân đê biển phía Kiên Giang cũ; đê lộ đất là dấu hiệu lớp bảo vệ phía ngoài đã mỏng.' },
      { id: 'khoang-trong-rung', x: 70, y: 60, label: 'Khoảng trống trong hàng cây ven bờ', isSignal: true, explain: '[Ven biển] Chỗ trống trong hàng cây ngập mặn là nơi sóng biển đi thẳng vào chân đê mà không bị giảm lực.' },
      { id: 'thuyen-ra-khoi', x: 88, y: 58, label: 'Thuyền đang ra khơi buổi sáng', isSignal: false, explain: '[Ven biển] Thuyền ra khơi là sinh hoạt thường ngày, không cho biết bờ biển đang xói nhanh hay chậm.' },
      { id: 'co-bien', x: 38, y: 60, label: 'Đàn cò bay trên bãi bồi', isSignal: false, explain: '[Ven biển] Cò bay trên bãi bồi ven biển không phải dấu hiệu trực tiếp của xói lở.' },
      { id: 'nha-dan-trong-de', x: 19, y: 60, label: 'Nhà dân phía trong đê còn nguyên vẹn', isSignal: false, explain: '[Ven biển] Nhà phía trong đê biển còn nguyên vẹn hôm nay không cho biết chân đê phía ngoài đang bị sóng bào mòn.' },
    ],
    predict: {
      prompt: 'Nếu khoảng trống trong hàng cây ngập mặn cứ để nguyên qua mùa sóng, đoạn bờ sau khoảng trống sẽ thế nào?',
      options: [
        { id: 'giu-nguyen', label: 'Có thể giữ nguyên vì hai bên đã có cây che, khoảng trống không ảnh hưởng', icon: '🌳' },
        { id: 'xoi-nhanh-hon', label: 'Xói nhanh hơn vì sóng đi thẳng qua khoảng trống vào chân bờ', icon: '🌊' },
        { id: 'boi-them', label: 'Bồi thêm đất nhanh hơn các đoạn khác vì sóng mang phù sa vào', icon: '🏖️' },
      ],
      correctOptionId: 'xoi-nhanh-hon',
      why: 'Hàng cây giảm lực sóng. Khoảng trống để sóng đánh thẳng vào chân bờ, nên đoạn đó xói nhanh hơn đoạn có cây che.',
    },
    mechanic: {
      kind: 'placement',
      mode: 'placement',
      prompt: 'Cảnh chính ven biển Kiên Giang cũ (cây ngập mặn) và khung nhỏ ven sông/kênh để so sánh (cây bản địa chịu ngập). Em có 3 cụm cây mô phỏng, hãy chọn 3 vị trí trồng.',
      hint: 'Nghĩ xem cây non cần mặt đất thế nào và nước triều ra vào ra sao để bén rễ được.',
      maxPlacements: 3,
      placements: [
        { id: 'bai-boi-on-dinh-truoc-de', label: 'Bãi bồi trước đê, đúng cao độ triều', icon: '🌊', x: 66, y: 64, quality: 0.95, consequence: 'Bãi bồi ổn định, đúng cao độ triều giúp cây ngập mặn bén rễ; khi cây lớn, cụm cây có thể giảm lực sóng trước khi chạm chân đê, nhưng cần thời gian và không thay thế được kè khi chân bờ đã khoét sâu.', sceneLevel: 0.1 },
        { id: 'khuc-quanh-bo-song', label: 'Mặt bờ khúc quanh sông, đất còn chắc', icon: '🏞️', x: 26, y: 58, quality: 0.85, consequence: 'Rễ cây có thể giữ đất mặt bờ ở khúc quanh trong mô phỏng; cây trên mặt bờ không ngăn được dòng chảy khoét chân bờ thành hàm ếch, phần đó cần biện pháp kỹ thuật của cơ quan chuyên môn.', sceneLevel: 0.16 },
        { id: 'khoang-trong-hang-cay', label: 'Khoảng trống giữa hàng cây trên bãi bồi', icon: '🌱', x: 70, y: 74, quality: 0.88, consequence: 'Khoảng trống trên bãi bồi ổn định được lấp dần khi cây bén rễ, sóng có thể giảm lực trước khi vào bờ trong mô phỏng.', sceneLevel: 0.22 },
        { id: 'sau-de', label: 'Phía trong đê, ngoài thân đê, cạnh đường đi', icon: '🛣️', x: 7, y: 88, quality: 0.5, consequence: 'Cây phía trong đê ít được nước triều tưới, lại không giảm được sóng đánh vào chân đê.', sceneLevel: 0.5 },
        { id: 'nuoc-sau-xa-bo', label: 'Vùng nước sâu xa bờ', icon: '⚓', x: 90, y: 84, quality: 0.15, consequence: 'Cây non ngập sâu, sóng cuốn bật gốc trước khi kịp bén rễ.', sceneLevel: 0.88 },
        { id: 'song-manh-bai-chua-on-dinh', label: 'Nơi sóng đánh mạnh nhất, bãi chưa ổn định', icon: '🌊', x: 62, y: 92, quality: 0.2, consequence: 'Sóng mạnh nhất và bãi chưa ổn định cuốn cây non trước khi kịp bén rễ; đây không phải vị trí tối ưu dù sóng tác động mạnh nhất ở đó.', sceneLevel: 0.82 },
      ],
      consequenceGood: 'Trong mô phỏng, cụm cây ven biển ở bãi bồi ổn định, đúng cao độ triều và cụm cây ven sông trên mặt bờ ổn định có thể bén rễ, giúp bờ giữ đất tốt hơn qua mùa sóng; ngoài đời cây cần thời gian, loài phù hợp và vẫn cần kiểm tra chân bờ.',
      consequenceMid: 'Một phần bờ được che nhưng vẫn còn đoạn trống cho sóng đánh thẳng vào chân đê.',
      consequenceBad: 'Cây trồng nơi sóng mạnh nhất trên bãi chưa ổn định, nước quá sâu hoặc không có nước triều đều khó bén rễ; chân đê và khúc quanh tiếp tục bị bào mòn trong mô phỏng.',
    },
    explain: {
      objectiveCauses: [
        'Hai cơ chế khác nhau: trong khung nhỏ ven sông/kênh để so sánh, dòng chảy khoét chân bờ thành hàm ếch; ở cảnh chính ven biển, sóng và triều bào mòn chân đê. Đất phù sa và đất mềm ven biển đều dễ bị cuốn mất dần.',
        'Phù sa bồi đắp giảm có thể làm bờ thiếu trầm tích để bù phần đã xói; phía biển còn có sóng theo mùa, dòng ven bờ và triều đưa trầm tích đi nơi khác.',
        'Nước biển dâng theo thời gian làm sóng đánh cao và sâu hơn vào bờ.',
      ],
      subjectiveCauses: [
        'Chặt phá rừng ngập mặn và cây ven bờ gỡ bỏ lớp giảm sóng tự nhiên.',
        'Xây dựng, nuôi trồng lấn ra mép bờ và khai thác cát có thể làm tăng mức phơi nhiễm và xói lở.',
        'Đê, kè cứng ở một đoạn có thể chuyển xói sang đoạn bên cạnh nếu không tính kỹ.',
      ],
      safetyActions: [
        'Không đứng sát mép bờ đang nứt; báo người lớn hoặc chính quyền khi thấy nứt mới.',
        'Tham gia trồng và chăm cây ngập mặn theo hướng dẫn, đúng vị trí được chỉ định.',
        'Không chặt cây phòng hộ, không xả rác vào rừng ngập mặn.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: vị trí trồng và hiệu quả giữ bờ đều dựng sẵn, cây thật cần thời gian bén rễ và loài cây phù hợp. Ngoài đời, việc trồng rừng phòng hộ theo hướng dẫn của cơ quan chuyên môn địa phương.',
    },
    actionMission: {
      prompt: 'Trường tổ chức trồng cây ven bờ cùng thầy cô. Việc nào em làm được?',
      options: [
        { id: 'trong-sat-mep-nut', label: 'Cùng thầy cô trồng cây sát mép bờ đang nứt cho gần nước', icon: '🌱' },
        { id: 'trong-theo-huong-dan', label: 'Trồng, chăm cây ở vị trí thầy cô chỉ định trong vùng được phép', icon: '🧤' },
        { id: 'chat-cay-lay-dat', label: 'Chặt bớt cây cũ lấy chỗ trồng cây mới cho hàng cây đều và đẹp', icon: '🪓' },
      ],
      correctOptionId: 'trong-theo-huong-dan',
      why: 'Trồng đúng vị trí được chỉ định giúp cây sống và che bờ, còn em tránh xa mép bờ đang nứt.',
    },
    badgeTitle: 'Người trồng lá chắn xanh',
    sources: [chuaKiemChung('An Giang hợp nhất có sạt lở ven sông/kênh và xói lở ven biển phía Kiên Giang cũ; rừng ngập mặn giúp giảm sóng, không bảo đảm hết xói lở.')],
  },
  {
    id: 'ag-sut-lun',
    provinceId: 'an-giang',
    provinceName: 'An Giang',
    hazard: 'subsidence',
    title: 'Mặt đất đang hạ',
    lessonTitle: 'Sụt lún',
    difficulty: 3,
    durationMin: 5,
    learningObjectives: [
      'Giải thích mặt đất hạ dần làm nhà, đê, đường thấp tương đối so với mực nước.',
      'Cân bằng bơm nước ngầm, trữ nước mưa/nước mặt thay cho bơm và tải trọng xây dựng trong mô phỏng; phân biệt trữ nước trên mặt đất với bổ cập tầng nước ngầm.',
      'Nhận diện dấu hiệu nứt, lún cần báo người lớn.',
    ],
    intro:
      'Bối cảnh bài là một số khu nền yếu ven biển phía Kiên Giang cũ và ven sông/kênh của An Giang, không phải toàn tỉnh cùng lún một cách. Khu dân cư trông vẫn yên bình, nhưng vài vết nứt mới xuất hiện trên tường và mặt đê; thay đổi diễn ra chậm, khó thấy trong một ngày. Bài phân biệt lún khu vực chậm với sụt cục bộ và sạt bờ.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'nut-tuong', x: 35, y: 53, label: 'Vết nứt mới chạy trên tường nhà', isSignal: true, explain: 'Vết nứt mới có thể do nền lún không đều; cần người lớn và cơ quan chuyên môn kiểm tra, chưa kết luận ngay nguyên nhân.' },
      { id: 'duong-lun-dong-nuoc', x: 45, y: 65, label: 'Mặt đường lún trũng, đọng nước sau mưa', isSignal: true, explain: 'Chỗ trũng đọng nước cho thấy mặt đường đã hạ thấp không đều so với xung quanh.' },
      { id: 'cua-ket', x: 18, y: 54, label: 'Cửa cổng bỗng kẹt, không đóng khít', isSignal: true, explain: 'Cửa kẹt bất thường có thể do khung nhà, cổng bị xô lệch khi nền dịch chuyển.' },
      { id: 'hoa-truoc-san', x: 8, y: 76, label: 'Chậu hoa nở trước sân', isSignal: false, explain: 'Hoa nở trước sân không cho biết nền đất đang hạ hay đứng yên.' },
      { id: 'may-bay', x: 88, y: 20, label: 'Máy bay bay qua trên trời', isSignal: false, explain: 'Máy bay trên trời không liên quan tới chuyển động của mặt đất.' },
      { id: 'cho-ngu', x: 26, y: 72, label: 'Chú chó ngủ dưới gốc cây', isSignal: false, explain: 'Chó ngủ là cảnh thường ngày, không phải dấu hiệu của sụt lún.' },
    ],
    predict: {
      prompt: 'Nếu khu dân cư tiếp tục bơm nước ngầm mạnh trong nhiều năm mô phỏng, mặt đất sẽ thế nào?',
      options: [
        { id: 'cao-len', label: 'Có thể cao lên vì đất khô và nhẹ hơn khi nước ngầm được rút bớt đi', icon: '⬆️' },
        { id: 'ha-dan', label: 'Hạ dần vì lớp đất sét nén lại khi nước ngầm bị rút đi', icon: '⬇️' },
        { id: 'khong-doi', label: 'Không đổi vì nước ngầm ở sâu dưới đất, không liên quan mặt đất', icon: '➖' },
      ],
      correctOptionId: 'ha-dan',
      why: 'Rút nước ngầm kéo dài làm áp lực nước trong lỗ rỗng giảm, các lớp đất sét nén chặt lại và mặt đất hạ dần. Quá trình chậm nhưng tích lũy qua nhiều năm; giảm hoặc ngừng bơm giúp chậm hạ thêm, không làm mặt đất nâng lại như cũ.',
    },
    mechanic: {
      kind: 'balance',
      mode: 'sliders',
      prompt: 'Kéo ba thanh để cân bằng sinh hoạt của khu dân cư qua các năm mô phỏng.',
      hint: 'Hãy xét cả ba thanh cùng lúc và nhớ nhu cầu nước dùng hằng ngày. Trữ nước trên mặt đất khác với bổ cập tầng nước ngầm sâu, vốn chậm và khó.',
      sliders: [
        { id: 'bom-nuoc-ngam', label: 'Mức bơm nước ngầm cho sinh hoạt và sản xuất', icon: '🚰', min: 0, max: 100, step: 5, unit: 'mức mô phỏng', initial: 85, lowLabel: 'Bơm ít', highLabel: 'Bơm mạnh' },
        { id: 'tru-nuoc-mat-thay-bom', label: 'Mức trữ nước mưa, nước mặt thay cho bơm ngầm', icon: '🌧️', min: 0, max: 100, step: 5, unit: 'mức mô phỏng', initial: 15, lowLabel: 'Ít trữ nước thay bơm', highLabel: 'Trữ nhiều nước thay bơm' },
        { id: 'tai-trong', label: 'Tải trọng xây dựng trên nền đất yếu', icon: '🏗️', min: 0, max: 100, step: 5, unit: 'mức mô phỏng', initial: 80, lowLabel: 'Công trình nhẹ', highLabel: 'Công trình nặng' },
      ],
      idealRanges: { 'bom-nuoc-ngam': [20, 45], 'tru-nuoc-mat-thay-bom': [55, 100], 'tai-trong': [0, 45] },
      consequenceGood: 'Trong mô phỏng, giảm bơm và trữ nước mưa, nước mặt thay cho bơm có thể làm tốc độ hạ chậm lại, nước sinh hoạt vẫn đủ hơn; mặt đất đã hạ thì không nâng lại như cũ, ngoài đời cần quan trắc dài hạn mới kết luận.',
      consequenceMid: 'Đất còn hạ thấy rõ qua các năm mô phỏng, vài vết nứt mở thêm, chỗ trũng ngập lâu hơn.',
      consequenceBad: 'Mặt đất hạ nhanh, đê thấp dần so với mực nước, nhà nứt và đường lún không đều.',
    },
    explain: {
      objectiveCauses: [
        'Trầm tích phù sa trẻ tự nén chặt theo thời gian, nền đất vốn yếu.',
        'Mực nước biển dâng và triều cao làm vùng đất thấp, đang hạ dần dễ ngập hơn.',
      ],
      subjectiveCauses: [
        'Bơm nước ngầm quá mức làm lớp đất sét nén lại, mặt đất hạ nhanh hơn.',
        'Xây dựng nặng trên nền yếu và san lấp làm tăng sức ép lên nền.',
        'Thiếu trữ nước mưa, nước mặt thay thế khiến nhu cầu bơm ngầm cao hơn; bổ cập tới tầng chứa nước ngầm sâu diễn ra chậm và khó, không đồng nhất với trữ nước trên mặt đất và không thay thế việc giảm bơm.',
      ],
      safetyActions: [
        'Báo người lớn khi thấy vết nứt, lún mới trên tường, đê hoặc mặt đường.',
        'Tiết kiệm nước; dùng nước mưa, nước mặt đã xử lý thay nước ngầm khi gia đình có điều kiện.',
        'Không tự đào giếng, bơm nước hay sửa kết cấu đang nứt.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: tốc độ hạ của mặt đất và các mức kéo đều dựng sẵn, không phải số đo tại địa phương. Thanh trữ nước chỉ xét nước mưa, nước mặt trên mặt đất thay cho bơm, không mô phỏng bổ cập tầng nước ngầm sâu. Ngoài đời, kết luận về sụt lún cần số liệu quan trắc của cơ quan chuyên môn.',
    },
    actionMission: {
      prompt: 'Ở nhà, việc nào em làm được cùng người lớn để giảm bơm nước ngầm?',
      options: [
        { id: 'tu-dao-gieng', label: 'Cùng người lớn đào thêm giếng cho nhiều nước, khỏi phụ thuộc nước mưa trữ', icon: '⛏️' },
        { id: 'tiet-kiem-nuoc', label: 'Sửa vòi rò, trữ nước mưa có nắp, dùng nước tiết kiệm', icon: '🪣' },
        { id: 'nang-nen-nha', label: 'Tự nâng nền nhà cao hơn nhà bên cạnh để khỏi bị ngập nước', icon: '🧱' },
      ],
      correctOptionId: 'tiet-kiem-nuoc',
      why: 'Dùng nước tiết kiệm và trữ nước mưa giảm nhu cầu bơm nước ngầm. Nâng nền riêng một nhà có thể đẩy nước sang nhà bên cạnh.',
    },
    badgeTitle: 'Người canh mặt đất',
    sources: [chuaKiemChung('Một số khu nền yếu ven biển phía Kiên Giang cũ/ven sông-kênh có bằng chứng lún liên quan nén trầm tích và bơm nước ngầm; không gán tốc độ lún toàn đồng bằng cho từng nhà hay toàn tỉnh.')],
  },
  {
    id: 'ag-han-man',
    provinceId: 'an-giang',
    provinceName: 'An Giang',
    hazard: 'drought-salinity',
    title: 'Chum nước mùa khô',
    lessonTitle: 'Hạn hán, xâm nhập mặn và thiếu nước ngọt mùa khô',
    difficulty: 2,
    durationMin: 4,
    learningObjectives: [
      'Giải thích chuỗi mùa khô: ít mưa, nước sông thấp, mặn lấn, thiếu nước ngọt.',
      'Phân bổ nước ngọt giới hạn cho uống, lúa và tôm, ưu tiên nước uống.',
      'Chọn cách trữ và tiết kiệm nước đúng cách cùng người lớn.',
    ],
    intro:
      'Bối cảnh bài là xóm ven kênh, cửa sông phía Kiên Giang cũ của An Giang, nơi nhiều nước nhưng nước có thể mặn; vùng núi/vùng cao phía An Giang cũ lại thiếu mưa, trữ nước và hạ tầng theo cách khác. Mùa khô đã vào giữa chặng, chum và bể trữ nước ngọt còn một lượng giới hạn, trong khi ruộng lúa và ao tôm đều đang cần nước.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'chum-can', x: 51, y: 88, label: 'Chum trữ nước ngọt cạn dần', isSignal: true, explain: 'Chum cạn cho thấy lượng nước ngọt dự phòng cho sinh hoạt đang ít đi từng ngày.' },
      { id: 'lua-cuon-la', x: 18, y: 68, label: 'Lá lúa cuốn lại, cháy mép', isSignal: true, explain: 'Lúa cuốn lá và cháy mép khi thiếu nước ngọt hoặc nước tưới bị mặn.' },
      { id: 'dat-nut-kho', x: 86, y: 84, label: 'Đất ven kênh nứt khô, mực nước kênh thấp', isSignal: true, explain: 'Đất nứt và kênh cạn cho thấy mùa khô đang thiếu nước mặt nghiêm trọng.' },
      { id: 'dieu-giay', x: 20, y: 52, label: 'Diều giấy bay trên đồng', isSignal: false, explain: 'Diều bay là trò chơi thường ngày, không đo được lượng nước còn lại.' },
      { id: 'ga-boi-dat', x: 66, y: 78, label: 'Đàn gà bới đất trong sân', isSignal: false, explain: 'Gà bới đất không phải dấu hiệu của hạn mặn.' },
      { id: 'nang-chieu', x: 90, y: 52, label: 'Nắng chiều vàng trên mái nhà', isSignal: false, explain: 'Nắng chiều đẹp không cho biết nước trong kênh đang ngọt hay mặn.' },
    ],
    predict: {
      prompt: 'Quanh xóm vẫn còn nước kênh nhưng nước đã mặn. Lượng nước dùng được cho uống và tưới lúa sẽ thế nào?',
      options: [
        { id: 'du-dung', label: 'Vẫn có thể đủ vì kênh còn đầy nước, cứ lấy nước kênh dùng như thường', icon: '🏞️' },
        { id: 'giam-manh', label: 'Giảm mạnh vì nước mặn không dùng được cho uống và tưới lúa', icon: '🧂' },
        { id: 'tang-len', label: 'Tăng lên vì nước mặn đậm đặc hơn nên dùng được lâu hơn nước ngọt', icon: '⬆️' },
      ],
      correctOptionId: 'giam-manh',
      why: 'Có nước kênh không đồng nghĩa có nước ngọt. Khi mặn lấn, lượng nước dùng được cho uống và tưới lúa giảm mạnh.',
    },
    mechanic: {
      kind: 'weekly-allocation',
      mode: 'allocation',
      prompt: 'Tuần này xóm có 20 phần nước ngọt mô phỏng. Hãy chia cho uống, lúa và tôm.',
      hint: 'Hãy cân nhắc nhu cầu của cả ba nhóm trong lượng nước ngọt giới hạn của tuần này.',
      budget: 20,
      allocations: [
        { id: 'nuoc-uong', label: 'Nước uống và sinh hoạt', icon: '🥤', min: 0, max: 12, initial: 3 },
        { id: 'lua', label: 'Nước cho ruộng lúa', icon: '🌾', min: 0, max: 14, initial: 10 },
        { id: 'tom', label: 'Nước ngọt bổ sung cho ao tôm', icon: '🦐', min: 0, max: 10, initial: 7 },
      ],
      idealAllocations: { 'nuoc-uong': 7, lua: 8, tom: 5 },
      consequenceGood: 'Trong mô phỏng, ưu tiên đủ nước uống cả tuần trước, lúa giữ được sức, ao tôm ổn định với lượng nước ngọt vừa phải; ngoài đời nhu cầu thật theo loài, giai đoạn và hướng dẫn khuyến nông.',
      consequenceMid: 'Một nhu cầu bị hụt: hoặc sinh hoạt phải chắt chiu, hoặc lúa vàng lá, hoặc tôm chậm lớn.',
      consequenceBad: 'Một nhu cầu bị thiếu hụt rõ trong mô phỏng vì lượng nước ngọt giới hạn đã dồn lệch sang nhu cầu khác hoặc bị bỏ trắng.',
    },
    explain: {
      objectiveCauses: [
        'Mùa khô ít mưa, nước thượng nguồn về ít, nắng nóng làm bốc hơi mạnh.',
        'Triều đẩy nước mặn vào kênh khi nước ngọt yếu, làm nước dùng được giảm thêm.',
        'Khí hậu biến đổi có thể làm mùa khô nóng và thất thường hơn.',
        'Cần tách hạn khí tượng (ít mưa), hạn nông nghiệp (đất/cây thiếu ẩm), hạn thủy văn (sông/kênh thấp) và thiếu nước do chất lượng mặn, hạ tầng hay phân bổ.',
      ],
      subjectiveCauses: [
        'Trữ nước mưa, nước ngọt chưa đủ và dùng nước lãng phí làm thiếu hụt nặng thêm.',
        'Sản xuất cần nhiều nước ngọt đúng đỉnh mặn khiến nhu cầu vượt lượng trữ.',
        'Lấy nước không theo thông báo độ mặn có thể đưa nước mặn vào ruộng, ao.',
      ],
      safetyActions: [
        'Ưu tiên nước uống đã xử lý; không uống nước kênh chưa xử lý và không dùng một ngưỡng mặn chung để kết luận nước an toàn cho uống hay tưới.',
        'Tiết kiệm nước, sửa rò rỉ, trữ nước mưa có nắp đậy cùng người lớn.',
        'Lấy nước theo thông báo độ mặn của địa phương; chọn thời vụ theo hướng dẫn khuyến nông.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: phần nước và nhu cầu của lúa, tôm đều dựng sẵn, không phải định mức thật. Ngoài đời hãy theo thông báo của địa phương và hướng dẫn khuyến nông.',
    },
    actionMission: {
      prompt: 'Ở nhà trong mùa khô, việc nào em làm được cùng người lớn?',
      options: [
        { id: 'tru-nuoc-khong-nap', label: 'Trữ nước mưa trong thùng mở nắp cho dễ múc, để ngoài sân cho tiện', icon: '🪣' },
        { id: 'kiem-tra-ro-ri', label: 'Cùng người lớn kiểm tra vòi rò, đậy kín bể trữ, dùng tiết kiệm', icon: '🔧' },
        { id: 'uong-nuoc-kenh', label: 'Uống nước kênh khi khát vì nước trông trong và không có mùi lạ', icon: '🥤' },
      ],
      correctOptionId: 'kiem-tra-ro-ri',
      why: 'Sửa rò rỉ và đậy kín bể trữ giữ nước sạch hơn, tránh muỗi và bụi bẩn; nước mưa trữ chưa xử lý không uống trực tiếp. Nước kênh trông trong vẫn có thể mặn hoặc bẩn.',
    },
    badgeTitle: 'Người giữ chum nước ngọt',
    sources: [chuaKiemChung('Hạn, mặn và thiếu nước ngọt mùa khô khác nhau giữa vùng núi/vùng cao phía An Giang cũ và ven biển/cửa sông phía Kiên Giang cũ; đóng cống/trữ nước có đánh đổi.')],
  },
  {
    id: 'ag-ngap-trieu-mua',
    provinceId: 'an-giang',
    provinceName: 'An Giang',
    hazard: 'tide-rain-flood',
    title: 'Hai nguồn nước gặp nhau',
    lessonTitle: 'Ngập úng khi mực nước sông cao gặp mưa lớn',
    difficulty: 3,
    durationMin: 5,
    learningObjectives: [
      'Giải thích ngập kép: mưa đổ xuống trong khi mực nước sông/kênh đang cao mùa nước lên, nước trong đồng thoát chậm.',
      'Điều tiết cống và bơm mô phỏng, nêu đánh đổi của mở và đóng cống.',
      'Nhận diện nguy cơ ẩn khi ngập: điện, hố ga, bờ bao nứt, nước bẩn.',
    ],
    intro:
      'Bối cảnh bài là khu dân cư ven sông/kênh thuộc tiểu vùng Tứ giác Long Xuyên của An Giang, nơi ngập gắn chủ yếu với mùa nước nổi, lũ thượng nguồn sông Tiền–Hậu và mưa tại chỗ; hạ lưu, ven biển phía Kiên Giang cũ có cơ chế triều khác hẳn. Mức ảnh hưởng triều ở nội đồng Tứ giác Long Xuyên cần kiểm chứng thủy văn địa phương, nên bài không gán cơ chế triều ven biển cho nội đồng. Chiều nay mực nước sông/kênh đang cao đúng lúc mưa lớn đổ xuống, nước trong đồng thoát chậm và gặp nước ngoài sông ở cửa cống. Bờ bao là bờ đất đắp quanh đồng để ngăn nước sông tràn vào.',
    watchFor: 'Quan sát toàn cảnh trước khi quyết định: mặt đất, nước, cây cối, nhà cửa và sinh hoạt thường ngày.',
    hotspots: [
      { id: 'nuoc-sat-meo-bo-bao', x: 34, y: 56, label: 'Nước sông cao sát mép bờ bao', isSignal: true, explain: 'Mực nước sông/kênh đang cao mùa nước lên, sát mép bờ bao, khiến nước mưa trong đồng thoát chậm; mức ảnh hưởng triều tại tiểu vùng này cần kiểm chứng thủy văn địa phương.' },
      { id: 'cong-khong-thoat', x: 50, y: 79, label: 'Cống không thoát, nước trào ngược', isSignal: true, explain: 'Khi nước ngoài sông cao hơn trong đồng, mở cống có thể đón nước sông vào thay vì xả ra.' },
      { id: 'bo-bao-ri-nuoc', x: 44, y: 64, label: 'Bờ bao rỉ nước qua vết nứt nhỏ', isSignal: true, explain: 'Bờ bao rỉ nước cho thấy chênh lệch mực nước hai phía đang ép lên thân bờ; cần báo người lớn ngay.' },
      { id: 'den-long', x: 92, y: 58, label: 'Đèn lồng treo trước hiên nhà', isSignal: false, explain: 'Đèn lồng trước hiên không cho biết mực nước sông đang lên hay xuống.' },
      { id: 'meo-nam-hien', x: 84, y: 74, label: 'Mèo nằm ngủ trên hiên', isSignal: false, explain: 'Mèo ngủ trên hiên là cảnh thường ngày, không phải dấu hiệu của ngập kép.' },
      { id: 'xe-may-dung', x: 68, y: 62, label: 'Xe máy dựng trong sân khô', isSignal: false, explain: 'Sân còn khô lúc này không bảo đảm nước không dâng khi mực nước ngoài sông còn cao và mưa tiếp tục.' },
    ],
    predict: {
      prompt: 'Mưa vừa ngớt nhưng mực nước sông/kênh vẫn đang cao. Nước trong khu dân cư sẽ thế nào?',
      options: [
        { id: 'rut-ngay', label: 'Có thể rút ngay vì mưa đã ngớt, nước trong đồng sẽ tự chảy ra sông', icon: '☀️' },
        { id: 'dang-them', label: 'Vẫn có thể dâng thêm vì nước ngoài sông cao, nước trong đồng thoát chậm', icon: '🌊' },
        { id: 'khong-doi', label: 'Đứng nguyên vì hai nguồn nước cân bằng nhau, không bên nào dâng', icon: '➖' },
      ],
      correctOptionId: 'dang-them',
      why: 'Ngớt mưa chưa đủ để nước rút. Khi mực nước ngoài sông/kênh còn cao mùa nước lên, nước trong đồng thoát chậm và vẫn có thể dâng thêm trong mô phỏng.',
    },
    mechanic: {
      kind: 'dual-control',
      mode: 'sliders',
      prompt: 'Kéo hai thanh để điều tiết cống và bơm mô phỏng trong buổi chiều mực nước sông cao, mưa lớn.',
      hint: 'Hãy xét cả hai thanh cùng lúc: độ mở cống khi nước ngoài sông đang cao và mức bơm xả trong đồng tác động qua lại thế nào?',
      sliders: [
        { id: 'do-mo-cong-trieu', label: 'Độ mở cửa cống lúc nước ngoài sông đang cao', icon: '🚪', min: 0, max: 100, step: 5, unit: '% mô phỏng', initial: 90, lowLabel: 'Khép gần kín', highLabel: 'Mở rộng' },
        { id: 'muc-bom', label: 'Mức bơm xả nước trong đồng', icon: '⚙️', min: 0, max: 100, step: 5, unit: 'mức mô phỏng', initial: 20, lowLabel: 'Bơm yếu', highLabel: 'Bơm mạnh' },
      ],
      idealRanges: { 'do-mo-cong-trieu': [0, 30], 'muc-bom': [55, 85] },
      consequenceGood: 'Trong mô phỏng, cống khép gần kín có thể hạn chế nước ngoài sông tràn vào, bơm xả bớt nước mưa trong đồng; khu dân cư có thể chỉ đọng nước thấp và rút dần khi mực nước ngoài sông hạ.',
      consequenceMid: 'Nước ngập sâu hơn ở khu trũng nhưng chưa tràn bờ bao; việc đi lại phải chờ và đổi tuyến cao.',
      consequenceBad: 'Cống mở rộng đón nước sông vào cùng lúc mưa lớn, bơm quá yếu không xả kịp hoặc bơm quá mạnh dồn nước xuống khu thấp phía dưới; nước ngập sâu, bờ bao chịu ép mạnh.',
    },
    explain: {
      objectiveCauses: [
        'Mực nước sông/kênh cao trong mùa nước lên, lũ thượng nguồn sông Tiền–Hậu gặp mưa cực đoan làm nước mưa trong đồng thoát chậm; mức ảnh hưởng triều ở nội đồng Tứ giác Long Xuyên cần kiểm chứng thủy văn địa phương, khác cơ chế triều ở hạ lưu ven biển.',
        'Địa hình thấp, trũng làm vùng ngập sâu và lâu hơn; nơi nền hạ thấp theo quan trắc địa phương (nếu có) càng dễ đọng nước, không suy cơ chế lún ven biển cho nội đồng.',
        'Nước biển dâng theo thời gian có thể làm mực nước ở hạ lưu ven biển cao hơn; ảnh hưởng lan tới nội đồng Tứ giác Long Xuyên tới đâu cần kiểm chứng thủy văn địa phương, không suy trực tiếp.',
        'Mưa trùng lúc mực nước ngoài sông cao làm thoát chậm, nhưng độ sâu không cộng tuyến tính đơn giản; phân loại mưa lớn theo lượng mưa không phải ngưỡng ngập, và lũ mùa vụ có kiểm soát khác ngập đô thị gây hại.',
      ],
      subjectiveCauses: [
        'Cống, bơm vận hành không kịp tổ hợp mực nước ngoài sông cao và mưa khiến ngập kéo dài.',
        'Rác tắc kênh, cống và san lấp vùng trữ nước tự nhiên làm giảm đường thoát.',
        'Bờ bao yếu, thiếu bảo trì dễ rỉ nước khi chênh lệch mực nước hai phía lớn.',
      ],
      safetyActions: [
        'Theo dõi thông báo mực nước, mưa của địa phương và nhà trường.',
        'Không qua đoạn ngập khi nước đang chảy hoặc đang dâng, kể cả khi tưởng đã biết độ sâu — biết độ sâu không phải điều kiện an toàn, vì sức chảy, hố ga bị nước che và điện rò mới là nguy hiểm. Chỉ đi trục đường cao khi người lớn xác nhận tuyến còn khô, không có nước chảy; chờ nơi khô ráo cùng nhóm, gọi người lớn; chỉ đi lại khi nước đã rút và người lớn/chính quyền xác nhận tuyến.',
        'Không tự vận hành cống, bơm thật; thấy bờ bao rỉ nước thì tránh xa và báo người lớn.',
      ],
      simulationLimit:
        'Đây là mô phỏng học tập: mức mở cống, mức bơm và mực nước ngoài sông đều dựng sẵn để minh họa nguyên lý đánh đổi, không phải quy trình vận hành thật và không khẳng định mức ảnh hưởng triều tại Tứ giác Long Xuyên. Ngoài đời hãy theo thông báo của chính quyền địa phương.',
    },
    actionMission: {
      prompt: 'Trước mùa mưa, việc nào em làm được cùng người lớn ở nhà hoặc ở trường?',
      options: [
        { id: 'don-rac-kenh', label: 'Cùng người lớn dọn rác quanh rãnh thoát và miệng cống gần nhà', icon: '🧹' },
        { id: 'xuong-bo-bao', label: 'Cùng người lớn xuống bờ bao đang rỉ nước xem cho rõ rồi mới về', icon: '👣' },
        { id: 'tu-van-hanh-bom', label: 'Tự vận hành máy bơm của xóm khi nước dâng để xả nước nhanh', icon: '⚙️' },
      ],
      correctOptionId: 'don-rac-kenh',
      why: 'Rãnh và miệng cống thông thoáng giúp nước mưa thoát nhanh hơn. Chỉ dọn khi trời khô, cùng người lớn, không mở nắp cống, không thò tay vào cống, tránh xa thiết bị điện và rửa tay sạch sau khi làm. Vận hành cống, bơm và kiểm tra bờ bao là việc của người lớn và cơ quan chức năng.',
    },
    badgeTitle: 'Người điều tiết hai nguồn nước',
    sources: [chuaKiemChung('Ở tiểu vùng ven sông/kênh Tứ giác Long Xuyên, ngập có thể nặng hơn khi mực nước sông/kênh cao mùa nước lên, lũ thượng nguồn gặp mưa lớn và nước trong đồng thoát chậm; mức ảnh hưởng triều tại đây cần kiểm chứng thủy văn địa phương, không gán cơ chế triều ven biển cho nội đồng và không suy cho toàn tỉnh An Giang.')],
  },
];

export function lessonsByProvince(provinceId: OpenProvinceId): GameLesson[] {
  return GAME_LESSONS.filter((lesson) => lesson.provinceId === provinceId);
}

export function lessonById(id: string): GameLesson | undefined {
  return GAME_LESSONS.find((lesson) => lesson.id === id);
}
