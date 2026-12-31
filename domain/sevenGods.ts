import { OmikujiResult } from "../types/omikuji";
import { drawOmikuji } from "./drawOmikuji";
import { resolveTheme, RankThemeId, ThemeSelection } from "./fortuneThemes";

export const DEITY_IDS = [
  "ebisu",
  "daikoku",
  "bishamonten",
  "benzaiten",
  "fukurokuju",
  "jurojin",
  "hotei",
] as const;
export type DeityId = (typeof DEITY_IDS)[number];
export const DEITIES = {
  ebisu: {
    name: "恵比寿",
    reading: "えびす",
    benefit: "商売繁盛・豊漁",
    message: "笑顔と誠実さで、日々の実りを育てましょう。",
    action: "お世話になった人に感謝を伝える",
  },
  daikoku: {
    name: "大黒天",
    reading: "だいこくてん",
    benefit: "五穀豊穣・福徳",
    message: "身近な豊かさを大切にする心に、福が宿ります。",
    action: "食卓を整え、食事をゆっくり味わう",
  },
  bishamonten: {
    name: "毘沙門天",
    reading: "びしゃもんてん",
    benefit: "厄除け・勝運",
    message: "勇気は、落ち着いて一歩を踏み出すことから。",
    action: "気になっていたことを一つ始める",
  },
  benzaiten: {
    name: "弁財天",
    reading: "べんざいてん",
    benefit: "芸事・知恵",
    message: "好きなことに心を向け、あなたらしい表現を。",
    action: "好きな音楽や絵、本を楽しむ",
  },
  fukurokuju: {
    name: "福禄寿",
    reading: "ふくろくじゅ",
    benefit: "幸福・長寿",
    message: "小さな喜びに気づくことが、豊かな一日につながります。",
    action: "今日の嬉しかったことを一つ書く",
  },
  jurojin: {
    name: "寿老人",
    reading: "じゅろうじん",
    benefit: "長寿・健康",
    message: "心と体をいたわり、穏やかな時間を過ごしましょう。",
    action: "無理のない範囲で体をほぐす",
  },
  hotei: {
    name: "布袋尊",
    reading: "ほていそん",
    benefit: "笑門来福・人間関係",
    message: "おおらかな心で、人とのひとときを楽しんで。",
    action: "身近な人に笑顔で挨拶する",
  },
} satisfies Record<
  DeityId,
  { name: string; reading: string; benefit: string; message: string; action: string }
>;

export type GuestResult =
  | { kind: "deity"; theme: "seven"; deity: DeityId }
  | { kind: "fortune"; theme: RankThemeId | null; fortune: OmikujiResult };

export function drawDeity(rng: () => number = Math.random): DeityId {
  return DEITY_IDS[Math.floor(rng() * DEITY_IDS.length)] ?? DEITY_IDS[0];
}

export function drawGuestResult(
  selection: ThemeSelection,
  rng: () => number = Math.random
): GuestResult {
  const theme = resolveTheme(selection, rng);
  return theme === "seven"
    ? { kind: "deity", theme, deity: drawDeity(rng) }
    : { kind: "fortune", theme, fortune: drawOmikuji({ rng }) };
}
