import type { AugmentInfo, Champion, PlaystyleGuide, Rarity } from '../types'

export type AugmentTier = 'T0' | 'T1' | 'T2' | 'T3' | 'avoid'

export interface RankedAugment {
  augment: AugmentInfo
  rank: number
  score: number
  tier: AugmentTier
  reason: string
  heroWinRate?: number
  heroGames?: number
}

// Champions with permanent stacking passives/skills that benefit from 叠角龙
const STACKER_IDS = new Set([
  '901', // 斯莫德
  '45',  // 维迦
  '75',  // 内瑟斯
  '235', // 赛娜
  '136', // 龙王
  '203', // 千珏
  '31',  // 科加斯
  '412', // 锤石
  '50',  // 斯维因
  '200', // 卑尔维斯
  '432', // 巴德
  '518', // 妮蔻? no -> 888? no -> 266? no
])

// Champions with strong built-in team heal/shield kits
const ENCHANTER_SHIELD_IDS = new Set([
  '16', '37', '40', '43', '99', '117', '147', '235', '267', '350',
  '427', '497', '888', '902', '61', '25', '26', '44', '223',
])

const MANA_AUGMENTS = new Set(['溢流', '没法力，没问题', '由心及物', '术士果汁盒'])
const RANGE_CONVERT_AUGMENTS = new Set(['亮出你的剑'])
const ENCHANTER_AUGMENTS = new Set([
  '风语者的祝福',
  '全心为你',
  '会心治疗',
  '拯救',
  '喂呜喂呜',
  '咏叹奏鸣',
  '迷人蝴蝶',
  '急救用具',
  '音之屏障',
  '灵魂乐流',
  '活力焕发',
  '激光治疗',
  '升级：米凯尔的祝福',
  '一起抱抱',
  '我们的治疗',
  '自然即是治愈',
])

const HERO_TRAPS: Record<string, Record<string, string>> = {
  '202': {
    双刀流: '降低单发伤害，烬慎选',
    战争交响乐: '收益偏低',
  },
}

/**
 * Rank ALL active augments of a given rarity (Prismatic / Gold / Silver)
 * from highest priority (#1) to lowest for a specific champion + selected playstyle.
 */
export function rankAugmentsForPlaystyle(
  allAugments: AugmentInfo[],
  champion: Champion,
  playstyle: PlaystyleGuide,
  rarity: Rarity
): RankedAugment[] {
  const pool = allAugments.filter((a) => a.rarity === rarity)

  const coreList = playstyle.augments[rarity] || []
  const coreIndex = new Map<string, number>()
  coreList.forEach((name, idx) => coreIndex.set(name, idx))

  const hexByName = new Map(
    champion.topAugments.filter((a) => a.games >= 50).map((a) => [a.name, a])
  )

  const hasMana = champion.partype === '法力'
  const isRanged =
    champion.roles.includes('Marksman') ||
    champion.roles.includes('Mage') ||
    champion.roles.includes('Support')
  const isStacker = STACKER_IDS.has(champion.id)
  const isEnchanter =
    playstyle.badge === '辅助' ||
    ENCHANTER_SHIELD_IDS.has(champion.id) ||
    (champion.roles.includes('Support') && !champion.roles.includes('Tank'))

  const badge = playstyle.badge
  const isAP = badge === 'AP'
  const isAD = badge === 'AD' || badge === '暴击' || badge === '穿甲'
  const isCrit = badge === '暴击'
  const isOnHit = badge === '特效'
  const isTank = badge === '坦克'
  const isFighter = badge === '战士'
  const isSupport = badge === '辅助'

  const scored = pool.map((aug) => {
    const desc = aug.desc || ''
    const tags = new Set(aug.tags || [])
    const globalScore = aug.globalScore ?? 50
    const globalWR = aug.globalWinRate ?? 50

    // Base score anchored on real Patch 16.23 global strength (~20..55)
    let score = globalScore * 0.48 + (globalWR - 45) * 1.1
    let reason = ''
    let forcedAvoid = false

    // 1. Explicit champion trap check
    const trapReason = HERO_TRAPS[champion.id]?.[aug.name]
    if (trapReason) {
      score = -100
      reason = trapReason
      forcedAvoid = true
    }

    // 2. Hard mismatch penalties (mana / stacker / ranged-only / enchanter-only)
    if (!forcedAvoid) {
      if (!hasMana && MANA_AUGMENTS.has(aug.name)) {
        score -= 48
        reason = '无蓝条不推荐'
        forcedAvoid = true
      } else if (!isRanged && RANGE_CONVERT_AUGMENTS.has(aug.name)) {
        score -= 45
        reason = '近战收益极低'
        forcedAvoid = true
      } else if (aug.name === '叠角龙' && !isStacker) {
        score -= 35
        reason = '无永久叠层技能'
        forcedAvoid = true
      } else if (!isEnchanter && ENCHANTER_AUGMENTS.has(aug.name)) {
        score -= 26
        reason = '偏软辅奶盾向'
      }
    }

    // 3. Curated playstyle core pick boost (strongest playstyle-aware signal)
    const cIdx = coreIndex.get(aug.name)
    if (cIdx !== undefined && !forcedAvoid) {
      score += 48 - cIdx * 3.2
      reason = playstyle.kind === 'combo' ? '当前套路核心' : '流派核心推荐'
    }

    // 4. Real Patch 16.23 Hexdata hero-specific performance boost
    const hexHit = hexByName.get(aug.name)
    if (hexHit && !forcedAvoid) {
      // Only apply full boost if not contradicting a deliberately switched off-meta playstyle
      const heroBoost =
        hexHit.games >= 1000
          ? 28 + Math.max(0, hexHit.winRate - 50) * 1.1
          : 16 + Math.max(0, hexHit.winRate - 50) * 0.6
      score += heroBoost
      if (!reason) {
        reason = `实测 ${hexHit.winRate}% 胜率`
      }
    }

    // 5. Playstyle-specific synergy scoring from official Chinese descriptions & tags
    if (!forcedAvoid) {
      const hasAPKw = /法术强度|魔法伤害|技能急速|终极技能|灼烧|施放技能|法力/.test(desc)
      const hasADKw = /攻击力|物理伤害|穿甲|攻击速度|生命偷取/.test(desc)
      const hasCritKw = /暴击/.test(desc)
      const hasOnHitKw = /攻击特效|普攻|攻击速度|攻击距离/.test(desc)
      const hasTankKw = /生命值|护甲|魔法抗性|护盾|定身|体型|韧性|治疗|格挡/.test(desc)
      const hasHealShieldKw = /治疗|护盾|友军|队友/.test(desc)
      const hasHasteKw = /技能急速|冷却时间|终极技能/.test(desc)
      const hasMoveKw = /移动速度|冲刺|闪现/.test(desc)

      if (isAP) {
        if (hasAPKw || hasHasteKw) {
          score += 13
          if (!reason) reason = '契合法强/急速'
        }
        if (aug.name === '物理转魔法') score += 16
        if (aug.name === '魔法转物理') score -= 22
        if (hasADKw && !hasAPKw && !hasCritKw) score -= 12
        if (/攻击特效/.test(desc) && !/技能/.test(desc)) score -= 10
      } else if (isCrit) {
        if (hasCritKw) {
          score += 16
          if (!reason) reason = '契合暴击流'
        }
        if (hasADKw || hasOnHitKw) {
          score += 10
          if (!reason) reason = '契合普攻输出'
        }
        if (/攻击距离/.test(desc)) {
          score += 10
          if (!reason) reason = '加射程好用'
        }
        if (hasAPKw && !hasADKw && !hasCritKw && !hasHasteKw) score -= 14
      } else if (isOnHit) {
        if (hasOnHitKw) {
          score += 16
          if (!reason) reason = '契合攻速特效'
        }
        if (hasADKw || hasCritKw) {
          score += 8
          if (!reason) reason = '提升持续输出'
        }
        if (hasAPKw && !hasOnHitKw && !hasHasteKw) score -= 12
      } else if (isAD) {
        if (hasADKw || hasHasteKw) {
          score += 13
          if (!reason) reason = '契合物理/技能'
        }
        if (hasCritKw) score += 7
        if (aug.name === '魔法转物理') score += 16
        if (aug.name === '物理转魔法') score -= 22
        if (hasAPKw && !hasADKw && !hasHasteKw) score -= 14
      } else if (isTank) {
        if (hasTankKw || tags.has('Resilience')) {
          score += 16
          if (!reason) reason = '契合前排坦度'
        }
        if (hasCritKw || (hasADKw && !hasTankKw)) score -= 12
        if (/攻击距离/.test(desc)) score -= 10
      } else if (isSupport) {
        if (hasHealShieldKw || tags.has('Ally') || ENCHANTER_AUGMENTS.has(aug.name)) {
          score += 20
          if (!reason) reason = '契合奶盾辅助'
        }
        if (hasHasteKw) {
          score += 10
          if (!reason) reason = '技能急速好用'
        }
        if (hasADKw && !hasHasteKw && !hasHealShieldKw) score -= 14
      } else if (isFighter) {
        if (hasTankKw || hasADKw || /全能吸血|生命偷取/.test(desc)) {
          score += 12
          if (!reason) reason = '契合战士对拼'
        }
        if (hasHasteKw || hasMoveKw) score += 6
        if (/攻击距离/.test(desc) && !isRanged) score -= 10
      } else {
        // 黑科技 / hybrid
        if (hasADKw || hasAPKw || hasHasteKw) score += 9
      }

      // Universal solid utility/speed/general augments never rank too poorly
      if (tags.has('Speed') && hasMoveKw && !reason) {
        score += 4
        reason = '移速拉扯通用'
      } else if (tags.has('General') && !reason && globalWR >= 51) {
        reason = '全服通用强力'
      } else if (!reason) {
        if (globalWR >= 52.5) reason = '版本高胜通用'
        else if (tags.has('Resilience')) reason = '生存容错备选'
        else if (tags.has('Utility')) reason = '功能型备选'
        else reason = '常规备选'
      }
    }

    return {
      augment: aug,
      score,
      reason,
      forcedAvoid,
      heroWinRate: hexHit?.winRate,
      heroGames: hexHit?.games,
    }
  })

  scored.sort((a, b) => b.score - a.score)

  const total = scored.length
  return scored.map((item, idx) => {
    const rank = idx + 1
    let tier: AugmentTier = 'T2'
    if (item.forcedAvoid) {
      tier = 'avoid'
    } else if (rank <= Math.max(5, Math.round(total * 0.09)) || item.score >= 76) {
      tier = 'T0'
    } else if (rank <= Math.round(total * 0.28) || item.score >= 52) {
      tier = 'T1'
    } else if (rank <= Math.round(total * 0.68) && item.score >= 34) {
      tier = 'T2'
    } else {
      tier = 'T3'
    }

    return {
      augment: item.augment,
      rank,
      score: Math.round(item.score),
      tier,
      reason: item.reason,
      heroWinRate: item.heroWinRate,
      heroGames: item.heroGames,
    }
  })
}
