import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Star, X } from "lucide-react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AllReviewsModal({ open, onClose, reviews = [] }) {
  const [selectedStar, setSelectedStar] = useState(0);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
      : "0.0";

  const filteredReviews =
    selectedStar === 0
      ? reviews
      : reviews.filter((r) => Number(r.rating) === selectedStar);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tất cả đánh giá"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-zinc-900">
              Tất cả đánh giá ({reviews.length})
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-zinc-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-zinc-900">{avgRating}</span>
              <span>/ 5.0</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="cursor-pointer rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 bg-zinc-50/70 px-6 py-3">
          <button
            type="button"
            onClick={() => setSelectedStar(0)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedStar === 0
                ? "border-blue-900 bg-blue-900 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
            }`}
          >
            Tất cả ({reviews.length})
          </button>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => Number(r.rating) === star).length;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedStar(star)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selectedStar === star
                    ? "border-blue-900 bg-blue-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                }`}
              >
                <span>{star}</span>
                <Star
                  className={`h-3 w-3 ${
                    selectedStar === star
                      ? "fill-amber-300 text-amber-300"
                      : "fill-amber-400 text-amber-400"
                  }`}
                />
                <span>({count})</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable reviews list */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {filteredReviews.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">
              Không có đánh giá nào ở mức {selectedStar} sao.
            </p>
          ) : (
            filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="flex gap-3 border-b border-zinc-100 pb-4 last:border-none last:pb-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-900">
                  {getInitials(rev.fullName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-zinc-900">
                      {rev.fullName}
                    </span>
                    <span className="shrink-0 text-xs text-zinc-400">
                      {new Date(rev.created_at).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                  <div className="my-1 flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= Number(rev.rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-200"
                        }`}
                      />
                    ))}
                  </div>
                  {rev.comment && (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                      {rev.comment}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-zinc-200 bg-zinc-50/70 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
