import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth.js';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import {
  approveCourse,
  deleteCourse,
  getAdminCourses,
  getCourseCategories,
  rejectCourse,
} from '../../courses/services/course.service.js';
import {
  AdminCategoriesTab,
  AdminUsersTab,
} from '../components/AdminManagementTabs.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Tổng quan', title: 'Tổng quan hệ thống', icon: LayoutDashboard },
  { id: 'courses', label: 'Quản lý khóa học', title: 'Duyệt & Quản lý khóa học', icon: BookOpen },
  { id: 'categories', label: 'Danh mục', title: 'Quản lý danh mục', icon: Layers },
  { id: 'users', label: 'Người dùng', title: 'Quản lý người dùng', icon: Users },
];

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
  const navigate = useNavigate();
  const { Logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loggingOut, setLoggingOut] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [courses, setCourses] = useState([]);
  const [adminCategories, setAdminCategories] = useState([]);
  const [listStatus, setListStatus] = useState('loading');
  const [busyId, setBusyId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        const [data, cats] = await Promise.all([
          getAdminCourses(),
          getCourseCategories().catch(() => []),
        ]);
        if (!active) return;
        setCourses(data);
        setAdminCategories(cats || []);
        setListStatus('ready');
      } catch {
        if (active) setListStatus('error');
      }
    }
    loadCourses();
    return () => { active = false; };
  }, []);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const [data, cats] = await Promise.all([
        getAdminCourses(),
        getCourseCategories().catch(() => []),
      ]);
      setCourses(data);
      setAdminCategories(cats || []);
      setListStatus('ready');
      toast.success('Đã làm mới dữ liệu.');
    } catch {
      toast.error('Không thể làm mới dữ liệu.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await Logout();
      toast.success('Đã đăng xuất.');
    } catch {
      toast.warning('Chưa thể xác nhận đăng xuất với máy chủ.');
    } finally {
      navigate('/signin', { replace: true });
    }
  };

  const pendingCourses = courses.filter((c) => c.status === 'PENDING');
  const approvedCourses = courses.filter((c) => c.status === 'APPROVED');
  const rejectedCount = courses.filter((c) => c.status === 'REJECTED').length;
  const totalLessons = courses.reduce((sum, c) => sum + Number(c.totalLessons || 0), 0);
  const avgApprovedPrice =
    approvedCourses.length > 0
      ? Math.round(
          approvedCourses.reduce((sum, c) => sum + Number(c.price || 0), 0) / approvedCourses.length
        )
      : 0;

  const counts = {
    ALL: courses.length,
    PENDING: pendingCourses.length,
    APPROVED: approvedCourses.length,
    REJECTED: rejectedCount,
  };

  const pct = (n) => (courses.length > 0 ? Math.round((n / courses.length) * 100) : 0);

  // Gom nhóm danh mục
  const categoryStatsMap = new Map();
  for (const c of courses) {
    const key = c.category || 'Khác';
    categoryStatsMap.set(key, (categoryStatsMap.get(key) || 0) + 1);
  }
  const categoryStats = Array.from(categoryStatsMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const maxCatCount = categoryStats[0]?.count || 1;
  const categories = categoryStats.map((c) => c.name).sort((a, b) => a.localeCompare(b, 'vi'));

  // Gom nhóm giảng viên
  const instructorMap = new Map();
  for (const c of courses) {
    const name = c.instructor || 'Không rõ';
    if (!instructorMap.has(name)) {
      instructorMap.set(name, { name, total: 0, approved: 0, pending: 0, lessons: 0 });
    }
    const item = instructorMap.get(name);
    item.total += 1;
    if (c.status === 'APPROVED') item.approved += 1;
    if (c.status === 'PENDING') item.pending += 1;
    item.lessons += Number(c.totalLessons || 0);
  }
  const instructors = Array.from(instructorMap.values()).sort((a, b) => b.total - a.total);

  const filteredCourses = courses
    .filter((course) => {
      if (statusFilter !== 'ALL' && course.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && course.category !== categoryFilter) return false;
      const keyword = search.trim().toLowerCase();
      if (
        keyword &&
        !course.title.toLowerCase().includes(keyword) &&
        !course.instructor.toLowerCase().includes(keyword)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_desc') return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === 'price_asc') return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === 'lessons_desc') return Number(b.totalLessons || 0) - Number(a.totalLessons || 0);
      return 0;
    });

  const handleUpdateStatus = async (courseId, nextStatus) => {
    setBusyId(courseId);
    try {
      if (nextStatus === 'APPROVED') await approveCourse(courseId);
      else await rejectCourse(courseId);
    } catch (error) {
      const msg = error.response?.data?.message || 'Cập nhật trạng thái thất bại.';
      setNotice(msg);
      toast.error(msg);
      return;
    } finally {
      setBusyId(null);
    }
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, status: nextStatus } : c))
    );
    if (target) {
      const actionLabel = nextStatus === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối';
      const msg = `${actionLabel} khóa học "${target.title}".`;
      setNotice(msg);
      if (nextStatus === 'APPROVED') toast.success(msg);
      else toast.warning(msg);
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Xóa vĩnh viễn khóa học "${course.title}"? Các bài học và quyền truy cập của học viên cũng sẽ bị xóa.`)) return;
    setBusyId(course.id);
    try {
      await deleteCourse(course.id);
      setCourses((prev) => prev.filter((item) => item.id !== course.id));
      const msg = `Đã xóa khóa học "${course.title}".`;
      setNotice(msg);
      toast.success(msg);
    } catch (error) {
      const msg = error.response?.data?.message || 'Xóa khóa học thất bại.';
      setNotice(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const activeMeta = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      {/* Sidebar Admin */}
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
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-blue-900 text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'courses' && pendingCourses.length > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-zinc-950">
                    {pendingCourses.length}
                  </span>
                )}
              </button>
            );
          })}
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
        <header className="flex h-16 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-blue-900 px-2 py-1 text-xs font-bold text-white lg:hidden">
              ADMIN
            </span>
            <h1 className="text-lg font-bold text-zinc-900 sm:text-xl">{activeMeta.title}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Làm mới dữ liệu"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-300 px-2.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                {loggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
              </span>
            </button>
          </div>
        </header>

        {/* Tab chuyển nhanh trên mobile */}
        <div className="flex gap-2 overflow-x-auto border-b border-zinc-200 bg-white px-5 py-2 lg:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                activeTab === item.id
                  ? 'bg-blue-900 text-white'
                  : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-5 sm:p-8">
          {/* Thống kê */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-zinc-500">Tổng khóa học</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{courses.length}</p>
              <p className="mt-1 text-[11px] text-zinc-400">{totalLessons} bài giảng</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('PENDING');
                setActiveTab('courses');
              }}
              className="cursor-pointer rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-left shadow-sm transition hover:border-amber-300"
            >
              <p className="flex items-center gap-1 text-xs font-medium text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                Chờ duyệt
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-700">{pendingCourses.length}</p>
              <p className="mt-1 text-[11px] text-amber-700/80">Nhấn để xử lý</p>
            </button>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Đã duyệt
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{approvedCourses.length}</p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Giá TB: {avgApprovedPrice === 0 ? '0 đ' : formatVND(avgApprovedPrice)}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1 text-xs font-medium text-red-600">
                <XCircle className="h-3.5 w-3.5" />
                Từ chối
              </p>
              <p className="mt-1 text-2xl font-bold text-red-600">{rejectedCount}</p>
              <p className="mt-1 text-[11px] text-zinc-400">{instructors.length} giảng viên</p>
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

          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Biểu đồ thanh trạng thái + danh mục */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 text-sm font-bold text-zinc-900">Tỷ lệ trạng thái khóa học</h2>
                  <div className="space-y-3.5">
                    {[
                      { label: 'Đã duyệt', count: approvedCourses.length, bar: 'bg-emerald-600' },
                      { label: 'Chờ duyệt', count: pendingCourses.length, bar: 'bg-amber-500' },
                      { label: 'Từ chối', count: rejectedCount, bar: 'bg-red-500' },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-700">{row.label}</span>
                          <span className="text-zinc-500">
                            {row.count} khóa ({pct(row.count)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                          <div
                            className={`h-full rounded-full ${row.bar}`}
                            style={{ width: `${pct(row.count)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 text-sm font-bold text-zinc-900">Phân bố theo danh mục</h2>
                  {categoryStats.length === 0 ? (
                    <p className="py-6 text-center text-sm text-zinc-500">Chưa có dữ liệu.</p>
                  ) : (
                    <div className="space-y-3">
                      {categoryStats.slice(0, 5).map((cat) => (
                        <div key={cat.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-zinc-700">{cat.name}</span>
                            <span className="text-zinc-500">{cat.count} khóa</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className="h-full rounded-full bg-blue-900"
                              style={{ width: `${Math.round((cat.count / maxCatCount) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Cần duyệt nhanh */}
              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-zinc-900">
                    Khóa học chờ duyệt ({pendingCourses.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('PENDING');
                      setActiveTab('courses');
                    }}
                    className="cursor-pointer text-xs font-semibold text-blue-900 hover:underline"
                  >
                    Xem tất cả
                  </button>
                </div>
                {listStatus !== 'ready' ? (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    {listStatus === 'loading' ? 'Đang tải…' : 'Không thể tải dữ liệu.'}
                  </p>
                ) : pendingCourses.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    Không còn khóa học nào chờ duyệt.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100">
                    {pendingCourses.slice(0, 5).map((course) => (
                      <div
                        key={course.id}
                        className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-900">
                            {course.title}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {course.instructor} • {course.category} • {course.totalLessons} bài giảng
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(course.id, 'APPROVED')}
                            disabled={busyId !== null}
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(course.id, 'REJECTED')}
                            disabled={busyId !== null}
                            className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                          >
                            Từ chối
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <>
              {/* Thanh lọc + tìm kiếm */}
              <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  {STATUS_TABS.map((tab) => {
                    const active = statusFilter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-blue-900 text-white'
                            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                        }`}
                      >
                        {tab.label} ({counts[tab.value]})
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm tên khóa, giảng viên..."
                      className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Lọc danh mục"
                    className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
                  >
                    <option value="ALL">Tất cả danh mục</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sắp xếp"
                    className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
                  >
                    <option value="default">Sắp xếp: Mới nhất</option>
                    <option value="price_desc">Giá cao → thấp</option>
                    <option value="price_asc">Giá thấp → cao</option>
                    <option value="lessons_desc">Nhiều bài giảng</option>
                  </select>
                </div>
              </div>

              {/* Danh sách khóa học */}
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
                {listStatus !== 'ready' ? (
                  <p className="p-10 text-center text-sm" role="status">
                    {listStatus === 'loading'
                      ? 'Đang tải khóa học…'
                      : 'Không thể tải khóa học. Vui lòng tải lại trang.'}
                  </p>
                ) : filteredCourses.length === 0 ? (
                  <div className="p-10 text-center text-sm text-zinc-500">
                    Không có khóa học nào phù hợp.
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-200">
                    {filteredCourses.map((course) => {
                      const badge = STATUS_BADGE[course.status] || {
                        label: course.status || 'Chưa có trạng thái',
                        className: 'bg-zinc-50',
                      };

                      return (
                        <div
                          key={course.id}
                          className="flex flex-col gap-4 p-4 transition hover:bg-zinc-50/70 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                            <img
                              src={course.thumbnail_url || undefined}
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
                                <span className="text-[11px] text-zinc-400">#{course.id}</span>
                              </div>

                              <h2 className="text-sm font-bold text-zinc-900">{course.title}</h2>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                                <span>Giảng viên: {course.instructor}</span>
                                <span>•</span>
                                <span className="font-bold text-zinc-900">
                                  {Number(course.price) === 0 ? 'Miễn phí' : formatVND(course.price)}
                                </span>
                                <span>•</span>
                                <span>{course.totalLessons} bài giảng</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {course.status === 'APPROVED' && (
                              <Link
                                to={`/courses/${course.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Xem
                              </Link>
                            )}

                            <Link
                              to={`/courses/${course.id}/edit`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Sửa
                            </Link>

                            {course.status !== 'APPROVED' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(course.id, 'APPROVED')}
                                disabled={busyId !== null}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Duyệt
                              </button>
                            )}

                            {course.status === 'PENDING' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(course.id, 'REJECTED')}
                                disabled={busyId !== null}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Từ chối
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteCourse(course)}
                              disabled={busyId !== null}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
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
            </>
          )}

          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={adminCategories}
              onCategoriesChange={setAdminCategories}
              courses={courses}
            />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab
              instructors={instructors}
              onViewInstructorCourses={(instructorName) => {
                setSearch(instructorName);
                setStatusFilter('ALL');
                setCategoryFilter('ALL');
                setActiveTab('courses');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
