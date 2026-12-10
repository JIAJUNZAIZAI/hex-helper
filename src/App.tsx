import { useEffect, useMemo, useState } from 'react'
import { Search, Sparkles, Star, Swords, X, Layers } from 'lucide-react'
import {
  isValidIndexDataset,
  safeReadStringArray,
  safeReadStringRecord,
  safeWriteStorage,
  type AugmentInfo,
  type Champion,
  type HeroAugmentsMap,
  type MayhemIndexDataset,
} from './types'
import { buildChampionIndex, searchChampions } from './utils/search'
import { getChampionDisplayName, hasDualGuides } from './data/playstyles'
import { ChampionDetail } from './components/ChampionDetail'
import { AugmentBrowser } from './components/AugmentBrowser'
import { AugmentDetailSheet } from './components/AugmentDetailSheet'

type TabKey = 'heroes' | 'augments' | 'favorites'
type RoleFilter =
  | 'all'
  | 'top'
  | 'multi'
  | 'Marksman'
  | 'Mage'
  | 'Fighter'
  | 'Tank'
  | 'Assassin'
  | 'Support'

const ROLE_FILTERS: Array<{ key: RoleFilter; label: string }> = [
  { key: 'all', label: '全英雄排行' },
  { key: 'top', label: 'T1 版本答案' },
  { key: 'multi', label: '多流派攻略' },
  { key: 'Marksman', label: '射手' },
  { key: 'Mage', label: '法师' },
  { key: 'Fighter', label: '战士' },
  { key: 'Tank', label: '坦克' },
  { key: 'Assassin', label: '刺客' },
  { key: 'Support', label: '辅助' },
]

const HOT_SHORTCUTS = [
  { label: '格温', id: '887' },
  { label: '寒冰', id: '22' },
  { label: '女枪', id: '21' },
  { label: '卢锡安', id: '236' },
  { label: '卡特', id: '55' },
  { label: '卡莎', id: '145' },
  { label: '亚索', id: '157' },
]

const FAV_KEY = 'hexhelper_favorites_v1'
const NOTE_KEY = 'hexhelper_notes_v1'

export default function App() {
  const [dataset, setDataset] = useState<MayhemIndexDataset | null>(null)
  const [heroAugments, setHeroAugments] = useState<HeroAugmentsMap | null>(null)
  const [augmentLoadFailed, setAugmentLoadFailed] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [tab, setTab] = useState<TabKey>('heroes')
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(() => {
    const m = window.location.hash.match(/^#hero\/(\d+)$/)
    return m ? m[1] : null
  })
  const [inspectAugment, setInspectAugment] = useState<AugmentInfo | null>(null)

  const [favorites, setFavorites] = useState<string[]>(() => safeReadStringArray(FAV_KEY))
  const [notes, setNotes] = useState<Record<string, string>>(() => safeReadStringRecord(NOTE_KEY))

  useEffect(() => {
    fetch('./data/mayhem-index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((raw) => {
        if (!isValidIndexDataset(raw)) {
          throw new Error('数据格式校验未通过')
        }
        setDataset(raw)
      })
      .catch((err) => setError(String(err)))

    // Load the independent augment table in parallel with the equipment index.
    fetch('./data/hero-augments.json')
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status))
        return res.json()
      })
      .then((raw) => {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('英雄海克斯数据格式错误')
        setHeroAugments(raw as HeroAugmentsMap)
      })
      .catch(() => {
        setAugmentLoadFailed(true)
      })
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const m = window.location.hash.match(/^#hero\/(\d+)$/)
      setSelectedHeroId(m ? m[1] : null)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const openHero = (champ: Champion) => {
    setSelectedHeroId(champ.id)
    window.location.hash = `#hero/${champ.id}`
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const closeHero = () => {
    setSelectedHeroId(null)
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  const toggleFavorite = (heroId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(heroId)
        ? prev.filter((id) => id !== heroId)
        : [heroId, ...prev]
      safeWriteStorage(FAV_KEY, next)
      return next
    })
  }

  const saveNote = (heroId: string, text: string) => {
    setNotes((prev) => {
      const next = { ...prev }
      if (text) next[heroId] = text
      else delete next[heroId]
      safeWriteStorage(NOTE_KEY, next)
      return next
    })
  }

  const championIndex = useMemo(
    () => (dataset ? buildChampionIndex(dataset.champions) : []),
    [dataset]
  )

  const champById = useMemo(() => {
    const map = new Map<string, Champion>()
    dataset?.champions.forEach((c) => map.set(c.id, c))
    return map
  }, [dataset])

  const allAugments = useMemo(() => {
    if (!dataset) return []
    return Object.values(dataset.augments).sort(
      (a, b) => (b.sampleWinRate ?? 0) - (a.sampleWinRate ?? 0)
    )
  }, [dataset])

  const displayedChampions = useMemo(() => {
    if (!dataset) return []
    if (tab === 'favorites') {
      return favorites
        .map((id) => champById.get(id))
        .filter((c): c is Champion => Boolean(c))
    }

    let list = query.trim()
      ? searchChampions(championIndex, query)
      : dataset.champions

    if (!query.trim()) {
      if (roleFilter === 'multi') {
        list = list.filter((c) => hasDualGuides(c.id))
      } else if (roleFilter === 'top') {
        list = list.filter((c) => c.tier === 'T1')
      } else if (roleFilter !== 'all') {
        list = list.filter((c) => c.roles.includes(roleFilter))
      }
    }

    return list
  }, [dataset, tab, favorites, champById, query, championIndex, roleFilter])

  if (error) {
    return (
      <div className="app-bg flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-rose-400">数据加载失败：{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-full bg-[#E6C57A] px-5 py-2 text-xs font-bold text-zinc-950"
        >
          重新加载
        </button>
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="app-bg flex min-h-screen flex-col items-center justify-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E6C57A] border-t-transparent" />
        <p className="text-xs text-zinc-400">正在加载家俊崽崽海斗助手...</p>
      </div>
    )
  }

  const selectedHero = selectedHeroId ? champById.get(selectedHeroId) || null : null

  return (
    <div className="app-bg min-h-screen text-zinc-100">
      {selectedHero ? (
        <ChampionDetail
          key={selectedHero.id}
          champion={selectedHero}
          dataset={dataset}
          heroAugmentTuples={heroAugments?.[selectedHero.id]}
          heroAugmentsLoading={heroAugments === null && !augmentLoadFailed}
          heroAugmentsUnavailable={augmentLoadFailed}
          isFavorite={favorites.includes(selectedHero.id)}
          customNote={notes[selectedHero.id] || ''}
          onToggleFavorite={() => toggleFavorite(selectedHero.id)}
          onSaveNote={(text) => saveNote(selectedHero.id, text)}
          onBack={closeHero}
          onInspectAugment={setInspectAugment}
        />
      ) : (
        <div className="pb-28">
          {/* Top Translucent Header */}
          <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#07080C]/85 backdrop-blur-xl">
            <div className="mx-auto max-w-lg px-4 pt-3.5 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl border border-[#E6C57A]/40 bg-gradient-to-br from-[#E6C57A]/20 via-[#C89B3C]/10 to-fuchsia-500/15 shadow-inner">
                    <Sparkles className="h-4 w-4 text-[#E6C57A]" />
                  </div>
                  <div>
                    <h1 className="text-[16px] font-bold tracking-tight text-white">
                      家俊崽崽海斗助手
                    </h1>
                    <p className="text-[10px] tracking-wide text-zinc-400">
                      国服 {(dataset.meta.validMatches / 10000).toFixed(0)} 万场实测 · 海克斯 & 核心三件套
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#E6C57A]/30 bg-[#E6C57A]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#E6C57A] tabular-nums">
                  v{dataset.meta.patch}
                </span>
              </div>

              {tab === 'heroes' && (
                <>
                  <div className="relative mt-3">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="搜英雄 / 外号 / 全拼 / 首字母（格温、gewen、nq、hb）"
                      className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.045] py-2.5 pl-10 pr-9 text-sm text-white placeholder-zinc-500 transition focus:border-[#E6C57A]/55 focus:bg-white/[0.06] focus:outline-none"
                    />
                    {query && (
                      <button
                        onClick={() => setQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
                        aria-label="清空"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {!query && (
                    <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      <span className="shrink-0 text-[10px] font-medium text-zinc-500">热门</span>
                      {HOT_SHORTCUTS.map((sc) => {
                        const ch = champById.get(sc.id)
                        if (!ch) return null
                        return (
                          <button
                            key={sc.id}
                            onClick={() => openHero(ch)}
                            className="flex shrink-0 items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] py-0.5 pl-0.5 pr-2.5 text-[11px] font-medium text-zinc-200 transition active:scale-95 active:border-[#E6C57A]/50"
                          >
                            <img
                              src={ch.avatar}
                              alt={sc.label}
                              className="h-4 w-4 rounded-full object-cover"
                            />
                            <span>{sc.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </header>

          <main className="mx-auto max-w-lg px-4 pt-3.5">
            {tab === 'augments' ? (
              <AugmentBrowser
                augments={allAugments}
                patch={dataset.meta.patch}
                onSelectAugment={setInspectAugment}
              />
            ) : (
              <>
                {tab === 'heroes' && !query && (
                  <div className="mb-3.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                    {ROLE_FILTERS.map((f) => {
                      const active = roleFilter === f.key
                      return (
                        <button
                          key={f.key}
                          onClick={() => setRoleFilter(f.key)}
                          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                            active
                              ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] font-semibold text-zinc-950 shadow-sm shadow-amber-500/20'
                              : 'border border-white/[0.07] bg-white/[0.03] text-zinc-400'
                          }`}
                        >
                          {f.label}
                        </button>
                      )
                    })}
                  </div>
                )}

                {tab === 'favorites' && displayedChampions.length === 0 ? (
                  <div className="mt-20 flex flex-col items-center justify-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-3xl border border-white/[0.08] bg-white/[0.03]">
                      <Star className="h-6 w-6 text-zinc-600" />
                    </div>
                    <p className="mt-3.5 text-sm font-semibold text-zinc-200">还没有收藏英雄</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      点进英雄页右上角星标，下次随机到直接秒开
                    </p>
                  </div>
                ) : displayedChampions.length === 0 ? (
                  <div className="mt-20 text-center text-sm text-zinc-400">
                    没找到“{query}”，试试外号、全拼或首字母（如 gewen、nq、hb）
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {displayedChampions.map((champ) => {
                      const isMulti = hasDualGuides(champ.id)
                      const displayLabel = getChampionDisplayName(champ)
                      const wr = champ.winRate
                      return (
                        <button
                          key={champ.id}
                          onClick={() => openHero(champ)}
                          className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.09] bg-zinc-900 shadow-md shadow-black/40 transition active:scale-[0.95] active:border-[#E6C57A]/60"
                        >
                          <img
                            src={champ.avatar}
                            alt={champ.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            loading="lazy"
                          />

                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

                          {champ.tier === 'T1' ? (
                            <span className="absolute top-1.5 left-1.5 rounded-md bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] px-1.5 py-0.5 text-[9px] font-extrabold text-zinc-950 shadow">
                              T1
                            </span>
                          ) : isMulti ? (
                            <span className="absolute top-1.5 left-1.5 flex items-center gap-0.5 rounded-md bg-gradient-to-r from-fuchsia-600/90 to-violet-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow backdrop-blur-xs">
                              <Layers className="h-2.5 w-2.5" />
                              多流派
                            </span>
                          ) : null}

                          <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-0.5">
                            <span className="truncate text-[11px] font-bold leading-none text-white drop-shadow">
                              {displayLabel}
                            </span>
                            <span
                              className={`shrink-0 text-[9px] font-bold leading-none tabular-nums ${
                                wr >= 52
                                  ? 'text-emerald-400'
                                  : wr >= 49
                                  ? 'text-amber-300'
                                  : 'text-zinc-300'
                              }`}
                            >
                              {wr.toFixed(0)}%
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                <footer className="mt-8 space-y-1 pt-2 text-center text-[10px] leading-relaxed text-zinc-500">
                  <div>
                    家俊崽崽海斗助手 · 数据来源：
                    <a
                      href={dataset.meta.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-400 underline"
                    >
                      AramHex 国服数据
                    </a>
                    （{dataset.meta.license}）
                  </div>
                  <div>
                    Patch {dataset.meta.patch} {dataset.meta.modeLabel} ·{' '}
                    {(dataset.meta.validMatches / 10000).toFixed(0)} 万场有效对局 · 截至{' '}
                    {dataset.meta.snapshotAt.slice(0, 10)}
                  </div>
                </footer>
              </>
            )}
          </main>

          {/* Floating Frosted-Glass Pill Dock */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-5 pb-safe">
            <nav className="glass-dock pointer-events-auto grid w-full max-w-[340px] grid-cols-3 rounded-full p-1.5 backdrop-blur-xl">
              <button
                onClick={() => setTab('heroes')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition active:scale-95 ${
                  tab === 'heroes'
                    ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-sm'
                    : 'text-zinc-400'
                }`}
              >
                <Swords className="h-4 w-4" />
                <span>英雄</span>
              </button>
              <button
                onClick={() => setTab('augments')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition active:scale-95 ${
                  tab === 'augments'
                    ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-sm'
                    : 'text-zinc-400'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>海克斯</span>
              </button>
              <button
                onClick={() => setTab('favorites')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition active:scale-95 ${
                  tab === 'favorites'
                    ? 'bg-gradient-to-r from-[#E6C57A] to-[#C89B3C] text-zinc-950 shadow-sm'
                    : 'text-zinc-400'
                }`}
              >
                <Star className="h-4 w-4" />
                <span>收藏{favorites.length > 0 ? ` ${favorites.length}` : ''}</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      <AugmentDetailSheet
        augment={inspectAugment}
        championsById={champById}
        onClose={() => setInspectAugment(null)}
        onSelectChampion={openHero}
      />
    </div>
  )
}
