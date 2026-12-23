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

export type HazardZone =
  | { id: string; name: string; kind: 'circle'; center: LatLng; radiusM: number; uncertaintyM: number; isSimulation: boolean }
  | { id: string; name: string; kind: 'polygon'; ring: LatLng[]; uncertaintyM: number; isSimulation: boolean };

export interface PositionSample {
  lat: number;
  lng: number;
  accuracyM: number | null;
  speedMps: number | null;
  headingDeg: number | null;
  timestampMs: number;
  source: 'gps' | 'simulation';
}

export type AlertLevel =
  | 'OFF'
  | 'MONITOR'
  | 'CAUTION_CLOSE'
  | 'WARN'
  | 'STRONG'
  | 'DANGER_STOP'
  | 'UNKNOWN_GRAY';

export type DirectionStatus = 'toward' | 'away' | 'lateral' | 'stationary' | 'unknown';

export interface FamilyEvent {
  type: 'SIMULATED_FAMILY_EVENT';
  simulation: true;
  containsLiveLocation: false;
  eventKind:
    | 'ENTER_WARN'
    | 'ESCALATE_STRONG'
    | 'ENTER_DANGER'
    | 'REMINDER_STRONG'
    | 'REMINDER_DANGER'
    | 'GPS_LOST_AFTER_DANGER';
  level: AlertLevel;
  zoneId: string;
  zoneName: string;
  distanceBand: 'dưới 500 m' | '500 m–1 km' | '1–2 km';
  occurredAt: string;
  delayed: boolean;
  message: string;
  nextActionForFamily: string;
  acknowledged?: boolean;
}

export interface AlertResult {
  banner: string;
  level: AlertLevel;
  retainedLevel: AlertLevel;
  title: string;
  nextAction: string;
  distanceM: number | null;
  inside: boolean;
  zone: HazardZone | null;
  nearestEdgePoint: LatLng | null;
  headingDeg: number | null;
  bearingToEdgeDeg: number | null;
  angleDiffDeg: number | null;
  speedMps: number | null;
  vCloseMps: number | null;
  etaSec: number | null;
  towardConfirmed: boolean;
  towardStreak: number;
  directionStatus: DirectionStatus;
  quality: 'good' | 'degraded' | 'gray';
  accuracyM: number | null;
  fixAgeMs: number | null;
  pendingDowngrade: boolean;
  pendingFamilyBlockedReason: 'OPT_IN' | 'GPS_QUALITY' | null;
  familyEvent: FamilyEvent | null;
  reasonCodes: string[];
  dataTimestampMs: number | null;
}

export interface FamilyOptIn {
  familyOptInStudent: boolean;
  familyOptInFamily: boolean;
  familyAcknowledged?: boolean;
}

export type GpsState = 'off' | 'requesting' | 'active' | 'denied' | 'error' | 'unsupported' | 'paused_hidden' | 'insecure_http';
export type PositionMode = 'none' | 'simulation' | 'gps';

export type SensorPermissionState = 'off' | 'requesting' | 'active' | 'denied' | 'unsupported' | 'paused_hidden';

/** Compass reading is strictly display-only; never passed to AlertEngine. */
export interface CompassReading {
  headingDeg: number | null;
  accuracyDeg: number | null;
  atMs: number | null;
  source: 'android-abs' | 'ios-webkit' | 'none';
  forAlert: false;
}

export type MotionClass = 'stationary' | 'moving' | 'unknown';

export interface SensorReading {
  permission: SensorPermissionState;
  motionEnabled: boolean;
  motionClass: MotionClass;
  slopeDeg: number; // Phone tilt magnitude (0..60), NOT road slope!
  accelerationPeak: number; // Excess accel beyond gravity (m/s^2)
  compass: CompassReading;
  compassHeadingDeg: number | null;
  isSimulated: boolean;
  message: string | null;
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

export type SlipRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SlipRiskAssessment {
  level: SlipRiskLevel;
  score: number; // 0..100 illustrative score (CHƯA ĐO)
  label: string;
  reasons: string[];
  advice: string;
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
