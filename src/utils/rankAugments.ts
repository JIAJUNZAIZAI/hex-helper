import type {
  AugmentInfo,
  HeroAugmentStat,
  HeroAugmentTuple,
  Rarity,
} from '../types'

/**
 * Convert real China-server hero x augment records into clean display entries grouped by rarity.
 *
 * Default priority (#1, #2, #3...) is ordered by REAL PICK VOLUME (`games` descending),
 * with `lowSample` (<300 games) always sunk to the bottom!
 * This prevents survivorship / win-more bias and tiny-sample outliers (e.g. 12 games 91.7%)
 * from drowning out a champion's true core augments (e.g. Karthus 尤里卡 88万场 / 终极刷新 58.9万场).
 *
 * Real hero win rate & lift vs baseline are displayed right alongside so players can
 * spot both mainstream picks and high-winrate winners at a glance.
 */
export function buildHeroAugmentStats(
  tuples: HeroAugmentTuple[] | undefined,
  augmentsDict: Record<string, AugmentInfo>,
  rarity: Rarity
): HeroAugmentStat[] {
  if (!tuples || tuples.length === 0) return []

  const filtered: Array<{
    augment: AugmentInfo
    games: number
    winRate: number
    lift: number
    lowSample: boolean
  }> = []

  for (const [augId, games, rawWrX10, liftX10, lowFlag] of tuples) {
    const aug = augmentsDict[String(augId)]
    if (!aug || aug.rarity !== rarity) continue
    filtered.push({
      augment: aug,
      games,
      winRate: rawWrX10 / 10,
      lift: liftX10 / 10,
      lowSample: lowFlag === 1 || games < 300,
    })
  }

  // Default priority: reliable samples first, strictly by pick volume (games descending),
  // tie-broken by Bayesian lift descending.
  filtered.sort((a, b) => {
    const aLow = a.lowSample ? 1 : 0
    const bLow = b.lowSample ? 1 : 0
    if (aLow !== bLow) return aLow - bLow
    if (b.games !== a.games) return b.games - a.games
    return b.lift - a.lift
  })

  return filtered.map((item, idx) => {
    let tier: HeroAugmentStat['tier'] = 'T2'
    if (item.lowSample) {
      tier = 'low'
    } else if (item.lift >= 2.0) {
      tier = 'T0'
    } else if (item.lift >= 0.5) {
      tier = 'T1'
    } else if (item.lift >= -1.0) {
      tier = 'T2'
    } else {
      tier = 'T3'
    }

    return {
      augment: item.augment,
      rank: idx + 1,
      games: item.games,
      winRate: item.winRate,
      lift: item.lift,
      lowSample: item.lowSample,
      tier,
    }
  })
}

export function formatGames(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万场`
  return `${n.toLocaleString()}场`
}
