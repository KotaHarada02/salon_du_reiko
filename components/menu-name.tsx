import { Fragment } from "react"

/** 長いメニュー名を「フェイシ／ャル」のように途中で折り返さず、ことばの切れ目で折り返す */
export function MenuName({ name }: { name: string }) {
  const words = name.split(/(?=ヒト幹細胞|フェイシャル|ヘッドスパ|コース|トリートメント)/)
  return (
    <span className="break-keep [overflow-wrap:anywhere]">
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {w}
        </Fragment>
      ))}
    </span>
  )
}
