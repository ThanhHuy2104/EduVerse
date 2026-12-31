import React from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Mail } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="border-t border-zinc-200 bg-white text-zinc-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Cột thương hiệu - giữ nguyên logo và màu chữ logo của nhánh main */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold text-zinc-900">
              <GraduationCap className="h-6 w-6 text-blue-900" />
              <span>EduVerse</span>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-600">
              Nền tảng học lập trình trực tuyến thực chiến dành cho sinh viên và kỹ sư CNTT với lộ trình bài bản.
            </p>
            <div className="flex items-center gap-3.5 pt-2 text-zinc-600">
              <svg
                role="img"
                aria-label="Facebook"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-5 transition hover:text-blue-900"
              >
                <path d="M24 12a12 12 0 1 0-13.875 11.855v-8.386H7.078V12h3.047V9.356c0-3.008 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953H15.83c-1.49 0-1.955.925-1.955 1.874V12h3.328l-.532 3.469h-2.796v8.386A12 12 0 0 0 24 12Z" />
              </svg>
              <svg
                role="img"
                aria-label="LinkedIn"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-5 transition hover:text-blue-900"
              >
                <path d="M20.45 20.45H16.9v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0z" />
              </svg>
              <Mail role="img" aria-label="Email" className="size-5 transition hover:text-blue-900" />
            </div>
          </div>

          {/* Cột chủ đề kỹ năng */}
          <div>
            <h3 className="text-sm font-bold text-zinc-900">Chủ đề nổi bật</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/courses?q=Backend" className="transition hover:text-blue-900 hover:underline">
                  Phát triển Backend & API
                </Link>
              </li>
              <li>
                <Link to="/courses?q=Frontend" className="transition hover:text-blue-900 hover:underline">
                  Frontend & Giao diện Web
                </Link>
              </li>
              <li>
                <Link to="/courses?q=SQL" className="transition hover:text-blue-900 hover:underline">
                  Cơ sở dữ liệu & SQL
                </Link>
              </li>
              <li>
                <Link to="/courses?q=DevOps" className="transition hover:text-blue-900 hover:underline">
                  DevOps & Triển khai hệ thống
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột khám phá */}
          <div>
            <h3 className="text-sm font-bold text-zinc-900">Khám phá EduVerse</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/courses" className="transition hover:text-blue-900 hover:underline">
                  Tất cả khóa học
                </Link>
              </li>
              <li>
                <Link to="/my-courses" className="transition hover:text-blue-900 hover:underline">
                  Khóa học của tôi
                </Link>
              </li>
              <li>
                <Link to="/published-courses" className="transition hover:text-blue-900 hover:underline">
                  Dành cho Giảng viên
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-blue-900 hover:underline">
                  Giỏ hàng khóa học
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột tài khoản & hỗ trợ */}
          <div>
            <h3 className="text-sm font-bold text-zinc-900">Tài khoản & Hỗ trợ</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/signin" className="transition hover:text-blue-900 hover:underline">
                  Đăng nhập
                </Link>
              </li>
              <li>
                <Link to="/signup" className="transition hover:text-blue-900 hover:underline">
                  Đăng ký miễn phí
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-blue-900 hover:underline">
                  Hồ sơ cá nhân
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chatbot'))}
                  className="cursor-pointer text-left transition hover:text-blue-900 hover:underline"
                >
                  Trợ lý AI gợi ý lộ trình
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center">
          <p>© 2026 EduVerse Platform. Bảo lưu mọi quyền.</p>
          <p>Học tập linh hoạt · Dự án thực tế · Phát triển sự nghiệp công nghệ</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
