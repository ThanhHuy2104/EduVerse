import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';

import { getCourseById } from '../services/course.service.js';
import { completeLesson, getCourseProgress, getLessonVideo } from '../services/lesson.service.js';
import { getSectionsByCourse } from '../services/section.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

import LessonVideo from '../components/LessonVideo.jsx';
import AiLessonSummaryButton, { AiLessonSummaryPanel } from '../../ai/components/AiLessonSummaryButton.jsx';
import AiSectionQuizButton from '../../ai/components/AiSectionQuizButton.jsx';

const LessonPage = () => {
  const { lessonId } = useParams();
  const [course, setCourse] = useState(null);
  const [video, setVideo] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [courseProgress, setCourseProgress] = useState(null);

  useEffect(() => {
    let active = true;
    const loadLesson = async () => {
      try {
        const media = await getLessonVideo(lessonId);
        if (!active) return;
        const [detail, sections] = await Promise.all([
          getCourseById(media.course_id),
          getSectionsByCourse(media.course_id),
        ]);
        const progress = await getCourseProgress(media.course_id).catch(() => null);
        if (active) {
          setCourse({ ...detail, sections });
          setCourseProgress(progress);
          setVideo({ lessonId, source: media.video_url });
          setError(null);
        }
      } catch (err) {
        if (active) setError({ lessonId, err });
      }
    }
    loadLesson();
    return () => { active = false; };
  }, [lessonId, reloadCount]);

  if (error?.lessonId === lessonId) {
    const status = error.err?.response?.status;
    if (status === 400 || status === 404) {
      return <ErrorPage type="lesson-not-found" />;
    }
    if (status === 401) {
      return <ErrorPage type="unauthorized" />;
    }
    if (status === 403) {
      return <ErrorPage type="not-enrolled" />;
    }
    return (
      <ErrorPage
        error={error.err}
        title="Không thể tải bài học"
        onRetry={() => {
          setError(null);
          setReloadCount((count) => count + 1);
        }}
        primaryAction={{ label: 'Quay lại danh sách khóa học', to: '/courses' }}
      />
    );
  }
  const lessons = course?.sections.flatMap((section) => section.lessons.map((lesson) => ({
    ...lesson, sectionId: section.id, sectionTitle: section.title,
  }))) || [];
  const currentIndex = lessons.findIndex((lesson) => String(lesson.id) === lessonId);
  if (currentIndex < 0) return <p role="status">Đang tải bài học…</p>;
  return <CoursePlayer key={course.id} course={course} lessons={lessons} currentIndex={currentIndex}
    source={video?.lessonId === lessonId ? video.source : null} progress={courseProgress}
    onProgressChange={setCourseProgress} />;
}

const CoursePlayer = ({ course, lessons, currentIndex, source, progress, onProgressChange }) => {
  const navigate = useNavigate();
  const currentLesson = lessons[currentIndex];
  const [pendingLessonId, setPendingLessonId] = useState(null);
  const [progressError, setProgressError] = useState('');
  const [openSectionIds, setOpenSectionIds] = useState([currentLesson.sectionId]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [summaryOpenForId, setSummaryOpenForId] = useState(null);
  const showSummary = summaryOpenForId === currentLesson.id;

  const prevLesson = lessons[currentIndex - 1];
  const nextLesson = lessons[currentIndex + 1];

  const completedIds = (progress?.completedLessonIds || []).map(Number);
  const progressPercent = lessons.length ? Math.round((completedIds.length / lessons.length) * 100) : 0;
  const isCurrentCompleted = completedIds.includes(currentLesson.id);

  const handleSelectLesson = (id) => {
    const sectionId = lessons.find((lesson) => lesson.id === id).sectionId;
    setOpenSectionIds((prev) => prev.includes(sectionId) ? prev : [...prev, sectionId]);
    navigate(`/lessons/${id}`);
  };

  const handleMarkComplete = async (id) => {
    if (completedIds.includes(Number(id)) || pendingLessonId !== null) return;
    setPendingLessonId(id);
    setProgressError('');
    try {
      const updatedProgress = await completeLesson(course.id, id);
      onProgressChange(updatedProgress);
    } catch (error) {
      setProgressError(error.response?.data?.message || 'Không lưu được tiến độ học. Vui lòng thử lại.');
    } finally {
      setPendingLessonId(null);
    }
  };

  const handleToggleSection = (sectionId) => {
    setOpenSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      {/* Thanh tiêu đề kiểu Udemy Course Player */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950 px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={`/courses/${course.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Chi tiết khóa học</span>
          </Link>
          <h1 className="truncate text-sm font-semibold text-zinc-100 sm:text-base">
            {course.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <span>
              Tiến độ: <strong className="text-white">{completedIds.length}/{lessons.length}</strong> ({progressPercent}%)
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

      {progressError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{progressError}</p>}

      {/* Bố cục chính: Trình phát video + Sidebar nội dung khóa học */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Cột trái: Video + Điều hướng bài học + Tổng quan */}
        <div className={`space-y-5 ${showSidebar ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          {/* Khung Video Player kiểu Udemy */}
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-sm">
            {source
              ? <LessonVideo key={currentLesson.id} source={source} title={currentLesson.title} />
              : <p role="status" className="p-6">Đang tải video…</p>}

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
                onClick={() => handleMarkComplete(currentLesson.id)}
                disabled={isCurrentCompleted || pendingLessonId !== null}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  isCurrentCompleted
                    ? 'cursor-default bg-emerald-600 text-white'
                    : 'bg-white text-zinc-900 hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-60'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCurrentCompleted ? 'Đã hoàn thành' : pendingLessonId === currentLesson.id ? 'Đang lưu…' : 'Đánh dấu hoàn thành'}
              </button>
            </div>
          </div>

          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-zinc-900">{currentLesson.title}</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Giảng viên: {course.instructor} • {currentLesson.sectionTitle}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <AiLessonSummaryButton
                  open={showSummary}
                  onToggle={() =>
                    setSummaryOpenForId(showSummary ? null : currentLesson.id)
                  }
                />
              </div>
            </div>

            {showSummary && (
              <AiLessonSummaryPanel
                lessonTitle={currentLesson.title}
                onClose={() => setSummaryOpenForId(null)}
              />
            )}
          </section>
        </div>

        {/* Cột phải: Danh sách chương & bài học (Accordion kiểu Udemy) */}
        {showSidebar && (
          <aside className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm lg:col-span-4 lg:sticky lg:top-20">
            <div className="border-b border-zinc-200 px-4 py-3.5">
              <h2 className="text-sm font-bold text-zinc-900">Nội dung khóa học</h2>
            </div>

            <div className="divide-y divide-zinc-200">
              {course.sections.map((section) => {
                const isOpen = openSectionIds.includes(section.id);
                const doneInSection = section.lessons.filter((l) =>
                  completedIds.includes(Number(l.id))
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
                      <div>
                        <ul className="divide-y divide-zinc-100">
                          {section.lessons.map((lesson) => {
                            const isActive = lesson.id === currentLesson.id;
                            const isDone = completedIds.includes(Number(lesson.id));

                            return (
                              <li
                                key={lesson.id}
                                className={`flex items-start gap-2.5 px-4 py-3 transition ${
                                  isActive ? 'bg-blue-50' : 'hover:bg-zinc-50'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleMarkComplete(lesson.id)}
                                  disabled={isDone || pendingLessonId !== null}
                                  aria-label={`Đánh dấu hoàn thành ${lesson.title}`}
                                  className="mt-0.5 shrink-0 cursor-pointer text-zinc-400 hover:text-blue-900 disabled:cursor-default"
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
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="border-t border-zinc-100 bg-zinc-50/70 px-4 py-2.5">
                          <AiSectionQuizButton sectionTitle={section.title} />
                        </div>
                      </div>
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
};

export default LessonPage;
