// Placement coordinates follow the actual illustrated branches (percent of square).
const branches = [
  [26, 36],
  [76, 33],
  [21, 52],
  [75, 51],
  [24, 68],
  [77, 73],
  [45, 26],
  [65, 19],
  [13, 33],
  [85, 29],
  [12, 59],
  [87, 58],
  [38, 37],
  [66, 34],
  [32, 54],
  [64, 55],
  [35, 69],
  [66, 68],
  [42, 12],
  [53, 9],
  [72, 18],
  [29, 22],
  [41, 25],
  [71, 28],
  [19, 31],
  [30, 36],
  [91, 35],
  [9, 57],
  [39, 54],
  [89, 72],
  [16, 69],
  [81, 68],
  [30, 42],
  [61, 45],
  [62, 54],
  [83, 49],
  [93, 55],
  [17, 60],
  [44, 49],
  [83, 76],
] as const;

const flowerPositions = [
  [12, 29],
  [89, 27],
  [9, 49],
  [91, 48],
  [11, 66],
  [88, 68],
  [51, 5],
  [30, 20],
  [76, 14],
  [67, 38],
] as const;
export interface TreeDecoration {
  x: number;
  y: number;
  size: number;
  angle: number;
  kind: "knot" | "flower";
  fresh: boolean;
}
export function treeDecorations(count: number, animateNew = false): TreeDecoration[] {
  const visible = Math.min(count, branches.length);
  const newer = count > 0 ? (count - 1) % branches.length : -1;
  return [
    ...flowerPositions.slice(0, Math.min(flowerPositions.length, Math.floor(count / 4))).map(
      ([x, y], i): TreeDecoration => ({
        x,
        y,
        size: 10,
        angle: ((i % 3) - 1) * 20,
        kind: "flower",
        fresh: false,
      })
    ),
    ...branches.slice(0, visible).map(
      ([x, y], i): TreeDecoration => ({
        x,
        y,
        size: 11,
        angle: ((i % 5) - 2) * 8,
        kind: "knot",
        fresh: animateNew && i === newer,
      })
    ),
  ];
}
export const TREE_VISUAL_LIMIT = branches.length;
export function treeScale(count: number): number {
  return 0.9 + Math.min(count, 24) / 240;
}
