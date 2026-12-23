import React from 'react';

interface SceneIllustrationProps {
  artId: string;
  alt: string;
  className?: string;
}

/**
 * Clean, honest flat educational vector illustrations — 12 scene-* entries
 * registered in src/data/imageManifest.ts with path pointing at this file.
 * Nguồn: minh họa vector vẽ trong mã GreenMap; chưa ghi quyền trong repo.
 * Every scene matches its province × hazard as in the app data (An Giang =
 * bờ sông mùa nước, không phải xâm nhập mặn) and models standing away from
 * cliffs/cracks/floodwater. Never photorealistic, never a real location.
 */
export const SceneIllustration: React.FC<SceneIllustrationProps> = ({ artId, alt, className = 'h-full w-full' }) => {
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={alt}
      data-image-id={artId}
      className={className}
    >
      {renderScene(artId)}
    </svg>
  );
};

function renderScene(artId: string): React.ReactNode {
  switch (artId) {
    // 1. Lạng Sơn — sườn núi mưa, nước khe đục, học sinh đứng XA mép dốc
    case 'scene-prov-ls':
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          {/* Rain streaks */}
          <g stroke="#64748b" strokeWidth="2" strokeLinecap="round" opacity="0.5">
            <line x1="40" y1="14" x2="32" y2="36" />
            <line x1="95" y1="10" x2="87" y2="32" />
            <line x1="150" y1="16" x2="142" y2="38" />
            <line x1="215" y1="12" x2="207" y2="34" />
            <line x1="275" y1="18" x2="267" y2="40" />
          </g>
          {/* Mountain slope on left */}
          <polygon points="0,35 128,96 155,180 0,180" fill="#8b7355" />
          <polygon points="0,35 65,66 48,180 0,180" fill="#6d5640" opacity="0.55" />
          {/* Muddy stream & falling pebbles kept on LEFT */}
          <path d="M55 64 Q88 106 118 180 L138 180 Q108 102 74 62 Z" fill="#9a6b44" />
          <circle cx="112" cy="116" r="5" fill="#4e3d35" />
          <circle cx="128" cy="136" r="4" fill="#5d4037" />
          {/* Safe setback ground on right */}
          <rect x="155" y="128" width="165" height="52" fill="#cbd5e1" />
          <rect x="155" y="128" width="165" height="6" fill="#94a3b8" />
          {/* Warning setback dashed line */}
          <line x1="168" y1="108" x2="168" y2="176" stroke="#991b1b" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Student standing FAR BACK on right with umbrella */}
          <circle cx="246" cy="96" r="9" fill="#d97706" />
          <rect x="237" y="106" width="18" height="24" rx="5" fill="#1d4ed8" />
          <path d="M226 88 Q246 70 266 88 Z" fill="#334155" />
          <line x1="246" y1="88" x2="246" y2="106" stroke="#334155" strokeWidth="2" />
          {/* Arrow pointing away from slope */}
          <path d="M188 112 L222 112 M214 105 L222 112 L214 119" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    // 2. Lạng Sơn — đường vòng trên cao tách khỏi khe suối
    case 'scene-ls-bypass':
      return (
        <>
          <rect width="320" height="180" fill="#e6edf2" />
          <path d="M0 120 Q90 95 160 112 T320 96 L320 180 L0 180 Z" fill="#94a3b8" opacity="0.45" />
          {/* Stream low */}
          <path d="M0 142 Q120 128 210 155 T320 140" fill="none" stroke="#64748b" strokeWidth="14" opacity="0.55" />
          {/* High bypass road */}
          <path d="M24 116 Q105 48 188 46 Q256 44 294 64" fill="none" stroke="#334155" strokeWidth="20" strokeLinecap="round" />
          <path d="M24 116 Q105 48 188 46 Q256 44 294 64" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="8 8" strokeLinecap="round" />
          {/* Dashed red X on low shortcut */}
          <line x1="142" y1="136" x2="164" y2="156" stroke="#991b1b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="164" y1="136" x2="142" y2="156" stroke="#991b1b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="96" r="8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
        </>
      );

    // 3. Lạng Sơn — điểm tập kết minh họa nền phẳng xa dốc
    case 'scene-ls-point':
      return (
        <>
          <rect width="320" height="180" fill="#edf2f7" />
          <polygon points="0,48 80,126 0,126" fill="#94a3b8" />
          <rect x="0" y="126" width="320" height="54" fill="#cbd5e1" />
          {/* Flat high school/hall silhouette */}
          <rect x="132" y="76" width="136" height="54" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
          <polygon points="120,78 200,38 280,78" fill="#b45309" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="186" y="96" width="28" height="34" fill="#475569" />
          <rect x="148" y="94" width="22" height="18" fill="#93c5fd" stroke="#334155" strokeWidth="1.5" />
          <rect x="230" y="94" width="22" height="18" fill="#93c5fd" stroke="#334155" strokeWidth="1.5" />
          {/* Dashed border emphasizing "chưa kiểm chứng" */}
          <rect x="114" y="30" width="172" height="106" rx="8" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />
        </>
      );

    // 4. Trạng thái thiếu dữ liệu xám vùng núi
    case 'scene-ls-gray':
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          <polygon points="0,120 70,64 132,120" fill="#94a3b8" />
          <polygon points="210,120 268,58 320,120" fill="#94a3b8" />
          <rect x="0" y="120" width="320" height="60" fill="#cbd5e1" />
          <rect x="122" y="28" width="76" height="122" rx="14" fill="#334155" />
          <rect x="130" y="40" width="60" height="96" rx="6" fill="#cbd5e1" />
          <circle cx="160" cy="84" r="20" fill="#64748b" />
          <text x="160" y="92" textAnchor="middle" fontSize="26" fontWeight="800" fill="#f8fafc">?</text>
          <path d="M52 46 L72 66 M72 46 L52 66" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );

    // 5. An Giang — bờ sông phù sa mùa nước (không phải xâm nhập mặn), vết nứt, học sinh đứng sâu trong đê
    case 'scene-prov-ag':
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          {/* River on right */}
          <rect x="208" y="96" width="112" height="84" fill="#5e8fb0" />
          <path d="M220 120 Q250 112 280 120 T320 118" fill="none" stroke="#dbeafe" strokeWidth="2.5" opacity="0.7" />
          {/* Alluvial bank */}
          <path d="M0 98 L208 98 L192 180 L0 180 Z" fill="#b49a7e" />
          {/* Undercut crack near bank edge */}
          <path d="M180 98 L168 122 L178 144 L166 180" fill="none" stroke="#3e2723" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="146" y1="92" x2="146" y2="176" stroke="#991b1b" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Inland concrete path on left */}
          <rect x="0" y="92" width="122" height="12" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {/* Student standing far inland */}
          <circle cx="64" cy="64" r="9" fill="#d97706" />
          <rect x="55" y="74" width="18" height="22" rx="5" fill="#1d4ed8" />
          {/* Arrow away from river */}
          <path d="M132 76 L94 76 M102 69 L94 76 L102 83" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    // 6. An Giang — lối nội đồng trong đê
    case 'scene-ag-inland':
      return (
        <>
          <rect width="320" height="180" fill="#e5edf2" />
          <rect x="230" y="0" width="90" height="180" fill="#5e8fb0" opacity="0.85" />
          <rect x="175" y="0" width="55" height="180" fill="#b49a7e" />
          <rect x="0" y="0" width="175" height="180" fill="#d9d2c5" />
          {/* Inland paved lane */}
          <rect x="56" y="0" width="44" height="180" fill="#475569" />
          <line x1="78" y1="10" x2="78" y2="170" stroke="#f8fafc" strokeWidth="3" strokeDasharray="10 10" />
          {/* Crack near bank */}
          <path d="M210 24 L202 60 L214 96 L204 140" fill="none" stroke="#3e2723" strokeWidth="3" />
          <circle cx="78" cy="116" r="10" fill="#1d4ed8" stroke="#ffffff" strokeWidth="3" />
          <path d="M78 96 L78 58 M69 68 L78 58 L87 68" fill="none" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    // 7. An Giang — rễ cây giữ bờ phía trong đê (không có người chân trần sát mép nước)
    case 'scene-ag-trees':
      return (
        <>
          <rect width="320" height="180" fill="#e8eef2" />
          <rect x="225" y="102" width="95" height="78" fill="#5e8fb0" />
          <path d="M0 94 L225 94 L200 180 L0 180 Z" fill="#a58e74" />
          {/* Roots anchored deep inside the embankment */}
          <g stroke="#4e3d35" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M72 98 Q56 124 44 148 M72 98 Q78 128 86 156 M72 98 Q96 122 108 142" />
            <path d="M142 98 Q128 122 120 144 M142 98 Q146 128 152 152 M142 98 Q162 118 172 138" />
          </g>
          {/* Trees seated safely inland on bank crest */}
          <line x1="72" y1="98" x2="72" y2="54" stroke="#4e3d35" strokeWidth="6" strokeLinecap="round" />
          <circle cx="72" cy="48" r="22" fill="#4f6d5a" />
          <line x1="142" y1="98" x2="142" y2="58" stroke="#4e3d35" strokeWidth="6" strokeLinecap="round" />
          <circle cx="142" cy="52" r="20" fill="#5d7d68" />
        </>
      );

    // 8. An Giang — hỏi thầy cô / chính quyền xác minh điểm ghim
    case 'scene-ag-verify':
      return (
        <>
          <rect width="320" height="180" fill="#eef2f6" />
          <rect x="38" y="34" width="126" height="106" rx="8" fill="#ffffff" stroke="#475569" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="100" cy="80" r="18" fill="none" stroke="#475569" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="100" y="86" textAnchor="middle" fontSize="18" fontWeight="800" fill="#334155">?</text>
          {/* Student & adult */}
          <circle cx="204" cy="76" r="11" fill="#d97706" />
          <rect x="192" y="88" width="24" height="36" rx="6" fill="#1d4ed8" />
          <circle cx="256" cy="64" r="13" fill="#b45309" />
          <rect x="242" y="78" width="28" height="46" rx="7" fill="#334155" />
          <rect x="180" y="28" width="90" height="24" rx="10" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <line x1="194" y1="40" x2="256" y2="40" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );

    // 9. Cần Thơ — ngập triều cường, học sinh rẽ sang trục cao xa cột điện
    case 'scene-prov-ct':
      return (
        <>
          <rect width="320" height="180" fill="#dce5ed" />
          {/* Flooded street on left + utility pole */}
          <rect x="0" y="114" width="188" height="66" fill="#6489a6" />
          <rect x="64" y="34" width="9" height="94" fill="#334155" />
          <line x1="68" y1="34" x2="104" y2="34" stroke="#334155" strokeWidth="5" />
          <polygon points="94,48 86,68 96,68 88,88 108,64 98,64 104,48" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
          {/* Elevated dry road on right */}
          <rect x="188" y="96" width="132" height="84" fill="#cbd5e1" />
          <rect x="188" y="96" width="132" height="8" fill="#94a3b8" />
          {/* Student standing ONLY on dry elevated sidewalk far from pole */}
          <circle cx="256" cy="64" r="9" fill="#d97706" />
          <rect x="247" y="74" width="18" height="22" rx="5" fill="#1d4ed8" />
          {/* Arrow steering right onto high dry road */}
          <path d="M160 80 L216 80 M208 73 L216 80 L208 87" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    // 10. Cần Thơ — mặt cắt nền đường bị nước bào mòn
    case 'scene-ct-roadcrack':
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          <rect x="200" y="88" width="120" height="92" fill="#5e8fb0" />
          {/* Concrete slab */}
          <rect x="0" y="82" width="210" height="18" fill="#64748b" />
          {/* Soil underneath with hollow cavity carved by river */}
          <rect x="0" y="100" width="200" height="80" fill="#a58e74" />
          <path d="M200 100 Q140 108 128 134 Q158 158 200 156 Z" fill="#334155" opacity="0.65" />
          {/* Crack on top */}
          <path d="M148 82 L142 92 L152 100" fill="none" stroke="#0f172a" strokeWidth="3" />
          <circle cx="52" cy="66" r="10" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
        </>
      );

    // 11. Cần Thơ — chờ trên sân trường khô ráo
    case 'scene-ct-wait':
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          <rect x="0" y="138" width="320" height="42" fill="#6489a6" opacity="0.8" />
          {/* Elevated dry courtyard */}
          <rect x="74" y="102" width="172" height="36" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
          <rect x="96" y="48" width="128" height="54" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
          <polygon points="84,50 160,18 236,50" fill="#9a3412" stroke="#334155" strokeWidth="2.5" />
          <circle cx="144" cy="80" r="8" fill="#d97706" />
          <rect x="136" y="88" width="16" height="14" rx="4" fill="#1d4ed8" />
          <circle cx="176" cy="80" r="8" fill="#b45309" />
          <rect x="168" y="88" width="16" height="14" rx="4" fill="#475569" />
        </>
      );

    // 12. Cần Thơ — mây đen + đường ngập nhưng app báo chưa mưa
    case 'scene-ct-cloud':
      return (
        <>
          <rect width="320" height="180" fill="#cbd5e1" />
          {/* Dark cloud */}
          <path d="M52 64 Q44 36 82 32 Q108 10 144 28 Q182 24 190 56 Q204 72 178 78 L62 78 Q42 78 52 64 Z" fill="#475569" />
          {/* Flooded street */}
          <rect x="0" y="124" width="320" height="56" fill="#6489a6" />
          {/* Phone screen showing gray unknown / no tide sensor */}
          <rect x="218" y="34" width="68" height="106" rx="10" fill="#1e293b" />
          <rect x="225" y="44" width="54" height="84" rx="4" fill="#e2e8f0" />
          <text x="252" y="92" textAnchor="middle" fontSize="22" fontWeight="800" fill="#334155">?</text>
        </>
      );

    default:
      return (
        <>
          <rect width="320" height="180" fill="#e2e8f0" />
          <circle cx="160" cy="90" r="36" fill="#94a3b8" />
          <text x="160" y="98" textAnchor="middle" fontSize="28" fontWeight="800" fill="#f8fafc">?</text>
        </>
      );
  }
}
