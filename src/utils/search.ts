import type { AugmentInfo, Champion } from '../types'

// Lightweight GB2312-boundary Chinese pinyin initial extractor
const BOUNDARIES: Array<[string, string]> = [
  ['a', '阿'], ['b', '芭'], ['c', '擦'], ['d', '搭'], ['e', '蛾'],
  ['f', '发'], ['g', '噶'], ['h', '哈'], ['j', '击'], ['k', '喀'],
  ['l', '垃'], ['m', '妈'], ['n', '拿'], ['o', '哦'], ['p', '啪'],
  ['q', '期'], ['r', '然'], ['s', '撒'], ['t', '塌'], ['w', '挖'],
  ['x', '昔'], ['y', '压'], ['z', '匝'],
]

const collator = new Intl.Collator('zh-Hans-CN-u-co-pinyin')

/** Normalize full-width ASCII (e.g. ＧＷ -> gw), trim, and lowercase */
export function normalizeQuery(raw: string): string {
  return raw
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, ' ')
    .trim()
    .toLowerCase()
}

export function getPinyinInitials(str: string): string {
  let out = ''
  for (const ch of str) {
    if (/[a-zA-Z0-9]/.test(ch)) {
      out += ch.toLowerCase()
      continue
    }
    if (!/[\u4e00-\u9fff]/.test(ch)) continue
    let letter = ''
    for (let i = BOUNDARIES.length - 1; i >= 0; i--) {
      if (collator.compare(ch, BOUNDARIES[i][1]) >= 0) {
        letter = BOUNDARIES[i][0]
        break
      }
    }
    out += letter
  }
  return out
}

export interface SearchableChampion {
  champion: Champion
  exactTerms: string[]
  haystack: string
  initials: string
}

export function buildChampionIndex(champions: Champion[]): SearchableChampion[] {
  return champions.map((champion) => {
    const terms = [champion.title, champion.name, champion.slug, ...champion.aliases]
      .filter(Boolean)
      .map((t) => normalizeQuery(t))
    const unique = Array.from(new Set(terms))
    const initials = unique.map((t) => getPinyinInitials(t)).join(' ')
    return {
      champion,
      exactTerms: unique,
      haystack: unique.join(' '),
      initials,
    }
  })
}

export function searchChampions(
  index: SearchableChampion[],
  rawQuery: string
): Champion[] {
  const q = normalizeQuery(rawQuery)
  if (!q) return index.map((i) => i.champion)

  const scored: Array<{ champion: Champion; score: number }> = []
  for (const item of index) {
    const { champion, exactTerms, haystack, initials } = item
    let score = 0
    if (exactTerms.includes(q)) {
      // Exact alias/name/abbreviation match (e.g. nq -> 女枪, gewen -> 格温, gw -> 格温)
      score = 100
    } else if (exactTerms.some((t) => t.startsWith(q))) {
      score = 80
    } else if (haystack.includes(q)) {
      score = 60
    } else if (initials.split(' ').some((ini) => ini === q)) {
      score = 55
    } else if (initials.includes(q)) {
      score = 40
    }
    if (score > 0) {
      scored.push({ champion, score })
    }
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.champion.pickRate - a.champion.pickRate ||
      b.champion.winRate - a.champion.winRate
  )
  return scored.map((s) => s.champion)
}

/**
 * Search augments with exact-name-first priority, then prefix, substring, pinyin initials, then description.
 */
export function searchAugments(
  augments: AugmentInfo[],
  rawQuery: string
): AugmentInfo[] {
  const q = normalizeQuery(rawQuery)
  if (!q) return augments

  const scored: Array<{ aug: AugmentInfo; score: number }> = []
  for (const aug of augments) {
    const name = normalizeQuery(aug.name)
    const ini = getPinyinInitials(aug.name)
    const desc = normalizeQuery(aug.desc)

    let score = 0
    if (name === q) score = 100
    else if (name.startsWith(q)) score = 85
    else if (name.includes(q)) score = 70
    else if (ini === q) score = 60
    else if (ini.includes(q)) score = 45
    else if (desc.includes(q)) score = 20

    if (score > 0) {
      scored.push({ aug, score })
    }
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      (b.aug.sampleWinRate ?? 0) - (a.aug.sampleWinRate ?? 0)
  )
  return scored.map((s) => s.aug)
}
