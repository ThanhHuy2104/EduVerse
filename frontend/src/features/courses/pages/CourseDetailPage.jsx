import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CourseReviews from "../../reviews/components/CourseReviews.jsx";
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  PlayCircle,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  Users,
} from "lucide-react";
import { formatVND } from "../../../data/mockData";
import { getCourseAccess, getCourseById } from "../services/course.service.js";
import { getSectionsByCourse } from "../services/section.service.js";
import { getPublicProfile } from "../../users/services/user.service.js";
import { AuthContext } from "../../../contexts/AuthContext.jsx";
import BuyCourseButton from "../../enrollments/components/BuyCourseButton.jsx";
import AddToCartButton from "../../cart/components/AddToCartButton.jsx";
import ErrorPage from "../../../pages/ErrorPage.jsx";

function CourseActions({ access, courseId, firstLesson }) {
  if (access?.isAuthor) return <p className="text-sm font-semibold">Bạn là giảng viên của khóa học này.</p>;
  if (access?.purchased) {
    if (!firstLesson) return <p className="text-sm font-semibold">Chưa có bài học</p>;
    return (
      <Link to={`/lessons/${firstLesson.id}`} className="block w-full rounded bg-blue-900 py-3 text-center text-sm font-semibold text-white hover:bg-blue-800">
        Vào học
      </Link>
    );
  }
  return (
    <>
      <BuyCourseButton courseId={courseId} className="w-full rounded bg-blue-900 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50" />
      <AddToCartButton courseId={courseId} className="w-full py-2.5 border border-zinc-900 text-zinc-900 font-semibold text-sm rounded flex items-center justify-center gap-2 hover:bg-zinc-50 disabled:opacity-50">
        <ShoppingCart className="w-4 h-4" />
      </AddToCartButton>
    </>
  );
}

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
  const [instructorStats, setInstructorStats] = useState(null);
  useEffect(() => {
    let active = true;

    const loadCourse = async () => {
      try {
        const [result, sections] = await Promise.all([
          getCourseById(courseId),
          getSectionsByCourse(courseId),
        ]);
        if (!active) return;
        const [viewer, authorProfile] = await Promise.all([
          signedIn ? getCourseAccess(courseId) : Promise.resolve(null),
          result.author_id
            ? getPublicProfile(result.author_id).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (active) {
          setCourse({ ...result, sections });
          setAccess(viewer);
          if (authorProfile) {
            const totalReviews = authorProfile.courses.reduce(
              (sum, item) => sum + Number(item.reviewCount || 0),
              0,
            );
            setInstructorStats({
              averageRating: Number(authorProfile.stats.averageRating || 0),
              reviewCount: totalReviews,
              studentCount: Number(authorProfile.stats.totalStudents || 0),
              courseCount: Number(authorProfile.stats.courseCount || 0),
            });
          } else {
            setInstructorStats(null);
          }
          setOpenSectionIds(
            sections.length ? [sections[0].id] : [],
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
                <Link
                  to={`/instructors/${course.author_id}`}
                  className="font-semibold text-white hover:underline"
                >
                  {course.instructor}
                </Link>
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

          <section className="rounded-lg border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-bold text-zinc-900">Giảng viên</h2>
            <Link
              to={`/instructors/${course.author_id}`}
              className="group mt-4 flex items-center gap-4"
            >
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-900 ring-2 ring-blue-200 transition group-hover:bg-blue-900 group-hover:text-white"
              >
                {(course.instructor || 'Giảng viên')
                  .trim()
                  .split(/\s+/)
                  .slice(-2)
                  .map((part) => part[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold text-blue-900 group-hover:underline">
                  {course.instructor || 'Chưa cập nhật tên giảng viên'}
                </p>
                <p className="mt-1 text-sm text-zinc-600">Tác giả và giảng viên trên EduVerse</p>
              </div>
            </Link>
            <div className="mt-5 grid gap-3 border-t border-zinc-100 pt-4 text-sm text-zinc-700 sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                <span>
                  {instructorStats && instructorStats.averageRating > 0
                    ? `${instructorStats.averageRating.toFixed(1)} xếp hạng giảng viên`
                    : 'Chưa có xếp hạng'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="h-4 w-4 shrink-0 text-blue-900" />
                <span>
                  {instructorStats
                    ? `${instructorStats.reviewCount.toLocaleString('vi-VN')} đánh giá`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-blue-900" />
                <span>
                  {instructorStats
                    ? `${instructorStats.studentCount.toLocaleString('vi-VN')} học viên`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 shrink-0 text-blue-900" />
                <span>
                  {instructorStats ? `${instructorStats.courseCount} khóa học` : '—'}
                </span>
              </div>
            </div>
          </section>

          <CourseReviews
            courseId={courseId}
            reviews={reviews}
            canReview={access?.purchased && !access.isAuthor && !access.reviewed}
            onReviewsChange={(reviews) => setCourse((current) => ({ ...current, reviews }))}
          />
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
                <CourseActions access={access} courseId={course.id} firstLesson={firstLesson} />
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
