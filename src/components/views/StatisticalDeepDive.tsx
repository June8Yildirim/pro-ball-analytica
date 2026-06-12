import { useState, useEffect } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { MdKeyboardArrowDown } from 'react-icons/md'
import { C } from '../../constants/colours'
import { getTeamRoster, getPlayerProfile } from '../../controllers/player.controller'
import type { PlayerProfile } from '../../controllers/player.controller'

const NBA_TEAMS = [
  { abbr: 'ATL', name: 'Atlanta Hawks' }, { abbr: 'BOS', name: 'Boston Celtics' },
  { abbr: 'BRK', name: 'Brooklyn Nets' }, { abbr: 'CHO', name: 'Charlotte Hornets' },
  { abbr: 'CHI', name: 'Chicago Bulls' }, { abbr: 'CLE', name: 'Cleveland Cavaliers' },
  { abbr: 'DAL', name: 'Dallas Mavericks' }, { abbr: 'DEN', name: 'Denver Nuggets' },
  { abbr: 'DET', name: 'Detroit Pistons' }, { abbr: 'GSW', name: 'Golden State Warriors' },
  { abbr: 'HOU', name: 'Houston Rockets' }, { abbr: 'IND', name: 'Indiana Pacers' },
  { abbr: 'LAC', name: 'LA Clippers' }, { abbr: 'LAL', name: 'Los Angeles Lakers' },
  { abbr: 'MEM', name: 'Memphis Grizzlies' }, { abbr: 'MIA', name: 'Miami Heat' },
  { abbr: 'MIL', name: 'Milwaukee Bucks' }, { abbr: 'MIN', name: 'Minnesota Timberwolves' },
  { abbr: 'NOP', name: 'New Orleans Pelicans' }, { abbr: 'NYK', name: 'New York Knicks' },
  { abbr: 'OKC', name: 'Oklahoma City Thunder' }, { abbr: 'ORL', name: 'Orlando Magic' },
  { abbr: 'PHI', name: 'Philadelphia 76ers' }, { abbr: 'PHO', name: 'Phoenix Suns' },
  { abbr: 'POR', name: 'Portland Trail Blazers' }, { abbr: 'SAC', name: 'Sacramento Kings' },
  { abbr: 'SAS', name: 'San Antonio Spurs' }, { abbr: 'TOR', name: 'Toronto Raptors' },
  { abbr: 'UTA', name: 'Utah Jazz' }, { abbr: 'WAS', name: 'Washington Wizards' },
]

const LATEST_SEASON = 2026
const EARLIEST_SEASON = 1980
const SEASONS = Array.from({ length: LATEST_SEASON - EARLIEST_SEASON + 1 }, (_, i) => LATEST_SEASON - i)
function seasonLabel(year: number) { return `${year - 1}-${String(year).slice(-2)}` }

function efgColor(pct: number) { return pct >= 55 ? C.success : pct >= 42 ? C.primary : C.error }
function efgClass(pct: number) { return pct >= 55 ? 'text-success' : pct >= 42 ? 'text-primary' : 'text-error' }

function SL({ children }: { children: React.ReactNode }) {
  return <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-outline">{children}</div>
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values), max = Math.max(...values)
  const range = max - min || 1
  const W = 400, H = 100, pad = 10
  const pts = values.map((v, i) => [
    pad + (i / (values.length - 1)) * (W - pad * 2),
    H - pad - ((v - min) / range) * (H - pad * 2),
  ] as [number, number])
  const d = pts.map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`)).join(' ')
  const [lx] = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="spk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.primaryCta} stopOpacity="0.25" />
          <stop offset="100%" stopColor={C.primaryCta} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${lx},${H} L${pts[0][0]},${H} Z`} fill="url(#spk)" />
      <path d={d} fill="none" stroke={C.primaryCta} strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 4 : 2.5} fill={C.primaryCta} opacity={i === pts.length - 1 ? 1 : 0.5} />
      ))}
    </svg>
  )
}

function PlayerBody({ profile, teamAbbr, season }: { profile: PlayerProfile; teamAbbr: string; season: number }) {
  const metrics = [
    { label: 'PTS', value: profile.pts, cls: 'text-primary' },
    { label: 'AST', value: profile.ast, cls: 'text-secondary' },
    { label: 'REB', value: profile.reb, cls: 'text-primary' },
    { label: 'FG%', value: profile.fg, cls: 'text-success' },
    { label: 'TS%', value: profile.ts, cls: 'text-success' },
    { label: 'PER', value: profile.per, cls: 'text-success' },
  ]

  const advRows = [
    { l: 'OFF BPM', v: profile.obpm >= 0 ? `+${profile.obpm}` : String(profile.obpm) },
    { l: 'DEF BPM', v: profile.dbpm >= 0 ? `+${profile.dbpm}` : String(profile.dbpm) },
    { l: 'WIN SHARES', v: String(profile.ws) },
    { l: 'OFF WIN SHARES', v: String(profile.ws >= 0 ? profile.ws48 : 0) },
    { l: 'VORP', v: profile.vorp >= 0 ? `+${profile.vorp}` : String(profile.vorp) },
    { l: 'WS/48', v: String(profile.ws48) },
  ]

  return (
    <div className="flex flex-col gap-6 p-8">
      {/* Identity bar */}
      <div className="flex items-center justify-between overflow-hidden rounded-lg border border-outline-var bg-surface px-6 py-4">
        <div>
          <div className="font-headline text-[26px] font-bold text-on-surface">{profile.name}</div>
          <div className="mt-[3px] text-xs tracking-[0.05em] text-outline">
            {profile.pos} · {teamAbbr} · {seasonLabel(season)} SEASON
          </div>
        </div>
        <div className="font-headline text-[80px] font-bold leading-none text-primary-cta opacity-[0.12]">
          {profile.pos}
        </div>
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-[1fr_2fr] items-start gap-5">
        <div>
          <SL>KEY METRICS — PER GAME</SL>
          <div className="grid grid-cols-3 gap-2.5">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-lg border border-outline-var bg-surface px-3 py-4 text-center">
                <div className="text-[10px] font-bold tracking-[0.05em] text-outline">{m.label}</div>
                <div className={`font-headline mt-1 text-[36px] font-bold leading-[1.1] ${m.cls}`}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SL>CAREER PTS TREND — LAST {profile.trend.length} SEASONS</SL>
          <div className="rounded-lg border border-outline-var bg-surface px-6 py-5">
            <div className="mb-3 flex justify-between">
              <span className="text-[11px] font-bold text-outline">LOW {Math.min(...profile.trend.map((t) => t.pts))}</span>
              <span className="text-[11px] font-bold text-primary-cta">CURRENT {profile.pts} PPG</span>
              <span className="text-[11px] font-bold text-outline">PEAK {Math.max(...profile.trend.map((t) => t.pts))}</span>
            </div>
            <Sparkline values={profile.trend.map((t) => t.pts)} />
            <div className="mt-2.5 flex justify-between border-t border-outline-var pt-2.5">
              {profile.trend.map((t, i) => (
                <span key={i} className={`font-headline flex-1 text-center text-[13px] font-bold ${i === profile.trend.length - 1 ? 'text-primary-cta' : 'text-outline'}`}>
                  {t.pts}
                </span>
              ))}
            </div>
            <div className="mt-[3px] flex justify-between">
              {profile.trend.map((t, i) => (
                <span key={i} className="flex-1 text-center text-[9px] text-outline-var">{String(t.season).slice(-2)}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-2 items-start gap-5">
        <div>
          <SL>SHOT DISTRIBUTION</SL>
          <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
            <div className="grid grid-cols-[1fr_70px_80px_60px] bg-surface-high px-4 py-2.5 text-[10px] font-bold tracking-[0.08em] text-outline">
              <span>ZONE</span>
              <span className="text-right">FG%</span>
              <span className="text-right">eFG%</span>
              <span className="text-right">FREQ</span>
            </div>
            {profile.zones.length === 0 && <div className="px-4 py-6 text-center text-sm text-outline">No zone data</div>}
            {profile.zones.map((z, idx) => (
              <div key={z.zone} className={idx < profile.zones.length - 1 ? 'border-b border-outline-var' : ''}>
                <div className="grid grid-cols-[1fr_70px_80px_60px] items-center px-4 py-[11px]">
                  <span className="text-[13px] font-semibold text-on-surface">{z.zone}</span>
                  <span className={`font-headline text-right text-[15px] font-bold ${efgClass(z.fgPct)}`}>{z.fgPct}%</span>
                  <span className={`font-headline text-right text-[15px] font-bold ${efgClass(z.fgPct)}`}>{z.fgPct}%</span>
                  <span className="font-headline text-right text-[15px] text-on-surface">{z.pct}%</span>
                </div>
                <div className="px-4 pb-2">
                  <div className="h-1 overflow-hidden rounded-sm bg-outline-var">
                    <div className="h-full rounded-sm" style={{ width: `${Math.min(z.pct * 2, 100)}%`, background: efgColor(z.fgPct) }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SL>ADVANCED BREAKDOWN</SL>
          <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
            {advRows.map((m, idx) => (
              <div key={m.l} className={`flex items-center justify-between px-5 py-3.5${idx < advRows.length - 1 ? ' border-b border-outline-var' : ''}`}>
                <span className="text-[13px] font-semibold text-on-surface-var">{m.l}</span>
                <span className="font-headline text-lg font-bold text-primary">{m.v}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg border border-outline-var bg-surface p-5">
            <div className="mb-3 text-[10px] font-bold tracking-[0.08em] text-outline">SEASON CONTEXT</div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { l: 'GAMES PLAYED', v: String(profile.g) },
                { l: 'MINUTES / G', v: String(profile.mp) },
                { l: 'USAGE RATE', v: `${profile.usg}%` },
                { l: 'TOV / GAME', v: String(profile.tov) },
              ].map((s) => (
                <div key={s.l} className="rounded-md bg-surface-high px-3 py-2.5">
                  <div className="text-[10px] font-bold tracking-[0.05em] text-outline">{s.l}</div>
                  <div className="font-headline mt-[3px] text-2xl font-bold text-primary">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function StatisticalDeepDive() {
  const [selectedSeason, setSelectedSeason] = useState(LATEST_SEASON)
  const [selectedTeam, setSelectedTeam] = useState('CHI')
  const [activePlayer, setActivePlayer] = useState('')

  const { data: roster = [], isFetching: rosterFetching } = useQuery({
    queryKey: ['deepdive-roster', selectedTeam, selectedSeason],
    queryFn: () => getTeamRoster({ data: { teamAbbr: selectedTeam, season: selectedSeason } }),
  })

  useEffect(() => {
    if (roster.length > 0) setActivePlayer(roster[0].name)
  }, [roster])

  const { data: profile, isFetching: profileFetching } = useQuery({
    queryKey: ['deepdive-player', activePlayer, selectedTeam, selectedSeason],
    queryFn: () => getPlayerProfile({ data: { playerName: activePlayer, teamAbbr: selectedTeam, season: selectedSeason } }),
    enabled: !!activePlayer,
    placeholderData: keepPreviousData,
  })

  return (
    <div className="ml-60">
      <div className="flex items-center justify-between border-b border-outline-var bg-surface-low px-8 py-[18px]">
        <span className="font-headline text-[22px] font-bold text-primary">STATISTICAL DEEP DIVE</span>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => { setSelectedSeason(Number(e.target.value)); setActivePlayer('') }}
              className="appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-4 pr-9 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:border-primary focus:outline-none"
            >
              {SEASONS.map((yr) => <option key={yr} value={yr} className="bg-surface text-on-surface">{seasonLabel(yr)}</option>)}
            </select>
            <MdKeyboardArrowDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-outline" size={16} />
          </div>
          <div className="relative">
            <select
              value={selectedTeam}
              onChange={(e) => { setSelectedTeam(e.target.value); setActivePlayer('') }}
              className="appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-4 pr-9 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:border-primary focus:outline-none"
            >
              {NBA_TEAMS.map((t) => <option key={t.abbr} value={t.abbr} className="bg-surface text-on-surface">{t.abbr} · {t.name}</option>)}
            </select>
            <MdKeyboardArrowDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-outline" size={16} />
          </div>
          {(rosterFetching || profileFetching) && <span className="text-[11px] text-outline">Syncing…</span>}
          <button className="rounded-md border border-outline-var bg-surface-high px-4 py-2 text-[11px] font-bold tracking-[0.05em] text-on-surface-var">EXPORT REPORT</button>
        </div>
      </div>

      {/* Player tabs */}
      <div className="flex overflow-x-auto border-b border-outline-var bg-surface-low pl-8">
        {rosterFetching && !roster.length ? (
          <div className="py-3.5 pl-2 text-[11px] text-outline">Loading roster…</div>
        ) : (
          roster.map((p) => {
            const isActive = p.name === activePlayer
            return (
              <button
                key={p.name}
                onClick={() => setActivePlayer(p.name)}
                className={`font-headline whitespace-nowrap border-b-[3px] px-5 py-3.5 text-sm font-bold tracking-[0.05em] transition-colors ${isActive ? 'border-primary-cta text-primary-cta' : 'border-transparent text-outline hover:text-on-surface-var'}`}
              >
                {p.name} <span className="ml-1 text-[11px] font-normal opacity-60">{p.pts}</span>
              </button>
            )
          })
        )}
      </div>

      {!profile ? (
        <div className="flex h-[60vh] items-center justify-center text-outline">
          {activePlayer ? 'Loading…' : 'Select a player above'}
        </div>
      ) : (
        <PlayerBody profile={profile} teamAbbr={selectedTeam} season={selectedSeason} />
      )}
    </div>
  )
}
