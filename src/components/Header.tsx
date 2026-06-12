import { Link } from '@tanstack/react-router'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-primary bg-bg-primary px-4 backdrop-blur-lg">
      <nav className="page-wrap flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:py-4">
        <div className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:order-0 sm:w-auto sm:flex-nowrap sm:pb-0">
          <Link
            className="nav-link"
            to="/"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Home
          </Link>
          <Link
            to="/stats"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Statistic
          </Link>
          <Link
            to="/deepdive"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Deep Dive
          </Link>
          <Link
            to="/compare"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Compare
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
