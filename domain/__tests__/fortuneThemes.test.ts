import { FORTUNE_THEMES, THEME_IDS, resolveTheme } from "../fortuneThemes";
import { FortuneLevel } from "../../types/omikuji";

const levels: FortuneLevel[] = [
  "daikichi",
  "chukichi",
  "shokichi",
  "kichi",
  "suekichi",
  "kyo",
  "daikyo",
];
describe("theme selection", () => {
  it.each(THEME_IDS.filter((id): id is Exclude<typeof id, "seven"> => id !== "seven"))(
    "keeps selected theme %s and provides content for all ranks",
    (id) => {
      expect(resolveTheme(id, () => 0.9)).toBe(id);
      expect(levels.every((level) => FORTUNE_THEMES[id].messages[level].length > 0)).toBe(true);
      expect(new Set(Object.values(FORTUNE_THEMES[id].messages)).size).toBe(7);
    }
  );
  it("selects all five themes, with a stable boundary, and excludes classic", () => {
    expect(THEME_IDS.map((_, i) => resolveTheme("random", () => (i + 0.5) / 5))).toEqual(THEME_IDS);
    expect(resolveTheme("classic")).toBeNull();
  });
});
