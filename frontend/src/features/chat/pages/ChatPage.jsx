import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Search, Send } from 'lucide-react';

const MOCK_CONVERSATIONS = [
  {
    id: 'demo-1',
    userId: 1,
    name: 'Nguyễn Minh Khoa',
    role: 'Giảng viên Backend',
    lastMessage: 'Bạn cứ xem lại phần middleware xác thực nhé.',
    time: '10:24',
    unread: 2,
    messages: [
      {
        id: 'm1',
        sender: 'other',
        text: 'Chào bạn! Bạn có thắc mắc gì về khóa Node.js không?',
        time: '10:15',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Dạ em chưa rõ chỗ refresh token hoạt động khi hết hạn ạ.',
        time: '10:18',
      },
      {
        id: 'm3',
        sender: 'other',
        text: 'Bạn cứ xem lại phần middleware xác thực nhé, có ví dụ minh họa ở bài 4 chương 3.',
        time: '10:24',
      },
    ],
  },
  {
    id: 'demo-2',
    userId: 2,
    name: 'Trần Thu Hà',
    role: 'Giảng viên Frontend',
    lastMessage: 'Cảm ơn em đã đăng ký khóa học!',
    time: 'Hôm qua',
    unread: 0,
    messages: [
      {
        id: 'm4',
        sender: 'me',
        text: 'Cô ơi cho em hỏi khóa React có làm project thực tế không ạ?',
        time: '16:40',
      },
      {
        id: 'm5',
        sender: 'other',
        text: 'Có nha em, mình sẽ làm 1 web thương mại điện tử hoàn chỉnh. Cảm ơn em đã đăng ký khóa học!',
        time: '16:45',
      },
    ],
  },
  {
    id: 'demo-3',
    userId: 3,
    name: 'Lê Hoàng Nam',
    role: 'Giảng viên SQL & Database',
    lastMessage: 'Phần index sẽ học kỹ ở chương 5.',
    time: '25/12',
    unread: 0,
    messages: [
      {
        id: 'm6',
        sender: 'other',
        text: 'Phần index sẽ học kỹ ở chương 5 nhé bạn.',
        time: '09:10',
      },
    ],
  },
];

function getInitials(name = 'GV') {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

const ChatPage = () => {
  const { userId } = useParams();
  const location = useLocation();
  const instructorName = location.state?.instructorName;

  const [conversations, setConversations] = useState(() => {
    if (!userId) return MOCK_CONVERSATIONS;
    const targetId = Number(userId);
    const existing = MOCK_CONVERSATIONS.find((c) => c.userId === targetId);
    if (existing) return MOCK_CONVERSATIONS;
    return [
      {
        id: `user-${userId}`,
        userId: targetId,
        name: instructorName || `Giảng viên #${userId}`,
        role: 'Giảng viên EduVerse',
        lastMessage: 'Bắt đầu cuộc trò chuyện mới',
        time: 'Vừa xong',
        unread: 0,
        messages: [],
      },
      ...MOCK_CONVERSATIONS,
    ];
  });

  const [activeId, setActiveId] = useState(() => {
    if (!userId) return MOCK_CONVERSATIONS[0].id;
    const targetId = Number(userId);
    const existing = MOCK_CONVERSATIONS.find((c) => c.userId === targetId);
    return existing ? existing.id : `user-${userId}`;
  });

  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const messagesContainerRef = useRef(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeId, activeConversation?.messages.length]);

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleSelectConversation = (convId) => {
    setActiveId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c)),
    );
  };

  const handleSendMessage = (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !activeConversation) return;

    const now = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newMsg = {
      id: `local-${Date.now()}`,
      sender: 'me',
      text: content,
      time: now,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              lastMessage: content,
              time: now,
              messages: [...c.messages, newMsg],
            }
          : c,
      ),
    );
    setDraft('');
  };

  return (
    <section className="flex h-full min-h-0 flex-col gap-3">
      {/* Thanh tiêu đề gọn trên 1 hàng */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </Link>
          <h1 className="text-lg font-bold text-zinc-900 sm:text-xl">
            Tin nhắn
          </h1>
        </div>

        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Giao diện minh họa (chưa kết nối realtime)
        </span>
      </div>

      {/* Khung nhắn tin chiếm toàn bộ chiều cao còn lại của màn hình */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm md:grid-cols-[320px_1fr]">
        {/* Cột trái: Danh sách cuộc trò chuyện */}
        <aside className="flex max-h-44 flex-col border-b border-zinc-200 md:max-h-none md:min-h-0 md:border-r md:border-b-0">
          <div className="border-b border-zinc-200 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm giảng viên..."
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-zinc-100 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-500">
                Không tìm thấy cuộc trò chuyện nào.
              </p>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConversation?.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition ${
                      isActive ? 'bg-blue-50' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isActive
                          ? 'bg-blue-900 text-white'
                          : 'bg-blue-100 text-blue-900'
                      }`}
                    >
                      {getInitials(conv.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {conv.name}
                        </p>
                        <span className="shrink-0 text-[11px] text-zinc-400">
                          {conv.time}
                        </span>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-zinc-500">
                          {conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-blue-900 px-1 text-[10px] font-bold text-white">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Cột phải: Khung hội thoại */}
        <div className="flex min-h-0 flex-col bg-zinc-50/40">
          {activeConversation ? (
            <>
              {/* Header cuộc trò chuyện */}
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-900 text-sm font-bold text-white"
                  >
                    {getInitials(activeConversation.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-zinc-900">
                      {activeConversation.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {activeConversation.role}
                    </p>
                  </div>
                </div>

                {activeConversation.userId && (
                  <Link
                    to={`/instructors/${activeConversation.userId}`}
                    className="shrink-0 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-blue-900"
                  >
                    Xem hồ sơ
                  </Link>
                )}
              </div>

              {/* Danh sách tin nhắn */}
              <div
                ref={messagesContainerRef}
                className="flex-1 space-y-4 overflow-y-auto p-6"
              >
                {activeConversation.messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-zinc-400">
                    <MessageCircle className="h-10 w-10 text-zinc-300" />
                    <p className="mt-2 text-sm font-medium text-zinc-600">
                      Chưa có tin nhắn nào
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Gửi lời chào để bắt đầu trao đổi với {activeConversation.name}.
                    </p>
                  </div>
                ) : (
                  activeConversation.messages.map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isMe
                              ? 'bg-blue-900 text-white'
                              : 'border border-zinc-200 bg-white text-zinc-800'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-zinc-400">
                          {msg.time}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Ô nhập tin nhắn */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-3 border-t border-zinc-200 bg-white p-4"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Gửi tin nhắn"
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Gửi</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-zinc-500">
              Chọn một cuộc trò chuyện để bắt đầu.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ChatPage;
