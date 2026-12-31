import { FortuneLevel } from "../types/omikuji";

export const THEME_IDS = ["seven", "money", "love", "bond", "courage"] as const;
export type ThemeId = (typeof THEME_IDS)[number];
export type ThemeSelection = ThemeId | "random" | "classic";

type ThemeDefinition = {
  label: string;
  description: string;
  mark: string;
  ink: string;
  messages: Record<FortuneLevel, string>;
  detailKeys: readonly (
    | "wish"
    | "waitingPerson"
    | "lostItem"
    | "business"
    | "study"
    | "health"
    | "love"
  )[];
};

export const FORTUNE_THEMES: Record<ThemeId, ThemeDefinition> = {
  seven: {
    label: "七福神みくじ",
    description: "七つの福を招く",
    mark: "福",
    ink: "#87601c",
    messages: {
      daikichi: "小さな福が重なり、笑顔が広がる日。ありがとうを伝えて。",
      chukichi: "身近な人とのひとときが福を運びます。",
      shokichi: "いつもの暮らしに、ひとつの嬉しい発見を。",
      kichi: "穏やかな心で、今日の福を見つけましょう。",
      suekichi: "福は急がず、少しずつ育てるもの。",
      kyo: "無理をせず、心を休ませる時間も福のうち。",
      daikyo: "うまくいかない日は、ひと息ついて小さな喜びを。",
    },
    detailKeys: ["wish", "waitingPerson", "health"],
  },
  money: {
    label: "金みくじ",
    description: "暮らしと豊かさ",
    mark: "金",
    ink: "#805016",
    messages: {
      daikichi: "手元のものを大切に。感謝が心の豊かさにつながります。",
      chukichi: "欲しいものと必要なものを分けて考える日。",
      shokichi: "小さな節約や整理で、暮らしが軽やかに。",
      kichi: "今あるものに目を向け、無理のない計画を。",
      suekichi: "急ぐより、使い道をじっくり見直す日。",
      kyo: "買い物は一呼吸おいて。心に余裕を持ちましょう。",
      daikyo: "焦って決めず、落ち着いて暮らしの足元を整えましょう。",
    },
    detailKeys: ["wish", "lostItem", "study"],
  },
  love: {
    label: "恋みくじ",
    description: "恋する気持ち",
    mark: "恋",
    ink: "#8b3c55",
    messages: {
      daikichi: "素直な言葉が、気持ちを届けるきっかけに。",
      chukichi: "ゆっくり相手の話を聞いてみましょう。",
      shokichi: "小さな優しさから、心の距離が近づくかも。",
      kichi: "自分らしい時間を大切に。",
      suekichi: "急がず、自然なペースを楽しみましょう。",
      kyo: "気持ちが揺れる日は、自分にも優しく。",
      daikyo: "無理に答えを求めず、心が落ち着く時間を。",
    },
    detailKeys: ["love", "waitingPerson", "wish"],
  },
  bond: {
    label: "縁みくじ",
    description: "人とのご縁",
    mark: "縁",
    ink: "#3e6356",
    messages: {
      daikichi: "身近なご縁に感謝を伝えてみましょう。",
      chukichi: "久しぶりの人を思い出したら、挨拶を。",
      shokichi: "何気ない会話に、心温まる発見がありそう。",
      kichi: "自分と相手のペースを尊重しましょう。",
      suekichi: "ご縁は焦らず、時間をかけて育てるもの。",
      kyo: "無理に人に合わせず、心地よい距離を。",
      daikyo: "ひとりの時間も大切に。ご縁を急がなくて大丈夫。",
    },
    detailKeys: ["waitingPerson", "wish", "health"],
  },
  courage: {
    label: "強運みくじ",
    description: "勇気を。抽選率は同じ",
    mark: "勇",
    ink: "#8b3024",
    messages: {
      daikichi: "小さな一歩を楽しんで。自分の努力を認めましょう。",
      chukichi: "できることから始める日。準備も大切です。",
      shokichi: "いつもと違う小さな挑戦を楽しんで。",
      kichi: "自分のペースで、目の前の一歩を。",
      suekichi: "今は準備のとき。焦らず力を蓄えましょう。",
      kyo: "立ち止まる勇気も大切。無理はしないで。",
      daikyo: "結果を急がず、心と体を整えるところから。",
    },
    detailKeys: ["wish", "study", "health"],
  },
};

export function resolveTheme(
  selection: ThemeSelection,
  rng: () => number = Math.random
): ThemeId | null {
  if (selection === "classic") return null;
  return selection === "random"
    ? (THEME_IDS[Math.floor(rng() * THEME_IDS.length)] ?? THEME_IDS[0])
    : selection;
}
