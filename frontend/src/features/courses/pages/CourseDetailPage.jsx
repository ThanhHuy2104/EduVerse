import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  PlayCircle,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatVND } from "../../../data/mockData";
import { getCourseAccess, getCourseById, submitCourseReview } from "../services/course.service.js";
import { AuthContext } from "../../../contexts/AuthContext.jsx";
import BuyCourseButton from "../../enrollments/components/BuyCourseButton.jsx";
import AddToCartButton from "../../cart/components/AddToCartButton.jsx";
import ErrorPage from "../../../pages/ErrorPage.jsx";

const CourseDetailPage = () => {
  const { courseId } = useParams();
  const { accessToken } = useContext(AuthContext);
  return <CourseDetail key={`${courseId}-${accessToken || "guest"}`} courseId={courseId} signedIn={!!accessToken} />;
};

const CourseDetail = ({ courseId, signedIn }) => {
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [openSectionIds, setOpenSectionIds] = useState([]);
  const [access, setAccess] = useState(null);
  const [sending, setSending] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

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
      setAccess((prev) => ({ ...prev, reviewed: true }));
      setReviewMessage("Đã gửi đánh giá của bạn.");
      toast.success("Đã gửi đánh giá của bạn!");
      try {
        setCourse(await getCourseById(courseId));
      } catch {
        const msg = "Đã gửi đánh giá. Tải lại trang để xem danh sách mới.";
        setReviewMessage(msg);
        toast.warning(msg);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setAccess((prev) => ({ ...prev, reviewed: true }));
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

  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      try {
        const result = await getCourseById(courseId);
        if (!active) return;
        const viewer = signedIn ? await getCourseAccess(courseId) : null;
        if (active) {
          setCourse(result);
          setAccess(viewer);
          setOpenSectionIds(
            result.sections.length ? [result.sections[0].id] : [],
          );
        }
      } catch (err) {
        if (active) {
          setError(err);
        }
      }
    }

    loadCourse();
    return () => {
      active = false;
    };
  }, [courseId, signedIn, reloadCount]);

  if (error) {
    const status = error.response?.status;
    if (status === 404 || status === 400) {
      return <ErrorPage type="course-not-found" />;
    }
    return (
      <ErrorPage
        error={error}
        title="Không thể tải thông tin khóa học"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
        primaryAction={{ label: "Quay lại danh sách", to: "/courses" }}
      />
    );
  }
  if (!course) return <p role="status">Đang tải thông tin khóa học…</p>;

  const { sections, reviews } = course;
  const firstLesson = sections.find((section) => section.lessons?.length)?.lessons[0];
  const rating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toFixed(1)
    : null;
  const totalSectionLessons = sections.reduce(
    (sum, sec) => sum + (sec.lessons?.length || 0),
    0,
  );
  const allExpanded =
    sections.length > 0 &&
    sections.every((sec) => openSectionIds.includes(sec.id));

  const toggleSection = (sectionId) => {
    setOpenSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId],
    );
  };

  const toggleAllSections = () => {
    setOpenSectionIds(allExpanded ? [] : sections.map((sec) => sec.id));
  };

  return (
    <div className="max-w-6xl mx-auto -mt-10 px-4 sm:px-6 py-8">
      <Link
        to="/courses"
        className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cột trái: Thông tin & Đề cương */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-blue-900 text-white p-6 rounded-lg">
            <span className="px-2.5 py-1 bg-white/15 text-xs font-semibold rounded">
              {course.category}
            </span>
            <h1 className="text-2xl font-bold mt-3">{course.title}</h1>
            <p className="text-blue-100 text-sm mt-2">{course.description}</p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-blue-100">
              <span>
                Giảng viên:{" "}
                <strong className="text-white">{course.instructor}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <strong className="text-white">{rating}</strong>{" "}
                {rating ? `(${reviews.length} đánh giá)` : "Chưa có đánh giá"}
              </span>
              <span>•</span>
              <span>{totalSectionLessons} bài giảng</span>
            </div>
          </div>

          {/* Nội dung khóa học */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-zinc-900">
              Nội dung khóa học
            </h2>
            <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
              <span>
                {sections.length} chương • {totalSectionLessons} bài giảng
              </span>
              {sections.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllSections}
                  className="cursor-pointer font-semibold text-blue-900 hover:underline"
                >
                  {allExpanded ? "Thu gọn tất cả" : "Mở rộng tất cả"}
                </button>
              )}
            </div>

            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-md overflow-hidden">
              {sections.map((sec) => {
                const isOpen = openSectionIds.includes(sec.id);
                const lessons = sec.lessons || [];

                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      aria-expanded={isOpen}
                      className="w-full cursor-pointer bg-zinc-50 px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-zinc-100 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 font-semibold text-sm text-zinc-900">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-zinc-600 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-600 shrink-0" />
                        )}
                        <span>{sec.title}</span>
                      </span>
                      <span className="text-xs text-zinc-500 shrink-0">
                        {lessons.length} bài giảng
                      </span>
                    </button>

                    {isOpen && (
                      <ul className="divide-y divide-zinc-100 border-t border-zinc-200 bg-white">
                        {lessons.map((lesson) => (
                          <li key={lesson.id}>
                            <Link
                              to={`/lessons/${lesson.id}`}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-700 hover:bg-blue-50 hover:text-blue-900"
                            >
                              <PlayCircle className="w-4 h-4 text-blue-900 shrink-0" />
                              <span>{lesson.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Đánh giá từ học viên */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">
              Đánh giá của học viên ({reviews.length})
            </h2>
            {access?.purchased && !access.isAuthor && !access.reviewed && (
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
              {reviews.map((rev) => (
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
          </div>
        </div>

        {/* Cột phải: Box đăng ký mua */}
        <div>
          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden sticky top-24">
            {course.thumbnail_url && (
              <img
                src={course.thumbnail_url}
                alt=""
                className="w-full h-48 object-cover"
              />
            )}
            <div className="p-6">
              <div className="text-2xl font-bold text-zinc-900">
                {Number(course.price) === 0
                  ? "Miễn phí"
                  : formatVND(course.price)}
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Truy cập trọn đời • Cấp chứng chỉ hoàn thành
              </p>

              <div className="mt-5 space-y-3">
                {access?.isAuthor ? <p className="text-sm font-semibold">Bạn là giảng viên của khóa học này.</p>
                  : access?.purchased ? (
                    firstLesson ? (
                      <Link to={`/lessons/${firstLesson.id}`} className="block w-full rounded bg-blue-900 py-3 text-center text-sm font-semibold text-white hover:bg-blue-800">
                        Vào học
                      </Link>
                    ) : <p className="text-sm font-semibold">Chưa có bài học</p>
                  )
                  : <>
                <BuyCourseButton
                  courseId={course.id}
                  className="w-full rounded bg-blue-900 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                />
                <AddToCartButton
                  courseId={course.id}
                  className="w-full py-2.5 border border-zinc-900 text-zinc-900 font-semibold text-sm rounded flex items-center justify-center gap-2 hover:bg-zinc-50 disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" />
                </AddToCartButton>
                  </>}
              </div>

              <ul className="mt-6 space-y-2 text-xs text-zinc-600 border-t border-zinc-100 pt-4">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-900" />
                  <span>Học mọi lúc trên máy tính và điện thoại</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-900" />
                  <span>Tài liệu mã nguồn đầy đủ đi kèm từng bài</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
