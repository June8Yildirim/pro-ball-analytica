import { createServerFn } from '@tanstack/react-start'
import mongoose from 'mongoose'
import dbConnect from '#/utils/db'

export type RosterPlayer = {
  name: string
  no: number | null
  pos: string
  draft: string
  usg: number
  net: string
  ortg: number
  drtg: number
  per: number
  tier: 'elite' | 'average' | 'below'
}

export type ClutchPlayer = {
  name: string
  team: string
  clutchScore: number
  clutchTs: number
  record: string
  ortg: number
  drtg: number
}

export type QuadrantTeam = {
  label: string
  ortg: number
  drtg: number
  highlight?: boolean
}

export type FourFactor = {
  metric: string
  team: string
  rank: string
  good: boolean
}

export type TeamBanner = {
  name: string
  city: string
  record: string
  netRtg: string
  ortg: string
  drtg: string
  pace: string
}

export type WarRoomData = {
  team: TeamBanner | null
  roster: RosterPlayer[]
  clutchPlayers: ClutchPlayer[]
  quadrantTeams: QuadrantTeam[]
  fourFactors: FourFactor[]
}

type Input = { teamAbbr: string; season: number }

type TeamSummaryDoc = {
  abbreviation: string
  team: string
  w: number
  l: number
  o_rtg: number
  d_rtg: number
  n_rtg: number
  pace: number
  e_fg_percent: number
  tov_percent: number
  orb_percent: number
  ft_fga: number
  opp_e_fg_percent: number
  opp_tov_percent: number
  drb_percent: number
}

type AdvancedDoc = {
  player: string
  player_id: string
  pos: string
  g: number
  per: number
  ts_percent: number
  usg_percent: number
  ws_48: number
  bpm: number
  vorp: number
}

type Per100Doc = {
  player_id: string
  fg_percent: number
  x3p_percent: number
  o_rtg: number
  d_rtg: number
}

function rank(sorted: TeamSummaryDoc[], abbr: string) {
  return `#${sorted.findIndex((t) => t.abbreviation === abbr) + 1}`
}

function fmt(val: number, multiply = 100, decimals = 1) {
  return `${(val * multiply).toFixed(decimals)}%`
}

export const getWarRoomData = createServerFn({ method: 'POST' })
  .validator((d: Input) => ({ teamAbbr: String(d.teamAbbr), season: Number(d.season) }))
  .handler(async ({ data }): Promise<WarRoomData> => {
    await dbConnect()

    const db = mongoose.connection.db
    if (!db) throw new Error('DB connection not ready')

    const { teamAbbr, season } = data

    const [teamDoc, allTeams, advancedPlayers, per100Players] = await Promise.all([
      db.collection('team_summaries').findOne<TeamSummaryDoc>({ abbreviation: teamAbbr, season, playoffs: 'FALSE' }),
      db.collection('team_summaries').find<TeamSummaryDoc>({ season, playoffs: 'FALSE' }).toArray(),
      db.collection('advanced').find<AdvancedDoc>({ team: teamAbbr, season }).toArray(),
      db.collection('per_100_poss').find<Per100Doc>({ team: teamAbbr, season }).toArray(),
    ])

    if (!teamDoc) return { team: null, roster: [], clutchPlayers: [], quadrantTeams: [], fourFactors: [] }

    // ── Team banner ──────────────────────────────────────────────────────
    const team: TeamBanner = {
      name: teamDoc.team.toUpperCase(),
      city: teamDoc.team.toUpperCase(),
      record: `${teamDoc.w}–${teamDoc.l}`,
      netRtg: teamDoc.n_rtg >= 0 ? `+${teamDoc.n_rtg.toFixed(1)}` : teamDoc.n_rtg.toFixed(1),
      ortg: teamDoc.o_rtg.toFixed(1),
      drtg: teamDoc.d_rtg.toFixed(1),
      pace: teamDoc.pace.toFixed(1),
    }

    // ── Quadrant ─────────────────────────────────────────────────────────
    const quadrantTeams: QuadrantTeam[] = allTeams.map((t) => ({
      label: t.abbreviation,
      ortg: t.o_rtg,
      drtg: t.d_rtg,
      highlight: t.abbreviation === teamAbbr,
    }))

    // ── Four factors with computed ranks ─────────────────────────────────
    const byEfg     = [...allTeams].sort((a, b) => b.e_fg_percent - a.e_fg_percent)
    const byTov     = [...allTeams].sort((a, b) => a.tov_percent - b.tov_percent)
    const byOrb     = [...allTeams].sort((a, b) => b.orb_percent - a.orb_percent)
    const byFtFga   = [...allTeams].sort((a, b) => b.ft_fga - a.ft_fga)
    const byOppEfg  = [...allTeams].sort((a, b) => a.opp_e_fg_percent - b.opp_e_fg_percent)
    const byOppTov  = [...allTeams].sort((a, b) => b.opp_tov_percent - a.opp_tov_percent)
    const byDrb     = [...allTeams].sort((a, b) => b.drb_percent - a.drb_percent)

    const half = Math.ceil(allTeams.length / 2)
    const goodRank = (sorted: TeamSummaryDoc[]) => parseInt(rank(sorted, teamAbbr).slice(1)) <= half

    const fourFactors: FourFactor[] = [
      { metric: 'Effective FG%',     team: fmt(teamDoc.e_fg_percent),     rank: rank(byEfg, teamAbbr),    good: goodRank(byEfg) },
      { metric: 'Turnover Rate',     team: `${teamDoc.tov_percent.toFixed(1)}%`, rank: rank(byTov, teamAbbr), good: goodRank(byTov) },
      { metric: 'Off. Rebound Rate', team: `${teamDoc.orb_percent.toFixed(1)}%`, rank: rank(byOrb, teamAbbr), good: goodRank(byOrb) },
      { metric: 'FT Attempt Rate',   team: fmt(teamDoc.ft_fga),            rank: rank(byFtFga, teamAbbr),  good: goodRank(byFtFga) },
      { metric: 'Opp. eFG%',        team: fmt(teamDoc.opp_e_fg_percent),  rank: rank(byOppEfg, teamAbbr), good: goodRank(byOppEfg) },
      { metric: 'Opp. TOV Rate',    team: `${teamDoc.opp_tov_percent.toFixed(1)}%`, rank: rank(byOppTov, teamAbbr), good: goodRank(byOppTov) },
      { metric: 'Def. Rebound Rate', team: `${teamDoc.drb_percent.toFixed(1)}%`, rank: rank(byDrb, teamAbbr), good: goodRank(byDrb) },
    ]

    // ── Roster: join advanced + per_100_poss on player_id ────────────────
    const per100Map = new Map(per100Players.map((p) => [p.player_id, p]))

    const roster: RosterPlayer[] = advancedPlayers
      .filter((p) => p.g >= 10)
      .sort((a, b) => b.usg_percent - a.usg_percent)
      .map((p) => {
        const p100 = per100Map.get(p.player_id)
        const ortg = p100?.o_rtg ?? 0
        const drtg = p100?.d_rtg ?? 0
        const net = ortg - drtg
        const tier: RosterPlayer['tier'] =
          p.per >= 20 ? 'elite' : p.per >= 13 ? 'average' : 'below'
        return {
          name: p.player.toUpperCase(),
          no: null,
          pos: p.pos,
          draft: 'N/A',
          usg: parseFloat(p.usg_percent.toFixed(1)),
          net: net >= 0 ? `+${net.toFixed(1)}` : net.toFixed(1),
          ortg,
          drtg,
          per: parseFloat(p.per.toFixed(1)),
          tier,
        }
      })

    return { team, roster, clutchPlayers: [], quadrantTeams, fourFactors }
  })
