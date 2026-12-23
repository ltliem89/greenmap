import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Cổng gỡ GPS (0.3.3): mã nguồn học sinh không được gọi API định vị/cảm biến
 * vị trí và không còn module phiên theo dõi/cảnh báo theo khoảng cách.
 * Quét toàn bộ src (trừ chính file test này, nơi mẫu cấm được liệt kê).
 */
const BANNED: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /navigator\.geolocation/, label: 'navigator.geolocation' },
  { pattern: /\bwatchPosition\b/, label: 'watchPosition' },
  { pattern: /\bgetCurrentPosition\b/, label: 'getCurrentPosition' },
  { pattern: /\bclearWatch\b/, label: 'clearWatch' },
  { pattern: /DeviceOrientationEvent|deviceorientation/, label: 'DeviceOrientation' },
  { pattern: /DeviceMotionEvent|devicemotion/, label: 'DeviceMotion' },
  { pattern: /useGeolocation|GpsConsentModal|SimulationControls|StudentMarker/, label: 'module vị trí cũ' },
  { pattern: /useSimulation|useAlertEngine|alertEngine|FamilyCard|PredictionGate/, label: 'module cảnh báo khoảng cách cũ' },
  { pattern: /\bpositionMode\b|\bstudentPos\b|\bfamilyOptIn\b/, label: 'state vị trí cũ' },
];

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectSourceFiles(full));
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test('No geolocation/sensor-position API or removed GPS module remains in src', () => {
  const srcDir = path.resolve(process.cwd(), 'src');
  const self = path.resolve(process.cwd(), 'src/lib/noGps.test.ts');
  const violations: string[] = [];
  for (const file of collectSourceFiles(srcDir)) {
    if (file === self) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const { pattern, label } of BANNED) {
      if (pattern.test(text)) {
        violations.push(`${path.relative(process.cwd(), file)}: ${label}`);
      }
    }
  }
  assert.deepEqual(violations, [], `GPS remnants found:\n${violations.join('\n')}`);
});

test('Removed GPS component/hook files do not exist', () => {
  for (const rel of [
    'src/components/GpsConsentModal.tsx',
    'src/components/StudentMarker.tsx',
    'src/components/SimulationControls.tsx',
    'src/components/AlertPanel.tsx',
    'src/components/FamilyCard.tsx',
    'src/components/PredictionGate.tsx',
    'src/components/SlipSensorCard.tsx',
    'src/hooks/useGeolocation.ts',
    'src/hooks/useSimulation.ts',
    'src/hooks/useAlertEngine.ts',
    'src/hooks/useDeviceSensors.ts',
    'src/lib/alertEngine.ts',
  ]) {
    assert.equal(fs.existsSync(path.resolve(process.cwd(), rel)), false, `${rel} must be deleted`);
  }
});
