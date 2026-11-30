import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  PlayCircle,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { formatVND } from '../../../data/mockData';
import { sampleCourses } from '../data/sampleCourses.js';

const defaultCourse = {
  id: 1,
  category: 'Backend',
  title: 'Node.js, Express & MySQL: Xây dựng hệ thống Backend chuẩn doanh nghiệp',
  description:
    'Làm chủ kiến trúc RESTful API, xác thực JWT, thiết kế cơ sở dữ liệu MySQL và triển khai thực tế.',
  instructor: 'Nguyễn Minh Quân',
  rating: 4.9,
  totalLessons: 42,
  duration: '18 giờ',
  price: 799000,
  sections: [
    {
      id: 1,
      title: 'Phần 1: Làm quen với Node.js & Express',
      lessons: [
        'Giới thiệu lộ trình và cài đặt môi trường',
        'Kiến trúc Express, Router và Middleware',
        'Xử lý lỗi tập trung và validate dữ liệu',
      ],
    },
    {
      id: 2,
      title: 'Phần 2: Kết nối MySQL & Xác thực JWT',
      lessons: [
        'Thiết kế bảng và kết nối MySQL với mysql2',
        'Xây dựng luồng Đăng ký, Đăng nhập & Refresh Token',
        'Phân quyền người dùng và bảo vệ API',
      ],
    },
  ],
};

const fixedReviews = [
  {
    id: 1,
    userName: 'Trần Minh Anh',
    createdAt: '12/11/2026',
    rating: 5,
    comment: 'Khóa học giải thích rất dễ hiểu, phần thực hành JWT và MySQL cực kỳ sát dự án thật.',
  },
  {
    id: 2,
    userName: 'Lê Hoàng Nam',
    createdAt: '05/11/2026',
    rating: 5,
    comment: 'Code sạch, cấu trúc thư mục rõ ràng, rất đáng tiền.',
  },
];

export default function CourseDetailPage({ course: propCourse }) {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const matchedCourse = sampleCourses.find(
    (item) => String(item.id) === String(courseId)
  );
  const course = propCourse ?? (matchedCourse ? { ...defaultCourse, ...matchedCourse } : defaultCourse);
  const sections = course?.sections || [];
  const [openSectionIds, setOpenSectionIds] = useState(() =>
    sections[0] ? [sections[0].id] : []
  );

  if (!course) return null;

  const totalSectionLessons = sections.reduce(
    (sum, sec) => sum + (sec.lessons?.length || 0),
    0
  );
  const allExpanded =
    sections.length > 0 &&
    sections.every((sec) => openSectionIds.includes(sec.id));

  const toggleSection = (sectionId) => {
    setOpenSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleAllSections = () => {
    setOpenSectionIds(allExpanded ? [] : sections.map((sec) => sec.id));
  };

  return (
    <div className="max-w-6xl mx-auto -mt-10 px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={() => navigate('/courses')}
        className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cột trái: Thông tin & Đề cương */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-blue-900 text-white p-6 rounded-lg">
            <span className="px-2.5 py-1 bg-white/15 text-xs font-semibold rounded">
              {course.category}
            </span>
            <h1 className="text-2xl font-bold mt-3">{course.title}</h1>
            <p className="text-blue-100 text-sm mt-2">{course.description}</p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-blue-100">
              <span>
                Giảng viên: <strong className="text-white">{course.instructor}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <strong className="text-white">{course.rating}</strong> ({fixedReviews.length} đánh giá)
              </span>
              <span>•</span>
              <span>
                {course.totalLessons} bài giảng ({course.duration})
              </span>
            </div>
          </div>

          {/* Nội dung khóa học */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-zinc-900">Nội dung khóa học</h2>
            <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
              <span>
                {sections.length} phần • {totalSectionLessons} bài giảng • {course.duration}
              </span>
              {sections.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllSections}
                  className="cursor-pointer font-semibold text-blue-900 hover:underline"
                >
                  {allExpanded ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
                </button>
              )}
            </div>

            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-md overflow-hidden">
              {sections.map((sec) => {
                const isOpen = openSectionIds.includes(sec.id);
                const lessons = sec.lessons || [];

                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      aria-expanded={isOpen}
                      className="w-full cursor-pointer bg-zinc-50 px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-zinc-100 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 font-semibold text-sm text-zinc-900">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-zinc-600 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-600 shrink-0" />
                        )}
                        <span>{sec.title}</span>
                      </span>
                      <span className="text-xs text-zinc-500 shrink-0">
                        {lessons.length} bài giảng
                      </span>
                    </button>

                    {isOpen && (
                      <ul className="divide-y divide-zinc-100 border-t border-zinc-200 bg-white">
                        {lessons.map((lesson, i) => (
                          <li
                            key={i}
                            className="px-4 py-2.5 text-sm text-zinc-700 flex items-center gap-2.5"
                          >
                            <PlayCircle className="w-4 h-4 text-blue-900 shrink-0" />
                            <span>{lesson}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Đánh giá từ học viên */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">
              Đánh giá của học viên ({fixedReviews.length})
            </h2>
            <div className="space-y-4">
              {fixedReviews.map((rev) => (
                <div key={rev.id} className="border-b border-zinc-100 pb-4 last:border-none">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-zinc-900">{rev.userName}</span>
                    <span className="text-xs text-zinc-400">{rev.createdAt}</span>
                  </div>
                  <div className="flex items-center gap-1 my-1">
                    {[...Array(rev.rating)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải: Box đăng ký mua */}
        <div>
          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden sticky top-24">
            <div>
              <img
                src="https://monamedia.co/wp-content/uploads/2022/11/backend-la-gi.png"
                alt=""
                className="w-full h-48 object-cover"
              />
            </div>
            <div className="p-6">
              <div className="text-2xl font-bold text-zinc-900">
                {course.price === 0 ? 'Miễn phí' : formatVND(course.price)}
              </div>
              <p className="text-xs text-zinc-500 mt-1">Truy cập trọn đời • Cấp chứng chỉ hoàn thành</p>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  className="w-full py-3 bg-blue-900 text-white font-semibold text-sm rounded hover:bg-blue-800"
                >
                  Mua ngay
                </button>
                <button
                  type="button"
                  className="w-full py-2.5 border border-zinc-900 text-zinc-900 font-semibold text-sm rounded flex items-center justify-center gap-2 hover:bg-zinc-50"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Thêm vào giỏ hàng
                </button>
              </div>

              <ul className="mt-6 space-y-2 text-xs text-zinc-600 border-t border-zinc-100 pt-4">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-900" />
                  <span>Học mọi lúc trên máy tính và điện thoại</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-900" />
                  <span>Tài liệu mã nguồn đầy đủ đi kèm từng bài</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
