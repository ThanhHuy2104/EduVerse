import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const buildDemoQuestions = (sectionTitle) => [
  {
    id: 'q1',
    question: `Mục tiêu chính khi học chương “${sectionTitle}” là gì?`,
    options: [
      'Nắm vững kiến thức nền tảng và áp dụng được vào thực hành',
      'Chỉ ghi nhớ lý thuyết mà không cần viết code',
      'Bỏ qua các khái niệm cơ bản để học phần nâng cao ngay',
      'Không liên quan đến các chương sau trong khóa học',
    ],
    correctIndex: 0,
  },
  {
    id: 'q2',
    question: 'Cách tốt nhất để ghi nhớ nội dung trong chương này là:',
    options: [
      'Xem lướt video ở tốc độ nhanh nhất',
      'Tự tay thực hành lại các ví dụ sau mỗi bài học',
      'Chỉ đọc tiêu đề bài giảng',
      'Không ghi chú lại các lỗi thường gặp',
    ],
    correctIndex: 1,
  },
  {
    id: 'q3',
    question: 'Trước khi chuyển sang chương tiếp theo, bạn nên:',
    options: [
      'Xóa toàn bộ mã nguồn vừa thực hành',
      'Bỏ qua các bài chưa hoàn thành',
      'Đảm bảo hiểu rõ các khái niệm chính và hoàn thành đủ bài học',
      'Đăng xuất tài khoản ngay lập tức',
    ],
    correctIndex: 2,
  },
];

const AiSectionQuizButton = ({ sectionTitle, className }) => {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const questions = buildDemoQuestions(sectionTitle);
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const score = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0,
  );

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const scoreMessage =
    score === questions.length
      ? 'Xuất sắc! Bạn đã nắm chắc toàn bộ chương này.'
      : score >= 2
        ? 'Khá tốt! Hãy xem lại câu chưa đúng để nhớ kỹ hơn nhé.'
        : 'Hãy ôn lại các bài giảng trong chương này rồi thử lại nhé.';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          'inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-800'
        }
      >
        <ClipboardList className="h-3.5 w-3.5" />
        <span>AI tạo trắc nghiệm</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={handleClose}
          >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header sáng rõ, thoáng mắt */}
            <div className="border-b border-zinc-200 bg-white px-6 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-zinc-900">
                        Trắc nghiệm ôn tập AI
                      </h2>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        Minh họa
                      </span>
                    </div>
                    <p className="truncate text-xs text-zinc-500">
                      {sectionTitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Đóng trắc nghiệm"
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Thanh tiến độ trả lời */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-500">
                  <span>Tiến độ làm bài</span>
                  <span className="font-semibold text-blue-900">
                    {answeredCount}/{questions.length} câu
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-blue-900 transition-[width] duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Danh sách câu hỏi */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-zinc-50/70 p-6">
              {submitted && (
                <div
                  className={`rounded-xl border p-4 ${
                    score === questions.length
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-blue-200 bg-blue-50 text-blue-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">
                      Điểm số: {score}/{questions.length} câu đúng
                    </p>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold shadow-2xs">
                      {Math.round((score / questions.length) * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs opacity-90">{scoreMessage}</p>
                </div>
              )}

              {questions.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs"
                >
                  <div className="mb-3.5 flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-900 text-xs font-bold text-white">
                      {qIdx + 1}
                    </span>
                    <p className="text-sm font-bold leading-snug text-zinc-900">
                      {q.question}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = answers[q.id] === optIdx;
                      const isCorrect = optIdx === q.correctIndex;

                      let rowClass =
                        'border-zinc-200 bg-white text-zinc-700 hover:border-blue-300 hover:bg-blue-50/40';
                      let letterClass = 'bg-zinc-100 text-zinc-600';

                      if (!submitted && isSelected) {
                        rowClass =
                          'border-blue-900 bg-blue-50/80 text-blue-950 ring-1 ring-blue-900/20';
                        letterClass = 'bg-blue-900 text-white';
                      } else if (submitted && isCorrect) {
                        rowClass =
                          'border-emerald-300 bg-emerald-50 text-emerald-900';
                        letterClass = 'bg-emerald-600 text-white';
                      } else if (submitted && isSelected && !isCorrect) {
                        rowClass = 'border-red-300 bg-red-50 text-red-800';
                        letterClass = 'bg-red-600 text-white';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelect(q.id, optIdx)}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition sm:text-sm ${rowClass}`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${letterClass}`}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span className="flex-1 leading-snug">{opt}</span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                          {submitted && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer modal */}
            <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-white px-6 py-3.5">
              <p className="text-xs text-zinc-500">
                {submitted
                  ? 'Đã chấm điểm bộ câu hỏi ôn tập.'
                  : answeredCount < questions.length
                    ? `Còn ${questions.length - answeredCount} câu chưa chọn đáp án.`
                    : 'Đã trả lời đủ, sẵn sàng nộp bài!'}
              </p>

              <div className="flex items-center gap-2">
                {submitted ? (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Làm lại</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSubmitted(true)}
                    disabled={answeredCount < questions.length}
                    className="cursor-pointer rounded-lg bg-blue-900 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Nộp bài
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
};

export default AiSectionQuizButton;
