import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import { sampleCourses } from '../../courses/data/sampleCourses.js';

const INITIAL_STATUS_BY_ID = {
  1: 'APPROVED',
  2: 'APPROVED',
  3: 'PENDING',
  4: 'PENDING',
  5: 'APPROVED',
  6: 'REJECTED',
};

const INITIAL_ADMIN_COURSES = sampleCourses.map((course) => ({
  ...course,
  status: INITIAL_STATUS_BY_ID[course.id] || 'PENDING',
}));

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Từ chối' },
];

const STATUS_BADGE = {
  PENDING: { label: 'Chờ duyệt', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  APPROVED: { label: 'Đã duyệt', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Từ chối', className: 'bg-red-50 text-red-700 border-red-200' },
};

const AdminPage = () => {
  const [courses, setCourses] = useState(INITIAL_ADMIN_COURSES);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const pendingCount = courses.filter((c) => c.status === 'PENDING').length;
  const approvedCount = courses.filter((c) => c.status === 'APPROVED').length;
  const rejectedCount = courses.filter((c) => c.status === 'REJECTED').length;

  const filteredCourses = courses.filter((course) => {
    if (statusFilter !== 'ALL' && course.status !== statusFilter) {
      return false;
    }
    const keyword = search.trim().toLowerCase();
    if (
      keyword &&
      !course.title.toLowerCase().includes(keyword) &&
      !course.instructor.toLowerCase().includes(keyword)
    ) {
      return false;
    }
    return true;
  });

  const handleUpdateStatus = (courseId, nextStatus) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, status: nextStatus } : c))
    );
    if (target) {
      const actionLabel = nextStatus === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối';
      setNotice(`${actionLabel} khóa học "${target.title}".`);
    }
  };

  const handleDeleteCourse = (courseId) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (target) {
      setNotice(`Đã xóa khóa học "${target.title}".`);
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      {/* Sidebar Admin riêng */}
      <aside className="hidden w-64 shrink-0 flex-col bg-zinc-950 text-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-zinc-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-900 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">EduVerse</p>
            <p className="text-[11px] text-zinc-400">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-blue-900 px-3.5 py-2.5 text-sm font-semibold text-white">
            <BookOpen className="h-4 w-4" />
            <span>Quản lý khóa học</span>
          </div>
        </nav>

        <div className="border-t border-zinc-800 p-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2 text-zinc-200">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold">Quản trị viên</span>
          </div>
        </div>
      </aside>

      {/* Nội dung chính */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-blue-900 px-2 py-1 text-xs font-bold text-white lg:hidden">
              ADMIN
            </span>
            <h1 className="text-lg font-bold text-zinc-900 sm:text-xl">
              Duyệt & Quản lý khóa học
            </h1>
          </div>
          <span className="text-xs font-medium text-zinc-500">
            Tổng: <strong className="text-zinc-900">{courses.length}</strong> khóa học
          </span>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-5 sm:p-8">
          {/* Thống kê */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-zinc-500">Tổng khóa học</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{courses.length}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                Chờ duyệt
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-700">{pendingCount}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Đã duyệt
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{approvedCount}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-red-600">
                <XCircle className="h-3.5 w-3.5" />
                Từ chối
              </p>
              <p className="mt-1 text-2xl font-bold text-red-600">{rejectedCount}</p>
            </div>
          </div>

          {notice && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="cursor-pointer text-blue-900 underline"
              >
                Đóng
              </button>
            </div>
          )}

          {/* Thanh tìm kiếm + Tab lọc trạng thái */}
          <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-900 text-white'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên khóa học, giảng viên..."
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Danh sách khóa học cần quản lý */}
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
            {filteredCourses.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-500">
                Không có khóa học nào phù hợp.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200">
                {filteredCourses.map((course) => {
                  const badge = STATUS_BADGE[course.status];

                  return (
                    <div
                      key={course.id}
                      className="flex flex-col gap-4 p-4 transition hover:bg-zinc-50/70 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="h-32 w-full shrink-0 rounded-lg object-cover sm:h-20 sm:w-36"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                              {course.category}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <h2 className="text-sm font-bold text-zinc-900">{course.title}</h2>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                            <span>Giảng viên: {course.instructor}</span>
                            <span>•</span>
                            <span className="font-bold text-zinc-900">
                              {course.price === 0 ? 'Miễn phí' : formatVND(course.price)}
                            </span>
                            <span>•</span>
                            <span>{course.totalLessons} bài giảng</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {course.status !== 'APPROVED' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(course.id, 'APPROVED')}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Duyệt
                          </button>
                        )}

                        {course.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(course.id, 'REJECTED')}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Từ chối
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
