import { useContext, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, Search, ShoppingCart, User, X } from 'lucide-react'
import { toast } from 'sonner'
import { AuthContext } from '../contexts/AuthContext.jsx'

const Header = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, Logout } = useContext(AuthContext)
  const [loggingOut, setLoggingOut] = useState(false)
  const queryFromUrl = new URLSearchParams(location.search).get('q') || ''
  const [searchText, setSearchText] = useState(queryFromUrl)
  const [prevQuery, setPrevQuery] = useState(queryFromUrl)

  if (queryFromUrl !== prevQuery) {
    setPrevQuery(queryFromUrl)
    if (queryFromUrl !== searchText.trim()) {
      setSearchText(queryFromUrl)
    }
  }

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchText(value)

    if (location.pathname === '/courses') {
      const trimmed = value.trim()
      const search = trimmed ? new URLSearchParams({ q: trimmed }).toString() : ''
      navigate({ pathname: location.pathname, search }, { replace: true })
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const trimmed = searchText.trim()
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses')
  }

  const handleClearSearch = () => {
    setSearchText('')
    if (location.pathname === '/courses') {
      navigate(location.pathname, { replace: true })
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await Logout()
      toast.success('Đã đăng xuất.')
      navigate('/signin', { replace: true })
    } catch {
      toast.warning('Chưa thể xác nhận đăng xuất với máy chủ.')
      navigate('/signin', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-30 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-900 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-zinc-900">
            Edu<span className="text-blue-900">Verse</span>
          </span>
        </Link>

        {/* Thanh tìm kiếm */}
        <form onSubmit={handleSearchSubmit} className="relative hidden max-w-md flex-1 md:flex">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchText}
            onChange={handleSearchChange}
            placeholder="Tìm kiếm khóa học lập trình..."
            className="w-full rounded-md border border-zinc-300 bg-zinc-50 py-2 pl-10 pr-9 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
          />
          {searchText && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Menu điều hướng */}
        <nav className="flex items-center gap-5 text-sm font-medium">
          <NavLink to="/courses" className={({ isActive }) => isActive ? 'font-semibold text-blue-900' : 'text-zinc-600 hover:text-zinc-900'}>
            Khóa học
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/my-courses" className={({ isActive }) => isActive ? 'font-semibold text-blue-900' : 'text-zinc-600 hover:text-zinc-900'}>
              Khóa học của tôi
            </NavLink>
          )}

          {/* Giỏ hàng */}
          <Link
            to="/cart"
            className="relative p-2 text-zinc-700 hover:text-blue-900"
            title="Giỏ hàng"
          >
            <ShoppingCart className="h-5 w-5" />
          </Link>

          {/* Hồ sơ cá nhân & Đăng nhập / Đăng ký */}
          <div className="flex items-center gap-2.5 border-l border-zinc-200 pl-3">
            {isAuthenticated ? (
              <>
                <Link to="/profile" aria-label="Hồ sơ" className="flex items-center gap-2 text-zinc-800 hover:text-blue-900">
                  <User className="h-5 w-5" />
                  <span className="hidden lg:inline">Hồ sơ</span>
                </Link>
                <button type="button" onClick={handleLogout} disabled={loggingOut}
                  className="cursor-pointer whitespace-nowrap rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="whitespace-nowrap rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900">
                  Đăng nhập
                </Link>
                <Link to="/signup" className="whitespace-nowrap rounded-md bg-blue-900 px-3 py-1.5 text-white hover:bg-blue-800">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Header
