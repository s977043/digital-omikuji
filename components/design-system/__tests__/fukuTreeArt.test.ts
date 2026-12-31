import { treeDecorations, TREE_VISUAL_LIMIT, treeScale } from "../fukuTreeArt";
describe("福結びの木の配置", () => {
  it("増加前の結び目は同じ位置に残り、新しい結び目だけを識別する", () => {
    const a = treeDecorations(3).filter((d) => d.kind === "knot");
    const b = treeDecorations(4, true).filter((d) => d.kind === "knot");
    expect(b.slice(0, 3)).toEqual(a);
    expect(b[3].fresh).toBe(true);
    expect(b.filter((d) => d.fresh)).toHaveLength(1);
  });
  it("多数でも描画数に上限を設け、最新を識別し、花を添える", () => {
    const decorations = treeDecorations(1000000000, true);
    expect(decorations.filter((d) => d.kind === "knot")).toHaveLength(TREE_VISUAL_LIMIT);
    expect(decorations.filter((d) => d.fresh)).toHaveLength(1);
    expect(decorations.filter((d) => d.kind === "flower")).toHaveLength(10);
    expect(treeScale(0)).toBeLessThan(treeScale(30));
    expect(treeScale(1000000000)).toBe(1);
  });
});
