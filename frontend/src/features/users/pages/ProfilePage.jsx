import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { getMyProfile, updateMyProfile } from '../services/user.service.js';
import { DEMO_BALANCE, formatVND } from '../../../data/mockData.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';
import ChangePasswordCard from '../components/ChangePasswordCard.jsx';

const DEMO_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'><rect width='160' height='160' rx='80' fill='%231e3a8a'/><circle cx='80' cy='60' r='28' fill='%23dbeafe'/><path d='M32 138c8-24 26-36 48-36s40 12 48 36' fill='%23dbeafe'/></svg>";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState('');
  const [nickName, setNickName] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const user = await getMyProfile();
        if (active) setProfile({ ...user, phone: user.phone ?? '', nickName: user.nickName ?? '' });
        setPhone(user.phone ?? '');
        setNickName(user.nickName ?? '');
        setFullName(user.fullName ?? '');
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) navigate('/signin', { replace: true });
        else setError(err);
      }
    };
    loadProfile();
    return () => { active = false; };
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


  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!profile.fullName.trim()) {
      toast.warning('Vui lòng nhập họ và tên.');
      return;
    }
    await updateMyProfile({ fullName, phone, nickName });
    setSaved(true);
    toast.success('Đã cập nhật thông tin hồ sơ.');
  };
  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Hồ sơ cá nhân</h1>
          <p className="mt-1 text-sm text-zinc-500">Quản lý thông tin tài khoản học viên trên EduVerse</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          {/* Thẻ số dư tài khoản đặt cạnh Khóa học tôi đăng bán */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-900">
                <Wallet className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-zinc-500">Số dư tài khoản</p>
                <p className="text-sm font-bold text-blue-900">{formatVND(DEMO_BALANCE)}</p>
              </div>
            </div>
            <Link
              to="/topup"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-900 bg-blue-50/60 px-2.5 py-1.5 text-xs font-semibold text-blue-900 transition hover:bg-blue-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nạp tiền</span>
            </Link>
          </div>

          <Link
            to="/published-courses"
            className="group inline-flex shrink-0 items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm transition hover:border-blue-900 hover:bg-blue-50/40"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-900">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-zinc-900 group-hover:text-blue-900">
                Khóa học tôi đăng bán
              </p>
              <p className="text-xs text-zinc-500">
                {profile.publishedCount} khóa học đang đăng bán
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-blue-900" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border-4 border-blue-50 bg-blue-900 shadow-sm">
              <img src={DEMO_AVATAR} alt="Ảnh đại diện học viên" className="h-full w-full object-cover" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-zinc-900">{profile.fullName || 'Học viên EduVerse'}</h2>
            {profile.nickName && <p className="text-sm text-zinc-700">{profile.nickName}</p>}
            <p className="mt-0.5 text-sm text-zinc-500">{profile.email}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              {profile.role === 'ADMIN' ? 'Quản trị viên' : 'Học viên'}
            </span>

            <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-left text-xs text-zinc-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-blue-900" />Khóa học đã đăng</span>
                <strong className="text-zinc-900">{profile.courseCount} khóa</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-blue-900" />Ngày tham gia</span>
                <strong className="text-zinc-900">
                  {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('vi-VN') : '—'}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h2 className="text-lg font-bold text-zinc-900">Thông tin cá nhân</h2>
            <button
              type="button"
              onClick={() => setShowChangePassword(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-blue-900 transition hover:border-blue-900 hover:bg-blue-50"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Đổi mật khẩu
            </button>
          </div>
          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />Đã cập nhật thông tin hồ sơ.
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField id="profile-fullname" label="Họ và tên" icon={User} value={fullName}
                placeholder="Nhập họ và tên" onChange={(event) => setFullName(event.target.value)  } />
              <ProfileField id="profile-phone" label="Số điện thoại" icon={Phone} type="tel" value={phone}
                placeholder="Nhập số điện thoại" onChange={(event) => setPhone(event.target.value)} />
              <ProfileField id="profile-email" label="Email" icon={Mail} type="email" value={profile.email} disabled />
            </div>
            <ProfileField id="profile-nickname" label="Nickname" autoComplete="nickname" maxLength={100}
              value={nickName} placeholder="Nhập biệt danh"
              onChange={(event) => setNickName(event.target.value)} />
            <div className="flex justify-end pt-2">
              <button type="submit" className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">
                <Save className="h-4 w-4" />Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      </div>

      <ChangePasswordCard open={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </section>
  );
};

function ProfileField({ id, label, icon: Icon, disabled, ...inputProps }) {
  const colors = disabled
    ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-500'
    : 'border-zinc-300 bg-white text-zinc-900 focus:border-blue-900';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-800">{label}</label>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />}
        <input {...inputProps} id={id} disabled={disabled}
          className={`w-full rounded-lg border py-2.5 pr-3.5 text-sm focus:outline-none ${Icon ? 'pl-10' : 'pl-3.5'} ${colors}`} />
      </div>
    </div>
  );
}

export default ProfilePage;
