import { useState } from 'react';
import { Link } from 'react-router-dom';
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
import { publishedCourses } from '../../courses/data/sampleCourses.js';

const DEMO_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'><rect width='160' height='160' rx='80' fill='%231e3a8a'/><circle cx='80' cy='60' r='28' fill='%23dbeafe'/><path d='M32 138c8-24 26-36 48-36s40 12 48 36' fill='%23dbeafe'/></svg>";

const INITIAL_PROFILE = {
  fullName: 'Nguyễn Văn An',
  email: 'an.nguyen@eduverse.vn',
  phone: '0912 345 678',
  birthDate: '2003-08-15',
  occupation: 'Sinh viên Công nghệ thông tin',
  bio: 'Đang theo đuổi lộ trình Fullstack Web với React, Node.js và MySQL.',
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [saved, setSaved] = useState(false);

  const handleChange = (field, value) => {
    setSaved(false);
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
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
            <p className="mt-0.5 text-sm text-zinc-500">{INITIAL_PROFILE.email}</p>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              Học viên
            </span>

            <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-left text-xs text-zinc-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-900" />
                  Khóa học đã đăng
                </span>
                <strong className="text-zinc-900">{publishedCourses.length} khóa</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-900" />
                  Ngày tham gia
                </span>
                <strong className="text-zinc-900">11/2026</strong>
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
                  Khóa học của bạn
                </h3>
                <p className="text-xs text-zinc-500">
                  {publishedCourses.length} khóa học đang đăng bán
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
                    value={INITIAL_PROFILE.email}
                    disabled
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-100 py-2.5 pl-10 pr-3.5 text-sm text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-birthdate" className="mb-1.5 block text-sm font-medium text-zinc-800">
                  Ngày sinh
                </label>
                <input
                  id="profile-birthdate"
                  type="date"
                  value={profile.birthDate}
                  onChange={(e) => handleChange('birthDate', e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-occupation" className="mb-1.5 block text-sm font-medium text-zinc-800">
                Nghề nghiệp / Lĩnh vực
              </label>
              <input
                id="profile-occupation"
                type="text"
                value={profile.occupation}
                onChange={(e) => handleChange('occupation', e.target.value)}
                placeholder="Ví dụ: Sinh viên CNTT, Backend Developer..."
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-bio" className="mb-1.5 block text-sm font-medium text-zinc-800">
                Giới thiệu bản thân
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                placeholder="Chia sẻ ngắn gọn về mục tiêu học tập của bạn..."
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
}
