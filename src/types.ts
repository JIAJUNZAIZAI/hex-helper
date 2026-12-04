export type Rarity = 'prismatic' | 'gold' | 'silver'

export interface AugmentInfo {
  id: number
  name: string
  rarity: Rarity
  icon: string
  desc: string
  tags: string[]
  globalScore?: number | null
  globalWinRate?: number | null
}

export interface ItemInfo {
  id: number
  name: string
  icon: string
  price: number
  categories: string[]
}

export interface HeroStatAugment {
  id: number
  name: string
  rarity: Rarity
  hexScore: number
  winRate: number
  games: number
}

export interface HeroStatItem {
  itemId: number
  name: string
  hexScore: number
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
  info: {
    attack: number
    defense: number
    magic: number
  }
  partype: string
  avatar: string
  winRate: number | null
  pickRate: number | null
  games: number | null
  tier: string | null
  hexdataUrl: string
  opggUrl: string
  aramkitUrl: string
  buildTags: string[]
  topAugments: HeroStatAugment[]
  topItems: HeroStatItem[]
}

export interface MayhemDataset {
  meta: {
    ddragonVersion: string
    patch: string
    reportDate: string
    buildId: string
    syncedAt: string
    creditText: string
    creditUrl: string
  }
  champions: Champion[]
  augments: Record<string, AugmentInfo>
  items: Record<string, ItemInfo>
}

export type PlaystyleBadge = 'AP' | 'AD' | '暴击' | '特效' | '穿甲' | '坦克' | '战士' | '辅助' | '黑科技'

export interface PlaystyleGuide {
  id: string
  label: string
  /** 'standard' = works with any augments (safe default); 'combo' = pivot when hitting specific augments */
  kind: 'standard' | 'combo'
  badge: PlaystyleBadge
  /** Short 1-line trigger condition: when should you pivot to this build? */
  whenToPick: string
  /** Skill priority e.g. 主E副Q */
  skillOrder?: string
  /** Key trigger / must-pick augments grouped by rarity (exact Chinese names from CDragon) */
  augments: {
    prismatic: string[]
    gold: string[]
    silver: string[]
  }
  /** Core item build in order (exact Chinese names from CDragon) */
  items: string[]
  /** One-liner play / pitfall tip */
  tip: string
  /** Whether this playstyle is hand-curated vs auto-generated from archetype */
  isCurated?: boolean
}
