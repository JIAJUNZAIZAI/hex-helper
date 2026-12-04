import type {
  AugmentInfo,
  HeroAugmentStat,
  HeroAugmentTuple,
  Rarity,
} from '../types'

/**
 * Convert real China-server hero x augment records (pre-sorted by Bayesian-smoothed lift, k=300)
 * into clean display entries grouped by rarity.
 *
 * ZERO guessed eligibility hiding: every augment that actually appeared on this hero in
 * 35.86M China-server matches is included honestly with its real win rate, lift vs baseline,
 * and sample size!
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

  // Tuples are already sorted by Bayesian-smoothed lift descending, then games descending.
  // Keep reliable samples first when lifts tie; small samples clearly badged 'low'.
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
