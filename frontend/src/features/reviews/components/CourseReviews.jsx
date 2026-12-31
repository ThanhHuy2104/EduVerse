import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { getCourseReviews, submitCourseReview } from "../services/review.service.js";
import AllReviewsModal from "../../courses/components/AllReviewsModal.jsx";

export default function CourseReviews({ courseId, reviews, canReview, onReviewsChange }) {
  const [sending, setSending] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  async function handleReview(event) {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setReviewMessage("");
    try {
      await submitCourseReview(courseId, {
        rating: Number(fields.get("rating")),
        comment: fields.get("comment").trim(),
      });
      setSubmitted(true);
      setReviewMessage("Đã gửi đánh giá của bạn.");
      toast.success("Đã gửi đánh giá của bạn!");
      try {
        onReviewsChange(await getCourseReviews(courseId));
      } catch {
        const msg = "Đã gửi đánh giá. Tải lại trang để xem danh sách mới.";
        setReviewMessage(msg);
        toast.warning(msg);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setSubmitted(true);
        const msg = err.response?.data?.message || "Bạn đã đánh giá khóa học này rồi.";
        setReviewMessage(msg);
        toast.warning(msg);
      } else {
        const msg = err.response?.data?.message || "Không thể gửi đánh giá. Vui lòng thử lại.";
        setReviewMessage(msg);
        toast.error(msg);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-lg p-6">
      <h2 className="text-lg font-bold text-zinc-900 mb-4">
        Đánh giá của học viên ({reviews.length})
      </h2>
      {canReview && !submitted && (
        <form onSubmit={handleReview} className="mb-6 space-y-3">
          <label className="block text-sm font-medium">Điểm của bạn
            <select name="rating" defaultValue="" required className="ml-3 rounded border px-2 py-1">
              <option value="" disabled>Chọn số sao</option>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sao</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Nhận xét (tùy chọn)
            <textarea name="comment" rows={3} className="mt-1 block w-full rounded border p-2" />
          </label>
          <button disabled={sending} className="rounded bg-blue-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {sending ? "Đang gửi…" : "Gửi đánh giá"}
          </button>
        </form>
      )}
      {reviewMessage && <p role="status" className="mb-4 text-sm">{reviewMessage}</p>}
      <div className="space-y-4">
        {reviews.length === 0 && (
          <p className="text-sm text-zinc-500">
            Chưa có đánh giá cho khóa học này.
          </p>
        )}
        {reviews.slice(0, 4).map((rev) => (
          <div
            key={rev.id}
            className="border-b border-zinc-100 pb-4 last:border-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-zinc-900">
                {rev.fullName}
              </span>
              <span className="text-xs text-zinc-400">
                {new Date(rev.created_at).toLocaleDateString("vi-VN")}
              </span>
            </div>
            <div className="flex items-center gap-1 my-1">
              {[...Array(rev.rating)].map((_, idx) => (
                <Star
                  key={idx}
                  className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <p className="text-sm text-zinc-700">{rev.comment}</p>
          </div>
        ))}
      </div>
      {reviews.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAllReviews(true)}
          className="mt-4 cursor-pointer rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-blue-900 transition-colors hover:bg-blue-50"
        >
          Xem tất cả đánh giá ({reviews.length})
        </button>
      )}
      <AllReviewsModal
        open={showAllReviews}
        onClose={() => setShowAllReviews(false)}
        reviews={reviews}
      />
    </div>
  );
}
