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

function pctlColor(p: number) {
  return p >= 75 ? C.success : p >= 40 ? C.primary : C.error
}
function pctlClass(p: number) {
  return p >= 75 ? 'text-success' : p >= 40 ? 'text-primary' : 'text-error'
}
function fgClass(pct: number) {
  return pct >= 60 ? 'text-success' : pct >= 45 ? 'text-primary' : 'text-error'
}

function SL({ children }: { children: string }) {
  return <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-outline">{children}</div>
}

function Dropdown({
  value, onChange, children,
}: { value: string | number; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-4 pr-9 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:border-primary focus:outline-none"
      >
        {children}
      </select>
      <MdKeyboardArrowDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-outline" size={16} />
    </div>
  )
}

function RadarChart({ stats }: { stats: { label: string; value: number }[] }) {
  const n = stats.length
  const cx = 130, cy = 130, r = 96
  const pt = (idx: number, scale: number): [number, number] => {
    const a = (idx * 2 * Math.PI) / n - Math.PI / 2
    return [cx + r * scale * Math.cos(a), cy + r * scale * Math.sin(a)]
  }
  const dataPts = stats.map((s, i) => pt(i, s.value / 100))
  return (
    <svg viewBox="0 0 260 260" width="100%" style={{ display: 'block' }}>
      {[0.25, 0.5, 0.75, 1].map((lvl) => (
        <polygon key={lvl} points={stats.map((_, i) => pt(i, lvl).join(',')).join(' ')} fill="none" stroke={C.outlineVar} strokeWidth="1" />
      ))}
      {stats.map((_, i) => {
        const [x2, y2] = pt(i, 1)
        return <line key={i} x1={cx} y1={cy} x2={x2} y2={y2} stroke={C.outlineVar} strokeWidth="1" />
      })}
      <polygon points={dataPts.map((p) => p.join(',')).join(' ')} fill="rgba(255,92,0,0.18)" stroke={C.primaryCta} strokeWidth="2" />
      {dataPts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={C.primaryCta} />)}
      {stats.map((s, i) => {
        const [x, y] = pt(i, 1.28)
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill={C.onSurfaceVar} fontSize="10" fontFamily="Inter" fontWeight="700" style={{ letterSpacing: '0.05em' }}>
            {s.label}
          </text>
        )
      })}
    </svg>
  )
}

function EmptyState() {
  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-3 rounded-lg border border-outline-var bg-surface">
      <div className="font-headline text-[48px] font-bold text-outline opacity-20">23</div>
      <div className="text-sm text-outline">Select a season, team & player to load profile</div>
    </div>
  )
}

function ProfileView({ profile }: { profile: PlayerProfile }) {
  const ptsRadar = profile.radar.find((r) => r.label === 'SCORING')?.value ?? 50
  const rebRadar = profile.radar.find((r) => r.label === 'REBOUNDING')?.value ?? 50
  const astRadar = profile.radar.find((r) => r.label === 'PLAYMAKING')?.value ?? 50

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1 */}
      <div className="grid grid-cols-[320px_1fr] items-start gap-5">
        {/* Hero card */}
        <div className="relative overflow-hidden rounded-lg border border-outline-var bg-surface p-6">
          <div className="pointer-events-none absolute right-0 top-0 h-40 w-40" style={{ background: 'radial-gradient(circle at top right, rgba(255,92,0,0.15), transparent 70%)' }} />
          <div className="flex items-start gap-[18px]">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full" style={{ background: `linear-gradient(135deg, ${C.surfaceHigh}, ${C.surfaceHighest})`, border: `2.5px solid ${C.primaryCta}` }}>
              <span className="font-headline text-[20px] font-bold text-primary-cta">{profile.pos}</span>
            </div>
            <div>
              <div className="font-headline text-[26px] font-bold leading-[1.1] text-on-surface">{profile.name}</div>
              <div className="mt-1 text-xs text-outline">{profile.team} · {profile.pos}</div>
              <div className="mt-2.5 flex flex-wrap gap-[5px]">
                {[`AGE ${profile.age}`, `${profile.g}G`, `${profile.mp} MPG`].map((v) => (
                  <span key={v} className="rounded border border-outline-var bg-surface-high px-2 py-0.5 text-[10px] font-bold tracking-[0.05em] text-on-surface-var">{v}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 border-t border-outline-var pt-4">
            {[{ l: 'FG%', v: profile.fg }, { l: '3P%', v: profile.threeP }, { l: 'FT%', v: profile.ft }].map((s) => (
              <div key={s.l} className="text-center">
                <div className="text-[10px] font-bold tracking-[0.05em] text-outline">{s.l}</div>
                <div className={`font-headline mt-0.5 text-[26px] font-bold ${fgClass(s.v)}`}>{s.v}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-y-2.5 border-t border-outline-var pt-4">
            {[
              { l: 'PER', v: profile.per, cls: 'text-success' },
              { l: 'TS%', v: profile.ts, cls: 'text-success' },
              { l: 'BPM', v: profile.bpm >= 0 ? `+${profile.bpm}` : String(profile.bpm), cls: profile.bpm >= 0 ? 'text-success' : 'text-error' },
              { l: 'USG%', v: profile.usg, cls: 'text-primary' },
              { l: 'VORP', v: profile.vorp, cls: 'text-primary' },
              { l: 'WS/48', v: profile.ws48, cls: 'text-primary' },
            ].map((m) => (
              <div key={m.l} className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold tracking-[0.05em] text-outline">{m.l}</span>
                <span className={`font-headline text-lg font-bold ${m.cls}`}>{m.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance overview */}
        <div className="flex flex-col gap-4">
          <SL>PERFORMANCE OVERVIEW</SL>
          <div className="grid grid-cols-3 gap-3.5">
            {[
              { stat: 'PPG', value: profile.pts, pctl: ptsRadar },
              { stat: 'RPG', value: profile.reb, pctl: rebRadar },
              { stat: 'APG', value: profile.ast, pctl: astRadar },
            ].map((s) => (
              <div key={s.stat} className="rounded-lg border border-outline-var bg-surface px-4 py-5 text-center">
                <div className="font-headline text-[52px] font-bold leading-none text-on-surface">{s.value}</div>
                <div className="my-1.5 text-[11px] font-bold tracking-[0.05em] text-outline">{s.stat}</div>
                <div className="mb-1.5 h-1 rounded-sm bg-outline-var">
                  <div className="h-full rounded-sm" style={{ width: `${s.pctl}%`, background: pctlColor(s.pctl) }} />
                </div>
                <div className={`text-[11px] font-bold ${pctlClass(s.pctl)}`}>{s.pctl}TH PERCENTILE</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-outline-var bg-surface px-6 py-5">
            <SL>SHOT ZONE BREAKDOWN</SL>
            <div className="grid grid-cols-3 gap-x-4 gap-y-3">
              {profile.zones.slice(0, 6).map((z) => (
                <div key={z.zone}>
                  <div className="mb-1 text-[10px] font-bold tracking-[0.05em] text-outline">{z.zone}</div>
                  <div className={`font-headline text-2xl font-bold ${fgClass(z.fgPct)}`}>{z.fgPct}%</div>
                  <div className="text-[11px] text-outline">{z.pct}% of FGA</div>
                  <div className="mt-1.5 h-[3px] rounded-sm bg-outline-var">
                    <div className="h-full rounded-sm" style={{ width: `${Math.min(z.pct * 2, 100)}%`, background: z.fgPct >= 55 ? C.success : z.fgPct >= 42 ? C.primary : C.error }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-2 items-start gap-5">
        {/* Zone efficiency */}
        <div>
          <SL>ZONE EFFICIENCY</SL>
          <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
            <div className="grid grid-cols-[1fr_70px_80px] bg-surface-high px-4 py-2.5 text-[10px] font-bold tracking-[0.08em] text-outline">
              <span>ZONE</span>
              <span className="text-right">FREQ%</span>
              <span className="text-right">FG%</span>
            </div>
            {profile.zones.length === 0 && <div className="px-4 py-6 text-center text-sm text-outline">No zone data</div>}
            {profile.zones.map((z, idx) => (
              <div key={z.zone} className={`grid grid-cols-[1fr_70px_80px] items-center px-4 py-3${idx < profile.zones.length - 1 ? ' border-b border-outline-var' : ''}`}>
                <span className="text-[13px] font-semibold text-on-surface">{z.zone}</span>
                <span className="font-headline text-right text-base font-bold text-on-surface-var">{z.pct}%</span>
                <div className="flex justify-end">
                  <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={{ background: z.fgPct >= 55 ? 'rgba(16,185,129,0.15)' : z.fgPct >= 42 ? 'rgba(255,181,154,0.1)' : 'rgba(239,68,68,0.15)', color: z.fgPct >= 55 ? C.success : z.fgPct >= 42 ? C.primary : C.error, border: `1px solid ${z.fgPct >= 55 ? C.success : z.fgPct >= 42 ? C.primary : C.error}30` }}>
                    {z.fgPct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skill fingerprint */}
        <div>
          <SL>SKILL FINGERPRINT</SL>
          <div className="rounded-lg border border-outline-var bg-surface p-6">
            <RadarChart stats={profile.radar} />
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-outline-var pt-4">
              {profile.radar.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-[10px] font-bold tracking-[0.05em] text-outline">{s.label}</div>
                  <div className={`font-headline mt-0.5 text-xl font-bold ${pctlClass(s.value)}`}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PlayerStatsDNA() {
  const [selectedSeason, setSelectedSeason] = useState(LATEST_SEASON)
  const [selectedTeam, setSelectedTeam] = useState('CHI')
  const [selectedPlayer, setSelectedPlayer] = useState('')

  const { data: roster = [], isFetching: rosterFetching } = useQuery({
    queryKey: ['roster', selectedTeam, selectedSeason],
    queryFn: () => getTeamRoster({ data: { teamAbbr: selectedTeam, season: selectedSeason } }),
  })

  useEffect(() => {
    setSelectedPlayer(roster[0]?.name ?? '')
  }, [roster])

  const { data: profile, isFetching: profileFetching } = useQuery({
    queryKey: ['player-profile', selectedPlayer, selectedTeam, selectedSeason],
    queryFn: () => getPlayerProfile({ data: { playerName: selectedPlayer, teamAbbr: selectedTeam, season: selectedSeason } }),
    enabled: !!selectedPlayer,
    placeholderData: keepPreviousData,
  })

  const isFetching = rosterFetching || profileFetching

  return (
    <div className="ml-60">
      <div className="flex items-center justify-between border-b border-outline-var bg-surface-low px-8 py-[18px]">
        <div>
          <div className="font-headline text-[22px] font-bold text-primary">PLAYER PROFILE</div>
          <div className="mt-0.5 text-[11px] tracking-[0.05em] text-outline">{seasonLabel(selectedSeason)} REGULAR SEASON</div>
        </div>
        <div className="flex items-center gap-3">
          <Dropdown value={selectedSeason} onChange={(v) => setSelectedSeason(Number(v))}>
            {SEASONS.map((yr) => <option key={yr} value={yr} className="bg-surface text-on-surface">{seasonLabel(yr)}</option>)}
          </Dropdown>
          <Dropdown value={selectedTeam} onChange={(v) => { setSelectedTeam(v); setSelectedPlayer('') }}>
            {NBA_TEAMS.map((t) => <option key={t.abbr} value={t.abbr} className="bg-surface text-on-surface">{t.abbr} · {t.name}</option>)}
          </Dropdown>
          <Dropdown value={selectedPlayer} onChange={(v) => setSelectedPlayer(v)}>
            <option value="" className="bg-surface text-on-surface">— Select Player —</option>
            {roster.map((p) => (
              <option key={p.name} value={p.name} className="bg-surface text-on-surface">
                {p.name} · {p.pos} · {p.pts} PPG
              </option>
            ))}
          </Dropdown>
          {isFetching && <span className="text-[11px] text-outline">Syncing…</span>}
          <button className="rounded-md border border-outline-var bg-surface-high px-4 py-2 text-[11px] font-bold tracking-[0.05em] text-on-surface-var">GENERATE REPORT</button>
        </div>
      </div>

      <div className="p-8">
        {!selectedPlayer || !profile ? <EmptyState /> : <ProfileView profile={profile} />}
      </div>
    </div>
  )
}
