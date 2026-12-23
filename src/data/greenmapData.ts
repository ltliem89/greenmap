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
      hazardSummary: 'Sạt lở sườn dốc, trơn trượt vùng núi khi mưa lớn hoặc rét đậm',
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
      localNote: 'Địa hình đồi núi dốc dễ xảy ra sạt lở đất đá và trơn trượt khi mưa kéo dài hoặc rét đậm vùng cao.',
    },
    {
      id: 'an-giang',
      name: 'An Giang',
      status: 'open',
      regionLabel: 'Đồng bằng sông Cửu Long',
      hazardSummary: 'Sạt lở bờ sông phù sa, sụt lún cục bộ & đường kênh trơn trượt',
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
      localNote: 'Nền đất phù sa ven sông rạch có thể xói lở cả mùa nước nổi lẫn khi mực nước rút nhanh.',
    },
    {
      id: 'can-tho',
      name: 'Cần Thơ',
      status: 'open',
      regionLabel: 'Đồng bằng sông Cửu Long',
      hazardSummary: 'Sạt lở bờ bao, ngập triều cường & đường trơn trượt khi mưa lớn',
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
      localNote: 'Triều cường kết hợp mưa lớn làm ngập đường ven sông, tăng nguy cơ trơn trượt và xói yếu bờ bao.',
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
      description: 'Vòng tròn rộng minh họa sạt lở đất đá sườn dốc/taluy (vách đất cắt cạnh đường) khi mưa. Chưa khảo sát thật.',
      action: 'Mưa lớn hoặc dốc nghiêng: tránh chân taluy, dừng ở nền cao ráo và báo người lớn.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Thường tăng nguy cơ vào mùa mưa sau các đợt mưa kéo dài.',
      slipRiskBase: 0.78,
      slipperyReason: 'Đất đá trên dốc no nước, bùn nhão và rêu bám mặt đường.',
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
      description: 'Vòng tròn khu vực rộng minh họa đường trơn trượt ven suối, chân taluy và vùng lạnh cao có nguy cơ sương muối mùa đông.',
      action: 'Đi chậm, không lội qua tràn khi nước dâng; ưu tiên tuyến đường bằng phẳng hơn và báo người lớn.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: false,
      slipRiskBase: 0.85,
      slipperyReason: 'Mặt đường ẩm ướt, độ dốc lớn, dễ trơn trượt khi mưa hoặc sương lạnh.',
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
      description: 'Vòng tròn khu vực rộng minh họa bờ sông phù sa bở rời dễ xói lở. Chưa khảo sát, không khẳng định tọa độ sạt lở thật.',
      action: 'Rời xa mép bờ sông/kênh ngay khi thấy vết nứt mới; di chuyển vào đường phía trong và báo người lớn.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Cần cảnh giác cả mùa nước nổi lẫn khi mực nước rút nhanh.',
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
      description: 'Vòng tròn minh họa đoạn bờ đê, bờ kênh nền đất yếu dễ trơn trượt và sụt lún cục bộ sau mưa.',
      action: 'Không đứng tụ tập chụp ảnh sát mép bờ; đi vào lối bê tông phía trong đê.',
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
      description: 'Vòng tròn minh họa bờ bao chịu áp lực triều cường (nước sông dâng theo trăng). Chưa khảo sát thực địa.',
      action: 'Tránh đường ven sông khi triều dâng; di chuyển về điểm chờ cao ráo và báo người lớn.',
      version: 1,
      reviewer: null,
      reviewedAt: null,
      isRecurring: true,
      recurrenceNote: 'Cần cảnh giác trong các đợt triều cường lớn và mùa mưa.',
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
      description: 'Vòng tròn minh họa vùng trũng thoát nước chậm dễ ngập mặt đường, che khuất ổ gà và trơn trượt khi mưa trùng triều.',
      action: 'Mưa lớn: ưu tiên trục đường cao hơn, không chạy nhanh qua vũng nước ngập và tránh xa cột điện.',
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

const LANDMARK_SOURCE = 'MÔ PHỎNG/MINH HỌA — chưa kiểm chứng vị trí và cao độ thật';

export const SAFE_LANDMARKS: SafeLandmark[] = [
  // Lạng Sơn
  {
    id: 'safe-ls-1',
    provinceId: 'lang-son',
    name: 'Điểm tập kết minh họa',
    type: 'school',
    coords: [21.972, 106.598],
    roleNote: 'Chưa kiểm chứng — hỏi thầy cô vị trí tập trung thật (gợi ý: trường học nền cao).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ls-2',
    provinceId: 'lang-son',
    name: 'Điểm tập kết minh họa',
    type: 'shelter',
    coords: [21.925, 106.642],
    roleNote: 'Chưa kiểm chứng — không tự đi tới khi chưa xác minh với người lớn (gợi ý: nhà văn hóa).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ls-3',
    provinceId: 'lang-son',
    name: 'Điểm tập kết minh họa',
    type: 'medical',
    coords: [21.938, 106.585],
    roleNote: 'Chưa kiểm chứng — luyện tra cứu nơi hỗ trợ sơ cứu gần nhà (gợi ý: trạm y tế).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  // An Giang
  {
    id: 'safe-ag-1',
    provinceId: 'an-giang',
    name: 'Điểm tập kết minh họa',
    type: 'school',
    coords: [10.642, 105.031],
    roleNote: 'Chưa kiểm chứng — hỏi thầy cô điểm tập trung thật (gợi ý: trường học khu dân cư).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ag-2',
    provinceId: 'an-giang',
    name: 'Điểm tập kết minh họa',
    type: 'ubnd',
    coords: [10.601, 105.075],
    roleNote: 'Chưa kiểm chứng — minh họa đầu mối báo tin chính quyền (gợi ý: UBND xã).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ag-3',
    provinceId: 'an-giang',
    name: 'Điểm tập kết minh họa',
    type: 'medical',
    coords: [10.592, 105.025],
    roleNote: 'Chưa kiểm chứng — minh họa lối vòng vào đất liền xa mép kênh (gợi ý: trạm y tế).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  // Cần Thơ
  {
    id: 'safe-ct-1',
    provinceId: 'can-tho',
    name: 'Điểm tập kết minh họa',
    type: 'school',
    coords: [10.061, 105.768],
    roleNote: 'Chưa kiểm chứng — hỏi nhà trường điểm chờ đã xác minh (gợi ý: trường nền cao).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ct-2',
    provinceId: 'can-tho',
    name: 'Điểm tập kết minh họa',
    type: 'shelter',
    coords: [10.025, 105.775],
    roleNote: 'Chưa kiểm chứng — minh họa nơi chờ người lớn đón (gợi ý: nhà văn hóa phường).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ct-3',
    provinceId: 'can-tho',
    name: 'Điểm tập kết minh họa',
    type: 'route',
    coords: [10.036, 105.752],
    roleNote: 'Chưa kiểm chứng — minh họa đổi trục đường cao khi triều dâng (gợi ý: trạm y tế).',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
];

export const LOCAL_ASSIGNMENTS: EducationalAssignment[] = [
  {
    id: 'assign-ls-01',
    provinceId: 'lang-son',
    zoneId: 'SIM-LS-01',
    title: 'Thử thách: Sạt lở đường núi Lạng Sơn',
    badgeTitle: 'Chiến sĩ Đường Núi',
    contextLocation: 'Sườn dốc, chân taluy (vách đất cắt cạnh đường) — minh họa',
    summary: 'Bốn tình huống mô phỏng: dấu hiệu sớm, đường vòng, điểm tập kết và thiếu dữ liệu.',
    realEventNote: 'Tình huống giả định học tập — không phải sự kiện đã kiểm chứng.',
    sgkAnchor: 'Lịch sử và Địa lí 6 — Bài 17; Hoạt động trải nghiệm phòng tránh thiên tai.',
    learningObjectives: [
      'Nhận diện nước khe đục và sỏi lăn trước sạt lở.',
      'Chọn đường vòng cao khi có mưa lân cận.',
      'Phân biệt màn hình xám thiếu dữ liệu với hết nguy cơ.',
    ],
    recurrenceSchedule: 'Luyện tập trước mùa mưa và rét đậm vùng núi.',
    recommendedBackupIds: ['safe-ls-1', 'safe-ls-2', 'safe-ls-3'],
    sourceNote: 'Kịch bản giáo dục minh họa GreenMap — không phải cảnh báo thật.',
    questions: [
      {
        id: 'ls-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        clueChips: ['Mưa lớn', 'Nước khe đục', 'Sỏi lăn'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-prov-ls',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa sườn núi dốc trong mưa lớn, khe nước đục chảy dưới chân dốc.',
        sceneBadge: 'Lạng Sơn · 1/4',
        visualOptions: [
          { label: 'Chạy nhanh qua sát vách đá', costTag: 'Nhanh hơn nhưng dễ bị đá rơi', artKind: 'danger_photo' },
          { label: 'Lùi xa chân dốc, báo người lớn', costTag: 'Chờ lâu hơn để giữ khoảng cách', artKind: 'shelter_photo' },
          { label: 'Nép sát mái taluy tránh ướt mưa', costTag: 'Khô ráo nhưng sát vách đất', artKind: 'wait_under_eave' },
          { label: 'Đi sát khe tìm chỗ nước đục', costTag: 'Rõ hơn nhưng vào luồng bùn đá', artKind: 'check_crack' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Đất dốc phía trên đã no nước, đang mất ổn định.',
          'Đứng sát vách đất giúp chắn gió và đỡ mệt.',
          'Chạy nhanh qua vùng lở sẽ kịp.',
          'Nước đục chỉ do lá mục nên cứ đi tiếp.',
        ],
        correctWhyIndex: 0,
        whyExplain: 'Nước đục kèm sỏi lăn báo đất dốc đang mất ổn định.',
        doNow: 'Lùi xa dốc, báo người lớn.',
        explanation: 'Nước khe đục và sỏi lăn báo đất phía trên đã no nước. Lùi xa chân taluy (vách đất cắt cạnh đường) rồi báo người lớn.',
        wrongCostNotes: [
          'Đá có thể rơi bất ngờ khi đang chạy ngang.',
          '',
          'Mái taluy là nơi đất đá dễ đổ xuống.',
          'Tới gần khe suối dễ gặp luồng bùn đá.',
        ],
        relatedLandmarkId: 'safe-ls-1',
      },
      {
        id: 'ls-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        clueChips: ['Mưa lân cận', 'Lối tắt ven suối', 'Đường vòng cao'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ls-bypass',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa khe suối miền núi và các lối đi quanh sườn đồi.',
        sceneBadge: 'Lạng Sơn · 2/4',
        visualOptions: [
          { label: 'Đi tắt ven suối kịp giờ', costTag: 'Gần hơn nhưng có thể gặp lũ', artKind: 'danger_photo' },
          { label: 'Tắt máy tiết kiệm pin đi tiếp', costTag: 'Đỡ pin nhưng mất liên lạc', artKind: 'turn_off_app' },
          { label: 'Đi đường vòng cao, báo tin', costTag: 'Xa hơn nhưng tránh khe suối', artKind: 'report_adult' },
          { label: 'Chia nhóm lẻ đi dò đường trước', costTag: 'Nhanh nhưng khó hỗ trợ nhau', artKind: 'split_group' },
        ],
        correctIndex: 2,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Lối tắt khô thì không bao giờ có nước về.',
          'Mưa nguồn dễ dồn nước xuống suối.',
          'Tắt máy giúp trời nhanh tạnh.',
          'Tách mỗi bạn một hướng để tự xem nhanh.',
        ],
        correctWhyIndex: 1,
        whyExplain: 'Mưa đầu nguồn có thể dồn nước về suối rất nhanh.',
        doNow: 'Chọn đường vòng cao, báo tin.',
        explanation: 'Dù chỗ em chưa mưa, mưa thượng nguồn vẫn làm suối dâng nhanh. Chọn đường vòng cao xa khe suối.',
        wrongCostNotes: [
          'Nước thượng nguồn dồn về rất đột ngột.',
          'Tắt máy làm mất liên lạc với người lớn.',
          '',
          'Đi lẻ khó quan sát và hỗ trợ nhau.',
        ],
        relatedLandmarkId: 'safe-ls-3',
      },
      {
        id: 'ls-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Điểm tập kết',
        clueChips: ['Bạn trượt ngã', 'Đường ẩm', 'Cần người lớn'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ls-point',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa tòa nhà nền cao phẳng cách xa sườn dốc núi.',
        sceneBadge: 'Lạng Sơn · 3/4',
        visualOptions: [
          { label: 'Gọi người lớn ở điểm cao', costTag: 'Cần đi xa hơn tới điểm cao', artKind: 'first_aid' },
          { label: 'Trú dưới gầm cầu tràn', costTag: 'Gần hơn nhưng dễ ngập nhanh', artKind: 'danger_photo' },
          { label: 'Đi vòng qua bãi thấp sát khe', costTag: 'Vòng xa hơn nhưng qua bãi thấp', artKind: 'bypass_road' },
          { label: 'Tự băng bó rồi qua dốc', costTag: 'Nhanh nhưng dễ trượt lại', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Bãi sát suối mát nên hợp nghỉ lâu.',
          'Cầu tràn luôn kín mưa.',
          'Nền phẳng xa dốc, dễ gọi người lớn.',
          'Tự xử lý để không trễ lịch của cả lớp.',
        ],
        correctWhyIndex: 2,
        whyExplain: 'Điểm cao phẳng xa dốc giúp gọi người lớn sơ cứu.',
        doNow: 'Đưa bạn tới nơi phẳng, gọi lớn.',
        explanation: 'Nên hỏi trước thầy cô điểm tập kết thật. Điểm trên bản đồ chỉ là minh họa, chưa kiểm chứng.',
        wrongCostNotes: [
          '',
          'Cầu tràn dễ ngập đột ngột khi có lũ.',
          'Đường vòng qua bãi thấp sát khe vẫn gần nước dâng.',
          'Chưa sơ cứu mà đi tiếp dễ ngã nặng hơn.',
        ],
        relatedLandmarkId: 'safe-ls-2',
      },
      {
        id: 'ls-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Thiếu dữ liệu',
        clueChips: ['Màn hình xám', 'Mất sóng GPS', 'Vùng đồi núi'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ls-gray',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa màn hình xám mất sóng cạnh hình núi và dấu hỏi.',
        sceneBadge: 'Lạng Sơn · 4/4',
        visualOptions: [
          { label: 'Coi màu xám hết nguy cơ', costTag: 'Hiểu nhầm trạng thái mất sóng', artKind: 'turn_off_app' },
          { label: 'Lắc mạnh máy tìm lại sóng mới', costTag: 'Không tăng độ đúng vị trí', artKind: 'gray_phone' },
          { label: 'Đứng giữa mưa đợi hết xám', costTag: 'Chậm và bỏ qua quan sát', artKind: 'wait_under_eave' },
          { label: 'Quan sát mắt, hỏi người lớn', costTag: 'Chủ động hơn, không lệ thuộc', artKind: 'gray_phone' },
        ],
        correctIndex: 3,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Đường phía trước đã hết mọi nguy cơ.',
          'Máy đã tự báo đội cứu hộ gần đó rồi.',
          'Hệ thống đã xong dự báo nhiều ngày sau.',
          'Thiếu dữ liệu chưa rõ rủi ro.',
        ],
        correctWhyIndex: 3,
        whyExplain: 'Màu xám là thiếu dữ liệu, chưa rõ rủi ro.',
        doNow: 'Quan sát thật, nghe tin nhà trường.',
        explanation: 'Màu xám nghĩa là máy không đủ dữ liệu để kết luận. Đừng đi gần dốc; hãy quan sát và hỏi thầy cô.',
        wrongCostNotes: [
          'Hiểu nhầm màu xám là sai lầm nguy hiểm nhất.',
          'Lắc máy không tạo thêm tín hiệu GPS mới.',
          'Đứng chờ thụ động giữa mưa không giúp hết rủi ro.',
          '',
        ],
        relatedLandmarkId: 'safe-ls-1',
      },
    ],
  },
  {
    id: 'assign-ag-01',
    provinceId: 'an-giang',
    zoneId: 'SIM-AG-01',
    title: 'Thử thách: Sạt lở bờ sông An Giang',
    badgeTitle: 'Người Gác Bờ',
    contextLocation: 'Bờ sông phù sa, kênh rạch mùa nước nổi — minh họa',
    summary: 'Bốn tình huống mô phỏng: vết nứt bờ sông, lối nội đồng, cây giữ bờ và xác minh ghim.',
    realEventNote: 'Tình huống giả định học tập — không phải sự kiện đã kiểm chứng.',
    sgkAnchor: 'Lịch sử và Địa lí 8 — Đồng bằng sông Cửu Long; Hoạt động trải nghiệm.',
    learningObjectives: [
      'Nhận diện vết nứt song song mép nước và cây nghiêng.',
      'Chọn đường bê tông phía trong đê.',
      'Hiểu ghim trên bản đồ chỉ là minh họa, cần hỏi thầy cô.',
    ],
    recurrenceSchedule: 'Luyện tập mùa nước nổi và khi nước rút nhanh.',
    recommendedBackupIds: ['safe-ag-1', 'safe-ag-2', 'safe-ag-3'],
    sourceNote: 'Kịch bản giáo dục minh họa GreenMap — không phải cảnh báo thật.',
    questions: [
      {
        id: 'ag-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        clueChips: ['Nứt mép bờ', 'Cây nghiêng', 'Trời đã tạnh'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-prov-ag',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa bờ sông phù sa có vết nứt và cây nghiêng gần mép nước.',
        sceneBadge: 'An Giang · 1/4',
        visualOptions: [
          { label: 'Lùi vào trong đê, báo lớn', costTag: 'Đi vòng nhưng xa mép nứt', artKind: 'report_adult' },
          { label: 'Lại gần chụp ảnh gửi bạn', costTag: 'Có ảnh nhanh nhưng rất rủi ro', artKind: 'check_crack' },
          { label: 'Đứng sát vết nứt xem độ dài', costTag: 'Rõ hơn nhưng đất có thể sụp', artKind: 'danger_photo' },
          { label: 'Chạy qua chỗ có cây ngả', costTag: 'Tới nhanh nhưng rung đất yếu', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Dòng chảy vẫn khoét rỗng chân bờ sông.',
          'Trời tạnh là bờ tự liền.',
          'Cây nghiêng chỉ do nắng chiếu lệch.',
          'Đất phù sa luôn cứng khi ngấm nhiều nước.',
        ],
        correctWhyIndex: 0,
        whyExplain: 'Nước vẫn khoét hàm ếch (hốc rỗng dưới chân bờ) khi tạnh.',
        doNow: 'Lùi vào trong, báo người lớn.',
        explanation: 'Dù trời nắng, dòng sông vẫn có thể khoét hàm ếch (hốc rỗng dưới chân bờ). Lùi sâu vào trong và báo ngay.',
        wrongCostNotes: [
          '',
          'Chụp ảnh sát mép dễ rơi khi đất sụp.',
          'Khối đất nứt có thể sập xuống sông bất ngờ.',
          'Chạy gây rung chấn lên khối đất đã yếu.',
        ],
        relatedLandmarkId: 'safe-ag-2',
      },
      {
        id: 'ag-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        clueChips: ['Đường kênh lún', 'Bùn trơn', 'Lối nội đồng'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ag-inland',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa mép kênh nước và mặt đường ẩm lún sau mưa.',
        sceneBadge: 'An Giang · 2/4',
        visualOptions: [
          { label: 'Đi sát rìa cỏ mép kênh nước', costTag: 'Đỡ bẩn nhưng sát chỗ yếu', artKind: 'danger_photo' },
          { label: 'Nhảy qua vũng bùn lún nhanh', costTag: 'Nhanh nhưng dễ trượt mạnh', artKind: 'split_group' },
          { label: 'Đi vòng vào đường nội đồng', costTag: 'Xa hơn nhưng tránh mép kênh', artKind: 'bypass_road' },
          { label: 'Đứng sát bờ kênh chờ ráo', costTag: 'Đỡ bẩn giày nhưng gần vùng lún', artKind: 'wait_under_eave' },
        ],
        correctIndex: 2,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Rìa cỏ chắc hơn bê tông.',
          'Tránh xa vùng chân bờ dễ bị khoét rỗng.',
          'Sát nước dễ nhặt đồ nếu trượt chân.',
          'Đường nội đồng luôn ngắn hơn ven sông.',
        ],
        correctWhyIndex: 1,
        whyExplain: 'Lối bê tông trong đê tránh xa chân bờ yếu.',
        doNow: 'Đi vòng vào lối nội đồng.',
        explanation: 'Đi vòng vào đường bê tông phía trong đê tốn thêm ít phút nhưng rời xa mép kênh dễ xói lở.',
        wrongCostNotes: [
          'Rìa cỏ có thể che khoảng đất rỗng bên dưới.',
          'Nhảy trên bùn trơn rất dễ trượt ngã.',
          '',
          'Đứng chờ cạnh đoạn lún làm kéo dài rủi ro.',
        ],
        relatedLandmarkId: 'safe-ag-3',
      },
      {
        id: 'ag-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Hành động xanh',
        clueChips: ['Hoạt động trường', 'Giữ bờ kênh', 'Có thầy cô'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ag-trees',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa hàng cây có rễ sâu trên mặt đê cách xa dòng sông.',
        sceneBadge: 'An Giang · 3/4',
        visualOptions: [
          { label: 'Tụ tập đông trên bờ kè nứt', costTag: 'Vui nhưng tăng tải trọng bờ', artKind: 'split_group' },
          { label: 'Trồng cây giữ bờ trên đê cao', costTag: 'Cần chăm sóc lâu dài', artKind: 'green_photo' },
          { label: 'Ra sát mép sông múc cát', costTag: 'Có cát nhưng dễ xói chân bờ', artKind: 'danger_photo' },
          { label: 'Trú dưới chòi sát mép sông', costTag: 'Có mái che nhưng sát mép bờ yếu', artKind: 'shelter_photo' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Đứng đông nén đất liền.',
          'Móc cát giúp dòng chảy êm hơn đỡ sạt.',
          'Tin đồn luôn đúng hơn thông báo chính.',
          'Rễ cây bám đất giúp chống xói.',
        ],
        correctWhyIndex: 3,
        whyExplain: 'Rễ cây bản địa bám chặt đất phù sa, giảm xói mòn.',
        doNow: 'Trồng cây giữ bờ theo hướng dẫn.',
        explanation: 'Học sinh chỉ trồng cây trên đê khi có thầy cô hướng dẫn, tuyệt đối không đứng sát mép kè nứt.',
        wrongCostNotes: [
          'Đứng đông tăng áp lực lên đoạn kè yếu.',
          '',
          'Múc cát sát mép làm dòng chảy khoét sâu hơn.',
          'Chòi sát mép sông nằm ngay vùng bờ có thể sạt.',
        ],
        relatedLandmarkId: 'safe-ag-1',
      },
      {
        id: 'ag-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Xác minh ghim',
        clueChips: ['Ghim minh họa', 'Chưa kiểm chứng', 'Cần nơi chờ'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ag-verify',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa học sinh xem bản đồ cùng người lớn tại trường học.',
        sceneBadge: 'An Giang · 4/4',
        visualOptions: [
          { label: 'Tin ngay tọa độ ghim máy', costTag: 'Nhanh nhưng có thể sai lệch', artKind: 'turn_off_app' },
          { label: 'Tự vẽ thêm nhiều ghim mới', costTag: 'Đông ghim nhưng chưa rõ thật', artKind: 'check_crack' },
          { label: 'Tắt bản đồ, đi lối cũ quen', costTag: 'Quen nhưng bỏ qua tin mới', artKind: 'wait_under_eave' },
          { label: 'Hỏi thầy cô và xã trước', costTag: 'Tốn thêm bước hỏi nhưng đúng', artKind: 'monitor_official' },
        ],
        correctIndex: 3,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Địa điểm trên mạng được kiểm tra mỗi giờ.',
          'Máy tự biết nơi không ngập.',
          'Ghim minh họa chưa được kiểm chứng thật.',
          'Nhà trường không cần biết lối em đi.',
        ],
        correctWhyIndex: 2,
        whyExplain: 'Ghim trên bản đồ mô phỏng chưa khảo sát cao độ thật.',
        doNow: 'Hỏi thầy cô vị trí tập trung thật.',
        explanation: 'Điểm tập kết minh họa trên app chỉ để học cách tra cứu; luôn xác minh với thầy cô và UBND xã.',
        wrongCostNotes: [
          'Ghim chưa kiểm chứng có thể sai cao độ hoặc vị trí.',
          'Tự gắn ghim gây nhầm lẫn cho cả lớp.',
          'Đường quen vẫn có thể nứt mới sau mưa.',
          '',
        ],
        relatedLandmarkId: 'safe-ag-2',
      },
    ],
  },
  {
    id: 'assign-ct-01',
    provinceId: 'can-tho',
    zoneId: 'SIM-CT-01',
    title: 'Thử thách: Ngập triều cường Cần Thơ',
    badgeTitle: 'Hiệp Sĩ Chống Ngập',
    contextLocation: 'Đường ven sông ngập triều cường (nước sông dâng theo trăng) — minh họa',
    summary: 'Bốn tình huống mô phỏng: cột điện ngập nước, đường rỗng nền, điểm chờ và giới hạn mô hình mưa.',
    realEventNote: 'Tình huống giả định học tập — không phải mực nước hay sự kiện thật.',
    sgkAnchor: 'Lịch sử và Địa lí 8 — chế độ nước sông và triều hạ lưu; Hoạt động trải nghiệm.',
    learningObjectives: [
      'Nhận diện nguy cơ rò điện và hố ga dưới nước đục.',
      'Hiểu đường bê tông mới vẫn có thể rỗng nền dưới.',
      'Biết mô hình mưa không đo trực tiếp mực triều cường.',
    ],
    recurrenceSchedule: 'Luyện tập trước các đợt triều cường lớn và mùa mưa.',
    recommendedBackupIds: ['safe-ct-1', 'safe-ct-2', 'safe-ct-3'],
    sourceNote: 'Kịch bản giáo dục minh họa GreenMap — không phải cảnh báo thật.',
    questions: [
      {
        id: 'ct-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        clueChips: ['Triều dâng', 'Mưa', 'Gần cột đèn'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-prov-ct',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa đường ngập triều cường cạnh cột đèn trong mưa.',
        sceneBadge: 'Cần Thơ · 1/4',
        visualOptions: [
          { label: 'Chạy nhanh qua vũng nước ngập', costTag: 'Nhanh nhưng che mất ổ gà', artKind: 'danger_photo' },
          { label: 'Rẽ trục cao, gọi ba mẹ đón', costTag: 'Chờ thêm nhưng xa cột điện', artKind: 'call_family' },
          { label: 'Đứng sát cột đèn chờ rút', costTag: 'Gọn nhưng dễ bị rò điện', artKind: 'streetlamp_rain' },
          { label: 'Báo người lớn rồi vẫn lội qua', costTag: 'Đã báo nhưng vẫn vào nước ngập', artKind: 'report_adult' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Nước che hố ga và cột đèn dễ rò điện.',
          'Đứng sát cột sắt giúp bắt sóng rõ.',
          'Đạp nhanh để bánh xe nổi.',
          'Vũng nước đục luôn nông hơn vỉa hè.',
        ],
        correctWhyIndex: 0,
        whyExplain: 'Nước đục che hố ga, gần cột đèn dễ rò điện.',
        doNow: 'Rẽ trục cao, tránh xa cột đèn.',
        explanation: 'Nước ngập che ổ gà, miệng cống và cột đèn có thể gây mất an toàn điện. Rẽ trục cao rồi gọi ba mẹ đón.',
        wrongCostNotes: [
          'Dễ sụp hố ga hoặc mất lái trong nước sâu.',
          '',
          'Rò điện quanh cột đèn khi mưa ngập rất nguy hiểm.',
          'Đã báo người lớn nhưng vẫn lội qua nước ngập vẫn gặp hố ga, rò điện.',
        ],
        relatedLandmarkId: 'safe-ct-1',
      },
      {
        id: 'ct-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        clueChips: ['Bê tông mới', 'Có vết nứt', 'Nước tràn mép'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ct-roadcrack',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa mặt cắt đường bê tông có khoảng đất bị nước bào mòn.',
        sceneBadge: 'Cần Thơ · 2/4',
        visualOptions: [
          { label: 'Đi tiếp vì đường mới làm', costTag: 'Tiện nhưng bỏ qua vết nứt', artKind: 'check_crack' },
          { label: 'Chạy sát mép ngoài nhìn sông', costTag: 'Thoáng nhưng sát bờ yếu', artKind: 'danger_photo' },
          { label: 'Đổi qua trục đường trên cao', costTag: 'Xa hơn nhưng tránh bờ bao', artKind: 'bypass_road' },
          { label: 'Tự xếp bao cát chặn nước', costTag: 'Nhiệt tình nhưng quá sức', artKind: 'split_group' },
        ],
        correctIndex: 2,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Đường mới không bao giờ bị ảnh hưởng.',
          'Chỉ động đất làm nứt đường.',
          'Nước bào mòn nền đất bên dưới.',
          'Nước tràn giúp nền đường chắc hơn nữa.',
        ],
        correctWhyIndex: 2,
        whyExplain: 'Dòng chảy có thể khoét rỗng đất nền dưới mặt bê tông.',
        doNow: 'Rẽ trục cao, tránh mép nứt.',
        explanation: 'Dù mặt bê tông còn mới, nước vẫn có thể làm rỗng đất nền phía dưới. Học sinh không tự xử lý bờ bao nứt.',
        wrongCostNotes: [
          'Mặt cứng có thể che khoảng đất rỗng bên dưới.',
          'Sát mép sông là phần bờ dễ sạt nhất.',
          '',
          'Không tự xuống nước xử lý bờ bao tràn.',
        ],
        relatedLandmarkId: 'safe-ct-3',
      },
      {
        id: 'ct-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Điểm chờ',
        clueChips: ['Nước tràn đường', 'Chờ người lớn', 'Theo nhóm'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ct-wait',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa đoạn đường ngập nước tràn qua mặt đường.',
        sceneBadge: 'Cần Thơ · 3/4',
        visualOptions: [
          { label: 'Chờ nơi khô ráo, báo tin', costTag: 'Tốn thêm thời gian chờ đón', artKind: 'wait_under_eave' },
          { label: 'Quay video sát mép', costTag: 'Có clip nhưng rất rủi ro', artKind: 'check_crack' },
          { label: 'Đứng giữa nước xem tin', costTag: 'Có tin mới nhưng vẫn đứng trong nước', artKind: 'monitor_official' },
          { label: 'Tách nhóm tự chạy về nhà', costTag: 'Khó theo dõi và lạc nhau', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Quay clip trước rồi hãy rời.',
          'Ưu tiên rời nước, báo người lớn ngay.',
          'Tự lội thử độ sâu để kiểm tra nước.',
          'Không cần báo nhà nếu thuộc đường quen.',
        ],
        correctWhyIndex: 1,
        whyExplain: 'Ưu tiên rời mép nước và chờ người lớn theo nhóm.',
        doNow: 'Dừng nơi khô ráo, gọi ba mẹ.',
        explanation: 'Chờ nhau theo nhóm ở điểm khô ráo cao và báo tin kịp thời giúp người lớn dễ đón.',
        wrongCostNotes: [
          '',
          'Quay phim sát mép khiến không kịp tránh nếu sạt.',
          'Đứng giữa nước xem tin vẫn ở trong vùng ngập, dễ trượt ngã.',
          'Tách lẻ khó liên lạc khi có sự cố.',
        ],
        relatedLandmarkId: 'safe-ct-2',
      },
      {
        id: 'ct-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Giới hạn mưa',
        clueChips: ['App: chưa mưa', 'Trời mây đen', 'Nước bắt đầu dâng'],
        prompt: 'Em làm gì?',
        sceneArtId: 'scene-ct-cloud',
        sceneImageUrl: '',
        sceneAlt: 'Minh họa mây đen kéo tới trên đường ngập triều bên cạnh màn hình xám.',
        sceneBadge: 'Cần Thơ · 4/4',
        visualOptions: [
          { label: 'Tin máy không mưa, đi tiếp', costTag: 'Nhanh nhưng bỏ qua thực tế', artKind: 'turn_off_app' },
          { label: 'Coi biểu tượng sáng hết triều', costTag: 'Hiểu nhầm phần ước tính mưa', artKind: 'gray_phone' },
          { label: 'Đăng ảnh lên mạng hỏi bạn', costTag: 'Nhiều ý kiến chưa kiểm chứng', artKind: 'check_crack' },
          { label: 'Quan sát thật, xem bản tin', costTag: 'Chủ động đổi đường kịp lúc', artKind: 'monitor_official' },
        ],
        correctIndex: 3,
        whyPrompt: 'Vì sao?',
        whyOptions: [
          'Mây đen báo trời sắp tạnh.',
          'Triều cường chỉ dâng khi trời mưa rất to.',
          'App luôn chính xác hơn thông báo trường.',
          'Mô hình mưa không đo triều cường.',
        ],
        correctWhyIndex: 3,
        whyExplain: 'Mô hình mưa chỉ ước tính, không đo mực triều cường.',
        doNow: 'Nhìn thực tế, xem bản tin chính.',
        explanation: 'Ước tính mưa trên ô rộng không đo mực triều sông Hậu hay từng con hẻm. Luôn ưu tiên quan sát thật và bản tin chính thức.',
        wrongCostNotes: [
          'Tin máy mù quáng dễ đi vào đoạn đang ngập.',
          'Chưa mưa không có nghĩa là hết triều dâng.',
          'Bình luận mạng không thay cảnh báo chính thức.',
          '',
        ],
        relatedLandmarkId: 'safe-ct-1',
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
