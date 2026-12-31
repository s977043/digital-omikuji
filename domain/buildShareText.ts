export const APP_URL = "https://omikuji.the3396.com/";
const HASHTAGS = ["#初福おみくじ2027", "#令和九年"];

interface ShareTextParams {
  title: string;
  description: string;
  guest?: boolean;
  theme?: string;
}

/**
 * Builds the share text for X (Twitter).
 *
 * Template:
 * 2027年の運勢は
 * 『{運勢}』
 * {description}
 *
 * #初福おみくじ2027
 * #令和九年
 *
 * あなたも占ってみよう👇
 * {URL}
 */
export function buildShareText(params: ShareTextParams): string {
  const hashtags = HASHTAGS.join("\n");
  const url = `${APP_URL}?utm_source=share&utm_campaign=omikuji2027`;

  const lead = params.guest ? `${params.theme ?? "お試しみくじ"}（保存なし）` : "2027年の運勢は";
  return `${lead}\n『${params.title}』\n${params.description}\n\n${hashtags}\n\nあなたも占ってみよう👇\n${url}`;
}
