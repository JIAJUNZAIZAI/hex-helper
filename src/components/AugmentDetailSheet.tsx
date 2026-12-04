import { X, Sparkles } from 'lucide-react'
import type { AugmentInfo, Champion, Rarity } from '../types'
import { CURATED_PLAYSTYLES, getChampionDisplayName } from '../data/playstyles'

interface Props {
  augment: AugmentInfo | null
  champions: Champion[]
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
  champions,
  onClose,
  onSelectChampion,
}: Props) {
  if (!augment) return null

  const meta = RARITY_META[augment.rarity]

  const matchedChamps: Array<{ champ: Champion; reason: string }> = []
  for (const champ of champions) {
    const curated = CURATED_PLAYSTYLES[champ.id]
    if (curated) {
      const hitStyles = curated
        .filter((ps) =>
          [...ps.augments.prismatic, ...ps.augments.gold, ...ps.augments.silver].includes(
            augment.name
          )
        )
        .map((ps) => ps.label)
      if (hitStyles.length > 0) {
        matchedChamps.push({ champ, reason: hitStyles[0] })
        continue
      }
    }
    const hexHit = champ.topAugments.find((a) => a.name === augment.name && a.games >= 100)
    if (hexHit) {
      matchedChamps.push({ champ, reason: `胜率 ${hexHit.winRate}%` })
    }
  }

  return (
    <div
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

            {(augment.globalWinRate != null || augment.globalScore != null) && (
              <div className="mt-1.5 flex items-center gap-2 text-xs tabular-nums">
                {augment.globalWinRate != null && (
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                    全服胜率 {augment.globalWinRate.toFixed(1)}%
                  </span>
                )}
                {augment.globalScore != null && (
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-zinc-300">
                    综合评分 {augment.globalScore.toFixed(1)}
                  </span>
                )}
              </div>
            )}

            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
              {augment.desc || '该海克斯为当前版本现役符文，可结合英雄技能机制触发。'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-white/[0.06] p-1.5 text-zinc-400 active:bg-white/10"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {matchedChamps.length > 0 && (
          <div className="relative mt-5 border-t border-white/[0.08] pt-4">
            <div className="mb-2.5 text-xs font-medium text-zinc-400">
              最适合拿这个海克斯的英雄（点击直达）
            </div>
            <div className="flex flex-wrap gap-2">
              {matchedChamps.slice(0, 10).map(({ champ, reason }) => (
                <button
                  key={champ.id}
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
                  <span className="text-[10px] text-amber-300/90">{reason}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
