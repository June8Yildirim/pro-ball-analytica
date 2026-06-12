import { Link } from '@tanstack/react-router'
import { MdCompareArrows, MdInsights, MdPersonOutline, MdSportsBasketball } from 'react-icons/md'
import type { IconType } from 'react-icons'

const links: Array<{ to: string; label: string; icon: IconType; desc: string }> = [
  { to: '/warroom', label: 'War Room', icon: MdSportsBasketball, desc: 'Team analytics' },
  { to: '/stats', label: 'Player', icon: MdPersonOutline, desc: 'Player profile' },
  { to: '/deepdive', label: 'Deep Dive', icon: MdInsights, desc: 'Statistical analysis' },
  { to: '/compare', label: 'Compare', icon: MdCompareArrows, desc: 'Head-to-head' },
]

export default function Nav() {
  return (
    <nav className="fixed top-0 left-0 z-[100] flex h-screen w-60 flex-col bg-bg border-r border-outline-var">
      {/* Brand */}
      <div className="border-b border-outline-var px-6 py-7">
        <div className="font-headline text-[26px] font-bold leading-none tracking-[0.03em] text-primary-cta">
          PRO-BALL
        </div>
        <div className="font-headline mt-0.5 text-xs font-semibold tracking-[0.18em] text-outline">
          ANALYTICA
        </div>
      </div>

      {/* Nav links */}
      <div className="flex-1 pt-2">
        {links.map(({ to, label, icon: Icon, desc }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3.5 border-l-[3px] px-6 py-3.5 no-underline transition-colors"
            activeProps={{ className: 'border-primary-cta bg-primary-cta/8 text-primary-cta' }}
            inactiveProps={{ className: 'border-transparent text-on-surface-var hover:text-on-surface' }}
          >
            <Icon className="shrink-0 text-xl" />
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.08em]">
                {label}
              </div>
              <div className="mt-0.5 text-[11px] text-outline">
                {desc}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-outline-var px-6 py-5">
        <div className="text-[10px] font-bold tracking-[0.1em] text-outline">
          SEASON
        </div>
        <div className="font-headline mt-0.5 text-lg font-bold text-on-surface-var">
          2025 / 2026
        </div>
      </div>
    </nav>
  )
}
