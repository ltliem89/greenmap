import React from 'react';
import { IMAGE_MANIFEST_BY_ID } from '../data/imageManifest';
import type { ChoiceArtKind } from '../types';

interface ScenarioChoiceArtProps {
  artKind: ChoiceArtKind;
  imageUrl?: string;
  alt: string;
}

/**
 * Uniform flat neutral vector art for scenario choice cards.
 * Uses identical slate/stone/muted fills across all options so NO card leaks
 * the right or wrong answer via green/red color coding or photo style.
 * Caption + alt come from the image manifest (choice-* entries, registered
 * in src/data/imageManifest.ts with path pointing at this file); the `alt`
 * prop (option label) is only a fallback if an entry is ever missing.
 * Nguồn: minh họa vector vẽ trong mã GreenMap; chưa ghi quyền trong repo.
 */
export const ScenarioChoiceArt: React.FC<ScenarioChoiceArtProps> = ({ artKind, alt }) => {
  const meta = IMAGE_MANIFEST_BY_ID[`choice-${artKind.replaceAll('_', '-')}`];
  return (
    <figure className="m-0 w-full overflow-hidden rounded-xl bg-slate-100">
      <div className="relative flex h-24 w-full items-center justify-center overflow-hidden sm:h-28">
        <svg
          viewBox="0 0 240 135"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label={meta?.alt ?? alt}
          data-image-id={meta?.id}
        >
          <rect width="240" height="135" fill="#f1f5f9" />
          {renderVectorArt(artKind)}
        </svg>
      </div>
      {meta && (
        // Không hiển thị caption dưới thẻ chọn (tránh lộ gợi ý đáp án /
        // chiếm chỗ); caption vẫn còn cho trình đọc màn hình, aria-label
        // trên svg giữ nguyên.
        <figcaption className="sr-only">{meta.caption}</figcaption>
      )}
    </figure>
  );
};

function renderVectorArt(kind: ChoiceArtKind): React.ReactNode {
  switch (kind) {
    case 'shelter_photo':
      return (
        <>
          <path d="M0 98 Q60 88 120 94 T240 92 L240 135 L0 135 Z" fill="#cbd5e1" />
          <rect x="64" y="54" width="112" height="44" rx="4" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <polygon points="52,58 120,24 188,58" fill="#64748b" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="108" y="70" width="24" height="28" rx="2" fill="#475569" />
          <rect x="78" y="68" width="18" height="14" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x="144" y="68" width="18" height="14" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
        </>
      );
    case 'danger_photo':
      return (
        <>
          <polygon points="0,15 110,60 135,135 0,135" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <path d="M125 135 L240 135 L240 105 Q175 95 125 135 Z" fill="#cbd5e1" />
          <circle cx="126" cy="52" r="8" fill="#475569" />
          <circle cx="144" cy="70" r="7" fill="#64748b" />
          <circle cx="132" cy="88" r="5" fill="#475569" />
          <path d="M168 20 L160 44 M192 14 L184 38 M216 26 L208 50" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        </>
      );
    case 'green_photo':
      return (
        <>
          <path d="M0 94 Q120 76 240 96 L240 135 L0 135 Z" fill="#cbd5e1" />
          <path d="M84 96 L84 62 M120 92 L120 48 M156 96 L156 64" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <circle cx="84" cy="54" r="14" fill="#64748b" />
          <circle cx="120" cy="38" r="18" fill="#475569" />
          <circle cx="156" cy="56" r="14" fill="#64748b" />
          <path d="M74 102 Q84 114 78 124 M120 98 Q112 114 122 126 M156 102 Q166 114 160 124" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'bypass_road':
      return (
        <>
          <path d="M0 98 Q85 95 140 112 T240 105 L240 135 L0 135 Z" fill="#cbd5e1" />
          <path d="M22 120 Q80 65 135 58 Q185 52 218 32" fill="none" stroke="#475569" strokeWidth="18" strokeLinecap="round" />
          <path d="M22 120 Q80 65 135 58 Q185 52 218 32" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="8 8" strokeLinecap="round" />
          <path d="M196 30 L220 29 L212 52" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M148 112 Q195 104 235 122" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
        </>
      );
    case 'wait_under_eave':
      // Không vẽ người nép khô ráo dưới mái taluy (dạy ngược): sườn dốc ở
      // trái, đá rơi ở chân dốc, vạch đứt ngăn cách, người đứng cách xa
      // ngoài vùng đá rơi và vẫn chịu mưa như mọi vị trí khác.
      return (
        <>
          <polygon points="0,12 84,48 96,135 0,135" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <rect x="0" y="118" width="240" height="17" fill="#cbd5e1" />
          <circle cx="104" cy="112" r="7" fill="#475569" />
          <circle cx="122" cy="120" r="5" fill="#64748b" />
          <circle cx="112" cy="96" r="4" fill="#475569" />
          <line x1="140" y1="52" x2="140" y2="130" stroke="#334155" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="182" cy="84" r="10" fill="#475569" />
          <rect x="172" y="94" width="20" height="24" rx="6" fill="#64748b" />
          <path d="M158 18 L150 46 M182 12 L174 40 M206 22 L198 50 M164 62 L156 90 M196 58 L188 86 M222 40 L214 68" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        </>
      );
    case 'check_crack':
      // Không vẽ người tiến sát chụp vết nứt (dạy ngược): người và máy ảnh
      // ở sau vạch đứt ngăn cách, vết nứt nằm phía xa bên kia vạch.
      return (
        <>
          <rect x="0" y="72" width="150" height="63" fill="#cbd5e1" />
          <rect x="150" y="72" width="90" height="63" fill="#94a3b8" />
          <path d="M204 72 L194 92 L208 108 L198 135" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="150" y1="34" x2="150" y2="132" stroke="#334155" strokeWidth="2.5" strokeDasharray="6 4" />
          <rect x="66" y="42" width="40" height="27" rx="6" fill="#475569" />
          <circle cx="86" cy="55" r="8" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="44" cy="84" r="9" fill="#475569" />
          <path d="M44 93 L44 118 M44 100 L62 64" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'split_group':
      return (
        <>
          <rect x="0" y="96" width="240" height="39" fill="#cbd5e1" />
          <circle cx="80" cy="70" r="10" fill="#475569" />
          <rect x="70" y="80" width="20" height="26" rx="5" fill="#64748b" />
          <circle cx="160" cy="70" r="10" fill="#475569" />
          <rect x="150" y="80" width="20" height="26" rx="5" fill="#64748b" />
          <path d="M58 64 L32 64 M40 56 L30 64 L40 72" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M182 64 L208 64 M200 56 L210 64 L200 72" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 40 L120 112" stroke="#64748b" strokeWidth="2" strokeDasharray="5 5" />
        </>
      );
    case 'report_adult':
      return (
        <>
          <rect x="0" y="102" width="240" height="33" fill="#cbd5e1" />
          <circle cx="82" cy="64" r="11" fill="#475569" />
          <rect x="69" y="75" width="26" height="34" rx="7" fill="#64748b" />
          <circle cx="136" cy="54" r="13" fill="#334155" />
          <rect x="120" y="67" width="32" height="42" rx="8" fill="#475569" />
          <rect x="156" y="24" width="58" height="32" rx="10" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <polygon points="164,56 154,66 176,56" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <path d="M168 37 L202 37 M168 46 L192 46" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'streetlamp_rain':
      return (
        <>
          <rect x="0" y="96" width="240" height="39" fill="#94a3b8" />
          <rect x="114" y="24" width="9" height="82" fill="#334155" />
          <path d="M118 24 L154 24 L154 32" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <circle cx="154" cy="36" r="10" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <polygon points="146,56 136,78 148,78 140,100 162,72 150,72 158,56" fill="#475569" />
          <path d="M40 20 L32 48 M68 18 L60 46 M200 22 L192 50" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </>
      );
    case 'gray_phone':
      return (
        <>
          <rect x="86" y="18" width="68" height="100" rx="12" fill="#334155" />
          <rect x="93" y="28" width="54" height="76" rx="4" fill="#cbd5e1" />
          <circle cx="120" cy="60" r="18" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <text x="120" y="67" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#334155">?</text>
          <path d="M48 44 L72 68 M72 44 L48 68" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M168 48 Q186 40 198 56" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 4" />
        </>
      );
    case 'call_family':
      return (
        <>
          <rect x="78" y="22" width="60" height="92" rx="10" fill="#334155" />
          <rect x="84" y="32" width="48" height="70" rx="4" fill="#e2e8f0" />
          <path d="M98 76 Q108 58 118 76" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <circle cx="108" cy="54" r="9" fill="#475569" />
          <path d="M150 44 Q166 56 150 68" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M164 34 Q188 56 164 78" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <rect x="172" y="88" width="46" height="24" rx="8" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <circle cx="185" cy="100" r="3.5" fill="#475569" />
          <circle cx="195" cy="100" r="3.5" fill="#64748b" />
          <circle cx="205" cy="100" r="3.5" fill="#94a3b8" />
        </>
      );
    case 'first_aid':
      return (
        <>
          <path d="M0 102 Q120 88 240 102 L240 135 L0 135 Z" fill="#cbd5e1" />
          <rect x="74" y="42" width="92" height="66" rx="10" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <path d="M102 42 L102 30 Q102 26 106 26 L134 26 Q138 26 138 30 L138 42" fill="none" stroke="#475569" strokeWidth="3.5" />
          <rect x="112" y="54" width="16" height="42" rx="3" fill="#475569" />
          <rect x="99" y="67" width="42" height="16" rx="3" fill="#475569" />
        </>
      );
    case 'turn_off_app':
      return (
        <>
          <rect x="86" y="20" width="68" height="96" rx="12" fill="#475569" />
          <rect x="93" y="30" width="54" height="72" rx="4" fill="#1e293b" />
          <circle cx="120" cy="66" r="14" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <path d="M120 50 L120 66" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 96 L196 34" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'monitor_official':
    default:
      return (
        <>
          <rect x="38" y="32" width="110" height="76" rx="8" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <path d="M54 54 L132 54 M54 70 L118 70 M54 86 L104 86" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="168" cy="58" r="24" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
          <circle cx="168" cy="58" r="10" fill="#475569" />
          <path d="M150 96 Q168 88 186 96" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </>
      );
  }
}
