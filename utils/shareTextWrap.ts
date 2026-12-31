// Common Japanese closing punctuation and opening brackets used in fortune copy.
const NO_LINE_START =
  /^[、。，．！？!?：；）］｝」』】〕〉》〗〙〛…‥・ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/u;
const NO_LINE_END = /[（［｛「『【〔〈《〖〘〚]$/u;

/** Wrap measured canvas text, preferring Japanese kinsoku rules without dropping characters. */
export function wrapShareText(
  value: string,
  maxWidth: number,
  measure: (text: string) => number,
  balance = false
): string[] {
  const result: string[] = [];
  const paragraphs = value.split("\n");
  if (paragraphs.at(-1) === "") paragraphs.pop();
  for (const paragraph of paragraphs) {
    if (!paragraph) {
      result.push("");
      continue;
    }
    const chars = Array.from(paragraph);
    const lines: string[] = [];
    const legal = (left: string, right: string) =>
      !NO_LINE_END.test(left) && !NO_LINE_START.test(right);
    for (let start = 0; start < chars.length; ) {
      let end = start + 1;
      while (end < chars.length && measure(chars.slice(start, end + 1).join("")) <= maxWidth) end++;
      let split = end;
      while (
        split > start + 1 &&
        split < chars.length &&
        !legal(chars.slice(start, split).join(""), chars[split])
      )
        split--;
      // If even one glyph cannot fit or no legal split exists, still make progress.
      if (split < chars.length && !legal(chars.slice(start, split).join(""), chars[split]))
        split = end;
      lines.push(chars.slice(start, split).join(""));
      start = split;
    }
    // Avoid a visually orphaned last line in centered headlines and messages.
    if (balance && lines.length > 1 && measure(lines[lines.length - 1]) < maxWidth * 0.35) {
      const pair = Array.from(lines.slice(-2).join(""));
      let best: [string, string] | undefined;
      let difference = Infinity;
      for (let i = 1; i < pair.length; i++) {
        const left = pair.slice(0, i).join("");
        const right = pair.slice(i).join("");
        const a = measure(left),
          b = measure(right);
        if (a <= maxWidth && b <= maxWidth && legal(left, right) && Math.abs(a - b) < difference) {
          best = [left, right];
          difference = Math.abs(a - b);
        }
      }
      if (best) lines.splice(-2, 2, ...best);
    }
    result.push(...lines);
  }
  return result;
}
