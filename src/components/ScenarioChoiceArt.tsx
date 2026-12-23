import React, { useState } from 'react';
import type { ChoiceArtKind } from '../types';

interface ScenarioChoiceArtProps {
  artKind: ChoiceArtKind;
  imageUrl?: string;
  alt: string;
}

/**
 * Cohesive warm watercolor-toned visual art for scenario choice cards.
 * Uses generated storybook photography for photo kinds (with resilient SVG fallback),
 * and bespoke vector scenes for action/trade-off cards so no card is ever plain text or broken.
 */
export const ScenarioChoiceArt: React.FC<ScenarioChoiceArtProps> = ({ artKind, imageUrl, alt }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className="relative h-28 w-full overflow-hidden rounded-xl bg-stone-100 sm:h-32">
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-stone-100 sm:h-32">
      <svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label={alt}>
        {renderVectorArt(artKind)}
      </svg>
    </div>
  );
};

function renderVectorArt(kind: ChoiceArtKind): React.ReactNode {
  switch (kind) {
    case 'shelter_photo':
      return (
        <>
          <rect width="240" height="135" fill="#e8f1ee" />
          <path d="M0 95 Q60 80 120 90 T240 88 L240 135 L0 135 Z" fill="#c7d8cf" />
          <rect x="64" y="54" width="112" height="44" rx="4" fill="#f7efe0" stroke="#475569" strokeWidth="2.5" />
          <polygon points="52,58 120,24 188,58" fill="#c2593f" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="108" y="70" width="24" height="28" rx="2" fill="#8b5e3c" />
          <rect x="78" y="68" width="18" height="14" rx="2" fill="#93c5fd" stroke="#475569" strokeWidth="1.5" />
          <rect x="144" y="68" width="18" height="14" rx="2" fill="#93c5fd" stroke="#475569" strokeWidth="1.5" />
          <circle cx="120" cy="44" r="5" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
        </>
      );
    case 'danger_photo':
      return (
        <>
          <rect width="240" height="135" fill="#f3e5e0" />
          <polygon points="0,15 110,60 135,135 0,135" fill="#8d6e63" stroke="#5d4037" strokeWidth="2" />
          <path d="M125 135 L240 135 L240 105 Q175 95 125 135 Z" fill="#a1887f" />
          <circle cx="126" cy="52" r="9" fill="#6d4c41" />
          <circle cx="144" cy="70" r="7" fill="#5d4037" />
          <circle cx="132" cy="88" r="5" fill="#795548" />
          <path d="M168 20 L160 44 M192 14 L184 38 M216 26 L208 50" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <polygon points="185,68 204,100 166,100" fill="#f59e0b" stroke="#78350f" strokeWidth="2" strokeLinejoin="round" />
          <text x="185" y="95" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#78350f">!</text>
        </>
      );
    case 'green_photo':
      return (
        <>
          <rect width="240" height="135" fill="#e6f2ec" />
          <path d="M0 92 Q120 72 240 96 L240 135 L0 135 Z" fill="#86b08a" />
          <path d="M84 96 L84 62 M120 92 L120 48 M156 96 L156 64" stroke="#3f6a47" strokeWidth="4" strokeLinecap="round" />
          <circle cx="84" cy="56" r="14" fill="#4f8c5b" />
          <circle cx="120" cy="40" r="18" fill="#3a7d44" />
          <circle cx="156" cy="58" r="14" fill="#4f8c5b" />
          <circle cx="192" cy="28" r="14" fill="#f5d076" opacity="0.85" />
        </>
      );
    case 'bypass_road':
      return (
        <>
          <rect width="240" height="135" fill="#e8eff2" />
          <path d="M0 98 Q85 95 140 112 T240 105 L240 135 L0 135 Z" fill="#b7c4b8" />
          <path d="M22 120 Q80 65 135 58 Q185 52 218 32" fill="none" stroke="#475569" strokeWidth="18" strokeLinecap="round" />
          <path d="M22 120 Q80 65 135 58 Q185 52 218 32" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="8 8" strokeLinecap="round" />
          <path d="M196 30 L220 29 L212 52" fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M148 112 Q195 104 235 122" fill="none" stroke="#60a5fa" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <circle cx="52" cy="44" r="13" fill="#4f8c5b" opacity="0.8" />
        </>
      );
    case 'wait_under_eave':
      return (
        <>
          <rect width="240" height="135" fill="#eae6df" />
          <polygon points="0,12 108,42 108,135 0,135" fill="#7c665b" stroke="#4e3d35" strokeWidth="2" />
          <path d="M108 42 Q145 50 165 62" fill="none" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" />
          <circle cx="122" cy="86" r="10" fill="#d97706" />
          <rect x="112" y="96" width="20" height="24" rx="6" fill="#0f766e" />
          <path d="M178 18 L170 46 M200 12 L192 40 M222 22 L214 50 M184 62 L176 90 M208 58 L200 86" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <rect x="0" y="120" width="240" height="15" fill="#8b7355" />
        </>
      );
    case 'check_crack':
      return (
        <>
          <rect width="240" height="135" fill="#efe9e1" />
          <rect x="0" y="72" width="175" height="63" fill="#b49a80" />
          <rect x="175" y="72" width="65" height="63" fill="#6896b3" />
          <path d="M148 72 L138 92 L152 108 L142 135" fill="none" stroke="#3e2723" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="64" y="42" width="48" height="32" rx="6" fill="#334155" />
          <circle cx="88" cy="58" r="10" fill="#93c5fd" stroke="#e2e8f0" strokeWidth="2" />
          <rect x="78" y="36" width="18" height="6" rx="2" fill="#475569" />
          <circle cx="48" cy="84" r="9" fill="#d97706" />
          <path d="M48 93 L48 118 M48 100 L64 66" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'split_group':
      return (
        <>
          <rect width="240" height="135" fill="#f1ece4" />
          <rect x="0" y="96" width="240" height="39" fill="#c9b8a3" />
          <circle cx="80" cy="70" r="10" fill="#b45309" />
          <rect x="70" y="80" width="20" height="26" rx="5" fill="#64748b" />
          <circle cx="160" cy="70" r="10" fill="#b45309" />
          <rect x="150" y="80" width="20" height="26" rx="5" fill="#dc2626" opacity="0.8" />
          <path d="M58 64 L32 64 M40 56 L30 64 L40 72" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M182 64 L208 64 M200 56 L210 64 L200 72" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 44 L120 112" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" />
        </>
      );
    case 'report_adult':
      return (
        <>
          <rect width="240" height="135" fill="#e9f1ee" />
          <rect x="0" y="102" width="240" height="33" fill="#c4d6cc" />
          <circle cx="82" cy="64" r="11" fill="#d97706" />
          <rect x="69" y="75" width="26" height="34" rx="7" fill="#0f766e" />
          <circle cx="136" cy="54" r="13" fill="#b45309" />
          <rect x="120" y="67" width="32" height="42" rx="8" fill="#1e3a8a" opacity="0.85" />
          <rect x="156" y="24" width="58" height="32" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="2.5" />
          <polygon points="164,56 154,66 176,56" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <path d="M168 37 L202 37 M168 46 L192 46" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'streetlamp_rain':
      return (
        <>
          <rect width="240" height="135" fill="#dfe6ec" />
          <rect x="0" y="96" width="240" height="39" fill="#6489a6" opacity="0.7" />
          <rect x="114" y="24" width="9" height="82" fill="#334155" />
          <path d="M118 24 L154 24 L154 32" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <circle cx="154" cy="36" r="12" fill="#fde68a" opacity="0.7" />
          <polygon points="146,56 136,78 148,78 140,100 162,72 150,72 158,56" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
          <path d="M40 20 L32 48 M68 18 L60 46 M200 22 L192 50" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </>
      );
    case 'gray_phone':
      return (
        <>
          <rect width="240" height="135" fill="#e5e7eb" />
          <rect x="86" y="18" width="68" height="100" rx="12" fill="#374151" />
          <rect x="93" y="28" width="54" height="76" rx="4" fill="#d1d5db" />
          <circle cx="120" cy="60" r="18" fill="#9ca3af" stroke="#4b5563" strokeWidth="2" />
          <text x="120" y="67" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#374151">?</text>
          <path d="M48 44 L72 68 M72 44 L48 68" stroke="#6b7280" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M168 48 Q186 40 198 56" fill="none" stroke="#6b7280" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 4" />
        </>
      );
    case 'call_family':
      return (
        <>
          <rect width="240" height="135" fill="#e7f2ef" />
          <rect x="78" y="22" width="60" height="92" rx="10" fill="#1f2937" />
          <rect x="84" y="32" width="48" height="70" rx="4" fill="#ecfdf5" />
          <path d="M98 76 Q108 58 118 76" fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="108" cy="54" r="9" fill="#0f766e" />
          <path d="M150 44 Q166 56 150 68" fill="none" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
          <path d="M164 34 Q188 56 164 78" fill="none" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          <rect x="172" y="88" width="46" height="24" rx="8" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <circle cx="185" cy="100" r="4" fill="#0f766e" />
          <circle cx="195" cy="100" r="4" fill="#0f766e" opacity="0.55" />
          <circle cx="205" cy="100" r="4" fill="#0f766e" opacity="0.3" />
        </>
      );
    case 'first_aid':
      return (
        <>
          <rect width="240" height="135" fill="#f3f4f6" />
          <path d="M0 102 Q120 88 240 102 L240 135 L0 135 Z" fill="#cbd5e1" />
          <rect x="74" y="42" width="92" height="66" rx="10" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <path d="M102 42 L102 30 Q102 26 106 26 L134 26 Q138 26 138 30 L138 42" fill="none" stroke="#475569" strokeWidth="3.5" />
          <rect x="112" y="54" width="16" height="42" rx="3" fill="#dc2626" />
          <rect x="99" y="67" width="42" height="16" rx="3" fill="#dc2626" />
        </>
      );
    case 'turn_off_app':
      return (
        <>
          <rect width="240" height="135" fill="#eceae4" />
          <rect x="86" y="20" width="68" height="96" rx="12" fill="#475569" />
          <rect x="93" y="30" width="54" height="72" rx="4" fill="#1f2937" />
          <circle cx="120" cy="66" r="14" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <path d="M120 50 L120 66" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 96 L196 34" stroke="#b91c1c" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case 'monitor_official':
    default:
      return (
        <>
          <rect width="240" height="135" fill="#e9f0f4" />
          <rect x="38" y="32" width="110" height="76" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <path d="M54 54 L132 54 M54 70 L118 70 M54 86 L104 86" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <circle cx="168" cy="58" r="24" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" />
          <circle cx="168" cy="58" r="10" fill="#0369a1" />
          <path d="M150 96 Q168 88 186 96" fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
          <rect x="190" y="24" width="18" height="18" rx="4" fill="#0f766e" />
          <path d="M194 33 L198 37 L204 29" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
  }
}
