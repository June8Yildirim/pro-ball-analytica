import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MdKeyboardArrowDown } from 'react-icons/md'
import { C } from '../../constants/colours'
import {
  roster as fallbackRoster,
  clutchPlayers as fallbackClutch,
  quadrantTeams as fallbackQuadrant,
  fourFactors as fallbackFactors,
} from '../../constants/home'
import { getWarRoomData } from '../../controllers/warroom.controller'
import type { WarRoomData } from '../../controllers/warroom.controller'

const NBA_TEAMS = [
  { abbr: 'ATL', name: 'Atlanta Hawks' },
  { abbr: 'BOS', name: 'Boston Celtics' },
  { abbr: 'BKN', name: 'Brooklyn Nets' },
  { abbr: 'CHA', name: 'Charlotte Hornets' },
  { abbr: 'CHI', name: 'Chicago Bulls' },
  { abbr: 'CLE', name: 'Cleveland Cavaliers' },
  { abbr: 'DAL', name: 'Dallas Mavericks' },
  { abbr: 'DEN', name: 'Denver Nuggets' },
  { abbr: 'DET', name: 'Detroit Pistons' },
  { abbr: 'GSW', name: 'Golden State Warriors' },
  { abbr: 'HOU', name: 'Houston Rockets' },
  { abbr: 'IND', name: 'Indiana Pacers' },
  { abbr: 'LAC', name: 'LA Clippers' },
  { abbr: 'LAL', name: 'Los Angeles Lakers' },
  { abbr: 'MEM', name: 'Memphis Grizzlies' },
  { abbr: 'MIA', name: 'Miami Heat' },
  { abbr: 'MIL', name: 'Milwaukee Bucks' },
  { abbr: 'MIN', name: 'Minnesota Timberwolves' },
  { abbr: 'NOP', name: 'New Orleans Pelicans' },
  { abbr: 'NYK', name: 'New York Knicks' },
  { abbr: 'OKC', name: 'Oklahoma City Thunder' },
  { abbr: 'ORL', name: 'Orlando Magic' },
  { abbr: 'PHI', name: 'Philadelphia 76ers' },
  { abbr: 'PHX', name: 'Phoenix Suns' },
  { abbr: 'POR', name: 'Portland Trail Blazers' },
  { abbr: 'SAC', name: 'Sacramento Kings' },
  { abbr: 'SAS', name: 'San Antonio Spurs' },
  { abbr: 'TOR', name: 'Toronto Raptors' },
  { abbr: 'UTA', name: 'Utah Jazz' },
  { abbr: 'WAS', name: 'Washington Wizards' },
]

const CHI_FALLBACK: WarRoomData = {
  team: {
    name: 'CHICAGO BULLS',
    city: 'CHICAGO',
    record: '47–18',
    netRtg: '+7.2',
    ortg: '117.4',
    drtg: '110.2',
    pace: '100.3',
  },
  roster: fallbackRoster as WarRoomData['roster'],
  clutchPlayers: fallbackClutch,
  quadrantTeams: fallbackQuadrant,
  fourFactors: fallbackFactors,
}

const EMPTY_FALLBACK: WarRoomData = {
  team: null,
  roster: [],
  clutchPlayers: [],
  quadrantTeams: [],
  fourFactors: [],
}

const LATEST_SEASON = 2026
const EARLIEST_SEASON = 1947
const SEASONS = Array.from({ length: LATEST_SEASON - EARLIEST_SEASON + 1 }, (_, i) => LATEST_SEASON - i)

function seasonLabel(year: number) {
  return `${year - 1}-${String(year).slice(-2)}`
}

function tierColor(tier: string) {
  return tier === 'elite' ? C.success : tier === 'average' ? C.primary : C.error
}

function SL({ children }: { children: string }) {
  return (
    <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-outline">
      {children}
    </div>
  )
}

function EfficiencyQuadrant({ teams }: { teams: WarRoomData['quadrantTeams'] }) {
  const W = 340, H = 280, PAD = 20

  const leagueAvg = teams.find((t) => t.label === 'NA')
  const plotTeams = teams.filter((t) => t.label !== 'NA')

  if (plotTeams.length === 0) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
        <text x={W / 2} y={H / 2} textAnchor="middle" fill={C.outline} fontSize="11" fontFamily="Inter">No data</text>
      </svg>
    )
  }

  const allO = plotTeams.map((t) => t.ortg)
  const allD = plotTeams.map((t) => t.drtg)
  const rawMinO = Math.min(...allO), rawMaxO = Math.max(...allO)
  const rawMinD = Math.min(...allD), rawMaxD = Math.max(...allD)
  const spanO = Math.max(rawMaxO - rawMinO, 8)
  const spanD = Math.max(rawMaxD - rawMinD, 8)
  const minO = rawMinO - spanO * 0.18, maxO = rawMaxO + spanO * 0.18
  const minD = rawMinD - spanD * 0.18, maxD = rawMaxD + spanD * 0.18

  const avgO = leagueAvg?.ortg ?? plotTeams.reduce((s, t) => s + t.ortg, 0) / plotTeams.length
  const avgD = leagueAvg?.drtg ?? plotTeams.reduce((s, t) => s + t.drtg, 0) / plotTeams.length

  const sx = (d: number) => ((d - minD) / (maxD - minD)) * (W - PAD * 2) + PAD
  const sy = (o: number) => H - ((o - minO) / (maxO - minO)) * (H - PAD * 2) - PAD
  const cx = sx(avgD), cy = sy(avgO)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
      <rect x={0} y={0} width={cx} height={cy} fill="rgba(16,185,129,0.06)" />
      <rect x={cx} y={0} width={W - cx} height={cy} fill="rgba(255,92,0,0.06)" />
      <rect x={0} y={cy} width={cx} height={H - cy} fill="rgba(93,230,255,0.06)" />
      <rect x={cx} y={cy} width={W - cx} height={H - cy} fill="rgba(239,68,68,0.06)" />
      <line x1={cx} y1={0} x2={cx} y2={H} stroke={C.outlineVar} strokeWidth="1" strokeDasharray="4,3" />
      <line x1={0} y1={cy} x2={W} y2={cy} stroke={C.outlineVar} strokeWidth="1" strokeDasharray="4,3" />
      <text x={cx / 2} y={14} textAnchor="middle" fill={C.success} fontSize="9" fontFamily="Inter" fontWeight="700">ELITE</text>
      <text x={cx + (W - cx) / 2} y={14} textAnchor="middle" fill={C.primaryCta} fontSize="9" fontFamily="Inter" fontWeight="700">OFFENSIVE</text>
      <text x={cx / 2} y={H - 4} textAnchor="middle" fill={C.secondary} fontSize="9" fontFamily="Inter" fontWeight="700">DEFENSIVE</text>
      <text x={cx + (W - cx) / 2} y={H - 4} textAnchor="middle" fill={C.error} fontSize="9" fontFamily="Inter" fontWeight="700">REBUILD</text>
      {plotTeams.map(({ label, ortg, drtg, highlight }) => {
        const x = sx(drtg), y = sy(ortg)
        return (
          <g key={label}>
            <circle cx={x} cy={y} r={highlight ? 10 : 6} fill={highlight ? C.primaryCta : C.surface} stroke={highlight ? C.primaryCta : C.outline} strokeWidth={highlight ? 0 : 1.5} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill={highlight ? '#fff' : C.onSurfaceVar} fontSize={highlight ? 7.5 : 7} fontFamily="Inter" fontWeight="700">{label}</text>
          </g>
        )
      })}
      <text x={W / 2} y={H + 14} textAnchor="middle" fill={C.outline} fontSize="8" fontFamily="Inter">← BETTER DEFENSE · WORSE DEFENSE →</text>
    </svg>
  )
}

export function TeamWarRoom() {
  const [selectedTeam, setSelectedTeam] = useState('CHI')
  const [selectedSeason, setSelectedSeason] = useState(LATEST_SEASON)

  const fallback = selectedTeam === 'CHI' && selectedSeason === LATEST_SEASON ? CHI_FALLBACK : EMPTY_FALLBACK

  const { data = fallback, isPending, isFetching } = useQuery({
    queryKey: ['warroom', selectedTeam, selectedSeason],
    queryFn: () => getWarRoomData({ data: { teamAbbr: selectedTeam, season: selectedSeason } }),
    placeholderData: fallback,
  })

  const { team, roster, clutchPlayers, quadrantTeams, fourFactors } = data

  const bannerStats = team
    ? [
        { l: 'RECORD',    v: team.record, cls: 'text-on-surface' },
        { l: 'NET RTG',   v: team.netRtg, cls: team.netRtg.startsWith('+') ? 'text-success' : 'text-error' },
        { l: 'TEAM ORTG', v: team.ortg,   cls: 'text-success' },
        { l: 'TEAM DRTG', v: team.drtg,   cls: 'text-success' },
        { l: 'PACE',      v: team.pace,   cls: 'text-primary' },
      ]
    : []

  return (
    <div className="ml-60">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-outline-var bg-surface-low px-8 py-[18px]">
        <div>
          <div className="font-headline text-[22px] font-bold text-primary">WAR ROOM</div>
          <div className="mt-0.5 text-[11px] tracking-[0.05em] text-outline">
            {seasonLabel(selectedSeason)} REGULAR SEASON
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Season selector */}
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => { setSelectedSeason(Number(e.target.value)) }}
              className="appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-4 pr-9 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:border-primary focus:outline-none"
            >
              {SEASONS.map((yr) => (
                <option key={yr} value={yr} className="bg-surface text-on-surface">
                  {seasonLabel(yr)}
                </option>
              ))}
            </select>
            <MdKeyboardArrowDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-outline"
              size={16}
            />
          </div>

          {/* Team selector */}
          <div className="relative">
            <select
              value={selectedTeam}
              onChange={(e) => { setSelectedTeam(e.target.value) }}
              className="appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-4 pr-9 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:border-primary focus:outline-none"
            >
              {NBA_TEAMS.map((t) => (
                <option key={t.abbr} value={t.abbr} className="bg-surface text-on-surface">
                  {t.abbr} · {t.name}
                </option>
              ))}
            </select>
            <MdKeyboardArrowDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-outline"
              size={16}
            />
          </div>

          {(isPending || isFetching) && (
            <span className="text-[11px] text-outline">Syncing…</span>
          )}
          {['EXPORT PDF', 'SHARE'].map((l) => (
            <button key={l} className="rounded-md border border-outline-var bg-surface-high px-4 py-2 text-[11px] font-bold tracking-[0.05em] text-on-surface-var">
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-7 p-8">
        {/* Team banner */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] items-center gap-5 rounded-lg border border-outline-var bg-surface px-7 py-5">
          <div>
            <div className="font-headline text-[28px] font-bold text-primary-cta">
              {team?.name ?? NBA_TEAMS.find((t) => t.abbr === selectedTeam)?.name.toUpperCase() ?? selectedTeam}
            </div>
            <div className="mt-1 text-xs text-on-surface-var">
              {seasonLabel(selectedSeason)} Regular Season
            </div>
          </div>
          {bannerStats.map((m) => (
            <div key={m.l} className="border-l border-outline-var pl-5 text-center">
              <div className="text-[10px] font-bold tracking-[0.08em] text-outline">{m.l}</div>
              <div className={`font-headline mt-1 text-[28px] font-bold ${m.cls}`}>{m.v}</div>
            </div>
          ))}
          {!team && (
            <div className="col-span-5 text-center text-sm text-outline">
              No data for {selectedTeam} — seed the database to populate.
            </div>
          )}
        </div>

        {/* Quadrant + Four Factors */}
        <div className="grid grid-cols-2 items-start gap-5">
          <div>
            <SL>LEAGUE EFFICIENCY QUADRANT</SL>
            <div className="rounded-lg border border-outline-var bg-surface px-5 pb-8 pt-6">
              <EfficiencyQuadrant teams={quadrantTeams} />
            </div>
          </div>
          <div>
            <SL>FOUR FACTORS & SHOOTING</SL>
            <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
              <div className="grid grid-cols-[1fr_80px_80px] bg-surface-high px-4 py-2.5 text-[10px] font-bold tracking-[0.08em] text-outline">
                <span>METRIC</span>
                <span className="text-right">TEAM</span>
                <span className="text-right">RANK</span>
              </div>
              {fourFactors.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-outline">No data</div>
              )}
              {fourFactors.map((row, idx, arr) => (
                <div key={row.metric} className={`grid grid-cols-[1fr_80px_80px] items-center px-4 py-[11px]${idx < arr.length - 1 ? ' border-b border-outline-var' : ''}`}>
                  <span className="text-[13px] text-on-surface">{row.metric}</span>
                  <span className="font-headline text-right text-base font-bold text-on-surface">{row.team}</span>
                  <span className={`text-right text-xs font-bold ${row.good ? 'text-success' : 'text-error'}`}>{row.rank}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Roster table */}
        <div>
          <SL>ROSTER WATCH</SL>
          <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
            <div className="grid grid-cols-[2fr_60px_140px_80px_80px_80px_80px_80px] bg-surface-high px-5 py-2.5 text-[10px] font-bold tracking-[0.08em] text-outline">
              {['PLAYER', 'POS', 'DRAFT STATUS', 'USG%', 'NET', 'ORTG', 'DRTG', 'PER'].map((h) => (
                <span key={h} className={['PLAYER', 'POS', 'DRAFT STATUS'].includes(h) ? '' : 'text-center'}>{h}</span>
              ))}
            </div>
            {roster.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-outline">No roster data</div>
            )}
            {roster.map((p, idx) => (
              <div key={p.name} className={`grid grid-cols-[2fr_60px_140px_80px_80px_80px_80px_80px] items-center px-5 py-[13px]${idx < roster.length - 1 ? ' border-b border-outline-var' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-surface-high" style={{ border: `1.5px solid ${tierColor(p.tier)}50` }}>
                    <span className="font-headline text-xs font-bold" style={{ color: tierColor(p.tier) }}>{p.no ?? p.pos}</span>
                  </div>
                  <span className="font-headline text-[15px] font-bold text-on-surface">{p.name}</span>
                </div>
                <span className="text-xs font-bold text-outline">{p.pos}</span>
                <span className="text-xs text-on-surface-var">{p.draft}</span>
                <span className="font-headline text-center text-[15px] font-bold text-on-surface">{p.usg}</span>
                <span className="font-headline text-center text-[15px] font-bold" style={{ color: Number(p.net) >= 0 ? C.success : C.error }}>{p.net}</span>
                <span className="font-headline text-center text-[15px] font-bold text-on-surface">{p.ortg}</span>
                <span className="font-headline text-center text-[15px] font-bold text-on-surface">{p.drtg}</span>
                <span className="font-headline text-center text-[15px] font-bold" style={{ color: tierColor(p.tier) }}>{p.per}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Clutch performers */}
        {clutchPlayers.length > 0 && (
          <div>
            <SL>CLUTCH PERFORMERS — FINAL 5 MINUTES, WITHIN 5 PTS</SL>
            <div className="grid grid-cols-3 gap-4">
              {clutchPlayers.map((cp) => (
                <div key={cp.name} className="rounded-lg border border-outline-var bg-surface p-5">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <div className="font-headline text-xl font-bold text-on-surface">{cp.name}</div>
                      <div className="mt-[3px] text-[11px] tracking-[0.05em] text-outline">{cp.team} · {cp.record} RECORD</div>
                    </div>
                    <span className="rounded border border-primary-cta/25 bg-primary-cta/15 px-2 py-[3px] text-[10px] font-bold text-primary-cta">CLUTCH</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { l: 'CLT SCORE', v: cp.clutchScore, cls: 'text-primary-cta' },
                      { l: 'CLT TS%',   v: `${cp.clutchTs}%`, cls: 'text-secondary' },
                      { l: 'CLT ORTG',  v: cp.ortg, cls: 'text-success' },
                    ].map((m) => (
                      <div key={m.l} className="rounded-md bg-surface-high px-1.5 py-2.5 text-center">
                        <div className="text-[9px] font-bold tracking-[0.05em] text-outline">{m.l}</div>
                        <div className={`font-headline mt-[3px] text-xl font-bold ${m.cls}`}>{m.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
