import { FortuneLevel } from "../../types/omikuji";
import { getFortuneLevelColor, getPaperFortuneLevelColor } from "../fortuneTokens";
import * as designSystem from "../index";

describe("getFortuneLevelColor", () => {
  const levels: FortuneLevel[] = [
    "daikichi",
    "chukichi",
    "shokichi",
    "kichi",
    "suekichi",
    "kyo",
    "daikyo",
  ];

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(levels)("returns a non-empty color string for %s", (level) => {
    const color = getFortuneLevelColor(level);
    expect(typeof color).toBe("string");
    expect(color.length).toBeGreaterThan(0);
  });

  it.each(levels)(
    "passes 'semantic.fortune.level.%s' to getStringToken (mapping correctness)",
    (level) => {
      // マッピングの正しさを検証: 各 FortuneLevel が正しいトークンパスに
      // 紐づいていることを保証する（例: kyo が誤って kichi のトークンに紐づいた
      // ような混線を検出できる）
      const spy = jest.spyOn(designSystem, "getStringToken").mockReturnValue("#TESTCOLOR");

      const result = getFortuneLevelColor(level);

      expect(spy).toHaveBeenCalledWith(`semantic.fortune.level.${level}`);
      expect(result).toBe("#TESTCOLOR");
    }
  );

  it("returns different colors for daikichi vs daikyo (sanity check)", () => {
    const daikichi = getFortuneLevelColor("daikichi");
    const daikyo = getFortuneLevelColor("daikyo");
    expect(daikichi).not.toBe(daikyo);
  });
});

describe("paper fortune ink contrast", () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  it.each<FortuneLevel>(["daikichi", "chukichi", "shokichi", "kichi", "suekichi", "kyo", "daikyo"])(
    "%s title has at least 4.5:1 contrast against the darkest paper tone",
    (level) => {
      const ratio =
        (luminance("#f3e8d3") + 0.05) / (luminance(getPaperFortuneLevelColor(level)) + 0.05);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  );
});
