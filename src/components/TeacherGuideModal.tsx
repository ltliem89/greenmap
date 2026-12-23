import { useEffect } from 'react';
import { BookOpen, ClipboardCheck, ShieldAlert, X } from 'lucide-react';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function TeacherGuideModal({ open, onClose }: TeacherGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1350] flex items-center justify-center bg-slate-950/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-guide-title"
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-[#0f766e] bg-[#fffdf7] p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#e8dbc4] pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#0f766e]">
              Góc giáo viên · Mô phỏng học tập
            </p>
            <h2 id="teacher-guide-title" className="mt-0.5 text-lg font-extrabold text-[#4a2c14] sm:text-xl">
              Mục tiêu học tập, neo SGK &amp; hướng dẫn dẫn lớp 15 phút
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Góc giáo viên"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b4423] hover:bg-[#f5ebd9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#4a2c14]">
          <section>
            <h3 className="flex items-center gap-2 font-extrabold text-[#0f766e]">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              Dải lớp &amp; mục tiêu học đo được
            </h3>
            <p className="mt-1 text-xs text-[#6b4423]">
              Dải lớp đề xuất: <strong>THCS lớp 7–8</strong> (chờ tổ bộ môn xác nhận chính thức). Hiệu quả học tập: <strong>CHƯA ĐO</strong>.
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>Nhận diện dấu hiệu sớm và cơ chế sạt lở sườn dốc, sụt bờ sông, ngập triều cục bộ.</li>
              <li>Giải thích được vì sao phải xét đồng thời khoảng cách tới mép vùng và hướng di chuyển (3 mẫu liên tiếp).</li>
              <li>Đánh giá sự đánh đổi khi chọn tuyến đi vòng xa hơn, chờ đợi hoặc đổi điểm tập kết minh họa.</li>
              <li>Phân biệt dữ liệu mô phỏng / trạng thái xám chưa rõ với bản tin chính thức của VNDMS, KTTV, nhà trường.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#dfcfb2] bg-[#fffaf0] p-3.5">
            <h3 className="font-extrabold">Neo chương trình SGK (Bộ Kết nối tri thức)</h3>
            <p className="mt-1 text-xs text-[#6b4423]">
              Chỉ ghi tên bài định hướng để đối chiếu — <strong>chưa kiểm chứng sách giáo khoa in, không ghi số trang</strong>:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
              <li>Lịch sử và Địa lí 6 — Bài 17 (tác động ngoại lực lên địa hình).</li>
              <li>Lịch sử và Địa lí 8 — Bài 4, 6, 8 (khí hậu, thủy văn và ứng phó thiên tai địa phương).</li>
              <li>Hoạt động trải nghiệm, hướng nghiệp — chủ đề kỹ năng ứng phó mùa mưa lũ.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-extrabold">Cách dẫn lớp 15 phút (ƯỚC LƯỢNG)</h3>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-xs sm:text-sm">
              <li><strong>0–3 phút:</strong> Chọn 1 tỉnh mở (Lạng Sơn / An Giang / Cần Thơ), nhắc rõ bản đồ và vùng là MÔ PHỎNG.</li>
              <li><strong>3–7 phút:</strong> Cho học sinh <em>khóa dự đoán</em> trước khi chạy mô phỏng; so sánh hướng tiến tới, đi ngang, đi xa (sân khấu 3 bạn).</li>
              <li><strong>7–12 phút:</strong> Chia cặp chơi 4 màn chọn hình hai tầng (hành động + “Vì sao?”), thảo luận cái giá của từng lựa chọn.</li>
              <li><strong>12–15 phút:</strong> Chữa hiểu lầm phổ biến: màu xám không phải “an toàn”, thẻ gia đình chưa gửi thật, luôn nghe bản tin chính thức.</li>
            </ol>
          </section>

          <section className="rounded-xl border border-[#d6c2a1] bg-slate-50 p-3.5">
            <h3 className="flex items-center gap-2 font-extrabold text-slate-900">
              <ClipboardCheck className="h-4 w-4 shrink-0 text-[#0f766e]" aria-hidden="true" />
              Gợi ý đánh giá bản giấy (không thu dữ liệu cá nhân)
            </h3>
            <p className="mt-1 text-xs text-slate-700">
              Dùng mã ẩn danh bốc thăm (không ghi tên, SĐT, GPS thật hay ảnh mặt). Kết hợp phiếu pre/post song song A/B (8 câu), phiếu đọc 7 tình huống cảnh báo và rubric quan sát cặp. Chỉ công bố hiệu quả sau khi có số đo thật khóa ngưỡng trước.
            </p>
          </section>

          <section className="rounded-xl border border-[#b45309] bg-[#fffbeb] p-3.5 text-[#451a03]">
            <h3 className="flex items-center gap-2 font-extrabold">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#b45309]" aria-hidden="true" />
              Điều không tuyên bố trong bài dạy / trình bày
            </h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
              <li>Không gọi là hệ thống cảnh báo sớm chính thức hay AI dự đoán sạt lở.</li>
              <li>Không khẳng định điểm tập kết minh họa là “điểm an toàn đã kiểm chứng”.</li>
              <li>Không đọc kịch bản 3 hướng đi thành tỉ lệ “giảm X% báo oan”.</li>
              <li>Không gửi tọa độ hay bật GPS thật của học sinh khi không cần thiết.</li>
            </ul>
          </section>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#0f766e] px-5 text-sm font-bold text-white hover:bg-[#0b5d56]"
          >
            Đóng hướng dẫn
          </button>
        </div>
      </div>
    </div>
  );
}
