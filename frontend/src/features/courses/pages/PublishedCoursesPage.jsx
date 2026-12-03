import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Eye, Pencil, Plus, Users } from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import { publishedCourses } from '../data/sampleCourses.js';

const STATUS_TABS = ['Tất cả', 'Đang bán', 'Chờ duyệt'];

const PublishedCoursesPage = () => {
  const [selectedStatus, setSelectedStatus] = useState('Tất cả');

  const filteredCourses =
    selectedStatus === 'Tất cả'
      ? publishedCourses
      : publishedCourses.filter((item) => item.status === selectedStatus);

  const activeCount = publishedCourses.filter((item) => item.status === 'Đang bán').length;
  const totalStudents = publishedCourses.reduce((sum, item) => sum + item.students, 0);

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
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Khóa học của bạn</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Quản lý các khóa học bạn đã đăng bán trên EduVerse
          </p>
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Tổng khóa học đã đăng</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">{publishedCourses.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Đang mở bán</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-zinc-500">Tổng học viên đăng ký</p>
          <p className="mt-1 text-2xl font-bold text-blue-900">{totalStudents}</p>
        </div>
      </div>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-3">
        {STATUS_TABS.map((tab) => {
          const active = selectedStatus === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedStatus(tab)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                active
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Danh sách khóa học đã đăng */}
      <div className="space-y-4">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="h-32 w-full shrink-0 rounded-lg object-cover sm:h-24 sm:w-40"
              />

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                    {course.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      course.status === 'Đang bán'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {course.status}
                  </span>
                </div>

                <h2 className="text-base font-bold text-zinc-900">{course.title}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                  <span className="font-bold text-zinc-900">
                    {course.price === 0 ? 'Miễn phí' : formatVND(course.price)}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {course.totalLessons} bài giảng ({course.duration})
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {course.students} học viên
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end lg:flex-row">
              <Link
                to={`/courses/${course.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Xem
              </Link>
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
