import { Sparkles, X } from 'lucide-react';

export function AiLessonSummaryPanel({ lessonTitle, onClose }) {
  return (
    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/50 p-5 text-sm text-zinc-700">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900 text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <h3 className="font-bold text-blue-900">Tóm tắt bài học bằng AI</h3>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500 ring-1 ring-zinc-200">
            Minh họa
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng tóm tắt"
          className="cursor-pointer rounded-md p-1 text-zinc-500 hover:bg-white hover:text-zinc-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mb-2.5 text-xs text-zinc-600">
        Các ý trọng tâm của bài{' '}
        <strong className="text-zinc-900">“{lessonTitle}”</strong>:
      </p>

      <ul className="space-y-2 text-xs leading-relaxed text-zinc-700 sm:text-sm">
        <li className="flex items-start gap-2.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-900" />
          <span>Giới thiệu khái niệm cốt lõi và lý do áp dụng trong dự án thực tế.</span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-900" />
          <span>Phân tích quy trình triển khai từng bước kèm ví dụ minh họa dễ hiểu.</span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-900" />
          <span>Các lưu ý quan trọng và lỗi thường gặp cần tránh khi thực hành.</span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-900" />
          <span>Gợi ý bài tập ngắn để củng cố kiến thức trước khi sang bài tiếp theo.</span>
        </li>
      </ul>
    </div>
  );
}

const AiLessonSummaryButton = ({ open, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
        open
          ? 'bg-blue-900 text-white hover:bg-blue-800'
          : 'border border-blue-900 bg-blue-50 text-blue-900 hover:bg-blue-100'
      }`}
    >
      <Sparkles className="h-3.5 w-3.5" />
      <span>{open ? 'Ẩn tóm tắt AI' : 'AI tóm tắt bài học'}</span>
    </button>
  );
};

export default AiLessonSummaryButton;
