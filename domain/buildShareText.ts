import type { TFunction } from "i18next";
const APP_URL = "https://digital-omikuji.vercel.app";
const HASHTAGS = ["#初福おみくじ2027", "#令和九年"];

interface ShareTextParams {
  title: string;
  description: string;
  guest?: boolean;
  theme?: string;
}

export function buildShareText(params: ShareTextParams): string;
export function buildShareText(t: TFunction, params: ShareTextParams): string;
export function buildShareText(
  input: TFunction | ShareTextParams,
  localized?: ShareTextParams
): string {
  if (typeof input === "function" && localized && !localized.guest) {
    const url = `${APP_URL}?utm_source=share&utm_campaign=omikuji`;
    return input("fortune.shareMessage", { ...localized, url });
  }
  const params = typeof input === "function" ? localized : input;
  if (!params) throw new TypeError("Missing share content");

  const hashtags = HASHTAGS.join("\n");
  const url = `${APP_URL}?utm_source=share&utm_campaign=omikuji2027`;

  const lead = params.guest ? `${params.theme ?? "お試しみくじ"}（保存なし）` : "2027年の運勢は";
  return `${lead}\n『${params.title}』\n${params.description}\n\n${hashtags}\n\nあなたも占ってみよう👇\n${url}`;
}
