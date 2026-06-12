import { createServerFn } from '@tanstack/react-start'
import dbConnect from '#/utils/db'
import Player from '#/backend/models/Player'
import Team from '#/backend/models/Team'

export type RosterPlayer = {
  name: string
  no: number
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

type Input = { teamAbbr: string; season: string }

export const getWarRoomData = createServerFn({ method: 'GET' })
  .validator((d: Input) => d)
  .handler(async ({ data }): Promise<WarRoomData> => {
    await dbConnect()

    const { teamAbbr, season } = data

    const [teamDoc, players, allTeams] = await Promise.all([
      Team.findOne({ abbreviation: teamAbbr, season }).lean(),
      Player.find({ team: teamAbbr, season })
        .sort({ 'advanced.usg': -1 })
        .lean(),
      Team.find({ season }).select('abbreviation ratings').lean(),
    ])

    const team: TeamBanner | null = teamDoc
      ? {
          name: teamDoc.name,
          city: teamDoc.city,
          record: `${teamDoc.wins}–${teamDoc.losses}`,
          netRtg:
            teamDoc.ratings.net >= 0
              ? `+${teamDoc.ratings.net}`
              : String(teamDoc.ratings.net),
          ortg: String(teamDoc.ratings.ortg),
          drtg: String(teamDoc.ratings.drtg),
          pace: String(teamDoc.ratings.pace),
        }
      : null

    const roster: RosterPlayer[] = players.map((p) => ({
      name: p.name,
      no: p.number,
      pos: p.position,
      draft: p.draft,
      usg: p.advanced.usg,
      net: p.onCourt.net >= 0 ? `+${p.onCourt.net}` : String(p.onCourt.net),
      ortg: p.onCourt.ortg,
      drtg: p.onCourt.drtg,
      per: p.advanced.per,
      tier: p.tier,
    }))

    const quadrantTeams: QuadrantTeam[] = allTeams.map((t) => ({
      label: t.abbreviation,
      ortg: t.ratings.ortg,
      drtg: t.ratings.drtg,
      highlight: t.abbreviation === teamAbbr,
    }))

    const fourFactors: FourFactor[] = (teamDoc?.fourFactors ?? []).map((f) => ({
      metric: f.metric,
      team: f.value,
      rank: f.rank,
      good: f.good,
    }))

    return { team, roster, clutchPlayers: [], quadrantTeams, fourFactors }
  })
