import * as mongoose from 'mongoose'

export interface IBoxScoreLine {
  playerId: mongoose.Types.ObjectId
  name: string
  min: number
  pts: number
  reb: number
  ast: number
  stl: number
  blk: number
  fg: [number, number]
  threeP: [number, number]
  ft: [number, number]
  plusMinus: number
}

export interface IGame extends mongoose.Document {
  date: Date
  season: string
  period: 'preseason' | 'regular' | 'playoffs'
  homeTeam: string
  awayTeam: string
  homeScore: number
  awayScore: number
  homeBoxScore: IBoxScoreLine[]
  awayBoxScore: IBoxScoreLine[]
}

const BoxScoreLineSchema = new mongoose.Schema<IBoxScoreLine>(
  {
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    name: { type: String, required: true },
    min: { type: Number, required: true, min: 0 },
    pts: { type: Number, required: true, min: 0 },
    reb: { type: Number, required: true, min: 0 },
    ast: { type: Number, required: true, min: 0 },
    stl: { type: Number, required: true, min: 0 },
    blk: { type: Number, required: true, min: 0 },
    fg: { type: [Number], required: true },
    threeP: { type: [Number], required: true },
    ft: { type: [Number], required: true },
    plusMinus: { type: Number, required: true },
  },
  { _id: false },
)

const GameSchema = new mongoose.Schema<IGame>(
  {
    date: { type: Date, required: true },
    season: { type: String, required: true },
    period: { type: String, enum: ['preseason', 'regular', 'playoffs'], required: true },
    homeTeam: { type: String, required: true, uppercase: true },
    awayTeam: { type: String, required: true, uppercase: true },
    homeScore: { type: Number, required: true, min: 0 },
    awayScore: { type: Number, required: true, min: 0 },
    homeBoxScore: { type: [BoxScoreLineSchema], default: [] },
    awayBoxScore: { type: [BoxScoreLineSchema], default: [] },
  },
  { timestamps: true },
)

GameSchema.index({ season: 1, date: -1 })
GameSchema.index({ homeTeam: 1, season: 1 })
GameSchema.index({ awayTeam: 1, season: 1 })

const Game: mongoose.Model<IGame> =
  (mongoose.models.Game as mongoose.Model<IGame>) ?? mongoose.model<IGame>('Game', GameSchema)

export default Game
