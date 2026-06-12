import * as mongoose from 'mongoose'

export interface IZone {
  zone: string
  pct: number
  attempts: number
  pctl: number
}

export interface IRadarStat {
  label: string
  value: number
}

export interface IShotType {
  label: string
  pct: number
  makes: number
  efg: number
}

export interface IPlayer extends mongoose.Document {
  name: string
  number: number
  team: string
  teamFull: string
  position: string
  draft: string
  height: string
  weight: string
  experience: number
  debut: number
  season: string
  tier: 'elite' | 'average' | 'below'
  shooting: { fg: number; threeP: number; ft: number }
  perGame: { ppg: number; ppgPctl: number; rpg: number; rpgPctl: number; apg: number; apgPctl: number }
  advanced: { per: number; ts: number; bpm: number; vorp: number; ws48: number; usg: number }
  onCourt: { ortg: number; drtg: number; net: number }
  zones: IZone[]
  radar: IRadarStat[]
  shotTypes: IShotType[]
}

const ZoneSchema = new mongoose.Schema<IZone>(
  { zone: { type: String, required: true }, pct: { type: Number, required: true }, attempts: { type: Number, required: true }, pctl: { type: Number, required: true } },
  { _id: false },
)

const RadarStatSchema = new mongoose.Schema<IRadarStat>(
  { label: { type: String, required: true }, value: { type: Number, required: true, min: 0, max: 100 } },
  { _id: false },
)

const ShotTypeSchema = new mongoose.Schema<IShotType>(
  { label: { type: String, required: true }, pct: { type: Number, required: true }, makes: { type: Number, required: true }, efg: { type: Number, required: true } },
  { _id: false },
)

const PlayerSchema = new mongoose.Schema<IPlayer>(
  {
    name: { type: String, required: true, trim: true },
    number: { type: Number, required: true },
    team: { type: String, required: true, uppercase: true, trim: true },
    teamFull: { type: String, required: true, trim: true },
    position: { type: String, required: true },
    draft: { type: String, default: 'Undrafted' },
    height: { type: String, required: true },
    weight: { type: String, required: true },
    experience: { type: Number, required: true, min: 0 },
    debut: { type: Number, required: true },
    season: { type: String, required: true },
    tier: { type: String, enum: ['elite', 'average', 'below'], required: true },
    shooting: { fg: { type: Number, required: true }, threeP: { type: Number, required: true }, ft: { type: Number, required: true } },
    perGame: { ppg: { type: Number, required: true }, ppgPctl: { type: Number, required: true }, rpg: { type: Number, required: true }, rpgPctl: { type: Number, required: true }, apg: { type: Number, required: true }, apgPctl: { type: Number, required: true } },
    advanced: { per: { type: Number, required: true }, ts: { type: Number, required: true }, bpm: { type: Number, required: true }, vorp: { type: Number, required: true }, ws48: { type: Number, required: true }, usg: { type: Number, required: true } },
    onCourt: { ortg: { type: Number, required: true }, drtg: { type: Number, required: true }, net: { type: Number, required: true } },
    zones: { type: [ZoneSchema], default: [] },
    radar: { type: [RadarStatSchema], default: [] },
    shotTypes: { type: [ShotTypeSchema], default: [] },
  },
  { timestamps: true },
)

PlayerSchema.index({ team: 1, season: 1 })
PlayerSchema.index({ name: 'text' })

const Player: mongoose.Model<IPlayer> =
  (mongoose.models.Player as mongoose.Model<IPlayer>) ?? mongoose.model<IPlayer>('Player', PlayerSchema)

export default Player
