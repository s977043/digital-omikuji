import { wrapShareText } from "../shareTextWrap";

const measure = (s: string) => Array.from(s).length;

describe("share card Japanese line wrapping", () => {
  test("keeps full deity message and balances centered lines without orphan punctuation", () => {
    const message = "笑顔と誠実さで、日々の実りを育てましょう。";
    const lines = wrapShareText(message, 20, measure, true);
    expect(lines.join("")).toBe(message);
    expect(lines.every((line) => measure(line) <= 20 && measure(line) >= 7)).toBe(true);
    expect(lines.every((line) => !/^[、。！？）」』]/u.test(line))).toBe(true);
  });

  test("avoids line-start punctuation and line-end opening brackets for left aligned details", () => {
    for (const value of [
      "あいうえお。次の一歩",
      "あいうえ「福を招く」",
      "あいうえお、かきくけこ。",
    ]) {
      const lines = wrapShareText(value, 5, measure);
      expect(lines.join("")).toBe(value);
      expect(lines.every((line) => measure(line) <= 5)).toBe(true);
      expect(lines.every((line) => !/^[、。！？」]/u.test(line) && !/[「（]$/u.test(line))).toBe(
        true
      );
    }
  });

  test("preserves explicit breaks, blank lines and supplementary characters", () => {
    expect(wrapShareText("福😀\n\n寿", 5, measure, true)).toEqual(["福😀", "", "寿"]);
    expect(wrapShareText("福😀。", 1, measure).join("")).toBe("福😀。");
    expect(wrapShareText("", 5, measure)).toEqual([]);
    expect(wrapShareText("福\n", 5, measure)).toEqual(["福"]);
  });
});
