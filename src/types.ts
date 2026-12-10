export type Rarity = 'prismatic' | 'gold' | 'silver'
export type ChampionTier = 'T1' | 'T2' | 'T3' | 'T4' | 'T5'

export interface AugmentTopHero {
  id: string
  winRate: number
  lift: number
}

export interface AugmentInfo {
  id: number
  name: string
  rarity: Rarity
  icon: string
  desc: string
  descVerified: boolean
  sampleWinRate: number | null
  sampleGames: number
  topHeroes: AugmentTopHero[]
}

export interface ItemInfo {
  id: number
  name: string
  icon: string
  price: number
  isBoot: boolean
  category: string
}

export interface CoreBuildRoute {
  items: number[]
  winRate: number
  pickRate: number
  games: number
  commonItemCount: number
  sampleShare: number | null
  estimated: boolean
}

export interface ItemStatEntry {
  id: number
  winRate: number
  games: number
}

export interface Champion {
  id: string
  slug: string
  name: string
  title: string
  aliases: string[]
  roles: string[]
  partype: string
  avatar: string
  winRate: number
  pickRate: number
  games: number
  rank: number
  tier: ChampionTier
  equipmentGames: number
  cleanEquipmentGames: number
  mainItems: ItemStatEntry[]
  coreBuilds: CoreBuildRoute[]
  topBoots: ItemStatEntry[]
  topItems: ItemStatEntry[]
  destinyItems?: ItemStatEntry[]
  aramhexUrl: string
  hexdataUrl: string
  opggUrl: string
}

export interface DatasetMeta {
  equipmentSchema: number
  patch: string
  seq: number | null
  mode: string
  modeLabel: string
  windowStart: string
  windowEnd: string
  snapshotAt: string
  validMatches: number
  regionsCount: number
  ddragonVersion: string
  license: string
  sourceName: string
  sourceUrl: string
}

export interface MayhemIndexDataset {
  meta: DatasetMeta
  champions: Champion[]
  augments: Record<string, AugmentInfo>
  items: Record<string, ItemInfo>
}

/** Compact tuple from hero-augments.json: [augId, games, rawWinRateX10, smoothedLiftX10, lowSampleFlag] */
export type HeroAugmentTuple = [number, number, number, number, number]
export type HeroAugmentsMap = Record<string, HeroAugmentTuple[]>

export interface HeroAugmentStat {
  augment: AugmentInfo
  rank: number
  games: number
  winRate: number
  lift: number
  lowSample: boolean
  tier: 'T0' | 'T1' | 'T2' | 'T3' | 'low'
}

export type PlaystyleBadge = 'AP' | 'AD' | '暴击' | '特效' | '穿甲' | '坦克' | '战士' | '辅助' | '黑科技'

export interface CuratedGuide {
  id: string
  label: string
  badge: PlaystyleBadge
  whenToPick: string
  skillOrder?: string
  keyAugments: string[]
  items: string[]
  tip: string
}

export function isValidIndexDataset(raw: unknown): raw is MayhemIndexDataset {
  if (!raw || typeof raw !== 'object') return false
  const obj = raw as Record<string, unknown>
  return (
    typeof obj.meta === 'object' &&
    obj.meta !== null &&
    (obj.meta as Partial<DatasetMeta>).equipmentSchema === 2 &&
    Array.isArray(obj.champions) &&
    typeof obj.augments === 'object' &&
    obj.augments !== null &&
    typeof obj.items === 'object' &&
    obj.items !== null
  )
}

export function safeReadStringArray(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string')
  } catch {
    return []
  }
}

export function safeReadStringRecord(key: string): Record<string, string> {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

export function safeWriteStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore quota / private browsing storage errors gracefully
  }
}
