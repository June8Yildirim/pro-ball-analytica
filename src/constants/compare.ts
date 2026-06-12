import { C } from '../constants/colours'

export const players = [
  {
    name: 'JAXON VANCE',
    number: 23,
    team: 'CHI',
    position: 'SF',
    color: C.primaryCta,
    stats: {
      pts100: 31.2,
      ast100: 5.8,
      reb100: 9.4,
      fg: 48.3,
      ts: 61.2,
      defRtg: 108,
      ortg: 118,
      per: 24.8,
      spg: 1.4,
      bpg: 0.8,
    },
  },
  {
    name: 'MARCUS WEBB',
    number: 11,
    team: 'BOS',
    position: 'SF',
    color: C.secondary,
    stats: {
      pts100: 28.7,
      ast100: 7.2,
      reb100: 6.1,
      fg: 45.1,
      ts: 58.7,
      defRtg: 112,
      ortg: 114,
      per: 21.3,
      spg: 1.8,
      bpg: 0.4,
    },
  },
]
export const comparisons: {
  label: string
  sub: string
  key: keyof (typeof players)[0]['stats']
  max: number
  higherBetter: boolean
}[] = [
  {
    label: 'PTS / 100',
    sub: 'Points per 100 possessions',
    key: 'pts100',
    max: 40,
    higherBetter: true,
  },
  {
    label: 'AST / 100',
    sub: 'Assists per 100 possessions',
    key: 'ast100',
    max: 12,
    higherBetter: true,
  },
  {
    label: 'REB / 100',
    sub: 'Rebounds per 100 possessions',
    key: 'reb100',
    max: 15,
    higherBetter: true,
  },
  {
    label: 'FG %',
    sub: 'Field goal percentage',
    key: 'fg',
    max: 65,
    higherBetter: true,
  },
  {
    label: 'TS %',
    sub: 'True shooting percentage',
    key: 'ts',
    max: 75,
    higherBetter: true,
  },
  {
    label: 'DEF RTG',
    sub: 'Defensive rating (on-court)',
    key: 'defRtg',
    max: 125,
    higherBetter: false,
  },
  {
    label: 'OFF RTG',
    sub: 'Offensive rating (on-court)',
    key: 'ortg',
    max: 130,
    higherBetter: true,
  },
  {
    label: 'PER',
    sub: 'Player efficiency rating',
    key: 'per',
    max: 35,
    higherBetter: true,
  },
  {
    label: 'STL / G',
    sub: 'Steals per game',
    key: 'spg',
    max: 3,
    higherBetter: true,
  },
  {
    label: 'BLK / G',
    sub: 'Blocks per game',
    key: 'bpg',
    max: 3,
    higherBetter: true,
  },
]
