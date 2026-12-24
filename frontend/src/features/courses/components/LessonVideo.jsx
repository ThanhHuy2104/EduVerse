import { useEffect, useRef, useState } from 'react';
import { Expand, FastForward, Pause, Play, Rewind } from 'lucide-react';

const formatTime = (seconds) => {
  const total = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const toggleFullscreen = async (element) => {
  if (!element) return;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await element.requestFullscreen();
    }
  } catch {
    // Trình duyệt có thể từ chối fullscreen nếu không hỗ trợ hoặc không được phép.
  }
};

const PlaybackControls = ({ ready, playing, elapsed, duration, onToggle, onSeek, onFullscreen, isFullscreen }) => {
  const canSeek = ready && Number.isFinite(duration) && duration > 0;
  const buttonClass = 'rounded p-2 hover:bg-zinc-800 disabled:opacity-40';
  const playLabel = playing ? 'Tạm dừng' : 'Phát video';
  return (
    <div className={isFullscreen
      ? 'absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-4 pb-5 pt-12'
      : 'px-4 py-2'}>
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
        <button type="button" className={`${buttonClass} ml-auto`} title="Toàn màn hình" aria-label="Toàn màn hình"
          onClick={onFullscreen}><Expand size={18} /></button>
      </div>
    </div>
  );
}

const YouTubeVideo = ({ id, start, title }) => {
  const playerShell = useRef(null);
  const container = useRef(null);
  const player = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsed, setElapsed] = useState(start);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === playerShell.current);
    };
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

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
    <div
      ref={playerShell}
      className={`w-full bg-zinc-950 text-white ${isFullscreen ? 'fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden' : ''}`}
    >
      <div
        ref={container}
        className="aspect-video w-full"
        style={isFullscreen
          ? { width: `${Math.min(window.innerWidth, window.innerHeight * 16 / 9)}px`, marginInline: 'auto' }
          : undefined}
      />
      <PlaybackControls ready={ready} playing={playing} elapsed={elapsed} duration={duration}
        onToggle={() => playing ? player.current.pauseVideo() : player.current.playVideo()}
        onSeek={(time) => { player.current.seekTo(time, true); setElapsed(time); }}
        onFullscreen={() => toggleFullscreen(playerShell.current)} isFullscreen={isFullscreen} />
    </div>
  );
}

const LessonVideo = ({ source, title }) => {
  const playerShell = useRef(null);
  const video = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === playerShell.current);
    };
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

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
    <div
      ref={playerShell}
      className={`w-full bg-zinc-950 text-white ${isFullscreen ? 'fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden' : ''}`}
    >
      <video
        ref={video}
        className="aspect-video w-full"
        style={isFullscreen
          ? { width: `${Math.min(window.innerWidth, window.innerHeight * 16 / 9)}px`, marginInline: 'auto' }
          : undefined}
        src={url.href}
        playsInline
        preload="metadata" aria-label={title} onLoadedMetadata={() => setReady(true)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <PlaybackControls ready={ready} playing={playing} elapsed={elapsed} duration={duration}
        onToggle={togglePlayback}
        onSeek={(time) => { video.current.currentTime = time; setElapsed(time); }}
        onFullscreen={() => toggleFullscreen(playerShell.current)} isFullscreen={isFullscreen} />
    </div>
  );
}

export default LessonVideo;
