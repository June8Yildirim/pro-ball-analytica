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

const COMPARISONS = [
  { key: 'pts'  as const, label: 'POINTS',         sub: 'PER GAME',      max: 35, higherBetter: true },
  { key: 'reb'  as const, label: 'REBOUNDS',       sub: 'PER GAME',      max: 15, higherBetter: true },
  { key: 'ast'  as const, label: 'ASSISTS',        sub: 'PER GAME',      max: 12, higherBetter: true },
  { key: 'per'  as const, label: 'PER',            sub: 'EFF. RATING',   max: 30, higherBetter: true },
  { key: 'ts'   as const, label: 'TRUE SHOOTING',  sub: 'PERCENTAGE',    max: 70, higherBetter: true },
  { key: 'bpm'  as const, label: 'BOX PLUS/MINUS', sub: 'ADV. IMPACT',   max: 10, higherBetter: true },
  { key: 'usg'  as const, label: 'USAGE RATE',     sub: 'PERCENTAGE',    max: 40, higherBetter: true },
  { key: 'vorp' as const, label: 'VORP',           sub: 'VALUE OVER REP',max: 8,  higherBetter: true },
]

type SlotState = { team: string; season: number; player: string }

function SL({ children }: { children: string }) {
  return <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-outline">{children}</div>
}

function PlayerPicker({
  slot, color, label, onSlotChange,
}: { slot: SlotState; color: string; label: string; onSlotChange: (s: SlotState) => void }) {
  const { data: roster = [] } = useQuery({
    queryKey: ['compare-roster', slot.team, slot.season],
    queryFn: () => getTeamRoster({ data: { teamAbbr: slot.team, season: slot.season } }),
  })

  useEffect(() => {
    if (roster.length > 0 && !slot.player) {
      onSlotChange({ ...slot, player: roster[0].name })
    }
  }, [roster])

  const selClass = 'appearance-none cursor-pointer rounded-md border border-outline-var bg-surface-high py-2 pl-3 pr-8 text-[11px] font-bold tracking-[0.05em] text-on-surface focus:outline-none'

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-outline-var bg-surface p-4" style={{ borderColor: `${color}40` }}>
      <div className="text-[10px] font-bold tracking-[0.08em]" style={{ color }}>{label}</div>
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <select value={slot.season} onChange={(e) => onSlotChange({ ...slot, season: Number(e.target.value), player: '' })} className={selClass}>
            {SEASONS.map((yr) => <option key={yr} value={yr} className="bg-surface">{seasonLabel(yr)}</option>)}
          </select>
          <MdKeyboardArrowDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-outline" size={14} />
        </div>
        <div className="relative">
          <select value={slot.team} onChange={(e) => onSlotChange({ ...slot, team: e.target.value, player: '' })} className={selClass}>
            {NBA_TEAMS.map((t) => <option key={t.abbr} value={t.abbr} className="bg-surface">{t.abbr} · {t.name}</option>)}
          </select>
          <MdKeyboardArrowDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-outline" size={14} />
        </div>
        <div className="relative">
          <select value={slot.player} onChange={(e) => onSlotChange({ ...slot, player: e.target.value })} className={selClass}>
            <option value="" className="bg-surface">— Select —</option>
            {roster.map((p) => <option key={p.name} value={p.name} className="bg-surface">{p.name} · {p.pts} PPG</option>)}
          </select>
          <MdKeyboardArrowDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-outline" size={14} />
        </div>
      </div>
    </div>
  )
}

function HeroCard({ profile, color, align }: { profile: PlayerProfile; color: string; align: 'left' | 'right' }) {
  const isRight = align === 'right'
  return (
    <div className={`flex items-center ${isRight ? 'flex-row-reverse' : ''} gap-5 rounded-lg bg-surface p-6`} style={{ border: `1px solid ${color}50` }}>
      <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-surface-high" style={{ border: `2px solid ${color}` }}>
        <span className="font-headline text-xl font-bold" style={{ color }}>{profile.pos}</span>
      </div>
      <div className={isRight ? 'text-right' : ''}>
        <div className="font-headline text-[22px] font-bold text-on-surface">{profile.name}</div>
        <div className="mt-[3px] text-xs text-outline">{profile.team} · {profile.pos}</div>
        <div className={`mt-2.5 flex gap-4 ${isRight ? 'justify-end' : ''}`}>
          {[{ l: 'PPG', v: profile.pts }, { l: 'APG', v: profile.ast }, { l: 'PER', v: profile.per }].map((s) => (
            <div key={s.l} className={isRight ? 'text-right' : ''}>
              <div className="text-[10px] font-bold tracking-[0.05em] text-outline">{s.l}</div>
              <div className="font-headline text-lg font-bold" style={{ color }}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatRow({
  comp, v1, v2, color1, color2,
}: { comp: typeof COMPARISONS[number]; v1: number; v2: number; color1: string; color2: string }) {
  const p1Wins = comp.higherBetter ? v1 >= v2 : v1 <= v2
  const w1 = Math.min((Math.abs(v1) / comp.max) * 100, 100)
  const w2 = Math.min((Math.abs(v2) / comp.max) * 100, 100)
  return (
    <div className="grid grid-cols-[90px_1fr_120px_1fr_90px] items-center px-4 py-2.5 border-b border-outline-var last:border-b-0">
      <span className="font-headline text-lg font-bold" style={{ color: p1Wins ? color1 : C.onSurface }}>{v1}</span>
      <div className="mr-2 h-[5px] overflow-hidden rounded-[3px] bg-outline-var">
        <div className="float-right h-full rounded-[3px]" style={{ width: `${w1}%`, background: p1Wins ? color1 : `${C.outline}80` }} />
      </div>
      <div className="text-center">
        <div className="text-[11px] font-bold tracking-[0.03em] text-on-surface">{comp.label}</div>
        <div className="mt-0.5 text-[10px] text-outline">{comp.sub}</div>
      </div>
      <div className="ml-2 h-[5px] overflow-hidden rounded-[3px] bg-outline-var">
        <div className="h-full rounded-[3px]" style={{ width: `${w2}%`, background: !p1Wins ? color2 : `${C.outline}80` }} />
      </div>
      <span className="font-headline text-right text-lg font-bold" style={{ color: !p1Wins ? color2 : C.onSurface }}>{v2}</span>
    </div>
  )
}

export function ComparisonMode() {
  const [slot1, setSlot1] = useState<SlotState>({ team: 'CHI', season: LATEST_SEASON, player: '' })
  const [slot2, setSlot2] = useState<SlotState>({ team: 'BOS', season: LATEST_SEASON, player: '' })

  const color1 = C.primaryCta
  const color2 = C.secondary

  const { data: p1, isFetching: f1 } = useQuery({
    queryKey: ['compare-p1', slot1.player, slot1.team, slot1.season],
    queryFn: () => getPlayerProfile({ data: { playerName: slot1.player, teamAbbr: slot1.team, season: slot1.season } }),
    enabled: !!slot1.player,
    placeholderData: keepPreviousData,
  })

  const { data: p2, isFetching: f2 } = useQuery({
    queryKey: ['compare-p2', slot2.player, slot2.team, slot2.season],
    queryFn: () => getPlayerProfile({ data: { playerName: slot2.player, teamAbbr: slot2.team, season: slot2.season } }),
    enabled: !!slot2.player,
    placeholderData: keepPreviousData,
  })

  const bothLoaded = !!p1 && !!p2

  const p1Edges = bothLoaded
    ? COMPARISONS.filter((c) => (c.higherBetter ? (p1[c.key] ?? 0) >= (p2[c.key] ?? 0) : (p1[c.key] ?? 0) <= (p2[c.key] ?? 0))).map((c) => c.label)
    : []
  const p2Edges = bothLoaded
    ? COMPARISONS.filter((c) => (c.higherBetter ? (p2[c.key] ?? 0) > (p1[c.key] ?? 0) : (p2[c.key] ?? 0) < (p1[c.key] ?? 0))).map((c) => c.label)
    : []

  return (
    <div className="ml-60">
      <div className="flex items-center justify-between border-b border-outline-var bg-surface-low px-8 py-[18px]">
        <span className="font-headline text-[22px] font-bold text-primary">HEAD-TO-HEAD COMPARISON</span>
        <div className="flex items-center gap-2.5">
          {(f1 || f2) && <span className="text-[11px] text-outline">Syncing…</span>}
          <button className="rounded-md border border-outline-var bg-surface-high px-4 py-2 text-[11px] font-bold tracking-[0.05em] text-on-surface-var">EXPORT</button>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-8">
        {/* Pickers */}
        <div className="grid grid-cols-2 gap-5">
          <PlayerPicker slot={slot1} color={color1} label="PLAYER A" onSlotChange={setSlot1} />
          <PlayerPicker slot={slot2} color={color2} label="PLAYER B" onSlotChange={setSlot2} />
        </div>

        {/* Hero cards */}
        {bothLoaded && (
          <div className="grid grid-cols-[1fr_80px_1fr] items-center gap-5">
            <HeroCard profile={p1} color={color1} align="left" />
            <div className="text-center">
              <div className="font-headline text-[36px] font-bold text-outline">VS</div>
              <div className="text-[10px] text-outline-var">{seasonLabel(slot1.season)}</div>
            </div>
            <HeroCard profile={p2} color={color2} align="right" />
          </div>
        )}

        {bothLoaded && (
          <div className="grid grid-cols-2 items-start gap-6">
            {/* Stat comparison */}
            <div>
              <SL>STAT COMPARISON</SL>
              <div className="overflow-hidden rounded-lg border border-outline-var bg-surface">
                <div className="grid grid-cols-[90px_1fr_120px_1fr_90px] bg-surface-high px-4 py-2.5 text-[10px] font-bold tracking-[0.08em] text-outline">
                  <span style={{ color: color1 }}>{p1.name.split(' ')[0]}</span>
                  <span />
                  <span className="text-center">METRIC</span>
                  <span />
                  <span className="text-right" style={{ color: color2 }}>{p2.name.split(' ')[0]}</span>
                </div>
                {COMPARISONS.map((comp) => (
                  <StatRow
                    key={comp.key}
                    comp={comp}
                    v1={p1[comp.key] ?? 0}
                    v2={p2[comp.key] ?? 0}
                    color1={color1}
                    color2={color2}
                  />
                ))}
              </div>
            </div>

            {/* Edge summary + synopsis */}
            <div className="flex flex-col gap-5">
              <div>
                <SL>EDGE SUMMARY</SL>
                <div className="grid grid-cols-2 gap-3">
                  {[{ profile: p1, color: color1, edges: p1Edges }, { profile: p2, color: color2, edges: p2Edges }].map(({ profile: pl, color, edges }) => (
                    <div key={pl.name} className="rounded-lg bg-surface p-4" style={{ border: `1px solid ${color}40` }}>
                      <div className="mb-3 text-[11px] font-bold tracking-[0.05em]" style={{ color }}>
                        {pl.name.split(' ')[0]} EDGES
                      </div>
                      {edges.length === 0 ? (
                        <div className="text-[11px] text-outline">No edges</div>
                      ) : (
                        edges.map((e) => (
                          <div key={e} className="mb-[7px] flex items-center gap-2">
                            <span className="h-[5px] w-[5px] shrink-0 rounded-full" style={{ background: color }} />
                            <span className="text-xs text-on-surface-var">{e}</span>
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <SL>SCOUTING SYNOPSIS</SL>
                <div className="flex flex-col gap-3.5 rounded-lg border border-outline-var bg-surface p-5">
                  <p className="text-sm leading-[1.7] text-on-surface">
                    <span className="font-bold" style={{ color: color1 }}>{p1.name.split(' ')[0]}</span>{' '}
                    averages {p1.pts} PPG with a {p1.per} PER and {p1.ts}% true shooting. His {p1.usg}% usage rate and {p1.bpm >= 0 ? '+' : ''}{p1.bpm} BPM signal {p1.bpm >= 2 ? 'a clear positive impact' : 'a below-average net impact'} on his team's offense.
                  </p>
                  <p className="text-sm leading-[1.7] text-on-surface-var">
                    <span className="font-bold" style={{ color: color2 }}>{p2.name.split(' ')[0]}</span>{' '}
                    contributes {p2.pts} PPG, {p2.reb} RPG, and {p2.ast} APG with a {p2.per} PER. His {p2.vorp >= 0 ? '+' : ''}{p2.vorp} VORP represents{' '}
                    {p2.vorp >= 3 ? 'an elite above-replacement value' : p2.vorp >= 1 ? 'a solid above-replacement contribution' : 'a near-replacement-level contribution'} over the season.
                  </p>
                  <div className="mt-1 rounded-md border border-outline-var bg-surface-high px-4 py-3">
                    <div className="mb-[5px] text-[10px] font-bold tracking-[0.05em] text-outline">SCOUT VERDICT</div>
                    <div className="text-[13px] font-semibold leading-[1.5] text-primary">
                      {p1Edges.length >= p2Edges.length
                        ? `${p1.name.split(' ')[0]} holds the edge in ${p1Edges.length} of ${COMPARISONS.length} categories, leading in volume and efficiency metrics.`
                        : `${p2.name.split(' ')[0]} holds the edge in ${p2Edges.length} of ${COMPARISONS.length} categories, with superior two-way impact.`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!bothLoaded && (
          <div className="flex h-[40vh] items-center justify-center rounded-lg border border-outline-var bg-surface text-outline">
            Select both players above to compare
          </div>
        )}
      </div>
    </div>
  )
}
