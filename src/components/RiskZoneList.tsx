import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { formatIsoDateVi, isZoneActive, RISK_TYPE_LABEL } from '../data/greenmapData';
import type { Province, RiskZone } from '../types';

interface RiskZoneListProps {
  province: Province;
  validActive: RiskZone[];
  invalidOrExpired: RiskZone[];
}

const PROVINCE_SCENE_ART: Record<string, { src: string; alt: string }> = {
  'lang-son': {
    src: '/src/assets/images/scene_lang_son_landslide_1797991026170.jpg',
    alt: 'Minh họa sườn dốc vùng núi Lạng Sơn khi trời mưa',
  },
  'an-giang': {
    src: '/src/assets/images/scene_an_giang_riverbank_1797991029260.jpg',
    alt: 'Minh họa bờ sông phù sa vùng An Giang khi nước dâng',
  },
  'can-tho': {
    src: '/src/assets/images/scene_can_tho_hightide_1797991026801.jpg',
    alt: 'Minh họa đường ngập triều cục bộ tại Cần Thơ',
  },
};

export function RiskZoneList({ province, validActive, invalidOrExpired }: RiskZoneListProps) {
  const all = [...validActive, ...invalidOrExpired];
  const sceneArt = PROVINCE_SCENE_ART[province.id];

  return (
    <section
      aria-labelledby="risk-zone-list-heading"
      className="bg-white border border-slate-300 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 id="risk-zone-list-heading" className="text-base sm:text-lg font-semibold text-slate-900">
          Danh sách vùng nguy cơ mô phỏng — {province.name}
        </h2>
        <span className="text-xs text-slate-600 tabular-nums">
          {all.length} vùng · luôn xem được kể cả khi mất mạng
        </span>
      </div>

      {sceneArt && (
        <figure className="mb-3.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img
            src={sceneArt.src}
            alt={sceneArt.alt}
            referrerPolicy="no-referrer"
            className="h-36 w-full object-cover sm:h-44"
          />
          <figcaption className="px-3 py-1.5 text-[11px] font-medium text-slate-700">
            Ảnh minh họa học tập — <strong>không phải</strong> hiện trường, công trình hay sự kiện thật tại {province.name}.
          </figcaption>
        </figure>
      )}

      {all.length === 0 ? (
        <p className="text-sm text-slate-700 bg-slate-100 border border-dashed border-slate-400 rounded-lg p-3">
          Chưa có dữ liệu vùng nguy cơ hợp lệ cho tỉnh này — <strong>không</strong> kết luận an toàn.
        </p>
      ) : (
        <div className="divide-y divide-slate-200">
          {all.map((z) => {
            const active = isZoneActive(z);
            const isExpired = !active;
            const shapeText =
              z.geometry.kind === 'circle'
                ? `Hình tròn · bán kính ${z.geometry.radiusM.toLocaleString('vi-VN')} m`
                : 'Đa giác (polygon)';
            return (
              <article key={z.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {isExpired ? (
                    <AlertTriangle className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-[#9a3412] shrink-0" aria-hidden="true" />
                  )}
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                    {z.id} · {z.name}
                  </h3>
                  <span
                    className={`text-xs font-semibold ${
                      isExpired ? 'text-slate-600' : z.level === 2 ? 'text-[#9a3412]' : 'text-[#92400e]'
                    }`}
                  >
                    · {isExpired ? 'ĐÃ HẾT HẠN DỮ LIỆU (XÁM)' : z.level === 2 ? 'Mức minh họa: Cao' : 'Mức minh họa: Theo dõi'}
                  </span>
                </div>

                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {z.description}
                </p>

                <div className="mt-1.5 text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-0.5 tabular-nums">
                  <span>Loại: {RISK_TYPE_LABEL[z.type]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{shapeText}</span>
                  <span aria-hidden="true">·</span>
                  <span>Bất định: ±{z.uncertaintyM.toLocaleString('vi-VN')} m</span>
                  <span aria-hidden="true">·</span>
                  <span>Ngày mẫu: {formatIsoDateVi(z.sourceDate)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Hạn: {formatIsoDateVi(z.validUntil)}</span>
                </div>

                <p className="mt-1 text-xs text-slate-600">
                  Nguồn: <strong>{z.source}</strong> · Không dùng để quyết định đi/tránh thật.
                </p>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-600">
        Bản đồ nền: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline text-slate-900 font-medium">© OpenStreetMap contributors</a> · Khung bao tỉnh chỉ là khung mô phỏng gần đúng, chưa phải ranh giới hành chính chính thức.
      </p>
    </section>
  );
}
