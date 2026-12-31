// 施術部位を示す全身図（前面・背面）の形と、メニューごとの施術部位。描画は components/body-map.tsx
import diagnosis from "@/lib/data/diagnosis.json"
import { MENUS, type Menu, type MenuId } from "@/lib/salon"

export type Side = "front" | "back"

/** 全身図の1区画。頭・首肩・腕・脚は前面と背面の両方にある */
export type ZoneId =
  | "head"
  | "face"
  | "neck_shoulder"
  | "decollete"
  | "arms"
  | "torso"
  | "upper_back"
  | "lower_back"
  | "buttocks"
  | "legs"

export const ZONE_LABEL: Record<ZoneId, string> = {
  head: "頭",
  face: "お顔",
  neck_shoulder: "首・肩",
  decollete: "デコルテ",
  arms: "腕",
  torso: "おなか",
  upper_back: "肩甲骨まわり",
  lower_back: "背中",
  buttocks: "おしり",
  legs: "脚",
}

const BACK: ZoneId[] = ["upper_back", "lower_back"]
const BODY: ZoneId[] = ["head", "neck_shoulder", "decollete", "arms", "torso", ...BACK, "legs"]

/**
 * 図で色をつける、メインの施術部位。
 * どのコースにも付く足のマッサージと GROTTY PRO の全身照射は、コースの違いが分かるように含めない。
 * おしり（buttocks）はどのコースでも施術しないので、全身のコースにも入れない
 */
const MENU_ZONES: Record<MenuId, ZoneId[]> = {
  "stem-facial": ["head", "face", "neck_shoulder", "decollete"],
  "stem-facial-luxury": ["head", "face", "neck_shoulder", "decollete"],
  "anniversary-facial": ["head", "face", "neck_shoulder", "decollete"],
  "mens-facial": ["face"],
  "body-happy": BODY,
  // この中から3か所を選ぶコース。図には選べる部位をすべて塗る
  "body-best": ["head", "face", "decollete", ...BACK, "legs"],
  "body-weekday": BODY,
  "head-spa": ["head", "neck_shoulder", "upper_back"],
  joka: ["face", ...BODY],
  senju: BODY,
}

/** メニューの施術部位。withBack は「背中オイルほぐし」を足したとき */
export const menuZones = (menu: Menu, { withBack = false } = {}): ZoneId[] =>
  withBack ? [...new Set([...MENU_ZONES[menu.id], ...BACK])] : MENU_ZONES[menu.id]

/** 図を押して選べるひとまとまり */
export type MapPart = { id: string; zones: ZoneId[] }

/** メニューページの「ケアしたいところから探す」で選べる部位 */
export const PARTS: (MapPart & { label: string })[] = [
  { id: "face", label: "お顔", zones: ["face"] },
  { id: "head", label: "頭", zones: ["head"] },
  { id: "neck_shoulder", label: "首・肩", zones: ["neck_shoulder"] },
  { id: "decollete", label: "デコルテ", zones: ["decollete"] },
  { id: "back", label: "背中・肩甲骨", zones: BACK },
  { id: "legs", label: "脚", zones: ["legs"] },
  { id: "arms_torso", label: "腕・おなか", zones: ["arms", "torso"] },
]

/** 診断の「ケアしたいところ」の選択肢（lib/data/diagnosis.json の parts）と図の対応 */
export const DIAGNOSIS_ZONES: Record<string, ZoneId[]> = {
  face: ["face"],
  head: ["head"],
  neck_shoulder: ["neck_shoulder"],
  decollete: ["decollete"],
  back: BACK,
  body: BODY,
}

/** 診断の図で押せる部位。単独の選択肢がない腕・おなか・脚は「からだ全体」を選ぶ */
export const DIAGNOSIS_PARTS: MapPart[] = [
  ...["face", "head", "neck_shoulder", "decollete", "back"].map((id) => ({ id, zones: DIAGNOSIS_ZONES[id] })),
  { id: "body", zones: ["arms", "torso", "legs"] },
]

const backOptionMenus: string[] = diagnosis.coverage.back_option.menus

/** 「背中オイルほぐし」を追加できるメニューか */
export const canAddBack = (menu: Menu) => backOptionMenus.includes(menu.id)

/** 選んだ部位をすべてケアできるメニュー。「背中オイルほぐし」を足せば届くものも含める。ご紹介限定は最後に並べる */
export function menusCovering(parts: MapPart[]) {
  const zones = parts.flatMap((p) => p.zones)
  const covers = (menu: Menu, withBack: boolean) => {
    // 箇所を選ぶコースは、選べる数を超えたら対象外
    if (menu.choose && parts.length > menu.choose) return false
    const covered = menuZones(menu, { withBack })
    return zones.every((z) => covered.includes(z))
  }
  return Object.values(MENUS)
    .flatMap((menu) => {
      if (covers(menu, false)) return [{ menu, withBack: false }]
      if (canAddBack(menu) && covers(menu, true)) return [{ menu, withBack: true }]
      return []
    })
    .sort((a, b) => Number(a.menu.referralOnly ?? false) - Number(b.menu.referralOnly ?? false))
}

// ---- 図の形 ----
// 座標は1体あたり 160 × 356。区画は体の外まではみ出して描き、輪郭（SILHOUETTE）で切り抜く。
// 隣り合う区画は同じ曲線を共有するので、形を変えるときは ZONE_PATHS と EDGES の両方を直す

/** 体の輪郭。前面と背面で共通 */
export const SILHOUETTE =
  "M 80 16 C 69.5 16 63.5 23.5 63.5 35 C 63.5 44.5 67 52.5 71.5 56.5 C 72.2 61.5 71.8 66.5 70.5 70 " +
  "C 66.5 73.5 53 76.5 43.5 82 C 38.5 85 36.2 91.5 34.8 100 C 32.8 113 30.8 128 29.2 142 C 27.6 156 26.2 169 24.8 179 " +
  "C 23.6 184 21.8 189.5 21.4 193.2 C 21.1 196 22.8 197.2 24.4 195.8 C 25.5 194.8 26.4 192.2 27.2 189.8 C 27.1 194.5 27.6 200.5 29.1 202.8 " +
  "C 30.1 204.2 31.8 204 32.7 202.4 C 33.8 203.2 35.1 202.6 35.7 200.6 C 36.5 197.8 36.6 193 36.6 188 C 36.6 183.5 35.4 179.5 35 175 " +
  "C 35.5 164 38.2 150 40.8 137 C 43.6 123 47 112 52.8 106.5 C 54.4 114.5 56.4 123 57.6 130 C 58.6 135.8 58.8 140 57.8 145 " +
  "C 56.2 153 52.6 162.5 51.8 173 C 51 183.5 52.4 196.5 54 212 C 55.4 225.5 56.8 238 57.2 248 C 57.4 254.5 56.2 260.5 55.8 268 " +
  "C 55.3 277.5 56.4 288 58.8 299 C 60.8 308 62.6 315.5 63 321.5 C 63.3 326 61.5 330.5 59.8 334.2 C 58.2 337.6 58.6 341.2 62.6 342 " +
  "C 67 342.8 72.2 342 74.2 339.2 C 75.6 337.2 75 333.2 73.8 329.5 C 73 327 72.6 323.5 72.8 319.5 C 73.2 312.5 75.2 303.5 76.2 293 " +
  "C 77.2 282.5 76.8 272.5 75.8 263 C 75 256 75.2 249.5 75.8 242 C 76.6 232 77.8 219 78.4 205 C 78.8 196.5 79.3 190 80 187.5 " +
  "C 80.7 190 81.2 196.5 81.6 205 C 82.2 219 83.4 232 84.2 242 C 84.8 249.5 85 256 84.2 263 C 83.2 272.5 82.8 282.5 83.8 293 " +
  "C 84.8 303.5 86.8 312.5 87.2 319.5 C 87.4 323.5 87 327 86.2 329.5 C 85 333.2 84.4 337.2 85.8 339.2 C 87.8 342 93 342.8 97.4 342 " +
  "C 101.4 341.2 101.8 337.6 100.2 334.2 C 98.5 330.5 96.7 326 97 321.5 C 97.4 315.5 99.2 308 101.2 299 C 103.6 288 104.7 277.5 104.2 268 " +
  "C 103.8 260.5 102.6 254.5 102.8 248 C 103.2 238 104.6 225.5 106 212 C 107.6 196.5 109 183.5 108.2 173 C 107.4 162.5 103.8 153 102.2 145 " +
  "C 101.2 140 101.4 135.8 102.4 130 C 103.6 123 105.6 114.5 107.2 106.5 C 113 112 116.4 123 119.2 137 C 121.8 150 124.5 164 125 175 " +
  "C 124.6 179.5 123.4 183.5 123.4 188 C 123.4 193 123.5 197.8 124.3 200.6 C 124.9 202.6 126.2 203.2 127.3 202.4 C 128.2 204 129.9 204.2 130.9 202.8 " +
  "C 132.4 200.5 132.9 194.5 132.8 189.8 C 133.6 192.2 134.5 194.8 135.6 195.8 C 137.2 197.2 138.9 196 138.6 193.2 C 138.2 189.5 136.4 184 135.2 179 " +
  "C 133.8 169 132.4 156 130.8 142 C 129.2 128 127.2 113 125.2 100 C 123.8 91.5 121.5 85 116.5 82 C 107 76.5 93.5 73.5 89.5 70 " +
  "C 88.2 66.5 87.8 61.5 88.5 56.5 C 93 52.5 96.5 44.5 96.5 35 C 96.5 23.5 90.5 16 80 16 Z"

const ARMS =
  "M 0 88 L 42 88 L 53 108 L 47 148 L 47 220 L 0 220 Z M 118 88 L 160 88 L 160 220 L 113 220 L 113 148 L 107 108 Z"

export const ZONE_PATHS: Record<Side, Partial<Record<ZoneId, string>>> = {
  front: {
    head: "M 0 0 L 160 0 L 160 35 L 104 35 Q 80 25 56 35 L 0 35 Z",
    face: "M 56 35 Q 80 25 104 35 L 100 55 Q 80 63 60 55 Z",
    neck_shoulder:
      "M 0 35 L 56 35 L 60 55 Q 80 63 100 55 L 104 35 L 160 35 L 160 88 L 118 88 Q 98 81 80 84 Q 62 81 42 88 L 0 88 Z",
    decollete: "M 42 88 Q 62 81 80 84 Q 98 81 118 88 L 107 108 Q 80 118 53 108 Z",
    arms: ARMS,
    torso: "M 53 108 Q 80 118 107 108 L 113 148 L 113 176 L 108 176 Q 80 190 52 176 L 47 176 L 47 148 Z",
    legs: "M 47 176 L 52 176 Q 80 190 108 176 L 113 176 L 113 356 L 47 356 Z",
  },
  back: {
    head: "M 0 0 L 160 0 L 160 51 L 100 51 Q 80 57 60 51 L 0 51 Z",
    neck_shoulder: "M 0 51 L 60 51 Q 80 57 100 51 L 160 51 L 160 88 L 118 88 Q 98 83 80 85 Q 62 83 42 88 L 0 88 Z",
    upper_back: "M 42 88 Q 62 83 80 85 Q 98 83 118 88 L 107 108 L 109 127 Q 80 132 51 127 L 53 108 Z",
    lower_back: "M 51 127 Q 80 132 109 127 L 113 148 L 113 158 Q 80 164 47 158 L 47 148 Z",
    buttocks: "M 47 158 Q 80 164 113 158 L 113 193 Q 96 203 80 195 Q 64 203 47 193 Z",
    arms: ARMS,
    legs: "M 47 193 Q 64 203 80 195 Q 96 203 113 193 L 113 356 L 47 356 Z",
  },
}

const SHOULDER_ARM = "M 0 88 L 42 88 M 118 88 L 160 88"
const CHEST_ARM = "M 42 88 L 53 108 M 118 88 L 107 108"

/** 区画どうしの境目 */
export const EDGES: Record<Side, { between: [ZoneId, ZoneId]; d: string }[]> = {
  front: [
    { between: ["head", "face"], d: "M 56 35 Q 80 25 104 35" },
    { between: ["face", "neck_shoulder"], d: "M 60 55 Q 80 63 100 55" },
    { between: ["neck_shoulder", "decollete"], d: "M 42 88 Q 62 81 80 84 Q 98 81 118 88" },
    { between: ["neck_shoulder", "arms"], d: SHOULDER_ARM },
    { between: ["decollete", "arms"], d: CHEST_ARM },
    { between: ["decollete", "torso"], d: "M 53 108 Q 80 118 107 108" },
    { between: ["torso", "legs"], d: "M 52 176 Q 80 190 108 176" },
  ],
  back: [
    { between: ["head", "neck_shoulder"], d: "M 60 51 Q 80 57 100 51" },
    { between: ["neck_shoulder", "upper_back"], d: "M 42 88 Q 62 83 80 85 Q 98 83 118 88" },
    { between: ["neck_shoulder", "arms"], d: SHOULDER_ARM },
    { between: ["upper_back", "arms"], d: CHEST_ARM },
    { between: ["upper_back", "lower_back"], d: "M 51 127 Q 80 132 109 127" },
    { between: ["lower_back", "buttocks"], d: "M 47 158 Q 80 164 113 158" },
    { between: ["buttocks", "legs"], d: "M 47 193 Q 64 203 80 195 Q 96 203 113 193" },
  ],
}

/** ひざの線。前面・背面の見分けを助ける飾り */
export const KNEES: Record<Side, string> = {
  front: "M 62 248 Q 66.5 251 71 248 M 89 248 Q 93.5 251 98 248",
  back: "M 61 249 Q 66.5 247 71.5 249 M 88.5 249 Q 93.5 247 99 249",
}
