import React from 'react'
import { GraduationCap } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 text-zinc-400">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-6 md:flex-row md:items-center sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <GraduationCap className="h-6 w-6 text-blue-500" />
            <span>EduVerse</span>
          </div>
          <p className="mt-2 text-sm">
            Nền tảng học lập trình trực tuyến thực chiến dành cho sinh viên CNTT.
          </p>
        </div>
        <div className="text-l text-zinc-500">
          © 2026 EduVerse Platform.
        </div>
      </div>
    </footer>
  )
}
