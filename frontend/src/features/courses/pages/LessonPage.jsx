import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  FileText,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  PlayCircle,
  StickyNote,
} from 'lucide-react';

const COURSE_CONTENT = {
  id: 1,
  title: 'Node.js, Express & MySQL: Xây dựng hệ thống Backend chuẩn doanh nghiệp',
  instructor: 'Nguyễn Minh Quân',
  sections: [
    {
      id: 1,
      title: 'Phần 1: Làm quen với Node.js & Express',
      lessons: [
        {
          id: 1,
          title: '1. Giới thiệu lộ trình và cài đặt môi trường',
          duration: '08:20',
          description:
            'Tổng quan kiến trúc hệ thống EduVerse, cài đặt Node.js LTS, VS Code và các extension cần thiết.',
          resources: ['Slide giới thiệu khóa học.pdf', 'Checklist môi trường.md'],
        },
        {
          id: 2,
          title: '2. Kiến trúc Express, Router và Middleware',
          duration: '14:45',
          description:
            'Cách tổ chức routes theo module, viết middleware xử lý request và luồng đi của dữ liệu trong Express.',
          resources: ['express-router-starter.zip'],
        },
        {
          id: 3,
          title: '3. Xử lý lỗi tập trung và validate dữ liệu với Zod',
          duration: '12:10',
          description:
            'Tạo AppError class, error middleware dùng chung và kiểm tra payload đầu vào bằng Zod.',
          resources: ['error-middleware-sample.js'],
        },
      ],
    },
    {
      id: 2,
      title: 'Phần 2: Kết nối MySQL & Xác thực JWT',
      lessons: [
        {
          id: 4,
          title: '4. Thiết kế bảng và kết nối MySQL với mysql2',
          duration: '16:30',
          description:
            'Khởi tạo database eduverse_db, cấu hình connection pool với mysql2/promise và biến môi trường .env.',
          resources: ['init.sql', 'db-pool-config.js'],
        },
        {
          id: 5,
          title: '5. Xây dựng luồng Đăng ký, Đăng nhập & Refresh Token',
          duration: '19:15',
          description:
            'Mã hóa mật khẩu bằng bcrypt, cấp phát Access Token & Refresh Token và lưu phiên đăng nhập.',
          resources: ['auth-flow-diagram.png'],
        },
        {
          id: 6,
          title: '6. Phân quyền người dùng và bảo vệ API',
          duration: '11:40',
          description:
            'Viết middleware xác thực JWT và kiểm tra vai trò USER / ADMIN cho các route quan trọng.',
          resources: ['auth-middleware.js'],
        },
      ],
    },
  ],
};

const ALL_LESSONS = COURSE_CONTENT.sections.flatMap((sec) =>
  sec.lessons.map((lesson) => ({ ...lesson, sectionTitle: sec.title, sectionId: sec.id }))
);

const INITIAL_QNA = [
  {
    id: 1,
    author: 'Trần Minh Anh',
    time: '2 ngày trước',
    question: 'Mình có cần cài MySQL Workbench hay dùng extension trong VS Code luôn được ạ?',
    answer: 'Dùng cả hai đều được, miễn là MySQL Server đã chạy ở cổng 3306.',
  },
  {
    id: 2,
    author: 'Lê Hoàng Nam',
    time: '5 ngày trước',
    question: 'Khi chạy bị lỗi Access denied for user root thì kiểm tra ở đâu?',
    answer: 'Bạn kiểm tra lại DB_PASSWORD trong file backend/.env cho khớp với mật khẩu MySQL trên máy.',
  },
];

const LESSON_TABS = [
  { id: 'overview', label: 'Tổng quan', icon: FileText },
  { id: 'notes', label: 'Ghi chú', icon: StickyNote },
  { id: 'qna', label: 'Hỏi đáp', icon: MessageSquare },
];

export default function LessonPage() {
  const { lessonId } = useParams();
  const initialLesson =
    ALL_LESSONS.find((item) => String(item.id) === String(lessonId)) || ALL_LESSONS[0];

  const [activeLessonId, setActiveLessonId] = useState(initialLesson.id);
  const [completedIds, setCompletedIds] = useState([1]);
  const [openSectionIds, setOpenSectionIds] = useState([1, 2]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const [noteInput, setNoteInput] = useState('');
  const [notes, setNotes] = useState([
    { id: 1, lessonTitle: ALL_LESSONS[0].title, content: 'Nhớ tạo file .env trước khi chạy backend.' },
  ]);

  const [questionInput, setQuestionInput] = useState('');
  const [qnaList, setQnaList] = useState(INITIAL_QNA);

  const currentIndex = ALL_LESSONS.findIndex((item) => item.id === activeLessonId);
  const currentLesson = ALL_LESSONS[currentIndex] || ALL_LESSONS[0];
  const prevLesson = currentIndex > 0 ? ALL_LESSONS[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < ALL_LESSONS.length - 1 ? ALL_LESSONS[currentIndex + 1] : null;

  const progressPercent = Math.round((completedIds.length / ALL_LESSONS.length) * 100);
  const isCurrentCompleted = completedIds.includes(currentLesson.id);

  const handleSelectLesson = (id) => {
    setActiveLessonId(id);
    setIsPlaying(true);
  };

  const handleToggleComplete = (id) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSection = (sectionId) => {
    setOpenSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setNotes((prev) => [
      { id: Date.now(), lessonTitle: currentLesson.title, content: noteInput.trim() },
      ...prev,
    ]);
    setNoteInput('');
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    setQnaList((prev) => [
      {
        id: Date.now(),
        author: 'Bạn',
        time: 'Vừa xong',
        question: questionInput.trim(),
        answer: 'Giảng viên sẽ phản hồi câu hỏi của bạn sớm.',
      },
      ...prev,
    ]);
    setQuestionInput('');
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      {/* Thanh tiêu đề kiểu Udemy Course Player */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950 px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/my-courses"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Khóa học của tôi</span>
          </Link>
          <h1 className="truncate text-sm font-semibold text-zinc-100 sm:text-base">
            {COURSE_CONTENT.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <span>
              Tiến độ: <strong className="text-white">{completedIds.length}/{ALL_LESSONS.length}</strong> ({progressPercent}%)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSidebar((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            {showSidebar ? (
              <>
                <PanelRightClose className="h-4 w-4" />
                <span className="hidden sm:inline">Ẩn mục lục</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Hiện mục lục</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bố cục chính: Trình phát video + Sidebar nội dung khóa học */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Cột trái: Video + Điều hướng bài học + Tabs */}
        <div className={`space-y-5 ${showSidebar ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          {/* Khung Video Player kiểu Udemy */}
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-sm">
            <div className="relative flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-blue-950 to-zinc-950 p-6 text-center">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
                {currentLesson.sectionTitle}
              </span>
              <h2 className="mt-3 max-w-2xl text-lg font-bold sm:text-2xl">
                {currentLesson.title}
              </h2>

              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="mt-6 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-blue-900 text-white shadow-lg transition hover:scale-105 hover:bg-blue-800"
                aria-label={isPlaying ? 'Tạm dừng bài học' : 'Phát bài học'}
              >
                {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="ml-0.5 h-7 w-7" />}
              </button>

              <p className="mt-3 text-xs text-zinc-300">
                {isPlaying ? 'Đang phát bài giảng...' : 'Bấm để phát video bài giảng'} • Thời lượng {currentLesson.duration}
              </p>
            </div>

            {/* Thanh điều khiển dưới video */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-950 px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && handleSelectLesson(prevLesson.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Bài trước
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && handleSelectLesson(nextLesson.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Bài tiếp theo
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleToggleComplete(currentLesson.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  isCurrentCompleted
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-white text-zinc-900 hover:bg-zinc-200'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCurrentCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
              </button>
            </div>
          </div>

          {/* Tabs dưới video kiểu Udemy (Tổng quan / Ghi chú / Hỏi đáp) */}
          <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex border-b border-zinc-200 px-4">
              {LESSON_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? 'border-blue-900 text-blue-900'
                        : 'border-transparent text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-5">
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900">{currentLesson.title}</h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Giảng viên: {COURSE_CONTENT.instructor}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                      {currentLesson.description}
                    </p>
                  </div>

                  <div className="border-t border-zinc-100 pt-4">
                    <h4 className="text-sm font-bold text-zinc-900">Tài liệu đính kèm</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {currentLesson.resources.map((res) => (
                        <span
                          key={res}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700"
                        >
                          <FileText className="h-3.5 w-3.5 text-blue-900" />
                          {res}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddNote} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder={`Thêm ghi chú cho "${currentLesson.title}"...`}
                      className="flex-1 rounded-lg border border-zinc-300 px-3.5 py-2 text-sm focus:border-blue-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      Lưu ghi chú
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm"
                      >
                        <p className="text-xs font-semibold text-blue-900">{note.lessonTitle}</p>
                        <p className="mt-1 text-zinc-700">{note.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'qna' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddQuestion} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      placeholder="Đặt câu hỏi cho giảng viên..."
                      className="flex-1 rounded-lg border border-zinc-300 px-3.5 py-2 text-sm focus:border-blue-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      Gửi câu hỏi
                    </button>
                  </form>

                  <div className="space-y-3">
                    {qnaList.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-zinc-200 p-3.5 text-sm"
                      >
                        <div className="flex items-center justify-between text-xs text-zinc-500">
                          <strong className="text-zinc-900">{item.author}</strong>
                          <span>{item.time}</span>
                        </div>
                        <p className="mt-1 font-medium text-zinc-900">{item.question}</p>
                        <p className="mt-2 rounded bg-zinc-50 p-2.5 text-xs text-zinc-700">
                          <strong className="text-blue-900">Phản hồi:</strong> {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cột phải: Danh sách chương & bài học (Accordion kiểu Udemy) */}
        {showSidebar && (
          <aside className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm lg:col-span-4 lg:sticky lg:top-20">
            <div className="border-b border-zinc-200 px-4 py-3.5">
              <h2 className="text-sm font-bold text-zinc-900">Nội dung khóa học</h2>
            </div>

            <div className="divide-y divide-zinc-200">
              {COURSE_CONTENT.sections.map((section) => {
                const isOpen = openSectionIds.includes(section.id);
                const doneInSection = section.lessons.filter((l) =>
                  completedIds.includes(l.id)
                ).length;

                return (
                  <div key={section.id}>
                    <button
                      type="button"
                      onClick={() => handleToggleSection(section.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 bg-zinc-50 px-4 py-3 text-left hover:bg-zinc-100"
                    >
                      <div>
                        <p className="text-xs font-bold text-zinc-900">{section.title}</p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {doneInSection}/{section.lessons.length} bài giảng
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-zinc-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
                      )}
                    </button>

                    {isOpen && (
                      <ul className="divide-y divide-zinc-100">
                        {section.lessons.map((lesson) => {
                          const isActive = lesson.id === currentLesson.id;
                          const isDone = completedIds.includes(lesson.id);

                          return (
                            <li
                              key={lesson.id}
                              className={`flex items-start gap-2.5 px-4 py-3 transition ${
                                isActive ? 'bg-blue-50' : 'hover:bg-zinc-50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleComplete(lesson.id)}
                                aria-label={`Đánh dấu hoàn thành ${lesson.title}`}
                                className="mt-0.5 shrink-0 cursor-pointer text-zinc-400 hover:text-blue-900"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : (
                                  <Circle className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSelectLesson(lesson.id)}
                                className="flex-1 cursor-pointer text-left"
                              >
                                <p
                                  className={`text-xs leading-snug ${
                                    isActive
                                      ? 'font-bold text-blue-900'
                                      : 'font-medium text-zinc-800'
                                  }`}
                                >
                                  {lesson.title}
                                </p>
                                <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500">
                                  <PlayCircle className="h-3 w-3" />
                                  {lesson.duration}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
