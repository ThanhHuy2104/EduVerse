import { useContext, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Eye, Pencil, Plus, Users } from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import { AuthContext } from '../../../contexts/AuthContext.jsx';
import { getAuthoredCourses } from '../services/course.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const STATUS_LABELS = { ALL: 'Tất cả', APPROVED: 'Đang bán', PENDING: 'Chờ duyệt', REJECTED: 'Từ chối' };

const PublishedCoursesPage = () => {
  const { accessToken } = useContext(AuthContext);
  if (!accessToken) return <Navigate to="/signin" replace />;
  return <AuthorCourses key={accessToken} />;
};

function AuthorCourses() {
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [publishedCourses, setPublishedCourses] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        const courses = await getAuthoredCourses();
        if (active) setPublishedCourses(courses);
      } catch (err) {
        if (active) setError(err);
      }
    }
    loadCourses();
    return () => { active = false; };
  }, [reloadCount]);

  if (error?.response?.status === 401) return <Navigate to="/signin" replace />;
  if (error) {
    return (
      <ErrorPage
        error={error}
        title="Không thể tải khóa học đã đăng"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
        primaryAction={{ label: 'Quay lại hồ sơ', to: '/profile' }}
      />
    );
  }
  if (!publishedCourses) return <p role="status">Đang tải khóa học đã đăng…</p>;
  const tabs = ['ALL', 'APPROVED', 'PENDING'];
  if (publishedCourses.some(course => course.status === 'REJECTED')) tabs.push('REJECTED');

  const filteredCourses =
    selectedStatus === 'ALL'
      ? publishedCourses
      : publishedCourses.filter((item) => item.status === selectedStatus);

  const activeCount = publishedCourses.filter((item) => item.status === 'APPROVED').length;
  const totalStudents = publishedCourses.reduce((sum, item) => sum + Number(item.students), 0);

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/profile"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại hồ sơ
          </Link>
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Khóa học tôi đăng bán</h1>
        </div>

        <Link
          to="/courses/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Đăng khóa học mới
        </Link>
      </div>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Tổng khóa học đã đăng</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">{publishedCourses.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Đang mở bán</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Lượt đăng ký</p>
          <p className="mt-1 text-2xl font-bold text-blue-900">{totalStudents}</p>
        </div>
      </div>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-3">
        {tabs.map((tab) => {
          const active = selectedStatus === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedStatus(tab)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                active
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {STATUS_LABELS[tab]}
            </button>
          );
        })}
      </div>

      {/* Danh sách khóa học đã đăng */}
      <div className="space-y-4">
        {filteredCourses.length === 0 && (
          <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-600">
            {publishedCourses.length ? 'Chưa có khóa học ở trạng thái này.' : 'Bạn chưa đăng khóa học nào.'}
          </p>
        )}
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-50 sm:h-24 sm:w-40">
                {course.thumbnail_url
                  ? <img src={course.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  : <BookOpen className="h-7 w-7 text-blue-900" />}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                    {course.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      course.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : course.status === 'REJECTED'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {STATUS_LABELS[course.status] ?? course.status}
                  </span>
                </div>

                <h2 className="text-base font-bold text-zinc-900">{course.title}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                  <span className="font-bold text-zinc-900">
                    {Number(course.price) === 0 ? 'Miễn phí' : formatVND(course.price)}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {course.totalLessons} bài giảng
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {course.students} học viên
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end lg:flex-row">
              {course.status === 'APPROVED' && <Link
                to={`/courses/${course.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Xem
              </Link>}
              <Link
                to={`/courses/${course.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Pencil className="h-3.5 w-3.5" />
                Chỉnh sửa
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PublishedCoursesPage;
