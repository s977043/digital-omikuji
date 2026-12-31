export interface ShareCardContent {
  title: string;
  message: string;
  theme?: string;
  reading?: string;
  benefit?: string;
  action?: string;
  details: readonly { label: string; value: string }[];
  paper: string;
  ink: string;
  hasIllustration: boolean;
}

const WIDTH = 720;
const PAD = 42;
const BODY = "#29221c";

type Line = {
  text: string;
  x: number;
  y: number;
  font: string;
  color: string;
  align: CanvasTextAlign;
};

/** Draw a self-contained, readable sharing card with standard Canvas, not SVG foreignObject. */
export async function renderShareCard(
  element: HTMLElement,
  content: ShareCardContent
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const sans = '"Hiragino Sans","Noto Sans CJK JP",system-ui,sans-serif';
  const serif = '"Hiragino Mincho ProN","Yu Mincho",serif';
  const lines: Line[] = [];
  const rules: number[] = [];
  let y = 116;
  const center = (text: string, size: number, color: string, family = sans, weight = 600) => {
    add(text, WIDTH / 2, size, color, family, weight, "center", WIDTH - PAD * 2);
  };
  function add(
    value: string,
    x: number,
    size: number,
    color: string,
    family: string,
    weight: number,
    align: CanvasTextAlign,
    maxWidth: number
  ) {
    const font = `${weight} ${size}px ${family}`;
    ctx!.font = font;
    let line = "";
    const emit = () => {
      if (line) lines.push({ text: line, x, y, font, color, align });
      y += Math.round(size * 1.48);
      line = "";
    };
    for (const char of Array.from(value)) {
      if (char === "\n") {
        emit();
        continue;
      }
      if (line && ctx!.measureText(line + char).width > maxWidth) emit();
      line += char;
    }
    if (line) emit();
  }
  if (content.theme) center(content.theme, 30, content.ink);
  center(content.title, content.reading ? 66 : 74, content.ink, serif, 700);
  if (content.reading) center(content.reading, 27, BODY, sans, 500);
  let portrait: HTMLImageElement | null = null;
  let imageY = 0;
  const artSize = content.reading ? 224 : 156;
  if (content.hasIllustration) {
    portrait = element.querySelector("img");
    if (!portrait) throw new Error("Illustration unavailable");
    if (!portrait.complete || !portrait.naturalWidth) await portrait.decode();
    if (!portrait.naturalWidth) throw new Error("Illustration failed to load");
    imageY = y;
    y += artSize + 25;
  }
  if (content.benefit) center("ご利益：" + content.benefit, 30, content.ink);
  center(content.message, 31, BODY, sans, 500);
  if (content.details.length) {
    rules.push(y + 8);
    y += 24;
    for (const detail of content.details) {
      const base = y;
      add(detail.label, PAD, 27, content.ink, sans, 700, "left", 130);
      const labelY = y;
      y = base;
      add(detail.value, PAD + 144, 28, BODY, sans, 500, "left", WIDTH - PAD * 2 - 144);
      y = Math.max(y, labelY) + 7;
    }
  }
  if (content.action) {
    rules.push(y + 8);
    y += 24;
    add("福を招く一歩", PAD, 26, content.ink, sans, 700, "left", WIDTH - PAD * 2);
    add(content.action, PAD, 29, BODY, sans, 500, "left", WIDTH - PAD * 2);
  }
  y += 24;
  center("digital-omikuji.vercel.app", 22, "#5b4b3b", sans, 500);
  canvas.height = Math.ceil(y + PAD);
  ctx.fillStyle = content.paper;
  ctx.fillRect(0, 0, WIDTH, canvas.height);
  ctx.fillStyle = content.ink;
  ctx.fillRect(0, 0, WIDTH, 78);
  ctx.font = `700 32px ${serif}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("初福 2027　御神籤", WIDTH / 2, 39);
  ctx.strokeStyle = "#bca27a";
  ctx.lineWidth = 2;
  for (const rule of rules) {
    ctx.beginPath();
    ctx.moveTo(PAD, rule);
    ctx.lineTo(WIDTH - PAD, rule);
    ctx.stroke();
  }
  if (portrait) {
    const ratio = Math.min(artSize / portrait.naturalWidth, artSize / portrait.naturalHeight);
    const w = portrait.naturalWidth * ratio,
      h = portrait.naturalHeight * ratio;
    ctx.drawImage(portrait, (WIDTH - w) / 2, imageY + (artSize - h) / 2, w, h);
  }
  ctx.textBaseline = "top";
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.textAlign = line.align;
    ctx.fillText(line.text, line.x, line.y);
  }
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob?.size ? resolve(blob) : reject(new Error("PNG generation failed"))),
      "image/png"
    );
  });
}
