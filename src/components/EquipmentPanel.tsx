import type { Champion, ItemInfo, ItemStatEntry } from '../types'
import { formatGames } from '../utils/rankAugments'

type ItemRegistry = Record<string, ItemInfo>

function HoldingsList({ rows, items, denominator }: {
  rows: ItemStatEntry[]
  items: ItemRegistry
  denominator: number
}) {
  return (
    <ul className="grid gap-1.5">
      {rows.map(row => {
        const item = items[row.id]
        return (
          <li key={row.id} className="flex items-center gap-2 rounded-xl bg-black/30 px-2.5 py-2">
            <img src={item.icon} alt="" loading="lazy" className="h-8 w-8 rounded-lg" />
            <div className="flex-1 text-xs font-semibold text-zinc-100">{item.name}</div>
            <div className="text-right text-[11px] tabular-nums text-zinc-300">
              持有 {(100 * row.games / denominator).toFixed(1)}% · {formatGames(row.games)}
              <div className="text-zinc-400">持有者胜率 {row.winRate.toFixed(1)}%</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function EquipmentPanel({ champion, items }: { champion: Champion; items: ItemRegistry }) {
  return (
    <div className="glass-card space-y-5 rounded-3xl p-4">
      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">国服主流高频核心装</h2>
        <p className="text-xs leading-relaxed text-zinc-400">
          {champion.title}共 {formatGames(champion.equipmentGames)}装备样本。以下普通成装按结算持有场次排列，每件独立统计，可按局势选用。
        </p>
        <HoldingsList rows={champion.mainItems} items={items} denominator={champion.equipmentGames} />
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">上游收录的三件套</h2>
        <p className="text-xs leading-relaxed text-zinc-400">
          上游优先收录前 5% 玩家的达标路线，部分英雄采用全体或经复核指定的路线。样本占比用该顺序的记录数除以本英雄装备样本，仅供比较规模。全体玩家采用该路线的比例未知。三件中至多一件进入持有前五时，标为特殊套路。
        </p>
        {champion.coreBuilds.length === 0 && <p className="text-xs text-zinc-400">本期未收录三件套。</p>}
        {champion.coreBuilds.map(route => (
          <article key={route.items.join('-')} className="space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-1 text-zinc-300">
              <strong className={route.commonItemCount < 2 ? 'text-amber-300' : 'text-zinc-100'}>
                {route.estimated ? '外部统计路线' : route.commonItemCount < 2 ? '特殊套路' : '含高频装备的路线'}
              </strong>
              <span>含 {route.commonItemCount} 件高频核心装</span>
            </div>
            <ol className="grid grid-cols-3 gap-1.5">
              {route.items.map((iid, index) => (
                <li key={iid} className="flex flex-col items-start gap-1 rounded-lg bg-white/5 p-2">
                  <img src={items[iid].icon} alt="" loading="lazy" className="h-7 w-7 rounded" />
                  <span>{index + 1}. {items[iid].name}</span>
                </li>
              ))}
            </ol>
            <p className="text-zinc-300">
              该顺序胜率 {route.winRate.toFixed(1)}% · {route.estimated ? '估算 ' : ''}{route.games.toLocaleString('zh-CN')} 场
            </p>
            {route.sampleShare !== null && (
              <p className="text-zinc-400">
                {route.sampleShare < 1 ? '收录样本有限' : '收录样本'} · 占本英雄装备样本 {route.sampleShare.toFixed(2)}%
              </p>
            )}
          </article>
        ))}
      </section>

      {champion.topBoots.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-bold">常用鞋子</h3>
          <HoldingsList rows={champion.topBoots} items={items} denominator={champion.equipmentGames} />
        </section>
      )}
      {champion.topItems.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-bold">其他常用成装（{champion.topItems.length} 件）</summary>
          <p className="my-2 text-xs text-zinc-400">
            排除装备干预强化后，共 {formatGames(champion.cleanEquipmentGames)}。按持有场次排序，购买时点未知。
          </p>
          <HoldingsList rows={champion.topItems} items={items} denominator={champion.cleanEquipmentGames} />
        </details>
      )}
    </div>
  )
}
