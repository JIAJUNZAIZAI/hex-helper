import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Star,
  Search,
  ExternalLink,
  Sparkles,
  Lightbulb,
  Flame,
  NotebookPen,
  X,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Crown,
  BarChart3,
  Plus,
  Check,
  Scale,
} from 'lucide-react'
import type {
  AugmentInfo,
  Champion,
  HeroAugmentStat,
  HeroAugmentTuple,
  ItemInfo,
  MayhemIndexDataset,
  PlaystyleBadge,
  Rarity,
} from '../types'
import {
  CURATED_DUAL_GUIDES,
  getChampionDisplayName,
} from '../data/playstyles'
import { searchAugments } from '../utils/search'
import { buildHeroAugmentStats, formatGames } from '../utils/rankAugments'

interface Props {
  champion: Champion
  dataset: MayhemIndexDataset
  heroAugmentTuples: HeroAugmentTuple[] | undefined
  heroAugmentsLoading: boolean
  isFavorite: boolean
  customNote: string
  onToggleFavorite: () => void
  onSaveNote: (note: string) => void
  onBack: () => void
  onInspectAugment: (aug: AugmentInfo) => void
}

const BADGE_STYLE: Record<PlaystyleBadge, string> = {
  AP: 'bg-violet-500/20 text-violet-200 border-violet-400/35',
  AD: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  暴击: 'bg-orange-500/20 text-orange-200 border-orange-400/35',
  特效: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35',
  穿甲: 'bg-red-500/20 text-red-200 border-red-400/35',
  坦克: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  战士: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  辅助: 'bg-teal-500/20 text-teal-200 border-teal-400/35',
  黑科技: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/35',
}

const RARITY_CFG: Record<
  Rarity,
  { label: string; dot: string; card: string; activeTab: string }
> = {
  prismatic: {
    label: '棱彩',
    dot: 'bg-fuchsia-400',
    card: 'prismatic-ring text-fuchsia-100',
    activeTab:
      'bg-gradient-to-r from-sky-400/90 via-fuchsia-400/90 to-pink-400/90 text-zinc-950 shadow-md shadow-fuchsia-500/20',
  },
  gold: {
    label: '黄金',
    dot: 'bg-amber-400',
    card: 'gold-ring text-amber-100',
    activeTab:
      'bg-gradient-to-r from-[#F4CA64] to-[#C89B3C] text-zinc-950 shadow-md shadow-amber-500/20',
  },
  silver: {
    label: '白银',
    dot: 'bg-zinc-300',
    card: 'silver-ring text-zinc-100',
    activeTab: 'bg-gradient-to-r from-zinc-200 to-slate-400 text-zinc-950 shadow-md',
  },
}

const TIER_BADGE: Record<HeroAugmentStat['tier'], { label: string; cls: string }> = {
  T0: {
    label: 'T0',
    cls: 'bg-gradient-to-r from-[#F4CA64] to-[#D97706] text-zinc-950 font-extrabold',
  },
  T1: {
    label: 'T1',
    cls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 font-bold',
  },
  T2: {
    label: 'T2',
    cls: 'bg-sky-500/15 text-sky-300 border border-sky-400/25 font-semibold',
  },
  T3: {
    label: 'T3',
    cls: 'bg-rose-500/15 text-rose-300 border border-rose-400/25 font-medium',
  },
  low: {
    label: '小样本',
    cls: 'bg-white/[0.06] text-zinc-400 font-medium',
  },
}

export function ChampionDetail({
  champion,
  dataset,
  heroAugmentTuples,
  heroAugmentsLoading,
  isFavorite,
  customNote,
  onToggleFavorite,
  onSaveNote,
  onBack,
  onInspectAugment,
}: Props) {
  const dualGuides = CURATED_DUAL_GUIDES[champion.id] || []
  const [buildView, setBuildView] = useState<'stats' | 'guides'>('stats')
  const [guideIdx, setGuideIdx] = useState(0)
  const [selectedRarity, setSelectedRarity] = useState<Rarity>('prismatic')
  const [rarityFilter, setRarityFilter] = useState('')
  const [showAllInRarity, setShowAllInRarity] = useState(false)
  const [pickQuery, setPickQuery] = useState('')
  const [compareIds, setCompareIds] = useState<number[]>([])
  const [editingNote, setEditingNote] = useState(false)
  const [noteDraft, setNoteDraft] = useState(customNote)

  const itemByName = useMemo(() => {
    const map = new Map<string, ItemInfo>()
    Object.values(dataset.items).forEach((it) => map.set(it.name, it))
    return map
  }, [dataset.items])

  const augmentByName = useMemo(() => {
    const map = new Map<string, AugmentInfo>()
    Object.values(dataset.augments).forEach((a) => map.set(a.name, a))
    return map
  }, [dataset.augments])

  const allAugmentList = useMemo(() => Object.values(dataset.augments), [dataset.augments])

  // Real China-server hero x augment stats grouped by rarity
  const statsByRarity = useMemo(() => {
    return {
      prismatic: buildHeroAugmentStats(heroAugmentTuples, dataset.augments, 'prismatic'),
      gold: buildHeroAugmentStats(heroAugmentTuples, dataset.augments, 'gold'),
      silver: buildHeroAugmentStats(heroAugmentTuples, dataset.augments, 'silver'),
    }
  }, [heroAugmentTuples, dataset.augments])

  const statByAugId = useMemo(() => {
    const map = new Map<number, HeroAugmentStat>()
    for (const r of ['prismatic', 'gold', 'silver'] as Rarity[]) {
      for (const s of statsByRarity[r]) {
        map.set(s.augment.id, s)
      }
    }
    return map
  }, [statsByRarity])

  const toggleCompare = (augId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(augId)) return prev.filter((id) => id !== augId)
      if (prev.length >= 3) return [...prev.slice(1), augId]
      return [...prev, augId]
    })
  }

  // Compare tray entries (sorted by real smoothed lift to highlight best pick!)
  const compareEntries = useMemo(() => {
    return compareIds
      .map((id) => {
        const aug = dataset.augments[String(id)]
        if (!aug) return null
        const stat = statByAugId.get(id) || null
        return { aug, stat }
      })
      .filter((x): x is { aug: AugmentInfo; stat: HeroAugmentStat | null } => Boolean(x))
  }, [compareIds, dataset.augments, statByAugId])

  const bestCompareId = useMemo(() => {
    const valid = compareEntries.filter((e) => e.stat !== null)
    if (valid.length < 2) return null
    const sorted = [...valid].sort((a, b) => {
      const aLow = a.stat!.lowSample ? 1 : 0
      const bLow = b.stat!.lowSample ? 1 : 0
      if (aLow !== bLow) return aLow - bLow
      return b.stat!.lift - a.stat!.lift
    })
    return sorted[0].aug.id
  }, [compareEntries])

  // Top 3-pick search: preserves exact-name-first order from searchAugments!
  const quickPickResults = useMemo(() => {
    if (!pickQuery.trim()) return []
    const matched = searchAugments(allAugmentList, pickQuery).slice(0, 8)
    return matched.map((aug) => ({
      aug,
      stat: statByAugId.get(aug.id) || null,
    }))
  }, [pickQuery, allAugmentList, statByAugId])

  // Active 彩 / 金 / 银 list with optional inline filter (preserves true rank #!)
  const activeRarityList = statsByRarity[selectedRarity]
  const displayedRarityList = useMemo(() => {
    if (!rarityFilter.trim()) {
      return showAllInRarity ? activeRarityList : activeRarityList.slice(0, 18)
    }
    const matchedIds = new Set(
      searchAugments(
        activeRarityList.map((r) => r.augment),
        rarityFilter
      ).map((a) => a.id)
    )
    return activeRarityList.filter((r) => matchedIds.has(r.augment.id))
  }, [activeRarityList, rarityFilter, showAllInRarity])

  const displayAlias = getChampionDisplayName(champion)

  return (
    <div className="app-bg min-h-screen pb-12">
      {/* Ambient Hero Splash Header */}
      <div className="relative overflow-hidden border-b border-white/[0.07]">
        <img
          src={champion.avatar}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-20 blur-2xl"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07080C]/60 via-[#07080C]/80 to-[#07080C]" />

        <div className="relative mx-auto max-w-lg px-4 pt-3.5 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/40 text-zinc-100 backdrop-blur-md active:scale-95"
              aria-label="返回"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-[#E6C57A]/45 shadow-lg shadow-black/50">
              <img
                src={champion.avatar}
                alt={champion.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-white">
                  {displayAlias}
                </h1>
                <span className="truncate text-xs text-zinc-400">{champion.name}</span>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    champion.tier === 'T1'
                      ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950'
                      : champion.tier === 'T2'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {champion.tier}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400 tabular-nums">
                <span>
                  基准胜率{' '}
                  <strong
                    className={
                      champion.winRate >= 52
                        ? 'text-emerald-400'
                        : champion.winRate >= 49
                        ? 'text-amber-300'
                        : 'text-zinc-200'
                    }
                  >
                    {champion.winRate.toFixed(1)}%
                  </strong>
                </span>
                <span className="text-zinc-500">· 第 {champion.rank} 名</span>
                <span className="text-zinc-500">· {formatGames(champion.games)}</span>
              </div>
            </div>

            <button
              onClick={onToggleFavorite}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${
                isFavorite
                  ? 'border-amber-400/50 bg-amber-400/20 text-amber-300'
                  : 'border-white/10 bg-black/40 text-zinc-400'
              }`}
              aria-label="收藏英雄"
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-300' : ''}`} />
            </button>
          </div>

          {/* Sticky 3-Pick Quick Search & PK Adder */}
          <div className="relative mt-3.5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={pickQuery}
              onChange={(e) => setPickQuery(e.target.value)}
              placeholder="搜眼前海克斯（中文/首字母），点右侧 + 加入三选一并排 PK"
              className="w-full rounded-2xl border border-white/[0.09] bg-black/45 py-2.5 pl-9 pr-8 text-xs text-zinc-100 placeholder-zinc-500 backdrop-blur-md focus:border-[#E6C57A]/60 focus:outline-none"
            />
            {pickQuery && (
              <button
                onClick={() => setPickQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
                aria-label="清空"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {quickPickResults.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {quickPickResults.map(({ aug, stat }) => {
                const rCfg = RARITY_CFG[aug.rarity]
                const inCompare = compareIds.includes(aug.id)
                return (
                  <div
                    key={aug.id}
                    className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#11141E]/95 p-2"
                  >
                    <button
                      onClick={() => onInspectAugment(aug)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <img
                        src={aug.icon}
                        alt={aug.name}
                        className={`h-8 w-8 shrink-0 rounded-lg p-0.5 ${rCfg.card}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-white">
                            {aug.name}
                          </span>
                          {stat ? (
                            <span className="shrink-0 rounded bg-white/[0.07] px-1.5 py-0.5 text-[10px] text-zinc-200 tabular-nums">
                              {rCfg.label} #{stat.rank}
                            </span>
                          ) : (
                            <span className="shrink-0 rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-zinc-500">
                              本英雄无统计记录
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] tabular-nums">
                          {stat ? (
                            <>
                              <span className="font-semibold text-zinc-200">
                                胜率 {stat.winRate.toFixed(1)}%
                              </span>
                              <span
                                className={
                                  stat.lift >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }
                              >
                                {stat.lift >= 0 ? '+' : ''}
                                {stat.lift.toFixed(1)}%
                              </span>
                              <span className="text-zinc-500">{formatGames(stat.games)}</span>
                            </>
                          ) : (
                            <span className="truncate text-zinc-500">
                              {aug.desc || '点击查看海克斯说明'}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => toggleCompare(aug.id)}
                      className={`flex h-7 shrink-0 items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold transition active:scale-95 ${
                        inCompare
                          ? 'border-[#E6C57A]/60 bg-[#E6C57A]/20 text-[#E6C57A]'
                          : 'border-white/10 bg-white/[0.05] text-zinc-300'
                      }`}
                    >
                      {inCompare ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      <span>PK</span>
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-4">
        {/* Side-by-Side 3-Pick PK Comparison Panel (appears when 1..3 augments pinned) */}
        {compareEntries.length > 0 && (
          <section className="rounded-3xl border border-[#E6C57A]/35 bg-gradient-to-b from-[#E6C57A]/[0.09] to-white/[0.02] p-3.5 shadow-lg shadow-black/40">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6C57A]">
                <Scale className="h-3.5 w-3.5" />
                <span>眼前三选一 PK 对比（{compareEntries.length}/3）</span>
              </div>
              <button
                onClick={() => setCompareIds([])}
                className="text-[11px] text-zinc-400 active:text-white"
              >
                清空
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {compareEntries.map(({ aug, stat }) => {
                const isBest = bestCompareId === aug.id
                const rCfg = RARITY_CFG[aug.rarity]
                return (
                  <div
                    key={aug.id}
                    className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center ${
                      isBest
                        ? 'border-[#E6C57A]/65 bg-[#E6C57A]/[0.12]'
                        : 'border-white/[0.08] bg-black/40'
                    }`}
                  >
                    <button
                      onClick={() => toggleCompare(aug.id)}
                      className="absolute top-1.5 right-1.5 rounded-full bg-white/10 p-0.5 text-zinc-400"
                      aria-label="移出对比"
                    >
                      <X className="h-3 w-3" />
                    </button>

                    {isBest && (
                      <span className="mb-1 flex items-center gap-0.5 rounded-full bg-[#E6C57A] px-1.5 py-0.5 text-[9px] font-extrabold text-zinc-950">
                        <Crown className="h-2.5 w-2.5" />
                        首选
                      </span>
                    )}

                    <button
                      onClick={() => onInspectAugment(aug)}
                      className={`h-10 w-10 rounded-xl p-1 ${rCfg.card}`}
                    >
                      {aug.icon && (
                        <img
                          src={aug.icon}
                          alt={aug.name}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </button>

                    <div className="mt-1.5 line-clamp-1 w-full text-xs font-bold text-white">
                      {aug.name}
                    </div>

                    {stat ? (
                      <div className="mt-1 space-y-0.5 tabular-nums">
                        <div className="text-sm font-extrabold text-white">
                          {stat.winRate.toFixed(1)}%
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            stat.lift >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {stat.lift >= 0 ? '+' : ''}
                          {stat.lift.toFixed(1)}%
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {rCfg.label} #{stat.rank} · {formatGames(stat.games)}
                        </div>
                        {stat.lowSample && (
                          <div className="text-[9px] text-amber-300">小样本慎参考</div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 text-[10px] text-zinc-500">本英雄无统计记录</div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Section 1: Authoritative Real Core Builds (ALL 173 Heroes!) + Optional Dual Guides */}
        <section className="space-y-3">
          {dualGuides.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-1">
              <button
                onClick={() => setBuildView('stats')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                  buildView === 'stats'
                    ? 'bg-emerald-400 text-zinc-950 shadow-md shadow-emerald-500/20'
                    : 'text-zinc-400'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>国服实测出装</span>
              </button>
              <button
                onClick={() => setBuildView('guides')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                  buildView === 'guides'
                    ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-md shadow-amber-500/15'
                    : 'text-zinc-400'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>多流派变阵思路</span>
              </button>
            </div>
          )}

          {buildView === 'stats' || dualGuides.length === 0 ? (
            <div className="glass-card space-y-4 rounded-3xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4 text-emerald-400" />
                  <h2 className="text-sm font-bold text-white">国服实测核心三件套</h2>
                </div>
                <span className="text-[10px] text-zinc-500">已排除海克斯任务装干扰</span>
              </div>

              {/* Real Top 3 Core 3-Item Routes */}
              <div className="space-y-2.5">
                {champion.coreBuilds.map((route, rIdx) => (
                  <div
                    key={rIdx}
                    className="rounded-2xl border border-white/[0.07] bg-black/35 p-3"
                  >
                    <div className="mb-2.5 flex items-center justify-between text-xs tabular-nums">
                      <span className="font-semibold text-zinc-200">
                        {rIdx === 0 ? '👑 推荐路线 1' : `备选路线 ${rIdx + 1}`}
                        {route.estimated && (
                          <span className="ml-1.5 text-[10px] font-normal text-zinc-500">
                            (外部估算)
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold ${
                            route.winRate >= champion.winRate
                              ? 'text-emerald-400'
                              : 'text-amber-300'
                          }`}
                        >
                          胜率 {route.winRate.toFixed(1)}%
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          选取 {route.pickRate.toFixed(1)}% · {formatGames(route.games)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      {route.items.map((iid, idx) => {
                        const info = dataset.items[String(iid)]
                        return (
                          <div key={`${iid}-${idx}`} className="flex flex-1 items-center gap-1.5">
                            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1.5">
                              {info?.icon && (
                                <img
                                  src={info.icon}
                                  alt={info.name}
                                  className="h-9 w-9 shrink-0 rounded-lg border border-white/10 object-cover"
                                  loading="lazy"
                                />
                              )}
                              <span className="line-clamp-2 text-[11px] font-medium leading-tight text-zinc-200">
                                {(info?.name || String(iid)).replace(/灭世者的/, '')}
                              </span>
                            </div>
                            {idx < route.items.length - 1 && (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Strictly Separated Boots Choice (NEVER double boots!) */}
              {champion.topBoots.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">常用鞋子（二选一）</span>
                    <span className="text-[10px] text-zinc-500">按对局持有场次排序</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {champion.topBoots.map((b) => {
                      const info = dataset.items[String(b.id)]
                      return (
                        <div
                          key={b.id}
                          className="flex items-center gap-2.5 rounded-2xl border border-white/[0.06] bg-black/35 px-2.5 py-2"
                        >
                          {info?.icon && (
                            <img
                              src={info.icon}
                              alt={info.name}
                              className="h-8 w-8 shrink-0 rounded-lg border border-white/10"
                              loading="lazy"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold text-zinc-100">
                              {info?.name || b.id}
                            </div>
                            <div className="text-[10px] text-zinc-400 tabular-nums">
                              <span className="font-semibold text-emerald-400">
                                {b.winRate.toFixed(1)}%
                              </span>{' '}
                              · {formatGames(b.games)}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* High-Winrate Situational Legendary Items (4th~6th slots) */}
              {champion.topItems.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">常用高胜后续成装（第 4~6 件参考）</span>
                    <span className="text-[10px] text-zinc-500">非购买顺序</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {champion.topItems.map((it) => {
                      const info = dataset.items[String(it.id)]
                      return (
                        <div
                          key={it.id}
                          className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/[0.06] bg-black/35 px-2.5 py-1.5"
                        >
                          {info?.icon && (
                            <img
                              src={info.icon}
                              alt={info.name}
                              className="h-7 w-7 rounded-lg border border-white/10"
                              loading="lazy"
                            />
                          )}
                          <div>
                            <div className="text-[11px] font-medium text-zinc-200">
                              {(info?.name || String(it.id)).replace(/灭世者的/, '')}
                            </div>
                            <div className="text-[10px] tabular-nums">
                              <span className="font-semibold text-emerald-400">
                                {it.winRate.toFixed(1)}%
                              </span>{' '}
                              <span className="text-zinc-500">{formatGames(it.games)}</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Optional Curated Multi-Build Editorial Guides (Clearly labeled!) */
            <div className="glass-card space-y-4 rounded-3xl p-4">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {dualGuides.map((g, idx) => {
                  const active = idx === guideIdx
                  return (
                    <button
                      key={g.id}
                      onClick={() => setGuideIdx(idx)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#E6C57A]/60 bg-[#E6C57A]/20 text-[#E6C57A]'
                          : 'border-white/[0.08] bg-black/30 text-zinc-400'
                      }`}
                    >
                      <span
                        className={`rounded border px-1 py-0.5 text-[9px] ${BADGE_STYLE[g.badge]}`}
                      >
                        {g.badge}
                      </span>
                      <span>{g.label.replace(/（.*?）/g, '')}</span>
                    </button>
                  )
                })}
              </div>

              {(() => {
                const g = dualGuides[guideIdx] || dualGuides[0]
                return (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{g.label}</h3>
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-zinc-400">
                        人工流派笔记
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#E6C57A]/20 bg-[#E6C57A]/[0.06] px-3 py-2.5 text-xs leading-relaxed text-zinc-200">
                      <span className="font-semibold text-[#E6C57A]">变阵时机：</span>
                      {g.whenToPick}
                      {g.skillOrder && (
                        <div className="mt-1 text-[11px] text-zinc-300">
                          加点参考：{g.skillOrder}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-semibold text-zinc-300">流派核心装备</div>
                      <div className="flex flex-wrap gap-2">
                        {g.items.map((name) => {
                          const info = itemByName.get(name)
                          return (
                            <div
                              key={name}
                              className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-black/35 px-2 py-1.5 text-xs text-zinc-200"
                            >
                              {info?.icon && (
                                <img
                                  src={info.icon}
                                  alt={name}
                                  className="h-6 w-6 rounded-md border border-white/10"
                                />
                              )}
                              <span>{name.replace(/灭世者的/, '')}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-semibold text-zinc-300">
                        流派联动海克斯（点击查详情）
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {g.keyAugments.map((name) => {
                          const aug = augmentByName.get(name)
                          const stat = aug ? statByAugId.get(aug.id) : null
                          return (
                            <button
                              key={name}
                              onClick={() => aug && onInspectAugment(aug)}
                              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium active:scale-95 ${
                                aug ? RARITY_CFG[aug.rarity].card : 'glass-card text-zinc-200'
                              }`}
                            >
                              {aug?.icon && (
                                <img
                                  src={aug.icon}
                                  alt={name}
                                  className="h-4 w-4 object-contain"
                                />
                              )}
                              <span>{name}</span>
                              {stat && (
                                <span className="text-[10px] font-bold text-emerald-300 tabular-nums">
                                  {stat.winRate.toFixed(1)}%
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-xs leading-relaxed text-zinc-300">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C57A]" />
                      <span>{g.tip}</span>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
        </section>

        {/* Section 2: REAL China-Server Hero x Augment Priority Ranking (棱彩 | 黄金 | 白银) */}
        <section className="glass-card space-y-3 rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#E6C57A]" />
              <h2 className="text-sm font-bold text-white">国服实测海克斯排行</h2>
            </div>
            <span className="text-[10px] text-zinc-400">仅列本英雄真实样本 · 按胜率差排序</span>
          </div>

          {/* 彩 / 金 / 银 Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.07] bg-black/40 p-1">
            {(['prismatic', 'gold', 'silver'] as Rarity[]).map((r) => {
              const cfg = RARITY_CFG[r]
              const active = selectedRarity === r
              const count = statsByRarity[r].length
              return (
                <button
                  key={r}
                  onClick={() => {
                    setSelectedRarity(r)
                    setRarityFilter('')
                    setShowAllInRarity(false)
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition active:scale-95 ${
                    active ? cfg.activeTab : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {!active && <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />}
                  <span>{cfg.label}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      active ? 'opacity-75' : 'text-zinc-500'
                    }`}
                  >
                    {heroAugmentsLoading ? '…' : count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Quick filter inside this rarity */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value)}
              placeholder={`在${displayAlias}真实出现的 ${activeRarityList.length} 个${RARITY_CFG[selectedRarity].label}海克斯里快筛...`}
              className="w-full rounded-xl border border-white/[0.07] bg-black/35 py-2 pl-8 pr-8 text-xs text-zinc-100 placeholder-zinc-500 focus:border-[#E6C57A]/50 focus:outline-none"
            />
            {rarityFilter && (
              <button
                onClick={() => setRarityFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
                aria-label="清空"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {heroAugmentsLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-zinc-400">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#E6C57A] border-t-transparent" />
              <span>正在加载国服 3,586 万场海克斯实测数据...</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {displayedRarityList.map((item) => {
                const rCfg = RARITY_CFG[item.augment.rarity]
                const tCfg = TIER_BADGE[item.tier]
                const inCompare = compareIds.includes(item.augment.id)
                return (
                  <div
                    key={item.augment.id}
                    className={`relative flex items-center gap-2 overflow-hidden rounded-2xl border py-2 pl-2.5 pr-2 transition ${
                      item.tier === 'T0'
                        ? 'border-[#E6C57A]/25 bg-[#E6C57A]/[0.05]'
                        : item.tier === 'low'
                        ? 'border-white/[0.04] bg-black/25 opacity-75'
                        : 'border-white/[0.05] bg-black/30'
                    }`}
                  >
                    <button
                      onClick={() => onInspectAugment(item.augment)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={`w-6 shrink-0 text-center text-xs font-bold tabular-nums ${
                          item.rank <= 3 && !item.lowSample
                            ? 'text-[#E6C57A]'
                            : 'text-zinc-500'
                        }`}
                      >
                        #{item.rank}
                      </span>

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-0.5 ${rCfg.card}`}
                      >
                        {item.augment.icon && (
                          <img
                            src={item.augment.icon}
                            alt={item.augment.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] leading-none ${tCfg.cls}`}
                          >
                            {tCfg.label}
                          </span>
                          <span className="truncate text-[13px] font-semibold text-zinc-100">
                            {item.augment.name}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-zinc-400 tabular-nums">
                          <span>{formatGames(item.games)}</span>
                          <span
                            className={
                              item.lift >= 0 ? 'font-semibold text-emerald-400' : 'text-rose-400'
                            }
                          >
                            相对基准 {item.lift >= 0 ? '+' : ''}
                            {item.lift.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right tabular-nums">
                        <div
                          className={`text-xs font-bold ${
                            item.lowSample
                              ? 'text-zinc-400'
                              : item.lift >= 1.5
                              ? 'text-emerald-400'
                              : item.lift >= 0
                              ? 'text-amber-300'
                              : 'text-zinc-400'
                          }`}
                        >
                          {item.winRate.toFixed(1)}%
                        </div>
                        <div className="text-[9px] text-zinc-500">本英雄胜率</div>
                      </div>
                    </button>

                    <button
                      onClick={() => toggleCompare(item.augment.id)}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
                        inCompare
                          ? 'border-[#E6C57A]/60 bg-[#E6C57A]/20 text-[#E6C57A]'
                          : 'border-white/[0.08] bg-white/[0.04] text-zinc-400'
                      }`}
                      title="加入三选一 PK 对比"
                      aria-label={`对比 ${item.augment.name}`}
                    >
                      {inCompare ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                )
              })}

              {displayedRarityList.length === 0 && (
                <div className="py-6 text-center text-xs text-zinc-500">
                  {rarityFilter
                    ? `未在该英雄的${RARITY_CFG[selectedRarity].label}实测记录中找到“${rarityFilter}”`
                    : '暂无该品阶统计记录'}
                </div>
              )}
            </div>
          )}

          {!rarityFilter.trim() && activeRarityList.length > 18 && (
            <button
              onClick={() => setShowAllInRarity((prev) => !prev)}
              className="flex w-full items-center justify-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.03] py-2.5 text-xs font-medium text-zinc-300 active:bg-white/[0.07]"
            >
              {showAllInRarity ? (
                <>
                  <ChevronUp className="h-4 w-4 text-zinc-400" />
                  <span>收起列表（保留前 18 项）</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 text-[#E6C57A]" />
                  <span>
                    展开全部 {activeRarityList.length} 个实测{RARITY_CFG[selectedRarity].label}海克斯
                  </span>
                </>
              )}
            </button>
          )}
        </section>

        {/* Compact Local Note */}
        <section className="glass-card rounded-3xl p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <NotebookPen className="h-3.5 w-3.5 text-sky-400" />
              <span>私藏笔记（仅存本机）</span>
            </div>
            {!editingNote && (
              <button
                onClick={() => {
                  setNoteDraft(customNote)
                  setEditingNote(true)
                }}
                className="text-xs font-medium text-[#E6C57A]"
              >
                {customNote ? '修改' : '+ 记一句'}
              </button>
            )}
          </div>

          {editingNote ? (
            <div className="mt-2.5 space-y-2">
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="例如：刷到大法师直接躲泉水无限R..."
                className="w-full rounded-2xl border border-white/10 bg-black/45 p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#E6C57A]/60 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditingNote(false)}
                  className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-400"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    onSaveNote(noteDraft.trim())
                    setEditingNote(false)
                  }}
                  className="rounded-xl bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] px-3.5 py-1.5 text-xs font-bold text-zinc-950"
                >
                  保存
                </button>
              </div>
            </div>
          ) : customNote ? (
            <p className="mt-2 whitespace-pre-line text-xs text-zinc-300">{customNote}</p>
          ) : null}
        </section>

        {/* External Links & Transparent CC BY-NC 4.0 Attribution */}
        <section className="space-y-2.5 rounded-3xl border border-white/[0.06] bg-white/[0.02] p-3.5">
          <div className="grid grid-cols-3 gap-2">
            <a
              href={champion.aramhexUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 py-2 text-xs font-semibold text-emerald-300 active:scale-95"
            >
              <span>AramHex</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={champion.hexdataUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 rounded-2xl border border-[#E6C57A]/25 bg-[#E6C57A]/10 py-2 text-xs font-semibold text-[#E6C57A] active:scale-95"
            >
              <span>Hexdata</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={champion.opggUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 rounded-2xl border border-sky-400/25 bg-sky-500/10 py-2 text-xs font-semibold text-sky-300 active:scale-95"
            >
              <span>OP.GG</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="text-center text-[10px] leading-relaxed text-zinc-500">
            统计来源：{dataset.meta.sourceName}（{dataset.meta.license}）· Patch{' '}
            {dataset.meta.patch} {dataset.meta.modeLabel} ·{' '}
            {(dataset.meta.validMatches / 10000).toFixed(0)} 万场有效对局（截至{' '}
            {dataset.meta.snapshotAt.slice(0, 10)}）
          </p>
        </section>
      </main>
    </div>
  )
}
