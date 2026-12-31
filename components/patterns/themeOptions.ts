import { THEME_OPTIONS, THEME_IDS } from "../../domain/fortuneThemes";
export const options = [
  {
    id: "random" as const,
    label: "おまかせ",
    description: "5テーマからランダム",
    mark: "巡",
    ink: "#8a3027",
  },
  ...THEME_IDS.map((id) => ({ id, ...THEME_OPTIONS[id] })),
  {
    id: "classic" as const,
    label: "通常のおみくじ",
    description: "いつもの七つの運勢",
    mark: "籤",
    ink: "#544638",
  },
];
