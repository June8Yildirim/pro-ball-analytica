import * as mongoose from 'mongoose'

export interface IFourFactor {
  metric: string
  value: string
  rank: string
  good: boolean
}

export interface ITeam extends mongoose.Document {
  name: string
  city: string
  abbreviation: string
  conference: 'East' | 'West'
  division: string
  season: string
  wins: number
  losses: number
  ratings: { ortg: number; drtg: number; net: number; pace: number }
  fourFactors: IFourFactor[]
}

const FourFactorSchema = new mongoose.Schema<IFourFactor>(
  { metric: { type: String, required: true }, value: { type: String, required: true }, rank: { type: String, required: true }, good: { type: Boolean, required: true } },
  { _id: false },
)

const TeamSchema = new mongoose.Schema<ITeam>(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    abbreviation: { type: String, required: true, uppercase: true, trim: true, maxlength: 3 },
    conference: { type: String, enum: ['East', 'West'], required: true },
    division: { type: String, required: true },
    season: { type: String, required: true },
    wins: { type: Number, required: true, min: 0 },
    losses: { type: Number, required: true, min: 0 },
    ratings: {
      ortg: { type: Number, required: true },
      drtg: { type: Number, required: true },
      net: { type: Number, required: true },
      pace: { type: Number, required: true },
    },
    fourFactors: { type: [FourFactorSchema], default: [] },
  },
  { timestamps: true },
)

TeamSchema.index({ abbreviation: 1, season: 1 }, { unique: true })

const Team: mongoose.Model<ITeam> =
  (mongoose.models.Team as mongoose.Model<ITeam>) ?? mongoose.model<ITeam>('Team', TeamSchema)

export default Team
