import React from 'react'
import { GraduationCap, Mail } from 'lucide-react'
const Footer = () => {

  return (
    <footer className="border-t border-zinc-200 bg-white text-zinc-600">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-6 md:flex-row md:items-center sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold text-zinc-900">
            <GraduationCap className="h-6 w-6 text-blue-900" />
            <span>EduVerse</span>
          </div>
          <p className="mt-2 text-sm">
            Nền tảng học lập trình trực tuyến thực chiến dành cho sinh viên CNTT.
          </p>
          <div className="mt-4 flex items-center gap-4 text-zinc-600">
            <svg role="img" aria-label="Facebook" viewBox="0 0 24 24" fill="currentColor" className="size-5">
              <path d="M24 12a12 12 0 1 0-13.875 11.855v-8.386H7.078V12h3.047V9.356c0-3.008 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953H15.83c-1.49 0-1.955.925-1.955 1.874V12h3.328l-.532 3.469h-2.796v8.386A12 12 0 0 0 24 12Z" />
            </svg>
            <svg role="img" aria-label="LinkedIn" viewBox="0 0 24 24" fill="currentColor" className="size-5">
              <path d="M20.45 20.45H16.9v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0z" />
            </svg>
            <Mail role="img" aria-label="Email" className="size-5" />
          </div>
        </div>
        <div className="text-sm text-zinc-600">
          © 2026 EduVerse Platform.
        </div>
      </div>
    </footer>
  )
}

export default Footer
