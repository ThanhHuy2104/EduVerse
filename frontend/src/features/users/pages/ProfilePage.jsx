import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import { getMyProfile } from '../services/user.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const DEMO_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'><rect width='160' height='160' rx='80' fill='%231e3a8a'/><circle cx='80' cy='60' r='28' fill='%23dbeafe'/><path d='M32 138c8-24 26-36 48-36s40 12 48 36' fill='%23dbeafe'/></svg>";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const loadProfile = async () => {
      try {
        const user = await getMyProfile(controller.signal);
        if (!controller.signal.aborted) {
          setProfile({ ...user, phone: user.phone ?? '', nickName: user.nickName ?? '' });
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err.response?.status === 401) {
          navigate('/signin', { replace: true });
        } else {
          setError(err);
        }
      }
    }
    loadProfile();
    return () => controller.abort();
  }, [navigate, reloadCount]);

  if (error) {
    return (
      <ErrorPage
        error={error}
        title="Không thể tải hồ sơ cá nhân"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
      />
    );
  }
  if (!profile) return <p role="status">Đang tải hồ sơ…</p>;

  const handleChange = (field, value) => {
    setSaved(false);
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!profile.fullName.trim()) {
      toast.warning('Vui lòng nhập họ và tên.');
      return;
    }
    setSaved(true);
    toast.success('Đã cập nhật thông tin hồ sơ.');
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Quản lý thông tin tài khoản học viên trên EduVerse
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        {/* Cột trái: Avatar demo & Khóa học của tôi */}
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border-4 border-blue-50 bg-blue-900 shadow-sm">
              <img
                src={DEMO_AVATAR}
                alt="Ảnh đại diện học viên"
                className="h-full w-full object-cover"
              />
            </div>

            <h2 className="mt-4 text-lg font-bold text-zinc-900">
              {profile.fullName || 'Học viên EduVerse'}
            </h2>
            {profile.nickName && <p className="text-sm text-zinc-700">{profile.nickName}</p>}
            <p className="mt-0.5 text-sm text-zinc-500">{profile.email}</p>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              {profile.role === 'ADMIN' ? 'Quản trị viên' : 'Học viên'}
            </span>

            <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-left text-xs text-zinc-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-900" />
                  Khóa học đã đăng
                </span>
                <strong className="text-zinc-900">{profile.courseCount} khóa</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-900" />
                  Ngày tham gia
                </span>
                <strong className="text-zinc-900">
                  {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('vi-VN') : '—'}
                </strong>
              </div>
            </div>
          </div>

          <Link
            to="/published-courses"
            className="group flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-blue-900 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-900">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 group-hover:text-blue-900">
                  Khóa học tôi đăng bán
                </h3>
                <p className="text-xs text-zinc-500">
                  {profile.publishedCount} khóa học đang đăng bán
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-blue-900" />
          </Link>
        </div>

        {/* Cột phải: Thông tin chi tiết */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="border-b border-zinc-100 pb-4 text-lg font-bold text-zinc-900">
            Thông tin cá nhân
          </h2>

          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Đã cập nhật thông tin hồ sơ.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-fullname" className="mb-1.5 block text-sm font-medium text-zinc-800">
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    id="profile-fullname"
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Nhập họ và tên"
                    className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-medium text-zinc-800">
                  Số điện thoại
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="Nhập số điện thoại"
                    className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-zinc-800">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    disabled
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-100 py-2.5 pl-10 pr-3.5 text-sm text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

            </div>

            <div>
              <label htmlFor="profile-nickname" className="mb-1.5 block text-sm font-medium text-zinc-800">
                Nickname
              </label>
              <input
                id="profile-nickname"
                type="text"
                autoComplete="nickname"
                maxLength={100}
                value={profile.nickName}
                onChange={(e) => handleChange('nickName', e.target.value)}
                placeholder="Nhập biệt danh"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                <Save className="h-4 w-4" />
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ProfilePage;
