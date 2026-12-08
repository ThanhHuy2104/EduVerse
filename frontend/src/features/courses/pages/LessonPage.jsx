import { useEffect, useRef, useState } from 'react';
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
  Play,
  Pause,
  Rewind,
  FastForward,
} from 'lucide-react';

import { getCourseById, getLessonVideo } from '../services/course.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const formatTime = (seconds) => {
  const total = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const PlaybackControls = ({ ready, playing, elapsed, duration, onToggle, onSeek }) => {
  const canSeek = ready && Number.isFinite(duration) && duration > 0;
  const buttonClass = 'rounded p-2 hover:bg-zinc-800 disabled:opacity-40';
  const playLabel = playing ? 'Tạm dừng' : 'Phát video';
  return (
    <div className="px-4 py-2">
      <input type="range" aria-label="Vị trí phát video" aria-valuetext={formatTime(elapsed)}
        min={0} max={canSeek ? duration : 0} step="any" value={canSeek ? Math.min(elapsed, duration) : 0}
        disabled={!canSeek} onChange={(event) => onSeek(Number(event.target.value))}
        className="block w-full cursor-pointer accent-blue-400" />
      <div className="mt-1 flex items-center gap-1">
        <button type="button" className={buttonClass} title="Lùi 10 giây" aria-label="Lùi 10 giây"
          disabled={!canSeek} onClick={() => onSeek(Math.max(0, elapsed - 10))}><Rewind size={18} /></button>
        <button type="button" className={buttonClass} title={playLabel} aria-label={playLabel}
          disabled={!ready} onClick={onToggle}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button type="button" className={buttonClass} title="Tiến 10 giây" aria-label="Tiến 10 giây"
          disabled={!canSeek} onClick={() => onSeek(Math.min(duration, elapsed + 10))}><FastForward size={18} /></button>
        <span className="ml-2 text-xs tabular-nums">{formatTime(elapsed)} / {duration > 0 && Number.isFinite(duration) ? formatTime(duration) : '--:--'}</span>
      </div>
    </div>
  );
}

const YouTubeVideo = ({ id, start, title }) => {
  const container = useRef(null);
  const player = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(start);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    let active = true;
    let timer;
    const syncTime = (video) => {
      setElapsed(video.getCurrentTime() || 0);
      setDuration(video.getDuration() || 0);
    }
    const frame = document.createElement('iframe');
    frame.className = 'h-full w-full';
    frame.title = title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = `https://www.youtube.com/embed/${id}?controls=1&enablejsapi=1&start=${start}&origin=${encodeURIComponent(window.location.origin)}`;
    container.current.append(frame);
    function initializePlayer() {
      if (!active || player.current) return;
      const YT = window.YT;
      player.current = new YT.Player(frame, {
        events: {
          onReady({ target }) {
            if (!active) return;
            setReady(true);
            syncTime(target);
          },
          onStateChange({ target, data }) {
            if (!active) return;
            clearInterval(timer);
            const isPlaying = data === YT.PlayerState.PLAYING;
            setPlaying(isPlaying);
            syncTime(target);
            if (isPlaying) timer = setInterval(() => syncTime(target), 250);
          },
        },
      });
    }
    if (window.YT?.Player) {
      initializePlayer();
    } else {
      window.addEventListener('youtube-api-ready', initializePlayer);
      const src = 'https://www.youtube.com/iframe_api';
      if (!document.querySelector(`script[src="${src}"]`)) {
        window.onYouTubeIframeAPIReady = () => window.dispatchEvent(new Event('youtube-api-ready'));
        const script = document.createElement('script');
        script.src = src;
        script.onerror = () => script.remove();
        document.head.append(script);
      }
    }
    return () => {
      active = false;
      window.removeEventListener('youtube-api-ready', initializePlayer);
      clearInterval(timer);
      player.current?.destroy();
      player.current = null;
      frame.remove();
    };
  }, [id, start, title]);

  return (
    <>
      <div ref={container} className="aspect-video w-full" />
      <PlaybackControls ready={ready} playing={playing} elapsed={elapsed} duration={duration}
        onToggle={() => playing ? player.current.pauseVideo() : player.current.playVideo()}
        onSeek={(time) => { player.current.seekTo(time, true); setElapsed(time); }} />
    </>
  );
}

const LessonVideo = ({ source, title }) => {
  const video = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  let url;
  try {
    url = new URL(source);
  } catch {
    return <p role="alert" className="p-6">Đường dẫn video không hợp lệ.</p>;
  }
  if (!['https:', 'http:'].includes(url.protocol)) {
    return <p role="alert" className="p-6">Đường dẫn video không hợp lệ.</p>;
  }

  async function togglePlayback() {
    if (playing) {
      video.current.pause();
      return;
    }
    try {
      await video.current.play();
    } catch {
      setPlaying(false);
    }
  }

  const host = url.hostname.replace(/^www\./, '');
  if (['youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) {
    const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
    if (!/^[\w-]{11}$/.test(id || '')) return <p role="alert" className="p-6">Liên kết YouTube không hợp lệ.</p>;
    const start = parseInt(url.searchParams.get('start') || url.searchParams.get('t'), 10) || 0;
    return <YouTubeVideo id={id} start={start} title={title} />;
  }
  return (
    <>
      <video ref={video} className="aspect-video w-full" src={url.href} controls playsInline
        preload="metadata" aria-label={title} onLoadedMetadata={() => setReady(true)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <PlaybackControls ready={ready} playing={playing} elapsed={elapsed} duration={duration}
        onToggle={togglePlayback}
        onSeek={(time) => { video.current.currentTime = time; setElapsed(time); }} />
    </>
  );
}

const LessonPage = () => {
  const { lessonId } = useParams();
  const [course, setCourse] = useState(null);
  const [video, setVideo] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadLesson = async () => {
      try {
        const media = await getLessonVideo(lessonId);
        if (!active) return;
        const detail = await getCourseById(media.course_id);
        if (active) {
          setCourse(detail);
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
    source={video?.lessonId === lessonId ? video.source : null} />;
}

const CoursePlayer = ({ course, lessons, currentIndex, source }) => {
  const navigate = useNavigate();
  const currentLesson = lessons[currentIndex];
  const [completedIds, setCompletedIds] = useState([]);
  const [openSectionIds, setOpenSectionIds] = useState([currentLesson.sectionId]);
  const [showSidebar, setShowSidebar] = useState(true);

  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const progressPercent = Math.round((completedIds.length / lessons.length) * 100);
  const isCurrentCompleted = completedIds.includes(currentLesson.id);

  const handleSelectLesson = (id) => {
    const sectionId = lessons.find((lesson) => lesson.id === id).sectionId;
    setOpenSectionIds((prev) => prev.includes(sectionId) ? prev : [...prev, sectionId]);
    navigate(`/lessons/${id}`);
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

          <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-zinc-900">{currentLesson.title}</h2>
            <p className="mt-1 text-xs text-zinc-500">Giảng viên: {course.instructor}</p>
            <p className="mt-3 text-sm text-zinc-700">{currentLesson.sectionTitle}</p>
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
};

export default LessonPage;
