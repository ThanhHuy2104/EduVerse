import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCircle2, XCircle } from 'lucide-react'
import { getAuthoredCourses } from '../features/courses/services/course.service.js'

const STORAGE_KEY = 'eduverse_seen_course_notifications'

function loadSeenKeys() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveSeenKeys(keys) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
  } catch {
    // ignore storage quota errors
  }
}

export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [seenKeys, setSeenKeys] = useState(() => loadSeenKeys())
  const containerRef = useRef(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const courses = await getAuthoredCourses()
        if (!active || !Array.isArray(courses)) return
        const notifications = courses
          .filter((c) => c.status === 'APPROVED' || c.status === 'REJECTED')
          .map((c) => ({
            key: `${c.id}:${c.status}`,
            courseId: c.id,
            title: c.title,
            status: c.status,
            message:
              c.status === 'APPROVED'
                ? `Khóa học "${c.title}" đã được duyệt và đang mở bán.`
                : `Khóa học "${c.title}" đã bị từ chối. Vui lòng kiểm tra và chỉnh sửa lại.`,
          }))
        setItems(notifications)
      } catch {
        // Bỏ qua nếu chưa có quyền hoặc lỗi mạng tạm thời
      }
    }
    load()
    return () => {
      active = false
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const unreadCount = items.filter((n) => !seenKeys.includes(n.key)).length

  const markRead = (keysToAdd) => {
    const merged = Array.from(new Set([...seenKeys, ...keysToAdd]))
    setSeenKeys(merged)
    saveSeenKeys(merged)
  }

  const handleItemClick = (item) => {
    markRead([item.key])
    setOpen(false)
    navigate(item.status === 'APPROVED' ? `/courses/${item.courseId}` : `/courses/${item.courseId}/edit`)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Thông báo"
        title="Thông báo"
        className="relative cursor-pointer p-2 text-zinc-700 hover:text-blue-900"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-16 z-50 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <h3 className="text-sm font-bold text-zinc-900">Thông báo</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markRead(items.map((n) => n.key))}
                className="cursor-pointer text-xs font-semibold text-blue-900 hover:underline"
              >
                Đánh dấu đã đọc
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-zinc-500">
                Chưa có thông báo duyệt khóa học nào.
              </p>
            ) : (
              items.map((item) => {
                const isUnread = !seenKeys.includes(item.key)
                const isApproved = item.status === 'APPROVED'
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left transition hover:bg-zinc-50 ${
                      isUnread ? 'bg-blue-50/50' : 'bg-white'
                    }`}
                  >
                    {isApproved ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs leading-relaxed ${isUnread ? 'font-semibold text-zinc-900' : 'text-zinc-700'}`}>
                        {item.message}
                      </p>
                      <span className="mt-1 inline-block text-[11px] font-medium text-blue-900">
                        {isApproved ? 'Xem khóa học →' : 'Chỉnh sửa lại →'}
                      </span>
                    </div>
                    {isUnread && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-900" />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
