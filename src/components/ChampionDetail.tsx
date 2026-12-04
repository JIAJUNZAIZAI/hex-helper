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
  TrendingUp,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import type {
  AugmentInfo,
  Champion,
  ItemInfo,
  MayhemDataset,
  PlaystyleBadge,
  Rarity,
} from '../types'
import {
  getChampionDisplayName,
  getPlaystylesForChampion,
} from '../data/playstyles'
import { searchAugments } from '../utils/search'
import {
  rankAugmentsForPlaystyle,
  type AugmentTier,
  type RankedAugment,
} from '../utils/rankAugments'

interface Props {
  champion: Champion
  dataset: MayhemDataset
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
  { short: string; label: string; dot: string; card: string; activeTab: string; bar: string }
> = {
  prismatic: {
    short: '彩',
    label: '棱彩',
    dot: 'bg-fuchsia-400',
    card: 'prismatic-ring text-fuchsia-100',
    activeTab:
      'bg-gradient-to-r from-sky-400/90 via-fuchsia-400/90 to-pink-400/90 text-zinc-950 shadow-md shadow-fuchsia-500/20',
    bar: 'prismatic-bar',
  },
  gold: {
    short: '金',
    label: '黄金',
    dot: 'bg-amber-400',
    card: 'gold-ring text-amber-100',
    activeTab:
      'bg-gradient-to-r from-[#F4CA64] to-[#C89B3C] text-zinc-950 shadow-md shadow-amber-500/20',
    bar: 'gold-bar',
  },
  silver: {
    short: '银',
    label: '白银',
    dot: 'bg-zinc-300',
    card: 'silver-ring text-zinc-100',
    activeTab: 'bg-gradient-to-r from-zinc-200 to-slate-400 text-zinc-950 shadow-md',
    bar: 'silver-bar',
  },
}

const TIER_BADGE: Record<AugmentTier, { label: string; cls: string }> = {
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
    cls: 'bg-white/[0.06] text-zinc-400 font-medium',
  },
  avoid: {
    label: '避坑',
    cls: 'bg-rose-500/20 text-rose-300 border border-rose-400/35 font-bold',
  },
}

export function ChampionDetail({
  champion,
  dataset,
  isFavorite,
  customNote,
  onToggleFavorite,
  onSaveNote,
  onBack,
  onInspectAugment,
}: Props) {
  const playstyles = useMemo(
    () => getPlaystylesForChampion(champion, dataset),
    [champion, dataset]
  )
  const [activeIdx, setActiveIdx] = useState(0)
  const [selectedRarity, setSelectedRarity] = useState<Rarity>('prismatic')
  const [rarityFilter, setRarityFilter] = useState('')
  const [showAllInRarity, setShowAllInRarity] = useState(false)
  const [pickQuery, setPickQuery] = useState('')
  const [editingNote, setEditingNote] = useState(false)
  const [noteDraft, setNoteDraft] = useState(customNote)

  const activeStyle = playstyles[activeIdx] || playstyles[0]

  const itemByName = useMemo(() => {
    const map = new Map<string, ItemInfo>()
    Object.values(dataset.items).forEach((it) => map.set(it.name, it))
    return map
  }, [dataset.items])

  const allAugmentList = useMemo(() => Object.values(dataset.augments), [dataset.augments])

  // Compute full priority rankings for ALL 3 rarities for the active playstyle!
  const rankedByRarity = useMemo(() => {
    return {
      prismatic: rankAugmentsForPlaystyle(allAugmentList, champion, activeStyle, 'prismatic'),
      gold: rankAugmentsForPlaystyle(allAugmentList, champion, activeStyle, 'gold'),
      silver: rankAugmentsForPlaystyle(allAugmentList, champion, activeStyle, 'silver'),
    }
  }, [allAugmentList, champion, activeStyle])

  // Fast map from augment id -> RankedAugment for top 3-pick search bar
  const rankedById = useMemo(() => {
    const map = new Map<number, RankedAugment>()
    for (const r of ['prismatic', 'gold', 'silver'] as Rarity[]) {
      for (const entry of rankedByRarity[r]) {
        map.set(entry.augment.id, entry)
      }
    }
    return map
  }, [rankedByRarity])

  // Top sticky 3-pick quick search (across all rarities, showing rank or mismatch note)
  const quickPickResults = useMemo(() => {
    if (!pickQuery.trim()) return []
    const matched = searchAugments(allAugmentList, pickQuery)
    return matched
      .map((aug): RankedAugment => {
        const hit = rankedById.get(aug.id)
        if (hit) return hit
        return {
          augment: aug,
          rank: 99,
          score: -50,
          tier: 'avoid',
          reason: '不适配当前英雄/流派（或不可刷出）',
        }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
  }, [pickQuery, allAugmentList, rankedById])

  // Filtered list inside the active 彩 / 金 / 银 tab (preserves original priority rank #!)
  const activeRarityList = rankedByRarity[selectedRarity]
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

  const reliableHexItems = champion.topItems.filter((it) => it.games >= 200)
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
                alt={champion.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-white">
                  {displayAlias}
                </h1>
                <span className="truncate text-xs text-zinc-400">{champion.name}</span>
                {champion.tier && (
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
                )}
              </div>

              <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                {champion.winRate !== null && (
                  <span>
                    胜率{' '}
                    <strong
                      className={
                        champion.winRate >= 52
                          ? 'text-emerald-400'
                          : champion.winRate >= 49
                          ? 'text-amber-300'
                          : 'text-zinc-200'
                      }
                    >
                      {champion.winRate}%
                    </strong>
                  </span>
                )}
                {champion.games && (
                  <span className="text-zinc-500">
                    · {(champion.games / 10000).toFixed(0)}万场
                  </span>
                )}
                <span className="text-zinc-500">· Patch {dataset.meta.patch}</span>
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

          {/* In-Hero Quick 3-Pick Search */}
          <div className="relative mt-3.5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={pickQuery}
              onChange={(e) => setPickQuery(e.target.value)}
              placeholder="三选一秒查：输海克斯名或首字母，直出本英雄排名"
              className="w-full rounded-2xl border border-white/[0.09] bg-black/45 py-2.5 pl-9 pr-8 text-xs text-zinc-100 placeholder-zinc-500 backdrop-blur-md focus:border-[#E6C57A]/60 focus:outline-none"
            />
            {pickQuery && (
              <button
                onClick={() => setPickQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {quickPickResults.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {quickPickResults.map((item) => {
                const rCfg = RARITY_CFG[item.augment.rarity]
                const tCfg = TIER_BADGE[item.tier]
                return (
                  <button
                    key={item.augment.id}
                    onClick={() => onInspectAugment(item.augment)}
                    className="flex w-full items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#11141E]/95 p-2 text-left active:bg-white/[0.08]"
                  >
                    <img
                      src={item.augment.icon}
                      alt={item.augment.name}
                      className={`h-8 w-8 shrink-0 rounded-lg p-0.5 ${rCfg.card}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${tCfg.cls}`}>
                          {tCfg.label}
                        </span>
                        <span className="truncate text-xs font-semibold text-white">
                          {item.augment.name}
                        </span>
                        <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-300 tabular-nums">
                          {item.rank <= 90 ? `${rCfg.label} #${item.rank}` : `${rCfg.label} · 跳过`}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                        {item.reason} · {item.augment.desc || '点击查看详情'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-4">
        {/* Playstyle Switcher: Safe Standard vs Augment Combos */}
        <section>
          {playstyles.length > 1 && (
            <div className="mb-3 flex gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.03] p-1 no-scrollbar">
              {playstyles.map((ps, idx) => {
                const active = idx === activeIdx
                const isStd = ps.kind === 'standard'
                return (
                  <button
                    key={ps.id}
                    onClick={() => setActiveIdx(idx)}
                    className={`flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                      playstyles.length === 2 ? 'flex-1' : ''
                    } ${
                      active
                        ? isStd
                          ? 'bg-emerald-400 text-zinc-950 shadow-md shadow-emerald-500/20'
                          : 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-md shadow-amber-500/15'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-black/20 text-zinc-950'
                          : isStd
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-fuchsia-500/20 text-fuchsia-300'
                      }`}
                    >
                      {isStd ? '常规' : '套路'}
                    </span>
                    <span className="whitespace-nowrap">
                      {ps.label.replace(/^常规\s*/, '').replace(/（.*?）/g, '')}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Core Build Card (Items + Trigger + Tip) */}
          <div className="glass-card space-y-4 rounded-3xl p-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {activeStyle.kind === 'standard' ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Flame className="h-4 w-4 shrink-0 text-[#E6C57A]" />
                  )}
                  <h2 className="text-[15px] font-bold text-white">{activeStyle.label}</h2>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                      activeStyle.kind === 'standard'
                        ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                        : BADGE_STYLE[activeStyle.badge]
                    }`}
                  >
                    {activeStyle.kind === 'standard' ? '稳健不出错' : `套路 · ${activeStyle.badge}`}
                  </span>
                </div>
                {activeStyle.skillOrder && (
                  <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-zinc-200">
                    {activeStyle.skillOrder}
                  </span>
                )}
              </div>

              <div
                className={`mt-2.5 rounded-2xl border px-3 py-2.5 text-xs leading-relaxed text-zinc-200 ${
                  activeStyle.kind === 'standard'
                    ? 'border-emerald-400/25 bg-emerald-500/[0.07]'
                    : 'border-[#E6C57A]/20 bg-[#E6C57A]/[0.06]'
                }`}
              >
                <span
                  className={`font-semibold ${
                    activeStyle.kind === 'standard' ? 'text-emerald-300' : 'text-[#E6C57A]'
                  }`}
                >
                  {activeStyle.kind === 'standard' ? '常规兜底：' : '变阵时机：'}
                </span>
                {activeStyle.whenToPick}
              </div>
            </div>

            {/* Core 6-Item Build Row */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">核心出装一图流</span>
                <span className="text-[10px] text-zinc-500">商店均可直接购买</span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {activeStyle.items.slice(0, 6).map((itemName, idx) => {
                  const info = itemByName.get(itemName)
                  return (
                    <div
                      key={`${itemName}-${idx}`}
                      className="flex flex-col items-center rounded-2xl border border-white/[0.06] bg-black/35 p-1.5 text-center"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                        {info?.icon ? (
                          <img
                            src={info.icon}
                            alt={itemName}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-500">
                            装
                          </div>
                        )}
                        <span className="absolute right-0 bottom-0 rounded-tl-md bg-black/80 px-1 text-[9px] font-bold text-[#E6C57A] tabular-nums">
                          {idx + 1}
                        </span>
                      </div>
                      <span className="mt-1.5 line-clamp-2 text-[10px] leading-tight text-zinc-300">
                        {itemName
                          .replace(/灭世者的/, '')
                          .replace(/多米尼克领主的/, '大穿甲·')}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Concise Play Tip */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-xs leading-relaxed text-zinc-300">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C57A]" />
              <span>{activeStyle.tip}</span>
            </div>
          </div>
        </section>

        {/* FULL 彩 / 金 / 银 PRIORITY RANKING SECTION */}
        <section className="glass-card space-y-3 rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#E6C57A]" />
              <h2 className="text-sm font-bold text-white">海克斯优先级排行</h2>
            </div>
            <span className="text-[10px] text-zinc-400">已过滤不适配项 · 从上往下选</span>
          </div>

          {/* 彩 / 金 / 银 Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.07] bg-black/40 p-1">
            {(['prismatic', 'gold', 'silver'] as Rarity[]).map((r) => {
              const cfg = RARITY_CFG[r]
              const active = selectedRarity === r
              const count = rankedByRarity[r].length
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
                    {count}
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
              placeholder={`在全部 ${activeRarityList.length} 个${RARITY_CFG[selectedRarity].label}海克斯里快速筛查...`}
              className="w-full rounded-xl border border-white/[0.07] bg-black/35 py-2 pl-8 pr-8 text-xs text-zinc-100 placeholder-zinc-500 focus:border-[#E6C57A]/50 focus:outline-none"
            />
            {rarityFilter && (
              <button
                onClick={() => setRarityFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Priority-Ordered Augment Rows (Top = Highest Priority!) */}
          <div className="space-y-1.5">
            {displayedRarityList.map((item) => {
              const rCfg = RARITY_CFG[item.augment.rarity]
              const tCfg = TIER_BADGE[item.tier]
              const displayWR = item.heroWinRate ?? item.augment.globalWinRate
              const isHeroWR = item.heroWinRate !== undefined
              return (
                <button
                  key={item.augment.id}
                  onClick={() => onInspectAugment(item.augment)}
                  className={`relative flex w-full items-center gap-2.5 overflow-hidden rounded-2xl border py-2 pl-3 pr-2.5 text-left transition active:scale-[0.985] active:bg-white/[0.07] ${
                    item.tier === 'T0'
                      ? 'border-[#E6C57A]/25 bg-[#E6C57A]/[0.05]'
                      : item.tier === 'avoid'
                      ? 'border-rose-500/20 bg-rose-500/[0.04] opacity-75'
                      : 'border-white/[0.05] bg-black/30'
                  }`}
                >
                  {/* Rank # */}
                  <span
                    className={`w-6 shrink-0 text-center text-xs font-bold tabular-nums ${
                      item.rank <= 3
                        ? 'text-[#E6C57A]'
                        : item.tier === 'avoid'
                        ? 'text-rose-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    #{item.rank}
                  </span>

                  {/* Icon */}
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

                  {/* Name + Tier + Reason */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] leading-none ${tCfg.cls}`}>
                        {tCfg.label}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-zinc-100">
                        {item.augment.name}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                      {item.reason}
                    </div>
                  </div>

                  {/* Right Metric: Hero WinRate or Global WinRate */}
                  {displayWR != null && (
                    <div className="shrink-0 text-right tabular-nums">
                      <div
                        className={`text-xs font-bold ${
                          item.tier === 'avoid'
                            ? 'text-rose-400'
                            : displayWR >= 53
                            ? 'text-emerald-400'
                            : displayWR >= 50
                            ? 'text-amber-300'
                            : 'text-zinc-400'
                        }`}
                      >
                        {displayWR.toFixed(1)}%
                      </div>
                      <div className="text-[9px] text-zinc-500">
                        {isHeroWR ? '本英雄胜率' : '全服胜率'}
                      </div>
                    </div>
                  )}
                </button>
              )
            })}

            {displayedRarityList.length === 0 && (
              <div className="py-6 text-center text-xs text-zinc-500">
                当前{RARITY_CFG[selectedRarity].label}池中未找到“{rarityFilter}”，试试切换其他品阶
              </div>
            )}
          </div>

          {/* Expand / Collapse all button */}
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
                    展开全部 {activeRarityList.length} 个{RARITY_CFG[selectedRarity].label}海克斯（含 T2/T3/避坑）
                  </span>
                </>
              )}
            </button>
          )}
        </section>

        {/* Live Patch 16.23 Top Items (if cached) */}
        {reliableHexItems.length > 0 && (
          <section className="glass-card space-y-2.5 rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                <span>Patch {dataset.meta.patch} 实测高胜率单件</span>
              </div>
              <span className="text-[10px] text-zinc-500">含海克斯联动装</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {reliableHexItems.slice(0, 6).map((it) => {
                const meta = dataset.items[String(it.itemId)] || itemByName.get(it.name)
                return (
                  <div
                    key={it.itemId}
                    className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/[0.06] bg-black/35 px-2.5 py-1.5"
                  >
                    {meta?.icon && (
                      <img
                        src={meta.icon}
                        alt={it.name}
                        className="h-7 w-7 rounded-lg border border-white/10"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <div className="text-[11px] font-medium text-zinc-200">{it.name}</div>
                      <div className="text-[10px] font-semibold text-emerald-400 tabular-nums">
                        {it.winRate}%
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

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

        {/* External Quick Jump & Required Attribution */}
        <section className="space-y-2.5 rounded-3xl border border-white/[0.06] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#E6C57A]" />
              查全量实时排行直达
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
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
            <a
              href={champion.aramkitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] py-2 text-xs font-semibold text-zinc-300 active:scale-95"
            >
              <span>ARAMKit</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="text-center text-[10px] text-zinc-500">
            {dataset.meta.creditText} · Patch {dataset.meta.patch}（{dataset.meta.reportDate}）
          </p>
        </section>
      </main>
    </div>
  )
}
