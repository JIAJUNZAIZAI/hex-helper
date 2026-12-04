import type { AugmentInfo, Champion } from '../types'

// Lightweight GB2312-boundary Chinese pinyin initial extractor (no external library needed!)
const BOUNDARIES: Array<[string, string]> = [
  ['a', '阿'], ['b', '芭'], ['c', '擦'], ['d', '搭'], ['e', '蛾'],
  ['f', '发'], ['g', '噶'], ['h', '哈'], ['j', '击'], ['k', '喀'],
  ['l', '垃'], ['m', '妈'], ['n', '拿'], ['o', '哦'], ['p', '啪'],
  ['q', '期'], ['r', '然'], ['s', '撒'], ['t', '塌'], ['w', '挖'],
  ['x', '昔'], ['y', '压'], ['z', '匝'],
]

const collator = new Intl.Collator('zh-Hans-CN-u-co-pinyin')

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
  haystack: string
  initials: string
}

export function buildChampionIndex(champions: Champion[]): SearchableChampion[] {
  return champions.map((champion) => {
    const terms = [champion.name, champion.title, champion.slug, ...champion.aliases]
    const haystack = terms.join(' ').toLowerCase()
    const initials = terms.map((t) => getPinyinInitials(t)).join(' ')
    return { champion, haystack, initials }
  })
}

export function searchChampions(
  index: SearchableChampion[],
  query: string
): Champion[] {
  const q = query.trim().toLowerCase()
  if (!q) return index.map((i) => i.champion)

  const scored: Array<{ champion: Champion; score: number }> = []
  for (const item of index) {
    const { champion, haystack, initials } = item
    let score = 0
    if (
      champion.title.toLowerCase() === q ||
      champion.name.toLowerCase() === q ||
      champion.aliases.some((a) => a.toLowerCase() === q)
    ) {
      score = 100
    } else if (
      champion.title.toLowerCase().startsWith(q) ||
      champion.aliases.some((a) => a.toLowerCase().startsWith(q)) ||
      champion.slug.toLowerCase().startsWith(q)
    ) {
      score = 80
    } else if (haystack.includes(q)) {
      score = 60
    } else if (initials.includes(q)) {
      score = 40
    }
    if (score > 0) {
      scored.push({ champion, score })
    }
  }

  scored.sort((a, b) => b.score - a.score || (b.champion.winRate || 0) - (a.champion.winRate || 0))
  return scored.map((s) => s.champion)
}

export function searchAugments(
  augments: AugmentInfo[],
  query: string
): AugmentInfo[] {
  const q = query.trim().toLowerCase()
  if (!q) return augments
  return augments.filter((a) => {
    const name = a.name.toLowerCase()
    if (name.includes(q)) return true
    if (getPinyinInitials(a.name).includes(q)) return true
    if (a.desc.toLowerCase().includes(q)) return true
    return false
  })
}
