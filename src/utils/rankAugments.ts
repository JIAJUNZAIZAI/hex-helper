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

// ============================================================================
// Champion Kit Eligibility Profiles (prevents showing augments a hero CANNOT
// roll or has zero kit synergy with, e.g. 重量级打击手 on Lucian!)
// ============================================================================

/** Champions with permanent stacking passives/skills (叠角龙) */
const STACKER_IDS = new Set([
  '901', '45', '75', '235', '136', '203', '31', '412', '50', '200', '432', '14',
])

/** Champions with team heal/shield abilities (软辅奶盾海克斯) */
const TEAM_HEAL_SHIELD_IDS = new Set([
  '16', '37', '40', '43', '99', '117', '147', '235', '267', '350',
  '427', '497', '888', '902', '61', '25', '26', '44', '223', '89', '12',
  '201', '111', '412', '526', '79', '498',
])

/** Champions with pets / summons (仆从大师) */
const PET_SUMMON_IDS = new Set([
  '35', '74', '1', '83', '143', '90', '427', '950', '60', '268', '200', '57',
])

/** Champions with spin skills (旋转至胜) */
const SPIN_IDS = new Set([
  '86', '55', '62', '360', '122', '23', '6', '200', '33', '233', '876',
  '24', '157', '32', '154', '120', '141', '92', '58', '887', '799',
])

/** Champions with channel skills (别停止引导) */
const CHANNEL_IDS = new Set([
  '9', '90', '55', '161', '101', '202', '21', '236', '11', '20', '30',
  '3', '80', '14', '98', '19', '254', '555', '110', '154', '234', '28',
])

/** Champions with reliable hard CC (immobilize / ground / knockback) */
const NO_HARD_CC_IDS = new Set([
  '236', '21', '81', '145', '15', '29', '96', '11', '55', '238', '91',
  '121', '104', '119', '901', '221', '42', '429', '23', '2', '10',
  '8', '30', '17', '76', '36', '102', '131', '166', '895', '950',
])

/** Champions with dash / blink / stealth mobility skills */
const NO_DASH_IDS = new Set([
  '22', '21', '96', '110', '202', '15', '222', '523', '235', '119',
  '99', '63', '101', '161', '115', '134', '61', '45', '1', '30', '8',
  '13', '69', '90', '34', '112', '50', '74', '17', '25', '16', '37',
  '40', '267', '117', '147', '43', '26', '888', '902', '75', '31',
  '36', '82', '86', '122', '53', '27', '83', '106', '48', '143',
])

/** Ranged champions that have NO melee primary class */
const MELEE_SPECIALISTS = new Set([
  '157', '777', '11', '24', '64', '54', '75', '31', '875', '53', '55',
  '35', '266', '122', '86', '114', '39', '92', '58', '62', '234', '517',
  '41', '36', '14', '106', '516', '82', '19', '131', '91', '105', '245',
  '121', '107', '141', '78', '32', '33', '57', '154', '12', '201', '223',
  '5', '59', '254', '23', '38', '887', '164', '120', '79', '20', '2',
  '48', '102', '72', '27', '83', '77', '113', '56', '28', '421', '80',
  '246', '526', '895', '897', '950', '233', '799', '238', '84', '555',
  '111', '89', '131',
])

// ============================================================================
// Augment Eligibility Buckets
// ============================================================================

/** Pure HP / Tank / Frontline augments (Marksman & squishy pure Mages NEVER roll/take these) */
const TANK_HP_ONLY_AUGMENTS = new Set([
  '重量级打击手', // scales off max HP
  '溺水之赠礼',   // bonus HP -> lethality
  '坦克引擎',
  '钢化你心',
  '歌利亚巨人',
  '艾卡西亚的陷落',
  '升级：献祭',
  '高压锅',
  '装甲冲击',
  '泰坦的坚决',
  '蛋白粉奶昔',
  '坚不可破',
  '秘术卫士',
  '保持坚定',
  '超坚定风采',
  '生机迸发',
  '史莱姆时间',
  '孤勇者',
  '屹立不倒',
  '黎明使者的坚决',
  '星界躯体',
  '王冠之重',
  '会心防御',
  '不动如山',
  '豪猪',
])

/** Melee fighter/assassin augments (ranged ADCs/mages don't roll or use these) */
const MELEE_BRUISER_AUGMENTS = new Set([
  '终极九头蛇',
  '升级：贪欲九头蛇',
  '升级：焚天',
  '升级：死亡之舞',
  '小丑学院',
  '利刃华尔兹',
  '邦！',
  '将他们放倒倒倒',
])

/** Ranged-only augments (melee champs CANNOT roll these) */
const RANGED_ONLY_AUGMENTS = new Set([
  '亮出你的剑',
  '多重射击',
  '远射天资',
  '万用瞄准镜',
  '更万用的瞄准镜',
  '最万用的瞄准镜',
])

/** Team heal/shield support-only augments */
const ENCHANTER_ONLY_AUGMENTS = new Set([
  '风语者的祝福',
  '全心为你',
  '会心治疗',
  '天音爆',
  '音之屏障',
  '一起抱抱',
  '咒语裂变',
  '迷人蝴蝶',
  '我们的治疗',
  '急救用具',
  '拯救',
  '喂呜喂呜',
  '咏叹奏鸣',
  '激光治疗',
  '升级：米凯尔的祝福',
  '自然即是治愈',
  '活力焕发',
  '灵魂乐流',
])

/** Hard-CC (immobilize / ground / knockback) required augments */
const HARD_CC_ONLY_AUGMENTS = new Set([
  '巨像的勇气',
  '飞身踢',
  '扇巴掌',
  '残忍',
  '贪欲束缚',
  '连锁反应',
])

/** Dash / blink / stealth required augments */
const DASH_ONLY_AUGMENTS = new Set([
  '全凭身法',
  '大地苏醒',
  '暗影疾奔',
  '狂徒豪气',
  '虚空冲刺',
])

/** Mana required augments */
const MANA_ONLY_AUGMENTS = new Set([
  '溢流',
  '没法力，没问题',
  '由心及物',
  '蓝色屏障',
  '术士果汁盒',
  '翻倍时间',
])

/** Pure AP / Mage augments (exclude from pure AD / Crit / Lethality builds) */
const PURE_AP_AUGMENTS = new Set([
  '尤里卡',
  '沃格勒特的巫师帽',
  '巫师式思考',
  '巫妖大脑',
  '物理转魔法',
  '超凡邪恶',
  '超强大脑',
  '神射法师',
  '狂热者',
  '升级：风暴狂涌',
  '升级：冥火之拥',
  '升级：中娅',
  '不祥契约',
  '纯粹主义者 - 术师',
  '炼狱导管',
  '魔法飞弹',
  '双生火焰',
  '没法力，没问题',
])

/** Pure AD / Crit / On-Hit augments (exclude from pure AP / Tank / Support builds) */
const PURE_AD_ONHIT_AUGMENTS = new Set([
  '大力',
  '魔法转物理',
  '升级：收集者',
  '升级：无尽之刃',
  '关键暴击',
  '暴击律动',
  '三重射击',
  '大腕',
  '双刀流',
  '双发快射',
  '注魔',
  '台风',
  '战争交响乐',
  '踢踏舞',
  '灵巧',
  '点亮他们！',
  '远射天资',
  '多重射击',
  '快中求稳',
])

/** Pure On-Hit augments (exclude from non-on-hit pure crit/lethality casters like Lucian/Jhin/Cait) */
const ONHIT_SPECIALIST_AUGMENTS = new Set([
  '注魔',
  '双生火焰',
  '点亮他们！',
  '台风',
  '双发快射',
  '双刀流',
])

/** Explicit known champion anti-synergy traps */
const HERO_TRAPS: Record<string, Record<string, string>> = {
  '202': {
    双刀流: '降低单发伤害，烬慎选',
    战争交响乐: '收益偏低，不如暴击装',
  },
}

/**
 * Determine whether an augment is eligible & relevant for this champion + playstyle.
 * Returns `null` if eligible, or a reason string if ineligible (to filter out!).
 */
function getIneligibleReason(
  aug: AugmentInfo,
  champion: Champion,
  playstyle: PlaystyleGuide,
  isCorePick: boolean,
  isHeroHexTop: boolean
): string | null {
  // Never hide an augment explicitly listed in the active playstyle or proven in Hexdata top picks
  if (isCorePick || isHeroHexTop) return null

  const name = aug.name
  const isMelee = MELEE_SPECIALISTS.has(champion.id)
  const isRanged = !isMelee
  const hasMana = champion.partype === '法力'
  const isTankOrBruiser =
    champion.roles.includes('Tank') ||
    champion.roles.includes('Fighter') ||
    playstyle.badge === '坦克' ||
    playstyle.badge === '战士'
  const isMarksmanOrSquishyMage =
    !isTankOrBruiser &&
    (champion.roles.includes('Marksman') ||
      champion.roles.includes('Mage') ||
      champion.roles.includes('Assassin'))

  // 1. Hard kit gates (cannot roll or completely dead on this champion)
  if (!hasMana && MANA_ONLY_AUGMENTS.has(name)) return '无蓝条不生效'
  if (isMelee && RANGED_ONLY_AUGMENTS.has(name)) return '仅限远程英雄'
  if (isRanged && MELEE_BRUISER_AUGMENTS.has(name)) return '偏近战战士向'
  if (isMarksmanOrSquishyMage && TANK_HP_ONLY_AUGMENTS.has(name)) return '坦克/血量英雄专属'
  if (name === '叠角龙' && !STACKER_IDS.has(champion.id)) return '需永久叠层技能'
  if (name === '仆从大师' && !PET_SUMMON_IDS.has(champion.id)) return '需召唤物技能'
  if (name === '旋转至胜' && !SPIN_IDS.has(champion.id)) return '需旋转类技能'
  if (name === '别停止引导' && !CHANNEL_IDS.has(champion.id)) return '需引导类技能'
  if (HARD_CC_ONLY_AUGMENTS.has(name) && NO_HARD_CC_IDS.has(champion.id)) return '需硬控/定身技能'
  if (DASH_ONLY_AUGMENTS.has(name) && NO_DASH_IDS.has(champion.id)) return '需位移/冲刺技能'
  if (
    ENCHANTER_ONLY_AUGMENTS.has(name) &&
    playstyle.badge !== '辅助' &&
    !TEAM_HEAL_SHIELD_IDS.has(champion.id)
  ) {
    return '软辅奶盾专属'
  }
  if (name === '冰寒' && NO_HARD_CC_IDS.has(champion.id) && champion.id !== '21' && champion.id !== '29' && champion.id !== '96') {
    return '需强减速技能'
  }

  // 2. Playstyle-specific exclusion (keep each playstyle's list ultra clean & accurate!)
  const badge = playstyle.badge
  if (badge === '暴击' || badge === 'AD' || badge === '穿甲') {
    if (PURE_AP_AUGMENTS.has(name)) return 'AP 流派专属'
    // Don't recommend pure on-hit/magic-on-hit augments like 注魔 to non-on-hit AD/Crit builds
    if (ONHIT_SPECIALIST_AUGMENTS.has(name)) return '攻速特效流专属'
    // Don't recommend 魔法转物理 unless the hero actually builds AP/hybrid
    if (name === '魔法转物理' && champion.info.magic < 7) return '不堆法强收益低'
  } else if (badge === '特效') {
    if (PURE_AP_AUGMENTS.has(name) && name !== '神射法师' && name !== '狂热者') {
      return 'AP 法师向'
    }
  } else if (badge === 'AP') {
    if (PURE_AD_ONHIT_AUGMENTS.has(name)) return '物理/普攻流专属'
    if (name === '物理转魔法' && champion.info.attack < 6) return '不堆攻击力收益低'
  } else if (badge === '坦克') {
    if (PURE_AD_ONHIT_AUGMENTS.has(name)) return '脆皮输出向'
    if (PURE_AP_AUGMENTS.has(name)) return '纯法强向'
  } else if (badge === '辅助') {
    if (PURE_AD_ONHIT_AUGMENTS.has(name)) return '输出位专属'
    if (TANK_HP_ONLY_AUGMENTS.has(name) && !champion.roles.includes('Tank')) {
      return '前排坦克专属'
    }
  }

  return null
}

/**
 * Rank ONLY eligible & rollable active augments of a given rarity (Prismatic / Gold / Silver)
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
    champion.topAugments.filter((a) => a.games >= 100).map((a) => [a.name, a])
  )

  const badge = playstyle.badge
  const isAP = badge === 'AP'
  const isAD = badge === 'AD' || badge === '暴击' || badge === '穿甲'
  const isCrit = badge === '暴击'
  const isOnHit = badge === '特效'
  const isTank = badge === '坦克'
  const isFighter = badge === '战士'
  const isSupport = badge === '辅助'

  const scored: Array<{
    augment: AugmentInfo
    score: number
    reason: string
    forcedAvoid: boolean
    heroWinRate?: number
    heroGames?: number
  }> = []

  for (const aug of pool) {
    const cIdx = coreIndex.get(aug.name)
    const hexHit = hexByName.get(aug.name)
    const trapReason = HERO_TRAPS[champion.id]?.[aug.name]

    // Filter out augments this hero cannot roll or completely mismatches their kit/playstyle
    if (!trapReason) {
      const ineligible = getIneligibleReason(
        aug,
        champion,
        playstyle,
        cIdx !== undefined,
        Boolean(hexHit && hexHit.games >= 1000 && hexHit.winRate >= 52)
      )
      if (ineligible) continue
    }

    const desc = aug.desc || ''
    const tags = new Set(aug.tags || [])
    const globalScore = aug.globalScore ?? 50
    const globalWR = aug.globalWinRate ?? 50

    let score = globalScore * 0.48 + (globalWR - 45) * 1.1
    let reason = ''
    let forcedAvoid = false

    if (trapReason) {
      score = -100
      reason = trapReason
      forcedAvoid = true
    }

    // Core curated pick for this playstyle
    if (cIdx !== undefined && !forcedAvoid) {
      score += 50 - cIdx * 3.5
      reason = playstyle.kind === 'combo' ? '当前套路核心' : '流派核心推荐'
    }

    // Real Patch 16.23 Hexdata hero-specific performance boost
    if (hexHit && !forcedAvoid) {
      const heroBoost =
        hexHit.games >= 1000
          ? 28 + Math.max(0, hexHit.winRate - 50) * 1.1
          : 15 + Math.max(0, hexHit.winRate - 50) * 0.6
      score += heroBoost
      if (!reason) {
        reason = `实测 ${hexHit.winRate}% 胜率`
      }
    }

    // Playstyle synergy scoring
    if (!forcedAvoid) {
      const hasAPKw = /法术强度|魔法伤害|技能急速|终极技能|灼烧|施放技能/.test(desc)
      const hasADKw = /攻击力|物理伤害|穿甲|攻击速度|生命偷取/.test(desc)
      const hasCritKw = /暴击/.test(desc)
      const hasOnHitKw = /攻击特效|攻击速度|攻击距离/.test(desc)
      const hasTankKw = /生命值|护甲|魔法抗性|护盾|定身|体型|韧性/.test(desc)
      const hasHealShieldKw = /治疗|护盾|友军|队友/.test(desc)
      const hasHasteKw = /技能急速|冷却时间|终极技能/.test(desc)
      const hasMoveKw = /移动速度|冲刺|闪现/.test(desc)

      if (isAP) {
        if (hasAPKw || hasHasteKw) {
          score += 12
          if (!reason) reason = '契合法强/急速'
        }
      } else if (isCrit) {
        if (hasCritKw) {
          score += 15
          if (!reason) reason = '契合暴击流'
        } else if (hasADKw) {
          score += 11
          if (!reason) reason = '契合攻击输出'
        } else if (/攻击距离/.test(desc)) {
          score += 14
          if (!reason) reason = '加射程很好用'
        } else if (aug.name === '侵蚀' || aug.name === '渴血' || aug.name === '远射天资') {
          score += 12
          if (!reason) reason = '持续输出好用'
        }
        if (aug.name === '蓝色屏障') score -= 12
      } else if (isOnHit) {
        if (hasOnHitKw) {
          score += 15
          if (!reason) reason = '契合攻速特效'
        } else if (hasADKw || hasCritKw) {
          score += 8
          if (!reason) reason = '提升持续输出'
        }
      } else if (isAD) {
        if (hasADKw || hasHasteKw) {
          score += 12
          if (!reason) reason = '契合物理/技能'
        }
      } else if (isTank) {
        if (hasTankKw || tags.has('Resilience')) {
          score += 15
          if (!reason) reason = '契合前排坦度'
        }
      } else if (isSupport) {
        if (hasHealShieldKw || tags.has('Ally')) {
          score += 18
          if (!reason) reason = '契合奶盾辅助'
        } else if (hasHasteKw) {
          score += 10
          if (!reason) reason = '技能急速好用'
        }
      } else if (isFighter) {
        if (hasTankKw || hasADKw || /全能吸血|生命偷取/.test(desc)) {
          score += 12
          if (!reason) reason = '契合战士对拼'
        }
      }

      if (!reason) {
        if (hasMoveKw || tags.has('Speed')) reason = '移速/拉扯通用'
        else if (globalWR >= 52) reason = '全服高胜通用'
        else if (tags.has('Resilience')) reason = '保命容错备选'
        else if (tags.has('Utility')) reason = '功能型备选'
        else reason = '通用备选'
      }
    }

    scored.push({
      augment: aug,
      score,
      reason,
      forcedAvoid,
      heroWinRate: hexHit?.winRate,
      heroGames: hexHit?.games,
    })
  }

  scored.sort((a, b) => b.score - a.score)

  const total = scored.length
  return scored.map((item, idx) => {
    const rank = idx + 1
    let tier: AugmentTier = 'T2'
    if (item.forcedAvoid) {
      tier = 'avoid'
    } else if (rank <= Math.max(4, Math.round(total * 0.14)) || item.score >= 76) {
      tier = 'T0'
    } else if (rank <= Math.round(total * 0.42) || item.score >= 52) {
      tier = 'T1'
    } else if (rank <= Math.round(total * 0.78)) {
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
