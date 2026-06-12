import { createServerFn } from '@tanstack/react-start'
import mongoose from 'mongoose'
import dbConnect from '#/utils/db'

export type RosterEntry = { name: string; pos: string; pts: number; g: number }

export type PlayerProfile = {
  name: string
  team: string
  pos: string
  age: number
  g: number
  mp: number
  pts: number
  reb: number
  ast: number
  stl: number
  blk: number
  tov: number
  fg: number
  threeP: number
  ft: number
  efg: number
  per: number
  ts: number
  usg: number
  bpm: number
  vorp: number
  ws48: number
  ws: number
  obpm: number
  dbpm: number
  zones: { zone: string; pct: number; fgPct: number }[]
  trend: { season: number; pts: number; team: string }[]
  radar: { label: string; value: number }[]
}

function pctile(arr: number[], val: number): number {
  if (arr.length === 0) return 50
  return Math.round((arr.filter((x) => x < val).length / arr.length) * 100)
}

function n(v: unknown, scale = 1, dec = 1): number {
  return parseFloat(((v as number ?? 0) * scale).toFixed(dec))
}

type RosterInput = { teamAbbr: string; season: number }

export const getTeamRoster = createServerFn({ method: 'POST' })
  .validator((d: RosterInput) => ({ teamAbbr: String(d.teamAbbr), season: Number(d.season) }))
  .handler(async ({ data }): Promise<RosterEntry[]> => {
    await dbConnect()
    const db = mongoose.connection.db
    if (!db) throw new Error('DB not ready')

    const docs = await db
      .collection('player_per_game')
      .find({ team: data.teamAbbr, season: data.season, g: { $gte: 5 } })
      .sort({ pts_per_game: -1 })
      .toArray()

    return docs.map((p) => ({
      name: p.player as string,
      pos: p.pos as string,
      pts: n(p.pts_per_game),
      g: (p.g as number) ?? 0,
    }))
  })

type ProfileInput = { playerName: string; teamAbbr: string; season: number }

export const getPlayerProfile = createServerFn({ method: 'POST' })
  .validator((d: ProfileInput) => ({
    playerName: String(d.playerName),
    teamAbbr: String(d.teamAbbr),
    season: Number(d.season),
  }))
  .handler(async ({ data }): Promise<PlayerProfile | null> => {
    await dbConnect()
    const db = mongoose.connection.db
    if (!db) throw new Error('DB not ready')

    const { playerName, teamAbbr, season } = data

    const [pgDoc, advDoc, shootDoc, trendDocs, allPg, allAdv] = await Promise.all([
      db.collection('player_per_game').findOne({ player: playerName, team: teamAbbr, season }),
      db.collection('advanced').findOne({ player: playerName, team: teamAbbr, season }),
      db.collection('player_shooting').findOne({ player: playerName, team: teamAbbr, season }),
      db.collection('player_per_game').find({ player: playerName }).sort({ season: 1 }).toArray(),
      db
        .collection('player_per_game')
        .find({ season, g: { $gte: 20 } })
        .toArray(),
      db
        .collection('advanced')
        .find({ season, g: { $gte: 20 } })
        .toArray(),
    ])

    if (!pgDoc) return null

    const allPts = allPg.map((p) => (p.pts_per_game as number) ?? 0)
    const allReb = allPg.map((p) => (p.trb_per_game as number) ?? 0)
    const allAst = allPg.map((p) => (p.ast_per_game as number) ?? 0)
    const allDef = allPg.map((p) => ((p.stl_per_game as number ?? 0) + (p.blk_per_game as number ?? 0)))
    const allTs = allAdv.map((p) => (p.ts_percent as number) ?? 0)
    const allPer = allAdv.map((p) => (p.per as number) ?? 0)

    const radar = [
      { label: 'SCORING', value: pctile(allPts, (pgDoc.pts_per_game as number) ?? 0) },
      { label: 'REBOUNDING', value: pctile(allReb, (pgDoc.trb_per_game as number) ?? 0) },
      { label: 'PLAYMAKING', value: pctile(allAst, (pgDoc.ast_per_game as number) ?? 0) },
      {
        label: 'DEFENSE',
        value: pctile(allDef, ((pgDoc.stl_per_game as number) ?? 0) + ((pgDoc.blk_per_game as number) ?? 0)),
      },
      { label: 'EFFICIENCY', value: pctile(allTs, (advDoc?.ts_percent as number) ?? 0) },
      { label: 'IMPACT', value: pctile(allPer, (advDoc?.per as number) ?? 0) },
    ]

    const zones = shootDoc
      ? [
          {
            zone: 'AT RIM',
            pct: Math.round(((shootDoc.percent_fga_from_x0_3_range as number) ?? 0) * 100),
            fgPct: Math.round(((shootDoc.fg_percent_from_x0_3_range as number) ?? 0) * 100),
          },
          {
            zone: '3–10 FT',
            pct: Math.round(((shootDoc.percent_fga_from_x3_10_range as number) ?? 0) * 100),
            fgPct: Math.round(((shootDoc.fg_percent_from_x3_10_range as number) ?? 0) * 100),
          },
          {
            zone: '10–16 FT',
            pct: Math.round(((shootDoc.percent_fga_from_x10_16_range as number) ?? 0) * 100),
            fgPct: Math.round(((shootDoc.fg_percent_from_x10_16_range as number) ?? 0) * 100),
          },
          {
            zone: '16 FT–3P',
            pct: Math.round(((shootDoc.percent_fga_from_x16_3p_range as number) ?? 0) * 100),
            fgPct: Math.round(((shootDoc.fg_percent_from_x16_3p_range as number) ?? 0) * 100),
          },
          {
            zone: '3-POINTER',
            pct: Math.round(((shootDoc.percent_fga_from_x3p_range as number) ?? 0) * 100),
            fgPct: Math.round(((shootDoc.fg_percent_from_x3p_range as number) ?? 0) * 100),
          },
        ]
      : []

    const trend = trendDocs
      .filter((d) => d.pts_per_game != null)
      .slice(-10)
      .map((d) => ({
        season: d.season as number,
        pts: n(d.pts_per_game),
        team: d.team as string,
      }))

    return {
      name: (pgDoc.player as string).toUpperCase(),
      team: pgDoc.team as string,
      pos: pgDoc.pos as string,
      age: (pgDoc.age as number) ?? 0,
      g: (pgDoc.g as number) ?? 0,
      mp: n(pgDoc.mp_per_game),
      pts: n(pgDoc.pts_per_game),
      reb: n(pgDoc.trb_per_game),
      ast: n(pgDoc.ast_per_game),
      stl: n(pgDoc.stl_per_game),
      blk: n(pgDoc.blk_per_game),
      tov: n(pgDoc.tov_per_game),
      fg: n(pgDoc.fg_percent, 100),
      threeP: n(pgDoc.x3p_percent, 100),
      ft: n(pgDoc.ft_percent, 100),
      efg: n(pgDoc.e_fg_percent, 100),
      per: n(advDoc?.per),
      ts: n(advDoc?.ts_percent, 100),
      usg: n(advDoc?.usg_percent),
      bpm: n(advDoc?.bpm),
      vorp: n(advDoc?.vorp),
      ws48: n(advDoc?.ws_48),
      ws: n(advDoc?.ws),
      obpm: n(advDoc?.obpm),
      dbpm: n(advDoc?.dbpm),
      zones,
      trend,
      radar,
    }
  })
