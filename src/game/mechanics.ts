import type {
  DecisionValue,
  GameLesson,
  MechanicConfig,
  Outcome,
} from './gameTypes';

// Đánh giá quyết định của học sinh -> Outcome. Hàm thuần, không crash với
// dữ liệu thiếu/NaN: mọi trường hợp hỏng đều trả quality 0, level 'bad'.

type Level = Outcome['level'];

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

const clamp01 = (v: number): number => (Number.isFinite(v) ? clamp(v, 0, 1) : 0);

/** Số hữu hạn hoặc 0 (NaN/Infinity/thiếu đều thành 0). */
const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : 0;

export function levelForQuality(quality: number): Level {
  const q = clamp01(quality);
  if (q >= 0.75) return 'good';
  if (q >= 0.45) return 'mid';
  return 'bad';
}

function consequenceFor(mechanic: MechanicConfig, level: Level): string {
  const text =
    level === 'good'
      ? mechanic.consequenceGood
      : level === 'mid'
        ? mechanic.consequenceMid
        : mechanic.consequenceBad;
  return typeof text === 'string' && text.trim() ? text : '';
}

/** headline = câu đầu của hậu quả, detail = toàn văn. */
function splitConsequence(text: string): { headline: string; detail: string } {
  const clean = (text ?? '').trim();
  if (!clean) return { headline: '', detail: '' };
  const match = clean.match(/^[^.!?…]+[.!?…]/);
  const headline = match ? match[0].trim() : clean;
  return { headline, detail: clean };
}

function makeOutcome(
  mechanic: MechanicConfig,
  quality: number,
  sceneLevel: number,
  consequenceOverride?: string | null
): Outcome {
  const q = clamp01(quality);
  const level = levelForQuality(q);
  const text =
    consequenceOverride && consequenceOverride.trim()
      ? consequenceOverride
      : consequenceFor(mechanic, level);
  const { headline, detail } = splitConsequence(text);
  return {
    quality: q,
    level,
    sceneLevel: Number.isFinite(sceneLevel) ? clamp(sceneLevel, 0.1, 0.95) : 0.95,
    headline,
    detail,
  };
}

function badOutcome(mechanic: MechanicConfig): Outcome {
  return makeOutcome(mechanic, 0, 0.95);
}

// --- choice ---------------------------------------------------------------
function evaluateChoice(mechanic: MechanicConfig, decision: DecisionValue): Outcome {
  const choices = Array.isArray(mechanic.choices) ? mechanic.choices : [];
  const picked = decision?.choiceId
    ? choices.find((c) => c && c.id === decision.choiceId)
    : undefined;
  if (!picked) return badOutcome(mechanic); // chưa chọn / id lạ -> 0 điểm
  const quality = clamp01(num(picked.quality));
  const sceneLevel = Number.isFinite(picked.sceneLevel)
    ? picked.sceneLevel
    : 1 - quality;
  return makeOutcome(mechanic, quality, sceneLevel, picked.consequence);
}

// --- placement ------------------------------------------------------------
function evaluatePlacement(mechanic: MechanicConfig, decision: DecisionValue): Outcome {
  const spots = Array.isArray(mechanic.placements) ? mechanic.placements : [];
  const ids = Array.isArray(decision?.placementIds) ? decision.placementIds : [];
  const picked = [...new Set(ids)]
    .map((id) => spots.find((s) => s && s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  if (picked.length === 0) return badOutcome(mechanic);

  const avg = picked.reduce((sum, s) => sum + clamp01(num(s.quality)), 0) / picked.length;
  const maxPlacements =
    typeof mechanic.maxPlacements === 'number' && mechanic.maxPlacements > 0
      ? mechanic.maxPlacements
      : picked.length;
  // Thiếu điểm đặt (thiếu cây) -> phạt tỉ lệ theo số điểm còn thiếu.
  const fillRatio = clamp01(picked.length / maxPlacements);
  let quality = clamp01(avg * fillRatio);
  // Hậu quả của điểm yếu nhất đã chọn giải thích kết quả rõ nhất.
  const weakest = [...picked].sort(
    (a, b) => clamp01(num(a.quality)) - clamp01(num(b.quality))
  )[0];
  // 0.3.2 (làn D, ag-sat-bo-bien): trung bình pha loãng vị trí chết cây —
  // tổ hợp chứa "vùng nước sâu xa bờ" (quality 0,15) + 2 vị trí tốt từng
  // đạt avg ~0,67 và lấy 3 sao nhờ điểm bù. Vị trí yếu nhất < 0,35 thì
  // quality bị trần 0,44 (dưới ngưỡng mid): engine cho 0 sao/không huy
  // hiệu như quyết định nguy hiểm ở các mode khác.
  if (weakest && clamp01(num(weakest.quality)) < 0.35) {
    quality = Math.min(quality, 0.44);
  }
  return makeOutcome(mechanic, quality, 1 - quality, weakest?.consequence);
}

// --- sliders --------------------------------------------------------------
// P0-11 (vòng 3): falloff cũ 1 - d/span rồi lấy trung bình cho phép kéo mọi
// thanh về giữa 50 đạt quality 0,80-0,95 (94-99 điểm, 3 sao) và không chạm
// initial cũng 0,53-0,62. Công thức mới:
//   s(thanh) = 1 nếu trong ideal range;
//              ngoài: max(1 - d/(0,3*span), 0,1*(1 - d/span)) kẹp [0,1]
//              (dốc: lệch 30% span là gần 0, còn đuôi nhỏ để vẫn có gradation
//               khi cải thiện từng phần; đơn điệu theo khoảng cách tới ideal)
//   quality  = TÍCH các s (logic AND: mọi điều khiển phải cùng đúng hướng,
//              một thanh sai kéo cả phương án xuống — vd đóng cống mà không
//              canh thời điểm lấy nước thì nước mặn vẫn vào).
// Kiểm chứng trên 4 bài sliders thật: midpoint 50 -> quality 0,08-0,58
// (≤0,6), initial không chạm -> ~0,00 (≤0,55), trong ideal -> 1,0.
function sliderScore(distance: number, span: number): number {
  if (distance <= 0) return 1;
  const steep = 1 - distance / (0.3 * span);
  const tail = 0.1 * (1 - distance / span);
  return clamp01(Math.max(steep, tail));
}

/**
 * Hậu quả thanh kéo sinh theo thanh THẬT đang lệch khỏi khoảng cân bằng
 * mô phỏng, không dùng câu tĩnh theo level: câu tĩnh từng báo "mặt đất hạ
 * nhanh" cho ag-sut-lun khi bơm = 0 (lệch phía thiếu nước dùng, không phải
 * bơm quá mạnh). Mọi thanh trong khoảng -> null, dùng consequenceGood.
 */
function sliderConsequence(
  off: Array<{ label: string; direction: 'thấp' | 'cao' }>
): string | null {
  if (off.length === 0) return null;
  const parts = off.map(
    (o) => `${o.label} đang ${o.direction} hơn khoảng cân bằng mô phỏng`
  );
  return `Trong mô phỏng, ${parts.join('; ')}. Phần còn lệch này là nguyên nhân chính khiến kết quả của lượt này chưa tốt; hãy chỉnh riêng phần lệch rồi xem lại.`;
}

/**
 * ct-xam-nhap-man (0.3.9, mục 3): đóng kín hoàn toàn cửa cống (độ mở 0%)
 * khi nước ngoài kênh đang mặn là lựa chọn sai của bài — khoảng lý tưởng
 * mô phỏng là khép gần kín [5,25]%, không phải đóng kín. Công thức
 * sliderScore chung chỉ trừ khoảng cách 5 điểm nên 0% + canh đúng thời
 * điểm từng đạt quality 0,833 (level good, qua cổng huy hiệu >= 0,75 của
 * engine) và hiện consequenceGood mô tả "khép gần kín (không đóng kín
 * hoàn toàn)" — hậu quả không khớp lựa chọn thật. Sửa riêng bài này:
 * quality bị trần 0,44 (dưới ngưỡng 0,45 của engine -> 0 sao, không huy
 * hiệu, cùng idiom trần lựa chọn nguy hiểm ở placement/allocation) và
 * hậu quả sinh theo lựa chọn đóng kín thật. Chỉ áp cho đúng bài này;
 * các bài sliders khác (kể cả cống triều ideal [0,30]) không đổi.
 */
const SALINITY_CLOSED_GATE_CAP = 0.44;
const SALINITY_CLOSED_GATE_CONSEQUENCE =
  'Trong mô phỏng, đóng kín hoàn toàn cửa cống (0%) khi nước ngoài kênh đang mặn khiến mặn đã vào kênh và ruộng phía trong, cùng mặn ngấm trong đất, rễ và nước ngầm, không được tiêu thoát hay rửa trôi; cống đóng kín cũng cản trao đổi nước và thủy sản, bể trữ không được bổ sung nước ngọt nên lúa vẫn vàng cháy mép lá và sinh hoạt thiếu nước dần.';

function evaluateSliders(
  mechanic: MechanicConfig,
  decision: DecisionValue,
  lessonId?: string
): Outcome {
  const sliders = Array.isArray(mechanic.sliders) ? mechanic.sliders : [];
  if (sliders.length === 0) return badOutcome(mechanic);
  const values = decision?.sliders ?? {};
  const idealRanges = mechanic.idealRanges ?? {};

  let quality = 1;
  const off: Array<{ label: string; direction: 'thấp' | 'cao' }> = [];
  for (const slider of sliders) {
    const range = slider ? idealRanges[slider.id] : undefined;
    const value = slider ? values[slider.id] : undefined;
    if (
      !slider ||
      !Array.isArray(range) ||
      range.length < 2 ||
      !Number.isFinite(range[0]) ||
      !Number.isFinite(range[1]) ||
      typeof value !== 'number' ||
      !Number.isFinite(value)
    ) {
      return badOutcome(mechanic); // thanh thiếu dữ liệu/NaN -> quyết định hỏng
    }
    const lo = Math.min(range[0], range[1]);
    const hi = Math.max(range[0], range[1]);
    const distance = value < lo ? lo - value : value > hi ? value - hi : 0;
    const span =
      Number.isFinite(slider.max) && Number.isFinite(slider.min) && slider.max > slider.min
        ? slider.max - slider.min
        : hi - lo > 0
          ? hi - lo
          : 1;
    quality *= sliderScore(distance, span);
    if (distance > 0) {
      off.push({
        label:
          typeof slider.label === 'string' && slider.label.trim()
            ? slider.label
            : slider.id,
        direction: value < lo ? 'thấp' : 'cao',
      });
    }
  }
  quality = clamp01(quality);
  // Đóng kín hoàn toàn (0%) ở ct-xam-nhap-man: trần quality + hậu quả
  // riêng khớp lựa chọn thật, ưu tiên trên sliderConsequence chung
  // (xem SALINITY_CLOSED_GATE_CAP ở trên).
  const gateOpening = values['do-mo-cong'];
  if (
    lessonId === 'ct-xam-nhap-man' &&
    typeof gateOpening === 'number' &&
    Number.isFinite(gateOpening) &&
    gateOpening <= 0
  ) {
    quality = Math.min(quality, SALINITY_CLOSED_GATE_CAP);
    return makeOutcome(
      mechanic,
      quality,
      1 - quality,
      SALINITY_CLOSED_GATE_CONSEQUENCE
    );
  }
  return makeOutcome(mechanic, quality, 1 - quality, sliderConsequence(off));
}

// --- allocation -----------------------------------------------------------
/**
 * Hậu quả phân bổ sinh theo phân bổ THẬT (actual so với ideal từng nhóm),
 * không dùng câu tĩnh theo level: câu tĩnh từng báo "Nước uống thiếu hụt"
 * cho phân bổ uống 12/lúa 8/tôm 0 ở ag-han-man (uống dư, tôm bị bỏ trắng).
 * Chỉ nêu thiếu cho nhóm cấp dưới mức cần mô phỏng, chỉ nêu dư cho nhóm
 * cấp trên mức cần; mọi nhóm vừa đủ thì trả null để dùng consequenceGood.
 */
function allocationConsequence(
  rows: Array<{ label: string; actual: number; ideal: number | null }>,
  spent: number,
  budget: number | null
): string | null {
  const severe: string[] = [];
  const mild: string[] = [];
  const excess: string[] = [];
  for (const row of rows) {
    if (row.ideal === null) continue;
    if (row.ideal === 0) {
      if (row.actual > 0) excess.push(row.label);
      continue;
    }
    const ratio = row.actual / row.ideal;
    if (row.actual <= 0) severe.push(`${row.label} không được cấp phần nào`);
    else if (ratio <= 0.5) severe.push(`${row.label} thiếu hụt rõ`);
    else if (ratio < 0.85) mild.push(`${row.label} còn thiếu một phần`);
    else if (ratio > 1.25) excess.push(row.label);
  }
  if (severe.length === 0 && mild.length === 0 && excess.length === 0) {
    return null; // phân bổ vừa đủ mọi nhóm -> consequence theo level
  }
  const sentences: string[] = [];
  const deficits = [...severe, ...mild];
  if (deficits.length > 0) {
    sentences.push(`Trong mô phỏng, ${deficits.join('; ')}.`);
  }
  if (excess.length > 0) {
    sentences.push(
      deficits.length > 0
        ? `${excess.join('; ')} được cấp nhiều hơn mức cần trong mô phỏng, phần dư đó không tự bù được cho nhóm còn thiếu.`
        : `${excess.join('; ')} được cấp nhiều hơn mức cần trong mô phỏng, phần dư không tạo thêm lợi ích tương ứng.`
    );
  }
  if (budget !== null && spent > budget) {
    sentences.push('Tổng phần đã cấp còn vượt lượng dự trữ mô phỏng của tuần này.');
  }
  return sentences.join(' ');
}

function evaluateAllocation(mechanic: MechanicConfig, decision: DecisionValue): Outcome {
  const groups = Array.isArray(mechanic.allocations) ? mechanic.allocations : [];
  if (groups.length === 0) return badOutcome(mechanic);
  const amounts = decision?.allocations ?? {};
  const ideals = mechanic.idealAllocations ?? {};
  const budget =
    typeof mechanic.budget === 'number' && Number.isFinite(mechanic.budget) && mechanic.budget > 0
      ? mechanic.budget
      : null;

  // P1-4 (vòng 3): trung bình tuyến tính cũ cho chia đều quality
  // 0,765-0,822 (level good) ở cả 3 bài phân bổ. Công thức mới: điểm nhóm
  // g = clamp01(1 - |actual-ideal|/ideal), quality = trung bình g^3 —
  // lệch tương đối bị phạt lũy thừa nên chia đều chỉ còn 0,47-0,60 (≤0,65),
  // optimum vẫn 1,0, lệch ~10% mỗi nhóm còn ~0,73.
  let totalScore = 0;
  let spent = 0;
  let essentialZeroCount = 0;
  const rows: Array<{ label: string; actual: number; ideal: number | null }> = [];
  for (const group of groups) {
    if (!group) continue;
    const actual = Math.max(0, num(amounts[group.id]));
    spent += actual;
    const idealRaw = ideals[group.id];
    const ideal =
      typeof idealRaw === 'number' && Number.isFinite(idealRaw) ? Math.max(0, idealRaw) : null;
    rows.push({
      label: typeof group.label === 'string' && group.label.trim() ? group.label : group.id,
      actual,
      ideal,
    });
    let groupScore: number;
    if (ideal === null) {
      // Không có mức lý tưởng khai báo: chỉ tính việc có cấp hay không.
      groupScore = actual > 0 ? 1 : 0;
    } else if (ideal === 0) {
      groupScore = actual === 0 ? 1 : clamp01(1 - actual / (budget ?? actual));
    } else {
      groupScore = clamp01(1 - Math.abs(actual - ideal) / ideal);
    }
    totalScore += Math.pow(groupScore, 3);
    // AllocSpec hiện không có cờ essential -> mặc định mọi nhóm là thiết yếu;
    // nếu types bổ sung essential:false sau này thì nhóm đó được miễn phạt.
    const essential = (group as { essential?: boolean }).essential !== false;
    if (essential && actual <= 0 && (ideal === null || ideal > 0)) {
      essentialZeroCount += 1;
    }
  }

  let quality = clamp01(totalScore / groups.length);
  // Nhóm thiết yếu bị bỏ trắng -> trần 0,44 (dưới ngưỡng mid 0,45, tức
  // ≤ trần 0,5 yêu cầu): bỏ trắng nước uống không còn đạt tổng 80/2 sao
  // nhờ phần còn lại hoàn hảo, mà bị trần tổng 64 của engine (P1-1).
  if (essentialZeroCount > 0) quality = Math.min(quality, 0.44);
  // Vượt ngân sách -> phạt mạnh theo mức vượt tương đối.
  if (budget !== null && spent > budget) {
    quality *= clamp01(1 - (2 * (spent - budget)) / budget);
  }
  quality = clamp01(quality);
  return makeOutcome(
    mechanic,
    quality,
    1 - quality,
    allocationConsequence(rows, spent, budget)
  );
}

export function evaluateMechanic(lesson: GameLesson, decision: DecisionValue): Outcome {
  const mechanic = lesson?.mechanic as MechanicConfig | undefined;
  if (!mechanic || typeof mechanic !== 'object') {
    return { quality: 0, level: 'bad', sceneLevel: 0.95, headline: '', detail: '' };
  }
  try {
    switch (mechanic.mode) {
      case 'choice':
        return evaluateChoice(mechanic, decision ?? {});
      case 'placement':
        return evaluatePlacement(mechanic, decision ?? {});
      case 'sliders':
        return evaluateSliders(mechanic, decision ?? {}, lesson.id);
      case 'allocation':
        return evaluateAllocation(mechanic, decision ?? {});
      default:
        return badOutcome(mechanic);
    }
  } catch {
    return badOutcome(mechanic);
  }
}
