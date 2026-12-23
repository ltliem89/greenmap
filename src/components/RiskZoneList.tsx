import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { formatIsoDateVi, isZoneActive, RISK_TYPE_LABEL } from '../data/greenmapData';
import { IMAGE_MANIFEST_BY_ID } from '../data/imageManifest';
import { SceneIllustration } from './SituationArt';
import type { Province, RiskZone } from '../types';

interface RiskZoneListProps {
  province: Province;
  validActive: RiskZone[];
  invalidOrExpired: RiskZone[];
}

const PROVINCE_SCENE_ID: Record<string, string> = {
  'lang-son': 'scene-prov-ls',
  'an-giang': 'scene-prov-ag',
  'can-tho': 'scene-prov-ct',
};

export function RiskZoneList({ province, validActive, invalidOrExpired }: RiskZoneListProps) {
  const all = [...validActive, ...invalidOrExpired];
  const sceneId = PROVINCE_SCENE_ID[province.id];
  const sceneMeta = sceneId ? IMAGE_MANIFEST_BY_ID[sceneId] : undefined;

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

      {sceneId && sceneMeta && (
        <figure className="mb-3.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <div className="aspect-[16/9] max-h-44 w-full bg-slate-100">
            <SceneIllustration artId={sceneId} alt={sceneMeta.alt} className="h-full w-full" />
          </div>
          <figcaption className="border-t border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
            {sceneMeta.caption}
            <span className="block font-normal text-slate-500">
              Nguồn: {sceneMeta.source} · {sceneMeta.license}.
            </span>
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
        Bản đồ nền: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="break-words underline text-slate-900 font-medium">© OpenStreetMap contributors</a> · Khung bao tỉnh chỉ là khung mô phỏng gần đúng, chưa phải ranh giới hành chính chính thức.
      </p>
    </section>
  );
}
