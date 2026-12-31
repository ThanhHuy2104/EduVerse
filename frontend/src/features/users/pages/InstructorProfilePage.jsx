import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  MessageCircle,
  Star,
  Users,
} from 'lucide-react';
import { getPublicProfile } from '../services/user.service.js';
import CourseCard from '../../courses/components/CourseCard.jsx';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const InstructorProfilePage = () => {
  const { userId } = useParams();
  return <InstructorProfile key={userId} userId={userId} />;
};

const InstructorProfile = ({ userId }) => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const result = await getPublicProfile(userId);
        if (active) setData(result);
      } catch (err) {
        if (active) setError(err);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [userId, reloadCount]);

  if (error) {
    const status = error.response?.status;
    if (status === 400 || status === 404) {
      return (
        <ErrorPage
          code="404"
          title="Không tìm thấy tác giả"
          description="Hồ sơ tác giả này không tồn tại hoặc đã bị gỡ."
          primaryAction={{ label: 'Danh sách khóa học', to: '/courses' }}
        />
      );
    }
    return (
      <ErrorPage
        error={error}
        title="Không thể tải hồ sơ tác giả"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
        primaryAction={{ label: 'Danh sách khóa học', to: '/courses' }}
      />
    );
  }

  if (!data) {
    return (
      <p role="status" className="py-10 text-center text-sm text-zinc-500">
        Đang tải hồ sơ tác giả…
      </p>
    );
  }

  const { profile, courses, stats } = data;
  const initials = (profile.fullName || 'GV')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleMessageClick = () => {
    navigate(`/messages/${profile.id}`, {
      state: { instructorName: profile.fullName },
    });
  };

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Quay lại danh sách khóa học</span>
      </Link>

      {/* Thông tin cơ bản của tác giả */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-900 text-2xl font-bold text-white ring-4 ring-blue-50"
            >
              {initials}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-blue-900 uppercase">
                Giảng viên / Tác giả
              </p>
              <h1 className="mt-1 text-2xl font-bold text-zinc-900 sm:text-3xl">
                {profile.fullName}
              </h1>
              {profile.nickName && (
                <p className="mt-0.5 text-sm text-zinc-600">@{profile.nickName}</p>
              )}
              {profile.createdAt && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    Tham gia từ{' '}
                    {new Date(profile.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleMessageClick}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Nhắn tin</span>
          </button>
        </div>

        {/* Thống kê tổng hợp */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-zinc-100 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg bg-zinc-50 p-4">
            <BookOpen className="h-5 w-5 text-blue-900" />
            <div>
              <p className="text-lg font-bold text-zinc-900">
                {stats.courseCount}
              </p>
              <p className="text-xs text-zinc-500">Khóa học đã xuất bản</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-zinc-50 p-4">
            <Users className="h-5 w-5 text-blue-900" />
            <div>
              <p className="text-lg font-bold text-zinc-900">
                {Number(stats.totalStudents).toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-zinc-500">Học viên đã đăng ký</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-zinc-50 p-4">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            <div>
              <p className="text-lg font-bold text-zinc-900">
                {stats.averageRating > 0 ? stats.averageRating : '—'}
              </p>
              <p className="text-xs text-zinc-500">Đánh giá trung bình</p>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách khóa học của tác giả */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-zinc-900">
          Khóa học của {profile.fullName} ({courses.length})
        </h2>

        {courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
            Tác giả này chưa có khóa học nào được xuất bản.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default InstructorProfilePage;
