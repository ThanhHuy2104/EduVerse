import { Link } from 'react-router-dom'
import { ArrowRight, Flame } from 'lucide-react'
import CoursesPage from '../features/courses/pages/CoursesPage.jsx'


console.log(console.log(import.meta.env.VITE_API_URL))
const HomePage = () => {
  return (
    <>
      <section className="relative left-1/2 mb-10 -ml-[50vw] -mr-[50vw] -mt-10 w-screen border-b border-zinc-200 bg-white py-12 text-zinc-900">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div className="lg:pl-8">
            <span onClick={() => console.log(import.meta.env.VITE_API_URL)} className="inline-flex rounded-md bg-blue-50 px-3.5 py-2 text-[11px] font-semibold text-blue-900">
              Nền tảng học lập trình trực tuyến 
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Nâng cao kỹ năng lập trình với các khóa học thực chiến
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              Lộ trình bài bản từ Backend, Frontend đến Cơ sở dữ liệu và DevOps. Học mọi lúc,
              thực hành trực tiếp trên dự án thật.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/courses"
                className="rounded-xl bg-blue-900 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Khóa học
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chatbot'))}
                className="cursor-pointer rounded-xl border border-zinc-200 bg-white px-5 py-3 text-xs font-semibold text-zinc-900 hover:bg-slate-50"
              >
                Nhờ AI gợi ý lộ trình
              </button>
            </div>
          </div>
          <div aria-hidden="true" className="w-full min-w-0 max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-zinc-900 shadow-xl shadow-zinc-900/10 lg:justify-self-center">
            <div className="flex items-center gap-2 border-b border-white/10 bg-zinc-800 px-5 py-3">
              <span className="size-2 rounded-full bg-zinc-500" />
              <span className="size-2 rounded-full bg-zinc-400" />
              <span className="size-2 rounded-full bg-zinc-300" />
              <span className="ml-3 font-mono text-xs text-slate-400">courses.route.js</span>
            </div>
            <div className="flex gap-4 px-4 py-5 font-mono text-xs leading-6 sm:gap-5 sm:px-6 sm:text-sm sm:leading-7">
              <pre className="select-none border-r border-white/10 pr-3 text-right text-slate-500">{'1\n2\n3\n4\n5\n6\n7'}</pre>
              <pre className="min-w-0 overflow-x-auto text-slate-200"><code>
                {'router.'}<span className="text-blue-200">get</span>{'('}<span className="text-white">'/courses'</span>{',\n  '}
                <span className="text-blue-300">async</span>{' (req, res) => {\n    '}
                <span className="text-blue-300">const</span>{' courses = '}
                <span className="text-blue-300">await</span>{'\n      Course.'}<span className="text-blue-200">findAll</span>{'();\n    '}
                {'res.'}<span className="text-blue-200">json</span>{'(courses);\n  }\n);'}
              </code></pre>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-zinc-900 sm:text-2xl">
              <Flame className="h-5 w-5 text-blue-900" />
              <span>Các khóa học hot</span>
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Những khóa học lập trình được học viên quan tâm nhiều nhất
            </p>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-900 hover:underline"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <CoursesPage showFilters={false} limit={6} />
      </section>
    </>
  )
}

export default HomePage
