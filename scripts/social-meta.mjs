import { readFileSync, writeFileSync, accessSync } from "node:fs";

const origin = "https://omikuji.the3396.com";
const image = "/hatsufuku-2027-social.jpg";
accessSync("dist" + image);
const pages = {
  index: [
    "初福2027｜新年のおみくじ・七福神巡り",
    "2027年、あなたに訪れる福は？ おみくじを引いて、願いを福結びの木に結ぼう。登録不要・無料で楽しめます。",
  ],
  help: [
    "初福2027｜使い方・ヘルプ",
    "今日の一枚の引き方、七福神巡り、福結びの木の楽しみ方をご紹介します。",
  ],
  fukumusubi: [
    "福結びの木｜初福2027",
    "おみくじを結ぶたび、あなたの端末に結び目が増えていきます。新年の願いを結んでみませんか？",
  ],
};
for (const [page, [title, description]] of Object.entries(pages)) {
  const path = "dist/" + page + ".html";
  const url = origin + "/" + (page === "index" ? "" : page);
  const html = readFileSync(path, "utf8");
  const emptyTitle = /<title[^>]*><\/title>/;
  if (!emptyTitle.test(html) || html.includes('property="og:title"'))
    throw new Error("Unexpected head in " + path);
  const alt = "初福2027 新春おみくじと未年の羊";
  const tags = {
    description,
    "og:type": "website",
    "og:locale": "ja_JP",
    "og:site_name": "初福2027",
    "og:title": title,
    "og:description": description,
    "og:url": url,
    "og:image": origin + image,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": alt,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": origin + image,
    "twitter:image:alt": alt,
  };
  const head = [
    `<title>${title}</title>`,
    `<link rel="canonical" href="${url}">`,
    ...Object.entries(tags).map(
      ([key, value]) =>
        `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${value}">`
    ),
  ];
  writeFileSync(path, html.replace(emptyTitle, head.join("\n")).replace('lang="en"', 'lang="ja"'));
}
