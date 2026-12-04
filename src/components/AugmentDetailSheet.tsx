import { useEffect } from 'react'
import { X, Sparkles, AlertCircle } from 'lucide-react'
import type { AugmentInfo, Champion, Rarity } from '../types'
import { getChampionDisplayName } from '../data/playstyles'
import { formatGames } from '../utils/rankAugments'

interface Props {
  augment: AugmentInfo | null
  championsById: Map<string, Champion>
  onClose: () => void
  onSelectChampion: (champ: Champion) => void
}

const RARITY_META: Record<
  Rarity,
  { label: string; badgeClass: string; ringClass: string; glow: string }
> = {
  prismatic: {
    label: '棱彩阶',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35',
    ringClass: 'prismatic-ring',
    glow: 'from-fuchsia-500/15 via-sky-500/10 to-transparent',
  },
  gold: {
    label: '黄金阶',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
    ringClass: 'gold-ring',
    glow: 'from-amber-500/15 via-yellow-500/5 to-transparent',
  },
  silver: {
    label: '白银阶',
    badgeClass: 'bg-zinc-400/15 text-zinc-200 border-zinc-400/30',
    ringClass: 'silver-ring',
    glow: 'from-zinc-400/12 to-transparent',
  },
}

export function AugmentDetailSheet({
  augment,
  championsById,
  onClose,
  onSelectChampion,
}: Props) {
  useEffect(() => {
    if (!augment) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [augment, onClose])

  if (!augment) return null

  const meta = RARITY_META[augment.rarity]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={augment.name}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-t-[28px] border-t border-white/12 bg-[#0E1017] px-5 pt-3.5 pb-9 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${meta.glow}`}
        />

        <div className="relative mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />

        <div className="relative flex items-start gap-3.5">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl p-1.5 ${meta.ringClass}`}
          >
            {augment.icon ? (
              <img
                src={augment.icon}
                alt={augment.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <Sparkles className="h-6 w-6 text-amber-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight text-white">{augment.name}</h3>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
            </div>

            {augment.sampleWinRate != null && (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs tabular-nums">
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                  样本胜率 {augment.sampleWinRate.toFixed(1)}%
                </span>
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-zinc-300">
                  {formatGames(augment.sampleGames)}
                </span>
              </div>
            )}

            {augment.desc ? (
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {augment.desc}
              </p>
            ) : (
              <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>效果文本待官方同步，请以游戏内海克斯悬浮说明为准。</span>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-white/[0.06] p-1.5 text-zinc-400 active:bg-white/10"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {augment.topHeroes.length > 0 && (
          <div className="relative mt-5 border-t border-white/[0.08] pt-4">
            <div className="mb-2.5 text-xs font-medium text-zinc-400">
              国服实测收益最高的英雄（按相对基准胜率差排序）
            </div>
            <div className="flex flex-wrap gap-2">
              {augment.topHeroes.map((h) => {
                const champ = championsById.get(h.id)
                if (!champ) return null
                return (
                  <button
                    key={h.id}
                    onClick={() => {
                      onClose()
                      onSelectChampion(champ)
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] py-1 pl-1 pr-2.5 text-xs text-zinc-100 active:scale-95"
                  >
                    <img
                      src={champ.avatar}
                      alt={champ.title}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <span className="font-medium">{getChampionDisplayName(champ)}</span>
                    <span className="text-[10px] font-semibold text-emerald-400 tabular-nums">
                      +{h.lift.toFixed(1)}%
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
