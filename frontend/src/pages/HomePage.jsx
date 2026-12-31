import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Code2,
  Database,
  Flame,
  Layers,
  Server,
  Terminal,
} from 'lucide-react'
import CoursesPage from '../features/courses/pages/CoursesPage.jsx'
import { getCourses } from '../features/courses/services/course.service.js'

const SKILL_DOMAINS = [
  { label: 'Backend & API', query: 'Backend', icon: Server, desc: 'Node.js, RESTful, Bảo mật' },
  { label: 'Frontend hiện đại', query: 'Frontend', icon: Code2, desc: 'React, UI/UX, Responsive' },
  { label: 'SQL & Dữ liệu', query: 'SQL', icon: Database, desc: 'PostgreSQL, Tối ưu truy vấn' },
  { label: 'DevOps & Cloud', query: 'DevOps', icon: Terminal, desc: 'Docker, CI/CD, Linux' },
  { label: 'Fullstack thực chiến', query: 'Web', icon: Layers, desc: 'Xây dựng sản phẩm hoàn chỉnh' },
  { label: 'Nền tảng Kỹ sư', query: 'Java', icon: Award, desc: 'OOP, Cấu trúc dữ liệu' },
]

const HomePage = () => {
  const [heroCourses, setHeroCourses] = useState(null)

  useEffect(() => {
    let active = true

    async function loadHeroCourses() {
      try {
        const result = await getCourses()
        if (active) setHeroCourses(result.courses.slice(0, 5))
      } catch {
        if (active) setHeroCourses([])
      }
    }

    loadHeroCourses()
    return () => { active = false }
  }, [])

  return (
    <>
      <section className="relative isolate left-1/2 mb-10 -ml-[50vw] -mr-[50vw] -mt-10 grid w-screen overflow-hidden bg-[radial-gradient(ellipse_at_15%_110%,rgb(73_161_255_/_30%),transparent_42%),linear-gradient(112deg,#101c3d_0%,#1b3976_48%,#102d56_100%)] text-white after:pointer-events-none after:absolute after:-right-56 after:-top-[22rem] after:-z-10 after:h-[38rem] after:w-[38rem] after:rounded-full after:border after:border-white/15 after:shadow-[0_0_0_36px_rgb(255_255_255_/_4%),0_0_0_72px_rgb(255_255_255_/_3%)]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-[10%] -top-48 -z-10 h-72 w-72 rounded-full bg-[#587ee8]/30 blur-[70px]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[-14rem] left-[53%] -z-10 h-72 w-72 rounded-full bg-[#38a9d6]/30 blur-[70px]" />
        <div className="mx-auto grid min-h-[31rem] w-full max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:py-14">
          <div className="relative z-10 max-w-[37rem] lg:pl-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e3f4ff] bg-[#e3f4ff] px-4 py-2.5 text-[.72rem] font-bold tracking-[.08em] text-[#14284b]">
              HỌC ĐÚNG KỸ NĂNG · ĐI XA HƠN
            </span>
            <h1 className="mt-5 text-[clamp(2.8rem,5.6vw,4.5rem)] font-bold leading-[.91] tracking-[-.075em] text-[#f3f8ff] max-[639px]:text-[clamp(2.7rem,14vw,3.8rem)]">
              Học cùng<br />
              <span className="text-[.84em] tracking-[-.065em] text-[#9edbff]">EduVerse,</span><br />
              vươn xa hơn.
            </h1>
            <p className="mt-5 max-w-[32rem] text-[clamp(.95rem,1.35vw,1.1rem)] leading-[1.7] text-[#e8f2ff]/[.82]">
              Chọn một kỹ năng mới hôm nay. Xây dựng dự án thật và tiến gần hơn đến công việc bạn muốn.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/courses" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#e3f4ff] px-5 py-3 text-sm font-bold text-[#14284b] transition hover:-translate-y-0.5 hover:bg-[#bfe8ff] max-[639px]:min-h-[2.75rem] max-[639px]:px-4 max-[639px]:py-2.5 max-[639px]:text-xs">
                Khám phá khóa học <ArrowRight size={18} />
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chatbot'))}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 max-[639px]:min-h-[2.75rem] max-[639px]:px-4 max-[639px]:py-2.5 max-[639px]:text-xs"
              >
                Nhờ AI gợi ý
              </button>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#a9e1ff]">
              Học theo lộ trình · Thực hành qua dự án
            </div>
          </div>

          <div className="relative mx-auto h-[27rem] min-w-0 w-full max-w-[38rem] translate-y-2 [perspective:1100px] lg:mx-0 lg:max-w-none max-lg:h-[25rem] max-[639px]:mt-2 max-[639px]:h-[19rem]" aria-label="Khóa học nổi bật">
            {heroCourses?.map((course, index) => {
              const position = [
                'left-0 top-[3.4rem] rotate-[-7deg] translate-y-4',
                'left-[24%] top-4 z-20 h-48 w-[52%]',
                'right-0 top-[3.4rem] rotate-[7deg] translate-y-4',
                'top-auto bottom-[6.5rem] left-[8%] z-10 h-28 w-[38%] rotate-[-20deg] border-[3px] rounded-[.8rem]',
                'top-auto bottom-[6.5rem] right-[8%] z-10 h-28 w-[38%] rotate-[20deg] border-[3px] rounded-[.8rem]',
              ][index]
              const mobilePosition = index < 3
                ? 'max-[639px]:top-8 max-[639px]:h-[5.7rem] max-[639px]:border-[3px] max-[639px]:rounded-[.8rem]'
                : `max-[639px]:bottom-[8.5rem] max-[639px]:h-20 max-[639px]:w-[42%] ${index === 3 ? 'max-[639px]:left-[2%]' : 'max-[639px]:right-[2%]'}`
              const centerMobile = index === 1 ? 'max-[639px]:top-2 max-[639px]:h-[6.3rem]' : ''

              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className={`absolute top-[3.4rem] block h-[10.5rem] w-[48%] overflow-hidden rounded-[1.1rem] border-[5px] border-white/90 bg-[#e8eef6] text-white shadow-[0_22px_55px_rgb(43_16_5_/_36%)] transition duration-200 hover:z-50 hover:-translate-y-2 hover:rotate-0 hover:scale-[1.025] hover:shadow-[0_30px_64px_rgb(43_16_5_/_45%)] ${position} ${mobilePosition} ${centerMobile}`}
                >
                  <img className="h-full w-full object-cover object-center" src={course.thumbnail_url} alt="" />
                  <div className="absolute inset-[40%_0_0] bg-gradient-to-b from-transparent via-[#0f141b]/20 to-[#0f141b]/90" />
                  <div className="absolute bottom-4 left-4 right-4 max-[639px]:bottom-2 max-[639px]:left-2 max-[639px]:right-2">
                    <span className="inline-block rounded-full bg-[#c7ecff] px-2 py-1 text-[.62rem] font-extrabold text-[#15345e] max-[639px]:px-1.5 max-[639px]:py-[.2rem] max-[639px]:text-[.48rem]">{course.category}</span>
                    <h2 className="mt-2 line-clamp-3 text-[.92rem] font-bold leading-tight max-[639px]:mt-1 max-[639px]:text-[.66rem]">{course.title}</h2>
                    <small className="mt-1 block text-[.68rem] text-white/80 max-[639px]:mt-1 max-[639px]:text-[.52rem]">{course.instructor}</small>
                  </div>
                </Link>
              )
            })}
            {heroCourses === null && (
              <div className="absolute inset-[25%_5%] grid place-items-center rounded-2xl border border-dashed border-white/35 text-sm text-[#ffe9d1]" role="status">Đang tải khóa học…</div>
            )}
            {heroCourses?.length === 0 && (
              <div className="absolute inset-[25%_5%] grid place-items-center rounded-2xl border border-dashed border-white/35 text-sm text-[#ffe9d1]" role="status">Khóa học nổi bật sẽ sớm xuất hiện.</div>
            )}
          </div>
        </div>
      </section>

      <section className="mb-10 space-y-5">
        <div>
          <p className="text-xs font-bold tracking-wider text-blue-900 uppercase">
            Lộ trình chuyên môn
          </p>
          <h2 className="mt-1 text-xl font-bold text-zinc-900 sm:text-2xl">
            Khám phá theo nhóm kỹ năng CNTT
          </h2>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_DOMAINS.map((domain) => {
            const Icon = domain.icon
            return (
              <Link
                key={domain.label}
                to={`/courses?q=${encodeURIComponent(domain.query)}`}
                className="group flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-900 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-900 transition group-hover:bg-blue-900 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-zinc-900 group-hover:text-blue-900">
                    {domain.label}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">{domain.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-blue-900" />
              </Link>
            )
          })}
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
