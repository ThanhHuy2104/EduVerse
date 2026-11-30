import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, PlayCircle } from 'lucide-react';
import { sampleCourses } from '../../courses/data/sampleCourses.js';

const ENROLLED_META = {
  1: { progress: 65, completedLessons: 27, lastLessonId: 28 },
  2: { progress: 35, completedLessons: 13, lastLessonId: 14 },
  3: { progress: 100, completedLessons: 20, lastLessonId: 1 },
};

const ENROLLED_COURSES = sampleCourses
  .filter((course) => ENROLLED_META[course.id])
  .map((course) => ({
    ...course,
    ...ENROLLED_META[course.id],
  }));

const FILTER_TABS = ['Tất cả', 'Đang học', 'Đã hoàn thành'];

export default function MyCoursesPage() {
  const [activeTab, setActiveTab] = useState('Tất cả');

  const filteredCourses = ENROLLED_COURSES.filter((course) => {
    if (activeTab === 'Đang học') return course.progress < 100;
    if (activeTab === 'Đã hoàn thành') return course.progress === 100;
    return true;
  });

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Khóa học của tôi</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Theo dõi tiến độ và tiếp tục các khóa học bạn đã đăng ký
          </p>
        </div>

        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:underline"
        >
          <span>Khám phá thêm khóa học</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Bộ lọc trạng thái học */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-3">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Danh sách khóa học */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-zinc-300" />
          <p className="mt-3 text-base font-semibold text-zinc-900">
            Chưa có khóa học nào trong mục này
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Xem danh sách khóa học
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const isCompleted = course.progress === 100;

            return (
              <div
                key={course.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <Link to={`/courses/${course.id}`} className="relative block h-40 w-full overflow-hidden bg-blue-900">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-900">
                      {course.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-950/90 text-white'
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="h-3 w-3" />}
                      {isCompleted ? 'Hoàn thành' : 'Đang học'}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="line-clamp-2 text-sm font-bold leading-snug text-zinc-900 hover:text-blue-900"
                    >
                      {course.title}
                    </Link>
                    <p className="mt-1.5 text-xs text-zinc-500">
                      Giảng viên: {course.instructor}
                    </p>

                    {/* Tiến độ học */}
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-zinc-500">
                          {course.completedLessons}/{course.totalLessons} bài giảng
                        </span>
                        <span
                          className={`font-bold ${
                            isCompleted ? 'text-emerald-700' : 'text-blue-900'
                          }`}
                        >
                          {course.progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCompleted ? 'bg-emerald-600' : 'bg-blue-900'
                          }`}
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4">
                    <Link
                      to={`/lessons/${course.lastLessonId}`}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold text-white transition ${
                        isCompleted
                          ? 'bg-zinc-900 hover:bg-zinc-800'
                          : 'bg-blue-900 hover:bg-blue-800'
                      }`}
                    >
                      <PlayCircle className="h-4 w-4" />
                      {isCompleted ? 'Ôn tập lại' : 'Tiếp tục học'}
                    </Link>

                    <Link
                      to={`/courses/${course.id}`}
                      className="rounded-lg border border-zinc-300 px-3 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      Chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
