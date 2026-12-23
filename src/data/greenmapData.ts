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
      description: 'Vòng tròn khu vực rộng minh họa sạt lở đất đá sườn dốc/taluy đường núi mùa mưa. Chưa khảo sát, không khẳng định tọa độ sạt lở thật.',
      action: 'Mưa lớn hoặc nghiêng dốc: tránh chân taluy, dừng ở nơi nền cao ráo và báo thầy cô, người lớn.',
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
      description: 'Vòng tròn minh họa đoạn bờ sông, bờ bao chịu áp lực triều cường và dòng chảy dễ xói lở. Chưa khảo sát thực địa.',
      action: 'Tránh đường ven sông khi triều cường cao; di chuyển về điểm chờ cao ráo và báo thầy cô, phụ huynh.',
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
    name: 'Điểm trường dự phòng (MINH HỌA)',
    type: 'school',
    coords: [21.972, 106.598],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Hỏi thầy cô/chính quyền vị trí tập trung thật của địa phương.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ls-2',
    provinceId: 'lang-son',
    name: 'Nhà văn hóa xã (MINH HỌA)',
    type: 'shelter',
    coords: [21.925, 106.642],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Không tự đi tới khi chưa xác minh với người lớn.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ls-3',
    provinceId: 'lang-son',
    name: 'Trạm y tế xã (MINH HỌA)',
    type: 'medical',
    coords: [21.938, 106.585],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Dùng để luyện tập tra cứu điểm hỗ trợ sơ cứu gần nhà.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  // An Giang
  {
    id: 'safe-ag-1',
    provinceId: 'an-giang',
    name: 'Điểm trường khu dân cư (MINH HỌA)',
    type: 'school',
    coords: [10.642, 105.031],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Hỏi thầy cô/chính quyền điểm trú thật tại địa phương.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ag-2',
    provinceId: 'an-giang',
    name: 'UBND xã tham khảo (MINH HỌA)',
    type: 'ubnd',
    coords: [10.601, 105.075],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Biểu trưng đầu mối báo tin cho chính quyền địa phương.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ag-3',
    provinceId: 'an-giang',
    name: 'Trạm y tế & đường nội đồng (MINH HỌA)',
    type: 'medical',
    coords: [10.592, 105.025],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Dùng minh họa lộ trình vòng vào đất liền xa mép kênh.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  // Cần Thơ
  {
    id: 'safe-ct-1',
    provinceId: 'can-tho',
    name: 'Điểm trường nền cao (MINH HỌA)',
    type: 'school',
    coords: [10.061, 105.768],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Hỏi nhà trường/chính quyền điểm tránh ngập đã xác minh.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ct-2',
    provinceId: 'can-tho',
    name: 'Nhà văn hóa phường (MINH HỌA)',
    type: 'shelter',
    coords: [10.025, 105.775],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Dùng minh họa nơi liên lạc giữa phụ huynh và nhà trường.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
  {
    id: 'safe-ct-3',
    provinceId: 'can-tho',
    name: 'Trạm y tế & đường tránh ngập (MINH HỌA)',
    type: 'route',
    coords: [10.036, 105.752],
    roleNote: 'Điểm dự phòng MINH HỌA — chưa kiểm chứng. Dùng minh họa phương án đổi trục đường khi triều dâng.',
    isReference: true,
    isSimulation: true,
    source: LANDMARK_SOURCE,
    validUntil: VALID_UNTIL,
  },
];

const IMG_LS = '/src/assets/images/scene_lang_son_landslide_1797991026170.jpg';
const IMG_AG = '/src/assets/images/scene_an_giang_riverbank_1797991029260.jpg';
const IMG_CT = '/src/assets/images/scene_can_tho_hightide_1797991026801.jpg';
const IMG_SHELTER = '/src/assets/images/choice_safe_shelter_1797991026114.jpg';
const IMG_DANGER = '/src/assets/images/choice_unsafe_danger_1797991025965.jpg';
const IMG_GREEN = '/src/assets/images/choice_green_action_1797991026320.jpg';

export const LOCAL_ASSIGNMENTS: EducationalAssignment[] = [
  {
    id: 'assign-ls-01',
    provinceId: 'lang-son',
    zoneId: 'SIM-LS-01',
    title: 'Thử thách hình ảnh: Ứng phó sạt lở đường núi Lạng Sơn',
    badgeTitle: 'Chiến sĩ Đường Núi Lạng Sơn',
    contextLocation: 'Sườn dốc, chân taluy và khe suối vùng núi (bối cảnh minh họa)',
    summary: 'Chọn đúng thẻ hành động và lý do trong bốn tình huống mô phỏng sạt lở sườn dốc, đường tránh, điểm dự phòng và giới hạn dữ liệu.',
    realEventNote: 'Tình huống giả định học tập về mưa lớn vùng núi gây sạt lở đất đá và đường trơn trượt; không phải tường thuật sự kiện đã kiểm chứng.',
    sgkAnchor: 'Lịch sử và Địa lí 6 — Bài 17 (tác động ngoại lực); Hoạt động trải nghiệm chủ đề phòng tránh thiên tai.',
    learningObjectives: [
      'Nhận diện sớm dấu hiệu nước khe đục và sỏi lăn trước sạt lở sườn dốc.',
      'Biết cân nhắc chi phí đi vòng xa hơn để tránh tuyến ven suối rủi ro.',
      'Phân biệt bản đồ mô phỏng học tập với bản tin chính thức của cơ quan chức năng.',
    ],
    recurrenceSchedule: 'Luyện tập trước mùa mưa và các đợt rét đậm vùng núi.',
    recommendedBackupIds: ['safe-ls-1', 'safe-ls-2', 'safe-ls-3'],
    sourceNote: 'Kịch bản giáo dục minh họa của GreenMap — không phải bản tin cảnh báo thật.',
    questions: [
      {
        id: 'ls-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        prompt: 'Mưa lớn kéo dài, nước khe núi đột ngột đục ngầu và có sỏi nhỏ lăn xuống mặt đường. Em chọn hành động nào?',
        sceneImageUrl: IMG_LS,
        sceneAlt: 'Minh họa sườn núi Lạng Sơn khi mưa lớn có nước khe đục và sỏi lăn',
        sceneBadge: 'Lạng Sơn · 1/4',
        visualOptions: [
          { label: 'Chạy qua nhanh sát vách núi', costTag: 'Nhanh nhưng rủi ro rất cao', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Lùi xa dốc, về điểm chờ cao', costTag: 'Tốn thêm thời gian chờ đợi', artKind: 'shelter_photo', imageUrl: IMG_SHELTER },
          { label: 'Nép sát mái đá tránh ướt', costTag: 'Khô ráo nhưng gần vách nứt', artKind: 'wait_under_eave' },
          { label: 'Đi sát khe kiểm tra nguồn', costTag: 'Rõ hơn nhưng cực nguy hiểm', artKind: 'check_crack' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao em chọn thẻ hành động vừa rồi?',
        whyOptions: [
          'Nước đục kèm sỏi lăn là dấu hiệu đất dốc đang mất ổn định.',
          'Đứng sát vách đá giúp chắn gió và không tốn sức đi bộ.',
          'Chạy thật nhanh qua vùng đất lở sẽ luôn kịp trước đá rơi.',
          'Khe suối đục chỉ là màu lá cây mục nên không đáng ngại.',
        ],
        correctWhyIndex: 0,
        explanation: 'Nước khe núi đổi đục bất ngờ và sỏi lăn báo hiệu đất phía trên đã no nước và bắt đầu trượt. Lùi xa chân taluy và chấp nhận trễ giờ để chờ hướng dẫn luôn đáng giá hơn đi liều.',
        wrongCostNotes: [
          'Rủi ro đá lở rơi trúng bất ngờ ngay khi em đang chạy qua.',
          '',
          'Mái đá hoặc vách taluy lại chính là nơi đất đá có thể đổ xuống.',
          'Tiến gần khe suối làm em rơi vào đúng luồng bùn đá nếu trượt.',
        ],
        relatedLandmarkId: 'safe-ls-1',
      },
      {
        id: 'ls-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        prompt: 'Mô hình báo mưa ở khu vực lân cận cách vài cây số; lối tắt ven suối vẫn khô ráo nhưng đường vòng trên cao xa hơn.',
        sceneImageUrl: IMG_LS,
        sceneAlt: 'Minh họa tuyến đường ven suối vùng núi khi có mưa lân cận',
        sceneBadge: 'Lạng Sơn · 2/4',
        visualOptions: [
          { label: 'Đi tắt ven suối cho kịp giờ', costTag: 'Gần hơn nhưng có thể gặp lũ', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Tắt máy tiết kiệm pin đi tiếp', costTag: 'Đỡ hao pin nhưng mất liên lạc', artKind: 'turn_off_app' },
          { label: 'Đi đường vòng cao, báo người', costTag: 'Xa hơn nhưng tránh vùng suối', artKind: 'bypass_road' },
          { label: 'Chia nhóm dò đường trước sau', costTag: 'Nhanh nhưng khó hỗ trợ nhau', artKind: 'split_group' },
        ],
        correctIndex: 2,
        whyPrompt: 'Điều gì khiến lựa chọn trên hợp lý nhất?',
        whyOptions: [
          'Lối tắt khô ráo luôn đảm bảo không bao giờ có nước đổ về.',
          'Mưa đầu nguồn có thể dồn nước và bùn về suối rất nhanh.',
          'Tắt điện thoại giúp trời quang mây tạnh nhanh hơn thực tế.',
          'Chia lẻ mỗi bạn một hướng giúp giảm thời gian kiểm tra.',
        ],
        correctWhyIndex: 1,
        explanation: 'Dù ngay chỗ em chưa mưa, mưa ở khu vực lân cận/thượng nguồn vẫn có thể làm nước suối dâng và đất taluy trơn bất ngờ. Đường vòng trên cao tốn thêm thời gian nhưng tránh xa luồng nguy hiểm.',
        wrongCostNotes: [
          'Lũ quét hoặc sạt trượt có thể dồn từ thượng nguồn xuống dù chỗ em chưa mưa.',
          'Mất liên lạc khiến gia đình và thầy cô không biết tình hình của em.',
          '',
          'Đi lẻ làm giảm khả năng quan sát và hỗ trợ nhau khi có sự cố.',
        ],
        relatedLandmarkId: 'safe-ls-3',
      },
      {
        id: 'ls-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Điểm dự phòng',
        prompt: 'Một bạn cùng lớp bị trượt ngã nhẹ khi đường ẩm ướt. Nhóm cần nhớ loại địa điểm nào để sơ cứu và liên hệ người lớn?',
        sceneImageUrl: IMG_SHELTER,
        sceneAlt: 'Minh họa điểm trường và nhà văn hóa nền cao ráo',
        sceneBadge: 'Lạng Sơn · 3/4',
        visualOptions: [
          { label: 'Trạm y tế & nhà văn hóa cao', costTag: 'Có người lớn, cần đi vòng xa', artKind: 'first_aid' },
          { label: 'Gầm cầu tràn bê tông gần đó', costTag: 'Gần nhất nhưng dễ ngập đột ngột', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Bãi đất trống sát bờ khe núi', costTag: 'Thoáng nhưng gần dòng nước dâng', artKind: 'wait_under_eave' },
          { label: 'Tự băng bó rồi đi tắt qua dốc', costTag: 'Nhanh nhưng dễ trượt ngã lại', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Vì sao nhóm nên ưu tiên địa điểm đã chọn?',
        whyOptions: [
          'Bãi sát suối mát mẻ nên phù hợp nghỉ chân lâu dài hơn.',
          'Cầu tràn bê tông luôn che mưa kín đáo và chắc chắn nhất.',
          'Có mặt phẳng rộng, xa dốc và dễ gọi người lớn hỗ trợ.',
          'Tự xử lý rồi đi tiếp giúp lớp không phải dừng kế hoạch.',
        ],
        correctWhyIndex: 2,
        explanation: 'Trạm y tế hoặc nhà văn hóa đã được thầy cô/chính quyền xác minh có người lớn hỗ trợ sơ cứu và nằm xa taluy. Lưu ý các ghim trên bản đồ mô phỏng chỉ để minh họa cách học.',
        wrongCostNotes: [
          '',
          'Cầu tràn rất nguy hiểm nếu nước thượng nguồn đổ về đột ngột.',
          'Sát bờ khe núi không đảm bảo tránh trượt đất hoặc nước dâng.',
          'Chưa sơ cứu đúng cách và lại đi vào dốc ướt dễ gây chấn thương nặng hơn.',
        ],
        relatedLandmarkId: 'safe-ls-2',
      },
      {
        id: 'ls-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Giới hạn ứng dụng',
        prompt: 'Màn hình ứng dụng hiện màu xám "CHƯA RÕ" khi mất sóng ở vùng đồi núi. Em nên tin và làm theo điều gì?',
        sceneImageUrl: IMG_GREEN,
        sceneAlt: 'Minh họa học sinh và giáo viên thực hành quan sát an toàn',
        sceneBadge: 'Lạng Sơn · 4/4',
        visualOptions: [
          { label: 'Coi màu xám là đường ổn định', costTag: 'Tiện lợi nhưng hiểu sai dữ liệu', artKind: 'turn_off_app' },
          { label: 'Lắc mạnh máy để tìm lại sóng', costTag: 'Không giúp GPS chính xác thêm', artKind: 'gray_phone' },
          { label: 'Đợi ứng dụng hết xám mới đi', costTag: 'Chậm nhưng bỏ qua quan sát thật', artKind: 'wait_under_eave' },
          { label: 'Quan sát mắt, nghe tin trường', costTag: 'Chủ động hơn, không lệ thuộc máy', artKind: 'monitor_official' },
        ],
        correctIndex: 3,
        whyPrompt: 'Màu xám "CHƯA RÕ" trên màn hình có ý nghĩa gì?',
        whyOptions: [
          'Dữ liệu vị trí hoặc thời tiết đang thiếu, không thể kết luận.',
          'Mọi đoạn đường phía trước đều đã hết sạch nguy cơ sạt lở.',
          'Điện thoại đã gửi vị trí tự động tới đội cứu hộ địa phương.',
          'Hệ thống đã hoàn tất dự báo cho nhiều ngày tiếp theo.',
        ],
        correctWhyIndex: 0,
        explanation: 'Thiết bị và mô hình thời tiết đều có thể lỗi hoặc mất sóng. Khi thấy màu xám, ứng dụng đang trung thực báo "không biết" — tuyệt đối không hiểu nhầm thành an toàn; hãy quan sát thực địa và nghe người lớn/bản tin chính thức.',
        wrongCostNotes: [
          'Hiểu nhầm "chưa rõ" thành an toàn là lỗi nguy hiểm nhất khi dùng ứng dụng.',
          'Lắc máy chỉ làm rung cảm biến, không tạo thêm dữ liệu GPS đúng.',
          'Đứng chờ thụ động giữa mưa nguy hiểm hơn việc tự quan sát và báo người lớn.',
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
    title: 'Thử thách hình ảnh: An toàn bờ sông phù sa An Giang',
    badgeTitle: 'Người Gác Bờ An Giang',
    contextLocation: 'Ven sông, bờ kênh rạch vùng phù sa đồng bằng (bối cảnh minh họa)',
    summary: 'Nhận biết vết nứt mép bờ sông, chọn lối đi phía trong đê, tham gia giải pháp xanh giữ bờ và xử lý trung thực khi mất dữ liệu.',
    realEventNote: 'Tình huống giả định học tập về xói lở bờ sông vùng phù sa đồng bằng; không phải tường thuật sự kiện hay số liệu đã kiểm chứng.',
    sgkAnchor: 'Lịch sử và Địa lí 8 — đặc điểm tự nhiên Đồng bằng sông Cửu Long; Hoạt động trải nghiệm chủ đề thiên tai.',
    learningObjectives: [
      'Nhận diện vết nứt song song mép nước và cây nghiêng là dấu hiệu nguy hiểm.',
      'Ưu tiên lối nội đồng phía trong đê thay vì đường sát mép bờ.',
      'Hiểu vai trò của cây giữ bờ và bản tin chính thống địa phương.',
    ],
    recurrenceSchedule: 'Luyện tập cả mùa nước nổi lẫn giai đoạn nước rút nhanh.',
    recommendedBackupIds: ['safe-ag-1', 'safe-ag-2', 'safe-ag-3'],
    sourceNote: 'Kịch bản giáo dục minh họa của GreenMap — không phải bản tin cảnh báo thật.',
    questions: [
      {
        id: 'ag-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        prompt: 'Đi bộ ven bờ kênh sau mưa, em thấy vết nứt zíc-zắc song song mép nước và hàng chuối hơi nghiêng ra sông. Em làm gì?',
        sceneImageUrl: IMG_AG,
        sceneAlt: 'Minh họa bờ sông An Giang có vết nứt song song mép nước và cây nghiêng',
        sceneBadge: 'An Giang · 1/4',
        visualOptions: [
          { label: 'Lùi sâu vào trong, báo lớn', costTag: 'Phải đi vòng nhưng xa mép nứt', artKind: 'report_adult' },
          { label: 'Lại gần chụp ảnh gửi nhóm', costTag: 'Có ảnh nhanh nhưng rất rủi ro', artKind: 'check_crack' },
          { label: 'Đứng sát mép xem vết nứt dài', costTag: 'Rõ hơn nhưng đất có thể sụp', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Chạy ngang qua chỗ có cây ngả', costTag: 'Tới nhanh nhưng dễ kéo tụt đất', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Vì sao vết nứt song song mép sông đáng lo dù trời đã tạnh?',
        whyOptions: [
          'Chân bờ đất yếu vẫn có thể bị dòng chảy khoét rỗng bên dưới.',
          'Trời tạnh thì mặt bờ chắc chắn sẽ tự liền lại trong vài giờ.',
          'Cây nghiêng ra sông chỉ do nắng chiều chiếu một phía mà thôi.',
          'Đất sét phù sa luôn cứng hơn bê tông khi ngấm nhiều nước.',
        ],
        correctWhyIndex: 0,
        explanation: 'Nước sông có thể khoét hàm ếch dưới chân bờ ngay cả khi trời nắng. Thấy vết nứt mới song song mép nước hoặc cây nghiêng, hãy lùi sâu vào trong và báo ngay cho thầy cô, phụ huynh hoặc UBND xã.',
        wrongCostNotes: [
          '',
          'Mải chụp ảnh sát mép bờ là nguyên nhân thường gặp khiến rơi vào vùng sụt.',
          'Khối đất nứt có thể tách rời và sụp xuống nước trong tích tắc.',
          'Trọng lượng khi chạy tạo rung chấn lên khối đất đã yếu chân.',
        ],
        relatedLandmarkId: 'safe-ag-2',
      },
      {
        id: 'ag-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        prompt: 'Đoạn đường sát bờ kênh đang có vũng bùn trơn và lún nhẹ. Em chọn lộ trình nào để tới trường?',
        sceneImageUrl: IMG_AG,
        sceneAlt: 'Minh họa lối đi nội đồng phía trong đê xa bờ sông',
        sceneBadge: 'An Giang · 2/4',
        visualOptions: [
          { label: 'Đi sát rìa cỏ mép kênh nước', costTag: 'Tránh bùn nhưng sát chỗ yếu', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Nhảy qua vũng lún thật nhanh', costTag: 'Nhanh nhưng dễ trượt ngã mạnh', artKind: 'split_group' },
          { label: 'Rẽ vào đường bê tông nội đồng', costTag: 'Xa hơn nhưng tránh mép kênh', artKind: 'bypass_road' },
          { label: 'Chờ tại chỗ sát bờ cho khô', costTag: 'Đỡ bẩn giày nhưng gần vùng lún', artKind: 'wait_under_eave' },
        ],
        correctIndex: 2,
        whyPrompt: 'Điều gì khiến lộ trình em chọn hợp lý hơn?',
        whyOptions: [
          'Rìa cỏ ven sông thường chắc hơn nhiều so với đường bê tông.',
          'Tránh xa vùng chân bờ có thể bị khoét sâu dưới lớp đất mặt.',
          'Đi sát nước giúp dễ vớt cặp sách nếu chẳng may bị trượt chân.',
          'Đường nội đồng lúc nào cũng ngắn hơn tuyến thẳng ven sông.',
        ],
        correctWhyIndex: 1,
        explanation: 'Đi vòng vào lối bê tông phía trong đê tốn thêm vài phút nhưng đưa em rời xa vùng đất phù sa đang chịu tác động trực tiếp của dòng chảy và sóng.',
        wrongCostNotes: [
          'Mép cỏ ven kênh thường che giấu khoảng đất bị xói rỗng ngay bên dưới.',
          'Nhảy trên nền đất bùn ướt rất dễ mất thăng bằng hoặc gây lún thêm.',
          '',
          'Đứng chờ ngay sát đoạn lún kéo dài thời gian phơi mình trước rủi ro.',
        ],
        relatedLandmarkId: 'safe-ag-3',
      },
      {
        id: 'ag-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Hành động xanh',
        prompt: 'Chiến dịch cuối tuần của trường muốn góp phần hạn chế xói lở bờ kênh bền vững. Em ủng hộ thẻ hoạt động nào?',
        sceneImageUrl: IMG_GREEN,
        sceneAlt: 'Minh họa học sinh cùng giáo viên trồng cây giữ bờ trên nền đê xanh',
        sceneBadge: 'An Giang · 3/4',
        visualOptions: [
          { label: 'Tụ tập đông trên bờ kè nứt', costTag: 'Vui nhưng tăng tải trọng bờ', artKind: 'split_group' },
          { label: 'Trồng cây giữ bờ cùng thầy cô', costTag: 'Tốn công lâu dài, bảo vệ đất', artKind: 'green_photo', imageUrl: IMG_GREEN },
          { label: 'Móc thêm cát sát mép sông', costTag: 'Có cát đắp sân nhưng xói bờ', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Đăng tin chưa rõ lên mạng', costTag: 'Lan nhanh nhưng dễ gây hoang', artKind: 'gray_phone' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao hoạt động vừa chọn có giá trị lâu dài?',
        whyOptions: [
          'Rễ cây bản địa bám đất phù sa giúp giảm xói mòn do sóng.',
          'Đứng đông trên bờ kè giúp nén đất vết nứt liền lại ngay.',
          'Lấy cát sát bờ sông giúp dòng chảy êm hơn và đỡ sạt.',
          'Tin đồn chưa xác minh luôn chính xác hơn thông báo xã.',
        ],
        correctWhyIndex: 0,
        explanation: 'Trồng các loài cây giữ bờ (như bần, tre) theo hướng dẫn địa phương tạo bộ rễ liên kết lớp đất mặt, kết hợp với việc chỉ chia sẻ thông báo đã xác minh từ chính quyền.',
        wrongCostNotes: [
          'Tập trung đông người làm tăng áp lực thẳng đứng lên đoạn kè yếu.',
          '',
          'Móc đất cát sát mép nước khiến dòng chảy khoét sâu chân bờ nhanh hơn.',
          'Tin chưa kiểm chứng dễ gây hiểu nhầm và làm chậm việc ứng phó đúng.',
        ],
        relatedLandmarkId: 'safe-ag-1',
      },
      {
        id: 'ag-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Giới hạn ứng dụng',
        prompt: 'Mưa vừa dứt nhưng bản đồ vẫn ghi "điểm dự phòng minh họa — chưa kiểm chứng". Em cần làm gì trước khi chọn nơi chờ?',
        sceneImageUrl: IMG_SHELTER,
        sceneAlt: 'Minh họa điểm trường khu dân cư nền cao ráo',
        sceneBadge: 'An Giang · 4/4',
        visualOptions: [
          { label: 'Tin ngay tọa độ ghim trên máy', costTag: 'Nhanh nhưng có thể sai lệch', artKind: 'turn_off_app' },
          { label: 'Tự vẽ thêm nhiều ghim mới', costTag: 'Đông ghim nhưng chưa xác minh', artKind: 'check_crack' },
          { label: 'Tắt bản đồ, đi đường quen cũ', costTag: 'Quen nhưng bỏ qua thông báo mới', artKind: 'wait_under_eave' },
          { label: 'Hỏi thầy cô và chính quyền xã', costTag: 'Mất công hỏi nhưng đúng thật', artKind: 'monitor_official' },
        ],
        correctIndex: 3,
        whyPrompt: 'Tại sao không được tin tuyệt đối các ghim minh họa?',
        whyOptions: [
          'Ghim trên bản đồ mô phỏng chưa qua khảo sát cao độ thật.',
          'Mọi địa điểm trên Internet đều được kiểm tra hằng giờ.',
          'Điện thoại tự động biết nơi nào không bao giờ bị ngập.',
          'Nhà trường không cần biết học sinh đi theo tuyến đường nào.',
        ],
        correctWhyIndex: 0,
        explanation: 'Trong GreenMap phiên bản học tập, các ghim dự phòng chỉ mang tính minh họa. Em và gia đình cần xác minh trước với thầy cô và chính quyền địa phương xem đâu là điểm tập trung thật.',
        wrongCostNotes: [
          '',
          'Tự gắn ghim mà không kiểm chứng dễ gây nhầm lẫn cho cả lớp.',
          'Đường quen vẫn có thể xuất hiện vết nứt mới sau mưa hoặc triều.',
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
    title: 'Thử thách hình ảnh: Triều cường & bờ bao Cần Thơ',
    badgeTitle: 'Hiệp Sĩ Chống Ngập Cần Thơ',
    contextLocation: 'Đường ven sông, bờ bao đô thị khi triều cường kèm mưa (bối cảnh minh họa)',
    summary: 'Luyện kỹ năng tránh cột điện và vũng ngập che ổ gà, chọn trục đường cao, nhận biết rủi ro nền đường và đọc đúng dữ liệu thời tiết.',
    realEventNote: 'Tình huống giả định học tập về ngập triều cường và sạt lở bờ bao; không phải tường thuật sự kiện, ngày giờ hay mực nước thật.',
    sgkAnchor: 'Lịch sử và Địa lí 8 — chế độ nước sông và triều vùng hạ lưu; Hoạt động trải nghiệm kỹ năng an toàn mùa mưa.',
    learningObjectives: [
      'Nhận diện nguy cơ điện giật và hố sâu ẩn dưới mặt đường ngập triều.',
      'Chủ động đổi trục đường cao và liên lạc phụ huynh tại điểm chờ phù hợp.',
      'Hiểu vì sao ước tính mưa trên ứng dụng không thay thế bản tin chính thức.',
    ],
    recurrenceSchedule: 'Luyện tập trước các đợt triều cường lớn và mùa mưa.',
    recommendedBackupIds: ['safe-ct-1', 'safe-ct-2', 'safe-ct-3'],
    sourceNote: 'Kịch bản giáo dục minh họa của GreenMap — không phải bản tin cảnh báo thật.',
    questions: [
      {
        id: 'ct-q1',
        conceptTag: 'dau-hieu',
        conceptLabel: 'Dấu hiệu sớm',
        prompt: 'Chiều tan học gặp triều dâng kèm mưa. Mặt đường ven sông ngập lấp xấp, phủ rêu và gần đó có cột đèn. Em chọn thẻ nào?',
        sceneImageUrl: IMG_CT,
        sceneAlt: 'Minh họa đường ven sông Cần Thơ ngập triều cường gần cột đèn',
        sceneBadge: 'Cần Thơ · 1/4',
        visualOptions: [
          { label: 'Chạy xe thật nhanh qua chỗ ngập', costTag: 'Nhanh nhưng che khuất ổ gà', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Rẽ trục cao, gọi phụ huynh đón', costTag: 'Chờ thêm nhưng xa nước sâu', artKind: 'call_family' },
          { label: 'Đứng nép sát cột đèn chờ rút', costTag: 'Gọn nhưng nguy cơ rò điện', artKind: 'streetlamp_rain' },
          { label: 'Rủ bạn lội ven bờ bao cho vui', costTag: 'Mát nhưng sát mép nước xoáy', artKind: 'split_group' },
        ],
        correctIndex: 1,
        whyPrompt: 'Vì sao phải tránh xa cột điện và vũng nước đục khi mưa ngập?',
        whyOptions: [
          'Nước có thể che hố ga, ổ gà và tiềm ẩn rủi ro rò điện.',
          'Đứng sát cột điện sắt giúp điện thoại bắt sóng mạnh hơn.',
          'Đạp xe nhanh giúp bánh xe nổi hẳn lên trên mặt nước.',
          'Vũng nước đục luôn nông hơn vỉa hè dọc bờ sông.',
        ],
        correctWhyIndex: 0,
        explanation: 'Nước đục che khuất hoàn toàn miệng cống, ổ gà và đoạn bờ bao sụt; cột đèn/hộp điện khi mưa ngập luôn tiềm ẩn nguy cơ mất an toàn điện. Rẽ trục cao và báo phụ huynh là lựa chọn khôn ngoan.',
        wrongCostNotes: [
          'Xe lao nhanh dễ sụp ổ gà, trượt ngã hoặc bị sóng nước làm mất lái.',
          '',
          'Rò rỉ điện khi mưa ngập đặc biệt nguy hiểm gần cột đèn và tủ điện.',
          'Sát mép bờ bao nước sâu dễ trượt chân hoặc rơi xuống vùng sạt.',
        ],
        relatedLandmarkId: 'safe-ct-1',
      },
      {
        id: 'ct-q2',
        conceptTag: 'tuyen-duong',
        conceptLabel: 'Chọn tuyến',
        prompt: 'Một đoạn đường bê tông ven sông vẫn còn mới nhưng có vết nứt và nước tràn mép. Em giải thích và chọn hướng đi thế nào?',
        sceneImageUrl: IMG_CT,
        sceneAlt: 'Minh họa trục đường cao tránh tuyến ven sông khi nước tràn bờ bao',
        sceneBadge: 'Cần Thơ · 2/4',
        visualOptions: [
          { label: 'Đi tiếp vì mặt đường còn mới', costTag: 'Tiện nhưng bỏ qua vết nứt', artKind: 'check_crack' },
          { label: 'Chạy sát mép ngoài nhìn sông', costTag: 'Thoáng nhưng rất sát bờ yếu', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Đổi sang trục đường cao bên trong', costTag: 'Xa hơn chút, tránh bờ bao', artKind: 'bypass_road' },
          { label: 'Xuống xếp bao cát cùng bạn bè', costTag: 'Nhiệt tình nhưng quá sức', artKind: 'split_group' },
        ],
        correctIndex: 2,
        whyPrompt: 'Vì sao mặt đường bê tông mới vẫn có thể sụt bất ngờ?',
        whyOptions: [
          'Đường bê tông mới hoàn toàn không chịu tác động của nước.',
          'Chỉ có động đất mới làm nứt được lớp nhựa đường ven sông.',
          'Nước mưa và dòng chảy có thể bào mòn lớp đất nền phía dưới.',
          'Nước tràn mặt đường giúp lớp nền bê tông kết dính hơn.',
        ],
        correctWhyIndex: 2,
        explanation: 'Dòng chảy sông và triều cường lên xuống có thể làm rỗng phần đất nền bên dưới lớp bê tông. Học sinh không nên đi vào hay tự xuống nước xử lý mép bờ bao đang nứt.',
        wrongCostNotes: [
          'Lớp mặt cứng có thể che giấu khoảng đất rỗng ngay bên dưới.',
          'Đứng sát mép sông làm em đứng ngay trên phần bờ dễ sạt nhất.',
          '',
          'Học sinh tuyệt đối không tự xử lý nước xoáy hay bờ bao nứt.',
        ],
        relatedLandmarkId: 'safe-ct-3',
      },
      {
        id: 'ct-q3',
        conceptTag: 'diem-tru',
        conceptLabel: 'Điểm dự phòng',
        prompt: 'Nước tràn vào gần đường về nhà, nhóm cần báo tin và chờ người lớn. Thẻ hành động nào phù hợp nhất với lứa tuổi học sinh?',
        sceneImageUrl: IMG_SHELTER,
        sceneAlt: 'Minh họa nhà văn hóa phường và điểm trường chờ người lớn đón',
        sceneBadge: 'Cần Thơ · 3/4',
        visualOptions: [
          { label: 'Về nhà văn hóa phường báo tin', costTag: 'An tâm hơn, chờ ba mẹ đón', artKind: 'shelter_photo', imageUrl: IMG_SHELTER },
          { label: 'Đứng quay video sát mép nước', costTag: 'Có clip nhưng rất nguy hiểm', artKind: 'check_crack' },
          { label: 'Tự kéo bao cát chặn dòng nước', costTag: 'Giúp nhanh nhưng mất an toàn', artKind: 'danger_photo', imageUrl: IMG_DANGER },
          { label: 'Tách nhóm mạnh ai nấy chạy về', costTag: 'Nhanh nhưng khó liên lạc nhau', artKind: 'split_group' },
        ],
        correctIndex: 0,
        whyPrompt: 'Điều gì quan trọng nhất khi học sinh gặp đoạn bờ bao tràn nước?',
        whyOptions: [
          'Ưu tiên giữ an toàn cho mình và báo sớm cho người lớn.',
          'Quay video sát mép nước trước khi rời khỏi khu vực.',
          'Chứng tỏ bản lĩnh bằng cách tự mình lội kiểm tra độ sâu.',
          'Không cần báo gia đình nếu vẫn tự thấy đường về quen.',
        ],
        correctWhyIndex: 0,
        explanation: 'Ưu tiên số một là rời khỏi mép nước và báo tin kịp thời cho thầy cô, phụ huynh hoặc chính quyền địa phương. Chờ nhau theo nhóm ở điểm chờ phù hợp giúp gia đình đón dễ dàng.',
        wrongCostNotes: [
          '',
          'Đứng sát mép nước để quay phim khiến học sinh không kịp tránh khi sạt lở.',
          'Nước tràn có lực đẩy rất mạnh và ẩn chứa nhiều vật sắc nhọn bên dưới.',
          'Tách lẻ làm tăng rủi ro lạc nhau và khó theo dõi tình hình từng bạn.',
        ],
        relatedLandmarkId: 'safe-ct-2',
      },
      {
        id: 'ct-q4',
        conceptTag: 'gioi-han-du-lieu',
        conceptLabel: 'Giới hạn ứng dụng',
        prompt: 'Ứng dụng ghi "mô hình chưa ghi nhận mưa", nhưng ngoài trời mây đen kéo tới và đường bắt đầu ngập triều. Em làm gì?',
        sceneImageUrl: IMG_GREEN,
        sceneAlt: 'Minh họa học sinh kiểm tra thực địa và bản tin chính thức',
        sceneBadge: 'Cần Thơ · 4/4',
        visualOptions: [
          { label: 'Tin máy không mưa nên đi tiếp', costTag: 'Nhanh nhưng bỏ qua thực tế', artKind: 'turn_off_app' },
          { label: 'Coi màu sáng là hết triều dâng', costTag: 'Hiểu nhầm phần ước tính mưa', artKind: 'gray_phone' },
          { label: 'Gửi thêm ảnh lên mạng để hỏi', costTag: 'Nhiều ý kiến nhưng chưa chuẩn', artKind: 'check_crack' },
          { label: 'Quan sát thật và xem tin chính', costTag: 'Chủ động đổi hướng kịp thời', artKind: 'monitor_official' },
        ],
        correctIndex: 3,
        whyPrompt: 'Vì sao ước tính mưa không đủ để quyết định đường ngập triều?',
        whyOptions: [
          'Mô hình mưa trên ô rộng chỉ ước tính, không đo triều cường.',
          'Trời có mây đen luôn báo hiệu thời tiết sẽ tạnh ráo ngay.',
          'Triều cường chỉ xảy ra khi khu vực đó có mưa rất to.',
          'Ứng dụng luôn chính xác hơn thông báo của nhà trường.',
        ],
        correctWhyIndex: 0,
        explanation: 'Open-Meteo chỉ là mô hình ước tính mưa theo ô lưới rộng, không đo trực tiếp mực triều sông Hậu hay từng con hẻm. Luôn ưu tiên quan sát thực tế và bản tin chính thức của VNDMS/KTTV/nhà trường.',
        wrongCostNotes: [
          'Tin mù quáng vào dự báo máy khiến em đi thẳng vào đoạn đường đang ngập.',
          'Chưa có mưa không đồng nghĩa với hết triều cường hay đường khô ráo.',
          'Bình luận mạng không thay thế được cảnh báo chính thức tại địa phương.',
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
