import { useMemo, useState } from 'react'
import { Search, X, ArrowUpDown } from 'lucide-react'
import type { AugmentInfo, Rarity } from '../types'
import { searchAugments } from '../utils/search'

interface Props {
  augments: AugmentInfo[]
  onSelectAugment: (aug: AugmentInfo) => void
}

const RARITY_TABS: Array<{ key: 'all' | Rarity; label: string; dot?: string }> = [
  { key: 'all', label: '全部' },
  { key: 'prismatic', label: '棱彩', dot: 'bg-fuchsia-400' },
  { key: 'gold', label: '黄金', dot: 'bg-amber-400' },
  { key: 'silver', label: '白银', dot: 'bg-zinc-300' },
]

const RING: Record<Rarity, string> = {
  prismatic: 'prismatic-ring',
  gold: 'gold-ring',
  silver: 'silver-ring',
}

const BAR: Record<Rarity, string> = {
  prismatic: 'prismatic-bar',
  gold: 'gold-bar',
  silver: 'silver-bar',
}

const RARITY_NAME: Record<Rarity, { label: string; text: string }> = {
  prismatic: { label: '棱彩', text: 'text-fuchsia-300' },
  gold: { label: '黄金', text: 'text-amber-300' },
  silver: { label: '白银', text: 'text-zinc-300' },
}

export function AugmentBrowser({ augments, onSelectAugment }: Props) {
  const [query, setQuery] = useState('')
  const [rarity, setRarity] = useState<'all' | Rarity>('all')
  const [sortBy, setSortBy] = useState<'score' | 'winRate'>('score')

  const filtered = useMemo(() => {
    const byRarity =
      rarity === 'all' ? augments : augments.filter((a) => a.rarity === rarity)
    const matched = searchAugments(byRarity, query)
    return [...matched].sort((a, b) => {
      if (sortBy === 'winRate') {
        return (b.globalWinRate || 0) - (a.globalWinRate || 0)
      }
      return (b.globalScore || 0) - (a.globalScore || 0)
    })
  }, [augments, rarity, query, sortBy])

  return (
    <div className="space-y-3.5">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`搜当前版本 ${augments.length} 个现役海克斯（中文 / 首字母 / 效果）`}
          className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] py-2.5 pl-10 pr-9 text-sm text-zinc-100 placeholder-zinc-500 backdrop-blur-md transition focus:border-amber-400/50 focus:bg-white/[0.06] focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 active:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter Pills + Sort Switch */}
      <div className="flex items-center gap-1.5">
        <div className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar">
          {RARITY_TABS.map((t) => {
            const active = rarity === t.key
            return (
              <button
                key={t.key}
                onClick={() => setRarity(t.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-sm shadow-amber-500/20'
                    : 'border border-white/[0.07] bg-white/[0.03] text-zinc-400'
                }`}
              >
                {t.dot && !active && <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />}
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        <button
          onClick={() => setSortBy((prev) => (prev === 'score' ? 'winRate' : 'score'))}
          className="flex shrink-0 items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 active:scale-95"
        >
          <ArrowUpDown className="h-3 w-3 text-amber-300" />
          <span>{sortBy === 'score' ? '强度' : '胜率'}</span>
        </button>
      </div>

      {/* Count Header */}
      <div className="flex items-center justify-between px-0.5 text-[11px] text-zinc-500">
        <span>仅展示 Patch 16.23 现役海克斯（已过滤下架符文）</span>
        <span className="tabular-nums">{filtered.length} 个</span>
      </div>

      {/* Augment Cards */}
      <div className="space-y-2">
        {filtered.slice(0, 90).map((aug) => {
          const rInfo = RARITY_NAME[aug.rarity]
          const wr = aug.globalWinRate
          return (
            <button
              key={aug.id}
              onClick={() => onSelectAugment(aug)}
              className="glass-card relative flex w-full items-center gap-3 overflow-hidden rounded-2xl py-2.5 pl-3.5 pr-3 text-left transition active:scale-[0.985] active:bg-white/[0.06]"
            >
              {/* Rarity Side Glow Bar */}
              <span
                className={`absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full ${BAR[aug.rarity]}`}
              />

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-1 ${RING[aug.rarity]}`}
              >
                {aug.icon && (
                  <img
                    src={aug.icon}
                    alt={aug.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-[14px] font-semibold tracking-tight text-zinc-100">
                      {aug.name}
                    </span>
                    <span className={`shrink-0 text-[10px] font-medium ${rInfo.text}`}>
                      {rInfo.label}
                    </span>
                  </div>

                  {wr != null && (
                    <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                      <span
                        className={`text-xs font-bold ${
                          wr >= 53
                            ? 'text-emerald-400'
                            : wr >= 50
                            ? 'text-amber-300'
                            : 'text-zinc-400'
                        }`}
                      >
                        {wr.toFixed(1)}%
                      </span>
                      {aug.globalScore != null && (
                        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-400">
                          {aug.globalScore.toFixed(0)}分
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {aug.desc || '点击查看适配英雄'}
                </p>
              </div>
            </button>
          )
        })}
        {filtered.length > 90 && (
          <p className="py-3 text-center text-xs text-zinc-500">
            仅展示前 90 条，输入关键词可秒搜定位
          </p>
        )}
      </div>
    </div>
  )
}
