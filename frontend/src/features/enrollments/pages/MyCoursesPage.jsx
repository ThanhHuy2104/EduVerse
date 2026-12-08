import { useContext, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, BookOpen, PlayCircle } from 'lucide-react';
import { AuthContext } from '../../../contexts/AuthContext.jsx';
import { getMyCourses } from '../services/enrollment.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const MyCoursesPage = () => {
  const { accessToken } = useContext(AuthContext);
  if (!accessToken) return <Navigate to="/signin" replace />;
  return <EnrolledCourses key={accessToken} />;
};

const EnrolledCourses = () => {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadCourses = async () => {
      try {
        const list = await getMyCourses(controller.signal);
        if (!controller.signal.aborted) setCourses(list);
      } catch (err) {
        if (!controller.signal.aborted) setError(err);
      }
    }
    loadCourses();
    return () => controller.abort();
  }, [reloadCount]);

  if (error?.response?.status === 401) return <Navigate to="/signin" replace />;
  if (error) {
    return (
      <ErrorPage
        error={error}
        title="Không thể tải khóa học của bạn"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
      />
    );
  }
  if (!courses) return <p role="status">Đang tải khóa học của bạn…</p>;

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Khóa học của tôi</h1>
        <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:underline">
          Khám phá thêm khóa học <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-zinc-300" />
          <p className="mt-3 font-semibold text-zinc-900">Bạn chưa đăng ký khóa học nào.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <article key={course.id} className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
              <Link to={`/courses/${course.id}`} aria-label={course.title} className="relative block h-40 bg-blue-900">
                {course.thumbnail_url && <img src={course.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-xs font-semibold">{course.category}</span>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <Link to={`/courses/${course.id}`} className="text-sm font-bold text-zinc-900 hover:text-blue-900">{course.title}</Link>
                <p className="mb-5 mt-1.5 text-xs text-zinc-500">Giảng viên: {course.full_name}</p>
                <div className="mt-auto flex items-center gap-3 border-t border-zinc-100 pt-4">
                  {course.firstLessonId && (
                    <Link to={`/lessons/${course.firstLessonId}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white">
                      <PlayCircle className="h-4 w-4" /> Vào học
                    </Link>
                  )}
                  <Link to={`/courses/${course.id}`} className="ml-auto shrink-0 text-xs font-semibold text-blue-900 hover:underline">Chi tiết</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default MyCoursesPage;
