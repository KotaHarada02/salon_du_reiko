"use client"

import { useState, type CSSProperties } from "react"
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react"
import { BodyMap } from "@/components/body-map"
import { MenuName } from "@/components/menu-name"
import { PARTS, menusCovering } from "@/lib/body-map"
import { OPTIONS, categoryOf, duration, priceText, yen, type Menu } from "@/lib/salon"
import { cn } from "@/lib/utils"

/** 全身図か部位名を押して、そこをケアできるコースを探す */
export function BodyMapExplorer() {
  const [selected, setSelected] = useState<string[]>([])
  const parts = PARTS.filter((p) => selected.includes(p.id))
  const zones = parts.flatMap((p) => p.zones)
  const results = selected.length > 0 ? menusCovering(parts) : []

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <section
      aria-labelledby="body-map-title"
      style={{ "--c": "var(--color-accent)" } as CSSProperties}
      className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8"
    >
      <h2 id="body-map-title" className="font-serif text-xl font-medium text-[var(--color-ink)] md:text-2xl">
        ケアしたいところから探す
      </h2>
      <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
        図か部位名を押すと、そこをケアできるコースが出ます。いくつでも選べます。
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-[320px_1fr] md:gap-10">
        <div className="self-start rounded-2xl bg-[var(--color-bg)] px-5 py-4 md:py-5">
          <BodyMap zones={zones} parts={PARTS} onPress={toggle} className="max-w-[230px] md:max-w-[280px]" />
        </div>

        <div className="min-w-0">
          <div role="group" aria-label="ケアしたいところ" className="flex flex-wrap gap-2">
            {PARTS.map((p) => {
              const active = selected.includes(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(p.id)}
                  className={cn(
                    "inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                    active
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]/50",
                  )}
                >
                  {active && <CheckIcon className="h-3.5 w-3.5" weight="bold" />}
                  {p.label}
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex min-h-[36px] items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
            <p aria-live="polite" className="text-sm text-[var(--color-ink-muted)]">
              {selected.length > 0 ? (
                <>
                  ケアできるコース <span className="font-medium text-[var(--color-ink)]">{results.length}件</span>
                </>
              ) : (
                "気になるところを選んでください。"
              )}
            </p>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="min-h-[36px] shrink-0 rounded-full px-3 text-xs font-medium text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
              >
                選択をクリア
              </button>
            )}
          </div>

          {results.length > 0 && (
            <ul className="mt-2 divide-y divide-[var(--color-border)]">
              {results.map((r) => (
                <li key={r.menu.id}>
                  <ResultLink {...r} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

function ResultLink({ menu, withBack }: { menu: Menu; withBack: boolean }) {
  const back = OPTIONS[0]
  return (
    <a
      href={`#${menu.id}`}
      className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[var(--color-bg)]"
    >
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: categoryOf(menu).color }}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-snug text-[var(--color-ink)]">
          <MenuName name={menu.name} />
        </span>
        {withBack && (
          <span className="mt-0.5 block text-xs font-medium text-[var(--color-accent)]">
            ＋{back.name}（{back.minutes}分 {yen(back.price)}）を追加
          </span>
        )}
        {menu.choose && (
          <span className="mt-0.5 block text-xs text-[var(--color-ink-muted)]">
            {menu.choose}か所を選べるコース
          </span>
        )}
        {menu.referralOnly && (
          <span className="mt-0.5 block text-xs text-[var(--color-ink-muted)]">ご紹介の方のみ</span>
        )}
      </span>
      <span className="shrink-0 text-right tabular-nums">
        <span className="block font-serif text-base font-medium text-[var(--color-ink)]">
          {withBack ? yen(menu.price + back.price) : priceText(menu)}
        </span>
        <span className="block text-xs text-[var(--color-ink-muted)]">
          {duration(menu.minutes + (withBack ? back.minutes : 0))}
        </span>
        {menu.longPlan && (
          <span className="block text-xs text-[var(--color-ink-muted)]">
            {duration(menu.longPlan.minutes)} {yen(menu.longPlan.price)}
          </span>
        )}
      </span>
      <CaretRightIcon className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)] transition-transform group-hover:translate-x-0.5" />
    </a>
  )
}
