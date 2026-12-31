import { treeDecorations, treeScale } from "../components/design-system/fukuTreeArt";
import { PreparedWebShare } from "./preparedWebShare";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => reject(new Error("Image load timed out")), 8000);
    image.onload = () => {
      clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      clearTimeout(timer);
      reject(new Error("Image load failed"));
    };
    image.src = src;
  });
}

export async function prepareTreeShare(
  count: number,
  element: HTMLElement
): Promise<PreparedWebShare> {
  const source = (testId: string) => {
    const img = element.querySelector<HTMLImageElement>(`[data-testid="${testId}"] img`);
    if (!img?.src) throw new Error("Image unavailable");
    return img.currentSrc || img.src;
  };
  const decorations = treeDecorations(count);
  const [tree, knot, flower] = await Promise.all([
    loadImage(source("fuku-tree-base")),
    decorations.some((d) => d.kind === "knot")
      ? loadImage(source("fuku-knot"))
      : Promise.resolve(null),
    decorations.some((d) => d.kind === "flower")
      ? loadImage(source("fuku-blossom"))
      : Promise.resolve(null),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#faf0d9";
  ctx.fillRect(0, 0, 800, 1000);
  ctx.strokeStyle = "#a66b3b";
  ctx.lineWidth = 3;
  ctx.strokeRect(25, 25, 750, 950);
  ctx.textAlign = "center";
  ctx.fillStyle = "#78382e";
  ctx.font = "bold 32px serif";
  ctx.fillText("初福 2027", 400, 100);
  ctx.font = "bold 56px serif";
  ctx.fillText("福結びの木", 400, 172);
  const size = 640 * treeScale(count);
  const left = (800 - size) / 2,
    top = 840 - size;
  ctx.drawImage(tree, left, top, size, size);
  for (const d of decorations) {
    const image = d.kind === "knot" ? knot : flower;
    if (!image) throw new Error("Decoration image unavailable");
    const dsize = (d.size / 100) * size;
    ctx.save();
    ctx.translate(left + (d.x / 100) * size, top + (d.y / 100) * size);
    ctx.rotate((d.angle * Math.PI) / 180);
    ctx.drawImage(image, -dsize / 2, -dsize * 0.41, dsize, dsize);
    ctx.restore();
  }
  ctx.fillStyle = "#78382e";
  ctx.font = "bold 40px sans-serif";
  ctx.fillText(`結んだ願い  ${count}枚`, 400, 912);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG creation failed"))), "image/png")
  );
  const file = new File([blob], "hatsufuku-fukumusubi.png", { type: "image/png" });
  return { file, url: URL.createObjectURL(file) };
}
