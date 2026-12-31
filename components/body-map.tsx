import { useId } from "react"
import { EDGES, KNEES, SILHOUETTE, ZONE_LABEL, ZONE_PATHS, type MapPart, type Side, type ZoneId } from "@/lib/body-map"
import { cn } from "@/lib/utils"

const SIDES: { id: Side; label: string; x: number }[] = [
  { id: "front", label: "前面", x: -14 },
  { id: "back", label: "背面", x: 134 },
]

const isBack = (z: ZoneId) => z === "upper_back" || z === "lower_back"

/**
 * 施術部位に色をつけた全身図（前面・背面）。色は親要素の --c を使う。
 * 色のついた部位が隣り合うところは、白い線で区切る。
 *
 * parts と onPress を渡すと部位を押せる。図はマウスとタッチ専用の補助で、読み上げからは隠すので、
 * 同じ選択ができるボタンを必ず近くに置く
 */
export function BodyMap({
  zones,
  parts,
  onPress,
  className,
}: {
  zones: ZoneId[]
  parts?: MapPart[]
  onPress?: (partId: string) => void
  className?: string
}) {
  const id = useId()
  const on = (z: ZoneId) => zones.includes(z)
  // 背中の上下は「背中」1か所として見せる。片方だけケアするコースのときだけ境目を引く
  const wholeBack = on("upper_back") && on("lower_back")
  // 押せる図では、一緒に選ばれる区画を <g> にまとめ、マウスを重ねたときの色もそろえる
  const allZones = Object.keys(ZONE_LABEL) as ZoneId[]
  const pressable = parts ?? []
  // どの部位にも入らない区画（おしりなど）は、押せない区画として描く
  const rest = { id: "rest", zones: allZones.filter((z) => !pressable.some((p) => p.zones.includes(z))) }
  const groups = [...pressable, rest]

  return (
    <div
      className={cn("mx-auto w-full", className)}
      {...(onPress
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `施術部位の図：${zones.map((z) => ZONE_LABEL[z]).join("、")}` })}
    >
      <svg viewBox="0 0 280 338" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <path id={`${id}-body`} d={SILHOUETTE} />
          <clipPath id={`${id}-clip`}>
            <use href={`#${id}-body`} />
          </clipPath>
        </defs>
        {SIDES.map((side) => (
          <g key={side.id} transform={`translate(${side.x} -10)`}>
            <g clipPath={`url(#${id}-clip)`}>
              {groups.map((g) => {
                const press = g !== rest ? onPress : undefined
                return (
                  <g
                    key={g.id}
                    onClick={press && (() => press(g.id))}
                    className={cn(press && "group/part cursor-pointer")}
                  >
                    {g.zones.map((z) => {
                      const d = ZONE_PATHS[side.id][z]
                      if (!d) return null
                      return (
                        <path
                          key={z}
                          d={d}
                          // 背中の上下を1か所に見せるときは、同じ色の細い線で継ぎ目を消す
                          strokeWidth={0.6}
                          className={cn(
                            "transition-[fill,stroke] duration-200",
                            on(z) ? "fill-[color-mix(in_srgb,var(--c)_55%,white)]" : "fill-[var(--color-surface)]",
                            wholeBack && isBack(z) && "stroke-[color-mix(in_srgb,var(--c)_55%,white)]",
                            press &&
                              (on(z)
                                ? "group-hover/part:fill-[color-mix(in_srgb,var(--c)_66%,white)]"
                                : "group-hover/part:fill-[color-mix(in_srgb,var(--c)_18%,white)]"),
                            press &&
                              wholeBack &&
                              isBack(z) &&
                              "group-hover/part:stroke-[color-mix(in_srgb,var(--c)_66%,white)]",
                          )}
                        />
                      )
                    })}
                  </g>
                )
              })}
              <g fill="none" className="pointer-events-none">
                {EDGES[side.id].map(({ between: [a, b], d }) => {
                  if (isBack(a) && isBack(b) && on(a) === on(b)) return null
                  return on(a) && on(b) ? (
                    <path key={a + b} d={d} stroke="var(--color-surface)" strokeWidth={2.6} />
                  ) : (
                    <path key={a + b} d={d} stroke="var(--color-ink-muted)" strokeOpacity={0.3} strokeWidth={0.85} />
                  )
                })}
                <path d={KNEES[side.id]} stroke="var(--color-ink-muted)" strokeOpacity={0.35} strokeWidth={0.7} />
              </g>
            </g>
            <use
              href={`#${id}-body`}
              fill="none"
              stroke="var(--color-ink-muted)"
              strokeWidth={1.3}
              strokeLinejoin="round"
              className="pointer-events-none"
            />
          </g>
        ))}
      </svg>
      <div aria-hidden="true" className="mt-1.5 grid grid-cols-2 gap-x-[5.7%] text-center text-[11px] text-[var(--color-ink-muted)]">
        {SIDES.map((side) => (
          <span key={side.id}>{side.label}</span>
        ))}
      </div>
    </div>
  )
}
