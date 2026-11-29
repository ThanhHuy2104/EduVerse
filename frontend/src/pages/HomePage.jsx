import { Link } from 'react-router-dom'
import CoursesPage from '../features/courses/pages/CoursesPage.jsx'

export default function HomePage() {
  return (
    <>
      <section className="relative left-1/2 mb-10 -ml-[50vw] -mr-[50vw] -mt-10 w-screen bg-blue-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="ml-8 w-full lg:w-1/2">
            <span className="inline-flex rounded-md bg-zinc-950 px-3.5 py-2 text-[11px] font-semibold text-white">
              Nền tảng học lập trình trực tuyến
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Nâng cao kỹ năng lập trình với các khóa học thực chiến
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Lộ trình bài bản từ Backend, Frontend đến Cơ sở dữ liệu và DevOps. Học mọi lúc,
              thực hành trực tiếp trên dự án thật.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/courses"
                className="rounded-xl bg-white px-5 py-3 text-xs font-semibold text-blue-900 hover:bg-blue-50"
              >
                Khóa học
              </Link>
              <button
                type="button"
                className="rounded-xl bg-zinc-950 px-5 py-3 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Nhờ AI gợi ý lộ trình
              </button>
            </div>
          </div>
        </div>
      </section>
      <CoursesPage />
    </>
  )
}
