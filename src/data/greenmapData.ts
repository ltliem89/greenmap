import type {
  EducationalAssignment,
  GreenMapDataset,
  HazardZone,
  LatLngTuple,
  OpenProvinceId,
  Province,
  RiskZone,
  SafeLandmark,
} from '../types';

const SIM_SOURCE = 'MÔ PHỎNG/TỔNG HỢP — đội tự đặt để demo logic, chưa khóa nguồn chính thức';
const GENERATED_AT = '2026-12-23T00:00:00+07:00';
const VALID_UNTIL = '2026-12-31T23:59:59+07:00';

const FORBIDDEN_KEYS = ['student', 'home', 'schoolAddress', 'phone', 'cccd'];

export const GREENMAP_DATASET: GreenMapDataset = {
  datasetId: 'greenmap-sim-2026-12-23',
  datasetVersion: 'sim-1.0.0',
  isSimulation: true,
  label: 'MÔ PHỎNG/TỔNG HỢP — KHÔNG PHẢI BẢN ĐỒ NGUY CƠ THẬT',
  generatedAt: GENERATED_AT,
  provinces: [
    {
      id: 'lang-son',
      name: 'Lạng Sơn',
      status: 'open',
      regionLabel: 'Đông Bắc bộ',
      hazardSummary: 'Sạt lở định kỳ sườn dốc, trơn trượt vùng núi & băng giá Mẫu Sơn',
      center: [21.85, 106.76],
      bounds: [
        [21.15, 105.95],
        [22.5, 107.5],
      ],
      theme: {
        accent: '#c40000',
        soft: '#fff1f1',
        heroFill: '#ee2b2b',
        selFill: '#b30000',
      },
      localNote: 'Địa hình đồi núi dốc, đường đèo dễ sạt lở đất đá và trơn trượt khi mưa lớn hoặc sương muối mùa đông tại Mẫu Sơn.',
    },
    {
      id: 'an-giang',
      name: 'An Giang',
      status: 'open',
      regionLabel: 'Đồng bằng sông Cửu Long',
      hazardSummary: 'Sạt lở bờ sông định kỳ, sụt lún đê biển & đường kênh trơn trượt',
      center: [10.52, 105.12],
      bounds: [
        [9.95, 104.65],
        [11.0, 105.7],
      ],
      theme: {
        accent: '#7c3aed',
        soft: '#f3efff',
        heroFill: '#9333ea',
        selFill: '#6d28d9',
      },
      localNote: 'Nền phù sa trẻ bở rời dọc sông Tiền – sông Hậu dễ sạt lở cả mùa lũ lẫn mùa khô (Mỹ Hòa Hưng, đê biển Tây Vân Khánh).',
    },
    {
      id: 'can-tho',
      name: 'Cần Thơ',
      status: 'open',
      regionLabel: 'Đồng bằng sông Cửu Long',
      hazardSummary: 'Sạt lở bờ sông/đê bao định kỳ, triều cường ngập & trơn trượt',
      center: [10.03, 105.78],
      bounds: [
        [9.8, 105.45],
        [10.25, 106.1],
      ],
      theme: {
        accent: '#d95f00',
        soft: '#fff4e8',
        heroFill: '#ff7d00',
        selFill: '#d95f00',
      },
      localNote: 'Triều cường vượt báo động 3 kết hợp mưa lớn làm ngập đường đô thị, tăng nguy cơ sạt lở bờ bao như Cồn Sơn và Long Định.',
    },
    { id: 'ha-noi', name: 'Hà Nội', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'hai-phong', name: 'Hải Phòng', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'hue', name: 'Huế', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'da-nang', name: 'Đà Nẵng', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'tp-ho-chi-minh', name: 'TP. Hồ Chí Minh', status: 'locked', regionLabel: 'Nam bộ' },
    { id: 'tuyen-quang', name: 'Tuyên Quang', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'cao-bang', name: 'Cao Bằng', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'lai-chau', name: 'Lai Châu', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'dien-bien', name: 'Điện Biên', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'son-la', name: 'Sơn La', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'quang-ninh', name: 'Quảng Ninh', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'thanh-hoa', name: 'Thanh Hóa', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'nghe-an', name: 'Nghệ An', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'ha-tinh', name: 'Hà Tĩnh', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'lao-cai', name: 'Lào Cai', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'thai-nguyen', name: 'Thái Nguyên', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'phu-tho', name: 'Phú Thọ', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'bac-ninh', name: 'Bắc Ninh', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'hung-yen', name: 'Hưng Yên', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'ninh-binh', name: 'Ninh Bình', status: 'locked', regionLabel: 'Bắc bộ' },
    { id: 'quang-tri', name: 'Quảng Trị', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'quang-ngai', name: 'Quảng Ngãi', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'gia-lai', name: 'Gia Lai', status: 'locked', regionLabel: 'Tây Nguyên & Trung bộ' },
    { id: 'khanh-hoa', name: 'Khánh Hòa', status: 'locked', regionLabel: 'Trung bộ' },
    { id: 'lam-dong', name: 'Lâm Đồng', status: 'locked', regionLabel: 'Tây Nguyên & Trung bộ' },
    { id: 'dak-lak', name: 'Đắk Lắk', status: 'locked', regionLabel: 'Tây Nguyên & Trung bộ' },
    { id: 'dong-nai', name: 'Đồng Nai', status: 'locked', regionLabel: 'Nam bộ' },
    { id: 'tay-ninh', name: 'Tây Ninh', status: 'locked', regionLabel: 'Nam bộ' },
    { id: 'dong-thap', name: 'Đồng Tháp', status: 'locked', regionLabel: 'Đồng bằng sông Cửu Long' },
    { id: 'vinh-long', name: 'Vĩnh Long', status: 'locked', regionLabel: 'Đồng bằng sông Cửu Long' },
    { id: 'ca-mau', name: 'Cà Mau', status: 'locked', regionLabel: 'Đồng bằng sông Cửu Long' },
  ],
  riskZones: [
    {
      id: 'SIM-LS-01',
      provinceId: 'lang-son',
      name: 'Vùng sườn dốc sạt lở định kỳ A (MÔ PHỎNG)',
      type: 'landslide',
      geometry: { kind: 'circle', center: [21.95, 106.62], radiusM: 1200 },
      level: 2,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 800,
      isSimulation: true,
      description: 'Vòng tròn khu vực rộng minh họa sạt lở đất đá định kỳ mùa mưa tại sườn dốc/taluy đường núi Lạng Sơn. Chưa khảo sát, không khẳng định tọa độ sạt lở thật.',
      action: 'Mưa lớn hoặc nghiêng dốc: tránh chân taluy, dừng ở điểm trường/UBND trên cao và báo thầy cô, người lớn.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Tái diễn định kỳ vào mùa mưa bão (tháng 6–9) sau mưa lớn kéo dài.',
      slipRiskBase: 0.78,
      slipperyReason: 'Đất đá trên dốc no nước, bùn nhão và rêu bám mặt đường đèo.',
      assignmentId: 'assign-ls-01',
      safeBackupIds: ['safe-ls-1', 'safe-ls-2', 'safe-ls-3'],
    },
    {
      id: 'SIM-LS-02',
      provinceId: 'lang-son',
      name: 'Vùng ven suối & đường trơn trượt B (MÔ PHỎNG)',
      type: 'slippery',
      geometry: { kind: 'circle', center: [21.62, 107.02], radiusM: 900 },
      level: 1,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 700,
      isSimulation: true,
      description: 'Vòng tròn khu vực rộng minh họa đường trơn trượt ven suối, chân taluy và vùng lạnh cao có nguy cơ sương muối/băng giá như Mẫu Sơn.',
      action: 'Đi chậm, không lội qua cầu tràn khi nước dâng; tránh đoạn dốc trơn và chuyển sang tuyến đường tránh cao ráo.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: false,
      slipRiskBase: 0.85,
      slipperyReason: 'Mặt đường ẩm ướt, độ dốc lớn, dễ phủ băng mỏng khi rét hại ≤ 13°C.',
      safeBackupIds: ['safe-ls-2', 'safe-ls-3'],
    },
    {
      id: 'SIM-AG-01',
      provinceId: 'an-giang',
      name: 'Vùng sạt lở bờ sông định kỳ A (MÔ PHỎNG)',
      type: 'landslide',
      geometry: { kind: 'circle', center: [10.62, 105.05], radiusM: 1100 },
      level: 2,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 800,
      isSimulation: true,
      description: 'Minh họa khu vực bờ sông phù sa bở rời dễ sạt lở định kỳ (tương tự hiện tượng tại Mỹ Hòa Hưng và bờ kênh vùng đầu nguồn An Giang).',
      action: 'Rời xa mép bờ sông/kênh ngay khi thấy vết nứt mới; di chuyển vào đường nội đồng và điểm tập kết cao ráo.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Xảy ra định kỳ cả mùa nước nổi lẫn khi mực nước rút nhanh mùa khô.',
      slipRiskBase: 0.72,
      slipperyReason: 'Bờ đất phù sa thấm nước, rêu trơn sát mép kênh rạch sau mưa.',
      assignmentId: 'assign-ag-01',
      safeBackupIds: ['safe-ag-1', 'safe-ag-2', 'safe-ag-3'],
    },
    {
      id: 'SIM-AG-02',
      provinceId: 'an-giang',
      name: 'Vùng bờ kênh xói lở & trơn trượt B (MÔ PHỎNG)',
      type: 'slippery',
      geometry: { kind: 'circle', center: [10.38, 105.28], radiusM: 800 },
      level: 1,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 600,
      isSimulation: true,
      description: 'Minh họa đoạn bờ đê, bờ kênh có nền đất yếu trơn trượt và sụt lún theo đợt (tham khảo bối cảnh đê biển Tây Vân Khánh).',
      action: 'Không đứng tụ tập chụp ảnh, câu cá sát mép bờ; đi vào lối bê tông phía trong đê.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: false,
      slipRiskBase: 0.68,
      slipperyReason: 'Đất sét phù sa ướt trơn, mép bờ lún nứt cục bộ.',
      safeBackupIds: ['safe-ag-2', 'safe-ag-3'],
    },
    {
      id: 'SIM-CT-01',
      provinceId: 'can-tho',
      name: 'Vùng sạt lở bờ bao định kỳ A (MÔ PHỎNG)',
      type: 'landslide',
      geometry: { kind: 'circle', center: [10.045, 105.79], radiusM: 900 },
      level: 2,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 700,
      isSimulation: true,
      description: 'Minh họa đoạn bờ sông, bờ bao chịu áp lực triều cường và dòng chảy xiết dễ sạt lở định kỳ (tham khảo sự cố Cồn Sơn & Long Định ở Cần Thơ).',
      action: 'Tránh đường ven sông khi triều cường vượt báo động; di chuyển về điểm trường cao hoặc nhà văn hóa phường.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Tái diễn theo các đợt triều cường rằm/cuối tháng âm lịch và đầu mùa mưa (tháng 5–11).',
      slipRiskBase: 0.74,
      slipperyReason: 'Mặt đường ven sông ngập triều, bùn phù sa lắng lại gây trơn trượt.',
      assignmentId: 'assign-ct-01',
      safeBackupIds: ['safe-ct-1', 'safe-ct-2', 'safe-ct-3'],
    },
    {
      id: 'SIM-CT-02',
      provinceId: 'can-tho',
      name: 'Vùng trũng ngập & đường trơn trượt B (MÔ PHỎNG)',
      type: 'slippery',
      geometry: { kind: 'circle', center: [9.99, 105.72], radiusM: 700 },
      level: 1,
      source: SIM_SOURCE,
      sourceDate: GENERATED_AT,
      validUntil: VALID_UNTIL,
      uncertaintyM: 500,
      isSimulation: true,
      description: 'Minh họa vùng trũng thoát nước chậm dễ ngập mặt đường, che khuất ổ gà và gây trơn trượt khi mưa lớn trùng triều cường.',
      action: 'Mưa lớn: ưu tiên tuyến đường cao ráo, không chạy xe nhanh qua vũng nước ngập và tránh xa cột điện.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: false,
      slipRiskBase: 0.8,
      slipperyReason: 'Mặt đường ngập nước phủ rong rêu, tầm nhìn giảm khi mưa.',
      safeBackupIds: ['safe-ct-1', 'safe-ct-3'],
    },
  ],
};

export const OPEN_PROVINCES: Province[] = GREENMAP_DATASET.provinces.filter((p) => p.status === 'open');
export const LOCKED_PROVINCES: Province[] = GREENMAP_DATASET.provinces.filter((p) => p.status === 'locked');

export const PROVINCE_BY_ID: Record<string, Province> = Object.fromEntries(
  GREENMAP_DATASET.provinces.map((p) => [p.id, p])
);

export const OPEN_PROVINCE_IDS: OpenProvinceId[] = ['lang-son', 'an-giang', 'can-tho'];

export const RISK_TYPE_LABEL: Record<RiskZone['type'], string> = {
  landslide: 'Sạt lở',
  slippery: 'Trơn trượt',
  flood: 'Ngập lụt / triều cường',
  erosion: 'Xói / sạt bờ',
};

export const SAFE_LANDMARKS: SafeLandmark[] = [
  // Lạng Sơn
  {
    id: 'safe-ls-1',
    provinceId: 'lang-son',
    name: 'Điểm trường cao ráo (khu vực tham khảo)',
    type: 'school',
    coords: [21.972, 106.598],
    roleNote: 'Nền đất bằng phẳng, cách xa chân taluy, có sân tập kết rộng khi mưa lớn.',
    isReference: true,
  },
  {
    id: 'safe-ls-2',
    provinceId: 'lang-son',
    name: 'Nhà văn hóa & điểm tập kết an toàn xã',
    type: 'shelter',
    coords: [21.925, 106.642],
    roleNote: 'Nơi tránh trú tạm khi tuyến đường đèo bị sạt lở hoặc chia cắt.',
    isReference: true,
  },
  {
    id: 'safe-ls-3',
    provinceId: 'lang-son',
    name: 'Trạm y tế & tuyến đường tránh trên cao',
    type: 'medical',
    coords: [21.938, 106.585],
    roleNote: 'Hỗ trợ sơ cứu trượt ngã, trạm trực liên lạc với chính quyền địa phương.',
    isReference: true,
  },
  // An Giang
  {
    id: 'safe-ag-1',
    provinceId: 'an-giang',
    name: 'Điểm trường THCS khu dân cư vượt lũ (tham khảo)',
    type: 'school',
    coords: [10.642, 105.031],
    roleNote: 'Nền cao ráo trong đê, cách xa bờ sông sạt lở, có phòng trú tạm.',
    isReference: true,
  },
  {
    id: 'safe-ag-2',
    provinceId: 'an-giang',
    name: 'UBND xã & điểm chỉ huy phòng chống thiên tai',
    type: 'ubnd',
    coords: [10.601, 105.075],
    roleNote: 'Báo tin ngay khi phát hiện vết nứt bờ sông, sụt lún mặt đê.',
    isReference: true,
  },
  {
    id: 'safe-ag-3',
    provinceId: 'an-giang',
    name: 'Trạm y tế & tuyến đường nội đồng an toàn',
    type: 'medical',
    coords: [10.592, 105.025],
    roleNote: 'Tuyến dự phòng đi sâu vào đất liền, tránh mép kênh rạch trơn trượt.',
    isReference: true,
  },
  // Cần Thơ
  {
    id: 'safe-ct-1',
    provinceId: 'can-tho',
    name: 'Điểm trường nền cao (ngoài vùng ngập triều)',
    type: 'school',
    coords: [10.061, 105.768],
    roleNote: 'Sân trường cao hơn đỉnh triều báo động 3, thích hợp chờ nước rút.',
    isReference: true,
  },
  {
    id: 'safe-ct-2',
    provinceId: 'can-tho',
    name: 'Nhà văn hóa phường / điểm tránh ngập cộng đồng',
    type: 'shelter',
    coords: [10.025, 105.775],
    roleNote: 'Điểm liên lạc phụ huynh – nhà trường khi triều cường gây chia cắt.',
    isReference: true,
  },
  {
    id: 'safe-ct-3',
    provinceId: 'can-tho',
    name: 'Trạm y tế & trục đường cao tránh ngập',
    type: 'route',
    coords: [10.036, 105.752],
    roleNote: 'Lộ trình thay thế tuyến ven sông có nguy cơ sạt lở bờ bao.',
    isReference: true,
  },
];

export const LOCAL_ASSIGNMENTS: EducationalAssignment[] = [
  {
    id: 'assign-ls-01',
    provinceId: 'lang-son',
    zoneId: 'SIM-LS-01',
    title: 'Bài tập dự phòng: Ứng phó sạt lở đất định kỳ vùng núi Lạng Sơn',
    contextLocation: 'Sườn dốc, chân taluy đường núi & vùng cao Lạng Sơn (tham khảo dữ liệu bão số 4 & Mẫu Sơn)',
    summary: 'Học sinh luyện tập nhận diện dấu hiệu đất đá sắp sạt lở sau mưa lớn, cách giữ an toàn khi đường dốc trơn trượt và chọn đúng điểm tập kết dự phòng tại địa phương.',
    realEventNote: 'Theo dữ liệu GreenMap Lạng Sơn, mưa bão lớn (như đợt bão số 4 tháng 8/2026) gây sạt lở đường giao thông, ngập trên 3.000 nhà; mùa đông vùng cao Mẫu Sơn xuống 0°C có băng giá gây trơn trượt.',
    recurrenceSchedule: 'Định kỳ hằng năm: mùa mưa bão (tháng 6–9) và các đợt rét hại vùng cao.',
    recommendedBackupIds: ['safe-ls-1', 'safe-ls-2', 'safe-ls-3'],
    sourceNote: 'Xây dựng từ dữ liệu giáo dục trong tệp Bản đồ Việt Nam GreenMap.html.',
    questions: [
      {
        id: 'ls-q1',
        prompt: 'Trên đường đi học gặp mưa lớn kéo dài, em thấy nước chảy từ khe núi đột ngột đục ngầu và có sỏi nhỏ lăn xuống chân taluy. Em làm gì trước tiên?',
        options: [
          'Chạy thật nhanh qua ngay chân taluy để kịp giờ vào lớp.',
          'Dừng lại, lùi xa chân taluy/sườn dốc và quay về điểm trường cao ráo hoặc nhà văn hóa xã để chờ hướng dẫn.',
          'Đứng trú mưa ngay sát vách đá cho khỏi ướt.',
        ],
        correctIndex: 1,
        explanation: 'Nước khe núi đổi màu đục và đá lăn là dấu hiệu sạt lở đất sớm. Tuyệt đối không nấp sát vách đá hay băng qua chân taluy; hãy di chuyển đến địa điểm dự phòng nền bằng phẳng.',
        relatedLandmarkId: 'safe-ls-1',
      },
      {
        id: 'ls-q2',
        prompt: 'Khi bản đồ báo có mưa ở khu vực lân cận cách vài km và cảm biến điện thoại đo độ nghiêng dốc cao, phương án dự phòng nào an toàn nhất?',
        options: [
          'Chuyển sang tuyến đường tránh trên cao, đi chậm tránh đoạn đất bùn trơn trượt và báo trước cho gia đình.',
          'Cứ đi theo lối tắt ven suối vì ở chỗ mình chưa thấy mưa.',
          'Tắt hết định vị để tiết kiệm pin rồi đi một mình.',
        ],
        correctIndex: 0,
        explanation: 'Mưa ở thượng nguồn/khu vực lân cận có thể làm lũ quét và bùn trượt về suối chỉ sau ít phút. Đi tuyến đường tránh trên cao và giữ liên lạc là phương án dự phòng an toàn nhất.',
        relatedLandmarkId: 'safe-ls-3',
      },
      {
        id: 'ls-q3',
        prompt: 'Địa điểm lân cận nào ở địa phương nên được ghi vào "Sổ tay dự phòng" của lớp để sơ cứu nếu bạn bị trượt ngã trên đường dốc ướt?',
        options: [
          'Bãi đất trống ngay sát mép suối.',
          'Trạm y tế & nhà văn hóa xã trên khu đất cao.',
          'Chân cầu tràn bê tông.',
        ],
        correctIndex: 1,
        explanation: 'Trạm y tế và nhà văn hóa xã ở khu đất cao vừa đảm bảo tránh ngập/sạt lở vừa có lực lượng hỗ trợ sơ cứu kịp thời.',
        relatedLandmarkId: 'safe-ls-2',
      },
    ],
  },
  {
    id: 'assign-ag-01',
    provinceId: 'an-giang',
    zoneId: 'SIM-AG-01',
    title: 'Bài tập dự phòng: An toàn sạt lở bờ sông định kỳ tại An Giang',
    contextLocation: 'Ven sông Tiền – sông Hậu, bờ kênh rạch An Giang (tham khảo sự cố Mỹ Hòa Hưng & đê biển Tây Vân Khánh)',
    summary: 'Giúp học sinh hiểu vì sao bờ sông phù sa vẫn sạt lở ngay cả trong mùa khô, biết quan sát vết nứt mặt bờ và nắm rõ địa điểm dự phòng khi đi học ven sông.',
    realEventNote: 'Theo dữ liệu GreenMap An Giang, sạt lở nghiêm trọng xảy ra tại xã Mỹ Hòa Hưng (tháng 11/2025) và đoạn đê biển Tây qua xã Vân Khánh bị sụt lún 1,5 km.',
    recurrenceSchedule: 'Định kỳ cả mùa nước nổi (tháng 8–11) và thời điểm nước rút nhanh mùa khô.',
    recommendedBackupIds: ['safe-ag-1', 'safe-ag-2', 'safe-ag-3'],
    sourceNote: 'Xây dựng từ dữ liệu giáo dục trong tệp Bản đồ Việt Nam GreenMap.html.',
    questions: [
      {
        id: 'ag-q1',
        prompt: 'Khi đang đi bộ trên bờ kênh sau cơn mưa, em phát hiện vết nứt mới song song mép nước và cây cối ven bờ hơi nghiêng ra sông. Em nên làm gì?',
        options: [
          'Lại gần mép bờ chụp ảnh gửi cho nhóm lớp xem.',
          'Rời ngay vào phía trong đất liền, di chuyển về điểm trường khu dân cư vượt lũ và báo cho UBND xã/người lớn.',
          'Tiếp tục câu cá vì trời đã tạnh mưa.',
        ],
        correctIndex: 1,
        explanation: 'Vết nứt song song mép nước là dấu hiệu bờ sông đã bị khoét hàm ếch và có thể đổ sập bất ngờ dù trời đã tạnh mưa. Cần tránh xa và báo ngay cho chính quyền.',
        relatedLandmarkId: 'safe-ag-2',
      },
      {
        id: 'ag-q2',
        prompt: 'Tuyến đường ven bờ đang ngập lún và rất trơn trượt. Học sinh nên chọn địa điểm/lộ trình dự phòng nào để tới trường?',
        options: [
          'Chạy sát mép đất sát kênh cho khỏi vũng nước giữa đường.',
          'Đi theo tuyến đường nội đồng/bê tông phía trong đê, dẫn về điểm trường khu dân cư vượt lũ.',
          'Lội tắt qua đoạn đê đang có dấu hiệu sụt lún.',
        ],
        correctIndex: 1,
        explanation: 'Tuyến đường phía trong đê giúp tránh xa phần đất yếu bị dòng chảy khoét chân, đồng thời dẫn tới điểm tập kết cao ráo an toàn.',
        relatedLandmarkId: 'safe-ag-3',
      },
      {
        id: 'ag-q3',
        prompt: 'Hoạt động cộng đồng nào học sinh An Giang có thể làm để giảm sạt lở định kỳ tại địa phương?',
        options: [
          'Trồng cây giữ bờ (bần, tre) cùng địa phương và chia sẻ tin cảnh báo chính thống.',
          'Khai thác cát gần bờ sông để đắp sân.',
          'Tụ tập đông người trên các bờ kè đang nứt.',
        ],
        correctIndex: 0,
        explanation: 'Rễ cây bần, tre giúp bám giữ lớp phù sa trẻ, giảm xói mòn do sóng và dòng chảy — giải pháp xanh bền vững được khuyến nghị trong GreenMap.',
        relatedLandmarkId: 'safe-ag-1',
      },
    ],
  },
  {
    id: 'assign-ct-01',
    provinceId: 'can-tho',
    zoneId: 'SIM-CT-01',
    title: 'Bài tập dự phòng: Ứng phó sạt lở bờ bao & triều cường tại Cần Thơ',
    contextLocation: 'Ven sông Hậu & bờ bao đô thị Cần Thơ (tham khảo sự cố Cồn Sơn – Bình Thủy & Long Định)',
    summary: 'Trang bị kỹ năng tránh sạt lở bờ bao trong mùa triều cường vượt báo động 3, phòng trơn trượt đường ngập và sử dụng điểm tránh trú an toàn ở phường.',
    realEventNote: 'Theo dữ liệu GreenMap Cần Thơ, đỉnh triều sông Hậu ngày 22/10/2025 đạt 2,29 m (vượt báo động 3 tới 29 cm); bờ bao Cồn Sơn (6/11/2025) và tuyến đường Long Định (13/5/2025) bị sạt lở nghiêm trọng.',
    recurrenceSchedule: 'Định kỳ theo triều cường rằm/mùng 1 âm lịch và các đợt mưa lớn (tháng 5–11).',
    recommendedBackupIds: ['safe-ct-1', 'safe-ct-2', 'safe-ct-3'],
    sourceNote: 'Xây dựng từ dữ liệu giáo dục trong tệp Bản đồ Việt Nam GreenMap.html.',
    questions: [
      {
        id: 'ct-q1',
        prompt: 'Chiều tan học trùng đúng đợt triều cường cao kèm mưa ở phường lân cận. Đoạn đường ven sông thường ngày bắt đầu ngập lấp xấp và trơn rêu. Em chọn phương án nào?',
        options: [
          'Cố gắng đạp xe thật nhanh qua đoạn đường ngập ven sông.',
          'Chuyển sang trục đường cao tránh ngập và ghé điểm trường nền cao hoặc nhà văn hóa phường liên hệ ba mẹ đón.',
          'Đứng sát cột đèn đường ven sông chờ nước rút.',
        ],
        correctIndex: 1,
        explanation: 'Nước ngập che khuất ổ gà, miệng cống và bờ bao sạt lở; đứng gần cột điện khi mưa ngập rất nguy hiểm. Nên rẽ sang trục đường cao và điểm chờ an toàn.',
        relatedLandmarkId: 'safe-ct-1',
      },
      {
        id: 'ct-q2',
        prompt: 'Vì sao đường bê tông ven sông mới nâng cấp (như ở Long Định) vẫn có thể sạt lở bất ngờ sau mưa lớn?',
        options: [
          'Do nước mưa và dòng chảy mạnh bào mòn phần đất nền bên dưới, cộng thêm triều lên xuống thất thường làm bờ bao yếu đi.',
          'Chỉ xảy ra khi có động đất lớn.',
          'Đường mới làm thì không bao giờ có thể sạt lở.',
        ],
        correctIndex: 0,
        explanation: 'Mưa cực đoan làm đất no nước, kết hợp dòng chảy sông khoét chân bờ từ dưới đáy nên mặt đường bên trên vẫn có thể sụt lún bất ngờ.',
        relatedLandmarkId: 'safe-ct-3',
      },
      {
        id: 'ct-q3',
        prompt: 'Khi phát hiện bờ bao xuất hiện đoạn sạt nhỏ hoặc nước tràn mạnh vào khu dân cư, học sinh cần phối hợp thế nào?',
        options: [
          'Đứng quay video sát mép nước để đăng mạng.',
          'Không lại gần mép vỡ, di chuyển tới nhà văn hóa phường/nơi an toàn và báo ngay cho thầy cô, phụ huynh hoặc chính quyền địa phương.',
          'Tự ý xuống nước kéo bao cát một mình.',
        ],
        correctIndex: 1,
        explanation: 'An toàn tính mạng luôn đặt lên hàng đầu. Học sinh tuyệt đối không tự xử lý dòng nước xoáy hay đứng sát mép vỡ đê bao.',
        relatedLandmarkId: 'safe-ct-2',
      },
    ],
  },
];

export function getProvinceSafeLandmarks(provinceId: string): SafeLandmark[] {
  return SAFE_LANDMARKS.filter((lm) => lm.provinceId === provinceId);
}

export function getProvinceAssignments(provinceId: string): EducationalAssignment[] {
  return LOCAL_ASSIGNMENTS.filter((a) => a.provinceId === provinceId);
}

export function getAssignmentById(id: string | undefined): EducationalAssignment | undefined {
  if (!id) return undefined;
  return LOCAL_ASSIGNMENTS.find((a) => a.id === id);
}

export function validateRiskZone(z: RiskZone, provinces: Province[]): string[] {
  const errs: string[] = [];
  const prov = provinces.find((p) => p.id === z.provinceId);
  if (!prov || prov.status !== 'open') errs.push('provinceId không trỏ tới tỉnh open');
  if (!z.source?.trim()) errs.push('thiếu nguồn — không cảnh báo');
  if (z.isSimulation) {
    if (!z.source.includes('MÔ PHỎNG')) errs.push('mô phỏng phải ghi rõ trong source');
    if (!z.name.includes('(MÔ PHỎNG)')) errs.push('tên vùng mô phỏng phải kèm (MÔ PHỎNG)');
    if (z.level > 2) errs.push('mô phỏng tối đa level 2');
  } else if (!z.sourceDate || !z.reviewer || !z.reviewedAt) {
    errs.push('dữ liệu thật thiếu sourceDate/reviewer/reviewedAt — không cảnh báo');
  }

  const until = Date.parse(z.validUntil);
  if (Number.isNaN(until)) errs.push('validUntil không phải ISO hợp lệ');
  if (z.validFrom && !(until > Date.parse(z.validFrom))) errs.push('validUntil <= validFrom');
  if (z.sourceDate && !(until > Date.parse(z.sourceDate))) errs.push('validUntil <= sourceDate');
  if (!(typeof z.uncertaintyM === 'number' && Number.isFinite(z.uncertaintyM) && z.uncertaintyM >= 0)) {
    errs.push('uncertaintyM thiếu/âm');
  }

  const pts: LatLngTuple[] = z.geometry.kind === 'circle' ? [z.geometry.center] : z.geometry.ring;
  for (const [lat, lng] of pts) {
    if (!(lat >= 8 && lat <= 24 && lng >= 102 && lng <= 110)) {
      errs.push('tọa độ ngoài khung VN (8–24°N, 102–110°E)');
    }
    if (prov?.bounds) {
      const [[minLat, minLng], [maxLat, maxLng]] = prov.bounds;
      const pad = 0.35;
      if (lat < minLat - pad || lat > maxLat + pad || lng < minLng - pad || lng > maxLng + pad) {
        errs.push('tọa độ nằm xa ngoài khung tỉnh');
      }
    }
  }

  if (z.geometry.kind === 'circle') {
    const r = z.geometry.radiusM;
    if (!(r >= 100 && r <= 10_000)) errs.push('radiusM ngoài [100, 10000]');
    if (z.uncertaintyM > r) errs.push('uncertaintyM lớn hơn radiusM');
  } else {
    const ring = z.geometry.ring;
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (ring.length < 4 || !first || !last || first[0] !== last[0] || first[1] !== last[1]) {
      errs.push('polygon chưa khép kín hoặc dưới 4 điểm');
    } else {
      const unique = new Set(ring.slice(0, -1).map(([la, ln]) => `${la},${ln}`));
      if (unique.size < 3) errs.push('polygon cần >= 3 đỉnh phân biệt');
    }
  }

  for (const k of FORBIDDEN_KEYS) {
    if (k in (z as unknown as Record<string, unknown>)) {
      errs.push(`khóa cấm riêng tư: ${k}`);
    }
  }
  return errs;
}

export function isZoneActive(z: RiskZone, now = Date.now()): boolean {
  if (z.validFrom && now < Date.parse(z.validFrom)) return false;
  const until = Date.parse(z.validUntil);
  if (Number.isNaN(until)) return false;
  return now <= until;
}

export function getProvinceZones(provinceId: string, now = Date.now()): {
  all: RiskZone[];
  validActive: RiskZone[];
  invalidOrExpired: RiskZone[];
  hazardZones: HazardZone[];
} {
  const all = GREENMAP_DATASET.riskZones.filter((z) => z.provinceId === provinceId);
  const idCounts = new Map<string, number>();
  for (const z of GREENMAP_DATASET.riskZones) {
    idCounts.set(z.id, (idCounts.get(z.id) ?? 0) + 1);
  }

  const validActive: RiskZone[] = [];
  const invalidOrExpired: RiskZone[] = [];

  for (const z of all) {
    const isDuplicate = (idCounts.get(z.id) ?? 0) > 1;
    const errs = validateRiskZone(z, GREENMAP_DATASET.provinces);
    const active = isZoneActive(z, now);
    if (!isDuplicate && errs.length === 0 && active) {
      validActive.push(z);
    } else {
      invalidOrExpired.push(z);
    }
  }

  const hazardZones: HazardZone[] = validActive.map((z) => {
    if (z.geometry.kind === 'circle') {
      return {
        id: z.id,
        name: z.name,
        kind: 'circle',
        center: { lat: z.geometry.center[0], lng: z.geometry.center[1] },
        radiusM: z.geometry.radiusM,
        uncertaintyM: z.uncertaintyM,
        isSimulation: z.isSimulation,
      };
    }
    return {
      id: z.id,
      name: z.name,
      kind: 'polygon',
      ring: z.geometry.ring.slice(0, -1).map(([lat, lng]) => ({ lat, lng })),
      uncertaintyM: z.uncertaintyM,
      isSimulation: z.isSimulation,
    };
  });

  return { all, validActive, invalidOrExpired, hazardZones };
}

export function formatIsoDateVi(iso: string | null): string {
  if (!iso) return 'chưa có';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function getSimStartPoint(provinceId: string): { lat: number; lng: number; headingDeg: number; target: { lat: number; lng: number } } | null {
  const { validActive } = getProvinceZones(provinceId);
  const first = validActive[0] ?? GREENMAP_DATASET.riskZones.find((z) => z.provinceId === provinceId);
  if (!first) return null;

  // Deterministic start ~2.4 km west-southwest of the first zone's edge, heading directly toward center
  const center = first.geometry.kind === 'circle' ? first.geometry.center : first.geometry.ring[0];
  const radius = first.geometry.kind === 'circle' ? first.geometry.radiusM : 0;
  const distFromCenterM = radius + 2400;
  // Bearing 225° (SW) from center → student heads 45° (NE) toward zone
  const brRad = (225 * Math.PI) / 180;
  const R = 6_371_008.8;
  const p1 = (center[0] * Math.PI) / 180;
  const l1 = (center[1] * Math.PI) / 180;
  const d = distFromCenterM / R;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(brRad));
  const l2 = l1 + Math.atan2(Math.sin(brRad) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));

  return {
    lat: (p2 * 180) / Math.PI,
    lng: (((l2 * 180) / Math.PI + 540) % 360) - 180,
    headingDeg: 45,
    target: { lat: center[0], lng: center[1] },
  };
}
