import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CornerUpLeft,
  CornerUpRight,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Square,
  Timer,
} from 'lucide-react';
import type { GpsState, PositionMode } from '../types';
import type { SimDirectionMode } from '../hooks/useSimulation';
import { VibrationToggle } from './AlertPanel';

interface SimulationControlsProps {
  positionMode: PositionMode;
  gpsState: GpsState;
  gpsError: string | null;
  simActive: boolean;
  simPaused: boolean;
  simDirectionMode: SimDirectionMode;
  simSpeedMps: number;
  simAccuracyM: number;
  demoAutoActive: boolean;
  predictionGate?: ReactNode;
  /** Chưa khóa dự đoán thì khóa nút chạy mô phỏng/demo (cổng ở App). */
  predictionLocked: boolean;
  /**
   * Tùy chọn (tương thích ngược): đóng băng tham số kịch bản (hướng, rẽ,
   * độ lệch GPS giả lập) sau khi khóa dự đoán, tới khi chốt kết quả hoặc
   * lượt mới. Không truyền thì mặc định = predictionLocked (đóng băng
   * suốt lượt); luồng tích hợp truyền
   * `scenarioFrozen={predictionLocked && !outcomeSnapshot}` để mở lại
   * sau khi chốt kết quả.
   */
  scenarioFrozen?: boolean;
  onStartSim: () => void;
  onStartDemo2Min: () => void;
  onTogglePauseSim: () => void;
  onResetSim: () => void;
  onStopAll: () => void;
  onHeadToward: () => void;
  onHeadAway: () => void;
  onHeadLateral: () => void;
  onTurnBy: (deltaDeg: number) => void;
  onChangeSpeed: (mps: number) => void;
  onChangeAccuracy: (m: number) => void;
  onRequestGps: () => void;
}

const SPEED_PRESETS = [
  { label: 'Đi bộ', value: 1.4 },
  { label: 'Xe đạp', value: 4 },
  { label: 'Xe máy', value: 8.3 },
  { label: 'Demo nhanh', value: 20 },
];

const ACCURACY_OPTIONS = [
  { label: '±10 m', note: 'tốt', value: 10 },
  { label: '±120 m', note: 'suy giảm', value: 120 },
  { label: '±250 m', note: 'lệch rất lớn', value: 250 },
];

export function SimulationControls({
  positionMode,
  gpsState,
  gpsError,
  simActive,
  simPaused,
  simDirectionMode,
  simSpeedMps,
  simAccuracyM,
  demoAutoActive,
  predictionGate,
  predictionLocked,
  scenarioFrozen,
  onStartSim,
  onStartDemo2Min,
  onTogglePauseSim,
  onResetSim,
  onStopAll,
  onHeadToward,
  onHeadAway,
  onHeadLateral,
  onTurnBy,
  onChangeSpeed,
  onChangeAccuracy,
  onRequestGps,
}: SimulationControlsProps) {
  const [activeTab, setActiveTab] = useState<'sim' | 'gps'>('sim');

  const frozen = scenarioFrozen ?? predictionLocked;

  const isGpsRunning = positionMode === 'gps' && (gpsState === 'requesting' || gpsState === 'active' || gpsState === 'error');

  return (
    <section
      aria-label="Điều khiển vị trí mô phỏng và GPS thật"
      className="bg-white border border-slate-300 rounded-xl p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 break-words text-xs font-semibold leading-tight text-slate-700">
          Rung cảnh báo (giữ trong phiên)
        </span>
        <VibrationToggle />
      </div>

      {/* Cổng dự đoán luôn hiện trên cả hai tab: khóa xong mới chạy được
          mô phỏng/demo; đặt trên tab để không bị giấu khi đang ở tab GPS. */}
      {predictionGate && <div className="mb-4">{predictionGate}</div>}

      {/* Segmented tabs: Mô phỏng di chuyển | GPS thật */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sim'}
          onClick={() => setActiveTab('sim')}
          className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-md text-sm font-semibold leading-tight transition-colors whitespace-normal break-words cursor-pointer ${
            activeTab === 'sim'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ◆ Mô phỏng di chuyển
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'gps'}
          onClick={() => setActiveTab('gps')}
          className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-md text-sm font-semibold leading-tight transition-colors whitespace-normal break-words cursor-pointer ${
            activeTab === 'gps'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ◎ GPS thật
        </button>
      </div>

      {activeTab === 'sim' ? (
        <div className="space-y-4">
          {!simActive && !predictionLocked && (
            <p
              id="prediction-lock-hint"
              className="rounded-lg border border-[#9a3412] bg-[#fff7ed] px-3 py-2 text-xs font-semibold leading-snug text-[#7c2d12]"
            >
              Khóa dự đoán ở trên trước khi chạy mô phỏng hoặc demo 2 phút.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {!simActive ? (
              <>
                <button
                  type="button"
                  disabled={!predictionLocked}
                  aria-describedby={!predictionLocked ? 'prediction-lock-hint' : undefined}
                  title={!predictionLocked ? 'Khóa dự đoán trước khi chạy mô phỏng' : undefined}
                  onClick={onStartSim}
                  className="flex-1 min-h-[48px] min-w-[44px] px-4 py-2.5 rounded-lg bg-[#9a3412] text-white text-sm font-semibold hover:bg-[#7c2d12] inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Chạy mô phỏng
                </button>
                <button
                  type="button"
                  disabled={!predictionLocked}
                  aria-describedby={!predictionLocked ? 'prediction-lock-hint' : undefined}
                  title={!predictionLocked ? 'Khóa dự đoán trước khi chạy demo' : undefined}
                  onClick={onStartDemo2Min}
                  className="min-h-[48px] min-w-[44px] px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Timer className="w-4 h-4" aria-hidden="true" />
                  Chạy demo 2 phút
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onTogglePauseSim}
                  className="flex-1 min-h-[48px] min-w-[44px] px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {simPaused ? <Play className="w-4 h-4" aria-hidden="true" /> : <Pause className="w-4 h-4" aria-hidden="true" />}
                  {simPaused ? 'Tiếp tục' : 'Dừng'}
                </button>
                <button
                  type="button"
                  onClick={onResetSim}
                  aria-label="Về điểm bắt đầu cách mép vùng 2,4 km"
                  className="min-h-[48px] min-w-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Đặt lại
                </button>
                <button
                  type="button"
                  onClick={onStopAll}
                  className="min-h-[48px] min-w-[44px] px-3.5 py-2.5 rounded-lg border border-[#991b1b] bg-[#fee2e2] text-[#7f1d1d] text-sm font-semibold hover:bg-[#fecaca] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                  Tắt
                </button>
              </>
            )}
          </div>

          {demoAutoActive && (
            <p className="text-xs font-medium text-[#7c2d12] bg-[#fff7ed] border border-[#ea580c] rounded-lg px-3 py-2">
              Kịch bản demo đang chạy — hãy quan sát vòng khoảng cách, góc lệch và dự đoán đã khóa của em.
            </p>
          )}

          {frozen && (
            <p
              id="scenario-frozen-note"
              role="status"
              className="rounded-lg border border-[#0f766e] bg-[#ecfdf5] px-3 py-2 text-xs font-semibold leading-snug text-[#064e3b]"
            >
              Tham số kịch bản đã đóng băng sau khi khóa dự đoán: không đổi hướng, không rẽ, không đổi độ lệch GPS giả lập (đồng ý gia đình cũng đóng băng ở mục Gia đình) tới khi chốt kết quả hoặc lượt mới.
            </p>
          )}

          {/* Direction controls */}
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Hướng di chuyển mô phỏng
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={!simActive || frozen}
                onClick={onHeadToward}
                className={`min-h-[48px] min-w-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-1.5 break-words leading-tight transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  simActive && simDirectionMode === 'toward'
                    ? 'bg-[#ffedd5] border-[#c2410c] text-[#7c2d12]'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                Tới vùng
              </button>
              <button
                type="button"
                disabled={!simActive || frozen}
                onClick={onHeadAway}
                className={`min-h-[48px] min-w-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-1.5 break-words leading-tight transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  simActive && simDirectionMode === 'away'
                    ? 'bg-[#fef9c3] border-[#a16207] text-[#422006]'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Xa vùng
              </button>
              <button
                type="button"
                disabled={!simActive || frozen}
                onClick={onHeadLateral}
                className={`col-span-2 sm:col-span-1 min-h-[48px] min-w-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-1.5 break-words leading-tight transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  simActive && simDirectionMode === 'lateral'
                    ? 'bg-slate-200 border-slate-600 text-slate-900'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                Đi ngang
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                disabled={!simActive || frozen}
                onClick={() => onTurnBy(-20)}
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 break-words leading-tight cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <CornerUpLeft className="w-4 h-4" aria-hidden="true" />
                Rẽ trái 20°
              </button>
              <button
                type="button"
                disabled={!simActive || frozen}
                onClick={() => onTurnBy(20)}
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 break-words leading-tight cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <CornerUpRight className="w-4 h-4" aria-hidden="true" />
                Rẽ phải 20°
              </button>
            </div>
          </div>

          {/* Speed slider + presets */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label htmlFor="sim-speed-slider" className="min-w-0 break-words text-xs font-semibold leading-tight text-slate-700">
                Tốc độ mô phỏng (◆ không phải thật)
              </label>
              <span className="min-w-0 break-words text-right font-mono text-xs font-semibold leading-tight text-slate-900 tabular-nums">
                {simSpeedMps.toFixed(1).replace('.', ',')} m/s ({(simSpeedMps * 3.6).toFixed(0)} km/h)
              </span>
            </div>
            <input
              id="sim-speed-slider"
              type="range"
              min={1}
              max={30}
              step={0.5}
              value={simSpeedMps}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="h-11 w-full min-w-[44px] cursor-pointer accent-[#9a3412]"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SPEED_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChangeSpeed(preset.value)}
                  className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-md border text-xs font-medium leading-tight break-words cursor-pointer ${
                    Math.abs(simSpeedMps - preset.value) < 0.2
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Simulated GPS accuracy (to demonstrate degraded & gray unknown state) */}
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1.5">
              GPS lệch giả lập (thử yếu &amp; thiếu dữ liệu)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ACCURACY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={frozen}
                  aria-pressed={simAccuracyM === opt.value}
                  aria-describedby={frozen ? 'scenario-frozen-note' : undefined}
                  onClick={() => onChangeAccuracy(opt.value)}
                  className={`min-h-[44px] min-w-[44px] px-2 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                    simAccuracyM === opt.value
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono tabular-nums">{opt.label}</span>
                  <span className="block break-words text-xs font-normal leading-tight opacity-85">{opt.note}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-snug">
            Điểm xuất phát cách mép vùng gần nhất khoảng <strong>2,4 km</strong> và chạy qua cùng bộ luật cảnh báo với GPS thật. Bạn cũng có thể bấm lên bản đồ để dời điểm mô phỏng.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-700 leading-relaxed">
            GPS mặc định <strong>tắt</strong>. Chỉ khi bạn bấm nút bên dưới và đồng ý ở hộp thoại giải thích thì trình duyệt mới gọi <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">watchPosition</code>. Chỉ khuyến nghị người lớn tự nguyện thử.
          </p>

          <div className="flex flex-wrap gap-2">
            {!isGpsRunning ? (
              <button
                type="button"
                onClick={onRequestGps}
                className="w-full min-h-[48px] min-w-[44px] px-4 py-2.5 rounded-lg bg-[#9a3412] text-white text-sm font-semibold hover:bg-[#7c2d12] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                Bật phiên theo dõi mô phỏng (GPS)
              </button>
            ) : (
              <button
                type="button"
                onClick={onStopAll}
                className="w-full min-h-[48px] min-w-[44px] px-4 py-2.5 rounded-lg border border-[#991b1b] bg-[#fee2e2] text-[#7f1d1d] text-sm font-semibold hover:bg-[#fecaca] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Square className="w-4 h-4" aria-hidden="true" />
                Tắt phiên theo dõi (dừng GPS &amp; xóa RAM)
              </button>
            )}
          </div>

          {gpsState === 'requesting' && (
            <p className="text-xs font-medium text-slate-800 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2">
              Đang chờ tín hiệu GPS từ thiết bị…
            </p>
          )}

          {gpsError && (
            <div
              className="text-xs text-[#7f1d1d] bg-[#fee2e2] border border-[#dc2626] rounded-lg px-3 py-2.5 space-y-2"
              role="alert"
            >
              <p className="font-medium leading-snug">{gpsError}</p>
              <button
                type="button"
                disabled={!predictionLocked}
                title={!predictionLocked ? 'Khóa dự đoán ở trên trước khi chạy mô phỏng' : undefined}
                onClick={() => {
                  setActiveTab('sim');
                  onStartSim();
                }}
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-md bg-[#7f1d1d] text-white text-xs font-semibold leading-tight break-words hover:bg-[#450a0a] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {predictionLocked
                  ? 'Chuyển sang Mô phỏng di chuyển'
                  : 'Khóa dự đoán ở trên rồi mới chạy mô phỏng'}
              </button>
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-200">
            Tính trên máy — tọa độ GPS không lưu, không gửi đi để tính cảnh báo. Bản đồ nền OpenStreetMap chỉ nhận vùng bản đồ đang xem.{' '}
            <strong>Đóng trang hoặc khóa màn hình là phiên theo dõi tạm dừng</strong> — web không chạy nền tin cậy.
          </p>
        </div>
      )}
    </section>
  );
}
