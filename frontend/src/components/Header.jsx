import { Link, NavLink } from 'react-router-dom'
import { GraduationCap, Search, ShoppingCart, User } from 'lucide-react'

export default function Header() {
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
        <div className="relative hidden max-w-md flex-1 md:flex">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Tìm kiếm khóa học lập trình..."
            className="w-full rounded-md border border-zinc-300 bg-zinc-50 py-2 pl-10 pr-4 text-sm focus:border-blue-900 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Menu điều hướng */}
        <nav className="flex items-center gap-5 text-sm font-medium">
          <NavLink to="/courses" className={({ isActive }) => isActive ? 'font-semibold text-blue-900' : 'text-zinc-600 hover:text-zinc-900'}>
            Khóa học
          </NavLink>

          <NavLink to="/my-courses" className={({ isActive }) => isActive ? 'font-semibold text-blue-900' : 'text-zinc-600 hover:text-zinc-900'}>
            Khóa học của tôi
          </NavLink>

          {/* Giỏ hàng */}
          <Link
            to="/cart"
            className="relative p-2 text-zinc-700 hover:text-blue-900"
            title="Giỏ hàng"
          >
            <ShoppingCart className="h-5 w-5" />
          </Link>

          {/* Hồ sơ cá nhân */}
          <Link
            to="/profile"
            className="flex items-center gap-2 border-l border-zinc-200 pl-2 text-zinc-800 hover:text-blue-900"
          >
            <User className="h-5 w-5" />
            <span className="hidden lg:inline">Hồ sơ</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
