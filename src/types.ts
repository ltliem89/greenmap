export type LatLngTuple = [lat: number, lng: number];
export interface LatLng {
  lat: number;
  lng: number;
}

export type Bounds = [southWest: LatLngTuple, northEast: LatLngTuple];
export type OpenProvinceId = 'lang-son' | 'an-giang' | 'can-tho';
export type ProvinceStatus = 'open' | 'locked';
export type RiskType = 'landslide' | 'slippery' | 'flood' | 'erosion';
export type RiskLevel = 1 | 2 | 3;

export type RiskGeometry =
  | { kind: 'circle'; center: LatLngTuple; radiusM: number }
  | { kind: 'polygon'; ring: LatLngTuple[] };

export interface ProvinceTheme {
  accent: string;
  soft: string;
  heroFill: string;
  selFill: string;
}

export interface Province {
  id: string;
  name: string;
  status: ProvinceStatus;
  regionLabel?: string;
  hazardSummary?: string;
  center?: LatLngTuple;
  bounds?: Bounds;
  theme?: ProvinceTheme;
  localNote?: string;
}

export interface RiskZone {
  id: string;
  provinceId: string;
  name: string;
  type: RiskType;
  geometry: RiskGeometry;
  level: RiskLevel;
  source: string;
  sourceDate: string | null;
  validUntil: string;
  uncertaintyM: number;
  isSimulation: boolean;
  description: string;
  action: string;
  version?: number;
  validFrom?: string;
  reviewer?: string | null;
  reviewedAt?: string | null;
  isRecurring?: boolean;
  recurrenceNote?: string;
  slipRiskBase?: number;
  slipperyReason?: string;
  assignmentId?: string;
  safeBackupIds?: string[];
}

export interface GreenMapDataset {
  datasetId: string;
  datasetVersion: string;
  isSimulation: boolean;
  label: string;
  generatedAt: string;
  provinces: Province[];
  riskZones: RiskZone[];
}

export type RainMode = 'live' | 'sim-clear' | 'sim-nearby-rain' | 'sim-local-rain' | 'sim-heavy-rain';
export type RainLevel = 'UNKNOWN' | 'CLEAR' | 'NEARBY_RAIN' | 'LOCAL_RAIN' | 'HEAVY_LOCAL_RAIN';

export interface WeatherPointReading {
  label: string;
  directionLabel: string;
  lat: number;
  lng: number;
  rainMmH: number;
  weatherCode: number | null;
  distanceKm: number;
}

export interface RainAlertState {
  level: RainLevel;
  source: 'live' | 'simulated' | 'unavailable';
  loading: boolean;
  error: string | null;
  localRainMmH: number | null;
  nearbyMaxMmH: number | null;
  nearbyDirection: string | null;
  nearbyPoints: WeatherPointReading[];
  temperatureC: number | null;
  headline: string;
  advice: string;
  updatedAtMs: number | null;
  scopeLabel: string;
}

export type SafeLandmarkType = 'school' | 'ubnd' | 'medical' | 'shelter' | 'route';

export interface SafeLandmark {
  id: string;
  provinceId: OpenProvinceId;
  name: string;
  type: SafeLandmarkType;
  coords: LatLngTuple;
  roleNote: string;
  isReference: boolean;
  isSimulation: true;
  source: string;
  validUntil: string;
}

export type ChoiceArtKind =
  | 'shelter_photo'
  | 'danger_photo'
  | 'green_photo'
  | 'bypass_road'
  | 'wait_under_eave'
  | 'check_crack'
  | 'split_group'
  | 'report_adult'
  | 'streetlamp_rain'
  | 'gray_phone'
  | 'call_family'
  | 'first_aid'
  | 'turn_off_app'
  | 'monitor_official';

export interface VisualChoiceOption {
  label: string;
  costTag: string;
  artKind: ChoiceArtKind;
  artId?: string;
  imageUrl?: string;
}

export type ConceptTag = 'dau-hieu' | 'tuyen-duong' | 'diem-tru' | 'gioi-han-du-lieu';

export interface AssignmentQuestion {
  id: string;
  conceptTag: ConceptTag;
  conceptLabel: string;
  clueChips?: string[];
  prompt: string;
  sceneArtId?: string;
  sceneImageUrl: string;
  sceneAlt: string;
  sceneBadge: string;
  visualOptions: VisualChoiceOption[];
  correctIndex: number;
  whyPrompt: string;
  whyOptions: string[];
  correctWhyIndex: number;
  whyExplain?: string;
  doNow?: string;
  explanation: string;
  wrongCostNotes: string[];
  relatedLandmarkId?: string;
}

export interface SourcePacket {
  claim: string;
  sourceOrg: string;
  sourceTitle: string;
  publishedAt: string;
  accessedAt: string;
  scope: string;
  urlOrDocNo: string;
  reviewer: string;
  reviewedAt: string;
}

export interface EducationalAssignment {
  id: string;
  provinceId: OpenProvinceId;
  zoneId: string;
  title: string;
  badgeTitle: string;
  contextLocation: string;
  summary: string;
  realEventNote: string;
  sourcePacket?: SourcePacket;
  sgkAnchor: string;
  learningObjectives: string[];
  recurrenceSchedule: string;
  recommendedBackupIds: string[];
  questions: AssignmentQuestion[];
  sourceNote: string;
}

export interface AssignmentProgress {
  assignmentId: string;
  completed: boolean;
  score: number;
  total: number;
  points?: number;
  stars?: number;
  /** Local mark only (never sent to any server). */
  markedAtMs?: number;
  /** Legacy key kept strictly for one-time migration read. */
  sentAtMs?: number;
  completedAtMs?: number;
  selectedAnswers?: number[];
  selectedWhyAnswers?: number[];
}
