import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Astroid, Send, Star, X } from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import { recommendCoursesFromPrompt } from '../services/recommendCourses.js';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Xin chào! Tôi là trợ lý AI của EduVerse. Bạn muốn tìm khóa học theo kỹ năng nào (Backend, Frontend, SQL, DevOps)?',
};

const QUICK_PROMPTS = [
  'Khóa học backend 500k đánh giá 4.5 sao trở lên',
  'Khóa học frontend từ 4.5 sao',
  'Khóa học SQL miễn phí',
];

const AiChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const listRef = useRef(null);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-ai-chatbot', handleOpen);
    return () => window.removeEventListener('open-ai-chatbot', handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [isOpen, messages]);

  const sendPrompt = (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const { reply, courses, viewAllUrl } = recommendCoursesFromPrompt(trimmed);

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      role: 'assistant',
      text: reply,
      courses,
      viewAllUrl,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Mở trợ lý AI EduVerse"
        className="fixed bottom-5 right-5 z-40 flex cursor-pointer items-center gap-2 rounded-full bg-blue-900 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-800"
      >
        <Astroid className="h-5 w-5" />
        <span className="hidden sm:inline">Trợ lý AI</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between bg-blue-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Astroid className="h-5 w-5" />
          <span className="text-sm font-bold">Trợ lý AI EduVerse</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Đóng trợ lý AI"
          className="cursor-pointer rounded-md p-1 text-white/80 hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nội dung chat */}
      <div ref={listRef} className="h-96 space-y-3 overflow-y-auto bg-zinc-50/40 p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-900 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-700'
              }`}
            >
              {msg.text}
            </div>

            {msg.courses && msg.courses.length > 0 && (
              <div className="mt-2 w-full space-y-2">
                {msg.courses.map((course) => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="block rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-blue-900 hover:bg-blue-50/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                        {course.category}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-zinc-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {course.rating}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs font-bold text-zinc-900">
                      {course.title}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-zinc-500">{course.instructor}</span>
                      <span className="font-bold text-blue-900">
                        {course.price === 0 ? 'Miễn phí' : formatVND(course.price)}
                      </span>
                    </div>
                  </Link>
                ))}

                <Link
                  to={msg.viewAllUrl}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-blue-900 bg-blue-50 py-2 text-xs font-semibold text-blue-900 transition hover:bg-blue-100"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        ))}

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendPrompt(prompt)}
                className="cursor-pointer rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-blue-900 hover:text-blue-900"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Form nhập */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-zinc-200 bg-white p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi lộ trình học..."
          className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-900 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Gửi tin nhắn"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-blue-900 text-white transition hover:bg-blue-800"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

export default AiChatbot;
