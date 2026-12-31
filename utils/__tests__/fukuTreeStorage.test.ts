import { addKnot, parseTree, TREE_KEY } from "../fukuTreeStorage";

describe("福結びの木", () => {
  it("テーマ結果を保存せず結び目だけを増やす", () => {
    const a = addKnot(parseTree(null), null);
    expect(a).toEqual({ count: 1, lastDailyId: null });
    expect(addKnot(a, null).count).toBe(2);
  });
  it("同じ今日の一枚を再表示しても二重加算しない", () => {
    const a = addKnot(parseTree(null), "day-1");
    expect(addKnot(a, "day-1")).toEqual(a);
    expect(addKnot(addKnot(a, null), "day-1").count).toBe(2);
    expect(addKnot(a, "day-2").count).toBe(2);
  });
  it("破損・負数・不正な保存値を拒否する", () => {
    for (const value of [
      "bad",
      '{"count":-1}',
      '{"count":1.2}',
      '{"count":999999999999999999}',
      '{"count":2,"lastDailyId":3}',
    ]) {
      expect(parseTree(value).count).toBe(0);
    }
    expect(TREE_KEY).not.toMatch(/history/);
  });
});
