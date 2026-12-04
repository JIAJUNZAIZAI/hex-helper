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
  evaluateAugmentFit,
  getChampionDisplayName,
  getPlaystylesForChampion,
} from '../data/playstyles'
import { searchAugments } from '../utils/search'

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

const RARITY_LABEL: Record<Rarity, { title: string; dot: string; card: string }> = {
  prismatic: {
    title: '棱彩必拿',
    dot: 'bg-fuchsia-400',
    card: 'prismatic-ring text-fuchsia-100',
  },
  gold: {
    title: '黄金优选',
    dot: 'bg-amber-400',
    card: 'gold-ring text-amber-100',
  },
  silver: {
    title: '白银强力',
    dot: 'bg-zinc-300',
    card: 'silver-ring text-zinc-100',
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
  const [pickQuery, setPickQuery] = useState('')
  const [editingNote, setEditingNote] = useState(false)
  const [noteDraft, setNoteDraft] = useState(customNote)

  const activeStyle = playstyles[activeIdx] || playstyles[0]

  const augmentByName = useMemo(() => {
    const map = new Map<string, AugmentInfo>()
    Object.values(dataset.augments).forEach((a) => map.set(a.name, a))
    return map
  }, [dataset.augments])

  const itemByName = useMemo(() => {
    const map = new Map<string, ItemInfo>()
    Object.values(dataset.items).forEach((it) => map.set(it.name, it))
    return map
  }, [dataset.items])

  const allAugmentList = useMemo(() => Object.values(dataset.augments), [dataset.augments])

  const quickPickResults = useMemo(() => {
    if (!pickQuery.trim()) return []
    return searchAugments(allAugmentList, pickQuery)
      .slice(0, 8)
      .map((aug) => ({
        aug,
        fit: evaluateAugmentFit(aug.name, aug.rarity, champion, playstyles),
      }))
      .sort((a, b) => {
        const rank = { must: 2, good: 1, neutral: 0 }
        return rank[b.fit.level] - rank[a.fit.level]
      })
  }, [pickQuery, allAugmentList, champion, playstyles])

  const reliableHexAugs = champion.topAugments.filter((a) => a.games >= 50)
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
              placeholder="三选一速查：输海克斯名或首字母，秒看适不适合"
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
              {quickPickResults.map(({ aug, fit }) => (
                <button
                  key={aug.id}
                  onClick={() => onInspectAugment(aug)}
                  className="flex w-full items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#11141E]/95 p-2 text-left active:bg-white/[0.08]"
                >
                  <img
                    src={aug.icon}
                    alt={aug.name}
                    className={`h-8 w-8 shrink-0 rounded-lg p-0.5 ${RARITY_LABEL[aug.rarity].card}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-white">
                        {aug.name}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          fit.level === 'must'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : fit.level === 'good'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-white/[0.07] text-zinc-400'
                        }`}
                      >
                        {fit.level === 'must' ? '🔥 ' : ''}
                        {fit.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                      {aug.desc || '点击查看详细效果'}
                    </p>
                  </div>
                </button>
              ))}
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

          {/* Main Playstyle Card */}
          <div className="glass-card space-y-4 rounded-3xl p-4">
            {/* Title + Trigger Signal */}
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
                <span className="text-[10px] text-zinc-500">按顺序参考</span>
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

            {/* Recommended Augments by Rarity */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">
                  推荐海克斯
                </span>
                <span className="text-[10px] text-zinc-500">轻点图标看详细效果</span>
              </div>

              {(['prismatic', 'gold', 'silver'] as Rarity[]).map((rarity) => {
                const names = activeStyle.augments[rarity]
                if (!names || names.length === 0) return null
                const cfg = RARITY_LABEL[rarity]
                return (
                  <div key={rarity}>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      <span>{cfg.title}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {names.map((name) => {
                        const aug = augmentByName.get(name)
                        return (
                          <button
                            key={name}
                            onClick={() => aug && onInspectAugment(aug)}
                            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition active:scale-95 ${cfg.card}`}
                          >
                            {aug?.icon && (
                              <img
                                src={aug.icon}
                                alt={name}
                                className="h-5 w-5 shrink-0 object-contain"
                                loading="lazy"
                              />
                            )}
                            <span>{name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Concise Play Tip */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-xs leading-relaxed text-zinc-300">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C57A]" />
              <span>{activeStyle.tip}</span>
            </div>
          </div>
        </section>

        {/* Live Patch 16.23 Hexdata Top Stats */}
        {(reliableHexAugs.length > 0 || reliableHexItems.length > 0) && (
          <section className="glass-card space-y-3 rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                <span>Patch {dataset.meta.patch} 实测高胜率排行</span>
              </div>
              <span className="text-[10px] text-zinc-500">大数据参考</span>
            </div>

            {reliableHexAugs.length > 0 && (
              <div className="space-y-1.5">
                {reliableHexAugs.slice(0, 5).map((a) => {
                  const full = dataset.augments[String(a.id)] || augmentByName.get(a.name)
                  return (
                    <button
                      key={a.id}
                      onClick={() => full && onInspectAugment(full)}
                      className="flex w-full items-center gap-2.5 rounded-2xl border border-white/[0.05] bg-black/30 px-2.5 py-2 text-left active:bg-white/[0.06]"
                    >
                      {full?.icon && (
                        <img
                          src={full.icon}
                          alt={a.name}
                          className={`h-8 w-8 shrink-0 rounded-xl p-0.5 ${RARITY_LABEL[a.rarity].card}`}
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-zinc-100">
                          {a.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 tabular-nums">
                          {a.games.toLocaleString()} 场样本
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-xs font-bold text-emerald-400">{a.winRate}%</div>
                        <div className="text-[10px] text-zinc-400">评分 {a.hexScore}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {reliableHexItems.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-zinc-400">热门高胜单件</div>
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
              </div>
            )}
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
