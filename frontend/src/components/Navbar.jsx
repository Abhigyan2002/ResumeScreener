
import { ScanSearch, BriefcaseBusiness, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function Navbar({ portalMode, onPortalChange }) {
  const linkStyle = ({ isActive }) =>
    `transition ${
      isActive
        ? 'text-indigo-600 font-semibold'
        : 'text-slate-500 hover:text-slate-900'
    }`

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <NavLink to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ScanSearch size={21} />
          </span>

          <span>
            <span className="block text-base font-bold tracking-tight text-slate-950">
              TalentLens
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.16em] text-slate-400">
              RESUME INTELLIGENCE
            </span>
          </span>
        </NavLink>

        {/* Navigation */}
        <div className="flex items-center gap-5 text-sm sm:gap-7">
          <NavLink to="/" end className={linkStyle}>
            Screening
          </NavLink>

          <NavLink to="/how-it-works" className={linkStyle}>
            How it works
          </NavLink>
        </div>

        {/* Portal switch */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => onPortalChange('recruiter')}
            aria-pressed={portalMode === 'recruiter'}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${
              portalMode === 'recruiter'
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BriefcaseBusiness size={15} />
            <span className="hidden sm:inline">Recruiter</span>
          </button>

          <button
            type="button"
            onClick={() => onPortalChange('candidate')}
            aria-pressed={portalMode === 'candidate'}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${
              portalMode === 'candidate'
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserRound size={15} />
            <span className="hidden sm:inline">Candidate</span>
          </button>
        </div>

      </nav>
    </header>
  )
}
