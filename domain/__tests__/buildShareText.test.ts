import { buildShareText } from "../buildShareText";

describe("buildShareText", () => {
  it("generates the expected share template", () => {
    const text = buildShareText({ title: "大吉", description: "最高の運気です" });

    expect(text).toContain("2027年の運勢は");
    expect(text).toContain("『大吉』");
    expect(text).toContain("最高の運気です");
    expect(text).toContain("#初福おみくじ2027");
    expect(text).toContain("#令和九年");
    expect(text).toContain("あなたも占ってみよう👇");
    expect(text).toContain(
      "https://digital-omikuji.vercel.app?utm_source=share&utm_campaign=omikuji2027"
    );
  });

  it("interpolates different titles", () => {
    expect(buildShareText({ title: "凶", description: "注意が必要です" })).toContain("『凶』");
  });
});
