import type { OpenProvinceId } from '../types';

export type GameStage =
  | 'observe'
  | 'signs'
  | 'predict'
  | 'decide'
  | 'consequence'
  | 'explain'
  | 'result';

export type HazardKind =
  | 'mountain-flood'
  | 'landslide'
  | 'frost'
  | 'urban-flood'
  | 'riverbank-erosion'
  | 'salinity'
  | 'coastal-erosion'
  | 'subsidence'
  | 'drought-salinity'
  | 'tide-rain-flood';

export type MechanicKind =
  | 'route-timeline'
  | 'slope-detective'
  | 'allocation'
  | 'schedule-route'
  | 'budget-inspect'
  | 'gate-control'
  | 'placement'
  | 'balance'
  | 'weekly-allocation'
  | 'dual-control';

/** Điểm chạm trên cảnh. x, y tính theo phần trăm khung cảnh (0..100). */
export interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  isSignal: boolean;
  explain: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  icon: string;
}

export interface DecisionChoice {
  id: string;
  label: string;
  icon: string;
  detail: string;
  /** 0..1 — chất lượng quyết định trong mô phỏng. */
  quality: number;
  consequence: string;
  /** 0..1 — càng cao hậu quả trên cảnh càng nặng. */
  sceneLevel: number;
}

export interface SliderSpec {
  id: string;
  label: string;
  icon: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  initial: number;
  lowLabel: string;
  highLabel: string;
}

export interface AllocSpec {
  id: string;
  label: string;
  icon: string;
  min: number;
  max: number;
  initial: number;
}

export interface PlacementSpot {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  /** 0..1 — mức phù hợp của vị trí trong mô phỏng. */
  quality: number;
  consequence: string;
  /** 0..1 — càng cao hậu quả trên cảnh càng nặng. */
  sceneLevel: number;
}

export interface MechanicConfig {
  kind: MechanicKind;
  mode: 'choice' | 'sliders' | 'allocation' | 'placement';
  prompt: string;
  hint: string;
  choices?: DecisionChoice[];
  sliders?: SliderSpec[];
  idealRanges?: Record<string, [number, number]>;
  allocations?: AllocSpec[];
  budget?: number;
  idealAllocations?: Record<string, number>;
  placements?: PlacementSpot[];
  maxPlacements?: number;
  consequenceGood: string;
  consequenceMid: string;
  consequenceBad: string;
}

export interface SourceRef {
  claim: string;
  sourceOrg: string;
  publishedAt: string;
  verified: boolean;
  note: string;
}

export interface GameLesson {
  id: string;
  provinceId: OpenProvinceId;
  provinceName: string;
  hazard: HazardKind;
  title: string;
  lessonTitle: string;
  difficulty: 1 | 2 | 3;
  durationMin: number;
  learningObjectives: string[];
  intro: string;
  watchFor: string;
  hotspots: Hotspot[];
  predict: {
    prompt: string;
    options: ChoiceOption[];
    correctOptionId: string;
    why: string;
  };
  mechanic: MechanicConfig;
  explain: {
    objectiveCauses: string[];
    subjectiveCauses: string[];
    safetyActions: string[];
    simulationLimit: string;
  };
  actionMission: {
    prompt: string;
    options: ChoiceOption[];
    correctOptionId: string;
    why: string;
  };
  badgeTitle: string;
  sources: SourceRef[];
}

export interface DecisionValue {
  choiceId?: string;
  sliders?: Record<string, number>;
  allocations?: Record<string, number>;
  placementIds?: string[];
}

export interface Outcome {
  quality: number;
  level: 'good' | 'mid' | 'bad';
  sceneLevel: number;
  headline: string;
  detail: string;
}

export interface GameResult {
  lessonId: string;
  score: number;
  stars: number;
  badgeTitle: string | null;
}
